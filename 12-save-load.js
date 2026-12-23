/* ---------- save / load ---------- */
/* save codes: FW3- = current (see below); FW2- = LZW-packed JSON with ASCII-escaped text and base-46 digits (same data, roughly 40-70% shorter); FW1- = old base64 JSON, still loads */
function scUnpack(t,A=SC_A,B=46){const C=[];let n=0;for(const ch of t){const v=A.indexOf(ch);if(v<0)throw new Error('bad character in save code: '+ch);n=n*B+v%B;if(v<B){C.push(n);n=0}}const T=[];let out='',p=null;for(const k of C){const cur=k<128?String.fromCharCode(k):k-128<T.length?T[k-128]:p+p[0];out+=cur;if(p!==null)T.push(p+cur[0]);p=cur}return out}
/* v26.145.2: FW3- = same packing with a 76-character alphabet (base 38) that leaves out the characters chat apps eat or change
   (Discord/WhatsApp markdown * _ ~ ` |, smart quotes/dashes/emoji ' - . < > & : @ #), so a code sent through a chat survives.
   scClean also undoes harmless copy damage: line breaks and spaces, smart quotes and dashes. */
function scClean(c){return String(c||'').replace(/[\s\u200b-\u200d\ufeff]+/g,'').replace(/[\u2018\u2019\u2032]/g,"'").replace(/\u2014/g,'--').replace(/\u2013/g,'-').replace(/\u2026/g,'...')}
/* v49.70.0: FW4- = sealed (encrypted and authenticated, see 12-save-seal.js). Opening one throws if it was edited or damaged. The last few opened codes are kept so reading the same slot again is free. */
const SCC=new Map();
function scOpen(c){let t=SCC.get(c);if(t===undefined){t=unseal(c);SCC.set(c,t);if(SCC.size>6)SCC.delete(SCC.keys().next().value)}return t}
function scDecode(c){c=scClean(c);const h=c.slice(0,4).toUpperCase();if(h=='FW4-')return JSON.parse(scUnpack(scOpen(c),SC_C,38));if(h=='FW3-')return JSON.parse(scUnpack(c.slice(4),SC_C,38));if(h=='FW2-')return JSON.parse(scUnpack(c.slice(4)));return JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))))}
/* x:1 marks a career whose numbers were impossible when it was saved (edited in the console); loading it repairs them. The admin account is exempt. */
function saveCode(){const o={v:SAVE_V,S,ch,PL:PL.map(q=>({t:q.t,x:q.x,z:q.z,r:q.r})),VOL,FX};try{if(!(typeof isAdmin=='function'&&isAdmin())&&scCheck(S).length)o.x=1}catch(e){console.warn('save check',e)}const j=JSON.stringify(o);if(SCJ){SCJ=j;return''}if(j===SCM.j)return SCM.c;const c=seal(scPack(j,SC_C,38));SCM={j,c};return c}
/* v55.31.0: no repack when nothing changed (same JSON gives the same code), and saveCodeAsync() packs + seals in 12-save-worker.js so autosave, pause and cloud sync no longer freeze the game for ~100-250 ms on a big save.
   saveJson() runs saveCode() (and every wrapper later files put around it) in capture mode to get the JSON; saveCode() itself stays synchronous for the callers that need the code on the spot. */
let SCJ=0,SCM={j:'',c:''},SW=null,SWID=0;const SWP=new Map();
function saveJson(){SCJ=1;try{saveCode()}finally{const j=SCJ;SCJ=0;saveJson.r=typeof j=='string'?j:null}return saveJson.r}
function saveWorker(){if(SW!==null)return SW;try{SW=new Worker('12-save-worker.js?v='+(typeof GAME_VERSION!='undefined'?GAME_VERSION:''));
 SW.onmessage=e=>{const m=e.data,p=SWP.get(m.id);if(!p)return;SWP.delete(m.id);clearTimeout(p.t);m.err?p.rej(new Error(m.err)):p.res(m.code)};
 SW.onerror=()=>{SW=false;SWP.forEach(p=>{clearTimeout(p.t);p.rej(new Error('save worker'))});SWP.clear()}}catch(e){SW=false}return SW}
