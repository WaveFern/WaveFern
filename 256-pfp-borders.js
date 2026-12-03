/* ===== v55.52.15: PROFILE PICTURE BORDERS (Christmas crates) =====
   A border is a square pixel-art frame drawn on a 16x16 grid around your own profile picture (the drawn avatar, the 3D
   press shot / selfie and uploaded pixel pictures), so it stays chunky at any size. The nine Christmas borders only drop
   from the Christmas crates of the advent calendar (dev/dev-advent-v1.js reads FW_PBORDER.defs for its prize pool).
   Saved in S.pbd = {id: how many you own} and S.pbs = the id you wear ('' = none). A new border is never worn by itself: you choose it in the inventory.
   Choose or remove one: pause menu > Profile > pencil icon (not while playing).
   Loads after every script that wraps pfp / igxPortrait / pxURL, so its wrappers are the outermost. Test hook: window.FW_PBORDER. */
(function(){
const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('pborder '+t,e)}}};
const Sv=()=>{const s=typeof S!='undefined'?S:null;return s&&typeof s=='object'&&s.day!==undefined?s:null};
const TIER=[{n:'Frost',c:'#8fc3e8',min:0},{n:'Holly',c:'#3fbf6a',min:150},{n:'Ember',c:'#f08a24',min:500},{n:'Aurora',c:'#b57cff',min:1500},{n:'Starlight',c:'#ffd23f',min:5000}];
const tierOf=v=>{let t=0;TIER.forEach((x,i)=>{if(v>=x.min)t=i});return t};
/* angle bucket 0..n-1 around the ring, and a hsl colour helper */
const bk=(th,n)=>Math.floor((th+Math.PI)/(Math.PI*2)*n)%n;
const hsl=(h,s,l)=>`hsl(${Math.round(h)},${s}%,${l}%)`;
/* each def: c(o,th,x,y) gives the colour of a ring cell. o = 0 outer ring, 1 inner ring. th = angle. */
/* v56: every border has a base pattern c (as before), a gem colour g for its four corners and the middle of each side, and a bevel/shadow added by paint() */
const nz=(x,y)=>((x*73856093^y*19349663)>>>0)%7;
const DEFS=[
 {id:'cane',n:'Candy Cane Frame',v:90,g:'#f2c14e',c:(o,th)=>bk(th,24)%2?(o?'#ffffff':'#f1dede'):(o?'#e0262e':'#a8151c')},
 {id:'pine',n:'Pine Garland',v:140,g:'#d8232a',c:(o,th,x,y)=>o?(nz(x,y)<2?'#4cb85c':nz(x,y)<5?'#2e8b3f':'#237a35'):((x*7+y*13)%5?'#1f6b34':'#134523')},
 {id:'cocoa',n:'Hot Cocoa Mug',v:200,g:'#fff3d6',c:(o,th,x,y)=>o?(y%2^x%2?'#8a5a3a':'#7a4a2c'):'#4a2a18'},
 {id:'holly',n:'Holly Wreath',v:260,g:'#e8283a',c:(o,th,x,y)=>{const b=bk(th,12);if(b%4==1)return o?'#ff5a4d':'#d8232a';return nz(x,y)<3?(o?'#47bf5e':'#2a7a3a'):(o?'#34a04a':'#1d5c2c')}},
 {id:'mistle',n:'Mistletoe',v:330,g:'#ffffff',c:(o,th,x,y)=>bk(th,10)%5==2?(o?'#f4f4f4':'#d9dfe6'):o?(nz(x,y)<3?'#8fd06a':'#5fae48'):'#2f6b2a'},
 {id:'snow',n:'Snowflake Frame',v:380,g:'#ffffff',c:(o,th,x,y)=>{const b=bk(th,16);return b%4==0?'#ffffff':o?(nz(x,y)<2?'#cfe8f7':'#8fc3e8'):'#5d98c8'}},
 {id:'bells',n:'Jingle Bells',v:520,g:'#ffe27a',c:(o,th,x,y)=>bk(th,8)%2?(o?'#ffd23f':'#c79a18'):(o?'#d8232a':'#8c1018')},
 {id:'ginger',n:'Gingerbread Trim',v:650,g:'#ff5a8a',c:(o,th,x,y)=>o?(bk(th,20)%2?'#fdfdfd':'#d98e4a'):(nz(x,y)<2?'#a46a35':'#8b5a2b')},
 {id:'crystal',n:'Ice Crystals',v:900,g:'#ffffff',c:(o,th,x,y)=>{const q=nz(x,y);return o?(q<2?'#ffffff':q<5?'#bfe6ff':'#7cc4f0'):(q<3?'#4a9ad0':'#2f78b4')}},
 {id:'lights',n:'Twinkle Lights',v:1100,g:'#fff7c8',c:(o,th)=>o?['#ff4b4b','#ffd23f','#46e083','#3fa9ff'][bk(th,16)%4]:'#14221a'},
 {id:'peppermint',n:'Peppermint Swirl',v:1700,g:'#46e083',c:(o,th,x,y)=>((x+y)>>1)%2?(o?'#ffffff':'#e8e8f0'):(o?'#ee2a3a':'#b81426')},
 {id:'ribbon',n:'Gift Ribbon Frame',v:2600,g:'#ffffff',c:(o,th,x,y)=>(y<=2&&Math.abs(x-7.5)<=2.5)?'#fdfdfd':o?'#d8232a':'#f2c14e'},
 {id:'aurora',n:'Northern Lights',v:3200,g:'#ffffff',c:(o,th)=>{const t=Math.abs(((th+Math.PI)/(Math.PI*2))*2-1);return hsl(140+t*140,80,o?62:44)}},
 {id:'reindeer',n:'Reindeer Trail',v:4200,g:'#ff2a2a',c:(o,th,x,y)=>bk(th,12)%3==0?(o?'#e8d2b0':'#b89868'):o?'#a0673a':'#6b4122'},
 {id:'star',n:'Golden Star Crown',v:7500,g:'#ffffff',c:(o,th,x,y)=>bk(th,8)%2==0&&o?'#ffffff':o?(nz(x,y)<2?'#fff0a8':'#ffe27a'):'#b8860b'},
 {id:'santa',n:"Santa's Belt",v:9000,g:'#f2f2f2',c:(o,th,x,y)=>o?'#e02a2a':'#8f1414'}
];
const DEF={};DEFS.forEach(d=>{DEF[d.id]=d;d.tier=tierOf(d.v)});
/* square frame: the two outer cells of the 16x16 picture. pa = steps evenly round the square (a diamond angle), turned into th so the patterns above run round the frame */
/* cells of the frame: [i,j,o,th] */
const FR=[];for(let j=0;j<16;j++)for(let i=0;i<16;i++){const d=Math.min(i,j,15-i,15-j);if(d<2){const dx=i-7.5,dy=j-7.5,m=Math.abs(dx)+Math.abs(dy);let t=Math.atan2(dy,dx);FR.push([i,j,d?1:0,t])}}
/* paint the frame onto a square canvas context of size W (cells of W/16) */
function paint(x,W,id){const d=DEF[id];if(!d)return;const cs=W/16,R=(i,j,w,h,f)=>{x.fillStyle=f;x.fillRect(i*cs,j*cs,w*cs+.5,h*cs+.5)};x.save();x.imageSmoothingEnabled=false;x.globalCompositeOperation='source-over';
 const CORN=(i,j)=>(i<2||i>13)&&(j<2||j>13),MID=(i,j)=>(i==7||i==8)&&(j<2||j>13)||(j==7||j==8)&&(i<2||i>13);
 FR.forEach(c=>{const i=c[0],j=c[1];if(CORN(i,j)){R(i,j,1,1,d.g);return}if(MID(i,j)){R(i,j,1,1,d.g);return}R(i,j,1,1,d.c(c[2],c[3],i,j))});
 /* bevel: light top and left edge of the outer ring, dark bottom and right edge, a dark line where the frame meets the picture */
 R(1,0,14,.22,'rgba(255,255,255,.4)');R(0,1,.22,14,'rgba(255,255,255,.4)');R(1,15.78,14,.22,'rgba(0,0,0,.45)');R(15.78,1,.22,14,'rgba(0,0,0,.45)');
 R(2,1.8,12,.2,'rgba(0,0,0,.5)');R(2,14,12,.2,'rgba(0,0,0,.5)');R(1.8,2,.2,12,'rgba(0,0,0,.5)');R(14,2,.2,12,'rgba(0,0,0,.5)');
 /* gems: a dark outline round each corner and middle jewel with a bright pixel in it */
 [[0,0],[14,0],[0,14],[14,14],[7,0],[7,14],[0,7],[14,7]].forEach(([i,j])=>{R(i,j,2,.2,'rgba(0,0,0,.55)');R(i,j+1.8,2,.2,'rgba(0,0,0,.55)');R(i,j,.2,2,'rgba(0,0,0,.55)');R(i+1.8,j,.2,2,'rgba(0,0,0,.55)');R(i+.4,j+.4,.55,.55,'rgba(255,255,255,.75)')});
 /* rounded outside corners: the very corner pixel is clear */
 x.globalCompositeOperation='destination-out';[[0,0],[15,0],[0,15],[15,15]].forEach(q=>R(q[0],q[1],1,1,'#000'));
 x.restore()}
