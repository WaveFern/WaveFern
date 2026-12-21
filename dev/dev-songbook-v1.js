/* WaveFern dev: SANTA'S SONGBOOK (Christmas event). Loads right before dev-lodge-v1.js. The sleigh challenge, built on the game's real song making.
   Santa asks for 12 verses of a Christmas album: one verse can be finished per real day (British date, same as the advent calendar).
   Quality bars scale with fame tier (60 % of the table for a new artist, 100 % from tier 8). Each day the verse has a small song order (release N songs of at least quality Q, sometimes in 2 different genres, the last one needs a 80+ hit).
   Missing a day costs nothing but time, so most players finish around day 20 of December. Done = Santa gives the sleigh (CARS "Santa's Sleigh").
   Missions are filled by FW_SONGBOOK.give(draftId): a draft is handed to Santa (removed from Drafts, never released). Saved in S.lodge.sb = {on, v, dk (date key), n, g[], top, vd (day the last verse was finished), got, ts}.
   Hook: window.FW_SONGBOOK (the lodge file draws the dialogue). Test: FW_SONGBOOK.cheat() finishes the current verse. */
(function(){
if(!(window.FW_LODGE_LIVE&&window.FW_LODGE_LIVE())||/[?&]nolodge/.test(location.search))return;
/* ---------- pixel pass: the lodge dialogue, the Christmas present card and the day 25 door drop the smooth look (soft gradients, glows, round bits, eased motion)
   for flat colours, dithered checks, hard edges and stepped motion, like the rest of the game's pixel UI. Pure CSS, no per-frame cost. ---------- */
{const st=document.createElement('style');st.textContent=`
body #lodged{transition:opacity .2s steps(3,end),transform .24s steps(4,end)}
body #lodged .lcard{background:repeating-conic-gradient(#8e1420 0 25%,#821019 0 50%) 0 0/8px 8px;box-shadow:inset 0 0 0 3px #e6b422,inset 0 0 0 6px #6d0e18,7px 7px 0 #000}
body #lodged .lcard:before{background:repeating-linear-gradient(90deg,#d8322c 0 6px,#1f6e36 6px 12px,#ffd75e 12px 18px,#2f9e4f 18px 24px)}
body #lodged .lpf{background:repeating-conic-gradient(#16264a 0 25%,#1b2f5a 0 50%) 0 0/6px 6px;box-shadow:inset 0 0 0 3px #e6b422,0 0 0 2px #6d0e18}
body #lodged .lpf:after{box-shadow:inset 0 0 0 3px #e6b422}
body #lodged .lpips i{border-radius:0;background:#3a0a10;box-shadow:none}
body #lodged .lpips i.on{background:#ffd75e;box-shadow:inset -3px -3px 0 #c8921a,inset 3px 3px 0 #fff6c8}
body #lodged .ltx{background:#2a0508;box-shadow:inset 0 0 0 2px #6d0e18}
body #lodged .lbt button{transition:none;box-shadow:inset 0 -4px 0 #200408,inset 0 0 0 2px #e6b42255}
body #lodged .lbt button.go{background:#2f9e5a;box-shadow:inset 0 -4px 0 #14502c,inset 0 0 0 2px #b8ffd055}
body #lodged .lbt button:hover:not(:disabled){filter:none;transform:translateY(-2px);outline:2px solid #ffd75e}
body #advr.xm{background:repeating-conic-gradient(#081226 0 25%,#0a1630 0 50%) 0 0/8px 8px}
body #advr.xm .stage{background:linear-gradient(#0a1631 0 55%,#0f2247 55% 75%,#162d57 75% 90%,#1b3561 90%);box-shadow:inset 0 0 0 2px #e6b422,inset 0 -5px 0 var(--rc,#e6b422)}
body #advr.xm .stage .glw{display:none}
body #advr.xm .snw.s2,body #advr.xm .stage .snw.s3{filter:none}
body #advr.xm .cl{background:#f0b82a;box-shadow:inset 0 -5px 0 #a8700a,inset 0 4px 0 #ffe07a}
body #advr.xm .cl:hover{background:#ffcb3a}
body #advr.xm .cl:after{animation-timing-function:steps(9,end)}
body #advr.xm .cl:disabled{background:#3a0a10;box-shadow:inset 0 -5px 0 #200408}
body #advr.xm .mk{box-shadow:0 0 0 2px #000}
body #advr.xm .tl.rt{background:linear-gradient(90deg,#0000 41%,#fff6 41% 59%,#0000 59%),linear-gradient(#0000 46%,#fff6 46% 60%,#0000 60%),var(--rc)}
body #advr.xm .tl.rt img{filter:none}
body #advr .strip.landed .tl.won,body #advr.xm .strip.landed .tl.won{filter:none;outline:3px solid var(--rc);outline-offset:2px}
body #advr .advring{border-radius:0}
body #advr .advrays{-webkit-mask:none;mask:none;opacity:.5!important}
body #advr .lgt .tl{filter:none}
.advd.d25 .fr{background:repeating-linear-gradient(135deg,#ffd75e 0 10px,#e6b422 10px 20px)}
.advd.d25.rdy .fr{animation:advd25p 1s steps(2,jump-none) infinite alternate;filter:none}
@keyframes advd25p{to{outline-color:#c0392b}}
`;document.head.appendChild(st)}
const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('songbook '+t,e)}}};
/* [songs, min quality, different genres, one song of at least this quality (0 = none), songs in the Christmas genre (dev-christmas-genre-v1.js; ignored when that genre is off)] */
const V=[[2,45,1,0,0],[2,45,1,0,0],[2,45,1,0,0],[2,55,1,0,0],[2,55,1,0,0],[2,55,1,0,0],[3,55,1,0,0],[3,55,1,0,0],[3,55,1,0,0],[3,65,1,0,0],[3,65,1,0,0],[3,60,1,80,0]];
const FM=typeof Intl!='undefined'?new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}):null;
const clock=()=>{try{return window.FW_ADVENT&&window.FW_ADVENT.now?window.FW_ADVENT.now():Date.now()}catch(e){return Date.now()}};
const dayKey=()=>FM?FM.format(new Date(clock())):new Date(clock()).toISOString().slice(0,10);
const root=()=>{const S0=window.S||(typeof S!='undefined'?S:null);if(!S0||typeof S0!='object')return null;if(!S0.lodge||typeof S0.lodge!='object')S0.lodge={};return S0.lodge};
function st(){const o=root();if(!o)return null;let b=o.sb;if(!b||typeof b!='object')b=o.sb={};
 for(const k of['on','v','n','top','ts','got','x'])if(typeof b[k]!='number')b[k]=0;if(!Array.isArray(b.g))b.g=[];if(typeof b.dk!='string')b.dk='';if(typeof b.vd!='string')b.vd='';
 const k=dayKey();if(b.dk!==k){b.dk=k;b.n=0;b.g=[];b.top=0;b.x=0}return b}
