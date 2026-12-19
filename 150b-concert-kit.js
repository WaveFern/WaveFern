/* ===== 150b-concert-kit.js: the concert kit, global CKIT (test hook window.FW_CK) =====
   (Not CK: 21-v7-albums... already has a top-level const CK, which would shadow window.CK in every script.)
   Building blocks for a show that reads like a filmed stadium tour, in the game's blocky look: boxes and low-sided
   cylinders with vertex colours, static parts merged into one mesh per material. Used by the tour shows
   (151-tour-shows.js); written so the festival (70a-70c) can use the same parts.
   Disposal: every geometry and material made here carries userData.dsOwn=1 (the DCITY rule), so a teardown that walks
   its group and disposes dsOwn things frees it all. Shared templates (unit box, cylinders, crowd figures, glow texture)
   are never tagged and live for the session.
   API (all positions are in the caller's local space; +z is towards the audience, the stage faces +z)
   - CKIT.parts() -> P  merged-mesh builder: P.box(w,h,d,col,x,y,z,rx,ry,rz), P.cyl(rTop,rBot,h,seg,col,x,y,z,rx,ry,rz),
       P.at(x,y,z,rx,ry,rz)/P.pop() (nest a transform), P.mesh(mat) -> Mesh, P.n (triangles).  CKIT.mat() vertex-colour Lambert,
       CKIT.glowMat() vertex-colour unlit.
   - CKIT.truss(P,a,b,s,col,four)  box truss from point a to b ([x,y,z]), s = width; lattice on the two side faces (all four with four).
   - CKIT.lineArray(P,n,x,y,z,ry,k) line array hung in a J-curve from (x,y,z); CKIT.sub(P,x,y,z,ry,k); CKIT.wedge(P,x,y,z,ry,k);
       CKIT.foh(P,x,z,k) mix tower with desk and canopy.
   - CKIT.ledMat(tex,cols,rows,px) LED-wall material: the texture is sampled on a px-wide pixel grid with dark module seams.
   - CKIT.beamMat(col) gradient-alpha volumetric beam (soft edges, fades along its length); CKIT.beamGeo(L,r0,r1) cone along +y.
   - CKIT.movingHead({hung,k,L,r}) -> fixture {g,yoke,head,beam,flare,pan,tilt,...}: positive tilt aims at the audience (+z),
       positive pan turns towards +x; a hung fixture points down at tilt 0, a floor one points up.
   - CKIT.rig(o) -> {g,movers,led,imag,lx}: a whole stage. o: {kind:'stadium'|'club', x,z (deck centre), w,d,h (deck), H (trim
       height of the roof truss), neon, acc, ledTex, imagTex, cat (catwalk {z1,bz,br}), seed}. Towers, roof grid and cover,
       LED wall on its frame, scaffold back wall, PA wings with line arrays, ground subs, wedges, IMAG screens, pit barrier.
   - CKIT.palette(neon,seed,slow) -> {c:[c1,c2,white]}; CKIT.section(songBeat) -> {sec,e,drop,bar} (a typical song form);
       CKIT.lights(movers,o) -> programme with tick(dt,ctx), ctx {beat (continuous quarter notes), energy 0-1, sec, drop,
       state ('song' plays cues; 'talk' dim; anything else blackout), slow, intro (0-1 fade up)} and newSong(seed,neon).
   - CKIT.band(role,o) -> {o (buildChar), g, role, kit, place(x,y,z,ry), tick(dt,t,beat,energy,play)}; role 'drum'|'gtr'|'bass'|'keys'.
       The drummer sits at a real kit (kick with front head, snare, rack and floor toms, hi-hat, ride and crash on stands, throne).
   - CKIT.crowd(spots,o) -> {g,mat}: low-poly concert-goers (about 100 triangles, 'lite' 50; the FW_NPCX figures are about 400,
       far too many for a stadium) in a concert clothing palette, colours per person, tiled and instanced, with motion groups
       (still, sway, jump, overhead clap, fist pump) on the beat. spots [{x,y,z,r,lod (0 front rows, 1 mid, 2 far/stands; or lite=2),front 0-1}],
       o {uniforms (uT,uAmp,uRate,uHype,uWave,uBeat,uSlow,uLit as {value}), neon, acc, seed, tops (shirt colours, default the concert palette)}.
       Returns {g,mat,tiles:[{im,L}]}: L is that tile's spots in the order given, so a caller can show the first k of them with im.count=k.
   - CKIT.figures(list) -> Group of static merged NPCs, list [{cfg,x,y,z,r}].
   - CKIT.imag({w,h}) -> {rt,tex,cam,meshes,render(scene)}: a low-res live camera for the side screens (hide its meshes while drawing).
   - CKIT.director(cam,shots,o) -> {tick(dt,ctx),force(name,hold),cur}: concert-film camera. shots {name:{pos(c,u,v),tgt(c,u,v),fov,
       feel:'wide'|'mid'|'tight',w,ok(c),hand,maxBars}}; cuts land on bar lines of ctx.beat, 1-2 bars when ctx.energy is high, 4-8 in
       verses and slow songs, never the same shot twice running, wide and tight preferred in turn. o.origin [x,y,z] is added.
   FW_CK: {shot(name), shots(), info()} drives whichever director is live (CKIT.live). */
(()=>{
if(typeof THREE=='undefined')return;
const CKIT=window.CKIT={live:null};
const own=o=>{o.userData.dsOwn=1;if(o.geometry)o.geometry.userData.dsOwn=1;if(o.material&&!Array.isArray(o.material))o.material.userData.dsOwn=1;return o};
const tg=x=>{x.userData.dsOwn=1;return x};
const hsh=s=>{s=String(s);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rngOf=seed=>{let a=(seed>>>0)||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=u=>u*u*(3-2*u);
CKIT.hash=hsh;CKIT.rng=rngOf;

/* ---------- merged parts ---------- */
const BOX=new THREE.BoxGeometry(1,1,1),CYL={};
const cylG=(rt,rb,seg)=>{const k=rt.toFixed(3)+'|'+rb.toFixed(3)+'|'+seg;return CYL[k]||(CYL[k]=new THREE.CylinderGeometry(rt,rb,1,seg,1,false))};
function parts(){const P=[],N=[],C=[],I=[],st=[],base=new THREE.Matrix4(),m=new THREE.Matrix4(),m2=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3(),col=new THREE.Color(),nm=new THREE.Matrix3();
 const add=(g,c,x,y,z,rx,ry,rz,sx,sy,sz)=>{e.set(rx||0,ry||0,rz||0);q.setFromEuler(e);v.set(x||0,y||0,z||0);s.set(sx,sy,sz);m.compose(v,q,s).premultiply(base);nm.getNormalMatrix(m);col.set(c);
  const p=g.attributes.position,n=g.attributes.normal,o=P.length/3;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(col.r,col.g,col.b)}
  const ix=g.index;if(ix)for(let i=0;i<ix.count;i++)I.push(ix.getX(i)+o);else for(let i=0;i<p.count;i++)I.push(o+i);R.n+=(ix?ix.count:p.count)/3};
 const R={n:0,
  box(w,h,d,c,x,y,z,rx,ry,rz){add(BOX,c,x,y,z,rx,ry,rz,w,h,d);return R},
  cyl(rt,rb,h,seg,c,x,y,z,rx,ry,rz){const mx=Math.max(rt,rb)||1;add(cylG(rt/mx,rb/mx,seg),c,x,y,z,rx,ry,rz,mx,h,mx);return R},
  at(x,y,z,rx,ry,rz){st.push(base.clone());e.set(rx||0,ry||0,rz||0);q.setFromEuler(e);v.set(x||0,y||0,z||0);s.set(1,1,1);m2.compose(v,q,s);base.multiply(m2);return R},
  pop(){base.copy(st.pop()||new THREE.Matrix4());return R},
  empty:()=>!I.length,
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
   g.setIndex(P.length/3>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1));g.computeBoundingSphere();return tg(g)},
  mesh(mat){return own(new THREE.Mesh(R.geo(),mat||CKIT.mat()))}};
 return R}
CKIT.parts=parts;
CKIT.mat=()=>tg(new THREE.MeshLambertMaterial({vertexColors:true}));
CKIT.glowMat=()=>tg(new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));