/* ---------- ownership ---------- */
const own=id=>{const s=Sv();return!!(s&&s.pbd&&s.pbd[id]>0&&DEF[id])};
const slotN=()=>{try{return typeof BOOT_SLOT!='undefined'?BOOT_SLOT:1}catch(e){return 1}};
const PWK=()=>{try{return(typeof SAVE_PRE!='undefined'?SAVE_PRE:'fw_')+'pbw'}catch(e){return'fw_pbw'}};
/* the border worn on the account profile: {s: career slot, id}. Only set after the border was checked as unlocked in that career. */
function ptr(){try{const o=JSON.parse(localStorage.getItem(PWK())||'null');return o&&(o.s==1||o.s==2)&&DEF[o.id]?o:null}catch(e){return null}}
function setPtr(o){try{if(o)localStorage.setItem(PWK(),JSON.stringify(o));else localStorage.removeItem(PWK())}catch(e){}}
const eq=()=>{const s=Sv(),p=ptr();if(p){if(p.s==slotN())return own(p.id)?p.id:'';return p.id}return s&&typeof s.pbs=='string'&&DEF[s.pbs]&&own(s.pbs)?s.pbs:''};
/* owned borders of a career slot: the live career is read from S, the other one is decoded from its save (only when the inventory opens) */
function slotData(n){if(n==slotN()){const s=Sv();return{live:1,artist:s?s.artist:'',day:s?s.day:0,pbd:(s&&s.pbd)||{}}}
 try{const c=localStorage.getItem(slotKey(n));if(!c)return null;const x=scDecode(c).S;return{artist:x.artist||'',day:x.day||0,pbd:x.pbd||{}}}catch(e){return null}}
