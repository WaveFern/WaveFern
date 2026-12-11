/* ===== v57.0.32: shader prewarm. Three.js compiles a material's shader the first time it is drawn, which froze the game for 50-300 ms
   whenever a new kind of surface came into view (walking into a new street, opening a door, the first car, sprite or night light).
   Now renderer.compile(scene,cam) runs on the title screen (behind the loading fade) and once more when you first start playing,
   so those programs already exist. renderer.compile walks every mesh, hidden ones too. Nothing visible changes.
   `?noprewarm` skips it. Test hook: window.FW_PREWARM = {runs, ms} ===== */
(function(){'use strict';
if(/[?&]noprewarm\b/.test(location.search))return;
const H=window.FW_PREWARM={runs:0,ms:0};
function run(){try{if(typeof renderer=='undefined'||typeof scene=='undefined'||typeof cam=='undefined'||!renderer.compile)return;const t=performance.now();renderer.compile(scene,cam);H.runs++;H.ms+=performance.now()-t}catch(e){}}
let ranPlay=false;
setTimeout(run,4000);
const iv=setInterval(()=>{try{if(typeof mode!='undefined'&&mode=='play'&&!ranPlay){ranPlay=true;setTimeout(run,1500);clearInterval(iv)}}catch(e){}},1000);
})();

/* ===== v57.0.32: traffic while you are indoors. Cars are hidden then (trafTick sets them invisible when `IN` or `HIN`), yet all of them were still simulated
   every frame, including the car-ahead scans. Now the whole traffic step runs once every 4th frame with 4x the time step while you are inside, which looks the same
   the moment you step out. Test hook: window.FW_TRAFSLOW = {skipped} ===== */
(function(){'use strict';
if(/[?&]noprewarm\b/.test(location.search))return;
if(typeof trafTick!='function')return;
const H=window.FW_TRAFSLOW={skipped:0},t0=trafTick;let acc=0,k=0;
trafTick=function(dt){let ind=false;try{ind=(typeof IN!='undefined'&&!!IN)||(typeof HIN!='undefined'&&!!HIN)}catch(e){}
 if(!ind){acc=0;k=0;return t0.apply(this,arguments)}
 acc+=dt;if(++k%4){H.skipped++;return}const d=acc;acc=0;return t0.call(this,d)};
})();

/* v57.0.34: account buttons (Sign in, Sign out, Confirm your email) are always the bottom buttons of the main menu. Many scripts add buttons to titleUI after 86; this outermost wrapper moves the account ones (with their note line) to the end of the box. */
;(function(){try{if(typeof titleUI!='function')return;const t0=titleUI;titleUI=function(){const r=t0.apply(this,arguments);try{const b=document.querySelector('#ttl .ttbx');if(b){const sel='button[onclick*="fbSignOutAsk"],button[onclick*="fbSignInAsk"],button[onclick*="fbEmailOpen"]';[...b.querySelectorAll(':scope>'+sel)].forEach(x=>{const n=x.nextElementSibling,note=n&&n.tagName=='P'?n:null;b.appendChild(x);if(note)b.appendChild(note)})}}catch(e){}return r}}catch(e){}})();
