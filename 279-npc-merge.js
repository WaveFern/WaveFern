/* ===== v57.0.17: merge each pedestrian's boxes (about 40-60 meshes) into a few meshes =====
   buildChar makes every person from dozens of separate boxes, each with its own material, and each box is drawn twice (main + sun shadow pass).
   A busy street therefore cost hundreds of draw calls for people alone. Once a person is first on screen, the plain boxes under each pivot
   (body, each leg, each arm, the head with face and hair) are baked into ONE vertex-coloured mesh per pivot (same SBM material the city tiles use,
   same colours, same normals, so the picture is identical). The pivots stay, so walking, arm swing, head idle and fx still work.
   Only people in the NPC and VPED lists are touched, never the player, followers or photo/shoot characters.
   Add ?nonpcmerge to skip. Test hook: FW_NPCMERGE {merge(group), stats()}. Loads last. */
(function(){
if(typeof THREE=='undefined'||typeof NPC=='undefined'||typeof SBM=='undefined'||/[?&]nonpcmerge/.test(location.search))return;
const MG=window.FW_NPCMERGE={off:false,people:0,before:0,after:0};
const N3=new THREE.Matrix3(),V=new THREE.Vector3();
const plain=o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible||o.children.length||o.userData.keep)return false;
 const m=o.material,g=o.geometry;
 return !!m&&!Array.isArray(m)&&m.isMeshLambertMaterial&&!m.transparent&&m.opacity>=1&&!m.map&&!m.vertexColors&&!m.emissiveMap&&m.emissive.getHex()===0&&m.side===THREE.FrontSide&&!m.wireframe&&!m.alphaTest&&g&&g.attributes.position&&g.attributes.normal};
function bake(p,list){let nv=0,ni=0;list.forEach(o=>{const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),I=new Uint32Array(ni);let v=0,i=0,cs=false,rs=false;
 list.forEach(o=>{o.updateMatrix();const m=o.matrix,g=o.geometry,pa=g.attributes.position,na=g.attributes.normal,c=o.material.color;N3.getNormalMatrix(m);
  for(let k=0;k<pa.count;k++){V.fromBufferAttribute(pa,k).applyMatrix4(m);P[(v+k)*3]=V.x;P[(v+k)*3+1]=V.y;P[(v+k)*3+2]=V.z;V.fromBufferAttribute(na,k).applyMatrix3(N3).normalize();N[(v+k)*3]=V.x;N[(v+k)*3+1]=V.y;N[(v+k)*3+2]=V.z;C[(v+k)*3]=c.r;C[(v+k)*3+1]=c.g;C[(v+k)*3+2]=c.b}
  const ix=g.index;if(ix)for(let k=0;k<ix.count;k++)I[i++]=ix.getX(k)+v;else for(let k=0;k<pa.count;k++)I[i++]=v+k;
  v+=pa.count;cs=cs||o.castShadow;rs=rs||o.receiveShadow});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
 const mm=new THREE.Mesh(g,SBM);mm.castShadow=cs;mm.receiveShadow=rs;mm.userData.keep=1;mm.userData.npcm=1;list.forEach(o=>p.remove(o));p.add(mm);return mm}
MG.merge=function(root){if(!root||root.userData.nm)return 0;root.userData.nm=1;let n0=0,n1=0;const pv=[];root.traverse(o=>{if(o.isGroup||o===root)pv.push(o)});
 pv.forEach(p=>{const l=p.children.filter(plain);if(l.length<3)return;/* a mirrored scale would flip faces: never bake one */
  if(l.some(o=>o.scale.x*o.scale.y*o.scale.z<=0))return;n0+=l.length;n1++;bake(p,l)});MG.people++;MG.before+=n0;MG.after+=n1;return n0-n1};
let k=0;setInterval(()=>{if(MG.off)return;let done=0;for(const L of [NPC,typeof VPED!='undefined'?VPED:[]]){for(let q=0;q<L.length&&done<3;q++){const n=L[q],m=n&&n.m;if(m&&m.visible&&!m.userData.nm&&m.children.length>4){try{MG.merge(m)}catch(e){m.userData.nm=1;console.warn('npc merge',e)}done++}}}},150);
MG.stats=()=>({people:MG.people,meshesBefore:MG.before,meshesAfter:MG.after});
})();
