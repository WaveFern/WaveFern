/* WaveFern dev: THE ELF WORKSHOP CUTSCENE (Christmas part two, about 71 s). Only runs on /dev/ (window.FW_DEV), loads right after dev-workshop-v1.js. ?noworkshop skips it.

   STORY     Inside Santa's Lodge Santa rubs his belly: he is finally full, thanks you, and sends the elves outside to get the presents ready.
             The elves knock the lodge down with mallets (it shakes, then flies apart into planks and dust) and build the Elf Workshop in its
             place, piece by piece (floor, furniture, walls, roof, clock tower, lights), then the title. Inside, an elf drags in a huge sack
             of toys. Up on the high shelf sits the elf on the shelf (he has no name): his head turns to the sack (the camera turns with it), he pulls a
             bomb out of his pocket and throws it. The camera rides behind the bomb; it bounces like Santa's burped presents and rolls up to
             the sack. Every elf stops and stares, the Chief Elf too. BOOM: the workshop bulges, and the toys rain out over the town, each one
             landing where a broken toy piece really lies on the map. He runs out, jumps into his candy-striped kart and drives off.
   HOW       Real 3D in the game world, through its own perspective camera (swapped in under the HD pass, so it gets the HD pixel look),
             letterbox and subtitles. Every pose is worked out from the film clock alone (seek(t) shows any moment), the debris, toys
             and the bomb run on paths worked out when the film starts.
   WHEN      Once per player: the first time the game is calm in the open world (2 s, no dialog or calendar open) after Santa has eaten
             his fill (5 treats in the lodge) and the lodge login film is done. Saved as S.ews.cut; it is marked the moment it starts so a
             reload never repeats it. Skip with the SKIP button, Esc, Enter or Space. Dev panel: Elf Workshop > Play the workshop cutscene.
   HOOK      window.FW_WORKSHOP_INTRO = {play(opts), skip(), seek(t), on(), DUR, t()}. play({force:1}) replays it, play({force:1,manual:1})
             holds the clock so seek(t) steps it (used to record the video). */
(function(){
if(!window.FW_DEV||/[?&]noworkshop/.test(location.search))return;
const W=window.FW_WORKSHOP,L=window.FW_LODGE;
if(!W||!W.kit||!L||!L.SANTA||typeof THREE=='undefined'||typeof renderer=='undefined')return;
const K=W.kit,LX=W.LX,LZ=W.LZ,HW=W.HW,HD=W.HD,FL=W.FL;
/* the long rummage: at story time INS_A the rest of the film holds still for INS_X seconds while the shelf elf digs in his pocket (film clock T, story clock t) */
/* phases: dig 0-.55, puzzled .55-1, dive 1-B0, then three beats of BL each (pull a thing out, hold it up, look at it, toss it over his shoulder), a last dive D2-AH, the sly aha */
const B0=1.35,BL=1.35,BS=1.15/BL,D2=B0+3*BL,AH=D2+.3,INS_A=52.75,INS_X=AH+.85,DUR=71+INS_X;let RUM=-1;
const storyT=T=>T<INS_A?T:T<INS_A+INS_X?INS_A:T-INS_X;
const INS_SUB=[[.5,1.3,"Hmm...? Where IS it...?"],[B0+.3,B0+1.05,"Eww! Nope."],[B0+BL+.3,B0+BL+1.05,"Boing...? Nah."],[B0+2*BL+.3,B0+2*BL+1.05,"Not that either!"],[AH+.05,INS_X,"Ooh... heh heh heh."]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const eob=x=>{const c=1.70158,d=c+1;return 1+d*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const hs=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('workshop intro '+t,e)}}};
const mode_=()=>typeof mode!='undefined'?mode:'';
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const yawTo=(ax,az,bx,bz)=>Math.atan2(bx-ax,bz-az);
const wrapA=a=>((a+Math.PI*3)%(Math.PI*2))-Math.PI;

/* ============================================================ SOUND ============================================================ */
/* Kenney CC0 samples already in the game (audio/sfx, credited in docs/SFX-CREDITS.md) plus the lodge's own cues */
const SM={tap1:'lodge-build-tap1',tap2:'lodge-build-tap2',knock:'lodge-build-knock',pl1:'lodge-build-plank1',pl2:'lodge-build-plank2',nail:'lodge-build-nail',bell:'lodge-build-bell',
 imp:'lodge-impact',big:'lodge-big_kill',land:'lodge-land',hit:'lodge-hit',kill:'lodge-kill',w0:'step-wood-0',w1:'step-wood-1',s0:'step-snow-0',s1:'step-snow-1'};
const BUF={};let want=0;
const fxOn=()=>{try{return typeof FX!='undefined'&&FX>0&&ac()&&AC.state!='closed'}catch(e){return false}};
function preload(){if(want)return;want=1;if(!fxOn())return;safe(()=>{ac();Object.keys(SM).forEach(k=>{BUF[k]=null;
 fetch('audio/sfx/'+SM[k]+'.mp3?v='+(typeof GAME_VERSION=='string'?GAME_VERSION:'')).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(d=>{BUF[k]=d}).catch(()=>{BUF[k]=false})});
 if(window.FW_LSFX&&FW_LSFX.preload)FW_LSFX.preload()},'preload')}
function smp(k,o){const b=BUF[k];if(!b||!fxOn())return;o=o||{};safe(()=>{const s=AC.createBufferSource(),g=AC.createGain();let n=g;
 if(o.pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);g.connect(p);n=p}
 n.connect(MG);if(o.rev&&typeof RV!='undefined'&&RV){const r=AC.createGain();r.gain.value=o.rev;n.connect(r);r.connect(RV)}
 g.gain.value=o.v==null?.6:o.v;s.buffer=b;s.playbackRate.value=o.rate||1;let d=g;if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;f.connect(g);d=f}
 s.connect(d);s.start(AC.currentTime+(o.del||0))},'smp')}
const cue=(n,...a)=>{try{return !!(window.FW_LSFX&&FW_LSFX.cue(n,...a))}catch(e){return false}};
const blip=(f,v,d)=>safe(()=>sdHit(f,d||.08,v||.06,[[1,1,1],[2,.3,.4]],{jit:.02,rev:.15}),'blip');
/* the sound script: [time, fn] fired once each as the clock passes it (not while seeking by hand) */
const AUD=[];const at=(t,f)=>AUD.push([t,f]);

/* ============================================================ THE FILM'S OWN THINGS ============================================================ */
const FG=new THREE.Group();FG.name='workshopFilm';FG.position.set(LX,0,LZ);FG.visible=false;
const PC=new THREE.PerspectiveCamera(40,16/9,.1,1400);
const KEY=new THREE.DirectionalLight(0xfff0dc,0),FILL=new THREE.PointLight(0xffc27a,0,26,1.6);KEY.position.set(LX+8,30,LZ+20);KEY.target.position.set(LX,0,LZ);
let built=false,F=null;/* F = the running film */
const ELF=[];/* film elves */
let J=null,KART=null,BOMB=null,DUCK=null,ANVIL=null,FLY=[],SACK=null,ROPE=null,SCAF=null,LCH=null,WCH=null,TOYS=[],PUFF=[],POOL=[],BPATH=null,BTOT=0;
const PG=new THREE.BoxGeometry(1,1,1),PMC={};const pmat=c=>PMC[c]||(PMC[c]=new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}));

function buildOnce(){if(built)return;built=true;WORLD.add(FG);scene.add(KEY,KEY.target,FILL);
 /* eight elves with props they swap between scenes */
 for(let i=0;i<8;i++){const e=K.mkElf(1);e.sd=0;e.i=i;FG.add(e.g);ELF.push(e)}
 /* the shelf elf, his kart, the bomb */
 J=K.mkJinx();FG.add(J.root);KART=K.mkKart();FG.add(KART.g);BOMB=K.mkBomb();BOMB.g.scale.setScalar(1.25);FG.add(BOMB.g);
 /* what else lives in that pocket: a rubber duck and an anvil */
 DUCK=new THREE.Group();K.baked(DUCK,b=>{b(.13,.09,.1,'#ffd23f',0,0,0);b(.15,.06,.08,'#ffd23f',0,-.01,0);b(.08,.08,.08,'#ffd23f',.03,.08,0);b(.05,.025,.05,'#ff8a1a',.08,.075,0);b(.015,.02,.012,'#1a1a1a',.05,.095,.035);b(.015,.02,.012,'#1a1a1a',.05,.095,-.035);b(.04,.05,.06,'#f5c02a',-.07,.03,0,0,0,.5)});DUCK.visible=false;FG.add(DUCK);
 ANVIL=new THREE.Group();K.baked(ANVIL,b=>{b(.22,.05,.12,'#3a3d44',0,0,0);b(.1,.07,.08,'#33363c',0,.055,0);b(.26,.06,.12,'#44484f',.01,.115,0);b(.08,.04,.08,'#44484f',.16,.115,0,0,0,-.2);b(.24,.012,.1,'#8a9098',.01,.148,0)});ANVIL.visible=false;FG.add(ANVIL);
 /* and what flies out of it during the deep dive: a striped sock, a spring, a gear */
 FLY=[0,1,2].map(i=>{const g=new THREE.Group();if(i==0)K.baked(g,b=>{for(let k=0;k<5;k++)b(.07,.05,.07,k%2?'#ffffff':'#d0262e',0,k*.05,0);b(.07,.05,.12,'#d0262e',0,-.03,.03);b(.075,.03,.075,'#2f8f4e',0,.24,0)});else{const m=K.pieceModel(i==1?'spring':'gear');m.scale.setScalar(.3);g.add(m)}g.visible=false;FG.add(g);return g});
 /* the huge toy sack: a lumpy burlap sack taller than the elf, tied at the top, toys poking out */
 SACK=new THREE.Group();K.baked(SACK,b=>{const S='#b08a5a',S2='#a07c4c',S3='#c49a68',SD='#8a6a3e';
  /* a round, slumped sack: each layer is a square and the same square turned 45 degrees, so it reads as round */
  const PR=[[.05,.62],[.2,.78],[.36,.86],[.52,.9],[.68,.89],[.84,.85],[1.0,.78],[1.15,.68],[1.3,.55],[1.43,.42],[1.55,.3],[1.65,.22]];
  PR.forEach(([y,r],i)=>{const w=r*1.78,c=i%3==0?S2:i%3==1?S:S3;b(w,.17,w*.94,c,0,y+.08,0,0);b(w*.98,.165,w*.92,i%2?S:S2,0,y+.08,0,.785)});
  /* folds running down from the neck */
  for(let k=0;k<5;k++){const a=k/5*6.283+.2;for(let q=0;q<3;q++){const y=1.35-q*.3,r=[.5,.78,.88][q];b(.035,.3,.04,S2,Math.cos(a)*r*1.0,y,Math.sin(a)*r*.97,-a)}}
  /* lumps where the toys press against the cloth */
  [[.62,.5,.5,.3],[-.66,.75,.3,.26],[.2,.95,-.74,.28],[-.3,.4,-.7,.3],[.5,1.15,.45,.22]].forEach(([x,y,z,sz])=>{b(sz,sz,sz,S3,x,y,z,Math.atan2(x,z));b(sz*.8,sz*1.1,sz*.8,S,x*.98,y,z*.98,Math.atan2(x,z)+.785)});
  /* the neck, the gold drawstring and the gathered top */
  b(.42,.14,.4,S2,0,1.78,0);b(.42,.14,.4,S2,0,1.78,0,.785);b(.5,.07,.48,'#e6b422',0,1.76,0);b(.5,.07,.48,'#e6b422',0,1.76,0,.785);
  b(.05,.32,.05,'#e6b422',.24,1.6,.2,0,.3);b(.09,.09,.09,'#f1c40f',.28,1.44,.26);
  [[.18,0],[-.18,0],[0,.18],[0,-.18]].forEach(([x,z],k)=>b(.2,.2,.14,k%2?S:S3,x,1.92,z,Math.atan2(x,z),.4*(x?Math.sign(x):0),.4*(z?Math.sign(z):0)));
  /* toys poking out: a candy cane, a teddy's head, a toy plane, a red ball */
  for(let i=0;i<6;i++)b(.08,.1,.08,i%2?'#f6f6f6':'#c0392b',-.12,1.9+i*.1,.08);b(.08,.08,.2,'#c0392b',-.12,2.5,.14);
  b(.3,.26,.26,'#b07a46',.16,2.06,0);b(.1,.1,.06,'#b07a46',.06,2.22,0);b(.1,.1,.06,'#b07a46',.26,2.22,0);b(.05,.05,.02,'#1a1a1a',.11,2.08,.135);b(.05,.05,.02,'#1a1a1a',.21,2.08,.135);
  b(.4,.1,.12,'#2f6fb5',.02,2.0,-.2);b(.12,.04,.4,'#2f6fb5',.02,2.04,-.2);b(.04,.12,.12,'#e74c3c',.22,2.04,-.2);b(.22,.22,.22,'#e74c3c',-.26,1.96,-.14,.4);
  /* a patch and a tag */
  b(.34,.3,.02,'#c0392b',-.3,.85,.8,-.35);for(let i=0;i<4;i++)b(.04,.012,.025,'#f6f6f6',-.3-.12+i*.08,1.0,.8,-.35);
  b(.22,.16,.02,'#f6e8c8',.62,1.5,.34,.9);b(.02,.18,.02,'#e6b422',.58,1.62,.3)});
 K.blob(SACK,.95,.3);FG.add(SACK);
 ROPE=new THREE.Mesh(PG,new THREE.MeshLambertMaterial({color:'#d8c08a'}));FG.add(ROPE);
 /* scaffolding the elves stand on while they build */
 SCAF=new THREE.Group();K.baked(SCAF,b=>{[[-7.5],[0],[7.5]].forEach(([x])=>{[-1.5,1.5].forEach(dx=>{b(.14,4.8,.14,'#8a5a36',x+dx,2.4,HD+1.3);b(.14,4.8,.14,'#8a5a36',x+dx,2.4,HD+2.6)});
  [1.9,3.9].forEach(y=>{b(3.4,.1,1.5,'#c99258',x,y,HD+1.95);b(3.4,.08,.08,'#8a5a36',x,y+.9,HD+2.62)});b(.08,3.2,.08,'#8a5a36',x,1.2,HD+2.6)})});FG.add(SCAF);
 /* a pool of little boxes for dust, sparks, smoke and the explosion */
 for(let i=0;i<420;i++){const m=new THREE.Mesh(PG,pmat('#ffffff').clone());m.visible=false;FG.add(m);POOL.push(m)}
 /* the flying toys (one per piece spot they will land on) */
 for(let i=0;i<18;i++){const g=new THREE.Group();g.add(K.pieceModel(K.PIECES[i%5]));g.scale.setScalar(1.6);g.visible=false;FG.add(g);TOYS.push({g})}
 FG.traverse(o=>{if(o.isMesh)o.frustumCulled=false})}

