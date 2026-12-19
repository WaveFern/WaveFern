/* ===== v57: the festival set filmed like a concert (281-festival-show.js, test hook window.FW_FSHOW) =====
   While you play a festival set (70c festStartBooked: festViewOn .. festViewOff) the booked stage is dressed with the concert
   kit (150b-concert-kit.js, CKIT) at festival scale, and a camera director cuts between shots on the bar lines.
   - the stage: its merged mesh is hidden for the set and a bare copy is shown instead (festStageGeo with st.ckBare, 70a: no PA
     boxes, light boxes or band gear), dressed with moving heads on the front truss (and a mid truss on the big stages), floor
     movers, line arrays hung from outriggers, ground subs, wedges, backline, a drum riser, an LED wall with the song on it in place
     of the backdrop, and IMAG (a live low-res camera, CKIT.imag) on the side screens of Riverside and Main Stage. Sizes come from
     the FSTG entry (cx, zb, zf, w, d, h, H): Fresh Fern Tent smallest, Main Stage largest. The Beach Club gig (BCS, dev island)
     keeps the club's own stage and gets club-scale movers on its beam and a guitarist and bassist.
   - the band (CKIT.band): drums, guitar, bass (and keys on the two big stages) upstage, playing on one beat clock that follows
     the song's own beat (Beats.current / Beats.beat, like 151's H.bpos). The featured artist of a collab (festStagePeople) is untouched.
   - the director (CKIT.director): back (the old view from behind you; it stays the shot while you walk, the 188 rule), pit, foh
     (long lens from the mix position), side (stage wing), drum (over the drummer), crowd (from the middle of the field, heads in
     front), tower (high wide from a delay tower or a lift on the small stages) and jib (slow jib over the crowd). FW_CK.shot(name).
   - the crowd you play to is drawn with CKIT.crowd (clothes palette, motion groups, front rows livelier) from the same spots as
     70b, plus two people per cell of the far "carpet", whose texture becomes a dark crowd mosaic under them; flags stay.
   - light: a sunny warm afternoon by day (beams subtle), dark at night with the rig, LED wall and phone lights doing the work.
   Everything is built on festViewOn and disposed on festViewOff (dsOwn pattern); nothing is saved. */
