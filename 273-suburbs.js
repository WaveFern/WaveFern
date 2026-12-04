/* ===== v56.0.187 suburbs: curved streets, cul-de-sacs and houses on the empty land north-east of the home town =====
   Three districts on the blank ground between Park Avenue's east end and the city centre, laid out like real estates
   (a curving boulevard, crescents and cul-de-sacs with turning bulbs, lots of varied width, every house facing its street):
   - Cinder Flats (rough, west): small tired houses, boarded windows, chain-link, junk, no car or a beater
   - Maple Heights (middle class, east of it): family houses with garage, driveway and one car, hedges and picket fences
   - Hillcrest Estates (high class, north): big two-storey houses, double garages, walls, pillars and iron gates, pools,
     fountains, two nice cars on the drive
   Nothing new is modelled: houses use the style of `house()` in 16 (tiered roofs, door, sills), cars come from `carb()` (39),
   trees/lamps copy `tree()`/`lamp()`, colours are `HW`/`HR`/`TG`. All boxes are merged by 48-unit tile into one mesh each
   with the town's own vertex-colour material `SBM` (a few draw calls in total). Each house has one solid footprint through
   `col()`; walls and gates block on the street side. Layout is seeded, so it is the same every load.
   Own roads are not in `ROADS` (they are curved); the maps draw them in a `mapPaint` wrapper and the districts are `POIS`.
   Hook: window.FW_SUBURBS = {stats, hoods, roads, houses}. `?nosuburbs` skips it. */
(()=>{
if(/[?&]nosuburbs/.test(location.search)||typeof THREE=='undefined'||typeof SBM=='undefined'||typeof ROADS=='undefined'||typeof mapPaint!='function')return;
const SUB=window.FW_SUBURBS={stats:{},hoods:[],roads:[],houses:[]};
let seed=20261204;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),pk=a=>a[Math.floor(rnd()*a.length)];
/* ---------- merged rotated boxes ---------- */
const TILES={};
const bx=(w,h,d,c,x,yc,z,yaw)=>{const k=Math.floor(x/48)+','+Math.floor(z/48);(TILES[k]=TILES[k]||[]).push([w,h,d,c,x,yc,z,yaw||0])};
const FC=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]];
function flush(){let n=0,m=0;const cc=new THREE.Color();
 for(const k in TILES){const L=TILES[k],N=L.length,P=new Float32Array(N*60),Nr=new Float32Array(N*60),Cl=new Float32Array(N*60),I=new Uint32Array(N*30);let v=0,ii=0;
  L.forEach(b=>{cc.set(b[3]);const ca=Math.cos(b[7]),sa=Math.sin(b[7]);FC.forEach(f=>{const b0=v/3,nx=f[0][0]*ca+f[0][2]*sa,nz=-f[0][0]*sa+f[0][2]*ca;
   f[1].forEach(q=>{const lx=q[0]*b[0]/2,lz=q[2]*b[2]/2;P[v]=b[4]+lx*ca+lz*sa;P[v+1]=b[5]+q[1]*b[1]/2;P[v+2]=b[6]-lx*sa+lz*ca;Nr[v]=nx;Nr[v+1]=f[0][1];Nr[v+2]=nz;Cl[v]=cc.r;Cl[v+1]=cc.g;Cl[v+2]=cc.b;v+=3});
   I.set([b0,b0+1,b0+2,b0,b0+2,b0+3],ii);ii+=6;n++})});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nr,3));g.setAttribute('color',new THREE.BufferAttribute(Cl,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
  const me=new THREE.Mesh(g,SBM);me.name='suburb';scene.add(me);m++}
 SUB.stats.boxes=n/5;SUB.stats.meshes=m}
