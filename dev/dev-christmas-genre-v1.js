/* ===== v56.1.0: the Christmas music genre in the game =====
   The beat engine (dev/dev-music-v1.js) has the Christmas styles and recorded kit/instruments (audio/kits/xmas, audio/inst/handbell, tubular,
   harpsi, recorder, pipeorg: VCSL, CC0, see docs/MUSIC-CREDITS.md). This file only puts "Christmas" in the Make a song list while it is the
   season (1 December to 6 January, British dates like the advent calendar) and on /dev/ always. GEN is appended to once and never shrinks,
   so songs already made keep working after the season. No timers: the check runs when the Make a song screen opens.
   Interface for other features: Beats.play({genre:'Christmas',seed,style}) , FW_XMASMUSIC.styles (names), FW_XMASMUSIC.on() (in season). */
(function(){
'use strict';
const G='Christmas';
const LON=(()=>{try{const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',month:'numeric',day:'numeric'});return t=>{const o={};f.formatToParts(new Date(t)).forEach(x=>{o[x.type]=+x.value});return o}}catch(e){return t=>{const d=new Date(t);return{month:d.getUTCMonth()+1,day:d.getUTCDate()}}}})();
const on=()=>{if(window.FW_DEV)return true;const d=LON(Date.now());return d.month==12||(d.month==1&&d.day<=6)};
function ensure(){try{if(typeof GEN=='undefined'||GEN.includes(G))return;if(!on())return;GEN.push(G);if(typeof S!='undefined'&&S.hype&&S.hype[G]==null)S.hype[G]=1}catch(e){console.error('christmas genre',e)}}
/* the odd tenth button spans the grid and gets a festive red edge with green text */
{const st=document.createElement('style');st.textContent='#ui .recg button.xmg{grid-column:1/-1;border-color:#d8453a;box-shadow:0 0 0 1px #7a1f1a inset,0 3px 0 #5b1511;background:#2a1b1b}#ui .recg button.xmg span{color:#7dffb0;letter-spacing:.2em}#ui .recg button.xmg span:before,#ui .recg button.xmg span:after{content:"*";color:#ff6a5c;margin:0 .6em}';document.head.appendChild(st)}
if(typeof recMenu=='function'){const r0=recMenu;recMenu=function(){ensure();const r=r0.apply(this,arguments);try{document.querySelectorAll('#ui .recg button').forEach(b=>{if(/christmas/i.test(b.textContent))b.classList.add('xmg')})}catch(e){}return r}}
ensure();
/* the Christmas cover look: reuse the winter palette of the Pop weights */
try{if(typeof CVW!='undefined'&&!CVW[G]&&CVW.Pop)CVW[G]=CVW.Pop.slice()}catch(e){}
window.FW_XMASMUSIC={genre:G,on,ensure,get styles(){try{return Beats.styles[G].slice()}catch(e){return[]}}};
})();

/* ---------- Christmas covers: songs in the Christmas genre that are not on an album get a Christmas scene (tree, snowman, present or wreath)
   instead of a random one. Same pixel look as genCover (48x48 grid at 2x), picked from the song id so a song always keeps its cover. Nothing is saved. ---------- */
(function(){
if(typeof sfCover!='function')return;
const s0=sfCover,CC=new Map();
const hs=s=>{s=String(s);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rg=seed=>{let h=seed>>>0||1;return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296}};
function xcover(s){const seed=hs('xc|'+(s.id||0)+'|'+(s.title||'')),r=rg(seed),sc=seed%4,red=(seed>>>3)%3==0;
 const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d');x.imageSmoothingEnabled=false;x.scale(2,2);
 const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 const top=red?[0x3a,0x0c,0x14]:[0x0b,0x1a,0x3a],bot=red?[0x7a,0x1c,0x2a]:[0x2c,0x4c,0x78];
 for(let y=0;y<40;y+=2){const t=y/40,c='rgb('+top.map((v,i)=>Math.round(v+(bot[i]-v)*t)).join(',')+')';R(c,0,y,48,2)}
 for(let i=0;i<14;i++)R('#fff6c8',Math.floor(r()*48),Math.floor(r()*26),1,1);
 R('#f4f7fb',0,39,48,9);R('#cfe0f0',0,39,48,1);for(let i=0;i<8;i++)R('#e3edf8',Math.floor(r()*46),41+Math.floor(r()*6),3,1);
 const ring=(cx,cy,ro,ri,f)=>{for(let yy=-ro;yy<=ro;yy++)for(let xx=-ro;xx<=ro;xx++){const d=Math.sqrt(xx*xx+yy*yy);if(d<=ro&&d>=ri)f(cx+xx,cy+yy,d)}};
 const disc=(cx,cy,rad,c)=>{for(let yy=-rad;yy<=rad;yy++)for(let xx=-rad;xx<=rad;xx++)if(xx*xx+yy*yy<=rad*rad)R(c,cx+xx,cy+yy,1,1)};
 if(sc==0){R('#6b3f1d',22,35,4,5);
  for(let y=9;y<36;y++){const h=Math.floor((y-9)/27*11)+1,c=(y-9)%9<2?'#14562a':'#1f7a3a';R(c,24-h,y,2*h+1,1);R('#2f9e4f',24-h,y,1,1)}
  for(let i=0;i<9;i++){const y=14+Math.floor(r()*20),h=Math.floor((y-9)/27*11)+1,xx=24-h+1+Math.floor(r()*(2*h-1));R(i%3?(i%2?'#d62828':'#ffd23f'):'#e8f1ff',xx,y,2,2)}
  R('#ffd23f',23,5,3,3);R('#ffd23f',24,3,1,7);R('#ffd23f',21,6,7,1)}
 else if(sc==1){disc(24,32,8,'#f4f7fb');disc(24,21,6,'#f4f7fb');disc(24,13,4,'#f4f7fb');
  R('#cfe0f0',17,36,14,1);R('#111',22,12,1,1);R('#111',26,12,1,1);R('#ff8c1a',24,14,4,1);
  R('#d62828',19,17,11,2);R('#d62828',28,19,2,5);R('#111',24,22,1,1);R('#111',24,26,1,1);R('#111',24,30,1,1);
  R('#111',21,6,7,4);R('#111',19,10,11,1);R('#d62828',21,9,7,1);R('#6b3f1d',11,20,7,1);R('#6b3f1d',31,20,7,1);R('#6b3f1d',14,18,1,2);R('#6b3f1d',35,18,1,2)}
 else if(sc==2){R('#2f9e4f',4,31,9,9);R('#ffd23f',7,31,3,9);R('#ffd23f',4,34,9,2);
  R('#c1121f',14,24,24,16);R('#a30d19',12,20,28,5);R('#ffd23f',24,20,4,20);R('#ffd23f',14,30,24,3);
  R('#ffd23f',18,14,7,6);R('#ffd23f',27,14,7,6);R('#a07a10',20,16,3,3);R('#a07a10',29,16,3,3);R('#ffe58a',24,17,4,4);
  R('#fff',16,38,1,1)}
 else{ring(24,22,14,8,(a,b,d)=>{R(((a*7+b*3+seed)%5<2)?'#2f9e4f':'#1f7a3a',a,b,1,1)});
  for(let i=0;i<9;i++){const an=r()*6.283,rd=9+r()*4;R('#d62828',Math.round(24+Math.cos(an)*rd),Math.round(22+Math.sin(an)*rd),2,2)}
  R('#c1121f',17,34,5,5);R('#c1121f',27,34,5,5);R('#a30d19',22,35,5,4);R('#ffd23f',23,36,3,2);R('#c1121f',20,38,2,5);R('#c1121f',27,38,2,5)}
 for(let i=0;i<16;i++)R('#fff',Math.floor(r()*48),Math.floor(r()*40),1,1);
 return k.toDataURL()}
sfCover=function(s){try{if(s&&String(s.g||s.genre||'')=='Christmas'){const f=s.id!=null&&typeof sfAlbumOf=='function'&&S.songs.includes(s)?sfAlbumOf(s.id):null;if(!f){const key=(s.id||0)+'|'+(s.title||'');let u=CC.get(key);if(!u){u=xcover(s);CC.set(key,u)}return u}}}catch(e){console.warn('xmas cover',e)}return s0(s)};
})();
