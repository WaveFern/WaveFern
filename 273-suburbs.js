/* ===== suburbs: estates on free land (off the festival ground) =====
   Cinder Flats (rough, south of Oak Street), Maple Heights (middle, off 1st Avenue), Hillcrest Estates (high, north and east
   of the festival ground from Park Avenue). Streets are straight town roads pushed into RH/RVV/ROADS/RNAME, so the map,
   road names, traffic graph (trafGraph + buildTraffic), pedestrians (morePeople) and drive-map routes are the town's own.
   Reused: road look of roadH/roadV (31), house() look (16), carList cars baked into each house mesh, tree()/lamp() shapes,
   HW/HR/TG colours, SBM, CTD.hfp map footprints (38), col(), POIS.
   New: lot placement and the per-class house builders. Hook FW_SUBURBS; `?nosuburbs` skips it. */
(()=>{
if(/[?&]nosuburbs/.test(location.search)||typeof THREE=='undefined'||typeof SBM=='undefined'||typeof ROADS=='undefined')return;
const SUB=window.FW_SUBURBS={stats:{},roads:[],houses:[],peds:[],cars:[]};
let seed=20261204;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),pk=a=>a[Math.floor(rnd()*a.length)];
/* ---------- merged rotated boxes + baked car geometry ---------- */
const TILES={};let TGT=null;
const tileOf=(x,z)=>{const k=Math.floor(x/48)+','+Math.floor(z/48);return TILES[k]=TILES[k]||{b:[],g:[]}};
const bx=(w,h,d,c,x,yc,z,yaw)=>{(TGT||tileOf(x,z)).b.push([w,h,d,c,x,yc,z,yaw||0])};
const FC=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]];
let NBOX=0;
function geomOf(B){const N=B.b.length;let gv=0;B.g.forEach(g=>gv+=g.p.length/3);const V=N*20+gv,P=new Float32Array(V*3),Nr=new Float32Array(V*3),Cl=new Float32Array(V*3),I=[];let v=0;const cc=new THREE.Color();
 B.b.forEach(b=>{cc.set(b[3]);const ca=Math.cos(b[7]),sa=Math.sin(b[7]);FC.forEach(f=>{const b0=v/3,nx=f[0][0]*ca+f[0][2]*sa,nz=-f[0][0]*sa+f[0][2]*ca;
  f[1].forEach(q=>{const lx=q[0]*b[0]/2,lz=q[2]*b[2]/2;P[v]=b[4]+lx*ca+lz*sa;P[v+1]=b[5]+q[1]*b[1]/2;P[v+2]=b[6]-lx*sa+lz*ca;Nr[v]=nx;Nr[v+1]=f[0][1];Nr[v+2]=nz;Cl[v]=cc.r;Cl[v+1]=cc.g;Cl[v+2]=cc.b;v+=3});
  I.push(b0,b0+1,b0+2,b0,b0+2,b0+3)})});NBOX+=N;
 B.g.forEach(g=>{const b0=v/3;P.set(g.p,v);Nr.set(g.n,v);Cl.set(g.c,v);for(let i=0;i<g.p.length/3;i++)I.push(b0+i);v+=g.p.length});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(Nr,3));G.setAttribute('color',new THREE.BufferAttribute(Cl,3));G.setIndex(new THREE.BufferAttribute(V>65000?new Uint32Array(I):new Uint16Array(I),1));G.computeBoundingSphere();return G}
/* a parked car: the real carb() model, flattened into the batch (one draw call with its house) */
const CARG={};
function carGeo(id,col){const k=id+col;if(CARG[k])return CARG[k];const g=mkS(carList(id,col,1));g.scale.setScalar(1.5);g.updateMatrixWorld(true);const P=[],N=[],C=[],v=new THREE.Vector3(),nm=new THREE.Matrix3();
 g.traverse(m=>{if(!m.isMesh)return;let G=m.geometry;if(G.index)G=G.toNonIndexed();const pa=G.attributes.position,na=G.attributes.normal,ca=G.attributes.color;nm.getNormalMatrix(m.matrixWorld);
  const mc=!Array.isArray(m.material)&&m.material.color?m.material.color:null;
  for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m.matrixWorld);P.push(v.x,v.y,v.z);if(na){v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z)}else N.push(0,1,0);
   if(ca)C.push(ca.getX(i),ca.getY(i),ca.getZ(i));else if(mc)C.push(mc.r,mc.g,mc.b);else C.push(.6,.6,.6)}});
 return CARG[k]={p:P,n:N,c:C}}
function bakeCar(id,col,x,z,yaw,tilt){const s=carGeo(id,col),ca=Math.cos(yaw),sa=Math.sin(yaw),p=new Float32Array(s.p.length),n=new Float32Array(s.n.length);
 for(let i=0;i<s.p.length;i+=3){const lx=s.p[i],ly=s.p[i+1]+(tilt?s.p[i]*tilt:0),lz=s.p[i+2];p[i]=x+lx*ca+lz*sa;p[i+1]=ly;p[i+2]=z-lx*sa+lz*ca;const nx=s.n[i],nz=s.n[i+2];n[i]=nx*ca+nz*sa;n[i+1]=s.n[i+1];n[i+2]=-nx*sa+nz*ca}
 (TGT||tileOf(x,z)).g.push({p,n,c:Float32Array.from(s.c)});nCar++;colRot(x,z,yaw,2.4,4.6,.9)}
