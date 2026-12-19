/* ===== v57: people blink (288-blink.js, test hook window.FW_BLINK) =====
   Every buildChar person (you, pedestrians, owners, followers) gets two eyelids: skin-coloured boxes just in front of the eyes, hidden
   until a blink (about 0.12 s, every 2-6 s, sometimes a double blink). Hidden meshes are skipped by the pedestrian merge (279), so the
   lids stay their own meshes (shared geometry, one material per skin tone). Shades (eyes 4) never blink. Loads after every buildChar
   wrapper so it sees the finished head (g.userData.head). The tick only touches people whose figure is in the scene and visible. */
(function(){
'use strict';
if(typeof buildChar!=='function'||typeof THREE==='undefined')return;
const FB=window.FW_BLINK={n:0,blinks:0};
const GEO=new THREE.BoxGeometry(.17,.17,.02),MAT={},L=[];
const mat=c=>MAT[c]||(MAT[c]=new THREE.MeshLambertMaterial({color:c}));
const b0=buildChar;
buildChar=function(c){const r=b0.apply(this,arguments);try{
 const h=r&&r.g&&r.g.userData&&r.g.userData.head;if(!h||!c||c.eyes==4||typeof SKIN=='undefined')return r;
 const m=mat(SKIN[(c.skin|0)%SKIN.length]),lids=[-1,1].map(s=>{const e=new THREE.Mesh(GEO,m);e.position.set(s*.13,.05,.3);e.visible=false;e.userData.lid=1;e.userData.keep=1;h.add(e);return e});
 L.push({g:r.g,lids,t:1+Math.random()*4,on:0});FB.n++}catch(e){}return r};
const u0=update;
update=function(dt){u0(dt);if(!(dt>0))return;dt=Math.min(dt,.1);
 for(let i=L.length-1;i>=0;i--){const b=L[i];
  if(!b.g.parent){if(b.dead=(b.dead||0)+dt,b.dead>30){L.splice(i,1)}continue}b.dead=0;
  if(!b.g.visible){if(b.on){b.on=0;b.lids[0].visible=b.lids[1].visible=false}continue}
  b.t-=dt;
  if(b.on){if(b.t<=0){b.on=0;b.lids[0].visible=b.lids[1].visible=false;b.t=Math.random()<.15?.18:2+Math.random()*4}}
  else if(b.t<=0){b.on=1;b.t=.12;b.lids[0].visible=b.lids[1].visible=true;FB.blinks++}}};
})();