function saveCodeAsync(){const j=saveJson();if(j===null)return Promise.resolve(saveCode());if(j===SCM.j)return Promise.resolve(SCM.c);const w=saveWorker();if(!w)return Promise.resolve(saveCode());
 return new Promise((res,rej)=>{const id=++SWID,t=setTimeout(()=>{SWP.delete(id);rej(new Error('save worker timeout'))},8000);SWP.set(id,{res,rej,t});w.postMessage({id,json:j})}).then(c=>{SCM={j,c};return c},()=>saveCode())}
/* fresh-new-game defaults, snapshotted at boot (27-boot.js) before any save is applied */
let S0=null;function snapS(){S0=JSON.stringify(S)}
function resetState(){if(!S0)return;Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,JSON.parse(S0));rec=null;dr=null;hold=null}
/* v26.144.2: tolerant load. Missing/null fields fall back to new-game defaults, furniture of an unknown type is skipped, and a code that still fails is kept as a recoverable backup (fw_bak_N) instead of being lost */
function loadCode(c){let raw=c;try{c=scClean(c);if(!/^FW[1234]-/i.test(c))throw new Error('not a WaveFern save code (should start with FW4-, FW3-, FW2- or FW1-), starts with: '+c.slice(0,10));const sealed=c.slice(0,4).toUpperCase()=='FW4-';if(!sealed&&Date.now()>SEAL_LEGACY_UNTIL)throw new Error('This is an old unprotected save code and can not be loaded any more. Load it in a game version from before March 2027 first.');const d=scDecode(c);if(!d||typeof d!='object'||!d.S||typeof d.S!='object')throw new Error('no career data in code');if(scNewer(d))throw new Error('This save is from a newer version of WaveFern. Refresh the page to update, then load it again.');scClean2(d);scSafe(d);scIds(d.S);scMigrate(d);resetState();const dflt=JSON.parse(S0||'{}');Object.assign(S,d.S);if(!window.FW_DEV)delete S.cheat;/* v51.7.1: test mode (cheat) from a save code only works on the /dev/ build */Object.keys(dflt).forEach(k=>{if(S[k]===null||S[k]===undefined)S[k]=JSON.parse(JSON.stringify(dflt[k]))});if(!sealed||d.x)scCheck(S,true);if(d.ch&&typeof d.ch=='object')ch=Object.assign({},ch,d.ch);PL.forEach(q=>scene.remove(q.m));PL=(Array.isArray(d.PL)?d.PL:[]).map(q=>{try{const m=mkF(q.t);m.position.set(q.x,0,q.z);m.rotation.y=q.r*Math.PI/2;scene.add(m);return{...q,m}}catch(e){console.warn('skipped furniture',q&&q.t,e);return null}}).filter(Boolean);buildStudio();refresh();parkCars();syncF();buildLots();syncArt();rec=null;dr=null;hold=null;clrGhost();SP='';mode='play';$('ui').innerHTML='';snd('chime');say('Loaded: Day '+S.day);if(!sealed){try{autoSave()}catch(x){}}}catch(e){console.error('Invalid save code:',e);try{if(typeof raw=='string'&&raw.length>200){for(let n=1;n<=SLOTS;n++)if(!localStorage.getItem('fw_bak_'+n)&&(n==1||localStorage.getItem('fw_bak_1')!==raw.trim())){localStorage.setItem('fw_bak_'+n,raw.trim());break}}}catch(x){}snd('err');say(/^This (save|is an old)/.test(e&&e.message||'')?e.message:'Invalid save code.')}}

/* autosave: keeps the game in the browser so a refresh doesn't reset it */
let wiping=false;
/* v26.125: two career slots. fw_save_1 / fw_save_2 hold the careers, fw_slot is the active one. The old single fw_save moves into slot 1. */
/* v42.7.3: each Google account has its own career slots on this device (fw_u_{uid}_save_N, fw_u_{uid}_slot, fw_u_{uid}_cloud).
   Guests keep fw_save_N / fw_slot / fw_cloud. fw_acct is the account signed in here; signing in or out reloads into that set. */