/* ============================================================ BREAKING A BOX MESH INTO PIECES ============================================================ */
/* both the lodge and the workshop are boxes merged into one mesh each (24 corners, 36 indices per box). Here a mesh is cut into pieces of
   about cs metres, each piece its own small mesh centred on itself, so it can fly, fall or drop in. */
function cutMesh(mesh,cs,into,base){const g=mesh.geometry;if(!g||!g.index||!g.attributes.position)return false;const pos=g.attributes.position,n=pos.count;if(n%24||g.index.count!=n*1.5)return false;
 mesh.updateMatrixWorld(true);const M=mesh.matrixWorld.clone(),inv=new THREE.Matrix4().copy(base.matrixWorld).invert();M.premultiply(inv);
 const nm=new THREE.Matrix3().getNormalMatrix(M),P=pos.array,N=g.attributes.normal.array,C=g.attributes.color?g.attributes.color.array:null,v=V3(0,0,0),cells={};
 for(let b=0;b<n/24;b++){let cx=0,cy=0,cz=0,y0=1e9;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<24;i++){v.set(P[(b*24+i)*3],P[(b*24+i)*3+1],P[(b*24+i)*3+2]).applyMatrix4(M);cx+=v.x;cy+=v.y;cz+=v.z;if(v.y<y0)y0=v.y;[v.x,v.y,v.z].forEach((w,j)=>{if(w<lo[j])lo[j]=w;if(w>hi[j])hi[j]=w})}cx/=24;cy/=24;cz/=24;
  /* big slabs (ground snow, roof sheets) must not spin through the air: the ground stays put, the big ones slump */
  const ex=hi[0]-lo[0],ey=hi[1]-lo[1],ez=hi[2]-lo[2],kind=ey<.45&&Math.max(ex,ez)>3.5&&y0<.35?'flat':Math.max(ex,ey,ez)>3.2?'big':'';
  const k=kind=='big'?'B'+b:(kind?'F':'')+Math.floor(cx/cs)+'|'+Math.floor(cy/cs)+'|'+Math.floor(cz/cs);(cells[k]||(cells[k]={b:[],x:0,y:0,z:0,y0:1e9,kind})).b.push(b);const c=cells[k];c.x+=cx;c.y+=cy;c.z+=cz;c.y0=Math.min(c.y0,y0)}
 for(const k in cells){const c=cells[k],nb=c.b.length;c.x/=nb;c.y/=nb;c.z/=nb;const p=new Float32Array(nb*72),q=new Float32Array(nb*72),cc=new Float32Array(nb*72),ix=new Uint32Array(nb*36);
  c.b.forEach((b,j)=>{for(let i=0;i<24;i++){const s=(b*24+i)*3,d=(j*24+i)*3;v.set(P[s],P[s+1],P[s+2]).applyMatrix4(M);p[d]=v.x-c.x;p[d+1]=v.y-c.y;p[d+2]=v.z-c.z;v.set(N[s],N[s+1],N[s+2]).applyMatrix3(nm).normalize();q[d]=v.x;q[d+1]=v.y;q[d+2]=v.z;
    if(C){cc[d]=C[s];cc[d+1]=C[s+1];cc[d+2]=C[s+2]}else{cc[d]=cc[d+1]=cc[d+2]=1}}for(let i=0;i<36;i++)ix[j*36+i]=g.index.array[b*36+i]-b*24+j*24});
  const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(p,3));ng.setAttribute('normal',new THREE.BufferAttribute(q,3));ng.setAttribute('color',new THREE.BufferAttribute(cc,3));ng.setIndex(new THREE.BufferAttribute(ix,1));ng.computeBoundingSphere();
  const m=new THREE.Mesh(ng,mesh.material);m.position.set(c.x,c.y,c.z);m.frustumCulled=false;into.push({m,x:c.x,y:c.y,z:c.z,y0:c.y0,n:nb,kind:c.kind})}
 return true}

/* the lodge in pieces, each with a path worked out now: walls tip out, the roof drops in, everything bounces and settles */
function makeLodgeChunks(){const G=new THREE.Group();FG.add(G);const out=[];L.root.updateMatrixWorld(true);FG.updateMatrixWorld(true);
 const vis=o=>{for(let p=o;p;p=p.parent){if(p.visible===false&&p!==L.root)return false;if(p===L.root)return true}return false};
 L.root.traverse(o=>{if(!o.isMesh||!vis(o)||o===L.SANTA.root||isUnder(o,L.SANTA.root))return;if(o.material&&o.material.transparent&&!o.material.vertexColors)return;
  if(!cutMesh(o,2.2,out,FG)){/* not boxes (signs, windows): it flies as one piece */const m=o.clone();o.updateMatrixWorld(true);const M=o.matrixWorld.clone().premultiply(new THREE.Matrix4().copy(FG.matrixWorld).invert());M.decompose(m.position,m.quaternion,m.scale);m.frustumCulled=false;out.push({m,x:m.position.x,y:m.position.y,z:m.position.z,y0:m.position.y-.3,n:1,whole:1})}});
 out.forEach((c,i)=>{G.add(c.m);c.q0=c.m.quaternion.clone();c.s0=c.m.scale.clone();
  const r=Math.hypot(c.x,c.z)||1,ox=c.x/r,oz=c.z/r,roof=c.y>4.6,sp=roof?lerp(.5,1.8,hs(i*3.1)):lerp(1.2,3.6,hs(i*1.7));
  let vx=ox*sp+(hs(i*5.3)-.5)*1.0,vy=roof?lerp(-1,2.5,hs(i*7.7)):lerp(1.5,5.5,hs(i*2.9)),vz=oz*sp+(hs(i*9.1)-.5)*1.0;
  const ax=V3(hs(i*4.4)-.5,hs(i*6.6)-.5,hs(i*8.8)-.5).normalize();let w=lerp(1.5,7,hs(i*1.3))*(c.n>6?.5:1),del=roof?(c.y-4.6)*.05+hs(i)*.15:hs(i*2.2)*.25;
  /* the ground and the yard round the lodge stay where they are; big sheets just slump in */
  const outside=Math.abs(c.x)>HW+2.2||c.z>HD+5.5||c.z<-HD-2.5;if(c.kind=='flat'||outside){vx=vy=vz=0;w=0;del=99}else if(c.kind=='big'){vx=ox*.5;vz=oz*.5;vy=roof?-.5:.6;w=lerp(.25,.7,hs(i*1.3))}
  /* integrate once, 60 steps a second for 4.4 s, and keep the samples */
  const S=[];let x=c.x,y=c.y,z=c.z,a=0,rest=c.y-c.y0,land=-1;for(let s=0;s<=264;s++){S.push(x,y,z,a);const dt=1/60;if(s/60<del){continue}vy-=15*dt;x+=vx*dt;y+=vy*dt;z+=vz*dt;a+=w*dt;
   if(y-rest*.6<0){y=rest*.6;if(land<0)land=s/60;if(vy<-1.2){vy=-vy*.28;vx*=.6;vz*=.6;w*=.5}else{vy=0;vx*=.85;vz*=.85;w*=.8}}}
  c.S=S;c.ax=ax;c.land=land});
 return{G,out}}
const isUnder=(o,p)=>{for(let q=o.parent;q;q=q.parent)if(q===p)return true;return false};

/* the workshop in pieces, in building order: floor, furniture, walls, roof, tower, trim, yard */
function makeWorkshopChunks(){const G=new THREE.Group();FG.add(G);const out=[];const B=W.B,MAT=W.MAT;
 ['yard','ext','inn','cut','roof','glow','glowC','glowR'].forEach(k=>{if(!B[k]||!B[k].a.length)return;K.chunks(B[k],MAT[k],2.4).forEach(c=>{c.m.frustumCulled=false;c.k=k;out.push(c);G.add(c.m)})});
 const ORD=[0,2,1,3,4,5,6],WIN={0:[28.5,29.9],2:[29.7,31.6],1:[31.3,34.2],3:[34.0,36.3],4:[36.1,37.3],5:[37.1,38.9],6:[38.0,39.4]};
 ORD.forEach(sg=>{const L2=out.filter(c=>(c.stg|0)===sg).sort((a,b)=>(a.y0-b.y0)||(Math.atan2(a.x,a.z)-Math.atan2(b.x,b.z)));const w=WIN[sg]||[38,39.4];L2.forEach((c,i)=>{c.t0=lerp(w[0],w[1],L2.length>1?i/(L2.length-1):0)})});
 out.forEach(c=>{if(c.t0==null)c.t0=39});
 /* a tap of the hammer for some of the landings */
 const ts=out.map(c=>c.t0+.42).sort((a,b)=>a-b);let last=-1;ts.forEach((t,i)=>{if(t-last>.16){last=t;const k=i;at(t,()=>smp(['tap1','tap2','knock','nail','pl1','pl2'][k%6],{v:.32,rate:.95+hs(k)*.15,rev:.15}))}});
 return{G,out}}

/* ============================================================ DETERMINISTIC PUFFS ============================================================ */
/* every puff of dust, smoke, spark or fire is listed with its start time; where it is at time t is worked out, not stepped */
function puff(t0,x,y,z,o){const n=o.n||1;for(let i=0;i<n;i++){const s=PUFF.length+1,a=hs(s*1.31)*6.283,u=hs(s*2.17),sp=(o.sp||1)*(.4+u*.9);
 PUFF.push({t0:t0+(o.spread||0)*hs(s*3.3),x:x+(hs(s*4.1)-.5)*(o.r||0),y,z:z+(hs(s*5.9)-.5)*(o.r||0),vx:Math.cos(a)*sp+(o.vx||0),vy:(o.up==null?1:o.up)*(.5+hs(s*6.7))+(o.vy||0),vz:Math.sin(a)*sp+(o.vz||0),g:o.g==null?2:o.g,
  life:(o.life||1)*(.7+hs(s*7.3)*.6),sz:(o.sz||.3)*(.6+hs(s*8.9)*.8),grow:o.grow==null?1.5:o.grow,col:o.cols[Math.floor(hs(s*9.7)*o.cols.length)],fade:o.fade==null?.4:o.fade,floor:o.floor==null?0:o.floor,spin:(hs(s*1.9)-.5)*8})}}
function drawPuffs(t){let k=0;for(const p of PUFF){const a=t-p.t0;if(a<0||a>p.life)continue;if(k>=POOL.length)break;const m=POOL[k++],u=a/p.life;
 let y=p.y+p.vy*a-.5*p.g*a*a;if(y<p.floor)y=p.floor;m.position.set(p.x+p.vx*a,y,p.z+p.vz*a);m.scale.setScalar(p.sz*(1+u*p.grow));m.rotation.set(p.spin*a,p.spin*a*.7,0);
 m.material.color.set(p.col);m.material.opacity=u<p.fade?1:1-(u-p.fade)/(1-p.fade);m.visible=true}
 for(;k<POOL.length;k++)POOL[k].visible=false}

/* ============================================================ SUBTITLES AND THE FRAME ============================================================ */
const SUBS=[
 [0.9,4.4,'SANTA',"Ho ho ho... ooof! I'm finally FULL!"],
 [4.7,8.5,'SANTA',"Thank you, my friend. That was the best feast I've had all year!"],
 [8.8,11.4,'SANTA',"But now... it's time to prepare the presents!"],
 [11.6,13.6,'SANTA',"Elves! Everybody outside!"],
 [19.0,21.2,'ELVES',"Ready... and... SMASH!"],
 [24.2,26.6,'SANTA',"Ho ho! Out with the old..."],
 [32.4,35.0,'SANTA',"...and in with the new!"],
 [44.0,46.8,'ELF',"Hnnngh... special delivery... for the Chief!"],
 [51.7,52.7,'???',"Heh heh heh..."],
 [57.4,59.3,'CHIEF ELF',"Is that... a BOMB?!"],
 [60.3,62.6,'CHIEF ELF',"YOU LITTLE MENAAACE!!!"],
 [65.0,67.8,'???',"Catch me if you can! Hee hee hee!"]];
