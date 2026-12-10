/* WaveFern HD buildings (v1). LIVE (gate removed v56.0.0 drop). ?nohd skips it, like dev-hd-v1.js. Test hook: window.FW_HDB.
   Loads right before 27-boot.js so its wrappers are in place while the world is built (they only run then).
   - Street houses (house(), live version from 123-property-polish): four roof shapes chosen per house from its position
     (hip as before, side gable, front gable with an attic window, flat modern with a parapet), three wall finishes
     (lap siding, brick courses, board and batten), a stone plinth, corner boards, glass shine and curtains in the windows,
     and now and then a porch, a bay window, solar panels, a satellite dish or window boxes. Everything is SB boxes, so it is
     merged into the world mesh like the rest of the house, gets snow from dev-christmas-v1 and the pixel detail of dev-hd-v1.
   - Towers (cdTower, 38-city-detail): the old 16x16 window texture (3 m per tile, chunky) is replaced by one of six facade
     styles drawn at 64x64 per tile (punched windows, glass curtain wall, ribbon windows, vertical fins, brick, office grid),
     each with its own crown (cornice, glass top and spire, plant room, fins above the roof, stepped parapet, helipad),
     and tall towers can get a narrower setback on top (its own see-through fade entry in CT).
   Saves are untouched; the layout, collisions and footprints stay exactly the same. */
