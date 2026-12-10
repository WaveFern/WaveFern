/* v57 perf (CPU + idle GPU). Look and behaviour unchanged. Loads last. Hook: window.FW_CPUPERF.
   1. Object3D.updateMatrix skips the compose when position/rotation/scale did not change since the last time. matrixWorld of an
      unchanged object (and its unchanged subtree) is then not recomputed either (three only multiplies when the flag is set), so
      the ~3000 still objects in view cost a few compares instead of a matrix multiply each frame. add/remove/attach reset the cache.
   2. Point and spot lights that are at intensity 0 are switched off (visible=false) so every lit material stops paying for them:
      the three lamp lights of dev-lamp-light-v1 (off after 2 s at 0, on the frame their intensity rises) and the lodge fire, key
      and rim lights of dev-lodge-v1 (off while you are more than 70 units from them and they are at 0). A light going on or off
      changes three's shader program once, so this is only checked every 15 frames and never flips more than needed.
   3. Static groups of the main scene (depth 1 to 3) and still leaf objects are frozen: once nothing under one has changed for 120 frames,
      updateMatrixWorld skips it, and only re-walks it every 8th frame to catch a change (any compose, add, remove or attach inside it
      unfreezes it at once). Worst case a thing that starts to move inside a frozen group lags up to 7 frames (1 frame for 1.5 s after a key or click).
   4. trafTick (cars) runs every 8th frame with the summed dt while you are indoors (HIN or IN: no car is drawn then). */
(function(){
 if(/[?&]nocpuperf\b/.test(location.search))return;
 const H=window.FW_CPUPERF={on:true};
 const O=THREE.Object3D.prototype,um0=O.updateMatrix;let FR=0,ZC=0,PM=7,lastIn=0;
 /* a frozen thing is re-checked every 8th frame, every 2nd for 1.5 s after a key or click (so something you start to move answers at once) */
 for(const e of['keydown','pointerdown','mousedown','touchstart'])addEventListener(e,()=>{lastIn=performance.now()},true);
 /* a change anywhere under a top-level group stamps it and thaws it */
 const stamp=o=>{for(let a=o;a;a=a.parent){a._cf=FR;if(a._fz)a._fz=0}};
 O.updateMatrix=function(){const p=this.position,q=this.quaternion,s=this.scale;let c=this._mc;
  if(c){if(c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q._x&&c[4]===q._y&&c[5]===q._z&&c[6]===q._w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z)return}
  else c=this._mc=new Float64Array(10);
  c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;stamp(this);um0.call(this)};
 const wrap=n=>{const f=O[n];if(!f)return;O[n]=function(){for(let i=0;i<arguments.length;i++){const a=arguments[i];if(a){a._cd=undefined;if(a._mc)a._mc=null}}this._cd=undefined;stamp(this);return f.apply(this,arguments)}};
 wrap('add');wrap('remove');wrap('attach');
 const cl=O.clear;if(cl)O.clear=function(){this.children.forEach(a=>{a._mc=null});stamp(this);return cl.apply(this,arguments)};
 /* One inline walk replaces three's recursive updateMatrixWorld for the main scene (three r128 + 116-perf semantics: hidden children are skipped and
    refreshed in full when shown). Still leaves and groups at depth 1-3 are frozen as described above. */
 let VF=0;
 const cd=o=>{let c=o._cd;if(c===undefined)c=o._cd=(o.type==='Group'||o.type==='Object3D')?1:0;return c};
 function proc(o,force){o._mwd=1;if(o.matrixAutoUpdate)o.updateMatrix();
  if(o.matrixWorldNeedsUpdate||force){if(o.parent===null)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;return true}
  return force}
 function walk(o,force,d){
  const ch=o.children,n=ch.length,vf=VF>0||force;
  for(let i=0;i<n;i++){const c=ch[i];
   if(c.visible===false&&c._mwd){c._stale=1;continue}
   if(c.updateMatrixWorld!==WR){c.updateMatrixWorld(force);continue}
   let f=force;if(c._stale){c._stale=0;f=true}
   if(c.children.length===0){
    if(c._fz&&!vf&&((FR+i)&PM))continue;
    proc(c,f);
    if(c.visible!==false){if(c._cf===FR)c._st=0;else if(!c._fz&&(c._st=(c._st|0)+1)>=120)c._fz=1}}
   else{
    const ok=d<3&&cd(c);let v=0;
    if(ok&&c._fz&&!f&&!VF){if(c.matrixAutoUpdate)c.updateMatrix();if(c._fz&&!c.matrixWorldNeedsUpdate){if((FR&PM)!==(c._zp&PM))continue;v=1}}
    f=proc(c,f);
    if(v)VF++;walk(c,f,d+1);if(v)VF--;
    if(ok&&c.visible!==false){if(c._cf===FR)c._st=0;else if(!c._fz&&(c._st=(c._st|0)+1)>=120){c._fz=1;c._zp=ZC++&7}}}}}
 const WR=O.updateMatrixWorld=function(force){
  if(this.visible===false&&this._mwd&&this.parent){this._stale=1;return}
  if(this._stale){this._stale=0;force=true}
  const f=proc(this,force);
  if(this.children.length){if(this===scene){FR++;PM=performance.now()-lastIn<1500?1:7}walk(this,f,this===scene?0:9)}};

 /* ---- lights ---- */
 let L=[],fr=0,idle=0;
 const scan=()=>{L=scene.children.filter(o=>o.isLight&&(o.isPointLight||o.isSpotLight))};
 function tick(now){
  if(!L.length||fr%300===0)scan();
  let lamp=0;
  for(let i=0;i<L.length;i++){const l=L[i];if(l.intensity>0){if(!l.visible)l.visible=true;if(l.userData.idleHide)lamp=1}}/* every frame: a light that starts to rise is never late */
  if(lamp)idle=0;
  if(fr++%15)return;
  const px=P.x,pz=P.z;
  /* the lamp lights are one group: all on while any lamp is lit near you, all off after 2 s with none (so the shader only changes when you enter or leave lamp range) */
  if(!lamp&&!idle)idle=now;
  for(let i=0;i<L.length;i++){const l=L[i];if(l.intensity>0)continue;
   if(l.userData.idleHide){const v=!!(lamp||(idle&&now-idle<2000));if(l.visible!==v)l.visible=v}
   else{const dx=l.position.x-px,dz=l.position.z-pz,d2=dx*dx+dz*dz;if(l.visible){if(d2>4900)l.visible=false}else if(d2<3600)l.visible=true}}/* others: off past 70 units, back on inside 60 (the lodge fire is on by itself within 85) */
 }
 H.lights=()=>L.map(l=>({t:l.type,i:l.intensity,v:l.visible}));
 {const w0=worldTick;worldTick=function(dt){const r=w0.apply(this,arguments);try{tick(performance.now())}catch(e){}return r}}

 /* ---- cars while indoors ---- */
 if(typeof trafTick=='function'){const t0=trafTick;let acc=0,k=0;
  trafTick=function(dt){if(HIN||IN){acc+=dt;if(++k<4)return;dt=acc;acc=0;k=0}else{acc=0;k=0}return t0.call(this,dt)}}
})();
