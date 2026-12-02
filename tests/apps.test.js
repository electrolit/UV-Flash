import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {appHeader,verifyApp,crc32,SLOT_SIZE,SLOT_ADDRESSES,readAppHeaders,planAppUpdate,installAppPack} from '../js/apps-protocol.js';
const manifest=JSON.parse(await readFile(new URL('../apps/manifest.json',import.meta.url)));
async function pack(theme){const out=[];for(const item of ['SPECTRUM','SCOPE','BAND SWEEP','FM'].map(name=>manifest.packs[theme].find(a=>a.name===name)))out.push(await verifyApp(new Uint8Array(await readFile(new URL('../'+item.file.slice(2),import.meta.url))),item,manifest.abi));return out;}
class FakeApps {
 constructor(apps){this.memory=new Uint8Array(0x200000);this.memory.fill(0x5a);this.calls=[];this.selected=null;this.backed=false;this.corrupt=false;for(let i=0;i<10;i++)this.memory.fill(255,SLOT_ADDRESSES[i],SLOT_ADDRESSES[i]+SLOT_SIZE);apps.forEach((a,i)=>this.memory.set(a.bytes,SLOT_ADDRESSES[[9,3,7,5][i]]));}
 async send(cmd,addr,data){this.calls.push({cmd,addr});if(cmd===0x44){const at=addr*64;const bytes=this.memory.slice(at,at+64);if(this.corrupt&&this.selected!==null&&at===SLOT_ADDRESSES[this.selected])bytes[20]^=1;return {data:bytes};}
 if(cmd===0x41){assert.ok(this.backed,'erased before all backups were saved');assert.ok(addr>=0&&addr<10);this.selected=addr;this.memory.fill(255,SLOT_ADDRESSES[addr],SLOT_ADDRESSES[addr]+SLOT_SIZE);return {data:new Uint8Array()};}
 if(cmd===0x61){assert.notEqual(this.selected,null);assert.equal(addr%512,0);assert.equal(data.length,512);const at=SLOT_ADDRESSES[this.selected]+addr;for(let i=0;i<512;i++)this.memory[at+i]&=data[i];return {data:new Uint8Array()};}
 throw new Error('Forbidden write command '+cmd.toString(16));}
}
test('all Light and Dark packages pass exact SHA-256, ABI, segment CRC and arena checks',async()=>{for(const theme of ['light','dark'])assert.equal((await pack(theme)).length,4);assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);});
test('app corruption, wrong ABI and wrong name are rejected before radio writes',async()=>{const a=(await pack('dark'))[0];const bad=a.bytes.slice();bad[200]^=1;await assert.rejects(verifyApp(bad,{...a,bytes:a.bytes.length},manifest.abi),/SHA-256/);await assert.rejects(verifyApp(a.bytes,{...a,bytes:a.bytes.length},manifest.abi^1),/ABI/);await assert.rejects(verifyApp(a.bytes,{...a,bytes:a.bytes.length,name:'WRONG'},manifest.abi),/name/);});
test('packs are matched to unique existing names and ABI, never guessed free slots',async()=>{const apps=await pack('light'),radio=new FakeApps(apps),headers=await readAppHeaders(radio);assert.deepEqual(planAppUpdate(headers,apps,manifest.abi).map(x=>x.slot),[9,3,7,5]);const duplicate=headers.map(x=>x.slice());duplicate[0]=duplicate[9];assert.throws(()=>planAppUpdate(duplicate,apps,manifest.abi),/exactly one/);const mismatch=headers.map(x=>x.slice());mismatch[9][4]^=1;assert.throws(()=>planAppUpdate(mismatch,apps,manifest.abi),/ABI/);assert.ok(radio.calls.every(x=>x.cmd===0x44));});
test('normal-mode app install backs up all slots before erase and verifies every write; other memory stays byte-identical',async()=>{
 const apps=await pack('dark'),old=await pack('light'),radio=new FakeApps(old),before=radio.memory.slice(),headers=await readAppHeaders(radio),plan=planAppUpdate(headers,apps,manifest.abi);let backed;
 await installAppPack(radio,plan,headers,{backup:async records=>{assert.equal(records.length,4);records.forEach(r=>assert.deepEqual(r.bytes,before.slice(r.address,r.address+SLOT_SIZE)));backed=records;radio.backed=true;}});
 assert.equal(backed.length,4);for(const a of plan)assert.deepEqual(radio.memory.slice(a.address,a.address+a.bytes.length),a.bytes);
 for(let i=0;i<before.length;i++)if(!plan.some(a=>i>=a.address&&i<a.address+SLOT_SIZE))assert.equal(radio.memory[i],before[i],i.toString(16));
 assert.deepEqual(radio.calls.filter(c=>c.cmd===0x41).map(c=>c.addr),[9,3,7,5]);
});
test('failed backup and changed slot headers stop the operation before any erase',async()=>{const apps=await pack('dark'),radio=new FakeApps(apps),headers=await readAppHeaders(radio),plan=planAppUpdate(headers,apps,manifest.abi);await assert.rejects(installAppPack(radio,plan,headers,{backup:async()=>{throw new Error('backup failed');}}),/backup failed/);assert.ok(radio.calls.every(x=>x.cmd===0x44));radio.memory[SLOT_ADDRESSES[9]+20]^=1;await assert.rejects(installAppPack(radio,plan,headers,{backup:async()=>{}}),/changed/);assert.ok(radio.calls.every(x=>x.cmd===0x44));});
test('read-back mismatch aborts without erasing any later app slots',async()=>{const apps=await pack('dark'),radio=new FakeApps(apps),headers=await readAppHeaders(radio),plan=planAppUpdate(headers,apps,manifest.abi);radio.corrupt=true;await assert.rejects(installAppPack(radio,plan,headers,{backup:async()=>{radio.backed=true;}}),/read-back mismatch/);assert.equal(radio.calls.filter(c=>c.cmd===0x41).length,1);});
import {withAppSession} from '../js/apps-session.js';
class IdleExpiringLink {
 constructor(port){this.port=port;}
 async open(){this.port.opens++;this.port.open=true;}
 async handshake(){this.port.handshakes++;this.port.session=true;this.port.last=this.port.clock;}
 async send(cmd,addr,data){
  if(!this.port.session||this.port.clock-this.port.last>=2000)throw new Error('CPS idle timeout');
  this.port.clock+=5;this.port.last=this.port.clock;
  return this.port.radio.send(cmd,addr,data);
 }
 async end(){this.port.ends++;this.port.session=false;}
 async close(){this.port.open=false;this.port.closes++;}
}
test('app write opens a fresh session after a 32-second human confirmation pause',async()=>{
 const apps=await pack('dark'),radio=new FakeApps(apps),port={radio,clock:0,last:0,session:false,open:false,opens:0,closes:0,handshakes:0,ends:0};
 await withAppSession(IdleExpiringLink,port,async link=>planAppUpdate(await readAppHeaders(link),apps,manifest.abi));
 assert.equal(port.session,false);assert.equal(port.open,false);assert.ok(radio.calls.every(c=>c.cmd===0x44));
 port.clock+=32000; // User reads the plan, then confirms. No idle session is kept.
 await withAppSession(IdleExpiringLink,port,async link=>{
  const headers=await readAppHeaders(link),plan=planAppUpdate(headers,apps,manifest.abi);
  await installAppPack(link,plan,headers,{backup:async records=>{assert.equal(records.length,4);radio.backed=true;port.clock+=400;}});
 });
 assert.equal(port.handshakes,2);assert.equal(port.ends,2);assert.equal(port.closes,2);
 assert.equal(radio.calls.filter(c=>c.cmd===0x41).length,4);assert.equal(port.session,false);
});
test('failed app operation still ends and closes its short-lived session',async()=>{
 const port={radio:null,clock:0,last:0,session:false,open:false,opens:0,closes:0,handshakes:0,ends:0};
 await assert.rejects(withAppSession(IdleExpiringLink,port,async()=>{throw new Error('test failure');}),/test failure/);
 assert.equal(port.ends,1);assert.equal(port.closes,1);assert.equal(port.open,false);
});
