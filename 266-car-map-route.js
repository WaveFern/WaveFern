/* ===== v56.0.145: car map pause + GPS route =====
   N while driving opens the world map (the world is paused: mode 'menu'). Place a marker with a tap (214-guide-markers.js owns the marker,
   S.gmark); the shortest road route from the car to the marker is drawn on the map, on the ground as the chevron ribbon (the tutorial guide
   line texture from 72-tutorial.js, via tutBeam), on the minimap, and a HUD chip says the next turn. Roads come from the traffic graph
   (TG2.N, built by trafGraph in 31-wide-roads.js). A marker off the road ends the route at the road point closest to it. The route follows
   the car (re-planned while you drive) and clears when you arrive or remove the marker. Closing the map goes back to driving. */
const cmAbroad=()=>{try{return!!(window.DCITY&&DCITY.inCity&&DCITY.inCity())}catch(e){return false}};
const CMAP={back:0,pts:null,len:0,ls:null,lx:1e9,lz:1e9,lt:0,sig:'',mesh:null,tex:null};
{let SG=null;
 function cmSegs(){if(SG&&SG.src===TG2.N)return SG;const L=[];TG2.N.forEach((n,i)=>{n._i=i});TG2.N.forEach(a=>a.e.forEach(e=>{const b=e.to;if(a._i<b._i)L.push({a,b,len:e.len,ux:e.ux,uz:e.uz})}));return SG={src:TG2.N,L}}
 function cmSnap(x,z){let best=null,bd=1e9;for(const s of cmSegs().L){const t=Math.max(0,Math.min(s.len,(x-s.a.x)*s.ux+(z-s.a.z)*s.uz)),px=s.a.x+s.ux*t,pz=s.a.z+s.uz*t,d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;best={s,t,x:px,z:pz,d}}}return best}
 /* shortest road path (Dijkstra from the two ends of the car's road piece) -> [{x,z}] from the car's road point to the marker's road point */
 function cmPath(from,to){
  const N=TG2.N,D=new Float64Array(N.length).fill(1e18),pr=new Int32Array(N.length).fill(-2),f=from,e=to;
  if(f.s===e.s){return[{x:f.x,z:f.z},{x:e.x,z:e.z}]}
  const done=new Uint8Array(N.length),h=[];/* binary heap of [dist,index] */
  const push=(d,i)=>{h.push([d,i]);let k=h.length-1;while(k>0){const p=(k-1)>>1;if(h[p][0]<=h[k][0])break;[h[p],h[k]]=[h[k],h[p]];k=p}};
  const pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let k=0;for(;;){let a=2*k+1,b=a+1,m=k;if(a<h.length&&h[a][0]<h[m][0])m=a;if(b<h.length&&h[b][0]<h[m][0])m=b;if(m==k)break;[h[m],h[k]]=[h[k],h[m]];k=m}}return t};
  D[f.s.a._i]=f.t;pr[f.s.a._i]=-1;push(f.t,f.s.a._i);D[f.s.b._i]=f.s.len-f.t;pr[f.s.b._i]=-1;push(f.s.len-f.t,f.s.b._i);
  while(h.length){const[d,i]=pop();if(done[i])continue;done[i]=1;for(const ed of N[i].e){const j=ed.to._i,nd=d+ed.len;if(nd<D[j]){D[j]=nd;pr[j]=i;push(nd,j)}}}
  const ca=D[e.s.a._i]+e.t,cb=D[e.s.b._i]+e.s.len-e.t;if(Math.min(ca,cb)>=1e17)return null;
  let k=ca<=cb?e.s.a._i:e.s.b._i;const out=[{x:e.x,z:e.z}];for(let g=0;k>=0&&g<5000;g++){out.push({x:N[k].x,z:N[k].z});k=pr[k]}
  out.push({x:f.x,z:f.z});return out.reverse()}
 CMAP.plan=function(){
  const m=S.gmark;CMAP.pts=null;CMAP.len=0;CMAP.ls=null;
  if(!m||typeof TG2=='undefined'||!TG2.N.length||cmAbroad()||IN)return null;
  const a=cmSnap(P.x,P.z),b=cmSnap(m.x,m.z);if(!a||!b||a.d>60)return null;
  const p=cmPath(a,b);if(!p)return null;
  const q=[p[0]];for(let i=1;i<p.length;i++)if(Math.hypot(p[i].x-q[q.length-1].x,p[i].z-q[q.length-1].z)>.05)q.push(p[i]);
  const ls=[0];for(let i=1;i<q.length;i++)ls.push(ls[i-1]+Math.hypot(q[i].x-q[i-1].x,q[i].z-q[i-1].z));
  CMAP.pts=q;CMAP.ls=ls;CMAP.len=ls[ls.length-1];CMAP.lx=P.x;CMAP.lz=P.z;return q}
}
/* ground ribbon of chevrons along the route (texture from the tutorial guide line, scrolling along it) */
function cmRibbon(){
 const q=CMAP.pts;if(!q||q.length<2){if(CMAP.mesh)CMAP.mesh.visible=false;return}
 if(!CMAP.mesh){const t=tutBeam().userData.t.clone();t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;CMAP.tex=t;
  const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}));m.renderOrder=997;m.frustumCulled=false;scene.add(m);CMAP.mesh=m}
 const W=.8,pos=[],uv=[],idx=[],n=q.length,ls=CMAP.ls;
 for(let i=0;i<n;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)];let dx=b.x-a.x,dz=b.z-a.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
  let k=1;if(i>0&&i<n-1){const p=q[i-1],c=q[i+1],ax=q[i].x-p.x,az=q[i].z-p.z,bx=c.x-q[i].x,bz=c.z-q[i].z,la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1,cs=(ax*bx+az*bz)/(la*lb);k=Math.min(1.6,1/Math.max(.62,Math.sqrt((1+cs)/2)))}
  const nx=-dz*W*k,nz=dx*W*k,u=ls[i]/1.6;pos.push(q[i].x+nx,.09,q[i].z+nz,q[i].x-nx,.09,q[i].z-nz);uv.push(u,0,u,1);
  if(i>0){const j=i*2;idx.push(j-2,j-1,j,j-1,j+1,j)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const o=CMAP.mesh.geometry;CMAP.mesh.geometry=g;o.dispose();CMAP.mesh.visible=true}