/* ---------- districts ---------- */
const HOODS=[{n:'Cinder Flats',cls:0,box:[212,-68,316,-1],c:'#c0724a'},{n:'Maple Heights',cls:1,box:[316,-68,478,-1],c:'#e6b422'},{n:'Hillcrest Estates',cls:2,box:[214,-180,478,-77],c:'#b78cff'}];
SUB.hoods=HOODS;
const inBox=(B,x,z,m)=>x>B[0]+m&&x<B[2]-m&&z>B[1]+m&&z<B[3]-m;
const clsAt=(x,z)=>{if(z<-72)return 2;return x<298?0:x>336?1:(rnd()<(x-298)/38?1:0)};
const PV=1.2,RW=[6,6,7];/* pavement width, road width by class */
const RS=[];/* road samples [x,z,halfwidth] */
const STREETS=[];
/* ---------- polyline helpers ---------- */
function cr(P,seg){const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];for(let s=0;s<seg;s++){const t=s/seg,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))}}o.push(P[P.length-1].slice());return o}
function resamp(pts,step){const o=[pts[0].slice()];let need=step;for(let i=1;i<pts.length;i++){let ax=pts[i-1][0],az=pts[i-1][1];const X=pts[i][0],Z=pts[i][1];let d=Math.hypot(X-ax,Z-az);while(d>=need){const t=need/d;ax+=(X-ax)*t;az+=(Z-az)*t;o.push([ax,az]);d=Math.hypot(X-ax,Z-az);need=step}need-=d}return o}
const tan=(P,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]};
const nearRoad=(x,z,skip)=>{let m=1e9;for(const r of RS){if(skip&&skip(r))continue;const d=Math.hypot(r[0]-x,r[1]-z)-r[2];if(d<m)m=d}return m};
const nearExisting=(x,z,m)=>ROADS.some(r=>x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m);
/* ---------- road drawing ---------- */
const ROAD={0:{a:'#33363b',p:'#9a968c'},1:{a:'#3a3d44',p:'#b9b5ab'},2:{a:'#2d3036',p:'#d8d2c2'}};
function drawStreet(st){const P=st.pts,R=ROAD[st.cls],w=st.w;
 for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  bx(w,.04,L+.9,R.a,mx,-.03,mz,yaw);
  if(i>=st.skipPave&&!(st.cul&&i>P.length-4)){const nx=dz/L,nz=-dx/L,o=w/2+PV/2;bx(PV,.06,L+.9,R.p,mx+nx*o,-.02,mz+nz*o,yaw);bx(PV,.06,L+.9,R.p,mx-nx*o,-.02,mz-nz*o,yaw)}
  if(st.dash&&i%3==1)bx(.16,.02,1.6,'#e8d9a0',mx,0,mz,yaw)}
 if(st.parent){/* junction patch hides the parent's pavement across the mouth */const p=P[0],t=tan(P,0),L=st.parent.w+2*PV+.6;bx(w,.1,L,R.a,p[0],-.03,p[1],Math.atan2(t[0],t[1]))}
 if(st.cul){/* turning bulb */const e=P[P.length-1],Rb=st.bulb;[0,.5236,1.0472].forEach(a=>{bx(Rb*1.5+2.4,.06,Rb*1.5+2.4,R.p,e[0],-.02,e[1],a)});[0,.5236,1.0472].forEach(a=>{bx(Rb*1.5,.04,Rb*1.5,R.a,e[0],-.005,e[1],a)});
  if(st.cls>0)[0,.5236,1.0472].forEach(a=>bx(2.8,.12,2.8,'#5aa04f',e[0],.05,e[1],a))}
}
/* ---------- streets ---------- */
function addStreet(pts,cls,o){const st=Object.assign({pts,cls,w:o.w||RW[cls],skipPave:0,dash:0},o);STREETS.push(st);pts.forEach((p,i)=>{if(i%1==0)RS.push([p[0],p[1],st.w/2,st])});
 if(st.cul)for(let a=0;a<6.3;a+=.7){const e=pts[pts.length-1];RS.push([e[0]+Math.cos(a)*st.bulb*.8,e[1]+Math.sin(a)*st.bulb*.8,st.bulb*.25,st])}
 return st}