let NMESH=0;
function flushTiles(){for(const k in TILES){const B=TILES[k];if(!B.b.length&&!B.g.length)continue;const me=new THREE.Mesh(geomOf(B),SBM);me.name='suburb';me.matrixAutoUpdate=false;scene.add(me);NMESH++}}
/* ---------- districts ---------- */
const HOODS=[{n:'Cinder Flats',cls:0,box:[-125,106,152,196],c:'#c0724a'},{n:'Maple Heights',cls:1,box:[333,106,498,200],c:'#e6b422'},{n:'Hillcrest Estates',cls:2,box:[200,-190,480,-6],c:'#b78cff'}];
const FESTR=(()=>{try{return[FEST.X0-6,FEST.Z0-6,FEST.X1+6,FEST.Z1+4]}catch(e){return[210,-128,412,0]}})();
const blocked=(x,z)=>x>FESTR[0]&&x<FESTR[2]&&z>FESTR[1]&&z<FESTR[3]||x>398&&x<432&&z<-166;/* festival ground, fishing pier */
const inBox=(B,x,z,m)=>x>B[0]+m&&x<B[2]-m&&z>B[1]+m&&z<B[3]-m;
const hoodAt=(x,z)=>HOODS.find(h=>inBox(h.box,x,z,-2));
const clsAt=(x,z)=>z<50?2:x<240?0:1;
/* ROAD_HALF/PAVE are layout units; the road warp (31) doubles them across the road, so final widths are measured from a live road */
const WK=(()=>{try{const r=ROADS.find(r=>r[2]-r[0]>r[3]-r[1]);return (r[3]-r[1])/(2*ROAD_HALF)}catch(e){return 2}})(),PV=(typeof PAVE=='number'?PAVE:1.2)*WK,RW=[1,1,1].map(()=>(typeof ROAD_HALF=='number'?ROAD_HALF:2.5)*2*WK);
const RS=[],STREETS=[];
/* ---------- polyline helpers ---------- */
function resamp(pts,step){const o=[pts[0].slice()];let need=step;for(let i=1;i<pts.length;i++){let ax=pts[i-1][0],az=pts[i-1][1];const X=pts[i][0],Z=pts[i][1];let d=Math.hypot(X-ax,Z-az);while(d>=need){const t=need/d;ax+=(X-ax)*t;az+=(Z-az)*t;o.push([ax,az]);d=Math.hypot(X-ax,Z-az);need=step}need-=d}const L=pts[pts.length-1],l=o[o.length-1];if(Math.hypot(L[0]-l[0],L[1]-l[1])>.5)o.push(L.slice());return o}
const tan=(P,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]};
const nearRoad=(x,z,skip)=>{let m=1e9;for(const r of RS){if(skip&&skip(r))continue;const d=Math.hypot(r[0]-x,r[1]-z)-r[2];if(d<m)m=d}return m};
const ROADS0=ROADS.slice(),nearExisting=(x,z,m)=>ROADS0.some(r=>x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m);
/* ---------- roads ---------- */
/* same look as the city roads (roadH/roadV in 31-wide-roads): ROAD_HALF, PAVE, asphalt #3a3d44, pavement #b9b5ab, dashes #e8d9a0 2 long every 5 */
const RH2=typeof ROAD_HALF=='number'?ROAD_HALF:5,PV2=typeof PAVE=='number'?PAVE:1.2,ROAD={a:'#3a3d44',p:'#b9b5ab',d:'#e8d9a0'};
/* Junctions, corners, kerbs, zebra crossings and stop lines are the town's own (cdRoadMk/cdRoadMarks in 38-city-detail), fed with the suburb roads.
   Asphalt and pavement run the full length; a road end that meets another road is pushed out by half a road (asphalt) and a pavement width so the corner is a plain right angle;
   a junction square plus stubs over the crossing pavements is laid on every meeting (the same as finishRoads in 31). */
