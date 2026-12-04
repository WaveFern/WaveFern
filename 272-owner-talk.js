/* WaveFern v56.0.191: owners wave and talk. Loads last. ONE shared system for every shop, hotel and venue owner (home-city shops and
   tower shops (`KEEP`), tour-city shop staff and hotel reception, the island and park coaches/anglers): any `INT` entry whose label
   is "Talk to ...", "Shop ...", "Reception ...", "Browse ...", "Order ..." or "Pay at the till" and that has a `buildChar` person
   standing within a few metres is an owner. Nothing is edited per shop.
   - Walk in (owner visible and within 7 m, once per visit): the owner turns to you and waves for ~2.6 s (arm pose = the
     multiplayer 'wave' emote, `arm.rotation.z`).
   - Press E: the same talk box as Santa (`FW_LODGE.talkTo`, dev/dev-lodge-v1.js: red card, live face portrait, typed text with voice
     blips, buttons). Its first button runs the shop's own action (`INT.a`, kept in an accessor so later `o.a=...` assignments, like
     dev-shops-v1.js, still work). If the Lodge is off (`?nolodge`) E runs the shop action straight away; the wave still plays.
   Hook: FW_OWNERS {list(), wave(o)}. */
(function(){
if(typeof INT=='undefined'||typeof update!='function'||typeof mode=='undefined'||typeof P=='undefined'||typeof scene=='undefined')return;
const OWN=/^(Talk to (?!Santa|the (crowd|Gate|flight|site))|Shop |Reception|Browse |Order |Buy something|Coffee from|Pay at the till)/;
const LINES=[[/car dealer/,["Looking for a new ride?","Have a good look around. Every car here is ready to drive away."]],
 [/pet/,["Come and meet the pets!","Each one needs a good home. Take your time."]],
 [/security/,["Need someone watching your back?","My team keeps the loud ones out."]],
 [/agent/,["Looking for a place to call home?","I have a few that might suit you."]],
 [/mechanic/,["Bring the car over, I will make it shine.","New paint, new pattern. Your pick."]],
 [/Reception|check in|hotel/i,["Welcome! Would you like a room for the night?","Breakfast is on us, and the lift is just over there."]],
 [/./,["Hello, welcome in!","Have a look around, and shout if you need anything."]]];
const TH={/* trade -> card look: --c1/--c2 card, --ac accent, --ink text, --bt button, --go1/--go2 main button, --pat texture, --rule top rule */
 car:{c1:'#23272e',c2:'#14171c',ac:'#c9d1db',go1:'#d7dde6',go2:'#aab3bf',gi:'#111',pat:'repeating-linear-gradient(45deg,#ffffff06 0 2px,#0000 2px 4px)',rule:'linear-gradient(90deg,#c9d1db,#6b7480 60%,#c9d1db)'},
 pet:{c1:'#f1e8d6',c2:'#e2d6bd',ac:'#5f7a52',ink:'#2f3a2a',go1:'#6f8d5f',go2:'#587348',gi:'#fff',pat:'radial-gradient(circle,#5f7a5214 1.5px,#0000 2px) 0 0/14px 14px',rule:'linear-gradient(90deg,#5f7a52,#a3b58f)',lt:1},
 guard:{c1:'#1a2536',c2:'#0e1623',ac:'#7fa6d6',go1:'#4d79b3',go2:'#365b8e',gi:'#fff',pat:'repeating-linear-gradient(135deg,#ffffff05 0 6px,#0000 6px 12px)',rule:'repeating-linear-gradient(135deg,#7fa6d6 0 8px,#1a2536 8px 16px)'},
 prop:{c1:'#16302a',c2:'#0d1f1b',ac:'#cdb06a',go1:'#cdb06a',go2:'#a88f4f',gi:'#1b1608',pat:'linear-gradient(#ffffff08 1px,#0000 1px) 0 0/100% 22px,linear-gradient(90deg,#ffffff08 1px,#0000 1px) 0 0/22px 100%',rule:'linear-gradient(90deg,#cdb06a,#7a6a3c)'},
 mech:{c1:'#2a2b2d',c2:'#171819',ac:'#f08a24',go1:'#f08a24',go2:'#c26a12',gi:'#1a0f02',pat:'repeating-linear-gradient(0deg,#ffffff05 0 1px,#0000 1px 3px)',rule:'repeating-linear-gradient(135deg,#f08a24 0 10px,#1c1c1d 10px 20px)'},
 hotel:{c1:'#3a1f2b',c2:'#22121a',ac:'#e0c48a',go1:'#e0c48a',go2:'#b99d62',gi:'#241408',pat:'repeating-linear-gradient(90deg,#e0c48a14 0 1px,#0000 1px 18px)',rule:'linear-gradient(90deg,#e0c48a,#8d7440 50%,#e0c48a)'},
 shop:{c1:'#2d3436',c2:'#1b2022',ac:'#7fc4b8',go1:'#5aa99b',go2:'#418578',gi:'#fff',pat:'repeating-linear-gradient(135deg,#ffffff05 0 12px,#0000 12px 24px)',rule:'linear-gradient(90deg,#7fc4b8,#41685f)'}};
const THR=[[/car dealer/,'car'],[/pet/,'pet'],[/security/,'guard'],[/agent|property|estate|sales/,'prop'],[/mechanic|garage|coach/,'mech'],[/Reception|hotel|check in/i,'hotel'],[/./,'shop']];
function themeFor(t){for(const[re,k]of THR)if(re.test(t))return k}
/* Look: the game's own voice (3 px black edge, hard offset shadow, mono body, pixel name) with each trade's card colour and one object for the name:
   dealer = number plate, pets = collar tag, security = ID badge, property = brass plaque, mechanic = workshop stencil, hotel = engraved desk plate, shop = price tag. */
const PLATE={
 car:"background:#f2c200;color:#111;border:3px solid #111;border-radius:4px;padding:3px 12px;box-shadow:inset 0 0 0 2px #f2c200,inset 0 0 0 3px #1118",
 pet:"background:#e6d3a3;color:#3d4a2a;border:3px solid #3d4a2a;border-radius:18px 18px 18px 3px;padding:3px 14px 3px 12px",
 guard:"background:#f4f6fa;color:#0e1623;border:3px solid #000;border-left:12px solid #4d79b3;padding:3px 12px",
 prop:"font:600 17px/1.2 Georgia,'Times New Roman',serif!important;letter-spacing:3px!important;color:#2a1f08;background:linear-gradient(#e6cf86,#b8964a);border:2px solid #4a3a14;padding:3px 16px;text-shadow:0 1px 0 #f3e3ae!important",
 mech:"background:repeating-linear-gradient(135deg,#f08a24 0 8px,#d9760f 8px 16px);color:#111;border:3px solid #111;padding:3px 12px;transform:rotate(-1.2deg)",
 hotel:"font:600 17px/1.2 Georgia,'Times New Roman',serif!important;letter-spacing:4px!important;color:#e6cb92;border-top:2px solid #e6cb92;border-bottom:2px solid #e6cb92;padding:4px 8px",
 shop:"background:#f3ecdb;color:#1d2224;padding:4px 14px 4px 22px;clip-path:polygon(12px 0,100% 0,100% 100%,12px 100%,0 50%)"};
{const st=document.createElement('style');st.textContent=Object.keys(TH).map(k=>{const t=TH[k];return `#lodged[data-th=${k}]{--ac:${t.ac}}
#lodged[data-th=${k}] .lcard{background:linear-gradient(${t.c1},${t.c2});border:3px solid #000;border-radius:0;box-shadow:inset 0 0 0 2px ${t.ac}55,7px 7px 0 #000b;padding-top:18px}
#lodged[data-th=${k}] .lcard:before{display:none}
#lodged[data-th=${k}] .lpf{border:3px solid #000;border-radius:0;box-shadow:inset 0 0 0 2px ${t.ac},0 0 0 2px ${t.c2};background:${t.lt?'#cfc3a6':'#0c1118'}}
#lodged[data-th=${k}] .lpf:after{box-shadow:inset 0 0 14px #0007;border-radius:0}
#lodged[data-th=${k}] .lnm{align-items:center;gap:12px;margin-bottom:8px}
#lodged[data-th=${k}] .lnm b{display:inline-block;font:700 15px/1.2 Silkscreen,ui-monospace,monospace;letter-spacing:2px;text-shadow:none;${PLATE[k]}}
#lodged[data-th=${k}] .lnm small{font:12px ui-monospace,Menlo,Consolas,monospace;letter-spacing:0;text-transform:none;color:${t.lt?'#5a5340':'#ffffffb0'}}
body #lodged[data-th=${k}] .ltx{box-shadow:none;font:15px/1.5 ui-monospace,Menlo,Consolas,monospace;color:${t.lt?t.ink:'#f4f5f7'};text-shadow:none;background:${t.lt?'#fffaf0cc':'#0000004d'};border:2px solid #000;border-radius:0}
#lodged[data-th=${k}] .ltx:after{background:${t.ac}}
#lodged[data-th=${k}] .lhint{color:${t.lt?'#5a5340':'#ffffff80'}}
#lodged[data-th=${k}] .lbt button{font:700 12px ui-monospace,Menlo,Consolas,monospace;letter-spacing:0;text-transform:none;background:${t.lt?'#fffaf0':'#ffffff12'};color:${t.lt?t.ink:'#f4f5f7'};border:3px solid #000;border-radius:0;box-shadow:inset 0 -4px 0 #0005;padding:8px 14px}
#lodged[data-th=${k}] .lbt button.go{background:linear-gradient(${t.go1},${t.go2});color:${t.gi};box-shadow:inset 0 -4px 0 #0004}
#lodged[data-th=${k}] .lbt button:hover:not(:disabled){filter:brightness(1.12);transform:translateY(-2px)}`}).join('\n');document.head.appendChild(st)}
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x),OW=[],WD=2.6;
const rm=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function isChar(n){return n.userData&&n.userData.head&&n.userData.lim}
function wpos(g){const v=new THREE.Vector3();g.updateWorldMatrix(true,false);return g.getWorldPosition(v)}
function shown(g){for(let n=g;n;n=n.parent)if(n.visible===false)return false;return !!g.parent}
function findChar(x,z){const skip=new Set([P.mesh]);try{[window.NPC,window.VPED].forEach(L=>L&&L.forEach&&L.forEach(n=>n&&n.m&&skip.add(n.m)))}catch(e){}
 let best=null,bd=4.4;(function walk(n){if(isChar(n)){if(skip.has(n)||n.userData.remote)return;const p=wpos(n),d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best=n}return}n.children.forEach(walk)})(scene);return best}
