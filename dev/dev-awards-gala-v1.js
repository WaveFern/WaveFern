/* WaveFern dev: Gramophone Awards, part 1b "the gala" (v56.0.x, /dev/ only: FW_DEV).
   Loads between dev-awards-v1.js and dev-awards-show-v1.js. The show file asks for AWX.gala and, when it is there,
   uses it; on the live site this file returns at once and the show plays exactly as before.
   What it adds (all reused by dev-awards-show-v1.js, nothing is a copy of the show's own code):
   - faces that blink, look at you and show emotion (excited, screaming, happy, proud, talking), G.face / G.emo
   - formal wear: suits with lapels, shirt, tie or bow tie, cuffs and hands; gowns with a flared skirt, G.formal / G.build
   - eight different fan cheers with smooth (damped) arm motion, G.arms
   - real cloth for fan T-shirts (verlet grid pinned to the fan's hands, it flops and swings), signed with your own
     signature (S.sig from Label HQ) or one made from your name
   - the arrival: first-person walk down the red carpet from the limo, you look around at the fans, stop and sign
     a photo and two shirts with your own arms in view, then the photo wall (third person) where you pick a pose and
     lock it in: the photographers' shots are posted to Instagrime and the Fern Times; then you walk in (first person)
     down the aisle of the hall and take your seat
   - one trophy model per category (Song of the Year keeps the gold gramophone), G.trophy
   - more hall: art-deco sunburst, gold fins, star ceiling, side LED screens, nominee tables, giant statues, a camera jib
   - presenters talk with their hands, nod and shift their weight, G.talk
   Test hook: window.FW_GALA (start(), state()). ?nogala skips it. */
