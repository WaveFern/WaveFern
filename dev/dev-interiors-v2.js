/* WaveFern interiors v2. Only on /dev/ (FW_DEV). ?noint2 skips it. Test hook: window.FW_INT2.
   Loads right before 27-boot.js, so its ixRoom wrapper is in place when the shop rooms are built (buildVenues at boot).
   Every shop room is still made by ixRoom (55-interiors.js): 10 x 8 at (ox, 320), back wall at z 0, left wall at x 0,
   door in the front middle, keeper standing at (5, 1.8) behind the counter at (5, 3.2). A room listed in FW_INT2.rooms
   (by SHOPS name) gets its options replaced by the new design; the keeper, the Talk/Leave spots and the door stay where
   they were, so nothing about how the shop works changes. Rooms are modelled on the real kind of shop they stand for. */
(function(){
 if(!window.FW_DEV)return;
 if(/[?&]noint2\b/.test(location.search))return;
 if(typeof ixRoom!='function')return;
 const R=window.FW_INT2={rooms:{},built:{},err:{},tex:{}};
 const ix0=ixRoom;
 ixRoom=function(i,o){const s=SHOPS[i],f=s&&R.rooms[s.name];
  if(f){try{const n=f(o,i);const r=ix0.call(this,i,Object.assign({},o,n));R.built[s.name]=(R.built[s.name]||0)+1;return r}catch(e){R.err[s.name]=String(e&&e.stack||e);console.error('interiors v2 '+s.name,e)}}
  return ix0.apply(this,arguments)};

 /* test helper: FW_INT2.show('Pizza') builds that room (borrowing a street tower room if the town has none) and walks you in */
 R.show=function(nm){let i=SHOPS.findIndex(s=>s.name==nm);
  if(i<0){i=SHOPS.findIndex(s=>s.ox<=-2000&&s.ox>-2400);if(i<0)return -1;SHOPS[i].name=nm;try{ixRoom(i,typeof sfRoom=='function'?sfRoom(nm.toUpperCase()):{})}catch(e){R.err[nm]=String(e)}}
  else if(R.rooms[nm]&&!R.built[nm])return -2;
  enterShop(i);return i};

 /* ---------- shared helpers (all in room coordinates; b() is ixRoom's box adder, '*' colour = lit) ---------- */
 const H=R.h={};
 /* a canvas picture on a plane, pixel crisp; draw(g,w,h) paints it */
 H.pic=(w,h,pw,ph,draw,lit)=>{const cv=document.createElement('canvas');cv.width=pw;cv.height=ph;const g=cv.getContext('2d');draw(g,pw,ph);
  const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
  const m=lit?new THREE.MeshBasicMaterial({map:t}):new THREE.MeshLambertMaterial({map:t});return new THREE.Mesh(new THREE.PlaneGeometry(w,h),m)};
 /* the same picture facing +x (for the left wall) */
 H.picL=(w,h,pw,ph,draw,lit)=>{const m=H.pic(w,h,pw,ph,draw,lit);m.rotation.y=Math.PI/2;return m};
 H.grad=(g,x,y,w,h,c0,c1,steps)=>{const a=new THREE.Color(c0),z=new THREE.Color(c1),n=steps||h;for(let k=0;k<n;k++){const c=a.clone().lerp(z,k/(n-1||1));g.fillStyle='#'+c.getHexString();g.fillRect(x,y+Math.floor(k*h/n),w,Math.ceil(h/n))}};
 /* a tree in a square stone planter with a wooden bench rim (seen in big phone and tech flagships) */
 H.tree=(b,cl,x,z,s=1,stone='#9e988c',wood='#9a7650')=>{b(1.1*s,.42,1.1*s,stone,x,.21,z);b(1.34*s,.07,1.34*s,wood,x,.45,z);b(1.0*s,.03,1.0*s,'#4a3a2a',x,.43,z);
  b(.12,1.7*s,.12,'#6b4a32',x,1.2*s,z);b(.07,.5*s,.07,'#6b4a32',x+.14,1.5*s,z-.05);
  const G=['#2f7a45','#3a8f52','#4aa463','#2a6a3c','#5bb874'];[[0,2.15,0,1.25],[.3,2.45,.2,.85],[-.32,2.4,-.15,.9],[.1,2.75,-.1,.75],[-.15,2.0,.32,.8],[.35,2.1,-.3,.7],[0,3.0,.1,.45]].forEach((q,k)=>b(q[3]*s,q[3]*.62*s,q[3]*s,G[k%5],x+q[0]*s,q[1]*s,z+q[2]*s));
  cl(x-.67*s,z-.67*s,x+.67*s,z+.67*s)};
 /* small devices for display tables */
 H.phone=(b,x,y,z,sc)=>{b(.15,.025,.3,'#2a2c30',x,y+.012,z);b(.13,.006,.27,'*'+(sc||'7fb6ff'),x,y+.027,z);b(.04,.004,.01,'#111',x,y+.031,z-.12)};
 H.tablet=(b,x,y,z,sc)=>{b(.34,.02,.46,'#c8ccd2',x,y+.01,z);b(.31,.006,.42,'*'+(sc||'ffc27a'),x,y+.022,z)};
 H.laptop=(b,x,y,z,sc,body)=>{body=body||'#c8ccd2';b(.56,.025,.38,body,x,y+.012,z);b(.5,.004,.2,'#3a3d42',x,y+.027,z+.02);b(.56,.36,.025,body,x,y+.2,z-.18);b(.5,.3,.006,'*'+(sc||'9ad0ff'),x,y+.21,z-.165)};
 H.watch=(b,x,y,z,c)=>{b(.07,.02,.22,c||'#e8e2d8',x,y+.01,z);b(.08,.03,.08,'#2a2c30',x,y+.03,z);b(.06,.004,.06,'*a8f0c8',x,y+.046,z)};
 H.card=(b,x,y,z)=>{b(.14,.09,.02,'#f4f4f4',x,y+.045,z);b(.1,.01,.022,'#8a8a8a',x,y+.06,z)};
 /* a light wood display table (thick top, two slab legs) */
 H.table=(b,cl,x,z,w,d,top='#b38d64',leg)=>{leg=leg||ixShade(top,.82);b(w,.07,d,top,x,.86,z);b(w-.04,.02,d-.04,ixShade(top,1.06),x,.9,z);b(.08,.82,d-.16,leg,x-w/2+.25,.41,z);b(.08,.82,d-.16,leg,x+w/2-.25,.41,z);b(w-.6,.06,.06,leg,x,.2,z);cl(x-w/2,z-d/2,x+w/2,z+d/2)};
 H.stool=(b,x,z,c='#b38d64')=>{b(.36,.36,.36,c,x,.18,z);b(.32,.02,.32,ixShade(c,1.08),x,.37,z)};
 H.rug=(b,x,z,w,d,c,e)=>{b(w,.012,d,e||ixShade(c,.7),x,.008,z);b(w-.16,.014,d-.16,c,x,.012,z)};
 H.spot=(b,x,z,y=2.98)=>{b(.12,.04,.12,'#e8e8e8',x,y,z);b(.08,.01,.08,'*fff8e8',x,y-.025,z)};

 /* ================= Gphone Store: a flagship phone store =================
    Like the big glass flagships of phone makers: pale stone floor in large slabs, white walls, long light-oak tables with
    every device laid out in rows, accessory bays ("avenues") along the side wall with lit headers, a big video wall with
    wooden cubes for talks, trees in square stone planters with bench rims, and a pick-up counter in the same oak. */
 R.rooms['Gphone Store']=()=>({
  fl:['tile','#c8c3ba','#c8c3ba'],wl:['plaster','#f2f1ee','#e8e6e1'],tr:'#cfccc5',wa:null,fw:'#bdb7ac',mat:'#9a958c',
  sign:['GPHONE','#ffffff','#2a2c30',2.2,.42,2.78,5,{border:'#2a2c30',k:.58}],lights:[[2.4,3],[7.6,3],[5,6.2,.55]],lc:0xfff8f0,
  build(b,cl,add){
   /* pick-up counter in oak with a white top, a laptop and a card reader */
   b(2.8,.92,.9,'#a8835c',5,.46,3.2);for(let k=0;k<7;k++)b(.02,.86,.005,'#94704c',3.75+k*.42,.46,3.652);b(2.9,.06,1,'#ecebe7',5,.95,3.2);cl(3.55,2.7,6.45,3.7);
   H.laptop(b,5.6,.98,3.25,'bfe0ff');b(.09,.03,.14,'#2a2c30',4.4,1.0,3.3);b(.07,.004,.06,'*7ff0b0',4.4,1.017,3.28);b(.18,.005,.12,'#f4f4f4',4.1,.985,3.35);
   /* back wall: a quiet white panel behind the counter with a lit name box, and the video wall on the right */
   b(3.2,.08,.12,'#e0ddd6',5,2.38,.06);
   add(H.pic(3.1,1.62,124,64,(g,w,h)=>{H.grad(g,0,0,w,h,'#2b1a5a','#e0607a',16);H.grad(g,0,h*.55,w,h*.45,'#e0607a','#ffb057',8);
    g.fillStyle='rgba(255,255,255,.18)';for(let k=0;k<5;k++)g.fillRect(8+k*22,10+(k%2)*6,14,1);
    const ph=(x,y,s,sc)=>{g.fillStyle='#16181c';g.fillRect(x,y,12*s,24*s);g.fillStyle=sc;g.fillRect(x+s,y+s,10*s,22*s);g.fillStyle='#16181c';g.fillRect(x+4*s,y+s,4*s,1)};
    ph(40,12,2,'#7fb6ff');ph(70,18,1.6,'#ffc27a');g.fillStyle='#ffffff';g.fillRect(14,46,26,2);g.fillRect(14,51,18,1);g.fillRect(90,46,22,2)},1),8.05,1.55,.05);
   b(3.3,1.78,.04,'#1e2024',8.05,1.55,.025);b(3.3,.04,.1,'#2a2c30',8.05,.65,.06);
   /* forum cubes in front of the video wall */
   [[7.1,1.5],[8.0,1.3],[8.9,1.5],[7.55,2.2],[8.45,2.2]].forEach(q=>{H.stool(b,q[0],q[1]);cl(q[0]-.18,q[1]-.18,q[0]+.18,q[1]+.18)});
   /* accessory bays along the left wall: oak back, white fins and shelves, lit header */
   const bay=(zc,k)=>{b(.04,2.0,1.36,'#b08a62',.03,1.25,zc);[-.7,.7].forEach(s=>b(.34,2.14,.05,'#eceae5',.18,1.2,zc+s));b(.34,.16,1.46,'#eceae5',.18,2.33,zc);b(.02,.08,1.3,'*ffffff',.36,2.3,zc);
    for(const y of [.62,1.08,1.54,2.0])b(.32,.03,1.36,'#e4e1db',.17,y,zc);b(.34,.5,1.36,'#e0ddd6',.18,.25,zc);
    const C=[['#e84a5f','#4a7fd9','#f2c94c','#2a2c30','#7ad6b8','#c39bff'],['#f4f4f4','#2a2c30','#d9c2a8','#8a9aa8','#f4f4f4','#2a2c30'],['#ff9f6a','#6ab0ff','#e8e8e8','#b0e06a','#ff6ab0','#2a2c30']][k];
    for(let r=0;r<4;r++){const y=[.62,1.08,1.54,2.0][r];
     if(k==1&&r<2){/* headphones on little stands */for(let j=0;j<3;j++){const zz=zc-.42+j*.42,c=C[(j+r)%6];b(.05,.18,.05,'#cfccc5',.16,y+.1,zz);b(.06,.05,.24,c,.16,y+.26,zz);b(.06,.14,.05,c,.16,y+.18,zz-.11);b(.06,.14,.05,c,.16,y+.18,zz+.11);b(.08,.1,.07,ixShade(c,.75),.16,y+.11,zz-.12);b(.08,.1,.07,ixShade(c,.75),.16,y+.11,zz+.12)}}
     else for(let j=0;j<5;j++){const zz=zc-.5+j*.25,c=C[(j+r*2)%6];if(k==2){b(.02,.3,.15,c,.1,y+.2,zz);b(.03,.03,.03,'#9a9a9a',.08,y+.38,zz)}else{b(.14,.22,.17,c,.15,y+.12,zz);b(.005,.12,.1,'#f4f4f4',.225,y+.13,zz)}}}};
   [1.25,2.75,4.25].forEach((z,k)=>bay(z,k));cl(0,.5,.42,5);
   /* two long oak tables with every device in neat rows */
   const SC=['7fb6ff','ffc27a','c39bff','8fe3b0','ff8fa8','ffe27a'];
   [[2.6,5.7],[7.4,5.7]].forEach((q,t)=>{H.table(b,cl,q[0],q[1],3.1,1.0);
    for(let j=0;j<5;j++){const x=q[0]-1.24+j*.62;if(t==0){if(j%2)H.tablet(b,x,.91,q[1]-.18,SC[(j+2)%6]);else H.phone(b,x,.91,q[1]-.2,SC[j%6])}else{if(j==1||j==3)H.laptop(b,x,.91,q[1]-.12,SC[j%6]);else H.watch(b,x,.91,q[1]-.2,['#e8e2d8','#2a2c30','#e84a5f'][j%3])}H.card(b,x,.91,q[1]+.36)}
    for(let j=0;j<4;j++)H.phone(b,q[0]-.93+j*.62,.91,q[1]+.12,SC[(j+t*3)%6])});
   /* trees with bench rims, front left and back right */
   H.tree(b,cl,1.1,7.0,1);H.tree(b,cl,9.25,4.2,.9);
   /* entrance mat, glass front hint and spotlights */
   b(3.2,.01,.9,'#8f8a80',5,.008,7.45);b(3,.012,.7,'#a8a296',5,.012,7.45);
   /* a slim greeter stand with a tablet by the door */
   b(.3,1.0,.3,'#a8835c',8.6,.5,7.2);b(.34,.04,.34,'#ecebe7',8.6,1.02,7.2);H.tablet(b,8.6,1.04,7.2,'bfe0ff');cl(8.4,7,8.8,7.4)}});
})();