const FW_ACCT=(()=>{try{return localStorage.getItem('fw_acct')||''}catch(e){return''}})();
const SAVE_PRE=FW_ACCT?'fw_u_'+FW_ACCT+'_':'fw_',SLOT_K=SAVE_PRE+'slot';
const SLOTS=2;
function curSlot(){try{const n=+localStorage.getItem(SLOT_K);return n==2?2:1}catch(e){return 1}}
let BOOT_SLOT=curSlot();
/* v26.139.2: a tab saves only to the slot it booted into, so a second tab on the other career can't overwrite it */
function slotKey(n){return SAVE_PRE+'save_'+(n||BOOT_SLOT)}
/* recovered backups are shared by every account on this device (fw_bak_1..12, label in fw_bakw_N), so a backup is never pushed out by another one */
const BK_MAX=12;
function bakKeep(code,why){if(!code)return true;try{let e=0;for(let k=1;k<=BK_MAX;k++){const b=localStorage.getItem('fw_bak_'+k);if(b===code)return true;if(!b&&!e)e=k}
 const k=e||BK_MAX;localStorage.setItem('fw_bak_'+k,code);localStorage.setItem('fw_bakw_'+k,why||'');return true}catch(e){return false}}
/* v49.24.8: the trailer page (wavefern.com/trailer, or ?trailer) never writes a career, a backup, the slot choice, the account or
   the cloud mark. Before this the save on closing or hiding the tab still ran there and put the trailer's career over the player's. */
const FW_TRL=!!(window.FW_TRAILER||/[?&]trailer\b/.test(location.search));
if(FW_TRL){const si=Storage.prototype.setItem,ri=Storage.prototype.removeItem,no=k=>/^fw_(u_.+?_)?(save|bak|bakw|slot|cloud|acct)/.test(String(k));
 Storage.prototype.setItem=function(k,v){if(this===localStorage&&no(k))return;return si.call(this,k,v)};
 Storage.prototype.removeItem=function(k){if(this===localStorage&&no(k))return;return ri.call(this,k)}}
/* a career the trailer made: its songs use the trailer's own ids (900000 and up), which the game never hands out */
function isTrlCareer(code){try{const x=scDecode(code).S;return!!x&&(x.songs||[]).some(q=>q&&q.id>=9e5&&q.id<9e5+100)}catch(e){return false}}
/* v49.24.8: put back any career the trailer overwrote. When the trailer saved over a slot, the game had already kept the career
   that was there as a backup ("Backup from career N"), and that goes back in the slot. A trailer career with no backup is cleared */
function trlRepair(){if(FW_TRL)return;try{for(const n of [1,2]){const k=slotKey(n),c=localStorage.getItem(k);if(!c||!isTrlCareer(c))continue;
  /* backups fill the first free spot, so the latest one kept for this slot has the highest number */
  /* the latest one labelled for this slot wins; failing that, the latest real career in the backups that is not already in a slot */
  const inSlot=[1,2].map(m=>{try{return scDecode(localStorage.getItem(slotKey(m))).S.artist}catch(e){return null}});
  let best=null,bd=0,bk=0,lab=false;for(let i=1;i<=BK_MAX;i++){const b=localStorage.getItem('fw_bak_'+i),w=localStorage.getItem('fw_bakw_'+i)||'';if(!b||isTrlCareer(b))continue;
   let x;try{x=scDecode(b).S}catch(e){continue}const mine=w=='Backup from career '+n;if(lab&&!mine)continue;if(!mine&&inSlot.includes(x.artist))continue;best=b;bk=i;bd=x.day||0;lab=lab||mine}
  if(!best){localStorage.removeItem(k);continue}
  localStorage.setItem(k,best);localStorage.removeItem('fw_bak_'+bk);localStorage.removeItem('fw_bakw_'+bk);
  try{const a=scDecode(best).S.artist||'your career';sessionStorage.setItem('fw_msg','Restored '+a+' (Day '+bd+'). The trailer page had saved over it, sorry about that.')}catch(e){}}}catch(e){console.warn('trailer repair',e)}}
