/* ===== furniture batching (frame rate in a furnished home) =====
   Every placed furniture piece (PL, built by mkF in 10-apps-shop-furniture.js) is a Group of 5 to 40 separate box meshes,
   and each box was one draw call in the main view plus one more in the shadow pass. 80 pieces were about 1,300 boxes, so
   ~2,300 of the ~3,000 draw calls a frame, and every draw call also leaves a little garbage behind (frequent GC hitches).
   Here the plain boxes of each piece (opaque, untextured Lambert or Basic colour, no name, no children) are merged into one
   mesh per kind (lit / lit flat / glow), drawn with vertex colours. The original boxes stay in the group, untouched for
   game code (children order, materials, visible), but are taken off every camera layer (layers.mask=0), so they are not
   drawn and rays (seats, plaques) hit the merged mesh, which belongs to the same group.
   A slow check (every 300 ms) rebuilds a piece when one of its boxes changes (material, colour, visible, position, rotation,
   scale, layers); a box that keeps changing (an animated part) is left out of the merge for good. Pieces taken away are
   cleaned up. ?nofbatch turns it off; test hook window.FW_FBATCH (info(), off(), on()). Nothing is saved. */
(function(){
if(typeof THREE=='undefined'||typeof PL=='undefined')return;
let ON=!/[?&]nofbatch\b/.test(location.search);
const DONE=new Set();/* groups that carry a merge */
const mats=k=>{const m=k=='b'?new THREE.MeshBasicMaterial({vertexColors:true}):new THREE.MeshLambertMaterial({vertexColors:true});m.userData.xms=1;/* keep the Christmas snow patch (dev-christmas-v1) off furniture */m.userData.fbatch=1;return m};
const obr=THREE.Object3D.prototype.onBeforeRender,FS=THREE.FrontSide;
const V=new THREE.Vector3(),N3=new THREE.Matrix3(),BX=new THREE.Box3();
function plain(c){
 if(!c.isMesh||c.isInstancedMesh||c.isSkinnedMesh||c.children.length||c.name||c._fbNo||c.visible===false||c.onBeforeRender!==obr)return false;
 if(c.layers.mask!==1||c._ghid)return false;/* on another layer for a reason (122-graphics small-prop hiding (det) owns those: they stay hidden and separate) */
 const m=c.material,g=c.geometry;
 if(!m||Array.isArray(m)||m.map||m.transparent||m.opacity<1||m.vertexColors||m.alphaTest||m.wireframe||m.side!==FS)return false;
 if(m.isMeshLambertMaterial){if(m.emissiveMap||m.emissive&&(m.emissive.r||m.emissive.g||m.emissive.b)||m.lightMap||m.aoMap)return false}
 else if(!m.isMeshBasicMaterial)return false;
 if(!g||!g.isBufferGeometry||!g.attributes.position||!g.attributes.normal||g.morphAttributes&&g.morphAttributes.position)return false;
 return true}
/* what shows of a box, as 23 numbers compared one by one (a weighted sum could cancel out) */
const K=23;
function sigW(c,a,o){const m=c.material,p=c.position,r=c.rotation,q=c.scale,cl=m&&m.color;
 a[o]=m&&m.id||0;a[o+1]=c.geometry&&c.geometry.id||0;a[o+2]=c.visible?1:0;a[o+3]=c.layers.mask;a[o+4]=cl?cl.r:-1;a[o+5]=cl?cl.g:-1;a[o+6]=cl?cl.b:-1;
 a[o+7]=p.x;a[o+8]=p.y;a[o+9]=p.z;a[o+10]=r.x;a[o+11]=r.y;a[o+12]=r.z;a[o+13]=q.x;a[o+14]=q.y;a[o+15]=q.z;a[o+16]=c.parent?c.parent.id:-1;
 const e=m&&m.emissive;a[o+17]=m?m.opacity:1;a[o+18]=m&&m.transparent?1:0;a[o+19]=m&&m.map?m.map.id:0;a[o+20]=m?m.side:0;a[o+21]=e?e.r+e.g*2+e.b*4:0;a[o+22]=m&&m.alphaTest||0}/* any change here makes the box not plain, so the rebuild leaves it separate */
const SC=new Float64Array(K);
function same(c,a,o){sigW(c,SC,0);for(let i=0;i<K;i++)if(SC[i]!==a[o+i])return false;return true}
function sigs(kids){const a=new Float64Array(kids.length*K);kids.forEach((c,i)=>sigW(c,a,i*K));return a}
function unmerge(g){const d=g._fb;if(!d)return;d.meshes.forEach(m=>{if(m.parent)m.parent.remove(m);m.geometry.dispose();m.material.dispose()});
 d.kids.forEach(c=>{if(c._fbHid){if(!c._ghid&&c.layers.mask===0)c.layers.mask=c._fbL;/* a box that 122-graphics hid for detail meanwhile (or another layer someone set) keeps that layer */c._fbHid=0}});g._fb=null;DONE.delete(g)}
function merge(g){
 const kids=g.children.filter(plain);if(kids.length<2)return void(g._fb={meshes:[],kids:[],sig:sigs(kids),all:g.children.slice(),n:g.children.length});
 g.updateMatrixWorld(true);
 const B={l:[],f:[],b:[]};
 kids.forEach(c=>{if(c.matrixAutoUpdate)c.updateMatrix();let k='b';
  if(c.material.isMeshLambertMaterial){/* same 'flat' test as the shadow flags in dev-graphics-v12: pieces lying on the floor only receive shadows */
   const gm=c.geometry;if(!gm.boundingBox)gm.computeBoundingBox();BX.copy(gm.boundingBox).applyMatrix4(c.matrixWorld);k=BX.max.y<.12&&BX.max.y-BX.min.y<.12?'f':'l'}
  B[k].push(c)});
 const meshes=[];
 for(const k of ['l','f','b']){const L=B[k];if(!L.length)continue;let nv=0;L.forEach(c=>nv+=c.geometry.index?c.geometry.index.count:c.geometry.attributes.position.count);
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3);let o=0;
  L.forEach(c=>{const gm=c.geometry,pa=gm.attributes.position,na=gm.attributes.normal,ix=gm.index,cl=c.material.color,M=c.matrix;N3.getNormalMatrix(M);
   const cnt=ix?ix.count:pa.count;for(let i=0;i<cnt;i++){const j=ix?ix.getX(i):i;
    V.fromBufferAttribute(pa,j).applyMatrix4(M);pos[o]=V.x;pos[o+1]=V.y;pos[o+2]=V.z;
    V.fromBufferAttribute(na,j).applyMatrix3(N3).normalize();nor[o]=V.x;nor[o+1]=V.y;nor[o+2]=V.z;
    col[o]=cl.r;col[o+1]=cl.g;col[o+2]=cl.b;o+=3}});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));bg.setAttribute('color',new THREE.BufferAttribute(col,3));
  bg.computeBoundingBox();bg.computeBoundingSphere();
  const mm=new THREE.Mesh(bg,mats(k));mm.name='fbatch';mm.userData.fbatch=k;mm.matrixAutoUpdate=false;/* sits at the group origin */
  meshes.push(mm)}
 g._fb={meshes,kids,sig:null,all:g.children.filter(c=>!c.userData.fbatch),n:g.children.length+meshes.length};DONE.add(g);/* recorded first, so unmerge can always put the boxes back */
 kids.forEach(c=>{c._fbL=c.layers.mask;c._fbHid=1;c.layers.mask=0});/* if 122-graphics later hides a merged box for detail, its layer changes, the piece is rebuilt without it and it stays hidden */
 meshes.forEach(m=>g.add(m));
 g._fb.sig=sigs(kids)}
