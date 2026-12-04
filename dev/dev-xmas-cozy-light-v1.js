/* WaveFern: COZY CHRISTMAS LIGHT AND WEATHER (look only, no mechanics). Everything here reads window.FW_XMAS_COZY()
   (dev/dev-xmas-cozy-v1.js, the one shared switch). When it is false every touch is undone: window colours and snow shader are
   restored, pools/smoke/breath are hidden, light colours are left to the old code. Turns itself off on 2 Jan; ?nocozy for one visit.
   NOT added here because the game already has them (dev-christmas-v1.js): fairy lights on houses/trees, snow on roofs/cars/benches
   (shader), footprints and tyre tracks that fade, falling snow (only tuned below), fog/snow weather.
   Adds: warm lit windows at dusk/night, amber pools under street lamps, longer warm golden hour + faint warm grade in snow,
   softer/slower/drifting snowflakes (tune of the existing snow points), chimney smoke on houses, breath puffs in the cold. */
(function(){
 if(!window.FW_XMAS_COZY||typeof update!='function'||typeof THREE=='undefined')return;
 const ON=()=>{try{return !!window.FW_XMAS_COZY()}catch(e){return false}};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const night=()=>S.t<240?0:S.t<300?(S.t-240)/60*.5:S.t<330?.5+(S.t-300)/30*.4:.9;/* same curve as 07-input-loop */
 const indoors=()=>(typeof HIN!='undefined'&&HIN)||mode=='build'||(typeof wxInterior=='function'&&wxInterior());
 let inited=false,wins=[],pools=null,smoke=null,breath=null,wK=-1,lastOn=false,sMesh=null,sOrig=null;
 const DB=new THREE.Vector2(),ST={t:{value:0},px:{value:1}};

 /* ---------- one-time scan of the already-built town: lit windows + lamp pool spots ---------- */
 function scan(){
  const lamps=new Map();
  scene.traverse(o=>{
   if(!(o.isMesh&&o.material===SBM&&o.geometry&&o.geometry.attributes.color))return;
   const c=o.geometry.attributes.color.array,p=o.geometry.attributes.position.array,list=[];
   for(let i=0;i+35<c.length;i+=36){
    const r=Math.round(c[i]*255),g=Math.round(c[i+1]*255),b=Math.round(c[i+2]*255);
    const win=r==0xbf&&g==0xe3&&b==0xff,lamp=r==0xff&&g==0xe9&&b==0xa8;
    if(!win&&!lamp)continue;
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
    for(let k=i;k<i+36;k+=3){x0=Math.min(x0,p[k]);x1=Math.max(x1,p[k]);y0=Math.min(y0,p[k+1]);y1=Math.max(y1,p[k+1]);z0=Math.min(z0,p[k+2]);z1=Math.max(z1,p[k+2])}
    const cx=(x0+x1)/2,cz=(z0+z1)/2,cy=(y0+y1)/2;
    if(win){const h=Math.abs(Math.sin(cx*12.9898+cz*78.233+cy*37.7)*43758.5453)%1;if(h<.72)list.push({i,h})}
    else if(cy>2.7&&cy<3.4&&cz<260&&cx<880)lamps.set(Math.round(cx/1.5)+','+Math.round(cz/1.5),[cx,cz])}
   if(list.length){const orig=new Float32Array(c);wins.push({a:o.geometry.attributes.color,orig,list})}});
  /* amber pools: one merged mesh of soft discs */
  const pts=[...lamps.values()];
  if(pts.length){
   const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);
   gr.addColorStop(0,'rgba(255,190,100,.85)');gr.addColorStop(.45,'rgba(255,170,80,.4)');gr.addColorStop(1,'rgba(255,160,70,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
   const N=pts.length,P=new Float32Array(N*12),U=new Float32Array(N*8),I=new Uint16Array(N*6),S2=3.4;
   pts.forEach((q,n)=>{const v=n*12;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach((c,j)=>{P[v+j*3]=q[0]+c[0]*S2;P[v+j*3+1]=.09;P[v+j*3+2]=q[1]+c[1]*S2;U[n*8+j*2]=(c[0]+1)/2;U[n*8+j*2+1]=(c[1]+1)/2});I.set([n*4,n*4+2,n*4+1,n*4,n*4+3,n*4+2],n*6)});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));
   const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
   pools=new THREE.Mesh(g,m);pools.frustumCulled=false;pools.renderOrder=4;pools.visible=false;scene.add(pools)}
  /* chimney smoke: 4 rising puffs per house chimney, all animated on the GPU */
  const hs=(typeof CTD!='undefined'&&CTD.hse||[]).filter(h=>h.zf<260&&h.cx<880&&!(h.cx>-3&&h.cx<20&&h.zf>-3&&h.zf<22));
  if(hs.length){
   const N=hs.length*4,P=new Float32Array(N*3),A=new Float32Array(N);let n=0;
   hs.forEach(h=>{const z=h.zf-h.d/2,cx=h.cx+h.w*.3,cz=z-h.d*.2,cy=h.h+1.65;for(let j=0;j<4;j++){P.set([cx,cy,cz],n*3);A[n]=(j+((cx*7+cz*3)%1+1)%1*.5)/4;n++}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('a',new THREE.BufferAttribute(A,1));
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:ST.t,px:ST.px,op:{value:0}},
    vertexShader:`uniform float t,px;attribute float a;varying float al;
     void main(){float L=fract(t/7.+a);vec3 p=position;p.y+=L*2.8;p.x+=L*L*1.5+sin(t*.8+a*25.)*.12*L;p.z+=L*.5;
      al=smoothstep(0.,.1,L)*pow(1.-L,1.4);gl_PointSize=(.5+L*1.1)*px;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float op;varying float al;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.84,.86,.92,op*al*(1.-smoothstep(.15,1.,d)));}`});
   smoke=new THREE.Points(g,m);smoke.frustumCulled=false;smoke.renderOrder=7;smoke.visible=false;scene.add(smoke)}
  /* breath puffs: 6 slots reused, driven from the player's head */
  {const N=6,P=new Float32Array(N*3),A=new Float32Array(N);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('a',new THREE.BufferAttribute(A,1));
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{px:ST.px},
    vertexShader:`uniform float px;attribute float a;varying float al;void main(){al=a;gl_PointSize=(.12+(1.-a)*.3)*px;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float al;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.92,.95,1.,.38*al*(1.-smoothstep(.1,1.,d)));}`});
   breath=new THREE.Points(g,m);breath.frustumCulled=false;breath.renderOrder=8;breath.visible=false;scene.add(breath);
   breath.userData.s=Array.from({length:N},()=>({l:0,x:0,y:0,z:0,vx:0,vz:0}));breath.userData.c=1.5}
 }

 /* ---------- windows: warm light that fades in at dusk (colour buffer only, restored exactly when off) ---------- */
 const WARM=[1,.76,.42];
 function paintWindows(k){
  const q=Math.round(k*12)/12;if(q===wK)return;wK=q;
  wins.forEach(w=>{const c=w.a.array,o=w.orig;
   w.list.forEach(e=>{const i=e.i,m=q*(.55+.45*e.h),b=1+.85*m;/* >1: reads as light even under the dim night ambient */
    for(let v=0;v<12;v++){const j=i+v*3;c[j]=o[j]*(1-m)+WARM[0]*b*m;c[j+1]=o[j+1]*(1-m)+(WARM[1]-.12*e.h)*b*m;c[j+2]=o[j+2]*(1-m)+(WARM[2]-.1*e.h)*b*m}});
   w.a.needsUpdate=true})}

 /* ---------- snow: tune the existing flakes only (dev-christmas-v1 builds them) ---------- */
 function tuneSnow(on){
  if(!sMesh){scene.children.forEach(o=>{if(o.isPoints&&o.material&&o.material.uniforms&&o.material.uniforms.hin&&o.material.uniforms.sz)sMesh=o});if(!sMesh)return}
  const m=sMesh.material;if(!sOrig)sOrig={v:m.vertexShader,f:m.fragmentShader,sz:m.uniforms.sz.value,op:m.uniforms.op.value};
  if(on&&!m.userData.cz){m.userData.cz=1;
   m.vertexShader=sOrig.v.replace('t*(1.1+fract(s)*.9)','t*(.5+fract(s)*.4)').replace('sin(t*.7+s)*.7','sin(t*.32+s)*1.5').replace('cos(t*.55+s*1.3)*.7','cos(t*.25+s*1.3)*1.1');
   m.fragmentShader=sOrig.f.replace('gl_FragColor=vec4(.96,.98,1.,op);','float dd=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.97,.97,.95,op*(1.-smoothstep(.35,1.,dd)));');
   m.uniforms.sz.value=sOrig.sz*1.35;m.uniforms.op.value=sOrig.op*.8;m.needsUpdate=true}
  else if(!on&&m.userData.cz){m.userData.cz=0;m.vertexShader=sOrig.v;m.fragmentShader=sOrig.f;m.uniforms.sz.value=sOrig.sz;m.uniforms.op.value=sOrig.op;m.needsUpdate=true}}

 const GOLD=new THREE.Color('#ffc27a'),GOLDA=new THREE.Color('#ffd9a8'),GSKY=new THREE.Color('#e9a46a'),SNOWW=new THREE.Color('#ffe6c4');
 function tick(dt){
  const on=ON();
  if(!on&&!lastOn)return;
  if(!inited){if(!on||mode=='load'||scene.children.length<40)return;inited=true;try{scan()}catch(e){console.warn('cozy scan',e)}}
  lastOn=on;
  const live=on&&(mode=='play'||mode=='drive'||mode=='phone')&&!indoors(),f=night();
  const sn=window.FW_SNOWU?FW_SNOWU.value:0;
  tuneSnow(on);
  /* windows light up from dusk, off again by day or when the switch is off */
  paintWindows(on?clamp((f-.08)/.42,0,1):0);
  ST.t.value=(ST.t.value+dt)%5000;
  ST.px.value=(typeof cam!='undefined'&&cam.top!==cam.bottom?renderer.getDrawingBufferSize(DB).y/(cam.top-cam.bottom):80);/* real render-target pixels (the game draws low-res and scales up) */
  if(pools){pools.visible=live&&f>.15;if(pools.visible)pools.material.opacity=.5*clamp((f-.1)/.5,0,1)}
  if(smoke){smoke.visible=live;if(live)smoke.material.uniforms.op.value=.5+.15*f}
  /* longer, warmer golden hour (S.t 190 to 350, peak ~270) and a faint warm grade in snow; set after the old light code each frame so nothing accumulates */
  if(live){const g=clamp(1-Math.abs(S.t-270)/80,0,1),w=g*g*(3-2*g);
   sun.color.lerp(GOLD,.55*w+.07*sn*(1-f));amb.color.lerp(GOLDA,.24*w+.04*sn*(1-f));scene.background.lerp(GSKY,.3*w);if(sn>0)scene.background.lerp(SNOWW,.05*sn*(1-f))}
  /* breath puffs: every ~3 s, only in the cold outdoors */
  if(breath){const d=breath.userData,S3=d.s;let any=false;
   if(live&&mode!='drive'&&P.mesh){d.c-=dt;if(d.c<=0){d.c=2.4+Math.random()*1.4;const q=S3.find(s=>s.l<=0);if(q){q.l=1;const ry=P.rot||0;q.x=P.x+Math.sin(ry)*.28;q.z=P.z+Math.cos(ry)*.28;q.y=P.mesh.position.y+1.55;q.vx=Math.sin(ry)*.25+.12;q.vz=Math.cos(ry)*.25}}}
   const p=breath.geometry.attributes.position.array,a=breath.geometry.attributes.a.array;
   S3.forEach((s,i)=>{if(s.l>0){s.l-=dt*.9;s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=dt*.22;any=true}else s.l=0;p[i*3]=s.x;p[i*3+1]=s.y;p[i*3+2]=s.z;a[i]=Math.max(0,s.l)});
   breath.geometry.attributes.position.needsUpdate=true;breath.geometry.attributes.a.needsUpdate=true;breath.visible=any&&live}
  if(!on){if(pools)pools.visible=false;if(smoke)smoke.visible=false;if(breath)breath.visible=false;lastOn=false}
 }
 {const u0=update;update=function(dt){u0(dt);try{tick(dt)}catch(e){if(!tick.err){tick.err=1;console.warn('cozy light tick',e)}}}}
 window.FW_COZY_LIGHT={info:()=>({windows:wins.reduce((n,w)=>n+w.list.length,0),lamps:pools?pools.geometry.index.count/6:0,chimneys:smoke?smoke.geometry.attributes.a.count/4:0})};
})();