(function(){
if(typeof THREE=='undefined'||typeof FEST=='undefined'||typeof festViewOn!='function')return;
const FS={X:null,err:0};window.FW_FSHOW=FS;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ez=u=>u*u*(3-2*u),RND=(a,b)=>a+Math.random()*(b-a);
const nightK=()=>cl(((S.t||0)-292)/30,0,1);/* 0 by day, 1 from about 21:00 (S.t 330) */
const tag=o=>{o.traverse(c=>{if(c.isMesh||c.isPoints||c.isSprite){c.userData.dsOwn=1;if(c.geometry&&c.geometry.userData.dsOwn!==0)c.geometry.userData.dsOwn=1;if(c.material&&!Array.isArray(c.material))c.material.userData.dsOwn=1}});return o};
/* per stage: mover scale, beam length, fixtures per row (front truss, mid truss, floor), line array boxes and scale */
const CFG=s=>s.bc?{k:.7,L:16,fr:4,mid:0,fl:0,la:0,lak:0,keys:0,imag:0}:s.n==1?{k:1.15,L:46,fr:8,mid:6,fl:5,la:12,lak:1.05,keys:1,imag:1}:s.n==2?{k:1,L:38,fr:6,mid:4,fl:4,la:10,lak:.95,keys:1,imag:1}
 :s.n==3?{k:.9,L:30,fr:5,mid:0,fl:3,la:8,lak:.85,keys:0,imag:0}:{k:.7,L:20,fr:4,mid:0,fl:2,la:0,lak:0,keys:0,imag:0};
const camZ=s=>s.zf-Math.min(7.4,s.d-1);/* where 70c's camera stands behind you */
let CU=null;const uni=()=>CU||(CU={uT:{value:0},uAmp:{value:.25},uRate:{value:8},uHype:{value:.5},uWave:{value:0},uBeat:{value:0},uSlow:{value:0},uLit:{value:1}});

/* ---------- the stage ---------- */
function stageU(s){const c=festStageBoxes(s)[0];return(FEST.fadeU.fest||[]).find(u=>{const b=u.boxes&&u.boxes[0];return b&&Math.abs(b[0]-c[0])<.01&&Math.abs(b[1]-c[1])<.01&&Math.abs(b[2]-c[2])<.01&&Math.abs(b[3]-c[3])<.01})}
function ampStack(P,x,y,z,k){P.at(x,y,z);for(let i=0;i<2;i++){P.box(.78*k,.74*k,.4*k,'#17171a',0,.37*k+i*.75*k,0);P.box(.7*k,.64*k,.02*k,'#2c2d31',0,.37*k+i*.75*k,.205*k)}P.box(.78*k,.28*k,.34*k,'#1d1d21',0,1.64*k,0).box(.6*k,.06*k,.02*k,'#b8b0a0',0,1.66*k,.175*k);P.pop()}
function build(s){const c=CFG(s),g=new THREE.Group(),X={s,c,g,hid:[],swap:[],band:[],movers:[],ob:[],cr:null,t:0,bpos:0,sb0:0,bpm:120,song:null,frame:0};scene.add(g);
 const{cx,zb,zf,w,d,h,H}=s,x0=s.x0,x1=s.x1,tent=!!s.tent,bc=!!s.bc,big=s.n<=2&&!bc,cz=camZ(s);
 /* 1. swap the merged stage for a bare copy (same parts minus the old PA, light boxes and band gear) */
 if(!bc){const U=stageU(s);if(U&&FEST.grp.fest){const mats=U.mats,bdZ=tent?zb+.02:zb+.42;
   FEST.grp.fest.traverse(o=>{if(!o.isMesh||!mats.includes(o.material))return;const m=o.material;
    if(m.vertexColors){o.visible=false;X.hid.push(o)}
    else if(m.map&&m.map!==s.scr&&Math.abs(o.position.z-bdZ)<.06&&Math.abs(o.position.x-cx)<.2){o.visible=false;X.hid.push(o);X.bd=o}
    else if(m.map&&m.map===s.scr&&c.imag)X.scr=(X.scr||[]).concat(o)});
   const G=fAll(),Gl=fAll();s.ckBare=1;try{festStageGeo(G,Gl,g,s,'fest')}finally{s.ckBare=0}
   fMerge(G,g,new THREE.MeshLambertMaterial({vertexColors:true}));fMerge(Gl,g,new THREE.MeshBasicMaterial({vertexColors:true}));g.children.forEach(o=>{o.userData.fsOwn=1})}}
 const mat=CKIT.mat(),P=CKIT.parts();
 /* 2. trusses, PA, subs, wedges, backline, riser */
 const frY=bc?6.1:tent?H-.55:H-.7,frZ=bc?zf-1.2:tent?zf-.2:zf+.5;
 if(tent)CKIT.truss(P,[x0-.5,H-.35,frZ],[x1+.5,H-.35,frZ],.34,'#8d939b');
 if(c.mid)CKIT.truss(P,[x0-.6,H-.6,(zb+zf)/2+.6],[x1+.6,H-.6,(zb+zf)/2+.6],.5,'#8d939b');
 if(c.la){const pz=zf+2.05;for(const x of[x0-1.2,x1+1.2]){CKIT.truss(P,[x,H-.05,zf+.25],[x,H-.05,pz+.3],.42,'#8d939b');P.box(1.5*c.lak,.14,1,'#2a2a2e',x,H-.3,pz-.3);
   for(const sx of[-.45,.45])P.box(.03,.4,.03,'#3a3a3e',x+sx,H-.12,pz-.3);CKIT.lineArray(P,c.la,x,H-.4,pz,0,c.lak)}
  for(let sx=-w/2+.7;sx<=w/2-.7;sx+=1.22){if(Math.abs(sx)<2.4)continue;CKIT.sub(P,cx+sx,0,zf+.5,0,1);if(h>1.5)CKIT.sub(P,cx+sx,.64,zf+.5,0,1)}}
 else if(tent){for(const x of[x0+.75,x1-.75]){CKIT.sub(P,x,h,zf-.6,0,.8);P.box(.52,.9,.45,'#18181b',x,h+.51+.45,zf-.62).box(.44,.6,.02,'#303136',x,h+.51+.47,zf-.39)}}
 if(!bc){for(const o of[-2.4,2.4])CKIT.wedge(P,cx+o,h,zf-.4,Math.PI,1.05);if(big)for(const o of[-.3,.3])CKIT.wedge(P,cx+o*w,h,zf-.5,Math.PI,1)}
 const drumZ=Math.max(zb+.75,Math.min(zb+2.4,cz-.3)),rh=big?.6:.45,rw=Math.min(4.6,w*.3),rd=2.6,rzc=Math.max(zb+.15+rd/2,drumZ+.35);
 if(!bc){P.box(rw,rh,rd,'#18181c',cx,h+rh/2,rzc);P.box(rw+.02,.06,rd+.02,'#2a2a30',cx,h+rh-.03,rzc);
  for(const sx of[-1,1])ampStack(P,cx+sx*w*.33,h,zb+3,big?1.05:.9);
  if(s.n<=2){CKIT.sub(P,x1-1.6,h,zf-1.2,-.35,.75);P.box(.5,.8,.42,'#18181b',x1-1.6,h+.48+.4,zf-1.2,0,-.35,0)}}
 /* 3. the LED wall in place of the backdrop, IMAG on the side screens */
 if(!bc){const lw=tent?w-.4:w-1,lh=tent?H*.6:(H-h)*.75,ly=tent?h+H*.38:h+(H-h)*.48,lz=tent?zb+.1:zb+.46;
  P.box(lw+.3,.16,.2,'#141418',cx,ly+lh/2+.08,lz-.08).box(lw+.3,.16,.2,'#141418',cx,ly-lh/2-.08,lz-.08).box(.16,lh+.3,.2,'#141418',cx-lw/2-.08,ly,lz-.08).box(.16,lh+.3,.2,'#141418',cx+lw/2+.08,ly,lz-.08);
  const W=320,Hh=Math.max(64,Math.round(W*lh/lw/8)*8);X.led=fTex(W,Hh,()=>{});X.led.minFilter=THREE.LinearFilter;X.led.generateMipmaps=false;
  const cols=Math.max(4,Math.round(lw/1.2)),rows=Math.max(2,Math.round(lh/1.2)),lm=new THREE.Mesh(new THREE.PlaneGeometry(lw,lh),CKIT.ledMat(X.led,cols,rows,tent?96:big?176:128));lm.position.set(cx,ly,lz);g.add(lm);X.ledM=lm;X.ledW=[W,Hh]}
 if(c.imag&&X.scr&&X.scr.length){X.imag=CKIT.imag({w:256,h:144});X.imag.cam.far=30;X.imag.cam.updateProjectionMatrix();/* close-ups only: a short far plane culls most of the festival from this extra pass */const im=CKIT.ledMat(X.imag.tex,7,4,192);X.scr.forEach(o=>{X.swap.push([o,o.material]);o.material=im;X.imag.meshes.push(o)});X.imagM=im}
 /* 4. moving heads */
 const mk=(n,y,z,hung,xa,xb,grp)=>{for(let i=0;i<n;i++){const f=CKIT.movingHead({hung,k:c.k,L:hung?c.L:c.L*.8,r:.07,mat});f.g.position.set(xa+(xb-xa)*(n>1?i/(n-1):.5),y,z);f.grp=grp;f.i=i;f.n=n;g.add(f.g);X.movers.push(f)}};
 if(bc){mk(c.fr,frY,frZ,1,cx-w*.36,cx+w*.36,'front')}
 else{mk(c.fr,frY,frZ,1,x0+(tent?.9:1.5),x1-(tent?.9:1.5),'front');if(c.mid)mk(c.mid,H-.85,(zb+zf)/2+.6,1,x0+3,x1-3,'mid');
  if(c.fl){const fz=Math.min(drumZ-.5,zb+1.1),hw=rw/2+.9,n=c.fl,L=[];for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0;L.push(u<0?cx-hw+u*(w/2-1.2-hw):cx+hw+u*(w/2-1.2-hw))}
   L.sort((a,b)=>a-b).forEach((x,i)=>{const f=CKIT.movingHead({hung:0,k:c.k*.9,L:c.L*.7,r:.07,mat});f.g.position.set(x,h,fz);f.grp='floor';f.i=i;f.n=n;g.add(f.g);X.movers.push(f)})}}
 X.lp=CKIT.lights(X.movers,{neon:s.col});
 /* a followspot from the mix position (seen at night) */
 {const fg=CKIT.beamGeo(1,.18,1.1),m=new THREE.Mesh(fg,CKIT.beamMat('#fff1dc'));m.userData.dsOwn=1;m.frustumCulled=false;m.visible=false;g.add(m);X.spot=m;X.spotP=new THREE.Vector3(cx-3,s.tz?5.6:Math.min(H+2,9),s.tz?zf+s.tz-4.6:zf+(bc?12:15))}
 g.add(P.mesh(mat));
 /* 5. the band */
 const bm=CKIT.mat(),add=(role,x,y,z,ry,r)=>{let b;try{b=CKIT.band(role,{seed:fHash('fb'+s.n+role),mat:bm,col:['#a8262a','#d8d2c4','#1c1c20','#2f5f9a','#c8a030'][fHash(s.name+role)%5],shell:s.col})}catch(e){console.warn('festival band',e);return}
  b.place(x,y,z,ry);g.add(b.g);if(b.kit)g.add(b.kit);X.band.push(b);if(r)X.ob.push({x,z,r})};
 if(bc){/* in front of the club's own amps (dev-island-places buildGear) */add('gtr',cx-5.4,h,zb+4,.3,.42);add('bass',cx+5.2,h,zb+5.3,-.25,.42)}
 else{add('drum',cx,h+rh,drumZ,0,0);/* the tent is shallow: guitar and bass stand wide and upstage there, out of the view from behind you */
  const gz=tent?zb+2.2:zb+3.75;add('gtr',cx-w*(tent?.4:.33),h,gz,.22,.42);add('bass',cx+w*(tent?.4:.33),h,gz,-.22,.42);
  if(c.keys){const kx=cx-w*.42,kz=zb+1.9;add('keys',kx,h,kz,.45,0);X.ob.push({x:kx+.2,z:kz+.5,r:.8})}}
 FEST.ckOb=X.ob;
 /* 6. the crowd */
 try{crowd(X)}catch(e){console.warn('festival crowd',e)}
 /* 7. the director */
 X.dir=CKIT.director(FEST.view3.cam,shots(X),{origin:[0,0,0]});CKIT.live=X.dir;CKIT.liveLights=X.lp;X.dir.force('back',4);
 const v=FEST.view3;X.beamsV=v.beams.map(m=>m.visible);v.beams.forEach(m=>m.visible=false);
 return X}

/* ---------- the crowd: CKIT figures on 70b's spots, a few more per far carpet cell ---------- */
/* a summer festival crowd: more white, denim, khaki and colour than a stadium tour's black tees */
const TOPS=['#141416','#1b1b1e','#26272c','#e9e7e2','#f2efe8','#dedad2','#3d5a80','#5d7fa8','#c8b48a','#8a9a5a','#e8a0b0','#9cc8e8','#f0d060','#c84a3a','#2f6b4a','#6a4a8a','#ff8a50','#8a8f96','#141416','#e9e7e2'];
let CTEX=null;
function crowdTex(){if(CTEX)return CTEX;const W=64,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d'),r=CKIT.rng(11);
 const T=['#141416','#18181b','#1d1f24','#26272c','#e9e7e2','#8a8f96','#33415a','#4a4f3a','#5a2a2e','#2a3550','#101012'],Hr=['#141416','#1b1b1f','#211a15','#2a1c14','#4a2c1a','#6e4a2a','#a07a44'],Sk=['#f2c09a','#d99a6c','#b57248','#8a5230'];
 x.fillStyle='#16161a';x.fillRect(0,0,W,W);for(let i=0;i<150;i++){const px=Math.floor(r()*W),py=Math.floor(r()*W);x.fillStyle=T[Math.floor(r()*T.length)];x.fillRect(px-2,py,5,3);x.fillStyle=r()<.7?Hr[Math.floor(r()*Hr.length)]:Sk[Math.floor(r()*Sk.length)];x.fillRect(px-1,py-2,3,3)}
 CTEX=new THREE.CanvasTexture(c);CTEX.magFilter=THREE.NearestFilter;CTEX.minFilter=THREE.NearestFilter;CTEX.generateMipmaps=false;return CTEX}
function crowd(X){const s=X.s,cr=s.cr;if(!cr||!cr.f)return;const f=cr.f,spots=[],fz=s.zf,face=(x,z)=>Math.atan2(s.cx-x,fz-z);
 f.forEach((p,i)=>{const r=p.r;spots.push({x:p.x,y:0,z:p.z,r:face(p.x,p.z),lod:r<9?0:r<24?1:2,front:cl(1-r/16,0,1),o:i})});
 let cells=0;if(cr.carpet){const A=cr.carpet.geometry.attributes.position,n=A.count/4,rnd=CKIT.rng(fHash('cc'+s.n));cells=n;
  for(let i=0;i<n;i++){const x0=A.getX(i*4)+1,z0=A.getZ(i*4)+1;for(let k=0;k<2;k++){const x=x0+(rnd()-.5)*1.7,z=z0+(rnd()-.5)*1.7;spots.push({x,y:0,z,r:face(x,z),lod:2,front:0,o:f.length+i})}}}
 const ck=CKIT.crowd(spots,{uniforms:uni(),neon:s.col,acc:'#3a6ae8',seed:fHash('fc'+s.n),tops:TOPS});ck.g.userData.ck=1;X.g.add(ck.g);X.cr={ck,cells,T:-1,tiles:ck.tiles.map(t=>({im:t.im,o:t.L.map(p=>p.o)}))};
 X.cr.tiles.forEach(t=>{t.im.count=0});
 if(cr.carpet){X.carpetM=cr.carpet.material;cr.carpet.material=X.carpetMat=new THREE.MeshLambertMaterial({map:crowdTex()});X.carpetS=cr.carpet.scale.y;cr.carpet.scale.y=1.18/1.45}
 /* phone lights for slow songs at night */
 const L=Math.min(900,Math.ceil(spots.length/7)),Pp=new Float32Array(L*3),O=new Float32Array(L),rr=CKIT.rng(5),pk=[];for(let i=0;i<L;i++)pk.push(spots[Math.floor(rr()*spots.length)]);pk.sort((a,b)=>a.o-b.o);
 pk.forEach((p,i)=>{Pp[i*3]=p.x+(rr()-.5)*.5;Pp[i*3+1]=1.95+rr()*.3;Pp[i*3+2]=p.z;O[i]=p.o})
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(Pp,3));X.ph=new THREE.Points(pg,new THREE.PointsMaterial({size:.22,map:CKIT.glowTex(),color:'#dfeaff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
 X.ph.frustumCulled=false;X.ph.visible=false;X.phO=O;X.g.add(X.ph)}
function crowdTick(X){const C=X.cr,s=X.s,cr=s.cr;if(!C||!cr)return;const f=cr.f,n=Math.min(f.length,Math.max(0,Math.round(cr.C))),need=cr.carpet?Math.min(C.cells,Math.max(0,Math.ceil((cr.C-f.length)/7.4))):0,T=n+need;
 /* the old figures stay hidden (and unposed: T.k=0) while the kit's crowd is up */
 cr.tiles.forEach(t=>{t.k=0;t.top.visible=t.skin.visible=t.arms.visible=t.hair.visible=false});
 if(T===C.T)return;C.T=T;C.tiles.forEach(t=>{let k=0;while(k<t.o.length&&t.o[k]<T)k++;t.im.count=k;t.im.visible=k>0});
 if(X.ph){const O=X.phO;let k=0;while(k<O.length&&O[k]<T)k++;X.ph.geometry.setDrawRange(0,k)}}

/* ---------- the LED wall: the song, the artist, visuals on the beat in this song's palette ---------- */
function ledDraw(X,ctx){const t=X.led,x=t.userData.x,[W,H]=X.ledW,set=FEST.set,pal=X.lp.pal.c,css=c=>'#'+c.getHexString(),c1=css(pal[0]),c2=css(pal[1]),b=X.bpos,bp=((b%1)+1)%1,sec=ctx.sec;
 x.fillStyle='#000';x.fillRect(0,0,W,H);const title=(set&&set.song?set.song.title:'').toUpperCase(),art=(S.artist||'YOU').toUpperCase();
 const mode=X.ledMode;
 if(mode==0){/* title card */const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,c1);g.addColorStop(1,c2);x.globalAlpha=.35+.15*Math.pow(1-bp,3);x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=1;
  x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';fFit(x,title,0,Math.round(H*.36),W-24);x.fillText(title,W/2,H*.42);x.font='bold '+Math.round(H*.15)+'px '+FFONT;x.fillStyle=c1;x.fillText(art,W/2,H*.75)}
 else if(mode==1){/* slow sweeps */for(let i=0;i<14;i++){const p=((i/14+b/32)%1+1)%1,xx=p*(W+H)-H;x.fillStyle=i%2?c1:c2;x.globalAlpha=.55;x.beginPath();x.moveTo(xx,H);x.lineTo(xx+H*.5,0);x.lineTo(xx+H*.5+8,0);x.lineTo(xx+8,H);x.fill()}
  x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,H*.7,W,H*.3);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='bold '+Math.round(H*.16)+'px '+FFONT;x.fillText(art,W/2,H*.85)}
 else if(mode==2){/* bars on the beat */const n=24,bw=W/n;for(let i=0;i<n;i++){const v=.25+.75*Math.abs(Math.sin(i*1.7+Math.floor(b*2)*.9))*(.4+.6*Math.pow(1-bp,2));x.fillStyle=i%3?c1:c2;x.fillRect(i*bw+1,H*(1-v),bw-2,H*v)}
  if(bp<.12&&ctx.e>.8){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,0,W,H)}}
 else{/* big name, flashing on the downbeat */x.fillStyle=((Math.floor(b)%4)==0&&bp<.3)?'#fff':c1;x.textAlign='center';x.textBaseline='middle';fFit(x,art,0,Math.round(H*.5),W-16);x.fillText(art,W/2,H*.52);x.fillStyle=c2;x.fillRect(0,H*.86,W*((b/4)%1),H*.06)}
 t.needsUpdate=true}

/* ---------- the shots ---------- */
function shots(X){const s=X.s,{cx,zb,zf,w,d,h,H}=s,x0=s.x0,x1=s.x1,tent=!!s.tent,bc=!!s.bc,big=s.n<=2&&!bc,S2={};
 const art=(c,v,dy)=>v.set(c.mx,h+dy,c.mz),bd=(c,r)=>c.band[r]||{x:cx,y:h,z:zb+2};
 S2.back={feel:'mid',w:.6,pos:(c,u,v)=>v.copy(c.bkP),tgt:(c,u,v)=>v.copy(c.bkT),fov:55};
 S2.pit={feel:'tight',w:1.2,hand:.5,maxBars:4,pos:(c,u,v)=>{const sg=c.n%2?1:-1;v.set(c.mx+sg*(2.2+(u-.5)*1.2*(.4+c.energy)),h+.25,zf+1.45)},tgt:(c,u,v)=>art(c,v,1.3),fov:big?36:42};
 const fz=s.tz?zf+s.tz-4.4:zf+(bc?12:15),fy=s.tz?5.4:5.2,fx=cx+(s.tz?5:3.2);/* high enough to look over the fans' banner (70c v.banner) */
 S2.foh={feel:'tight',w:1.2,maxBars:4,pos:(c,u,v)=>v.set(fx,fy,fz),tgt:(c,u,v)=>art(c,v,1.3),fov:(c,u)=>{const D=Math.hypot(c.mx-fx,c.mz-fz);return 2*Math.atan(1.3/D)*180/Math.PI*(1-.22*ez(u))}};
 const sx=tent?x1-.45:bc?x1+.9:x1+.95;
 S2.side={feel:'mid',w:1,hand:.6,pos:(c,u,v)=>v.set(sx,h+1.62,c.mz-1.1-u*.4),tgt:(c,u,v)=>v.set(c.mx,h+1.35,c.mz+1.4),fov:(c,u)=>cl(2*Math.atan(2.4/Math.max(1,sx-c.mx))*180/Math.PI,16,46)};
 if(!bc)S2.drum={feel:'mid',w:.8,hand:.3,ok:c=>!!c.band.drum,pos:(c,u,v)=>{const q=bd(c,'drum');v.set(q.x+1.7-u*.4,q.y+2.5,Math.max(zb+.6,q.z-1.5))},tgt:(c,u,v)=>v.set(c.mx,h+1.15,c.mz+10),fov:50};
 /* the crowd camera stands clear of the flags held up in the crowd (a flag cloth hangs at lens height) */
 const flagFree=(x,z)=>{const fl=s.cr&&s.cr.fl;if(!fl)return 1;for(const q of fl)if(Math.hypot(q.x-x,q.z-z)<4.2)return 0;return 1};
 S2.crowd={feel:'wide',w:1,hand:.35,ok:c=>c.crowdR>7,pos:(c,u,v)=>{const R=cl(c.crowdR*.5,7,20),sg=c.n%2?1:-1;
  if(c.n!==X.crN){X.crN=c.n;X.crX=sg*2.4;let f=0;for(const o of[2.4,4.6,6.8,9]){for(const g of[sg,-sg])if(!f&&flagFree(cx+g*o,zf+R)){X.crX=g*o;f=1}}}
  v.set(cx+X.crX+Math.sign(X.crX)*u*.8,3.3,zf+R)},tgt:(c,u,v)=>v.set(cx,h+1.7,zf-3),fov:42};
 if(s.tw)S2.tower={feel:'wide',w:1,pos:(c,u,v)=>{const sg=c.n%2?1:-1;v.set(cx+sg*(s.tw-.3)-sg*u*.4,11.7,zf+s.tz+.3)},tgt:(c,u,v)=>v.set(cx,H*.42,(zb+zf)/2+2),fov:(c,u)=>38-5*ez(u)};
 else S2.tower={feel:'wide',w:.9,pos:(c,u,v)=>{const sg=c.n%2?1:-1;v.set(cx+sg*(w*.45+2)-sg*u*1.2,H+3.2,zf+(bc?17:22))},tgt:(c,u,v)=>v.set(cx,h+2.2,(zb+zf)/2+1),fov:42};
 S2.jib={feel:'mid',w:1,pos:(c,u,v)=>{const e=ez(u),sg=c.n%2?1:-1;v.set(cx-sg*(7-4*e),3.6+(H*.5)*e+Math.sin(Math.PI*e)*1.1,zf+4+8*e)},tgt:(c,u,v)=>art(c,v,1.2),fov:40};
 return S2}

/* ---------- every frame ---------- */
const BKP=new THREE.Vector3(),BKT=new THREE.Vector3(),FWD=new THREE.Vector3(),cD=new THREE.Color('#ffe7c8'),cN=new THREE.Color('#4c4c7c'),sD=new THREE.Color('#ffdcae'),sN=new THREE.Color('#7a80b8');
function tick(X,dt){const set=FEST.set,s=X.s,v=FEST.view3,cm=v.cam;X.t+=dt;X.frame++;
 /* the beat clock: the song's own bpm and beat when its audio plays, else its planned bpm */
 if(X.song!==set.song){X.song=set.song;let bpm=120;try{const p=Beats.plan(set.song);bpm=p&&p.bpm||120}catch(e){}X.bpm=bpm;X.bpos=Math.ceil(X.bpos/4)*4;X.sb0=X.bpos;X.slow=bpm<98;
  X.lp.newSong(fHash('fs'+set.song.id+':'+s.n),s.col,X.slow);X.lastSec='';X.dropTo=-1;X.ledMode=0;X.ledBar=-1}
 X.bpos+=dt*X.bpm/60;try{const c=Beats.current();if(c&&c.owner===set){if(c.bpm)X.bpm=c.bpm;const bb=Beats.beat();if(bb>=0){let dd=(((bb-(X.bpos-X.sb0))%4)+4)%4;if(dd>2)dd-=4;X.bpos+=dd*Math.min(1,dt*3)}}}catch(e){}
 /* the song form, squeezed to the song's length (a festival song lasts well under a minute of real time) */
 const u=cl((set.sm||0)/(set.dur||40),0,1),sec=CKIT.section(u*84*4),bar=Math.floor(X.bpos/4);if(sec.sec!==X.lastSec){if(sec.sec=='chorus'&&X.lastSec)X.dropTo=X.bpos+4;X.lastSec=sec.sec}
 const hype=set.hype||.5,E0=cl(.3*hype+.7*sec.e*(.55+.45*hype),0,1),E=X.slow?E0*.7:E0,play=!set.fin&&!set.end,nk=nightK();
 const ctx={beat:X.bpos,bar,energy:E,sec:sec.sec,drop:X.bpos<X.dropTo,slow:X.slow,state:play?'song':'talk',dim:.18+.82*nk};X.E=E;X.sec=sec;
 X.lp.tick(dt,ctx);
 X.band.forEach((b,i)=>{b.tick(dt,X.t,X.bpos,E,play);if((b.role=='gtr'||b.role=='bass'))b.g.rotation.y=b.ry+Math.sin(X.t*.23+i*2)*.22});
 /* crowd uniforms */
 const U=uni();U.uT.value+=dt;U.uBeat.value=X.bpos;U.uHype.value+=((play?Math.min(1,.12+hype*(.6+.6*sec.e)):.35)-U.uHype.value)*Math.min(1,dt*2);/* a festival crowd puts its hands up more readily than the 151 stadium one */U.uSlow.value+=((X.slow?1:0)-U.uSlow.value)*Math.min(1,dt);
 U.uAmp.value=.12+.22*U.uHype.value;U.uRate.value=Math.PI*X.bpm/60;crowdTick(X);
 /* light: a warm afternoon by day, dark at night */
 amb.intensity=.8-.4*nk;/* performers stay readable at night (the stage wash) */amb.color.copy(cD).lerp(cN,nk);sun.intensity=.95-.8*nk;sun.color.copy(sD).lerp(sN,nk);U.uLit.value=Math.min(1.05,.14+amb.intensity*1.05);
 v.sky.material.color.setScalar(1-.72*nk);scene.fog.color.copy(v.hz).multiplyScalar(1-.7*nk);scene.fog.near=40-10*nk;scene.fog.far=215-35*nk;/* haze: depth over the field */
 if(X.spot){const sp=X.spot,I=play?.32*nk:0;sp.visible=I>.01;if(sp.visible){const to=new THREE.Vector3(P.x,s.h+1.1,P.z),d=to.clone().sub(X.spotP),D=d.length();sp.position.copy(X.spotP);sp.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());sp.scale.set(1,D,1);sp.material.uniforms.uI.value=I}}
 if(X.ph){const on=play&&nk>.5&&(X.slow||sec.sec=='verse'||sec.sec=='bridge'),m=X.ph.material;m.opacity+=((on?.9:0)-m.opacity)*Math.min(1,dt*1.5);X.ph.visible=m.opacity>.02}
 /* LED wall: a new look every few bars, drawn at about 15 fps */
 if(X.led){if(bar!==X.ledBar&&bar%4==0){X.ledBar=bar;X.ledMode=bar-Math.floor(X.sb0/4)<4?0:sec.sec=='chorus'?(E>.75?2:3):sec.sec=='verse'||sec.sec=='bridge'?1:[1,3][Math.floor(bar/4)%2]}
  if(X.frame%4==0)ledDraw(X,{sec:sec.sec,e:E})}
 /* the camera: snapshot 70c's view from behind you (with 188's sideways slide) as the 'back' shot, then let the director cut */
 BKP.copy(cm.position);cm.getWorldDirection(FWD);BKT.copy(BKP).addScaledVector(FWD,30);
 const band={};X.band.forEach(b=>{const p=b.g.position;band[b.role]={x:p.x,y:p.y,z:p.z}});
 const cr=s.cr,n=cr?Math.min(cr.f.length,Math.round(cr.C)):0,crowdR=n>0?cr.f[n-1].r:0;
 const mp=P.mesh?P.mesh.position:{x:P.x,y:s.h,z:P.z};
 const c={t:X.t,beat:X.bpos,bpm:X.bpm,energy:E,slow:X.slow,px:P.x,pz:P.z,mx:mp.x,my:mp.y,mz:mp.z,band,mg:!!set.mg,n:X.dir.n,bkP:BKP,bkT:BKT,crowdR};
 if(window.STW&&STW.walking()&&X.dir.cur!='back')X.dir.force('back',RND(5,9));
 X.dir.tick(dt,c);v.sky.position.copy(cm.position);
 /* IMAG: a tight live shot of you (now and then the drummer or the guitarist), every fourth frame */
 if(X.imag&&X.frame%4==0){const I=X.imag,q=I.cam,k=Math.floor(bar/8)%5,who=k==2&&band.drum?band.drum:k==4&&band.gtr?band.gtr:null;
  if(who){q.position.set(who.x+.5,who.y+1.75,who.z+3.6);q.lookAt(who.x,who.y+1.2,who.z)}else{q.position.set(mp.x+.4,s.h+1.66,mp.z+4.4);q.lookAt(mp.x,s.h+1.48,mp.z)}
  q.updateMatrixWorld();I.render(scene)}}