const JD=RW[0],JQ=PV+.4,JO=RW[0]/2+JQ/2,PO2=RW[0]/2+PV;
const at1=(h,X,Z)=>Math.abs(h[0]-Z)<.05&&h[1]<=X+.01&&h[2]>=X-.01,at2=(v,X,Z)=>Math.abs(v[0]-X)<.05&&v[1]<=Z+.01&&v[2]>=Z-.01;
const xOf=(v,c,a,b)=>(v?RH.filter(h=>h[0]>=a-.01&&h[0]<=b+.01&&c>=h[1]-.01&&c<=h[2]+.01).map(h=>({p:h[0],n:h[1]<c-.1,s:h[2]>c+.1})):RVV.filter(q=>q[0]>=a-.01&&q[0]<=b+.01&&c>=q[1]-.01&&c<=q[2]+.01).map(q=>({p:q[0],n:q[1]<c-.1,s:q[2]>c+.1})));
const NODES=[];
function drawRoads(CRH,CRV){const RDS=[];
 STREETS.forEach(st=>{const P=st.pts,v=Math.abs(P[0][0]-P[P.length-1][0])<.01,c=v?P[0][0]:P[0][1],a=Math.min(...P.map(q=>q[v?1:0])),b=Math.max(...P.map(q=>q[v?1:0])),X=xOf(v,c,a,b),
   ea=X.some(x=>Math.abs(x.p-a)<.05),eb=X.some(x=>Math.abs(x.p-b)<.05);st.v=v;st.c=c;st.a=a;st.b=b;st.X=X;
  X.forEach(x=>{const k=v?c+','+x.p:x.p+','+c;if(!NODES.some(n=>n.k==k))NODES.push({k,x:v?c:x.p,z:v?x.p:c})});
  const a0=a-(ea?JD/2:0),b0=b+(eb?JD/2:0),pa=a-(ea?PO2:0),pb=b+(eb?PO2:0),W=RW[0];
  if(v){bx(W,.04,b0-a0,ROAD.a,c,-.03,(a0+b0)/2);[1,-1].forEach(s=>bx(PV,.06,pb-pa,ROAD.p,c+s*(W/2+PV/2),-.02,(pa+pb)/2))}
  else{bx(b0-a0,.04,W,ROAD.a,(a0+b0)/2,-.03,c);[1,-1].forEach(s=>bx(pb-pa,.06,PV,ROAD.p,(pa+pb)/2,-.02,c+s*(W/2+PV/2)))}
  RDS.push(cdRoadMk([],v,c,a0,b0,X))});
 /* every meeting: junction square, then stubs over the pavements of the road it crosses (raised over a city road, which already has kerbs) */
 NODES.forEach(({x:X,z:Z})=>{const hs=RH.filter(h=>at1(h,X,Z)),vs=RVV.filter(q=>at2(q,X,Z)),cityH=hs.some(h=>CRH.includes(h)),cityV=vs.some(q=>CRV.includes(q)),A=ROAD.a,
   arm={W:hs.some(h=>h[1]<X-.1),E:hs.some(h=>h[2]>X+.1),N:vs.some(q=>q[1]<Z-.1),S:vs.some(q=>q[2]>Z+.1)};
  bx(JD,.04,JD,A,X,.015,Z);
  const stub=(w,d,x,z,raise)=>raise?bx(w,.1,d,A,x,.055,z):bx(w,.04,d,A,x,.015,z);
  /* arms along z cross the pavements of the road along x, and the other way round */
  [['N',-1],['S',1]].forEach(([k,d])=>{if(arm[k]){const raise=cityH,q=raise?3.3:JQ,o=raise?JD/2-.5+q/2:JO;stub(JD,q,X,Z+d*o,raise)}});
  [['W',-1],['E',1]].forEach(([k,d])=>{if(arm[k]){const raise=cityV,q=raise?3.3:JQ,o=raise?JD/2-.5+q/2:JO;stub(q,JD,X+d*o,Z,raise)}})});
 /* the town's kerbs, edge lines, dashes, zebra crossings and stop lines on every suburb road ... */
 /* ... and zebra crossings on the city roads where a suburb road joins them */
 const cz=[];[[0,CRH],[1,CRV]].forEach(([v,L])=>L.forEach(r=>{const X=STREETS.filter(st=>st.v!==!!v&&(v?st.c>=r[1]-.01&&st.c<=r[2]+.01&&r[0]>=st.a-.01&&r[0]<=st.b+.01:st.c>=r[1]-.01&&st.c<=r[2]+.01&&r[0]>=st.a-.01&&r[0]<=st.b+.01)).map(st=>({p:st.c,n:st.a<r[0]-.1,s:st.b>r[0]+.1}));
  if(X.length){const m=cdRoadMk([],!!v,r[0],r[1],r[2],X);m.zo=1;cz.push(m)}}));
 cdRoadMarks(RDS.concat(cz),(w,h,d,c,x,y,z)=>bx(w,h,d,c,x,y,z))}
function addStreet(pts,cls,o){const st=Object.assign({pts,cls,w:o.w||RW[cls],skipPave:0},o);STREETS.push(st);SUB.roads.push(st);pts.forEach(p=>RS.push([p[0],p[1],st.w/2,st]));
 if(st.cul){const e=pts[pts.length-1];for(let a=0;a<6.3;a+=.6)RS.push([e[0]+Math.cos(a)*st.bulb*.7,e[1]+Math.sin(a)*st.bulb*.7,st.bulb*.3+.5,st])}return st}
/* ---------- house kit ---------- */
const HI_WALL=['#efe6d2','#e5dcc8','#d8d2c4','#f1ede4','#cfc5b0','#e8dcc0','#f4efe6'],HI_ROOF=['#4a4f58','#5a4a40','#3a3f48','#6b4a3a','#2f3a46'],
 LOW_WALL=['#b9a98d','#a08f78','#8f9a8c','#b8b2a6','#9c8a7a','#a8a090'],LOW_ROOF=['#4a4a4f','#5a4a44','#6b5a48','#3c3f44'],FLOW=['#ff6ad5','#ffe066','#fff','#ff8a30','#c86bff','#ff4d4d'];
