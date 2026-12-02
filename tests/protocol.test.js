import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BootLink, crc16, bootFrame, parseBootFrame, validateFirmware, verifyFirmware, updatePacket} from '../js/protocol.js';
import {planMessageUpdate} from '../js/message-plan.js';
const manifest=JSON.parse(await readFile(new URL('../firmware/manifest.json',import.meta.url)));
const release=manifest.releases.find(r=>r.id==='light');
const bytes=new Uint8Array(await readFile(new URL('../firmware/home-v5.8-light.BF',import.meta.url)));
const wireVectors=JSON.parse(await readFile(new URL('./python-wire-vectors.json',import.meta.url)));

test('browser frames match independent Python flasher wire vectors byte for byte',()=>{
  for(const vector of wireVectors){
    const frame=bootFrame(vector.cmd,vector.arg,new Uint8Array(Buffer.from(vector.data,'hex')));
    assert.equal(Buffer.from(frame).toString('hex'),vector.frame);
  }
});

test('CRC matches standard XMODEM and the observed radio handshake',()=>{
  assert.equal(crc16(new TextEncoder().encode('123456789')),0x31c3);
  assert.deepEqual(parseBootFrame(Uint8Array.from(Buffer.from('aa01060000c414ef','hex'))),{cmd:1,arg:6,data:new Uint8Array()});
});
test('bundled release passes exact hash, length and vector checks',async()=>{
  const image=await verifyFirmware(bytes,release);
  assert.equal(image.size,61076);assert.equal(image.packages,60);assert.equal(image.hash,release.sha256);
  assert.equal(image.sp,0x20004000);assert.equal(image.reset,0x080010d5);
});
test('damaged, truncated, oversized and unsupported files are rejected',async()=>{
  const damaged=bytes.slice();damaged[100]^=1;
  await assert.rejects(verifyFirmware(damaged,release),/SHA-256/);
  assert.throws(()=>validateFirmware(bytes.slice(0,-1),release),/one-region/);
  const oversized=bytes.slice();new DataView(oversized.buffer).setUint32(1,61441);
  assert.throws(()=>validateFirmware(oversized,release),/one-region/);
  const vectors=bytes.slice();vectors.fill(0,20,24);
  assert.throws(()=>validateFirmware(vectors,release),/vectors/);
  await assert.rejects(verifyFirmware(bytes,{...release,installable:false}),/not approved/);
});
test('frames reject bad CRC, bad footer, and invalid lengths',()=>{
  const valid=bootFrame(3,4,Uint8Array.of(1,2,3));
  assert.deepEqual(Array.from(parseBootFrame(valid).data),[1,2,3]);
  for(const index of [5,valid.length-1,3]){const bad=valid.slice();bad[index]^=1;assert.throws(()=>parseBootFrame(bad));}
});
test('final firmware packet is padded without including the BF header',()=>{
  const image=validateFirmware(bytes,release);
  const first=parseBootFrame(updatePacket(image.payload,0));
  assert.deepEqual(first.data.slice(0,8),bytes.slice(16,24));
  const last=parseBootFrame(updatePacket(image.payload,59));
  const used=image.size-59*1024;
  assert.deepEqual(last.data.slice(0,used),image.payload.slice(59*1024));
  assert.ok(last.data.slice(used).every(x=>x===0));
  assert.throws(()=>updatePacket(image.payload,60));
});

