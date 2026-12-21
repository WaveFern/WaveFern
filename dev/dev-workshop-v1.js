/* WaveFern dev: THE ELF WORKSHOP (Christmas part two). Live in the game (same date gate as Santa's Lodge, FW_LODGE_LIVE). Add ?noworkshop to skip it.
   Loads right after dev-workshop-items-v1.js and before dev-workshop-intro-v1.js (the cutscene that knocks Santa's Lodge down and builds this).

   PLACE     Santa's Lodge spot (centre 95,-27, the meadow south of Central Park). Once the cutscene has played (S.ews.cut) the lodge is retired
             (FW_LODGE.retire) and this timber workshop stands there instead: board-and-batten walls, a green shingle roof with a clock tower,
             two chimneys, a porch with a striped awning and a snowy yard. Walk in through the big doors: the roof lifts and the front and east
             walls drop, like the lodge. Inside: a mezzanine and a raised work platform with elves at work (painting, sanding, hammering, sawing),
             a toy conveyor, a wrapping table, a tree, toy shelves, the Chief Elf's podium and the workbench.
   PIECES    Broken toy pieces (wheel, gear, spring, letter block, robot arm) lie around the map like Santa's treats: green beams, minimap
             dots, walk into one to pick it up, it comes back somewhere else after 150 s. Places saved in S.ews.sp.
   CHIEF     The Chief Elf (bigger than you, a leather apron, a clipboard, a stern moustache) talks through the lodge's talk box
             (FW_LODGE.talkTo, his live face in the portrait). Hand him 5 pieces and he sends you to the workbench.
   BENCH     A 3D drag game in its own overlay (own renderer, pixel scaled): the toy's outline floats over the bench, the 5 parts sit in
             a tray along the bottom; dragging a part lights up its place in the outline; drop it there and it snaps in. When all 5 are in,
             the toy lights up, the Chief Elf walks over and hands you a GREEN present: the lodge's rarity roll (Rare/Exotic/Epic/Legendary,
             62/24/11.5/2.5 %) over the green prizes of dev-workshop-items-v1.js, opened in the advent calendar's present card.
   STATE     S.ews={cut, c (pieces carried), h (handed in, 0..5), n (toys built), sp, cd, pr (green present waiting), tour} (lazy).
   HOOK      window.FW_WORKSHOP (bottom of file); FW_WORKSHOP.kit holds the rigs and models the cutscene uses. */
(function(){
if(!(window.FW_LODGE_LIVE&&window.FW_LODGE_LIVE())||/[?&]noworkshop/.test(location.search))return;
const L=window.FW_LODGE;
if(typeof THREE=='undefined'||!L||!L.root||typeof L.retire!='function'||typeof WORLD=='undefined'||typeof S=='undefined'||typeof renderer=='undefined'||typeof cam=='undefined'||typeof P=='undefined'||typeof petModel!='function'||!window.FW_LODGE_ITEMS||!window.FW_ADVENT)return;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rr=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.floor(Math.random()*a.length)];
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const eob=x=>{const c=1.70158,d=c+1;return 1+d*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const hs=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const softSeen={};const soft=(e,t)=>{if(!softSeen[t]){softSeen[t]=1;console.warn('workshop '+t,e)}};
const safe=(f,t)=>{try{return f()}catch(e){soft(e,t||'x')}};
const sv=()=>{try{autoSave()}catch(e){}};
const mode_=()=>typeof mode!='undefined'?mode:'';
const away=()=>{try{if(window.TRAVEL&&TRAVEL.abroad())return true}catch(e){}try{return !!(window.DCITY&&DCITY.on)}catch(e){return false}};
const LS=(n,...a)=>{try{return !!(window.FW_LSFX&&window.FW_LSFX.cue(n,...a))}catch(e){return false}};

/* ---------- where it stands ---------- */
const LX=L.LX,LZ=L.LZ,HW=12,HD=9,WH=6.2,FL=.36;/* half width, half depth, wall height, floor top */
const inside=(x,z)=>x>LX-HW+.4&&x<LX+HW-.4&&z>LZ-HD+.4&&z<LZ+HD-.4;
const dist=()=>Math.hypot(P.x-LX,P.z-LZ);

/* ---------- saved state (lazy) ---------- */
const st=()=>{let o=S.ews;if(!o||typeof o!='object')o=S.ews={};
 for(const k of['cut','c','h','n','tour','seen'])if(typeof o[k]!='number')o[k]=0;
 if(!o.cd||typeof o.cd!='object')o.cd={};if(!Array.isArray(o.sp))o.sp=[];if(o.pr&&typeof o.pr!='object')o.pr=null;if(!Array.isArray(o.mg))o.mg=[];return o};
const active=()=>{try{return !!st().cut}catch(e){return false}};

/* ---------- vertex-coloured box batches (the lodge's way: one merged mesh per batch) ---------- */
const mkB=()=>({a:[],n:0,stg:0});
function bx(B,w,h,d,c,x,y,z,ry,rx,rz){B.n++;const j=a=>1+(B.n*a%8)*.0004+.0002;B.a.push([w*j(7919),h*j(104729),d*j(1299709),c,x,y,z,ry||0,rx||0,rz||0,B.stg])}
const TPL=new THREE.BoxGeometry(1,1,1),TP=TPL.attributes.position.array,TN=TPL.attributes.normal.array,TI=TPL.index.array;
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3(),_v=new THREE.Vector3(),_nm=new THREE.Matrix3(),_c=new THREE.Color();
/* no flicker: where two boxes of different colours share a face plane facing the same way and overlap, the smaller one is pushed out 8 mm so it always wins */
function fixZ(lists){const F={},Q=.004,HP=Math.PI/2;let n=0;const all=[];
 lists.forEach(L=>L.forEach(o=>{const ry=o[7]||0,rx=o[8]||0,rz=o[9]||0;if(Math.abs(rx)>1e-4||Math.abs(rz)>1e-4)return;const q=ry/HP,qi=Math.round(q);if(Math.abs(q-qi)>1e-4)return;
  const sw=qi%2!==0,w=sw?o[2]:o[0],d=sw?o[0]:o[2];const b={o,sw,lo:[o[4]-w/2,o[5]-o[1]/2,o[6]-d/2],hi:[o[4]+w/2,o[5]+o[1]/2,o[6]+d/2],c:String(o[3])};all.push(b);
  for(let a=0;a<3;a++)for(let sd=0;sd<2;sd++){const v=sd?b.hi[a]:b.lo[a],k=a*2+sd+'|'+Math.round(v/Q);(F[k]||(F[k]=[])).push([b,a,sd,v])}}));
 const seen=new Set();
 for(const k in F){const [as,qs]=k.split('|'),qq=+qs;const near=[F[k],F[as+'|'+(qq+1)]||[]];const A=near[0];
  for(let i=0;i<A.length;i++)for(const B2 of near)for(let j=(B2===A?i+1:0);j<B2.length;j++){const f1=A[i],f2=B2[j];if(f1[0]===f2[0]||Math.abs(f1[3]-f2[3])>=Q)continue;const b1=f1[0],b2=f2[0];if(b1.c===b2.c)continue;
   const a=f1[1],u=(a+1)%3,v=(a+2)%3;const ou=Math.min(b1.hi[u],b2.hi[u])-Math.max(b1.lo[u],b2.lo[u]),ov=Math.min(b1.hi[v],b2.hi[v])-Math.max(b1.lo[v],b2.lo[v]);if(ou<=1e-4||ov<=1e-4)continue;
   const ar1=(b1.hi[u]-b1.lo[u])*(b1.hi[v]-b1.lo[v]),ar2=(b2.hi[u]-b2.lo[u])*(b2.hi[v]-b2.lo[v]),sm2=ar1<=ar2?b1:b2,key=all.indexOf(sm2)+':'+a+':'+f1[2];if(seen.has(key))continue;seen.add(key);
   /* grow the small box along axis a on that side only */
   const o=sm2.o,di=a==1?1:(a==0?(sm2.sw?2:0):(sm2.sw?0:2)),g=.008,sg=f1[2]?1:-1;o[di]+=g;o[4+a]+=sg*g/2;if(f1[2])sm2.hi[a]+=g;else sm2.lo[a]-=g;n++}}
 return n}
function geoOf(list,ox,oy,oz){const N=list.length,pos=new Float32Array(N*72),nor=new Float32Array(N*72),col=new Float32Array(N*72),idx=new Uint32Array(N*36);ox=ox||0;oy=oy||0;oz=oz||0;
 for(let k=0;k<N;k++){const o=list[k];_e.set(o[8],o[7],o[9],'YXZ');_q.setFromEuler(_e);_s.set(o[0],o[1],o[2]);_p.set(o[4]-ox,o[5]-oy,o[6]-oz);_m.compose(_p,_q,_s);_nm.getNormalMatrix(_m);_c.set(String(o[3]).replace('*','').slice(0,7));
  for(let i=0;i<24;i++){_v.set(TP[i*3],TP[i*3+1],TP[i*3+2]).applyMatrix4(_m);const p=(k*24+i)*3;pos[p]=_v.x;pos[p+1]=_v.y;pos[p+2]=_v.z;_v.set(TN[i*3],TN[i*3+1],TN[i*3+2]).applyMatrix3(_nm).normalize();nor[p]=_v.x;nor[p+1]=_v.y;nor[p+2]=_v.z;col[p]=_c.r;col[p+1]=_c.g;col[p+2]=_c.b}
  for(let i=0;i<36;i++)idx[k*36+i]=TI[i]+k*24}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeBoundingSphere();return g}
const lam=()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true});m.userData.xms=1;return m};
const glowMat=()=>{const m=new THREE.MeshBasicMaterial({vertexColors:true});m.userData.xms=1;return m};
const flush=(B,mat)=>new THREE.Mesh(geoOf(B.a),mat);
/* the same boxes cut into pieces of about cs metres, each its own mesh centred on itself (the cutscene builds the workshop out of these) */
function chunks(B,mat,cs){const cells={};B.a.forEach(o=>{const k=o[10]+'|'+Math.floor(o[4]/cs)+'|'+Math.floor(o[5]/cs)+'|'+Math.floor(o[6]/cs);(cells[k]||(cells[k]=[])).push(o)});
 return Object.keys(cells).map(k=>{const L2=cells[k];let x=0,y=0,z=0,y0=1e9;L2.forEach(o=>{x+=o[4];y+=o[5];z+=o[6];y0=Math.min(y0,o[5]-o[1]/2)});x/=L2.length;y/=L2.length;z/=L2.length;
  const m=new THREE.Mesh(geoOf(L2,x,y,z),mat);m.position.set(x,y,z);return{m,x,y,z,y0,stg:L2[0][10],n:L2.length}})}

/* palette: warm timber, green and red trim, gold, snow */
const C={w1:'#a8703e',w2:'#9a6334',w3:'#b57d46',wL:'#c99258',wD:'#5a3418',beam:'#4a2a14',bat:'#7d4c26',in1:'#d4a26a',in2:'#c8955c',in3:'#ddb07a',wain:'#7a4a28',
 stone:'#8e9399',stone2:'#7b8189',stone3:'#a4a9ae',red:'#c0392b',redD:'#8f2420',redL:'#e04b3c',white:'#f6f8fb',snow:'#eef4fa',snowD:'#cfdbe8',ice:'#cfeaff',
 gold:'#e6b422',goldL:'#ffd75e',green:'#2e8b4e',greenD:'#1f6b3a',greenL:'#47b369',sh1:'#2f7d4a',sh2:'#256b3d',sh3:'#36905a',iron:'#33373d',iron2:'#4a4f57',
 cream:'#f1e6c8',navy:'#22345c',blue:'#2f6fb5',pink:'#e84393',purple:'#8e44ad',teal:'#1abc9c',orange:'#e67e22',brick:'#9b4a38',belt:'#2a2d33'};
const WOODS=[C.w1,C.w2,C.w3];

/* =====================================================================================================================
   THE BUILDING (batches: ext = north and west walls, cut = south and east walls (drop when you are inside), roof (lifts away),
   inn = floor and everything inside, glow / glowC = lit panes, yard = ground outside). B.stg tags the build order for the cutscene:
   0 ground and floor, 1 walls, 2 inside, 3 roof, 4 tower and chimneys, 5 trim, sign and lights, 6 yard props.
   ===================================================================================================================== */
const B={ext:mkB(),cut:mkB(),roof:mkB(),inn:mkB(),glow:mkB(),glowC:mkB(),glowR:mkB(),yard:mkB()};
const X=(k,...a)=>bx(B[k],...a);
const stage=n=>{for(const k in B)B[k].stg=n};
function put(k,axis,fixed,a,y,c,len,h,thick,col){if(axis=='x')X(k,len,h,thick,col,a,y,fixed+c);else X(k,thick,h,len,col,fixed+c,y,a)}
/* a wall piece: thick core, panelled inside (wainscot, rail, planks), outside stone footing, vertical boards with battens, a timber band */
function slab(k,axis,fixed,a0,a1,y0,y1,out){
 const len=a1-a0,h=y1-y0,am=(a0+a1)/2,ym=(y0+y1)/2;if(len<.05||h<.05)return;
 put(k,axis,fixed,am,ym,0,len,h,.34,C.w2);
 /* inside */
 const lo=Math.min(y1,1.15);if(y0<1.15){put(k,axis,fixed,am,(y0+lo)/2,-out*.19,len,lo-y0,.05,C.wain);for(let a=a0+.4;a<a1-.1;a+=.8)put(k,axis,fixed,a,(y0+lo)/2,-out*.215,.06,lo-y0-.1,.03,C.wD)}
 if(y0<1.2&&y1>1.1)put(k,axis,fixed,am,1.17,-out*.2,len,.1,.1,C.bat);
 if(y1>1.22){const b0=Math.max(y0,1.22),rows=Math.max(1,Math.round((y1-b0)/.42)),rh=(y1-b0)/rows;for(let r=0;r<rows;r++)put(k,axis,fixed,am,b0+rh*(r+.5),-out*.185,len,rh-.03,.04,[C.in1,C.in2,C.in3][(r+Math.round(a0))%3+0<0?0:((r+Math.abs(Math.round(a0)))%3)])}
 /* outside: stone footing, then boards */
 const base=Math.max(y0,0);if(y0<.6){const top=Math.min(y1,.6);put(k,axis,fixed,am,(base+top)/2,out*.2,len,top-base,.12,C.stone);
  for(let a=a0+.35;a<a1-.2;a+=.9)put(k,axis,fixed,a,(base+top)/2,out*.27,.5,top-base-.08,.04,(Math.floor(a*3)%2)?C.stone2:C.stone3)}
 const b1=Math.max(y0,.6);if(y1>.62){const n=Math.max(1,Math.round(len/.55)),bw=len/n;
  for(let i=0;i<n;i++){const a=a0+bw*(i+.5);put(k,axis,fixed,a,(b1+y1)/2,out*.19,bw-.03,y1-b1,.04,WOODS[(i*7+Math.round(fixed*3))%3]);if(i)put(k,axis,fixed,a0+bw*i,(b1+y1)/2,out*.22,.07,y1-b1,.05,C.bat)}
  [2.6,4.6].forEach(yb=>{if(yb>b1+.1&&yb<y1-.1)put(k,axis,fixed,am,yb,out*.24,len,.2,.08,C.beam)})}}
function wallRun(k,axis,fixed,a0,a1,out,holes){const hs2=holes.slice().sort((p,q)=>p.a0-q.a0);let a=a0;
 hs2.forEach(h=>{slab(k,axis,fixed,a,h.a0,0,WH,out);if(h.y0>0)slab(k,axis,fixed,h.a0,h.a1,0,h.y0,out);slab(k,axis,fixed,h.a0,h.a1,h.y1,WH,out);a=h.a1});slab(k,axis,fixed,a,a1,0,WH,out)}
/* a tall window with a stepped arch, glowing panes, a cross of mullions, green shutters and a snowy flower box */
function windowAt(k,gk,axis,fixed,a,y0,y1,w,out){const h=y1-y0,ym=(y0+y1)/2;
 put(k,axis,fixed,a,y0-.1,out*.3,w+.5,.2,.3,C.white);
 [-1,1].forEach(s=>put(k,axis,fixed,a+s*(w/2+.1),ym+.1,out*.28,.2,h+.2,.26,C.white));
 put(k,axis,fixed,a,y1+.12,out*.3,w+.5,.2,.28,C.white);put(k,axis,fixed,a,y1+.32,out*.3,w*.7,.2,.26,C.white);put(k,axis,fixed,a,y1+.5,out*.3,w*.36,.18,.24,C.white);
 put(gk,axis,fixed,a,ym,out*.06,w,h,.1,'#ffe3a0');put(gk,axis,fixed,a,y1+.25,out*.06,w*.62,.3,.1,'#ffd27a');
 put(k,axis,fixed,a,ym,out*.14,.09,h,.08,C.white);put(k,axis,fixed,a,ym+h*.12,out*.14,w,.09,.08,C.white);
 [-1,1].forEach(s=>put(k,axis,fixed,a+s*w*.36,ym+.1,-out*.02,w*.22,h*.84,.1,s<0?C.red:C.redD));
 [-1,1].forEach(s=>{put(k,axis,fixed,a+s*(w/2+.55),ym,out*.34,.64,h+.2,.1,C.green);for(let i=-2;i<=2;i++)put(k,axis,fixed,a+s*(w/2+.55),ym+i*(h+.2)/5.4,out*.4,.5,.06,.05,C.greenD);put(k,axis,fixed,a+s*(w/2+.55),ym+h*.32,out*.42,.14,.14,.05,C.gold)});
 put(k,axis,fixed,a,y0-.42,out*.5,w+.6,.34,.38,C.wain);put(k,axis,fixed,a,y0-.2,out*.5,w+.5,.1,.46,C.snow);
 for(let i=0;i<5;i++){const p=a-w/2+.1+i*(w-.2)/4;put(k,axis,fixed,p,y0-.08,out*.5,.3,.26,.3,i%2?C.green:C.greenD);put(k,axis,fixed,p+.05,y0+.08,out*.58,.09,.09,.09,C.redL)}
 put(k,axis,fixed,a,y1+.64,out*.32,w*.4,.08,.34,C.snow)}

const WIN_S=[-8.4,-4.8,4.8,8.4],WIN_E=[-4.4,0,4.4],WIN_N=[-9.6,9.6],DOORW=1.9,DOORH=4.3;
function buildShell(){
 stage(0);
 /* ground: a snowy yard, a stone plinth, the plank floor */
 X('yard',HW*2+16,.12,HD*2+18,C.snow,0,.02,2);X('yard',HW*2+12,.1,HD*2+20,C.snow,0,.03,5);
 for(let i=0;i<30;i++){const a=i*2.1+.4,x=Math.cos(a)*(19+Math.sin(i*5)*2.2),z=Math.sin(a)*(15+Math.cos(i*3)*2)+3;X('yard',2.4+Math.sin(i)*.8,.26+Math.abs(Math.cos(i*2))*.2,2.1+Math.cos(i)*.7,i%3?C.snow:C.snowD,x,.12,z,i*.7)}
 X('inn',HW*2+1.2,.3,HD*2+1.2,C.stone2,0,.1,0);X('inn',HW*2+.6,.12,HD*2+.6,C.stone3,0,.28,0);
 for(let z=-HD+.5;z<HD-.3;z+=.5)for(let s=0;s<3;s++){const xs=-HW+.5+s*7.7+((Math.floor(z*2)%2+2)%2)*.6;X('inn',7.6,.04,.47,['#b57d46','#a9703d','#bf8850','#ad7441'][(((Math.floor(z*2)+s*3)%4)+4)%4],xs+3.8-.3,FL-.02,z)}
 stage(1);
 wallRun('ext','x',-HD,-HW,HW,-1,WIN_N.map(a=>({a0:a-1.1,a1:a+1.1,y0:2.2,y1:4.4})));
 wallRun('ext','z',-HW,-HD,HD,-1,[{a0:-5.2,a1:-3,y0:2.2,y1:4.4},{a0:3,a1:5.2,y0:2.2,y1:4.4}]);
 const sw=WIN_S.map(a=>({a0:a-1.15,a1:a+1.15,y0:1.5,y1:3.7}));
 wallRun('cut','x',HD,-HW,HW,1,[{a0:-DOORW,a1:DOORW,y0:0,y1:DOORH}].concat(sw));
 wallRun('cut','z',HW,-HD,HD,1,WIN_E.map(a=>({a0:a-1.15,a1:a+1.15,y0:1.5,y1:3.7})));
 sw.forEach(h=>windowAt('cut','glowC','x',HD,(h.a0+h.a1)/2,1.5,3.7,2.3,1));
 WIN_E.forEach(a=>windowAt('cut','glowC','z',HW,a,1.5,3.7,2.3,1));
 WIN_N.forEach(a=>windowAt('ext','glow','x',-HD,a,2.2,4.4,2.2,-1));[-4.1,4.1].forEach(a=>windowAt('ext','glow','z',-HW,a,2.2,4.4,2.2,-1));
 /* the door: a stepped arch, two green plank doors swung open, gold hinges, a wreath on each */
 [[0,DOORH+.15,DOORW*2+.6],[0,DOORH+.4,DOORW*2],[0,DOORH+.62,DOORW*1.3]].forEach(([a,y,w])=>X('cut',w,.26,.5,C.beam,a,y,HD+.05));
 [-1,1].forEach(s=>{X('cut',.34,DOORH+.3,.52,C.beam,s*(DOORW+.12),DOORH/2,HD+.05);
  const dx=s*(DOORW+.28);for(let i=0;i<4;i++)X('cut',.12,DOORH-.1,.44,i%2?C.green:C.greenD,dx,DOORH/2,HD+.36+i*.44);
  X('cut',.16,.14,1.8,C.gold,dx+s*.02,.8,HD+1.0);X('cut',.16,.14,1.8,C.gold,dx+s*.02,DOORH-.8,HD+1.0);X('cut',.16,.5,.5,C.wD,dx+s*.06,DOORH*.55,HD+1.3);
  for(let i=0;i<10;i++){const q=i/10*Math.PI*2;X('cut',.16,.2,.2,i%2?C.green:C.greenD,dx+s*.12,DOORH*.66+Math.sin(q)*.4,HD+1.0+Math.cos(q)*.4)}X('cut',.18,.16,.26,C.red,dx+s*.14,DOORH*.66-.4,HD+1.0)});
 X('cut',DOORW*2+.4,.16,.6,C.stone3,0,.08,HD+.1);
 /* corner posts with gold caps, candy-cane wraps at the foot */
 [[-HW,-HD,'ext'],[HW,-HD,'ext'],[-HW,HD,'cut'],[HW,HD,'cut']].forEach(([x,z,k])=>{X(k,.7,WH+.3,.7,C.beam,x,WH/2+.1,z);X(k,.86,.24,.86,C.gold,x,WH+.32,z);for(let i=0;i<6;i++)X(k,.76,.2,.76,i%2?C.white:C.red,x,.7+i*.2,z)});
 /* the sign above the door */
 stage(5);
 X('cut',7.6,1.7,.2,C.beam,0,5.2,HD+.28);X('cut',7.3,1.42,.12,C.greenD,0,5.2,HD+.38);
 for(let i=0;i<14;i++){const a=-3.4+i*(6.8/13);X('cut',.3,.3,.3,i%2?C.green:C.greenD,a,6.1,HD+.4);if(i%3==1)X('cut',.12,.12,.12,C.redL,a+.08,6.14,HD+.56)}
 /* collision: walls with the door gap, the open door leaves */
 solid(-HW-.4,-HD-.4,HW+.4,-HD+.4);solid(-HW-.4,-HD-.4,-HW+.4,HD+.4);solid(HW-.4,-HD-.4,HW+.4,HD+.4);solid(-HW-.4,HD-.4,-DOORW,HD+.4);solid(DOORW,HD-.4,HW+.4,HD+.4);
 [-1,1].forEach(s=>solid(s*(DOORW+.28)-.15,HD,s*(DOORW+.28)+.15,HD+1.9))}