const xmOn=()=>{try{return !!(window.FW_XMASMUSIC&&FW_XMASMUSIC.on())}catch(e){return false}};
/* the quality bars follow how far you are in the game: fame tier 0 (new artist) asks for 60 % of the table, tier 8 and above for all of it */
const prog=()=>{try{return Math.max(0,Math.min(1,(typeof fameLv=='function'?fameLv():0)/8))}catch(e){return 0}};
const bar=(q,f)=>q?Math.max(20,Math.round(q*f/5)*5):0;
const need=b=>{const o=V[Math.min(b.v,V.length-1)].slice(),f=.6+.4*prog();o[1]=bar(o[1],f);o[3]=bar(o[3],f);if(!xmOn())o[4]=0;return o};
const sv=()=>{try{autoSave()}catch(e){}};
function progress(){const b=st();if(!b)return null;const o=need(b),fin=b.v>=V.length,doneToday=b.vd===b.dk;
 return{on:!!b.on,v:b.v,total:V.length,fin,got:!!b.got,doneToday,n:b.n,needN:o[0],q:o[1],g:b.g.length,needG:o[2],top:b.top,needTop:o[3],x:b.x,needX:o[4],ts:b.ts,
  met:b.n>=o[0]&&b.g.length>=o[2]&&(!o[3]||b.top>=o[3])&&b.x>=o[4]}}