/* next turn on the route, from the car's position along it */
function cmNext(){const q=CMAP.pts,ls=CMAP.ls;if(!q||q.length<2||typeof dr=='undefined'||!dr)return null;
 let bi=0,bd=1e9;for(let i=0;i<q.length-1;i++){const dx=q[i+1].x-q[i].x,dz=q[i+1].z-q[i].z,L=ls[i+1]-ls[i]||1,t=Math.max(0,Math.min(L,((dr.x-q[i].x)*dx+(dr.z-q[i].z)*dz)/L)),d=Math.hypot(q[i].x+dx/L*t-dr.x,q[i].z+dz/L*t-dr.z);if(d<bd){bd=d;bi=i}}
 const sx=q[bi+1].x-q[bi].x,sz=q[bi+1].z-q[bi].z,sl=Math.hypot(sx,sz)||1,al=ls[bi]+Math.max(0,Math.min(sl,((dr.x-q[bi].x)*sx+(dr.z-q[bi].z)*sz)/sl));
 for(let i=bi+1;i<q.length-1;i++){const ax=q[i].x-q[i-1].x,az=q[i].z-q[i-1].z,bx=q[i+1].x-q[i].x,bz=q[i+1].z-q[i].z,la=Math.hypot(ax,az),lb=Math.hypot(bx,bz);if(la<.01||lb<.01)continue;
  const cs=(ax*bx+az*bz)/(la*lb);if(cs<.8){const r=(bx/lb)*(az/la)-(bz/lb)*(ax/la);return{d:ls[i]-al,turn:r>0?'right':'left',uturn:cs<-.7,rest:CMAP.len-al}}}
 return{d:CMAP.len-al,turn:null,rest:CMAP.len-al}}
let CMHUD=null;
function cmHud(on,txt){if(!CMHUD){CMHUD=document.createElement('div');CMHUD.style.cssText='position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:3;pointer-events:none;background:#0b0f0de0;color:#fff;border:2px solid #3d8bff;border-radius:8px;padding:5px 12px;font:700 13px Silkscreen,monospace;text-shadow:0 1px 2px #000;white-space:nowrap;display:none';document.body.appendChild(CMHUD)}
 CMHUD.style.display=on?'block':'none';if(on&&CMHUD.textContent!==txt)CMHUD.textContent=txt}