/* ---------- roof: green shingles, snow cap, icicles, gable ends with round windows, beams inside, a clock tower, two chimneys ---------- */
const RUN=HD+1.4,RISE=5.2,TH=Math.atan2(RISE,RUN),RL=Math.hypot(RUN,RISE),RIDGE=WH+RISE,RW=HW*2+2.4;
const CLOCK=[0,HD-1.4];/* tower centre x,z */
function buildRoof(){
 stage(3);
 [1,-1].forEach(s=>{const rows=11;
  for(let i=0;i<rows;i++){const f=(i+.5)/rows,z=s*RUN*(1-f),y=WH+RISE*f+.05,col=[C.sh1,C.sh2,C.sh3][(i+(s>0?0:1))%3];
   X('roof',RW,.16,RL/rows+.06,col,0,y,z,0,s*TH);
   /* scalloped tabs on the bottom edge of each row */
   const zt=s*RUN*(1-i/rows)-s*.04,yt=WH+RISE*i/rows+.12;for(let a=-RW/2+.35;a<RW/2;a+=.7)X('roof',.56,.08,.22,i%2?C.sh2:C.sh1,a+(i%2)*.35,yt,zt,0,s*TH)}
  /* snow: a thick cap at the ridge and drifts lower down */
  X('roof',RW+.2,.3,1.6,C.snow,0,RIDGE-.45+.15,s*.75,0,s*TH);X('roof',RW,.2,1.2,C.snowD,0,RIDGE-1.1,s*1.6,0,s*TH);
  for(let i=0;i<9;i++){const a=-RW/2+1.4+i*2.8+hs(i+s*9)*.8,f=.18+hs(i*3+s)*.35;X('roof',1.4+hs(i)*1.6,.14,.9,C.snow,a,WH+RISE*f+.2,s*RUN*(1-f),0,s*TH)}
  /* fascia: green board with a red stripe; icicles hang below */
  X('roof',RW+.1,.34,.18,C.greenD,0,WH-.06,s*(RUN+.06));X('roof',RW+.12,.1,.2,C.red,0,WH+.06,s*(RUN+.08));
  for(let a=-RW/2+.3;a<RW/2;a+=.42){const L2=.18+hs(a*7+s)*.5;X('roof',.1,L2,.1,C.ice,a,WH-.2-L2/2,s*(RUN+.04))}});
 X('roof',RW+.3,.34,.5,C.beam,0,RIDGE+.08,0);X('roof',RW+.32,.12,.56,C.gold,0,RIDGE+.28,0);
 /* gable ends (east and west): boards stepping in, a round lit window, a carved green bargeboard */
 [-1,1].forEach(s=>{const x=s*(HW+.02),n=10;for(let i=0;i<n;i++){const f=i/n,w=2*RUN*(1-f)-.2,y=WH+RISE*(f+.5/n);X('roof',.3,RISE/n+.02,w,WOODS[i%3],x,y,0)}
  for(let i=0;i<8;i++){const q=i/8*Math.PI*2;X('roof',.36,.36,.36,C.white,x+s*.05,WH+2.2+Math.sin(q)*.9,Math.cos(q)*.9)}X('glowR',.3,1.5,1.5,'#ffe3a0',x+s*.04,WH+2.2,0);X('roof',.34,1.6,.12,C.white,x+s*.06,WH+2.2,0);X('roof',.34,.12,1.6,C.white,x+s*.06,WH+2.2,0);
  [1,-1].forEach(t=>{for(let i=0;i<10;i++){const f=(i+.5)/10;X('roof',.34,.4,RL/10,C.greenD,x+s*.1,WH+RISE*f,t*RUN*(1-f)+t*.1,0,t*TH)}})});
 /* inside: tie beams and posts (they lift away with the roof) */
 for(let i=0;i<5;i++){const x=-9.6+i*4.8;X('roof',.42,.42,HD*2-.4,C.beam,x,WH-.3,0);X('roof',.3,2.6,.3,C.beam,x,WH+1.1,0);
  [1,-1].forEach(t=>X('roof',.3,.3,RUN*1.2,C.beam,x,WH+1.6,t*RUN*.42,0,t*TH))}
 /* string of bulbs along both eaves */
 stage(5);
 for(let s of[1,-1])for(let a=-RW/2+.4,i=0;a<RW/2;a+=.62,i++){const y=WH-.42-Math.sin(((a+RW/2)%3.1)/3.1*Math.PI)*.32;bulbs[i%4].push([a,y,s*(RUN+.12)])}
 /* clock tower over the door: timber and plaster, a lit clock face on three sides, a bell in the arches, a spire with a star */
 stage(4);const[cx,cz]=CLOCK,TW=3.2,T0=WH-.4,T1=RIDGE+2.4;
 X('roof',TW,T1-T0,TW,C.cream,cx,(T0+T1)/2,cz);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>X('roof',.34,T1-T0+.1,.34,C.beam,cx+a*TW/2,(T0+T1)/2,cz+b*TW/2));
 [T0+.9,T1-2.2,T1].forEach(y=>X('roof',TW+.3,.24,TW+.3,C.beam,cx,y,cz));
 [[0,1],[1,0],[-1,0]].forEach(([a,b])=>{X('roof',a?.14:2.2,2.2,a?2.2:.14,C.gold,cx+a*(TW/2+.06),T1-3.4,cz+b*(TW/2+.06));X('glowR',a?.1:1.9,1.9,a?1.9:.1,'#fff4d6',cx+a*(TW/2+.1),T1-3.4,cz+b*(TW/2+.1))});
 /* bell arches */
 [[0,1],[0,-1],[1,0],[-1,0]].forEach(([a,b])=>{X('roof',a?.1:1.6,1.3,a?1.6:.1,'#2a1a10',cx+a*(TW/2+.02),T1-1.1,cz+b*(TW/2+.02));X('roof',a?.12:1.9,.24,a?1.9:.12,C.white,cx+a*(TW/2+.05),T1-.35,cz+b*(TW/2+.05))});
 X('roof',.8,.7,.8,C.gold,cx,T1-1.2,cz);X('roof',.5,.3,.5,C.gold,cx,T1-.75,cz);
 for(let i=0;i<7;i++){const w=TW+.6-i*.55;X('roof',Math.max(.2,w),.5,Math.max(.2,w),i%2?C.sh2:C.sh1,cx,T1+.35+i*.5,cz)}
 X('roof',.2,1.2,.2,C.gold,cx,T1+4.2,cz);X('glowR',.9,.22,.22,'#ffe066',cx,T1+4.9,cz);X('glowR',.22,.9,.22,'#ffe066',cx,T1+4.9,cz);X('glowR',.4,.4,.4,'#fff6c8',cx,T1+4.9,cz);
 /* chimneys on the back slope */
 [-7,7].forEach((x,i)=>{const z=-4.2,y0=WH+RISE*(1-4.2/RUN)-.6,y1=RIDGE+1.8;X('roof',1.5,y1-y0,1.5,i?C.brick:C.stone,x,(y0+y1)/2,z);for(let y=y0+.3;y<y1;y+=.4)X('roof',1.54,.05,1.54,i?'#7f3a2c':C.stone2,x,y,z);
  X('roof',1.8,.24,1.8,C.stone3,x,y1+.1,z);X('roof',1.7,.2,1.7,C.snow,x,y1+.3,z);X('roof',.9,.1,.9,'#1a1a1a',x,y1+.42,z)})}
const bulbs=[[],[],[],[]];

/* ---------- inside ---------- */
const MEZ={x0:-HW+.2,x1:-8.2,z0:-HD+.2,z1:4.8,y:3.0},PLAT={x0:-5.6,x1:-1.4,z0:-1,z1:3.4,y:1.2},POD={x:1.5,z:-6.8,y:.78},BENCH={x:6.4,z:-7.65,y:1.02},WRAP={x:8.2,z:.9},TREE={x:9.3,z:6.1},
 SHELF={x0:-6.9,x1:-1.5,z:-8.45,y:5.25},CONV={x:-7.15,z0:-7.4,z1:4.4,y:.95};
function pine(k,x,z,s,lit){s=s||1;X(k,.6*s,1.2*s,.6*s,C.wD,x,.6*s,z);for(let i=0;i<5;i++){const w=(3.4-i*.62)*s,y=(1.1+i*.95)*s;X(k,w,.9*s,w,i%2?C.green:C.greenD,x,y+.45*s,z);X(k,w*.82,.2*s,w*.82,C.snow,x,y+.95*s,z)}X(k,.5*s,.7*s,.5*s,C.green,x,6.1*s,z);X(k,.3*s,.3*s,.3*s,C.snow,x,6.5*s,z)
 if(lit)for(let i=0;i<14;i++){const a=i*2.3,y=(1.3+i*.3)*s,r=(1.6-i*.09)*s;bulbs[i%4].push([x+Math.cos(a)*r,y,z+Math.sin(a)*r])}}
function gift(k,w,h,d,c,r,x,y,z,ry){X(k,w,h,d,c,x,y+h/2,z,ry);X(k,w+.02,h+.01,.08,r,x,y+h/2,z,ry);X(k,.08,h+.01,d+.02,r,x,y+h/2,z,ry);X(k,.22,.1,.22,r,x,y+h+.05,z,ry)}
function buildInside(){
 stage(2);
 /* rug runner from the door to the podium */
 X('inn',2.2,.03,13.4,C.redD,POD.x*.5,FL+.01,1.4);X('inn',1.9,.035,13.1,C.red,POD.x*.5,FL+.015,1.4);for(let z=-5;z<8;z+=.9)X('inn',.18,.04,.18,C.gold,POD.x*.5,FL+.02,z);
 /* mezzanine on the west wall: deck, joists, posts, candy-cane balusters, a ladder */
 const{x0,x1,z0,z1,y}=MEZ;X('inn',x1-x0,.26,z1-z0,C.w2,(x0+x1)/2,y-.13,(z0+z1)/2);for(let z=z0+.3;z<z1;z+=.5)X('inn',x1-x0-.1,.04,.46,(Math.round(z*2)%2)?C.wL:C.w3,(x0+x1)/2,y+.01,z);
 X('inn',.3,.34,z1-z0,C.beam,x1-.15,y-.3,(z0+z1)/2);for(let z=z0+.6;z<z1;z+=3.1){X('inn',.3,y-FL,.3,C.beam,x1-.2,(y+FL)/2,z);X('inn',.5,.12,.5,C.gold,x1-.2,FL+.06,z)}
 X('inn',.16,.12,z1-z0,C.greenD,x1-.08,y+1.05,(z0+z1)/2);for(let z=z0+.3;z<z1-.2;z+=.42)for(let j=0;j<4;j++)X('inn',.08,.25,.08,j%2?C.white:C.red,x1-.08,y+.13+j*.25,z);
 for(let i=0;i<Math.floor((y-FL)/.42);i++)X('inn',.08,.08,1.0,C.wL,x1+.3,FL+.3+i*.42,z1+.55);[-1,1].forEach(s=>X('inn',.12,y+1-FL,.12,C.wD,x1+.3,(y+1+FL)/2,z1+.55+s*.5));
 /* up there: paint pots, a rocking horse being painted, a toy train being sanded, sawdust */
 X('inn',1.2,.75,.9,C.w3,-10.6,y+.37,-5.6);[[-11.2,'#e74c3c'],[-10.9,'#3498db'],[-10.6,'#f1c40f'],[-10.3,'#2ecc71']].forEach(([px,c],i)=>{X('inn',.22,.24,.22,'#d0d4da',px,y+.87,-5.9);X('inn',.18,.04,.18,c,px,y+1.0,-5.9)});
 rockHorse('inn',-10.4,y,-4.4,1.1);trainToy('inn',-10.4,y+.8,.9,1);X('inn',1.4,.8,.8,C.w1,-10.4,y+.4,.9);
 for(let i=0;i<12;i++)X('inn',.06,.02,.06,'#e8c690',-10+hs(i)*1.6,y+.03,.2+hs(i+5)*1.5);
 /* conveyor belt under the mezzanine edge: frame, belt, rollers, side rails, a chute at the top end and a basket at the bottom end */
 const{x,z0:c0,z1:c1,y:cy}=CONV;X('inn',1.0,.12,c1-c0,C.belt,x,cy,(c0+c1)/2);X('inn',1.12,.16,c1-c0,C.iron2,x,cy-.12,(c0+c1)/2);
 [-1,1].forEach(s=>{X('inn',.08,.18,c1-c0,C.gold,x+s*.56,cy+.08,(c0+c1)/2)});for(let z=c0+.4;z<c1;z+=1.6)[-1,1].forEach(s=>X('inn',.12,cy-FL,.12,C.iron,x+s*.44,(cy+FL)/2,z));
 for(let z=c0+.2;z<c1;z+=.4)X('inn',1.04,.06,.06,'#5a5f66',x,cy-.07,z);
 X('inn',1.4,1.6,1.2,C.red,x,cy+.8,c0-.4);X('inn',1.0,.6,.2,'#1a1a1a',x,cy+.4,c0+.2);X('inn',1.5,.2,1.3,C.gold,x,cy+1.65,c0-.4);
 X('inn',1.5,.9,1.5,C.wL,x,FL+.45,c1+1.1);X('inn',1.3,.1,1.3,C.wD,x,FL+.86,c1+1.1);for(let i=0;i<5;i++)X('inn',.3,.3,.3,pk([C.red,C.blue,C.green,C.gold,C.pink]),x-.4+hs(i)*.8,FL+.95,c1+.7+hs(i+3)*.8);
 /* raised work platform with steps, a railing and the giant wooden reindeer the elves are building */
 const p=PLAT;X('inn',p.x1-p.x0,.24,p.z1-p.z0,C.w1,(p.x0+p.x1)/2,p.y-.12,(p.z0+p.z1)/2);for(let zz=p.z0+.25;zz<p.z1;zz+=.5)X('inn',p.x1-p.x0-.1,.04,.46,(Math.round(zz*2)%2)?C.w3:C.wL,(p.x0+p.x1)/2,p.y+.01,zz);
 [[p.x0+.2,p.z0+.2],[p.x1-.2,p.z0+.2],[p.x0+.2,p.z1-.2],[p.x1-.2,p.z1-.2]].forEach(([a,b])=>X('inn',.26,p.y-FL,.26,C.beam,a,(p.y+FL)/2,b));
 for(let i=0;i<3;i++)X('inn',1.6,.12,.4,C.w3,p.x1-1.1,FL+.2+i*.3,p.z1+.25+(2-i)*.38);
 X('inn',.12,.1,p.z1-p.z0,C.greenD,p.x0+.06,p.y+1.0,(p.z0+p.z1)/2);for(let zz=p.z0+.2;zz<p.z1;zz+=.45)for(let j=0;j<4;j++)X('inn',.07,.24,.07,j%2?C.white:C.red,p.x0+.06,p.y+.12+j*.24,zz);
 bigDeer('inn',-3.3,p.y,.6);X('inn',.2,.6,1.2,C.wD,-4.9,p.y+.3,2.2);X('inn',.2,.6,1.2,C.wD,-4.1,p.y+.3,2.2);X('inn',1.4,.1,.3,C.wL,-4.5,p.y+.65,2.2);
 X('inn',.7,.36,.36,C.red,-2.0,p.y+.18,2.8);X('inn',.72,.08,.38,C.gold,-2.0,p.y+.38,2.8);
 /* the Chief Elf's podium: a dais with steps, a lectern with the Nice List, flags, a big banner on the wall */
 X('inn',3.8,POD.y-FL,2.8,C.wD,POD.x,(POD.y+FL)/2,POD.z);X('inn',3.6,.06,2.6,C.redD,POD.x,POD.y+.02,POD.z);X('inn',3.9,.1,2.9,C.gold,POD.x,POD.y-.02,POD.z);
 for(let i=0;i<2;i++)X('inn',2.2,.14,.4,C.w3,POD.x,FL+.14+i*.2,POD.z+1.6+(1-i)*.36);
 X('inn',1.3,1.1,.7,C.w2,POD.x-1.0,POD.y+.55,POD.z+.6);X('inn',1.5,.12,.9,C.wD,POD.x-1.0,POD.y+1.13,POD.z+.6,0,-.3);X('inn',.6,.06,.7,C.cream,POD.x-1.32,POD.y+1.22,POD.z+.6,0,-.3,.1);X('inn',.6,.06,.7,C.cream,POD.x-.68,POD.y+1.22,POD.z+.6,0,-.3,-.1);
 X('inn',.04,.4,.04,C.white,POD.x-.5,POD.y+1.4,POD.z+.4,0,0,.4);X('inn',.12,.18,.12,C.cream,POD.x-1.7,POD.y+1.25,POD.z+.4);X('glow',.06,.12,.06,'#ffb938',POD.x-1.7,POD.y+1.4,POD.z+.4);
 [-1,1].forEach(s=>{const fx=POD.x+s*2.3;X('inn',.1,3.2,.1,C.gold,fx,FL+1.6,POD.z-.6);X('inn',.04,1.3,1.0,s<0?C.red:C.green,fx,FL+2.6,POD.z-.1);X('inn',.2,.2,.2,C.gold,fx,FL+3.25,POD.z-.6)});
 /* wall clock and stockings over the podium */
 for(let i=0;i<8;i++){const q=i/8*Math.PI*2;X('ext',.3,.3,.14,C.gold,POD.x+Math.cos(q)*.75,4.9+Math.sin(q)*.75,-HD+.3)}X('glow',1.2,1.2,.08,'#fff6dc',POD.x,4.9,-HD+.26);X('ext',.06,.5,.06,'#1a1a1a',POD.x,5.1,-HD+.36);X('ext',.4,.06,.06,'#1a1a1a',POD.x+.18,4.9,-HD+.36);
 for(let i=0;i<5;i++){const sx=POD.x-2+i*1.0;X('ext',.34,.55,.12,i%2?C.green:C.red,sx,3.55,-HD+.32);X('ext',.38,.14,.14,C.white,sx,3.85,-HD+.32);X('ext',.28,.2,.14,i%2?C.green:C.red,sx+.1,3.25,-HD+.32)}
 /* floor-standing toy shelves on the north wall */
 X('inn',5.2,2.8,.8,C.w2,-5,FL+1.4,-HD+.62);for(let i=0;i<4;i++)X('inn',5.0,.08,.76,C.wL,-5,FL+.2+i*.75,-HD+.66);
 for(let r=0;r<3;r++)for(let i=0;i<7;i++){const tx=-7.2+i*.72,ty=FL+.28+r*.75,c=[C.red,C.blue,C.green,C.gold,C.pink,C.purple,C.orange][(i+r*3)%7];
  const kind=(i*3+r)%4;if(kind==0){X('inn',.42,.42,.42,c,tx,ty+.21,-HD+.7);X('inn',.2,.2,.02,C.white,tx,ty+.21,-HD+.92)}
  else if(kind==1){X('inn',.36,.36,.3,'#a0673a',tx,ty+.18,-HD+.7);X('inn',.26,.26,.24,'#a0673a',tx,ty+.48,-HD+.7);X('inn',.08,.08,.06,'#a0673a',tx-.1,ty+.62,-HD+.7);X('inn',.08,.08,.06,'#a0673a',tx+.1,ty+.62,-HD+.7);X('inn',.04,.04,.02,'#1a1a1a',tx-.05,ty+.5,-HD+.83);X('inn',.04,.04,.02,'#1a1a1a',tx+.05,ty+.5,-HD+.83);X('inn',.2,.08,.06,C.red,tx,ty+.36,-HD+.84)}
  else if(kind==2){X('inn',.5,.16,.3,c,tx,ty+.14,-HD+.7);X('inn',.28,.14,.26,c,tx-.04,ty+.29,-HD+.7);[-1,1].forEach(s=>X('inn',.1,.12,.12,'#1a1a1a',tx+s*.16,ty+.06,-HD+.86))}
  else{X('inn',.36,.3,.36,c,tx,ty+.15,-HD+.7);X('inn',.38,.05,.38,C.white,tx,ty+.31,-HD+.7);X('inn',.38,.05,.38,C.white,tx,ty+.02,-HD+.7)}}
 /* the high shelf near the roof, dressed for Christmas (the elf on the shelf sits here in the cutscene) */
 const sh=SHELF;X('ext',sh.x1-sh.x0,.14,.7,C.wD,(sh.x0+sh.x1)/2,sh.y,sh.z);X('ext',sh.x1-sh.x0+.1,.06,.74,C.gold,(sh.x0+sh.x1)/2,sh.y+.09,sh.z);
 [sh.x0+.5,sh.x1-.5].forEach(bx2=>{X('ext',.14,.6,.5,C.wD,bx2,sh.y-.35,sh.z-.05,0,0,0);X('ext',.12,.12,.4,C.gold,bx2,sh.y-.65,sh.z-.1)});
 for(let i=0;i<18;i++){const a=sh.x0+.15+i*(sh.x1-sh.x0-.3)/17;X('ext',.28,.26,.26,i%2?C.green:C.greenD,a,sh.y-.16-Math.sin(i/17*Math.PI*3)*.12,sh.z+.36);if(i%3==0)X('glow',.1,.12,.1,['#ff4b4b','#ffd23f','#46e083','#5fb4ff'][i%4],a,sh.y-.3-Math.sin(i/17*Math.PI*3)*.12,sh.z+.46)}
 const sy=sh.y+.07;
 /* on it: a snow globe, candles, a little tree, a nutcracker, baubles, a gift */
 X('ext',.5,.12,.5,C.wD,-6.3,sy+.06,sh.z);for(let i=0;i<10;i++){const q=i/10*Math.PI*2;X('ext',.12,.36,.12,'#cfeaff',-6.3+Math.cos(q)*.2,sy+.32,sh.z+Math.sin(q)*.2)}X('ext',.24,.24,.24,C.green,-6.3,sy+.28,sh.z);X('ext',.42,.06,.42,'#e8f6ff',-6.3,sy+.52,sh.z);
 [-5.6,-5.35,-5.1].forEach((cx,i)=>{const h=.3+(i%2)*.16;X('ext',.12,h,.12,C.cream,cx,sy+h/2,sh.z+.05);X('glow',.06,.1,.06,'#ffb938',cx,sy+h+.06,sh.z+.05)});
 X('ext',.12,.2,.12,C.wD,-2.3,sy+.1,sh.z);[.5,.38,.26].forEach((w,i)=>X('ext',w,.22,w,i%2?C.green:C.greenD,-2.3,sy+.3+i*.2,sh.z));X('glow',.1,.1,.1,'#ffe066',-2.3,sy+.94,sh.z);
 X('ext',.22,.3,.18,'#1a2a6c',-1.85,sy+.15,sh.z);X('ext',.24,.34,.2,C.red,-1.85,sy+.47,sh.z);X('ext',.18,.18,.16,'#f4c8a6',-1.85,sy+.73,sh.z);X('ext',.2,.26,.18,'#1a1a1a',-1.85,sy+.94,sh.z);
 [[-4.15,C.red],[-3.9,C.gold],[-4.4,C.blue]].forEach(([bx2,c])=>{X('ext',.18,.18,.18,c,bx2,sy+.09,sh.z+.1);X('ext',.06,.05,.06,C.gold,bx2,sy+.2,sh.z+.1)});
 gift('ext',.34,.26,.34,C.green,C.red,-4.9,sy,sh.z);
 /* the workbench (where you build toys): top, legs, vice, a pegboard of tools, a lamp, parts in tubs */
 const b2=BENCH;X('inn',2.9,.12,1.2,C.wL,b2.x,b2.y,b2.z);X('inn',2.95,.06,1.25,C.wD,b2.x,b2.y-.08,b2.z);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>X('inn',.14,b2.y-FL,.14,C.wD,b2.x+a*1.3,(b2.y+FL)/2,b2.z+c*.48));
 X('inn',2.7,.06,1.0,C.w2,b2.x,FL+.3,b2.z);X('inn',.3,.24,.3,C.iron,b2.x+1.1,b2.y+.18,b2.z+.4);X('inn',.12,.06,.4,C.iron2,b2.x+1.1,b2.y+.18,b2.z+.62);
 X('ext',3.0,1.8,.08,'#c8a070',b2.x,b2.y+1.3,-HD+.24);for(let i=0;i<9;i++)for(let j=0;j<5;j++)X('ext',.04,.04,.03,'#7a5a3a',b2.x-1.3+i*.32,b2.y+.55+j*.36,-HD+.29);
 [[-1.1,'#c0392b'],[-.7,'#2f6fb5'],[-.3,'#e6b422'],[.2,'#5a5f66'],[.6,'#5a5f66'],[1.0,'#2e8b4e']].forEach(([dx,c],i)=>{X('ext',.06,.5,.04,'#5a5f66',b2.x+dx,b2.y+1.35,-HD+.31);X('ext',.12,.22,.06,c,b2.x+dx,b2.y+1.1,-HD+.32)});
 X('ext',.5,.12,.08,'#5a5f66',b2.x+.8,b2.y+1.7,-HD+.31);
 X('inn',.08,.7,.08,C.iron,b2.x-1.2,b2.y+.4,b2.z-.3);X('inn',.5,.16,.3,C.green,b2.x-1.0,b2.y+.78,b2.z-.2,0,.3);X('glow',.36,.04,.2,'#fff1b8',b2.x-.98,b2.y+.68,b2.z-.15);
 [[-.4,C.red],[.1,C.blue],[.6,C.gold]].forEach(([dx,c])=>{X('inn',.36,.22,.3,c,b2.x+dx,b2.y+.17,b2.z-.35);X('inn',.3,.06,.24,'#5a5f66',b2.x+dx,b2.y+.3,b2.z-.35)});
 /* iron stove in the corner with a pipe to the roof */
 X('inn',1.1,.16,1.1,C.iron,10.4,FL+.08,-7.6);X('inn',.9,1.0,.9,'#26292e',10.4,FL+.66,-7.6);X('inn',1.0,.12,1.0,C.iron2,10.4,FL+1.2,-7.6);X('glow',.5,.34,.04,'#ff8a2a',10.4,FL+.6,-7.13);
 X('inn',.3,WH-1.3,.3,'#26292e',10.4,FL+1.2+(WH-1.3)/2,-7.6);for(let i=0;i<3;i++)X('inn',.36,.06,.36,C.iron2,10.4,FL+2+i*1.4,-7.6);
 /* wrapping table: paper rolls, ribbon spools, a stack of wrapped gifts */
 const w2=WRAP;X('inn',2.6,.1,1.3,C.w3,w2.x,1.0,w2.z);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>X('inn',.12,1-FL,.12,C.wD,w2.x+a*1.2,(1+FL)/2,w2.z+c*.55));
 [[C.red,C.white],[C.green,C.gold],[C.blue,C.white]].forEach(([c1,c2],i)=>{for(let j=0;j<6;j++)X('inn',.2,.2,.16,j%2?c1:c2,w2.x-1.0+i*.3,1.15,w2.z-.35+j*.14)});
 [[.3,C.red],[.6,C.gold],[.9,C.green]].forEach(([dx,c])=>{X('inn',.2,.12,.2,c,w2.x+dx,1.11,w2.z+.4);X('inn',.08,.14,.08,'#d0d4da',w2.x+dx,1.12,w2.z+.4)});
 gift('inn',.5,.34,.5,C.purple,C.gold,w2.x+.7,1.05,w2.z-.3,.2);gift('inn',.36,.28,.36,C.teal,C.white,w2.x+.75,1.39,w2.z-.3,.6);
 X('inn',1.2,.02,.9,'#f2d0d0',w2.x-.15,1.06,w2.z+.05);for(let i=0;i<5;i++)X('inn',.18,.021,.9,C.red,w2.x-.6+i*.24,1.065,w2.z+.05);
 /* the tree in the south-east corner, a star on top, presents underneath */
 const t=TREE;X('inn',.5,.7,.5,C.wD,t.x,FL+.35,t.z);X('inn',1.0,.4,1.0,C.red,t.x,FL+.2,t.z);X('inn',1.05,.1,1.05,C.gold,t.x,FL+.4,t.z);
 for(let i=0;i<7;i++){const w=3.2-i*.42,yy=FL+.8+i*.62;X('inn',w,.62,w,i%2?C.green:C.greenD,t.x,yy+.31,t.z);X('inn',w*.86,.1,w*.86,'#3aa060',t.x,yy+.6,t.z);
  for(let j=0;j<6;j++){const q=j/6*Math.PI*2+i;X('inn',.18,.18,.18,[C.red,C.gold,C.blue,'#e8e8f0',C.pink][(i+j)%5],t.x+Math.cos(q)*w*.5,yy+.18,t.z+Math.sin(q)*w*.5)}}
 for(let i=0;i<26;i++){const a=i*1.1,yy=FL+.9+i*.15,r=1.55-i*.055;bulbs[i%4].push([t.x+Math.cos(a)*r,yy,t.z+Math.sin(a)*r])}
 X('glow',.7,.18,.18,'#ffe066',t.x,FL+5.4,t.z);X('glow',.18,.7,.18,'#ffe066',t.x,FL+5.4,t.z);X('glow',.18,.18,.7,'#ffe066',t.x,FL+5.4,t.z);
 [[-1,.8,C.red,C.gold],[.9,1.0,C.blue,C.white],[-.2,-1.2,C.green,C.red],[1.2,-.6,C.gold,C.green],[-1.3,-.5,C.purple,C.white]].forEach(([dx,dz,c,r],i)=>gift('inn',.6-i*.05,.4+(i%2)*.15,.6-i*.05,c,r,t.x+dx,FL,t.z+dz,i*.4));
 /* garlands along the north and west walls, with bulbs */
 for(let i=0;i<40;i++){const a=-HW+.6+i*.58,yy=4.95-Math.sin((i%10)/10*Math.PI)*.35;X('ext',.34,.3,.3,i%2?C.green:C.greenD,a,yy,-HD+.36);if(i%2==0)bulbs[(i/2)%4].push([a,yy-.2,-HD+.5])}
 /* a sack corner by the door, crates of parts */
 [[-9.6,7.4],[-10.6,6.6],[-9.9,5.9]].forEach(([a,b],i)=>{X('inn',.9,.9,.9,C.wL,a,FL+.45,b,i*.3);X('inn',.92,.08,.92,C.wD,a,FL+.6,b,i*.3)});
 stage(1);
 /* collisions inside */
 solid(-HW,MEZ.z0,x1+.4,MEZ.z1);solid(CONV.x-.7,CONV.z0-1.1,CONV.x+.7,CONV.z1+1.9);solid(p.x0,p.z0,p.x1,p.z1);solid(POD.x-1.9,POD.z-1.4,POD.x+1.9,POD.z+1.0);
 solid(b2.x-1.5,b2.z-.6,b2.x+1.5,b2.z+.62);solid(w2.x-1.3,w2.z-.65,w2.x+1.3,w2.z+.65);solid(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5);solid(9.8,-8.4,11.2,-6.8);solid(-6.9,-HD,-2.4,-HD+1.1)}
