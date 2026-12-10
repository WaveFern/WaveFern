/* ===== v57.0.19: far-geometry diet (overworld fps) =====
   The camera sees about 46 units, but some static meshes are one huge object (the island shore rings 1600 units wide, the golf estate
   lawn 614 wide, suburb and street strips 200-340 wide). Three can only skip a mesh whole, so every frame the GPU still shaded all
   their vertices (tens of thousands of triangles) while only a few hundred were on screen. This splits each one once into 64-unit
   tiles that share the same material. The tiles become children of the original mesh (identity transform, same space), so anything
   that moves, hides or fades the original (visible, material opacity, group fades) still works, and frustum culling plus
   zone culling drop the tiles you cannot see. Looks are identical. The original keeps an empty geometry (old one in userData.fwGeo).
   Also hides the pier fishing fish (unbounded meshes, ~12,000 triangles) while the player is more than 170 units from the pier.
   Passes run at 20 s, 45 s and 90 s after load (places built later are caught). Test hook: FW_FARSPLIT.stats(). ?nofarsplit skips it. ===== */
(function(){
if(typeof THREE=='undefined'||typeof scene=='undefined'||/[?&]nofarsplit/.test(location.search))return;
const T=64,done=new WeakSet(),st={split:0,tiles:0,fishHidden:0,passMs:0};
const _v=new THREE.Vector3();
function split(m,allowT){
 const g=m.geometry;if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||!g||!g.attributes||!g.attributes.position||done.has(g)||m.userData.fwTile)return;
 const mt=m.material;if(!mt||Array.isArray(mt)||g.groups.length>1)return;
 if(mt.isShaderMaterial||mt.isRawShaderMaterial||m.frustumCulled===false||(mt.transparent&&!allowT))return;
 if(g.morphAttributes&&Object.keys(g.morphAttributes).length)return;
 if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;
 if(!bb||bb.isEmpty()||Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)<T*2||g.attributes.position.count<600)return;
 done.add(g);
 m.updateWorldMatrix(true,false);
 const pos=g.attributes.position,idx=g.index,n=idx?idx.count:pos.count,names=Object.keys(g.attributes),B=new Map(),W=m.matrixWorld;
 const vi=k=>idx?idx.getX(k):k;
 for(let t=0;t<n;t+=3){const a=vi(t),b=vi(t+1),c=vi(t+2);
  _v.set((pos.getX(a)+pos.getX(b)+pos.getX(c))/3,(pos.getY(a)+pos.getY(b)+pos.getY(c))/3,(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3).applyMatrix4(W);
  const key=Math.floor(_v.x/T)+','+Math.floor(_v.z/T);let l=B.get(key);if(!l)B.set(key,l=[]);l.push(a,b,c)}
 if(B.size<2)return;
 B.forEach(l=>{const ng=new THREE.BufferGeometry();
  names.forEach(nm=>{const at=g.attributes[nm],is=at.itemSize,arr=new at.array.constructor(l.length*is);
   for(let i=0;i<l.length;i++){const s=l[i]*is;for(let k=0;k<is;k++)arr[i*is+k]=at.array[s+k]}
   ng.setAttribute(nm,new THREE.BufferAttribute(arr,is,at.normalized))});
  done.add(ng);const t=new THREE.Mesh(ng,mt);t.name=m.name;t.renderOrder=m.renderOrder;t.castShadow=m.castShadow;t.receiveShadow=m.receiveShadow;t.userData.fwTile=1;
  t.matrixAutoUpdate=false;t.updateMatrix();m.add(t);st.tiles++});
 m.userData.fwGeo=g;m.geometry=new THREE.BufferGeometry();m.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(0),3));done.add(m.geometry);st.split++}
let pf0=null;
function fish(){if(!pf0)pf0=scene.getObjectByName('pierFishing');const pf=pf0;if(!pf||typeof P=='undefined')return;
 const far=Math.hypot(P.x-pf.position.x,P.z-pf.position.z)>170;let h=0;
 pf.children.forEach(c=>{if(c.isMesh&&c.userData&&c.userData.fid!=null&&c.frustumCulled===false){if(far!==!!c.userData.fwFar){c.userData.fwFar=far;c.visible=!far}if(far)h++}});st.fishHidden=h}
function pass(){const t0=performance.now();
 const isl=scene.children.find(o=>o.name==='island'&&o.userData&&o.userData.isl);
 if(isl)isl.children.slice().forEach(o=>split(o,true));
 scene.traverse(o=>{if(o.isMesh&&o.parent!==isl)split(o,false)});
 st.passMs+=performance.now()-t0}
const run=()=>{try{pass()}catch(e){try{fwSoftErr(e,'far split')}catch(_){}}};
[20000,45000,90000].forEach(t=>setTimeout(run,t));
setInterval(()=>{try{fish()}catch(e){}},1000);
window.FW_FARSPLIT={stats:()=>Object.assign({},st),pass:run};
})();