/* ---------- teardown ---------- */
function kill(X){if(!X)return;const s=X.s;scene.remove(X.g);
 X.hid.forEach(o=>o.visible=true);X.swap.forEach(([o,m])=>{o.material=m});
 if(s.cr){const cr=s.cr;cr.shown=-1;if(cr.carpet&&X.carpetM){cr.carpet.material=X.carpetM;cr.carpet.scale.y=X.carpetS}}
 const v=FEST.view3;if(v){v.beams.forEach((m,i)=>m.visible=X.beamsV?X.beamsV[i]!==false:true);v.sky.material.color.setScalar(1);const c=v.cam;c.fov=55;c.updateProjectionMatrix()}
 if(CKIT.live===X.dir)CKIT.live=null;if(CKIT.liveLights===X.lp)CKIT.liveLights=null;if(FEST.ckOb===X.ob)FEST.ckOb=null;
 const G=new Set(),M=new Set();X.g.traverse(o=>{if(o.geometry&&o.geometry.userData.dsOwn!==0&&(o.geometry.userData.dsOwn||o.userData.dsOwn||o.userData.fsOwn))G.add(o.geometry);const m=o.material;if(m&&!Array.isArray(m)&&(m.userData.dsOwn||o.userData.fsOwn))M.add(m)});
 G.forEach(g=>{try{g.dispose()}catch(e){}});M.forEach(m=>{try{m.dispose()}catch(e){}});
 [X.imagM,X.carpetMat].forEach(m=>{if(m)try{m.dispose()}catch(e){}});if(X.led)X.led.dispose();if(X.imag)X.imag.dispose()}