const ownIn=(n,id,d)=>{d=d||slotData(n);return!!(d&&DEF[id]&&d.pbd&&d.pbd[id]>0)};
/* the profile field: id of the worn border ('' = none) */
function part(){const i=eq();return i?{pb:i}:{}}
/* a pointer into the other career is re-checked once per session; a reset or deleted career clears it */
let VER=0;function verify(){if(VER)return;const p=ptr();if(!p||p.s==slotN())return;VER=1;(window.requestIdleCallback||setTimeout)(()=>safe(()=>{if(!ownIn(p.s,p.id)){setPtr(null);redraw();safe(()=>fwProfileSync(1),'sync')}},'ver2'))}
function give(id){const s=Sv();if(!s||!DEF[id])return false;if(!s.pbd||typeof s.pbd!='object')s.pbd={};s.pbd[id]=(s.pbd[id]||0)+1;/* v56: a new border is never worn on its own; pick it in the BORDERS inventory */
 safe(()=>updateVersion(),'ver');return true}
function redraw(){safe(()=>{if(typeof mode!='undefined'&&mode=='phone'&&typeof phR=='function')phR();else if(typeof app!='undefined'&&app&&typeof pcR=='function')pcR()},'redraw')}
function equip(id,n){const s=Sv();if(!s)return false;n=n||slotN();
 if(id&&!ownIn(n,id))return false;
 if(!id)setPtr(null);else setPtr({s:n,id});
 if(n==slotN())s.pbs=id||'';
 safe(()=>updateVersion(),'ver');safe(()=>autoSave(),'save');redraw();safe(()=>snd(id?'ping':'pop'),'snd');safe(()=>fwProfileSync(1),'sync');return true}
/* ---------- applying the border to your own picture (async decode, then every <img> still showing the old one is swapped) ---------- */
const C=new Map(),PEND=new Set();
function deco(u){const id=eq();if(!id||typeof u!='string'||u.slice(0,5)!='data:')return u;const k=id+'|'+u;if(C.has(k))return C.get(k);
 if(!PEND.has(k)){PEND.add(k);const im=new Image();
  im.onload=()=>{PEND.delete(k);safe(()=>{const w=im.naturalWidth||16,W=Math.min(256,Math.max(64,Math.round(w/16)*16)),o=document.createElement('canvas');o.width=o.height=W;
    const x=o.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,W,W);paint(x,W,id);const nu=o.toDataURL();
    if(C.size>150)C.clear();C.set(k,nu);document.querySelectorAll('img').forEach(i=>{if(i.getAttribute('src')===u)i.src=nu})},'deco')};
  im.onerror=()=>PEND.delete(k);im.src=u}
 return u}
