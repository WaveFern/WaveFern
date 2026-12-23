/* ---------- update notice ----------
   Every 5 minutes while visible (and on tab return, focus, reconnect, with retry after a failed fetch) checks version.json on the server:
   about 60 bytes {v: build id, n: history length, s: shown number}, written at deploy by tools/build-site.js from version.js.
   It used to download all of version.js (128 KB zipped) every 20 seconds.
   Any newer build (patch included) shows the notice with the player-facing number (v2.N).
   Update saves the game (and to the cloud when signed in), refreshes the cached game files, then reloads. */
const UPD={seen:null,busy:0};
/* never checks while hidden (no battery drain). Calls closer than 60 s apart are skipped; a failed fetch retries after 5/10/20/40 s.
   version.json only exists on the deployed site: a local copy gets a 404 and stays quiet. */
UPD.last=0;UPD.fail=0;UPD.rt=0;UPD.every=300000;UPD.gap=60000;
function updCheck(force){if(UPD.busy||location.protocol=='file:'||document.hidden)return;
 const n=Date.now();if(!force&&n-UPD.last<UPD.gap)return;UPD.last=n;clearTimeout(UPD.rt);
 fetch('version.json?t='+n,{cache:'no-store'}).then(r=>r.ok?r.json():r.status==404?null:Promise.reject()).then(d=>{UPD.fail=0;if(!d||typeof d.v!='string'||!/^v\d+\.\d+\.\d+$/.test(d.v))return;
  /* v56.0.232: also needs the server history to be at least as long as ours, so a build that is ahead of the deployed one (v2.612 running, v2.611 live) never offers a downgrade */
  if(updNewer(d.v,GAME_VERSION)&&(typeof VERSION_HISTORY=='undefined'||+d.n>=VERSION_HISTORY.length)&&d.v!=UPD.seen)updShow(d.v,/^v[12]\.\d+$/.test(d.s||'')?d.s:d.v)}).catch(()=>{if(UPD.fail<4)UPD.rt=setTimeout(()=>updCheck(1),5000*Math.pow(2,UPD.fail++))})}
/* v56.0.118: any newer build (major, minor or patch) triggers the notice, since players now see every build as its own v2.N number.
   Compares the build ids part by part: 'v56.0.118' > 'v56.0.117'. */
function updNewer(a,b){const p=v=>String(v).replace(/^v/,'').split('.').map(x=>parseInt(x,10)||0);const x=p(a),y=p(b);
 for(let i=0;i<3;i++){if((x[i]||0)!=(y[i]||0))return(x[i]||0)>(y[i]||0)}return false}
function updShow(v,shown){UPD.seen=v;let d=document.getElementById('upd');if(!d){d=document.createElement('div');d.id='upd';document.body.appendChild(d)}
 d.style.cssText='position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:10px;max-width:calc(100% - 24px);padding:8px 10px 8px 14px;background:var(--p);color:var(--t);border:2px solid var(--g);border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.5);font-size:13px';
 let tried=0;try{tried=sessionStorage.getItem('fw_upd')==v}catch(e){}
 d.innerHTML=`<span>${tried?'The update to':'New version'} <b style="color:var(--g)">${shown||v}</b> ${tried?'did not load. Press again, or hard refresh (Ctrl+Shift+R)':'is out'}</span><button id=updGo class=go style="margin:0;padding:5px 12px">${tried?'Retry':'Update'}</button><button title="Later" onclick="updLater()" style="margin:0;padding:5px 8px;background:none;border:none;color:var(--m)">✕</button>`;
 document.getElementById('updGo').onclick=updGo}
/* dismissed notices come back after 5 minutes if the game is still out of date */
function updLater(){const d=document.getElementById('upd');if(d)d.remove();setTimeout(()=>{UPD.seen=null},300000)}
function updGo(){if(UPD.busy)return;UPD.busy=1;try{sessionStorage.setItem('fw_upd',UPD.seen)}catch(e){}
 const retry=document.getElementById('updGo')&&document.getElementById('updGo').textContent=='Retry';const b=document.getElementById('updGo');if(b){b.textContent='Saving…';b.disabled=true}
 try{autoSave()}catch(e){}
 const wait=(p,ms)=>Promise.race([Promise.resolve(p).catch(()=>{}),new Promise(r=>setTimeout(r,ms))]);
 const cloud=typeof csPush=='function'&&typeof FBU!='undefined'&&FBU?wait(csPush(1),5000):null;
 /* pull fresh copies of the page, scripts and styles into the browser cache so the reload runs the new version */
 /* v49.74: only the files that actually changed are re-downloaded. Every script is addressed as name.js?v=<version>, so a file whose
    address is the same as the one already loaded is still good in the cache; before, all ~200 files were forced to re-download. */
 const have=new Set(window.__FWL||[...document.querySelectorAll('script[src],link[rel=stylesheet][href]')].map(e=>e.getAttribute('src')||e.getAttribute('href')));
 const fresh=wait(fetch(location.pathname,{cache:'reload'}).then(r=>r.text()).then(h=>{
  const urls=[...h.matchAll(/<(?:script|link)[^>]*?\s(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(u=>!/^(https?:)?\/\//.test(u)&&!/^(data|mailto):/.test(u)&&!/\.(png|svg|ico)(\?|$)/.test(u));
  const todo=urls.filter(u=>!have.has(u)||/(^|\/)version\.js(\?|$)/.test(u));/* version.js is always refreshed: if its cached copy is stale the page keeps reporting the old version and the notice loops */
  if(window.FW_DEV)todo.push('/dev/bundle.json');
  return Promise.all(todo.map(u=>fetch(u,{cache:'reload'}).catch(()=>{})))}).catch(()=>{}),8000);
 Promise.all([cloud,fresh]).then(()=>{if(b)b.textContent='Updating…';location.replace(location.pathname+'?r='+Date.now())})}
setTimeout(updCheck,5000);setInterval(updCheck,UPD.every);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updCheck()});
['focus','pageshow','online'].forEach(e=>addEventListener(e,()=>updCheck()));

/* v57.0.67: sw.js keeps the last game files for faster returns and offline play. Only in the built game, after everything else has settled */
if(window.FWB_OK&&'serviceWorker' in navigator&&!window.FW_DEV)addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('/sw.js').catch(e=>console.warn('offline copy not available:',e&&e.message)),8000));
