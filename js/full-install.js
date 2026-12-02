// Full setup uses fixed app slots from Home v5.8, not names left by OEM firmware.
import {SLOT_ADDRESSES,SLOT_SIZE,appHeader,verifyApp,readFlash,readAppHeaders} from './apps-protocol.js';
export const FULL_APP_NAMES=Object.freeze(['SETTINGS','CHAN MGR','SEARCH/QT SCAN','SCOPE','BAND SWEEP','FOX HUNT','RPT FINDER','TEXT','FM','SPECTRUM']);
export const LOGO_ADDRESS=0xc0000,LOGO_BYTES=40960;
export const PROTECTED_RANGES=Object.freeze([{name:'channels-settings-FM-calibration',address:0,bytes:0x10000},{name:'messages-and-app-private-data',address:0x194000,bytes:0x4000}]);
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export async function sha256(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');}
export async function verifyLogo(bytes,item){
 if(!(bytes instanceof Uint8Array)||bytes.length!==LOGO_BYTES||item?.bytes!==LOGO_BYTES||item.width!==160||item.height!==128||await sha256(bytes)!==item.sha256)throw new Error('Boot image size or SHA-256 mismatch. Nothing written.');
 return bytes;
}
export function planFullInstall(headers,apps,abi){
 if(headers.length!==10||apps.length!==10)throw new Error('A complete pack must contain all ten apps. Nothing written.');
 const used=new Set();
 return FULL_APP_NAMES.map((name,slot)=>{
  const matches=apps.filter(a=>a.slot===slot&&a.name===name);
  if(matches.length!==1||used.has(slot))throw new Error('Incomplete, duplicate or incorrect app slot layout. Nothing written.');
  const app=matches[0],head=appHeader(app.bytes);
  if(app.abi!==abi||head.abi!==abi||head.name!==name||app.bytes.length>SLOT_SIZE)throw new Error('Full pack ABI or app name mismatch. Nothing written.');
  used.add(slot);let previous='OEM / empty / incomplete';
  try{previous=appHeader(headers[slot]).name;}catch{}
  return {...app,slot,address:SLOT_ADDRESSES[slot],previous};
 });
}
export async function readBootLogo(link,onProgress=()=>{}){
 const out=new Uint8Array(LOGO_BYTES);
 for(let off=0;off<LOGO_BYTES;off+=512){const r=await link.send(0x4c,off);if(r.data.length!==512)throw new Error('Unexpected boot image reply.');out.set(r.data,off);onProgress((off+512)/LOGO_BYTES);}
 return out;
}
export async function encodeFullBackup(snapshot,theme){
 const encode=async r=>({...r,bytes:undefined,length:r.bytes.length,sha256:await sha256(r.bytes),dataBase64:btoa(Array.from(r.bytes,b=>String.fromCharCode(b)).join(''))});
 const slots=[];for(const s of snapshot.slots)slots.push(await encode(s));
 const protectedData=[];for(const r of snapshot.protectedData)protectedData.push(await encode(r));
 return {schema:2,type:'uv5rh-complete-setup-backup',hardware:'5RHNRFB-YP07',theme,created:new Date().toISOString(),note:'External app slots, boot image and current user data only. Not a complete OEM firmware dump.',slots,logo:await encode(snapshot.logo),protectedData};
}
function validatePlan(plan,logo){
 if(plan.length!==10||!(logo instanceof Uint8Array)||logo.length!==LOGO_BYTES)throw new Error('Incomplete full installation plan.');
 for(let i=0;i<10;i++)if(plan[i].slot!==i||plan[i].address!==SLOT_ADDRESSES[i]||plan[i].name!==FULL_APP_NAMES[i]||!(plan[i].bytes instanceof Uint8Array)||plan[i].bytes.length<108||plan[i].bytes.length>SLOT_SIZE||appHeader(plan[i].bytes).name!==FULL_APP_NAMES[i])throw new Error('Invalid destination slot. Nothing written.');
}
export async function installFullPack(link,plan,headers,logo,{backup,progress=()=>{},log=()=>{}}){
 validatePlan(plan,logo);
 for(const app of plan)await verifyApp(app.bytes,{...app,bytes:app.bytes.length},0xdec616e9);
 if(typeof backup!=='function')throw new Error('A backup handler is required.');
 const fresh=await readAppHeaders(link);if(fresh.length!==headers.length||!fresh.every((h,i)=>equal(h,headers[i])))throw new Error('App slots changed. Reconnect before writing.');
 const snapshot={slots:[],logo:null,protectedData:[]};let done=0;
 const track=p=>progress((done+p)*35/13);
 for(const app of plan){
  log('Backing up app slot '+(app.slot+1)+' before replacement.');
  const bytes=await readFlash(link,app.address,SLOT_SIZE,track);
  if(!equal(bytes.subarray(0,128),headers[app.slot]))throw new Error('App header changed during backup. Nothing written.');
  snapshot.slots.push({slot:app.slot,address:app.address,name:app.previous,bytes});done++;
 }
 log('Backing up the existing boot image.');snapshot.logo={address:LOGO_ADDRESS,bytes:await readBootLogo(link,track)};done++;
 for(const range of PROTECTED_RANGES){log('Backing up '+range.name+'.');snapshot.protectedData.push({name:range.name,address:range.address,bytes:await readFlash(link,range.address,range.bytes,track)});done++;}
 await backup(snapshot);log('Complete setup backup downloaded before any erase.');
 // A save-file prompt must never allow an expired CPS session to reach erase.
 const afterDownload=await readAppHeaders(link);if(!afterDownload.every((h,i)=>equal(h,headers[i])))throw new Error('App slots changed while saving the backup. Nothing written.');
 let rewritten=0,skipped=0;
 for(let i=0;i<10;i++){
  const app=plan[i],want=new Uint8Array(SLOT_SIZE);want.fill(255);want.set(app.bytes);
  if(equal(snapshot.slots[i].bytes,want)){skipped++;log(app.name+' is already complete; no erase needed.');progress(35+(i+1)*5.5);continue;}
  log('Replacing slot '+(i+1)+': '+app.previous+' → '+app.name+'.');
  await link.send(0x41,i,new Uint8Array(),20000);rewritten++;
  const padded=new Uint8Array(Math.ceil(app.bytes.length/512)*512);padded.fill(255);padded.set(app.bytes);
  for(let off=0;off<padded.length;off+=512){await link.send(0x61,off,padded.subarray(off,off+512));progress(35+i*5.5+2*(off+512)/padded.length);}
  const actual=await readFlash(link,app.address,SLOT_SIZE,p=>progress(35+i*5.5+2+3.5*p));
  if(!equal(actual,want))throw new Error(app.name+' full-slot verification failed. Installation NOT complete.');
  log(app.name+' verified; unused slot space is erased.');
 }
 const logoChanged=!equal(snapshot.logo.bytes,logo);
 if(logoChanged){
  log('Installing the mountains boot image.');
  for(let off=0;off<LOGO_BYTES;off+=512){await link.send(0x6c,off,logo.subarray(off,off+512),off===0?20000:2000);progress(90+4*(off+512)/LOGO_BYTES);}
 }else log('Mountains boot image already installed.');
 if(!equal(await readBootLogo(link,p=>progress(94+3*p)),logo))throw new Error('Boot image verification failed. Installation NOT complete.');
 log('Mountains boot image verified.');
 for(let i=0;i<snapshot.protectedData.length;i++){
  const region=snapshot.protectedData[i];
  if(!equal(await readFlash(link,region.address,region.bytes.length,p=>progress(97+(i+p)*3/2)),region.bytes))throw new Error('Protected data changed: '+region.name+'. Keep the backup.');
 }
 const final=await readAppHeaders(link);
 for(let i=0;i<10;i++)if(!equal(final[i],plan[i].bytes.subarray(0,128)))throw new Error('Final app table differs. Installation NOT complete.');
 progress(100);log('COMPLETE: all ten apps, cleared slot tails and mountains logo verified. Channels, FM memories and private data unchanged.');
 return {rewritten,skipped,logoChanged};
}