const dkc=(c,f)=>typeof dk=='function'?dk(c,f):c;
const carIds=cls=>{const ok=CARS.map((c,i)=>[i,c.p||c.price||0]).filter(a=>![5,6,7,8].includes(a[0]));return cls==0?ok.filter(a=>a[1]<=10000).map(a=>a[0]):cls==1?ok.filter(a=>a[1]>=6500&&a[1]<=30000).map(a=>a[0]):ok.filter(a=>a[1]>=40000).map(a=>a[0])};
const carOk=id=>{try{carGeo(id,'#ffffff');return true}catch(e){return false}};
const CAR_IDS=[carIds(0),carIds(1),carIds(2)].map(l=>l.filter(carOk));
const CARC=[['#6b6f73','#7a4b3a','#4c5a4a','#8a8576','#5b5d6e'],['#e6b422','#3b82f6','#2f8f5a','#c0392b','#e8e8ec','#ff8a30','#2fb5b0'],['#15171a','#e8e8ec','#22252b','#7d1f2a','#1d2f4a','#9aa0a6']];
let nHouse=0,nCar=0;const HC=[];
function colRot(cx,cz,a,w,d,k){const ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a)),hx=(w*ca+d*sa)/2*(k||1),hz=(w*sa+d*ca)/2*(k||1);col(cx-hx,cz-hz,cx+hx,cz+hz)}
function tree(x,z,s){bx(.3*s,s,.3*s,'#6b4a2e',x,s/2,z);bx(1.4*s,1.2*s,1.4*s,pk(TG),x,1.6*s,z);bx(s,.9*s,s,pk(TG),x,2.4*s,z)}
function lamp(x,z,yaw){bx(.45,.3,.45,'#2a2d33',x,.15,z);bx(.14,2.8,.14,'#3a3f47',x,1.6,z);const ox=Math.sin(yaw)*.5,oz=Math.cos(yaw)*.5;bx(.12,.12,.9,'#3a3f47',x+ox,3,z+oz,yaw);bx(.5,.12,.4,'#ffe9a8',x+ox*1.6,2.95,z+oz*1.6,yaw)}
/* one house: (cx,cz) lot centre at the house body line, yaw a (local +z = front, to the street), sb = front to pavement, fw = frontage */
function house(cx,cz,a,w,d,cls,sb,fw){const ca=Math.cos(a),sa=Math.sin(a),W=(lx,lz)=>[cx+lx*ca+lz*sa,cz-lx*sa+lz*ca],
 b=(bw,bh,bd,c,lx,y0,lz,dy)=>{const p=W(lx,lz);bx(bw,bh,bd,c,p[0],y0+bh/2,p[1],a+(dy||0))},front=d/2,
 car=(lx,lz,cl)=>{const ids=CAR_IDS[cl];if(!ids.length)return;const p=W(lx,lz);bakeCar(pk(ids),pk(CARC[cl]),p[0],p[1],a+(rnd()<.5?0:Math.PI)+rr(-.05,.05),cl==0&&rnd()<.4?rr(-.03,.03):0)},
 tr=(lx,lz,s)=>{const p=W(lx,lz);tree(p[0],p[1],s)},
 fl=(lx,lz,len)=>{b(len,.25,.6,'#5a3e2a',lx,0,lz);for(let x=-len/2+.3;x<len/2;x+=.5)b(.22,.22,.22,pk(FLOW),lx+x,.25,lz)};
 let H=3,bw=w,bd=d,bsh=0;
 if(cls==0){/* rough */const h=rr(2.4,2.8),wall=pk(LOW_WALL),roof=pk(LOW_ROOF);H=h+.5;
  b(w,h,d,wall,0,0,0);b(w+.4,.25,d+.4,roof,0,h,0);if(rnd()<.5)b(w*.6,.3,d*.6,dkc(roof,.8),0,h+.25,0);b(w+.3,.4,d+.3,dkc(wall,.8),0,0,0);
  b(1,1.9,.12,rnd()<.25?'#7a6a52':'#4a3220',-w*.22,0,front+.03);b(1.5,.2,.8,'#8d8a82',-w*.22,0,front+.45);b(.9,.08,.6,'#6a5a48',-w*.22,1.95,front+.3);
  for(let i=0;i<2;i++){const lx=w*.12+i*w*.28,boarded=rnd()<.45;b(1,1,.12,boarded?'#6a553e':'#a9c9d8',lx,1,front+.02);b(1.2,.1,.16,'#777',lx,.92,front+.06);if(boarded){b(1.1,.14,.16,'#8a7050',lx,1.25,front+.08,.1);b(1.1,.14,.16,'#8a7050',lx,1.65,front+.08,-.1)}}
  if(rnd()<.4)b(2.6,.7,.05,pk(['#c0392b','#e6b422','#3b82f6','#8e44ad']),w*.22,.4,front+.02);
  if(rnd()<.5){b(.1,.5,.1,'#999',w*.3,h+.25,d*.2);b(.6,.6,.08,'#ddd',w*.3,h+.5,d*.2,.6)}/* satellite dish */
  b(.8,1.2,.8,'#8a5a4a',w*.28,h+.4,-d*.2);
  b(w+1.5,.05,sb+.5,'#8a7b5e',0,0,front+sb*.5);
  b(.7,1,.7,'#2f6b4f',w/2+.9,0,front+.8);b(.6,.5,.6,'#222',w/2+.9,0,front+1.6,.4);
  for(let i=0;i<Math.round(rr(1,4));i++)b(rr(.5,1.3),rr(.3,.9),rr(.5,1.2),pk(['#6b6f73','#7a4b3a','#8a8576','#4a6a8a','#a09070','#222']),rr(-w/2,w/2),0,front+rr(1.2,sb),rr(0,6));
  if(rnd()<.25)b(1.8,.5,.8,'#6b5a8a',-w/2-1.2,0,front+1.5,.3);
  if(rnd()<.3){for(let i=0;i<3;i++)b(.9,.3,.9,'#1d1d1f',w/2+2,i*.3,-d/2+1,i*.3)}/* tyre stack */
  if(rnd()<.45){/* washing line out back */b(.08,1.8,.08,'#888',-w/2+.5,0,-d/2-2.5);b(.08,1.8,.08,'#888',w/2-.5,0,-d/2-2.5);b(w-1,.04,.04,'#ccc',0,1.75,-d/2-2.5);for(let x=-w/2+1.2;x<w/2-1;x+=.9)b(.6,.6,.04,pk(FLOW),x,1.1,-d/2-2.5)}
  if(rnd()<.35)b(2,1.8,2,'#7d7f84',-w/2+1,0,-d/2-3.5);/* tin shed */
  if(rnd()<.6){const len=fw||w+4,posts=Math.round(len/2.4),gap=rnd()<.5?1:0;b(len,.05,.05,'#8a8d92',0,1,front+sb-.7);if(!gap)b(len,.05,.05,'#8a8d92',0,.3,front+sb-.7);for(let i=0;i<=posts;i++)if(!(gap&&i==1))b(.1,1.1,.1,'#7d8187',-len/2+i*len/posts,0,front+sb-.7,i==2?.2:0)}
  if(rnd()<.45){b(3.4,.1,sb+1,'#7d705a',w/2+2.4,0,front+sb*.5);car(w/2+2.4,front+sb*.5,0)}
  if(rnd()<.3)tr(rr(-w/2-2,w/2+2),front+sb*.5,.8)}
 else if(cls==1){/* middle */const two=rnd()<.4,h=two?5.6:rr(3,3.4),gw=3.6,wall=pk(HW),roof=pk(HR),sh=-gw/2,gx=sh+w/2+gw/2,gf=-d*.15+d*.35;H=h+.9;bw=w+gw;bsh=0;
  b(w,h,d,wall,sh,0,0);b(w+.6,.3,d+.6,roof,sh,h,0);b(w*.8,.3,d*.8,dkc(roof,.85),sh,h+.3,0);b(w*.5,.3,d*.5,dkc(roof,.7),sh,h+.6,0);b(.6,1,.6,'#8a5a4a',sh+w*.3,h+.9,-d*.2);b(.8,.12,.8,'#5a3a2a',sh+w*.3,h+1.9,-d*.2);
  b(w+.3,.45,d+.3,dkc(wall,.82),sh,0,0);b(w+.5,.1,.14,'#7d8288',sh,h-.05,front+.33);b(.08,h,.08,'#7d8288',sh+w/2-.12,0,front+.05);/* gutter + downpipe (as cdHouse in 38) */
  const dx=sh-w*.2;b(1.16,2.1,.06,'#f0ece4',dx,0,front+.02);b(.08,.08,.08,'#e6b422',dx+.3,.9,front+.12);b(.3,.2,.03,'#2a2a2e',dx-.8,1.6,front+.03);b(1,1.95,.12,pk(['#5a3a22','#2d5a8d','#8d2d2d','#2e6b4f']),dx,0,front+.03);
  /* porch */b(2.6,.2,1.6,'#c9c3b5',dx,0,front+.8);b(2.8,.18,1.8,dkc(roof,.9),dx,2.35,front+.9);b(.18,2.35,.18,'#f4f0e6',dx-1.2,0,front+1.6);b(.18,2.35,.18,'#f4f0e6',dx+1.2,0,front+1.6);b(.3,.3,.3,'#ffe9a8',dx+.8,1.9,front+.12);
  const n=Math.max(2,Math.floor(w/3));[1.2].concat(two?[3.7]:[]).forEach(y=>{for(let i=0;i<n;i++){const lx=sh-w/2+(i+.5)*w/n;if(Math.abs(lx-dx)<1.3&&y<2)continue;b(1.1,1.2,.12,'#bfe3ff',lx,y,front+.02);b(.06,1.2,.05,'#fff',lx,y,front+.09);b(1.1,.06,.05,'#fff',lx,y+.6,front+.09);b(1.3,.12,.2,'#fff',lx,y-.12,front+.08);b(.25,1.2,.08,dkc(roof,1.1),lx-.7,y,front+.04);b(.25,1.2,.08,dkc(roof,1.1),lx+.7,y,front+.04);if(y<2&&rnd()<.6)fl(lx,front+.5,1.2)}});
  if(two&&rnd()<.5){b(1.6,1.1,1.2,wall,sh+w*.2,h+.2,d*.15);b(1.8,.25,1.4,roof,sh+w*.2,h+1.3,d*.15);b(.9,.7,.08,'#bfe3ff',sh+w*.2,h+.4,d*.15+.62)}/* dormer */
  b(gw,2.6,d*.7,dkc(wall,.95),gx,0,-d*.15);b(gw+.4,.3,d*.7+.4,dkc(roof,.9),gx,2.6,-d*.15);b(2.7,2.1,.1,'#e4e4e4',gx,0,gf+.03);for(let y=.5;y<2;y+=.5)b(2.7,.04,.12,'#c8c8c8',gx,y,gf+.05);b(.25,.25,.2,'#ffe9a8',gx+1.6,2.3,gf+.1);
  if(rnd()<.3){b(.08,.8,1.1,'#fff',gx,2.9,gf-.1);b(.5,.06,.06,'#e05a2a',gx,3,gf+.4)}/* hoop */
  b(3.2,.08,front+sb-gf+.2,'#a9a69c',gx,0,(gf+front+sb)/2);b(1,.05,sb,'#bdb9ae',dx,0,front+sb/2+.8);
  if(rnd()<.8)car(gx,gf+Math.min(3.4,(front+sb-gf)*.55),1);
  b(.6,.9,.6,'#2a5a8a',gx+2,0,gf+.6);b(.6,.9,.6,'#3a3d44',gx+2,0,gf+1.4);
  const len=fw||w+gw+3;if(rnd()<.45){const p=Math.round(len/.9);for(let i=0;i<=p;i++){const lx=-len/2+i*len/p;if(Math.abs(lx-gx)<1.9||Math.abs(lx-dx)<.7)continue;b(.14,.85,.1,'#f2f2f2',lx,0,front+sb-.9)}b(len,.08,.06,'#f2f2f2',0,.62,front+sb-.9);b(len,.08,.06,'#f2f2f2',0,.25,front+sb-.9)}
  else{b(len*.32,.75,.55,'#3b8a3f',-len*.32,0,front+sb-.9);}
  b(.1,.75,.1,'#333',dx+1.6,0,front+sb-.4);b(.45,.32,.32,pk(['#c0392b','#2d5a8d','#222']),dx+1.6,.75,front+sb-.4);
  /* sides + back garden */b(.5,.9,d+6,'#3b8a3f',-len/2+.2,0,-3);b(.5,.9,d+6,'#3b8a3f',len/2-.2,0,-3);
  if(rnd()<.35){b(2.4,.5,2.4,'#2a2a30',sh,.45,-d/2-3.5);b(2.6,.06,2.6,'#3b82f6',sh,.95,-d/2-3.5)}/* trampoline */
  else if(rnd()<.4){b(.1,2,.1,'#c0392b',sh-1,0,-d/2-3);b(.1,2,.1,'#c0392b',sh+1,0,-d/2-3);b(2.2,.1,.1,'#c0392b',sh,2,-d/2-3);b(.5,.06,.3,'#e6b422',sh,.6,-d/2-3)}/* swing */
  if(rnd()<.7)tr(sh-w/2-1.2,front+2,1.1);if(rnd()<.5)tr(sh+w*.1,-d/2-4,1.3)}
 else{/* high */const mansion=w>=14.5,hw=w,hd=d,gw=6.6,h=6.4,wall=pk(HI_WALL),roof=pk(HI_ROOF),sh=-gw/2,fr=hd/2;H=h+1.5;bw=hw+gw;bd=hd;w=hw;d=hd;
  b(hw,h,hd,wall,sh,0,0);b(hw+.9,.35,hd+.9,roof,sh,h,0);b(hw*.82,.35,hd*.82,dkc(roof,.88),sh,h+.35,0);b(hw*.55,.4,hd*.55,dkc(roof,.75),sh,h+.7,0);b(1,2.4,1,'#8a5a4a',sh+hw*.3,h+.4,-hd*.2);b(1,2.2,1,'#8a5a4a',sh-hw*.3,h+.4,hd*.1);
  b(hw+.3,.5,hd+.3,dkc(wall,.85),sh,0,0);b(hw+.24,.18,.3,'#fff',sh,3.15,fr+.08);/* plinth + floor band */
  const n=Math.floor(hw/3.3);for(let f=0;f<2;f++)for(let i=0;i<n;i++){const lx=sh-hw/2+(i+.5)*hw/n;if(Math.abs(lx-sh)<1.4&&f==0)continue;b(1.4,1.8,.12,'#bfe3ff',lx,.8+f*3.2,fr+.02);b(1.7,.14,.24,'#fff',lx,.66+f*3.2,fr+.09);b(1.7,.14,.18,'#fff',lx,2.62+f*3.2,fr+.08);b(.08,1.8,.14,'#fff',lx,.8+f*3.2,fr+.05)}
  b(1.6,2.6,.14,'#2a1a10',sh,0,fr+.03);b(4.4,.3,2.2,'#f4f0e6',sh,3.05,fr+1.1);[-1.9,1.9].forEach(o=>{b(.42,3.05,.42,'#fff',sh+o,0,fr+2);b(.6,.2,.6,'#f4f0e6',sh+o,0,fr+2)});b(3.6,.2,1.4,'#d9d4c8',sh,0,fr+1.5);b(4.6,.12,.12,'#fff',sh,3.6,fr+2.15);for(let x=-2;x<=2;x+=.5)b(.08,.4,.08,'#fff',sh+x,3.35,fr+2.15);/* portico + balcony */
  [-1.2,1.2].forEach(o=>{b(.25,.5,.25,'#222',sh+o,1.6,fr+.2);b(.18,.25,.18,'#ffe9a8',sh+o,1.75,fr+.25)});
  if(mansion){b(hw*.45,h-1.2,4.5,dkc(wall,.97),sh-hw*.2,0,-hd/2-2.2);b(hw*.45+.6,.3,5.1,roof,sh-hw*.2,h-1.2,-hd/2-2.2)}/* rear wing, inside the lot */
  const gx=sh+hw/2+gw/2,gf=-hd*.1+hd*.325;b(gw,3.3,hd*.65,dkc(wall,.96),gx,0,-hd*.1);b(gw+.6,.35,hd*.65+.6,roof,gx,3.3,-hd*.1);[-1.6,1.6].forEach(o=>{b(2.8,2.4,.1,'#d8dce0',gx+o,0,gf+.03);for(let y=.6;y<2.4;y+=.6)b(2.8,.04,.12,'#bfc4c9',gx+o,y,gf+.05)});
  const dl=fr+sb-gf;b(5.8,.09,dl+.2,'#b9b3a2',gx,0,(gf+fr+sb)/2);b(1.4,.06,sb-.2,'#c9c3b2',sh,0,fr+sb/2+.9);for(let z=gf+1.5;z<fr+sb-1.5;z+=2.5){b(.2,.35,.2,'#ffe9a8',gx-3.1,0,z);b(.2,.35,.2,'#ffe9a8',gx+3.1,0,z)}
  if(rnd()<.9){car(gx-1.5,gf+Math.min(4.2,dl*.55),2);if(rnd()<.75)car(gx+1.5,gf+Math.min(4.2,dl*.55),2)}
  /* walls, pillars, iron gate */
  const lzw=fr+sb-1.2,xs=sh-hw/2-1.8,xe=gx+gw/2+1.8,gl=gx-3,gr=gx+3,
   pil=lx=>{b(.8,2.8,.8,'#e0d9c7',lx,0,lzw);b(1,.25,1,'#cfc7b1',lx,2.8,lzw);b(.4,.4,.4,'#ffe9a8',lx,3.05,lzw)},
   seg=(x0,x1)=>{if(x1-x0<.4)return;b(x1-x0,2.1,.35,'#e9e3d3',(x0+x1)/2,0,lzw);b(x1-x0+.1,.2,.5,'#d2cab6',(x0+x1)/2,2.1,lzw);for(let x=x0+4;x<x1-1;x+=4.5)b(.5,2.4,.5,'#ddd5c1',x,0,lzw);const p0=W((x0+x1)/2,lzw);colRot(p0[0],p0[1],a,x1-x0,.9,1)};
  seg(xs,gl);seg(gr,xe);pil(gl);pil(gr);pil(xs);pil(xe);
  [-1.45,1.45].forEach(o=>{const c=gx+o;b(2.7,.09,.09,'#23252b',c,.2,lzw);b(2.7,.09,.09,'#23252b',c,1.8,lzw);for(let i=0;i<7;i++)b(.07,1.7,.07,'#23252b',c-1.2+i*.4,.2,lzw);b(2.7,.12,.12,'#d4a72c',c,2,lzw);for(let i=0;i<7;i++)b(.12,.18,.12,'#d4a72c',c-1.2+i*.4,2.1,lzw);const p=W(c,lzw);colRot(p[0],p[1],a,2.7,.5,1)});
  const bk=-hd/2-7;b(xe-xs,2.1,.35,'#e9e3d3',(xs+xe)/2,0,bk);[xs,xe].forEach(x=>b(.35,2.1,lzw-bk,'#e9e3d3',x,0,(lzw+bk)/2));
  b(xe-xs-1.6,.9,.6,'#2f7a3a',(xs+xe)/2,0,lzw-.8);[sh-hw/2+.6,sh-1.4,sh+1.4].forEach(x=>{b(.9,.9,.9,'#2f7a3a',x,0,fr+1.2);b(.6,.6,.6,'#3a8a44',x,.9,fr+1.2)});/* hedge + topiary */
  if(rnd()<.6){const px=sh+hw*.28;b(6,.08,4,'#e8e4d8',px,0,-hd/2-3.6);b(5.2,.1,3.2,'#4aa3df',px,0,-hd/2-3.6);[-1,1].forEach(o=>b(.8,.35,1.9,'#fff',px+3.6,0,-hd/2-3.6+o))}
  if(rnd()<.45){const fx=sh-hw*.32,fz=fr+sb*.5;b(2.6,.35,2.6,'#d8d2c4',fx,0,fz);b(1.8,.3,1.8,'#7ec8e3',fx,.3,fz);b(.5,1.1,.5,'#d8d2c4',fx,.3,fz);b(1,.2,1,'#d8d2c4',fx,1.4,fz)}
  tr(sh-hw/2-1,fr+2.8,1.4);tr(xe-1,-hd/2-3,1.6);if(mansion)tr(sh+hw*.25,-hd/2-5,1.5)}
 /* collision for the body; house geometry is baked into the opaque tile meshes (no fade) */
 {const p=W(0,0);colRot(p[0],p[1],a,bw,bd,.9)}
 SUB.houses.push([cx,cz,cls,a,bw,bd]);nHouse++;
 try{const c=Math.abs(ca),s=Math.abs(sa),hx=(bw*c+bd*s)/2,hz=(bw*s+bd*c)/2;CTD.hfp.push([cx-hx,cz-hz,cx+hx,cz+hz,cls==0?'#6b5a48':cls==1?'#a0522d':'#4a4f58'])}catch(e){}}
