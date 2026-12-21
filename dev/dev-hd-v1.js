/* WaveFern HD pixel pass (v1). LIVE (gate removed v56.0.0 drop). ?nohd skips it. Test hook: window.FW_HD.
   It loads after every other script and installs once the dev graphics pack (dev-graphics-v12) and the zone cull (251) have wrapped
   renderer.render, so this is the outermost wrapper. What it does to the main view (the scene drawn with the game camera `cam`):
   1. Still pixels. The orthographic camera is moved onto the pixel grid before each draw and the canvas is shifted back by the
      left-over fraction (rounded to whole device pixels), so walking scrolls smoothly while every still thing keeps exactly the
      same pixels (no crawling guitar strings, fences or roof edges). The canvas is drawn 1 game pixel larger on each side and
      shown at a whole-number scale, so every game pixel is the same size. People, pets and cars are drawn on the same grid.
      The sun shadow map is snapped to its own texel grid, so shadow edges stop swimming too.
   2. Other cameras (Gphone camera, golf, skate ...) are drawn at twice the size and averaged down, so they shimmer far less.
   3. Shading, drawn in one pass from the colour and depth of the frame: soft contact shadows where things meet (pixel ambient
      occlusion from the depth), a thin light line on outer edges and a dark line around things in front of others,
      glow around lamps and windows at night, sun glare from the sun's side of the screen (strongest in the morning and evening),
      and moonlight at night (a cool moon that casts its own shadows). Gradients are ordered-dithered so they stay pixel art.
   4. The sun moves through the day in four steps (morning, day, afternoon, evening) instead of every frame, so shadows never creep.
   Nothing is saved; turn parts off with FW_HD.set({snap,fx,ao,edge,glow,glare,moon,ss}) or in the DEV panel. */