(function(){
 if(!window.FW_FEAT||!window.FW_DEV)return;
 if(/[?&](noawards|nogala)/.test(location.search))return;
 const X=window.AWX;if(!X)return;
 const G=X.gala={};
 const V3=THREE.Vector3,v1=new V3(),v2=new V3(),v3=new V3();
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
 const damp=(cur,tgt,rate,dt)=>cur+(tgt-cur)*(1-Math.exp(-rate*dt));
 const angD=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 const safe=(f,t)=>{try{return f()}catch(e){console.error('awards gala '+(t||''),e)}};
 const cvs=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn&&fn(c.getContext('2d'),w,h);return c};
 const goldM=new THREE.MeshLambertMaterial({color:'#c9a43e',emissive:'#4a3a10'}),gold2M=new THREE.MeshLambertMaterial({color:'#e2c260',emissive:'#5a4612'}),
  marbM=new THREE.MeshLambertMaterial({color:'#262026'}),blkM=new THREE.MeshLambertMaterial({color:'#121014'});
 [goldM,gold2M,marbM,blkM].forEach(m=>m.side=THREE.DoubleSide);

 /* ================= faces ================= */
 const IRIS=['#4a2c18','#2a1a10','#3a5a8a','#3e6a3a','#6a4a22','#22303a'];
 const FACES=[];
 G.face=function(c,cf,o){o=o||{};const h=c&&c.g&&c.g.userData.head;if(!h)return null;if(c.fk)return c.fk;cf=cf||c.cfg||{};
  if(cf.eyes==4||cf.eyes==5||cf.ac==1)return null;
  h.children.forEach(m=>{if(m.userData.hair)return;const p=m.position;if(p.z>=.27&&p.z<=.31&&Math.abs(p.x)<.25&&p.y<.2&&p.y>-.23)m.visible=false});
  const sk=SKIN[cf.skin]||'#d99a6c',hc=cf.hc_custom||HAIRC[cf.hc]||'#2a1a10',Z=.279,bc=cf.hair>=1?dk(hc,.8):dk(sk,.55);
  const F={c,h,eyes:[],t:Math.random()*3,next:1.5+Math.random()*3,bl:0,emo:o.emo||'happy',k:{lid:.15,low:.0,br:0,bra:0,mo:0,wide:0},talk:0,look:o.look||null,lk:[0,0],ph:Math.random()*9};
  const iris=IRIS[(cf.skin*3+(cf.hair|0))%IRIS.length];
  [-1,1].forEach(s=>{const eg=new THREE.Group();eg.position.set(s*.13,.035,Z);h.add(eg);
   B(eg,.135,.115,.012,'#f7f3ec',0,0,0);const ir=new THREE.Group();ir.position.z=.007;eg.add(ir);B(ir,.075,.088,.01,iris,0,-.004,0);B(ir,.04,.05,.01,'#0c0a0a',0,-.004,.004);B(ir,.022,.022,.01,'#ffffff',.018,.018,.008);
   const lid=new THREE.Group();lid.position.y=.064;eg.add(lid);const lm=B(lid,.15,.13,.016,sk,0,-.065,.012);B(lid,.15,.018,.018,dk(sk,.7),0,-.128,.013);
   const low=new THREE.Group();low.position.y=-.064;eg.add(low);B(low,.15,.07,.016,sk,0,.035,.012);
   const br=new THREE.Group();br.position.set(0,.105,.004);eg.add(br);B(br,.14,.032,.02,bc,0,0,0);
   F.eyes.push({s,eg,ir,lid,low,br})});
  const mg=new THREE.Group();mg.position.set(0,-.15,Z);h.add(mg);
  const mc='#7a2b2b',inC='#4a1414';
  const sm=new THREE.Group();mg.add(sm);B(sm,.16,.032,.014,mc,0,0,0);B(sm,.04,.04,.014,mc,-.1,.022,0);B(sm,.04,.04,.014,mc,.1,.022,0);
  const op=new THREE.Group();mg.add(op);const opIn=B(op,.17,.1,.012,inC,0,-.01,0);B(op,.15,.026,.016,'#f4f0ea',0,.03,.002);B(op,.09,.03,.016,'#c8505a',0,-.045,.002);B(op,.05,.05,.014,mc,-.105,.03,0);B(op,.05,.05,.014,mc,.105,.03,0);
  const oo=new THREE.Group();mg.add(oo);B(oo,.085,.11,.012,inC,0,-.01,0);B(oo,.11,.02,.016,mc,0,.05,.002);B(oo,.11,.02,.016,mc,0,-.07,.002);
  const fl=new THREE.Group();mg.add(fl);B(fl,.13,.028,.014,mc,0,0,0);
  const ck=[-1,1].map(s=>{const m=B(h,.07,.04,.01,cf.skin<3?'#f0a0a0':cf.skin==3?'#b25e4a':'#83402e',s*.19,-.075,.279);m.visible=false;return m});
  F.mouth={g:mg,sm,op,opIn,oo,fl};F.ck=ck;
  /* hall lights are low: presenters and nominees get skin that glows a little, so the face and the mouth read in close-ups */
  if(o.glow){const sc=new THREE.Color(sk),mats={};h.traverse(m=>{if(m.isMesh&&!m.userData.hair&&m.material&&m.material.color&&m.material.color.getHex()==sc.getHex()){const k=sc.getHex();(mats[k]=mats[k]||(()=>{const mm=m.material.clone();mm.emissive=sc.clone().multiplyScalar(.05);return mm})());m.material=mats[k]}})}
  c.fk=F;FACES.push(F);G.emo(c,F.emo);return F};
 const EMO={happy:{lid:.08,low:.14,br:0,bra:0,m:'sm',wide:0,ck:0},excited:{lid:0,low:.15,br:.025,bra:.12,m:'op',wide:.15,ck:1},scream:{lid:0,low:0,br:.04,bra:.28,m:'oo',wide:.25,ck:1},
  proud:{lid:.14,low:.2,br:.01,bra:-.05,m:'sm',wide:0,ck:0},neutral:{lid:.2,low:.05,br:0,bra:0,m:'fl',wide:0,ck:0},cool:{lid:.38,low:.15,br:-.01,bra:-.12,m:'fl',wide:0,ck:0},
  smirk:{lid:.3,low:.2,br:.0,bra:.08,m:'sm',wide:0,ck:0,tilt:.18},grin:{lid:.1,low:.35,br:.015,bra:.06,m:'op',wide:0,ck:1},focus:{lid:.3,low:.1,br:-.015,bra:-.1,m:'fl',wide:0,ck:0},
  shock:{lid:0,low:0,br:.045,bra:.1,m:'oo',wide:.3,ck:0}};
 G.emo=function(c,e){const F=c&&c.fk;if(!F)return;F.emo=EMO[e]?e:'happy';const E=EMO[F.emo];['sm','op','oo','fl'].forEach(k=>F.mouth[k].visible=E.m==k);F.ck.forEach(m=>m.visible=!!E.ck);F.mouth.g.rotation.z=E.tilt||0};
 /* per frame: blink, eyelids and brows ease to the emotion, mouth talks or shouts, pupils follow a target */
 G.faceTick=function(dt,camW){for(let i=FACES.length-1;i>=0;i--){const F=FACES[i];if(!F.c.g.parent){FACES.splice(i,1);continue}if(!F.c.g.visible)continue;
  const E=EMO[F.emo],k=F.k;F.t+=dt;
  if(F.t>F.next){F.bl=.16;F.t=0;F.next=Math.random()<.18?.25:1.8+Math.random()*3.6}
  const bl=F.bl>0?Math.sin((1-F.bl/.16)*Math.PI):0;F.bl=Math.max(0,F.bl-dt);
  k.lid=damp(k.lid,E.lid,9,dt);k.low=damp(k.low,E.low,9,dt);k.br=damp(k.br,E.br,8,dt);k.bra=damp(k.bra,E.bra,8,dt);k.wide=damp(k.wide,E.wide,8,dt);
  /* where to look */
  let tx=0,ty=0;const tg=F.look=='cam'?camW:F.look;if(tg){F.h.updateMatrixWorld();v1.copy(tg);F.h.worldToLocal(v1);const d=Math.max(.3,v1.z);tx=clamp(v1.x/d,-1,1);ty=clamp((v1.y-.04)/d,-1,1);if(v1.z<0){tx*=.3;ty*=.3}}
  F.lk[0]=damp(F.lk[0],tx,12,dt);F.lk[1]=damp(F.lk[1],ty,12,dt);
  F.eyes.forEach(e=>{const lid=Math.min(1,Math.max(k.lid,bl));e.lid.scale.y=Math.max(.02,lid);e.low.scale.y=Math.max(.02,bl>.5?0:k.low);
   e.eg.scale.set(1+k.wide*.3,1+k.wide,1);e.ir.position.x=F.lk[0]*.024;e.ir.position.y=F.lk[1]*.016;
   e.br.position.y=.105+k.br+(bl>.5?-.01:0);e.br.rotation.z=-e.s*k.bra});
  /* mouth: talking opens and closes the open mouth; shouting pulses the O */
  const M=F.mouth;F.ph+=dt;
  if(F.talk>0){M.sm.visible=M.oo.visible=M.fl.visible=false;M.op.visible=true;const o=.35+.65*Math.abs(Math.sin(F.ph*11)*Math.sin(F.ph*4.3+1));M.op.scale.y=damp(M.op.scale.y,o,20,dt);F.talk=Math.max(0,F.talk-dt)}
  else{if(E.m=='op'&&!M.op.visible)G.emo(F.c,F.emo);if(E.m!='op'&&M.op.visible&&!(E.m=='op'))G.emo(F.c,F.emo);
   if(E.m=='oo')M.oo.scale.set(1,.85+.25*Math.sin(F.ph*7),1);if(E.m=='op')M.op.scale.y=damp(M.op.scale.y,.8+.2*Math.sin(F.ph*5),10,dt)}}};
 G.reset=()=>{FACES.length=0};
 G.say=(c,sec)=>{if(c&&c.fk)c.fk.talk=Math.max(c.fk.talk,sec||.25)};

 /* ================= formal wear ================= */
 const SUITC=['#15151b','#1a1f2e','#101a2a','#24101a','#1c1c22','#2a2a32','#14141a','#30142a'],TIE=['#101014','#7a1020','#1d2c55','#b8923a','#5a1e5a','#e8e4dc'],
  GOWN=['#7a0f22','#0f2a4a','#c9a43e','#141418','#5a2a6a','#e9dccb','#0f4a3a','#c04a70','#b8b8c4','#8a1a3a'];
 const hs=s=>{let h=0;for(const ch2 of String(s))h=(Math.imul(h,31)+ch2.charCodeAt(0))>>>0;return h};
 G.formal=function(cf,r,kind){cf=cf||{};const o=Object.assign({},cf);r=r||(()=>Math.random());
  const gown=kind?kind=='gown':(r()<.42);delete o.jks;o.jk=-1;o.ac=-1;o.bt=0;o.ht=-1;if(o.eyes==4)o.eyes=0;
  if(gown){o.top=4;o.tc_custom=o.pc_custom=GOWN[Math.floor(r()*GOWN.length)];o.fw='gown'}
  else{const white=r()<.07;o.top=2;o.tc_custom=o.pc_custom=white?'#efeae0':SUITC[Math.floor(r()*SUITC.length)];o.fw='suit';o.tie=Math.floor(r()*TIE.length);o.bow=r()<.4;o.sq=r()<.6}
  return o};
 G.dress=function(c,o){if(!o||!o.fw||!c||!c.g)return c;const g=c.g,w=.42+(o.body||0)*.5,d=.3+(o.body||0)*.28,sk=SKIN[o.skin]||'#d99a6c',col=o.tc_custom,fz=d/2;
  if(o.fw=='suit'){const lap=dk(col,col=='#efeae0'?.88:1.35),shirt='#f4f2ee';
   B(g,w*.34,.36,.012,shirt,0,.92,fz+.012);
   [-1,1].forEach(s=>{const l=B(g,w*.2,.42,.016,lap,s*w*.14,.9,fz+.02);l.rotation.z=s*.32});
   if(o.bow){B(g,.07,.05,.02,TIE[o.tie]=='#e8e4dc'?'#101014':TIE[o.tie],-.045,1.04,fz+.026);B(g,.07,.05,.02,TIE[o.tie]=='#e8e4dc'?'#101014':TIE[o.tie],.045,1.04,fz+.026);B(g,.03,.03,.024,'#000',0,1.04,fz+.028)}
   else{B(g,.05,.26,.016,TIE[o.tie],0,.9,fz+.024);B(g,.06,.05,.02,TIE[o.tie],0,1.035,fz+.026)}
   [.78,.66].forEach(y=>B(g,.03,.03,.02,dk(col,.6),0,y,fz+.016));
   if(o.sq)B(g,.08,.04,.02,['#f4f2ee','#b8923a','#a01c2e'][hs(col)%3],w*.3,1,fz+.018);
   c.arms.forEach(a=>{B(a,.18,.04,.23,shirt,0,-.47,0);B(a,.13,.1,.16,sk,0,-.54,0)});
   c.legs.forEach(l=>B(l,.16,.06,.34,'#0c0c10',0,-.46,.04))}
  else{const k=new THREE.Group();g.add(k);c.skirt=k;
   B(k,w+.04,.25,d+.06,col,0,.42,0);B(k,w+.14,.25,d+.16,col,0,.2,0);B(k,w+.24,.16,d+.26,dk(col,.9),0,.05,0);
   B(g,w*.6,.04,.02,'#d8b860',0,1.02,fz+.012);B(g,.05,.05,.02,'#f0e0a0',0,.98,fz+.016);
   [-1,1].forEach(s=>B(g,.05,.06,d*.8,col,s*w*.3,1.12,0))}
  return c};
 G.build=function(cf,opt){if(cf&&cf!==ch&&!cf.noXmas)cf=Object.assign({},cf,{noXmas:1});const c=buildChar(cf);c.cfg=cf;if(cf&&cf.fw)G.dress(c,cf);if(opt&&opt.face)G.face(c,cf,opt);return c};

 /* ================= smooth limbs and cheers ================= */
 /* every arm move goes through a damped target, so nothing ever snaps */
 const SA=(p,i,x,z,dt,r)=>{const a=p.arms[i];if(dt==null){a.rotation.x=x;a.rotation.z=z;return}a.rotation.x=damp(a.rotation.x,x,r||10,dt);a.rotation.z=damp(a.rotation.z,z,r||10,dt)};
 G.SA=SA;
 /* types: 0 V-wave, 1 fist pump, 2 overhead clap, 3 hands on cheeks (scream), 4 phone filming, 5 one-arm wave, 6 sign over head, 7 bounce clap, 8 hold shirt, 9 hold photo, 10 rest */
 G.arms=function(p,ty,t,dt,k){const ph=p.ph||0,s=Math.sin;k=k==null?1:k;let hop=0;
  switch(ty){
   case 0:{const w=s(t*6.5+ph)*.28;SA(p,0,-2.65+w*.5,-(.35+w),dt);SA(p,1,-2.65-w*.5,.35-w,dt);hop=.13;break}
   case 1:{const u=Math.max(0,s(t*5.5+ph));SA(p,1,-1.9-u*1.05,.12,dt,16);SA(p,0,-.25,-.1,dt);hop=.06*u;break}
   case 2:{const m=Math.pow((s(t*13+ph)+1)/2,1.6);SA(p,0,-2.95,m*.32-.08,dt,22);SA(p,1,-2.95,-(m*.32-.08),dt,22);hop=.05;break}
   case 3:{const b=s(t*9+ph)*.06;SA(p,0,-2.25+b,.78,dt);SA(p,1,-2.25-b,-.78,dt);hop=.08;break}
   case 4:{SA(p,1,-2.05+s(t*1.3+ph)*.06,-.05,dt);SA(p,0,-.35+s(t*2+ph)*.1,-.12,dt);hop=.02;break}
   case 5:{SA(p,1,-2.7,.25+s(t*8+ph)*.45,dt,16);SA(p,0,-.2,-.08,dt);hop=.04;break}
   case 6:{const b=s(t*4+ph)*.08;SA(p,0,-3.0+b,.13,dt);SA(p,1,-3.0+b,-.13,dt);hop=.07;break}
   case 7:{const m=Math.pow((s(t*14+ph)+1)/2,1.4);SA(p,0,-1.3,.1+m*.55,dt,22);SA(p,1,-1.3,-.1-m*.55,dt,22);hop=.07;break}
   case 8:{const j=s(t*7+ph)*.06*k;SA(p,0,-2.0+j,0,dt);SA(p,1,-2.0-j,0,dt);hop=.03*k;break}
   case 9:{const j=s(t*6+ph)*.05*k;SA(p,0,-1.7+j,.06,dt);SA(p,1,-1.7-j,-.06,dt);hop=.02*k;break}
   default:{SA(p,0,-.08+s(t*1.6+ph)*.03,-.06,dt,6);SA(p,1,-.08-s(t*1.6+ph)*.03,.06,dt,6)}}
  return hop*Math.abs(s(t*(ty==2||ty==7?7:5)+ph))};
 /* presenters: talk with the hands, nod, shift weight; idle hands folded in front; reading a card */
 G.talk=function(h,t,on,dt){const ph=h.ph||(h.ph=Math.random()*6),s=Math.sin,hd=h.g.userData.head;
  if(on){SA(h,1,-.75+s(t*2.2+ph)*.38,.1+s(t*1.7)*.12,dt,7);SA(h,0,-.45+s(t*1.6+ph+1.3)*.25,-.08-s(t*1.3+ph)*.1,dt,7);if(hd){hd.rotation.x=damp(hd.rotation.x,s(t*3.6+ph)*.07,8,dt);hd.rotation.y=damp(hd.rotation.y,s(t*.9+ph)*.18,4,dt)}G.say(h,.1)}
  else{SA(h,0,-.55,.42,dt,5);SA(h,1,-.55,-.42,dt,5);if(hd){hd.rotation.x=damp(hd.rotation.x,s(t*.8+ph)*.03,4,dt);hd.rotation.y=damp(hd.rotation.y,s(t*.4+ph)*.12,3,dt)}}
  h.g.rotation.z=s(t*.7+ph)*.012};

 /* ================= trophies: one model per category, Song of the Year keeps the gramophone ================= */
 const lat=(pts,m,seg)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||18),m);
 const ext=(shape,depth,m)=>{const ge=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:10});ge.center();return new THREE.Mesh(ge,m)};
 const plinth=t=>{t.add(lat([[0,0],[.26,0],[.26,.05],[.22,.05],[.22,.16],[.19,.16],[.19,.19],[0,.19]],marbM));const p=new THREE.Mesh(new THREE.BoxGeometry(.16,.05,.01),gold2M);p.position.set(0,.1,.222);t.add(p)};
 const BUILD={
  alb:t=>{plinth(t);t.add(lat([[0,.19],[.06,.19],[.04,.28],[0,.28]],goldM));const rec=new THREE.Group();rec.position.set(0,.6,0);t.add(rec);
   const d=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.03,40),goldM);d.rotation.x=Math.PI/2;rec.add(d);[.26,.21,.16].forEach(r=>{const g2=new THREE.Mesh(new THREE.TorusGeometry(r,.006,4,40),gold2M);g2.position.z=.017;rec.add(g2);const g3=g2.clone();g3.position.z=-.017;rec.add(g3)});
   const lb=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.036,24),new THREE.MeshLambertMaterial({color:'#8a1424'}));lb.rotation.x=Math.PI/2;rec.add(lb);
   const fr=new THREE.Mesh(new THREE.TorusGeometry(.33,.025,6,40),gold2M);rec.add(fr)},
  roty:t=>{plinth(t);t.add(lat([[0,.19],[.08,.19],[.05,.23],[.022,.26],[.022,.52],[0,.52]],goldM));
   const y=new THREE.Mesh(new THREE.TorusGeometry(.13,.018,6,24,Math.PI),gold2M);y.position.set(0,.66,0);y.rotation.z=Math.PI;t.add(y);
   const cap=lat([[0,.52],[.1,.55],[.13,.64],[.13,.76],[.1,.84],[0,.86]],goldM,22);t.add(cap);
   for(let i=0;i<6;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.132,.008,4,24),gold2M);r.rotation.x=Math.PI/2;r.position.y=.58+i*.045;t.add(r)}},
  bna:t=>{plinth(t);t.add(lat([[0,.19],[.05,.19],[.025,.24],[.025,.52],[0,.52]],goldM));const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,r=i%2?.12:.29;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}sh.closePath();const st=ext(sh,.06,goldM);st.position.y=.78;t.add(st)},
  rap:t=>{plinth(t);const cr=lat([[0,.19],[.2,.19],[.21,.24],[.19,.38],[0,.38]],goldM,10);t.add(cr);for(let i=0;i<5;i++){const a=i/5*Math.PI*2,sp=new THREE.Mesh(new THREE.ConeGeometry(.05,.16,6),gold2M);sp.position.set(Math.cos(a)*.17,.45,Math.sin(a)*.17);t.add(sp);const j=new THREE.Mesh(new THREE.SphereGeometry(.028,8,6),new THREE.MeshLambertMaterial({color:['#c01430','#2050c0','#20a050'][i%3]}));j.position.set(Math.cos(a)*.205,.29,Math.sin(a)*.205);t.add(j)}
   const mic=lat([[0,.38],[.03,.38],[.03,.6],[.07,.64],[.075,.74],[0,.78]],goldM);t.add(mic)},
  dance:t=>{plinth(t);t.add(lat([[0,.19],[.04,.19],[.025,.24],[.025,.46],[0,.46]],goldM));const band=new THREE.Mesh(new THREE.TorusGeometry(.2,.028,8,28,Math.PI),goldM);band.position.y=.62;t.add(band);
   [-1,1].forEach(s=>{const cup=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.06,20),gold2M);cup.rotation.z=Math.PI/2;cup.position.set(s*.2,.6,0);t.add(cup);const pad=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.02,20),blkM);pad.rotation.z=Math.PI/2;pad.position.set(s*.165,.6,0);t.add(pad)})},
  rock:t=>{plinth(t);const sh=new THREE.Shape();sh.moveTo(0,-.22);sh.bezierCurveTo(.2,-.22,.2,-.02,.1,0);sh.bezierCurveTo(.18,.06,.16,.16,.05,.14);sh.lineTo(-.05,.14);sh.bezierCurveTo(-.16,.16,-.18,.06,-.1,0);sh.bezierCurveTo(-.2,-.02,-.2,-.22,0,-.22);
   const body=ext(sh,.05,goldM);body.position.y=.42;t.add(body);const nk=new THREE.Mesh(new THREE.BoxGeometry(.045,.42,.03),gold2M);nk.position.y=.75;t.add(nk);const hd=new THREE.Mesh(new THREE.BoxGeometry(.08,.1,.03),goldM);hd.position.y=1;t.add(hd);
   const pick=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.06,10),blkM);pick.rotation.x=Math.PI/2;pick.position.set(0,.4,.04);t.add(pick)},
  pop:t=>{plinth(t);const hd=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),goldM);hd.scale.set(1.25,.85,.7);hd.rotation.z=.4;hd.position.set(-.04,.32,0);t.add(hd);
   const stem=new THREE.Mesh(new THREE.BoxGeometry(.035,.58,.035),goldM);stem.position.set(.075,.6,0);t.add(stem);const fl=new THREE.Shape();fl.moveTo(0,0);fl.bezierCurveTo(.14,-.04,.18,-.14,.1,-.26);fl.bezierCurveTo(.13,-.14,.08,-.1,0,-.09);fl.closePath();const f=ext(fl,.03,gold2M);f.position.set(.15,.78,0);t.add(f)},
  rnb:t=>{plinth(t);t.add(lat([[0,.19],[.04,.19],[.025,.24],[.025,.4],[0,.4]],goldM));const sh=new THREE.Shape();sh.moveTo(0,-.2);sh.bezierCurveTo(-.05,-.15,-.26,-.02,-.2,.1);sh.bezierCurveTo(-.15,.2,-.04,.18,0,.09);sh.bezierCurveTo(.04,.18,.15,.2,.2,.1);sh.bezierCurveTo(.26,-.02,.05,-.15,0,-.2);const h2=ext(sh,.08,goldM);h2.position.y=.6;t.add(h2)},
  country:t=>{plinth(t);t.add(lat([[0,.19],[.04,.19],[.025,.24],[.025,.4],[0,.4]],goldM));const hat=lat([[0,.4],[.32,.41],[.33,.44],[.18,.44],[.15,.62],[.06,.6],[0,.64]],goldM,24);hat.scale.z=.8;t.add(hat);const bd=new THREE.Mesh(new THREE.CylinderGeometry(.172,.17,.04,24),new THREE.MeshLambertMaterial({color:'#5a1a10'}));bd.position.y=.48;bd.scale.z=.8;t.add(bd)}};
 const CATK=n=>/song of the year/i.test(n)?'soty':/album of the year/i.test(n)?'alb':/record/i.test(n)?'roty':/new artist/i.test(n)?'bna':/rap/i.test(n)?'rap':/dance/i.test(n)?'dance':/rock/i.test(n)?'rock':/pop/i.test(n)?'pop':/r&b/i.test(n)?'rnb':/country/i.test(n)?'country':'soty';
 G.trophy=function(name,sc){const k=CATK(name||'');if(k=='soty'||!BUILD[k])return X.gramo(sc);const t=new THREE.Group();BUILD[k](t);t.scale.setScalar(sc||1);return t};
 G.swap=function(holder,name){while(holder.children.length)holder.remove(holder.children[0]);holder.add(G.trophy(name,1))};

 /* ================= cloth: a fan's T-shirt ================= */
 function Cloth(parent,tex,W,H,nx,ny){const ge=new THREE.PlaneGeometry(W,H,nx-1,ny-1),pos=ge.attributes.position,n=nx*ny,P=new Float32Array(n*3),O=new Float32Array(n*3),pin=new Array(n).fill(null),C=[];
  const m=new THREE.Mesh(ge,new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide,alphaTest:.5}));m.frustumCulled=false;parent.add(m);
  const id=(i,j)=>j*nx+i,dx=W/(nx-1),dy=H/(ny-1);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(i<nx-1)C.push([id(i,j),id(i+1,j),dx]);if(j<ny-1)C.push([id(i,j),id(i,j+1),dy]);if(i<nx-1&&j<ny-1){C.push([id(i,j),id(i+1,j+1),Math.hypot(dx,dy)]);C.push([id(i+1,j),id(i,j+1),Math.hypot(dx,dy)])}}
  const o={m,P,O,pin,nx,ny,W,H,
   place(a,b){/* hang straight down between two points */for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=i/(nx-1),k=id(i,j)*3;P[k]=lerp(a.x,b.x,u);P[k+1]=lerp(a.y,b.y,u)-j*dy;P[k+2]=lerp(a.z,b.z,u);O[k]=P[k];O[k+1]=P[k+1];O[k+2]=P[k+2]}},
   step(dt,t,wind){dt=Math.min(dt,.033);const sub=3,h=dt/sub,g=-9.8*h*h;
    for(let s=0;s<sub;s++){for(let q=0;q<n;q++){const k=q*3;if(pin[q]){P[k]=pin[q].x;P[k+1]=pin[q].y;P[k+2]=pin[q].z;O[k]=P[k];O[k+1]=P[k+1];O[k+2]=P[k+2];continue}
      const vx=(P[k]-O[k])*.985,vy=(P[k+1]-O[k+1])*.985,vz=(P[k+2]-O[k+2])*.985;O[k]=P[k];O[k+1]=P[k+1];O[k+2]=P[k+2];
      const wv=wind*(.6+.4*Math.sin(t*3.1+q*.37))*h*h;P[k]+=vx+wv*.6;P[k+1]+=vy+g;P[k+2]+=vz+wv}
     for(let it=0;it<4;it++)for(const c of C){const a=c[0]*3,b=c[1]*3,ex=P[b]-P[a],ey=P[b+1]-P[a+1],ez=P[b+2]-P[a+2],d=Math.hypot(ex,ey,ez)||1e-6,df=(d-c[2])/d*.5,pa=pin[c[0]],pb=pin[c[1]];
      if(pa&&pb)continue;const fa=pa?0:pb?1:.5,fb=pb?0:pa?1:.5;P[a]+=ex*df*2*fa;P[a+1]+=ey*df*2*fa;P[a+2]+=ez*df*2*fa;P[b]-=ex*df*2*fb;P[b+1]-=ey*df*2*fb;P[b+2]-=ez*df*2*fb}}
    for(let q=0;q<n;q++){pos.setXYZ(q,P[q*3],P[q*3+1],P[q*3+2])}pos.needsUpdate=true;ge.computeVertexNormals();ge.computeBoundingSphere()},
   /* a point on the cloth at texture u,v (0..1, v down), in the parent's space */
   at(u,v,out){const fx=clamp(u,0,1)*(nx-1),fy=clamp(v,0,1)*(ny-1),i=Math.min(nx-2,Math.floor(fx)),j=Math.min(ny-2,Math.floor(fy)),a=fx-i,b=fy-j,g2=(ii,jj,c)=>P[id(ii,jj)*3+c];
    for(let c=0;c<3;c++){const v0=lerp(g2(i,j,c),g2(i+1,j,c),a),v1b=lerp(g2(i,j+1,c),g2(i+1,j+1,c),a);out.setComponent(c,lerp(v0,v1b,b))}return out},
   idx:id};
  return o}

 /* ================= signatures: your own (S.sig from Label HQ) or one made from your name ================= */
 function sigStrokes(){try{const s=S.sig&&S.sig.s;if(Array.isArray(s)&&s.length){const pts=[];s.forEach(st=>st.forEach(p=>pts.push(Array.isArray(p)?p:[p.x,p.y])));if(pts.length>4){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});const w=x1-x0||1,h=y1-y0||1,sc=1/Math.max(w,h*2.2);
    return s.map(st=>st.map(p=>{const q=Array.isArray(p)?p:[p.x,p.y];return[(q[0]-x0)*sc*(w>h*2.2?1:1),(q[1]-y0)*sc+(.5-h*sc)/2]})).filter(st=>st.length>1)}}}catch(e){}
  /* made from the name: a looping cursive line with one capital swoop and an underline flourish */
  const nm=String(S.artist||'Star').replace(/[^A-Za-z ]/g,'')||'Star',r=awRng(hs(nm)),st=[],L=Math.min(10,nm.length),out=[];
  st.push([0,.62]);st.push([.03,.15]);st.push([.08,.6]);st.push([.02,.42]);st.push([.12,.38]);
  for(let i=1;i<L;i++){const x=.12+i*(.8/L),a=.18+r()*.14,up=nm[i]==nm[i].toUpperCase()&&nm[i]!=' ';for(let k=0;k<6;k++){const u=k/6,ang=u*Math.PI*2;st.push([x+u*(.8/L)+Math.sin(ang)*.012,.5-Math.sin(ang)*a*(up?1.6:1)*.5-(k==3&&r()<.3?.15:0)])}}
  out.push(st);const ul=[];for(let k=0;k<10;k++){const u=k/9;ul.push([.05+u*.9,.8+Math.sin(u*Math.PI)*.08-u*.06])}out.push(ul);return out}
 /* draw strokes up to progress p (0..1) into a rectangle; returns the current pen point (u,v in canvas px) */
 function drawSig(x,strokes,p,rx,ry,rw,rh,ink){let tot=0;strokes.forEach(s=>tot+=s.length-1);let left=p*tot,last=null;x.strokeStyle=ink;x.lineWidth=Math.max(1.6,rw/42);x.lineCap=x.lineJoin='round';
  for(const s of strokes){if(left<=0)break;x.beginPath();x.moveTo(rx+s[0][0]*rw,ry+s[0][1]*rh);last=[rx+s[0][0]*rw,ry+s[0][1]*rh];for(let i=1;i<s.length&&left>0;i++){const f=Math.min(1,left),a=s[i-1],b=s[i],px=rx+lerp(a[0],b[0],f)*rw,py=ry+lerp(a[1],b[1],f)*rh;x.lineTo(px,py);last=[px,py];left-=1}x.stroke()}return last}

 /* ================= items fans hold out ================= */
 function shirtCanvas(col,print,ink){return cvs(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=col;x.beginPath();x.moveTo(30,6);x.lineTo(50,4);x.quadraticCurveTo(64,16,78,4);x.lineTo(98,6);x.lineTo(126,30);x.lineTo(110,48);x.lineTo(100,40);x.lineTo(100,124);x.lineTo(28,124);x.lineTo(28,40);x.lineTo(18,48);x.lineTo(2,30);x.closePath();x.fill();
  x.strokeStyle=dk(col,.8);x.lineWidth=2;x.stroke();x.fillStyle=dk(col,.85);x.fillRect(28,118,72,6);x.beginPath();x.arc(64,6,13,0,Math.PI);x.fillStyle=dk(col,.75);x.fill();
  x.fillStyle=print;x.font='bold 13px Silkscreen,monospace';x.textAlign='center';x.fillText(String(S.artist||'').toUpperCase().slice(0,10),64,96);x.fillRect(46,100,36,3)})}
 function photoCanvas(){return cvs(128,96,(x,w,h)=>{x.fillStyle='#f4efe4';x.fillRect(0,0,w,h);const k=cvs(48,36,(y)=>{y.fillStyle='#3a1a2e';y.fillRect(0,0,48,36);y.fillStyle='#b8923a';y.fillRect(0,30,48,6);try{drawFace(y,Object.assign({},ch),16,6)}catch(e){y.fillStyle=SKIN[ch.skin]||'#d99a6c';y.fillRect(18,8,12,12)}});
  x.imageSmoothingEnabled=false;x.drawImage(k,6,6,116,84);x.strokeStyle='#b8923a';x.lineWidth=3;x.strokeRect(5,5,118,86)})}
 function signCanvas(txt,bg,fg){return cvs(128,64,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textAlign='center';let fs=22;x.font='bold '+fs+'px Silkscreen,monospace';while(x.measureText(txt).width>w-10&&fs>9){fs--;x.font='bold '+fs+'px Silkscreen,monospace'}x.fillText(txt,w/2,h/2+fs/3);x.strokeStyle=fg;x.lineWidth=3;x.strokeRect(3,3,w-6,h-6)})}
 const texOf=c=>{const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.magFilter=THREE.NearestFilter;return t};

 /* ================= first-person arms ================= */
 function Arms(parent){const root=new THREE.Group();parent.add(root);root.visible=false;const sk=SKIN[ch.skin]||'#d99a6c',suit='#15151b';
  const mk=s=>{const a=new THREE.Group();root.add(a);const sl=new THREE.Mesh(new THREE.BoxGeometry(.105,.11,1).translate(0,0,.5),M(suit));a.add(sl);const cuff=new THREE.Mesh(new THREE.BoxGeometry(.112,.117,.035),M('#f4f2ee'));a.add(cuff);
   const hand=new THREE.Group();a.add(hand);B(hand,.085,.055,.1,sk,0,0,.05);B(hand,.075,.035,.06,sk,0,.004,.125);B(hand,.028,.03,.06,sk,-s*.05,.012,.06);return{a,sl,cuff,hand}};
  const R=mk(1),L=mk(-1);const pen=new THREE.Group();R.hand.add(pen);B(pen,.016,.016,.16,'#111114',0,.02,.12);B(pen,.018,.018,.04,'#e8e8ec',0,.02,.04);
  const SH={r:new V3(.34,-.46,.1),l:new V3(-.34,-.46,.1)},REST={r:new V3(.3,-.7,-.2),l:new V3(-.3,-.7,-.2)},cur={r:REST.r.clone(),l:REST.l.clone()};
  const place=(A,sh,hp)=>{const d=v2.copy(hp).sub(sh),len=Math.max(.15,d.length());A.a.position.copy(sh);A.a.quaternion.setFromUnitVectors(v3.set(0,0,1),d.normalize());const sl=len-.1;A.sl.scale.z=sl;A.cuff.position.z=sl;A.hand.position.z=sl+.005};
  return{root,pen,
   /* targets in camera-local space (or null for rest); k eases between rest and the target */
   update(cam,g,tr,tl,k,dt){root.position.copy(cam.position).sub(g.position);root.quaternion.copy(cam.quaternion);root.visible=k>.01;
    const want=(t,rest)=>t?v1.copy(rest).lerp(t,smooth(k)):v1.copy(rest);
    cur.r.lerp(want(tr,REST.r),1-Math.exp(-dt*18));place(R,SH.r,cur.r);cur.l.lerp(want(tl,REST.l),1-Math.exp(-dt*14));place(L,SH.l,cur.l);pen.visible=!!tr},
   toLocal(w,out){root.updateMatrixWorld(true);return root.worldToLocal(out.copy(w))}}}

 /* ================= snapshot: render a camera into a picture ================= */
 G.snap=function(camO,w,h){let rt=null;try{rt=new THREE.WebGLRenderTarget(w,h);rt.texture.encoding=renderer.outputEncoding;const prev=renderer.getRenderTarget();camO.aspect=w/h;camO.updateProjectionMatrix();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,camO);
   const buf=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(rt,0,0,w,h,buf);renderer.setRenderTarget(prev);
   const c=cvs(w,h),x=c.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(buf.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);x.putImageData(im,0,0);
   x.fillStyle='rgba(255,240,220,.06)';x.fillRect(0,0,w,h);return c.toDataURL('image/jpeg',.86)}catch(e){console.warn('awards snap',e);return null}finally{if(rt)rt.dispose()}};
 /* red carpet posts keep their picture for the session; after a reload they get a drawn step-and-repeat picture */
 {const pp0=postPic;postPic=function(p){try{if(p&&p.awd){if(PICS[p.id])return PICS[p.id];const c=cvs(160,200,(x,w,h)=>{x.fillStyle='#3a1420';x.fillRect(0,0,w,h);x.fillStyle='#b8923a';for(let r=0;r<8;r++)for(let k=0;k<5;k++)if((r+k)%2)x.fillRect(k*34+(r%2?17:0),r*26+8,10,10);x.fillStyle='#a8182c';x.fillRect(0,170,w,30);
     const f=cvs(48,36,y=>{try{drawFace(y,p.cfg||ch,16,4)}catch(e){}});x.imageSmoothingEnabled=false;x.drawImage(f,8,36,144,108);x.fillStyle='#e6c473';x.font='bold 11px Silkscreen,monospace';x.textAlign='center';x.fillText('GRAMOPHONE AWARDS',w/2,190)});return PICS[p.id]=c.toDataURL()}}catch(e){}return pp0.apply(this,arguments)}}

 /* ================= poses for the photo wall ================= */
 const POSES=[
  ['Classic','proud',(c,t,dt)=>{SA(c,0,-.15,-.75,dt,8);SA(c,1,-.05,.08,dt,8);return{ry:.25,hy:-.1}}],
  ['Peace sign','grin',(c,t,dt)=>{SA(c,1,-2.55,-.55,dt,8);SA(c,0,-.1,-.1,dt,8);return{ry:0,hy:0,hz:-.12}}],
  ['Wave','excited',(c,t,dt)=>{SA(c,1,-2.7,.3+Math.sin(t*7)*.4,dt,14);SA(c,0,-.1,-.08,dt,8);return{ry:.1,hy:0}}],
  ['Point','smirk',(c,t,dt)=>{SA(c,1,-1.6,.05,dt,8);SA(c,0,-.15,-.7,dt,8);return{ry:-.15,hy:.05}}],
  ['Arms crossed','cool',(c,t,dt)=>{SA(c,0,-1.25,.95,dt,8);SA(c,1,-1.15,-.95,dt,8);return{ry:.2,hy:-.15,hz:.06}}],
  ['Over the shoulder','smirk',(c,t,dt)=>{SA(c,0,-.05,-.1,dt,8);SA(c,1,-.05,.1,dt,8);return{ry:1.0,hy:-.85,hz:.08}}]];

 /* ================= the arrival (plaza) and the walk to your seat (hall) ================= */
 G.arrival=function(C){const {g,pz,PZ,A,N,YOU}=C,steps=[];const O=AWC,cam=O.cam;
  let hidden=[];const hallVis=on=>{if(!on){hidden=g.children.filter(o=>o.visible&&o!==pz&&!o.isLight&&o!==C.armsHost&&o.type!=='Object3D');hidden.forEach(o=>o.visible=false)}else{hidden.forEach(o=>o.visible=true);hidden=[]}};C.hallVis=hallVis;
  /* people: my fans replace the show's twenty plain ones; the twelve photographers on the riser stay */
  C.crowdP.slice(12).forEach(c=>c.g.visible=false);
  C.reporter.g.position.set(1.5,0,16.6);C.reporter.g.rotation.y=-Math.PI/2;G.face(C.reporter,C.reporter.cfg||{eyes:1,skin:3,hair:5,hc:3},{emo:'happy',look:'cam'});
  const fans=[],R=awRng(N.no*977+3),casual=()=>{const cf=C.casual();if(cf.eyes==4)cf.eyes=0;cf.ac=-1;return cf};
  const SIGNS=['WE ♥ '+String(YOU).toUpperCase(),'MARRY ME!!','SIGN MY SHIRT','#1 FAN',String(YOU).toUpperCase(),'GRAMMY WHO?','SONG OF THE YEAR'];
  [-1,1].forEach(s=>{for(let row=0;row<2;row++)for(let k=0;k<13;k++){const z=18+k*1.0+(row?.5:0)+(R()-.5)*.2,x=s*(2.95+row*.8+(R()-.5)*.1);
    const cf=casual(),c=G.build(cf,{face:row==0,emo:'excited',look:'cam'});c.g.position.set(x,0,z);c.g.rotation.y=s>0?-Math.PI/2:Math.PI/2;c.ry0=c.g.rotation.y;pz.add(c.g);c.ph=R()*6;c.side=s;
    c.ty=[0,1,2,3,4,5,6,7,0,2,5,7][Math.floor(R()*12)];c.sp=.8+R()*.5;
    if(c.ty==4){const ph=new THREE.Group();c.arms[1].add(ph);B(ph,.1,.16,.02,'#111',0,-.6,.06);B(ph,.085,.14,.004,'*9ad8ff',0,-.6,.072)}
    if(c.ty==6){const t=texOf(signCanvas(SIGNS[Math.floor(R()*SIGNS.length)],['#f4efe4','#ffe36a','#ff8ab8','#9ad8ff'][Math.floor(R()*4)],'#1a1020'));const p=new THREE.Mesh(new THREE.PlaneGeometry(.9,.45),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));p.position.set(0,2.05,.18);c.g.add(p);c.signP=p}
    fans.push(c)}});
  /* the three you sign for: front row, a photo on the left, a white shirt on the right, a black shirt on the left */
  const pickFan=(s,z)=>fans.filter(f=>f.side==s&&Math.abs(f.g.position.x)<3.3).sort((a,b)=>Math.abs(a.g.position.z-z)-Math.abs(b.g.position.z-z))[0];
  const SIG=sigStrokes();
  const signers=[[-1,27,'photo'],[1,24,'shirt','#f4f2ee','#e0405a','#15151a'],[-1,20.6,'shirt','#2c3a5a','#e6c473','#f2d36a']].map(q=>{const f=pickFan(q[0],q[1]);f.ty=q[2]=='photo'?9:8;f.signP&&(f.signP.visible=false);if(!f.fk)G.face(f,f.cfg,{emo:'excited',look:'cam'});
   const it={f,kind:q[2],done:0,prog:0};
   if(q[2]=='photo'){const c0=photoCanvas(),cv=cvs(128,96),tx=texOf(cv);it.base=c0;it.cv=cv;it.tex=tx;cv.getContext('2d').drawImage(c0,0,0);const m=new THREE.Mesh(new THREE.PlaneGeometry(.5,.375,6,4),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));pz.add(m);it.mesh=m;it.rect=[18,46,92,36];it.ink='#14141a'}
   else{const c0=shirtCanvas(q[3],q[4]),cv=cvs(128,128),tx=texOf(cv);it.base=c0;it.cv=cv;it.tex=tx;cv.getContext('2d').drawImage(c0,0,0);it.cl=Cloth(pz,tx,.64,.72,8,9);it.rect=[38,34,52,36];it.ink=q[5];it.pinned=0}
   return it});
  /* hands of a fan, in plaza space */
  const handP=(c,i,out)=>{c.arms[i].localToWorld(out.set(0,-.52,.02));return pz.worldToLocal(out)};
  const updItems=(t,dt)=>signers.forEach(it=>{const f=it.f;f.g.updateMatrixWorld(true);const a=handP(f,0,new V3()),b=handP(f,1,new V3());
   if(it.cl){if(!it.pinned){it.cl.place(a,b);it.pinned=1}it.cl.pin[0]=a;it.cl.pin[it.cl.nx-1]=b;const mid=Math.floor(it.cl.nx/2);it.cl.pin[mid]=null;
    it.cl.step(dt,t,it.wind||.9)}
   else{/* the photo is held up facing you, with a little wobble */const m=it.mesh;m.position.copy(a).lerp(b,.5);m.position.y+=.1;m.updateMatrixWorld();m.lookAt(AWC.cam.position);m.rotateX(-.12+Math.sin(t*5+f.ph)*.03);m.rotateZ(Math.sin(t*3.3+f.ph)*.04)}});
  const itemAt=(it,u,v,out)=>{if(it.cl){it.cl.at(u,v,out);return pz.localToWorld(out)}const m=it.mesh;out.set((u-.5)*.5,(.5-v)*.375,.005);return m.localToWorld(out)};

  /* the walk: first person, timeline of segments */
  const W={x:.9,z:31.6,y:0,yaw:Math.PI,pitch:-.04,yo:0,side:1,sideT:0,bob:0,seg:0,s:0,arm:0,tr:null,tl:null,done:0};
  const arms=Arms(g);C.armsHost=arms.root;
  const seg=[{w:[0,28.6]},{sign:0},{w:[0,24.4]},{sign:1},{w:[0,21]},{sign:2},{w:[0,14.2]},{w:[-1.2,12]}];
  const stopAt=it=>[it.f.side*1.38,it.f.g.position.z];
  const fpCam=()=>{const cp=Math.cos(W.pitch),y=1.5+W.y+Math.sin(W.bob)*.022,a=W.yaw+W.yo;return{p:[W.x,y,PZ+W.z],l:[W.x+Math.sin(a)*cp,y+Math.sin(W.pitch),PZ+W.z+Math.cos(a)*cp]}};
  const fanTick=(t,dt,focus)=>{fans.forEach(f=>{const it=signers.find(q=>q.f===f);let ty=f.ty,k=1;if(it){ty=it.done?(it.cheer>0?0:(it.kind=='photo'?9:8)):(it.kind=='photo'?9:8);k=focus===it?.3:1}
    const hop=G.arms(f,ty,t*f.sp,dt,k);f.g.position.y=damp(f.g.position.y,hop,18,dt);
    /* heads follow you */const hd=f.g.userData.head;if(hd){const dx=W.x-f.g.position.x,dz=W.z-f.g.position.z,want=angD(f.ry0,Math.atan2(dx,dz));hd.rotation.y=damp(hd.rotation.y,clamp(want,-.9,.9),5,dt);hd.rotation.x=damp(hd.rotation.x,(ty==3?.12:0)+Math.sin(t*6+f.ph)*.04,6,dt)}
    if(f.fk&&!it){const e=ty==3?'scream':(Math.sin(t*.7+f.ph*3)>.6?'shock':'excited');if(f.fk.emo!=e)G.emo(f,e)}});
   signers.forEach(it=>{if(it.cheer>0)it.cheer-=dt})};
  /* caption: reporter commentary while you walk */
  steps.push({min:4.2,lines:[['NINA OKAFOR · RED CARPET','We are live outside the Golden Hall on the biggest night in music, and the sun is setting on the red carpet.']],
   on:()=>{C.phase('plaza');C.screen([['',1,'#fff','',0]]);C.lower('Red carpet',X.ord(N.no)+' Gramophone Awards');C.you.g.visible=false;A.flash=1;hallVis(false);C.youP.g.visible=false;cam.fov=46},
   tick:dt=>{fanTick(A.t,dt);updItems(A.t,dt)},cam:u=>{const e=ease(u);return{p:[lerp(-9,-2.4,e),lerp(7.5,2.6,e),PZ+lerp(40,35.5,e)],l:[lerp(0,.9,e),lerp(1.5,1.4,e),PZ+lerp(24,31,e)]}},off:()=>{C.fadeCut()}});
  steps.push({min:6,lines:[['NINA OKAFOR · RED CARPET','And here comes '+YOU+'! Nominated in '+N.list.length+' categor'+(N.list.length==1?'y':'ies')+' tonight.'],['NINA OKAFOR · RED CARPET','Listen to these fans! Everybody wants an autograph.']],
   on:()=>{A.fp=1;cam.fov=68;W.seg=0;W.s=0},
   tick:dt=>{const t=A.t,sg=seg[W.seg];let focus=null;
    if(sg&&sg.w){const tx=sg.w[0],tz=sg.w[1],dx=tx-W.x,dz=tz-W.z,d=Math.hypot(dx,dz),sp=1.25*dt;W.arm=damp(W.arm,0,6,dt);
     if(d<=sp+.01){W.x=tx;W.z=tz;W.seg++}else{W.x+=dx/d*sp;W.z+=dz/d*sp;const hd=Math.atan2(dx,dz);W.yaw+=angD(W.yaw,hd)*(1-Math.exp(-dt*4));W.bob+=dt*8.2}
     /* look around: glance left and right at the cheering fans, sometimes at the photographers */
     W.sideT-=dt;if(W.sideT<=0){W.side=-W.side;W.sideT=1.6+Math.random()*1.4}W.yo=damp(W.yo,W.side*.72,2.2,dt);W.pitch=damp(W.pitch,-.05+Math.sin(t*.9)*.04,3,dt);W.tr=W.tl=null}
    else if(sg&&sg.sign!=null){const it=signers[sg.sign],T=W.s+=dt,st=stopAt(it);focus=it;
     /* step over to the fan */const dx=st[0]-W.x,dz=st[1]+.25-W.z;W.x=damp(W.x,st[0],5,dt);W.z=damp(W.z,st[1]+.25,5,dt);if(Math.hypot(dx,dz)>.05)W.bob+=dt*6;
     const c=itemAt(it,.5,.5,new V3());const ex=O.ox+W.x,ez=O.oz+PZ+W.z,want=Math.atan2(c.x-ex,c.z-ez);W.yaw+=angD(W.yaw+W.yo,want)*(1-Math.exp(-dt*5));W.yo=damp(W.yo,0,5,dt);
     W.pitch=damp(W.pitch,Math.atan2(c.y-(1.5+W.y),Math.hypot(c.x-ex,c.z-ez)),5,dt);
     if(T<.35)it.f.fk&&G.emo(it.f,'shock');
     const P0=.9,P1=3.0;
     if(T>.5&&T<P1+.35){W.arm=damp(W.arm,1,7,dt);const p=clamp((T-P0)/(P1-P0),0,1);
      const x=it.cv.getContext('2d');x.clearRect(0,0,it.cv.width,it.cv.height);x.drawImage(it.base,0,0);const r=it.rect,pt=drawSig(x,SIG,p,r[0],r[1],r[2],r[3],it.ink)||[r[0],r[1]+r[3]/2];it.tex.needsUpdate=true;
      const u=pt[0]/it.cv.width,v=pt[1]/it.cv.height,tip=itemAt(it,u,v,new V3());cam.updateMatrixWorld();const tl=arms.toLocal(tip,new V3());tl.z+=.012;
      /* hand sits behind the pen tip; the pen lifts off between strokes */
      const lift=p>0&&p<1?0:.05;W.tr=tl.clone().add(v1.set(.02,-.06+lift,.13));
      const hold=it.cl?itemAt(it,.5,.95,new V3()):itemAt(it,.04,.6,new V3());const hl=arms.toLocal(hold,new V3());W.tl=hl.add(v1.set(-.02,-.04,.08));
      if(it.cl){/* your other hand holds the hem so it does not swing away */const bi=it.cl.idx(Math.floor(it.cl.nx/2),it.cl.ny-1);if(!it.cl.pin[bi])it.cl.pin[bi]=pz.worldToLocal(itemAt(it,.5,1,new V3()).clone());}
      if(Math.random()<dt*14&&p<1&&p>0)nz(.05,3200+Math.random()*1500,.04,2,'bandpass');
      it.f.fk&&G.emo(it.f,'focus')}
     else if(T>=P1+.35){W.arm=damp(W.arm,0,6,dt);if(!it.done){it.done=1;it.cheer=2.8;it.wind=3.2;if(it.cl)it.cl.pin.forEach((q,i)=>{if(i!=0&&i!=it.cl.nx-1)it.cl.pin[i]=null});snd('pop');it.f.fk&&G.emo(it.f,'scream');it.f.ty=0}}
     if(T>P1+1.15){W.s=0;W.seg++}}
    else{W.done=1;W.arm=damp(W.arm,0,6,dt)}
    fanTick(t,dt,focus);updItems(t,dt);signers.forEach(it=>{if(it.done&&it.cheer<=0&&it.wind>1)it.wind=damp(it.wind,1,1,dt)})},
   post:(c,dt)=>arms.update(c,g,W.tr,W.tl,W.arm,dt),
   done:()=>W.done,cam:()=>fpCam(),off:()=>{A.fp=0;arms.root.visible=false;C.fadeCut()}});
  /* the photo wall: third person, pick a pose and lock it in */
  const youP=C.youP;let PI=0,locked=0,ui=null;
  const camW=()=>({p:[-.2,1.45,PZ+11.3],l:[-4.5,1.15,PZ+11]});
  steps.push({min:1.5,lines:[['NINA OKAFOR · RED CARPET','Over to the photo wall. Give them your best look!']],
   on:()=>{A.flash=1;cam.fov=36;youP.g.visible=true;youP.g.position.set(-4.5,0,11);youP.g.rotation.y=Math.PI/2;G.face(youP,youP.cfg||ch,{emo:'proud',look:'cam'});
    ui=document.createElement('div');ui.id='awpose';ui.style.cssText='position:absolute;right:3%;top:18%;width:min(270px,44vw);background:rgba(21,12,26,.94);border:3px solid #b8923a;border-radius:3px;padding:12px;pointer-events:auto;color:#f4ead8;font-family:Silkscreen,monospace';
    ui.innerHTML='<div style="color:#e6c473;font-size:15px;margin-bottom:8px">PHOTO WALL · PICK A POSE</div>'+POSES.map((p,i)=>`<button data-i="${i}" style="display:block;width:100%;margin:4px 0;text-align:left;padding:7px 10px">${i+1}. ${p[0]}</button>`).join('')+'<button id=awlock class=go style="display:block;width:100%;margin-top:10px;padding:10px">Lock it in</button>';
    C.wrap.appendChild(ui);const paint=()=>ui.querySelectorAll('[data-i]').forEach(b=>{b.style.outline=+b.dataset.i==PI?'2px solid #e6c473':'none';b.style.background=+b.dataset.i==PI?'#4a2c3a':''});
    ui.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{PI=+b.dataset.i;paint();snd('pop')});ui.querySelector('#awlock').onclick=()=>{locked=1;snd('chime')};paint();
    C.kp=e=>{if(/^[1-6]$/.test(e.key)){PI=+e.key-1;paint();snd('pop')}if(e.key=='Enter'||e.key==' '){e.preventDefault();e.stopImmediatePropagation();locked=1}};addEventListener('keydown',C.kp,true)},
   tick:dt=>{const t=A.t,p=POSES[PI],r=p[2](youP,t,dt);youP.g.rotation.y=damp(youP.g.rotation.y,Math.PI/2+r.ry,6,dt);const hd=youP.g.userData.head;if(hd){hd.rotation.y=damp(hd.rotation.y,r.hy||0,6,dt);hd.rotation.z=damp(hd.rotation.z,r.hz||0,6,dt)}if(youP.fk&&youP.fk.emo!=p[1])G.emo(youP,p[1]);
    youP.g.position.y=Math.sin(t*1.6)*.006;fanTick(t,dt);updItems(t,dt)},
   done:()=>locked,cam:u=>{const c=camW();c.p[0]+=Math.sin(A.t*.4)*.25;return c},off:()=>{if(ui)ui.remove();removeEventListener('keydown',C.kp,true)}});
  /* flashes go off, three frames are kept, the best goes up on Instagrime and into the Fern Times */
  const shots=[];
  steps.push({min:3.2,lines:[],
   on:()=>{A.flash=2;shots.length=0},
   tick:dt=>{const t=A.t,p=POSES[PI];p[2](youP,t,dt);if(Math.random()<dt*9)nz(.05,5200,.05,1,'highpass');
    [[.7,[2.2,1.5,11.6],[-4.5,1.4,11]],[1.5,[1.4,1.25,10.2],[-4.5,1.45,11]],[2.3,[3.2,2.2,12.6],[-4.5,1.2,11]]].forEach((q,i)=>{if(!shots[i]&&t>=q[0]){const c=new THREE.PerspectiveCamera(34,.8,.1,200);c.position.set(O.ox+q[1][0],q[1][1],O.oz+PZ+q[1][2]);c.lookAt(O.ox+q[2][0],q[2][1],O.oz+PZ+q[2][2]);
     const vis=arms.root.visible;arms.root.visible=false;shots[i]=G.snap(c,320,400)||'none';arms.root.visible=vis;snd('ping')}});fanTick(t,dt);updItems(t,dt)},
   cam:u=>{const k=Math.floor(A.t/1.05)%3;return[{p:[2.4,1.5,PZ+11.5],l:[-4.5,1.4,PZ+11]},{p:[1.2,1.3,PZ+10.4],l:[-4.5,1.45,PZ+11]},{p:[3,2.1,PZ+12.4],l:[-4.5,1.2,PZ+11]}][k]},
   off:()=>{A.flash=1;safe(()=>{const best=shots.find(s=>s&&s!='none')||null,fans2=(S.followers||0)+(S.igF||0),pose=POSES[PI][0];
     const p={id:S.nid++,mine:1,u:S.artist,cfg:Object.assign({},ch),cap:['Red carpet at the '+X.ord(N.no)+' Gramophone Awards. Nervous? Never.','Gramophone Awards night. '+pose+' energy.','Suited up for the '+X.ord(N.no)+' Gramophone Awards. Wish me luck.'][N.no%3],day:S.day,l:Math.round(fans2*.22)+40+Math.floor(Math.random()*40),awd:{no:N.no,pose}};
     S.igPosts=S.igPosts||[];S.igPosts.push(p);if(best)PICS[p.id]=best;G.lastPost=p;G.shots=shots.slice();
     C.lower('Your photos are up','Instagrime · Fern Times');setTimeout(()=>{try{if(!A.end)C.lower(null)}catch(e){}},3500)},'post')}});
  /* walk in: first person up the steps and through the doors */
  steps.push({min:4.2,lines:[['NINA OKAFOR · RED CARPET','Best of luck tonight, '+YOU+'!']],
   on:()=>{A.fp=1;cam.fov=62;youP.g.visible=false;W.x=-3.4;W.z=11;W.yaw=Math.PI*.75;W.yo=0;W.y=0;A.flash=1},
   tick:dt=>{const tx=0,tz=2.6,dx=tx-W.x,dz=tz-W.z,d=Math.hypot(dx,dz);if(d>.05){const sp=Math.min(d,1.35*dt);W.x+=dx/d*sp;W.z+=dz/d*sp;W.bob+=dt*8.2;W.yaw+=angD(W.yaw,Math.atan2(dx,dz))*(1-Math.exp(-dt*3))}
    W.sideT-=dt;if(W.sideT<=0){W.side=-W.side;W.sideT=1.2+Math.random()}W.yo=damp(W.yo,W.side*.35,2,dt);W.pitch=damp(W.pitch,.02,3,dt);
    /* rise up the facade steps */let h=0;for(let k=0;k<4;k++){const zc=3.4+k*.7,dd=(3.2-k*.5)/2;if(Math.abs(W.z-zc)<dd&&Math.abs(W.x)<(14-k*.8)/2)h=Math.max(h,.3+k*.3)}W.y=damp(W.y,h,9,dt);
    fanTick(A.t,dt);updItems(A.t,dt);if(A.t>3.3)$fade(Math.min(1,(A.t-3.3)/.8))},
   post:(c,dt)=>arms.update(c,g,null,null,0,dt),cam:()=>fpCam(),off:()=>{A.fp=0}});
  const $fade=o=>{const f=C.$c('awfade');f.style.transition='none';f.style.opacity=o};
  return steps};

 G.hallWalk=function(C){const {g,pz,A}=C,cam=AWC.cam,you=C.you,seat=C.NS.you;const W={x:0,z:22,y:0,yaw:Math.PI,yo:0,pitch:-.03,bob:0,seg:0,sit:0,side:1,sideT:1.5};
  const P=[[0,2.05],[seat[0],2.05]],fpCam=()=>{const cp=Math.cos(W.pitch),y=1.5-W.sit*.38+Math.sin(W.bob)*.02*(1-W.sit),a=W.yaw+W.yo;return{p:[W.x,y,W.z],l:[W.x+Math.sin(a)*cp,y+Math.sin(W.pitch),W.z+Math.cos(a)*cp]}};
  return{min:3,lines:[['','The hall is filling up. Everybody turns to see who just walked in.']],
   on:()=>{C.phase('hall');C.hallVis(true);pz.visible=false;you.g.visible=false;A.fp=1;cam.fov=62;A.clap=.35;C.lower(null);const f=C.$c('awfade');f.style.transition='opacity .9s';f.style.opacity=0},
   tick:dt=>{const t=A.t;if(W.seg<P.length){const q=P[W.seg],dx=q[0]-W.x,dz=q[1]-W.z,d=Math.hypot(dx,dz),sp=1.3*dt;if(d<=sp){W.x=q[0];W.z=q[1];W.seg++}else{W.x+=dx/d*sp;W.z+=dz/d*sp;W.bob+=dt*8.2;W.yaw+=angD(W.yaw,Math.atan2(dx,dz))*(1-Math.exp(-dt*4))}
     W.sideT-=dt;if(W.sideT<=0){W.side=-W.side;W.sideT=1.4+Math.random()*1.2}W.yo=damp(W.yo,W.side*.6,2,dt);A.look=[W.x,W.z]}
    else{/* turn to face the stage and sit down */W.yaw+=angD(W.yaw,Math.PI)*(1-Math.exp(-dt*4));W.yo=damp(W.yo,0,4,dt);W.z=damp(W.z,seat[1]+.15,3.2,dt);W.x=damp(W.x,seat[0],4,dt);W.sit=damp(W.sit,1,3,dt);A.look=null;A.clap=damp(A.clap,0,2,dt)}
    W.pitch=damp(W.pitch,-.04,3,dt)},
   done:()=>W.sit>.97,cam:()=>fpCam(),off:()=>{A.fp=0;cam.fov=46;you.g.visible=true;A.look=null;A.clap=0}}};

 /* ================= more hall ================= */
 G.hall=function(C){const {g,b,gramo:gm,BC,rng}=C,{sb,flush}=C.mkBatch(g),gold='#b8923a',gold2='#d6b25a',anim=[];
  /* art-deco sunburst over the proscenium */
  for(let k=0;k<17;k++){const a=(k-8)*.17,m=b(.3,4.2,.16,k%2?gold2:gold,Math.sin(a)*2.6,21+Math.cos(a)*2.6,-3.45);m.rotation.z=-a}
  /* gold fins on the side walls */
  for(let z=-1;z<=36;z+=6.2)[-1,1].forEach(s=>{sb(.25,18,.6,gold,s*36.9,13,z);sb(.6,.6,1.6,gold2,s*36.8,22.6,z)});
  /* stage front: warm light strip and gold edge, lit stair noses */
  for(let x=-14;x<=14;x+=1)sb(.8,.06,.06,'*f4c27a',x,.79,-4.0);
  [0,1].forEach(k=>sb(4.3,.03,.05,'*f4d8a0',0,.27+k*.26,-3.0-k*.55));
  /* side LED screens with the gramophone mark */
  const lc=cvs(128,96,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#241540');gr.addColorStop(1,'#8a3a52');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle='#e6c473';x.fillRect(52,58,24,4);x.fillRect(60,40,8,18);x.fillRect(54,28,20,12);x.beginPath();x.moveTo(68,30);x.lineTo(100,10);x.lineTo(104,30);x.closePath();x.fill();x.font='bold 10px Silkscreen,monospace';x.textAlign='center';x.fillText('GRAMOPHONE AWARDS',64,82)});
  const lt=texOf(lc);[-1,1].forEach(s=>{sb(8.4,5.2,.3,'#16101a',s*24,9,-9.5,s*-.5);const p=new THREE.Mesh(new THREE.PlaneGeometry(8,4.8),new THREE.MeshBasicMaterial({map:lt}));p.position.set(s*24+Math.sin(s*-.5)*.17,9,-9.5+Math.cos(s*-.5)*.17);p.rotation.y=s*-.5;g.add(p)});
  /* giant statues */
  [-1,1].forEach(s=>{sb(3,2.4,3,'#2a1727',s*21,1.2,-1.5);sb(3.3,.25,3.3,gold,s*21,2.45,-1.5);const t=gm(5.2);t.position.set(s*21,2.55,-1.5);t.rotation.y=s>0?-.6:.6+Math.PI;g.add(t)});
  /* nominee tables in front of the side seating, with guests */
  const ppl=[];[[-12.5,.6],[-16.5,1.2],[12.5,.6],[16.5,1.2]].forEach((q,i)=>{const tb=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,.06,24),M('#f2ece0'));tb.position.set(q[0],.82,q[1]);g.add(tb);const cl=new THREE.Mesh(new THREE.CylinderGeometry(1.12,1.2,.78,24,1,true),M('#e8e0d0'));cl.position.set(q[0],.42,q[1]);g.add(cl);
   b(.08,.22,.08,'*fff0c0',q[0],.97,q[1]);[[.4,.2],[-.35,.3],[.1,-.4]].forEach(o=>{b(.06,.2,.06,'#2a4a2a',q[0]+o[0],.95,q[1]+o[1]);b(.05,.08,.05,'#e8d8a0',q[0]+o[0]+.15,.9,q[1]+o[1])});
   for(let k=0;k<3;k++){const a=k*2.1+.4+i,x=q[0]+Math.sin(a)*1.55,z=q[1]+Math.cos(a)*1.55;sb(.6,.5,.6,'#6a1c2c',x,.25,z);const c=BC(G.formal(C.casual(),rng),{face:true,emo:'happy'});c.g.position.set(x,.1,z);c.g.rotation.y=Math.atan2(q[0]-x,q[1]-z);g.add(c.g);C.setSeat(c,1);c.ph=rng()*6;ppl.push(c)}});
  /* star cloth ceiling */
  {const n=520,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*72;p[i*3+1]=25.55;p[i*3+2]=-14+Math.random()*50}const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(p,3));const pts=new THREE.Points(ge,new THREE.PointsMaterial({color:0xfff0c8,size:.14}));g.add(pts);anim.push(t=>{pts.material.opacity=1})}
  /* seat cards on the front row */
  for(let k=0;k<6;k++)[-1,1].forEach(s=>sb(.5,.18,.03,'#f2ece0',s*(1.9+k*2.2),1.56,3.62));
  /* camera jib on the left aisle */
  const jib=new THREE.Group();jib.position.set(-11,0,13);g.add(jib);B(jib,.6,.2,.6,'#222',0,.1,0);B(jib,.18,2.2,.18,'#2a2a30',0,1.2,0);const arm=new THREE.Group();arm.position.y=2.3;jib.add(arm);B(arm,.14,.14,6,'#2a2a30',0,0,-1.4);B(arm,.5,.5,.5,'#333',0,0,1.6);const hd=new THREE.Group();hd.position.set(0,0,-4.4);arm.add(hd);B(hd,.4,.35,.6,'#1c1c24',0,-.25,0);B(hd,.2,.2,.3,'#0a0a10',0,-.25,-.4);B(hd,.08,.08,.08,'*ff3030',.15,-.05,-.2);
  anim.push(t=>{arm.rotation.x=Math.sin(t*.25)*.25;jib.rotation.y=Math.sin(t*.18)*.6});
  flush();
  return{ppl,tick:(t,dt)=>{anim.forEach(f=>f(t,dt));ppl.forEach(c=>{G.arms(c,10,t,dt)})}}};


 /* ================= heads lead, bodies follow: a person turns to look at something ================= */
 G.look=function(p,tx,tz,base,dt){const hd=p.g.userData.head;let want=0;if(tx!=null){want=clamp(angD(base,Math.atan2(tx-p.g.position.x,tz-p.g.position.z)),-2.3,2.3)}
  p.g.rotation.y+=angD(p.g.rotation.y,base+want*.3)*(1-Math.exp(-dt*2.2));
  if(hd){const rel=angD(p.g.rotation.y,base+want);hd.rotation.y=damp(hd.rotation.y,clamp(rel,-1.1,1.1),6.5,dt);hd.rotation.z=damp(hd.rotation.z,-clamp(rel,-1,1)*.06,4,dt)}
  p.g.rotation.z=damp(p.g.rotation.z,-want*.025,3,dt)};

 /* ================= the envelope: game-style pixel card on screen, flap opens, the winner's card slides out ================= */
 G.envelope=function(wrap){const W=320,H=210,c=cvs(W,H),x=c.getContext('2d');c.style.cssText='position:absolute;left:3%;top:15%;width:min(380px,44vw);image-rendering:pixelated;pointer-events:none;display:none;filter:drop-shadow(0 6px 0 rgba(0,0,0,.45))';wrap.appendChild(c);
  const E={t:0,ph:'off',pt:0,name:'',sub:'',raf:0,c};
  const OL='#3a2610',BK='#8a6a24',FR='#d2ac46',FR2='#e6c460',FD='#b08a30',CR='#f4ead8';
  const px=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))};
  const tri=(col,p)=>{x.fillStyle=col;x.beginPath();x.moveTo(Math.round(p[0]),Math.round(p[1]));for(let i=2;i<p.length;i+=2)x.lineTo(Math.round(p[i]),Math.round(p[i+1]));x.closePath();x.fill()};
  const draw=()=>{const now=performance.now()/1000,dt=Math.min(.05,now-(E.last||now));E.last=now;E.t+=dt;E.pt+=dt;x.clearRect(0,0,W,H);
   /* entrance and exit */
   let a=1,yo=0,sc=1;if(E.ph=='in'){const u=clamp(E.pt/.55,0,1),bk=1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2);yo=(1-bk)*60;a=u}if(E.ph=='out'){const u=clamp(E.pt/.45,0,1);a=1-u;yo=-u*20;sc=1+u*.06}
   if(E.ph=='out'&&E.pt>.45){E.ph='off';c.style.display='none';return}
   c.style.opacity=a;yo+=Math.sin(E.t*2.2)*2;
   const flap=E.ph=='open'||E.ph=='card'?ease(clamp((E.ph=='card'?1:E.pt/.6),0,1)):0,card=E.ph=='card'?ease(clamp(E.pt/.8,0,1)):0;
   x.save();x.translate(W/2,H/2+yo);x.scale(sc,sc);x.translate(-W/2,-H/2);
   const L=60,R=260,T=96,Bm=196,CX=160;
   px('rgba(0,0,0,.25)',L+6,Bm+2,R-L-12,4);
   /* back of the envelope */
   px(OL,L-2,T-2,R-L+4,Bm-T+4);px(BK,L,T,R-L,Bm-T);
   /* flap behind the card once it is past halfway */
   const fy=T+(1-2*flap)*72;
   if(flap>.5){tri(OL,[L-2,T,R+2,T,CX,fy-2]);tri(FD,[L+2,T,R-2,T,CX,fy+2])}
   /* the card */
   const cy=T+8-card*92;px(OL,L+12,cy-2,R-L-24,96);px(CR,L+14,cy,R-L-28,92);px('#c9a43e',L+18,cy+4,R-L-36,2);px('#c9a43e',L+18,cy+84,R-L-36,2);
   x.textAlign='center';x.fillStyle='#9a7420';x.font='bold 10px Silkscreen,monospace';x.fillText(E.sub||'THE WINNER IS',CX,cy+20);
   if(card>.55){const k=clamp((card-.55)/.45,0,1),nm=E.name.slice(0,Math.ceil(E.name.length*k));let fs=20;x.font='bold '+fs+'px Silkscreen,monospace';while(x.measureText(E.name).width>R-L-40&&fs>9){fs--;x.font='bold '+fs+'px Silkscreen,monospace'}x.fillStyle='#2a1420';x.fillText(nm,CX,cy+52);
    if(k>=1){x.fillStyle='#c9a43e';for(let i=0;i<6;i++){const ang=E.t*1.6+i*1.05,r=78+Math.sin(E.t*3+i)*4;if(Math.sin(E.t*5+i*2)>0)px('#fff2b0',CX+Math.cos(ang)*r,cy+46+Math.sin(ang)*30,3,3)}}}
   /* front pocket: side folds and bottom fold */
   tri(OL,[L-2,T+14,CX,T+64,R+2,T+14,R+2,Bm+2,L-2,Bm+2]);tri(FR,[L,T+18,CX,T+66,R,T+18,R,Bm,L,Bm]);
   tri(FR2,[L,Bm,CX,T+70,R,Bm]);px(OL,L,Bm-2,R-L,2);
   x.strokeStyle=FD;x.lineWidth=2;x.beginPath();x.moveTo(L,Bm);x.lineTo(CX,T+70);x.lineTo(R,Bm);x.stroke();
   px('rgba(255,255,255,.25)',L+4,T+22,40,2);
   /* flap in front while closed, with the wax seal */
   if(flap<=.5){tri(OL,[L-2,T-2,R+2,T-2,CX,fy+3]);tri(FR2,[L+1,T,R-1,T,CX,fy]);x.strokeStyle=FD;x.beginPath();x.moveTo(L+6,T+2);x.lineTo(CX,fy-4);x.lineTo(R-6,T+2);x.stroke();
    if(flap<.25){const s=1-flap*4;px(OL,CX-11*s,fy-20*s-1,22*s+2,22*s+2);px('#a01c2e',CX-10*s,fy-20*s,20*s,20*s);px('#d0404e',CX-6*s,fy-16*s,6*s,4*s);px('#c9a43e',CX-3*s,fy-12*s,6*s,6*s)}}
   x.restore();E.raf=requestAnimationFrame(draw)};
  E.show=(sub)=>{E.sub=sub||'THE WINNER IS';E.name='';E.ph='in';E.pt=0;E.t=0;E.last=0;c.style.display='block';cancelAnimationFrame(E.raf);E.raf=requestAnimationFrame(draw)};
  E.open=()=>{if(E.ph=='off')E.show(E.sub);E.ph='open';E.pt=0;try{nz(.25,1800,.06,1,'bandpass',0,600)}catch(e){}};
  E.reveal=(name)=>{if(E.ph=='off'||E.ph=='in')E.open();E.name=String(name||'');E.ph='card';E.pt=0};
  E.hide=()=>{if(E.ph=='off')return;E.ph='out';E.pt=0};
  E.kill=()=>{cancelAnimationFrame(E.raf);c.remove()};
  return E};

 /* ================= one presenter at the podium: walks smoothly to hand over a trophy and back ================= */
 G.solo=function(P,hand,dt){if(!P||!P.g.visible)return;P.sp=P.sp||new V3(0,.8,-8.95);const tx=hand?2.9:0,tz=hand?-6.4:-8.95,ry=hand?-Math.PI/2:0;
  const ox=P.sp.x,oz=P.sp.z;P.sp.x=damp(P.sp.x,tx,2.6,dt);P.sp.z=damp(P.sp.z,tz,2.6,dt);const mv=Math.hypot(P.sp.x-ox,P.sp.z-oz)/Math.max(dt,1e-3);
  P.g.position.set(P.sp.x,.8,P.sp.z);const face=mv>.25?Math.atan2(P.sp.x-ox,P.sp.z-oz):ry;P.g.rotation.y+=angD(P.g.rotation.y,face)*(1-Math.exp(-dt*6));
  P.wph=(P.wph||0)+dt*mv*5;const sw=Math.min(1,mv/.8)*Math.sin(P.wph)*.55;P.legs[0].rotation.x=damp(P.legs[0].rotation.x,sw,14,dt);P.legs[1].rotation.x=damp(P.legs[1].rotation.x,-sw,14,dt);
  if(hand)SA(P,1,-3.0,-.05,dt,6)};
 /* ================= per-frame hook from the show ================= */
 const camW=new V3();
 G.post=function(C,c2,A,dt){c2.getWorldPosition(camW);const s=C.S_[A.si];if(s&&s.post)s.post(c2,dt);G.faceTick(dt,camW);if(C.GH)C.GH.tick(A.t,dt)};
 window.FW_GALA={start:()=>{const n=X.noms();if(!n.list||!n.list.length)return'no songs';try{closeUI()}catch(e){}mode='menu';awPlay(n);return'ok'},state:()=>{const O=AWC;return{on:O.on,si:O.A&&O.A.si,fp:O.A&&O.A.fp,faces:FACES.length,post:G.lastPost?G.lastPost.id:null,shots:(G.shots||[]).map(s=>s&&s.length)}},G};
})();