function spine(ctrl,cls,name,w){const pts=resamp(cr(ctrl,12),3);const st=addStreet(pts,cls,{w,name,dash:1,main:1});SUB.roads.push(st);return st}
function branches(par,B,gap,opt){const P=par.pts;let i=Math.round(rr(5,9));
 while(i<P.length-6){const side=rnd()<.5?1:-1,t=tan(P,i),n=[-t[1]*side,t[0]*side],x0=P[i][0],z0=P[i][1];
  const cres=rnd()<opt.cres,step=3,pts=[[x0,z0]];let ok=true,len=0;
    const parentSkip=r=>r[3]===par&&Math.hypot(r[0]-x0,r[1]-z0)<par.w/2+gap*.55;
  if(cres&&i+14<P.length){/* crescent: leaves the spine here, bows out and comes back */const j=Math.min(P.length-2,i+Math.round(rr(11,16))),D=rr(opt.dmin,opt.dmax),
    ctrl=[];for(let k=0;k<=8;k++){const f=k/8,idx=i+(j-i)*f,ii=Math.min(P.length-1,Math.floor(idx)),pp=P[ii],tt=tan(P,ii),nn=[-tt[1]*side,tt[0]*side],bow=Math.sin(Math.PI*f)*D*(f<.5?Math.min(1,f*3.2):Math.min(1,(1-f)*3.2));ctrl.push([pp[0]+nn[0]*(bow+(k==0||k==8?0:2)),pp[1]+nn[1]*(bow+(k==0||k==8?0:2))])}
    const cp=resamp(cr(ctrl,6),3);let bad=false;cp.forEach((p,k)=>{if(!inBox(B,p[0],p[1],7))bad=true;if(k>5&&k<cp.length-5&&nearRoad(p[0],p[1],parentSkip)<gap*.5)bad=true});
    if(!bad&&cp.length>8){const st=addStreet(cp,par.cls,{w:RW[par.cls]-(par.cls==2?1:0),skipPave:0,parent:par});SUB.roads.push(st);i=j+Math.round(rr(6,10));continue}}
  /* cul-de-sac: stem with a little curve, ending in a bulb */
  let ang=Math.atan2(n[0],n[1])+rr(-.35,.35),cv=rr(-.05,.05),maxL=rr(opt.lmin,opt.lmax);
  for(let k=1;k<=Math.round(maxL/step);k++){ang+=cv;const p=[pts[k-1][0]+Math.sin(ang)*step,pts[k-1][1]+Math.cos(ang)*step];
   const bulbR=9;if(!inBox(B,p[0],p[1],bulbR+1)||nearRoad(p[0],p[1],parentSkip)<gap*.55)break;pts.push(p)}
  if(pts.length>=Math.max(5,opt.minpts)){const st=addStreet(pts,par.cls,{w:RW[par.cls]-(par.cls==2?1:0),skipPave:Math.ceil((par.w/2+PV+1)/3)+1,parent:par,cul:1,bulb:par.cls==2?10:8.5});SUB.roads.push(st);i+=Math.round(rr(opt.sp0,opt.sp1))}
  else i+=4}}
/* ---------- houses ---------- */
const HI_WALL=['#efe6d2','#e5dcc8','#d8d2c4','#f1ede4','#cfc5b0','#e8dcc0'],HI_ROOF=['#4a4f58','#5a4a40','#3a3f48','#6b4a3a','#2f3a46'],
 LOW_WALL=['#b9a98d','#a08f78','#8f9a8c','#b8b2a6','#9c8a7a','#a8a090'],LOW_ROOF=['#4a4a4f','#5a4a44','#6b5a48','#3c3f44'];