/* ---------- truss, PA, stage furniture ---------- */
CKIT.truss=(P,a,b,s,col,four)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);if(L<.01)return;col=col||'#8d939b';
 P.at(a[0],a[1],a[2],0,Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)));
 const h=s/2,t=s*.1,d=s*.05;for(const[y,z]of[[-h,-h],[-h,h],[h,-h],[h,h]])P.box(L,t,t,col,L/2,y,z);
 const n=Math.max(1,Math.round(L/s)),sg=L/n,dl=Math.hypot(sg,s),an=Math.atan2(s,sg);
 for(let i=0;i<n;i++){const cx=(i+.5)*sg,k=i%2?1:-1;for(const z of[-h,h])P.box(dl,d,d,col,cx,0,z,0,0,k*an);if(four)for(const y of[-h,h])P.box(dl,d,d,col,cx,y,0,0,k*an,0)}
 for(let i=0;i<=n;i+=4)P.box(t*.8,s,s,col,i*sg,0,0);P.pop()};
CKIT.lineArray=(P,n,x,y,z,ry,k)=>{k=k||1;P.at(x,y,z,0,ry||0,0);const hc=.38*k,dd=.72*k,wc=1.3*k;P.box(wc*1.06,.1*k,dd*1.1,'#2c2c30',0,0,-dd/2+.05*k);P.box(.04*k,3*k,.04*k,'#3a3a3e',-wc*.4,1.5*k,-dd/2);P.box(.04*k,3*k,.04*k,'#3a3a3e',wc*.4,1.5*k,-dd/2);
 let py=-.05*k,pz=0,ang=0;for(let i=0;i<n;i++){ang+=(.4+Math.pow(i/Math.max(1,n-1),2)*8.5)*Math.PI/180;const c=Math.cos(ang),s=Math.sin(ang);
  P.box(wc,hc*.97,dd,'#18181b',0,py-hc/2*c+dd/2*s,pz-hc/2*s-dd/2*c,ang,0,0);
  P.box(wc*.9,hc*.62,.02,'#303136',0,py-hc/2*c-.012*s,pz-hc/2*s+.012*c,ang,0,0);P.box(wc*.2,hc*.12,.025,'#56575c',-wc*.3,py-hc*.85*c,pz-hc*.85*s+.014,ang,0,0);
  py-=hc*c;pz-=hc*s}
 P.pop()};
CKIT.sub=(P,x,y,z,ry,k)=>{k=k||1;P.at(x,y,z,0,ry||0,0);P.box(1.16*k,.64*k,.9*k,'#161618',0,.32*k,0);for(const s of[-1,1])P.cyl(.22*k,.22*k,.03*k,8,'#2e2f33',s*.28*k,.32*k,.45*k,Math.PI/2);P.pop()};
CKIT.wedge=(P,x,y,z,ry,k)=>{k=k||1;P.at(x,y,z,0,ry||0,0);P.box(.72*k,.34*k,.5*k,'#18181a',0,.2*k,0,.5,0,0);P.box(.6*k,.2*k,.02*k,'#303136',0,.24*k,-.26*k+.11*k,.5,0,0);P.pop()};
CKIT.foh=(P,x,z,k)=>{k=k||1;P.at(x,0,z);const W=6*k,h=2.4*k,c='#8d939b';
 for(const sx of[-1,1])for(const sz of[-1,1])P.box(.12,h*2+2.4,.12,c,sx*W/2,(h*2+2.4)/2,sz*W/2);
 for(const y of[h,h*2]){P.box(W+.3,.18,W+.3,'#2a2a2e',0,y,0);for(const sz of[-1,1])P.box(W,.06,.06,c,0,y+1,sz*W/2);for(const sx of[-1,1])P.box(.06,.06,W,c,sx*W/2,y+1,0)}
 for(const sx of[-1,1])P.box(.06,Math.hypot(W,h)*.98,.06,c,sx*W/2,h/2,0,Math.atan2(W,h),0,0);
 P.box(W*.7,.9,1,'#1e1e22',0,h+.45,-.6);P.box(W*.66,.05,.8,'#3a3c44',0,h+.93,-.55);for(let i=0;i<16;i++)P.box(.08,.02,.4,'#7a7f88',-W*.3+i*W*.04,h+.97,-.6);
 P.box(.9,.6,.6,'#101014',W*.25,h*2+.3,0);P.box(.5,.5,.9,'#2a2a2e',-W*.2,h*2+.55,0);
 P.box(W+.8,.12,W+.8,'#141418',0,h*2+2.5,0);P.box(W+.9,.6,.1,'#141418',0,h*2+2.2,W/2+.4);P.pop()};