/* toys built out of boxes for the shelves and platforms */
function rockHorse(k,x,y,z,s){const D='#a0673a',Lc='#ecdcc0';for(let i=0;i<7;i++){const a=(i-3)/3*.6;X(k,.06*s,.06*s,.24*s,C.red,x-.22*s,y+.06*s+(1-Math.cos(a))*.7*s,z+Math.sin(a)*.7*s);X(k,.06*s,.06*s,.24*s,C.red,x+.22*s,y+.06*s+(1-Math.cos(a))*.7*s,z+Math.sin(a)*.7*s)}
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>X(k,.06*s,.32*s,.06*s,C.gold,x+a*.22*s,y+.26*s,z+b*.26*s));X(k,.34*s,.28*s,.7*s,D,x,y+.56*s,z);X(k,.36*s,.08*s,.28*s,C.red,x,y+.74*s,z);X(k,.18*s,.34*s,.18*s,D,x,y+.84*s,z+.3*s);X(k,.2*s,.18*s,.3*s,D,x,y+1.02*s,z+.42*s);X(k,.06*s,.06*s,.04*s,'#ff2a2a',x,y+1.0*s,z+.58*s);X(k,.06*s,.24*s,.18*s,'#3a2a1a',x,y+.94*s,z+.22*s)}
function trainToy(k,x,y,z,s){X(k,.5*s,.12*s,1.0*s,'#1d1d22',x,y+.1*s,z);X(k,.4*s,.36*s,.5*s,C.red,x,y+.34*s,z+.18*s);X(k,.44*s,.48*s,.38*s,C.red,x,y+.42*s,z-.24*s);X(k,.5*s,.08*s,.46*s,'#1d1d22',x,y+.7*s,z-.24*s);X(k,.12*s,.24*s,.12*s,'#1d1d22',x,y+.62*s,z+.32*s);X(k,.38*s,.06*s,.06*s,C.gold,x,y+.2*s,z+.47*s);[-1,1].forEach(a=>[-.3,0,.3].forEach(b=>X(k,.06*s,.18*s,.18*s,C.gold,x+a*.27*s,y+.1*s,z+b*s)))}
function bigDeer(k,x,y,z){/* the half-built giant reindeer: frame of planks, a painted head, antlers waiting on the floor */
 const D='#b07a48',Dd='#8a5a32';[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>X(k,.16,1.1,.16,Dd,x+a*.36,y+.55,z+b*.7));X(k,.9,.5,1.8,D,x,y+1.35,z);for(let i=0;i<4;i++)X(k,.94,.06,.08,Dd,x,y+1.35,z-.6+i*.4);
 X(k,.36,.8,.36,D,x,y+1.9,z+.8,0,-.35);X(k,.42,.42,.62,D,x,y+2.35,z+1.15);X(k,.16,.14,.08,'#e03030',x,y+2.3,z+1.48);X(k,.08,.08,.04,'#1a1a1a',x-.12,y+2.45,z+1.36);X(k,.08,.08,.04,'#1a1a1a',x+.12,y+2.45,z+1.36);
 X(k,.08,.6,.08,C.gold,x-.14,y+2.7,z+1.05,0,0,.3);X(k,.08,.6,.08,C.gold,x+.14,y+2.7,z+1.05,0,0,-.3);X(k,.5,.06,.06,C.gold,x,y+2.95,z+1.05);
 X(k,.2,.1,.5,C.red,x,y+1.65,z-.2);X(k,.14,.28,.14,D,x,y+1.5,z-1.0,0,.6);
 /* scaffold beside it */
 X(k,.08,2.2,.08,C.iron2,x+1.0,y+1.1,z-.9);X(k,.08,2.2,.08,C.iron2,x+1.0,y+1.1,z+.9);X(k,.08,.08,1.8,C.iron2,x+1.0,y+2.0,z)}

/* ---------- porch and yard ---------- */
function buildYard(){
 stage(5);
 /* porch deck, steps, a striped awning on candy-cane posts, lanterns */
 X('cut',12.4,.28,3.8,C.w2,0,.14,HD+1.9);for(let zz=HD+.2;zz<HD+3.8;zz+=.48)X('cut',12.2,.04,.44,(Math.round(zz*2)%2)?C.w3:C.wL,0,.3,zz);
 for(let i=0;i<2;i++)X('cut',4.2,.1,.4,C.stone3,0,.08+i*.1,HD+4.2-i*.32);
 [-6,6].forEach(px=>{for(let i=0;i<14;i++)X('cut',.24,.28,.24,i%2?C.white:C.red,px,.42+i*.28,HD+3.6);X('cut',.36,.16,.36,C.gold,px,4.36,HD+3.6)});
 for(let i=0;i<13;i++){const a=-6.2+i*(12.4/12);for(let j=0;j<5;j++){const f=j/5,zz=HD+.3+f*3.6,yy=5.2-f*.9;X('cut',12.4/12+.02,.12,.8,i%2?C.white:C.red,a,yy,zz+.36,0,.25)}X('cut',12.4/12,.36,.12,i%2?C.white:C.red,a,4.22,HD+4.15)}
 for(let i=0;i<26;i++){const a=-6.2+i*.5;X('cut',.14,.18,.08,i%2?C.white:C.red,a,4.0,HD+4.2)}
 [-4.2,4.2].forEach(lx=>{X('cut',.06,.5,.06,C.iron,lx,3.75,HD+3.4);X('cut',.36,.5,.36,C.iron,lx,3.3,HD+3.4);X('glowC',.26,.36,.26,'#ffd27a',lx,3.3,HD+3.4);X('cut',.42,.08,.42,C.iron,lx,3.58,HD+3.4)});
 stage(6);
 /* stone path to the gate, a fence of pickets with a gate arch */
 for(let i=0;i<6;i++)X('yard',2.6,.12,1.4,i%2?C.stone2:C.stone3,0,.06,HD+5.2+i*1.8);
 const FZ=HD+15;for(const s of[-1,1]){for(let a=2.6;a<HW+4;a+=.5)X('yard',.16,1.0,.12,C.wL,s*a,.5,FZ);X('yard',HW+1.4,.12,.1,C.w2,s*(2.6+(HW+1.4)/2),.8,FZ+.06);X('yard',HW+1.4,.12,.1,C.w2,s*(2.6+(HW+1.4)/2),.35,FZ+.06);
  for(let i=0;i<10;i++)X('yard',.24,.32,.24,i%2?C.white:C.red,s*2.3,.16+i*.32,FZ)}
 for(let i=0;i<9;i++){const q=i/8*Math.PI;X('yard',.4,.3,.24,i%2?C.green:C.greenD,Math.cos(q)*2.3,3.2+Math.sin(q)*1.0,FZ)}X('yard',3.4,.6,.1,C.greenD,0,3.6,FZ+.12);
 /* nutcracker soldiers on guard either side of the steps */
 [-3,3].forEach(nx=>{const z=HD+4.6;X('yard',.9,.2,.9,C.gold,nx,.1,z);X('yard',.22,.9,.26,'#1a2a6c',nx-.14,.65,z);X('yard',.22,.9,.26,'#1a2a6c',nx+.14,.65,z);X('yard',.26,.14,.36,'#1a1a1a',nx-.14,.27,z+.05);X('yard',.26,.14,.36,'#1a1a1a',nx+.14,.27,z+.05);
  X('yard',.66,.9,.46,C.red,nx,1.55,z);X('yard',.68,.1,.48,C.gold,nx,1.15,z);X('yard',.08,.8,.02,C.white,nx-.14,1.58,z+.24);X('yard',.08,.8,.02,C.white,nx+.14,1.58,z+.24);
  X('yard',.42,.44,.4,'#f4c8a6',nx,2.24,z);X('yard',.44,.14,.08,C.white,nx,2.08,z+.2);X('yard',.08,.08,.03,'#1a1a1a',nx-.1,2.32,z+.21);X('yard',.08,.08,.03,'#1a1a1a',nx+.1,2.32,z+.21);X('yard',.1,.06,.03,'#e88a8a',nx-.16,2.18,z+.21);X('yard',.1,.06,.03,'#e88a8a',nx+.16,2.18,z+.21);
  X('yard',.48,.62,.46,'#1a1a1a',nx,2.78,z);X('yard',.5,.08,.48,C.gold,nx,2.48,z);X('yard',.12,.2,.12,C.red,nx,3.2,z);
  [-1,1].forEach(s=>{X('yard',.16,.8,.2,C.red,nx+s*.42,1.55,z);X('yard',.18,.18,.18,C.white,nx+s*.42,1.12,z+.04)});X('yard',.1,1.8,.1,'#d9b27a',nx+(nx<0?-.5:.5),1.6,z+.15)});
 /* pines with lights in the corners of the yard */
 pine('yard',-HW-4,-HD+1,1.05,1);pine('yard',HW+4,-HD+2,1.15,1);pine('yard',-HW-4.6,HD+6,.95,1);pine('yard',HW+4.4,HD+8,1.0,1);
 /* candy-cane lamp posts along the path */
 [[-2,HD+8],[2,HD+11.5]].forEach(([lx,lz])=>{for(let i=0;i<12;i++)X('yard',.18,.3,.18,i%2?C.white:C.red,lx,.15+i*.3,lz);X('yard',.5,.12,.18,C.red,lx+(lx<0?.2:-.2),3.65,lz);X('yard',.34,.4,.34,C.iron,lx+(lx<0?.42:-.42),3.38,lz);X('glow',.24,.3,.24,'#ffe9a8',lx+(lx<0?.42:-.42),3.32,lz)});
 /* stacks of presents, crates of toy parts, a sled full of toys */
 gift('yard',1.0,.7,1.0,C.red,C.gold,-8.5,0,HD+3.4,.3);gift('yard',.7,.5,.7,C.blue,C.white,-8.3,.7,HD+3.4,.7);gift('yard',.8,.6,.8,C.green,C.red,-9.6,0,HD+4.2,1.1);
 [[9,HD+3.4],[10.2,HD+3.8],[9.6,HD+4.6]].forEach(([a,b],i)=>{X('yard',.9,.8,.9,C.wL,a,.4+(i==2?.8:0),b,i*.4);X('yard',.94,.08,.94,C.wD,a,.6+(i==2?.8:0),b,i*.4);X('yard',.3,.3,.06,C.red,a,.5+(i==2?.8:0),b+.46,i*.4)});
 const sx=-8,sz=HD+8.5;X('yard',1.6,.1,3,C.gold,sx-.55,.1,sz);X('yard',.1,.1,3,C.gold,sx+.55,.1,sz);X('yard',1.5,.6,2.4,C.red,sx,.6,sz);X('yard',1.6,.12,2.5,C.gold,sx,.93,sz);X('yard',1.5,.8,.2,C.red,sx,1.1,sz-1.1);
 for(let i=0;i<6;i++)gift('yard',.4,.3,.4,[C.green,C.blue,C.gold,C.pink,C.purple,C.teal][i],C.white,sx-.4+(i%2)*.7,1.0+Math.floor(i/4)*.3,sz-.6+(i%3)*.6,i*.5);
 stage(5)}

/* ---------- collisions are only switched on while the workshop stands ---------- */
const SOL=[];function solid(x0,z0,x1,z1){SOL.push([LX+Math.min(x0,x1),LZ+Math.min(z0,z1),LX+Math.max(x0,x1),LZ+Math.max(z0,z1)])}
buildShell();buildRoof();buildInside();buildYard();

/* ---------- painted signs: the shop sign, the clock face, the Nice List banner ---------- */
const FONT="'Silkscreen','Courier New',monospace";
function canvasTex(w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;return t}
function flat(tex,w,h,x,y,z,ry,basic){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic?new THREE.MeshBasicMaterial({map:tex,transparent:true}):new THREE.MeshLambertMaterial({map:tex,transparent:true}));m.position.set(x,y,z);m.rotation.y=ry||0;m.material.userData.xms=1;return m}
const signTex=canvasTex(384,72,(c,w,h)=>{c.fillStyle='#1f6b3a';c.fillRect(0,0,w,h);c.fillStyle='#2e8b4e';for(let i=0;i<w;i+=24)c.fillRect(i,0,12,h);c.fillStyle='#e6b422';c.fillRect(0,0,w,5);c.fillRect(0,h-5,w,5);c.fillRect(0,0,5,h);c.fillRect(w-5,0,5,h);
 c.font='bold 38px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#0008';c.fillText('ELF WORKSHOP',w/2+3,h/2+4);c.fillStyle='#ffd75e';c.fillText('ELF WORKSHOP',w/2,h/2+1);
 [[18,h/2],[w-18,h/2]].forEach(([x,y])=>{c.fillStyle='#e04b3c';c.fillRect(x-4,y-4,8,8);c.fillStyle='#fff6c8';c.fillRect(x-2,y-6,3,3)})});
const clockTex=canvasTex(64,64,(c,w,h)=>{c.fillStyle='#fff4d6';c.fillRect(0,0,w,h);c.strokeStyle='#5a3418';c.lineWidth=4;c.beginPath();c.arc(32,32,27,0,6.283);c.stroke();c.fillStyle='#3a2410';for(let i=0;i<12;i++){const a=i/12*6.283;c.fillRect(32+Math.cos(a)*22-2,32+Math.sin(a)*22-2,4,4)}c.fillStyle='#c0392b';c.fillRect(30,12,4,22);c.fillRect(30,30,16,4)});
const listTex=canvasTex(128,192,(c,w,h)=>{c.fillStyle='#f6ecd2';c.fillRect(8,10,w-16,h-20);c.fillStyle='#d8c7a0';c.fillRect(8,10,w-16,6);c.fillRect(8,h-16,w-16,6);c.fillStyle='#8f2420';c.fillRect(0,0,w,12);c.fillRect(0,h-12,w,12);
 c.font='bold 17px '+FONT;c.textAlign='center';c.fillStyle='#c0392b';c.fillText('NICE',w/2,40);c.fillText('LIST',w/2,58);c.fillStyle='#5a4630';for(let i=0;i<9;i++){c.fillRect(20,74+i*11,58+((i*37)%30),4);c.fillStyle=i%3?'#2e8b4e':'#5a4630';c.fillRect(100,72+i*11,8,8);c.fillStyle='#5a4630'}});

/* ---------- the world group ---------- */
const root=new THREE.Group();root.name='elfWorkshop';root.position.set(LX,0,LZ);root.visible=false;WORLD.add(root);
const stat=new THREE.Group(),cutG=new THREE.Group(),roofG=new THREE.Group(),dynG=new THREE.Group();root.add(stat,dynG);stat.add(cutG,roofG);
const MAT={ext:lam(),cut:lam(),roof:lam(),inn:lam(),yard:lam(),glow:glowMat(),glowC:glowMat(),glowR:glowMat()};
const roofMat=MAT.roof;roofMat.transparent=true;MAT.glowR.transparent=true;
window.FW_WS_FIXZ=fixZ(Object.keys(B).map(k=>B[k].a));
const M={};for(const k of Object.keys(B)){if(B[k].a.length)M[k]=flush(B[k],MAT[k])}
stat.add(M.ext,M.inn,M.yard,M.glow);cutG.add(M.cut,M.glowC);roofG.add(M.roof,M.glowR);
cutG.add(flat(signTex,7.0,1.3,0,5.2,HD+.45,0,true));
[[0,1,0],[1,0,Math.PI/2],[-1,0,-Math.PI/2]].forEach(([a,b,ry])=>roofG.add(flat(clockTex,1.8,1.8,CLOCK[0]+a*(1.6+.19),RIDGE+2.4-3.4,CLOCK[1]+b*(1.6+.19),ry,true)));
stat.add(flat(listTex,2.2,3.3,POD.x,3.0,-HD+.27,0));
/* twinkling bulbs (four colours chasing), drawn as four merged meshes */
const BULBC=['#ff4b4b','#ffd23f','#46e083','#5fb4ff'],BULBM=BULBC.map(c=>{const m=new THREE.MeshBasicMaterial({color:c,transparent:true});m.userData.xms=1;return m});
{const sets=bulbs.map(()=>({a:[],n:0,stg:5}));bulbs.forEach((L2,i)=>L2.forEach(([x,y,z])=>bx(sets[i],.18,.22,.18,'#fff',x,y,z)));
 sets.forEach((b,i)=>{if(!b.a.length)return;/* bulbs above the walls go with the roof, the rest stay */const hi={a:b.a.filter(o=>o[5]>WH-1.2&&Math.abs(o[4])<HW+2&&Math.abs(o[6])>HD),n:0},lo={a:b.a.filter(o=>!(o[5]>WH-1.2&&Math.abs(o[4])<HW+2&&Math.abs(o[6])>HD)),n:0};
  if(hi.a.length)roofG.add(new THREE.Mesh(geoOf(hi.a),BULBM[i]));if(lo.a.length)stat.add(new THREE.Mesh(geoOf(lo.a),BULBM[i]))})}
/* warm light inside, the stove's glow */
const LAMP=new THREE.PointLight(0xffc27a,0,30,1.6);LAMP.position.set(LX,4.4,LZ-1);scene.add(LAMP);
const STOVE=new THREE.PointLight(0xff8a3a,0,9,1.8);STOVE.position.set(LX+10.4,1.2,LZ-6.8);scene.add(STOVE);

/* ---------- switching between the lodge and the workshop ---------- */
let ON=false;
function setOn(on){on=!!on;if(on===ON)return;ON=on;root.visible=on;safe(()=>L.retire(on),'retire');
 safe(()=>SOL.forEach(q=>{const i=cols.indexOf(q);if(on&&i<0)cols.push(q);else if(!on&&i>=0)cols.splice(i,1)}),'cols');
 if(!on){LAMP.intensity=STOVE.intensity=0;hud.style.display='none'}
 safe(()=>{const p=POIS.find(q=>q[2]=="Santa's Lodge"||q[2]=='Elf Workshop');if(p)p[2]=on?'Elf Workshop':"Santa's Lodge";if(p)p[3]=on?'#2ecc71':'#e74c3c'},'poi');
 safe(()=>santaHome(on),'santa');safe(()=>{if(on)spawnPieces();else{PCS.children.slice().forEach(o=>PCS.remove(o));ACTIVE=[]}},'pieces')}

/* ---------- walking in: roof lifts, front and east walls drop, light comes up ---------- */
let inK=0,wasIn=false,GREET=-1e9,CLK=0,smokeT=0;
const nightF=()=>{const t=S.t||0;return t<240?0:t<300?(t-240)/60*.5:t<330?.5+(t-300)/30*.4:.9};
function stepPlace(dt){const d=dist();if(d>90){LAMP.intensity=STOVE.intensity=0;return false}
 const m=mode_(),here=(m=='play'||m=='menu')&&inside(P.x,P.z)&&!away()&&!FILM.on;
 inK+=((here?1:0)-inK)*(1-Math.exp(-dt*(here?5:7)));if(Math.abs(inK-(here?1:0))<.003)inK=here?1:0;
 const k=FILM.on?0:inK,ro=1-sm(.05,.8,k);roofMat.opacity=ro;MAT.glowR.opacity=ro;roofG.visible=ro>.02;roofG.position.y=sm(0,1,k)*1.4;
 cutG.scale.y=lerp(1,.16,sm(.1,.95,k));
 if(here&&!wasIn){if(CLK-GREET>60){GREET=CLK;chiefGreet()}safe(()=>sdHit(1047,.9,.1,[[1,1,1],[2.7,.25,.4],[5.1,.1,.2]],{rev:.4,jit:0}),'bell');safe(()=>sdHit(1319,.8,.08,[[1,1,1],[2.7,.25,.4]],{del:.12,rev:.4,jit:0}),'bell2')}
 wasIn=here;
 const fl=.85+Math.sin(CLK*11)*.08+Math.sin(CLK*23+1)*.07,nk=nightF();
 LAMP.intensity=(.25+nk*.8)*(.3+k*.9)*(d<70?1:0);STOVE.intensity=(.4+nk*.6)*fl*(.4+k*.6)*(d<50?1:0);LAMP.visible=STOVE.visible=true;
 BULBM.forEach((mt,i)=>{const q=.55+.45*Math.sin(CLK*2.6+i*1.6);mt.color.set(BULBC[i]).multiplyScalar(.5+q*.6);mt.opacity=i<9?1:1});
 smokeT-=dt;if(smokeT<0&&d<70){smokeT=.5;[-7,7].forEach(x=>emit(x,RIDGE+2.4,-4.2,1,{colors:['#f0f3f7','#dde3ea','#c9d1da'],speed:.15,up:.5,grav:-.3,life:4.5,size:.7,fade:.25,floor:-9,spread:.4}))}
 return true}
const viewWant=()=>{const m=mode_();if(!ON||!(m=='play'||m=='menu'))return 0;if(HAND.on)return 8.6;if(inK>.5)return 13.5;return 0};
{const v0=window.VIEWX;window.VIEWX=function(){const r=safe(viewWant,'view');if(r)return r;return typeof v0=='function'?v0():0}}
/* the floor is solid: on the planks inside, on the porch and its steps you walk on top */
function floorAt(wx,wz){const x=wx-LX,z=wz-LZ,ax=Math.abs(x);
 if(ax<HW&&z>-HD&&z<HD+.3){if(z>HD-.4)return ax<DOORW?.3:0;if(Math.hypot(x-POD.x*.5,0)<1.1&&z>-5&&z<8)return FL+.03;return FL}
 if(ax<6.2&&z>=HD+.3&&z<HD+3.8)return .3;if(ax<2.1&&z>=HD+3.8&&z<HD+4.4)return .16;return 0}
let FLY=0;
{const w0=worldTick;worldTick=function(dt){const r=w0.apply(this,arguments);try{if(ON&&!away()&&!(P.sit)&&dist()<30){const h=floorAt(P.x,P.z);FLY+=(h-FLY)*Math.min(1,(dt||.016)*18);if(Math.abs(FLY-h)<.004)FLY=h;if(FLY>0||h>0)SY=FLY}else FLY=0}catch(e){soft(e,'floor')}return r}}