if(typeof pfp=='function'){const p0=pfp;pfp=function(c){const u=p0.apply(this,arguments);return(arguments.length==0||(typeof ch!='undefined'&&c===ch))?deco(u):u}}
if(typeof igxPortrait=='function'){const g0=igxPortrait;igxPortrait=function(c,mine){const u=g0.apply(this,arguments);return mine?deco(u):u}}
if(typeof pxURL=='function'){const x0=pxURL;pxURL=function(code){const u=x0.apply(this,arguments);const s=Sv();return u&&code&&arguments.length<2&&s&&(code===s.pfpSp||code===s.pfpIg)?deco(u):u}}
/* frame only (transparent middle), laid over the profile page picture of any size */
const RC={};
function ring(id,W){if(!DEF[id])return'';W=W||96;const k=id+W;if(RC[k])return RC[k];const o=document.createElement('canvas');o.width=o.height=W;paint(o.getContext('2d'),W,id);return RC[k]=o.toDataURL()}
/* ---------- a stand-in avatar and the 3D plaque used by the crate (flat picture on a thin board) ---------- */
function stand(W){const o=document.createElement('canvas');o.width=o.height=W;const x=o.getContext('2d'),c=W/16,f=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a*c,b*c,w*c,h*c)};
 f('#2a4a38',0,0,16,16);f('#3d6b8a',2,13,12,3);f('#e0ac7e',6,11,4,3);f('#e0ac7e',4,3,8,9);f('#4a3320',4,2,8,3);f('#1b1b1f',6,7,1,1);f('#1b1b1f',9,7,1,1);f('#a8504a',7,10,2,1);return o}
function model(id){const g=new THREE.Group(),W=96,cv=stand(W);paint(cv.getContext('2d'),W,id);
 const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.5,side:THREE.DoubleSide}));m.position.y=.5;g.add(m);return g}
/* ---------- inventory: pick a career first, then wear a border unlocked in that career ---------- */
let PK=null,PS=0;
function closePick(){if(PK){PK.remove();PK=null}}
function pick(n){const s=Sv();if(!s)return;if(typeof mode!='undefined'&&mode=='play'){safe(()=>say('Pause, open your profile in the menu and tap the pencil to change your border.'),'say');return}closePick();verify();PS=n||0;
 PK=document.createElement('div');PK.id='fwpb';const p=ptr(),cur=eq(),cs=p?p.s:slotN();
 const mk=id=>{const cv=stand(64);if(id)paint(cv.getContext('2d'),64,id);return cv.toDataURL()};
 let h;
 if(!PS){
  const card=n=>{const d=slotData(n);if(!d)return`<button type=button class="pbc dis" disabled><b>CAREER ${n}</b><i>Empty</i></button>`;
   const c=DEFS.filter(x=>ownIn(n,x.id,d)).length;
   return`<button type=button class="pbc${p&&p.s==n?' on':''}" data-s="${n}"><b>CAREER ${n}</b><span>${esc2(d.artist||'New artist')}</span><i>Day ${d.day||1} · ${c}/${DEFS.length} borders${n==slotN()?' · playing':''}</i></button>`};
  h=`<p>Choose a career. You can only wear borders you unlocked in that career. Everyone who opens your profile sees the one you wear.</p><div class=pbs2>${card(1)}${card(2)}</div>
   <p class=pbw>${cur?'Wearing: '+DEF[cur].n+' (career '+cs+')':'Wearing no border.'}</p>${cur?'<button type=button class="pbo" data-id="">Take it off</button>':''}`}
 else{
  const d=slotData(PS)||{pbd:{}},cnt=DEFS.filter(x=>ownIn(PS,x.id,d)).length;
  h=`<button type=button class=pbb>&lt; Careers</button><p>Career ${PS}${d.artist?" ("+esc2(d.artist)+")":""}: ${cnt} of ${DEFS.length} unlocked. Locked borders are found in crates and events.</p><div class=pbg>${DEFS.map(x=>{const o=ownIn(PS,x.id,d),on=o&&p&&p.s==PS&&p.id==x.id||o&&!p&&cur==x.id&&PS==slotN();
   return o?`<button type=button class="pbt${on?' on':''}" data-id="${x.id}" style="--rc:${TIER[x.tier].c}"><img alt="" src="${mk(x.id)}"><b>${x.n}</b><i>${TIER[x.tier].n}${d.pbd[x.id]>1?' x'+d.pbd[x.id]:''}</i></button>`
    :`<button type=button class="pbt lk" disabled style="--rc:#444"><img alt="" src="${mk(x.id)}"><b>${x.n}</b><i>Locked</i></button>`}).join('')}</div>`}
 PK.innerHTML=`<div class=pbf><div class=pbh><h2>PROFILE BORDERS</h2><button type=button class=pbx aria-label=Close>X</button></div>${h}</div>`;
 document.body.appendChild(PK);
 PK.addEventListener('click',e=>{if(e.target===PK||e.target.closest('.pbx')){closePick();return}
  const c=e.target.closest('.pbc');if(c&&!c.disabled){pick(+c.dataset.s);return}
  if(e.target.closest('.pbb')){pick(0);return}
  const o=e.target.closest('.pbo');if(o){equip('');pick(0);return}
  const b=e.target.closest('.pbt');if(!b||b.disabled)return;equip(b.dataset.id,PS);pick(PS)})}