(function(){

 if(/[?&]nohd\b/.test(location.search))return;
 try{const q=JSON.parse(localStorage.getItem('fw_opt'));if(q&&q.fancy===0)return}catch(e){} /* Settings > Game > Fancy Graphics off */
 const HD=window.FW_HD={ok:false,on:true,snap:true,fx:true,detail:true,ao:true,edge:true,glow:true,glare:true,moon:true,ss:true,shfit:true,grade:true,shk:1,frames:0,err:null};
 try{const s=JSON.parse(localStorage.getItem('fw_hd1')||'null');if(s&&typeof s=='object')for(const k in s)if(typeof HD[k]=='boolean')HD[k]=s[k]}catch(e){}
 const save=()=>{try{const o={};['on','snap','fx','detail','ao','edge','glow','glare','moon','ss','shfit','grade'].forEach(k=>o[k]=HD[k]);localStorage.setItem('fw_hd1',JSON.stringify(o))}catch(e){}};

 function boot(){try{
  if(typeof renderer=='undefined'||typeof scene=='undefined'||typeof cam=='undefined'||!cam.isOrthographicCamera)return;
  const cv=renderer.domElement,gl=renderer.getContext();
  const isGL2=renderer.capabilities.isWebGL2,hasDT=isGL2||!!renderer.extensions.get('WEBGL_depth_texture');
  const MOB=typeof GFX_MOB!='undefined'&&GFX_MOB;

  /* ---------- render targets ---------- */
  const mkRT=(w,h,lin)=>{const t=new THREE.WebGLRenderTarget(w,h,{minFilter:lin?THREE.LinearFilter:THREE.NearestFilter,magFilter:lin?THREE.LinearFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});
   if(hasDT){t.depthTexture=new THREE.DepthTexture(w,h);t.depthTexture.type=THREE.UnsignedIntType;t.depthTexture.minFilter=t.depthTexture.magFilter=THREE.NearestFilter}
   t.texture.generateMipmaps=false;return t};
  let rt1=null,rt2=null,W=0,H=0,PXs=3;

  /* ---------- composite pass ---------- */
  const U={tC:{value:null},tD:{value:null},uR:{value:new THREE.Vector2(1,1)},this_uT:{value:.03},uZR:{value:110},uFx:{value:0},uSS:{value:0},
   uAO:{value:1},uEdge:{value:1},uGlow:{value:0},uGlare:{value:0},uGlareC:{value:new THREE.Color(1,.8,.55)},uGlareD:{value:new THREE.Vector2(.7,.7)},
   uMoon:{value:0},uDbg:{value:0},uDO:{value:0},uPersp:{value:0},uNear:{value:.1},uFar:{value:100},uK:{value:.002},uKeepA:{value:0},uLite:{value:MOB?1:0},uGr:{value:new THREE.Vector4(1,1,1,0)},uVg:{value:0}};
  const FS=`
precision highp float;
uniform sampler2D tC,tD;uniform vec2 uR,uGlareD;uniform float uDO,this_uT,uZR,uFx,uSS,uAO,uEdge,uGlow,uGlare,uMoon,uLite,uDbg,uPersp,uNear,uFar,uK,uKeepA;uniform vec3 uGlareC;uniform vec4 uGr;uniform float uVg;
varying vec2 vUv;
float Z(float d){return uPersp>.5?(uNear*uFar)/(uFar-(uFar-uNear)*d):d*uZR;}
float zC=1.,qC=1.;
/* depth in world units; with a perspective camera it is linearised around the centre pixel (planes stay planes) */
float D(vec2 o){float d=texture2D(tD,vUv+(o+uDO)/uR).x;if(uPersp<.5)return d*uZR;if(d>.99999)return zC+1e4;return zC-(1./Z(d)-qC)*zC*zC;}
vec3 C(vec2 o){return texture2D(tC,vUv+o/uR).rgb;}
float b2(float a,float b){return 2.*b*(1.-a)+a*(3.-2.*b);}
float bayer(vec2 p){p=mod(floor(p),4.);vec2 l=mod(p,2.),h=floor(p/2.);return (4.*b2(l.x,l.y)+b2(h.x,h.y)+.5)/16.;}
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
 vec4 c4=texture2D(tC,vUv);vec3 c=c4.rgb;
 vec2 px=vUv*uR;float bd=bayer(px);
 if(uFx>.5){
  float dr=texture2D(tD,vUv+uDO/uR).x;
  if(dr<.99999){
   zC=Z(dr);qC=1./zC;float uT=uPersp>.5?zC*uK:this_uT;
   float d=D(vec2(0.));
   /* far away a perspective depth buffer is too coarse for lines: fade them out */
   float fade=uPersp>.5?1.-smoothstep(10.,28.,zC):1.;
   float l=D(vec2(-1.,0.)),r=D(vec2(1.,0.)),u=D(vec2(0.,1.)),n=D(vec2(0.,-1.));
   float ddx=l+r-2.*d,ddy=u+n-2.*d;
   float pos=max(ddx,0.)+max(ddy,0.),neg=max(-ddx,0.)+max(-ddy,0.);
   float sil=max(max(l,r),max(u,n))-d;
   float outl=smoothstep(uT*4.,uT*9.,sil);
   float hi=smoothstep(uT*.12,uT*.45,pos)*(1.-smoothstep(uT*2.5,uT*4.,pos));
   float lo=smoothstep(uT*.12,uT*.45,neg)*(1.-smoothstep(uT*2.5,uT*4.,neg));
   float ao=0.;
   if(uAO>0.){
    vec2 g=vec2(abs(r-d)<abs(d-l)?r-d:d-l,abs(u-d)<abs(d-n)?u-d:d-n);
    float R=uT*9.;
    #define AOS(o,w) {vec2 q=o;float h=d+dot(g,q)-D(q);ao+=w*smoothstep(uT*.3,R,h)*(1.-smoothstep(R*1.6,R*3.2,h));}
    AOS(vec2(1.6,0.0),1.0) AOS(vec2(-1.49,1.37),0.97) AOS(vec2(0.21,-2.44),0.93) AOS(vec2(1.75,2.29),0.9) AOS(vec2(-3.26,-0.58),0.87)
    if(uLite<.5){AOS(vec2(3.15,-2.0),0.83) AOS(vec2(-1.08,4.02),0.8) AOS(vec2(-2.11,-4.07),0.77) AOS(vec2(4.71,1.72),0.73) AOS(vec2(-5.03,2.08),0.7) AOS(vec2(2.49,-5.31),0.67) AOS(vec2(1.88,6.0),0.63) AOS(vec2(-5.81,-3.37),0.6) AOS(vec2(6.98,-1.53),0.57) AOS(vec2(-4.36,6.2),0.53) AOS(vec2(-1.03,-7.93),0.5)}
    ao/=uLite<.5?12.0:4.67;
    ao=clamp(ao*1.7,0.,1.);
    /* pixel art shading steps: quantise with the ordered dither */
    ao=floor(ao*4.+.35)/4.;
    c*=1.-uAO*.32*ao*fade;
   }
   if(uEdge>0.){
    c*=1.-uEdge*.20*outl*fade;
    c*=1.-uEdge*.12*lo*(1.-outl)*fade;
    c=mix(c,c+(vec3(1.)-c)*.5*(.35+.65*vec3(L(c))),uEdge*.28*hi*(1.-outl)*fade);
   }
   if(uDbg>.5){gl_FragColor=vec4(uDbg<1.5?vec3(1.-ao):vec3(outl,hi,lo),1.);return;}
  }
 }
 /* glow around bright things (lamps, windows, neon) */
 if(uGlow>0.){vec3 g=vec3(0.);float ws=0.;
  #define GL(o,w) {vec3 s=C(o);float b=smoothstep(.78,1.,max(s.r,max(s.g,s.b)));g+=s*b*w;ws+=w;}
  GL(vec2(1.5,.5),1.) GL(vec2(-.5,1.5),1.) GL(vec2(-1.5,-.5),1.) GL(vec2(.5,-1.5),1.)
  GL(vec2(3.,1.5),.8) GL(vec2(-1.5,3.),.8) GL(vec2(-3.,-1.5),.8) GL(vec2(1.5,-3.),.8)
  if(uLite<.5){GL(vec2(5.,-1.),.55) GL(vec2(1.,5.),.55) GL(vec2(-5.,1.),.55) GL(vec2(-1.,-5.),.55) GL(vec2(4.,4.),.45) GL(vec2(-4.,4.),.45) GL(vec2(4.,-4.),.45) GL(vec2(-4.,-4.),.45)}
  g/=ws;g*=g*0.+1.;c+=g*uGlow*.8*(1.-.35*vec3(L(c)));}
 /* sun glare / moon wash from the light's side of the screen */
 if(uGlare>0.){
  vec2 p=(vUv-.5)*vec2(uR.x/uR.y,1.);
  float s=dot(p,uGlareD);
  float gr=smoothstep(-.35,1.05,s*1.25+.1);gr*=gr;
  vec2 q=vec2(-uGlareD.y,uGlareD.x);float a=dot(p,q)/(1.7-s);
  float rays=.62+.38*(.5+.5*sin(a*19.+.7))*(.55+.45*sin(a*7.3+2.1));
  vec3 add=uGlareC*uGlare*gr*mix(1.,rays,1.-uMoon*.6);
    c=1.-(1.-c)*(1.-clamp(add,0.,1.));
 }
 /* colour grade and vignette of the dev graphics pack, done here instead of as a CSS filter on the canvas and a full-screen overlay
    (two extra full-resolution compositor passes every frame): same maths as contrast() saturate() brightness() and the radial gradient */
 if(uGr.w>.5){c=(c-.5)*uGr.x+.5;c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,uGr.y)*uGr.z;c=clamp(c,0.,1.);}
 if(uVg>.5){vec2 q=(vUv-vec2(.5,.54));q.y=-q.y;q=q/vec2(.5,.54)/1.41421;float va=.26*clamp((length(q)-.58)/.42,0.,1.);c=mix(c,vec3(.0706,.0392,.0941),va);}
 gl_FragColor=vec4(c,uKeepA>.5?c4.a:1.);
}`;
  const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const cmat=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,depthTest:false,depthWrite:false});
  const cq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),cmat);cq.frustumCulled=false;
  const cs=new THREE.Scene();cs.add(cq);const cc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);

  /* ---------- colour grade and vignette (dev-graphics-v12) done in the composite ----------
     dev-graphics-v12 sets a CSS filter on the canvas and shows a full-screen gradient div. The browser pays for both at full screen
     resolution every frame. While this pass draws the main view, both are switched off and the same maths runs in the composite shader (HD.grade). */
  const vgEl=document.getElementById('fwdg-v');let gOwn=false;
  const hook=(el,prop,fn)=>{try{const st=el.style,h={cur:st.getPropertyValue(prop),apply(){st.setProperty(prop,fn(h.cur))}};
   Object.defineProperty(st,prop,{configurable:true,get(){return h.cur},set(v){h.cur=String(v);h.apply()}});return h}catch(e){return null}};
  const gH=hook(cv,'filter',v=>gOwn?'':v),vH=vgEl?hook(vgEl,'display',v=>gOwn?'none':v):null;
  const own=v=>{if(!gH||v===gOwn)return;gOwn=v;gH.apply();if(vH)vH.apply()};
  const GRX=/contrast\(([\d.]+)\)\s*saturate\(([\d.]+)\)\s*brightness\(([\d.]+)\)/;
  function gradeUniforms(){const m=gH&&gOwn&&GRX.exec(gH.cur||'');
   if(m)U.uGr.value.set(+m[1],+m[2],+m[3],1);else U.uGr.value.w=0;
   U.uVg.value=vH&&gOwn&&vH.cur==='block'?1:0}

  /* ---------- canvas size and placement ---------- */
  const st0=cv.getAttribute('style')||'';
  let cssKey='';
  function size(){
   const px=Math.max(2,Math.min(5,(typeof gfxPX!='undefined'&&gfxPX)||3));PXs=px;
   const w=Math.ceil(innerWidth/px)+2,h=Math.ceil(innerHeight/px)+2;
   const s=renderer.getSize(new THREE.Vector2());
   if(s.x!==w||s.y!==h)renderer.setSize(w,h,false);
   if(w!==W||h!==H||!rt1){W=w;H=h;
    if(rt1)rt1.dispose();if(rt2)rt2.dispose();rt1=mkRT(W,H,false);rt2=null}
   const k=W+'x'+H+'@'+px;if(k!==cssKey){cssKey=k;cv.style.left='0px';cv.style.top='0px';cv.style.right='auto';cv.style.bottom='auto';cv.style.width=(W*px)+'px';cv.style.height=(H*px)+'px';cv.style.transformOrigin='0 0'}
  }
  const dpr=()=>window.devicePixelRatio||1;
  let lastTf='';
  function place(ox,oy){
   const px=PXs,x=(innerWidth-W*px)/2+ox,y=(innerHeight-H*px)/2+oy,r=dpr(),tx=Math.round(x*r)/r,ty=Math.round(y*r)/r;
   const tf='translate('+tx+'px,'+ty+'px)';if(tf!==lastTf){lastTf=tf;cv.style.transform=tf}
   return [tx-(innerWidth-W*px)/2,ty-(innerHeight-H*px)/2]}
  function unplace(){cv.setAttribute('style',st0);cssKey='';lastTf='';try{if(typeof gfxSize=='function')gfxSize()}catch(e){}}

  /* ---------- which camera really draws (wrappers swap in their own) ---------- */
  let realCam=null,mainPass=false;
  const V=new THREE.Vector3(),RX=new THREE.Vector3(),UY=new THREE.Vector3(),ZZ=new THREE.Vector3(),SV=new THREE.Vector3();

  /* ---------- sun steps and moon ---------- */
  const sunLen=(function(){try{return Math.max(10,sun.position.clone().sub(sun.target.position).length())}catch(e){return 21}})();
  const DIRS={morn:new THREE.Vector3(9,7,11).normalize(),day:new THREE.Vector3(6,12,9).normalize(),aft:new THREE.Vector3(2,9,12).normalize(),eve:new THREE.Vector3(-3,6,13).normalize(),moon:new THREE.Vector3(-9,13,5).normalize()};
  const MOONC=new THREE.Color(0xc4c6ee),MOONA=new THREE.Color(0x5a5388),WARM=new THREE.Color(0xffc68a),EVE=new THREE.Color(0xff9a5a),COOL=new THREE.Color(0xc4d4ff);
  const tNow=()=>{try{return +S.t||0}catch(e){return 0}};
  const nightK=()=>{const t=tNow();return t<240?0:t<300?(t-240)/60*.5:t<330?.5+(t-300)/30*.4:.9};
  function phase(){const t=tNow(),f=nightK();if(f>=.5&&HD.moon)return'moon';if(t<45)return'morn';if(t<170)return'day';if(t<235)return'aft';return'eve'}
  /* lighting changes fade: sun direction and the moon blend ease toward their targets (about 2 s), so morning/day/evening/night never pop */
  const SD=DIRS.day.clone(),TC1=new THREE.Color(),TC2=new THREE.Color();let MB=-1,eT=0;
  function ease(){const n=performance.now(),tgt=phase()=='moon'?1:0;
   if(MB<0){MB=tgt;SD.copy(DIRS[phase()]);eT=n;return}
   const dt=Math.min(.5,Math.max(0,(n-eT)/1000));if(dt<=0)return;eT=n;const k=1-Math.exp(-dt/.6);
   SD.lerp(DIRS[phase()],k).normalize();MB+=(tgt-MB)*k;if(Math.abs(tgt-MB)<.002)MB=tgt;HD.sdk=Math.round((SD.x*9.1+SD.y*5.3+SD.z*3.7+MB)*1000)}
  const mix=(a,b,t)=>a+(b-a)*t;
  /* light colours for this draw: restored straight after */
  const LS={a:0,s:0,ac:new THREE.Color(),sc:new THREE.Color(),on:false};
  function lightsIn(){LS.on=false;if(!HD.fx)return;ease();
   LS.a=amb.intensity;LS.s=sun.intensity;LS.ac.copy(amb.color);LS.sc.copy(sun.color);LS.on=true;
   const t=tNow(),f=nightK(),k=Math.min(1,Math.max(0,(f-.5)/.4)),m=MB;
   /* day: warm sun, cool shade (gentle), a deeper gold in the morning and late afternoon */
   const g=t<45?1-t/45:t>200?Math.min(1,(t-200)/60):0;
   TC1.copy(LS.sc).lerp(WARM,.10+.30*g);if(t>240)TC1.lerp(EVE,.25*Math.min(1,(t-240)/50));
   TC2.copy(LS.sc).lerp(MOONC,.6);sun.color.copy(TC1).lerp(TC2,m);
   sun.intensity=LS.s*mix(1.04+.06*g,1+.12*k,m);
   TC1.copy(LS.ac).lerp(COOL,.16);TC2.copy(LS.ac).lerp(MOONA,.5*k);amb.color.copy(TC1).lerp(TC2,m);
   amb.intensity=LS.a*mix(.94,1+.14*k,m)}
  function lightsOut(){if(!LS.on)return;amb.intensity=LS.a;sun.intensity=LS.s;amb.color.copy(LS.ac);sun.color.copy(LS.sc);LS.on=false}

  /* lights at zero strength still cost every lit pixel a loop pass: switch them off while they are 0 (the owner keeps writing the intensity, so they come back the moment it is above 0) */
  const cullL=[];let cullT=-1e9;
  function cullLights(){const n=performance.now();if(n-cullT>500){cullT=n;cullL.length=0;for(const o of scene.children)if(o.isPointLight||o.isSpotLight)cullL.push(o)}
   for(const l of cullL){const u=l.userData;if(l.intensity>.001||u.fwKeep){u.fwZ=n;if(!l.visible)l.visible=true}}}/* a light is switched on the moment it is above 0 and then stays on (v57.0.29; it used to switch off after 0.4 s at zero): every change of the light count recompiles every shader (a 100-400 ms freeze) and walking past lamps flipped it every few seconds. A light at 0 draws nothing, so the look is the same; at most a handful of lamp lights are ever on */

  const ob0=scene.onBeforeRender;
  let camOwn=true;const SNP=new THREE.Vector3();
  scene.onBeforeRender=function(r,s,c){realCam=c;if(mainPass&&c===cam)camOwn=cam.position.distanceToSquared(SNP)<1e-10;
   if(ob0)try{ob0.apply(this,arguments)}catch(e){}
   /* after the scene's matrices are updated and before shadows and lights: point the sun for this time of day */
   if(mainPass&&HD.fx&&c===cam)try{ease();const d=SD;sun.position.copy(sun.target.position).addScaledVector(d,sunLen);sun.updateMatrixWorld();sun.target.updateMatrixWorld()}catch(e){}};

  /* ---------- shadow map on its own texel grid ---------- */
  try{const sh=sun.shadow,um=sh.updateMatrices;
   sh.updateMatrices=function(light){
    if(HD.on&&HD.snap)try{const c=this.camera,tex=(c.right-c.left)/(c.zoom||1)/this.mapSize.x;
     const lp=SV.setFromMatrixPosition(light.matrixWorld),tp=V.setFromMatrixPosition(light.target.matrixWorld);
     ZZ.copy(lp).sub(tp).normalize();RX.set(0,1,0).cross(ZZ);if(RX.lengthSq()<1e-6)RX.set(1,0,0);RX.normalize();UY.copy(ZZ).cross(RX);
     const a=lp.dot(RX),b=lp.dot(UY),da=Math.round(a/tex)*tex-a,db=Math.round(b/tex)*tex-b;
     const e1=light.matrixWorld.elements,e2=light.target.matrixWorld.elements;
     e1[12]+=RX.x*da+UY.x*db;e1[13]+=RX.y*da+UY.y*db;e1[14]+=RX.z*da+UY.z*db;
     e2[12]+=RX.x*da+UY.x*db;e2[13]+=RX.y*da+UY.y*db;e2[14]+=RX.z*da+UY.z*db}catch(e){}
    return um.call(this,light)}}catch(e){}

  /* ---------- shadow map sized to the game pixel ----------
     Best used a 4096 map for a shadow box about 32 units wide while one game pixel is 0.025 units: 3 shadow texels per game pixel, 16 million
     texels cleared and drawn into on every shadow redraw. A shadow texel smaller than a game pixel cannot be seen, so the map is the smallest power
     of two that gives HD.shk (1) texel per game pixel, never above what the graphics level asks for. Grows at once, shrinks after 40 steady frames. */
  const SHN=[0,512,1024,2048,4096];let shLow=0;
  function shadowFit(gp){
   if(!(gp>0))return;
   try{if(!renderer.shadowMap.enabled||!sun.castShadow)return;
    const sh=sun.shadow,c=sh.camera,mx=Math.min(renderer.capabilities.maxTextureSize||2048,window.FW_DGFX&&FW_DGFX.get()=='max'?(SHN[Math.max(0,Math.min(4,+gfxCur().sh||0))]||2048):1024);
    const need=HD.shfit?(c.right-c.left)/(c.zoom||1)/gp*(HD.shk||1):mx;let w=512;while(w<need&&w<mx)w*=2;
    const cur=sh.mapSize.x;
    if(w===cur){shLow=0;return}
    if(w<cur&&++shLow<=40)return;
    sh.mapSize.set(w,w);if(sh.map){sh.map.dispose();sh.map=null}renderer.shadowMap.needsUpdate=true;shLow=0}catch(e){}}

  /* ---------- moving things on the pixel grid ---------- */
  const movers=[];
  function gatherMovers(){movers.length=0;const add=m=>{if(m&&m.visible&&m.parent===scene)movers.push(m)};
   try{if(P&&P.mesh)add(P.mesh)}catch(e){}
   try{if(typeof NPC!='undefined')for(const n of NPC){add(n.m);add(n.pet)}}catch(e){}
   try{if(typeof VPED!='undefined')for(const n of VPED)add(n.m)}catch(e){}
   try{if(typeof TRAF!='undefined')for(const t of TRAF)add(t.m)}catch(e){}
   try{if(typeof PETS!='undefined'&&Array.isArray(PETS))for(const t of PETS)add(t.m||t.mesh)}catch(e){}}
  const MV=[];
  /* the player is followed by the camera, so it is snapped relative to the real (unsnapped) camera: it then keeps a steady place on screen
     instead of stepping a pixel back and forth against the gliding view; everyone else snaps to the world grid */
  let CA=0,CB=0;
  function snapMovers(t){MV.length=0;let pm=null;try{pm=P&&P.mesh}catch(e){}
   for(const m of movers){const p=m.position,a=p.dot(RX),b=p.dot(UY),own=m===pm,oa=own?CA:0,ob=own?CB:0,da=Math.round((a-oa)/t)*t+oa-a,db=Math.round((b-ob)/t)*t+ob-b;
    if(da||db){MV.push(m,p.x,p.y,p.z);p.addScaledVector(RX,da).addScaledVector(UY,db)}}}
  function unsnapMovers(){for(let i=0;i<MV.length;i+=4)MV[i].position.set(MV[i+1],MV[i+2],MV[i+3]);MV.length=0}

  /* ---------- particles must not punch holes in the depth (snow, rain, sparkles) ---------- */
  const seenP=new WeakSet();let pScan=0;
  function fixPoint(o){if((o.isPoints||o.isLine)&&!seenP.has(o)){seenP.add(o);const m=o.material;(Array.isArray(m)?m:[m]).forEach(q=>{if(q&&q.transparent!==false)q.depthWrite=false})}}

  /* ---------- glare direction on screen ---------- */
  function glare(){
   ease();const t=tNow(),m=MB;let k=0;
   if(!HD.glare){U.uGlare.value=0;return}
   const d=SD;const sx=d.dot(RX),sy=d.dot(UY),l=Math.hypot(sx,sy)||1;U.uGlareD.value.set(sx/l,sy/l);
   const low=t<60?1-t/60:t>190?Math.min(1,(t-190)/55)*(t>285?Math.max(0,1-(t-285)/25):1):0;
   const kd=.07+.33*low,km=.06*Math.min(1,Math.max(0,(nightK()-.5)/.4));
   k=mix(kd,km,m);U.uMoon.value=m;U.uGlareC.value.setRGB(mix(1,.62,m),mix(.80-.12*low,.72,m),mix(.52-.18*low,1,m))
   try{if(typeof WTHR!='undefined'&&WTHR&&WTHR.cur>0)k*=1-.45*WTHR.cur}catch(e){}
   try{if((typeof IN!='undefined'&&IN)||(typeof HIN!='undefined'&&HIN))k*=.45}catch(e){}
   U.uGlare.value=k}


  /* ---------- pixel detail on flat world surfaces (merged world meshes SBM, big ground planes) ----------
     A few tones of grain, patches, grass tufts and the odd flower, worked out per screen pixel from the world position, so at the
     normal zoom one grain is exactly one game pixel and it never slides or shimmers (the camera is on the pixel grid). */
  const DU={uHdR:{value:new THREE.Vector3(1,0,0)},uHdU:{value:new THREE.Vector3(0,1,0)},uHdC:{value:new THREE.Vector3()},uHdK:{value:new THREE.Vector2()},uHdF:{value:new THREE.Vector2()},uHdS:{value:.03},uHdA:{value:1}};
  const DV_HEAD='varying vec3 vHdW;varying vec3 vHdN;\n';
  const DV_BODY='\n{vec4 hq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nhq=instanceMatrix*hq;\n#endif\nvHdW=(modelMatrix*hq).xyz;vHdN=normalize(mat3(modelMatrix)*objectNormal);}\n';
  const DF_HEAD=`varying vec3 vHdW;varying vec3 vHdN;uniform vec3 uHdR,uHdU,uHdC;uniform vec2 uHdK,uHdF;uniform float uHdS,uHdA;
float hdH(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float hdN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hdH(i),hdH(i+vec2(1.,0.)),f.x),mix(hdH(i+vec2(0.,1.)),hdH(i+vec2(1.,1.)),f.x),f.y);}
`;
  const DF_BODY=`
if(uHdA>0.){
 vec3 dq=vHdW-uHdC;vec2 cell=floor(vec2(dot(dq,uHdR),dot(dq,uHdU))/uHdS+uHdF)+uHdK;
 vec3 bc=diffuseColor.rgb;float mx=max(bc.r,max(bc.g,bc.b)),mn=min(bc.r,min(bc.g,bc.b)),sat=mx-mn,lum=dot(bc,vec3(.299,.587,.114));
 float top=step(.6,vHdN.y);
 float h=hdH(cell),h2=hdH(cell+vec2(71.,19.));
 float pa=hdN(cell/11.)*.65+hdN(cell/4.)*.35;
 float m=1.;vec3 add=vec3(0.);
 if(top>.5&&bc.g>bc.r*1.08&&bc.g>bc.b*1.12){
  /* grass: three tones in soft patches, 2-pixel tufts, light tips, a rare flower */
  m*=pa<.36?.93:(pa>.64?1.06:1.);
  float tu=hdH(vec2(cell.x,floor(cell.y*.5))+vec2(13.,7.));
  if(tu>.955)m*=.84;else if(tu<.03)m*=1.10;
  if(h2>.9993){float k=hdH(cell+3.7);add=k<.4?vec3(.95,.95,.88):(k<.75?vec3(.98,.86,.3):vec3(.95,.55,.7));m=0.;}
 }else if(top>.5&&mx>.82&&sat<.09){
  /* snow: faint blue-grey drifts and a few sparkles */
  m*=mix(.975,1.,smoothstep(.28,.5,pa));if(h>.996)m*=1.06;/* v57 look pass: soft drifts (the hard .95 step read as blotches once snow stopped clipping to white) */
 }else if(sat<.09&&lum<.36){
  /* asphalt: grit and soft stains */
  m*=pa<.32?.95:(pa>.7?1.03:1.);if(h>.9)m*=1.09;else if(h<.07)m*=.91;
 }else if(sat<.12){
  /* concrete, pavement, stone, plaster */
  m*=pa<.34?.965:(pa>.68?1.025:1.);if(h>.93)m*=1.05;else if(h<.05)m*=.95;
 }else{
  m*=pa<.34?.97:(pa>.68?1.02:1.);if(h>.95)m*=1.035;else if(h<.04)m*=.965;
 }
 diffuseColor.rgb=diffuseColor.rgb*m+add;
}
`;
  const patched=new WeakSet();
  function patchDetail(mat){
   if(!mat||patched.has(mat)||Array.isArray(mat)||!mat.isMeshLambertMaterial)return;patched.add(mat);
   const ob=mat.onBeforeCompile,ck=mat.customProgramCacheKey;
   mat.onBeforeCompile=function(sh,r){if(ob)try{ob.call(this,sh,r)}catch(e){}
    if(sh.vertexShader.indexOf('vHdW')>=0)return;
    Object.assign(sh.uniforms,DU);
    sh.vertexShader=DV_HEAD+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>'+DV_BODY);
    sh.fragmentShader=DF_HEAD+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+DF_BODY)};
   const k0=ck&&ck!==THREE.Material.prototype.customProgramCacheKey?ck:null;
   mat.customProgramCacheKey=function(){return (k0?k0.call(this):'')+'|hd1'};
   mat.needsUpdate=true}
  /* big ground planes painted with the old 16x16 two-colour texture: the stripes are 3 game pixels wide, so they become one even colour
     (the canvas is repainted in its average colour; the material and anything that tints it are left alone) and get the detail above */
  const flatSeen=new WeakSet();
  function flatten(tx){if(!tx||flatSeen.has(tx))return;flatSeen.add(tx);const c=tx.image;if(!c||!c.getContext||c.width>16||c.height>16)return;
   try{const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let r=0,g=0,b=0,n=d.length/4;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}
    x.fillStyle='rgb('+Math.round(r/n)+','+Math.round(g/n)+','+Math.round(b/n)+')';x.fillRect(0,0,c.width,c.height);tx.needsUpdate=true}catch(e){}}
  const BB=new THREE.Box3();
  function scanDetailObj(o){if(!HD.detail)return;
   {if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;const m=o.material;if(!m||Array.isArray(m)||patched.has(m)||!m.isMeshLambertMaterial||m.transparent)return;
    const mp=m.map;if(!(mp&&mp.image&&mp.image.width<=16&&mp.magFilter===THREE.NearestFilter))return;
    try{const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();o.updateWorldMatrix(true,false);BB.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
     const sx=BB.max.x-BB.min.x,sz=BB.max.z-BB.min.z;if(sx>40&&sz>40&&BB.max.y-BB.min.y<2){flatten(mp);patchDetail(m)}}catch(e){}}}
  function detailUniforms(t){
   const c0=Math.max(.004,9*PXs/innerHeight);DU.uHdS.value=c0;DU.uHdA.value=HD.detail?1:0;
   DU.uHdR.value.copy(RX);DU.uHdU.value.copy(UY);DU.uHdC.value.copy(cam.position);
   const a=cam.position.dot(RX)/c0,b=cam.position.dot(UY)/c0;
   /* pixel centres sit half a cell in when the canvas has an even number of pixels across */
   const ox=(W%2)?0:.5,oy=(H%2)?0:.5;
   DU.uHdK.value.set(Math.floor(a),Math.floor(b));DU.uHdF.value.set(a-Math.floor(a)+ox,b-Math.floor(b)+oy)}


  /* ---------- the same lines on the small renderers: clothes / item previews (PVR, 11-os-v2) and portraits / photos (IGX.r, 178) ---------- */
  function wrapExtra(r){
   if(!r||r.__hd||!r.render)return false;r.__hd=1;
   const r0=r.render.bind(r),xc=r.capabilities&&r.capabilities.isWebGL2||!!(r.extensions&&r.extensions.get('WEBGL_depth_texture'));if(!xc)return true;
   const XU=THREE.UniformsUtils.clone(U);XU.uGr.value=new THREE.Vector4(1,1,1,0);XU.uVg.value=0;const xm=new THREE.ShaderMaterial({uniforms:XU,vertexShader:VS,fragmentShader:FS,depthTest:false,depthWrite:false,transparent:false});
   const xs=new THREE.Scene(),xq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),xm);xq.frustumCulled=false;xs.add(xq);
   let xrt=null,xw=0,xh=0;const v=new THREE.Vector2();
   r.render=function(s2,c){
    if(!HD.on||!HD.fx||!HD.edge||r.getRenderTarget()!==null||!c||!(c.isPerspectiveCamera||c.isOrthographicCamera)||s2===xs)return r0(s2,c);
    try{r.getDrawingBufferSize(v);const w=v.x|0,h=v.y|0;if(w<8||h<8)return r0(s2,c);
     if(!xrt||w!==xw||h!==xh){if(xrt)xrt.dispose();xw=w;xh=h;xrt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false});
      xrt.texture.generateMipmaps=false;xrt.depthTexture=new THREE.DepthTexture(w,h);xrt.depthTexture.type=THREE.UnsignedIntType;xrt.depthTexture.minFilter=xrt.depthTexture.magFilter=THREE.NearestFilter}
     r.setRenderTarget(xrt);r0(s2,c);r.setRenderTarget(null);
     XU.tC.value=xrt.texture;XU.tD.value=xrt.depthTexture;XU.uR.value.set(w,h);XU.uFx.value=1;XU.uAO.value=HD.ao?1:0;XU.uEdge.value=1;XU.uGlow.value=0;XU.uGlare.value=0;XU.uKeepA.value=1;XU.uLite.value=1;XU.uDbg.value=0;XU.uDO.value=0;
     if(c.isPerspectiveCamera){XU.uPersp.value=1;XU.uNear.value=c.near;XU.uFar.value=c.far;XU.uK.value=2*Math.tan(c.fov*Math.PI/360)/(c.zoom||1)/h}
     else{XU.uPersp.value=0;XU.uZR.value=c.far-c.near;XU.this_uT.value=(c.top-c.bottom)/(c.zoom||1)/h}
     const ac=r.autoClear;r.autoClear=true;const cc0=new THREE.Color();r.getClearColor(cc0);const ca=r.getClearAlpha();
     r0(xs,cc);r.autoClear=ac;return}
    catch(e){try{r.setRenderTarget(null)}catch(_){}HD.err='extra: '+e;return r0(s2,c)}};
   return true}
  let pfCleared=false;
  function extras(){
   try{if(typeof PVR!='undefined'&&PVR)wrapExtra(PVR)}catch(e){}
   try{if(typeof IGX!='undefined'&&IGX&&IGX.r&&wrapExtra(IGX.r)&&!pfCleared){pfCleared=true;IGX.PF={}}}catch(e){}
   try{if(typeof IGX!='undefined'&&IGX&&!IGX.r&&!pfCleared&&typeof igxInit=='function'){igxInit();if(IGX.r&&wrapExtra(IGX.r)){pfCleared=true;IGX.PF={}}}}catch(e){}
  }

  /* ---------- the round blob shadow under every person (03-character) is not needed with real sun shadows: it showed as a dark circle ---------- */
  const blobs=new Set();
  const isBlob=o=>o&&o.isMesh&&o.geometry&&o.geometry.type==='CircleGeometry'&&o.geometry.parameters&&Math.abs(o.geometry.parameters.radius-.42)<.001&&o.material&&o.material.transparent&&Math.abs(o.material.opacity-.3)<.01;
  try{if(typeof buildChar=='function'){const bc0=buildChar;buildChar=function(){const g=bc0.apply(this,arguments);try{if(g&&g.children)g.children.forEach(o=>{if(isBlob(o)){blobs.add(o);o.visible=!(HD.on&&HD.fx)}})}catch(e){}return g}}}catch(e){}
  function hideBlobs(on){
   blobs.forEach(o=>{if(!o.parent){blobs.delete(o);return}const want=!on;if(o.visible!==want)o.visible=want})}

  /* ---------- footprints in the snow (dev-christmas-v1): shoe soles (toe pad and heel) instead of flat blocks ---------- */
  let shoeDone=false;
  function shoes(){if(shoeDone)return;let K=null;try{K=window.FW_PRINTS&&FW_PRINTS.FP}catch(e){}if(!K||!K.mesh||!K.fb)return;
   const sh=new THREE.Shape();
   /* unit sole, toes towards +y (becomes +z, the walking direction): a rounded front pad and a separate heel */
   const ell=(cx,cy,rx,ry,n)=>{const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push(new THREE.Vector2(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry))}return pts};
   const front=new THREE.Shape(ell(0,.18,.46,.32,14)),heel=new THREE.Shape(ell(.03,-.33,.34,.17,10));
   const g=new THREE.ShapeGeometry([front,heel]);g.rotateX(-Math.PI/2);g.scale(1,1,-1);
   /* ShapeGeometry is flipped by the mirror: fix the winding so the top faces up */
   const ix=g.index;if(ix){const a=ix.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+2];a[i+2]=t}ix.needsUpdate=true}
   g.computeVertexNormals();g.setAttribute('fb',K.fb);
   const old=K.mesh.geometry;K.mesh.geometry=g;try{old.dispose()}catch(e){}
   shoeDone=true}

  /* one walk of the whole scene (about 53,000 objects, 6 ms) for all three jobs instead of three walks */
  function sweep(){try{if(HD.detail&&typeof SBM!='undefined')patchDetail(SBM)}catch(e){}
   scene.traverse(o=>{try{fixPoint(o);scanDetailObj(o);if(isBlob(o))blobs.add(o)}catch(e){}});
   hideBlobs(HD.on&&HD.fx)}

  /* ---------- the wrapper ---------- */
  const inner=renderer.render.bind(renderer);
  let lastReal=cam,pScanT=0,sweepT=-1e9;
  renderer.render=function(s,c){
   if(!HD.on||s!==scene||c!==cam||renderer.getRenderTarget()!==null||(renderer.xr&&renderer.xr.isPresenting)){own(false);return inner(s,c)}
   try{size()}catch(e){HD.err=String(e);own(false);return inner(s,c)}
   own(HD.grade);
   /* the zoom eases forever towards its target; settle it once it is closer than a hair, so the scale stops creeping */
   try{if(HD.snap&&typeof viewH=='number'&&typeof viewT=='number'&&viewH!==viewT&&Math.abs(viewT-viewH)<.004){viewH=viewT;const a=innerWidth/innerHeight;cam.left=-viewH*a/2;cam.right=viewH*a/2;cam.top=viewH/2;cam.bottom=-viewH/2;cam.updateProjectionMatrix()}}catch(e){}
   HD.frames++;
   const ortho=lastReal===cam,useSS=!ortho&&HD.ss;
   let rt=rt1;if(useSS){if(!rt2)rt2=mkRT(W*2,H*2,true);rt=rt2}
   /* camera on the pixel grid */
   const px=cam.position.x,py=cam.position.y,pz=cam.position.z,l0=cam.left,r0=cam.right,t0=cam.top,b0=cam.bottom;
   const gh=innerHeight/PXs,t=(t0-b0)/(cam.zoom||1)/gh;let da=0,db=0;
   cam.updateMatrixWorld();const e=cam.matrixWorld.elements;RX.set(e[0],e[1],e[2]).normalize();UY.set(e[4],e[5],e[6]).normalize();
   if(HD.snap&&t>0){const a=cam.position.dot(RX),b=cam.position.dot(UY);CA=a;CB=b;da=Math.round(a/t)*t-a;db=Math.round(b/t)*t-b;cam.position.addScaledVector(RX,da).addScaledVector(UY,db)}
   const cx=(l0+r0)/2,cy=(t0+b0)/2,hw=W*t*(cam.zoom||1)/2,hh=H*t*(cam.zoom||1)/2;
   cam.left=cx-hw;cam.right=cx+hw;cam.top=cy+hh;cam.bottom=cy-hh;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   SNP.copy(cam.position);camOwn=true;
   if(HD.snap&&t>0){gatherMovers();snapMovers(t)}
   const n=performance.now();if(n-pScanT>1500){pScanT=n;try{extras()}catch(e){}try{shoes()}catch(e){}
    /* whole-scene walks (35k objects) only every 12 s, and when the browser is idle */
    if(n-sweepT>12000){sweepT=n;const f=()=>{try{sweep()}catch(e){}};if(window.requestIdleCallback)requestIdleCallback(f,{timeout:3000});else setTimeout(f,0)}}
   try{detailUniforms(t)}catch(e){}
   shadowFit(t);
   try{cullLights()}catch(e){}
   lightsIn();
   const rt0=renderer.getRenderTarget();
   mainPass=true;realCam=null;
   let out;
   try{renderer.setRenderTarget(rt);out=inner(s,c)}
   catch(err){HD.err=String(err&&err.stack||err)}
   finally{mainPass=false;renderer.setRenderTarget(rt0);lightsOut();unsnapMovers();
    cam.position.set(px,py,pz);cam.left=l0;cam.right=r0;cam.top=t0;cam.bottom=b0;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
   const rc=realCam||cam;lastReal=rc;
   const isMain=rc===cam;
   /* composite */
   U.tC.value=rt.texture;U.tD.value=rt.depthTexture||null;U.uR.value.set(W,H);U.this_uT.value=t;U.uZR.value=(cam.far-cam.near);
   /* other cameras (Gphone camera, golf ...) get the same lines and contact shadows; a perspective camera's depth is linearised in the shader */
   U.uPersp.value=0;U.uDO.value=useSS?.25:0;
   if(!isMain&&rc){if(rc.isPerspectiveCamera){U.uPersp.value=1;U.uNear.value=rc.near;U.uFar.value=rc.far;U.uK.value=2*Math.tan(rc.fov*Math.PI/360)/(rc.zoom||1)/H}
    else if(rc.isOrthographicCamera){U.uZR.value=rc.far-rc.near;U.this_uT.value=(rc.top-rc.bottom)/(rc.zoom||1)/H}}
   const fx=HD.fx&&!!rt.depthTexture&&(isMain||rc.isPerspectiveCamera||rc.isOrthographicCamera);
   U.uFx.value=fx?1:0;U.uAO.value=fx&&HD.ao?1:0;U.uEdge.value=fx&&HD.edge?1:0;
   const nk=nightK();U.uGlow.value=HD.fx&&HD.glow?Math.max(0,Math.min(1,(nk-.25)/.5))*.9:0;
   if(HD.fx&&isMain)glare();else U.uGlare.value=0;
   gradeUniforms();
   try{inner(cs,cc)}catch(err){HD.err=String(err)}
   /* shift the canvas back by the left-over fraction so the view still glides */
   /* an activity that moves the camera itself inside the draw (skate, fishing ...) gets no shift back */
   if(isMain&&camOwn&&HD.snap&&t>0)place(da/t*PXs,-db/t*PXs);else place(0,0);
   /* name tags: place them again on the real camera */
   try{if(typeof ntTick=='function'&&typeof NTAG!='undefined'){NTAG.cam=cam;ntTick()}}catch(e){}
   return out};
  HD.ok=true;
  HD.set=o=>{if(typeof o=='boolean')o={on:o};for(const k in o)if(typeof HD[k]=='boolean')HD[k]=!!o[k];save();try{hideBlobs(HD.on&&HD.fx)}catch(e){}if(!HD.on){unplace();own(false)}else cssKey='';refreshPanel()};
  HD.dbg=v=>{U.uDbg.value=v|0};HD.info=()=>({W,H,px:PXs,phase:phase(),night:nightK(),lastReal:lastReal===cam?'cam':(lastReal&&lastReal.type),glare:U.uGlare.value,glow:U.uGlow.value,tf:cv.style.transform,frames:HD.frames,err:HD.err,dt:hasDT});

  /* ---------- DEV panel ---------- */
  const btns=[];
  function refreshPanel(){btns.forEach(([k,b,n])=>b.textContent=n+': '+(HD[k]?'on':'off'))}
  try{const box=document.getElementById('fwdvb');if(box){const h=document.createElement('h5');h.textContent='HD pixels (dev)';box.prepend(h);let last=h;
   [['on','HD pass'],['snap','Still pixels'],['detail','Surface detail'],['ao','Contact shadows'],['edge','Edge lines'],['glow','Night glow'],['glare','Sun glare'],['moon','Moonlight'],['ss','Smooth other cameras'],['shfit','Shadow map fits pixels'],['grade','Colour grade in shader']].forEach(([k,n])=>{const b=document.createElement('button');b.onclick=()=>{HD.set({[k]:!HD[k]})};last.after(b);last=b;btns.push([k,b,n])});refreshPanel()}}catch(e){}
  if(!HD.on)unplace();
 }catch(e){HD.err=String(e&&e.stack||e);console.warn('HD pass failed',e)}}
 /* wait for the loading screen, the dev graphics pack and the zone cull, so this wrapper is the outermost */
 let tries=0;const iv=setInterval(()=>{tries++;const ready=!document.getElementById('load')&&(window.FW_DGFX||tries>60);if(ready||tries>600){clearInterval(iv);setTimeout(boot,900)}},250);
})();