/* ---------- map: the pin is renamed; the plan of the workshop on the big map and the minimap; pieces as green dots ---------- */
{const m0=mapPaint;mapPaint=function(x,sx,sz,kx,kz,mini){const r=m0.apply(this,arguments);try{if(!ON||away())return r;x.save();x.translate(sx(LX),sz(LZ));x.scale(kx,kz);const fine=kx>.25;
  const R=(cx,cz,w,d,col)=>{x.fillStyle=col;x.fillRect(cx-w/2,cz-d/2,w,d)};
  R(0,5,36,40,'#e9f0f6');R(.6,.6,26,20,'rgba(0,0,0,.25)');R(0,0,26,20,'#7d4c26');R(0,-4.6,26.4,10.4,'#2f7d4a');R(0,4.6,26.4,10.4,'#256b3d');R(0,0,26.4,1,'#f6f8fb');R(0,-5,26.4,2.4,'#f6f8fb');
  R(0,7.6,3.4,3.4,'#f1e6c8');R(0,7.6,1.6,1.6,'#e6b422');R(-7,-4.2,1.6,1.6,'#9b4a38');R(7,-4.2,1.6,1.6,'#8e9399');R(0,11,12.4,3.8,'#c0392b');if(fine){for(let i=0;i<6;i++)R(-5.2+i*2.08,11,1,3.8,'#f6f8fb');for(let i=0;i<6;i++)R(0,15+i*1.8,2.6,1.4,i%2?'#7b8189':'#a4a9ae');R(-3,13.6,.9,.9,'#c0392b');R(3,13.6,.9,.9,'#c0392b')}
  [[-16,-8],[16,-7],[-16.6,15],[16.4,17]].forEach(([a,b])=>{x.fillStyle='#2e8b4e';x.beginPath();x.arc(a,b,2.6,0,6.283);x.fill()});
  if(mini){x.setTransform(1,0,0,1,0,0);ACTIVE.forEach(a=>{if(a.state!='idle')return;const Xp=sx(a.x),Zp=sz(a.z);if(Xp<4||Zp<4||Xp>146||Zp>146)return;x.fillStyle='#2ecc71';x.strokeStyle='#000';x.lineWidth=1;x.beginPath();x.arc(Xp,Zp,3,0,6.283);x.fill();x.stroke();x.fillStyle='#ffd75e';x.fillRect(Xp-1,Zp-1,2,2)})}
  x.restore()}catch(e){try{x.restore()}catch(e2){}}return r}}

/* ---------- particles: little boxes that fly, fall, bounce and fade (lodge-local coordinates) ---------- */
const PG=new THREE.BoxGeometry(1,1,1),PM={},PARTS=[];
const pmat=c=>PM[c]||(PM[c]=new THREE.MeshBasicMaterial({color:c,transparent:true}));
function emit(x,y,z,n,o){o=o||{};const cols2=o.colors||['#ffffff'];for(let i=0;i<n;i++){const m=new THREE.Mesh(PG,pmat(pk(cols2)).clone()),a=Math.random()*Math.PI*2,sp=(o.speed||2)*(.4+Math.random()*.9),up=o.up==null?2:o.up,spr=o.spread||0;
  m.position.set(x+(Math.random()-.5)*spr,y,z+(Math.random()-.5)*spr);const sz=(o.size||.12)*(.6+Math.random()*.8);m.scale.setScalar(sz);(o.par||root).add(m);
  PARTS.push({m,vx:Math.cos(a)*sp,vy:up*(.5+Math.random()),vz:Math.sin(a)*sp,g:o.grav==null?9:o.grav,life:(o.life||1)*(.7+Math.random()*.6),age:0,sz,spin:(Math.random()-.5)*10,fade:o.fade==null?.6:o.fade,floor:o.floor==null?FL:o.floor,par:o.par||root})}}
function stepParts(dt){for(let i=PARTS.length-1;i>=0;i--){const p=PARTS[i];p.age+=dt;const k=p.age/p.life;if(k>=1){p.par.remove(p.m);p.m.material.dispose();PARTS.splice(i,1);continue}
 p.vy-=p.g*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;if(p.m.position.y<p.floor){p.m.position.y=p.floor;p.vy*=-.3;p.vx*=.6;p.vz*=.6}
 p.m.rotation.x+=p.spin*dt;p.m.rotation.y+=p.spin*dt*.7;p.m.material.opacity=k<p.fade?1:1-(k-p.fade)/(1-p.fade);if(p.fade<.4)p.m.scale.setScalar(p.sz*(1+k*1.6))}}

/* =====================================================================================================================
   RIGS AND MODELS (shared with the cutscene through FW_WORKSHOP.kit)
   ===================================================================================================================== */
const GBX=new THREE.BoxGeometry(1,1,1),MC={};
const lm=c=>MC[c]||(MC[c]=new THREE.MeshLambertMaterial({color:c}));
const grp=(par,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);if(par)par.add(g);return g};
function part(par,w,h,d,c,x,y,z,r){const m=new THREE.Mesh(GBX,c[0]=='*'?new THREE.MeshBasicMaterial({color:c.slice(1)}):lm(c));m.scale.set(w,h,d);m.position.set(x||0,y||0,z||0);if(r)m.rotation.set(r[0]||0,r[1]||0,r[2]||0);m._gdyn=1;par.add(m);return m}
/* a batch of boxes baked into one mesh under par (static pieces of a rig) */
function baked(par,fn,x,y,z){const b=mkB();fn((w,h,d,c,px,py,pz,ry,rx,rz)=>bx(b,w,h,d,c,px,py,pz,ry,rx,rz));fixZ([b.a]);const glow=b.a.filter(o=>String(o[3])[0]=='*'),plain=b.a.filter(o=>String(o[3])[0]!='*');const g=grp(par,x,y,z);
 if(plain.length)g.add(new THREE.Mesh(geoOf(plain),lam()));if(glow.length)g.add(new THREE.Mesh(geoOf(glow),glowMat()));return g}
const blob=(par,r,op)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,14),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:op||.28,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.015;par.add(m);return m};

/* ---------- a working elf: Pip's own rigged model (the pet), with props in his right hand ---------- */
const ELFK=window.FW_LODGE_ITEMS.ELF;
const HANDP=[.044,-.185,.018];
function mkElf(sc,hat){const g=new THREE.Group();petModel(ELFK,g);const r=g.userData.pr;r.R.rotation.order='YXZ';g.scale.setScalar(sc||1);
 const e={g,r,P:r.P,R:r.R,props:{},t:Math.random()*10,sd:Math.random()*6};blob(g,.26,.22);return e}
function prop(e,kind,side){side=side==null?1:side;const arm=e.P['arm'+(side>0?1:0)];if(!arm)return null;const old=e.props[kind];if(old)return old;
 const g=grp(arm,HANDP[0]*side,HANDP[1],HANDP[2]);
 if(kind=='hammer'){part(g,.04,.26,.04,'#8a5a36',0,-.1,0);part(g,.09,.09,.2,'#5a5f66',0,-.24,0);part(g,.095,.095,.05,'#7d8590',0,-.24,.11)}
 else if(kind=='mallet'){part(g,.05,.36,.05,'#8a5a36',0,-.14,0);part(g,.2,.2,.34,C.red,0,-.36,0);part(g,.21,.05,.35,C.gold,0,-.36,0)}
 else if(kind=='saw'){part(g,.07,.1,.06,'#8a5a36',0,-.03,0);part(g,.012,.4,.12,'#b8bec6',0,-.27,.03);for(let i=0;i<6;i++)part(g,.014,.04,.03,'#8a9098',0,-.12-i*.06,.1)}
 else if(kind=='brush'){part(g,.03,.22,.03,C.red,0,-.1,0);part(g,.05,.06,.04,'#c0c4ca',0,-.23,0);part(g,.06,.08,.04,'#f1c40f',0,-.29,0)}
 else if(kind=='sander'){part(g,.12,.06,.18,C.w3,0,-.04,.02);part(g,.13,.02,.19,'#d8c08a',0,-.08,.02)}
 else if(kind=='ribbon'){part(g,.03,.03,.03,C.red,0,-.02,0);for(let i=0;i<4;i++)part(g,.02,.08,.02,C.red,0,-.06-i*.06,Math.sin(i)*.03)}
 return e.props[kind]=g}
function noProps(e){for(const k in e.props){const g=e.props[k];if(g.parent)g.parent.remove(g)}e.props={}}
/* neutral pose, then the shared elf animation (blink, breathe, look about) runs on top through petAnim */
function elfBase(e){const P=e.P;e.R.scale.set(1,1,1);if(P.eyes)P.eyes.scale.setScalar(1);['leg0','leg1','arm0','arm1','head','hat0','hat1','hat2','body'].forEach(n=>{if(P[n])P[n].rotation.set(0,0,0)});e.R.position.y=0;e.R.rotation.x=0;e.R.rotation.z=0}
/* walk/run cycle: ph is the stride phase, k 0..1 how much */
function elfWalk(e,ph,k,run){const P=e.P,s=Math.sin(ph),c=Math.cos(ph),a=run?1.1:.75;
 P.leg0.rotation.x=s*a*k;P.leg1.rotation.x=-s*a*k;P.arm0.rotation.x=-s*(run?1.2:.7)*k;P.arm1.rotation.x=s*(run?1.2:.7)*k;if(run){P.arm0.rotation.z=-.15;P.arm1.rotation.z=.15}
 e.R.position.y=Math.abs(c)*(run?.09:.05)*k;e.R.rotation.x=(run?.28:.07)*k;e.R.rotation.z=s*.05*k;
 if(P.hat0)P.hat0.rotation.x=-.2*k-(run?.3:0);if(P.hat1)P.hat1.rotation.x=-.4*k-c*.15*k-(run?.4:0);if(P.hat2)P.hat2.rotation.x=-c*.3*k-(run?.3:0)}
/* tool strokes: t in seconds, returns the moment of impact (for sound and dust) */
function elfWork(e,kind,t){const P=e.P,s=e.sd;
 if(kind=='hammer'||kind=='mallet'){const cy=(t*1.25+s)%1,up=cy<.62?sm(0,.62,cy):1-sm(.62,.74,cy);/* slow lift, fast slam, little rebound */
  P.arm1.rotation.x=lerp(-1.05,-2.75,up)+(cy>.74&&cy<.86?Math.sin((cy-.74)/.12*Math.PI)*.12:0);P.arm0.rotation.x=-.9;P.arm0.rotation.z=-.15;
  P.arm1.rotation.x-=up*.5;e.R.rotation.x=lerp(.22,-.18,up);P.head.rotation.x=lerp(.25,-.1,up);if(P.hat1)P.hat1.rotation.x=lerp(.3,-.4,up);
  /* cartoon squash on the hit, stretch on the lift */const sq=cy>.74?Math.exp(-(cy-.74)*30)*Math.cos((cy-.74)*60)*.16:-up*.07;e.R.scale.set(1+sq*.5,1-sq,1+sq*.5);return cy>.735&&cy<.76}
 if(kind=='saw'){const w=Math.sin(t*9+s);P.arm1.rotation.x=-1.15+w*.32;P.arm0.rotation.x=-.75;P.arm0.rotation.z=-.3;e.R.rotation.x=.16+w*.04;e.R.rotation.z=w*.03;P.head.rotation.x=.3;return false}
 if(kind=='paint'){const w=Math.sin(t*3.2+s);P.arm1.rotation.x=-1.5+w*.42;P.arm1.rotation.z=.15+Math.sin(t*6.4)*.08;P.arm0.rotation.x=-.3;P.head.rotation.x=.12+w*.08;P.head.rotation.y=Math.sin(t*.7)*.2;return false}
 if(kind=='sand'){const w=Math.sin(t*12+s);P.arm1.rotation.x=-1.25+w*.22;P.arm0.rotation.x=-1.2-w*.22;e.R.rotation.x=.22;e.R.position.y=Math.abs(w)*.01;P.head.rotation.x=.35;return false}
 if(kind=='wrap'){const w=t*4+s;P.arm1.rotation.x=-1.1+Math.sin(w)*.25;P.arm1.rotation.z=.25+Math.cos(w)*.2;P.arm0.rotation.x=-1.1+Math.cos(w)*.25;P.arm0.rotation.z=-.25-Math.sin(w)*.2;e.R.rotation.x=.12;P.head.rotation.x=.3;return false}
 if(kind=='box'){/* lift a toy off the belt into the basket: bend, lift, turn, drop */const cy=(t*.42+s)%1;const bend=Math.sin(cy*Math.PI*2);P.arm0.rotation.x=P.arm1.rotation.x=-1.1-bend*.3;e.R.rotation.x=.2+bend*.15;e.R.rotation.y=Math.sin(cy*Math.PI*2)*.8;return false}
 return false}
function elfCheer(e,t){const P=e.P;P.arm0.rotation.z=-2.6-Math.sin(t*14)*.25;P.arm1.rotation.z=2.6+Math.sin(t*14+1)*.25;e.R.position.y=Math.abs(Math.sin(t*7))*.22;P.leg0.rotation.x=-.3;P.leg1.rotation.x=.3;if(P.hat2)P.hat2.rotation.x=Math.sin(t*14)*.5}
function elfLook(e,yaw,pitch){const P=e.P;P.head.rotation.y=clamp(yaw,-1.2,1.2);P.head.rotation.x=pitch||0}

/* ---------- THE CHIEF ELF: bigger than you, built like a blacksmith. His own block rig. ---------- */
function mkChief(){const A={};const g=A.root=new THREE.Group();const body=A.body=grp(g,0,0,0);
 const SK='#f0bf98',SKD='#d99e78',TU='#1f5e36',TUD='#164828',AP='#7a4a26',APD='#5e3818',BL='#1c1c20',GD='#e6b422',GR='#d8dde3',GRD='#b8c0c8';
 /* legs: striped stockings, curled boots with bells */
 A.leg=[-1,1].map(s=>{const l=grp(body,s*.26,.98,0);for(let i=0;i<5;i++)part(l,.26,.15,.26,i%2?C.white:C.red,0,-.28-i*.13,0);
  part(l,.32,.32,.34,TU,0,-.12,0);part(l,.34,.16,.56,'#3a2414',0,-.9,.08);part(l,.24,.12,.18,'#3a2414',0,-.84,.38);part(l,.16,.12,.12,'#3a2414',0,-.74,.46,[-.6,0,0]);part(l,.1,.1,.1,GD,0,-.64,.48);part(l,.36,.05,.58,'#22150c',0,-.97,.08);return l});
 /* hips and a barrel chest under a leather apron */
 const chest=A.chest=grp(body,0,1.05,0);
 part(chest,.86,.5,.56,TU,0,.12,0);part(chest,1.0,.62,.62,TU,0,.62,0);part(chest,1.12,.34,.6,TU,0,.98,0);part(chest,1.16,.06,.62,TUD,0,1.16,0);
 part(chest,.9,.16,.6,BL,0,.36,0);part(chest,.28,.22,.06,GD,0,.36,.31);part(chest,.14,.1,.07,BL,0,.36,.32);
 part(chest,.78,.86,.06,AP,0,.42,.33);part(chest,.62,.28,.07,APD,0,.32,.36);part(chest,.3,.2,.08,'#8a5a36',.16,.34,.37);part(chest,.05,.32,.05,'#8a5a36',-.16,.22,.4);part(chest,.14,.08,.12,'#5a5f66',-.16,.42,.4);
 part(chest,.5,.36,.06,AP,0,.9,.33);[-1,1].forEach(s=>part(chest,.06,.5,.06,APD,s*.24,1.05,.31,[0,0,-s*.25]));
 [.6,.78,.96].forEach(y=>part(chest,.08,.08,.04,GD,s0(),y,.36));function s0(){return 0}
 part(chest,.9,.16,.5,C.red,0,1.22,.02);[-1,1].forEach(s=>part(chest,.22,.18,.04,C.red,s*.16,1.12,.29,[0,0,s*.6]));
 /* arms: thick upper arm, elbow, forearm, big hands; a clipboard in the left */
 A.arm=[-1,1].map(s=>{const a=grp(chest,s*.66,1.06,0);part(a,.38,.36,.4,TU,0,-.08,0);part(a,.34,.42,.36,TU,0,-.4,0);
  const f=grp(a,0,-.62,0);part(f,.32,.36,.34,TU,0,-.16,0);part(f,.38,.12,.38,C.white,0,-.36,0);const h=grp(f,0,-.44,0);part(h,.28,.24,.3,SK,0,-.12,.02);part(h,.1,.16,.12,SK,-s*.14,-.08,.12);
  return{a,f,h}});
 {const h=A.arm[0].h;const cb=A.clip=grp(h,.06,-.18,.18);part(cb,.04,.56,.42,'#8a5a36',0,0,0);part(cb,.045,.5,.36,'#f6ecd2',.01,-.02,0);part(cb,.06,.06,.16,'#9aa0a8',.01,.26,0);for(let i=0;i<5;i++)part(cb,.05,.025,.24,'#5a4630',.02,.12-i*.08,-.02)}
 {const h=A.arm[1].h;A.pen=part(h,.04,.04,.24,'#f1c40f',0,-.18,.14)}
 /* head: broad, a square jaw, grey mutton chops and a big moustache, heavy brows, little round spectacles, long ears */
 const head=A.head=grp(chest,0,1.3,.04);part(head,.6,.56,.56,SK,0,.32,0);part(head,.64,.2,.56,SK,0,.12,.02);part(head,.18,.16,.1,SKD,0,.3,.3);part(head,.12,.1,.06,'#e9a08a',0,.25,.34);
 [-1,1].forEach(s=>{const ear=grp(head,s*.3,.36,0);part(ear,.1,.16,.12,SK,s*.04,0,0);part(ear,.14,.12,.08,SK,s*.15,.08,-.02,[0,0,-s*.5]);part(ear,.12,.08,.05,SK,s*.27,.18,-.04,[0,0,-s*.8]);part(ear,.06,.05,.03,'#f0a090',s*.12,.06,.02,[0,0,-s*.5])});
 [-1,1].forEach(s=>{part(head,.14,.36,.42,GR,s*.32,.18,.02);part(head,.12,.2,.2,GRD,s*.3,.04,.14)});part(head,.64,.2,.16,GR,0,.5,-.24);
 A.eye=[-1,1].map(s=>{const e=grp(head,s*.14,.42,.285);part(e,.11,.08,.02,'#fff',0,0,0);part(e,.06,.07,.025,'#2a1a10',0,-.005,.005);part(e,.025,.025,.03,'#fff',s*.015,.015,.01);return e});
 [-1,1].forEach(s=>{for(let i=0;i<8;i++){const q=i/8*Math.PI*2;part(head,.03,.03,.02,GD,s*.14+Math.cos(q)*.09,.42+Math.sin(q)*.08,.31)}});part(head,.1,.03,.02,GD,0,.43,.31);
 A.brow=[-1,1].map(s=>{const b=grp(head,s*.14,.53,.3);part(b,.24,.08,.1,GR,0,0,0);part(b,.08,.06,.08,GRD,s*.1,.03,0);return b});
 A.jaw=grp(head,0,.14,.12);part(A.jaw,.36,.08,.18,'#5a1a1a',0,-.02,.1);part(A.jaw,.5,.16,.3,SK,0,-.1,.04);part(A.jaw,.22,.06,.04,'#5a1a1a',0,-.02,.2);
 A.stache=grp(head,0,.2,.32);[-1,1].forEach(s=>{part(A.stache,.24,.12,.12,GR,s*.12,0,0,[0,0,s*.15]);part(A.stache,.16,.1,.1,GR,s*.29,-.06,-.02,[0,0,s*.45]);part(A.stache,.08,.12,.08,GRD,s*.36,-.14,-.03,[0,0,s*.2])});
 part(head,.04,.04,.24,'#f1c40f',.3,.48,.02,[0,.3,0]);
 /* hat: a tall green cone with a gold band, the tip flops over with a heavy brass bell */
 const hat=A.hat=grp(head,0,.6,-.02);part(hat,.7,.14,.66,'#f6f8fb',0,0,0);part(hat,.6,.24,.56,TU,0,.18,-.02);part(hat,.62,.08,.58,GD,0,.1,-.02);part(hat,.48,.24,.44,TU,0,.4,-.05);part(hat,.36,.22,.32,TUD,0,.6,-.08);
 A.tip=grp(hat,0,.7,-.1);part(A.tip,.26,.2,.24,TUD,0,.06,-.04);part(A.tip,.2,.18,.18,TUD,0,.08,-.18);A.tip2=grp(A.tip,0,.06,-.28);part(A.tip2,.14,.14,.14,TUD,0,0,-.02);A.bell=part(A.tip2,.16,.16,.16,GD,0,-.12,-.08);
 A.blob=blob(g,.75,.3);
 A.k=1.12;g.scale.setScalar(A.k);
 Object.assign(A,{t:Math.random()*5,talk:0,open:0,blink:0,nb:2,look:0,tilt:0,frown:.5,lean:0,ph:0,walk:0,armsOv:null,brOv:null});
 return A}
/* every frame: the numbers become joint angles */
function chiefApply(A,dt){A.t+=dt;const t=A.t,br=Math.sin(t*1.5);
 A.nb-=dt;if(A.nb<0){A.nb=2.5+Math.random()*3;A.blinkT=.16}if(A.blinkT>0){A.blinkT-=dt;A.blink=Math.sin((1-A.blinkT/.16)*Math.PI)}else A.blink=0;
 A.chest.scale.set(1+br*.012,1+br*.015,1+br*.012);A.chest.rotation.x=A.lean;
 A.open+=((A.talk||0)-A.open)*Math.min(1,dt*16);A.jaw.rotation.x=A.open*.6;A.stache.rotation.x=-A.open*.25;A.stache.position.y=.2+A.open*.02;
 A.head.rotation.y=A.look;A.head.rotation.x=A.tilt+Math.sin(t*.8)*.02;A.head.rotation.z=Math.sin(t*.5)*.02;
 A.eye.forEach(e=>e.scale.y=Math.max(.1,1-A.blink));A.brow.forEach((b,i)=>{const s=i?1:-1;b.rotation.z=-s*(A.frown*.35-.05);b.position.y=.53-A.frown*.03+(A.brOv||0)*.05});
 A.tip.rotation.x=.5+Math.sin(t*1.1)*.06;A.tip.rotation.z=Math.sin(t*.9)*.08;A.tip2.rotation.x=.6+Math.sin(t*1.4)*.1;
 /* walking: heavy stomping strides */
 const w=A.walk,s=Math.sin(A.ph);A.leg[0].rotation.x=s*.55*w;A.leg[1].rotation.x=-s*.55*w;A.body.position.y=Math.abs(Math.cos(A.ph))*.06*w;A.body.rotation.z=s*.05*w;
 if(A.armsOv){A.arm.forEach((r,i)=>{const o=A.armsOv[i];r.a.rotation.set(o[0],0,o[1]);r.f.rotation.set(o[2],0,0)})}
 else{/* idle: left arm holds the clipboard up, right taps the pencil on it now and then */
  const tap=Math.max(0,Math.sin(t*2.2))*(Math.sin(t*.4)>0?1:0);
  A.arm[0].a.rotation.set(-.35-s*.3*w,0,-.08);A.arm[0].f.rotation.set(-1.05,0,0);A.arm[0].h.rotation.set(0,.5,0);
  A.arm[1].a.rotation.set(-.3+s*.3*w-tap*.08,0,.18+tap*.05);A.arm[1].f.rotation.set(-1.0-tap*.25,0,0);A.arm[1].h.rotation.set(0,-.4,0)}}

