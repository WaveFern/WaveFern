/* WaveFern dev: ELF BOOST for the Sprocket Rocket (the elves' race car from Santa's presents). Loads right after dev-lodge-items-v1.js; same Lodge gate and ?nolodge.

   While you drive the Sprocket Rocket, three of Santa's elves ride on its roof. Press SPACE (or Shift, or the ELF BOOST button on touch) and the jingle-bell exhausts
   blast flames, the car surges to about 1.8x its top speed for 2.2 s, and the three elves are shot out of the roof: they tumble through the air, land, wave, then
   vanish in a sparkle puff. After a 7 s cooldown a fresh crew hops back on. Boosting does not need W held.
   The elves are Pip's own rigged model (petModel(ELF), the same parts as the pet), so they match the game's style. Riders are children of the parked-car mesh and are taken off when you leave the car.
   Nothing here is saved. HOOK window.FW_ELFBOOST = {go(), state(), elves()}. */
(function(){
if(!(window.FW_LODGE_LIVE&&window.FW_LODGE_LIVE())||/[?&]nolodge/.test(location.search))return;
const LI=window.FW_LODGE_ITEMS;
if(!LI||typeof THREE=='undefined'||typeof petModel!='function'||typeof update!='function'||typeof drvV!='function'||typeof CSPEC=='undefined'||typeof scene=='undefined'||typeof cam=='undefined')return;
const CAR=LI.CAR1,ELF=LI.ELF,SP=CSPEC[4],CD=7,DUR=2.2,KEEP=2.6,G=19;
const B={t:0,cd:0,car:null,rid:[],fly:[],fx:[],hint:0};
const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('elf boost '+t,e)}}};
const mkElf=()=>{const g=new THREE.Group();petModel(ELF,g);g.userData.pr.R.rotation.order='YXZ';return g};
const poseBase=P=>{['leg0','leg1','arm0','arm1','head','hat0','hat1','hat2'].forEach(n=>{if(P[n])P[n].rotation.set(0,0,0)})};
const pooled=[];
const MC={};const mat=c=>MC[c]||(MC[c]=new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}));
const bg=new THREE.BoxGeometry(1,1,1);
function spark(x,y,z,vx,vy,vz,s,col,life){let m=pooled.pop();if(!m){m=new THREE.Mesh(bg,mat(col))}m.material=mat(col);m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.set(Math.random()*3,Math.random()*3,0);scene.add(m);B.fx.push({m,vx,vy,vz,s,l:life,t:life,g:col==='#ffffff'||col==='#ffd23d'?-3:0})}
function puff(x,y,z,n){const C=['#ffd23d','#ffffff','#ff4b4b','#46e083'];for(let i=0;i<n;i++){const a=Math.random()*6.28,u=1+Math.random()*2.5;spark(x,y,z,Math.cos(a)*u,1+Math.random()*3,Math.sin(a)*u,.07+Math.random()*.08,C[i%4],.6+Math.random()*.4)}}
function wpos(m,x,y,z){m.updateMatrixWorld(true);return m.localToWorld(new THREE.Vector3(x,y,z))}
/* ---- riders on the roof ---- */
const RX=[-.3,0,.3],RZ=(SP.cab[1]+SP.cab[2])/2-.02,RY=SP.cab[4]-.02,RS=.4;
function addRiders(m){if(B.rid.length)return;for(let i=0;i<3;i++){const g=mkElf();g.scale.setScalar(.001);g.position.set(RX[i],RY,RZ);m.add(g);B.rid.push({g,i,t:-i*.12,on:0})}}
function dropRiders(){B.rid.forEach(r=>{if(r.g.parent)r.g.parent.remove(r.g)});B.rid.length=0}
function rideTick(r,dt,boosting){const g=r.g,P=g.userData.pr.P,R=g.userData.pr.R;r.t+=dt;if(r.t<0)return;const k=Math.min(1,r.t/.35),sc=RS*(k<1?(1-Math.pow(1-k,2))*1.25:1.25-.25*Math.min(1,(r.t-.35)*4));g.scale.setScalar(Math.max(.001,k<1?sc:RS));
 if(r.t<.35&&!r.on){r.on=1;puff(...(wpos(g.parent,RX[r.i],RY+.2,RZ).toArray()),6)}
 const t=r.t,v=B.car?Math.abs(B.car.v):0,w=Math.min(1,v/20);poseBase(P);
 /* hold on with both hands up and whoop, legs braced, hat and pompom trailing back */
 P.arm0.rotation.z=-2.3-Math.sin(t*9+r.i)*.25;P.arm1.rotation.z=2.3+Math.sin(t*9+r.i*2)*.25;P.arm0.rotation.x=P.arm1.rotation.x=-.2;
 P.leg0.rotation.x=-.5;P.leg1.rotation.x=-.5;R.rotation.x=.12+w*.2+(boosting?.25:0);R.position.y=Math.abs(Math.sin(t*7+r.i))*.03*(1-w);
 P.hat0.rotation.x=-.2-w*.5;P.hat1.rotation.x=-.4-w*.5+Math.sin(t*6+r.i)*.12;P.hat2.rotation.x=Math.sin(t*9+r.i)*.3-w*.4;P.head.rotation.z=Math.sin(t*5+r.i*2)*.12}