/* ---------- LED wall and beams ---------- */
CKIT.ledMat=(tex,cols,rows,px)=>{const m=tg(new THREE.MeshBasicMaterial({map:tex,fog:false})),py=Math.max(1,Math.round(px*rows/cols*((tex.image&&tex.image.width)?tex.image.height/tex.image.width*cols/rows:1)));
 m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
 vec2 ckP=vec2(${(+px).toFixed(1)},${(+py).toFixed(1)});vec2 ckQ=(floor(vUv*ckP)+.5)/ckP;vec4 texelColor=texture2D(map,ckQ);texelColor=mapTexelToLinear(texelColor);
 /* seams and the pixel grid fade out when they get smaller than a screen pixel (no moire stripes from far away) */
 vec2 ckMC=vec2(${(+cols).toFixed(1)},${(+rows).toFixed(1)});vec2 ckM=fract(vUv*ckMC);vec2 ckW=fwidth(vUv*ckMC);
 float ckSF=1.-smoothstep(.02,.06,max(ckW.x,ckW.y));
 float ckS=mix(1.,smoothstep(.0,ckW.x+.001,ckM.x-.012)*smoothstep(.0,ckW.x+.001,.988-ckM.x)*smoothstep(.0,ckW.y+.001,ckM.y-.02)*smoothstep(.0,ckW.y+.001,.98-ckM.y),ckSF);
 vec2 ckF=abs(fract(vUv*ckP)-.5);vec2 ckPW=fwidth(vUv*ckP);float ckPF=1.-smoothstep(.2,.45,max(ckPW.x,ckPW.y));float ckD=1.-.1*ckPF*smoothstep(.3,.5,max(ckF.x,ckF.y));
 diffuseColor*=texelColor;diffuseColor.rgb=diffuseColor.rgb*ckD*mix(.5,1.,ckS)+vec3(.012);`)};m.extensions={derivatives:true};
 m.customProgramCacheKey=()=>'ckled'+cols+'x'+rows+'p'+px;return m};
CKIT.beamGeo=(L,r0,r1)=>{const g=new THREE.CylinderGeometry(r1,r0,L,14,1,true);g.translate(0,L/2,0);return tg(g)};
CKIT.beamMat=col=>{const m=tg(new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(col||'#ffffff')},uI:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,
 vertexShader:'varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform vec3 uC;uniform float uI;varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){float a=vU.y;float f=pow(1.-a,1.7)*smoothstep(0.,.025,a);float ed=pow(abs(dot(normalize(vN),normalize(vV))),1.8);float k=uI*f*ed*.55;if(k<.002)discard;gl_FragColor=vec4(mix(uC,vec3(1.),.25*f)*k,1.);}'}));return m};
let GLOW=null;const glowTex=()=>{if(GLOW)return GLOW;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.75)');g.addColorStop(.45,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return GLOW=new THREE.CanvasTexture(c)};
CKIT.glowTex=glowTex;
const MHC={};/* fixture models per scale and hang, built once */
function mhGeo(k,sg){const key=k+'|'+sg;if(MHC[key])return MHC[key];
 const b=parts();b.box(.52*k,.2*k,.42*k,'#1d1d21',0,sg*.1*k,0);b.box(.2*k,.07*k,.02*k,'#3a72b8',.1*k,sg*.1*k,.215*k);b.box(.3*k,.03*k,.3*k,'#2c2c31',0,sg*.205*k,0);
 const y=parts();y.box(.5*k,.06*k,.18*k,'#26262a',0,sg*.03*k,0);for(const sx of[-1,1])y.box(.06*k,.44*k,.18*k,'#26262a',sx*.24*k,sg*.25*k,0);
 const h=parts();h.cyl(.17*k,.15*k,.46*k,8,'#1b1b1f',0,0,0);h.cyl(.15*k,.15*k,.03*k,8,'#0c0c0e',0,sg*.235*k,0);h.box(.4*k,.12*k,.12*k,'#222226',0,-sg*.12*k,0);
 const r=MHC[key]=[b.geo(),y.geo(),h.geo()];r.forEach(g=>g.userData.dsOwn=0);return r}
CKIT.movingHead=o=>{o=o||{};const k=o.k||1,hung=o.hung!==false,sg=hung?-1:1,mat=o.mat||CKIT.mat(),G=mhGeo(k,sg);
 const g=new THREE.Group(),yoke=new THREE.Group(),head=new THREE.Group();g.add(new THREE.Mesh(G[0],mat));yoke.position.y=sg*.2*k;g.add(yoke);yoke.add(new THREE.Mesh(G[1],mat));head.position.y=sg*.46*k;yoke.add(head);head.add(new THREE.Mesh(G[2],mat));
 const L=o.L||50,beam=own(new THREE.Mesh(o.geo||CKIT.beamGeo(L,.12*k,L*(o.r||.075)),CKIT.beamMat()));if(hung)beam.rotation.x=Math.PI;beam.position.y=sg*.24*k;beam.frustumCulled=false;head.add(beam);
 const fl=new THREE.Sprite(tg(new THREE.SpriteMaterial({map:glowTex(),color:'#ffffff',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false})));fl.position.y=sg*.27*k;fl.scale.set(1.1*k,1.1*k,1);head.add(fl);
 const f={g,yoke,head,beam,flare:fl,sg,hung,pan:0,tilt:.4,tp:0,tt:.4,I:0,Ic:0,col:new THREE.Color('#ffffff'),ct:new THREE.Color('#ffffff'),p0:o.p0||0,
  apply(dt,rate,snap){const r=Math.min(1,dt*rate);f.pan+=(f.tp-f.pan)*r;f.tilt+=(f.tt-f.tilt)*r;f.Ic+=(f.I-f.Ic)*(snap?1:Math.min(1,dt*10));f.col.lerp(f.ct,snap?1:Math.min(1,dt*8));
   yoke.rotation.y=f.pan;head.rotation.x=sg*f.tilt;const u=beam.material.uniforms;u.uI.value=f.Ic;u.uC.value.copy(f.col);beam.visible=f.Ic>.01;fl.visible=f.Ic>.01;fl.material.color.copy(f.col);fl.material.opacity=Math.min(1,f.Ic*1.2)}};
 return f};

/* ---------- a whole stage ---------- */
CKIT.rig=o=>{const club=o.kind=='club',g=new THREE.Group(),P=parts(),Gl=parts(),x=o.x||0,zc=o.z,w=o.w,d=o.d,h=o.h,zf=zc+d/2,zb=zc-d/2,H=o.H,R=rngOf(hsh('rig'+(o.seed||0)));
 const out={g,movers:[],led:null,imag:[],lx:{}},mat=CKIT.mat(),T='#8d939b',TS=club?.4:.9;
 /* deck: skirt, decking boards, front edge light */
 P.box(w,h,d,'#121216',x,h/2,zc);for(let i=0;i<Math.round(w/1.2);i++)P.box(1.16,.02,d-.1,i%2?'#26262d':'#2b2b33',x-w/2+.6+i*1.2,h+.005,zc);
 P.box(w+.1,.12,.12,'#3a3a40',x,h-.06,zf+.02);
 if(!club){
  /* towers, roof grid, roof cover */
  const tx=w/2+1.2,tz=[zf-.4,zb+.6];for(const sx of[-1,1])for(const z of tz)CKIT.truss(P,[x+sx*tx,0,z],[x+sx*tx,H+1,z],1.1,T,1);
  for(const z of[zf-.4,zc,zb+.6])CKIT.truss(P,[x-tx-1.2,H,z],[x+tx+1.2,H,z],TS,T);for(const sx of[-1,1])CKIT.truss(P,[x+sx*tx,H,zb+.6],[x+sx*tx,H,zf-.4],TS,T);
  for(const sx of[-1,1])for(const z of tz){P.box(2.2,.3,2.2,'#3a3a40',x+sx*tx,.15,z);P.box(.6,1.4,.5,'#202024',x+sx*tx,H+2.2,z)}
  P.at(x,H+3.1,zc).box(w+7,.3,d+4,'#1a1a1e',0,0,0,0,0,0).box(w+7.4,.9,.3,'#202026',0,-.3,d/2+2.1).box(w+7.4,.9,.3,'#202026',0,-.3,-d/2-2.1);for(let i=0;i<9;i++)P.box(.2,.4,d+4,'#26262c',-(w+7)/2+i*(w+7)/8,.3,0);P.pop();
  for(let i=0;i<10;i++){const cx=x-tx+i*tx*2/9;P.box(.04,2.6,.04,'#444',cx,H+1.9,zf-.4)}
  /* scaffold back wall with scrim */
  const bw=w+10,bh=H+4,bz=zb-1.1;P.box(bw,bh,.1,'#0b0b0e',x,bh/2,bz-.35);for(let i=0;i<=Math.round(bw/2.5);i++){const sx=x-bw/2+i*2.5;P.box(.08,bh,.08,'#5a5e66',sx,bh/2,bz)}
  for(let j=0;j<=Math.round(bh/2);j++)P.box(bw,.07,.07,'#5a5e66',x,j*2,bz);for(let i=0;i<Math.round(bw/2.5);i+=2)P.box(.05,Math.hypot(2.5,bh)*.99,.05,'#4a4e56',x-bw/2+i*2.5+1.25,bh/2,bz,0,0,Math.atan2(2.5,bh));
  for(let i=0;i<14;i++)Gl.box(.2,.2,.05,'#ff3a2a',x-bw/2+1+i*(bw-2)/13,bh-.4,bz+.1);
  /* LED wall on its frame, hung from the back truss */
  const lw=o.lw||w*.9,lh=lw*.375,ly=h+1.3+lh/2,lz=zb+.9;P.box(lw+.5,lh+.5,.35,'#16161a',x,ly,lz-.25);P.box(lw+.8,.35,.5,'#2a2a30',x,ly+lh/2+.4,lz-.25);for(const sx of[-.42,0,.42]){P.box(.05,H-ly-lh/2-.4,.05,'#3a3a40',x+sx*lw,(H+ly+lh/2+.4)/2,lz-.25)}
  out.led={w:lw,h:lh,x,y:ly,z:lz};
  /* PA wings: main hang and out-fill per side, on scaffold, with chain motors */
  for(const sx of[-1,1]){const px=x+sx*(w/2+4.2),pz=zf-.2;CKIT.lineArray(P,14,px,H-.6,pz,0,1.1);CKIT.lineArray(P,10,x+sx*(w/2+7.6),H-1.6,pz-.8,-sx*.45,1);
   P.box(3.4,.3,2.4,'#3a3a40',px,H+.15,pz-.6);CKIT.truss(P,[px-1.4,0,pz-1.6],[px-1.4,H,pz-1.6],.6,T);CKIT.truss(P,[px+1.4,0,pz-1.6],[px+1.4,H,pz-1.6],.6,T);
   for(let j=0;j<5;j++)P.box(3.2,.12,2.2,j%2?'#2a2a30':'#202026',px,1.6+j*3.2,pz-1.6,0,0,0)}
  /* IMAG screens on truss frames, angled to the crowd */
  for(const sx of[-1,1]){const ix=x+sx*(w/2+13.5),iz=zf-1,iw=12.4,ih=iw*9/16,iy=H-ih/2-.8,ry=-sx*.28;
   P.at(ix,0,iz,0,ry,0);P.box(iw+.7,ih+.7,.4,'#141418',0,iy,-.3);CKIT.truss(P,[-iw/2-.4,0,-.8],[-iw/2-.4,iy+ih/2+.6,-.8],.6,T);CKIT.truss(P,[iw/2+.4,0,-.8],[iw/2+.4,iy+ih/2+.6,-.8],.6,T);
   CKIT.truss(P,[-iw/2-.4,iy+ih/2+.6,-.8],[iw/2+.4,iy+ih/2+.6,-.8],.6,T);P.box(2.4,.3,2.4,'#3a3a40',-iw/2-.4,.15,-.8);P.box(2.4,.3,2.4,'#3a3a40',iw/2+.4,.15,-.8);P.pop();
   out.imag.push({x:ix,y:iy,z:iz+.12,w:iw,h:ih,ry})}
  /* ground stacked subs along the front, wedges on the deck */
  for(let sx=-w/2+.9;sx<=w/2-.9;sx+=1.22){if(Math.abs(sx)<2.4)continue;CKIT.sub(P,x+sx,0,zf+.6,0,1);CKIT.sub(P,x+sx,.64,zf+.6,0,1)}
  for(const sx of[-.32,-.12,.12,.32])CKIT.wedge(P,x+sx*w,h,zf-.5,Math.PI,1.1);
  /* pit barrier and catwalk barrier */
  const bzf=zf+3.3,sec=(a,b,ry)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.1)),an=Math.atan2(b[0]-a[0],b[1]-a[1])-Math.PI/2;for(let i=0;i<n;i++){const u=(i+.5)/n,cx=a[0]+(b[0]-a[0])*u,cz=a[1]+(b[1]-a[1])*u,l=L/n*.98;
   P.box(l,1.15,.06,'#9aa0a8',cx,.58,cz,0,an,0);P.box(l,.08,.12,'#c4c8ce',cx,1.17,cz,0,an,0);P.box(.08,1.2,.5,'#7a7e86',cx-Math.cos(an)*l/2,.6,cz+Math.sin(an)*l/2,0,an,0)}};
  const cg=o.cat?2.3:0;sec([x-w/2-3,bzf],[x-cg,bzf]);sec([x+cg,bzf],[x+w/2+3,bzf]);
  if(o.cat){const c=o.cat,R2=c.br+1.1,a0=Math.asin(cg/R2);sec([x-cg,bzf],[x-cg,c.bz-Math.cos(a0)*R2]);sec([x+cg,bzf],[x+cg,c.bz-Math.cos(a0)*R2]);
   const N=22;for(let i=0;i<N;i++){const t0=a0+i/N*(Math.PI*2-2*a0),t1=a0+(i+1)/N*(Math.PI*2-2*a0);sec([x+Math.sin(t0)*R2,c.bz-Math.cos(t0)*R2],[x+Math.sin(t1)*R2,c.bz-Math.cos(t1)*R2])}}
  P.box(w+6,.03,3.3,'#232327',x,.015,zf+1.65);out.lx={bz:bzf,tx};
  /* fixtures: hung on the front and mid truss, floor units upstage */
  const mk=(n,y,z,hung,x0,x1,grp)=>{for(let i=0;i<n;i++){const f=CKIT.movingHead({hung,k:1.2,L:hung?58:44,r:.07,mat});f.g.position.set(x0+(x1-x0)*(n>1?i/(n-1):.5),y,z);f.grp=grp;f.i=i;f.n=n;g.add(f.g);out.movers.push(f)}};
  mk(8,H-TS/2,zf-.4,1,x-w/2+1.5,x+w/2-1.5,'front');mk(6,H-TS/2,zc,1,x-w/2+3,x+w/2-3,'mid');mk(5,h,zb+1.9,0,x-w*.4,x+w*.4,'floor')}
 else{/* club: goal-post truss, small stacks, 2 movers on the front truss and 2 on the deck */
  const tx=w/2+.5;for(const sx of[-1,1]){CKIT.truss(P,[x+sx*tx,0,zf+.3],[x+sx*tx,H,zf+.3],.34,T);P.box(.8,.1,.8,'#3a3a40',x+sx*tx,.05,zf+.3)}
  CKIT.truss(P,[x-tx-.4,H,zf+.3],[x+tx+.4,H,zf+.3],.34,T);CKIT.truss(P,[x-tx,H,zb+.3],[x+tx,H,zb+.3],.34,T);
  for(const sx of[-1,1]){const px=x+sx*(w/2+1.4);CKIT.sub(P,px,0,zf-.2,0,.95);CKIT.sub(P,px,.61,zf-.2,0,.95);P.box(.62,1.05,.55,'#18181b',px,1.22+.53,zf-.25);P.box(.5,.7,.02,'#303136',px,1.8,zf+.04)}
  for(const sx of[-.3,.3])CKIT.wedge(P,x+sx*w,h,zf-.4,Math.PI,.9);
  const lw=o.lw||w*.8,lh=lw*.375,ly=h+.9+lh/2,lz=zb+.12;P.box(lw+.3,lh+.3,.2,'#16161a',x,ly,lz-.12);out.led={w:lw,h:lh,x,y:ly,z:lz};
  const mk=(sx,y,z,hung)=>{const f=CKIT.movingHead({hung,k:.75,L:hung?15:11,r:.08,mat});f.g.position.set(x+sx,y,z);f.grp=hung?'front':'floor';g.add(f.g);out.movers.push(f)};
  mk(-w*.3,H-.17,zf+.3,1);mk(w*.3,H-.17,zf+.3,1);let i=0;out.movers.forEach(f=>{f.i=i++%2;f.n=2});mk(-w*.36,h,zb+.8,0);mk(w*.36,h,zb+.8,0);out.movers.slice(2).forEach((f,j)=>{f.i=j;f.n=2})}
 const m=P.mesh(mat);g.add(m);if(!Gl.empty())g.add(Gl.mesh(CKIT.glowMat()));out.tris=P.n;
 if(o.ledTex&&out.led){const L=out.led,lm=own(new THREE.Mesh(new THREE.PlaneGeometry(L.w,L.h),CKIT.ledMat(o.ledTex,club?6:16,club?2:6,club?96:192)));lm.position.set(L.x,L.y,L.z);g.add(lm);out.led.mesh=lm}
 if(o.imagTex)out.imag.forEach(s=>{const im=own(new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),CKIT.ledMat(o.imagTex,8,5,256)));im.position.set(s.x,s.y,s.z);im.rotation.y=s.ry;g.add(im);s.mesh=im});
 return out};

/* ---------- light programme ---------- */
CKIT.palette=(neon,seed,slow)=>{const a=new THREE.Color(neon||'#ff4a9a'),hsl={};a.getHSL(hsl);const r=rngOf(seed||1),c1=new THREE.Color().setHSL(hsl.h,Math.max(.75,hsl.s),.55);
 const opts=slow?[.09,.1,.58,.62]:[hsl.h+.5,hsl.h+.42,hsl.h-.42,hsl.h+.11,.6,.08];let h2=opts[Math.floor(r()*opts.length)];h2=((h2%1)+1)%1;
 const c2=new THREE.Color().setHSL(h2,.9,slow?.6:.55);return{c:[c1,c2,new THREE.Color('#fff4e8')],seed}};
const FORM=[['intro',4,.45],['verse',16,.32],['pre',4,.58],['chorus',8,.92],['verse',16,.38],['pre',4,.62],['chorus',8,.96],['bridge',8,.5],['chorus',16,1]];
CKIT.section=sb=>{const bar=Math.floor(Math.max(0,sb)/4);let b=bar,i=0;for(;;i++){const f=FORM[i<FORM.length?i:3+((i-3)%6)];if(b<f[1])return{sec:f[0],e:f[2],drop:f[0]=='chorus'&&b==0,bar,inBar:b};b-=f[1]}};
const spr=(i,n)=>n>1?i/(n-1)*2-1:0;
const CUES={
 off:(f)=>({p:f.p0,t:f.hung?.25:.1,I:0,c:2}),
 fan:(f,i,n,b,e)=>({p:spr(i,n)*.75,t:f.hung?.85:.38,I:.5+.25*e,c:i%2}),
 sweep:(f,i,n,b,e)=>({p:Math.sin(b*Math.PI/8+i*.55)*.6,t:(f.hung?.7:.3)+.18*Math.sin(b*Math.PI/16+i),I:.32+.2*e,c:0}),
 chase:(f,i,n,b,e)=>({p:spr(i,n)*.65,t:f.hung?.95:.45,I:(((Math.floor(b*2)%n)+n)%n==i?1:.1),c:1,fast:1}),
 bally:(f,i,n,b,e)=>({p:Math.sin(b*Math.PI/2+i*1.7)*.85,t:(f.hung?.85:.35)+.3*Math.sin(b*Math.PI*.35+i*2.3),I:.85,c:i%3==0?2:i%2,fast:1}),
 crowd:(f,i,n,b,e)=>({p:spr(i,n)*1.05,t:f.hung?1.2:.75,I:.75,c:2}),
 strobe:(f,i,n,b)=>({p:spr(i,n)*.5,t:f.hung?.6:.2,I:(b*4%1)<.3?1:0,c:2,snap:1}),
 ripple:(f,i,n,b,e)=>{const w=Math.max(0,Math.sin(b*Math.PI*.5-i*.7));return{p:spr(i,n)*.8,t:(f.hung?.8:.3)+.25*w,I:.25+.65*w,c:0}},
 house:(f,i,n)=>({p:spr(i,n)*.9,t:f.hung?1.15:.7,I:.18,c:2})};
CKIT.CUES=CUES;
CKIT.lights=(movers,o)=>{o=o||{};const L={movers,pal:CKIT.palette(o.neon,1),cue:'off',bar:-1,seed:1,master:0,
 newSong(seed,neon,slow){L.seed=seed;L.pal=CKIT.palette(neon||o.neon,seed,slow);L.bar=-1},
 pick(ctx){const r=rngOf(hsh(L.seed+'|'+Math.floor(ctx.bar/4)+ctx.sec));const sec=ctx.sec;
  if(ctx.drop)return'strobe';if(ctx.slow)return['sweep','fan','ripple'][Math.floor(r()*3)];
  const pool=sec=='chorus'?(ctx.energy>.7?['bally','chase','crowd','bally']:['chase','fan','ripple']):sec=='pre'?['chase','ripple']:sec=='bridge'?['fan','ripple']:sec=='intro'?['fan','sweep']:['sweep','sweep','fan','ripple'];
  return pool[Math.floor(r()*pool.length)]},
 tick(dt,ctx){const st=ctx.state;let cue;
  if(st=='song'){if(ctx.bar!==L.bar){L.bar=ctx.bar;L.cue=L.pick(ctx)}cue=L.cue}else cue=st=='talk'||st=='encq'?'house':'off';
  const target=st=='song'?1:st=='talk'||st=='encq'?.8:0;L.master+=(target-L.master)*Math.min(1,dt*(target>L.master?3:1.6));
  const C=CUES[cue]||CUES.off,G={};movers.forEach(f=>{(G[f.grp]=G[f.grp]||[]).push(f)});
  Object.keys(G).forEach(k=>{const A=G[k];A.forEach((f,i)=>{const q=C(f,i,A.length,ctx.beat,ctx.energy||0);f.tp=q.p;f.tt=q.t;f.I=q.I*L.master*(ctx.dim==null?1:ctx.dim);f.ct.copy(L.pal.c[q.c]);
   f.apply(dt,q.fast?7:cue=='strobe'?9:1.4+ctx.energy*1.5,q.snap)})});L.cueNow=cue}};
 return L};

/* ---------- the band ---------- */
const OUT={drum:{skin:2,eyes:0,mouth:1,hair:1,hc:0,top:0,tc:6,tc_custom:'#151518',pc:4,pc_custom:'#1b1b1f',body:.6,hgt:.5,sh:0},
 gtr:{skin:0,eyes:2,mouth:1,hair:6,hc:1,top:0,tc:5,tc_custom:'#e8e5de',pc:4,pc_custom:'#17171b',jk:7,jks:0,body:.2,hgt:.62,sh:0,strap:1},
 bass:{skin:4,eyes:0,mouth:1,hair:8,hc:0,top:3,tc:6,tc_custom:'#2a2e36',pc:5,pc_custom:'#3a5578',body:.45,hgt:.72,sh:1,strap:1},
 keys:{skin:1,eyes:1,mouth:1,hair:5,hc:3,top:2,tc:0,tc_custom:'#6a2a36',pc:1,pc_custom:'#232327',body:.3,hgt:.45,sh:0}};
function guitar(bass,col,mat){const P=parts(),bw=bass?.44:.38,bh=bass?.32:.29,nk=bass?.86:.66,fb=bass?'#2a1a12':'#3a2418',mp='#d6b07a';
 P.box(bw,bh,.075,col,0,0,0).box(bw*.62,bh*.7,.075,col,bw*.45,0,0).box(bw*.55,bh*.86,.075,col,bw*.68,.01,0).box(bw*.28,bh*.22,.075,col,bw*.98,bh*.3,0).box(bw*.2,bh*.2,.075,col,bw*.92,-bh*.28,0);
 P.box(bw*.62,bh*.5,.012,bass?'#6a3a22':'#f2f0ea',bw*.15,-bh*.12,.042);for(let i=0;i<(bass?2:3);i++)P.box(.035,bh*.38,.016,'#111',-bw*.12+i*.08,.01,.046);P.box(.05,bh*.42,.02,'#a8acb2',-bw*.34,0,.045);
 P.box(nk,.058,.045,mp,bw*.75+nk/2,0,.02).box(nk*.97,.06,.012,fb,bw*.75+nk/2,0,.046);for(let i=1;i<9;i++)P.box(.008,.062,.014,'#c8c8c8',bw*.75+nk*i/10,0,.05);
 P.box(.17,.085,.04,bass?col:mp,bw*.75+nk+.08,.015,.01,0,0,-.18);for(let i=0;i<(bass?4:6);i++)P.box(.022,.022,.05,'#c0c4ca',bw*.75+nk+.03+(i%3)*.05,(i<3?1:-1)*.055,.0);
 return P.mesh(mat)}
function drumKit(mat,shell){const P=parts(),hw='#9aa0a6',hd='#e6e2d6',cy='#c9a24a',k=new THREE.Group();shell=shell||'#7a1820';
 P.cyl(.2,.22,.52,10,'#1a1a1e',0,.26,0).cyl(.24,.24,.06,10,'#2a2a2e',0,.55,0);/* throne */
 P.cyl(.3,.3,.42,12,shell,0,.32,.82,Math.PI/2).cyl(.31,.31,.03,12,'#d8d4c8',0,.32,1.04,Math.PI/2).cyl(.16,.16,.035,12,'#141414',0,.32,1.06,Math.PI/2).cyl(.31,.31,.03,12,'#c8c8c8',0,.32,.6,Math.PI/2);
 P.box(.06,.06,.16,hw,-.2,.06,1.0).box(.06,.06,.16,hw,.2,.06,1.0);P.box(.1,.03,.24,'#333',-.12,.04,.5);
 P.cyl(.19,.19,.14,12,shell,.22,.66,.42).cyl(.19,.19,.012,12,hd,.22,.735,.42);P.box(.02,.6,.02,hw,.22,.3,.42);
 P.at(-.15,.86,.72,-.35).cyl(.13,.13,.16,10,shell,0,0,0).cyl(.13,.13,.012,10,hd,0,.08,0).pop();P.at(.15,.88,.72,-.35).cyl(.15,.15,.18,10,shell,0,0,0).cyl(.15,.15,.012,10,hd,0,.09,0).pop();
 P.cyl(.21,.21,.36,12,shell,-.52,.48,.36).cyl(.21,.21,.012,12,hd,-.52,.665,.36);for(const a of[0,2.1,4.2])P.box(.025,.34,.025,hw,-.52+Math.cos(a)*.2,.15,.36+Math.sin(a)*.2);
 P.box(.025,.95,.025,hw,.55,.47,.42).cyl(.17,.17,.012,12,cy,.55,.96,.42).cyl(.17,.17,.012,12,cy,.55,.985,.42);for(const a of[0,2.1,4.2])P.box(.02,.3,.02,hw,.55+Math.cos(a)*.13,.12,.42+Math.sin(a)*.13,0,0,0);
 P.box(.025,1.1,.025,hw,-.72,.55,.72);P.box(.025,1.25,.025,hw,.52,.62,.9);
 P.box(.9,.04,.05,'#202024',0,.03,1.2).box(.03,.03,.03,'#ffcc66',.3,.05,1.23);
 k.add(P.mesh(mat));
 const mk=(r,x,y,z,rx,rz)=>{const c=parts();c.cyl(r,r*.1,.025,14,cy,0,0,0).cyl(.03,.03,.04,6,'#b08a30',0,.02,0);const m=c.mesh(mat);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.userData.r0=[rx,rz];k.add(m);return m};
 k.userData.ride=mk(.27,-.72,1.12,.72,.25,.18);k.userData.crash=mk(.23,.52,1.27,.9,.35,-.2);
 return k}
CKIT.band=(role,o)=>{o=o||{};const cfg=Object.assign({},OUT[role]||OUT.gtr,o.cfg||{}),mat=o.mat||CKIT.mat(),r=rngOf(hsh(role+(o.seed||0)));if(o.seed)cfg.hair=[1,2,5,6,8,11][Math.floor(r()*6)];
 const ch=buildChar(cfg),g=ch.g,hd=g.userData.head,B={o:ch,g,role,kit:null,ry:0,y:0,ph:r()*6,chord:.2,crashT:9,lb:-1};
 if(role=='gtr'||role=='bass'){const gi=guitar(role=='bass',role=='bass'?'#1c1c20':(o.col||'#a8262a'),mat);gi.position.set(-.08,.66,.25);gi.rotation.set(0,0,.42);g.add(gi);B.inst=gi;ch.legs[0].rotation.z=-.06;ch.legs[1].rotation.z=.06}
 if(role=='keys'){const P=parts();P.box(1.34,.1,.42,'#141416',0,.96,.52).box(1.24,.025,.17,'#ecebe6',0,1.02,.6);for(let i=0;i<25;i++)if([1,3,6,8,10].includes(i%12)||[13,15,18,20,22].includes(i))P.box(.026,.03,.1,'#111',-.6+i*.05,1.04,.57);
  P.at(0,1.2,.64,-.45).box(1.1,.08,.32,'#1c1c20',0,0,0).box(1.0,.02,.12,'#ecebe6',0,.05,.06).box(.3,.03,.08,'#3a72b8',-.3,.05,-.08).pop();
  for(const s of[-1,1])P.box(.05,1.25,.05,'#7a7e86',s*.42,.47,.52,0,0,s*.55);P.box(.05,1.25,.05,'#7a7e86',0,.6,.85,-.5,0,0).box(.9,.03,.05,'#7a7e86',0,.92,.5);
  const kb=P.mesh(mat);g.add(kb);B.inst=kb}
 if(role=='drum'){B.kit=drumKit(mat,o.shell);[0,1].forEach(i=>{const s=parts();s.box(.035,.035,.44,'#e2c89a',0,-.48,.18);const m=s.mesh(mat);m.rotation.x=-.25;ch.arms[i].add(m)})}
 B.place=(x,y,z,ry)=>{B.ry=ry||0;B.y=y;g.position.set(x,y+(role=='drum'?.06:0),z);g.rotation.y=B.ry;if(B.kit){B.kit.position.set(x,y,z);B.kit.rotation.y=B.ry}};
 B.tick=(dt,t,b,e,play)=>{const a=ch.arms,l=ch.legs,E=play?e:.15;
  if(role=='drum'){l[0].rotation.x=-1.2;l[1].rotation.x=-1.25;l[1].rotation.z=.15;l[0].rotation.z=-.12;
   const bar=Math.floor(b/4),bp=((b%4)+4)%4,crash=play&&bp<.55&&(e>.62||bar%4==0)&&Math.floor(b)!==B.lb;if(crash){B.lb=Math.floor(b);B.crashT=0}B.crashT+=dt;
   const p8=((b*2)%1+1)%1,ps=(((b-1)%2)+2)%2/2,lift=play?.55*Math.pow(Math.sin(ps*Math.PI),.7):.05,hat=play?.32*Math.pow(Math.sin(p8*Math.PI),.8):.04;
   if(B.crashT<.35){a[0].rotation.set(-1.55+B.crashT,0,-.45)}else a[0].rotation.set(-.95-hat,0,-.1);a[1].rotation.set(-.85-lift,0,.32);
   const kp=play?Math.max(0,1-(((b%2)+2)%2)*5)+(e>.72?Math.max(0,1-((((b-1.5)%2)+2)%2)*5):0):0;l[0].rotation.x=-1.2+.2*kp;
   const cr=B.kit.userData.crash,r0=cr.userData.r0,w=Math.exp(-B.crashT*3.5)*.18*Math.sin(B.crashT*28);cr.rotation.x=r0[0]+w;cr.rotation.z=r0[1]+w*.5;
   if(hd)hd.rotation.x=.12+(play?.14*Math.pow(Math.abs(Math.cos(Math.PI*b)),6):0);g.rotation.z=0;return}
  if(role=='keys'){const p=b*2;a[0].rotation.set(-1.22+(play?.07*Math.max(0,Math.sin(p*Math.PI)):0),0,.12+.08*Math.sin(b*Math.PI/4));a[1].rotation.set(-1.22+(play?.07*Math.max(0,Math.sin(p*Math.PI+1.6)):0),0,-.12+.06*Math.sin(b*Math.PI/3+1));
   if(hd)hd.rotation.x=.18+(play?.1*Math.pow(Math.abs(Math.cos(Math.PI*b)),4):0);g.rotation.z=.03*Math.sin(b*Math.PI/4);return}
  /* guitar and bass: strum hand on the subdivision, fretting hand slides between chord shapes per bar */
  const sub=role=='bass'?(e>.7?2:1):(e>.72?4:2),ph=((b*sub)%1+1)%1,st=play?(role=='bass'?.12:.22)*Math.sin(ph*Math.PI*2):0;
  a[0].rotation.set(-.55+st,0,.62);const cs=[.1,.22,.16,.3][hsh('c'+Math.floor(b/4)+role)%4];B.chord+=(cs-B.chord)*Math.min(1,dt*9);a[1].rotation.set(-1.02,0,B.chord+(play?.02*Math.sin(b*Math.PI*2):0));
  if(hd)hd.rotation.x=.08+(play?(e>.75?.24:.12)*Math.pow(Math.abs(Math.cos(Math.PI*b)),4):0);
  g.rotation.z=.045*Math.sin(b*Math.PI/4+B.ph)+(play&&e>.8?.03*Math.sin(b*Math.PI):0)};
 return B};

/* ---------- crowd ---------- */
const TOPS=['#141416','#141416','#18181b','#1d1f24','#26272c','#101012','#e9e7e2','#dedad2','#8a8f96','#33415a','#4a4f3a','#5a2a2e','#2a3550','#3b3b40','#141416','#1b1b1e'],PANTS=['#2f4a6e','#3d5a80','#283a56','#18181c','#222226','#18181c','#1e1e22','#5a4a38'],
 SKINS=['#fddcc0','#f2c09a','#d99a6c','#b57248','#8a5230','#5b3420'],HAIRS=['#141416','#141416','#18171a','#1b1b1f','#211a15','#2a1c14','#33241a','#4a2c1a','#6e4a2a','#a07a44','#5e5e62','#141416'];
/* one low-poly concert-goer in the game's NPC proportions. lod 0 (front rows) about 84 triangles, 1 about 50, 2 (stands, far: body and head, no arms) 18.
   Vertex colour says which part: r shirt, g trousers, b skin, black hair, r+g eyes; the colours themselves come per person. */
const FGEO={};
function figGeo(lod){if(FGEO[lod])return FGEO[lod];const P=[],N=[],C=[],A=[],V=[],I=[];
 const FACES=[[[1,0,0],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]];
 const box=(w,h,d,c,x,y,z,arm,pv,only,top,skip)=>{FACES.forEach(([n,q],fi)=>{if(only!=null&&fi!==only)return;if(skip&&skip.includes(fi))return;const cc=fi==2&&top?top:c,o=P.length/3;q.forEach(([a,b,e])=>{P.push(x+a*w/2,y+b*h/2,z+e*d/2);N.push(n[0],n[1],n[2]);C.push(cc[0],cc[1],cc[2]);A.push(arm||0);V.push(pv?pv[0]:0,pv?pv[1]:0,pv?pv[2]:0)});I.push(o,o+1,o+2,o,o+2,o+3)})};
 const SH=[1,0,0],PA=[0,1,0],SK=[0,0,1],HA=[0,0,0],EY=[1,1,0],w=.56,d=.36;
 if(lod==2){box(w,1.1,d,SH,0,.55,0,0,0,null,null,[2]);box(.5,.56,.5,SK,0,1.38,0,0,0,null,HA);
  /* v57: stands fans get arms (6 triangles each: outer side, front and top only) so they wave and pump like the front rows */
  [-1,1].forEach((sg,i)=>{const px=sg*(w/2+.07);box(.14,.62,.18,SH,px,.76,0,i+1,[px,1.07,0],null,null,[sg<0?0:1,4])})}
 else{
  if(lod==1)box(.5,.5,.3,PA,0,.25,0,0,0,null,null,[2]);else{box(.23,.5,.3,PA,-.14,.25,0,0,0,null,null,[2]);box(.23,.5,.3,PA,.14,.25,0,0,0,null,null,[2])}
  box(w,.6,d,SH,0,.8,0);box(.5,.5,.5,SK,0,1.36,0,0,0,null,lod==1?HA:null);
  if(lod==0){box(.54,.14,.54,HA,0,1.67,0);box(.07,.08,.02,EY,-.12,1.4,.255,0,0,3);box(.07,.08,.02,EY,.12,1.4,.255,0,0,3)}
  [-1,1].forEach((s,i)=>{const px=s*(w/2+.09),pv=[px,1.08,0];if(lod==1)box(.16,.5,.2,SH,px,.83,0,i+1,pv,null,null,[2]);else{box(.17,.28,.21,SH,px,.94,0,i+1,pv);box(.15,.22,.19,SK,px,.69,0,i+1,pv)}})}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 g.setAttribute('aArm',new THREE.Float32BufferAttribute(A,1));g.setAttribute('aPiv',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);return FGEO[lod]=g}
/* unlit, with the light baked per face (tops brightest, sides darker) times uLit: a stadium crowd is thousands of people and lit materials loop over every light per vertex */
CKIT.crowdMat=u=>{const m=tg(new THREE.MeshBasicMaterial({vertexColors:true}));if(!u.uLit)u.uLit={value:1};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader=sh.vertexShader.replace('void main() {','attribute float aArm;attribute vec3 aPiv;attribute vec2 aPA;attribute vec2 aGF;attribute vec4 aC1;attribute vec4 aC2;attribute vec4 aC3;uniform float uT,uAmp,uRate,uHype,uWave,uBeat,uSlow,uLit;\nvoid main() {')
   .replace('#include <color_vertex>',`#ifdef USE_COLOR
 vec3 cc=color.rgb;vColor=(cc.r>.5&&cc.g>.5)?vec3(.05):aC1.rgb*cc.r+aC2.rgb*cc.g+aC3.rgb*cc.b+vec3(aC1.a,aC2.a,aC3.a)*max(0.,1.-cc.r-cc.g-cc.b);
 vColor*=uLit*(normal.y>.5?1.:normal.z>.5?.86:normal.z<-.5?.7:.62);
#endif
#ifdef USE_INSTANCING_COLOR
 vColor.xyz*=instanceColor.xyz;
#endif`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 float ph=aPA.x,grp=aGF.x,fr=aGF.y,b=uBeat+ph*.22-.11,wv=0.;
 if(uWave>0.)wv=uWave*max(0.,1.-abs(mod(aPA.y-uT*1.4+3.1416,6.2832)-3.1416)*2.2);
 float hy=clamp(uHype+fr*.3,0.,1.),bt=abs(sin(3.14159*b)),hit=pow(1.-bt,3.);
 float ax=-.08,az=0.,lift=0.;
 if(grp<.5){ax=-.06;}
 else if(grp<1.5){ax=mix(-.1,-2.5,step(.55,uSlow)*step(ph,.6))+.12*sin(b*1.5708+ph*9.);transformed.x+=sin(b*1.5708*(1.-.5*uSlow)+ph*6.)*(.09+.1*uSlow)*transformed.y*.6;}
 else if(grp<2.5){float up=step(.6,hy);ax=mix(-.25,-2.65,up)+.2*sin(b*6.2832+ph*3.);lift=up*uAmp*1.25*bt+(1.-up)*.05*bt;}
 else if(grp<3.5){float up=step(.38,hy);ax=mix(-.2,-2.85,up);az=up*.34*hit;lift=.03*bt;}
 else{float up=step(.45,hy);ax=(aArm<1.5)?mix(-.15,-(1.75+.95*hit),up):-.2;lift=.04*bt*up;}
 if(aArm>.5){float sd=aArm>1.5?1.:-1.;float a=ax-wv*2.;vec3 d=transformed-aPiv;float cs=cos(a),sn=sin(a);d=vec3(d.x,d.y*cs-d.z*sn,d.y*sn+d.z*cs);float zz=sd*az;float c2=cos(zz),s2=sin(zz);d=vec3(d.x*c2-d.y*s2,d.x*s2+d.y*c2,d.z);transformed=aPiv+d;}
 transformed.y+=lift+wv*.7;
#endif`)};
 m.customProgramCacheKey=()=>'ckcrowd3';return m};
