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
function xcover(s){const seed=hs('xc|'+(s.id||0)+'|'+(s.title||'')),r=rg(seed),sc=(seed>>>8)%10,sk=(seed>>>4)%4;
 const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d');x.imageSmoothingEnabled=false;x.scale(2,2);
 const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 const SKY=[[[0x0b,0x1a,0x3a],[0x2c,0x4c,0x78]],[[0x3a,0x0c,0x14],[0x7a,0x1c,0x2a]],[[0x08,0x2a,0x1e],[0x2a,0x6a,0x4a]],[[0x24,0x10,0x4a],[0x6a,0x3a,0x8a]]],top=SKY[sk][0],bot=SKY[sk][1];
 for(let y=0;y<40;y+=2){const t=y/40,c='rgb('+top.map((v,i)=>Math.round(v+(bot[i]-v)*t)).join(',')+')';R(c,0,y,48,2)}
 for(let i=0;i<14;i++)R('#fff6c8',Math.floor(r()*48),Math.floor(r()*26),1,1);
 R('#f4f7fb',0,39,48,9);R('#cfe0f0',0,39,48,1);for(let i=0;i<8;i++)R('#e3edf8',Math.floor(r()*46),41+Math.floor(r()*6),3,1);
 const ring=(cx,cy,ro,ri,f)=>{for(let yy=-ro;yy<=ro;yy++)for(let xx=-ro;xx<=ro;xx++){const d=Math.sqrt(xx*xx+yy*yy);if(d<=ro&&d>=ri)f(cx+xx,cy+yy,d)}};
 const disc=(cx,cy,rad,c)=>{for(let yy=-rad;yy<=rad;yy++)for(let xx=-rad;xx<=rad;xx++)if(xx*xx+yy*yy<=rad*rad)R(c,cx+xx,cy+yy,1,1)};
 const RC=[['#d62828','#a30d19','#ff6b6b'],['#2f9e4f','#1f7a3a','#7bd68f'],['#2a6fd6','#1a4a9a','#7fb2ff'],['#8e44ad','#5e2d73','#c79be0'],['#e8590c','#a63d06','#ffa65c']],GD=['#ffd23f','#d9dde8','#ff9ad5','#7fe0ff'],
  C=RC[[0,0,0,1,2,3,4][(seed>>>12)%7]],C2=RC[(seed>>>15)%5],G=GD[[0,0,0,1,2,3][(seed>>>18)%6]],G2=GD[(seed>>>21)%4],W=(seed>>>24)%4;
 const TREE=[['#14562a','#1f7a3a','#2f9e4f'],['#16415a','#1f6a8a','#3a9ac0'],['#9ab0c4','#dbe6f0','#ffffff'],['#0f4a3a','#14705a','#22a07c']][(seed>>>10)%4];
 if(sc==0){R('#6b3f1d',22,35,4,5);
  for(let y=9;y<36;y++){const h=Math.floor((y-9)/27*11)+1,c=(y-9)%9<2?TREE[0]:TREE[1];R(c,24-h,y,2*h+1,1);R(TREE[2],24-h,y,1,1)}
  for(let i=0;i<9;i++){const y=14+Math.floor(r()*20),h=Math.floor((y-9)/27*11)+1,xx=24-h+1+Math.floor(r()*(2*h-1));R(i%3?(i%2?C[0]:G):(i%2?C2[0]:'#e8f1ff'),xx,y,2,2)}
  R(G,23,5,3,3);R(G,24,3,1,7);R(G,21,6,7,1)}
 else if(sc==1){const bd=['#f4f7fb','#f4f7fb','#e6eefc','#fff4e0'][W];disc(24,32,8,bd);disc(24,21,6,bd);disc(24,13,4,bd);
  R('#cfe0f0',17,36,14,1);R('#111',22,12,1,1);R('#111',26,12,1,1);R('#ff8c1a',24,14,4,1);
  R(C[0],19,17,11,2);R(C[0],28,19,2,5);R('#111',24,22,1,1);R('#111',24,26,1,1);R('#111',24,30,1,1);
  if(W==3){R(C2[0],21,7,7,3);R(C2[0],24,5,3,2);R('#f4f7fb',21,9,7,1)}else{R('#111',21,6,7,4);R('#111',19,10,11,1);R(C2[0],21,9,7,1)}
  R('#6b3f1d',11,20,7,1);R('#6b3f1d',31,20,7,1);R('#6b3f1d',14,18,1,2);R('#6b3f1d',35,18,1,2)}
 else if(sc==2){R(C2[0],4,31,9,9);R(G2,7,31,3,9);R(G2,4,34,9,2);
  R(C[0],14,24,24,16);R(C[1],12,20,28,5);R(G,24,20,4,20);R(G,14,30,24,3);
  R(G,18,14,7,6);R(G,27,14,7,6);R(C[1],20,16,3,3);R(C[1],29,16,3,3);R(G,24,17,4,4);
  if(W>1){for(let i=0;i<8;i++)R(C[2],15+(i*3)%22,26+(i*5)%12,1,1)}R('#fff',16,38,1,1)}
 else if(sc==3){const L=[['#2f9e4f','#1f7a3a'],['#3a8a6a','#256a4a'],['#7aa05a','#4a7030'],['#e8f1ff','#9ab0c4']][W];ring(24,22,14,8,(a,b,d)=>{R(((a*7+b*3+seed)%5<2)?L[0]:L[1],a,b,1,1)});
  for(let i=0;i<9;i++){const an=r()*6.283,rd=9+r()*4;R(i%3?C2[0]:G,Math.round(24+Math.cos(an)*rd),Math.round(22+Math.sin(an)*rd),2,2)}
  R(C[0],17,34,5,5);R(C[0],27,34,5,5);R(C[1],22,35,5,4);R(G,23,36,3,2);R(C[0],20,38,2,5);R(C[0],27,38,2,5)}
 else if(sc==4){const n=2+(seed>>>9)%2;for(let i=0;i<n+1;i++){const bx=n==2?12+i*12:10+i*9,g=[C[0],C2[0],'#2f9e4f'][i%3];
   for(let y=16;y<39;y++)R((y>>1)%2?g:'#f4f7fb',bx,y,3,1);
   R('#f4f7fb',bx,13,3,3);for(let a=0;a<7;a++)R((a>>1)%2?g:'#f4f7fb',bx+a,12+(a>4?2:0),3,2)}
  R(G,20,6,2,2);R(G,36,10,2,2);R(G2,6,12,2,2)}
 else if(sc==5){const FUR=[['#8a5a2b','#6b3f1d','#d9b48a'],['#b98a52','#8a6232','#efd9b8'],['#7d8794','#5c6672','#d8dee6'],['#f0e6d8','#c9b9a0','#ffffff']][W],NS=['#ff2b2b','#ff2b2b','#ffd23f','#ff2b2b'][(seed>>>11)%4];
  for(const sd of[-1,1]){const ax=sd<0?13:35;R(FUR[1],ax,5,2,10);R(FUR[1],ax+(sd<0?-3:2),8,3,2);R(FUR[1],ax+(sd<0?-4:3),4,2,4);R(FUR[1],ax+(sd<0?-1:0),3,1,3);
   R(FUR[0],sd<0?10:34,16,5,4);R(FUR[2],sd<0?11:35,17,3,2)}
  for(let y=14;y<34;y++){const t=(y-14)/20,h=Math.round(8-t*3);R(FUR[0],24-h,y,2*h,1);R(FUR[1],24-h,y,1,1);R(FUR[1],24+h-1,y,1,1)}
  R(FUR[2],19,28,10,7);R('#fff',18,20,4,4);R('#111',19,21,3,3);R('#fff',26,20,4,4);R('#111',27,21,3,3);R('#fff',19,21,1,1);R('#fff',27,21,1,1);
  R(NS,21,31,6,4);R('#fff',22,31,2,1);R('#3a1f0a',20,36,2,1);R('#3a1f0a',27,36,2,1);
  R(FUR[1],19,34,10,5);R(C[0],17,36,14,3);R(C[1],17,38,14,1);R(G,22,38,3,3);R(G,23,38,1,1)}
 else if(sc==6){R('#f4f7fb',14,6,18,5);R(C[0],16,11,14,19);R(C[0],16,26,24,10);R(C[1],20,36,20,2);R('#f4f7fb',16,26,6,10);R('#f4f7fb',30,26,10,2);R(G,18,15,3,3);R(C2[0],24,19,4,4);R(G2,10,5,2,2);
  if(W>0)for(let y=12;y<26;y+=3)R(C[1],22,y,2,1)}
 else if(sc==7){const WD=[['#7a4a22','#5b3515'],['#9a6a3a','#6e4a22'],['#5a5a66','#3e3e48'],['#b0392a','#7a2018']][W];R(WD[0],10,24,28,15);R(WD[1],10,29,28,1);R(WD[1],10,34,28,1);
  for(let i=0;i<10;i++){const h=3+Math.floor(i*1.6);R(C[0],24-h,14+i,2*h,1)}R('#f4f7fb',9,22,30,2);R('#f4f7fb',24-5,14,10,1);
  const WL=(seed>>>13)&1?'#ffd86b':'#fff1b8';R(WL,14,28,6,6);R(WL,28,28,6,6);R('#3a1f0a',22,29,5,10);R('#8a5a2b',31,8,5,8);R('#bdbdbd',32,5,2,2);R('#bdbdbd',34,2,2,2)}
 else if(sc==8){const cx=24,cy=27;disc(cx,cy,13,C[0]);disc(cx-5,cy-5,3,C[2]);R(G,20,11,8,3);R(G,23,7,2,4);
  const st=(seed>>>9)%3;if(st==0)for(let a=-12;a<=12;a+=4)R(G2,cx+a,cy-1+Math.round(Math.sin(a/4)*2),3,2);else if(st==1)for(let a=-12;a<=12;a+=3)R(G2,cx+a,cy-1,2,1+(a%2?1:0));else for(let a=-10;a<=10;a+=5){R(G2,cx+a,cy+4,3,3);R(G2,cx+a+1,cy-6,1,3)}R(G,cx-13,cy+6,26,1)}
 else{for(let i=0;i<22;i++){const h=11-Math.floor(i/2.2);R(C[0],24-h+Math.floor(i*.5),33-i,2*h,1)}R('#f4f7fb',11,34,28,5);disc(35,10,3,'#f4f7fb');if(W>1)for(let i=0;i<10;i++)R(C[1],16+i*2,33-i*2,1,1)}
 for(let i=0;i<16;i++)R('#fff',Math.floor(r()*48),Math.floor(r()*40),1,1);
 return k.toDataURL()}
sfCover=function(s){try{if(s&&String(s.g||s.genre||'')=='Christmas'){const f=s.id!=null&&typeof sfAlbumOf=='function'&&S.songs.includes(s)?sfAlbumOf(s.id):null;if(!f){const key=(s.id||0)+'|'+(s.title||'');let u=CC.get(key);if(!u){u=xcover(s);CC.set(key,u)}return u}}}catch(e){console.warn('xmas cover',e)}return s0(s)};
})();