const VOX={SANTA:{p:'syl'},ELVES:{f:620},ELF:{f:560},'???':{f:760},'CHIEF ELF':{f:240}};
const UI=document.createElement('div');UI.id='ewscut';UI.innerHTML='<i></i><b></b><s></s><u><span></span><em></em></u><q></q><h2><small>CHRISTMAS PART TWO</small>THE ELF WORKSHOP</h2><p></p><button type=button>SKIP &#9654;&#9654;</button>';
const css=document.createElement('style');css.textContent=`
#ewscut{position:fixed;inset:0;z-index:94;pointer-events:none;display:none}
#ewscut.on{display:block}
#ewscut i,#ewscut b{position:absolute;left:0;right:0;height:10.5vh;background:#000;z-index:2}
#ewscut i{top:0}#ewscut b{bottom:0}
#ewscut s{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 50%,rgba(0,0,0,.32) 100%);z-index:1}
#ewscut u{position:absolute;left:0;right:0;bottom:0;height:10.5vh;z-index:3;display:flex;align-items:center;justify-content:center;gap:12px;padding:0 16px;box-sizing:border-box;text-decoration:none;color:#fff;font:700 clamp(12px,2vw,21px) Silkscreen,ui-monospace,monospace;letter-spacing:1px;text-shadow:2px 2px 0 #000;opacity:0;transition:opacity .15s}
#ewscut u.on{opacity:1}#ewscut u span{color:#9dffc4;font-size:.68em;letter-spacing:3px;padding:2px 8px;border:2px solid currentColor;white-space:nowrap}#ewscut u span.s{color:#ffd75e}#ewscut u span.j{color:#ffb15e}
#ewscut q{position:absolute;inset:0;background:#fff;opacity:0;z-index:4}
#ewscut h2{position:absolute;left:50%;top:30%;z-index:5;margin:0;transform:translate(-50%,-50%) scale(.6);opacity:0;text-align:center;font:700 clamp(26px,6vw,70px) Silkscreen,ui-monospace,monospace;letter-spacing:4px;color:#ffd75e;text-shadow:4px 4px 0 #1f6b3a,8px 8px 0 #000;white-space:nowrap}
#ewscut h2 small{display:block;font-size:.26em;letter-spacing:8px;color:#fff;text-shadow:2px 2px 0 #000;margin-bottom:6px}
#ewscut p{position:absolute;left:50%;top:50%;z-index:5;margin:0;transform:translate(-50%,-50%);opacity:0;text-align:center;font:700 clamp(13px,2.2vw,24px)/1.5 Silkscreen,ui-monospace,monospace;letter-spacing:2px;color:#fff;text-shadow:2px 2px 0 #000;width:90vw}
#ewscut button{position:absolute;right:18px;top:calc(10.5vh + 12px);z-index:6;pointer-events:auto;padding:7px 12px;background:#000a;color:#fff;border:2px solid #fff6;font:700 11px Silkscreen,ui-monospace,monospace;letter-spacing:2px;cursor:pointer}
#ewscut button:hover{background:#000;border-color:#fff}
body.ewsfilm #hud,body.ewsfilm #fsgoal,body.ewsfilm #khint,body.ewsfilm #ntags,body.ewsfilm #lodgehud,body.ewsfilm #ewshud,body.ewsfilm #ewsbub,body.ewsfilm #lodgebub,body.ewsfilm #fwdv{visibility:hidden}body.ewsfilm>*:not(#ewscut):not(.ewskeep):not(script):not(style){visibility:hidden!important}`;
document.head.appendChild(css);document.body.appendChild(UI);
const SU=UI.querySelector('u'),SN=UI.querySelector('u span'),ST=UI.querySelector('u em'),FLASH=UI.querySelector('q'),TITLE=UI.querySelector('h2'),CAP=UI.querySelector('p');
UI.querySelector('button').onclick=()=>skip();
let subK='';
function drawUI(t0){let cur=null,t=t0;if(RUM>=0){for(const s of INS_SUB)if(RUM>=s[0]&&RUM<s[1]){cur=[s[0]+1000,s[1]+1000,'???',s[2]];t=RUM+1000;break}}else for(const s of SUBS)if(t>=s[0]&&t<s[1]){cur=s;break}
 const k=cur?cur[0]+'|'+Math.floor(Math.min(cur[3].length,(t-cur[0])*34)):'';
 if(k!==subK){subK=k;if(cur){SU.classList.add('on');SN.textContent=cur[2];SN.className=cur[2]=='SANTA'?'s':cur[2]=='???'?'j':'';ST.textContent=cur[3].slice(0,Math.ceil(Math.min(cur[3].length,(t-cur[0])*34+1)))}else SU.classList.remove('on')}
 /* the flash of the bomb, the title, the last words */
 FLASH.style.opacity=t>59.45&&t<60.6?String(Math.pow(1-clamp((t-59.45)/1.1,0,1),2)):'0';
 t=t0;const tk=t<40.1?0:t<40.6?eob((t-40.1)/.5):t<42.6?1:1-sm(42.6,43.1,t);TITLE.style.opacity=String(clamp(tk,0,1));TITLE.style.transform=`translate(-50%,-50%) scale(${.6+.4*Math.max(0,tk)})`;
 const ck=sm(68.8,69.5,t)*(1-sm(70.5,71,t));CAP.style.opacity=String(ck);CAP.innerHTML='The toys are scattered all over town.<br>Find the broken pieces and help the Chief Elf!';
 UI.style.background=t>68.6?`rgba(0,0,0,${sm(68.6,69.4,t)})`:t<.5?`rgba(0,0,0,${1-sm(0,.5,t)})`:'transparent'}
/* how far open a speaker's mouth is right now (from the subtitle that is being typed) */
function talkOf(who,t){if(RUM>=0){if(who!=='???')return 0;for(const s of INS_SUB){if(RUM<s[0]||RUM>s[1])continue;const n=(RUM-s[0])*34;if(n>s[2].length+2)return 0;const ch=s[2][Math.floor(n)]||' ';return /[a-z]/i.test(ch)?.18+Math.abs(Math.sin(RUM*23))*.22:.03}return 0}for(const s of SUBS){if(s[2]!==who&&!(who=='ELF'&&s[2]=='ELVES'))continue;if(t<s[0]||t>s[1])continue;const n=(t-s[0])*34;if(n>s[3].length+2)return 0;const ch=s[3][Math.floor(n)]||' ';return /[a-z]/i.test(ch)?.18+Math.abs(Math.sin(t*23+s[0]))*.22:.03}return 0}
/* syllable voices as the subtitles type */
SUBS.forEach(s=>{const v=VOX[s[2]];for(let i=0;i<s[3].length;i+=2){const ch=s[3][i];if(!/[a-z]/i.test(ch))continue;const t=s[0]+i/34;at(t,()=>{if(v.p){if(!cue('syl'))blip(140+hs(t)*60,.05,.09)}else blip(v.f*(.9+hs(t*7)*.25),.035,.06)})}});

/* ============================================================ POSING ============================================================ */
/* elves: walk a polyline [[x,z],...] at sp m/s from t0; returns {x,z,yaw,ph,moving,done} */
function along(pts,t0,sp,t){let d=Math.max(0,(t-t0)*sp),i=0;for(;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l){const k=l?d/l:0;return{x:lerp(a[0],b[0],k),z:lerp(a[1],b[1],k),yaw:yawTo(a[0],a[1],b[0],b[1]),ph:(t-t0)*sp*4.2,moving:t>=t0,done:false}}d-=l}
 const a=pts[pts.length-2]||pts[0],b=pts[pts.length-1];return{x:b[0],z:b[1],yaw:yawTo(a[0],a[1],b[0],b[1]),ph:0,moving:false,done:true}}
function elfBlink(e,t){if(e.P.eyes)e.P.eyes.scale.y=((t+e.i*1.37)%3.1)<.12?.12:1}
function elfAt(e,x,y,z,yaw){e.g.visible=true;e.g.position.set(x,y,z);e.g.rotation.y=yaw}
function elfProp(e,k){if(e.pk===k)return;K.noProps(e);if(k)K.prop(e,k);e.pk=k}
/* Santa: put him in the film and pose him */
let SANTA0=null;
function santaPose(t,o){const A=L.SANTA;A.g=1.68;A.bw=1.6;A.open=o.open||0;A.armOv=o.armOv||null;A.armZ=o.armZ||null;A.look=o.look||0;A.tilt=o.tilt||0;A.sway=o.sway||0;A.lean=o.lean||0;A.sq=o.sq||0;
 A.breath=Math.sin(t*1.7);A.blink=((t+.7)%3.4)<.13?1:0;A.cheek=o.cheek==null?.4:o.cheek;A.hatLift=o.hat||0;A.swing=o.swing||[0,0];A.brows=o.brows||0;
 safe(()=>L.applySanta(),'as');A.root.position.set(o.x,o.y==null?0:o.y,o.z);A.root.rotation.y=o.yaw||0;A.root.visible=true}

/* ============================================================ THE CAMERA ============================================================ */
/* each shot: [t0, t1, fn(u, t) -> [px,py,pz, lx,ly,lz, fov]] in workshop space */
const SHOTS=[];const shot=(t0,t1,f)=>SHOTS.push([t0,t1,f]);
const L3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function camAt(t){let s=SHOTS[SHOTS.length-1];for(const q of SHOTS)if(t>=q[0]&&t<q[1]){s=q;break}const u=clamp((t-s[0])/(s[1]-s[0]),0,1);return s[2](u,t)}
/* the bumps: [time, strength] */
const SHK=[];
function shake(t){let a=0;for(const[t0,s]of SHK){const d=t-t0;if(d>=0&&d<1.2)a+=s*Math.exp(-d*5)}return a}

/* ============================================================ THE SCRIPT ============================================================ */
const SN0=[0,-5.4];/* Santa's spot in the lodge */
const SACKP=[0,1.5];/* where the sack ends up */
const JX=[-2.9,5.38,-8.28];/* the shelf elf (his seat) */
/* 1. inside the lodge: Santa full, the elves busy behind him */
shot(0,5.6,(u)=>{const k=eio(u);return[lerp(1.6,.9,k),lerp(2.5,2.35,k),lerp(2.6,.4,k),0,2.15,SN0[1],38]});
shot(5.6,8.6,(u)=>{const k=eio(u);return[lerp(-2.7,-2.2,k),1.75,lerp(-.3,-.9,k),.1,lerp(2.4,2.5,k),SN0[1],38]});
shot(8.6,11.5,(u)=>{const k=eio(u);return[lerp(2.6,3.4,k),lerp(1.9,2.4,k),lerp(1.4,3.4,k),0,2.4,SN0[1]+.4,42]});
/* 2. everybody out: the elves run past, Santa waddles to the door */
shot(11.5,17,(u)=>[3.6,2.2,7.9,lerp(0,1.4,eio(u)),1.9,lerp(-3,3.5,eio(u)),50]);
/* 3. outside: knock it down */
shot(17,19.1,(u)=>{const k=eio(u);return[lerp(-8.5,-6,k),lerp(5,4.6,k),22,lerp(-1,0,k),2.8,0,44]});
shot(19.1,20.85,(u)=>{/* close on one mallet elf: the wind-up, the slam */const k=eio(u);return[lerp(-5.7,-6.0,k),lerp(1.2,1.1,k),HD+lerp(4.0,3.7,k),-8.5,1.1,HD+1.4,48]});
shot(20.85,22.6,(u)=>{/* low and wide: all four slam, the lodge shudders */const k=eio(u);return[lerp(-1.2,.6,k),lerp(1.0,1.25,k),HD+lerp(9.4,10.4,k),0,lerp(2.0,2.6,k),HD,60]});
shot(22.6,28,(u)=>{const k=eio(u);return[lerp(16,19,k),lerp(10.5,12.5,k),lerp(30,34,k),0,lerp(2.6,1.4,k),0,44]});
/* 4. build it: a slow arc across the front */
shot(28,40,(u)=>{const k=eio(u),a=lerp(-.75,.55,k),r=lerp(30,27,k);return[Math.sin(a)*r,lerp(6,9.5,k),Math.cos(a)*r+2,0,lerp(2.5,4.4,k),0,44]});
shot(40,43.2,(u)=>{const k=eio(u);return[lerp(4,1.5,k),lerp(4.5,3.4,k),lerp(25,21,k),0,lerp(5.5,6.2,k),0,46]});
/* 5. inside: the sack comes in */
shot(43.2,49,(u,t)=>{const s=sackAt(t);return[lerp(3.4,2.6,eio(u)),1.25,lerp(7.6,5.6,eio(u)),s[0]*.5,1.2,lerp(4.5,1.8,eio(u)),50]});
/* 6. the shelf elf; the camera turns with his head */
shot(49,50.5,(u)=>{const k=eio(u);return[JX[0]+.35,JX[1]+.55,JX[2]+lerp(1.6,1.4,k),JX[0],JX[1]+.47,JX[2],36]});
shot(50.5,51.9,(u,t)=>{/* the camera swings round his left side with his head turn, ending over his shoulder on the sack */const k=eio(clamp((t-50.55)/.85,0,1)),hd=[JX[0],JX[1]+.47,JX[2]],a=lerp(Math.atan2(.35,1.4),Math.atan2(-.7,-.52),k),rad=lerp(1.44,.87,k);
 const p=[hd[0]+Math.sin(a)*rad,lerp(JX[1]+.55,JX[1]+.87,k),hd[2]+Math.cos(a)*rad];p[2]=Math.max(p[2],-8.82);const look=L3(hd,[SACKP[0]+.6,1.4,SACKP[1]],sm(.45,1,k));return[...p,...look,lerp(36,42,k)]});
shot(51.9,55.05,(u)=>{const k=eio(u);return[lerp(JX[0]+.95,JX[0]+.8,k),JX[1]+.6,lerp(JX[2]+1.5,JX[2]+1.65,k),JX[0]+.03,JX[1]+.47,JX[2]+.08,42]});
/* 7. the throw: ride behind the bomb */
shot(55.05,57.4,(u,t)=>{const b=bombAt(t),v=b.v,l=Math.hypot(v[0],v[2])||1,dx=v[0]/l,dz=v[2]/l;const land=b.t>BLAND;const back=land?2.4:1.9;
 return[b.p[0]-dx*back,b.p[1]+(land?.9:.55),b.p[2]-dz*back,b.p[0]+dx*2.5,land?FL+.4:b.p[1]-.3,b.p[2]+dz*2.5,52]});
shot(57.4,59.5,(u)=>{const k=eio(u);return[lerp(6.6,5.8,k),lerp(3.4,3.0,k),lerp(7.8,7.0,k),lerp(0,.2,k),1.2,lerp(.6,.9,k),48]});
/* 8. BOOM, and the toys go everywhere */
shot(59.5,61.6,(u)=>{const k=eio(u);return[lerp(2,0,k),lerp(7,9,k),lerp(31,35,k),0,lerp(4,6,k),0,50]});
shot(61.6,64.6,(u)=>{const k=eio(u);return[lerp(0,10,k),lerp(26,95,k),lerp(42,110,k),0,0,lerp(4,-10,k),lerp(52,58,k)]});
/* 9. he gets away */
shot(64.6,65.5,(u,t)=>{/* inside: legs spin, then he zips right past us */const j=jinxRun(t);return[1.25,.95,3.9,lerp(0,j[0],.6),.75,Math.max(1.1,Math.min(j[1],5.5)),46]});
shot(65.5,66.9,(u,t)=>{const j=jinxRun(t);return[lerp(-1.2,.4,eio(u)),1.5,HD+9.2,j[0],lerp(1.1,.8,u),j[1],42]});
shot(66.9,71,(u,t)=>{const k=kartAt(t);return[-4.5,1.9,HD+11,k[0],.7,k[1],lerp(44,36,u)]});