const dkc=(c,f)=>typeof dk=='function'?dk(c,f):c;
const cars=(cls)=>{const ok=CARS.map((c,i)=>[i,c.p||c.price||0]).filter(a=>![5,6,7,8].includes(a[0]));return cls==0?ok.filter(a=>a[1]<=10000).map(a=>a[0]):cls==1?ok.filter(a=>a[1]>=6500&&a[1]<=30000).map(a=>a[0]):ok.filter(a=>a[1]>=40000).map(a=>a[0])};
const CAR_IDS=[cars(0),cars(1),cars(2)];
const CARC=[['#6b6f73','#7a4b3a','#4c5a4a','#8a8576','#5b5d6e','#7b6a52'],['#e6b422','#3b82f6','#2f8f5a','#c0392b','#e8e8ec','#ff8a30','#8e44ad','#2fb5b0'],['#15171a','#e8e8ec','#22252b','#7d1f2a','#1d2f4a','#9aa0a6','#d3202c']];
let nHouse=0,nCar=0;const HC=[];/* house circles */
function colRot(cx,cz,a,w,d,k){const ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a)),hx=(w*ca+d*sa)/2*(k||1),hz=(w*sa+d*ca)/2*(k||1);col(cx-hx,cz-hz,cx+hx,cz+hz)}
function placeCar(x,z,yaw,cls){const ids=CAR_IDS[cls];if(!ids.length)return;try{const m=mkS(carb(pk(ids),pk(CARC[cls])));m.scale.setScalar(1.5);m.position.set(x,0,z);m.rotation.y=yaw;if(cls==0&&rnd()<.5)m.rotation.z=rr(-.04,.04);WORLD.add(m);nCar++;colRot(x,z,yaw,2.4,4.6,.9)}catch(e){}}
function tree(x,z,s){bx(.3*s,s,.3*s,'#6b4a2e',x,s/2,z);bx(1.4*s,1.2*s,1.4*s,pk(TG),x,1.6*s,z);bx(s,.9*s,s,pk(TG),x,2.4*s,z)}
function lamp(x,z){bx(.45,.3,.45,'#2a2d33',x,.15,z);bx(.14,2.8,.14,'#3a3f47',x,1.6,z);bx(.55,.12,.38,'#ffe9a8',x,3,z)}
/* one house. (cx,cz) centre of the house body, yaw a: local +z is the front (faces the street). sb = distance front to pavement */
function house(cx,cz,a,w,d,cls,sb,fw){const ca=Math.cos(a),sa=Math.sin(a),W=(lx,lz)=>[cx+lx*ca+lz*sa,cz-lx*sa+lz*ca],
 b=(bw,bh,bd,c,lx,y0,lz,dy)=>{const p=W(lx,lz);bx(bw,bh,bd,c,p[0],y0+bh/2,p[1],a+(dy||0))},front=d/2;
 const carAt=(lx,lz,toStreet,cl)=>{const p=W(lx,lz);placeCar(p[0],p[1],a+(toStreet?0:Math.PI)+rr(-.06,.06),cl)};
 const windows=(rowsY,n,wc,sill)=>rowsY.forEach(y=>{for(let i=0;i<n;i++){const lx=-w/2+(i+.5)*w/n;if(Math.abs(lx)<1.1&&y<1.5)continue;b(1.1,1.2,.12,wc,lx,y,front+.02);b(1.3,.12,.2,sill,lx,y-.14,front+.08)}});
 if(cls==0){/* rough */const h=rr(2.4,2.8),wall=pk(LOW_WALL),roof=pk(LOW_ROOF);b(w,h,d,wall,0,0,0);b(w+.4,.25,d+.4,roof,0,h,0);if(rnd()<.5)b(w*.6,.3,d*.6,dkc(roof,.8),0,h+.25,0);
  b(1,1.9,.12,'#4a3220',-w*.2,0,front+.03);b(1.5,.2,.8,'#8d8a82',-w*.2,0,front+.45);
  for(let i=0;i<2;i++){const lx=w*.15+i*w*.28-.1,boarded=rnd()<.45;b(1,1,.12,boarded?'#6a553e':'#a9c9d8',lx,1,front+.02);if(boarded){b(1.1,.14,.16,'#8a7050',lx,1.2,front+.05);b(1.1,.14,.16,'#8a7050',lx,1.6,front+.05)}}
  if(rnd()<.35)b(2.6,.7,.05,pk(['#c0392b','#e6b422','#3b82f6','#8e44ad']),w*.2,.5,front+.02,0);
  b(.8,1.2,.8,'#8a5a4a',w*.28,h+.4,-d*.2);
  b(w+1,.03,3.2,'#8a7b5e',0,0,front+sb*.6);/* bare dirt yard */
  b(.7,1,.7,'#2f6b4f',w/2+.9,0,front+.8);if(rnd()<.6)b(.6,.6,.6,'#6b4a2e',w/2+.9,0,front+1.8,.4);
  for(let i=0;i<Math.round(rr(1,4));i++)b(rr(.5,1.3),rr(.3,.9),rr(.5,1.2),pk(['#6b6f73','#7a4b3a','#8a8576','#4a6a8a','#a09070']),rr(-w/2,w/2),0,front+rr(1.2,sb+.8),rr(0,6));
  if(rnd()<.2)b(1.8,.5,.8,'#6b5a8a',-w/2-1.2,0,front+1.5,.3);/* old sofa on the lawn */
  if(rnd()<.65){/* chain-link */const len=fw||w+4,y=0,posts=Math.round(len/2.4);b(len,.05,.05,'#8a8d92',0,1,front+sb-.7);b(len,.05,.05,'#8a8d92',0,.3,front+sb-.7);for(let i=0;i<=posts;i++)b(.1,1.1,.1,'#7d8187',-len/2+i*len/posts,0,front+sb-.7)}
  if(rnd()<.45){carAt(w/2+2.5,front+sb*.5,rnd()<.5,0);b(3.4,.03,sb+1,'#8a7b5e',w/2+2.5,0,front+sb*.5)}
  if(rnd()<.3){const p=W(rr(-w/2-2,w/2+2),front+sb*.5);tree(p[0],p[1],.8)}}
 else if(cls==1){/* middle */const two=rnd()<.35,h=two?5.6:rr(3,3.4),gw=3.6,wall=pk(HW),roof=pk(HR),sh=-gw/2;
  {const p=W(sh/2*0-gw/2+gw/2*0-0,0),q=W(sh+gw/2,0);colRot(q[0],q[1],a,w+gw,d,.9)}
  b(w,h,d,wall,sh,0,0);b(w+.6,.3,d+.6,roof,sh,h,0);b(w*.8,.3,d*.8,dkc(roof,.85),sh,h+.3,0);b(w*.5,.3,d*.5,dkc(roof,.7),sh,h+.6,0);b(.6,1,.6,'#8a5a4a',sh+w*.3,h+.9,-d*.2);
  b(1,1.9,.12,'#5a3a22',sh-w*.18,0,front+.03);b(1.5,.12,.6,roof,sh-w*.18,2.1,front+.3);
  windows(two?[1.2,3.6]:[1.2],Math.max(2,Math.floor(w/3.2)),'#bfe3ff','#fff');
  b(gw,2.6,d*.7,dkc(wall,.95),sh+w/2+gw/2,0,-d*.15);b(gw+.4,.3,d*.7+.4,dkc(roof,.9),sh+w/2+gw/2,2.6,-d*.15);const gx=sh+w/2+gw/2,gf=-d*.15+d*.35;b(2.7,2.1,.1,'#e4e4e4',gx,0,gf+.03);
  b(3.2,.04,front+sb-gf+.2,'#a9a69c',gx,0,(gf+front+sb)/2);
  if(rnd()<.8){carAt(gx,gf+Math.min(3.4,(front+sb-gf)*.55),rnd()<.5,1)}
  const len=fw||w+gw+3;if(rnd()<.35){const p=Math.round(len/1.1);for(let i=0;i<=p;i++){const lx=-len/2+i*len/p;if(Math.abs(lx-gx)<1.9)continue;b(.15,.9,.15,'#f2f2f2',lx,0,front+sb-.9)}b(len,.1,.08,'#f2f2f2',0,.6,front+sb-.9)}
  else b(len*.5,.7,.5,'#3b8a3f',sh-w*.1,0,front+1.1);
  b(.1,.7,.1,'#333',gx+2,0,front+sb-.5);b(.4,.3,.3,'#c0392b',gx+2,.7,front+sb-.5);
  if(rnd()<.65){const p=W(sh-w/2-1.4,front+2);tree(p[0],p[1],1.1)}}
 else{/* high */const mansion=rnd()<.35,hw=mansion?rr(15,18):rr(11.5,14),hd=mansion?rr(10,12):rr(8.5,10),gw=6.6,fl=2,h=6.4,wall=pk(HI_WALL),roof=pk(HI_ROOF),sh=-gw/2,fr=hd/2;
  {const q=W(sh+gw/2,0);colRot(q[0],q[1],a,hw+gw,hd,.9)}
  b(hw,h,hd,wall,sh,0,0);b(hw+.9,.35,hd+.9,roof,sh,h,0);b(hw*.82,.35,hd*.82,dkc(roof,.88),sh,h+.35,0);b(hw*.55,.4,hd*.55,dkc(roof,.75),sh,h+.7,0);b(1,2.4,1,'#8a5a4a',sh+hw*.3,h+.4,-hd*.2);b(1,2.2,1,'#8a5a4a',sh-hw*.3,h+.4,hd*.1);
  const n=Math.floor(hw/3.3);for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const lx=sh-hw/2+(i+.5)*hw/n;if(Math.abs(lx-sh)<1.2&&f==0)continue;b(1.4,1.7,.12,'#bfe3ff',lx,.8+f*3.2,fr+.02);b(1.6,.14,.22,'#fff',lx,.66+f*3.2,fr+.09);if(mansion)b(.3,1.7,.1,'#e0d8c4',lx-1,.8+f*3.2,fr+.03)}
  b(1.6,2.5,.14,'#2a1a10',sh,0,fr+.03);b(4.2,.3,2,'#f4f0e6',sh,2.9,fr+1);b(.4,2.9,.4,'#fff',sh-1.8,0,fr+1.8);b(.4,2.9,.4,'#fff',sh+1.8,0,fr+1.8);b(3.4,.2,1.3,'#d9d4c8',sh,0,fr+1.5);
  if(mansion){b(hw*.4,h-1.2,hd*.7,dkc(wall,.97),sh-hw/2-hw*.2+.2,0,-hd*.1);b(hw*.4+.7,.3,hd*.7+.7,roof,sh-hw/2-hw*.2+.2,h-1.2,-hd*.1)}
  const gx=sh+hw/2+gw/2,gf=-hd*.1+hd*.325;b(gw,3.3,hd*.65,dkc(wall,.96),gx,0,-hd*.1);b(gw+.6,.35,hd*.65+.6,roof,gx,3.3,-hd*.1);b(2.8,2.4,.1,'#d8dce0',gx-1.6,0,gf+.03);b(2.8,2.4,.1,'#d8dce0',gx+1.6,0,gf+.03);
  const dl=fr+sb-gf;b(5.8,.05,dl+.2,'#c9c3b2',gx,0,(gf+fr+sb)/2);b(1.3,.05,fr+sb-.5,'#c9c3b2',sh,0,(fr+sb+fr)/2);/* drive + front path */
  if(rnd()<.85){carAt(gx-1.5,gf+Math.min(4.2,dl*.55),rnd()<.5,2);if(rnd()<.75)carAt(gx+1.5,gf+Math.min(4.2,dl*.55),rnd()<.5,2)}
  /* walls, pillars, gate */
  const len=fw||hw+gw+8,lzw=fr+sb-1.2,pil=lx=>{b(.8,2.8,.8,'#e0d9c7',lx,0,lzw);b(1,.25,1,'#cfc7b1',lx,2.8,lzw);b(.4,.4,.4,'#ffe9a8',lx,3.05,lzw)},
   seg=(x0,x1)=>{if(x1-x0<.4)return;b(x1-x0,2.1,.35,'#e9e3d3',(x0+x1)/2,0,lzw);b(x1-x0+.1,.2,.5,'#d2cab6',(x0+x1)/2,2.1,lzw);for(let x=x0+4;x<x1-1;x+=4.5)b(.5,2.4,.5,'#ddd5c1',x,0,lzw);
    const p0=W((x0+x1)/2,lzw);colRot(p0[0],p0[1],a,x1-x0,.9,1)};
  const gl=gx-3,gr=gx+3,L0=-len/2+(sh*0)+0,x0=gx-len/2-1.5-hw/2+sh*0,xs=sh-hw/2-1.5,xe=gx+gw/2+1.5;
  seg(xs,gl);seg(gr,xe);pil(gl);pil(gr);pil(xs);pil(xe);
  [-1.45,1.45].forEach(o=>{const cx=gx+o;b(2.7,.09,.09,'#23252b',cx,.2,lzw);b(2.7,.09,.09,'#23252b',cx,1.8,lzw);for(let i=0;i<7;i++)b(.07,1.7,.07,'#23252b',cx-1.2+i*.4,.2,lzw);b(2.7,.12,.12,'#d4a72c',cx,2,lzw);const p=W(cx,lzw);colRot(p[0],p[1],a,2.7,.5,1)});
  /* side + back walls (no collision) and garden */
  const bk=-hd/2-6;b(xe-xs,2.1,.35,'#e9e3d3',(xs+xe)/2,0,bk);[xs,xe].forEach(x=>b(.35,2.1,lzw-bk,'#e9e3d3',x,0,(lzw+bk)/2));
  const pool=rnd()<.55;if(pool){b(5.6,.08,3.8,'#e8e4d8',sh-hw*.15,0,-hd/2-3.2);b(5,.1,3.2,'#4aa3df',sh-hw*.15,0,-hd/2-3.2)}
  if(rnd()<.4){const fx=sh-hw*.32,fz=fr+sb*.55;b(2.6,.35,2.6,'#d8d2c4',fx,0,fz);b(1.7,.3,1.7,'#7ec8e3',fx,.3,fz);b(.5,1.1,.5,'#d8d2c4',fx,.3,fz)}
  for(let i=0;i<2;i++){const p=W(sh+(i?1:-1)*(hw/2+2.2)*(i?.55:1)-(i?0:0),fr+2.6+i);bx(.4,1.4,.4,'#6b4a2e',p[0],.7,p[1],0);bx(1.6,1.6,1.6,pk(TG),p[0],1.9,p[1],0)}
  b(xe-xs-1.5,.9,.6,'#2f7a3a',(xs+xe)/2,0,lzw-.8)}
 SUB.houses.push([cx,cz,cls,a,w,d]);nHouse++;
}
/* ---------- lots ---------- */
const SBK=[3,5,9];
function lotsAlong(st){const P=st.pts;for(const side of[1,-1]){let i=st.parent?Math.ceil((st.parent.w/2+PV+6)/3):2;
  while(i<P.length-(st.cul?4:2)){const x=P[i][0],z=P[i][1],cls=clsAt(x,z),t=tan(P,i),n=[-t[1]*side,t[0]*side],B=HOODS.find(h=>inBox(h.box,x,z,-1))||HOODS[cls];
   const w=cls==0?rr(4.8,6.6):cls==1?rr(7.5,9.5):rr(12,15),d=cls==0?rr(4,5):cls==1?rr(6,7.5):rr(8.5,10.5),gw=cls==1?3.6:cls==2?6.6:0,sb=SBK[cls]+rr(-.5,1),fw=w+gw+(cls==0?2.5:cls==1?3:9);
   const off=st.w/2+PV+sb+d/2,ox=x+n[0]*off,oz=z+n[1]*off,fx=-n[0],fz=-n[1],a=Math.atan2(fx,fz),ca=Math.cos(a),sa=Math.sin(a);
   /* lot centre is the middle of the frontage: the house is built shifted by -garage/2, so recentre */
   let okk=inBox(B.box,ox,oz,3);const rad=Math.hypot(fw*.5,d*.5+2)*.8,pts=[[-fw/2,d/2],[fw/2,d/2],[-fw/2,-d/2-(cls==2?6:2)],[fw/2,-d/2-(cls==2?6:2)],[0,0],[0,d/2+sb-.5]];
   if(okk)for(const q of pts){const px=ox+q[0]*ca+q[1]*sa,pz=oz-q[0]*sa+q[1]*ca;if(!inBox(B.box,px,pz,1)||nearExisting(px,pz,2.5)||hit(px,pz,.2)){okk=false;break}
     const nr=nearRoad(px,pz,r=>r[3]===st&&q[1]>=d/2-.1&&q[1]<d/2+sb);if(nr<PV+.4&&!(q[1]>=d/2)){okk=false;break}     if(nearRoad(px,pz,r=>r[3]===st)<PV+.3){okk=false;break}}
   if(okk)for(const c of HC)if(Math.hypot(c[0]-ox,c[1]-oz)<c[2]+rad){okk=false;break}
   if(okk){HC.push([ox,oz,rad]);house(ox,oz,a,w,d,cls,sb,fw);
    i+=Math.max(2,Math.round((fw+rr(0,cls==0?1.5:3))/3))}
   else i+=1}}}