/* ---------- the elf on the shelf (no name: just "that little menace"): classic red felt suit, white ruff, tall floppy hat, long poseable limbs, a big sly face ---------- */
function mkJinx(){const A={};const g=A.root=new THREE.Group();const body=A.body=grp(g,0,0,0);
 const SK='#f7caa4',SKD='#e8a985',RD='#d0262e',RD2='#b01c25',RDP='#9a1820',WH='#fbfbf6',WH2='#e9ebe4',GN='#2f8f4e',GN2='#23703c',BR='#5a3216',GD='#f1c40f';
 /* legs: thin red felt, curled green shoes with a bell */
 A.leg=[-1,1].map(s=>{const th=grp(body,s*.066,.36,0);part(th,.068,.18,.074,RD,0,-.085,0);part(th,.072,.03,.078,RD2,0,-.17,0);
  const sh=grp(th,0,-.18,0);part(sh,.062,.15,.068,RD,0,-.075,0);part(sh,.078,.04,.082,WH,0,-.15,0);
  const ft=grp(sh,0,-.17,0);part(ft,.08,.05,.15,GN,0,0,.03);part(ft,.06,.045,.07,GN,0,.025,.11,[-.6,0,0]);part(ft,.042,.04,.045,GN2,0,.07,.135,[-1.2,0,0]);part(ft,.03,.03,.03,GD,0,.1,.13);part(ft,.084,.012,.154,'#1a3a24',0,-.026,.03);return{th,sh,ft}});
 /* body: round little belly, black belt, the pocket (where everything comes from) */
 const torso=A.torso=grp(body,0,.36,0);part(torso,.21,.13,.16,RD,0,.065,0);part(torso,.2,.12,.15,RD,0,.18,0);part(torso,.17,.1,.03,RD,0,.08,.08);
 part(torso,.225,.035,.172,'#1c1c20',0,.02,0);part(torso,.05,.042,.02,GD,0,.02,.09);part(torso,.026,.02,.022,'#1c1c20',0,.02,.092);
 [-1,1].forEach(s=>part(torso,.012,.11,.01,RD2,s*.06,.15,.077));for(let i=0;i<3;i++)part(torso,.022,.022,.012,WH,0,.13+i*.045,.08);
 const pk=A.pocket=grp(torso,.05,.085,.094);part(pk,.095,.08,.016,RDP,0,0,0);part(pk,.095,.01,.01,WH,0,.04,.004);for(let i=0;i<4;i++)part(pk,.006,.014,.006,WH,-.04+i*.027,-.02,.006);part(pk,.072,.014,.012,'#2a0a0c',0,.032,.004);
 A.bulge=part(torso,.05,.042,.02,'#2a1a1c',.05,.09,.104);
 /* the white ruff collar */
 part(torso,.2,.03,.165,WH,0,.245,0);for(let i=0;i<10;i++){const a=i/10*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);part(torso,.072,.032,.05,i%2?WH:WH2,sn*.1,.232-Math.abs(c)*.004,c*.085,[c*.45,a,0])}
 /* arms: long, red sleeves, white mitten cuffs */
 A.arm=[-1,1].map(s=>{const u=grp(torso,s*.128,.215,0);part(u,.056,.14,.062,RD,0,-.06,0);part(u,.062,.05,.068,RD2,0,0,0);const f=grp(u,0,-.135,0);part(f,.05,.12,.056,RD,0,-.05,0);part(f,.068,.032,.07,WH,0,-.11,0);
  const h=grp(f,0,-.145,0);part(h,.056,.056,.05,SK,0,-.02,0);part(h,.044,.022,.046,SK,0,-.054,.004);part(h,.022,.032,.022,SK,-s*.032,-.004,.026);return{u,f,h}});
 /* the head: big and round, side-eye pupils, thick brows, rosy cheeks, a crooked grin */
 const head=A.head=grp(torso,0,.255,.005);part(head,.27,.24,.22,SK,0,.12,0);part(head,.25,.22,.235,SK,0,.12,0);part(head,.22,.05,.2,SK,0,.015,.005);
 [-1,1].forEach(s=>part(head,.05,.036,.012,'#f08a8a',s*.088,.068,.118));part(head,.058,.05,.05,SKD,0,.098,.122);part(head,.022,.018,.01,'#fff3e6',-.012,.112,.148);
 A.eye=[-1,1].map(s=>{const e=grp(head,s*.06,.145,.118);part(e,.074,.084,.01,'#ffffff',0,0,0);part(e,.07,.008,.012,'#d9d9d9',0,-.042,0);A['pup'+(s<0?0:1)]=part(e,.04,.05,.012,'#1e140f',.012,-.006,.004);part(e,.014,.014,.014,'#ffffff',.022,.012,.009);return e});
 /* the lids live on the eyes, in front of the glint, so they scale with the eyes and never fight the brows for the same spot */A.lids=A.eye.map(e=>part(e,.082,.03,.01,SKD,0,.03,.022));
 A.brow=[-1,1].map(s=>part(head,.086,.024,.016,BR,s*.06,.205,.134));
 A.mouth=grp(head,0,.046,.118);part(A.mouth,.11,.024,.012,'#5a1414',0,0,0);part(A.mouth,.034,.024,.012,'#5a1414',.058,.014,0,[0,0,.5]);part(A.mouth,.07,.014,.01,'#ffffff',.004,.004,.004);part(A.mouth,.03,.012,.008,'#d65a5a',-.02,-.008,.004);
 [-1,1].forEach(s=>{const ear=grp(head,s*.135,.13,0);part(ear,.05,.065,.045,SK,s*.02,0,0);part(ear,.045,.05,.035,SK,s*.055,.04,-.01,[0,0,-s*.6]);part(ear,.03,.045,.025,SK,s*.085,.085,-.02,[0,0,-s*.9]);part(ear,.022,.03,.01,SKD,s*.02,0,.023)});
 /* hair: a brown fringe peeking out under the hat */
 for(let i=0;i<5;i++)part(head,.055,.04,.03,i%2?BR:'#6b3d1c',-.1+i*.05,.232-(i%2)*.01,.1,[0,0,(i-2)*.15]);[-1,1].forEach(s=>part(head,.03,.08,.12,BR,s*.128,.19,-.02));
 /* the hat: fluffy white brim, a tall red cone that flops over, a pom-pom */
 const hat=A.hat=grp(head,0,.25,-.005);part(hat,.3,.065,.26,WH,0,0,0);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;part(hat,.07,.07,.07,WH2,Math.cos(a)*.13,.005,Math.sin(a)*.11)}
 for(let i=0;i<7;i++){const k=i/6;part(hat,lerp(.25,.13,k),.05,lerp(.22,.12,k),i%3==2?RD2:RD,0,.055+i*.042,-.005-k*.03)}
 A.hat1=grp(hat,0,.29,-.04);part(A.hat1,.11,.09,.1,RD,0,.04,-.01);part(A.hat1,.08,.08,.08,RD,0,.1,-.05,[-.4,0,0]);A.hat2=grp(A.hat1,0,.13,-.09);part(A.hat2,.055,.06,.055,RD2,0,0,-.01,[-.8,0,0]);
 part(A.hat2,.075,.075,.075,WH,0,-.01,-.07);part(A.hat2,.05,.05,.05,WH2,.02,.02,-.09);
 A.blob=blob(g,.17,.25);g.scale.setScalar(.86);
 Object.assign(A,{t:0,look:0,tilt:0,lid:.2,grin:0,pop:0,dart:0,wink:0,brUp:0,oh:0,brL:0});return A}
function jinxFace(A,dt){A.t+=dt;const t=A.t;A.head.rotation.y=A.look;A.head.rotation.x=A.tilt;
 /* eyes: pop out on a take, pupils dart sideways (they always side-eye a little: he is up to something) */
 const ps=1+A.pop*.9;A.eye.forEach((e,i)=>{e.scale.set(ps,ps*(1+A.pop*.15),1);e.position.z=.118+A.pop*.03});
 [A.pup0,A.pup1].forEach((p,i)=>{p.position.x=.012+A.dart*.016;p.scale.set(.04*(1-A.pop*.35),.05*(1-A.pop*.35),.012)});
 A.lids.forEach((l,i)=>{const c=clamp(A.lid+(i==1?A.wink:0),0,1)*(1-A.pop*.85),h=.012+c*.078;l.scale.y=h;l.position.y=.043-h/2});
 A.brow.forEach((b,i)=>{const s=i?1:-1,up=A.brUp+(i==0?A.brL:0);b.rotation.z=s*(.3+A.grin*.22)-s*up*.3;b.position.y=.205+A.grin*.008+up*.03+A.pop*.04});
 /* mouth: a wide grin, or a small round 'oh' */A.mouth.scale.set((1+A.grin*.45)*(1-A.oh*.55),(1+A.grin*.7)*(1+A.oh*1.6),1);A.mouth.rotation.z=A.grin*.1*(1-A.oh);
 A.hat1.rotation.x=Math.sin(t*1.7)*.12+(A.hatK||0);A.hat2.rotation.x=.3+Math.sin(t*2.1)*.2+(A.hatK||0)*1.4}

/* ---------- the mini elf car: a candy-striped go-kart ---------- */
function mkKart(){const g=new THREE.Group();const body=baked(g,b=>{
  b(.8,.18,1.5,'#1c9a4c',0,.26,0);b(.7,.22,.6,'#1c9a4c',0,.42,.42);b(.74,.06,.62,C.gold,0,.54,.42);b(.66,.3,.12,'#1c9a4c',0,.5,-.5);b(.5,.4,.08,C.red,0,.64,-.58);
  for(let i=0;i<9;i++)[-1,1].forEach(s=>b(.02,.08,.15,i%2?C.white:C.red,s*.41,.28,-.6+i*.15));
  b(.5,.08,.3,'#2a1a10',0,.38,-.15);b(.46,.26,.08,'#2a1a10',0,.5,-.32);b(.06,.28,.06,'#1a1a1a',0,.52,.18,0,-.6);
  for(let i=0;i<8;i++){const q=i/8*Math.PI*2;b(.04,.04,.04,'#1a1a1a',Math.cos(q)*.11,.66+Math.sin(q)*.08,.12+Math.sin(q)*.04)}
  b(.14,.14,.14,C.gold,.22,.36,-.78);b(.14,.14,.14,C.gold,-.22,.36,-.78);b(.03,.7,.03,'#d0d4da',-.32,.72,-.55);b(.24,.16,.02,C.red,-.2,.96,-.55);b(.06,.06,.06,C.gold,-.32,1.1,-.55);
  b(.2,.1,.04,'*fff6c8',.24,.32,.76);b(.2,.1,.04,'*fff6c8',-.24,.32,.76)});
 const W=[[-.46,.6],[.46,.6],[-.46,-.55],[.46,-.55]].map(([x,z])=>{const w=grp(g,x,.2,z);baked(w,b=>{b(.16,.36,.36,'#1a1a1a',0,0,0);b(.17,.2,.2,C.red,0,0,0);b(.18,.08,.08,C.gold,0,0,0);b(.16,.42,.12,'#1a1a1a',0,0,0);b(.16,.12,.42,'#1a1a1a',0,0,0)});return w});
 blob(g,.85,.25);return{g,body,W}}

/* ---------- the bomb: a round black bomb with a brass cap and a curly fuse ---------- */
/* the bomb: a proper cartoon bomb, round and glossy, tied up with a red Christmas ribbon and a bow, a brass cap and a curly fuse that fizzes */
function mkBomb(){const g=new THREE.Group();const r=.17,NB='#1b1d2a',NB2='#262a3c',RB='#d42a32',RB2='#a81e26';
 baked(g,b=>{const NL=14,lh=2*r/NL,PR=[[1,.3],[.95,.45],[.85,.56],[.7,.7],[.56,.85],[.45,.95],[.3,1]];
  /* a voxel ball: every layer is a pixel circle made of crossing slabs */for(let i=0;i<NL;i++){const y=-r+(i+.5)*lh,rr=Math.sqrt(r*r-y*y),d=rr*2,c=i>NL*.68?NB2:NB;PR.forEach(([a,q])=>b(d*a,lh+.003,d*q,c,0,y,0));
   /* the ribbon: a band over the top, front to back */b(.05,lh+.004,d*1.03+.01,RB,0,y,0)}
  /* and one round the middle */PR.forEach(([a,q],k)=>b(2*r*a*1.035,.05,2*r*q*1.035,k%2?RB2:RB,0,0,0));
  /* shine */b(.05,.03,.02,'#8fa0d8',-.07,.1,.135,0,0,.5);b(.03,.02,.02,'#dfe7ff',-.085,.112,.142,0,0,.5);b(.022,.022,.02,'#5a6aa0',-.04,.13,.12);
  /* the bow, off to one side of the cap */b(.07,.05,.04,RB,.07,.17,.05,.3,0,.6);b(.07,.05,.04,RB,.12,.15,.08,.3,0,-.5);b(.035,.035,.035,RB2,.095,.16,.065);b(.025,.07,.02,RB,.08,.11,.1,0,0,.3);b(.025,.07,.02,RB,.11,.1,.1,0,0,-.3);
  /* brass cap with rivets */b(.11,.06,.11,'#b8902a',0,.18,0);b(.11,.06,.11,'#b8902a',0,.18,0,.785);b(.13,.02,.13,'#e6b422',0,.15,0);for(let i=0;i<4;i++){const a=i/4*6.283;b(.018,.018,.018,'#fff1b0',Math.cos(a)*.056,.18,Math.sin(a)*.056)}
  /* the curly fuse */[[0,.225,0],[.014,.255,.01],[.036,.282,.008],[.055,.305,-.012],[.058,.332,-.036],[.042,.356,-.052]].forEach((q,i)=>b(.026,.032,.026,i%2?'#c9a66b':'#a8824a',q[0],q[1],q[2],i*.4))});
 const spark=grp(g,.034,.378,-.058);[['*fff6c8',.045,.045,.045],['*ffd23f',.12,.022,.022],['*ffd23f',.022,.12,.022],['*ffd23f',.022,.022,.12],['*ff7a2a',.08,.02,.02,.785],['*ff7a2a',.02,.08,.02,0,.785]].forEach(q=>part(spark,q[1],q[2],q[3],q[0],0,0,0,[q[5]||0,0,q[4]||0]));
 return{g,spark,R:.17}}

/* ---------- broken toy pieces (the collectibles): wheel, gear, spring, letter block, robot arm ---------- */
const PIECES=['wheel','gear','spring','block','arm'],PNAME={wheel:'Toy wheel',gear:'Brass gear',spring:'Spring',block:'Letter block',arm:'Robot arm'};
function pieceBoxes(k,b){
 if(k=='wheel'){for(let i=0;i<12;i++){const q=i/12*Math.PI*2;if(i==3)continue;b(.13,.13,.16,i%2?'#d23a3a':'#c0302e',Math.cos(q)*.28,Math.sin(q)*.28,0,0,0,q)}b(.16,.16,.2,C.gold,0,0,0);for(let i=0;i<4;i++){const q=i/4*Math.PI;b(.05,.5,.06,'#f4f4f4',0,0,0,0,0,q)}
  b(.08,.04,.17,'#5a1e1e',Math.cos(.8)*.24,Math.sin(.8)*.24,0,0,0,.4)}
 else if(k=='gear'){b(.36,.36,.12,'#e6b422',0,0,0);b(.36,.36,.12,'#e6b422',0,0,0,0,0,.785);for(let i=0;i<8;i++){const q=i/8*Math.PI*2+.39;if(i==5)continue;b(.1,.12,.12,'#d4a017',Math.cos(q)*.26,Math.sin(q)*.26,0,0,0,q)}
  b(.14,.14,.14,'#8a6a10',0,0,0);b(.08,.08,.16,'#3a2a08',0,0,0);b(.05,.18,.13,'#5a4008',.1,-.08,0,0,0,.5)}
 else if(k=='spring'){for(let i=0;i<22;i++){const q=i/22*Math.PI*2*3.4;b(.06,.06,.06,i>18?'#a8aeb6':'#c8ced6',Math.cos(q)*.16,-.28+i*.026,Math.sin(q)*.16)}b(.36,.04,.36,'#8a9098',0,-.31,0);b(.06,.12,.06,'#c8ced6',.16,.32,0,0,0,.6)}
 else if(k=='block'){b(.42,.42,.42,'#3fa9ff',0,0,0);[[.215,0,0],[-.215,0,0],[0,0,.215],[0,0,-.215],[0,.215,0]].forEach(([x,y,z])=>{const c=x?'#f4d03f':z?'#e74c3c':'#46c97a';b(x?.02:.36,y?.02:.36,z?.02:.36,c,x,y,z)});
  b(.04,.22,.03,'#fff',-.06,0,.228);b(.04,.22,.03,'#fff',.06,0,.228);b(.16,.04,.03,'#fff',0,.02,.228);b(.12,.04,.03,'#fff',0,.11,.228);b(.18,.12,.2,'#3fa9ff',.16,.2,.14,0,.4,.3);b(.1,.43,.02,'#1a1a1a',-.12,0,.215,0,0,.3)}
 else{b(.18,.18,.18,'#9aa3ad',0,.28,0);b(.12,.3,.12,'#c0c7cf',0,.08,0);b(.16,.08,.16,'#e6b422',0,-.08,0);b(.1,.22,.1,'#c0c7cf',0,-.24,0);b(.08,.12,.05,'#9aa3ad',-.06,-.4,0);b(.08,.12,.05,'#9aa3ad',.06,-.4,0);
  b(.05,.05,.05,'*ff5a3a',0,.28,.1);b(.04,.1,.04,'#f1c40f',.08,.38,0);b(.04,.1,.04,'#c0392b',-.06,.4,.03)}}
const PIECEM={};
function pieceModel(k){if(!PIECEM[k]){const g=new THREE.Group();baked(g,b=>pieceBoxes(k,b));PIECEM[k]=g}return PIECEM[k].clone(true)}

/* ---------- the toys you build at the bench: five parts each, positions in toy space (about 1.6 tall) ---------- */
const TOYS=[
 {id:'robot',n:'Tin Robot',parts:[
  {n:'Legs',p:[0,.3,0],f:b=>{[-1,1].forEach(s=>{b(.2,.42,.22,'#9aa3ad',s*.16,.02,0);b(.24,.06,.26,'#e6b422',s*.16,.22,0);b(.26,.12,.34,'#5a6470',s*.16,-.24,.05);b(.04,.04,.04,'#e6b422',s*.27,.02,.08)});b(.5,.16,.3,'#7a838e',0,.3,0)}},
  {n:'Body',p:[0,.86,0],f:b=>{b(.66,.6,.44,'#b8c0c9',0,0,0);b(.44,.34,.04,'#5a6470',0,.04,.23);b(.12,.12,.03,'*46e083',-.1,.1,.255);b(.12,.12,.03,'*ff5a3a',.1,.1,.255);for(let i=0;i<4;i++)b(.06,.04,.03,'*ffd23f',-.12+i*.08,-.06,.255);
   [-1,1].forEach(s=>[-1,1].forEach(t=>b(.05,.05,.03,'#e6b422',s*.28,t*.24,.23)));b(.7,.06,.48,'#e6b422',0,-.31,0);b(.2,.08,.2,'#7a838e',0,.34,0)}},
  {n:'Head',p:[0,1.42,0],f:b=>{b(.46,.4,.4,'#c8d0d8',0,0,0);b(.36,.12,.04,'#2a3038',0,.06,.21);b(.1,.06,.03,'*7dfcff',-.09,.06,.235);b(.1,.06,.03,'*7dfcff',.09,.06,.235);for(let i=0;i<4;i++)b(.04,.03,.03,'#2a3038',-.09+i*.06,-.1,.21);
   [-1,1].forEach(s=>{b(.06,.14,.14,'#e6b422',s*.26,0,0)});b(.04,.2,.04,'#5a6470',0,.3,0);b(.1,.1,.1,'*ff4b4b',0,.44,0)}},
  {n:'Left arm',p:[-.48,.98,0],f:b=>{b(.18,.18,.18,'#e6b422',0,.06,0);b(.14,.34,.14,'#9aa3ad',-.04,-.16,0);b(.16,.06,.16,'#5a6470',-.04,-.35,0);b(.05,.12,.12,'#7a838e',-.1,-.44,0);b(.05,.12,.12,'#7a838e',.02,-.44,0)}},
  {n:'Right arm',p:[.48,.98,0],f:b=>{b(.18,.18,.18,'#e6b422',0,.06,0);b(.14,.34,.14,'#9aa3ad',.04,-.16,0);b(.16,.06,.16,'#5a6470',.04,-.35,0);b(.05,.12,.12,'#7a838e',.1,-.44,0);b(.05,.12,.12,'#7a838e',-.02,-.44,0)}}]},
 {id:'train',n:'Steam Engine',parts:[
  {n:'Chassis',p:[0,.2,0],f:b=>{b(1.5,.1,.56,'#1d1d22',0,0,0);[-.5,0,.5].forEach(x=>[-1,1].forEach(s=>{b(.3,.3,.08,'#c0392b',x,-.06,s*.32);b(.12,.12,.09,'#e6b422',x,-.06,s*.32)}));b(1.3,.04,.04,'#e6b422',0,-.06,.37);b(1.3,.04,.04,'#e6b422',0,-.06,-.37);
   [-1,1].forEach(s=>b(.06,.1,.5,'#c0392b',s*.78,.02,0))}},
  {n:'Boiler',p:[.25,.52,0],f:b=>{b(.9,.4,.44,'#2e8b4e',0,0,0);b(.9,.32,.52,'#2e8b4e',0,0,0);b(.9,.5,.32,'#2e8b4e',0,0,0);[-.3,0,.3].forEach(x=>b(.06,.52,.54,'#e6b422',x,0,0));b(.08,.44,.44,'#1d1d22',.46,0,0);b(.04,.12,.12,'*fff1b8',.5,.1,0)}},
  {n:'Cab',p:[-.5,.68,0],f:b=>{b(.5,.66,.58,'#c0392b',0,0,0);[-1,1].forEach(s=>b(.26,.22,.02,'*ffe3a0',0,.12,s*.3));b(.64,.08,.7,'#1d1d22',0,.37,0);b(.6,.06,.66,'#e6b422',0,.32,0);b(.08,.3,.6,'#a03024',-.26,-.12,0)}},
  {n:'Chimney',p:[.55,.98,0],f:b=>{b(.16,.3,.16,'#1d1d22',0,0,0);b(.26,.08,.26,'#1d1d22',0,.18,0);b(.3,.06,.3,'#e6b422',0,.24,0);b(.18,.12,.18,'#e6b422',-.3,-.06,0);b(.1,.08,.1,'#c8a020',-.3,.04,0)}},
  {n:'Cowcatcher',p:[.86,.24,0],f:b=>{for(let i=0;i<5;i++)b(.08,.24,.06,'#e6b422',.04+(Math.abs(i-2))*-.04,0,-.2+i*.1,0,0,.4);b(.08,.06,.56,'#c0392b',-.02,.12,0);b(.14,.14,.14,'#1d1d22',-.04,.28,0);b(.1,.1,.04,'*fff6c8',.02,.28,.0)}}]},
 {id:'rocket',n:'Star Rocket',parts:[
  {n:'Fins',p:[0,.28,0],f:b=>{[0,1,2,3].forEach(i=>{const q=i/4*Math.PI*2;b(.06,.44,.3,'#e74c3c',Math.cos(q)*.28,0,Math.sin(q)*.28,-q);b(.06,.16,.12,'#e74c3c',Math.cos(q)*.4,-.16,Math.sin(q)*.4,-q)});b(.4,.12,.4,'#f4f4f4',0,.16,0)}},
  {n:'Engine',p:[0,.12,0],f:b=>{b(.28,.14,.28,'#5a6470',0,0,0);b(.36,.08,.36,'#7a838e',0,-.1,0);b(.2,.12,.2,'*ffb938',0,-.2,0);b(.12,.1,.12,'*fff1b8',0,-.28,0)}},
  {n:'Body',p:[0,.78,0],f:b=>{b(.44,.8,.44,'#f4f4f4',0,0,0);b(.5,.7,.36,'#f4f4f4',0,0,0);b(.36,.7,.5,'#f4f4f4',0,0,0);b(.52,.08,.52,'#3498db',0,.26,0);b(.52,.08,.52,'#3498db',0,-.26,0);for(let i=0;i<5;i++){const q=i/5*Math.PI*2;b(.06,.06,.06,'#f1c40f',Math.cos(q)*.27,-.06,Math.sin(q)*.27)}}},
  {n:'Window',p:[0,.92,.24],f:b=>{for(let i=0;i<8;i++){const q=i/8*Math.PI*2;b(.07,.07,.06,'#e6b422',Math.cos(q)*.13,Math.sin(q)*.13,0)}b(.2,.2,.04,'*7dfcff',0,0,.01);b(.06,.06,.05,'#fff',-.05,.05,.02)}},
  {n:'Nose cone',p:[0,1.38,0],f:b=>{[.42,.34,.26,.18,.1].forEach((w,i)=>b(w,.1,w,i%2?'#e74c3c':'#c0392b',0,i*.1,0));b(.06,.14,.06,'#f1c40f',0,.52,0);b(.12,.12,.12,'*ffe066',0,.62,0)}}]},
 {id:'deer',n:'Rocking Reindeer',parts:[
  {n:'Rockers',p:[0,.1,0],f:b=>{[-1,1].forEach(s=>{for(let i=0;i<9;i++){const a=(i-4)/4*.62;b(.08,.08,.24,'#c0392b',s*.28,(1-Math.cos(a))*.75,Math.sin(a)*.75,0,-a)}});b(.64,.06,.08,'#e6b422',0,.06,-.4);b(.64,.06,.08,'#e6b422',0,.06,.4)}},
  {n:'Legs',p:[0,.36,0],f:b=>{[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>{b(.1,.36,.1,'#a0673a',a*.2,0,c*.3);b(.12,.08,.12,'#3a2a1a',a*.2,-.18,c*.3)})}},
  {n:'Body',p:[0,.68,0],f:b=>{b(.4,.32,.82,'#a0673a',0,0,0);b(.3,.08,.7,'#ecdcc0',0,-.17,0);b(.44,.12,.34,'#c0392b',0,.2,-.04);b(.46,.04,.36,'#e6b422',0,.27,-.04);[-1,1].forEach(s=>b(.04,.18,.06,'#e6b422',s*.23,.08,-.04));b(.1,.14,.1,'#ecdcc0',0,.06,-.46)}},
  {n:'Head',p:[0,1.12,.42],f:b=>{b(.22,.34,.22,'#a0673a',0,-.12,-.06);b(.26,.24,.36,'#a0673a',0,.08,.06);b(.18,.14,.16,'#ecdcc0',0,.03,.26);b(.1,.1,.06,'*ff3030',0,.06,.35);[-1,1].forEach(s=>{b(.05,.05,.02,'#1a1a1a',s*.08,.14,.22);b(.08,.12,.04,'#8a5530',s*.15,.18,0)})}},
  {n:'Antlers',p:[0,1.44,.4],f:b=>{[-1,1].forEach(s=>{b(.05,.28,.05,'#e6b422',s*.08,.04,0,0,0,-s*.3);b(.05,.2,.05,'#e6b422',s*.18,.18,0,0,0,-s*.8);b(.04,.14,.04,'#e6b422',s*.12,.24,0,0,0,s*.2);b(.12,.04,.04,'#e6b422',s*.24,.28,0)})}}]}];
const TOYC={};
function toyPart(toy,i){const k=toy.id+i;if(!TOYC[k]){const pt=toy.parts[i],b=mkB();pt.f((w,h,d,c,x,y,z,ry,rx,rz)=>bx(b,w,h,d,c,x,y,z,ry,rx,rz));TOYC[k]=b.a}return TOYC[k]}
function toyModel(toy,sc){const g=new THREE.Group();toy.parts.forEach((pt,i)=>{const L2=toyPart(toy,i),pl=L2.filter(o=>String(o[3])[0]!='*'),gl=L2.filter(o=>String(o[3])[0]=='*');const q=grp(g,pt.p[0],pt.p[1],pt.p[2]);if(pl.length)q.add(new THREE.Mesh(geoOf(pl),lam()));if(gl.length)q.add(new THREE.Mesh(geoOf(gl),glowMat()))});if(sc)g.scale.setScalar(sc);return g}

/* =====================================================================================================================
   LIFE IN THE WORKSHOP: the elves at work, the toy conveyor, the Chief Elf on his podium, Santa outside
   ===================================================================================================================== */