/* ---------- the sack, the shelf elf's run, the kart ---------- */
function sackAt(t){const k=sm(43.4,47.6,t);return[0,lerp(HD+3.2,SACKP[1],k),k]}
function jinxRun(t){const P2=[[0,1.1],[0,HD+.6],[.6,HD+3.6],[3.8,HD+6.2]];const r=along(P2,64.75,6.2,t);return[r.x,r.z,r.yaw,r.ph,r.done]}
const KP=[[5.2,HD+6.4],[1.4,HD+10.6],[0,HD+13.6],[0,HD+17],[4,HD+19.5],[60,HD+19.5]];/* out through the gate in the fence */
function kartAt(t){/* he speeds up: distance = a t^2 then steady */const u=Math.max(0,t-67.3),d=u<1.6?2.6*u*u:6.66+(u-1.6)*8.3;let i=0,dd=d;for(;i<KP.length-1;i++){const a=KP[i],b=KP[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(dd<=l){const k=dd/l;return[lerp(a[0],b[0],k),lerp(a[1],b[1],k),yawTo(a[0],a[1],b[0],b[1]),d]}dd-=l}const b=KP[KP.length-1];return[b[0],b[1],Math.PI/2,d]}

/* ---------- the bomb's path: thrown from the shelf elf's hand, bounces like Santa's presents, rolls up to the sack ---------- */
const BT0=55.05,BSLOW=.82;let BLAND=99;
const SPR=[[0,.62],[.2,.78],[.36,.86],[.52,.9],[.68,.89],[.84,.85],[1.0,.78],[1.15,.68],[1.3,.55],[1.43,.42],[1.55,.3],[1.7,.24],[2.0,.2]];
function sackR(y){if(y<=0)return SPR[0][1]*1.12;for(let i=1;i<SPR.length;i++)if(y<=SPR[i][0]){const a=SPR[i-1],b=SPR[i],k=(y-a[0])/(b[0]-a[0]);return lerp(a[1],b[1],k)*1.12}return 0}
function makeBombPath(){const S=[],g=13,p=V3(JX[0]+.25,JX[1]+.9,JX[2]+.25),hit=V3(-.8,FL+.17,-.9),T=1.05;const v=hit.clone().sub(p).multiplyScalar(1/T);v.y+=.5*g*T;
 let a=0,w=9,ax=V3(1,0,.3).normalize(),land=-1;const dt=1/120;for(let s=0;s<=600;s++){S.push(p.x,p.y,p.z,a,v.x,v.y,v.z);v.y-=g*dt;p.addScaledVector(v,dt);a+=w*dt;
  if(p.y<FL+.17){p.y=FL+.17;if(land<0)land=s*dt;if(v.y<-1.4){v.y=-v.y*.42;v.x*=.72;v.z*=.72;w*=.7}else{v.y=0;v.x*=.985;v.z*=.985;w*=.985}}
  /* the sack is solid: its real round shape plus the bomb's own size, so the bomb bumps off it and comes to rest against it, never inside */
  const dx=p.x-SACKP[0],dz=p.z-SACKP[1],d=Math.hypot(dx,dz)||1e-4,rs=sackR(p.y-FL)+.22;if(d<rs){p.x=SACKP[0]+dx/d*rs;p.z=SACKP[1]+dz/d*rs;const vn=(v.x*dx+v.z*dz)/d;if(vn<0){v.x-=1.45*vn*dx/d;v.z-=1.45*vn*dz/d}v.x*=.55;v.z*=.55;w*=.6}}
 BPATH=S;BTOT=600*dt;BLAND=land}
function bombAt(t){if(!BPATH)makeBombPath();const pt=clamp((t-BT0)*BSLOW,0,BTOT),i=Math.min(599,Math.floor(pt*120)),k=pt*120-i,o=i*7,q=o+7,S=BPATH;
 return{p:[lerp(S[o],S[q],k),lerp(S[o+1],S[q+1],k),lerp(S[o+2],S[q+2],k)],a:lerp(S[o+3],S[q+3],k),v:[S[o+4],S[o+5],S[o+6]],t:pt}}

/* ---------- the toys' flights: from the roof to the real piece spots ---------- */
function planToys(){let spots=[];safe(()=>{spots=W.ACTIVE().map(a=>[a.x-LX,a.z-LZ])},'spots');
 if(!spots.length)for(let i=0;i<18;i++){const a=i/18*6.283;spots.push([Math.cos(a)*(60+i*9),Math.sin(a)*(60+i*9)])}
 spots.sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]));const near=spots.slice(0,Math.min(18,spots.length));
 TOYS.forEach((o,i)=>{const s=near[i%near.length],d=Math.hypot(s[0],s[1]);o.from=[(hs(i*3.7)-.5)*6,10.5,(hs(i*5.1)-.5)*4];o.to=[s[0],.8,s[1]];o.t0=59.55+hs(i*2.3)*.5;o.T=1.8+Math.min(3.2,d/70);o.h=10+Math.min(70,d*.32);o.sp=lerp(4,10,hs(i*9.9))})}

/* ============================================================ ONE FRAME OF THE FILM ============================================================ */
let lastFT=0;
/* cartoon physics for the film elves: squash and stretch from how fast they move up and down, a squash on every landing, lean into speed with overshoot when they stop */
function toonElves(t,dt){ELF.forEach(e=>{if(!e.g.visible){e.ts=null;return}const y=e.g.position.y+e.R.position.y,x=e.g.position.x,z=e.g.position.z;let S=e.ts;
  if(!S||!(dt>0)||dt>.2||Math.abs(y-S.py)>.7||Math.hypot(x-S.px,z-S.pz)>2){S=e.ts={py:y,px:x,pz:z,vy:0,s:0,sv:0,l:0,lv:0}}
  else{const vy=(y-S.py)/dt,sp=Math.hypot(x-S.px,z-S.pz)/dt;if(S.vy<-.7&&vy>-.15)S.sv-=Math.min(7,-S.vy*2.4);
   S.sv+=((clamp(Math.abs(vy)*.06,0,.32)-S.s)*260-S.sv*15)*dt;S.s=clamp(S.s+S.sv*dt,-.4,.45);S.lv+=((clamp(sp*.035,0,.32)-S.l)*110-S.lv*8)*dt;S.l=clamp(S.l+S.lv*dt,-.3,.5);S.vy=vy;S.py=y;S.px=x;S.pz=z}
  const q=1/Math.sqrt(1+S.s);e.R.scale.x*=q;e.R.scale.z*=q;e.R.scale.y*=1+S.s;e.R.rotation.x+=S.l})}
/* the mallet smash, in time with the four hits: a huge wind-up arched back, a slam, a squash and a wobble */
function smash(e,t,i){const H=[19.6,20.4,21.2,22.0];let h=H[0];for(const q of H)if(t>=q-.55)h=q;const P=e.P;P.arm0.rotation.x=-1.1;P.arm0.rotation.z=-.2;
 if(t<h-.55){P.arm1.rotation.x=-1.0;return}
 if(t<h-.1){const k=sm(h-.55,h-.1,t);P.arm1.rotation.x=lerp(-1.0,-3.7,k);e.R.rotation.x=lerp(0,-.4,k);e.R.scale.set(1-.06*k,1+.16*k,1-.06*k);P.head.rotation.x=-.25*k;if(P.hat1)P.hat1.rotation.x=.4*k;return}
 if(t<h){const k=(t-(h-.1))/.1,e2=k*k;P.arm1.rotation.x=lerp(-3.7,-.55,e2);e.R.rotation.x=lerp(-.4,.42,e2);e.R.scale.set(lerp(.94,1.12,e2),lerp(1.16,.82,e2),lerp(.94,1.12,e2));return}
 const a=t-h,q=Math.exp(-a*9)*Math.cos(a*26);P.arm1.rotation.x=-.55-q*.3;e.R.rotation.x=.42*Math.exp(-a*5);e.R.scale.set(1+q*.14,1-q*.22,1+q*.14);e.R.position.y=Math.max(0,Math.sin(Math.min(1,a/.25)*Math.PI))*.05;if(P.eyes)P.eyes.scale.set(1.25,.4+.6*Math.min(1,a*4),1);if(P.hat1)P.hat1.rotation.x=-.5*q}
