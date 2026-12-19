/* ===== v57: your car moves like a car (284-drive-feel.js, test hook window.FW_DFEEL) =====
   Runs after the normal drive step (wraps `update`), only while mode=='drive'. Nothing changes the driving physics or the hitbox.
   - body pitch and roll: the car body leans into corners (roll from speed x turn rate), noses down when braking and squats when
     accelerating (pitch from the real change of speed), with a damped spring so it settles instead of snapping; a small bump when
     the car hits something (a sudden loss of speed). Uses rotation order YXZ so the heading is untouched.
   - tyre smoke: grey puffs from the rear tyres on hard braking at speed and on hard cornering (pool of 16 sprites, fade in 0.7 s).
   - tyre squeal: a band-passed noise voice that rises with how hard you are cornering or braking; goes through MG like the engine
     (follows the Effects slider, silent when paused or muted).
   - rain and storms: blue-grey wheel spray from the rear tyres above ~8 units/s
   - off the road in the home city (npcOnRoad false): dust puffs, or snow powder when the ground is snowy
   - idle: the body shivers a hair at rest with the engine running. */
(function(){
'use strict';
if(typeof update!=='function'||typeof THREE==='undefined')return;
const FD=window.FW_DFEEL={roll:0,pitch:0,slip:0,puffs:0};
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
let car=null,pv=0,ph=0,rr=0,rp=0,vr=0,vp=0,tt=0,puffT=0,grp=null,pool=[],pi=0,A=null;
function tex(){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'rgba(235,235,235,.85)');g.addColorStop(1,'rgba(235,235,235,0)');x.fillStyle=g;x.fillRect(0,0,32,32);const t=new THREE.CanvasTexture(c);return t}
function pools(){if(grp)return;grp=new THREE.Group();const t=tex();for(let i=0;i<16;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));s.visible=false;s.userData={t:9,l:.7,vy:.6};grp.add(s);pool.push(s)}scene.add(grp)}
function puff(x,z,sz,tint){pools();const s=pool[pi++&15];s.material.color.set(tint||'#ffffff');s.position.set(x,.25,z);s.scale.setScalar(sz);s.userData={t:0,l:.7,vy:.5+Math.random()*.4,s0:sz};s.visible=true;s.material.opacity=.55;FD.puffs++}
function voice(){try{if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return null;const c=ac();if(!A){const n=c.sampleRate|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=2100;f.Q.value=5;const g=c.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(typeof MG!='undefined'&&MG&&MG.connect?MG:c.destination);s.start();A={f,g,c}}return A}catch(e){return null}}
function sfxOk(){try{return typeof FX=='number'&&FX>0&&!PAUSED&&!document.hidden&&!(MU&&MU.on===false)}catch(e){return false}}
const u0=update;
update=function(dt){u0(dt);
 try{
 if(pool.length)pool.forEach(s=>{if(!s.visible)return;const d=s.userData;d.t+=dt;if(d.t>=d.l){s.visible=false;return}const k=d.t/d.l;s.position.y+=d.vy*dt;s.scale.setScalar(d.s0*(1+k*1.6));s.material.opacity=.55*(1-k)});
 if(mode!=='drive'||!dr||!dr.m||!(dt>0)){if(A&&A.g.gain.value>.0005)A.g.gain.setTargetAtTime(0,A.c.currentTime,.05);if(car&&car.m){car.m.rotation.x=0;car.m.rotation.z=0}car=null;return}
 if(dr!==car){car=dr;pv=dr.v;ph=dr.h;rr=rp=vr=vp=0;dr.m.rotation.order='YXZ'}
 dt=Math.min(dt,.05);tt+=dt;
 const v=dr.v,ax=(v-pv)/dt,yaw=(dr.h-ph)/dt,lat=v*yaw;pv=v;ph=dr.h;
 const mx=Math.max(1,typeof mphW=='function'&&typeof carMax=='function'?mphW(carMax(dr.i)):30),u=clamp(Math.abs(v)/mx,0,1);
 /* targets: roll into the corner (up to ~4.5 deg), pitch with acceleration (up to ~2.6 deg), bump on a sudden stop */
 const tr=clamp(lat/(mx*1.6),-1,1)*.08,tp=clamp(-ax/26,-1,1)*.045+(ax<-60?-.05:0);
 /* damped spring toward the target (k 90, c 11): settles in ~0.4 s, slight overshoot */
 vr+=((tr-rr)*90-vr*11)*dt;rr+=vr*dt;vp+=((tp-rp)*110-vp*10)*dt;rp+=vp*dt;
 const shiver=Math.abs(v)<.5?Math.sin(tt*58)*.0014:0,rumble=u>.05?Math.sin(tt*31)*.0016*u:0;
 dr.m.rotation.z=rr;dr.m.rotation.x=rp+shiver+rumble;FD.roll=rr;FD.pitch=rp;
 /* slip: cornering hard or braking hard at speed */
 const slip=clamp(Math.max((Math.abs(lat)-(mx*.7))/(mx*.9),(-ax-16)/10)*(Math.abs(v)>6?1:0),0,1);FD.slip=slip;
 if(slip>.25){puffT-=dt;if(puffT<=0){puffT=.07;const b=typeof drvBox=='function'?drvBox():{hl:1.8,hw:.8},sn=Math.sin(dr.h),cs=Math.cos(dr.h),bk=-b.hl*.75;
   [-1,1].forEach(sd=>puff(dr.x+sn*bk+cs*sd*b.hw,dr.z+cs*bk-sn*sd*b.hw,.9+slip*.8))}}
 /* rain and storms: wheel spray (smaller, bluer, quicker puffs from the rear tyres) once you are moving */
 else if(S.wx&&(S.wx.k=='rain'||S.wx.k=='storm')&&Math.abs(v)>8){puffT-=dt;if(puffT<=0){puffT=.1;const b=typeof drvBox=='function'?drvBox():{hl:1.8,hw:.8},sn=Math.sin(dr.h),cs=Math.cos(dr.h),bk=-b.hl*.8,sg=v>0?1:-1;
   [-1,1].forEach(sd=>puff(dr.x+sn*bk*sg+cs*sd*b.hw,dr.z+cs*bk*sg-sn*sd*b.hw,.55+u*.5,'#bcd2e6'))}}
 /* off the road in the home city: dust from the rear tyres (snow powder when the ground is snowy); npcOnRoad (14) is the road test */
 else if(Math.abs(v)>5&&!(typeof DCITY!='undefined'&&DCITY.on)&&typeof npcOnRoad=='function'&&dr.z<INTERIOR_Z&&!npcOnRoad(dr.x,dr.z)){puffT-=dt;if(puffT<=0){puffT=.12-.05*u;const b=typeof drvBox=='function'?drvBox():{hl:1.8,hw:.8},sn=Math.sin(dr.h),cs=Math.cos(dr.h),bk=-b.hl*.8,sg=v>0?1:-1,snow=window.FW_XMAS||(S.wx&&S.wx.k=='snow');
   [-1,1].forEach(sd=>puff(dr.x+sn*bk*sg+cs*sd*b.hw,dr.z+cs*bk*sg-sn*sd*b.hw,.6+u*.8,snow?'#d6e0ec':'#b89a6a'))}FD.off=1}
 const a=sfxOk()?voice():null;if(a)a.g.gain.setTargetAtTime(slip>.2?slip*.09:0,a.c.currentTime,.06),a.f.frequency.setTargetAtTime(1700+900*u+500*slip,a.c.currentTime,.1);
 }catch(e){if(!FD.err){FD.err=String(e&&e.stack||e)}}};
})();