/* cul-de-sac bulb lots: houses ringed around the turning circle, fronts to the centre */
function ringLots(st){const e=st.pts[st.pts.length-1],t=tan(st.pts,st.pts.length-1),back=Math.atan2(-t[1],-t[0]),cls=st.cls;
 for(let a=0;a<Math.PI*2;a+=cls==2?.62:cls==1?.7:.8){const da=Math.abs(((a-back+Math.PI*3)%(Math.PI*2))-Math.PI);if(da<(cls==2?.75:.7))continue;
  const w=cls==0?rr(5,6):cls==1?rr(7.5,8.5):rr(11,13),d=cls==0?4.4:cls==1?6.5:9.2,sb=SBK[cls],R0=st.bulb+PV+sb+d/2,ox=e[0]+Math.cos(a)*R0,oz=e[1]+Math.sin(a)*R0,fx=-Math.cos(a),fz=-Math.sin(a),yaw=Math.atan2(fx,fz),ca=Math.cos(yaw),sa=Math.sin(yaw),B=HOODS.find(h=>inBox(h.box,e[0],e[1],-1))||HOODS[cls];
  const fw=w+(cls==2?6.6:cls==1?3.6:0)+(cls==2?9:cls==1?3:2.5),rad=Math.hypot(fw*.5,d*.5+2)*.75;let okk=inBox(B.box,ox,oz,3);
  const pts=[[-w/2,d/2],[w/2,d/2],[-w/2,-d/2],[w/2,-d/2],[0,0]];if(okk)for(const q of pts){const px=ox+q[0]*ca+q[1]*sa,pz=oz-q[0]*sa+q[1]*ca;if(!inBox(B.box,px,pz,1)||nearExisting(px,pz,2.5)||hit(px,pz,.2)||nearRoad(px,pz,r=>r[3]===st&&r[2]<st.bulb*.5)<PV+.3){okk=false;break}}
  if(okk)for(const c of HC)if(Math.hypot(c[0]-ox,c[1]-oz)<c[2]+rad*.8){okk=false;break}
  if(okk){HC.push([ox,oz,rad]);house(ox,oz,yaw,w,d,cls,sb,fw)}}}