function parse(o){const raw=(o._nm||(/^Talk to /.test(o.l)?o.l.slice(8):'')).replace(/^the /,''),m=/^(.*?)\s*\((.*)\)$/.exec(raw);
 if(m)return[m[1],m[2]];if(raw)return[raw,''];return[/^Reception/.test(o.l)?'Receptionist':'Shopkeeper','']}
function linesFor(o,role){const t=(role||'')+' '+(o.l||'');for(const[re,L]of LINES)if(re.test(t))return L;return LINES[LINES.length-1][1]}
function adopt(o,g){const A=g.userData.lim.arms;let orig=o.a;const ow={o,g,arms:A,t:-1,armed:1,r0:0,z0:0};OW.push(ow);o._ow=ow;
 Object.defineProperty(o,'a',{configurable:true,enumerable:true,get(){return act},set(f){orig=f}});
 function act(){const run=()=>orig&&orig.apply(o,arguments),L=window.FW_LODGE;if(!L||!L.talkTo||mode!='play'||!shown(g))return run();
  const[nm,role]=parse(o),lbl=String(o.l||'').toUpperCase();
  g.rotation.y=Math.atan2(P.x-wpos(g).x,P.z-wpos(g).z);ow.t=-1;
  if(!L.talkTo({name:nm.toUpperCase(),sub:role,lines:linesFor(o,role),theme:themeFor(role+' '+(o.l||'')),pitch:/Mara|Vera|Poppy|Gus/.test(nm)?170:115,
   rig:{root:g,head:g.userData.head,fk:.62,hc:()=>{g.updateMatrixWorld(true);const c=new THREE.Box3().setFromObject(g.userData.head.children[0]).getCenter(new THREE.Vector3());return c}/* children[0] is the head cube itself (hair and hats sit around it) */,yaw:()=>g.rotation.y,talk:0},buttons:[{label:lbl,fn:run,go:1}]}))return run()}}