function pose(t,dt){const A=L.SANTA;
 /* ---- which world is standing ---- */
 const lodgeWhole=t<22.85,lodgeBits=t>=22.85&&t<28.4,building=t>=28.2&&t<39.55,shop=t>=39.55;
 L.root.visible=lodgeWhole;if(lodgeWhole){safe(()=>{L.roofG.visible=true;L.roofG.position.y=0;L.roofMat.opacity=1;L.cutG.scale.y=1},'lodge')}
 if(LCH)LCH.G.visible=lodgeBits;if(WCH)WCH.G.visible=building;W.root.visible=shop;SCAF.visible=t>=27.8&&t<40.4;
 /* the lodge shakes under the mallets */
 if(lodgeWhole){let j=0;[19.6,20.4,21.2,22.0].forEach(ti=>{const d=t-ti;if(d>=0&&d<.5)j+=Math.exp(-d*9)*Math.sin(d*60)*.06});const big=t>22.55?(t-22.55)*.6:0;L.root.position.set(LX+j,0,LZ+j*.5);L.root.scale.set(1+big*.1,1-big*.25,1+big*.1)}
 else{L.root.position.set(LX,0,LZ);L.root.scale.set(1,1,1)}
 if(lodgeBits&&LCH){const lt=t-22.85;LCH.out.forEach(c=>{const s=Math.min(263,Math.floor(lt*60)),k=lt*60-s,o=s*4,q=Math.min(o+4,c.S.length-4),S=c.S;
  c.m.position.set(lerp(S[o],S[q],k),lerp(S[o+1],S[q+1],k),lerp(S[o+2],S[q+2],k));c.m.quaternion.copy(c.q0);c.m.rotateOnWorldAxis(c.ax,lerp(S[o+3],S[q+3],k));
  const sh=1-sm(3.3,4.7,lt+hs(c.x*3.3)*.6);c.m.scale.copy(c.s0).multiplyScalar(Math.max(.001,sh));c.m.visible=sh>.01})}
 if(building&&WCH){WCH.out.forEach(c=>{const a=t-c.t0;if(a<0){c.m.visible=false;return}c.m.visible=true;const fall=.42;
  if(a<fall){const k=a/fall;c.m.position.set(c.x,c.y+7*(1-k*k),c.z);c.m.scale.set(1,1,1)}else{const b=a-fall,sq=Math.exp(-b*7)*Math.sin(b*24)*.22;c.m.position.set(c.x,c.y,c.z);c.m.scale.set(1+sq*.5,1-sq,1+sq*.5)}})}
 /* ---- the workshop after it stands: lights, the boom bulge ---- */
 if(shop){const bt=t-59.5;let sy=1,sx=1,ry=0;if(bt>0&&bt<2.4){const e=Math.exp(-bt*3);sy=1+Math.sin(bt*13)*.16*e+.05*e;sx=1-Math.sin(bt*13)*.06*e;ry=Math.max(0,Math.sin(Math.min(bt,1)*Math.PI))*2.2*Math.exp(-bt*1.2)}
  W.root.scale.set(sx,sy,sx);W.roofG.position.y=ry;W.roofG.visible=true;W.MAT.roof.opacity=1;W.MAT.glowR.opacity=1;W.cutG.scale.y=1;
  const bulbs=sm(39.6,40.4,t);W.BULBM.forEach((m,i)=>{const q=.55+.45*Math.sin(t*2.6+i*1.6);m.color.set(['#ff4b4b','#ffd23f','#46e083','#5fb4ff'][i]).multiplyScalar((.5+q*.6)*bulbs+.05)});
  const inside=t>=43.2&&t<59.5;W.LAMP.intensity=t>=49&&t<55.6?.55:inside?1.05:.4;W.STOVE.intensity=inside?.9:.2;W.LAMP.visible=W.STOVE.visible=true}
 else W.root.scale.set(1,1,1);
 /* ---- Santa ---- */
 const sv=t<17||(t>=17&&t<43.2);A.root.visible=sv;
 if(t<11.5){/* belly rub: both hands on the belly going round; a pat on FULL; a finger up on "presents" */
  const rub=Math.sin(t*3.6)*1.6,pat=t>3.3&&t<4.1?Math.sin((t-3.3)/.8*Math.PI*3)*.35:0,up=sm(8.9,9.4,t)*(1-sm(11,11.5,t));
  const arm=[-.75+rub*.12+pat,-.75-rub*.12+pat-up*1.6],az=[.55+Math.cos(t*3.2)*.08,-.55+Math.cos(t*3.2+1)*.08+up*.3];
  santaPose(t,{x:SN0[0],y:.48,z:SN0[1],yaw:0,open:talkOf('SANTA',t)*1.6+(t>3.3&&t<4.3?.25:0),armOv:arm,armZ:az,look:Math.sin(t*.6)*.12,tilt:-.05+(t>3.3&&t<4.2?-.12:0),cheek:.5+Math.sin(t*2)*.05,sway:Math.sin(t*1.1)*.03,hat:t>3.3&&t<4.2?.25:0,brows:up*.8,
   sq:(t>3.5&&t<4.2?Math.exp(-(t-3.5)*5)*Math.sin((t-3.5)*24)*.22:0)+Math.sin(t*7.2)*.025,sway:Math.sin(t*1.6)*.06})}
 else if(t<17){/* he waddles to the door: rock side to side, arms swing */const r=along([[SN0[0],SN0[1]],[0,-3.2],[.6,3.8],[1.2,HD+2]],12.6,1.25,t),sw=Math.sin(r.ph*.8);
  santaPose(t,{x:r.x,y:.48,z:r.z,yaw:t<12.6?lerp(0,.2,sm(11.5,12.6,t)):r.yaw,open:talkOf('SANTA',t)*1.6,armOv:t<13.6&&t>11.6?[-.2,-2.4+Math.sin(t*12)*.2]:[sw*.4,-sw*.4],armZ:t<13.6&&t>11.6?[.2,-.3]:null,sway:sw*.13*(r.moving?1:0),lean:r.moving?.1:0,sq:Math.abs(sw)*.1,look:t<13.6?-.3:0})}
 else if(t<28.4){/* outside, watching: hands on hips, a chuckle */const hip=[.45,.45],laugh=t>24.2&&t<26.4?Math.abs(Math.sin(t*15))*.22:0;
  santaPose(t,{x:-10.5,y:0,z:HD+7.4,yaw:.62,open:talkOf('SANTA',t)*1.6,armOv:hip,armZ:[.95,-.95],look:t<22.6?.15:-.1,tilt:-laugh*.6,sq:laugh*.4,cheek:.6})}
 else if(t<43.2){/* clapping as it goes up */const cl=Math.max(0,Math.sin(t*9))*(t>38.6&&t<41.5?1:0);
  santaPose(t,{x:-11.5,y:0,z:HD+8.2,yaw:.55,open:talkOf('SANTA',t)*1.6+(t>39.6&&t<41?.3:0),armOv:[-1.15-cl*.08,-1.15-cl*.08],armZ:[-.35+cl*.3,.35-cl*.3],look:Math.sin(t*.5)*.15,cheek:.7,tilt:-.08})}
 /* ---- the film elves ---- */
 ELF.forEach(e=>{e.g.visible=false;K.elfBase(e);elfBlink(e,t)});
 if(t<17){/* in the lodge: one carries a gift, one sweeps, one hangs a bauble; then they all run out */
  const run=t>=12.0;const P0=[[[-6,-2],[-2,-1.2],[3,-2],[6,-1.6]],[[5,-6.8],[7,-5.6]],[[-4.2,-7.4],[-3.4,-7.4]]];
  [0,1,2,3,4].forEach(i=>{const e=ELF[i];if(i>=3&&!run)return;
   if(!run){if(i==0){const r=along(P0[0].concat(P0[0].slice().reverse()),0,1.1,t%16);elfAt(e,r.x,.48,r.z,r.yaw);K.elfWalk(e,r.ph,1);e.P.arm0.rotation.x=e.P.arm1.rotation.x=-1.25;elfProp(e,null)}
    else if(i==1){elfAt(e,lerp(5,7,(Math.sin(t*.5)+1)/2),.48,-6.3,-.6);elfProp(e,'brush');K.elfWork(e,'sand',t);e.P.arm0.rotation.x=-1.0}
    else{elfAt(e,-3.8,.48,-7.6,0);elfProp(e,null);e.P.arm1.rotation.x=-2.7+Math.sin(t*2)*.1;e.P.arm0.rotation.x=-2.4;K.elfLook(e,0,-.4);e.R.position.y=Math.abs(Math.sin(t*1.3))*.03}}
   else{/* Looney Tunes exit: legs spin in place, a beat, then ZIP */const st=[[-6,-1.2],[6,-5.6],[-3.6,-6.8],[-8,3],[8,2]][i],P3=[st,[st[0]*.3,4],[0,HD+1.2],[0,HD+4]],ts=12.0+i*.22,WU=.38;
    if(t<ts+WU){const r=along(P3,ts,9,ts+.001);elfAt(e,st[0],.48,st[1],r.yaw);elfProp(e,null);K.elfWalk(e,t*46,1,1);const k=sm(ts,ts+.12,t);e.R.rotation.x=-.32*k;e.R.position.y=.05*k+Math.abs(Math.sin(t*46))*.02;e.P.arm0.rotation.x=-1.6*k;e.P.arm1.rotation.x=1.2*k;if(e.P.eyes)e.P.eyes.scale.setScalar(1+.5*k)}
    else{const r=along(P3,ts+WU,9.5,t);if(r.done)return;elfAt(e,r.x,.48,r.z,r.yaw);elfProp(e,null);K.elfWalk(e,r.ph*1.6,1,1);e.R.rotation.x=.55;e.P.arm0.rotation.x=e.P.arm1.rotation.x=1.3}}})}
 else if(t<28.4){/* smash: five elves at the walls with mallets, wind up, slam together */
  const SP=[[-8.5,HD+1.6],[-4.5,HD+1.6],[4.5,HD+1.6],[8.5,HD+1.6],[HW+1.6,2]];
  SP.forEach((s,i)=>{const e=ELF[i],r=along([[0,HD+4.5],s],17.2+i*.15,4,t);const yaw=i==4?-Math.PI/2:Math.PI;elfAt(e,r.x,0,r.z,r.done?yaw:r.yaw);
   if(!r.done){K.elfWalk(e,r.ph,1,1);elfProp(e,'mallet');return}elfProp(e,'mallet');
   if(t<19.1){K.elfLook(e,0,0);e.P.arm1.rotation.x=-.4}
   else if(t<22.85){smash(e,t,i)}
   else{/* the lodge flies apart: they leap back and cheer */const a=t-22.85;e.g.position.z+=(i==4?0:1)*Math.min(1.6,a*4)*(a<.4?1:1);if(i==4)e.g.position.x+=Math.min(1.6,a*4);if(a>1.4)K.elfCheer(e,t);else{e.R.position.y=Math.sin(Math.min(1,a/.5)*Math.PI)*.5;e.P.arm0.rotation.z=-1.2;e.P.arm1.rotation.z=1.2}}})}
 else if(t<43.2){/* building: hammering on the scaffolds, two carry planks */
  const SP=[[-7.5,1.9,HD+1.95],[0,1.9,HD+1.95],[7.5,1.9,HD+1.95],[-7.5,3.9,HD+1.95],[7.5,3.9,HD+1.95]];
  SP.forEach((s,i)=>{const e=ELF[i];elfAt(e,s[0]+Math.sin(t*.3+i)*.6,s[1]+.05,s[2],Math.PI);elfProp(e,'hammer');if(t>39.6){K.elfCheer(e,t+i*.2)}else K.elfWork(e,'hammer',t*1.1+i*.37)});
  [5,6].forEach((ii,j)=>{const e=ELF[ii],P2=j?[[13,HD+8],[3,HD+5],[13,HD+8]]:[[-14,HD+6],[-3,HD+5],[-14,HD+6]],r=along(P2,28.5+j*1.3,1.6,28.5+((t-28.5)%14));elfAt(e,r.x,0,r.z,r.yaw);elfProp(e,null);K.elfWalk(e,r.ph,1);e.P.arm0.rotation.x=e.P.arm1.rotation.x=-2.8;
   if(!e.plank){e.plank=K.part(e.R,.14,.06,1.6,'#c99258',0,.95,0)}e.plank.visible=true});}
 ELF.forEach((e,i)=>{if(e.plank)e.plank.visible=t>=28.2&&t<43.2&&(i==5||i==6)});
 /* the sack and the elf dragging it */
 const sk=t>=43.2&&t<59.5;SACK.visible=sk;ROPE.visible=sk&&t<48.4;
 if(sk){const s=sackAt(t),drag=s[2]<1,wob=drag?Math.sin(t*7)*.05:0;SACK.position.set(s[0],FL,s[1]);SACK.rotation.set(0,Math.sin(t*2)*.05,wob);SACK.scale.set(1+(drag?Math.abs(Math.sin(t*7))*.03:0),1-(drag?Math.abs(Math.sin(t*7))*.03:0),1);
  /* the boom: the sack is gone, toys everywhere */if(t>59.45)SACK.visible=false;
  const e=ELF[7],ez=s[1]-1.9;const done=t>47.6;elfAt(e,s[0]-.15,FL,ez,done?(t>48.2?0.6:Math.PI):Math.PI);elfProp(e,null);
  if(!done){/* straining: leaning way over, feet scrabbling, little hops on every heave */K.elfWalk(e,t*13,.8);const hv=Math.abs(Math.sin(t*6.5));e.R.rotation.x=.78+hv*.08;e.R.position.y=hv*.035;e.R.scale.set(1+hv*.06,1-hv*.1,1+hv*.06);e.P.arm0.rotation.x=e.P.arm1.rotation.x=-2.9;e.P.arm0.rotation.z=-.15;e.P.arm1.rotation.z=.15;e.P.head.rotation.x=-.5;if(e.P.eyes)e.P.eyes.scale.set(1.2,.35,1)}
  else if(t<56.5){/* puff: flops, then wipes his brow */const fa=t-47.6;if(fa<.5){const q=Math.exp(-fa*8)*Math.cos(fa*22);e.R.scale.set(1+q*.18,1-q*.28,1+q*.18)}const w=sm(47.6,48.2,t)*(1-sm(50,50.6,t));e.P.arm1.rotation.x=-2.3*w;e.P.arm1.rotation.z=.9*w+Math.sin(t*9)*.15*w;e.R.position.y=0;K.elfLook(e,.4,-.1)}
  else{/* he sees the bomb */const k=sm(56.4,56.8,t);e.R.rotation.y=-.5*k;e.P.arm0.rotation.z=-1.4*k;e.P.arm1.rotation.z=1.4*k;e.R.position.y=Math.max(0,Math.sin(clamp((t-56.4)/.45,0,1)*Math.PI))*.25}
  /* the rope from his hands over his shoulder to the sack's neck */
  if(ROPE.visible){e.g.updateMatrixWorld(true);const h=e.P.arm0.localToWorld(V3(0,-.2,0)),n=SACK.localToWorld(V3(0,1.75,0)),a=FG.worldToLocal(h),b=FG.worldToLocal(n),m=a.clone().add(b).multiplyScalar(.5);
   ROPE.position.copy(m);ROPE.lookAt(LX+b.x,b.y,LZ+b.z);ROPE.scale.set(.035,.035,a.distanceTo(b))}}
 toonElves(t,dt);
 /* ---- the workshop's own life (its elves, the belt, the Chief) while we are inside ---- */
 const FILM=W.FILM;FILM.work=t>=39.5;FILM.stop=null;
 if(t>=56.42&&t<64.6){FILM.stop=V3(SACKP[0],1,SACKP[1]);FILM.sk=sm(56.42,56.9,t);FILM.jump=clamp((t-56.42)/.5,0,1);FILM.ja=t-56.42}else FILM.ja=null;
 if(t>=39.5)safe(()=>W.stepWork(dt,t),'work');
 {const C=W.CH;C.root.position.set(...C.home);C.root.rotation.y=0;C.armsOv=null;C.walk=0;C.talk=talkOf('CHIEF ELF',t);
  if(t>=56.42){const k=sm(56.42,56.9,t);C.look=lerp(0,clamp(yawTo(C.home[0],C.home[2],SACKP[0],SACKP[1]),-.9,.9),k);C.frown=lerp(.5,1,k);C.brOv=t>57.4&&t<59.3?1:0;C.tilt=.15*k;if(t>60.2){C.armsOv=[[-2.6,.4,-.5],[-2.6,-.4,-.5]]}}
  else{C.look=Math.sin(t*.3)*.4;C.frown=.6;C.brOv=0;C.tilt=0}safe(()=>K.chiefApply(C,dt),'chief')}
 /* ---- the shelf elf ---- */
 const jv=(t>=49&&t<59.6)||(t>=64.4&&t<71);J.root.visible=jv;KART.g.visible=t>=55&&t<71;
 if(t>=49&&t<59.6){const A2=J,H=A2.arm[1],O=A2.arm[0];A2.root.position.set(...JX);A2.root.rotation.y=0;
  /* Looney Tunes acting: bored swinging legs, a big take, scheming hand-rub, the bottomless pocket (a rubber duck, an anvil, then the bomb), a wink, a windmill wind-up and the throw */
  const gaze=yawTo(JX[0],JX[2],SACKP[0],SACKP[1]),pulse=(a,b,x)=>x>a&&x<b?Math.sin((x-a)/(b-a)*Math.PI):0,spr=(x,f,d)=>x<0?0:Math.exp(-x*d)*Math.sin(x*f);
  let sx=1,sy=1,by=-.2,ry=0,rx=0,rz=0,look=-.2,tilt=.08,lid=.45,grin=.15,pop=0,dart=.4,wink=0,brUp=0,hatK=0,oh=0,brL=0;
  /* legs dangle and swing; they kick on the take and on the throw */
  const kick=pulse(50.55,50.9,t)*.6+pulse(54.75,55.15,t)*.8;A2.leg.forEach((l,i)=>{l.th.rotation.x=-1.5-kick*.4;l.sh.rotation.x=1.35+Math.sin(t*(t<50.4?2.4:5)+i*2)*.28-kick;l.ft.rotation.x=-.2});
  /* the take: dip, then SNAP to the sack with eyes popping, then an elastic settle */
  if(t>=50.4){const a=t-50.55;if(t<50.55){tilt=.2;lid=.6;by-=.012}else{const sn=eob(clamp(a/.18,0,1));look=lerp(-.2,gaze*.95,sn);tilt=lerp(.2,.32,sn);pop=a<.2?sm(0,.12,a):Math.max(0,.2+.8*Math.exp(-(a-.2)*4)*Math.cos((a-.2)*16));lid=lerp(.6,.05,sm(0,.1,a));
   by+=pulse(0,.3,a)*.07;const st=spr(a,22,6)*.35;sy*=1+st;sx*=1-st*.5;hatK=-.9*Math.exp(-a*5)*Math.cos(a*14);ry=gaze*.25*sm(0,.2,a);dart=1}}
  /* he turns to us, grins, waggles his eyebrows, rubs his hands: "heh heh heh" */
  if(t>=51.4){const k=eio(clamp((t-51.4)/.3,0,1));look=lerp(gaze*.95,.12,k);tilt=lerp(.32,.06,k);ry=lerp(gaze*.25,0,k);pop=Math.max(0,.2*(1-k));lid=lerp(.05,.42,k);dart=lerp(1,-.8,k);grin=lerp(.15,1,sm(51.4,51.8,t));brUp=pulse(51.5,51.68,t)+pulse(51.72,51.9,t)}
  let rub=t>=51.6&&t<52.45?sm(51.6,51.72,t)*(1-sm(52.33,52.45,t)):0;if(rub){by+=Math.abs(Math.sin(t*19))*.012*rub;sy*=1+Math.abs(Math.sin(t*19))*.04*rub}
  /* the right hand: rub, pocket, duck, anvil, bomb, wind-up, throw. The left: rub, shrug, balance, shade the eyes */
  let hu=[0,0,-.12],hf=-.2,ou=[0,0,.12],of=-.2,hp=[0,0,0],hs2=1;
  if(rub){const w=Math.sin(t*34)*.13;hu=[lerp(0,-.95,rub)+w,0,lerp(-.12,.55,rub)];hf=lerp(-.2,-1.25,rub);ou=[lerp(0,-.95,rub)-w,0,lerp(.12,-.55,rub)];of=lerp(-.2,-1.25,rub)}
  const POCK=[-.42,0,.42],DEEP=[.035,-.09,.04];
  if(t>=52.4&&t<52.55){dart=1;tilt=lerp(.06,.34,sm(52.4,52.5,t));look=.15}
  if(t>=52.55&&t<53.85){tilt=.32;look=.12;
   const reach=(a,b)=>sm(a,b,t);
   if(t<53.0){const k=reach(52.55,52.72);hu=L3([0,0,-.12],POCK,k);hf=lerp(-.2,-1.35,k);const dp=sm(52.72,52.8,t);hp=L3([0,0,0],DEEP,dp*.6);if(t>52.75){hu[0]+=Math.sin(t*40)*.12;hu[2]+=Math.cos(t*33)*.08;by+=Math.abs(Math.sin(t*40))*.006}}
   else if(t<53.2){/* the duck: up it comes, a look, over the shoulder it goes */const k=sm(53.0,53.08,t),th=sm(53.12,53.2,t);hu=[lerp(POCK[0],-1.9,k)+th*-.9,0,lerp(POCK[2],.3,k)];hf=lerp(-1.35,-.6,k);look=lerp(.12,.45,k)*(1-th);tilt=lerp(.32,0,k);pop=pulse(53.02,53.18,t)*.25}
   else if(t<53.35){const k=reach(53.2,53.3);hu=L3([-2.6,0,.3],POCK,k);hf=lerp(-.6,-1.35,k);hp=L3([0,0,0],DEEP,sm(53.28,53.33,t)*.7);look=.12}
   else if(t<53.6){/* the anvil: far too heavy, he gives us a deadpan look and lets it drop */const k=sm(53.35,53.42,t),dr=sm(53.53,53.6,t);hu=[lerp(POCK[0],-.35,k)+dr*-.3,0,lerp(POCK[2],.25,k)];hf=lerp(-1.35,-.3,k);rx=.32*k*(1-dr);by-=.02*k*(1-dr);look=lerp(.12,0,k);tilt=lerp(.32,.02,k);lid=.62;grin=lerp(1,.2,k);dart=0;
    ou=[0,0,lerp(.12,1.1,pulse(53.42,53.6,t))];of=-.6*pulse(53.42,53.6,t)}
   else{/* all the way in, up to the shoulder, tongue out, straining */const k=reach(53.6,53.68);hu=L3([-.35,0,.25],POCK,k);hf=lerp(-.3,-1.35,k);hp=L3([0,0,0],DEEP,k*(.7+sm(53.68,53.8,t)*.6));hp[0]+=Math.sin(t*46)*.01*k;rx=.22*k;ry=-.15*k;tilt=.4;lid=.5;grin=.3;by+=Math.abs(Math.sin(t*46))*.008*k;sy*=1-.05*k}}
  if(t>=53.85&&t<54.35){/* POP! out comes the bomb, held up by his face; the fuse lights; a wink */const k=eob(clamp((t-53.85)/.16,0,1));hu=[lerp(POCK[0],-2.35,k),0,lerp(POCK[2],.22,k)];hf=lerp(-1.35,-.55,k);hp=L3(DEEP.map(v=>v*1.3),[0,0,0],sm(53.85,53.9,t));
   const a=t-53.85,st=spr(a,26,7)*.3;sy*=1+st;sx*=1-st*.5;by+=pulse(53.85,54.05,t)*.04;pop=pulse(53.86,54.1,t)*.5;look=lerp(.3,.05,sm(53.95,54.1,t));tilt=0;grin=1;dart=.4;wink=pulse(54.1,54.32,t)>0?Math.min(1,pulse(54.1,54.32,t)*2.5):0;brUp=pulse(54.08,54.24,t);hatK=-.4*Math.exp(-a*6)*Math.cos(a*15)}
  if(t>=54.35&&t<54.78){/* windmill wind-up: two full turns, leaning back, squashing down */const k=clamp((t-54.35)/.43,0,1),e=k*k*(3-2*k);hu=[-2.35-e*Math.PI*4,0,.22];hf=-.35;hs2=1+Math.abs(Math.sin(e*Math.PI*4))*.12;rx=-.32*sm(54.35,54.5,t);sy*=1-.08*sm(54.35,54.5,t);sx*=1+.04*sm(54.35,54.5,t);ou=[-.6,0,1.25];of=-.3;grin=1;lid=.3;look=gaze*.4;tilt=.15}
  if(t>=54.78&&t<55.05){/* the throw: a whip forward, stretched out long */const k=clamp((t-54.78)/.2,0,1),e=k*k;hu=[lerp(-2.35-Math.PI*4,-2.35-Math.PI*4-2.0,e),0,.22];hf=lerp(-.35,-.05,e);hs2=1+pulse(54.78,55.05,t)*.35;rx=lerp(-.32,.45,e);sy*=1+pulse(54.82,55.05,t)*.12;sx*=1-pulse(54.82,55.05,t)*.06;ou=[-.3,0,1.0];look=gaze*.6;tilt=.3;grin=1}
  if(t>=55.05){/* follow through, then he watches it go, a hand shading his eyes; later he covers his ears */const a=t-55.05;const fo=Math.exp(-a*5)*Math.cos(a*12);hu=[-1.0+fo*.6,0,.1];hf=-.3;rx=.45*Math.exp(-a*3)+.08;
   const b=bombAt(Math.min(t,57.3));look=clamp(yawTo(JX[0],JX[2],b.p[0],b.p[2]),-1.4,1.4)*.85;tilt=clamp(.3+(JX[1]-b.p[1])*.06,.1,.6);grin=1;dart=1;
   ou=[-2.5,0,.2];of=-1.25;if(t>58.6){const k=sm(58.6,58.85,t);hu=L3(hu,[-2.6,0,-.7],k);hf=lerp(hf,-2.2,k);ou=L3(ou,[-2.6,0,.7],k);of=lerp(of,-2.2,k);lid=lerp(lid,.85,k);sy*=1-.1*k;by-=.03*k;rx=lerp(rx,.2,k)}}
  if(RUM>=0){/* THE LONG RUMMAGE: dig, a puzzled look at us, a deep dive up to the shoulder (stuff flies out), then a sly 'aha' */
   const r=RUM,m=sm(0,.15,r)*(1-sm(INS_X-.18,INS_X,r)),J2=(a,b)=>a+(b-a)*m,jig=Math.sin(r*40),jig2=Math.cos(r*33);
   let T_={hu:[POCK[0]+jig*.18,0,POCK[2]+jig2*.1],hf:-1.35,hp:DEEP.map(v=>v*.85),rx:.2,ry:-.1,rz:0,look:.1,tilt:.38,lid:.55,grin:.35,pop:0,dart:.8,brUp:-.6,brL:0,oh:0,by:-.2+Math.abs(jig)*.008,hatK:jig*.15,kick:.5};
   if(r>=.55&&r<1.0){const k=sm(.55,.68,r);T_={...T_,hu:L3(T_.hu,POCK,k),hp:DEEP.map(v=>v*.7),rx:lerp(.2,.05,k),ry:0,look:lerp(.1,.02,k),tilt:lerp(.38,-.02,k),lid:lerp(.55,0,k),grin:lerp(.35,-.2,k),oh:k,pop:.35*k,dart:Math.sin(r*16),brUp:lerp(-.6,1,k),brL:.5*k,by:-.2,hatK:-.2*k,kick:.1}}
   if((r>=1.0&&r<B0)||(r>=D2&&r<AH)){const k=r<B0?sm(1.0,1.12,r):sm(D2,D2+.1,r),sh=Math.sin(r*44);T_={...T_,hu:[POCK[0]+sh*.22,0,POCK[2]+Math.cos(r*37)*.14],hp:DEEP.map(v=>v*lerp(.7,1.5,k)),rx:.2*k,ry:-.22*k,rz:sh*.07*k,look:.08,tilt:.2*k,lid:.9*k,grin:.75*k,oh:0,pop:0,dart:.9,brUp:-1*k,brL:0,by:-.2+Math.abs(sh)*.012*k,hatK:Math.sin(r*25)*.7*k,kick:1.2*k}}

   if(r>=B0&&r<D2){/* a beat: out comes something, he holds it up by his face, looks, and flings it over his shoulder */
    const i=Math.min(2,Math.floor((r-B0)/BL)),a=(r-B0-i*BL)*BS,sw=Math.sin(r*40),up=eob(clamp(a/.18,0,1)),back=sm(.98,1.15,a),tz=clamp((a-.8)/.18,0,1),te=tz*tz,hold=up*(1-sm(.8,.86,a));
    let hu_=L3([POCK[0]+sw*.15,0,POCK[2]],[-1.9,0,.95],up);if(a>=.8)hu_=[lerp(-1.9,-3.7,te),0,lerp(.95,.5,te)];if(a>=.98)hu_=L3([-3.7,0,.5],POCK,back);
    T_={...T_,hu:hu_,hf:lerp(-1.35,-.95,up)+(a>=.8?.75*te*(1-back):0),hp:DEEP.map(v=>v*.85*clamp(1-up+back,0,1)),rx:a>=.8?lerp(.05,-.22,te)*(1-back):.05,ry:0,rz:0,look:.22*hold,tilt:.12*hold,lid:.1,grin:0,oh:0,pop:pulse(.1,.3,a)*.45,dart:-.3,brUp:0,brL:0,by:-.2+pulse(.05,.22,a)*.03,hatK:-.3*Math.exp(-a*6)*Math.cos(a*15),kick:.25};
    if(i==0){/* the sock: sniff sniff... EWW */const sn=a>.4&&a<.6?Math.sin((a-.4)*60)*.5+.5:0,ew=sm(.6,.66,a)*(1-sm(.86,.98,a));T_.lid=lerp(.45,.85,ew);T_.grin=lerp(-.1,-.6,ew);T_.oh=.3*sn+ew*.7;T_.tilt=.12*hold+sn*.06-ew*.3;T_.look=.22*hold-ew*.35;T_.brUp=lerp(.4,-1,ew);T_.pop=Math.max(T_.pop,ew*.5*(a<.75?1:0));T_.by+=sn*.012}
    else if(i==1){/* the spring: boing... boing... a shrug */const b=Math.max(0,a-.25),tr=Math.sin(b*26)*Math.exp(-b*3);T_.tilt=.12*hold-tr*.12*hold;T_.brL=hold;T_.brUp=.3*hold;T_.grin=.2;T_.dart=tr;const sh=pulse(.62,.8,a);T_.by+=sh*.05;T_.oh=sh*.4;T_.lid=.2}
    else{/* the gear: a frown and a head-shake */const sh=a>.5&&a<.8?Math.sin((a-.5)*38)*.28:0;T_.look=.22*hold+sh;T_.brUp=-1*hold;T_.grin=-.45*hold;T_.lid=.45;T_.oh=.25*hold}}
   if(r>=AH){const k=sm(AH,AH+.15,r),a=r-AH;T_={...T_,hu:[POCK[0],0,POCK[2]],hp:DEEP.map(v=>v*.75),rx:lerp(.2,.02,k),ry:0,rz:0,look:lerp(.08,0,k),tilt:lerp(.2,.04,k),lid:lerp(.9,.25,k),grin:lerp(.75,1,k),oh:0,pop:Math.max(0,.6*Math.exp(-a*5)*Math.cos(a*14))*k,dart:-.6,brUp:(Math.sin(Math.max(0,a-.2)*22)>0?1:0)*k*(a>.2&&a<.65?1:0),brL:0,by:-.2+pulse(AH,AH+.2,r)*.04,hatK:-.4*Math.exp(-a*5)*Math.cos(a*15),kick:.3}}
   hu=L3(hu,T_.hu,m);hf=J2(hf,T_.hf);hp=L3(hp,T_.hp,m);rx=J2(rx,T_.rx);ry=J2(ry,T_.ry);rz=J2(rz,T_.rz);look=J2(look,T_.look);tilt=J2(tilt,T_.tilt);lid=J2(lid,T_.lid);grin=J2(grin,T_.grin);oh=J2(oh,T_.oh);pop=J2(pop,T_.pop);dart=J2(dart,T_.dart);brUp=J2(brUp,T_.brUp);brL=J2(brL,T_.brL);by=J2(by,T_.by);hatK=J2(hatK,T_.hatK);
   /* the other hand braces on the shelf, the legs kick */ou=L3(ou,[.2,0,.55],m);of=J2(of,-.4);A2.leg.forEach((l,i)=>{l.th.rotation.x=-1.5+Math.sin(r*15+i*2.4)*.3*T_.kick*m;l.sh.rotation.x=1.35+Math.sin(r*13+i*2)*.5*T_.kick*m})}
  H.u.rotation.set(hu[0],hu[1],hu[2]);H.f.rotation.set(hf,0,0);H.u.position.set(.128+hp[0],.215+hp[1],hp[2]);H.u.scale.set(1,hs2,1);O.u.rotation.set(ou[0],ou[1],ou[2]);O.f.rotation.set(of,0,0);
  A2.body.position.y=by;A2.torso.rotation.set(rx,ry,rz);A2.root.scale.set(.86*sx,.86*sy,.86*sx);
  Object.assign(A2,{look,tilt,lid,grin,pop,dart,wink,brUp,hatK,oh,brL});safe(()=>K.jinxFace(A2,dt),'jf');A2.head.rotation.x=tilt;A2.head.rotation.y=look-ry;
  /* the deep dive throws things out of the pocket */
  {const SC=[1,1.4,1.4],V=[[-1.7,2.3,-.7],[1.6,2.6,-.6],[-.5,3.0,-1.0]];FLY.forEach((g,i)=>{const a=(RUM-(B0+i*BL))*BS,held=RUM>=0&&a>=.05&&a<.9,fl=RUM>=0&&a>=.9&&a<2.3;g.visible=held||fl;
   if(held){if(g.parent!==H.h)H.h.add(g);g.position.set(0,-.08,.06);g.rotation.set(0,.5,i?.3:0);const sc=SC[i]*eob(clamp((a-.05)/.12,0,1))/.86;if(i==1){const b=Math.max(0,a-.25),q=Math.sin(b*26)*Math.exp(-b*3)*.35;g.scale.set(sc*(1-q*.4),sc*(1+q),sc*(1-q*.4))}else g.scale.setScalar(sc);g.updateWorldMatrix(true,false);g.getWorldPosition(g.userData.rp=g.userData.rp||new THREE.Vector3())}
   else if(fl){if(g.parent!==FG)FG.add(g);const p=g.userData.rp||new THREE.Vector3(JX[0],JX[1]+.7,JX[2]),b=(a-.9)/BS,v=V[i];g.position.set(p.x+v[0]*b,p.y+v[1]*b-4.9*b*b,p.z+v[2]*b);g.rotation.set(b*(8+i*3),b*(5+i),b*(6-i*2));g.scale.setScalar(SC[i])}})}
  /* the props from the pocket */
  DUCK.visible=t>=53.0&&t<54.4;if(DUCK.visible){if(t<53.18){if(DUCK.parent!==H.h)H.h.add(DUCK);DUCK.position.set(0,-.07,.05);DUCK.rotation.set(0,.4,0);DUCK.scale.setScalar(lerp(.3,1,eob(clamp((t-53.0)/.08,0,1))))}
   else{if(DUCK.parent!==FG)FG.add(DUCK);const a=t-53.18;DUCK.position.set(JX[0]+.1-a*1.3,JX[1]+.62+a*2.6-a*a*5.5,JX[2]+.15-a*.5);DUCK.rotation.set(a*9,a*5,a*7);DUCK.scale.setScalar(1)}}
  ANVIL.visible=t>=53.35&&t<54.62;if(ANVIL.visible){if(t<53.58){if(ANVIL.parent!==H.h)H.h.add(ANVIL);ANVIL.position.set(0,-.1,.03);ANVIL.rotation.set(0,0,0);ANVIL.scale.setScalar(lerp(.3,1,eob(clamp((t-53.35)/.08,0,1))))}
   else{if(ANVIL.parent!==FG)FG.add(ANVIL);const a=t-53.58,y=Math.max(FL,JX[1]+.15-.5*9.8*a*a);ANVIL.position.set(JX[0]+.16,y,JX[2]+.42);ANVIL.rotation.set(0,0,a*.6);ANVIL.scale.setScalar(1);if(y<=FL)ANVIL.scale.set(1.25,.8,1.25)}}
  /* the bomb is in his hand from the pop to the release */
  if(t>=53.85&&t<BT0){if(BOMB.g.parent!==H.h){H.h.add(BOMB.g)}BOMB.g.position.set(0,-.14,.04);const k=clamp((t-53.85)/.22,0,1),e=eob(k);BOMB.g.scale.set(.75*lerp(.5,1,e),.75*lerp(1.7,1,e),.75*lerp(.5,1,e));BOMB.g.rotation.set(0,0,0);BOMB.g.visible=true}}
 if(t>=BT0&&t<59.5){if(BOMB.g.parent!==FG)FG.add(BOMB.g);const b=bombAt(t);BOMB.g.position.set(...b.p);BOMB.g.scale.setScalar(1.25);BOMB.g.rotation.set(b.a,b.a*.3,0);BOMB.g.visible=true}
 else if(t<53.85||t>=59.5){if(BOMB.g.parent!==FG)FG.add(BOMB.g);BOMB.g.visible=false}
 BOMB.spark.scale.setScalar(.7+Math.abs(Math.sin(t*41))*.9);BOMB.spark.rotation.set(t*13,t*9,t*17);BOMB.spark.visible=t>=53.95;
 if(t>=64.4&&t<71){const j=jinxRun(t),A2=J;A2.body.position.y=0;A2.torso.rotation.set(.3,0,0);A2.look=0;A2.tilt=0;A2.grin=1;A2.lid=.3;A2.pop=0;A2.dart=0;A2.wink=0;A2.brUp=0;A2.hatK=0;A2.oh=0;A2.brL=0;A2.root.scale.setScalar(.86);
  A2.arm.forEach(a=>{a.u.position.set(a===A2.arm[1]?.128:-.128,.215,0);a.u.scale.set(1,1,1)});
  const ks=67.0,inKart=t>=ks+.35;
  if(!inKart){let x=j[0],z=j[1],y=t<64.8?FL:0;
   if(t<64.75){/* the Looney start: legs a blur in mid-air, then he's gone */const k=sm(64.4,64.5,t);y=FL+.06*k;A2.leg.forEach((l,i)=>{l.th.rotation.x=-(t*40+i*Math.PI);l.sh.rotation.x=.6;l.ft.rotation.x=0});A2.torso.rotation.x=-.25*k;A2.pop=.6*k;A2.hatK=-.5*k;
    A2.arm.forEach((a,i)=>{a.u.rotation.set(-1.6*k,0,i?-.3:.3);a.f.rotation.set(-.4,0,0)});A2.root.scale.set(.86*(1-.08*k),.86*(1+.12*k),.86*(1-.08*k))}
   else{if(t>=ks){const k=clamp((t-ks)/.35,0,1);x=lerp(j[0],5.2,k);z=lerp(j[1],HD+6.3,k);y=Math.sin(k*Math.PI)*1.3+k*.28;A2.root.scale.set(.86*(1-.1*Math.sin(k*Math.PI)),.86*(1+.2*Math.sin(k*Math.PI)),.86)}
    A2.root.rotation.y=j[4]?yawTo(j[0],j[1],5.2,HD+6.3):j[2];const ph=j[3]*1.15;
    /* legs a spinning wheel, body leaned right over, arms pumping */A2.leg.forEach((l,i)=>{l.th.rotation.x=-(ph*2.2+i*Math.PI);l.sh.rotation.x=.9;l.ft.rotation.x=0});A2.torso.rotation.x=.38;
    A2.arm.forEach((a,i)=>{a.u.rotation.set(-Math.sin(ph*2+i*Math.PI)*1.5,0,i?-.25:.25);a.f.rotation.set(-1.3,0,0)});A2.body.position.y=.03+Math.abs(Math.cos(ph*2))*.04;A2.hatK=-.7;
    if(t<ks)A2.root.scale.set(.86*.94,.86*1.1,.86*1.05)}
   A2.root.position.set(x,y,z)}
  else{const k=kartAt(t),la=t-(ks+.35);A2.root.position.set(k[0],.28,k[1]-0);A2.root.rotation.y=k[2];A2.leg.forEach(l=>{l.th.rotation.x=-1.4;l.sh.rotation.x=1.2});A2.torso.rotation.x=-.1-(t>67.3&&t<68?.25:0);
   const q=la<.6?Math.exp(-la*8)*Math.cos(la*24):0;A2.root.scale.set(.86*(1+q*.2),.86*(1-q*.3),.86*(1+q*.2));A2.hatK=t>67.3?-.9:0;
   A2.arm[1].u.rotation.set(-1.2,0,-.1);A2.arm[1].f.rotation.set(-.4,0,0);const wave=t>68.2&&t<69.6;A2.arm[0].u.rotation.set(wave?-2.8:-1.2,0,wave?.4+Math.sin(t*16)*.3:.1);A2.arm[0].f.rotation.set(wave?-.3:-.4,0,0);A2.look=wave?2.4:0;A2.root.updateMatrixWorld(true)}
  safe(()=>K.jinxFace(A2,dt),'jf');A2.head.rotation.y=A2.look}
 /* the kart: parked by the porch, then off down the path */
 {const k=t<67.3?[5.2,HD+6.4,0,0]:kartAt(t);KART.g.position.set(k[0],0,k[1]);KART.g.rotation.y=k[2];KART.W.forEach(w=>w.rotation.x=k[3]/.2);KART.body.position.y=t>67.35&&t<67.6?-.06:Math.sin(t*30)*.006*(t>67.3?1:0);
  /* cartoon kart: squashes when he lands in it, pops a wheelie and stretches long as it peels away */const la=t-67.35,q=la>0&&la<.6?Math.exp(-la*8)*Math.cos(la*22):0,wh=t>67.3&&t<68.1?Math.sin((t-67.3)/.8*Math.PI):0,spd=sm(67.6,68.3,t);
  KART.g.rotation.x=-.16*wh;KART.g.position.y=.12*wh;KART.body.scale.set(1+q*.15-spd*.05,1-q*.25-spd*.05,1+spd*.22)}
 /* ---- the toys flying out ---- */
 TOYS.forEach((o,i)=>{const a=t-o.t0;if(a<0||!o.to||t>71){o.g.visible=false;return}const k=Math.min(1,a/o.T);o.g.visible=k<1||a<o.T+2.5;
  o.g.position.set(lerp(o.from[0],o.to[0],k),lerp(o.from[1],o.to[1],k)+4*o.h*k*(1-k),lerp(o.from[2],o.to[2],k));o.g.rotation.set(a*o.sp,a*o.sp*.7,0);if(k>=1)o.g.rotation.set(0,a,0)});
 drawPuffs(t)}

