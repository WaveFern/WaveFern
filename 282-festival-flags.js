/* ===== v57: festival flags and bunting that move in the wind (282-festival-flags.js, test hook window.FW_FFLAGS) =====
   One merged cloth mesh (one draw call, ~3k vertices) added to the 'fest' group the first time the festival shows (wraps festApply).
   The wind is a vertex shader: each cloth vertex moves along its flag's own plane normal by sin(time + phase + distance from the
   pole), more the further from the pole, plus a slow gust. Nothing on the CPU per frame except one uniform.
   Each stage has its own palette and flag shape so the four grounds read apart from far away:
     Fresh Fern Tent  green + cream bunting, small pennants (a village fete)
     The Pit          magenta + violet + black swallow pennants, dense bunting (a club)
     Riverside Stage  blue + white long streamers (water)
     Main Stage       red + gold big two-band banners on tall poles (a stadium)
   plus the gate arch at the west entrance, bunting over the concourse and a few tall pennants in the field to find your way. */
(function(){
if(typeof festApply!=='function'||typeof FSTG==='undefined'||typeof THREE==='undefined')return;
const FF=window.FW_FFLAGS={built:0,flags:0,verts:0,t:0},U={uT:{value:0}};
const col=new THREE.Color();
function cloth(){
 const P=[],C=[],W=[],PH=[],I=[];let n=0,seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const push=(x,y,z,c,nx,nz,amp,w,ph,sh)=>{col.set(c);P.push(x,y,z);C.push(col.r*sh,col.g*sh,col.b*sh);W.push(nx*amp,nz*amp,w);PH.push(ph);return n++};
 /* a flag hung from (x,y,z) running along angle a: rect (two colour bands) or pennant (triangle) */
 function flag(x,y,z,w,h,a,c1,c2,kind){
  const dx=Math.cos(a),dz=Math.sin(a),nx=-dz,nz=dx,NX=7,ph=rnd()*6.28,amp=.28+w*.05,rows=kind=='pen'?2:3;
  for(let r=0;r<rows;r++)for(let i=0;i<=NX;i++){
   const u=i/NX,v=kind=='pen'?r:r/(rows-1),hh=kind=='pen'?h*(1-u*.92)*(r?1:0):h*v;
   const c=kind=='pen'||r<2?c1:c2;
   push(x+dx*u*w,y-hh,z+dz*u*w,c,nx,nz,amp,Math.pow(u,1.25),ph,(1-.1*v)*(1-.05*(i&1)))}
  for(let r=0;r<rows-1;r++)for(let i=0;i<NX;i++){const b=n-rows*(NX+1)+r*(NX+1)+i;I.push(b,b+1,b+NX+1,b+1,b+NX+2,b+NX+1)}
  FF.flags++}
 /* bunting along a line, pennants hang from a sagged curve */
 function bunt(x0,y0,z0,x1,y1,z1,sag,pal,sz){
  const L=Math.hypot(x1-x0,z1-z0),k=Math.max(3,Math.round(L/(sz*.85))),nx=-(z1-z0)/L,nz=(x1-x0)/L,ph=rnd()*6.28;
  const at=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t-sag*4*t*(1-t),z0+(z1-z0)*t];
  for(let j=0;j<k;j++){const a=at(j/k),b=at((j+1)/k),m=at((j+.5)/k),c=pal[(j+(rnd()*.01|0))%pal.length],d=sz*(.85+rnd()*.35);
   const s=.9,i0=push(a[0],a[1],a[2],c,nx,nz,.25,0,ph+j*.5,1),i1=push(b[0],b[1],b[2],c,nx,nz,.25,0,ph+j*.5,1),i2=push(m[0],m[1]-d,m[2],c,nx,nz,.25,s,ph+j*.5,.9);I.push(i0,i1,i2)}
  FF.flags+=k}
 return{flag,bunt,geo:()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(W,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(PH,1));g.setIndex(I);g.computeVertexNormals();FF.verts=n;return g},rnd}}