const FILM={on:0};/* the cutscene owns everything while it plays */
const WORK=[];
function worker(job,x,y,z,ry,propK,path){const e=mkElf(1);e.g.position.set(x,y,z);e.g.rotation.y=ry;dynG.add(e.g);if(propK)prop(e,propK);const w={e,job,x,y,z,ry,path,u:Math.random()};WORK.push(w);return w}
const fy=(dx,dz)=>Math.atan2(dx,dz);
worker('paint',-9.5,MEZ.y,-5.1,fy(-10.4+9.5,-4.4+5.1),'brush');
worker('sand',-10.4,MEZ.y,1.75,Math.PI,'sander');
worker('hammer',-3.3,PLAT.y,-.75,0,'hammer');
worker('hammer',-2.3,PLAT.y+2.05,.95,-Math.PI/2,'mallet');
worker('saw',-4.5,PLAT.y,1.45,0,'saw');
worker('box',-6.1,FL,5.3,-Math.PI/2);
worker('wrap',6.75,FL,.9,Math.PI/2,'ribbon');
worker('carry',0,FL,0,0,null,[[-6,6.6],[-2.6,6.9],[3.6,6.4],[7.6,4.6],[3.6,6.4],[-2.6,6.9]]);
/* the scaffold plank the mallet elf stands on */
{const s=grp(dynG,-2.3,PLAT.y+2.0,.6);part(s,.7,.06,1.9,C.wL,0,0,0)}
/* a gift the carrier holds */
{const w=WORK[7],b=grp(w.e.R,0,.52,.24);part(b,.34,.28,.3,C.red,0,0,0);part(b,.35,.29,.06,C.gold,0,0,0);part(b,.06,.29,.31,C.gold,0,0,0);part(b,.12,.06,.12,C.gold,0,.17,0);w.box=b}
/* toys riding the belt */
const BELT=[];for(let i=0;i<6;i++){const g=toyModel(TOYS[i%4],.26);g.position.set(CONV.x,CONV.y+.06,CONV.z0+i*(CONV.z1-CONV.z0)/6);dynG.add(g);BELT.push({g,z:CONV.z0+i*(CONV.z1-CONV.z0)/6,t:0})}
const hitSnd=(x,z,v)=>{if(dist()>26||FILM.on)return;safe(()=>sdHit(130+Math.random()*40,.12,v||.06,[[1,1,1],[2.6,.3,.5]],{jit:.02,rev:.2}),'tap')};
function stepWork(dt,t){const near=dist()<40;if(!near&&!FILM.on)return;
 WORK.forEach(w=>{const e=w.e;elfBase(e);safe(()=>petAnim(e.g,dt),'pa');
  /* the cutscene: everyone stops dead and turns to look at something (FILM.stop = a point in workshop space, FILM.sk 0..1 how far turned) */
  if(FILM.stop){const q=FILM.stop,k=FILM.sk==null?1:FILM.sk,wx=e.g.position.x,wz=e.g.position.z,yaw=Math.atan2(q.x-wx,q.z-wz)-e.g.rotation.y,yw=((yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
   e.R.rotation.y=clamp(yw,-1.4,1.4)*.55*k;elfLook(e,clamp(yw,-1.4,1.4)*.45*k,lerp(0,-.15,k));let jy=0,sq=0,pop=0,fl=0;const a=FILM.ja==null?-1:FILM.ja-(e.sd%1)*.08;
   /* a Looney Tunes take: crouch, shoot straight up stretched long, hang there with eyes popping and arms flailing, drop, squash flat, wobble */
   if(a>=0){if(a<.08){jy=-.03*(a/.08);sq=-.2*(a/.08)}else if(a<.2){const u=(a-.08)/.12;jy=lerp(-.03,.48,1-(1-u)*(1-u));sq=.35*(1-u*.3)}else if(a<.5){jy=.48-(a-.2)*.12;sq=.1*Math.cos((a-.2)*20)*Math.exp(-(a-.2)*6);fl=1}
    else if(a<.62){const u=(a-.5)/.12;jy=lerp(.444,0,u*u);sq=.25*u}else{const b=a-.62;jy=0;sq=-.32*Math.exp(-b*7)*Math.cos(b*20)}pop=a<.12?a/.12:Math.max(.25,1-(a-.12)*1.2)}
   e.R.position.y=jy;e.R.scale.set(1/Math.sqrt(1+sq),1+sq,1/Math.sqrt(1+sq));if(e.P.eyes)e.P.eyes.scale.setScalar(1+pop*.9);
   if(fl){const wv=Math.sin((FILM.ja||0)*38+e.sd*3)*.35;e.P.arm0.rotation.x=e.P.arm1.rotation.x=-.2;e.P.arm0.rotation.z=-2.5+wv;e.P.arm1.rotation.z=2.5-wv}
   else{e.P.arm0.rotation.x=e.P.arm1.rotation.x=lerp(-.3,-.75,k);e.P.arm0.rotation.z=-.35*k;e.P.arm1.rotation.z=.35*k}if(w.box)w.box.visible=w.job!='carry'||true;return}
  if(w.job=='carry'){const P2=w.path,n=P2.length;w.u=(w.u+dt*.065)%1;const f=w.u*n,i=Math.floor(f),k=f-i,a=P2[i],b=P2[(i+1)%n],ke=sm(0,1,k);
   const x=lerp(a[0],b[0],ke),z=lerp(a[1],b[1],ke),dx=b[0]-a[0],dz=b[1]-a[1];e.g.position.set(x,FL,z);const yaw=Math.atan2(dx,dz);e.g.rotation.y+=(((yaw-e.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*6);
   const sp=Math.sin(k*Math.PI);w.ph=(w.ph||0)+dt*9*sp;elfWalk(e,w.ph,sp);e.P.arm0.rotation.x=e.P.arm1.rotation.x=-1.25;e.P.arm0.rotation.z=-.2;e.P.arm1.rotation.z=.2;w.box.visible=i<2||i>3}
  else{if(elfWork(e,w.job,t+w.u*9))hitSnd(w.x,w.z);if(w.job=='hammer'&&Math.random()<dt*1.2&&inK>.5)emit(w.x+Math.sin(w.ry)*.6,w.y+.5,w.z+Math.cos(w.ry)*.6,2,{colors:['#e8c690','#d9b27a'],speed:.6,up:1.2,size:.05,life:.6,floor:w.y})}});
 BELT.forEach(b=>{b.z+=dt*.45;b.t+=dt;if(b.z>CONV.z1+.2){b.z=CONV.z0-.1;b.t=0}const k=sm(CONV.z1-.4,CONV.z1+.2,b.z),ks=sm(CONV.z0-.1,CONV.z0+.4,b.z);b.g.position.set(CONV.x,CONV.y+.06+Math.abs(Math.sin(b.t*10))*.01,b.z+k*.4);b.g.position.y-=k*.5;b.g.scale.setScalar(.26*Math.max(.01,Math.min(ks,1-k)));b.g.rotation.y=b.t*.2})}

/* ---------- the Chief Elf on his podium ---------- */
const CH=mkChief();CH.root.position.set(POD.x,POD.y,POD.z+.15);dynG.add(CH.root);
CH.home=[POD.x,POD.y,POD.z+.15];CH.fk=.9;CH.hy=.3;CH.hc=()=>{CH.root.updateMatrixWorld(true);return CH.head.localToWorld(new THREE.Vector3(0,.32,0))};CH.yaw=()=>CH.root.rotation.y+CH.look*.6+.12;
let chiefBusy=0;
function chiefIdle(dt){if(chiefBusy||FILM.on)return;const A=CH,wx=LX+A.root.position.x,wz=LZ+A.root.position.z,dx=P.x-wx,dz=P.z-wz,near=Math.hypot(dx,dz)<14&&inside(P.x,P.z);
 const want=near?clamp(Math.atan2(dx,dz)-A.root.rotation.y,-.8,.8):Math.sin(A.t*.3)*.4;A.look+=(want-A.look)*Math.min(1,dt*3);A.tilt=near?.08:Math.sin(A.t*.4)*.05;
 A.frown=.55+Math.sin(A.t*.23)*.2;chiefApply(A,dt)}
/* speech bubble over his head (follows the game camera) */
const bub=document.createElement('div');bub.id='ewsbub';document.body.appendChild(bub);let bubT=0,bubAt=null;
function bubble(t,sec,at){bub.textContent=t;bub.classList.add('on');bubT=sec||3;bubAt=at||null}
function stepBubble(dt){if(bubT>0){bubT-=dt;if(bubT<=0)bub.classList.remove('on')}if(!bub.classList.contains('on'))return;
 const v=bubAt?bubAt():CH.head.localToWorld(new THREE.Vector3(0,1.25,0));v.project(cam);bub.style.left=((v.x*.5+.5)*innerWidth)+'px';bub.style.top=((-v.y*.5+.5)*innerHeight)+'px'}
function chiefGreet(){const s=st();if(DLG().open||chiefBusy)return;bubble(!s.seen?'You there! Come here.':s.c>0?'Pieces? Bring them HERE.':s.h>=5?'The bench is yours. Get building.':pk(['Back to work, everyone!','No dawdling in my workshop.','Hmph. Visitors.']),3)}
const DLG=()=>{try{return L.dlg()}catch(e){return{}}};

/* ---------- Santa stands outside now, full and happy ---------- */
const SH={g:new THREE.Group(),on:0,t:0};SH.g.position.set(-6.4,-.48,HD+6.2);dynG.add(SH.g);
let SANTA_OLD=null;
function santaHome(on){const A=L.SANTA;if(!A||!A.root)return;
 if(on&&!SH.on){SANTA_OLD=[A.root.parent,A.root.position.clone(),A.root.rotation.y];SH.g.add(A.root);A.root.position.set(0,.48,0);A.root.rotation.y=.5;A.busy=0;A.g=1.62;A.bw=1.55;safe(()=>L.applySanta(),'as');SH.on=1}
 else if(!on&&SH.on){if(SANTA_OLD&&SANTA_OLD[0]){SANTA_OLD[0].add(A.root);A.root.position.copy(SANTA_OLD[1]);A.root.rotation.y=SANTA_OLD[2]}safe(()=>L.syncSanta(true),'ss');SH.on=0}}
function santaIdle(dt){if(!SH.on||FILM.on)return;const A=L.SANTA;if(!A||A.root.parent!==SH.g)return;SH.t+=dt;const t=SH.t;
 if(DLG().open&&DLG().cfg&&DLG().cfg.rig===A){}else{A.open+=((A.talk||0)-A.open)*Math.min(1,dt*16)}
 A.nextBlink-=dt;if(A.nextBlink<0){A.nextBlink=2+Math.random()*3;A.blinkT=.16}if(A.blinkT>0){A.blinkT-=dt;A.blink=Math.sin((1-A.blinkT/.16)*Math.PI)}else A.blink=0;
 const wx=LX+SH.g.position.x,wz=LZ+SH.g.position.z,dx=P.x-wx,dz=P.z-wz,near=Math.hypot(dx,dz)<10;A.look+=((near?clamp(Math.atan2(dx,dz)-A.root.rotation.y,-.75,.75):Math.sin(t*.4)*.3)-A.look)*Math.min(1,dt*4);
 A.breath=Math.sin(t*1.6);A.tilt=Math.sin(t*.7)*.025;A.sway=Math.sin(t*.5)*.03;
 /* he pats his full belly now and then */
 const pat=Math.max(0,Math.sin(t*.55))*(Math.sin(t*.13)>0?1:0);A.armOv=pat>.05?[-.55-pat*.25+Math.sin(t*9)*.08*pat,-.55-pat*.25+Math.sin(t*9+1)*.08*pat]:null;A.armZ=pat>.05?[.45*pat,-.45*pat]:null;A.swing=[Math.sin(t*1.3)*.05,Math.sin(t*1.3+2)*.05];
 A.cheek=.3;safe(()=>L.applySanta(),'as')}
function talkSanta(){const A=L.SANTA;if(!A)return;A.talk=0;L.talkTo({name:'SANTA',sub:'outside the Elf Workshop',rig:A,theme:null,songbook:true,lines:pk([
 ["Ho ho ho! Look at it! The Elf Workshop! My elves haven't stopped hammering since it went up.","That rascal from the shelf blew our toys all over town. Help the Chief Elf put them back together and he'll reward you with a GREEN present.","Mind him, though. His bark is worse than his bite. Mostly."],
 ["Oof. I'm still full, you know. Best meal of the year, thanks to you.","Look for the green sparkles around town. Those are the broken toy pieces. Five of them make a toy!"]])})}

/* ---------- interactions ---------- */
INT.push({get x(){return LX+CH.root.position.x},get z(){return LZ+CH.root.position.z+1.6},get r(){return ON&&mode_()=='play'&&!chiefBusy&&!FILM.on&&inside(P.x,P.z)?3.4:0},get l(){const s=st();return s.c>0&&s.h<5?'Hand pieces to the Chief Elf':'Talk to the Chief Elf'},a:()=>chiefTalk()});
INT.push({x:LX+BENCH.x,z:LZ+BENCH.z+1.2,get r(){return ON&&mode_()=='play'&&!chiefBusy&&!FILM.on&&!PRES.on?2.6:0},get l(){return st().h>=5?'Build a toy at the workbench':'Workbench (needs 5 pieces)'},a:()=>{if(st().h>=5)benchOpen();else bubble('Five pieces first! Hand them to me.',2.6)}});
INT.push({get x(){return LX+SH.g.position.x},get z(){return LZ+SH.g.position.z+.6},get r(){return ON&&SH.on&&mode_()=='play'&&!FILM.on?2.6:0},l:'Talk to Santa',a:()=>talkSanta()});
INT.push({get x(){return LX+PRES.g.position.x},get z(){return LZ+PRES.g.position.z},get r(){return ON&&PRES.on&&PRES.ready&&mode_()=='play'&&!chiefBusy?2.4:0},l:'Open the green present',a:()=>openGreen()});

/* =====================================================================================================================
   BROKEN TOY PIECES around the map (the lodge's treat system, in green)
   ===================================================================================================================== */
const NPC_N=30,COOLDOWN=150,GAP=40;
const PCS=new THREE.Group();PCS.name='toyPieces';WORLD.add(PCS);let ACTIVE=[];
const beamTex=(()=>{const cv=document.createElement('canvas');cv.width=8;cv.height=64;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(120,255,170,0)');g.addColorStop(.7,'rgba(120,255,170,.5)');g.addColorStop(1,'rgba(200,255,220,.9)');c.fillStyle=g;c.fillRect(0,0,8,64);return new THREE.CanvasTexture(cv)})();
const beamMat=new THREE.MeshBasicMaterial({map:beamTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});beamMat.userData.xms=1;
const beamGeo=new THREE.PlaneGeometry(1.1,5),ringGeo=new THREE.RingGeometry(.55,.72,16),ringMat=new THREE.MeshBasicMaterial({color:0x7dffb0,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});
const shGeo=new THREE.CircleGeometry(.5,10),shMat=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.25,depthWrite:false});
const RING=[[3,0],[-3,0],[0,3],[0,-3],[2.1,2.1],[-2.1,2.1],[2.1,-2.1],[-2.1,-2.1]];
function clearAt(x,z){try{if(hit(x,z,1.4))return false;if(RING.some(q=>hit(x+q[0],z+q[1],.5)))return false}catch(e){return false}return !(x>LX-HW-8&&x<LX+HW+8&&z>LZ-HD-8&&z<LZ+HD+18)}
function randSpot(others){const x0=Math.max(-100,WB[0]+10),x1=Math.min(650,WB[1]-10),z0=Math.max(-125,WB[2]+10),z1=Math.min(100,WB[3]-10),isl=q=>!window.FW_ISLAND||FW_ISLAND.inside(q[0],q[1]);
 for(let n=0;n<140;n++){const x=Math.round((x0+Math.random()*(x1-x0))*10)/10,z=Math.round((z0+Math.random()*(z1-z0))*10)/10;if(clearAt(x,z)&&isl([x,z])&&!others.some(q=>Math.hypot(x-q[0],z-q[1])<GAP))return[x,z]}return null}
function placeAt(a,p){a.x=p[0];a.z=p[1];a.g.position.set(p[0],0,p[1])}
function spawnPieces(){PCS.children.slice().forEach(o=>PCS.remove(o));ACTIVE=[];const s=st(),kept=[];
 for(let i=0;i<NPC_N;i++){let p=s.sp[i];if(!Array.isArray(p)||p.length!=2||!(+p[0]==+p[0])||!clearAt(p[0],p[1])||kept.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<GAP*.5)){p=randSpot(kept);if(!p)continue;s.sp[i]=p}
  kept.push(p);const kind=PIECES[i%5],g=new THREE.Group();g.position.set(p[0],0,p[1]);const it=new THREE.Group();it.add(pieceModel(kind));it.scale.setScalar(1.5);g.add(it);
  const b1=new THREE.Mesh(beamGeo,beamMat),b2=new THREE.Mesh(beamGeo,beamMat);b1.position.y=b2.position.y=2.6;b2.rotation.y=Math.PI/2;g.add(b1,b2);
  const ring=new THREE.Mesh(ringGeo,ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=.06;g.add(ring);const sh=new THREE.Mesh(shGeo,shMat);sh.rotation.x=-Math.PI/2;sh.position.y=.03;g.add(sh);
  PCS.add(g);ACTIVE.push({id:i,kind,x:p[0],z:p[1],g,it,ring,sh,beams:[b1,b2],ph:Math.random()*6,state:'idle',t:0})}
 sv();refreshPieces()}
function refreshPieces(){const s=st(),now=Date.now();ACTIVE.forEach(a=>{if((s.cd[a.id]||0)>now+COOLDOWN*1000+5000)s.cd[a.id]=0;const rd=(s.cd[a.id]||0)<=now;
 if(rd&&a.state=='gone'){const o=ACTIVE.filter(b=>b!==a).map(b=>[b.x,b.z]),np=randSpot(o);if(np){placeAt(a,np);s.sp[a.id]=np;sv()}a.state='idle';a.g.visible=true;a.it.scale.setScalar(.01);a.t=0;a.pop=1;a.beams.forEach(b=>b.visible=true)}
 else if(!rd&&a.state=='idle'&&!a.held){a.state='gone';a.g.visible=false}})}
function collect(a){if(a.state!='idle')return;const s=st();a.state='fly';a.t=0;s.c++;s.cd[a.id]=Date.now()+COOLDOWN*1000;sv();
 if(!LS('pickup','cane')){try{snd('chime')}catch(e){}}safe(()=>sdHit(880,.18,.1,[[1,1,1],[2.4,.3,.5]],{del:.05,jit:0}),'pk');
 a.beams.forEach(b=>b.visible=false);toast(a.kind);hudSync(1);
 for(let i=0;i<14;i++)emitW(a.x,.9,a.z,['#7dffb0','#ffffff','#ffd75e'])}
/* sparkles in world space (the pieces are not under the workshop group) */
function emitW(x,y,z,cols2){emit(x-LX,y,z-LZ,1,{colors:cols2,speed:2.6,up:3,size:.13,life:.8,floor:0})}
function stepPieces(dt){
 for(const a of ACTIVE){const d=Math.hypot(P.x-a.x,P.z-a.z);
  if(a.state=='idle'){if(d>95&&!a.pop){a.g.visible=false;continue}a.g.visible=true;a.ph+=dt;
   if(a.pop){a.t+=dt;const k=clamp(a.t/.6,0,1);a.it.scale.setScalar(Math.max(.01,1.5*eob(k)));if(k>=1)a.pop=0}
   a.it.position.y=1.0+Math.sin(a.ph*2.2)*.16;a.it.rotation.y=a.ph*1.3;a.it.rotation.z=Math.sin(a.ph*1.7)*.15;a.ring.scale.setScalar(1+Math.sin(a.ph*3)*.12);a.sh.scale.setScalar(1-Math.sin(a.ph*2.2)*.12);a.beams.forEach((b,i)=>{b.scale.x=.8+Math.sin(a.ph*2+i)*.2});
   if(mode_()=='play'&&!FILM.on&&d<1.3)collect(a)}
  else if(a.state=='fly'){a.t+=dt;const k=clamp(a.t/.55,0,1);a.it.position.y=1+k*2.6;a.it.rotation.y+=dt*14;a.it.scale.setScalar(Math.max(.01,1.5*(1-k)));if(k>=1){a.state='gone';a.g.visible=false}}
  else if(a.state=='gone'){a.cd=(a.cd||0)+dt;if(a.cd>1){a.cd=0;refreshPieces()}}}
 if(TOASTT>0){TOASTT-=dt;if(TOASTT<=0&&TOASTE)TOASTE.classList.remove('on')}}
/* little pictures of the pieces (rendered once with a tiny WebGL context) */
const ICON={};let IR=null,IS=null,IC=null;
function icon(k,sz){const key=k+(sz||48);if(ICON[key])return ICON[key];return safe(()=>{if(!IR){IR=new THREE.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true});IR.setPixelRatio(1);IS=new THREE.Scene();IS.add(new THREE.AmbientLight(0xfff4e6,.7));const l=new THREE.DirectionalLight(0xffe2b0,.8);l.position.set(3,6,5);IS.add(l);IC=new THREE.PerspectiveCamera(30,1,.1,30)}
 IR.setSize(sz||48,sz||48);const g=k=='green'?greenCrate(1):pieceModel(k);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),s2=bb.getSize(new THREE.Vector3());g.position.set(-c.x,-c.y,-c.z);const w=new THREE.Group();w.add(g);w.rotation.set(.35,-.6,0);IS.add(w);
 const rad=Math.max(s2.x,s2.y,s2.z);IC.position.set(0,0,rad*2.6);IC.lookAt(0,0,0);IR.render(IS,IC);IS.remove(w);return ICON[key]=IR.domElement.toDataURL()},'icon')||''}
let TOASTE=null,TOASTT=0;
function toast(kind){const s=st(),e=TOASTE||(TOASTE=document.createElement('div'));e.id='ewstoast';e.innerHTML=`<img src="${icon(kind)}" alt=""><span><b>+1 ${PNAME[kind]}</b><small>You have ${s.c} broken piece${s.c==1?'':'s'}. Take them to the Chief Elf in the Elf Workshop.</small></span>`;if(!e.parentNode)document.body.appendChild(e);e.classList.remove('on');void e.offsetWidth;e.classList.add('on');TOASTT=3.2}
const hud=document.createElement('div');hud.id='ewshud';document.body.appendChild(hud);let hudK='';
function hudSync(force){const s=st(),show=ON&&(s.c>0||s.h>0)&&mode_()=='play'&&!away()&&!FILM.on,k=show?s.c+'|'+s.h:'';if(k==hudK&&!force)return;hudK=k;hud.style.display=show?'flex':'none';
 if(show)hud.innerHTML=`<span title="Broken toy pieces you carry"><img src="${icon('gear')}" alt="">${s.c}</span><i>${Array.from({length:5},(_,i)=>`<em class="${i<s.h?'on':''}"></em>`).join('')}</i><small>${s.h>=5?'Build a toy at the workbench':'Hand them to the Chief Elf'}</small>`}

/* =====================================================================================================================
   THE CHIEF ELF TALKS (through the lodge's talk box, themed green)
   ===================================================================================================================== */
const say=(lines,buttons)=>{CH.talk=0;return L.talkTo({name:'CHIEF ELF',sub:'Elf Workshop',rig:CH,theme:'ews',pitch:82,lines,buttons})};
function chiefTalk(){const s=st();if(chiefBusy||DLG().open)return;
 if(!s.seen){s.seen=1;sv();return say(["So. You're the one Santa won't stop talking about.","I am the Chief Elf. I run this workshop. And I do NOT like surprises.","That little menace from the shelf threw a bomb in our toy sack. Broken toys all over town!","Broken pieces are lying everywhere: the park, the meadows, the streets. Look for the green sparkles.","Bring me five pieces and I'll let you use a workbench. Build me a proper toy and there's a GREEN present in it for you.","Well? What are you waiting for? Go!"],[{label:'WHERE ARE THE PIECES?',fn:where}])}
 if(s.pr&&!s.pr.done)return say(["Your present is still sitting by the workbench. Open it before somebody wraps it again."],[{label:'OPEN THE PRESENT',go:1,fn:()=>{if(!PRES.on)placeGreen(true,s.pr);openGreen()}}]);
 if(s.h>=5)return say([pk(["Five pieces. That's a toy's worth. The workbench is yours.","Don't just stand there. Workbench. Now. Build something I can be proud of."])],[{label:'GO TO THE WORKBENCH',go:1,fn:()=>benchOpen()}]);
 if(s.c>0){const n=Math.min(s.c,5-s.h);return say([n==1?"One piece? Hmph. Hand it over.":"You've got "+s.c+" pieces. Let's see them."],[{label:'HAND IN '+n+' PIECE'+(n>1?'S':''),go:1,fn:()=>handIn(n)}])}
 say([pk(["No pieces? Then why are you standing in my workshop?","Empty pockets. Again. The pieces won't find themselves!","I count zero pieces in your hands. Zero."]),"That's "+s.h+" of 5 so far. Out you go. Look for the green sparkles."],[{label:'WHERE ARE THE PIECES?',fn:where},{label:'HOW IT WORKS',fn:()=>{s.seen=0;chiefTalk()}}])}
function where(){const n=ACTIVE.filter(a=>a.state=='idle').length;say(["Everywhere that rascal could throw them. Green sparkly beams, you can't miss them.","The little map in the corner shows the ones near you. Walk into a piece to pick it up.",n?n+" pieces are out there right now. Go and get them!":"The elves are gathering the next lot. Give them a minute."])}
/* the pieces fly from your hands into his crate, he counts them on his clipboard */
function handIn(n){const s=st();if(n<1)return;chiefBusy=1;s.c-=n;s.h=Math.min(5,s.h+n);sv();hudSync(1);
 const A=CH,from=new THREE.Vector3(P.x-LX,1.2,P.z-LZ);let i=0;const crate=new THREE.Vector3(A.root.position.x-.9,A.root.position.y+1.3,A.root.position.z+.4);
 A.look=clamp(Math.atan2(P.x-LX-A.root.position.x,P.z-LZ-A.root.position.z),-.8,.8);
 const fly=()=>{if(i>=n){setTimeout(()=>{chiefBusy=0;A.armsOv=null;const h=st().h;say([h>=5?"Five! That's a full set. Right then. The workbench is yours. Build me a toy!":"That's "+h+" of 5. Keep looking. Chop chop!"],h>=5?[{label:'GO TO THE WORKBENCH',go:1,fn:()=>benchOpen()}]:[])},650);return}
  const k=PIECES[(s.h-n+i)%5],m=pieceModel(k);m.scale.setScalar(.9);dynG.add(m);const t0=performance.now(),dur=520,j=i++;
  safe(()=>sdHit(660+j*90,.18,.1,[[1,1,1],[2,.3,.5]],{jit:0}),'hand');
  const step=()=>{const k2=Math.min(1,(performance.now()-t0)/dur),e=sm(0,1,k2);m.position.set(lerp(from.x,crate.x,e),lerp(from.y,crate.y,e)+Math.sin(k2*Math.PI)*1.6,lerp(from.z,crate.z,e));m.rotation.set(k2*7,k2*5,0);m.scale.setScalar(.9*(1-sm(.8,1,k2)*.8));
   if(k2<1)requestAnimationFrame(step);else{dynG.remove(m);emit(crate.x,crate.y,crate.z,8,{colors:['#7dffb0','#ffd75e','#fff'],speed:1.6,up:2,size:.09,life:.6,floor:FL});if(!LS('pop'))safe(()=>sdHit(330,.15,.12,[[1,1,1]],{}),'pop')}};step();
  setTimeout(fly,260)};
 /* he holds out his crate-hand for them */
 A.armsOv=[[-.4,-.1,-1.0],[-1.2,.3,-.5]];chiefApply(A,0);fly()}

/* =====================================================================================================================
   THE GREEN PRESENT: rolled and saved the moment the toy is finished, opened in the advent calendar's present card
   ===================================================================================================================== */
const GREEN={'#c0392b':'#2e9e55','#a3202f':'#1f7a3e','#f4f4f4':'#d23a3a','#e6b422':'#ffd75e'};
function greenCrate(sz){const it=window.FW_ADVENT.itemModel('x:crate',sz||1.3);it.traverse(o=>{if(o.isMesh&&o.material){const m=o.material.clone();const hex='#'+m.color.getHexString();if(GREEN[hex])m.color.set(GREEN[hex]);o.material=m;o._gdyn=1}});return it}
const PRES={on:false,ready:false,g:new THREE.Group(),phase:'',t:0};PRES.g.visible=false;dynG.add(PRES.g);
PRES.m=greenCrate(1.1);PRES.g.add(PRES.m);
PRES.beam=[0,1].map(i=>{const b=new THREE.Mesh(beamGeo,beamMat);b.position.y=2.6;b.rotation.y=i*Math.PI/2;PRES.g.add(b);return b});
PRES.glow=new THREE.Mesh(ringGeo,ringMat.clone());PRES.glow.rotation.x=-Math.PI/2;PRES.glow.position.y=.06;PRES.glow.scale.setScalar(1.8);PRES.g.add(PRES.glow);
const PRES_AT=[BENCH.x-1.6,BENCH.z+1.9];
function placeGreen(rest,pr){PRES.on=true;PRES.g.visible=true;PRES.pr=pr;PRES.g.position.set(PRES_AT[0],FL,PRES_AT[1]);PRES.g.rotation.y=.4;PRES.m.position.set(0,0,0);PRES.m.rotation.set(0,0,0);PRES.m.scale.setScalar(1);PRES.ready=!!rest;PRES.phase=rest?'rest':'';PRES.beam.forEach(b=>b.visible=!!rest);PRES.glow.visible=!!rest}
function stepPres(dt,t){if(!PRES.on||PRES.phase!='rest')return;PRES.beam.forEach(b=>{b.scale.x=.9+Math.sin(t*2.4)*.15});PRES.glow.scale.setScalar(1.8+Math.sin(t*3)*.18);PRES.m.scale.setScalar(1+Math.sin(t*2.8)*.025)}
const RAR={2:620,5:240,3:115,4:25};
function rollGreen(){const GI=window.FW_WORKSHOP_ITEMS,cr=window.FW_ADVENT.crate,LI=window.FW_LODGE_ITEMS;let r=Math.random()*1000,t=2;for(const k of[2,5,3,4]){if(r<RAR[k]){t=k;break}r-=RAR[k];t=k}
 const pool=k=>(GI?GI.byTier(k):[]).filter(o=>!cr.owned(o)),pick=c=>{const tot=c.reduce((a,o)=>a+(o.w||1),0);let q=Math.random()*tot,o=c[c.length-1];for(const x of c){if(q<(x.w||1)){o=x;break}q-=x.w||1}return{o,pc:Math.round((o.w||1)/tot*1000)/10}};
 let c=pool(t);if(!c.length)for(const k of[t,2,5,3,4]){c=pool(k);if(c.length){t=k;break}}
 if(c.length){const{o,pc}=pick(c),pr=prizeOf(o);pr.rar=t;pr.note=(pr.note||'')+' Chance inside '+(['','','Ember','Aurora','Starlight','Exotic'][t])+' green presents: '+(pc<1?'under 1':pc)+'%.';return pr}
 /* every green prize owned: Santa's own list, then the calendar pool */
 const c2=LI?LI.byTier(t).filter(o=>!cr.owned(o)&&!o.adv):[];if(c2.length){const pr=prizeOf(pick(c2).o);pr.rar=t;return pr}
 return Object.assign(cr.prizeFrom(pk(cr.pool())),{rar:t})}
function prizeOf(o){const r={t:o.t,k:o.k,n:o.n,rar:o.tier,green:1};
 if(o.t=='f'){r.key=o.key;r.note='Delivered to your Storage. Press F at home to place it.'}
 if(o.t=='c'){r.i=o.i;r.note='Top speed '+((CARS[o.i]&&CARS[o.i].mph)||80)+' mph. It is parked outside your house: walk up to it and press E.'+(S.garage?'':' Your garage is unlocked too.')}
 if(o.t=='p'){r.i=o.i;r.note=(S.pets||[]).length<3?'Your new pet follows you around now and adds +1 song quality.':'A new pet for your crew. Press P to put it in one of your three pet slots.'}
 return r}
/* the advent card's present is the red crate; for the green one its shared materials are tinted green while the card is open */
let TINT=null;
function tintCards(on){safe(()=>{if(on&&!TINT){TINT=[];window.FW_ADVENT.itemModel('x:crate',1).traverse(o=>{if(o.isMesh&&o.material&&!TINT.some(q=>q[0]===o.material)){const hex='#'+o.material.color.getHexString();if(GREEN[hex]){TINT.push([o.material,hex]);o.material.color.set(GREEN[hex])}}})}
 else if(!on&&TINT){TINT.forEach(([m,h])=>m.color.set(h));TINT=null}},'tint')}
function openGreen(){const s=st();if(!(s.pr&&!s.pr.done))return;if(!PRES.on)placeGreen(true,s.pr);if(!PRES.ready||chiefBusy)return;if(!(mode_()=='play'||mode_()=='menu'))return;const AD=window.FW_ADVENT;if(!AD||typeof AD.gift!='function')return;
 chiefBusy=1;PRES.phase='opening';PRES.ready=false;
 const t0=performance.now();const rattle=()=>{const k=Math.min(1,(performance.now()-t0)/750);PRES.m.rotation.z=Math.sin(k*62)*.1*k;PRES.m.position.y=Math.abs(Math.sin(k*24))*.06*k;if(k<1)requestAnimationFrame(rattle);else{PRES.m.rotation.set(0,0,0);PRES.m.position.y=0}};rattle();
 for(let i=0;i<5;i++)setTimeout(()=>{if(!LS('bounce',3+i))safe(()=>sdHit(520*Math.pow(1.12,i),.12,.14,[[1,1,1],[2,.2,.4]],{jit:0}),'tick')},i*140);
 setTimeout(()=>{emit(PRES.g.position.x,FL+.9,PRES.g.position.z,26,{colors:['#7dffb0','#ffffff','#ffd75e'],speed:3,up:3.4,size:.14,life:1,grav:6,floor:FL+.02});
  tintCards(true);
  const ok=safe(()=>AD.gift({title:"THE CHIEF ELF'S PRESENT",name:'Green Present',prize:s.pr,
   note:"You built a toy and the Chief Elf actually smiled. Probably. The first spin shows how rare it is (Ember, Exotic, Aurora or Starlight), the second what is inside: workshop furniture, pets and cars you can only get from green presents.",
   tierNames:{5:'Exotic'},rarity:{2:50,5:26,3:17,4:7},theme:'xm',
   snd:{tick:(t,sl)=>LS('tick',t,sl),hb:v=>LS('hb',v),charge:i=>LS('charge',i),land:t=>LS('land',t),rarity:t=>LS('rarity',t),claim:()=>LS('claim'),open:()=>LS('sparkle',4)},
   pool:t=>{const GI=window.FW_WORKSHOP_ITEMS;return GI?GI.byTier(t).map(o=>({k:o.k,n:o.n,tier:o.tier})):[]},
   onClaim:()=>{const q=st();if(q.pr){q.pr.done=1;q.got=(q.got||0)+1;sv()}},onClose:greenClosed}),'gift');
  if(ok){const r=document.getElementById('advr');if(r)r.classList.add('xg')}else greenClosed()},800)}
function greenClosed(){const s=st();chiefBusy=0;tintCards(false);if(mode_()=='menu'&&!DLG().open)mode='play';
 if(s.pr&&s.pr.done){emit(PRES.g.position.x,FL+.5,PRES.g.position.z,26,{colors:['#ffffff','#7dffb0','#ffd75e'],speed:3,up:3,size:.16,life:1,grav:5,floor:FL});PRES.g.visible=false;PRES.on=false;s.pr=null;sv();bubble(pk(['Hmph. Well done. Now go and find more pieces!','Not bad. Not bad at all. Back to work!']),3.4)}
 else if(PRES.on){PRES.phase='rest';PRES.ready=true;PRES.beam.forEach(b=>b.visible=true);PRES.glow.visible=true}}

/* =====================================================================================================================
   THE CHIEF ELF HANDS YOU THE PRESENT (after the toy is finished): he stomps down from his podium, holds it out, it hops to the floor
   ===================================================================================================================== */
const HAND={on:0,t:0,path:null,held:null};
function handover(){const s=st();if(!s.pr||s.pr.done)return;chiefBusy=1;HAND.on=1;HAND.t=0;HAND.gave=0;
 P.x=LX+BENCH.x-.6;P.z=LZ+BENCH.z+1.55;
 const A=CH,h=CH.home,stand=[PRES_AT[0]-.2,PRES_AT[1]-1.2];
 HAND.path=[[h[0],h[2]],[h[0],h[2]+1.9],[stand[0],stand[1]]];HAND.seg=0;HAND.u=0;HAND.ret=0;
 const it=greenCrate(.62);HAND.held=it;it.position.set(0,1.05,.62);it.visible=false;A.root.add(it);
 if(mode_()=='play'){try{$('ui').innerHTML=''}catch(e){}mode='menu'}
 bubble("Hmph. Let me see that.",2.4)}
function stepHand(dt){if(!HAND.on)return;const A=CH;HAND.t+=dt;
 const walkTo=(ax,az,bx2,bz2,sp)=>{const d=Math.hypot(bx2-ax,bz2-az);HAND.u+=dt*sp/Math.max(.01,d);const k=Math.min(1,HAND.u);A.root.position.x=lerp(ax,bx2,k);A.root.position.z=lerp(az,bz2,k);
  const yaw=Math.atan2(bx2-ax,bz2-az);A.root.rotation.y+=(((yaw-A.root.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*7);A.walk+=(1-A.walk)*Math.min(1,dt*6);A.ph+=dt*7.5;return k>=1};
 const pa=HAND.path;
 if(!HAND.ret){
  if(HAND.seg<pa.length-1){const a=pa[HAND.seg],b=pa[HAND.seg+1];/* down the podium steps */if(HAND.seg==0)A.root.position.y=lerp(POD.y,FL,sm(0,1,HAND.u));if(walkTo(a[0],a[1],b[0],b[1],1.7)){HAND.seg++;HAND.u=0}}
  else{A.walk*=Math.pow(.02,dt);A.root.rotation.y+=((Math.atan2(P.x-LX-A.root.position.x,P.z-LZ-A.root.position.z)-A.root.rotation.y))*Math.min(1,dt*5);
   if(!HAND.gave){HAND.gave=1;HAND.g0=HAND.t;HAND.held.visible=true;HAND.held.scale.setScalar(.01);bubble("Not bad. Not bad at all. This is for you.",3);safe(()=>LS('sparkle',2),'sp')}
   const k=HAND.t-HAND.g0;HAND.held.scale.setScalar(Math.min(1,eob(clamp(k/.4,0,1))));
   A.armsOv=[[-1.0-Math.sin(k*3)*.04,.12,-.5],[-1.0-Math.sin(k*3)*.04,-.12,-.5]];A.frown=.2;A.tilt=.1;
   if(k>1.9&&HAND.held.parent===A.root){/* the present hops out of his hands onto the floor */const w=new THREE.Vector3();HAND.held.getWorldPosition(w);A.root.remove(HAND.held);HAND.held=null;
    const from=w.sub(root.position),to=new THREE.Vector3(PRES_AT[0],FL,PRES_AT[1]),t0=performance.now();placeGreen(false,st().pr);PRES.g.position.copy(from);PRES.m.scale.setScalar(.56);
    const hop=()=>{const q=Math.min(1,(performance.now()-t0)/650);PRES.g.position.set(lerp(from.x,to.x,q),lerp(from.y,to.y,q)+Math.sin(q*Math.PI)*1.2,lerp(from.z,to.z,q));PRES.m.scale.setScalar(lerp(.56,1,q));PRES.m.rotation.y=q*Math.PI*2;
     if(q<1)requestAnimationFrame(hop);else{PRES.m.rotation.set(0,0,0);placeGreen(true,st().pr);emit(to.x,FL+.1,to.z,14,{colors:['#7dffb0','#fff','#ffd75e'],speed:2,up:1.6,size:.11,life:.7});if(!LS('bounce',1))safe(()=>sdHit(95,.25,.3,[[1,1,1],[2.4,.3,.4]],{bend:.5}),'thud');
      setTimeout(()=>{if(mode_()=='menu'&&!DLG().open)mode='play';chiefBusy=0;openGreen()},500)}};hop();A.armsOv=null;HAND.ret=1;HAND.u=0;HAND.seg=pa.length-1;HAND.wait=1.2}}}
 else{/* back to the podium once the present is open (or after a while) */if(HAND.wait>0){HAND.wait-=dt;A.walk*=Math.pow(.02,dt);return}
  if(PRES.phase=='opening'||document.getElementById('advr'))return;
  if(HAND.seg>0){const a=pa[HAND.seg],b=pa[HAND.seg-1];if(HAND.seg==1)A.root.position.y=lerp(FL,POD.y,sm(0,1,HAND.u));if(walkTo(a[0],a[1],b[0],b[1],1.7)){HAND.seg--;HAND.u=0}}
  else{A.root.rotation.y+=(0-A.root.rotation.y)*Math.min(1,dt*5);A.walk*=Math.pow(.02,dt);if(Math.abs(A.root.rotation.y)<.02){A.root.rotation.y=0;A.root.position.set(...CH.home);A.walk=0;HAND.on=0;if(!PRES.on&&!document.getElementById('advr'))chiefBusy=0}}}
 chiefApply(A,dt)}

/* =====================================================================================================================
   THE WORKBENCH: drag the five parts into the toy's outline
   ===================================================================================================================== */
const BEN={on:0};
function benchOpen(){const s=st();if(BEN.on||s.h<5||chiefBusy||FILM.on)return;if(!(mode_()=='play'||mode_()=='menu'))return;if(DLG().open)return;
 try{$('ui').innerHTML=''}catch(e){}mode='menu';
 const ti=((s.n||0)%TOYS.length),toy=TOYS[ti];let placed=(s.mg[0]===ti&&Array.isArray(s.mg[1]))?s.mg[1].slice(0,5):[0,0,0,0,0];
 const W=document.createElement('div');W.id='ewsbench';W.innerHTML=`<div class=ebw><div class=ebh><b>WORKBENCH</b><span>BUILD THE TOY: <i>${toy.n.toUpperCase()}</i></span><em class=ebp></em><button type=button class=ebx aria-label="Close">X</button></div>
  <div class=ebs><div class=ebtray>${'<div class=ebslot><small></small></div>'.repeat(5)}</div><canvas aria-label="Workbench. Drag each part onto the glowing outline."></canvas><div class=ebhint>DRAG A PART FROM THE TRAY ONTO ITS GLOWING SPOT</div><div class=ebdone><b>TOY COMPLETE!</b><small></small></div></div></div>`;
 document.body.appendChild(W);const cv=W.querySelector('canvas'),stg=W.querySelector('.ebs'),slots=[...W.querySelectorAll('.ebslot')];
 slots.forEach((e,i)=>e.querySelector('small').textContent=toy.parts[i].n.toUpperCase());
 const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false});R.setPixelRatio(1);R.setClearColor(0,0);R.autoClear=false;['outputEncoding','toneMapping','toneMappingExposure'].forEach(q=>{if(q in renderer)R[q]=renderer[q]});
 const SC=new THREE.Scene(),TS=new THREE.Scene(),CAM=new THREE.PerspectiveCamera(34,16/9,.1,60),TC=new THREE.PerspectiveCamera(30,1,.1,30);
 [SC,TS].forEach(sc=>{sc.add(new THREE.AmbientLight(0xfff0dc,.62));const k=new THREE.DirectionalLight(0xfff0d0,.75);k.position.set(2.5,4,4);sc.add(k);const r=new THREE.DirectionalLight(0x9fc8ff,.3);r.position.set(-3,2,-2);sc.add(r)});
 const warm=new THREE.PointLight(0xffb060,.8,8,1.6);warm.position.set(-1.6,2.2,1.2);SC.add(warm);
 CAM.position.set(0,1.75,4.1);CAM.lookAt(0,.82,0);TC.position.set(0,0,3);TC.lookAt(0,0,0);
 /* the bench: plank top, a vice, a lamp, tools lying about, a wall of pegboard behind */
 baked(SC,b=>{for(let i=0;i<9;i++)b(6,.16,.62,['#b57d46','#a9703d','#bf8850'][i%3],0,-.09,-2.2+i*.6);b(6.1,.1,5.6,'#5a3418',0,-.24,.2);
  b(.5,.36,.4,'#33373d',-2.3,.18,.6);b(.2,.1,.6,'#4a4f57',-2.3,.18,.95);b(.7,.06,.06,'#8a5a36',1.9,.03,1.0,.4);b(.16,.14,.24,'#5a5f66',1.62,.07,.88,.4);
  b(.5,.03,.08,'#b8bec6',2.2,.02,.4,-.3);for(let i=0;i<6;i++)b(.06,.05,.06,'#e6b422',-1.6+i*.13,.03,1.3);b(.3,.2,.3,'#c0392b',1.9,.1,-.6);b(.32,.04,.32,'#e6b422',1.9,.21,-.6);
  b(6,3.2,.1,'#c8a070',0,1.5,-2.6);for(let i=0;i<20;i++)for(let j=0;j<8;j++)b(.05,.05,.03,'#7a5a3a',-2.85+i*.3,.3+j*.36,-2.53);
  [[-2.2,'#c0392b'],[-1.6,'#2f6fb5'],[-1.0,'#e6b422'],[1.2,'#5a5f66'],[1.8,'#5a5f66'],[2.4,'#2e8b4e']].forEach(([x,c])=>{b(.07,.8,.05,'#5a5f66',x,1.9,-2.5);b(.16,.3,.08,c,x,1.5,-2.49)});
  for(let i=0;i<18;i++)b(.3,.26,.26,i%2?'#2e8b4e':'#1f6b3a',-2.9+i*.34,2.95-Math.sin(i/17*Math.PI*2)*.12,-2.45)},0,0,0);
 const lampG=baked(SC,b=>{b(.08,1.2,.08,'#33373d',0,.6,0);b(.5,.2,.34,'#2e8b4e',.2,1.2,.1,0,.4);b(.36,.04,.24,'*fff1b8',.22,1.1,.12,0,.4)},-2.6,0,-1.2);
 /* the outline (edges and a faint fill) and the real parts */
 const PARTS2=toy.parts.map((pt,i)=>{const L2=toyPart(toy,i),geoP=geoOf(L2.filter(o=>String(o[3])[0]!='*')),gl=L2.filter(o=>String(o[3])[0]=='*'),geoG=gl.length?geoOf(gl):null,all=geoOf(L2);
  const mk=()=>{const g=new THREE.Group();const m1=new THREE.Mesh(geoP,new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x000000}));g.add(m1);if(geoG)g.add(new THREE.Mesh(geoG,new THREE.MeshBasicMaterial({vertexColors:true})));return g};
  const ghost=new THREE.Group();ghost.position.set(...pt.p);const ln=new THREE.LineSegments(new THREE.EdgesGeometry(all,20),new THREE.LineBasicMaterial({color:0xbfefff,transparent:true,opacity:.22,depthWrite:false}));const fill=new THREE.Mesh(all,new THREE.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.05,depthWrite:false}));ghost.add(fill,ln);SC.add(ghost);
  const real=mk();real.position.set(...pt.p);real.visible=!!placed[i];SC.add(real);
  const tray=mk();TS.add(tray);const bb=new THREE.Box3().setFromBufferAttribute(all.attributes.position),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3());
  tray.children.forEach(m=>m.position.set(-c.x,-c.y,-c.z));const ts=1.25/Math.max(sz.x,sz.y,sz.z);
  return{pt,ghost,ln,fill,real,tray,c,ts,rot:Math.random()*6,hov:0}});
 const toyRoot=SC;let drag=null,done=0,shake=0,sparks=[];
 const sparkG=new THREE.BoxGeometry(1,1,1);
 function burst(p,n,cols2){for(let i=0;i<n;i++){const m=new THREE.Mesh(sparkG,new THREE.MeshBasicMaterial({color:pk(cols2),transparent:true}));m.position.copy(p);const s2=.03+Math.random()*.05;m.scale.setScalar(s2);const a=Math.random()*6.283,u=Math.random()*2-1;SC.add(m);
  sparks.push({m,v:new THREE.Vector3(Math.cos(a)*Math.sqrt(1-u*u),u*.8+.6,Math.sin(a)*Math.sqrt(1-u*u)).multiplyScalar(1.2+Math.random()*2.2),l:.7+Math.random()*.5,t:0})}}
 function count(){return placed.filter(Boolean).length}
 function label(){W.querySelector('.ebp').textContent=count()+'/5';slots.forEach((e,i)=>e.classList.toggle('used',!!placed[i]))}
 label();
 /* sizes: the canvas is drawn at half size and scaled up with hard pixels, like the game */
 let SW=0,SH2=0;function size(){const r=stg.getBoundingClientRect(),w=Math.max(2,Math.round(r.width/2)),h=Math.max(2,Math.round(r.height/2));if(w!==SW||h!==SH2){SW=w;SH2=h;R.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix()}}
 const TRAYH=.24;/* bottom share of the stage that is the tray */
 function slotRect(i){const pad=SW*.02,sw=(SW-pad*6)/5,sh=SH2*TRAYH-pad*1.2;return{x:pad+i*(sw+pad),y:pad*.6,w:sw,h:sh}}/* in canvas pixels from the bottom-left */
 function ndc(e){const r=cv.getBoundingClientRect();return{x:((e.clientX-r.left)/r.width)*2-1,y:-((e.clientY-r.top)/r.height)*2+1,px:(e.clientX-r.left)/r.width*SW,py:(1-(e.clientY-r.top)/r.height)*SH2}}
 const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),0),hitP=new THREE.Vector3();
 function worldAt(n){ray.setFromCamera(new THREE.Vector2(n.x,n.y),CAM);ray.ray.intersectPlane(plane,hitP);return hitP.clone()}
 function slotAt(n){if(n.py>SH2*TRAYH)return -1;for(let i=0;i<5;i++){const r=slotRect(i);if(n.px>=r.x&&n.px<=r.x+r.w)return i}return -1}
 cv.addEventListener('pointerdown',e=>{if(done||drag)return;const n=ndc(e),i=slotAt(n);if(i<0||placed[i])return;e.preventDefault();cv.setPointerCapture(e.pointerId);
  const p=PARTS2[i],w=worldAt(n);drag={i,p,pos:w.clone(),tgt:w.clone(),vx:0,lx:n.x,hot:0,id:e.pointerId};p.real.visible=true;p.real.position.copy(w).sub(p.c);p.real.scale.setScalar(.6);
  if(!LS('pickup','cookie'))safe(()=>sdHit(700,.12,.1,[[1,1,1],[2,.2,.4]],{jit:0}),'pick');W.querySelector('.ebhint').classList.add('off')});
 cv.addEventListener('pointermove',e=>{const n=ndc(e);if(!drag){const i=slotAt(n);PARTS2.forEach((p,j)=>p.hovT=j===i&&!placed[j]?1:0);cv.style.cursor=i>=0&&!placed[i]?'grab':'default';return}
  drag.tgt=worldAt(n).sub(drag.p.c);drag.vx=(n.x-drag.lx)*60;drag.lx=n.x;drag.n=n;cv.style.cursor='grabbing'});
 const up=e=>{if(!drag)return;const d=drag;drag=null;try{cv.releasePointerCapture(d.id)}catch(_){}const tp=new THREE.Vector3(...d.p.pt.p);
  /* forgiving drop: close to its own outline on screen, or anywhere over the toy, and the part flies to its spot */
  if(!d.hot){safe(()=>{const n=e&&e.clientX!=null?ndc(e):d.n;if(!n)return;const sp=v=>{const q=v.clone().project(CAM);return[q.x,q.y]};const asp=SW/SH2;
   const own=sp(tp.clone().add(d.p.c)),dd=Math.hypot((n.x-own[0])*asp,n.y-own[1]);let x0=9,x1=-9,y0=9,y1=-9;PARTS2.forEach(q=>{const c=sp(new THREE.Vector3(...q.pt.p).add(q.c));x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);y0=Math.min(y0,c[1]);y1=Math.max(y1,c[1])});
   const m=.22;if(dd<.45||(n.x>x0-m&&n.x<x1+m&&n.y>y0-m*1.6&&n.y<y1+m*1.6))d.hot=1},'drop')}
  if(d.hot){placed[d.i]=1;const from=d.p.real.position.clone(),t0=performance.now();const snap=()=>{const k=Math.min(1,(performance.now()-t0)/260);d.p.real.position.lerpVectors(from,tp,sm(0,1,k));d.p.real.scale.setScalar(lerp(1.15,1,eob(k)));if(k<1)requestAnimationFrame(snap)};snap();
   shake=.6;burst(tp.clone().add(new THREE.Vector3(0,.1,0)),22,['#7dffb0','#ffd75e','#ffffff']);if(!LS('land',2))safe(()=>sdHit(220,.2,.25,[[1,1,1],[2.4,.3,.5]],{}),'snap');safe(()=>sdHit(1320+count()*120,.4,.08,[[1,1,1],[2,.2,.4]],{del:.06,jit:0,rev:.3}),'chime');
   const s=st();s.mg=[ti,placed.slice()];sv();label();if(count()>=5)finish()}
  else{/* back to the tray */const from=d.p.real.position.clone(),t0=performance.now(),dn=new THREE.Vector3(from.x,-.6,1.4);const back=()=>{const k=Math.min(1,(performance.now()-t0)/240);d.p.real.position.lerpVectors(from,dn,k);d.p.real.scale.setScalar(lerp(1,.4,k));if(k<1)requestAnimationFrame(back);else d.p.real.visible=false};back();safe(()=>sdHit(300,.1,.08,[[1,1,1]],{bend:.6}),'back')}};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 function finish(){done=1;const s=st();s.h=0;s.n=(s.n||0)+1;s.mg=[];s.pr=rollGreen();sv();hudSync(1);
  const t0=performance.now();BEN.glow=t0;safe(()=>LS('rarity',3)||LS('sparkle',4),'fin');[0,1,2,3,4].forEach(i=>safe(()=>sdHit([523,659,784,1047,1319][i],.7,.11,[[1,1,1],[2,.16,.45],[5.4,.05,.18]],{del:.35+i*.09,rev:.3,jit:0}),'run'));
  setTimeout(()=>{const d=W.querySelector('.ebdone');d.querySelector('small').textContent=toy.n.toUpperCase()+' REBUILT. THE CHIEF ELF IS COMING OVER...';d.classList.add('on');for(let i=0;i<4;i++)setTimeout(()=>burst(new THREE.Vector3((Math.random()-.5)*1.6,.4+Math.random()*1.2,0),26,['#7dffb0','#ffd75e','#ff6b6b','#6ab8ff','#fff']),i*180)},500);
  setTimeout(()=>close(true),3400)}
 function close(fin){if(!BEN.on)return;BEN.on=0;cancelAnimationFrame(BEN.raf);removeEventListener('keydown',key,true);W.style.transition='opacity .3s';W.style.opacity='0';setTimeout(()=>{W.remove();try{R.dispose();R.forceContextLoss()}catch(e){}},320);
  if(fin)handover();else{if(mode_()=='menu')mode='play'}}
 const key=e=>{if(e.key=='Escape'&&!done){e.preventDefault();e.stopImmediatePropagation();close(false)}};addEventListener('keydown',key,true);
 W.querySelector('.ebx').onclick=()=>{if(!done)close(false)};
 BEN.on=1;let last=performance.now();
 const frame=now=>{if(!BEN.on)return;BEN.raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;size();const T=now/1000;
  /* dragging: the part trails the pointer with a little tilt, and pulls toward its place once it is close */
  PARTS2.forEach((p,i)=>{const hot=drag&&drag.i===i;const tp=new THREE.Vector3(...p.pt.p);
   if(hot){const want=drag.tgt.clone(),d=want.distanceTo(tp);drag.hot=d<.36;if(drag.hot)want.lerp(tp,.55);p.real.position.lerp(want,Math.min(1,dt*18));p.real.rotation.z=clamp(-drag.vx*.01,-.35,.35)*.6;p.real.rotation.y=Math.sin(T*3)*.08;p.real.scale.setScalar(lerp(p.real.scale.x,drag.hot?1.06:1,Math.min(1,dt*12)))}
   else if(placed[i]){p.real.rotation.z*=.8;p.real.rotation.y*=.8}
   /* outline: faint, lit up for the part you are holding, bright when you are close enough to drop it */
   const lit=hot?(drag.hot?1:.7+Math.sin(T*8)*.2):0;p.ghost.visible=!placed[i];p.ln.material.color.set(hot?(drag.hot?0x7dffb0:0xffe28a):0xbfefff);p.ln.material.opacity=hot?lit:(drag?.1:.22+Math.sin(T*2+i)*.04);p.fill.material.color.set(hot?0x7dffb0:0x9fe8ff);p.fill.material.opacity=hot?.12+lit*.18:.05;
   p.hov+=((p.hovT||0)-p.hov)*Math.min(1,dt*10);p.rot+=dt*(.6+p.hov*1.4)});
  /* finished: the toy lights up warm gold, pulses, then glows softly */
  if(BEN.glow){const k=(now-BEN.glow)/1000,g=k<.6?sm(0,.6,k):Math.max(.25,1-(k-.6)*.5)+Math.sin(k*9)*.06;PARTS2.forEach(p=>p.real.children[0].material.emissive.setRGB(g*.55,g*.42,g*.12));PARTS2.forEach((p,i)=>{p.real.position.y=p.pt.p[1]+Math.sin(k*5-i)*.02*Math.min(1,k)})}
  for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.t+=dt;s.v.y-=4*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=dt*6;s.m.material.opacity=1-s.t/s.l;if(s.t>=s.l){SC.remove(s.m);s.m.material.dispose();sparks.splice(i,1)}}
  shake*=Math.pow(.02,dt);CAM.position.set(Math.sin(T*.4)*.12+(Math.random()-.5)*shake*.06,1.75+Math.sin(T*.5)*.03+(Math.random()-.5)*shake*.06,4.1);CAM.lookAt(0,.82,0);
  warm.intensity=.8+Math.sin(T*7)*.04;
  R.setViewport(0,0,SW,SH2);R.setScissorTest(false);R.clear();R.render(SC,CAM);
  /* the tray: each part spins in its own slot */
  R.setScissorTest(true);PARTS2.forEach((p,i)=>{if(placed[i]||(drag&&drag.i===i))return;const r=slotRect(i);R.setViewport(r.x,r.y,r.w,r.h);R.setScissor(r.x,r.y,r.w,r.h);R.clearDepth();TC.aspect=r.w/r.h;TC.updateProjectionMatrix();
   TS.children.forEach(o=>{if(o.isGroup)o.visible=o===p.tray});p.tray.scale.setScalar(p.ts*(1+p.hov*.18+(count()==0&&i==0?Math.sin(T*5)*.05:0)));p.tray.rotation.set(.3,p.rot,0);R.render(TS,TC)});R.setScissorTest(false)};
 BEN.raf=requestAnimationFrame(frame);
 FW_WORKSHOP.bench={W,placed:()=>placed.slice(),proj:i=>{const r=cv.getBoundingClientRect(),v=new THREE.Vector3(...PARTS2[i].pt.p).add(PARTS2[i].c).project(CAM);return{x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}},slot:i=>{const q=slotRect(i),r=cv.getBoundingClientRect();return{x:r.left+(q.x+q.w/2)/SW*r.width,y:r.bottom-(q.y+q.h/2)/SH2*r.height}},place:i=>{placed[i]=1;PARTS2[i].real.visible=true;PARTS2[i].real.position.set(...PARTS2[i].pt.p);label();if(count()>=5)finish()},close}}