CKIT.crowd=(spots,o)=>{o=o||{};const mat=CKIT.crowdMat(o.uniforms),grp=new THREE.Group(),out=[],TS=o.tile||40,r=rngOf(o.seed||7),tiles={},col=new THREE.Color(),hc=new THREE.Color(),neon=o.neon||'#ff4a9a',acc=o.acc||'#3a6ae8',TP=o.tops||TOPS;
 spots.forEach(p=>{const k=Math.floor(p.x/TS)+','+Math.floor(p.z/TS)+','+Math.floor((p.y||0)/12)+'|'+(p.lod!=null?p.lod:p.lite?2:0);(tiles[k]=tiles[k]||[]).push(p)});
 const M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),s=new THREE.Vector3();
 Object.keys(tiles).forEach(k=>{const L=tiles[k],src=figGeo(L[0].lod!=null?L[0].lod:L[0].lite?2:0),g=new THREE.BufferGeometry();for(const a in src.attributes)g.setAttribute(a,src.attributes[a]);g.setIndex(src.index);
  let cx=0,cy=0,cz=0;L.forEach(p=>{cx+=p.x;cy+=p.y||0;cz+=p.z});cx/=L.length;cy/=L.length;cz/=L.length;let rad=0;L.forEach(p=>{rad=Math.max(rad,Math.hypot(p.x-cx,(p.y||0)-cy,p.z-cz))});g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,cy+1,cz),rad+2.6);g.userData.dsOwn=1;
  const n=L.length,im=new THREE.InstancedMesh(g,mat,n);im.instanceMatrix.setUsage(THREE.StaticDrawUsage);const pa=new Float32Array(n*2),gf=new Float32Array(n*2),c1=new Float32Array(n*4),c2=new Float32Array(n*4),c3=new Float32Array(n*4);
  L.forEach((p,i)=>{q.setFromAxisAngle(Y,(p.r||0)+(r()-.5)*.45);v.set(p.x,p.y||0,p.z);const hh=.9+r()*.2,ww=.9+r()*.2;s.set(ww,hh,ww);M.compose(v,q,s);im.setMatrixAt(i,M);const bb=.88+r()*.16;col.setRGB(bb,bb,bb);im.setColorAt(i,col);
   const d=Math.sin(p.x*12.9898+p.z*78.233)*43758.5453;pa[i*2]=d-Math.floor(d);pa[i*2+1]=Math.atan2(p.z,p.x);
   const fr=p.front||0,u=r(),W=(p.y||0)>.5?[.3,.65,.72,.87]:fr>.45?[.04,.18,.6,.75]:[.14,.46,.66,.8];gf[i*2]=u<W[0]?0:u<W[1]?1:u<W[2]?2:u<W[3]?3:4;gf[i*2+1]=fr;
   const m=r();col.set(m<.08?neon:m<.12?acc:TP[Math.floor(r()*TP.length)]);c1.set([col.r,col.g,col.b],i*4);col.set(PANTS[Math.floor(r()*PANTS.length)]);c2.set([col.r,col.g,col.b],i*4);col.set(SKINS[Math.floor(r()*SKINS.length)]);c3.set([col.r,col.g,col.b],i*4);
   hc.set(HAIRS[Math.floor(r()*HAIRS.length)]);c1[i*4+3]=hc.r;c2[i*4+3]=hc.g;c3[i*4+3]=hc.b});
  g.setAttribute('aPA',new THREE.InstancedBufferAttribute(pa,2));g.setAttribute('aGF',new THREE.InstancedBufferAttribute(gf,2));g.setAttribute('aC1',new THREE.InstancedBufferAttribute(c1,4));g.setAttribute('aC2',new THREE.InstancedBufferAttribute(c2,4));g.setAttribute('aC3',new THREE.InstancedBufferAttribute(c3,4));
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=true;/* r128 InstancedMesh defaults to false; the tile's own bounding sphere is set above */im.userData.dsOwn=1;grp.add(im);out.push({im,L})});
 return{g:grp,mat,tiles:out}};