/* ---------- street furniture ---------- */
function furniture(st){const P=st.pts,every=st.cls==2?7:st.cls==1?8:14;for(let i=every;i<P.length-2;i+=every){const t=tan(P,i),side=(i/every)%2?1:-1,o=st.w/2+PV+.2,x=P[i][0]-t[1]*side*o,z=P[i][1]+t[0]*side*o;if(!inBox(HOODS.find(h=>inBox(h.box,x,z,-1))?.box||[0,0,0,0],x,z,1))continue;lamp(x,z)}}
/* ---------- maps ---------- */
function paintMap(x,sx,sz,kx,kz,mini){const W=x.canvas.width,H=x.canvas.height,k=(kx+kz)/2;if(sx(480)<-20||sx(205)>W+20||sz(-6)<-20||sz(-180)>H+20)return;
 x.lineCap='round';x.lineJoin='round';STREETS.forEach(st=>{x.strokeStyle='#5d6066';x.lineWidth=Math.max(1.4,(st.w+2)*k);x.beginPath();st.pts.forEach((p,i)=>i?x.lineTo(sx(p[0]),sz(p[1])):x.moveTo(sx(p[0]),sz(p[1])));x.stroke();
  if(st.cul){const e=st.pts[st.pts.length-1];x.fillStyle='#5d6066';x.beginPath();x.ellipse(sx(e[0]),sz(e[1]),st.bulb*kx,st.bulb*kz,0,0,Math.PI*2);x.fill()}});
 x.strokeStyle='#e8e4d8';STREETS.forEach(st=>{if(!st.main||k<1.3)return;x.lineWidth=Math.max(.6,.25*k);x.beginPath();st.pts.forEach((p,i)=>i?x.lineTo(sx(p[0]),sz(p[1])):x.moveTo(sx(p[0]),sz(p[1])));x.stroke()});x.lineCap='butt';
 if(!mini||k>1.2){const C=['#b0a08a','#d8b46a','#f0e6d0'];SUB.houses.forEach(h=>{const X=sx(h[0]),Z=sz(h[1]);if(X<-6||X>W+6||Z<-6||Z>H+6)return;const s=[3.6,4.6,6.2][h[2]];x.fillStyle=C[h[2]];x.fillRect(X-s*kx/2,Z-s*kz/2,s*kx,s*kz)})}}
{const m0=mapPaint;mapPaint=function(x,sx,sz,kx,kz,mini){m0(x,sx,sz,kx,kz,mini);try{paintMap(x,sx,sz,kx,kz,mini)}catch(e){}}}
/* ---------- build ---------- */
function build(){const t0=performance.now();
 const s1=spine([[208,-28],[240,-24],[272,-27],[304,-23],[336,-27],[368,-22],[400,-26],[432,-23],[466,-25],[476,-26]],1,'Park View Road',9);
 const s2=spine([[206,-70],[228,-82],[254,-98],[290,-106],[322,-108],[356,-104],[390,-109],[424,-105],[456,-108],[472,-106]],2,'Hillcrest Drive',9);
 s1.cls=1;s2.cls=2;
 branches(s1,[212,-68,478,-1],30,{cres:.3,dmin:11,dmax:16,lmin:22,lmax:42,minpts:6,sp0:11,sp1:16});
 STREETS.forEach(st=>{if(st.parent===s1){const p=st.pts[0];st.cls=clsAt(p[0],p[1]);st.w=RW[st.cls]}});
 branches(s2,[214,-180,478,-77],42,{cres:.25,dmin:20,dmax:30,lmin:30,lmax:62,minpts:9,sp0:14,sp1:19});
 STREETS.forEach(drawStreet);
 STREETS.forEach(st=>{lotsAlong(st);if(st.cul)ringLots(st)});
 STREETS.forEach(furniture);
 /* a few trees on the verges of the boulevards and the land between lots */
 for(let i=0;i<70;i++){const h=pk(HOODS),x=rr(h.box[0]+4,h.box[2]-4),z=rr(h.box[1]+4,h.box[3]-4);if(nearRoad(x,z)<PV+2.5||nearExisting(x,z,3)||HC.some(c=>Math.hypot(c[0]-x,c[1]-z)<c[2]+1)||hit(x,z,.5))continue;if(h.cls==0&&rnd()<.5)continue;tree(x,z,rr(.9,1.5))}
 flush();
 SUB.stats.houses=nHouse;SUB.stats.cars=nCar;SUB.stats.streets=STREETS.length;SUB.stats.ms=Math.round(performance.now()-t0);
 HOODS.forEach(h=>POIS.push([(h.box[0]+h.box[2])/2,(h.box[1]+h.box[3])/2,h.n,h.c]))}
try{build()}catch(e){console.error('suburbs',e)}
})();