/* ---------- the puffs and sounds of the script (listed once when the film starts) ---------- */
const INS_AUD=[];
function planFX(){PUFF.length=0;AUD.length=0;INS_AUD.length=0;
 /* the long rummage's own sounds, on its own clock: digging, a puzzled 'hm', the deep dive (clatter, a boing, a squeak), the sly laugh */
 {const ia=(t,f)=>INS_AUD.push([t,f]);for(let i=0;i<8;i++)ia(.06+i*.06,()=>smp(['tap1','tap2','knock'][i%3],{v:.12,rate:2.1+hs(i)*.4}));for(const d0 of [1.02,D2+.02])for(let i=0;i<5;i++)ia(d0+i*.065,()=>smp(['tap1','tap2','knock','nail'][i%4],{v:.15,rate:1.9+hs(i*3+d0)*.5}));
  for(let i=0;i<3;i++){const b0=B0+i*BL,ia2=(x,f)=>ia(b0+x/BS,f);ia2(.05,()=>blip(1500,.05,.06));if(i==0)[.42,.48,.54].forEach(x=>ia2(x,()=>blip(180+hs(x)*40,.05,.04)));if(i==0)ia2(.61,()=>blip(240,.08,.25));if(i==1)[.27,.51,.75].forEach(x=>ia2(x,()=>{blip(330,.12,.14);blip(440,.12,.14)}));if(i==2)ia2(.32,()=>smp('knock',{v:.25,rate:2.6}));ia2(.88,()=>{blip(620,.06,.06);blip(880,.05,.06)});ia2(1.45,()=>smp('knock',{v:.22,rate:2.2+i*.3}))}
  ia(AH+.01,()=>cue('pop'));
  INS_SUB.forEach(s=>{for(let i=0;i<s[2].length;i+=2){if(!/[a-z]/i.test(s[2][i]))continue;const t=s[0]+i/34;ia(t,()=>blip(760*(.9+hs(t*7)*.25),.035,.06))}});INS_AUD.sort((a,b)=>a[0]-b[0])}
 SUBS.forEach(s=>{const v=VOX[s[2]];for(let i=0;i<s[3].length;i+=2){const ch=s[3][i];if(!/[a-z]/i.test(ch))continue;const t=s[0]+i/34;at(t,()=>{if(v.p){if(!cue('syl'))blip(140+hs(t)*60,.05,.09)}else blip(v.f*(.9+hs(t*7)*.25),.035,.06)})}});
 at(.9,()=>cue('ho',2));at(3.4,()=>{cue('belly',1)||cue('burp',0)});at(3.7,()=>cue('mmm'));at(11.6,()=>cue('bell'));
 /* the zip-offs: a dust puff and a whoosh each */[[-6,-1.2],[6,-5.6],[-3.6,-6.8],[-8,3],[8,2]].forEach((p,i)=>{const tz=12.0+i*.22+.38;puff(tz,p[0],.55,p[1],{n:7,cols:['#e8dcc8','#d8cbb8','#ffffff'],sp:1.3,up:.5,g:-.2,life:.6,sz:.22,grow:2.2,floor:.5});at(tz,()=>cue('whoosh',.15))});
 /* footsteps out of the lodge */for(let i=0;i<14;i++)at(12.1+i*.2,()=>smp(i%2?'w0':'w1',{v:.2,rate:1.3+hs(i)*.2}));
 /* the mallets */[19.6,20.4,21.2,22.0].forEach((t,i)=>{at(t,()=>{smp('imp',{v:.55,rate:.8+i*.04,lp:2200});smp('knock',{v:.4,rate:.7})});SHK.push([t,.08]);
  [[-8.5,HD+.7],[-4.5,HD+.7],[4.5,HD+.7],[8.5,HD+.7],[HW+.6,2]].forEach(([x,z])=>puff(t,x,.3,z,{n:5,cols:['#efe4d4','#d8cbb8','#ffffff'],sp:1.4,up:1,g:-.2,life:1.2,sz:.35,grow:2,floor:.05}))});
 /* the collapse */at(22.85,()=>{smp('big',{v:.7,rate:.7,lp:1600});cue('rumble',1.6,.5);smp('pl1',{v:.5,rate:.8,del:.15});smp('pl2',{v:.5,rate:.7,del:.35})});SHK.push([22.85,.35]);
 for(let i=0;i<46;i++){const a=i/46*6.283;puff(22.9+hs(i)*.6,Math.cos(a)*lerp(5,13,hs(i*2)),.4,Math.sin(a)*lerp(4,10,hs(i*3)),{n:2,cols:['#efe4d4','#e2d6c4','#fffaf0','#cbbba5'],sp:1.6,up:1.4,g:-.15,life:2.6,sz:.9,grow:2.6,fade:.25,floor:.1})}
 for(let i=0;i<10;i++)at(23.4+i*.22,()=>smp(['pl1','pl2','land','hit'][i%4],{v:.35-i*.02,rate:.75+hs(i)*.3}));
 at(23.6,()=>cue('ho',1));
 /* dust as the bits shrink away */for(let i=0;i<30;i++){const a=i*2.4;puff(26.2+hs(i*5)*1.4,Math.cos(a)*lerp(3,14,hs(i*7)),.2,Math.sin(a)*lerp(3,11,hs(i*9)),{n:2,cols:['#ffffff','#efe4d4'],sp:.8,up:.8,g:-.2,life:1.4,sz:.6,grow:2,floor:.05})}
 /* sparkle as the lights come on, the title */at(39.6,()=>{cue('sparkle',4);smp('bell',{v:.4,rev:.3})});at(40.1,()=>{cue('choir',2.4);cue('present')});at(40.4,()=>cue('ho',3));
 for(let i=0;i<40;i++)puff(39.6+hs(i)*.8,(hs(i*3)-.5)*24,lerp(4,11,hs(i*4)),HD+(hs(i*5)-.5)*2,{n:1,cols:['#ffd75e','#7dffb0','#ff6b6b','#6ab8ff','#ffffff'],sp:1.2,up:1.5,g:2,life:1.4,sz:.18,grow:0});
 /* inside: the sack drags (thumps), the fuse fizzes */for(let i=0;i<12;i++)at(43.6+i*.34,()=>smp(i%2?'w0':'w1',{v:.22,rate:1.1}));for(let i=0;i<8;i++)at(43.8+i*.5,()=>smp('land',{v:.12,rate:.6,lp:600}));
 /* the pocket gag: rummaging, a squeaky duck, a whoosh, an anvil (clang on the floor), the bomb POPS out, the fuse lights, the windmill and the throw */
 for(let i=0;i<5;i++)at(52.76+i*.045,()=>smp(['tap1','tap2'][i%2],{v:.12,rate:2.2}));at(53.02,()=>{blip(1400,.05,.07);blip(1700,.05,.07)});at(53.14,()=>cue('whoosh',.3));at(53.37,()=>blip(180,.05,.12));at(53.56,()=>cue('whoosh',.2));
 at(54.61,()=>{smp('imp',{v:.5,rate:1.6});smp('knock',{v:.4,rate:1.4})});puff(54.61,JX[0]+.16,FL+.05,JX[2]+.42,{n:8,cols:['#efe4d4','#d8cbb8'],sp:1.2,up:.6,g:-.2,life:.8,sz:.18,grow:2,floor:FL});
 for(let i=0;i<6;i++)at(53.62+i*.035,()=>smp(['tap1','tap2'][i%2],{v:.14,rate:1.8}));at(53.85,()=>{cue('pop');blip(520,.05,.12)});at(53.95,()=>{cue('spark');blip(1800,.03,.04)});puff(53.95,JX[0]+.2,JX[1]+.9,JX[2]+.1,{n:5,cols:['#ffd23f','#fff6c8','#9a9aa0'],sp:.5,up:.8,g:-.2,life:.5,sz:.05,grow:2});
 [54.4,54.6].forEach(t=>at(t,()=>cue('whoosh',.25)));at(54.86,()=>cue('whoosh',.6));
 for(let i=0;i<60;i++)at(54+i*.09,()=>{if(F&&F.t<59.4)blip(2200+hs(i)*1800,.012,.02)});
 /* the bomb's bounces */{if(!BPATH)makeBombPath();let n=0,prev=0;for(let s=1;s<600&&n<5;s++){const vy0=BPATH[(s-1)*7+5],vy1=BPATH[s*7+5];if(vy0<-1.4&&vy1>0){const t=BT0+(s/120)/BSLOW;at(t,()=>cue('bounce',n));n++;prev=t}}}
 at(56.45,()=>{cue('sigh');blip(900,.06,.12)});
 for(let i=0;i<70;i++){const s=i;puff(55.6+i*.055,0,0,0,{n:0,cols:['#fff']})}
 /* BOOM */at(59.5,()=>{smp('big',{v:.9,rate:.55,lp:1400});smp('imp',{v:.7,rate:.5,lp:900});cue('rumble',2.2,.8);cue('beat',1.4)});SHK.push([59.5,.6]);
 for(let i=0;i<90;i++)puff(59.5+hs(i)*.15,SACKP[0],1.2,SACKP[1],{n:1,cols:['#fff6c8','#ffd23f','#ff8a3a','#ff5a3a','#ffffff'],sp:7,up:6,g:3,life:.9,sz:.5,grow:2.5,fade:.2,floor:FL});
 for(let i=0;i<40;i++)puff(59.7+hs(i*3)*.6,(hs(i*4)-.5)*8,10+hs(i)*2,(hs(i*6)-.5)*6,{n:1,cols:['#7a7a80','#9a9aa0','#5a5a60','#c8c8cc'],sp:2,up:3,g:-.4,life:3,sz:1.4,grow:3,fade:.3,floor:0});
 for(let i=0;i<30;i++){const a=i/30*6.283;puff(59.6,Math.cos(a)*(HW+1),1,Math.sin(a)*(HD+1),{n:1,cols:['#ffffff','#e8e8ee'],sp:3,up:1,vx:Math.cos(a)*4,vz:Math.sin(a)*4,g:-.2,life:1.6,sz:1,grow:2.5,fade:.2,floor:.05})}
 at(60.3,()=>cue('ho1',2));
 /* the toys land */TOYS.forEach((o,i)=>{if(!o.to)return;at(o.t0+o.T,()=>{if(i<3)cue('bounce',i)});puff(o.t0+o.T,o.to[0],.4,o.to[2],{n:10,cols:['#7dffb0','#ffffff','#ffd75e'],sp:3,up:3,g:6,life:.9,sz:.3,grow:.4})});
 /* the getaway: patter, the kart starts, a horn */for(let i=0;i<12;i++)at(64.5+i*.2,()=>smp(i%2?'s0':'s1',{v:.18,rate:1.6}));at(67.3,()=>{cue('bounce',2);blip(98,.2,.4)});at(67.5,()=>{blip(660,.12,.18);blip(880,.12,.18)});at(68.3,()=>cue('ho1',0));
 for(let i=0;i<40;i++){const tt=67.3+i*.09;const k=kartAt(tt+.01);puff(tt,k[0]-Math.sin(k[2])*.9,.35,k[1]-Math.cos(k[2])*.9,{n:1,cols:['#ffffff','#e8eef4','#d8e0ea'],sp:.4,up:.6,g:-.3,life:1.1,sz:.3,grow:2.5,floor:.05})}
 AUD.sort((a,b)=>a[0]-b[0])}