class FakeBootPort {
  constructor({corruptOnce=false,rejectUpdate=false,dropFinal=false}={}){this.options={corruptOnce,rejectUpdate,dropFinal};this.frames=[];this.updates=[];this.retried=false;}
  async open(){this.readable=new ReadableStream({start:controller=>{this.controller=controller;}});this.writable=new WritableStream({write:chunk=>this.feed(chunk)});}
  async setSignals(){}
  async close(){this.closed=true;}
  feed(chunk){
    const frame=parseBootFrame(chunk);this.frames.push(frame);
    if(frame.cmd===3)this.updates.push(frame);
    if(frame.cmd===0x45 && this.options.dropFinal)return;
    const reply=this.options.rejectUpdate&&frame.cmd===3?bootFrame(0xe3,0):bootFrame(frame.cmd,6);
    if(this.options.corruptOnce&&frame.cmd===3&&!this.retried){reply[reply.length-2]^=1;this.retried=true;}
    // Fragmented replies exercise serial buffering rather than a fake send() function.
    this.controller.enqueue(reply.slice(0,3));this.controller.enqueue(reply.slice(3));
  }
}
async function fakeLink(options){const port=new FakeBootPort(options);const link=new BootLink(port);await link.open();const receive=link.receive.bind(link);link.receive=()=>receive(12);return {link,port};}
test('full update uses handshake, package count, sequential updates and confirmed END',async()=>{
  const {link,port}=await fakeLink();const image=await verifyFirmware(bytes,release);let progress=0;
  await link.flash(image,n=>{progress=n;});await link.close();
  assert.equal(progress,60);assert.equal(port.frames[0].cmd,1);assert.equal(port.frames[1].cmd,4);
  assert.equal(port.frames[1].data[0],60);assert.deepEqual(port.updates.map(x=>x.arg),Array.from({length:60},(_,i)=>i));
  assert.equal(port.frames.at(-1).cmd,0x45);assert.ok(port.closed);
});
test('corrupted acknowledgement retries the same packet before advancing',async()=>{
  const {link,port}=await fakeLink({corruptOnce:true});
  await link.flash(await verifyFirmware(bytes,release));await link.close();
  assert.deepEqual(port.updates.slice(0,3).map(x=>x.arg),[0,0,1]);
  assert.deepEqual(port.updates[0].data,port.updates[1].data);
});
test('radio refusal stops writes and never sends END',async()=>{
  const {link,port}=await fakeLink({rejectUpdate:true});
  await assert.rejects(link.flash(await verifyFirmware(bytes,release)),/refused/);await link.close();
  assert.equal(port.updates.length,1);assert.ok(!port.frames.some(x=>x.cmd===0x45));
});
test('missing final acknowledgement never reports successful flash',async()=>{
  const {link}=await fakeLink({dropFinal:true});
  await assert.rejects(link.flash(await verifyFirmware(bytes,release)),/did not complete/);await link.close();
});
test('unexpected stream closure fails immediately instead of hanging',async()=>{
  const {link,port}=await fakeLink();port.controller.close();await Promise.resolve();
  await assert.rejects(link.take(1,performance.now()+5000),/connection was lost/);await link.close();
});
test('message update preserves all adjacent data and refuses an unrestorable tail',()=>{
  const original=new Uint8Array(8192).fill(255);for(let i=640;i<5120;i++)original[i]=i%251;
  const replacement=new Uint8Array(640).fill(65);const target=planMessageUpdate(original,replacement);
  assert.deepEqual(target.slice(0,640),replacement);assert.deepEqual(target.slice(640),original.slice(640));assert.notDeepEqual(target,original);
  original[6000]=1;assert.throws(()=>planMessageUpdate(original,replacement),/Nothing was written/);
  assert.throws(()=>planMessageUpdate(original.slice(0,5120),replacement),/size/);
});

for (const item of manifest.releases.filter(r=>r.installable)) {
  test(`${item.label} release verifies and completes a simulated browser flash`,async()=>{
    const data=new Uint8Array(await readFile(new URL('../'+item.file.replace(/^\.\//,''),import.meta.url)));
    const image=await verifyFirmware(data,item);
    assert.equal(image.size,item.payloadBytes);assert.equal(image.hash,item.sha256);
    const {link,port}=await fakeLink();await link.flash(image);await link.close();
    assert.equal(port.updates.length,image.packages);assert.equal(port.frames.at(-1).cmd,0x45);
    const other=manifest.releases.find(r=>r.installable&&r.id!==item.id);
    await assert.rejects(verifyFirmware(data,other),/SHA-256/);
  });
}