function scan(){if(mode!='play'||document.hidden)return;
 for(const o of INT){if(o._ow||o._owx>6||!o.l||typeof o.x!='number'||!OWN.test(o.l))continue;
  if(Math.hypot(P.x-o.x,P.z-o.z)>26)continue;const g=findChar(o.x,o.z);if(g)adopt(o,g);else o._owx=(o._owx||0)+1}}
setInterval(()=>{try{scan()}catch(e){if(!scan.w){scan.w=1;console.warn('owners',e)}}},900);
function pose(ow,w){const a=ow.arms&&ow.arms[1];if(!a)return;if(w>0){if(!ow.on){ow.on=1;ow.z0=a.rotation.z}const t=ow.t;a.rotation.z=2.5*w+.35*Math.sin(t*10)*w;a.rotation.x=a.rotation.x*(1-w)+(-.2)*w}
 else if(ow.on){ow.on=0;a.rotation.z=ow.z0}}
function wave(ow){if(rm||!ow||ow.t>=0)return;ow.t=0;ow.face=ow.g.rotation.y}
const _u=update;
update=function(dt){const r=_u.apply(this,arguments);try{if(mode=='play'&&OW.length)for(const ow of OW){const g=ow.g,vis=shown(g);
  if(!vis){ow.armed=1;if(ow.t>=0){ow.t=-1;pose(ow,0)}continue}
  const p=wpos(g),d=Math.hypot(P.x-p.x,P.z-p.z);
  if(ow.t<0){if(ow.armed&&d<7){ow.armed=0;wave(ow)}else if(d>11)ow.armed=1}
  if(ow.t>=0){ow.t+=dt;const k=ow.t/WD,w=sm(k/.14)*sm((1-k)/.14);
   g.rotation.y+=(Math.atan2(P.x-p.x,P.z-p.z)-g.rotation.y)*Math.min(1,dt*6);
   pose(ow,Math.max(0,w));if(k>=1){ow.t=-1;pose(ow,0);g.rotation.y=ow.face}}}}catch(e){if(!update.w){update.w=1;console.warn('owners wave',e)}}return r};
window.FW_OWNERS={list:()=>OW,wave:o=>wave(o),scan};
})();
