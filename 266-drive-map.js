/* ===== v56.0.145: map (N) while driving, with a road route =====
   N in the car opens the world map and pauses the game (mode 'menu'). Tap the map to place the marker (214-guide-markers.js, S.gmark).
   A blue route follows the roads from the car to the road point closest to the marker (if the marker is off the road, the line stops there).
   The same route is drawn on the map and as a ribbon on the ground while you drive. Reuses RH/RVV road centrelines (31-wide-roads.js),
   mapSX/mapSZ/MAPZ (32-map-zoom.js), bigMap/closeUI wrappers. No new saved fields. */
let MAPDRV=0,DRT=null,DRT_T=0,DRM=null,DRK='';
const drGraph=()=>{const ZM=typeof INTERIOR_Z=='number'?INTERIOR_Z:1e9,sg=[];RH.forEach(h=>{if(h[0]<ZM)sg.push({h:1,c:h[0],a:h[1],b:h[2]})});RVV.forEach(v=>{if(v[2]<ZM)sg.push({h:0,c:v[0],a:v[1],b:v[2]})});return sg};
function drNear(sg,x,z){let b=null,bd=1e9;sg.forEach((s,i)=>{const t=Math.max(s.a,Math.min(s.b,s.h?x:z)),px=s.h?t:s.c,pz=s.h?s.c:t,d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;b={i,x:px,z:pz,t}}});return b}
/* route: [[x,z],...] from (x0,z0) to the road point closest to (x1,z1), or null */
function drRoute(x0,z0,x1,z1){try{const sg=drGraph();if(!sg.length)return null;const A=drNear(sg,x0,z0),B=drNear(sg,x1,z1);if(!A||!B)return null;
 const id=new Map,N=[],key=(x,z)=>{const k=Math.round(x*10)+','+Math.round(z*10);let i=id.get(k);if(i==null){i=N.length;id.set(k,i);N.push({x,z,e:[]})}return i};
 const per=sg.map(()=>[]);const add=(i,t)=>per[i].push(t);
 sg.forEach((s,i)=>{if(!s.h)return;sg.forEach((v,j)=>{if(v.h||v.c<s.a||v.c>s.b||s.c<v.a||s.c>v.b)return;add(i,v.c);add(j,s.c)})});
 sg.forEach((s,i)=>{add(i,s.a);add(i,s.b)});add(A.i,A.t);add(B.i,B.t);
 sg.forEach((s,i)=>{const u=[...new Set(per[i].map(t=>+t.toFixed(2)))].sort((p,q)=>p-q);for(let k=1;k<u.length;k++){const p=s.h?[u[k-1],s.c]:[s.c,u[k-1]],q=s.h?[u[k],s.c]:[s.c,u[k]],a=key(p[0],p[1]),b=key(q[0],q[1]),d=Math.hypot(q[0]-p[0],q[1]-p[1]);N[a].e.push([b,d]);N[b].e.push([a,d])}});
 const S0=key(A.x,A.z),T0=key(B.x,B.z),D=N.map(()=>1e9),pr=N.map(()=>-1),dn=N.map(()=>0);D[S0]=0;
 for(;;){let u=-1,bd=1e9;for(let i=0;i<N.length;i++)if(!dn[i]&&D[i]<bd){bd=D[i];u=i}if(u<0||u==T0)break;dn[u]=1;N[u].e.forEach(([v,d])=>{if(D[u]+d<D[v]){D[v]=D[u]+d;pr[v]=u}})}
 if(D[T0]>=1e9)return null;const r=[];for(let u=T0;u>=0;u=pr[u])r.push([N[u].x,N[u].z]);r.reverse();
 if(Math.hypot(r[0][0]-x0,r[0][1]-z0)>1)r.unshift([x0,z0]);return r}catch(e){return null}}
function drUpd(){const m=S.gmark;if(!m||!dr||IN){DRT=null;return}DRT=drRoute(dr.x,dr.z,m.x,m.z)}
/* ground ribbon */
function drRib(){const R=DRT;if(!DRM){DRM=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0x3d8bff,transparent:true,opacity:.8,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));DRM.renderOrder=997;DRM.frustumCulled=false;scene.add(DRM)}
 const on=!!R&&R.length>1&&mode=='drive';DRM.visible=on;if(!on)return;const pos=[];let w=.7;
 for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L*w,nz=dx/L*w;
  pos.push(a[0]+nx,.09,a[1]+nz,a[0]-nx,.09,a[1]-nz,b[0]+nx,.09,b[1]+nz,b[0]+nx,.09,b[1]+nz,a[0]-nx,.09,a[1]-nz,b[0]-nx,.09,b[1]-nz)}
 DRM.geometry.dispose();DRM.geometry=new THREE.BufferGeometry();DRM.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))}
{const u0=update;update=function(dt){u0.apply(this,arguments);try{
  if(MAPDRV&&!$('bm'))MAPDRV=0;
  if(mode!='drive'||!S.gmark||!dr||IN){if(DRT&&mode!='menu'){DRT=null;drRib()}return}
  DRT_T-=dt;if(DRT_T<=0){DRT_T=.5;drUpd();drRib();
   const m=S.gmark,R=DRT;if(R&&Math.hypot(dr.x-R[R.length-1][0],dr.z-R[R.length-1][1])<7){const off=Math.hypot(m.x-R[R.length-1][0],m.z-R[R.length-1][1])>8;S.gmark=null;DRT=null;drRib();try{say(off?'You are at the road closest to your marker.':'You reached your marker.')}catch(e){}}}
 }catch(e){}}}