/* =====================================================================================================================
   EVERY FRAME (only while the game camera draws, like the lodge) and keeping in step with the save
   ===================================================================================================================== */
let lastT=performance.now(),hudT=0,lastS=null;
function tick(dt){CLK+=dt;const s=st();
 /* a new career or a loaded save: stand up (or take down) the workshop and lay its pieces out again */
 if(S!==lastS){lastS=S;if(ON&&!FILM.on)safe(spawnPieces,'resp');PRES.on=false;PRES.g.visible=false}
 if(!FILM.on&&!!s.cut!==ON)setOn(!!s.cut);
 if(FILM.on){stepParts(dt);if(FILM.work)safe(()=>stepWork(dt,CLK),'work');if(FILM.chief)safe(()=>chiefApply(CH,dt),'chief');return}
 if(!ON)return;
 if(away()){hud.style.display='none';hudK='';return}
 const near=stepPlace(dt);
 if(near){safe(()=>stepWork(dt,CLK),'work');safe(()=>chiefIdle(dt),'chief');safe(()=>santaIdle(dt),'santa');safe(()=>stepHand(dt),'hand');safe(()=>stepPres(dt,CLK),'pres')}
 safe(()=>stepPieces(dt),'pieces');stepParts(dt);stepBubble(dt);
 /* a present that was rolled but not opened yet waits by the bench (after a reload too) */
 if(s.pr&&!s.pr.done&&!PRES.on&&!HAND.on)placeGreen(true,s.pr);
 hudT-=dt;if(hudT<0){hudT=.4;hudSync()}}
{const r0=renderer.render.bind(renderer);
 renderer.render=function(sc,c){if(c===cam){const n=performance.now(),dt=Math.min(.06,(n-lastT)/1000);lastT=n;if(!(typeof PAUSED!='undefined'&&PAUSED))safe(()=>tick(dt),'tick');/* test hook: look through another camera (screenshots of the workshop) */if(window.FW_WS_DBGCAM)return r0(sc,window.FW_WS_DBGCAM)}return r0(sc,c)}}

