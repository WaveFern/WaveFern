/* ===== dev only (FW_DEV, /dev/ page): zoom far out + unlimited taxis =====
   Zoom: mouse wheel while walking outside (mode 'play', no menu open) multiplies the camera view size (x1 to x40) through the
   VIEWX hook, and widens the ortho camera's near/far so the ground is not clipped, and sets FW_ZONE.viewK so culling still uses the normal-size view: zones disappear at the old screen edge, so culling is visible.
   Taxi: the one-trip-a-day limit of 89-taxi-once is reset before every ride and every world-map open. Free camera: backslash key. Hook: FW_ZOOMTAXI. */
(function(){
if(!window.FW_DEV||/[?&]nozoomtaxi/.test(location.search))return;
const MAX=40,N0=-20,F0=90;let zm=1;
window.FW_ZOOMTAXI={get zoom(){return zm},set zoom(v){zm=Math.max(1,Math.min(MAX,+v||1))},max:MAX};
addEventListener('wheel',e=>{
 if(typeof mode=='undefined'||mode!='play'||(typeof IN!='undefined'&&IN)||e.target.closest&&e.target.closest('#ui,#hud button,input,textarea'))return;
 zm=Math.max(1,Math.min(MAX,zm*Math.exp(e.deltaY*(e.deltaMode?.05:.0015))))},{passive:true});
{const v0=window.VIEWX;window.VIEWX=function(){const r=typeof v0=='function'?v0():0;
 const on=zm>1.001&&typeof mode!='undefined'&&mode=='play'&&!(typeof IN!='undefined'&&IN);
 try{const k=on?zm:1;cam.near=N0*k;cam.far=F0*k;if(window.FW_ZONE)FW_ZONE.viewK=k}catch(e){}
 return on?(r||9)*zm:r}}
/* free camera: \ toggles. WASD/arrows pan it (Shift = fast), drag with the mouse to pan, wheel zooms.
   The player stands still; keys and clicks for walking are swallowed while it is on. Pressing \ again snaps back to the player. */
const fc={on:0,x:0,z:0,k:{}};let drag=null;
const typing=e=>/INPUT|TEXTAREA/.test((e.target||{}).tagName||'');
addEventListener('keydown',e=>{if(typing(e))return;
 if(e.key==='\\'&&!e.repeat&&typeof mode!='undefined'&&(mode=='play'||fc.on)){fc.on=!fc.on;fc.k={};if(fc.on){fc.x=camT.x;fc.z=camT.z;if(typeof say=='function')say('Free camera on. WASD or drag to move, wheel to zoom, \\ to leave.')}e.preventDefault();e.stopImmediatePropagation();return}
 if(fc.on&&/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright|shift)$/i.test(e.key)){fc.k[e.key.toLowerCase()]=1;e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('keyup',e=>{delete fc.k[e.key.toLowerCase()]},true);
addEventListener('pointerdown',e=>{if(fc.on&&mode=='play'&&e.target.tagName=='CANVAS')drag={x:e.clientX,y:e.clientY}});
addEventListener('pointerup',()=>{drag=null});
addEventListener('pointermove',e=>{if(!fc.on||!drag)return;const u=viewH/innerHeight,dx=(e.clientX-drag.x)*u,dy=(e.clientY-drag.y)*u;drag={x:e.clientX,y:e.clientY};
 /* screen right = (+x,-z)/sqrt2, screen down = (+x,+z)/sqrt2 on the ground (camera looks from +x,+z, tilted) */
 fc.x-=(dx+dy*1.45)*.7071;fc.z-=(-dx+dy*1.45)*.7071});
if(typeof hud=='function'){const h0=hud;let last=performance.now();hud=function(){const r=h0.apply(this,arguments);
 const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;
 if(fc.on&&typeof mode!='undefined'&&mode=='play'){const sp=(fc.k.shift?3:1)*viewH*.6*dt,k=fc.k;
  const f=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0),rt=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0);
  /* forward on screen = (-x,-z), right = (+x,-z) */
  fc.x+=(-f+rt)*sp*.7071;fc.z+=(-f-rt)*sp*.7071;camT.x=fc.x;camT.z=fc.z;cam.position.set(fc.x+16,13,fc.z+16);cam.lookAt(fc.x,.8,fc.z)}
 else if(fc.on&&mode!='menu'&&mode!='pause')fc.on=0;
 return r}}
/* infinite taxis */
function reset(){try{const T=taxiDay();T.go=0;T.back=0}catch(e){}}
if(typeof taxi=='function'){const t0=taxi;taxi=function(){reset();return t0.apply(this,arguments)}}
if(typeof bigMap=='function'){const b0=bigMap;bigMap=function(){reset();return b0.apply(this,arguments)}}
})();
