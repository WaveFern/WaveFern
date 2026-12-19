/* ===== v57: people on the street notice you (286-npc-notice.js, test hook window.FW_NOTICE) =====
   Pedestrians (NPC and VPED lists, home city, airport and abroad) turn their head toward you when you pass within ~6 m on foot or
   ~10 m in a car, hold the look for 1.5-3.5 s, then look away and won't look again for a while, so it reads as a glance and not as
   every head tracking you. About one in four people don't bother. The head turns at most ~60 degrees off the body and eases in and out
   (damped), with a small tilt. Only the head pivot moves (g.userData.head from buildChar); walking, merges (279) and owners (272) are
   untouched. Cheap: a squared-distance test per person per frame, the work only for the few in range. */
(function(){
'use strict';
if(typeof update!=='function'||typeof NPC==='undefined')return;
const FN=window.FW_NOTICE={looking:0};
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),angD=a=>Math.atan2(Math.sin(a),Math.cos(a));
let T=0;
function one(n,dt,px,pz,R2){const g=n.m,hd=g&&g.userData&&g.userData.head;if(!hd)return;
 const L=n._nt||(n._nt={on:0,t:0,cool:Math.random()*3,lazy:Math.random()<.25,y:0,z:0});
 const dx=px-g.position.x,dz=pz-g.position.z,d2=dx*dx+dz*dz,vis=g.visible;
 if(L.cool>0)L.cool-=dt;
 if(!L.on&&vis&&!L.lazy&&L.cool<=0&&d2<R2){L.on=1;L.t=1.5+Math.random()*2}
 let want=0,tilt=0;
 if(L.on){L.t-=dt;if(L.t<=0||d2>R2*2.2||!vis){L.on=0;L.cool=6+Math.random()*6}
  else{const rel=angD(Math.atan2(dx,dz)-g.rotation.y);if(Math.abs(rel)<2.3){want=Math.max(-1.05,Math.min(1.05,rel));tilt=-want*.07}else L.on=0}}
 if(!L.on&&Math.abs(L.y)<.002&&Math.abs(L.z)<.002&&!L.was)return;
 L.y=damp(L.y,want,L.on?5:3,dt);L.z=damp(L.z,tilt,4,dt);
 hd.rotation.y=L.y;hd.rotation.z=L.z;L.was=Math.abs(L.y)>.002;if(L.on)FN.looking++}
const u0=update;
update=function(dt){u0(dt);try{
 if(!(dt>0)||(mode!=='play'&&mode!=='drive'))return;dt=Math.min(dt,.05);T+=dt;FN.looking=0;
 const px=mode==='drive'&&dr?dr.x:P.x,pz=mode==='drive'&&dr?dr.z:P.z,R=mode==='drive'?10:6,R2=R*R;
 for(const n of NPC)one(n,dt,px,pz,R2);
 if(typeof VPED!=='undefined')for(const n of VPED)one(n,dt,px,pz,R2);
}catch(e){if(!FN.err)FN.err=String(e&&e.stack||e)}};
})();