/* how often each box changed lately: a box that changes 3 times within 10 s is an animated part and stays out of the merge */
function bump(c){const t=performance.now();c._fbT=(c._fbT||[]).filter(x=>t-x<10000);c._fbT.push(t);if(c._fbT.length>=3)c._fbNo=1}
function check(g){const d=g._fb;
 if(!d){merge(g);return}
 if(d.fail)return;/* a piece whose merge threw stays as it was (separate boxes), no retry */
 let bad=false;
 if(g.children.length!==d.n)bad=true;/* something added or removed a child */
 else for(let i=0;i<d.kids.length;i++){const c=d.kids[i];if(c.parent!==g||!same(c,d.sig,i*K)){bump(c);bad=true}}
 if(!bad){/* a box that became plain since (a light turned back on, detail hiding switched off at a higher graphics preset) joins the merge */let n=0;const ch=g.children;for(let i=0;i<ch.length;i++){const c=ch[i];if(!c._fbHid&&!c.userData.fbatch&&plain(c))n++}if(n&&n+d.kids.length>=2)bad=true}
 if(bad){unmerge(g);merge(g)}}
let busy=0;
function tick(){if(busy||!ON||typeof scene=='undefined'||!scene)return;busy=1;
 try{const live=new Set();for(let i=0;i<PL.length;i++){const q=PL[i];if(!q||!q.m||!q.m.isObject3D||!q.m.parent)continue;live.add(q.m);try{check(q.m)}catch(e){try{unmerge(q.m)}catch(_){}q.m._fb={meshes:[],kids:[],sig:null,all:[],n:-1,fail:1};console.warn('furniture batch',q.t,e)}}
  DONE.forEach(g=>{if(!live.has(g))unmerge(g)})}finally{busy=0}}
setInterval(tick,300);
window.FW_FBATCH={tick,
 info(){let groups=0,boxes=0,meshes=0,left=0;PL.forEach(q=>{if(!q.m)return;let n=0;q.m.traverse(o=>{if(o.isMesh&&!o.userData.fbatch&&!o._fbHid&&o.layers.mask)n++});left+=n;const d=q.m._fb;if(d&&d.kids.length){groups++;boxes+=d.kids.length;meshes+=d.meshes.length}});return{on:ON,pieces:PL.length,merged:groups,boxesMerged:boxes,mergedMeshes:meshes,separateMeshes:left}},
 off(){ON=false;[...DONE].forEach(unmerge);PL.forEach(q=>{if(q&&q.m)q.m._fb=null})},
 on(){ON=true;tick()}};
})();
