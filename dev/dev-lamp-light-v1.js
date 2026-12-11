/* WaveFern lamp light (v1). Fancy Graphics only (Settings > Game). ?nohd or ?nolamp skips it. Test hook: window.FW_LAMPLIGHT.
   Lamps you buy and place at home (lamp, tlamp, lampt, lavalamp in PL) really light the room:
   - a warm stepped (pixel) light pool on the floor under each lit lamp, clipped to its room so it never leaks through walls
   - up to 3 real point lights on the nearest lamps so furniture and people near them are lit
   - strength follows the time of day (soft by day, full at night) and eases there (about 1.5 s), like the sun and moon in dev-hd-v1
   - respects the lamp's own switch (q.off from 253-furniture-interact) and turns everything off with Fancy Graphics off, live
   Cost: one shared texture, one flat quad per visible lamp (max 8), 3 point lights added once. Nothing is saved. */
(function(){
 if(/[?&](nohd|nolamp)\b/.test(location.search))return;
 const KIND={lamp:{y:1.7,c:0xffd9a0,r:2.6,k:1},tlamp:{y:.5,c:0xffd9a0,r:1.9,k:.8},lampt:{y:.6,c:0xffd9a0,r:1.9,k:.8},lavalamp:{y:.45,c:0xff6a4a,r:1.5,k:.6}};
 const MAXP=8,MAXL=3,L={ok:false,on:false,k:0,pools:0,lights:0,err:null};
 window.FW_LAMPLIGHT=L;
 function boot(){try{
  if(typeof scene=='undefined'||typeof PL=='undefined'||typeof S=='undefined'||typeof P=='undefined'||!window.THREE)return setTimeout(boot,500);
  const fancy=()=>{try{return OPT.fancy!==0&&!(window.FW_HD&&FW_HD.on===false)}catch(e){return false}};
  /* stepped radial falloff texture */
  const cv=document.createElement('canvas');cv.width=cv.height=48;const x=cv.getContext('2d'),im=x.createImageData(48,48);
  for(let j=0;j<48;j++)for(let i=0;i<48;i++){const d=Math.hypot(i-23.5,j-23.5)/24,t=Math.max(0,1-d),s=Math.floor(t*t*6)/6,a=Math.round(s*255),o=(j*48+i)*4;im.data[o]=im.data[o+1]=im.data[o+2]=a;im.data[o+3]=255}
  x.putImageData(im,0,0);
  const tex=new THREE.CanvasTexture(cv);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
  const mats={};const mat=c=>mats[c]||(mats[c]=new THREE.MeshBasicMaterial({map:tex,color:c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:false}));
  const pool=[];let lights=null;
  const mkPool=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(8),2));g.setIndex([0,1,2,0,2,3]);
   const m=new THREE.Mesh(g,mat(0xffd9a0));m.renderOrder=51;m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.visible=false;m.userData.nolamp=1;scene.add(m);return m};
  const mkLights=()=>{lights=[];for(let i=0;i<MAXL;i++){const l=new THREE.PointLight(0xffd9a0,0,7,1.6);scene.add(l);lights.push(l)}};
  const nightK=()=>{const t=+S.t||0;return t<240?0:t<300?(t-240)/60*.5:t<330?.5+(t-300)/30*.4:.9};
  const shown=m=>{for(let o=m;o;o=o.parent)if(o.visible===false)return false;return true};
  const roomOf=(px,pz)=>{try{return ROOMS.find(r=>px>=r[1]&&px<=r[3]&&pz>=r[2]&&pz<=r[4])}catch(e){return null}};
  let cur=0,last=performance.now(),acc=0,cand=[];const slots=[];
  function scan(){const had=new Set(cand.map(c=>c.q));cand=[];if(!fancy())return;/* 2 m of hysteresis: a lamp at the edge, or two at equal distance, no longer pops in and out or swaps light slots every scan */
   for(const q of PL){const k=KIND[q.t];if(!k||!q.m||q.off||!q.m.parent||!shown(q.m))continue;const d=Math.hypot(q.m.position.x-P.x,q.m.position.z-P.z)-(had.has(q)?2:0);if(d>14)continue;cand.push({q,k,d})}
   cand.sort((a,b)=>a.d-b.d)}
  function frame(){requestAnimationFrame(frame);try{
   const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;acc+=dt;
   const on=fancy();L.on=on;
   if(acc>.4){acc=0;scan()}
   const tgt=on?.35+.65*nightK()/.9:0;cur+=(tgt-cur)*Math.min(1,dt*2);if(Math.abs(tgt-cur)<.002)cur=tgt;L.k=cur;
   const list=on||cur>0?cand:[];
   if(list.length&&!lights&&on)mkLights();
   let np=0;
   for(let i=0;i<list.length&&np<MAXP;i++){const{q,k}=list[i];
    if(!q.m||!q.m.parent||q.off)continue;const px=q.m.position.x,pz=q.m.position.z,r=k.r*(.85+.15*cur);
    let x0=px-r,x1=px+r,z0=pz-r,z1=pz+r;const rm=roomOf(px,pz);if(rm){x0=Math.max(x0,rm[1]);z0=Math.max(z0,rm[2]);x1=Math.min(x1,rm[3]);z1=Math.min(z1,rm[4])}
    const m=pool[np]||(pool[np]=mkPool()),pa=m.geometry.attributes.position,ua=m.geometry.attributes.uv,y=.05;
    pa.array.set([x0,y,z0,x1,y,z0,x1,y,z1,x0,y,z1]);pa.needsUpdate=true;
    const u0=(x0-px)/(2*r)+.5,u1=(x1-px)/(2*r)+.5,v0=(z0-pz)/(2*r)+.5,v1=(z1-pz)/(2*r)+.5;
    ua.array.set([u0,v0,u1,v0,u1,v1,u0,v1]);ua.needsUpdate=true;
    const mm=mat(k.c);if(m.material!==mm)m.material=mm;m.visible=true;np++}
   for(let i=np;i<pool.length;i++)pool[i].visible=false;
   for(const c in mats)mats[c].opacity=.5*cur;
   L.pools=np;
   if(lights){let n=0;const ml=window.FW_GOV?FW_GOV.lights:MAXL;
    /* each light slot fades (about 0.15 s) when its lamp changes or the quality governor lowers the light count: no pop, whatever the frame rate */
    for(let i=0;i<MAXL;i++){const l=lights[i],sl=slots[i]||(slots[i]={q:null,e:null,v:0}),w=i<ml&&on?list[i]:null,ok=w&&w.q.m&&!w.q.off;let tg=0;
     if(ok){if(sl.q===w.q||sl.v<.02){sl.q=w.q;sl.e=w;tg=1}}
     sl.v+=(tg-sl.v)*Math.min(1,dt*10);if(Math.abs(tg-sl.v)<.01)sl.v=tg;
     const e=sl.e;
     if(e&&e.q.m&&sl.v>0){l.position.set(e.q.m.position.x,e.k.y,e.q.m.position.z);l.color.setHex(e.k.c);l.intensity=cur*.9*e.k.k*sl.v;n++}else l.intensity=0}
    L.lights=n}
  }catch(e){L.err=String(e)}}
  L.ok=true;requestAnimationFrame(frame);
 }catch(e){L.err=String(e)}}
 boot();
})();
