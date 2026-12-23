/* ---------- v26.119: Google Analytics (Firebase Analytics) ----------
   Uses the measurementId in FB_CFG (86-google-signin.js). If it is missing or a PASTE_ placeholder, nothing loads.
   Events carry no personal data: no names, emails, save codes or account ids, only counts like the in-game day.
   Players can turn it off in Settings > Game (kept in localStorage key fw_an, so it applies to every career on this device).
   v49.30.1: consent first. Nothing loads until the player answers the notice (fw_an_seen), so new players are off until they allow it. */
const AN={on:(()=>{try{return localStorage.getItem('fw_an')!=='0'&&!!localStorage.getItem('fw_an_seen')}catch(e){return false}})(),mod:null,an:null,q:[],loading:0};
const AN_OK=typeof FB_CFG!='undefined'&&!!FB_CFG.measurementId&&!/^PASTE_/.test(FB_CFG.measurementId)&&!/^PASTE_/.test(FB_CFG.apiKey);
function anLoad(){if(!AN_OK||!AN.on||AN.an||AN.loading)return;AN.loading=1;const u='https://www.gstatic.com/firebasejs/'+FB_V+'/firebase-';
 Promise.all([import(u+'app.js'),import(u+'analytics.js')]).then(([a,m])=>{const app=a.getApps().length?a.getApp():a.initializeApp(FB_CFG);AN.mod=m;AN.an=m.getAnalytics(app);m.setAnalyticsCollectionEnabled(AN.on);
  const q=AN.q;AN.q=[];if(AN.on)q.forEach(e=>m.logEvent(AN.an,e[0],e[1]))}).catch(()=>{}).finally(()=>{AN.loading=0})}
function anLog(name,p){if(!AN_OK||!AN.on)return;try{p=Object.assign({game_version:typeof GAME_VERSION!='undefined'?GAME_VERSION:'',day:typeof S!='undefined'&&S&&S.day||0},p);
 if(AN.an)AN.mod.logEvent(AN.an,name,p);else{AN.q.push([name,p]);anLoad()}}catch(e){}}
function anSet(on){AN.on=!!on;try{localStorage.setItem('fw_an',on?'1':'0');localStorage.setItem('fw_an_seen','1')}catch(e){}
 if(AN.mod&&AN.an)AN.mod.setAnalyticsCollectionEnabled(AN.on);if(on){anLoad()}else AN.q=[]}
/* settings toggle, under Settings > Game */
if(AN_OK&&typeof stBody=='function'){const sb0=stBody;stBody=function(){const h=sb0.apply(this,arguments);if(STAB!='game')return h;
 return stTog('Analytics',AN.on,"anSet(!AN.on)",'Anonymous usage stats (no personal data)')+h}}
