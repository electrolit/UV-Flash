import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {verifyApp,appHeader,SLOT_ADDRESSES,SLOT_SIZE,readAppHeaders} from '../js/apps-protocol.js';
import {FULL_APP_NAMES,LOGO_ADDRESS,LOGO_BYTES,PROTECTED_RANGES,verifyLogo,planFullInstall,installFullPack,encodeFullBackup,sha256} from '../js/full-install.js';
import {withAppSession} from '../js/apps-session.js';
const manifest=JSON.parse(await readFile(new URL('../apps/manifest.json',import.meta.url)));
const logo=await verifyLogo(new Uint8Array(await readFile(new URL('../'+manifest.logo.file.slice(2),import.meta.url))),manifest.logo);
async function pack(theme){const out=[];for(const a of manifest.packs[theme])out.push(await verifyApp(new Uint8Array(await readFile(new URL('../'+a.file.slice(2),import.meta.url))),a,manifest.abi));return out;}
class FullRadio {
 constructor(){this.memory=new Uint8Array(0x200000);for(let i=0;i<this.memory.length;i++)this.memory[i]=(i*17+93)&255;this.calls=[];this.backed=false;this.selected=null;this.corruptApp=-1;this.corruptLogo=false;this.failSlot=-1;this.expire=false;}
 async send(cmd,addr,data){
  if(this.expire)throw new Error('session expired');
  this.calls.push({cmd,addr});
  if(cmd===0x44){const start=addr*64,out=this.memory.slice(start,start+64);if(this.corruptApp===this.selected&&this.selected!==null&&start===SLOT_ADDRESSES[this.selected])out[20]^=1;return {data:out};}
  if(cmd===0x4c){const out=this.memory.slice(LOGO_ADDRESS+addr,LOGO_ADDRESS+addr+512);if(this.corruptLogo&&this.logoWritten&&addr===0)out[0]^=1;return {data:out};}
  assert.ok(this.backed,'write attempted before complete backup callback');
  if(cmd===0x41){assert.ok(Number.isInteger(addr)&&addr>=0&&addr<10);this.selected=addr;this.memory.fill(255,SLOT_ADDRESSES[addr],SLOT_ADDRESSES[addr]+SLOT_SIZE);return {data:new Uint8Array()};}
  if(cmd===0x61){assert.notEqual(this.selected,null);assert.equal(addr%512,0);assert.equal(data.length,512);assert.ok(addr+512<=SLOT_SIZE);if(this.failSlot===this.selected&&addr>=512)throw new Error('simulated cable interruption');this.write(SLOT_ADDRESSES[this.selected]+addr,data);return {data:new Uint8Array()};}
  if(cmd===0x6c){assert.equal(addr%512,0);assert.equal(data.length,512);assert.ok(addr+512<=LOGO_BYTES);if(addr===0)this.memory.fill(255,LOGO_ADDRESS,LOGO_ADDRESS+LOGO_BYTES);this.write(LOGO_ADDRESS+addr,data);this.logoWritten=true;return {data:new Uint8Array()};}
  throw new Error('Forbidden command '+cmd.toString(16));
 }
 write(start,data){for(let i=0;i<data.length;i++)this.memory[start+i]&=data[i];}
}
const erases=r=>r.calls.filter(c=>c.cmd===0x41||c.cmd===0x6c);
function assertOutsideUnchanged(before,after){
 const allowed=[{start:LOGO_ADDRESS,end:LOGO_ADDRESS+LOGO_BYTES},...SLOT_ADDRESSES.map(start=>({start,end:start+SLOT_SIZE}))].sort((a,b)=>a.start-b.start);let at=0;
 for(const range of allowed){assert.deepEqual(after.subarray(at,range.start),before.subarray(at,range.start));at=range.end;}assert.deepEqual(after.subarray(at),before.subarray(at));
}
function assertComplete(radio,apps){
 for(const a of apps){const b=radio.memory.subarray(SLOT_ADDRESSES[a.slot],SLOT_ADDRESSES[a.slot]+SLOT_SIZE);assert.deepEqual(b.subarray(0,a.bytes.length),a.bytes);assert.ok(b.subarray(a.bytes.length).every(v=>v===255));}
 assert.deepEqual(radio.memory.subarray(LOGO_ADDRESS,LOGO_ADDRESS+LOGO_BYTES),logo);
}
test('both complete packs contain ten ABI/CRC/hash-verified apps including multi-segment Settings and a verified mountains image',async()=>{
 assert.equal(manifest.schema,2);assert.equal(manifest.installMode,'complete');
 for(const t of ['light','dark']){const apps=await pack(t);assert.deepEqual(apps.map(a=>a.name),FULL_APP_NAMES);assert.deepEqual(apps.map(a=>a.slot),[0,1,2,3,4,5,6,7,8,9]);assert.equal(appHeader(apps[0].bytes).count,3);assert.equal(appHeader(apps[2].bytes).count,2);}
 assert.equal(logo.length,40960);const bad=logo.slice();bad[20]^=1;await assert.rejects(verifyLogo(bad,manifest.logo),/SHA-256/);
});
for(const theme of ['light','dark'])test(`first-time ${theme} setup replaces OEM garbage in all ten slots and boot image; all other flash stays identical`,async()=>{
 const apps=await pack(theme),radio=new FullRadio(),before=radio.memory.slice(),headers=await readAppHeaders(radio),plan=planFullInstall(headers,apps,manifest.abi);let saved;
 const result=await installFullPack(radio,plan,headers,logo,{backup:async snapshot=>{
  saved=snapshot;assert.equal(snapshot.slots.length,10);assert.equal(snapshot.protectedData.length,2);assert.equal(snapshot.logo.bytes.length,40960);
  for(const slot of snapshot.slots)assert.deepEqual(slot.bytes,before.slice(slot.address,slot.address+SLOT_SIZE));
  for(const p of snapshot.protectedData)assert.deepEqual(p.bytes,before.slice(p.address,p.address+p.bytes.length));radio.backed=true;
 }});
 assert.equal(result.rewritten,10);assert.equal(result.skipped,0);assert.equal(result.logoChanged,true);assert.deepEqual(radio.calls.filter(c=>c.cmd===0x41).map(c=>c.addr),[0,1,2,3,4,5,6,7,8,9]);assertComplete(radio,apps);assertOutsideUnchanged(before,radio.memory);
 const backup=await encodeFullBackup(saved,theme);assert.equal(backup.slots.length,10);assert.equal(backup.logo.sha256,await sha256(saved.logo.bytes));for(const slot of backup.slots){assert.equal(Buffer.from(slot.dataBase64,'base64').length,32768);assert.equal(await sha256(Buffer.from(slot.dataBase64,'base64')),slot.sha256);}assert.match(backup.note,/Not a complete OEM/);
});
test('complete setup repairs old duplicate and shuffled apps, then a repeat skips all matching slots without erasing',async()=>{
 const apps=await pack('light'),old=await pack('dark'),radio=new FullRadio();for(let i=0;i<10;i++)radio.memory.set(old[(i+3)%10].bytes,SLOT_ADDRESSES[i]);
 const before=radio.memory.slice(),headers=await readAppHeaders(radio),plan=planFullInstall(headers,apps,manifest.abi);
 await installFullPack(radio,plan,headers,logo,{backup:async()=>{radio.backed=true;}});assertComplete(radio,apps);assertOutsideUnchanged(before,radio.memory);
 const afterFirst=radio.memory.slice();radio.calls=[];radio.selected=null;
 const againHeaders=await readAppHeaders(radio);const result=await installFullPack(radio,planFullInstall(againHeaders,apps,manifest.abi),againHeaders,logo,{backup:async()=>{radio.backed=true;}});
 assert.equal(result.rewritten,0);assert.equal(result.skipped,10);assert.equal(result.logoChanged,false);assert.equal(erases(radio).length,0);assert.deepEqual(radio.memory,afterFirst);
});
test('missing/duplicate app layout, wrong destination and failed backup all stop before any erase',async()=>{
 const apps=await pack('dark'),radio=new FullRadio(),headers=await readAppHeaders(radio);
 assert.throws(()=>planFullInstall(headers,apps.slice(1),manifest.abi),/all ten/);
 const duplicate=apps.map(a=>({...a}));duplicate[8].slot=7;assert.throws(()=>planFullInstall(headers,duplicate,manifest.abi),/incorrect app slot/);
 const bad=planFullInstall(headers,apps,manifest.abi);bad[0].address=PROTECTED_RANGES[0].address;
 await assert.rejects(installFullPack(radio,bad,headers,logo,{backup:async()=>{}}),/destination/);assert.equal(erases(radio).length,0);
 await assert.rejects(installFullPack(radio,planFullInstall(headers,apps,manifest.abi),headers,logo,{backup:async()=>{throw new Error('cannot save backup');}}),/cannot save backup/);assert.equal(erases(radio).length,0);
});
test('corrupted cached app or expired session after backup cannot erase an app',async()=>{
 const apps=await pack('dark'),radio=new FullRadio(),headers=await readAppHeaders(radio),plan=planFullInstall(headers,apps,manifest.abi);
 const bad=plan.map(a=>({...a,bytes:a.bytes.slice()}));bad[0].bytes[300]^=1;
 await assert.rejects(installFullPack(radio,bad,headers,logo,{backup:async()=>{radio.backed=true;}}),/SHA-256/);assert.equal(erases(radio).length,0);
 await assert.rejects(installFullPack(radio,plan,headers,logo,{backup:async()=>{radio.backed=true;radio.expire=true;}}),/expired/);assert.equal(erases(radio).length,0);
});
test('read-back error stops before later slots or logo are written',async()=>{
 const apps=await pack('light'),radio=new FullRadio(),headers=await readAppHeaders(radio);radio.corruptApp=0;
 await assert.rejects(installFullPack(radio,planFullInstall(headers,apps,manifest.abi),headers,logo,{backup:async()=>{radio.backed=true;}}),/full-slot verification failed/);
 assert.deepEqual(radio.calls.filter(c=>c.cmd===0x41).map(c=>c.addr),[0]);assert.ok(!radio.calls.some(c=>c.cmd===0x6c));
});
test('interrupted fresh installation can be repeated, skips complete apps and finishes the partial slot and later apps',async()=>{
 const apps=await pack('dark'),radio=new FullRadio(),before=radio.memory.slice(),headers=await readAppHeaders(radio);radio.failSlot=4;
 await assert.rejects(installFullPack(radio,planFullInstall(headers,apps,manifest.abi),headers,logo,{backup:async()=>{radio.backed=true;}}),/interruption/);
 radio.failSlot=-1;radio.selected=null;const next=await readAppHeaders(radio);const result=await installFullPack(radio,planFullInstall(next,apps,manifest.abi),next,logo,{backup:async()=>{radio.backed=true;}});
 assert.equal(result.skipped,4);assert.equal(result.rewritten,6);assertComplete(radio,apps);assertOutsideUnchanged(before,radio.memory);
});
test('logo corruption is reported instead of claiming a complete install',async()=>{
 const apps=await pack('light'),radio=new FullRadio(),headers=await readAppHeaders(radio);radio.corruptLogo=true;
 await assert.rejects(installFullPack(radio,planFullInstall(headers,apps,manifest.abi),headers,logo,{backup:async()=>{radio.backed=true;}}),/Boot image verification failed/);
});
test('complete installer survives the human confirmation pause by using separate check/write sessions',async()=>{
 const apps=await pack('dark'),radio=new FullRadio(),port={radio,clock:0,last:0,session:false,handshakes:0,ends:0};
 class TimedLink{constructor(p){this.port=p;}async open(){}async close(){}async handshake(){port.session=true;port.last=port.clock;port.handshakes++;}async end(){port.session=false;port.ends++;}async send(cmd,addr,data){if(!port.session||port.clock-port.last>=2000)throw new Error('CPS idle timeout');port.clock+=2;port.last=port.clock;return radio.send(cmd,addr,data);}}
 await withAppSession(TimedLink,port,async link=>planFullInstall(await readAppHeaders(link),apps,manifest.abi));port.clock+=45000;
 await withAppSession(TimedLink,port,async link=>{const headers=await readAppHeaders(link);await installFullPack(link,planFullInstall(headers,apps,manifest.abi),headers,logo,{backup:async()=>{radio.backed=true;}});});
 assert.equal(port.handshakes,2);assert.equal(port.ends,2);assertComplete(radio,apps);
});
