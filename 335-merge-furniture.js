/* ===== v57: draw-call cut for furniture (global FW_MERGE) =====
   B() makes one Mesh per box, so a sofa was 4 meshes, a bookshelf 100+. Here every furniture piece built by mkF (placed, ghost, previews
   that use mkF) and the dev house trim group get their plain Lambert boxes baked into ONE mesh per material: each box's matrix (position,
   the tiny scale jitter B() adds) is applied to a copy of its geometry and the copies are joined. Looks are identical, draw calls drop.
   Kept as separate meshes: MeshBasic parts ('*' colours: screens, lamp shades, fire; FI.lights recolours them), everything F[t].fx adds
   (animated), nested groups, named or tagged meshes, and the TV types (22f tvApply swaps children[2], the screen).
   The merged mesh is a child of the same piece Group, so q.m, hover boxes, seatH raycasts, settle squash, FI.bounce and the sun-shadow
   flags (dev-graphics-v12 marks new meshes) work as before. Off with window.FW_MERGE=false before load, or ?nomerge. Hook: FW_MERGE_STATS. */
(function(){
 if(window.FW_MERGE===false||/[?&]nomerge\b/.test(location.search))return;
 if(typeof mkF!='function'||typeof F=='undefined'||typeof B!='function'||!window.THREE)return;
 const ST=window.FW_MERGE_STATS={pieces:0,before:0,after:0,groups:0,err:null};
 const tmp=new THREE.Matrix4(),nm=new THREE.Matrix3();
 /* join the boxes of one material into a single indexed BufferGeometry with the matrices baked in */
 function join(ms,vc){
  let nv=0,ni=0;ms.forEach(m=>{const g=m.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),col=vc?new Float32Array(nv*3):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  let vo=0,io=0;const v=new THREE.Vector3();
  ms.forEach(m=>{const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;m.updateMatrix();nm.getNormalMatrix(m.matrix);
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);pos[(vo+i)*3]=v.x;pos[(vo+i)*3+1]=v.y;pos[(vo+i)*3+2]=v.z;
    v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();nor[(vo+i)*3]=v.x;nor[(vo+i)*3+1]=v.y;nor[(vo+i)*3+2]=v.z;
    if(u){uv[(vo+i)*2]=u.getX(i);uv[(vo+i)*2+1]=u.getY(i)}
    if(col){const c=m.material.color;col[(vo+i)*3]=c.r;col[(vo+i)*3+1]=c.g;col[(vo+i)*3+2]=c.b}}
   if(g.index)for(let i=0;i<g.index.count;i++)idx[io++]=g.index.getX(i)+vo;else for(let i=0;i<p.count;i++)idx[io++]=vo+i;
   vo+=p.count});
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(pos,3));o.setAttribute('normal',new THREE.BufferAttribute(nor,3));o.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(col)o.setAttribute('color',new THREE.BufferAttribute(col,3));o.setIndex(new THREE.BufferAttribute(idx,1));
  o.computeBoundingSphere();o.computeBoundingBox();return o}
 /* userData.xl is only the "snow pass has looked at this mesh" mark of dev-christmas-v1: since the Christmas build it was on every box, so nothing merged */
 const free=o=>Object.keys(o.userData).every(k=>k=='xl');
 const ok=o=>o.isMesh&&!o.name&&free(o)&&o.geometry&&o.geometry.isBufferGeometry&&o.geometry.parameters&&o.geometry.attributes.normal&&
  o.material&&!Array.isArray(o.material)&&o.material.isMeshLambertMaterial&&!o.material.transparent&&o.visible&&!o.children.length;
 const VCM=new Map();/* one vertex-colour material per merged piece, so nothing that touches a piece's material can reach another */
 const mkVC=()=>new THREE.MeshLambertMaterial({vertexColors:true});
 /* merge the direct Lambert box children of g into ONE mesh (vertex colours carry each box's colour; a single shared material is kept as is).
    keep: the boxes stay in the group, hidden, and the caller swaps them back (see the house block below); lim: only look at the first lim children */
 function mergeGroup(g,keep,lim){
  const a=[];g.children.forEach((o,i)=>{if((lim==null||i<lim)&&ok(o)&&!(o.userData.mgk))a.push(o)});
  if(a.length<2)return null;
  const one=a.every(o=>o.material===a[0].material),m=new THREE.Mesh(join(a,!one),one?a[0].material:mkVC());m.userData.merged=a.length;
  if(keep)a.forEach(o=>{o.visible=false;o.userData.mgk=1});else a.forEach(o=>g.remove(o));
  g.add(m);return keep?{g,orig:a,m}:a.length-1}
 /* many small unlit boxes that share a few materials (the Christmas garlands and bulbs): one mesh per material, so blinking by material still works */
 function mergeByMaterial(g){const by=new Map();g.children.forEach(o=>{const m=o.material;if(o.isMesh&&!o.name&&free(o)&&o.visible&&!o.children.length&&m&&m.isMeshBasicMaterial&&!m.map&&!m.transparent&&o.geometry.attributes.normal){if(!by.has(m))by.set(m,[]);by.get(m).push(o)}});
  let n=0;by.forEach((a,m)=>{if(a.length<2)return;const x=new THREE.Mesh(join(a,false),m);x.userData.merged=a.length;a.forEach(o=>g.remove(o));g.add(x);n+=a.length-1});return n}
 const NO=/^tv/;
 mkF=function(t){
  const g=new THREE.Group(),f=F[t];f.b.forEach(a=>B(g,...a));
  if(!NO.test(t)){try{const n=g.children.length;ST.before+=n;mergeGroup(g);ST.after+=g.children.length;ST.pieces++}catch(e){ST.err=String(e);console.error('merge furniture',t,e)}}
  if(f.fx)f.fx(g);return g};
 /* devModelsHouse (inside trim) is merged for good. The exterior groups under HX (roof and trim 123, devModelsOutside, devHouseExt) keep their
    boxes hidden next to the merged mesh: dev-house-front copies the front-face boxes onto its see-through wall the first time you walk in
    (it needs the visible originals), and HX is hidden while you are inside or placing furniture, so then the originals are switched on and
    the merged mesh off, decided in a worldTick wrapper with the same test worldTick uses, before it runs. */
 const SW=[];let inside=null;
 const setVis=e=>{e.m.visible=!inside;e.orig.forEach(o=>{o.visible=!!inside})};
 function sweep(){let n=0;
  scene.children.forEach(o=>{if(o.isGroup&&o.name=='devModelsHouse'&&!o.userData.mergedAll){o.userData.mergedAll=1;n+=mergeGroup(o)||0;ST.groups++}});
  scene.children.forEach(o=>{if(o.name=='xmas-cozy-decor'&&!o.userData.mergedAll){o.userData.mergedAll=1;ST.decor=mergeByMaterial(o)}});
  if(typeof HX!='undefined'&&HX.parent){const walk=g=>g.children.forEach(c=>{if(!c.isGroup||c.userData.mergedAll||(window.FW_DOORP||[]).includes(c))return;
    c.userData.mergedAll=1;const e=mergeGroup(c,true);if(e){SW.push(e);setVis(e);ST.outside=(ST.outside||0)+e.orig.length-1}});walk(HX)}
  for(let i=SW.length-1;i>=0;i--)if(!SW[i].g.parent)SW.splice(i,1);
  return n}
 const wt0=window.worldTick;
 if(typeof worldTick=='function')worldTick=function(dt){try{const want=typeof P!='undefined'&&(mode=='build'||(!IN&&P.x>.2&&P.x<15.8&&P.z>-.3-(typeof WGX=='undefined'?0:WGX)&&P.z<12.1));
   if(want!==inside){inside=want;SW.forEach(setVis)}}catch(e){ST.err=String(e)}
  return wt0.apply(this,arguments)};
 let tries=0;const iv=setInterval(()=>{tries++;try{if(!document.getElementById('load')&&typeof HX!='undefined'){sweep()}}catch(e){ST.err=String(e)}if(tries>7200)clearInterval(iv)},1000);
 /* pieces already in the world before this script ran (starter furniture built early) */
 try{if(typeof PL!='undefined')PL.forEach(q=>{if(q.m&&!NO.test(q.t)&&!q.m.userData.mergedAll){q.m.userData.mergedAll=1;mergeGroup(q.m,false,F[q.t]&&F[q.t].b&&F[q.t].b.length)}})}catch(e){ST.err=String(e)}
 window.FW_MERGE=true;
})();