/* the straight guide line would cut through buildings: hide it while driving with a route */
{const t0=tutTgt;tutTgt=function(){const o=t0.apply(this,arguments);return o&&GDON&&mode=='drive'&&S.gmark&&DRT?null:o}}
/* open the map from the car */
{const b0=bigMap;bigMap=function(){if($('bm')){closeUI();return}/* N while the map is open closes it; the inner wrappers append rows, so a second render stacked the taxi and pop-up blocks *//* N again: back to driving (07-input-loop calls bigMap on N; a separate key listener would fire on the same keypress that opened the map) */
  if(mode=='drive'&&dr&&!IN){mode='play';b0.apply(this,arguments);if($('bm')){MAPDRV=1;drUpd();mapDraw();
   try{[...document.querySelectorAll('#ui .row2 button')].forEach(b=>{if(/^Taxi/.test(b.textContent)||b.id=='gdtaxi')b.style.display='none'})}catch(e){}
   const h=$('gdhint');if(h)h.textContent=' Game paused. Tap the map to place a marker; the blue route follows the roads. N or Close to drive on.'}else mode='drive';return}
  return b0.apply(this,arguments)}}
{const c0=closeUI;closeUI=function(){const was=MAPDRV;MAPDRV=0;c0.apply(this,arguments);if(was&&dr&&mode=='play'){mode='drive';DRT_T=0}}}
/* route on the map; also refresh it after a marker tap */
{const d0=mapDraw;mapDraw=function(){d0.apply(this,arguments);try{const c=$('bm');if(!c||!MAPDRV||!S.gmark||!DRT)return;const R=DRT;if(R.length<2)return;const x=c.getContext('2d'),M=MAPZ;
 x.setTransform(M.R,0,0,M.R,0,0);x.lineJoin='round';x.lineCap='round';
 const pt=q=>[mapSX(q[0])*M.z+M.ox,mapSZ(q[1])*M.z+M.oy];
 [['#0a1b3d',6],['#5aa8ff',3.5]].forEach(([col,w])=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();R.forEach((q,i)=>{const p=pt(q);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.stroke()})}catch(e){}}}
{const b0=bigMap;bigMap=function(){b0.apply(this,arguments);try{const c=$('bm');if(c&&MAPDRV)c.addEventListener('pointerup',()=>setTimeout(()=>{drUpd();mapDraw()},0))}catch(e){}}}
/* v56.0.149: the route on the minimap, and a next-turn chip while driving ("Turn right in 120 m · 400 m to go") */
{const m0=mmDraw;mmDraw=function(){m0.apply(this,arguments);try{const R=DRT;if(mode!='drive'||!R||R.length<2||!S.gmark||IN)return;const x=mm.getContext('2d'),Sc=.9,
 tr=()=>{x.beginPath();R.forEach((q,i)=>{const X=75+(q[0]-P.x)*Sc,Z=75+(q[1]-P.z)*Sc;i?x.lineTo(X,Z):x.moveTo(X,Z)})};
 x.save();x.beginPath();x.rect(0,0,150,150);x.clip();x.lineJoin=x.lineCap='round';x.strokeStyle='#0a1b3d';x.lineWidth=5;tr();x.stroke();x.strokeStyle='#5aa8ff';x.lineWidth=3;tr();x.stroke();
 const e=R[R.length-1];x.fillStyle='#3d8bff';x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.arc(75+(e[0]-P.x)*Sc,75+(e[1]-P.z)*Sc,3.5,0,7);x.fill();x.stroke();x.restore()}catch(e){}}}
let DRH=null;
function drChip(){const R=DRT,on=mode=='drive'&&!IN&&R&&R.length>1&&S.gmark&&dr;
 if(!DRH){DRH=document.createElement('div');DRH.style.cssText='position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:3;pointer-events:none;background:#0b0f0de0;color:#fff;border:2px solid #3d8bff;border-radius:8px;padding:5px 12px;font:700 13px Silkscreen,monospace;text-shadow:0 1px 2px #000;white-space:nowrap;display:none'}
 if(!DRH.parentNode)document.body.appendChild(DRH);if(!on){DRH.style.display='none';return}
 const n=R.length;let bi=0,bd=1e9,al=0,acc=0;const ls=[0];for(let i=1;i<n;i++)ls.push(ls[i-1]+Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]));
 for(let i=0;i<n-1;i++){const dx=R[i+1][0]-R[i][0],dz=R[i+1][1]-R[i][1],L=ls[i+1]-ls[i]||1,t=Math.max(0,Math.min(L,((dr.x-R[i][0])*dx+(dr.z-R[i][1])*dz)/L)),d=Math.hypot(R[i][0]+dx/L*t-dr.x,R[i][1]+dz/L*t-dr.z);if(d<bd){bd=d;bi=i;acc=ls[i]+t}}
 const rest=ls[n-1]-acc;let turn=null;
 for(let i=bi+1;i<n-1;i++){const ax=R[i][0]-R[i-1][0],az=R[i][1]-R[i-1][1],bx=R[i+1][0]-R[i][0],bz=R[i+1][1]-R[i][1],la=Math.hypot(ax,az),lb=Math.hypot(bx,bz);if(la<.01||lb<.01)continue;
  if((ax*bx+az*bz)/(la*lb)<.8){turn={d:ls[i]-acc,r:(bx/lb)*(az/la)-(bz/lb)*(ax/la)>0};break}}
 const rs=rest>=1000?(rest/1000).toFixed(1)+' km':Math.round(rest/10)*10+' m',d=turn?Math.round(turn.d/10)*10:0;
 DRH.textContent=(turn?(turn.r?'Turn right →':'← Turn left')+(d>15?' in '+d+' m':' now'):'Straight on')+' · '+rs+' to go';DRH.style.display='block'}
{const u0=update;update=function(dt){u0.apply(this,arguments);try{drChip()}catch(e){}}}