(function(){

 if(/[?&]nohd\b/.test(location.search))return;
 try{const q=JSON.parse(localStorage.getItem('fw_opt'));if(q&&q.fancy===0)return}catch(e){} /* Settings > Game > Fancy Graphics off */
 const HDB=window.FW_HDB={houses:0,towers:0,styles:{},err:null,at:[]};
 /* stable 0..1 random from a position, so a house keeps its look on every visit */
 const hr=(x,z,k)=>{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s)};
 const pk=(a,r)=>a[Math.min(a.length-1,Math.floor(r*a.length))];
 const shade=(c,f)=>{try{return dk(c,f)}catch(e){return c}};

 /* ================= houses ================= */
 if(typeof house=='function'&&typeof SB=='function'&&typeof SBC=='object'){
  const h0=house;
  house=function(cx,zf,w,d,h,wl,rf){
   const L0={};for(const k in SBC)L0[k]=SBC[k].length;
   const out=h0.apply(this,arguments);
   try{decorate(cx,zf,w,d,h,wl,rf,L0);HDB.houses++;HDB.at.push([cx,zf])}catch(e){HDB.err='house: '+e}
   return out};
 }
 function decorate(cx,zf,w,d,h,wl,rf,L0){
  const z=zf-d/2,n=h>4?2:1,ex=.4,R1=hr(cx,zf,1),R2=hr(cx,zf,2),R3=hr(cx,zf,3),R4=hr(cx,zf,4),R5=hr(cx,zf,5);
  const roof=R1<.34?'hip':R1<.62?'gable':R1<.86?'front':'flat',fin=R2<.45?'lap':R2<.75?'brick':'batten';
  HDB.styles[roof]=(HDB.styles[roof]||0)+1;
  const rfD=shade(rf,.88),rfK=shade(rf,.7),trim='#f4f1ea';
  /* take the old hip roof (and its chimney) out when this house gets another roof */
  if(roof!=='hip')for(const k in SBC){const L=SBC[k];for(let j=L.length-1;j>=(L0[k]||0);j--){const e=L[j];
   if(e[5]>h+.2&&(e[3]===rf||e[3]===rfD||e[3]==='#8a5a4a')&&Math.abs(e[4]-cx)<w&&Math.abs(e[6]-z)<d)L.splice(j,1)}}
  /* wall finish on the two walls the camera sees (front +z, right +x) */
  const wallTop=roof==='flat'?h:h-.05,fl=shade(wl,.9);
  let gc=wl;
  if(fin==='lap'){for(let y=.55;y<wallTop-.05;y+=.27){SB(w,.035,.02,fl,cx,y,zf+.011);SB(.02,.035,d,fl,cx+w/2+.011,y,z)}}
  else if(fin==='brick'){const bc=gc=pk(['#a85a44','#9c4f3c','#b86b4f','#8e5440','#a8735a'],R3),mo=shade(bc,.8);
   SB(w+.01,wallTop-.32,.015,bc,cx,.32+(wallTop-.32)/2,zf+.008);SB(.015,wallTop-.32,d+.01,bc,cx+w/2+.008,.32+(wallTop-.32)/2,z);
   for(let y=.45,i=0;y<wallTop-.05;y+=.17,i++){SB(w,.025,.02,mo,cx,y,zf+.012);SB(.02,.025,d,mo,cx+w/2+.012,y,z)}}
  else{for(let x=cx-w/2+.3;x<cx+w/2-.1;x+=.42)SB(.06,wallTop-.35,.025,fl,x,.35+(wallTop-.35)/2,zf+.012);
   for(let q=z-d/2+.3;q<z+d/2-.1;q+=.42)SB(.025,wallTop-.35,.06,fl,cx+w/2+.012,.35+(wallTop-.35)/2,q)}
  /* stone plinth and corner boards */
  const st=pk(['#8d8478','#7f776d','#9a9184','#6f6a63'],R4);
  SB(w+.1,.34,d+.1,st,cx,.17,z);SB(w+.14,.05,d+.14,shade(st,1.12),cx,.36,z);
  [[cx-w/2,zf],[cx+w/2,zf],[cx+w/2,zf-d]].forEach(([x,q])=>SB(.13,wallTop-.36,.13,trim,x,.36+(wallTop-.36)/2,q));
  if(n===2)SB(w+.06,.1,.06,trim,cx,2.85,zf+.03);
  /* windows: shine and curtains (positions as in 123-property-polish house()) */
  const gar=w>=8.5,wx=[-w*.3,w*.3],cur=pk(['#f4f1ea','#e8d8b8','#c9d8e6','#e6c3c3','#cfe0c8'],R5);
  [1.5].concat(n===2?[4.3]:[]).forEach(y=>(y>2&&w>=7?wx.concat([0]):wx).forEach(x=>{if(gar&&x>0&&y<2)return;const X=cx+x;
   SB(.26,.26,.02,'#eef8ff',X-.27,y+.27,zf+.095);SB(.12,.12,.02,'#ffffff',X-.34,y+.34,zf+.1);
   if(hr(X,y,7)<.6){SB(.16,.86,.02,cur,X-.38,y,zf+.093);SB(.16,.86,.02,cur,X+.38,y,zf+.093)}
   if(y<2&&hr(X,zf,8)<.35){SB(1.1,.22,.26,'#7a5232',X,y-.72,zf+.2);for(let k=-2;k<=2;k++)SB(.16,.16,.16,hr(X+k,zf,9)<.5?pk(['#ff6ad5','#ffe066','#ff8a30','#e03a3a','#b07aff'],hr(X,k,3)):'#3f8f3a',X+k*.2,y-.53,zf+.22)}}));
  /* right wall windows for deep houses (the camera side) */
  if(d>=5)[1.5].concat(n===2?[4.3]:[]).forEach(y=>{SB(.02,.24,.24,'#eef8ff',cx+w/2+.1,y+.26,z-d*.25-.24)});
  /* roofs */
  const ow=w+2*ex,od=d+2*ex,top=h+.16;
  if(roof==='hip'){/* 123's stepped hip stays; add a ridge cap and a chimney cap */
   const stp=Math.min(w,d)*.2;SB(Math.max(.4,ow-.1-4*stp),.08,Math.max(.3,od-.1-4*stp),rfK,cx,h+1.5,z);
   SB(.78,.12,.78,'#5a3a2e',cx+w*.3,h+1.86,z-d*.2);SB(.3,.25,.3,'#3a2a22',cx+w*.3+.1,h+2.04,z-d*.2)}
  else if(roof==='gable'){/* ridge along the street: layers get shallower front to back, the right end shows the wall-coloured gable */
   const N=8,rise=Math.min(2.4,d*.42),rs=rise/N;
   for(let k=0;k<N;k++){const dk2=od*(1-k/N),y=top+k*rs,wx=k?w+.12:ow;SB(wx,rs,dk2,k?rf:rfD,cx,y+rs/2,z);
    /* the right end is the wall-coloured gable, with a roof-coloured verge left at the front and back of each step */
    if(dk2-2*ex>.2)SB(.03,rs,dk2-2*ex,gc,cx+wx/2+.015,y+rs/2,z)}
   SB(ow+.02,.1,.22,rfK,cx,top+rise+.1,z);
   SB(.7,1.6,.7,'#8a5a4a',cx-w*.28,top+rise*.6,z-d*.15);SB(.82,.12,.82,'#5a3a2e',cx-w*.28,top+rise*.6+.86,z-d*.15)}
  else if(roof==='front'){/* ridge front to back: a triangle gable on the street face with an attic window */
   const N=8,rise=Math.min(2.6,w*.36),rs=rise/N;
   for(let k=0;k<N;k++){const wk=ow*(1-k/N),y=top+k*rs,dz=k?d+.12:od;SB(wk,rs,dz,k?rf:rfD,cx,y+rs/2,z);
    if(wk-2*ex>.2)SB(wk-2*ex,rs,.03,gc,cx,y+rs/2,z+dz/2+.015)}
   SB(.22,.1,od+.02,rfK,cx,top+rise+.1,z);
   const ay=top+rise*.34,az=zf+.12;SB(.62,.62,.04,trim,cx,ay,az);SB(.5,.5,.05,'#bfe3ff',cx,ay,az+.01);SB(.04,.5,.02,trim,cx,ay,az+.04);SB(.5,.04,.02,trim,cx,ay,az+.04);
   /* white bargeboards along the two front slopes */
   for(let k=1;k<N;k++){const wk=ow*(1-k/N),y=top+k*rs+rs/2;SB(.16,rs+.02,.05,trim,cx-wk/2+ex-.08,y,zf+.1);SB(.16,rs+.02,.05,trim,cx+wk/2-ex+.08,y,zf+.1)}}
  else{/* flat modern: parapet, roof membrane, dark fascia and a roof light */
   const pc=shade(gc,.86),W2=w+.12,D2=d+.12;SB(W2,.12,D2,pc,cx,h+.06,z);SB(W2-.3,.04,D2-.3,'#5f646b',cx,h+.14,z);SB(W2-.5,.02,.08,'#6c7179',cx,h+.17,z-d*.2);SB(W2-.5,.02,.08,'#6c7179',cx,h+.17,z+d*.2);
   SB(W2,.42,.15,pc,cx,h+.21,z+D2/2-.075);SB(W2,.42,.15,pc,cx,h+.21,z-D2/2+.075);SB(.15,.42,D2,pc,cx+W2/2-.075,h+.21,z);SB(.15,.42,D2,pc,cx-W2/2+.075,h+.21,z);SB(W2+.04,.05,.2,shade(pc,1.15),cx,h+.44,z+D2/2-.08);SB(.2,.05,D2+.04,shade(pc,1.15),cx+W2/2-.08,h+.44,z);
   SB(w+.16,.12,.08,'#2a2d33',cx,h+.36,zf+.08);SB(1.2,.3,.9,'#bfe3ff',cx-w*.15,h+.3,z-d*.1);SB(1.3,.06,1,'#9aa0a8',cx-w*.15,h+.47,z-d*.1)}
  /* extras */
  if(roof!=='flat'&&R3<.22){/* solar panels on the front slope, as a dark grid */
   const py=roof==='hip'?h+.75:top+.5,pz=zf+(roof==='front'?-d*.3:-d*.08);
   for(let i=0;i<3;i++)SB(.9,.06,.6,'#22354f',cx-w*.25+i*.95,py,pz);SB(2.95,.03,.04,'#9aa0a8',cx-w*.25+.95,py+.04,pz)}
  if(R4>.85){SB(.06,.5,.06,'#9aa0a8',cx+w/2-.4,h+.6,zf-.4);SB(.5,.5,.08,'#e6e6e6',cx+w/2-.4,h+.95,zf-.35)}
  if(R5<.3&&w>=6.5){/* porch: two posts and a small roof over the door */
   SB(2.2,.12,1.3,rf,cx,2.45,zf+.65);SB(2.3,.08,1.4,rfD,cx,2.55,zf+.65);[-1,1].forEach(s=>{SB(.14,2.3,.14,trim,cx+s*.95,1.2,zf+1.2);SB(.22,.12,.22,trim,cx+s*.95,.06,zf+1.2)});
   SB(2.2,.08,1.3,'#b9ab95',cx,.04,zf+.65)}
  else if(R5>.8&&w>=7&&!gar){/* bay window on the left */
   const X=cx-w*.3;SB(1.5,1.4,.5,wl,X,1.2,zf+.25);SB(1.2,.9,.04,'#bfe3ff',X,1.5,zf+.51);SB(.04,.9,.02,trim,X,1.5,zf+.54);SB(1.7,.12,.6,rf,X,2.0,zf+.28);SB(1.6,.1,.55,trim,X,.47,zf+.27)}
 }

 /* ================= towers ================= */
 const TS=64;
 function facade(style,seed){const c=document.createElement('canvas');c.width=c.height=TS;const g=c.getContext('2d'),F=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const r=(i)=>hr(seed,i,11);
  if(style===0){/* punched windows: 2 per floor, frames, sills, a slab line */
   F('#f2f2f2',0,0,TS,TS);F('#e0e0e0',0,TS-3,TS,3);
   for(let i=0;i<2;i++){const x=6+i*32,y=12;F('#d4d6d8',x-1,y-1,22,32);const gl=r(i)<.25?'#6f8aa0':'#56738b';F(gl,x,y,20,30);F('#7f9fb7',x,y,20,6);F('#9bb9cf',x+2,y+2,5,3);
    if(r(i+5)<.4)F('#e8dcc0',x,y,20,8);F('#c9cbcd',x+9,y,2,30);F('#ffffff',x-2,y+30,24,2);F('#c4c4c4',x-2,y+32,24,1)}}
  else if(style===1){/* glass curtain wall: floor slabs, mullions, panes that catch the sky */
   for(let y=0;y<TS;y++){const k=y/TS;g.fillStyle='rgb('+Math.round(150-50*k)+','+Math.round(185-45*k)+','+Math.round(210-35*k)+')';g.fillRect(0,y,TS,1)}
   for(let p=0;p<4;p++){if(r(p)<.3){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(p*16,0,16,TS-4)}if(r(p+9)<.2){g.fillStyle='rgba(20,40,60,.18)';g.fillRect(p*16,0,16,TS-4)}}
   for(let x=0;x<TS;x+=16)F('#d8e0e6',x,0,1,TS);F('#3b4b57',0,TS-4,TS,3);F('#9fb0bd',0,TS-1,TS,1);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(2,3,3,10)}
  else if(style===2){/* ribbon windows: concrete bands and long glass strips */
   F('#efefef',0,0,TS,TS);F('#4f6f86',0,22,TS,30);F('#6d8ca3',0,22,TS,8);for(let x=0;x<TS;x+=8)F('#9fb2c0',x,22,1,30);F('#d6d6d6',0,52,TS,2);F('#ffffff',0,20,TS,2)}
  else if(style===3){/* vertical fins with tall narrow windows */
   F('#f0f0f0',0,0,TS,TS);for(let x=0;x<TS;x+=16){F('#58788f',x+5,4,8,48);F('#7898ae',x+5,4,8,10);F('#7b8b96',x+5,52,8,9);F('#ffffff',x,0,4,TS);F('#cfd1d3',x+3,0,1,TS)}}
  else if(style===4){/* brick with white-framed windows (the tower colour is set to a brick red) */
   F('#ece6e0',0,0,TS,TS);for(let y=0;y<TS;y+=4){F('#cfc6be',0,y,TS,1);for(let x=(y/4)%2?0:4;x<TS;x+=8)F('#d8d0c8',x,y+1,1,3)}
   for(let i=0;i<2;i++){const x=7+i*32,y=14;F('#fbfbfb',x-2,y-4,22,36);F('#4c6476',x,y,18,30);F('#4c6476',x+2,y-2,14,2);F('#6a8294',x,y,18,7);F('#fbfbfb',x+8,y,2,30);F('#fbfbfb',x,y+14,18,2)}}
  else{/* office grid: four small windows a floor, two rows */
   F('#e9e9e9',0,0,TS,TS);for(let j=0;j<2;j++)for(let i=0;i<4;i++){const x=3+i*16,y=6+j*30;F('#3e4c58',x-1,y-1,12,20);F(r(i+j*4)<.3?'#7a8f9f':'#5d7385',x,y,10,18);F('#8aa3b5',x,y,10,4)}F('#d0d0d0',0,TS-2,TS,2)}
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=false;return t}
 const FAC={};const facTex=s=>FAC[s]||(FAC[s]=facade(s,s*7.3+1));
 if(typeof cdTower=='function'&&typeof boxGeo=='function'){
  const c0=cdTower;
  cdTower=function(c){const out=c0.apply(this,arguments);try{towerUp(c);HDB.towers++}catch(e){HDB.err='tower: '+e}return out};
 }
 function towerUp(c){
  const m=c.mat;if(!m||!m.map||!m.map.image||typeof WTX=='undefined'||!WTX||m.map.image!==WTX.image)return;
  const w=c.x1-c.x0,d=c.z1-c.z0,h=c.h,cx=(c.x0+c.x1)/2,cz=(c.z0+c.z1)/2,fz=c.z1;
  const style=Math.floor(hr(cx,cz,21)*6)%6;
  const rep=m.map.repeat.clone(),t=facTex(style).clone();t.needsUpdate=true;t.repeat.copy(rep);m.map=t;
  if(style===4)m.color.set(pk(['#b5654a','#a0533f','#c07a5a','#9a5844','#b8785e'],hr(cx,cz,22)));
  else if(style===1)m.color.lerp(new THREE.Color('#c6d8ea'),.55);
  m.needsUpdate=true;c.hdStyle=style;
  const col='#'+m.color.getHexString(),dc=shade(col,.72),T=[],tb=(...a)=>T.push(a),rx=()=>c.x0+1.2+hr(cx,T.length,23)*(w-2.4),rz=()=>c.z0+1.2+hr(cz,T.length,24)*(d-2.4);
  if(style===0){tb(w+.36,.32,d+.36,shade(col,.82),cx,h-.16,cz);tb(w+.2,.12,d+.2,shade(col,.92),cx,h-.5,cz);tb(w+.1,.1,d+.1,shade(col,.82),cx,3.05,cz)}
  else if(style===1){tb(w+.06,.1,d+.06,'#bfe3ff',cx,h-.05,cz);if(h>18){tb(.16,4.5,.16,'#c7cdd3',cx,h+2.25,cz);tb(.08,1.2,.08,'#e03a3a',cx,h+5.1,cz)}}
  else if(style===2){if(w>4&&d>4){tb(w*.6,2.1,d*.55,'#a7adb4',cx,h+1.05,cz);for(let y=h+.3;y<h+2;y+=.3)tb(w*.6+.02,.05,.02,'#6b7178',cx,y,cz+d*.275+.01)}}
  else if(style===3){for(let x=c.x0+.3;x<c.x1;x+=1.5)tb(.22,1.4,.5,'#f0f0f0',x,h+.7,fz-.25);tb(w,.2,.5,'#d8d8d8',cx,h+1.4,fz-.25)}
  else if(style===4){tb(w+.3,.3,d+.3,shade(col,.8),cx,h-.15,cz);for(let x=c.x0+.2;x<c.x1;x+=.9)tb(.45,.4,.45,shade(col,.85),x,h+.2,fz-.2);for(let q=c.z0+.2;q<c.z1;q+=.9)tb(.45,.4,.45,shade(col,.85),c.x1-.2,h+.2,q)}
  else{if(w>5&&d>5&&h>16){tb(w*.62,.12,d*.62,'#3a3f47',cx,h+.36,cz);tb(w*.4,.03,.18,'#e6b422',cx,h+.43,cz);tb(.18,.03,d*.3,'#e6b422',cx-w*.18,h+.43,cz);tb(.18,.03,d*.3,'#e6b422',cx+w*.18,h+.43,cz)}}
  /* tall towers: a narrower setback on top, with its own see-through fade */
  let top=h;
  if(h>22&&w>6&&d>6&&hr(cx,cz,25)<.55&&typeof WORLD!='undefined'&&WORLD&&WORLD.isObject3D){
   const w2=w*.68,d2=d*.68,h2=4+hr(cx,cz,26)*6,x2=cx-w*.08,z2=cz-d*.1,t2=facTex(style).clone();t2.needsUpdate=true;t2.repeat.set(Math.max(1,Math.round(w2/3)),Math.max(1,Math.round(h2/3)));
   const m2=new THREE.MeshLambertMaterial({color:m.color.clone(),map:t2,transparent:true}),me=new THREE.Mesh(new THREE.BoxGeometry(w2,h2,d2),m2);me.position.set(x2,h+h2/2,z2);WORLD.add(me);
   CT.push({mat:m2,x0:x2-w2/2,x1:x2+w2/2,z0:z2-d2/2,z1:z2+d2/2,h:h+h2,hdTop:1});top=h+h2;
   tb(w2+.2,.2,d2+.2,shade(col,.8),x2,top+.1,z2);if(style===1)tb(.12,3,.12,'#c7cdd3',x2,top+1.5,z2)}
  if(T.length&&c.dm){const mm=new THREE.Mesh(boxGeo(T),c.dm);mm.renderOrder=-9;scene.add(mm)}
 }
})();
