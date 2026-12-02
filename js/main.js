import {BootLink, verifyFirmware} from './protocol.js';

const $ = id => document.getElementById(id);
let owner = null, working = false, messagesDirty = false, boot = null;
let manifest = null, theme = 'dark', verified = null, compatibilityReviewed = false;
const serialAvailable = 'serial' in navigator && window.isSecureContext;
const tabs = [...document.querySelectorAll('[data-tab]')];

function setBusy(value, who) {
  if (value && owner && owner !== who) throw new Error('Another radio session is active. Disconnect it first.');
  if (value) owner = who;
  working = value;
  if (!value && owner === who) owner = null;
  document.body.classList.toggle('radio-busy', working);
  for (const tab of tabs) tab.disabled = working;
  $('appearance').disabled = working;
  $('connection-state').textContent = working ? `${who === 'channels' ? 'Programming' : who==='apps'?'Apps':'Firmware'} session active` : boot ? 'Bootloader connected' : 'No radio session';
  $('global-state').textContent = working ? 'Keep the cable connected and the page open.' : 'Your files stay in your browser.';
  for(const b of document.querySelectorAll('[data-library], [data-flow], [data-select-theme]'))b.disabled=working;
  window.UVApps?.updateControls();
  updateFirmwareControls();
}
async function closeBoot() {
  if (boot) { const link = boot; boot = null; await link.close(); }
  $('boot-status').textContent = 'Disconnected. Enter boot mode before reconnecting.';
  $('disconnect-boot').classList.add('hidden');
  if (!working) owner = null;
  $('connection-state').textContent = 'No radio session';
  updateFirmwareControls();
}
async function showTab(name, changeHash = true) {
  if (!['firmware','channels','messages','guide'].includes(name) || working) return;
  if (name !== 'firmware' && boot) await closeBoot();
  if (name !== 'firmware') await window.UVApps?.disconnect();
  const selectedTab=name==='messages'?'channels':name;
  tabs.forEach(tab => {const selected=tab.dataset.tab===selectedTab;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
  for(const panel of document.querySelectorAll('main > [role="tabpanel"]'))panel.hidden=panel.id!==name+'-panel';
  for(const b of document.querySelectorAll('[data-library]'))b.setAttribute('aria-pressed',String(b.dataset.library===name));
  document.body.dataset.view=name;
  if (changeHash) history.replaceState(null, '', '#'+name);
}
window.UVApp = {
  setBusy, showTab,
  isBusyOtherThan: who => Boolean((owner && owner !== who)||(window.UVApps?.connected() && who!=='apps')),
  isBusy:()=>working,
  assertRadioAccess: who => { if (!serialAvailable) throw new Error('Use desktop Chrome or Edge over HTTPS or localhost.'); if (boot || (window.UVApps?.connected() && who!=='apps') || (owner && owner !== who)) throw new Error('Another radio session is active. Disconnect it first.'); },
  markMessagesDirty: () => { messagesDirty = true; },
  markMessagesSaved: () => { messagesDirty = false; },
  confirmMessages: fn => { if (working) return; $('message-confirm').showModal(); $('message-confirm-write').onclick=()=>{$('message-confirm').close(); fn();}; }
};
for (const tab of tabs) {
  tab.onclick = () => showTab(tab.dataset.tab);
  tab.onkeydown = event => {if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return; event.preventDefault(); const i=tabs.indexOf(tab); const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length; tabs[next].focus(); showTab(tabs[next].dataset.tab);};
}
window.addEventListener('hashchange', () => showTab(location.hash.slice(1),false));
$('message-cancel').onclick = () => $('message-confirm').close();
$('appearance').onclick = () => { const next=document.documentElement.dataset.appearance==='dark'?'light':'dark'; document.documentElement.dataset.appearance=next; try{localStorage.setItem('uv-workbench-appearance',next);}catch{} };
try { const saved=localStorage.getItem('uv-workbench-appearance'); if (['dark','light'].includes(saved)) document.documentElement.dataset.appearance=saved; } catch {}
if (!serialAvailable) $('browser-notice').classList.remove('hidden');
window.addEventListener('beforeunload', event => { if (working || messagesDirty || window.UVChannels?.isDirty()) { event.preventDefault(); event.returnValue=''; } });

function release() {return manifest?.releases.find(item=>item.id===theme);}
function log(message) { const line=new Date().toLocaleTimeString('en-GB')+'  '+message; $('firmware-log').textContent += line+'\n'; }
function errorText(error) { return error.name==='NotFoundError'?'No serial port selected.':error.name==='NetworkError'?'The port is busy or disconnected. Close other radio programs.':error.message || String(error); }
function updateFirmwareControls() {
  const item=release();
  $('prepare-firmware').disabled=working || !item?.installable;
  $('connect-boot').disabled=working || !serialAvailable || Boolean(boot) || !verified;
  $('disconnect-boot').disabled=working;
  $('confirm-model').disabled=working || !compatibilityReviewed;
  for (const button of document.querySelectorAll('[data-theme], [data-select-theme]')) button.disabled=working;
  $('flash-firmware').disabled=working || !verified || !boot || !compatibilityReviewed || !$('confirm-model').checked || !item?.installable;
}
$('hardware-compatibility').addEventListener('toggle',()=>{
  if($('hardware-compatibility').open){
    compatibilityReviewed=true;
    $('compatibility-hint').textContent='Read the hardware code on the factory screen or your saved photo, then confirm the exact match below.';
    updateFirmwareControls();
  }
});
let activeFlow=null;
function collapseFlows(){
  document.querySelectorAll('[data-flow]').forEach(b=>b.setAttribute('aria-expanded','false'));
  $('flow-firmware').hidden=true;$('flow-apps').hidden=true;activeFlow=null;
}
function renderSelectedTheme(){
  const label=theme==='dark'?'Dark':'Light',item=release();
  for(const button of document.querySelectorAll('[data-select-theme]'))button.setAttribute('aria-pressed',String(button.dataset.selectTheme===theme));
  for(const button of document.querySelectorAll('[data-flow]'))button.dataset.theme=theme;
  $('selected-pack-title').textContent=label+' complete pack';
  $('selected-pack-apps').textContent='10 apps · Mountains boot screen';
  $('action-label-firmware').textContent='Install '+label+' firmware';$('action-label-apps').textContent='Install '+label+' pack';
  $('firmware-version').textContent=item?`v${item.version} · ${item.payloadBytes.toLocaleString('en-GB')} bytes`:'Releases unavailable';
  $('firmware-release-note').textContent=item?.note||'';
  $('apps-theme').textContent=label;
  $('apps-pack-description').textContent=`The complete ${label} pack installs all ten apps in the correct slots plus the mountains boot image. It works with OEM app data after Step 1, empty slots, partial installs and earlier custom layouts.`;
}
async function selectTheme(value){
  if(working||value===theme||!['light','dark'].includes(value))return;
  if(boot)await closeBoot();await window.UVApps?.disconnect();
  collapseFlows();theme=value;verified=null;
  $('firmware-file-status').textContent='No firmware loaded yet.';$('firmware-file-status').className='status-line';
  $('firmware-progress').value=0;$('firmware-count').textContent='0 / 60';$('firmware-progress-label').textContent='Prepare the file and connect to continue.';
  renderSelectedTheme();window.UVApps?.setTheme(theme);updateFirmwareControls();
}
async function selectFlow(button){
  if(working)return;
  const flow=button.dataset.flow,collapse=activeFlow===flow;
  if(boot)await closeBoot();await window.UVApps?.disconnect();
  if(working)return;
  collapseFlows();
  if(!collapse){renderSelectedTheme();window.UVApps?.setTheme(theme);$('flow-'+flow).hidden=false;button.setAttribute('aria-expanded','true');activeFlow=flow;}
  updateFirmwareControls();
}
for(const button of document.querySelectorAll('[data-select-theme]')){
  button.onclick=()=>selectTheme(button.dataset.selectTheme).catch(e=>log(errorText(e)));
  button.onkeydown=e=>{if(working||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=button.dataset.selectTheme==='dark'?'light':'dark';document.querySelector(`[data-select-theme="${next}"]`).focus();selectTheme(next).catch(error=>log(errorText(error)));};
}
for(const button of document.querySelectorAll('[data-flow]'))button.onclick=()=>selectFlow(button).catch(error=>log(errorText(error)));
for(const button of document.querySelectorAll('[data-library]'))button.onclick=()=>showTab(button.dataset.library);
for(const details of document.querySelectorAll('#firmware-panel details'))details.querySelector('summary')?.addEventListener('click',e=>{if(working)e.preventDefault();});
$('confirm-model').onchange = updateFirmwareControls;
$('prepare-firmware').onclick=async()=>{
  if(working || !release()?.installable)return;
  setBusy(true,'firmware');verified=null;
  $('firmware-file-status').textContent='Downloading the complete firmware and checking SHA-256…';
  try {
    const item=release();
    const response=await fetch(new URL(item.file,document.baseURI),{cache:'no-store'});
    if(!response.ok)throw new Error('Firmware download failed. Nothing was written.');
    const bytes=new Uint8Array(await response.arrayBuffer());
    verified=await verifyFirmware(bytes,item);
    $('firmware-file-status').textContent=`SHA-256 verified · ${verified.size.toLocaleString('en-GB')} bytes · fully loaded in this browser`;
    $('firmware-file-status').className='status-line ok';
    $('firmware-progress-label').textContent='File ready. Connect the radio in boot mode.';
    log(`Verified ${item.label} v${item.version}: ${verified.hash}`);
  } catch(error){$('firmware-file-status').textContent=errorText(error);$('firmware-file-status').className='status-line err';log(errorText(error));}
  finally{setBusy(false,'firmware');}
};
$('connect-boot').onclick=async()=>{
  if(working||!serialAvailable||!verified||boot)return;
  setBusy(true,'firmware');let link;
  try {
    const port=await navigator.serial.requestPort();
    link=new BootLink(port,log);await link.open();await link.handshake();boot=link;
    $('boot-status').textContent='Bootloader answered. Hardware model is NOT automatically verified.';
    $('boot-status').className='status-line ok';$('disconnect-boot').classList.remove('hidden');
    log('Bootloader connected. Manual hardware confirmation is required.');
  }catch(error){await link?.close();$('boot-status').textContent=errorText(error);$('boot-status').className='status-line err';}
  finally{setBusy(false,'firmware');}
};
$('disconnect-boot').onclick=closeBoot;
$('flash-firmware').onclick=()=>{
  if($('flash-firmware').disabled)return;
  $('confirm-no-oem').checked=false;$('firmware-confirm-write').disabled=true;
  $('confirm-release').textContent=`${release().label} v${release().version}`;
  $('firmware-confirm').showModal();
};
$('confirm-no-oem').onchange=()=>{$('firmware-confirm-write').disabled=!$('confirm-no-oem').checked;};
$('firmware-cancel').onclick=()=>{$('firmware-confirm').close();};
$('firmware-confirm-write').onclick=async()=>{
  if(!compatibilityReviewed||!$('confirm-no-oem').checked||!$('confirm-model').checked||!verified||!boot||working)return;
  $('firmware-confirm').close();const link=boot;setBusy(true,'firmware');
  $('firmware-progress').value=0;$('firmware-progress').max=verified.packages;
  let wake;
  try{
    try{wake=await navigator.wakeLock?.request('screen');}catch{}
    log('Starting application update. Keep the page and USB cable connected.');
    $('firmware-progress-label').textContent='Writing firmware. Do not disconnect.';
    await link.flash(verified,(count,total)=>{$('firmware-progress').value=count;$('firmware-count').textContent=`${count} / ${total}`;$('firmware-progress-label').textContent=count===total?'All packages acknowledged. Finalising…':'Writing firmware. Do not disconnect.';});
    $('firmware-progress-label').textContent='Complete — final acknowledgement received.';
    $('boot-status').textContent='Firmware transfer complete. Disconnect the cable and check the radio starts.';
    log('FLASH COMPLETE. Acknowledged by radio; check the display to verify operation.');
  }catch(error){$('firmware-progress-label').textContent='Update not confirmed. Read the transfer log.';$('boot-status').textContent=errorText(error);$('boot-status').className='status-line err';log('NOT COMPLETE: '+errorText(error));log('Reconnect in boot mode before retrying the entire firmware.');}
  finally{await wake?.release().catch(()=>{});await link.close();boot=null;$('disconnect-boot').classList.add('hidden');setBusy(false,'firmware');}
};
document.addEventListener('visibilitychange',()=>{if(working && document.hidden)log('Page is hidden. Keep this page open and the computer awake.');});
if(serialAvailable)navigator.serial.addEventListener('disconnect',()=>{if(boot && !working)closeBoot();});

try{
  const response=await fetch('./firmware/manifest.json',{cache:'no-store'});if(!response.ok)throw new Error('Release manifest is unavailable.');
  manifest=await response.json();if(manifest.schema!==1||manifest.hardware!=='5RHNRFB-YP07'||!Array.isArray(manifest.releases))throw new Error('Unsupported release manifest.');
  renderSelectedTheme();
}catch(error){$('firmware-version').textContent='Releases unavailable';$('firmware-file-status').textContent=errorText(error);manifest=null;}
try{await import('./channels.js');await import('./apps-ui.js');}catch(error){$('notice').textContent='Channel editor failed to load: '+errorText(error);$('notice').className='err';}
updateFirmwareControls();showTab(location.hash.slice(1)||'firmware',false);