/* a small banner at the top of the screen (no per-frame work: one element, removed after 4.5 s) */
let pingEl=null,pingT=0;
const ping=t=>safe(()=>{if(!pingEl){pingEl=document.createElement('div');pingEl.setAttribute('role','status');pingEl.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:120;max-width:min(560px,92vw);padding:9px 14px;background:#0c0c0c;border:3px solid #000;box-shadow:inset 0 0 0 2px #e6b422,4px 4px 0 #000a;color:#ffe08a;font:700 12px/1.4 Silkscreen,ui-monospace,monospace;letter-spacing:1px;text-align:center;pointer-events:none;transition:opacity .3s';document.body.appendChild(pingEl)}
 pingEl.textContent=t;pingEl.style.opacity='1';clearTimeout(pingT);pingT=setTimeout(()=>{if(pingEl)pingEl.style.opacity='0'},4500)},'ping');
function verseDone(b){b.v++;b.vd=b.dk;sv();const fin=b.v>=V.length;
 safe(()=>{snd('chime');setTimeout(()=>snd('cash'),150)},'snd');
 ping(fin?"SANTA'S SONGBOOK COMPLETE! Go and see Santa for your sleigh!":"SANTA'S SONGBOOK: mission "+b.v+" of "+V.length+" done! Next mission tomorrow.");
 try{window.dispatchEvent(new CustomEvent('fw-songbook',{detail:{v:b.v}}))}catch(e){}}
/* a song was uploaded: does it count? */
function record(s){const b=st();if(!b||!b.on||b.v>=V.length||b.vd===b.dk)return;const o=need(b),q=+s.q||0,g=String(s.g||s.genre||'');
 b.ts++;if(q>=o[1]){b.n++;if(g&&!b.g.includes(g))b.g.push(g);if(q>b.top)b.top=q;if(g=='Christmas')b.x++}
 sv();const p=progress();
 if(p&&p.met)verseDone(b);
 else if(q>=o[1])ping("Santa's Songbook: "+Math.min(b.n,o[0])+"/"+o[0]+" songs handed in today"+(o[2]>1?' · '+b.g.length+'/'+o[2]+' genres':'')+(o[3]?' · best quality '+Math.round(b.top)+'/'+o[3]:'')+(o[4]?' · Christmas '+Math.min(b.x,o[4])+'/'+o[4]:''));
 else ping("Santa's Songbook: that song is under quality "+o[1]+", so it doesn't count")}
/* Santa's Sleigh in CARS (made in dev-xmas-items-v1.js) */
const sleigh=()=>{const i=typeof CARS!='undefined'?CARS.findIndex(c=>c.n=="Santa's Sleigh"):-1;return i<0?null:{i,n:CARS[i].n}};
window.FW_SONGBOOK={V,progress,sleigh,
 /* hand Santa an unreleased draft: it leaves your Drafts (it is never released) and counts toward today's mission */
 give(id){const b=st();if(!b||!b.on||b.v>=V.length||b.vd===b.dk||!Array.isArray(S.drafts))return 'no';const i=S.drafts.findIndex(d=>d.id==id);if(i<0)return 'no';const d=S.drafts[i];if(d.g!=='Christmas')return 'xmas';if((+d.q||0)<need(b)[1])return 'low';
  S.drafts.splice(i,1);record({q:d.q,g:d.g});return 'ok'},
 accept(){const b=st();if(!b)return false;b.on=1;sv();return true},
 canClaim(){const b=st();return !!b&&b.v>=V.length&&!b.got},
 /* the lodge calls this once the sleigh card has been claimed */
 claimed(){const b=st();if(b){b.got=1;sv()}},
 cheat(){const b=st();if(!b||b.v>=V.length)return false;b.on=1;b.n=99;b.g=['A','B'];b.top=100;b.x=9;b.vd='';verseDone(b);return true},
 reset(){const o=root();if(o)o.sb=null;sv()}};
if(!window.FW_DEV){try{delete window.FW_SONGBOOK.cheat;delete window.FW_SONGBOOK.reset}catch(e){}}
/* ---------- always-on mission tracker: a small panel on the left of the screen while you are walking around (also shown over the pause blur; hidden in the computer, phone, menus or a Santa dialogue).
   Sits 14px under the minimap label / band panel, compressed on phones, X fades it to a pixel book icon for the session (tap the icon to bring it back).
   One 600 ms check that only touches the page when the text or visibility changes. ---------- */
safe(()=>{/* pixel-art present (10x10): red box, gold ribbon and bow */
 const PRES=(()=>{const g=['..yy..yy..','.y..yy..y.','..yyyyyy..','rrrrYYrrrr','rrrrYYrrrr','yyyyyyyyyy','rrrrYYrrrr','rrrrYYrrrr','rrrrYYrrrr','dddddddddd'],c={r:'#d83a3a',y:'#ffd75e',Y:'#ffd75e',d:'#8a1d1d'};let r='';g.forEach((l,j)=>[...l].forEach((k,i)=>{if(c[k])r+=`<rect x="${i}" y="${j}" width="1" height="1" fill="${c[k]}"/>`}));return`<svg viewBox="0 0 10 10" width="22" height="22" shape-rendering="crispEdges" style="display:block">${r}</svg>`})();
 let el=null,ic=null,last='',vis=null,hid=0,cmp=null,tp='';
 const lines=()=>{const p=progress();if(!p||p.got)return null;
  if(!p.on)return["SANTA'S SONGBOOK","Talk to Santa at the lodge to start the missions."];
  if(p.fin)return["SANTA'S SONGBOOK DONE","Go to Santa and take your sleigh!"];
  if(p.doneToday)return["MISSION "+p.v+" OF "+p.total+" DONE","Next mission tomorrow."];
  const need="Give Santa "+p.needN+" song"+(p.needN>1?'s':'')+" with quality "+p.q+"+"+(p.needG>1?", "+p.needG+" genres":"")+(p.needX?", "+p.needX+" Christmas":"")+(p.needTop?", one with quality "+p.needTop+"+":"");
  return["MISSION "+(p.v+1)+" OF "+p.total,need,"Handed in: "+Math.min(p.n,p.needN)+"/"+p.needN+(p.needG>1?" · genres "+p.g+"/"+p.needG:"")+(p.needX?" · Christmas "+Math.min(p.x,p.needX)+"/"+p.needX:"")+(p.needTop?" · best "+Math.round(p.top)+"/"+p.needTop:""),"Keep songs in Drafts and give them to Santa at the lodge."]};
 const small=()=>{try{return innerWidth<700||matchMedia('(pointer:coarse)').matches}catch(e){return innerWidth<700}};
 const css='position:fixed;left:10px;z-index:60;background:#2a0508ee;border:3px solid #000;box-shadow:inset 0 0 0 2px #e6b422,4px 4px 0 #000a;color:#fff;font:700 11px/1.45 Silkscreen,ui-monospace,monospace;letter-spacing:.5px;display:none;transition:opacity .35s';
 const fade=(a,b)=>{a.style.opacity='0';setTimeout(()=>{a.style.display='none'},350);b.style.opacity='0';b.style.display='block';requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.opacity='1'}))};
 const place=()=>{let y=0;try{[ml,document.getElementById('mpb')].forEach(e=>{if(e&&e.style.display!='none'&&e.getClientRects().length)y=Math.max(y,e.getBoundingClientRect().bottom)});if(mm&&mm.style.display!='none')y=Math.max(y,mm.getBoundingClientRect().bottom)}catch(e){}
  if(!y&&tp)return;const t=y?Math.round(y+14)+'px':'34%';if(t!==tp){tp=t;el.style.top=ic.style.top=t}};
 const build=()=>{el=document.createElement('div');el.id='sbkp';el.setAttribute('aria-live','off');el.style.cssText=css+';padding:7px 32px 7px 10px;max-width:230px;pointer-events:none';
  const x=document.createElement('button');x.type='button';x.textContent='X';x.setAttribute('aria-label','Hide mission panel');x.style.cssText='position:absolute;top:1px;right:1px;width:28px;height:28px;padding:0;background:#000a;color:#ffd75e;border:2px solid #000;font:700 11px Silkscreen,monospace;cursor:pointer;pointer-events:auto';
  x.onclick=e=>{e.stopPropagation();hid=1;fade(el,ic)};el.appendChild(x);el._x=x;
  ic=document.createElement('button');ic.type='button';ic.id='sbki';ic.setAttribute('aria-label','Show mission panel');ic.style.cssText=css+';width:34px;height:34px;padding:6px;color:#ffd75e;cursor:pointer;pointer-events:auto;font-size:18px';
  ic.innerHTML=PRES;
  ic.onclick=e=>{e.stopPropagation();hid=0;fade(ic,el)};
  document.body.appendChild(el);document.body.appendChild(ic)};
 const tick=()=>{let L=null;try{L=(typeof mode!='undefined'&&(mode=='play'||(mode=='pause'&&typeof PAUSED!='undefined'&&PAUSED)))?lines():null}catch(e){}
  if(!L){if(el&&vis!==false){el.style.display=ic.style.display='none';vis=false}return}
  if(!el)build();
  const c=small(),t=L.join('\n');
  if(t!==last||c!==cmp){last=t;cmp=c;[...el.childNodes].forEach(n=>{if(n!==el._x)n.remove()});
   const rows=c?[L[0].replace(' OF ','/').replace('MISSION ','MISSION ')+(L[2]&&L[0].indexOf('DONE')<0?' · '+L[2].replace('Handed in: ',''):'')]:L;
   el.style.maxWidth=c?'170px':'230px';el.style.fontSize=c?'10px':'11px';
   rows.forEach((x,i)=>{const d=document.createElement('div');d.textContent=x;if(i==0)d.style.cssText='color:#ffd75e;font-size:'+(c?'10':'12')+'px;'+(c?'':'margin-bottom:2px');else if(i==3)d.style.cssText='color:#bbb;font-size:10px;margin-top:3px';else if(i==2)d.style.color='#9bf0b0';el.insertBefore(d,el._x)})}
  place();
  {const b=mode=='pause'?'blur(3px) saturate(.6) brightness(.45)':'';if(ic.style.filter!==b)ic.style.filter=b}
  if(vis!==true){vis=true;if(hid){ic.style.display='block';ic.style.opacity='1';el.style.display='none'}else{el.style.display='block';el.style.opacity='1';ic.style.display='none'}}};
 setInterval(tick,600)},'hud');
})();