const FIG={};
CKIT.figures=list=>{const grp=new THREE.Group(),by={};list.forEach(p=>{const k=JSON.stringify(p.cfg);(by[k]=by[k]||[]).push(p)});
 Object.keys(by).forEach(k=>{const L=by[k];let geo=FIG[k];if(!geo&&window.FW_NPCX&&FW_NPCX.flat){try{geo=FIG[k]=FW_NPCX.flat(L[0].cfg)}catch(e){}}
  if(geo){const im=new THREE.InstancedMesh(geo,CKIT.mat(),L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),one=new THREE.Vector3(1,1,1),v=new THREE.Vector3();L.forEach((p,i)=>{q.setFromAxisAngle(Y,p.r||0);v.set(p.x,p.y||0,p.z);M.compose(v,q,one);im.setMatrixAt(i,M)});im.userData.dsOwn=1;im.frustumCulled=false;grp.add(im)}
  else L.forEach(p=>{try{const c=buildChar(p.cfg);c.g.position.set(p.x,p.y||0,p.z);c.g.rotation.y=p.r||0;grp.add(c.g)}catch(e){}})});
 return grp};

/* ---------- IMAG: a live low-res camera for the side screens ---------- */
CKIT.imag=o=>{o=o||{};const rt=new THREE.WebGLRenderTarget(o.w||256,o.h||144,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});try{rt.texture.encoding=renderer.outputEncoding}catch(e){}
 const I={rt,tex:rt.texture,cam:new THREE.PerspectiveCamera(18,(o.w||256)/(o.h||144),.3,260),meshes:[],n:0,
  render(sc){const r=typeof renderer!='undefined'?renderer:null;if(!r)return;const prev=r.getRenderTarget(),sm=r.shadowMap,au=sm.autoUpdate,nu=sm.needsUpdate;sm.autoUpdate=false;sm.needsUpdate=false;I.meshes.forEach(m=>m.visible=false);
   try{r.setRenderTarget(rt);r.render(sc,I.cam)}finally{r.setRenderTarget(prev);sm.autoUpdate=au;sm.needsUpdate=nu;I.meshes.forEach(m=>m.visible=true)}I.n++},
  dispose(){rt.dispose()}};
 return I};

