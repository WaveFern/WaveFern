/* WaveFern dev: SANTA'S SONGBOOK (Christmas event). Loads right before dev-lodge-v1.js. The sleigh challenge, built on the game's real song making.
   Santa asks for 12 verses of a Christmas album: one verse can be finished per real day (British date, same as the advent calendar).
   Each day the verse has a small song order (release N songs of at least quality Q, sometimes in 2 different genres, the last one needs a 80+ hit).
   Missing a day costs nothing but time, so most players finish around day 20 of December. Done = Santa gives the sleigh (CARS "Santa's Sleigh").
   Tracking wraps upl() (a song uploaded from Drafts). Saved in S.lodge.sb = {on, v, dk (date key), n, g[], top, vd (day the last verse was finished), got, ts}.
   Hook: window.FW_SONGBOOK (the lodge file draws the dialogue). Test: FW_SONGBOOK.cheat() finishes the current verse. */
(function(){
if(!window.FW_DEV)return;
const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('songbook '+t,e)}}};
/* [songs, min quality, different genres, one song of at least this quality (0 = none)] */
const V=[[2,45,1,0],[2,45,1,0],[2,45,1,0],[2,55,2,0],[2,55,2,0],[2,55,2,0],[3,55,2,0],[3,55,2,0],[3,55,2,0],[3,65,2,0],[3,65,2,0],[3,60,2,80]];
const FM=typeof Intl!='undefined'?new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}):null;
const clock=()=>{try{return window.FW_ADVENT&&window.FW_ADVENT.now?window.FW_ADVENT.now():Date.now()}catch(e){return Date.now()}};
const dayKey=()=>FM?FM.format(new Date(clock())):new Date(clock()).toISOString().slice(0,10);
const root=()=>{const S0=window.S||(typeof S!='undefined'?S:null);if(!S0||typeof S0!='object')return null;if(!S0.lodge||typeof S0.lodge!='object')S0.lodge={};return S0.lodge};
function st(){const o=root();if(!o)return null;let b=o.sb;if(!b||typeof b!='object')b=o.sb={};
 for(const k of['on','v','n','top','ts','got'])if(typeof b[k]!='number')b[k]=0;if(!Array.isArray(b.g))b.g=[];if(typeof b.dk!='string')b.dk='';if(typeof b.vd!='string')b.vd='';
 const k=dayKey();if(b.dk!==k){b.dk=k;b.n=0;b.g=[];b.top=0}return b}
const need=b=>V[Math.min(b.v,V.length-1)];
const sv=()=>{try{autoSave()}catch(e){}};
function progress(){const b=st();if(!b)return null;const o=need(b),fin=b.v>=V.length,doneToday=b.vd===b.dk;
 return{on:!!b.on,v:b.v,total:V.length,fin,got:!!b.got,doneToday,n:b.n,needN:o[0],q:o[1],g:b.g.length,needG:o[2],top:b.top,needTop:o[3],ts:b.ts,
  met:b.n>=o[0]&&b.g.length>=o[2]&&(!o[3]||b.top>=o[3])}}
const ping=t=>{safe(()=>{if(typeof toast=='function')toast(t)},'toast')};
function verseDone(b){b.v++;b.vd=b.dk;sv();const fin=b.v>=V.length;
 safe(()=>{snd('chime');setTimeout(()=>snd('cash'),150)},'snd');
 ping(fin?"SANTA'S SONGBOOK COMPLETE! Go and see Santa for your sleigh!":"SANTA'S SONGBOOK: verse "+b.v+" of "+V.length+" done! Next verse tomorrow.");
 try{window.dispatchEvent(new CustomEvent('fw-songbook',{detail:{v:b.v}}))}catch(e){}}
/* a song was uploaded: does it count? */
function record(s){const b=st();if(!b||!b.on||b.v>=V.length||b.vd===b.dk)return;const o=need(b),q=+s.q||0,g=String(s.g||s.genre||'');
 b.ts++;if(q>=o[1]){b.n++;if(g&&!b.g.includes(g))b.g.push(g);if(q>b.top)b.top=q;}
 sv();const p=progress();
 if(p&&p.met)verseDone(b);
 else if(q>=o[1])ping("Santa's Songbook: "+Math.min(b.n,o[0])+"/"+o[0]+" songs today"+(o[2]>1?' · '+b.g.length+'/'+o[2]+' genres':'')+(o[3]?' · best '+Math.round(b.top)+'/'+o[3]:''));
 else ping("Santa's Songbook: that one was under quality "+o[1]+", so it doesn't count today")}
safe(()=>{if(typeof upl=='function'){const u0=upl;upl=function(id){const n0=S.songs.length,r=u0.apply(this,arguments);try{if(S.songs.length>n0)record(S.songs[S.songs.length-1])}catch(e){console.warn('songbook',e)}return r}}},'wrap');
/* Santa's Sleigh in CARS (made in dev-xmas-items-v1.js) */
const sleigh=()=>{const i=typeof CARS!='undefined'?CARS.findIndex(c=>c.n=="Santa's Sleigh"):-1;return i<0?null:{i,n:CARS[i].n}};
window.FW_SONGBOOK={V,progress,sleigh,
 accept(){const b=st();if(!b)return false;b.on=1;sv();return true},
 canClaim(){const b=st();return !!b&&b.v>=V.length&&!b.got},
 /* the lodge calls this once the sleigh card has been claimed */
 claimed(){const b=st();if(b){b.got=1;sv()}},
 cheat(){const b=st();if(!b||b.v>=V.length)return false;b.on=1;b.n=99;b.g=['A','B'];b.top=100;b.vd='';verseDone(b);return true},
 reset(){const o=root();if(o)o.sb=null;sv()}};
})();
