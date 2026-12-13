/* WaveFern dev: THE ELF WORKSHOP CUTSCENE (Christmas part two, about 71 s). Only runs on /dev/ (window.FW_DEV), loads right after dev-workshop-v1.js. ?noworkshop skips it.

   STORY     Inside Santa's Lodge Santa rubs his belly: he is finally full, thanks you, and sends the elves outside to get the presents ready.
             The elves knock the lodge down with mallets (it shakes, then flies apart into planks and dust) and build the Elf Workshop in its
             place, piece by piece (floor, furniture, walls, roof, clock tower, lights), then the title. Inside, close-ups of the workshop at work
             (a hammer elf, a saw elf, a tower of presents, the Chief Elf barking orders and inspecting a toy car: REDO IT!). Then an elf drags in a huge sack
             of toys. Up on the high shelf sits the elf on the shelf (he has no name): his head turns to the sack (the camera turns with it), he digs
             in his bottomless pocket (a rubber duck, a smelly sock, a spring, an anvil), pulls out a bomb and throws it. The camera rides behind the bomb; it bounces like Santa's burped presents and rolls up to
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
/* EXTRA SCENES slotted into the story: at story time `at` the story holds still while the scene plays for `len` film seconds, then it carries on
   from at+skip (film clock T, story clock t). tour = close-ups of the workshop at work before the sack comes in; rum = the shelf elf's long rummage */
const TOUR_X=21.6,RUM_X=14.6;
/* the tour's shots, on its own clock R: hammer 0, saw 3.9, carrier 6.9, the Chief's orders 9.9, the inspection 14.1 to the end. The Chief's two
   shots were first timed on a shorter clock r (orders at r 6, inspection at r 8.6); MK maps R-9.9 to r-6 so each beat keeps its own speed
   (action at 1x) while the pauses between beats breathe: a bigger breath in, a beat after FASTER, a long stammer, a long Hmmm, a silent stare
   at the fallen wheel. Wobbles, shivers and the wheel's fall run on R itself so nothing goes slow-motion */
const TB=[0,3.9,6.9,9.9,14.1];
const MK=[[0,0],[.75,.3],[.95,.45],[1.55,1.05],[2.1,1.35],[3.1,2.0],[3.4,2.3],[4.2,2.6],[5.5,3.0],[6.05,3.55],[6.45,3.95],[7.8,4.7],[7.85,4.75],[8.05,4.95],[8.95,5.1],[9.55,5.6],[10.95,7.0],[11.7,7.55]];
const pw=(K,x,i,j)=>{if(x<=K[0][i])return K[0][j];for(let n=1;n<K.length;n++){const b=K[n];if(x<=b[i]){const a=K[n-1];return a[j]+(b[j]-a[j])*(b[i]>a[i]?(x-a[i])/(b[i]-a[i]):1)}}const a=K[K.length-1];return a[j]+(x-a[i])};
const tOld=R=>R<TB[3]?R*6/TB[3]:6+pw(MK,R-TB[3],0,1),tNew=r=>TB[3]+pw(MK,r-6,1,0);let TR=0;
const INS=[{id:'tour',at:43.2,len:TOUR_X,skip:0,sub:[],aud:[],ai:0},{id:'rum',at:52.75,len:RUM_X,skip:.85,sub:[],aud:[],ai:0}];
const DUR=71+INS.reduce((a,s)=>a+s.len-s.skip,0);let RUM=-1,TOUR=-1,FT=0,CUR=null;
function warp(T){let sh=0;for(const s of INS){const fa=s.at+sh;if(T<fa)break;if(T<fa+s.len){const r=T-fa;return{t:r<s.len-.25?s.at:s.at+s.skip,s,r}}sh+=s.len-s.skip}return{t:T-sh,s:null,r:-1}}
const insStart=id=>{let sh=0;for(const s of INS){if(s.id==id)return s.at+sh;sh+=s.len-s.skip}return 0};
INS[0].sub=[[6.3,7.3,'CHIEF ELF',"Faster! FASTER!"],[7.35,8.6,'CHIEF ELF',"Christmas waits for no elf!"],[8.62,9.5,'ELF',"F-f-for you, Chief..."],[9.9,10.75,'CHIEF ELF',"Hmmmmmm..."],[11.7,12.45,'CHIEF ELF',"REDO IT!!!"],[12.6,13.4,'CHIEF ELF',"Hmph."]].map(q=>[tNew(q[0]),tNew(q[1]),q[2],q[3]]);
INS[1].sub=[[.5,1.6,'???',"Hmm...? Where IS it...?"],[2.62,3.28,'???',"Ooh! Squeaky!"],[3.32,3.8,'???',"...wait. No."],[4.9,5.3,'???',"*sniff sniff*"],[5.38,6.1,'???',"EWWW! GROSS!"],
 [7.7,8.15,'???',"Hm? What's this?"],[8.4,9.1,'???',"Ooh... birdies..."],[10.05,10.5,'???',"Hnnngh...!"],[12.5,12.98,'???',"...Oops."],[13.66,14.6,'???',"Ooh... heh heh heh."]];