/* ---------- lots ---------- */
const SBK=[3,5,7];
function lotOk(B,ox,oz,a,fw,d,cls,sb,st,ring){const ca=Math.cos(a),sa=Math.sin(a),back=cls==2?7.5:cls==1?3:4,pts=[[-fw/2,d/2],[fw/2,d/2],[-fw/2,-d/2-back],[fw/2,-d/2-back],[0,0],[0,d/2+sb-.5],[-fw/2,0],[fw/2,0]];
 if(!inBox(B,ox,oz,3))return false;
 for(const q of pts){const px=ox+q[0]*ca+q[1]*sa,pz=oz-q[0]*sa+q[1]*ca;if(!inBox(B,px,pz,0)||blocked(px,pz)||nearExisting(px,pz,2.5)||hit(px,pz,.2))return false;
  if(nearRoad(px,pz,r=>r[3]===st&&(ring||q[1]>=d/2-.1))<PV+.3)return false}
 const rad=Math.hypot(fw*.5,(d+back)*.5)*.82;for(const c of HC)if(Math.hypot(c[0]-ox,c[1]-oz)<c[2]+rad)return false;HC.push([ox,oz,rad]);return true}
const dims=cls=>cls==0?[rr(4.8,6.6),rr(4,5),0,2.5]:cls==1?[rr(7.5,9.5),rr(6,7.5),3.6,3]:[rr(12,17),rr(8.5,10.5),6.6,9];
function lotsAlong(st){const P=st.pts;for(const side of[1,-1]){let i=st.parent?Math.ceil((st.parent.w/2+PV+6)/3):3;const end=P.length-(st.cul?4:st.p1?4:2);
  while(i<end){const x=P[i][0],z=P[i][1],cls=clsAt(x,z),t=tan(P,i),n=[-t[1]*side,t[0]*side],H=hoodAt(x,z);if(!H){i++;continue}
   let [w,d,gw,ex]=dims(cls);const sb=SBK[cls]+rr(-.5,1),fw=w+gw+ex,off=st.w/2+PV+sb+d/2,ox=x+n[0]*off,oz=z+n[1]*off,a=Math.atan2(-n[0],-n[1]);
   if(lotOk(H.box,ox,oz,a,fw,d,cls,sb,st)){house(ox,oz,a,w,d,cls,sb,fw);i+=Math.max(2,Math.round((fw+rr(.5,cls==0?1.5:3))/3))}else i++}}}