try{const o=localStorage.getItem('fw_save');if(o){if(!localStorage.getItem('fw_save_1'))localStorage.setItem('fw_save_1',o);localStorage.removeItem('fw_save')}}catch(e){console.warn('moving the old single save',e)}
function slotInfo(n){try{const c=localStorage.getItem(slotKey(n));if(!c)return null;let a='',d=0;try{const x=scDecode(c).S;a=x.artist||'';d=x.day||0}catch(e){}return{artist:a,day:d}}catch(e){return null}}
trlRepair();
let lastWrote=null;
/* v26.145.2: the same career at the same or an earlier day (e.g. the first re-save in a new code format) is not backed up, so it can't push out a real backup */
function sameCareer(old){try{const o=scDecode(old).S;return o.artist==S.artist&&(o.day||0)<=(S.day||0)}catch(e){return false}}
/* before overwriting a slot with something this tab did not write, keep the old code as fw_bak_N (recoverable from the career select) */
function saveWrite(k,c){const old=localStorage.getItem(k);if(old&&old!==lastWrote&&old!==c&&!sameCareer(old)){bakKeep(old,'Backup from career '+BOOT_SLOT)}localStorage.setItem(k,c);lastWrote=c}
/* a save that fails is reported, not swallowed: once in the console per cause, and the player is told at most every 5 minutes (storage full, or blocked by the browser) */
function saveFail(e,where){console.error('save failed ('+where+')',e);const n=Date.now();if(n-(saveFail.t||0)<300000)return;saveFail.t=n;
 try{say(/quota/i.test((e&&(e.name+' '+e.message))||'')?'Your browser storage is full, so the game could not save. Open Settings > Save and use Export save.':'The game could not save on this device. Open Settings > Save and use Export save.')}catch(x){}}
function autoSave(){if(wiping||mode=='creator'||mode=='load'||(typeof TT!='undefined'&&TT.on&&!TT.game))return;asSeq++;try{saveWrite(slotKey(),saveCode())}catch(e){saveFail(e,'autoSave')}}
/* v55.31.0: the timer save packs in the worker; a save made on the spot meanwhile (or a slot switch) wins and the late result is dropped */
let asBusy=0,asSeq=0;
function autoSaveBg(){if(asBusy||wiping||mode=='creator'||mode=='load'||(typeof TT!='undefined'&&TT.on&&!TT.game))return;asBusy=1;const k=slotKey(),sq=asSeq;
 saveCodeAsync().then(c=>{if(sq!==asSeq||wiping||k!==slotKey())return;saveWrite(k,c)}).catch(e=>saveFail(e,'background save')).finally(()=>{asBusy=0})}
function restoreSave(){let c=null;try{c=localStorage.getItem(slotKey())}catch(e){}if(!c)return false;loadCode(c);if(mode=='play')return true;bakKeep(c,'Career '+BOOT_SLOT+' that did not load');return false}
/* v26.140: packing a big save takes ~100ms+, so the timer saves every 30s when the browser is idle (and waits out driving/recording/camera) instead of every 5s */
let asLast=0;
function autoSaveTick(){const n=Date.now();if(n-asLast<30000)return;if((mode=='drive'||mode=='rec'||(typeof PH!='undefined'&&PH.camOn))&&n-asLast<120000)return;asLast=n;autoSaveBg()}
setInterval(()=>{if(typeof requestIdleCallback=='function')requestIdleCallback(autoSaveTick,{timeout:3000});else autoSaveTick()},5000);
addEventListener('pagehide',autoSave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoSave()});
function wipeSave(){if(!confirm('Wipe your save and start a new game? This cannot be undone.'))return;wiping=true;try{localStorage.removeItem(slotKey())}catch(e){}location.reload()}