/* ============================================================ RUNNING IT ============================================================ */
const st=()=>W.st();
const seen=()=>{try{return !!st().cut}catch(e){return true}};
let LBL=null,PETV=null;
function hideWorldBits(on){safe(()=>{if(on){LBL=[];PETV=[];scene.traverse(o=>{if(o.isSprite&&o.visible){LBL.push(o);o.visible=false}else if(o.userData&&o.userData.pet58&&o.visible&&!isUnder(o,FG)&&!isUnder(o,W.root)){PETV.push(o);o.visible=false}})}
 else{(LBL||[]).forEach(o=>o.visible=true);(PETV||[]).forEach(o=>o.visible=true);LBL=PETV=null}},'hide')}
function play(o){o=o||{};if(F)return false;if(!o.force&&seen())return false;if(!(mode_()=='play'||mode_()=='menu'))return false;
 safe(buildOnce,'build');if(!built)return false;preload();
 /* close anything that is open, keep the player out of shot */
 safe(()=>{if(L.dlg().open)L.dlg().el&&L.dlg().el.classList.remove('on')},'dlg');safe(()=>{$('ui').innerHTML=''},'ui');safe(()=>{if(document.getElementById('advw')&&window.FW_ADVENT)FW_ADVENT.close()},'adv');
 const s=st();s.cut=1;W.sv();/* marked now: a reload never shows it twice */
 W.setOn(false);W.FILM.on=1;
 /* Santa joins the film */const A=L.SANTA;SANTA0=[A.root.parent,A.root.position.clone(),A.root.rotation.y,A.root.visible];FG.add(A.root);A.busy=1;
 /* the pieces are laid out now (the toys fly to them) but stay hidden until the end */safe(()=>{W.spawnPieces();W.PCS.visible=false},'pcs');planToys();
 L.root.visible=true;safe(()=>L.retire(false),'ret');
 LCH=null;WCH=null;safe(()=>{LCH=makeLodgeChunks()},'lch');safe(()=>{WCH=makeWorkshopChunks()},'wch');
 SHK.length=0;planFX();
 F={t:0,manual:!!o.manual,ai:0,p0:[P.x,P.z,P.rot],mode0:mode_()};FG.visible=true;
 P.x=LX;P.z=LZ+HD+20;mode='menu';
 hideWorldBits(true);safe(()=>{for(let q=renderer.domElement;q&&q!==document.body;q=q.parentElement)q.classList.add('ewskeep')},'keep');document.body.classList.add('ewsfilm','lodgefilm');UI.classList.add('on');
 KEY.intensity=0;FILL.intensity=0;lastFT=performance.now();
 addEventListener('keydown',keys,true);seek(0);return true}