/* ---- launched elves ---- */
function launch(){const c=B.car;if(!c||!c.m)return;const m=c.m,vf=Math.max(8,c.v),h=c.h||0,fx=Math.sin(h),fz=Math.cos(h);
 B.rid.forEach((r,i)=>{if(!r.g.parent)return;const p=wpos(m,RX[i],RY,RZ),g=mkElf();g.scale.setScalar(RS*1.5);g.position.copy(p);g.rotation.y=h+(i-1)*.5;scene.add(g);
  const sd=(i-1)*5.5+(Math.random()-.5)*2.5;
  B.fly.push({g,vx:fx*vf*.3+fz*sd,vz:fz*vf*.3-fx*sd,vy:11+Math.random()*3+(i==1?2:0),ph:0,age:0,fl:(i%2?1:-1)*(5+Math.random()*3),sp:(i-1)*4+Math.random()*3,hp:0,L:0,w:0});
  r.g.parent.remove(r.g);puff(p.x,p.y+.2,p.z,10)});
 B.rid.length=0;B.cd=CD}
function flyTick(e,dt){const g=e.g,P=g.userData.pr.P,R=g.userData.pr.R;e.age+=dt;poseBase(P);const sc0=RS*1.5,sc1=1.25,T=e.age;
 if(e.ph==0){e.vy-=G*dt;g.position.x+=e.vx*dt;g.position.y+=e.vy*dt;g.position.z+=e.vz*dt;
  g.scale.setScalar(Math.min(sc1,sc0+(sc1-sc0)*Math.min(1,T*3)));R.rotation.x+=e.fl*dt;R.rotation.y+=e.sp*dt*.5;
  P.arm0.rotation.z=-2.6+Math.sin(T*18)*.35;P.arm1.rotation.z=2.6-Math.sin(T*18)*.35;P.leg0.rotation.x=Math.sin(T*14)*.9;P.leg1.rotation.x=-Math.sin(T*14)*.9;
  P.hat1.rotation.x=-.6+Math.sin(T*12)*.2;P.hat2.rotation.x=Math.sin(T*15)*.5;P.head.rotation.z=Math.sin(T*10)*.2;
  if(Math.random()<.5)spark(g.position.x,g.position.y+.4,g.position.z,0,.3,0,.07,Math.random()<.5?'#ffd23d':'#ffffff',.45);
  if(g.position.y<=0&&e.vy<0){g.position.y=0;e.ph=1;e.L=0;R.rotation.set(0,R.rotation.y,0);const sp=Math.hypot(e.vx,e.vz);e.vx*=.35;e.vz*=.35;e.vy=Math.min(5,Math.abs(e.vy)*.28);sfx(380,.12,'triangle',.1,260);puff(g.position.x,.1,g.position.z,8);e.sk=sp}}
 else if(e.ph==1){/* one little bounce, sliding to a stop */
  e.vy-=G*dt;g.position.y+=e.vy*dt;g.position.x+=e.vx*dt;g.position.z+=e.vz*dt;e.vx*=1-2.2*dt;e.vz*=1-2.2*dt;R.rotation.y+=dt*6;R.rotation.x*=.9;
  P.arm0.rotation.z=-2.2;P.arm1.rotation.z=2.2;P.leg0.rotation.x=.4;P.leg1.rotation.x=-.4;
  if(g.position.y<=0&&e.vy<0){g.position.y=0;e.ph=2;e.L=0;e.vx=e.vz=0;R.rotation.set(0,R.rotation.y,0)}}
 else if(e.ph==2){/* stand up, wave, hop */
  e.L+=dt;const L=e.L;g.position.y=Math.max(0,Math.sin(L*9)*.14*Math.max(0,1-L/1.6));R.rotation.y+=(Math.atan2(cam.position.x-g.position.x,cam.position.z-g.position.z)-R.rotation.y)*Math.min(1,dt*5);
  P.arm1.rotation.z=2.5+Math.sin(L*16)*.35;P.arm0.rotation.z=-.15;P.hat1.rotation.z=Math.sin(L*7)*.15;P.hat2.rotation.x=Math.sin(L*9)*.3;
  if(L>KEEP){e.ph=3;e.L=0;puff(g.position.x,.5,g.position.z,16);sfx(1500,.22,'sine',.1,2600)}}
 else{e.L+=dt;const k=Math.max(0,1-e.L/.18);g.scale.setScalar(sc1*k);if(k<=0)return 1}return 0}