/* N while driving: open the map (paused). The previous bigMap only opens from walking, so pose as walking for the call. */
{const b0=bigMap;bigMap=function(){
 if(mode=='drive'&&typeof dr!='undefined'&&dr&&!IN){CMAP.back=1;mode='play';b0.apply(this,arguments);if(!$('bm')){mode='drive';CMAP.back=0;return}
  const bt=$('gdtaxi');if(bt){bt.remove()}/* a taxi would move you out of the car */
  try{CMAP.plan();const c=$('bm');if(c){c.addEventListener('pointerup',()=>setTimeout(()=>{CMAP.plan();mapDraw()},0));mapDraw()}
   const h=$('gdhint');if(h&&!S.gmark)h.textContent=' Tap the map to place a marker. N or Esc goes back to driving.'}catch(e){console.error('cmap',e)}
  return}
 if(CMAP.back&&mode=='menu'&&$('bm')){closeUI();return}/* N again: back to driving */
 CMAP.back=0;return b0.apply(this,arguments)}}
{const c0=closeUI;closeUI=function(){const r=c0.apply(this,arguments);if(CMAP.back){CMAP.back=0;if(typeof dr!='undefined'&&dr){mode='drive';CMAP.lt=0;CMAP.plan();cmRibbon()}}return r}}
/* big map: the route in blue under the pins */
{const d0=mapDraw;mapDraw=function(){d0.apply(this,arguments);try{const c=$('bm'),q=CMAP.pts;if(!c||!CMAP.back||!q||q.length<2||!S.gmark)return;const x=c.getContext('2d'),M=MAPZ;
 x.setTransform(M.R,0,0,M.R,0,0);const tr=()=>{x.beginPath();q.forEach((p,i)=>{const X=mapSX(p.x)*M.z+M.ox,Z=mapSZ(p.z)*M.z+M.oy;i?x.lineTo(X,Z):x.moveTo(X,Z)})};
 x.lineJoin=x.lineCap='round';x.strokeStyle='#0a1b3d';x.lineWidth=7;tr();x.stroke();x.strokeStyle='#4aa3ff';x.lineWidth=4;tr();x.stroke();x.strokeStyle='#d6ecff';x.lineWidth=1.2;tr();x.stroke()}catch(e){}}}
/* minimap: same route, scaled to the minimap (see mmDraw in 16-big-world...js) */
{const m0=mmDraw;mmDraw=function(){m0.apply(this,arguments);try{const q=CMAP.pts;if(mode!='drive'||!q||q.length<2||!S.gmark||IN)return;const x=mm.getContext('2d'),Sc=.9;
 const tr=()=>{x.beginPath();q.forEach((p,i)=>{const X=75+(p.x-P.x)*Sc,Z=75+(p.z-P.z)*Sc;i?x.lineTo(X,Z):x.moveTo(X,Z)})};
 x.save();x.beginPath();x.rect(0,0,150,150);x.clip();x.lineJoin=x.lineCap='round';x.strokeStyle='#0a1b3d';x.lineWidth=5;tr();x.stroke();x.strokeStyle='#4aa3ff';x.lineWidth=3;tr();x.stroke();
 const e=q[q.length-1];x.fillStyle='#3d8bff';x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.arc(75+(e.x-P.x)*Sc,75+(e.z-P.z)*Sc,3.5,0,7);x.fill();x.stroke();x.restore()}catch(e){}}}
/* every frame: re-plan while driving, move the ribbon, HUD chip, arrival */
{const u0=update;update=function(dt){u0.apply(this,arguments);try{
 const drv=mode=='drive'&&typeof dr!='undefined'&&dr&&S.gmark&&!IN;
 if(!drv){if(CMAP.mesh)CMAP.mesh.visible=false;cmHud(false);if(!S.gmark)CMAP.pts=null;return}
 CMAP.lt+=dt;const sig=S.gmark.x+','+S.gmark.z;
 if(sig!==CMAP.sig||(CMAP.lt>.6&&Math.hypot(P.x-CMAP.lx,P.z-CMAP.lz)>2.5)){CMAP.sig=sig;CMAP.lt=0;CMAP.plan();cmRibbon()}
 const q=CMAP.pts;if(!q){if(CMAP.mesh)CMAP.mesh.visible=false;cmHud(false);return}
 if(CMAP.tex)CMAP.tex.offset.x-=dt*1.6;
 if(TUTG&&GDON)TUTG.visible=false;/* the straight guide line gives way to the road route */
 const e=q[q.length-1];if(Math.hypot(P.x-e.x,P.z-e.z)<6&&Math.abs(dr.v)<30){S.gmark=null;CMAP.pts=null;CMAP.sig='';if(CMAP.mesh)CMAP.mesh.visible=false;cmHud(false);try{snd('pop');say('You have arrived.')}catch(_){}return}
 const nx=cmNext();if(nx){const d=Math.max(0,Math.round(nx.d/10)*10),r=nx.rest>=1000?(nx.rest/1000).toFixed(1)+' km':Math.round(nx.rest/10)*10+' m';
  cmHud(true,(nx.turn?(nx.uturn?'Make a U-turn':(nx.turn=='left'?'← Turn left':'Turn right →'))+(d>15?' in '+d+' m':' now'):'Straight on')+' · '+r+' to go')}
}catch(e){console.error('cmap tick',e)}}}
