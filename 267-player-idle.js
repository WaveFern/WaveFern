/* WaveFern v56.0.152: player idle animations. Loads last; wraps update() (07) after it has posed the walk cycle.
   Stand still ~4 s in mode 'play' (not sitting, no key/touch held, mesh visible, arms/legs at rest) and your character
   breathes and, every few seconds, plays one gesture: look around, stretch, arm cross, foot tap, scratch head, weight shift.
   Emotes start from a key or tap, which cancels idles. Any key, click, touch, wheel or movement cancels at once and puts every part back. Only arms/legs x are added to; head, arm z and mesh z are set
   and reset by this file, so hats, hair and accessories (children of the head group, tagged in buildChar) just follow.
   Local only: remote players do not see it (the multiplayer avatar rig is posed from synced state, idles would need a new net field).
   Hook: FW_IDLE {state(), force(name)}. */
(function(){
if(typeof update!='function'||typeof mode=='undefined'||typeof P=='undefined')return;
const NAMES=['look','stretch','cross','tap','scratch','shift'],DUR={look:3.2,stretch:2.6,cross:5,tap:2.6,scratch:2.6,shift:3.4};
const I={t:0,on:0,w:0,g:null,ga:0,gd:0,gap:0,last:'',ct:0,seed:0};
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x),env=(a,d)=>{const e=Math.min(.45,d*.25);return sm(a/e)*sm((d-a)/e)};
const rm=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function head(){return P.mesh&&P.mesh.userData&&P.mesh.userData.head}
function reset(){
 I.t=0;I.w=0;I.g=null;
 if(!I.on)return;I.on=0;
 try{const h=head();if(h){h.rotation.set(0,0,0);h.position.y=1.4}
  if(P.arms)P.arms.forEach(a=>{a.rotation.y=0;a.rotation.z=0});
  if(P.mesh){P.mesh.rotation.z=0;P.mesh.rotation.x=0}}catch(e){}}
['keydown','pointerdown','mousedown','touchstart','wheel'].forEach(t=>addEventListener(t,()=>reset(),{capture:true,passive:true}));
function pick(){const o=NAMES.filter(n=>n!=I.last);return o[(Math.random()*o.length)|0]}
function still(){
 if(rm||mode!='play'||!P.mesh||!P.mesh.visible||!P.mesh.parent||P.sit||document.hidden)return 0;
 if(P.vx||P.vz)return 0;
 for(const k in keys)return 0;
 if(window.TCHJ&&TCHJ.on&&(TCHJ.x||TCHJ.y))return 0;
 const A=P.arms,L=P.legs;if(!A||!L||!head())return 0;
 /* another system is posing the body (phone, golf, fishing, dance...): stay out */
 if(Math.abs(A[0].rotation.x)>.08||Math.abs(A[1].rotation.x)>.08||Math.abs(L[0].rotation.x)>.08||Math.abs(L[1].rotation.x)>.08)return 0;
 if(!I.on&&(A[0].rotation.z||A[1].rotation.z||A[0].rotation.y||P.mesh.rotation.z))return 0;
 return 1}
function pose(dt){
 const h=head(),A=P.arms,L=P.legs,g=P.mesh;I.ct+=dt;const t=I.ct;
 I.w+=(1-I.w)*Math.min(1,dt*3);const w=I.w;
 /* breathing */
 const b=Math.sin(t*1.9);h.position.y=1.4+b*.012*w;g.position.y+=b*.006*w;
 let hx=Math.sin(t*.6)*.015,hy=0,hz=0;
 A[0].rotation.z=A[1].rotation.z=0;A[0].rotation.y=A[1].rotation.y=0;g.rotation.z=0;g.rotation.x=0;
 A[0].rotation.z=-b*.02*w-.02*w;A[1].rotation.z=b*.02*w+.02*w;
 if(!I.g){I.gap-=dt;if(I.gap<=0&&w>.9){I.g=pick();I.last=I.g;I.ga=0;I.gd=DUR[I.g];if(I.g=='look'&&Math.random()<.5)I.sg=-1;else I.sg=1}}
 if(I.g){I.ga+=dt;const a=I.ga,d=I.gd,e=env(a,d),s=I.sg||1;
  switch(I.g){
   case'look':hy=s*(Math.sin(a/d*Math.PI*2)*.75)*e+0;hx+=.05*e;break;
   case'stretch':{A[0].rotation.x+=-3.0*e;A[1].rotation.x+=-3.0*e;A[0].rotation.z+=-.25*e;A[1].rotation.z+=.25*e;hx+=-.28*e;g.rotation.x=-.07*e;break}
   case'cross':{A[0].rotation.x+=-1.2*e;A[1].rotation.x+=-1.4*e;A[0].rotation.z+=.75*e;A[1].rotation.z+=-.75*e;hx+=.05*e;break}
   case'tap':{const k=Math.max(0,Math.sin(a*13))*e;L[1].rotation.x+=-.05*e-.14*k;g.rotation.z=.015*e;break}
   case'scratch':{A[1].rotation.x+=(-2.7+Math.sin(a*11)*.1)*e;A[1].rotation.z+=-.35*e;hz=.12*e;hy=.1*e;break}
   case'shift':{const f=Math.sin(a/d*Math.PI*2)*e;g.rotation.z=.035*f;L[0].rotation.x+=.05*Math.abs(f);hz=-.05*f;A[0].rotation.z+=.06*f;A[1].rotation.z+=.06*f;break}}
  if(a>=d){I.g=null;I.gap=2.5+Math.random()*4}}
 h.rotation.set(hx,hy,hz)}
const _u=update;
update=function(dt){_u.apply(this,arguments);try{
 if(!still()){if(I.on||I.t)reset();return}
 I.t+=dt;if(!I.on){if(I.t<3.5+(I.seed||0))return;I.on=1;I.ct=0;I.w=0;I.g=null;I.gap=1.2;I.seed=Math.random()*2}
 pose(dt)}catch(e){if(!update.w){update.w=1;console.warn('idle',e)}}};
window.FW_IDLE={state:()=>({on:I.on,g:I.g,t:I.t,w:I.w}),force(n){if(!I.on){I.on=1;I.ct=0;I.w=1}I.t=9;I.g=n;I.last=n;I.ga=0;I.gd=DUR[n]||3;I.sg=1},names:NAMES};
})();