/* =====================================================================================================================
   LOOKS: the Chief's talk box (green and wood), bubble, toast, HUD, the workbench overlay, the green present card
   ===================================================================================================================== */
{const css=document.createElement('style');css.id='ewscss';css.textContent=`
#ewsbub{position:fixed;z-index:62;max-width:230px;padding:6px 10px;background:#fff8e6;color:#1a1a1a;border:3px solid #000;box-shadow:inset 0 -3px 0 #e2d2a8,3px 3px 0 #0006;font:700 12px/1.3 Silkscreen,ui-monospace,monospace;text-align:center;opacity:0;pointer-events:none;transform:translate(-50%,-100%) scale(.85);transition:opacity .15s,transform .15s}
#ewsbub.on{opacity:1;transform:translate(-50%,-100%) scale(1)}
#ewsbub:after{content:'';position:absolute;left:50%;bottom:-11px;width:10px;height:10px;background:#fff8e6;border-right:3px solid #000;border-bottom:3px solid #000;transform:translateX(-50%) rotate(45deg)}
#ewshud{position:fixed;right:10px;top:132px;z-index:60;display:none;align-items:center;gap:8px;padding:4px 8px;background:#000;color:#e8f3ec;border:2px solid #000;box-shadow:inset 0 -3px #0007,0 0 0 2px #2ecc71;font:700 12px Silkscreen,ui-monospace,monospace;letter-spacing:1px;pointer-events:none}
#ewshud span{display:flex;align-items:center;gap:3px}#ewshud img{width:22px;height:22px;image-rendering:pixelated}
#ewshud i{display:flex;gap:3px}#ewshud em{width:9px;height:9px;background:#163a24;border:1px solid #2e8b4e}#ewshud em.on{background:#7dffb0;box-shadow:0 0 6px #7dffb0}
#ewshud small{font:9px Silkscreen,ui-monospace,monospace;color:#8aa094;max-width:96px;line-height:1.2}
body.lodgefilm #ewshud,body.ewsfilm #ewshud,body.ewsfilm #lodgehud{visibility:hidden}
#ewstoast{position:fixed;left:50%;top:70px;z-index:61;display:flex;align-items:center;gap:10px;padding:8px 14px;background:#000;color:#fff;border:3px solid #000;box-shadow:inset 0 0 0 2px #2ecc71,4px 4px 0 #0008;opacity:0;transform:translate(-50%,-14px);transition:opacity .25s,transform .25s;pointer-events:none;font:12px ui-monospace,monospace;max-width:92vw}
#ewstoast.on{opacity:1;transform:translate(-50%,0)}#ewstoast img{width:38px;height:38px;image-rendering:pixelated}#ewstoast b{display:block;font:700 13px Silkscreen,ui-monospace,monospace;color:#7dffb0;letter-spacing:1px}#ewstoast small{color:#a8c4b4;font-size:11px}
/* the Chief Elf's talk box: the lodge card in workshop timber with a green felt panel and brass corners */
#lodged[data-th=ews] .lcard{background:repeating-linear-gradient(90deg,#0000 0 46px,#0000001a 46px 48px),repeating-linear-gradient(0deg,#ffffff06 0 3px,#0000 3px 9px),linear-gradient(#8a5a2e,#5e3a1a);box-shadow:inset 0 0 0 3px #e6b422,inset 0 0 0 6px #3e2410,inset 0 0 0 8px #e6b42255,0 0 40px #2ecc7133,7px 7px 0 #0009}
#lodged[data-th=ews] .lcard:before{background:radial-gradient(circle at 8px 6px,#ff3b3b 0 3px,#0000 3.5px) 0 0/34px 12px,radial-gradient(circle at 22px 8px,#7dffb0 0 2px,#0000 2.5px) 0 0/34px 12px,repeating-linear-gradient(90deg,#1f6e36 0 10px,#e6b422 10px 12px,#1f6e36 12px 22px,#c0392b 22px 24px)}
#lodged[data-th=ews] .lpf{background:radial-gradient(circle at 50% 38%,#3d6a48,#10261a);box-shadow:inset 0 0 0 3px #e6b422,0 0 0 2px #3e2410,0 0 18px #7dffb044}
#lodged[data-th=ews] .ltx{background:linear-gradient(#174a2bdd,#0e3520dd);box-shadow:inset 0 0 0 1px #7dffb022,inset 0 3px 0 #0003}
#lodged[data-th=ews] .lnm b{color:#9dffc4}#lodged[data-th=ews] .lnm small{color:#f1dcb4}
#lodged[data-th=ews] .lbt button{background:#3e2410;color:#f6ead0;box-shadow:inset 0 -4px 0 #24140a,inset 0 0 0 1px #e6b42233}
#lodged[data-th=ews] .lbt button.go{background:linear-gradient(#3fb565,#24814a);color:#fff;box-shadow:inset 0 -4px 0 #14502c,inset 0 0 0 1px #b8ffd055}
#lodged[data-th=ews] .ltx:after{background:#7dffb0}
/* the workbench */
#ewsbench{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#2a1a0ccc,#0a0604f2);animation:ewsin .25s ease-out;font:12px ui-monospace,monospace;color:#fff}
@keyframes ewsin{from{opacity:0}to{opacity:1}}
#ewsbench .ebw{position:relative;width:min(980px,96vw);height:min(640px,90vh);display:flex;flex-direction:column;border:3px solid #000;background:linear-gradient(#5e3a1a,#3e2410);box-shadow:inset 0 0 0 3px #e6b422,inset 0 0 0 6px #2a1608,0 0 60px #ffb06033,8px 8px 0 #000a;animation:ewspop .35s cubic-bezier(.2,.9,.3,1.25)}
@keyframes ewspop{from{transform:scale(.9) translateY(14px)}to{transform:none}}
#ewsbench .ebw:before{content:'';position:absolute;left:0;right:0;top:0;height:12px;z-index:2;background:radial-gradient(circle at 8px 6px,#ff3b3b 0 3px,#0000 3.5px) 0 0/34px 12px,radial-gradient(circle at 22px 8px,#7dffb0 0 2px,#0000 2.5px) 0 0/34px 12px,repeating-linear-gradient(90deg,#1f6e36 0 10px,#e6b422 10px 12px,#1f6e36 12px 22px,#c0392b 22px 24px);border-bottom:3px solid #000}
#ewsbench .ebh{display:flex;align-items:center;gap:14px;padding:20px 16px 10px}
#ewsbench .ebh b{font:700 18px Silkscreen,ui-monospace,monospace;letter-spacing:3px;color:#ffd75e;text-shadow:2px 2px 0 #000}
#ewsbench .ebh span{font:700 11px Silkscreen,ui-monospace,monospace;letter-spacing:1px;color:#f1dcb4}#ewsbench .ebh span i{font-style:normal;color:#9dffc4}
#ewsbench .ebp{margin-left:auto;font:700 16px Silkscreen,ui-monospace,monospace;font-style:normal;color:#9dffc4;text-shadow:2px 2px 0 #000;padding:2px 10px;border:2px solid #000;background:#0e3520;box-shadow:inset 0 0 0 1px #7dffb044}
#ewsbench .ebx{width:34px;height:34px;border:3px solid #000;background:#8f2420;color:#fff;font:700 14px Silkscreen,ui-monospace,monospace;cursor:pointer;box-shadow:inset 0 -4px 0 #5a1410}#ewsbench .ebx:hover{filter:brightness(1.2)}
#ewsbench .ebs{position:relative;flex:1;margin:0 14px 14px;border:3px solid #000;overflow:hidden;background:radial-gradient(ellipse at 30% 10%,#ffcf8a55,#0000 60%),linear-gradient(#6b4a2a,#2a1a0c);box-shadow:inset 0 0 0 2px #e6b42255}
#ewsbench canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;touch-action:none;z-index:1}
#ewsbench .ebtray{position:absolute;left:0;right:0;bottom:0;height:24%;display:flex;gap:2%;padding:1.2% 2% 1.2%;box-sizing:border-box;background:linear-gradient(#1e120800,#1e1208 18%);z-index:0}
#ewsbench .ebslot{position:relative;flex:1;border:3px solid #000;background:radial-gradient(ellipse at 50% 70%,#ffd27a33,#0000 70%),linear-gradient(#3e2410,#24140a);box-shadow:inset 0 0 0 2px #e6b42255,inset 0 -5px 0 #0006;transition:opacity .25s,filter .25s}
#ewsbench .ebslot small{position:absolute;left:0;right:0;bottom:3px;text-align:center;font:700 9px Silkscreen,ui-monospace,monospace;letter-spacing:1px;color:#f1dcb4aa}
#ewsbench .ebslot.used{opacity:.35;filter:grayscale(1)}#ewsbench .ebslot.used:after{content:'\\2713';position:absolute;right:6px;top:2px;color:#7dffb0;font:700 16px ui-monospace,monospace}
#ewsbench .ebhint{position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:2;padding:5px 12px;background:#000c;border:2px solid #000;font:700 10px Silkscreen,ui-monospace,monospace;letter-spacing:1px;color:#ffd75e;pointer-events:none;transition:opacity .4s;white-space:nowrap;animation:ewsblink 1.6s ease-in-out infinite}
#ewsbench .ebhint.off{opacity:0;animation:none}@keyframes ewsblink{50%{opacity:.6}}
#ewsbench .ebdone{position:absolute;left:50%;top:38%;z-index:3;transform:translate(-50%,-50%) scale(.4) rotate(-6deg);opacity:0;pointer-events:none;text-align:center;transition:transform .45s cubic-bezier(.2,1.4,.4,1),opacity .2s}
#ewsbench .ebdone.on{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-3deg)}
#ewsbench .ebdone b{display:block;padding:8px 22px;font:700 clamp(22px,4.4vw,40px) Silkscreen,ui-monospace,monospace;letter-spacing:3px;color:#fff;background:linear-gradient(#3fb565,#24814a);border:4px solid #000;box-shadow:inset 0 0 0 3px #e6b422,0 0 40px #7dffb088,6px 6px 0 #000a;text-shadow:3px 3px 0 #000}
#ewsbench .ebdone small{display:inline-block;margin-top:8px;padding:3px 10px;background:#000c;font:700 10px Silkscreen,ui-monospace,monospace;letter-spacing:1px;color:#ffd75e}
@media (max-width:560px){#ewsbench .ebh span{display:none}#ewsbench .ebhint{font-size:8px}}
/* the green present card: the Christmas card dressed green */
#advr.xm.xg{background:radial-gradient(ellipse at 50% 35%,#1c5a36e6 0,#082614f2 62%,#030c06f7 100%)}
#advr.xm.xg .card{background:repeating-linear-gradient(135deg,#0000 0 14px,#ffffff08 14px 28px),linear-gradient(#1f7a3e,#0d4322);box-shadow:inset 0 0 0 3px #e6b422,inset 0 0 0 6px #0b3a1c,inset 0 0 0 8px #e6b42266,0 0 60px #7dffb033,8px 8px 0 #000a}
#advr.xm.xg .bow:before,#advr.xm.xg .bow:after{background:linear-gradient(#ff6b6b,#b8282a)}
#advr.xm.xg .stage{background:radial-gradient(ellipse at 50% 108%,#7dffb055 0,#0000 55%),linear-gradient(#0a2416,#1b4a2e)}
#advr.xm.xg .strip{background:#0a2416cc}#advr.xm.xg .strip.landed{background:#0a241655}#advr.xm.xg .sh{background:linear-gradient(90deg,#0a2416 0,#0000 20%,#0000 80%,#0a2416 100%)}
#advr.xm.xg .rib{color:#9dffc4}`;document.head.appendChild(css)}

/* =====================================================================================================================
   HOOK (the cutscene, the dev panel and the tests use it)
   ===================================================================================================================== */
window.FW_WORKSHOP={root,stat,cutG,roofG,dynG,MAT,M,B,CH,WORK,BELT,SH,PRES,HAND,FILM,LAMP,STOVE,BULBM,LX,LZ,HW,HD,WH,FL,RIDGE,CLOCK,MEZ,PLAT,POD,BENCH,WRAP,TREE,SHELF,CONV,DOORW,DOORH,
 st,setOn,on:()=>ON,inside,spawnPieces,refreshPieces,ACTIVE:()=>ACTIVE,PCS,chiefTalk,handIn,benchOpen,handover,openGreen,placeGreen,rollGreen,bubble,stepWork,stepParts,emit,santaHome,sv,
 kit:{mkElf,prop,noProps,elfBase,elfWalk,elfWork,elfCheer,elfLook,mkChief,chiefApply,mkJinx,jinxFace,mkKart,mkBomb,pieceModel,PIECES,PNAME,toyModel,toyPart,TOYS,chunks,geoOf,mkB,bx,lam,glowMat,part,grp,baked,blob,greenCrate,C},
 give(n){const s=st();s.c+=n||5;sv();hudSync(1)},
 fill(){const s=st();s.h=5;s.c=0;sv();hudSync(1)},
 reset(){const s=st();Object.assign(s,{c:0,h:0,n:0,seen:0,cd:{},sp:[],pr:null,mg:[]});PRES.on=false;PRES.g.visible=false;if(ON)spawnPieces();sv();hudSync(1)},
 go(){P.x=LX;P.z=LZ+HD+5;P.rot=Math.PI},goIn(){P.x=LX+1;P.z=LZ+3},goBench(){P.x=LX+BENCH.x-.4;P.z=LZ+BENCH.z+1.8}};

/* dev panel buttons (the same box the advent calendar and the lodge use) */
/* the dev panel is added after the game scripts, so wait for its box */
(function panel(n){const box=document.getElementById('fwdvb');if(!box){if(n<60)setTimeout(()=>panel(n+1),500);return}safe(()=>{const msg=t=>{const e=document.getElementById('fwdvs');if(e)e.textContent=t};
 const h=document.createElement('h5');h.textContent='Elf Workshop (Christmas part two)';box.appendChild(h);
 [['Play the workshop cutscene',()=>{const I=window.FW_WORKSHOP_INTRO;if(typeof mode!='undefined'&&mode=='menu'&&typeof closeUI=='function'&&document.getElementById('ui')&&!document.getElementById('ui').innerHTML)mode='play';const ok=I&&I.play({force:1});if(ok){const w=document.getElementById('fwdv');if(w)w.classList.remove('o')}msg(ok?'Cutscene playing':'Cutscene cannot start now (close menus first)')}],
  ['Skip the cutscene: workshop stands',()=>{st().cut=1;sv();setOn(true);msg('Workshop is up')}],
  ['Bring the lodge back',()=>{st().cut=0;sv();setOn(false);msg('Lodge is back')}],
  ['Walk to the workshop door',()=>{FW_WORKSHOP.go();msg('At the workshop')}],
  ['Give me 5 toy pieces',()=>{FW_WORKSHOP.give(5);msg('Added 5 pieces')}],
  ['Fill the hand-in (5 of 5)',()=>{FW_WORKSHOP.fill();msg('5 of 5 handed in')}],
  ['Open the workbench',()=>{if(st().h<5)FW_WORKSHOP.fill();benchOpen();msg('Workbench open')}],
  ['Respawn all toy pieces',()=>{const s=st();s.cd={};s.sp=[];spawnPieces();msg('Pieces respawned')}],
  ['Reset the workshop',()=>{FW_WORKSHOP.reset();msg('Workshop reset')}]]
 .forEach(([l,f])=>{const b=document.createElement('button');b.textContent=l;b.onclick=f;box.appendChild(b)})},'panel')})(0);
})();