/* ---------- the camera director ---------- */
CKIT.director=(cam,shots,o)=>{o=o||{};const V=new THREE.Vector3(),L=new THREE.Vector3(),O=o.origin||[0,0,0];
 const D={cam,shots,cur:null,prev:null,feel:'',el:0,dur:1,cutAt:-1,hold:0,n:0,log:[],
  force(name,hold){if(!shots[name])return false;D.cutTo(name,D.ctx,hold==null?8:hold);return true},
  cutTo(name,c,hold){D.prev=D.cur;D.cur=name;D.feel=shots[name].feel||'mid';D.el=0;D.n++;D.hold=hold||0;D.log.push(name);if(D.log.length>40)D.log.shift();
   const e=c?c.energy:.5,slow=c&&c.slow,mb=shots[name].maxBars||99,bars=Math.min(mb,slow||e<.4?4+Math.floor(Math.random()*5):e>.75?1+Math.floor(Math.random()*2):2+Math.floor(Math.random()*3)),b=c?c.beat:0;
   D.cutAt=(Math.floor(b/4+.02)+bars)*4;D.dur=Math.max(1,(D.cutAt-b)*60/((c&&c.bpm)||120),D.hold)},
  pick(c){const names=Object.keys(shots).filter(n=>n!=D.cur&&!shots[n].manual&&(!shots[n].ok||shots[n].ok(c)));if(!names.length)return D.cur||Object.keys(shots)[0];
   const w=names.map(n=>{const s=shots[n],f=s.feel||'mid';let k=s.w||1;if(n==D.prev)k*=.35;if(D.feel&&f!=D.feel)k*=f=='mid'||D.feel=='mid'?1.6:3;else if(D.feel)k*=.5;return k});
   let t=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<names.length;i++){t-=w[i];if(t<=0)return names[i]}return names[names.length-1]},
  tick(dt,c){D.ctx=c;D.hold-=dt;if(!D.cur||(D.hold<=0&&c.beat>=D.cutAt)||(c.beat<D.cutAt-64))D.cutTo(D.pick(c),c,0);
   D.el+=dt;const u=cl(D.el/D.dur,0,1),s=shots[D.cur];c.u=u;s.pos(c,u,V);s.tgt(c,u,L);
   if(s.hand){const t=c.t,k=s.hand;V.x+=(Math.sin(t*1.3)*.05+Math.sin(t*2.9+1)*.025)*k;V.y+=(Math.sin(t*1.7+2)*.04+Math.sin(t*3.3)*.015)*k;L.x+=Math.sin(t*1.1+.5)*.06*k;L.y+=Math.sin(t*1.9+1.2)*.05*k}
   cam.position.set(O[0]+V.x,O[1]+V.y,O[2]+V.z);cam.lookAt(O[0]+L.x,O[1]+L.y,O[2]+L.z);const fv=typeof s.fov=='function'?s.fov(c,u):s.fov||45;if(cam.fov!==fv||cam.aspect!==innerWidth/innerHeight){cam.fov=fv;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}}};
 return D};