/* ---- boost ---- */
function go(){const c=typeof dr!='undefined'?dr:null;if(mode!='drive'||!c||c.i!==CAR||!c.m)return false;if(B.cd>0||B.t>0||!B.rid.length||B.rid.some(r=>r.t<.35))return false;
 B.car=c;B.t=DUR;launch();say('ELF BOOST!');
 sfx(150,.9,'sawtooth',.14,900);[0,1,2].forEach(i=>sfx(700+i*180,.28,'triangle',.11,1500+i*200,.05+i*.09));[0,1,2,3].forEach(i=>sfx(1800+i*260,.12,'sine',.09,0,i*.05));
 return true}
function flame(c){const m=c.m;[-1,1].forEach(s=>{const p=wpos(m,s*.28,.2,-SP.L/2-.12),h=c.h||0,bx=-Math.sin(h),bz=-Math.cos(h),v=Math.abs(c.v)*.4+3;
  for(let k=0;k<2;k++){const hot=Math.random()<.5;spark(p.x,p.y+.05,p.z,bx*v+(Math.random()-.5)*.8,.3+Math.random()*.6,bz*v+(Math.random()-.5)*.8,hot?.2:.3,hot?'#ffd23d':(Math.random()<.5?'#ff7a1a':'#ff4b4b'),.3+Math.random()*.2)}})}
/* ---- per-frame ---- */
const u0=update;
update=function(dt){const r=u0.apply(this,arguments);safe(()=>tick(dt),'tick');return r};
function tick(dt){if(!(dt>0))return;
 const c=typeof dr!='undefined'?dr:null,inCar=mode=='drive'&&c&&c.i===CAR&&c.m;
 if(inCar){if(B.car!==c){dropRiders();B.car=c;B.t=0;B.cd=0}if(!B.rid.length&&B.cd<=0&&B.t<=0)addRiders(c.m);
  if(!B.hint){B.hint=1;say('Space: ELF BOOST')}
  if(B.t>0){B.t-=dt;flame(c)}if(B.cd>0)B.cd-=dt;
  B.rid.forEach(r=>rideTick(r,dt,B.t>0))}
 else if(B.rid.length||B.car){dropRiders();B.t=0;B.car=null;B.cd=Math.max(B.cd,0)}
 btn(inCar&&B.cd<=0&&B.rid.length>0);
 for(let i=B.fly.length-1;i>=0;i--){if(safe(()=>flyTick(B.fly[i],dt),'fly')){scene.remove(B.fly[i].g);B.fly.splice(i,1)}}
 for(let i=B.fx.length-1;i>=0;i--){const f=B.fx[i];f.t-=dt;if(f.t<=0){scene.remove(f.m);pooled.push(f.m);B.fx.splice(i,1);continue}
  f.vy+=f.g*dt;f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;const k=f.t/f.l;f.m.scale.setScalar(f.s*(.3+k*.9));f.m.material.opacity=Math.min(1,k*1.6)}}
/* boost surge: on top of the shared speed step, push the car up to ~1.8x its top speed, easing in and out */
const v0=drvV;
drvV=function(d,C,ac,dt){v0.apply(this,arguments);if(B.t>0&&d.i===CAR){const top=mphW(carMax(d.i))*1.8,e=Math.min(1,(DUR-B.t)/.2+.2)*Math.min(1,B.t/.6);d.v=Math.max(d.v,Math.min(top*e,d.v+70*dt))}};
/* controls */
addEventListener('keydown',e=>{if(e.repeat||mode!='drive')return;const k=e.code;if(k!='Space'&&k!='ShiftLeft'&&k!='ShiftRight')return;const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
 if(typeof dr!='undefined'&&dr&&dr.i===CAR){e.preventDefault();safe(go,'go')}},true);
let bt=null;function btn(show){if(!bt){if(!show)return;bt=document.createElement('button');bt.textContent='ELF BOOST';bt.style.cssText='position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:60;padding:10px 18px;font:700 14px Silkscreen,monospace;letter-spacing:1px;color:#fff;background:#d23a3a;border:3px solid #fff;box-shadow:0 4px 0 #7a1f1f;border-radius:4px;cursor:pointer;display:none';
  bt.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();safe(go,'btn')});document.body.appendChild(bt)}
 const d=show?'block':'none';if(bt.style.display!==d)bt.style.display=d}
window.FW_ELFBOOST={go,state:()=>({t:B.t,cd:B.cd,riders:B.rid.length,flying:B.fly.length}),elves:()=>B.fly.map(e=>({ph:e.ph,y:e.g.position.y}))};
})();
