import {withAppSession} from './apps-session.js';
import {verifyApp,readAppHeaders} from './apps-protocol.js';
import {FULL_APP_NAMES,verifyLogo,planFullInstall,installFullPack,encodeFullBackup} from './full-install.js';
const $=id=>document.getElementById(id);
let theme='dark',link=null,plan=null,headers=null,verifiedPort=null,verifiedApps=null,verifiedLogo=null;
const enabled='serial' in navigator&&window.isSecureContext;
const log=s=>{$('apps-log').textContent+=new Date().toLocaleTimeString('en-GB')+'  '+s+'\n';};
function status(s,bad=false){$('apps-status').textContent=s;$('apps-status').className='status-line '+(bad?'err':'');}
function updateControls(){
 const busy=window.UVApp.isBusy(),ready=Boolean(verifiedPort||link);
 $('apps-model').disabled=busy||ready;$('apps-connect').disabled=busy||!enabled||!$('apps-model').checked||ready;
 $('apps-disconnect').disabled=busy;$('apps-disconnect').hidden=!ready;
 $('apps-write').disabled=busy||!verifiedPort||!plan||!$('apps-model').checked;
}
async function disconnect(){
 if(link)throw new Error('Wait for the current app operation to finish.');
 verifiedPort=null;verifiedApps=null;verifiedLogo=null;plan=null;headers=null;
 status('Disconnected. Check the radio again before writing.');$('connection-state').textContent='No radio session';updateControls();
}
window.UVApps={connected:()=>Boolean(verifiedPort||link),updateControls,disconnect,setTheme:value=>{
 theme=value;$('apps-plan').textContent='';$('apps-progress').value=0;
 status('After writing firmware, connect with the radio on its normal screen.');updateControls();
}};
$('apps-model').onchange=updateControls;
$('apps-disconnect').onclick=()=>disconnect().catch(e=>status(e.message,true));
$('apps-connect').onclick=async()=>{
 if($('apps-connect').disabled)return;
 window.UVApp.setBusy(true,'apps');$('apps-plan').textContent='';
 try{
  status('Choose the programming cable port…');const port=await navigator.serial.requestPort();
  const response=await fetch('./apps/manifest.json',{cache:'no-store'});if(!response.ok)throw new Error('Complete pack manifest unavailable.');
  const manifest=await response.json();
  if(manifest.schema!==2||manifest.installMode!=='complete'||manifest.hardware!=='5RHNRFB-YP07'||manifest.abi!==0xdec616e9||!Array.isArray(manifest.packs[theme])||JSON.stringify(manifest.packs[theme].map(a=>a.name))!==JSON.stringify(FULL_APP_NAMES))throw new Error('Unsupported or incomplete app pack.');
  const apps=[];
  for(const item of manifest.packs[theme]){
   const r=await fetch(item.file,{cache:'no-store'});if(!r.ok)throw new Error('Complete app download failed.');
   apps.push(await verifyApp(new Uint8Array(await r.arrayBuffer()),item,manifest.abi));
  }
  const logoResponse=await fetch(manifest.logo.file,{cache:'no-store'});if(!logoResponse.ok)throw new Error('Boot image download failed.');
  const logo=await verifyLogo(new Uint8Array(await logoResponse.arrayBuffer()),manifest.logo);
  await withAppSession(window.UVChannels.Link,port,async active=>{
   link=active;status('Reading current app slots. OEM, empty and partial layouts can be replaced…');
   headers=await readAppHeaders(active);plan=planFullInstall(headers,apps,manifest.abi);
  });
  link=null;verifiedPort=port;verifiedApps=apps;verifiedLogo=logo;
  for(const item of plan){const li=document.createElement('li');li.textContent=`${item.slot+1}. ${item.name} · ${item.bytes.length.toLocaleString('en-GB')} bytes · replaces ${item.previous}`;$('apps-plan').append(li);}
  const li=document.createElement('li');li.textContent='Mountains boot image · 160 × 128 · SHA-256 verified';$('apps-plan').append(li);
  status('Complete pack verified. The radio restarts now. Confirm installation when ready; the page reconnects automatically.');
  log(theme.toUpperCase()+' complete pack verified: all 10 apps and mountains boot image. Check session ended.');
 }catch(e){link=null;verifiedPort=null;verifiedApps=null;verifiedLogo=null;plan=null;headers=null;status(e.message,true);log(e.message);}
 finally{link=null;window.UVApp.setBusy(false,'apps');if(verifiedPort)$('connection-state').textContent='Complete pack checked · ready';updateControls();}
};
$('apps-write').onclick=()=>{
 if($('apps-write').disabled)return;
 $('apps-confirm-text').textContent=`Install the complete ${theme==='dark'?'Dark':'Light'} pack: all 10 app slots plus the mountains boot image. Old apps and duplicates in these slots will be removed. Channels, FM favourites, settings and messages will be preserved. Hardware identification remains your responsibility.`;
 $('apps-confirm').showModal();
};
$('apps-cancel').onclick=()=>$('apps-confirm').close();
$('apps-confirm-write').onclick=async()=>{
 if(!verifiedPort||!verifiedApps||!verifiedLogo||!plan||window.UVApp.isBusy())return;
 $('apps-confirm').close();window.UVApp.setBusy(true,'apps');let wake;
 try{
  try{wake=await navigator.wakeLock?.request('screen');}catch{}
  log('Reconnecting after confirmation with a fresh normal-mode session.');status('Reconnecting. Keep the radio on its normal screen…');
  await withAppSession(window.UVChannels.Link,verifiedPort,async active=>{
   link=active;headers=await readAppHeaders(active);plan=planFullInstall(headers,verifiedApps,0xdec616e9);
   status('Backing up all app slots, boot image and current user data. This can take a few minutes.');
   await installFullPack(active,plan,headers,verifiedLogo,{log,progress:n=>{$('apps-progress').value=n;},backup:async snapshot=>{
    const data=await encodeFullBackup(snapshot,theme);
    const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='UV-5RH-complete-setup-backup-'+Date.now()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    status('Backup prepared. Replacing apps and boot image, then checking every written byte. Do not disconnect.');
   }});
  });
  link=null;await disconnect();status('Complete: all 10 apps and mountains boot image verified. User data unchanged. The radio is restarting.');
 }catch(e){link=null;log('NOT COMPLETE: '+e.message);try{await disconnect();}catch{}
  status('NOT COMPLETE: '+e.message+' Keep any downloaded backup. Reconnect and repeat the complete pack to finish.',true);
 }finally{link=null;await wake?.release().catch(()=>{});window.UVApp.setBusy(false,'apps');updateControls();}
};
updateControls();