CKIT.ease=ease;
/* CKIT.perform(o, st, f): the lead singer's moves (you, or a featured artist). o {g, arms, legs} from buildChar (arms[mic] holds the
   mic), st a plain object kept by the caller, f {dt, beat (quarter notes, continuous), e (energy 0-1), sec ('verse'|'chorus'|...),
   y (floor height), mic (0|1, which arm), talk, seed}. Everything is locked to the song's beat and eased (no metronome swinging):
   a knee bounce on every beat, the mic to the mouth, a slow turn between the two halves of the crowd, and the free arm picks
   one gesture per bar from what the section calls for (rest, point at the crowd, fist pump on the beat, wave over the head,
   open arm to the side), holding it for the bar and blending into the next. */
const GEST={rest:[-.25,0],point:[-1.55,.12],pump:[-2.75,.05],wave:[-2.85,.25],open:[-1.25,1.05],chest:[-1.1,-.55]};
CKIT.perform=(o,st,f)=>{if(!o||!o.arms)return;if(f.walk){/* the walk cycle (188) owns the limbs: just let the side gestures fall back */o.arms.forEach(a=>a.rotation.z*=.8);o.g.rotation.x=o.g.rotation.z=0;st.bar=null;return}const dt=Math.min(.1,f.dt||.016),b=f.beat||0,e=f.e==null?.5:f.e,ph=((b%1)+1)%1,bar=Math.floor(b/4),mic=f.mic==null?1:f.mic,fr=1-mic,k=Math.min(1,dt*9),sd=f.seed||0;
 if(st.bar!==bar){st.bar=bar;const r=((Math.sin((bar+sd)*12.9898)*43758.5453)%1+1)%1,ch=f.sec=='chorus'||f.sec=='outro';
  const L=f.talk?['open','point','wave','chest']:ch&&e>.6?['pump','wave','point','pump','open']:e>.45?['point','rest','open','chest','pump']:['rest','rest','chest','open'];
  st.g=L[Math.floor(r*L.length)];if(r>.82)st.turn=(r>.91?1:-1)*.42*(.5+e)}
 const G=GEST[st.g||'rest'],pulse=Math.pow(1-ph,3);
 let ax=G[0],az=G[1];if(st.g=='pump')ax+=-.35+pulse*.45;else if(st.g=='wave')az+=Math.sin(b*Math.PI/2)*.45;else if(st.g=='rest')ax+=Math.sin(b*Math.PI)*.12;else if(st.g=='point')ax+=pulse*.08;
 const A=o.arms[fr],M=o.arms[mic],side=fr?-1:1;
 A.rotation.x+=(ax-A.rotation.x)*k;A.rotation.z+=(az*side-A.rotation.z)*k;
 M.rotation.x+=((-2.25+pulse*.06*e)-M.rotation.x)*k;M.rotation.z+=(.32*(mic?1:-1)*-1-M.rotation.z)*k;
 /* knees: a dip on each beat (both legs, a little apart), the body follows; deeper in the chorus */
 const dip=(.03+.06*e)*Math.pow(Math.sin(ph*Math.PI),.8);o.legs[0].rotation.x+=((.06+dip*1.4)-o.legs[0].rotation.x)*k;o.legs[1].rotation.x+=((-.04+dip*1.1)-o.legs[1].rotation.x)*k;
 st.turn=(st.turn||0)*(1-dt*.08);st.ry=(st.ry||0)+((st.turn||0)+Math.sin(b*Math.PI/8)*.12-(st.ry||0))*Math.min(1,dt*2);
 o.g.position.y=(f.y||0)+.03-dip*.55+Math.max(0,Math.sin(ph*Math.PI))*.02*e;o.g.rotation.y=st.ry;o.g.rotation.x=.05*e*pulse;o.g.rotation.z=Math.sin(b*Math.PI/2)*.025*e};

window.FW_CK={
 shot:name=>{const d=CKIT.live;return d?d.force(name,8):false},
 shots:()=>CKIT.live?Object.keys(CKIT.live.shots):[],
 info:()=>{const d=CKIT.live;return d?{cur:d.cur,n:d.n,log:d.log.slice(-12),lights:CKIT.liveLights&&CKIT.liveLights.cueNow}:null}};
})();
