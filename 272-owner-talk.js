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
  if(!L.talkTo({name:nm.toUpperCase(),sub:role,lines:linesFor(o,role),pitch:/Mara|Vera|Poppy|Gus/.test(nm)?170:115,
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