/* key game events */
function anWrap(n,f){if(typeof window[n]!='function')return;const o=window[n];window[n]=function(){const r=o.apply(this,arguments);try{f(r)}catch(e){}return r}}
function anWrapCount(n,arr,ev,p){if(typeof window[n]!='function')return;const o=window[n];window[n]=function(){const k=(S[arr]||[]).length,r=o.apply(this,arguments);try{if((S[arr]||[]).length>k)anLog(ev,p&&p())}catch(e){}return r}}
anWrap('confirmChar',()=>anLog('new_career'));
anWrapCount('mgFinish','drafts','song_recorded');
anWrapCount('upl','songs','song_released',()=>({songs:S.songs.length}));
anWrapCount('mkAlbum','albums','album_released',()=>({albums:S.albums.length}));
if(typeof lbSign=='function'){const o=lbSign;lbSign=function(){const had=!!S.label,r=o.apply(this,arguments);try{if(!had&&S.label)anLog('label_signed')}catch(e){}return r}}
if(typeof wakeUp=='function'){const o=wakeUp;wakeUp=function(){const r=o.apply(this,arguments);try{if([7,30,100,365,1000].includes(S.day))anLog('day_milestone',{milestone:S.day})}catch(e){}return r}}
/* one-time notice */
function anNotice(){let seen=0;try{seen=localStorage.getItem('fw_an_seen')}catch(e){}if(seen||!AN_OK)return;
 /* v55.x: restyled to match the game UI and the wavefern.com pages: black box, 2px border, Silkscreen title, green Allow with a soft glow (off for prefers-reduced-motion), plain bordered No thanks of the same size */
 if(!document.getElementById('annote-css')){const st=document.createElement('style');st.id='annote-css';st.textContent=
 '#annote{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;width:min(460px,92vw);box-sizing:border-box;background:#000;color:#f2f2f2;border:2px solid #2fe68a;padding:12px 14px;font:12px/1.45 ui-monospace,Menlo,Consolas,monospace}'+
 '#annote b{display:block;font:700 13px Silkscreen,ui-monospace,monospace;color:#f2f2f2;margin-bottom:6px;padding-bottom:5px;border-bottom:2px solid #2fe68a}'+
 '#annote a{color:#2fe68a}'+
 '#annote .anrow{margin-top:10px;display:flex;gap:8px}'+
 '#annote button{flex:1;font:inherit;font-size:13px;padding:7px 10px;cursor:pointer;box-shadow:none;border:2px solid #2e2e2e;background:#161616;color:#cfcfcf}'+
 '#annote button:hover{background:#262626;border-color:#6a6a6a;color:#f2f2f2}'+
 '#annote button:focus-visible{outline:2px solid #fff;outline-offset:2px}'+
 '#annote button#anok{order:2;flex:1.4;background:#2fe68a;border-color:#2fe68a;color:#04120a;font-weight:700;animation:anglow 2.4s ease-in-out infinite}'+
 '#annote button#anok:hover{filter:brightness(1.12);animation-play-state:paused;box-shadow:0 0 12px 2px #2fe68a99}'+
 '#annote button#anoff{order:1}'+
 /* short screens (phone landscape): a narrow box in the top right corner, clear of the menu buttons on the left; tall screens: above the footer links */
 '@media(min-height:561px){#annote{bottom:max(44px,calc(34px + env(safe-area-inset-bottom,0px)))}}'+
 '@media(max-height:560px) and (min-width:520px){#annote{left:auto;right:max(10px,env(safe-area-inset-right,0px));top:max(10px,env(safe-area-inset-top,0px));bottom:auto;transform:none;width:min(300px,42vw);max-height:calc(100% - 20px);overflow:auto;font-size:11px;padding:9px 10px}}'+
 '@keyframes anglow{0%,100%{box-shadow:0 0 0 0 #2fe68a00}50%{box-shadow:0 0 12px 2px #2fe68a88}}'+
 '@media (prefers-reduced-motion:reduce){#annote button#anok{animation:none}}';document.head.appendChild(st)}
 const d=document.createElement('div');d.id='annote';d.setAttribute('role','dialog');d.setAttribute('aria-label','Anonymous stats');
 d.innerHTML='<b>ALLOW ANONYMOUS STATS?</b>WaveFern can use Google Analytics to count visits and key game events (like starting a career). We send no names, emails or saves. You can change this any time in Settings &gt; Game. <a href="privacy/" target="_blank" rel="noopener">Privacy Policy</a><div class="anrow"><button id=anoff>No thanks</button><button id=anok>Allow</button></div>';
 const done=()=>{try{localStorage.setItem('fw_an_seen','1')}catch(e){}d.remove()};
 document.body.appendChild(d);d.querySelector('#anok').onclick=()=>{done();anSet(true);anLog('game_start')};d.querySelector('#anoff').onclick=()=>{anSet(false);done()}}
addEventListener('load',()=>{setTimeout(()=>{anNotice();if(AN.on){anLoad();anLog('game_start')}},1500)});