function furniture(st){const P=st.pts,every=st.cls==2?6:st.cls==1?7:12;for(let i=every;i<P.length-2;i+=every){const t=tan(P,i),side=(i/every)%2?1:-1,o=st.w/2+PV-.3,x=P[i][0]-t[1]*side*o,z=P[i][1]+t[0]*side*o;if(!hoodAt(x,z)||blocked(x,z)||NODES.some(n=>Math.abs(n.x-x)<10&&Math.abs(n.z-z)<10))continue;lamp(x,z,Math.atan2(t[1]*side,-t[0]*side))}}
/* ---------- build ---------- */
/* straight roads in the town's own lists (RH/RVV/ROADS): the map, traffic graph, drive-map route and NPC lanes all come from
   the existing code. Layout is irregular (T-junctions, dead ends, uneven blocks), not a grid. Final world coords. */
const RD={h:[/* [z,x0,x1,name] */[140,-95,120,'Cinder Row'],[184,-95,120,'Ash Close'],[45.6,337.4,411.1,'Maple Lane'],[97.9,307.4,411.1,'Oak Street'],[120,345,508.5,'Maple Drive'],[165,380,450,'Birch Way'],[188,345,380,'Elm Close'],[-150,203.7,446,'Hillcrest Drive'],[-69.4,446,694.4,'Oak Close'],[78.5,411.1,500.8,'Market Street'],[133.3,450,500.8,'Harbour Road'],[-182,300,384,'Ridge Close'],[-43.7,446,555.9,'Cedar Close']],
 v:[/* [x,z0,z1,name] */[-95,97.9,184,'Cinder Lane'],[10,97.9,184,'Flint Street'],[411.1,78.5,120,'Mill Road'],[120,97.9,190,'Slag Lane'],[380,120,188,'Willow Road'],[450,120,176,'Larch Road'],[203.7,-150,-67.4,'Park Avenue'],[446,-150,19.9,'Summit Road'],[300,-182,-150,'Ridge Close'],[384,-182,-150,'Crest Close'],[-137.4,19.9,97.9,'West Road'],[694.4,-69.4,133.3,'East Road'],[345,120,188,'Elm Lane'],[650.7,-69.4,-43.7,'4th Avenue']]};