const esc2=t=>String(t).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
addEventListener('keydown',e=>{if(PK&&e.key=='Escape'){e.preventDefault();e.stopImmediatePropagation();closePick()}},true);
const css=document.createElement('style');css.textContent=`
#fwpb{position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:12px;font-family:ui-monospace,monospace}
#fwpb .pbf{width:min(620px,96vw);max-height:90vh;overflow:auto;background:#0c0c0c;color:#e8f3ec;border:3px solid #000;box-shadow:0 0 0 2px #2fe68a,inset 0 0 0 2px #1d2a22;padding:14px 16px}
#fwpb .pbh{display:flex;align-items:center;justify-content:space-between}#fwpb h2{margin:0;font:700 14px ui-monospace,monospace;letter-spacing:.08em}
#fwpb .pbx{background:#000;color:#fff;border:2px solid #333;padding:2px 8px;cursor:pointer;font:700 12px ui-monospace,monospace}
#fwpb p{font-size:11px;opacity:.8;margin:8px 0 12px}
#fwpb .pbg{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
#fwpb .pbt{background:#111;color:inherit;border:2px solid #000;box-shadow:inset 0 0 0 2px var(--rc);padding:8px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;font:inherit}
#fwpb .pbs2{display:grid;grid-template-columns:1fr 1fr;gap:10px}#fwpb .pbc{background:#111;color:inherit;border:2px solid #000;box-shadow:inset 0 0 0 2px #2a4a38;padding:12px 8px;cursor:pointer;display:flex;flex-direction:column;gap:4px;align-items:center;font:inherit}#fwpb .pbc.on{box-shadow:inset 0 0 0 2px #ffd23f}#fwpb .pbc.dis{opacity:.4;cursor:default}#fwpb .pbc b{font-size:12px}#fwpb .pbc span{font-size:12px}#fwpb .pbc i{font-style:normal;font-size:9px;opacity:.7}#fwpb .pbw{margin-top:12px}#fwpb .pbb,#fwpb .pbo{background:#000;color:#fff;border:2px solid #333;padding:4px 10px;cursor:pointer;font:700 11px ui-monospace,monospace}#fwpb .pbt.lk{opacity:.4;cursor:default;filter:grayscale(1)}#fwpb .pbt.on{outline:3px solid #fff}#fwpb .pbt img{width:64px;height:64px;image-rendering:pixelated}
#fwpb .pbt b{font-size:10px;text-align:center}#fwpb .pbt i{font-style:normal;font-size:9px;color:var(--rc)}
#fwpbw{margin-left:8px;font:700 11px ui-monospace,monospace;background:#000;color:#e8f3ec;border:2px solid #333;padding:2px 8px;cursor:pointer}`;
document.head.appendChild(css);
/* pause menu picture (86-google-signin.js): square, with the worn border laid over it */
if(typeof pauseUI=='function'){const u0=pauseUI;pauseUI=function(){const r=u0.apply(this,arguments);safe(()=>{const a=document.querySelector('#pzm .pzav'),i=eq();if(a&&i&&!a.querySelector('.pzbd')){const m=document.createElement('img');m.className='pzbd';m.alt='';m.src=ring(i,96);a.appendChild(m)}},'pzbd');return r}}
window.FW_PBORDER={part,ring,ptr,ownIn,slotData,defs:DEFS,tiers:TIER,own,eq,give,equip,pick,paint,model,deco,stand};
})();
