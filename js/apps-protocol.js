// App packages use the custom firmware's normal-mode CPS protocol.
export const SLOT_SIZE=32768;
export const SLOT_ADDRESSES=Object.freeze([...Array.from({length:9},(_,i)=>0x14c000+i*SLOT_SIZE),0x198000]);
const HEADER=108,ARENA=8192;
export function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
export function appHeader(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<HEADER||String.fromCharCode(...bytes.slice(0,4))!=='OVL1')throw new Error('Unsupported app header. Nothing written.');
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const count=bytes[8];if(count<1||count>4)throw new Error('Invalid app segment count.');
 return {abi:d.getUint32(4,true),name:new TextDecoder().decode(bytes.slice(12,28)).replace(/\0.*$/s,''),count};
}
export async function verifyApp(bytes,item,abi){
 const head=appHeader(bytes);
 if(bytes.length!==item.bytes||bytes.length>SLOT_SIZE||head.abi!==abi||head.name!==item.name)throw new Error('App name, size or ABI mismatch. Nothing written.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==item.sha256)throw new Error('App SHA-256 mismatch. Nothing written.');
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let end=HEADER;
 for(let i=0;i<head.count;i++){
  const at=28+i*20,offset=d.getUint32(at,true),len=d.getUint32(at+4,true),bss=d.getUint32(at+8,true),entry=d.getUint32(at+12,true),crc=d.getUint32(at+16,true);
  if(offset<end||len===0||offset+len>bytes.length||len+bss>ARENA||!(entry&1)||(entry&~1)>=len||crc32(bytes.subarray(offset,offset+len))!==crc)throw new Error('Invalid app segment or CRC. Nothing written.');
  end=offset+len;
 }
 return {...item,bytes,abi:head.abi};
}
export async function readFlash(link,address,size,onProgress=()=>{}){
 if(address%64||size<1||!Number.isInteger(size)||address<0||address+size>0x200000)throw new Error('Invalid app read range.');
 const bytes=new Uint8Array(Math.ceil(size/64)*64);
 for(let off=0;off<bytes.length;off+=64){const r=await link.send(0x44,(address+off)/64);if(r.data.length!==64)throw new Error('Unexpected raw flash reply.');bytes.set(r.data,off);if(off%512===0||off+64===bytes.length)onProgress((off+64)/bytes.length);}
 return bytes.slice(0,size);
}
export async function readAppHeaders(link){return await PromiseSequential(SLOT_ADDRESSES.map(address=>()=>readFlash(link,address,128)));}
async function PromiseSequential(tasks){const out=[];for(const task of tasks)out.push(await task());return out;}
export function planAppUpdate(headers,apps,abi){
 if(headers.length!==SLOT_ADDRESSES.length||!apps.length)throw new Error('Incomplete app plan.');
 const used=new Set();
 return apps.map(app=>{
  const matches=[];headers.forEach((h,i)=>{try{const head=appHeader(h);if(head.name===app.name)matches.push({slot:i,head});}catch{}});
  if(matches.length!==1)throw new Error(`Expected exactly one installed ${app.name} app. Nothing written.`);
  const {slot,head}=matches[0];if(head.abi!==abi||app.abi!==abi||used.has(slot))throw new Error('Installed app ABI mismatch. Nothing written.');
  used.add(slot);return {...app,slot,address:SLOT_ADDRESSES[slot]};
 });
}
function equal(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i]);}
export async function installAppPack(link,plan,headers,{backup,progress=()=>{},log=()=>{}}){
 if(typeof backup!=='function')throw new Error('A backup handler is required.');
 // Recheck the connected slots before backing up, then back up every target before the first erase.
 const fresh=await readAppHeaders(link);if(!fresh.every((h,i)=>equal(h,headers[i])))throw new Error('Installed apps changed. Reconnect before writing.');
 const records=[];const used=new Set();
 for(const item of plan){
  if(!Number.isInteger(item.slot)||used.has(item.slot)||item.address!==SLOT_ADDRESSES[item.slot]||!(item.bytes instanceof Uint8Array)||item.bytes.length<HEADER||item.bytes.length>SLOT_SIZE)throw new Error('Invalid destination slot.');
  const current=appHeader(fresh[item.slot]),next=appHeader(item.bytes);
  if(current.name!==next.name||current.abi!==next.abi)throw new Error('Destination app mismatch.');used.add(item.slot);
  log('Backing up '+item.name);records.push({name:item.name,slot:item.slot,address:item.address,bytes:await readFlash(link,item.address,SLOT_SIZE)});
 }
 await backup(records);log('Backup downloaded before writing.');progress(10);
 for(let index=0;index<plan.length;index++){
  const app=plan[index];log('Writing '+app.name+' to slot '+(app.slot+1));
  await link.send(0x41,app.slot,new Uint8Array(),20000);
  const padded=new Uint8Array(Math.ceil(app.bytes.length/512)*512);padded.fill(255);padded.set(app.bytes);
  for(let off=0;off<padded.length;off+=512){await link.send(0x61,off,padded.subarray(off,off+512));progress(10+(index+(off+512)/padded.length)*80/plan.length);}
  if(!equal(await readFlash(link,app.address,app.bytes.length),app.bytes))throw new Error(app.name+' read-back mismatch. Installation NOT confirmed.');
  log(app.name+' read-back verified.');
 }
 const after=await readAppHeaders(link);
 for(let i=0;i<headers.length;i++)if(!used.has(i)&&!equal(after[i],headers[i]))throw new Error('An unrelated app header changed. Installation NOT confirmed.');
 progress(100);log('All apps verified; other app headers unchanged.');
}
