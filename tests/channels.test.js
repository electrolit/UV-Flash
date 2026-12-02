import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';

// Execute the actual editor codec in isolation, without DOM or serial permissions.
const script=await readFile(new URL('../js/channels.js',import.meta.url),'utf8');
const prefix=script.split('/* ---------- app state ---------- */')[0].replace(/^import .*?;\s*$/mg,'');
const quick=script.slice(script.indexOf('const QUICK_DEFAULTS'),script.indexOf('const quickInputs'));
const fakeSource=await readFile(new URL('./fake-cps.txt',import.meta.url),'utf8');
const context=vm.createContext({TextEncoder,Uint8Array,DataView,performance,setTimeout,clearTimeout,ReadableStream,WritableStream});
vm.runInContext(prefix+quick+fakeSource+';globalThis.codec={encode,decode,buildTable,channelsFromCsv,decodeBands,sameBytes,touchedSectors,quickBytes,quickFromBytes,quickClean,validate,UK_CSV,BUILTIN_CSV,QUICK_DEFAULTS,Link,FakeRadio,writeSectors};})();',context);
const c=context.codec;
for(const [name,csv,count] of [['UK/London',c.UK_CSV,26],['Clark County',c.BUILTIN_CSV,349]]){
  test(`${name}: complete channel records and bands round-trip without data loss`,()=>{
    const parsed=c.channelsFromCsv(csv);assert.equal(parsed.chans.length,count);
    const table=c.buildTable(parsed.chans,parsed.bands);assert.equal(table.length,1016*32);
    for(const channel of parsed.chans){const index=channel.num-1;const record=table.subarray(index*32,index*32+32);assert.ok(c.sameBytes(c.encode(c.decode(table,index)),record),`channel ${channel.num}`);}
    assert.equal(JSON.stringify(c.decodeBands(table)),JSON.stringify(parsed.bands));
    assert.equal(c.touchedSectors(table,table.slice()).length,0);
    const changed=table.slice();changed[129*32]^=1;assert.deepEqual(Array.from(c.touchedSectors(table,changed)),[1]);
  });
}
test('airband and RX-only encoding preserves blank transmit frequencies',()=>{
  const parsed=c.channelsFromCsv(c.UK_CSV);
  const air=parsed.chans.find(x=>x.mode==='AM');assert.ok(air);assert.equal(air.duplex,'off');
  assert.ok(Array.from(c.encode(air).slice(4,8)).every(x=>x===255));
});
test('quick messages match the TEXT app record layout and defaults',()=>{
  const list=Array.from(c.QUICK_DEFAULTS);const data=c.quickBytes(list);
  assert.equal(data.length,1024);assert.equal(data[0],0x51);assert.equal(data[1],9);
  assert.deepEqual(Array.from(c.quickFromBytes(data).list),list);
  assert.equal(c.quickClean('lowercase ☃'),'LOWERCASE ');
  assert.equal(c.quickClean('X'.repeat(80)).length,50);
  assert.deepEqual(Array.from(c.quickFromBytes(new Uint8Array(640).fill(255)).list),list);
});
test('channel validation rejects invalid frequencies and offsets',()=>{
  const channel=c.channelsFromCsv(c.UK_CSV).chans[0];
  assert.ok(c.validate({...channel,freq:'not-a-frequency'}));
  assert.ok(c.validate({...channel,duplex:'+',offset:'bad'}));
});
test('sector writes keep adjacent channels and band records, with read-back verification',async()=>{
  const parsed=c.channelsFromCsv(c.BUILTIN_CSV);const original=c.buildTable(parsed.chans,parsed.bands);
  const radio=new c.FakeRadio(original),link=new c.Link(radio);await link.open();await link.handshake();
  const target=original.slice();target[9*32+20]^=1;
  const bad=await c.writeSectors(link,target,c.touchedSectors(original,target));
  assert.equal(bad.length,0);assert.ok(c.sameBytes(radio.flash.subarray(0,target.length),target));
  assert.deepEqual(Array.from(radio.erases),[0]);await link.end();await link.close();
});
test('lost write acknowledgement retries without re-erasing the same sector',async()=>{
  const parsed=c.channelsFromCsv(c.UK_CSV);const original=c.buildTable(parsed.chans,parsed.bands);
  const radio=new c.FakeRadio(original),link=new c.Link(radio);let dropped=false;
  const reply=radio.reply.bind(radio);radio.reply=frame=>{if(frame[1]===0x57&&!dropped){dropped=true;return;}reply(frame);};
  await link.open();await link.handshake();
  // Keep the production retry path; shorten only the receive deadline in this test.
  const recv=link.recvFrame.bind(link);link.recvFrame=()=>recv(performance.now()+12);
  const target=original.slice();target[20]^=1;
  assert.equal((await c.writeSectors(link,target,[0])).length,0);
  assert.equal(radio.writes,129);assert.deepEqual(Array.from(radio.erases),[0]);
  assert.ok(c.sameBytes(radio.flash.subarray(0,target.length),target));await link.close();
});
test('channel read-back mismatch is reported as a failed sector',async()=>{
  const parsed=c.channelsFromCsv(c.UK_CSV);const original=c.buildTable(parsed.chans,parsed.bands);
  const radio=new c.FakeRadio(original),link=new c.Link(radio);await link.open();await link.handshake();radio.corruptAddr=20;
  assert.deepEqual(Array.from(await c.writeSectors(link,original,[0])),[0]);await link.close();
});