/* ---------- hooks ---------- */
{const on0=festViewOn;festViewOn=function(s){const r=on0.apply(this,arguments);try{kill(FS.X);FS.X=null;if(window.CKIT&&FEST.view3&&FEST.set)FS.X=build(s)}catch(e){console.error('festival show',e);try{kill(FS.X)}catch(_){}FS.X=null}return r}}
{const off0=festViewOff;festViewOff=function(){try{kill(FS.X)}catch(e){console.error('festival show off',e)}FS.X=null;return off0.apply(this,arguments)}}
{const u0=update;update=function(dt){u0(dt);const X=FS.X;if(!X)return;if(!(FEST.view===X.s&&FEST.set&&FEST.set.st===X.s&&FEST.view3)){if(!FEST.view){try{kill(X)}catch(e){}FS.X=null}return}
 try{tick(X,dt)}catch(e){if(!FS.err){FS.err=1;console.error('festival show',e)}}}}
FS.info=()=>{const X=FS.X;return X?{stage:X.s.name,shot:X.dir.cur,n:X.dir.n,log:X.dir.log.slice(-10),bpm:X.bpm,bpos:+X.bpos.toFixed(2),movers:X.movers.length,band:X.band.map(b=>b.role),cue:X.lp.cueNow,crowd:X.cr&&X.cr.T,imag:X.imag&&X.imag.n,hidden:X.hid.length}:null};
FS.shot=n=>{const X=FS.X;return X?X.dir.force(n,8):false};
FS.shots=()=>FS.X?Object.keys(FS.X.dir.shots):[];
})();