function build(grp){
 const K=cloth(),G=fAll(),{X0,GZ}=FEST,pole=(x,z,h,r)=>fBox(G,r||.09,h,r||.09,'#cfd3d8',x,h/2,z);
 const FC=['#ff4a6a','#ffe066','#6ad5ff','#b07aff','#2fe68a','#ff8a30','#f4efe4'];
 /* concourse: bunting over the existing poles (tops at y=6), both sides */
 for(let x=228;x<318;x+=9)[GZ-3.9,GZ+3.9].forEach(z=>K.bunt(x,5.9,z,x+9,5.9,z,.7,FC,.7));
 /* west gate: two tall poles with a bunting arch and two big banners */
 const gz=[GZ-6.2,GZ+6.2],gx=X0+7;gz.forEach(z=>pole(gx,z,9.5,.16));
 K.bunt(gx,9.2,gz[0],gx,9.2,gz[1],1.3,['#ff8a30','#ffe066','#2fe68a','#6ad5ff','#ff4a6a'],1.1);
 K.flag(gx,9.6,gz[0]+.12,3.2,1.8,Math.PI/2,'#ffe066','#ff8a30','rect');K.flag(gx,9.6,gz[1]-.12,3.2,1.8,-Math.PI/2,'#6ad5ff','#2f6fd0','rect');
 /* each stage has its own palette and flag shape */
 const T={
  4:{pal:['#2fae5a','#f4efe4','#f2c14e','#2fae5a','#f4efe4'],a:['#2fae5a','#f4efe4'],sz:.75,pw:1.8,ph:1.1,pen:1},
  3:{pal:['#d233a0','#7a3ae0','#15121c','#ff7ad9','#7a3ae0'],a:['#d233a0','#15121c'],sz:.6,pw:2.2,ph:1.2,pen:1},
  2:{pal:['#3a8ee0','#f4efe4','#7fd1ff','#f4efe4','#2f5fb0'],a:['#3a8ee0','#f4efe4'],sz:.8,pw:4.2,ph:.9,pen:0},
  1:{pal:['#e03a3a','#f2c14e','#f4efe4','#e03a3a','#f2c14e'],a:['#e03a3a','#f2c14e'],sz:1.05,pw:3.6,ph:2.2,pen:0}};
 FSTG.forEach(s=>{const t=T[s.n];if(!t)return;const hh=s.H+3.2+(s.n==1?2.5:0),z=s.zf+.7,xa=s.x0-1.3,xb=s.x1+1.3;
  pole(xa,z,hh,.14);pole(xb,z,hh,.14);
  /* banners face out from the poles, one each way so they never cross the stage */
  K.flag(xa,hh-.2,z,t.pw,t.ph,Math.PI,t.a[0],t.a[1],t.pen?'pen':'rect');K.flag(xb,hh-.2,z,t.pw,t.ph,0,t.a[0],t.a[1],t.pen?'pen':'rect');
  /* bunting between the poles above the stage front and from each pole down to the barrier */
  K.bunt(xa,hh-.5,z,xb,hh-.5,z,Math.max(.6,s.w*.05),t.pal,t.sz);
  const bz=s.zf+s.d*.0+7.5;
  /* field pennants: tall poles out in the crowd area edge so a stage is findable from the concourse */
  [s.cx-s.w*.9,s.cx+s.w*.9].forEach((x,j)=>{const h2=hh+1.5;pole(x,bz,h2,.1);K.flag(x,h2-.1,bz,t.pw*.8,t.ph*.9,j?0:Math.PI,t.a[1-j&1],t.a[j],'pen')});
  if(s.n==1||s.n==2){/* long streamers on the big stages: a second, lower pair, different length and colour */
   [xa-3,xb+3].forEach((x,j)=>{pole(x,z+2,hh-2,.1);K.flag(x,hh-2.1,z+2,t.pw*1.3,t.ph*.6,j?0:Math.PI,t.pal[2],t.pal[1],'pen')})}});
 /* the concourse junction: a few high pennants in mixed colours, different sizes, as landmarks */
 [[234,GZ-14],[262,GZ+13],[300,GZ-13],[330,GZ+11],[236,GZ+16]].forEach(([x,z],i)=>{const h=8+i%3*1.4;pole(x,z,h,.1);K.flag(x,h-.1,z,1.8+i%3*.5,1.0+i%2*.3,(i%2?.5:Math.PI-.5),FC[i%7],FC[(i+3)%7],i%2?'rect':'pen')});
 fMerge(G,grp);
 const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;
  sh.vertexShader='uniform float uT;attribute vec3 aW;attribute float aP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat gu=.8+.25*sin(uT*.37+aP*.3);float ws=(sin(uT*2.3+aP+aW.z*4.2)+.45*sin(uT*4.1+aP*1.7+aW.z*8.0))*gu;transformed.xz+=aW.xy*ws*aW.z;transformed.y-=abs(ws)*aW.z*aW.z*.09;')};
 const mesh=new THREE.Mesh(K.geo(),m);mesh.frustumCulled=false;grp.add(mesh);FF.mesh=mesh;FF.built=1}
const a0=festApply;
festApply=function(ph){a0.apply(this,arguments);if(ph=='fest'&&!FF.built&&FEST.grp.fest){try{build(FEST.grp.fest)}catch(e){FF.built=-1;FF.err=String(e&&e.stack||e)}}};
const u0=update;
update=function(dt){u0(dt);const g=FEST.grp&&FEST.grp.fest;if(FF.built==1&&g&&g.visible){FF.t+=dt;U.uT.value=FF.t}};
})();