/* keyframes: a track is [[time, value, ease], ...]; the ease shapes the move into that key. Values are numbers or arrays */
const EZ={l:u=>u,s:u=>u*u*(3-2*u),o:u=>1-(1-u)*(1-u),i:u=>u*u,e:u=>1-Math.pow(1-u,4),io:u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,b:x=>{const c=1.70158,d=c+1;return 1+d*Math.pow(x-1,3)+c*Math.pow(x-1,2)}};
function kf(tr,t){if(t<=tr[0][0])return tr[0][1];for(let i=1;i<tr.length;i++){const k=tr[i];if(t<=k[0]){const p=tr[i-1],u=k[0]>p[0]?(t-p[0])/(k[0]-p[0]):1,e=EZ[k[2]||'s'](u);return Array.isArray(k[1])?k[1].map((v,j)=>lerp(p[1][j],v,e)):lerp(p[1],k[1],e)}}return tr[tr.length-1][1]}
/* a springy kick that rings out: impulses [[t0, amount], ...] */
const ring=(L,t,f,d)=>{let v=0;for(const q of L){const x=t-q[0];if(x>0&&x<3)v+=q[1]*Math.exp(-x*(d||5))*Math.cos(x*(f||15))}return v};
const bump=(a,b,x)=>x>a&&x<b?Math.sin((x-a)/(b-a)*Math.PI):0;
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
let J=null,KART=null,BOMB=null,DUCK=null,ANVIL=null,FLY=[],STARS=[],TOYCAR=null,WHEEL=null,TOWER=null,PLANK=null,CUTP=null,MINIB=null,SACK=null,ROPE=null,SCAF=null,LCH=null,WCH=null,TOYS=[],PUFF=[],POOL=[],BPATH=null,BTOT=0;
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
 /* the rummage's birdies (stars), the tour's toy car with its loose wheel, the carrier's tower of presents, the saw elf's plank */
 STARS=[0,1,2].map(()=>{const g=new THREE.Group();K.baked(g,b=>{b(.11,.035,.035,'*#ffe14a',0,0,0);b(.035,.11,.035,'*#ffe14a',0,0,0);b(.035,.035,.11,'*#fff6b0',0,0,0)});g.visible=false;FG.add(g);return g});
 TOYCAR=new THREE.Group();K.baked(TOYCAR,b=>{b(.34,.12,.2,'#d0262e',0,.1,0);b(.18,.1,.18,'#2f6fb5',-.03,.2,0);b(.05,.05,.21,'#f1c40f',.16,.12,0);b(.02,.04,.14,'#bfe6ff',.06,.2,0);[[-.1,.105],[.1,.105],[-.1,-.105]].forEach(([x,z])=>{b(.09,.09,.04,'#1b1d2a',x,.05,z);b(.04,.04,.045,'#c8c8cc',x,.05,z)})});
 WHEEL=new THREE.Group();K.baked(WHEEL,b=>{b(.09,.09,.04,'#1b1d2a',0,0,0);b(.04,.04,.045,'#c8c8cc',0,0,0)});TOYCAR.add(WHEEL);TOYCAR.visible=false;FG.add(TOYCAR);
 TOWER=new THREE.Group();['#d0262e','#2f8f4e','#2f6fb5','#f1c40f','#9b59b6','#e67e22'].forEach((c,i)=>{const g=new THREE.Group();const w=.3-i*.02;K.baked(g,b=>{b(w,.16,w,c,0,.08,0);b(w+.01,.165,.05,'#f6f6f6',0,.08,0);b(.05,.165,w+.01,'#f6f6f6',0,.08,0);b(.1,.05,.1,'#f6f6f6',0,.18,0)});TOWER.add(g)});TOWER.visible=false;FG.add(TOWER);
 /* the tour's work spots on the open floor: a low crate with a toy boat for the hammer elf, a sawhorse and plank for the saw elf */
 PLANK=new THREE.Group();K.baked(PLANK,b=>{/* sawhorse */[.06,.34].forEach(x=>{b(.04,.4,.04,'#8a5a36',x,.18,-.1,0,.25);b(.04,.4,.04,'#8a5a36',x,.18,.1,0,-.25)});b(.36,.05,.05,'#8a5a36',.2,.33,0);
  /* the plank (the end piece is its own part) */b(.42,.05,.18,'#d9b27a',.19,.38,0);b(.42,.015,.185,'#c99258',.19,.355,0)});CUTP=new THREE.Group();K.baked(CUTP,b=>{b(.2,.05,.18,'#d9b27a',0,0,0);b(.2,.015,.185,'#c99258',0,-.025,0)});PLANK.add(CUTP);PLANK.position.set(5.15,FL,2.82);PLANK.visible=false;FG.add(PLANK);
 MINIB=new THREE.Group();K.baked(MINIB,b=>{b(.5,.14,.4,'#a8743f',0,.07,0);b(.52,.02,.42,'#8a5a36',0,.14,0);/* a toy boat being built */b(.26,.06,.12,'#2f6fb5',0,.18,0);b(.1,.06,.08,'#f6f6f6',.02,.24,0);b(.02,.14,.02,'#8a5a36',-.06,.28,0);b(.008,.06,.12,'#f1c40f',-.06,.3,0);b(.02,.03,.02,'#b8bec6',.09,.22,0)});MINIB.position.set(3.4,FL,1.98);MINIB.visible=false;FG.add(MINIB);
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
function drawPuffs(t){let k=0;for(const p of PUFF){const a=(p.f?FT:t)-p.t0;if(a<0||a>p.life)continue;if(k>=POOL.length)break;const m=POOL[k++],u=a/p.life;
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
#ewscut u.on{opacity:1}#ewscut u span{color:#9dffc4;font-size:.8em;letter-spacing:1px;white-space:nowrap}#ewscut u span.s{color:#ffd75e}#ewscut u span.j{color:#ffb15e}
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
function drawUI(t0){let cur=null,t=t0;if(CUR&&CUR.s){const r=CUR.r,o=CUR.s.id=='tour'?1000:3000;for(const s of CUR.s.sub)if(r>=s[0]&&r<s[1]){cur=[s[0]+o,s[1]+o,s[2],s[3]];t=r+o;break}}else for(const s of SUBS)if(t>=s[0]&&t<s[1]){cur=s;break}
 const k=cur?cur[0]+'|'+Math.floor(Math.min(cur[3].length,(t-cur[0])*34)):'';
 if(k!==subK){subK=k;if(cur){SU.classList.add('on');SN.textContent=cur[2];SN.className=cur[2]=='SANTA'?'s':cur[2]=='???'?'j':'';ST.textContent=cur[3].slice(0,Math.ceil(Math.min(cur[3].length,(t-cur[0])*34+1)))}else SU.classList.remove('on')}
 /* the flash of the bomb, the title, the last words */
 FLASH.style.opacity=t>59.45&&t<60.6?String(Math.pow(1-clamp((t-59.45)/1.1,0,1),2)):'0';
 t=t0;const tk=t<40.1?0:t<40.6?eob((t-40.1)/.5):t<42.6?1:1-sm(42.6,43.1,t);TITLE.style.opacity=String(clamp(tk,0,1));TITLE.style.transform=`translate(-50%,-50%) scale(${.6+.4*Math.max(0,tk)})`;
 const ck=sm(68.8,69.5,t)*(1-sm(70.5,71,t));CAP.style.opacity=String(ck);CAP.innerHTML='The toys are scattered all over town.<br>Find the broken pieces and help the Chief Elf!';
 UI.style.background=t>68.6?`rgba(0,0,0,${sm(68.6,69.4,t)})`:t<.5?`rgba(0,0,0,${1-sm(0,.5,t)})`:'transparent'}
/* how far open a speaker's mouth is right now (from the subtitle that is being typed) */
function talkOf(who,t){if(CUR&&CUR.s){const r=CUR.r;for(const s of CUR.s.sub){if(s[2]!==who||r<s[0]||r>s[1])continue;const n=(r-s[0])*34;if(n>s[3].length+2)return 0;const ch=s[3][Math.floor(n)]||' ';return /[a-z]/i.test(ch)?.18+Math.abs(Math.sin(r*23+s[0]))*.22:.03}return 0}for(const s of SUBS){if(s[2]!==who&&!(who=='ELF'&&s[2]=='ELVES'))continue;if(t<s[0]||t>s[1])continue;const n=(t-s[0])*34;if(n>s[3].length+2)return 0;const ch=s[3][Math.floor(n)]||' ';return /[a-z]/i.test(ch)?.18+Math.abs(Math.sin(t*23+s[0]))*.22:.03}return 0}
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
function shake(t){let a=0;for(const[t0,s,f]of SHK){const d=(f?FT:t)-t0;if(d>=0&&d<1.2)a+=s*Math.exp(-d*5)}return a}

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
shot(40,43.2,(u)=>{/* stays inside the yard fence (it used to drift through the gate post) */const k=eio(u);return[lerp(3.0,1.0,k),lerp(4.3,3.5,k),lerp(22.9,20.6,k),0,lerp(5.5,6.2,k),0,48]});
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
/* the height of the ground: workshop floor, porch deck, the two steps, the stone path, snow */
function groundY(x,z){if(z<HD+.05&&Math.abs(x)<HW)return FL;if(z<HD+3.8&&Math.abs(x)<6.2)return .32;if(Math.abs(x)<2.1&&z<HD+4.05)return .23;if(Math.abs(x)<2.1&&z<HD+4.42)return .13;if(Math.abs(x)<1.3&&z<HD+15)return .12;return 0}
const wclk=T=>{const s=insStart('tour')+tNew(6.4);return T+1.3*clamp(T-s,0,TOUR_X-tNew(6.4))};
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
  santaPose(t,{x:-11.5,y:cl*.06,z:HD+8.2,yaw:.55,open:talkOf('SANTA',t)*1.6+(t>39.6&&t<41?.3:0),armOv:[-1.15-cl*.08,-1.15-cl*.08],armZ:[-.35+cl*.3,.35-cl*.3],look:Math.sin(t*.5)*.15,cheek:.7,tilt:-.08})}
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
   /* a skipping, bouncing walk; the long plank bobs and wags */e.R.position.y=Math.abs(Math.sin(r.ph))*.14;
   if(!e.plank){e.plank=K.part(e.R,.14,.06,1.6,'#c99258',0,.95,0)}e.plank.visible=true;e.plank.rotation.set(Math.sin(r.ph*2)*.08,Math.sin(r.ph)*.12,0)});}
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
 if(t>=39.5)safe(()=>W.stepWork(dt,wclk(FT)),'work');if(TOUR>=0)safe(()=>tourPose(TOUR,dt),'tour');else{TOYCAR.visible=false;TOWER.visible=false;PLANK.visible=false;MINIB.visible=false}
 {const C=W.CH;C.root.position.set(...C.home);C.root.rotation.y=0;C.armsOv=null;C.walk=0;C.talk=talkOf('CHIEF ELF',t);C.lean=0;
  if(TOUR>=0)tourChief(C,tOld(TOUR));else if(t>=56.42){const k=sm(56.42,56.9,t);C.look=lerp(0,clamp(yawTo(C.home[0],C.home[2],SACKP[0],SACKP[1]),-.9,.9),k);C.frown=lerp(.5,1,k);C.brOv=t>57.4&&t<59.3?1:0;C.tilt=.15*k;if(t>60.2){C.armsOv=[[-2.6,.4,-.5],[-2.6,-.4,-.5]]}}
  else{C.look=Math.sin(t*.3)*.4;C.frown=.6;C.brOv=0;C.tilt=0}if(t>=56.42&&t<57.4&&TOUR<0)C.talk=Math.max(C.talk,.9*sm(56.45,56.55,t));C.eye.forEach(e=>e.scale.x=1);safe(()=>K.chiefApply(C,dt),'chief');C.body.position.y=0;
  if(TOUR<0&&t>=56.42&&t<57.6){const a=t-56.42,j=bump(0,.42,a),pop=a<.12?a/.12:Math.max(0,1-(a-.12)*.9);C.body.position.y=j*.4;C.chest.scale.y*=1+j*.12-(a>.42&&a<.6?Math.sin((a-.42)/.18*Math.PI)*.12:0);C.eye.forEach(e=>e.scale.set(1+pop*.9,(1+pop*.9)*e.scale.y,1));C.tip.rotation.x+=ring([[0,1]],a,14,4)}if(TOUR>=0)safe(()=>tourChiefPost(C,tOld(TOUR)),'tchief')}
 /* ---- the shelf elf ---- */
 const jv=(t>=49&&t<59.6)||(t>=64.4&&t<71);J.root.visible=jv;if(!(t>=49&&t<59.6)){DUCK.visible=false;FLY.forEach(g=>g.visible=false);STARS.forEach(g=>g.visible=false);if(!(t>=53.6&&t<59.5))ANVIL.visible=false}KART.g.visible=t>=55&&t<71;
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
   else{/* all the way in, up to the shoulder, tongue out, straining */const k=1;hu=POCK.slice();hf=-1.35;hp=L3([0,0,0],DEEP,k*(.7+sm(53.68,53.8,t)*.6));hp[0]+=Math.sin(t*46)*.01*k;rx=.22*k;ry=-.15*k;tilt=.4;lid=.5;grin=.3;by+=Math.abs(Math.sin(t*46))*.008*k;sy*=1-.05*k}}
  if(t>=53.85&&t<54.35){/* POP! out comes the bomb, held up by his face; the fuse lights; a wink */const k=eob(clamp((t-53.85)/.16,0,1));hu=[lerp(POCK[0],-2.35,k),0,lerp(POCK[2],.22,k)];hf=lerp(-1.35,-.55,k);hp=L3(DEEP.map(v=>v*1.3),[0,0,0],sm(53.85,53.9,t));
   const a=t-53.85,st=spr(a,26,7)*.3;sy*=1+st;sx*=1-st*.5;by+=pulse(53.85,54.05,t)*.04;pop=pulse(53.86,54.1,t)*.5;look=lerp(.3,.05,sm(53.95,54.1,t));tilt=0;grin=1;dart=.4;wink=pulse(54.1,54.32,t)>0?Math.min(1,pulse(54.1,54.32,t)*2.5):0;brUp=pulse(54.08,54.24,t);hatK=-.4*Math.exp(-a*6)*Math.cos(a*15)}
  if(t>=54.35&&t<54.78){/* windmill wind-up: two full turns, leaning back, squashing down */const k=clamp((t-54.35)/.43,0,1),e=k*k*(3-2*k);hu=[-2.35-e*Math.PI*4,0,.22];hf=-.35;hs2=1+Math.abs(Math.sin(e*Math.PI*4))*.12;rx=-.32*sm(54.35,54.5,t);sy*=1-.08*sm(54.35,54.5,t);sx*=1+.04*sm(54.35,54.5,t);ou=[-.6,0,1.25];of=-.3;grin=1;lid=.3;look=gaze*.4;tilt=.15}
  if(t>=54.78&&t<55.05){/* the throw: a whip forward, stretched out long */const k=clamp((t-54.78)/.2,0,1),e=k*k;hu=[lerp(-2.35-Math.PI*4,-2.35-Math.PI*4-2.0,e),0,.22];hf=lerp(-.35,-.05,e);hs2=1+pulse(54.78,55.05,t)*.35;rx=lerp(-.32,.45,e);sy*=1+pulse(54.82,55.05,t)*.12;sx*=1-pulse(54.82,55.05,t)*.06;ou=[-.3,0,1.0];look=gaze*.6;tilt=.3;grin=1}
  if(t>=55.05){/* follow through, then he watches it go, a hand shading his eyes; later he covers his ears */const a=t-55.05;const fo=Math.exp(-a*5)*Math.cos(a*12);hu=[-1.0+fo*.6,0,.1];hf=-.3;rx=.45*Math.exp(-a*3)+.08;
   const b=bombAt(Math.min(t,57.3));look=clamp(yawTo(JX[0],JX[2],b.p[0],b.p[2]),-1.4,1.4)*.85;tilt=clamp(.3+(JX[1]-b.p[1])*.06,.1,.6);grin=1;dart=1;
   ou=[-2.5,0,.2];of=-1.25;if(t>58.6){const k=sm(58.6,58.85,t);hu=L3(hu,[-2.6,0,-.7],k);hf=lerp(hf,-2.2,k);ou=L3(ou,[-2.6,0,.7],k);of=lerp(of,-2.2,k);lid=lerp(lid,.85,k);sy*=1-.1*k;by-=.03*k;rx=lerp(rx,.2,k)}}
  if(RUM>=0){/* THE LONG RUMMAGE (see rumT): blended in and out over a moment so it joins the story either side */
   const r=RUM,m=sm(0,.15,r)*(1-sm(RUM_X-.18,RUM_X,r)),T_=rumT(r),J2=(a,b)=>a+(b-a)*m;
   hu=L3(hu,T_.hu,m);hf=J2(hf,T_.hf);hp=L3(hp,T_.hp,m);hs2=J2(hs2,T_.hs);rx=J2(rx,T_.rx);ry=J2(ry,T_.ry);rz=J2(rz,T_.rz);look=J2(look,T_.look);tilt=J2(tilt,T_.tilt);lid=J2(lid,T_.lid);grin=J2(grin,T_.grin);oh=J2(oh,T_.oh);pop=J2(pop,T_.pop);dart=J2(dart,T_.dart);brUp=J2(brUp,T_.brUp);brL=J2(brL,T_.brL);by=J2(by,T_.by);hatK=J2(hatK,T_.hatK);sx=J2(sx,T_.sx);sy=J2(sy,T_.sy);wink=J2(wink,0);
   ou=L3(ou,T_.ou,m);of=J2(of,T_.of);A2.leg.forEach((l,i)=>{l.th.rotation.x=-1.5+Math.sin(r*15+i*2.4)*.3*T_.kick*m;l.sh.rotation.x=1.35+Math.sin(r*13+i*2)*.5*T_.kick*m})}
  H.u.rotation.set(hu[0],hu[1],hu[2]);H.f.rotation.set(hf,0,0);H.u.position.set(.128+hp[0],.215+hp[1],hp[2]);H.u.scale.set(1,hs2,1);O.u.rotation.set(ou[0],ou[1],ou[2]);O.f.rotation.set(of,0,0);
  A2.body.position.y=by;A2.torso.rotation.set(rx,ry,rz);A2.root.scale.set(.86*sx,.86*sy,.86*sx);
  Object.assign(A2,{look,tilt,lid,grin,pop,dart,wink,brUp,hatK,oh,brL});safe(()=>K.jinxFace(A2,dt),'jf');A2.head.rotation.x=tilt;A2.head.rotation.y=look-ry;
  /* the things from the pocket (see rumItems); after the rummage the anvil lies on the floor below the shelf until the boom */
  rumItems(RUM,H,A2);if(RUM<0){const an=ANVIL;an.visible=t>=53.6&&t<59.5;if(an.visible){if(an.parent!==FG)FG.add(an);const q=an.userData.land||[JX[0]+.1,JX[2]+.45];an.position.set(q[0],FL+.03,q[1]);an.rotation.set(0,.3,0);an.scale.setScalar(1)}}
  /* the bomb is in his hand from the pop to the release */
  if(t>=53.85&&t<BT0){if(BOMB.g.parent!==H.h){H.h.add(BOMB.g)}BOMB.g.position.set(0,-.14,.04);const k=clamp((t-53.85)/.22,0,1),e=eob(k);BOMB.g.scale.set(.75*lerp(.5,1,e),.75*lerp(1.7,1,e),.75*lerp(.5,1,e));BOMB.g.rotation.set(0,0,0);BOMB.g.visible=true}}
 if(t>=BT0&&t<59.5){if(BOMB.g.parent!==FG)FG.add(BOMB.g);const b=bombAt(t);BOMB.g.position.set(...b.p);BOMB.g.scale.setScalar(1.25);BOMB.g.rotation.set(b.a,b.a*.3,0);BOMB.g.visible=true}
 else if(t<53.85||t>=59.5){if(BOMB.g.parent!==FG)FG.add(BOMB.g);BOMB.g.visible=false}
 BOMB.spark.scale.setScalar(.7+Math.abs(Math.sin(t*41))*.9);BOMB.spark.rotation.set(t*13,t*9,t*17);BOMB.spark.visible=t>=53.95;
 if(t>=64.4&&t<71){const j=jinxRun(t),A2=J;A2.body.position.y=0;A2.torso.rotation.set(.3,0,0);A2.look=0;A2.tilt=0;A2.grin=1;A2.lid=.3;A2.pop=0;A2.dart=0;A2.wink=0;A2.brUp=0;A2.hatK=0;A2.oh=0;A2.brL=0;A2.root.scale.setScalar(.86);
  A2.arm.forEach(a=>{a.u.position.set(a===A2.arm[1]?.128:-.128,.215,0);a.u.scale.set(1,1,1)});
  const ks=67.0,inKart=t>=ks+.35;
  if(!inKart){let x=j[0],z=j[1],y=groundY(x,z);
   if(t<64.75){/* the Looney start: legs a blur in mid-air, then he's gone */const k=sm(64.4,64.5,t);y=FL+.06*k;A2.leg.forEach((l,i)=>{l.th.rotation.x=-(t*40+i*Math.PI);l.sh.rotation.x=.6;l.ft.rotation.x=0});A2.torso.rotation.x=-.25*k;A2.pop=.6*k;A2.hatK=-.5*k;
    A2.arm.forEach((a,i)=>{a.u.rotation.set(-1.6*k,0,i?-.3:.3);a.f.rotation.set(-.4,0,0)});A2.root.scale.set(.86*(1-.08*k),.86*(1+.12*k),.86*(1-.08*k))}
   else{y=groundY(x,z)+Math.abs(Math.sin(j[3]*1.15*2))*.05;if(t>=ks){const k=clamp((t-ks)/.35,0,1);x=lerp(j[0],5.2,k);z=lerp(j[1],HD+6.3,k);y=lerp(groundY(j[0],j[1]),.28,k)+Math.sin(k*Math.PI)*1.3;A2.root.scale.set(.86*(1-.1*Math.sin(k*Math.PI)),.86*(1+.2*Math.sin(k*Math.PI)),.86)}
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

/* ============================================================ THE LONG RUMMAGE (the shelf elf's bottomless pocket) ============================================================ */
/* r is the rummage clock (0..RUM_X). He digs, looks puzzled, dives in, then pulls things out one at a time and really plays with each:
   a rubber duck (squeak! squeak! ...no), a smelly sock (sniff... EWW, held at a rubber arm's length, nose pinched), a spring (BOING into his face,
   birdies round his head), an anvil (so heavy his arm stretches, he lets it drop off the shelf... CLANG... oops), then one last dive and "aha" */
const R_POCK=[-.42,0,.42],R_DEEP=[.035,-.09,.04],R_HOLD=[-1.9,0,.95],R_OVER=[-3.7,0,.5],R_BR=[.2,0,.55],R_NOSE=[-2.45,0,-.6];
const RT={
 hu:[[0,R_POCK],[2.0,R_POCK],[2.22,R_HOLD,'b'],[3.75,R_HOLD],[3.92,R_OVER,'i'],[4.2,R_POCK],[4.6,R_POCK],[4.82,[-1.75,0,.75],'b'],[5.42,[-1.75,0,.75]],[5.6,[-1.45,0,-.35],'o'],[6.1,[-1.45,0,-.35]],[6.25,[-3.2,0,-.3],'i'],[6.45,[-.7,0,.65]],[6.85,[-.7,0,.65]],[7.15,R_POCK],
  [7.4,R_POCK],[7.62,R_HOLD,'b'],[8.15,[-2.05,0,.85]],[8.25,[-2.3,0,1.05],'e'],[9.55,[-2.1,0,.95]],[9.75,R_OVER,'i'],[10.0,R_POCK],[10.45,[-.62,0,.42]],[10.62,[-1.15,0,.12],'b'],[11.2,[-1.15,0,.12]],[11.32,[-1.4,0,.4],'b'],[11.6,[-.4,0,.1]],[12.1,[-.4,0,.1]],[12.5,[-.6,0,-.2]],[12.95,R_POCK],[14.6,R_POCK]],
 hf:[[0,-1.35],[2.0,-1.35],[2.22,-.95,'b'],[3.75,-.95],[3.92,-.55,'i'],[4.2,-1.35],[4.6,-1.35],[4.82,-.8,'b'],[5.42,-.8],[5.6,-.2,'o'],[6.1,-.2],[6.25,-.3],[6.45,-1.5],[6.85,-1.5],[7.15,-1.35],[7.4,-1.35],[7.62,-.95,'b'],[9.55,-.95],[9.75,-.55,'i'],[10.0,-1.35],[10.45,-1.35],[10.62,-.1,'b'],[11.2,-.1],[11.32,-.6],[11.6,-1.0],[12.95,-1.35]],
 hp:[[0,.85],[1.6,.7],[1.72,1.5],[2.0,1.5],[2.12,0],[3.92,0],[4.2,.85],[4.6,.85],[4.7,0],[6.9,0],[7.15,.85],[7.4,.85],[7.5,0],[9.75,0],[10.0,.85],[10.45,1.1],[10.55,0],[12.95,0],[13.0,.85],[13.12,1.5],[13.6,1.5],[13.75,.75],[14.6,.75]],
 hs:[[0,1],[5.42,1],[5.6,1.55,'b'],[6.1,1.55],[6.25,1],[10.5,1],[10.62,3.1,'b'],[11.2,3.1],[11.3,.85,'o'],[11.45,1.08],[11.6,1]],
 rx:[[0,.2],[.8,.05],[1.6,.05],[1.72,.2],[2.0,.2],[2.2,.04],[3.75,.04],[3.88,-.22,'i'],[4.2,.2],[4.6,.2],[4.82,.04],[4.95,.12],[5.3,.12],[5.38,-.3,'e'],[6.1,-.2],[6.25,.15],[6.45,.05],[6.9,.05],[7.15,.2],[7.4,.2],[7.62,.06],[7.8,.14],[8.15,.14],[8.22,-.38,'e'],[8.6,-.1],[9.55,0],[9.68,-.2,'i'],[9.8,.15],[10.0,.2],[10.1,-.05],[10.45,-.3],[10.62,.48,'b'],[11.2,.42],[11.4,.32],[11.7,.48],[12.2,.48],[12.3,.3,'e'],[12.6,.08],[12.95,.2],[13.12,.2],[13.6,.2],[13.75,.02],[14.6,.02]],
 ry:[[0,-.1],[.8,0],[1.6,0],[1.72,-.22],[2.0,-.22],[2.15,0],[12.95,0],[13.1,-.22],[13.6,-.22],[13.75,0]],
 look:[[0,.1],[.7,.1],[.82,.02,'b'],[1.6,.02],[1.7,.08],[2.15,.08],[2.3,.25],[2.6,.25],[2.66,.12],[3.3,.12],[3.4,.06],[3.75,.06],[3.88,-.1],[4.2,.1],[4.6,.1],[4.8,.25],[4.9,.3],[5.3,.3],[5.38,-.2,'e'],[5.5,-.38],[6.1,-.38],[6.2,-.1],[6.45,.06],[7.0,.1],[7.5,.1],[7.65,.3],[8.15,.32],[8.22,-.1,'e'],[9.35,-.05],[9.45,.25],[9.6,.25],[9.75,-.05],[10.0,.1],[10.62,.1],[10.75,.05],[12.3,.05],[12.55,.12],[12.95,.1],[13.6,.08],[13.75,0],[14.6,0]],
 tilt:[[0,.38],[.7,.38],[.82,-.02,'b'],[1.6,-.02],[1.72,.2],[2.0,.2],[2.2,.1],[2.3,.14],[3.3,.14],[3.35,.04],[3.75,.04],[3.88,0],[4.2,.38],[4.6,.38],[4.8,.12],[4.9,.2],[5.3,.2],[5.38,-.3,'e'],[5.5,-.1],[6.1,-.1],[6.45,.05],[6.9,.1],[7.15,.38],[7.4,.38],[7.62,.12],[7.8,.24],[8.15,.24],[8.22,-.45,'e'],[8.45,-.05],[9.35,.02],[9.45,.1],[9.75,.05],[10.0,.38],[10.1,.2],[10.45,.25],[10.62,.6],[11.0,.6],[11.08,.78],[12.2,.78],[12.3,.4,'e'],[12.55,.04],[12.95,.38],[13.1,.2],[13.6,.2],[13.75,.04],[14.6,.04]],
 lid:[[0,.55],[.7,.55],[.8,0],[1.6,0],[1.7,.9],[2.0,.9],[2.15,.1],[2.3,.15],[2.58,.15],[2.62,0],[3.25,0],[3.45,.55],[3.75,.55],[3.88,.4],[4.2,.55],[4.6,.55],[4.75,.2],[4.9,.35],[5.3,.35],[5.34,0,'e'],[5.45,.85],[6.1,.85],[6.25,.6],[6.6,.4],[6.9,.4],[7.15,.55],[7.4,.55],[7.55,.1],[7.8,.3],[8.15,.3],[8.18,0],[8.3,.5],[9.1,.5],[9.12,0],[9.35,0],[9.42,.55],[9.6,.55],[9.75,.4],[10.0,.55],[10.1,.9],[10.5,.9],[10.55,0],[10.75,.3],[11.0,.3],[11.08,.62],[11.3,.62],[11.4,.1],[12.2,.1],[12.24,1,'e'],[12.4,1],[12.55,.3],[12.9,.3],[13.0,.55],[13.1,.9],[13.6,.9],[13.72,.25],[14.6,.25]],
 grin:[[0,.35],[.7,.35],[.82,-.2],[1.6,-.2],[1.7,.75],[2.0,.75],[2.15,0],[2.3,.1],[2.58,.1],[2.65,1,'b'],[3.25,1],[3.6,-.15],[3.75,-.15],[3.88,.2],[4.2,.35],[4.6,.35],[4.75,0],[5.3,0],[5.36,-.6,'e'],[6.1,-.7],[6.3,-.35],[6.9,-.3],[7.15,.35],[7.4,.35],[7.55,0],[7.8,.1],[8.15,.1],[8.2,-.3],[8.35,.55],[9.1,.55],[9.2,0],[9.42,-.45],[9.6,-.45],[9.75,.1],[10.0,.35],[10.1,-.6],[10.5,-.6],[10.6,.1],[10.95,.1],[11.05,.2],[11.3,.2],[11.45,-.1],[12.2,-.2],[12.24,-.6],[12.4,-.6],[12.55,.85,'b'],[12.9,.85],[13.0,.35],[13.1,.75],[13.6,.75],[13.75,1],[14.6,1]],
 pop:[[0,0],[.7,0],[.8,.35],[1.5,.35],[1.6,0],[2.05,0],[2.12,.5],[2.3,0],[2.58,0],[2.64,.75,'e'],[2.85,.3],[3.25,.3],[3.35,0],[4.6,0],[4.66,.4],[4.85,0],[5.3,0],[5.34,1,'e'],[5.5,.35],[6.1,.3],[6.25,0],[7.4,0],[7.46,.4],[7.65,0],[8.15,0],[8.19,1,'e'],[8.35,.2],[9.1,.2],[9.14,.5],[9.35,.2],[9.42,0],[10.5,0],[10.55,.8,'e'],[10.75,0],[11.3,0],[11.45,.4],[12.2,.4],[12.24,0],[14.6,0]],
 dart:[[0,.8],[.7,.8],[.8,0],[1.6,0],[1.7,.9],[2.0,.9],[2.15,-.3],[10.0,-.3],[10.1,.9],[10.5,.9],[10.6,-.3],[12.95,-.3],[13.05,.9],[13.6,.9],[13.7,-.6],[14.6,-.6]],
 brUp:[[0,-.6],[.7,-.6],[.82,1],[1.6,1],[1.7,-1],[2.0,-1],[2.15,.3],[2.58,.3],[2.64,1],[3.25,1],[3.45,-.3],[3.75,-.3],[4.2,-.6],[4.6,-.6],[4.75,.4],[5.3,.4],[5.34,1],[5.5,-1],[6.1,-1],[6.4,-.5],[6.9,-.5],[7.15,-.6],[7.4,-.6],[7.55,.4],[8.15,.4],[8.19,1],[8.35,0],[9.35,0],[9.42,-1],[9.6,-1],[9.75,-.6],[10.0,-.6],[10.1,-1],[10.5,-1],[10.55,1],[10.75,.2],[11.05,0],[11.3,0],[11.45,.6],[12.2,.6],[12.24,-1],[12.4,-1],[12.55,.8],[12.9,.8],[13.0,-.6],[13.1,-1],[13.6,-1],[13.72,0],[14.6,0]],
 brL:[[0,0],[.7,0],[.82,.5],[1.6,.5],[1.7,0],[2.2,0],[2.3,.8],[2.58,.8],[2.64,0],[4.6,0],[4.8,.6],[5.3,.6],[5.34,0],[7.55,0],[7.7,.8],[8.15,.8],[8.19,0],[12.4,0],[12.55,.5],[12.9,.5],[13.0,0]],
 oh:[[0,0],[.7,0],[.82,1],[1.6,1],[1.7,0],[4.85,0],[4.9,.25],[5.3,.25],[5.36,.9],[5.5,.6],[6.1,.6],[6.25,.2],[6.5,0],[8.15,0],[8.2,.7],[8.35,.3],[9.1,.3],[9.2,0],[10.5,0],[10.55,.8],[10.75,.3],[11.3,0],[11.45,.6],[12.2,.6],[12.24,0]],
 by:[[0,-.2],[10.5,-.2],[10.62,-.25,'b'],[11.2,-.24],[11.35,-.2],[12.2,-.2],[12.24,-.23],[12.4,-.23],[12.5,-.2]],
 kick:[[0,.5],[.7,.5],[.82,.1],[1.6,.1],[1.7,1.2],[2.0,1.2],[2.15,.2],[2.75,.2],[2.85,1.1],[3.25,1.1],[3.35,0],[3.75,0],[4.2,.5],[4.6,.5],[4.7,.2],[5.34,.2],[5.4,.9],[6.1,.9],[6.3,.3],[7.15,.5],[7.4,.5],[7.5,.2],[8.19,.2],[8.25,1.0],[8.6,.2],[10.0,.5],[10.1,1.2],[10.5,1.2],[10.6,.3],[12.95,.3],[13.0,.5],[13.1,1.2],[13.6,1.2],[13.7,.3]],
 ou:[[0,R_BR],[5.36,R_BR],[5.5,R_NOSE,'b'],[6.1,R_NOSE],[6.3,R_BR],[12.45,R_BR],[12.6,[-.6,0,.95],'b'],[12.9,[-.6,0,.95]],[13.0,R_BR]],
 of:[[0,-.4],[5.36,-.4],[5.5,-1.45,'b'],[6.1,-1.45],[6.3,-.4],[12.45,-.4],[12.6,-1.2],[12.9,-1.2],[13.0,-.4]],
 dig:[[0,1],[.7,1,'l'],[.8,0,'l'],[1.6,0],[1.68,1.5,'l'],[2.0,1.5],[2.05,0,'l'],[3.95,0],[4.25,1,'l'],[4.6,1],[4.63,0,'l'],[7.15,0],[7.3,1,'l'],[7.4,1],[7.43,0,'l'],[9.85,0],[9.95,1,'l'],[10.0,1],[10.05,1.6,'l'],[10.5,1.6],[10.55,0,'l'],[12.95,0],[13.0,1,'l'],[13.05,1.5,'l'],[13.6,1.5],[13.65,0,'l']],
 spr:[[7.4,.45],[8.15,.45],[8.2,2.3,'e'],[8.34,1.0,'b'],[14.6,1]]};
const R_SQ=[2.62,2.86,3.0,3.14];/* the duck squeezes */
/* the anvil gets its own shot from the side: it dangles on his stretched arm over the edge, he lets go, it drops out of shot... CLANG */
function rumLowCam(r){const k=eio(clamp((r-10.42)/1.9,0,1));return[JX[0]+lerp(1.05,.95,k),JX[1]+lerp(.32,.25,k),JX[2]+lerp(1.65,1.55,k),JX[0]+.08,JX[1]+lerp(.02,-.1,k),JX[2]+.25,52]}
function rumT(r){const g=k=>kf(RT[k],r),o={};for(const k in RT)o[k]=g(k);
 const d=o.dig,j1=Math.sin(r*40),j2=Math.cos(r*33);o.hu=[o.hu[0]+j1*.18*d,o.hu[1],o.hu[2]+j2*.1*d];o.by+=Math.abs(j1)*.008*d;
 const hard=Math.max(0,d-1)*2;o.rz=Math.sin(r*44)*.07*hard;o.hatK=Math.sin(r*25)*.15*d+Math.sin(r*25)*.55*hard;
 o.hp=R_DEEP.map(v=>v*o.hp);let sq=0;
 /* puzzled: eyes darting about */if(r>.85&&r<1.5)o.dart=Math.sin(r*16);
 /* the duck: a happy bounce on every squeeze, eyes flick between the duck and us */R_SQ.forEach(q=>{const b=bump(q,q+.14,r);o.by+=b*.03;sq+=b*.06});if(r>2.75&&r<3.25)o.look+=Math.sin((r-2.75)*14)*.12;
 /* the sock: three little sniffs, then a full-body shudder while he holds it away */[4.95,5.08,5.21].forEach(q=>{const b=bump(q,q+.1,r);o.tilt+=b*.08;o.by+=b*.006});
 if(r>5.42&&r<6.1)o.rz+=Math.sin(r*60)*.05;if(r>6.45&&r<6.85){o.hu[2]+=Math.sin(r*30)*.2;sq+=Math.sin(r*50)*.03}
 /* the spring: dazed, head going round in circles, eyes spinning; then a brrr head-shake */if(r>8.3&&r<9.12){const k=Math.min(1,(r-8.3)/.15)*(1-sm(8.95,9.12,r));o.look+=Math.sin(r*9)*.25*k;o.tilt+=Math.cos(r*9)*.16*k;o.dart=Math.sin(r*25)}
 if(r>9.12&&r<9.36)o.look+=Math.sin(r*60)*.35*bump(9.12,9.36,r);
 /* the anvil: straining, then a deadpan double blink at us, a little wave goodbye to it */if(r>10.05&&r<10.5){o.rz+=Math.sin(r*55)*.04;sq+=Math.sin(r*48)*.02}
 o.lid=Math.max(o.lid,bump(11.08,11.15,r),bump(11.18,11.25,r));if(r>11.12&&r<11.3)o.hf+=Math.sin(r*40)*.3;
 /* aha: eyebrows waggle */if(r>13.8&&r<14.3)o.brUp+=(Math.sin((r-13.8)*22)>0?1:0);
 o.hatK+=ring([[.82,-.2],[2.64,-.6],[5.34,-1.3],[8.19,-1.3],[10.55,-.8],[12.24,-.7],[12.55,.4],[13.62,-.4]],r);
 o.pop=Math.max(o.pop,r>13.62?Math.max(0,.6*Math.exp(-(r-13.62)*5)*Math.cos((r-13.62)*14)):0);o.by+=bump(13.62,13.85,r)*.04+bump(8.19,8.35,r)*.04;
 /* squash and stretch on the big moments */const st=ring([[2.64,.08],[5.34,.16],[8.19,.14],[10.55,-.1],[12.24,-.1],[13.62,.1]],r,22,6)+sq;o.sy=1+st;o.sx=1-st*.5;o.wink=0;return o}
/* where the things from the pocket are: in his hand, then flying over his shoulder (or, for the anvil, falling off the shelf) */
const R_ITEMS=[{g:()=>DUCK,a:2.04,rel:3.86,v:[-1.4,2.6,-1.0],sc:1},{g:()=>FLY[0],a:4.64,rel:6.2,v:[2.2,1.5,-.5],sc:.6},{g:()=>FLY[1],a:7.44,rel:9.7,v:[-.6,3.0,-1.1],sc:1},{g:()=>ANVIL,a:10.53,rel:11.25,sc:1}];
const R_LAND=12.21;
/* held things are placed in film space from where his hand is (so a stretched rubber arm never stretches them too) */
const _rh=new THREE.Vector3(),_rf=new THREE.Vector3(),_rq=new THREE.Quaternion(),_ry=new THREE.Vector3(0,1,0);
function rumItems(r,H,A2){const _w=new THREE.Vector3();
 R_ITEMS.forEach((it,i)=>{const g=it.g();if(!g)return;if(r<0){if(i<3){g.visible=false}return}
  const held=r>=it.a&&r<it.rel,fl=r>=it.rel&&(i==3||r<it.rel+1.5);g.visible=held||fl;if(!g.visible)return;if(g.parent!==FG)FG.add(g);
  if(held){A2.root.updateWorldMatrix(true,true);H.h.localToWorld(_rh.set(0,-.07,.04));FG.worldToLocal(_rh);const pk=EZ.b(clamp((r-it.a)/.12,0,1)),sc=it.sc*pk;g.quaternion.identity();g.scale.setScalar(sc);
   if(i==0){/* the duck sits in his hand; every squeeze squashes it */let q=0;R_SQ.forEach(t0=>q+=bump(t0,t0+.11,r));g.position.set(_rh.x,_rh.y+.03,_rh.z);g.rotation.set(0,.5,0);g.scale.set(sc*(1+q*.3),sc*(1-q*.45),sc*(1+q*.3))}
   if(i==1){/* the sock hangs from his fingers and swings */g.position.set(_rh.x,_rh.y+.02,_rh.z);g.rotation.set(Math.PI+Math.sin(r*5)*.25,.4,Math.sin(r*3.7)*.2)}
   if(i==2){/* the spring points at his face: squashed tight, then BOING, then wobbling */const k=kf(RT.spr,r)+(r>8.34?Math.exp(-(r-8.34)*3)*Math.sin((r-8.34)*20)*.5:0);A2.head.getWorldPosition(_rf);FG.worldToLocal(_rf);_rf.y+=.06;_rf.sub(_rh).normalize();
    _rq.setFromUnitVectors(_ry,_rf);g.quaternion.copy(_rq);g.scale.set(sc,sc*Math.max(.2,k),sc);g.position.set(_rh.x+_rf.x*.05*k,_rh.y+_rf.y*.05*k,_rh.z+_rf.z*.05*k)}
   if(i==3){/* the anvil hangs from his hand */g.position.set(_rh.x,_rh.y-.08,_rh.z);g.rotation.set(0,.3,Math.sin(r*6)*.12)}
   g.userData.rp=g.position.clone()}
  else{const p=g.userData.rp||new THREE.Vector3(JX[0]+.1,JX[1]+.6,JX[2]+.3),b=r-it.rel;
   if(i==3){/* the anvil drops straight down off the shelf, lands at R_LAND with a squash and stays there */const fallT=R_LAND-it.rel,gy=2*(p.y-FL-.03)/(fallT*fallT);let y=p.y-.5*gy*b*b;if(b>=fallT)y=FL+.03;g.position.set(p.x,y,p.z);g.rotation.set(0,.3,Math.sin(Math.min(b,fallT)*2)*.3*(b<fallT?1:0));
    const a=b-fallT;g.scale.setScalar(1);if(a>0)g.scale.set(1+.25*Math.exp(-a*8),1-.3*Math.exp(-a*8),1+.25*Math.exp(-a*8));g.userData.land=[p.x,p.z];return}
   const v=it.v;g.position.set(p.x+v[0]*b,p.y+v[1]*b-4.9*b*b,p.z+v[2]*b);g.rotation.set(b*(8+i*3),b*(5+i),b*(6-i*2));g.scale.setScalar(it.sc)}});
 /* birdies (well, stars) going round his head after the spring */
 STARS.forEach((s,i)=>{const on=r>=8.25&&r<9.15;s.visible=on;if(!on)return;A2.head.updateWorldMatrix(true,false);A2.head.getWorldPosition(_w);FG.worldToLocal(_w);const a=r*7+i*2.094,k=EZ.b(clamp((r-8.25)/.15,0,1))*(1-sm(9.0,9.15,r));
  s.position.set(_w.x+Math.cos(a)*.2,_w.y+.2+Math.sin(r*9+i)*.02,_w.z+Math.sin(a)*.2);s.rotation.set(0,r*6,r*4);s.scale.setScalar(.85*k)})}
/* ============================================================ THE WORKSHOP AT WORK (close-ups before the sack comes in) ============================================================ */
/* R is the tour clock (0..TOUR_X, shots start at TB): the hammer elf (tap tap tap... a huge wind-up, WHAM, he twangs like a tuning fork), the saw elf (sawing so
   fast he blurs, sawdust everywhere, the end drops off), an elf carrying a wobbling tower of presents (nearly drops it), the Chief Elf barking
   orders (the whole workshop speeds up), then the Chief inspects a toy car from a nervous elf: the wheel falls off... REDO IT! and the elf zips off */
/* the carrier walks in carefully, teeters for a long moment (the tower sways one way, then the other), catches it, then zooms off */
const carX=R=>{const a=R-TB[2];return a<1.3?4.6-2.6*a:a<2.0?1.22-1.0*sm(1.3,2.0,a):a<2.4?.22-.8*(a-2.0):-.1-7*(a-2.4)};
function tourCam(R){
 if(R<TB[1]){/* eases back for the wind-up so his whole arch stays in frame, then settles in again for the twang */const k=eio(R/TB[1]),w=sm(HTE-.1,HTE+.5,R)*(1-sm(HS+.45,HS+1.0,R));
  return[lerp(4.2,4.05,k)+.07*w,lerp(1.02,.98,k)+.08*w,lerp(1.05,1.25,k)-.2*w,3.42,.78+.17*w,2.25,46+3*w]}
 if(R<TB[2]){const k=eio((R-TB[1])/(TB[2]-TB[1]));return[lerp(6.35,6.25,k),1.2,lerp(1.95,2.1,k),5.52,.9,3.1,44]}
 if(R<TB[3]){const x=carX(R);return[.9,1.2,7.7,lerp(clamp(x,-3,3.5),.4,.45),1.4,4.3,52]}/* wide and high enough for the whole tower */
 const r=tOld(R);
 if(r<8.6){const k=eio((r-6.0)/2.6);return[lerp(1.85,1.75,k),lerp(2.45,2.6,k),lerp(-1.9,-2.5,k),1.6,3.1,-6.6,50]}
 if(r<11.65){/* medium on the hand-over, push in on the inspection, back out when the wheel drops */const MED=[4.5,2.2,-2.5,1.85,2.75,-6.3,50],CLO=[2.6,3.45,-3.9,1.65,3.45,-6.5,44],MED2=[4.3,2.3,-2.9,1.85,2.6,-6.2,50];
  const i=sm(9.55,10.0,r),o=EZ.e(clamp((r-10.78)/.25,0,1));return MED.map((v,j)=>lerp(lerp(v,CLO[j],i),MED2[j],o))}
 if(r<12.25){/* the snap zoom on "REDO IT!" */const k=EZ.b(clamp((r-11.65)/.14,0,1));return[lerp(4.3,2.9,k),lerp(2.3,3.45,k),lerp(-2.9,-4.1,k),lerp(1.85,1.5,k),lerp(2.6,3.5,k),lerp(-6.2,-6.6,k),lerp(50,42,k)]}
 const k=eio(clamp((r-12.25)/.75,0,1));return[lerp(5.5,5.8,k),2.6,lerp(-2.4,-2.2,k),lerp(2.0,2.3,k),2.5,lerp(-6.2,-6.0,k),48]}
/* the hammer elf: three quick taps, a huge wind-up arched right back, WHAM, then he twangs like a tuning fork and grins at us */
const HT0=.12,HTP=.36,HTE=HT0+4*HTP,HW1=HTE+.8,HS=HW1+.26;/* taps, wind-up, the hold at the top, the strike at HS */
function tourHammer(e,a){const P=e.P;let arm=-1.1,lean=.05,sy=1,sxz=1,yy=0,hd=.15,ey=1,ez=0,hy=0;
 if(a<HTE){const c=Math.max(0,(a-HT0)/HTP),ph=c-Math.floor(c),lift=a<HT0?0:ph<.55?sm(0,.55,ph):1-sm(.55,.7,ph);arm=lerp(-1.05,-1.95,lift);lean=lerp(.2,.02,lift);hd=lerp(.32,.1,lift);const hit=a>HT0&&ph>.7?Math.exp(-(ph-.7)*18):0;sy=1-hit*.08;sxz=1+hit*.04;yy=lift*.015}
 else if(a<HS){const k=eio(clamp((a-HTE)/(HW1-HTE),0,1)),tr=sm(HW1-.15,HW1,a)*Math.sin(TR*55)*.035;arm=lerp(-1.1,-3.9,k)+tr;lean=lerp(.05,-.4,k);sy=1+.18*k;sxz=1-.08*k;yy=.06*k;hd=lerp(.1,-.32,k);ey=lerp(1,.3,sm(HTE,HTE+.3,a));e.R.rotation.z=tr*.6}
 else if(a<HS+.08){const k=(a-HS)/.08,q=k*k;arm=lerp(-3.9,-.45,q);lean=lerp(-.4,.5,q);sy=lerp(1.18,.7,q);sxz=lerp(.92,1.2,q);hd=lerp(-.32,.35,q);ey=.3}
 else{const b=a-HS-.08,vib=Math.exp(-b*3.2),q=Math.exp(-b*7)*Math.cos(b*28);arm=-.5-Math.sin(b*9)*.08*vib;lean=.5*Math.exp(-b*5)+.05;sy=1-q*.22;sxz=1+q*.12;ey=1+.7*Math.exp(-b*2.5);hd=.2-.25*sm(.35,.55,b);
  ez=Math.sin(b*90)*.1*vib;hy=-.75*sm(.45,.65,b);if(P.hat0)P.hat0.rotation.y=Math.sin(b*40)*vib*.6}
 P.arm1.rotation.x=arm;P.arm0.rotation.x=-.9;P.arm0.rotation.z=-.15;e.R.rotation.x=lean;if(a>=HS)e.R.rotation.z=ez;else if(a<HTE)e.R.rotation.z=0;e.R.scale.set(sxz,sy,sxz);e.R.position.y=yy;P.head.rotation.x=hd;P.head.rotation.y=hy;
 if(P.eyes)P.eyes.scale.set(ey>1?ey:1,ey,1);if(P.hat1)P.hat1.rotation.x=lerp(.3,-.5,clamp(-lean*2,0,1))+ring([[HS+.08,.6]],a,18,4)}
/* the saw elf: speeds up until he is a blur in a fountain of sawdust, the end of the plank drops off, he wipes his brow, a proud hop */
const SD=2.05,sawPh=a=>a<.6?9*a+30.8*a*a:a<1.9?16.49+46*(a-.6):a<SD?76.29+46*(a-1.9)-153*(a-1.9)*(a-1.9):79.75;
function tourSaw(e,a){const P=e.P,blur=sm(.45,.6,a)*(1-sm(1.83,1.95,a)),w=Math.sin(sawPh(a)),amp=lerp(.32,.24,blur)*(a<SD?1:0);
 P.arm1.rotation.x=-1.15+w*amp;P.arm0.rotation.x=-.75;P.arm0.rotation.z=-.3;e.R.rotation.x=.16+w*.04*(1-blur);e.R.rotation.z=Math.sin(a*70)*.05*blur;e.R.position.y=Math.abs(Math.sin(a*60))*.025*blur;P.head.rotation.x=.3-.2*blur;
 if(P.hat2)P.hat2.rotation.x=Math.sin(a*50)*.7*blur;if(P.hat1)P.hat1.rotation.x=-.3*blur;if(P.eyes)P.eyes.scale.set(1,lerp(1,.35,blur),1);
 if(a>=SD){const b=a-SD;/* the end drops: eyes pop, then a wipe of the brow and a proud little hop */if(P.eyes)P.eyes.scale.setScalar(1+.6*Math.exp(-b*4));
  const wipe=sm(.12,.25,b)*(1-sm(.55,.65,b));P.arm0.rotation.x=lerp(-.75,-2.7,wipe);P.arm0.rotation.z=lerp(-.3,.35+Math.sin(b*14)*.25,wipe);P.head.rotation.x=lerp(.3,-.1,wipe);
  const hop=bump(.62,.82,b);e.R.position.y=hop*.16;e.R.scale.set(1-hop*.06,1+hop*.14,1-hop*.06);P.arm1.rotation.x=-1.15-hop*.5}}
/* the carrier: a tower of presents on his head that wobbles like jelly; he nearly trips and it nearly goes */
function tourCarrier(e,r){const a=r-TB[2],x=carX(r),sk=a>1.3&&a<2.0,P=e.P;elfAt(e,x,FL,4.3,-Math.PI/2);elfProp(e,null);
 const ph=(4.6-x)*5.2;K.elfWalk(e,ph,sk?.3:1,!sk);P.arm0.rotation.x=P.arm1.rotation.x=-2.95;P.arm0.rotation.z=-.1;P.arm1.rotation.z=.1;
 const th=ring([[1.3,.55],[1.62,-.5],[2.0,-.3]],a,9,2.6),flail=sk?bump(1.3,2.0,a):0;
 if(sk){e.R.rotation.x=-.35*flail;e.R.rotation.z=Math.sin((a-1.3)*14)*.22*flail;P.arm0.rotation.z=-.1-flail*.9+Math.sin(a*30)*.3*flail;P.arm1.rotation.z=.1+flail*.9-Math.sin(a*30)*.3*flail;P.leg0.rotation.x=-.9*flail;e.R.position.y=.05*flail;if(P.eyes)P.eyes.scale.setScalar(1+.7*flail)}
 TOWER.visible=true;if(TOWER.parent!==e.R)e.R.add(TOWER);TOWER.position.set(0,.98,0);
 TOWER.children.forEach((b,i)=>{const h=.17*i;b.position.set(.025*i*Math.sin(a*13-i*.7),h,Math.sin(th)*h*1.4+.02*i*Math.sin(a*11-i*.5));b.rotation.set(th*.5*(i/5),0,.04*Math.sin(a*12-i))})}
/* the nervous elf with the toy car, on the front of the Chief's dais */
const NE=[2.45,.78,-5.5];
function tourNervous(e,r){const P=e.P,a=r-8.6;e.g.visible=a>=0&&a<4.4;if(!e.g.visible)return;elfProp(e,null);let x=NE[0],y=NE[1];
 const give=sm(.75,.95,a),gulp=bump(2.6,3.0,a),shock=a>3.05?1:0;
 elfAt(e,x,y,NE[2],-2.3);/* turned to the Chief */
 /* knees knocking, trembling, arms up holding the car out */P.leg0.rotation.z=Math.sin(TR*42)*.16;P.leg1.rotation.z=-Math.sin(TR*42)*.16;e.R.rotation.z=Math.sin(TR*37)*.035;
 P.arm0.rotation.x=P.arm1.rotation.x=lerp(-2.8,-.9,give);P.arm0.rotation.z=lerp(-.15,.45,give);P.arm1.rotation.z=lerp(.15,-.45,give);P.head.rotation.x=lerp(-.35,-.5,give);
 if(P.eyes)P.eyes.scale.setScalar(1.3+gulp*.5);e.R.scale.set(1+gulp*.05,1-gulp*.15,1+gulp*.05);
 if(a>=3.0){/* REDO IT: hat off, eyes out on stalks, legs spin... ZIP */const b=a-3.0;if(P.eyes)P.eyes.scale.setScalar(1.6+Math.exp(-b*3)*.8);e.R.scale.set(.9,1.25,.9);if(P.hat0)P.hat0.rotation.x=-.8*Math.min(1,b*6);
  if(a<3.85){e.R.position.y=.12*sm(3.62,3.7,a);if(a>3.62){K.elfWalk(e,a*60,1,1);e.g.rotation.y=Math.PI/2;e.R.rotation.x=.5}}
  else{const c=a-3.85;x=NE[0]+c*16;y=x>3.3?FL:NE[1];e.g.position.set(x,y,NE[2]);e.g.rotation.y=Math.PI/2;K.elfWalk(e,c*70,1,1);e.R.rotation.x=.55;e.R.scale.set(1.25,.85,.9);if(x>9)e.g.visible=false}}}
/* the toy car: in the elf's hands, the Chief's hand, then the wheel falls off and the car goes over his shoulder */
function tourToy(r,ne){const a=r-8.6,C=W.CH,_w=new THREE.Vector3();TOYCAR.visible=a>=0&&a<4.4&&!(a>3.7&&TOYCAR.userData.gone);
 if(a<0||a>=4.4){TOYCAR.visible=false;WHEEL.userData.p0=null;return}
 if(a<.95){if(TOYCAR.parent!==FG)FG.add(TOYCAR);ne.R.updateWorldMatrix(true,true);ne.P.head.getWorldPosition(_w);FG.worldToLocal(_w);TOYCAR.position.set(_w.x+Math.sin(TR*40)*.01,_w.y+.34+lerp(0,-.25,sm(.75,.95,a)),_w.z);TOYCAR.rotation.set(0,-.6,0);TOYCAR.scale.setScalar(1)}
 else if(a<3.7){if(TOYCAR.parent!==C.arm[1].h)C.arm[1].h.add(TOYCAR);TOYCAR.position.set(0,-.3,.14);TOYCAR.scale.setScalar(1/1.12);TOYCAR.rotation.set(0,a>1.3?(a-1.3)*.9:0,a>1.95&&a<2.15?Math.sin(TR*60)*.2:0)}
 else{if(TOYCAR.parent!==FG)FG.add(TOYCAR);const b=a-3.7;TOYCAR.position.set(1.5-b*.8,3.6+b*4-9*b*b,-6.9-b*1.5);TOYCAR.rotation.set(b*9,b*4,0);TOYCAR.scale.setScalar(1)}
 /* the wheel */const wa=a<2.15?-1:TR-tNew(10.75);if(wa<0){if(WHEEL.parent!==TOYCAR)TOYCAR.add(WHEEL);WHEEL.position.set(.1,.05,-.105);WHEEL.rotation.set(0,0,0);WHEEL.userData.p0=null;return}
 if(WHEEL.parent!==FG){WHEEL.updateWorldMatrix(true,false);WHEEL.getWorldPosition(_w);FG.worldToLocal(_w);WHEEL.userData.p0=_w.clone();FG.add(WHEEL)}
 const p0=WHEEL.userData.p0||V3(2.1,2.8,-6.1);let x=p0.x,y=p0.y,z=p0.z,vx=.55,vy=.4,vz=.5,n=0;const dt=1/120;
 for(let s=0;s<wa/dt&&s<600;s++){vy-=9.8*dt;x+=vx*dt;y+=vy*dt;z+=vz*dt;const fl=(Math.abs(x-1.5)<1.75&&z<-5.15)?.825:FL+.045;if(y<fl){y=fl;if(vy<-.8){vy=-vy*.5;n++}else vy=0;vx*=.85;vz*=.85}}
 WHEEL.position.set(x,y,z);WHEEL.rotation.set(0,-.6,-wa*14*(1-Math.min(1,wa/2.2)));WHEEL.scale.setScalar(1)}
/* the Chief: barking orders, then the inspection */
function tourChief(C,r){C.walk=0;const IDLE0=[-.35,-.08,-1.05];
 if(r<6.0){C.look=Math.sin(r*.3)*.4;C.frown=.6;C.brOv=0;C.tilt=0;C.lean=0;C.armsOv=null;return}
 if(r<8.6){const a=r-6.0,inh=sm(0,.3,a)*(1-sm(.3,.45,a));C.lean=-.12*inh+.2*(bump(.42,.62,a)+bump(.8,1.0,a))+.12*bump(2.05,2.3,a);C.brOv=inh;C.frown=a<.35?.3:1;C.tilt=-.15*inh+.05;
  const sw=sm(1.35,2.0,a),wag=a>2.25?sm(2.25,2.35,a):0;C.look=a<1.35?-.25:lerp(-.6,.6,sw)*(1-wag);
  const jab=bump(.42,.62,a)+bump(.8,1.0,a),pt=sm(.3,.42,a);C.armsOv=[IDLE0,wag?[lerp(-1.6,-2.7,wag),-.2+Math.sin(TR*18)*.25*wag,lerp(-.05,-.7,wag)]:[lerp(-.3,-1.2-jab*.15,pt),lerp(.18,a<1.35?-.15:lerp(-.75,.7,sw),pt),lerp(-1.0,-.05+jab*.1,pt)]];return}
 const a=r-8.6,nl=yawTo(1.5,-6.65,NE[0],NE[2]);C.armsOv=null;C.lean=0;C.brOv=0;C.frown=.6;C.tilt=.3;C.look=nl*.9;
 const reach=sm(.4,.8,a)*(1-sm(.95,1.35,a)),up=sm(.95,1.35,a);C.lean=.3*reach+.1*bump(1.4,2.2,a);
 let A1=[lerp(-.3,-1.05,reach),lerp(.18,.42,reach),lerp(-1.0,-.3,reach)];if(up>0)A1=[lerp(A1[0],-1.15,up),lerp(A1[1],.1,up),lerp(A1[2],-1.0,up)];
 if(a>1.95&&a<2.15)A1[0]+=Math.sin(TR*60)*.08;
 if(a<2.15){C.look=lerp(nl*.9,.25,up);C.tilt=lerp(.3,.08,up);C.frown=lerp(.6,.25,up);C.brOv=up*.6}
 else if(a<3.05){/* the wheel drops: he watches it go, then turns slowly to the elf, brows down, steaming */const w=sm(2.15,2.35,a),turn=sm(2.5,3.0,a);C.look=lerp(lerp(.25,.75,w),nl*.9,turn);C.tilt=lerp(lerp(.08,.55,w),.25,turn);C.frown=lerp(.4,1,sm(2.3,2.9,a));C.brOv=-.6*turn}
 else{/* REDO IT! */const b=a-3.05;C.look=nl*.9;C.tilt=.2-.25*bump(.1,.85,b);C.frown=1;C.brOv=-.6;C.lean=.28*bump(.05,.9,b);if(b>1.2){C.lean=-.05;C.look=lerp(nl*.9,0,sm(1.2,1.5,b));C.tilt=-.1}}
 if(a>=3.05){/* points at the elf while he yells, then the car goes over his shoulder */const k=sm(3.05,3.2,a);A1=[lerp(A1[0],-1.25,k),lerp(A1[1],.55,k),lerp(A1[2],-.1,k)];A1[0]+=Math.sin(TR*30)*.06*k*(a<3.6?1:0)}
 if(a>=3.6){const k=sm(3.6,3.75,a);A1=[lerp(A1[0],-2.9,k),lerp(A1[1],.2,k),lerp(A1[2],-.6,k)]}
 if(a>=3.9){const k=sm(3.9,4.2,a);/* arms folded, hmph */A1=[lerp(-2.9,-1.2,k),lerp(.2,-.95,k),lerp(-.6,-1.7,k)];C.armsOv=[[lerp(-.35,-1.2,k),lerp(-.08,.95,k),lerp(-1.05,-1.7,k)],A1];return}
 C.armsOv=[IDLE0,A1]}
function tourChiefPost(C,r){if(r<6.0)return;const a=r-6.0;
 if(r<8.6){const inh=sm(0,.3,a)*(1-sm(.3,.45,a));C.chest.scale.multiplyScalar(1+.08*inh);C.body.position.y=.05*bump(2.05,2.25,a);C.tip.rotation.x+=ring([[6.45,.5],[6.83,.5],[8.2,.7]].map(q=>[tNew(q[0]),q[1]]),TR,14,4);return}
 const b=r-8.6,mag=sm(1.3,1.5,b)*(1-sm(2.15,2.3,b));C.eye[1].scale.set(1+mag*.9,(1+mag*.9)*C.eye[1].scale.y,1);
 const sw=sm(2.6,3.0,b)*(1-sm(3.05,3.2,b));C.chest.scale.multiplyScalar(1+.06*sw);
 if(b>3.05){const c=b-3.05;C.tip.rotation.x+=ring([[.05,.9]],c,14,4);C.body.position.y=.06*bump(.05,.3,c)}}
function tourPose(R,dt){const r=tOld(R);
 SACK.visible=false;ROPE.visible=false;ELF[7].g.visible=false;
 /* the close-ups: a hammer elf at a crate, a saw elf at a sawhorse, out on the open floor where the camera can see them */
 const eh=ELF[2],es=ELF[3];MINIB.visible=PLANK.visible=R<TB[2]+.1;
 if(R<TB[2]+.1){elfAt(eh,3.4,FL,2.42,Math.PI);elfProp(eh,'hammer');tourHammer(eh,R);elfAt(es,5.6,FL,3.25,Math.PI);elfProp(es,'saw');tourSaw(es,Math.max(0,R-TB[1]))}
 {const a=R-TB[1],c=a-SD+.03;if(c<0){CUTP.position.set(-.1,.38,0);CUTP.rotation.set(0,0,0)}else{const y=Math.max(.025,.38-4.9*c*c),land=y<=.025;CUTP.position.set(-.1-c*.25,y,c*.1);CUTP.rotation.set(0,0,land?.0:c*5)}}
 const e1=ELF[1];if(R>=TB[2]&&R<TB[3]+.1){e1.g.visible=true;tourCarrier(e1,R)}else TOWER.visible=false;
 const e0=ELF[0];tourNervous(e0,r);tourToy(r,e0)}

/* ---------- the puffs and sounds of the script (listed once when the film starts) ---------- */
const puffF=(t0,x,y,z,o)=>{const n0=PUFF.length;puff(t0,x,y,z,o);for(let i=n0;i<PUFF.length;i++)PUFF[i].f=1};
function planFX(){PUFF.length=0;AUD.length=0;INS.forEach(s=>{s.aud.length=0;s.ai=0});
 /* the extra scenes keep their own sound lists on their own clocks; puffs and bumps in them go on the film clock */
 {const TS=insStart('tour'),ta=(r,f)=>INS[0].aud.push([r,f]),tb=(r,f)=>ta(tNew(r),f),TO=r=>TS+tNew(r);
  /* hammer: four taps, the wind-up creak, a straining squeak at the top, WHAM, the tuning-fork twang */for(let i=0;i<4;i++)ta(HT0+HTP*(i+.7)+.01,()=>smp('tap1',{v:.3,rate:1.5}));ta(HTE+.08,()=>blip(300,.04,.5));
  for(let i=0;i<4;i++)ta(HW1-.1+i*.07,()=>blip(700+i*120,.03,.05));ta(HS+.08,()=>{smp('knock',{v:.55,rate:.8});smp('imp',{v:.4,rate:1.3})});
  for(let i=0;i<10;i++)ta(HS+.1+i*.07,()=>blip(lerp(260,200,i/10),.07*(1-i/11),.09));SHK.push([TS+HS+.08,.06,1]);puffF(TS+HS+.08,3.4,FL+.24,2.08,{n:7,cols:['#e8c690','#d9b27a','#c99258'],sp:1.4,up:1.4,g:4,life:.7,sz:.035,grow:.4,floor:FL});
  /* saw: slow rasps you can count, then faster and faster; the end drops off; the proud hop */const S0=TB[1];for(let r=.05;r<1.95;r+=r<.6?.13:.045)ta(S0+r,()=>smp(['tap2','tap1'][Math.round(r*99)%2],{v:.1,rate:2.4+hs(r)*.6}));
  ta(S0+SD+.01,()=>cue('pop'));ta(S0+SD+.25,()=>smp('knock',{v:.3,rate:1.6}));ta(S0+SD+.64,()=>blip(880,.05,.12));
  for(let i=0;i<44;i++)puffF(TS+S0+.6+i*.03,5.15,FL+.4,2.82,{n:1,cols:['#f2d9a6','#e8c690','#d9b27a'],sp:1.1,up:1.6,g:3,life:.8,sz:.03,grow:.4,floor:FL});
  /* carrier: careful steps, the teeter (squeaks one way, then the other), tiptoes, then pitter-patter and the whoosh */const C0=TB[2];
  for(let r=.05;r<1.3;r+=.23)ta(C0+r,()=>smp(Math.round(r*40)%2?'w0':'w1',{v:.12,rate:1.7}));ta(C0+1.32,()=>{for(let i=0;i<5;i++)blip(1200-i*150,.04,.05)});ta(C0+1.64,()=>{for(let i=0;i<4;i++)blip(700+i*160,.04,.05)});
  for(let r=2.05;r<2.4;r+=.17)ta(C0+r,()=>smp('w1',{v:.08,rate:2.2}));for(let r=2.42;r<3.0;r+=.08)ta(C0+r,()=>smp(Math.round(r*40)%2?'w0':'w1',{v:.12,rate:1.9}));ta(C0+2.4,()=>cue('whoosh',.3));
  for(let i=0;i<10;i++){const R=C0+.05+i*.3;puffF(TS+R,carX(R)+.2,FL+.05,4.3,{n:1,cols:['#f2e8d8','#ffffff'],sp:.3,up:.4,g:-.2,life:.5,sz:.12,grow:1.6,floor:FL})}
  /* the Chief: a big breath in, the stomp */tb(6.05,()=>cue('sigh'));tb(8.25,()=>smp('land',{v:.45,rate:.8}));SHK.push([TO(8.25),.05,1]);
  /* the inspection: the wheel bonks, the steam whistles, REDO IT, ZIP */const WH=tNew(10.75);ta(WH+.1,()=>smp('knock',{v:.3,rate:2.2}));ta(WH+.3,()=>smp('knock',{v:.2,rate:2.4}));ta(WH+.5,()=>blip(500,.04,.3));
  for(let i=0;i<8;i++)tb(11.2+i*.06,()=>blip(2600+hs(i)*500,.02,.05));SHK.push([TO(11.72),.09,1]);tb(12.45,()=>cue('whoosh',.5));tb(12.32,()=>{blip(900,.05,.1);blip(1300,.05,.1)});tb(12.35,()=>cue('whoosh',.2));
  for(let i=0;i<14;i++){const sd=i%2?1:-1;puffF(TO(11.18+i*.035),1.5+sd*.45,3.85,-6.6,{n:1,cols:['#ffffff','#f0f0f4'],sp:.15,up:1.2,vx:sd*.6,g:-.6,life:.7,sz:.1,grow:2,floor:0})}
  puffF(TO(12.45),NE[0],NE[1]+.25,NE[2],{n:12,cols:['#f2e8d8','#ffffff','#e8dcc8'],sp:.9,up:.5,g:-.3,life:.9,sz:.22,grow:2,floor:NE[1]});}
 {const RS=insStart('rum'),ra=(r,f)=>INS[1].aud.push([r,f]);const dig=(a,b,v)=>{for(let r=a;r<b;r+=.06)ra(r,()=>smp(['tap1','tap2','knock'][Math.round(r*50)%3],{v:v||.12,rate:2.1+hs(r)*.4}))};
  dig(.05,.7);dig(1.62,2.0,.16);dig(4.0,4.6);dig(7.2,7.4);dig(9.9,10.5,.16);dig(13.0,13.6,.16);
  /* each thing comes out with a pop and goes over his shoulder with a whoosh */[2.04,4.64,7.44].forEach(r=>ra(r,()=>blip(1500,.05,.06)));[3.86,6.2,9.7].forEach(r=>ra(r,()=>cue('whoosh',.25)));[4.6,7.3,10.6].forEach(r=>ra(r,()=>smp('knock',{v:.12,rate:2.6})));
  /* the duck squeaks */R_SQ.forEach(r=>ra(r,()=>{blip(1500,.07,.07);blip(1900,.05,.07)}));
  /* sniff sniff, the EWW */[4.95,5.08,5.21].forEach(r=>ra(r,()=>blip(170+hs(r)*40,.05,.04)));ra(5.34,()=>{blip(230,.09,.3);cue('whoosh',.1)});
  /* BOING, birdies */ra(8.19,()=>{for(let i=0;i<6;i++)blip(330+i*40,.1*(1-i/7),.08)});for(let i=0;i<9;i++)ra(8.35+i*.09,()=>blip(i%2?2400:2900,.03,.04));for(let i=0;i<6;i++)ra(9.13+i*.04,()=>blip(160,.04,.04));
  /* the anvil: hnnngh, POP, the long whistle down, CLANG */for(let i=0;i<5;i++)ra(10.05+i*.09,()=>blip(110+i*8,.05,.08));ra(10.55,()=>{cue('pop');blip(220,.06,.1)});
  for(let i=0;i<14;i++)ra(11.27+i*.068,()=>blip(lerp(1900,420,i/13),.035,.08));ra(R_LAND,()=>{smp('imp',{v:.5,rate:1.6});smp('knock',{v:.45,rate:1.3});smp('bell',{v:.12,rate:2.2})});SHK.push([RS+R_LAND,.04,1]);
  puffF(RS+R_LAND,JX[0]+.1,FL+.05,JX[2]+.45,{n:9,cols:['#efe4d4','#d8cbb8'],sp:1.2,up:.6,g:-.2,life:.8,sz:.18,grow:2,floor:FL});
  ra(13.62,()=>cue('pop'))}
 /* voices for the extra scenes' lines */INS.forEach(q=>q.sub.forEach(s=>{const v=VOX[s[2]];for(let i=0;i<s[3].length;i+=2){if(!/[a-z]/i.test(s[3][i]))continue;const r=s[0]+i/34;q.aud.push([r,()=>blip(v.f*(.9+hs(r*7)*.25),.035,.06)])}}));
 INS.forEach(q=>q.aud.sort((a,b)=>a[0]-b[0]));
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
function frame(dt){const T=F.t,w=warp(T),t=w.t;CUR=w;FT=T;RUM=w.s&&w.s.id=='rum'?w.r:-1;TOUR=w.s&&w.s.id=='tour'?w.r:-1;TR=Math.max(0,TOUR);safe(()=>pose(t,dt==null?1/30:dt),'pose');drawUI(t);
 if(!F.manual){while(F.ai<AUD.length&&AUD[F.ai][0]<=t){const a=AUD[F.ai++];if(t-a[0]<.25)safe(a[1],'aud')}INS.forEach(q=>{const r=T-insStart(q.id);while(q.ai<q.aud.length&&q.aud[q.ai][0]<=r){const a=q.aud[q.ai++];if(r-a[0]<.25)safe(a[1],'aud')}})}
 else{while(F.ai<AUD.length&&AUD[F.ai][0]<=t)F.ai++;INS.forEach(q=>{const r=T-insStart(q.id);q.ai=0;while(q.ai<q.aud.length&&q.aud[q.ai][0]<=r)q.ai++})}
 let c;if(window.FW_WSI_CAM)c=window.FW_WSI_CAM.slice();else if(TOUR>=0)c=tourCam(TOUR);
 else if(RUM>=0){/* across the rummage the shot drifts on as if the story had played, and creeps in on his face and back out */const q=CUR.s,c0=camAt(q.at),c1=camAt(q.at+q.skip),u=sm(0,1,RUM/q.len);c=c0.map((v,i)=>lerp(v,c1[i],u));const k=Math.sin(Math.PI*clamp(RUM/q.len,0,1))*.38;for(let i=0;i<3;i++)c[i]=lerp(c[i],c[i+3],k);c[4]+=.04*k;if(RUM>10.42&&RUM<12.32)c=rumLowCam(RUM)}
 else c=camAt(t).slice();
 const sk=shake(t),hx=Math.sin(T*1.3)*.03+Math.sin(T*2.9)*.015,hy=Math.sin(T*1.7+1)*.02;
 PC.fov=c[6]||40;PC.aspect=innerWidth/innerHeight;PC.updateProjectionMatrix();
 PC.position.set(LX+c[0]+hx+(hs(T*61)-.5)*sk,c[1]+hy+(hs(T*67)-.5)*sk,LZ+c[2]+(hs(T*71)-.5)*sk);PC.lookAt(LX+c[3]+hx*.5,c[4]+hy*.5,LZ+c[5]);
 /* light: a warm key in the lodge and in the workshop, cooler outside */
 const inL=t<17,inW=t>=43.2&&t<59.5;FILL.position.set(LX+c[0]*.6,3.4,LZ+c[2]*.6);FILL.intensity=TOUR>=0?.5:t>=49&&t<55.6?.25:inL||inW?.9:0;KEY.intensity=inL||inW?.15:.35;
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