const inv=(f,c)=>{let a=-3000,b=3000;for(let i=0;i<60;i++){const m=(a+b)/2;if(f(m)<c)a=m;else b=m}return(a+b)/2};
function build(){const t0=performance.now(),RHW=RW[0]/2,CRH=RH.slice(),CRV=RVV.slice();
 RD.h.forEach(([z,x0,x1,n])=>{if(!RH.some(h=>Math.abs(h[0]-z)<.5&&h[1]<=x0+.5&&h[2]>=x1-.5)){RH.push([z,x0,x1]);ROADS.push([x0,z-RHW,x1,z+RHW]);try{RNAME.h.push([inv(WZ,z),n])}catch(e){}}addStreet([[x0,z],[x1,z]].map(p=>p),clsAt((x0+x1)/2,z),{main:1})});
 RD.v.forEach(([x,z0,z1,n])=>{if(!RVV.some(v=>Math.abs(v[0]-x)<.5&&v[1]<=z0+.5&&v[2]>=z1-.5)){RVV.push([x,z0,z1]);ROADS.push([x-RHW,z0,x+RHW,z1]);try{RNAME.v.push([inv(WX,x),n])}catch(e){}}addStreet([[x,z0],[x,z1]],clsAt(x,(z0+z1)/2),{main:1})});
 STREETS.forEach(st=>{st.pts=resamp(st.pts,3);RS.length=0});STREETS.forEach(st=>st.pts.forEach(p=>RS.push([p[0],p[1],st.w/2,st])));
 drawRoads(CRH,CRV);
 STREETS.forEach(lotsAlong);STREETS.forEach(furniture);
 for(let i=0;i<120;i++){const h=pk(HOODS),x=rr(h.box[0]+4,h.box[2]-4),z=rr(h.box[1]+4,h.box[3]-4);if(blocked(x,z)||nearRoad(x,z)<PV+2.5||nearExisting(x,z,3)||HC.some(c=>Math.hypot(c[0]-x,c[1]-z)<c[2]+1)||hit(x,z,.5))continue;if(h.cls==0&&rnd()<.5)continue;tree(x,z,rr(.9,1.6))}
 flushTiles();
 /* traffic and pedestrians: the town's own builders, run again over the longer road lists */
 try{trafGraph();const old=TRAF.splice(0),mp=morePeople;morePeople=()=>{};try{buildTraffic()}finally{morePeople=mp}
  TG2.core&&TG2.core();const mine=TRAF.filter(c=>c.a&&hoodAt(c.a.x,c.a.z)&&hoodAt(c.e.to.x,c.e.to.z)&&!c.a.dd&&!c.e.to.dd);TRAF.forEach(c=>{if(!mine.includes(c))scene.remove(c.m)});TRAF.splice(0,TRAF.length,...old,...mine);TG2.cm=null;SUB.stats.newCars=mine.length}catch(e){console.warn('suburb traffic',e)}
 try{const h0=RH.splice(0),v0=RVV.splice(0);RD.h.forEach(r=>RH.push(r.slice(0,3)));RD.v.filter(v=>v[3]!='Park Avenue').forEach(r=>RVV.push(r.slice(0,3)));try{morePeople()}finally{RH.splice(0,RH.length,...h0);RVV.splice(0,RVV.length,...v0)}}catch(e){console.warn('suburb people',e)}
 SUB.stats={houses:nHouse,parked:nCar,streets:STREETS.length,boxes:NBOX,meshes:NMESH,traffic:TRAF.length,newCars:SUB.stats.newCars,ms:Math.round(performance.now()-t0)};
 HOODS.forEach(h=>{const hs=SUB.houses.filter(q=>hoodAt(q[0],q[1])===h);if(!hs.length)return;POIS.push([hs.reduce((s,q)=>s+q[0],0)/hs.length,hs.reduce((s,q)=>s+q[1],0)/hs.length,h.n,h.c])})}
try{build()}catch(e){console.error('suburbs',e)}
})();