function keys(e){if(!F)return;if(e.key=='Escape'||e.key=='Enter'||e.key==' '){e.preventDefault();e.stopImmediatePropagation();skip()}else{e.stopImmediatePropagation()}}
function skip(){if(!F)return;end()}
function end(){if(!F)return;const f=F;F=null;removeEventListener('keydown',keys,true);
 /* Santa back where he lives, then the workshop takes over (which moves him outside it) */
 safe(()=>{const A=L.SANTA;if(SANTA0&&SANTA0[0]){SANTA0[0].add(A.root);A.root.position.copy(SANTA0[1]);A.root.rotation.y=SANTA0[2];A.root.visible=true}A.busy=0},'santa');
 [LCH,WCH].forEach(c=>{if(c){FG.remove(c.G);c.out.forEach(q=>{if(q.m.geometry&&!q.whole)q.m.geometry.dispose()})}});LCH=WCH=null;
 FG.visible=false;L.root.position.set(LX,0,LZ);L.root.scale.set(1,1,1);W.root.scale.set(1,1,1);W.roofG.position.y=0;
 const FILM=W.FILM;FILM.on=0;FILM.stop=null;FILM.work=0;FILM.jump=0;
 safe(()=>{const C=W.CH;C.armsOv=null;C.brOv=0;C.talk=0;C.root.position.set(...C.home)},'chief');
 st().cut=1;W.sv();W.setOn(true);safe(()=>{W.PCS.visible=true},'pcs');
 hideWorldBits(false);document.body.classList.remove('ewsfilm','lodgefilm');UI.classList.remove('on');UI.style.background='transparent';SU.classList.remove('on');subK='';
 KEY.intensity=FILL.intensity=0;
 safe(()=>{if(P.mesh)P.mesh.visible=true;P.x=LX+1.5;P.z=LZ+HD+6;P.rot=Math.PI},'player');
 if(mode_()=='menu')mode='play';
 safe(()=>W.bubble("Right! Who's going to clean all this up?!",3.4),'bub')}
function seek(t,dt){if(!F)return;F.t=clamp(t,0,DUR);frame(dt==null?1/30:dt)}
/* one film frame: pose everything for F.t, aim the camera, fire the sounds we just passed */
function frame(dt){const T=F.t,t=storyT(T);RUM=T>=INS_A&&T<INS_A+INS_X?T-INS_A:-1;safe(()=>pose(t,dt==null?1/30:dt),'pose');drawUI(t);
 if(!F.manual){while(F.ai<AUD.length&&AUD[F.ai][0]<=t){const a=AUD[F.ai++];if(t-a[0]<.25)safe(a[1],'aud')}F.ri=F.ri||0;while(F.ri<INS_AUD.length&&INS_AUD[F.ri][0]+INS_A<=T){const a=INS_AUD[F.ri++];if(T-INS_A-a[0]<.25)safe(a[1],'aud')}}
 else{while(F.ai<AUD.length&&AUD[F.ai][0]<=t)F.ai++;F.ri=0;while(F.ri<INS_AUD.length&&INS_AUD[F.ri][0]+INS_A<=T)F.ri++}
 const c=(window.FW_WSI_CAM||camAt(t)).slice();if(RUM>=0){/* creep in on his face while he digs, and back out */const k=Math.sin(Math.PI*clamp(RUM/INS_X,0,1))*.38;for(let i=0;i<3;i++)c[i]=lerp(c[i],c[i+3],k);c[4]+=.04*k}const sk=shake(t),hx=Math.sin(t*1.3)*.03+Math.sin(t*2.9)*.015,hy=Math.sin(t*1.7+1)*.02;
 PC.fov=c[6]||40;PC.aspect=innerWidth/innerHeight;PC.updateProjectionMatrix();
 PC.position.set(LX+c[0]+hx+(hs(t*61)-.5)*sk,c[1]+hy+(hs(t*67)-.5)*sk,LZ+c[2]+(hs(t*71)-.5)*sk);PC.lookAt(LX+c[3]+hx*.5,c[4]+hy*.5,LZ+c[5]);
 /* light: a warm key in the lodge and in the workshop, cooler outside */
 const inL=t<17,inW=t>=43.2&&t<59.5;FILL.position.set(LX+c[0]*.6,3.4,LZ+c[2]*.6);FILL.intensity=t>=49&&t<55.6?.25:inL||inW?.9:0;KEY.intensity=inL||inW?.15:.35;
 safe(()=>{if(L.FIRE){L.FIRE.intensity=inL?1.4:0;L.FIRE.visible=true}},'fire');
 safe(()=>{if(P.mesh)P.mesh.visible=false},'pm')}
/* the camera swap: under the HD pass, so the film gets the same pixel look as the game */
{const r0=renderer.render.bind(renderer);
 renderer.render=function(sc,c){if(c===cam&&F){const n=performance.now(),dt=Math.min(.06,(n-lastFT)/1000);lastFT=n;
   if(!F.manual&&!(typeof PAUSED!='undefined'&&PAUSED)){F.t+=dt;if(F.t>=DUR){end();return r0(sc,c)}}
   frame(F.manual?0:dt);return r0(sc,PC)}
  return r0(sc,c)}}

/* ============================================================ WHEN IT PLAYS ============================================================ */
let calm=0,joined=false;
/* on /dev/ it plays every time you join (James asked), once the game is calm; the dev panel button plays it again */
setInterval(()=>{const dj=!!window.FW_DEV&&!joined;if(F||(seen()&&!dj))return;let ok=false;safe(()=>{const LI=window.FW_LODGE_INTRO,ls=L.st();
 ok=mode_()=='play'&&!(LI&&LI.on&&LI.on())&&(dj||!(LI&&LI.seen&&!LI.seen()))&&ls&&(dj||(ls.t||0)>=5)&&!(ls.pr&&!ls.pr.done)&&!L.dlg().open&&!document.getElementById('advw')&&!document.getElementById('ewsbench')&&!(L.SANTA&&L.SANTA.busy)&&!(typeof PAUSED!='undefined'&&PAUSED)&&!(window.TRAVEL&&TRAVEL.abroad&&TRAVEL.abroad())},'calm');
 calm=ok?calm+1:0;if(calm>=4){if(dj){if(play({force:1}))joined=true}else play()}},500);

window.FW_WORKSHOP_INTRO={play,skip,seek,on:()=>!!F,t:()=>F?F.t:0,DUR,seen,preload,cam:PC};
})();
