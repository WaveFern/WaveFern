/* WaveFern interiors v2, fashion rooms. Only on /dev/ (FW_DEV); registers into FW_INT2 (dev/dev-interiors-v2.js).
   Rooms: Threadz, Boutique, Shoes, Tailor, Jewellery, Optician, Barbershop, Florist, Laundry. */
(function(){const R=window.FW_INT2;if(!R)return;const H=R.h;const SH=ixShade;
 /* ---- local helpers (room coordinates) ---- */
 const stk=(b,x,y,z,w,d,cols,n)=>{for(let k=0;k<n;k++)b(w,.06,d,cols[k%cols.length],x,y+.03+k*.06,z)};
 /* back-wall shelf unit between x0..x1, boards at ys, depth d */
 const bk=(b,x0,x1,ys,c,d)=>{const w=x1-x0,xc=(x0+x1)/2,t=ys[ys.length-1]+.14;b(w,t,.04,SH(c,.72),xc,t/2,.02);b(.05,t,d,c,x0+.025,t/2,d/2);b(.05,t,d,c,x1-.025,t/2,d/2);ys.forEach(y=>b(w,.04,d,c,xc,y,d/2))};
 /* left-wall shelf unit between z0..z1 (faces +x) */
 const sd=(b,z0,z1,ys,c,d)=>{const w=z1-z0,zc=(z0+z1)/2,t=ys[ys.length-1]+.14;b(.04,t,w,SH(c,.72),.02,t/2,zc);b(d,t,.05,c,d/2,t/2,z0+.025);b(d,t,.05,c,d/2,t/2,z1-.025);ys.forEach(y=>b(d,.04,w,c,d/2,y,zc))};
 /* round clothes rack: garments hang along x */
 const rail=(b,cl,x,z,w,cols,m='#b8bcc2')=>{[-1,1].forEach(s=>{b(.05,1.55,.05,m,x+s*(w/2-.05),.78,z);b(.05,.04,.55,m,x+s*(w/2-.05),.02,z)});b(w,.04,.04,m,x,1.56,z);
  const n=Math.floor((w-.2)/.17);for(let k=0;k<n;k++){const hh=.66+(k%3)*.07;b(.14,hh,.36,cols[k%cols.length],x-w/2+.16+k*.17,1.5-hh/2,z);b(.02,.07,.02,m,x-w/2+.16+k*.17,1.57,z)}cl(x-w/2,z-.3,x+w/2,z+.3)};
 const mann=(b,cl,x,z,t,u,dress,skin='#e3d6c6')=>{b(.42,.04,.42,'#303036',x,.02,z);
  if(dress){b(.46,.62,.32,u,x,.55,z);b(.5,.1,.34,SH(u,.85),x,.27,z)}else{b(.14,.7,.14,u,x-.09,.38,z);b(.14,.7,.14,u,x+.09,.38,z)}
  b(.38,.56,.24,t,x,1.12,z);b(.1,.5,.1,t,x-.25,1.1,z);b(.1,.5,.1,t,x+.25,1.1,z);b(.07,.1,.07,skin,x,1.46,z);b(.16,.2,.16,skin,x,1.62,z);cl(x-.26,z-.22,x+.26,z+.22)};
 const pole=(b,x,z,h)=>{for(let k=0;k<Math.floor(h/.14);k++)b(.16,.14,.16,['#d8352f','#f1efe8','#2f5fb8'][k%3],x,.07+k*.14+.07,z);b(.2,.06,.2,'#a8842a',x,.04,z);b(.2,.06,.2,'#a8842a',x,h+.12,z)};
 const curtain=(b,cl,x0,x1,z,c,h=2.1)=>{const w=x1-x0;b(w,h,.07,c,(x0+x1)/2,h/2+.05,z);for(let k=0;k<w/.2;k++)b(.04,h-.1,.02,SH(c,.8),x0+.1+k*.2,h/2+.05,z+.045);b(w+.1,.1,.12,'#8a6a40',(x0+x1)/2,h+.12,z);cl(x0,z-.1,x1,z+.1)};
 const glow=(b,x,y,z,w,h,c)=>b(w,h,.02,'*'+c,x,y,z);

 /* ================= Threadz: a streetwear store =================
    Real streetwear shops: raw concrete floor, white-painted brick, neon logo, tee wall with folded stacks on pipe shelves,
    round racks of hoodies and jackets, a folding table with stacks, a cap wall, a curtained fitting booth, graffiti mural. */
 R.rooms['Threadz']=()=>({
  fl:['concrete','#6a6c72','#5a5c62'],wl:['brick','#cfc9c0','#a49e94'],tr:'#26282e',wa:'#2d2f36',fw:'#26282e',mat:'#e84a8a',
  sign:['THREADZ','#ffffff','#1e2026',2.6,.5,2.62,5,{border:'#ff5fae',glow:'#ff5fae'}],lights:[[2.4,3],[7.6,3.2],[5,6.2,.55]],lc:0xfff4ee,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,3,.9,'#23262c','#d9d4cb');for(let k=0;k<5;k++)b(.02,.8,.005,'#33363e',3.9+k*.3,.5,3.66);
   b(.34,.05,.26,'#e84a8a',4.3,1.1,3.25);b(.34,.05,.26,'#3ad0d8',4.3,1.15,3.25);b(.5,.03,.36,'#f4f4f4',5.9,1.09,3.3);H.phone(b,5.6,1.1,3.0,'ff9fd0');
   /* graffiti mural behind the counter */
   add(H.pic(3.2,1.5,128,60,(g,w,h)=>{g.fillStyle='#1b1d24';g.fillRect(0,0,w,h);const sp=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    sp(30,40,22,'#ff5fae');sp(95,22,16,'#3ad0d8');sp(70,45,12,'#ffd23f');g.fillStyle='#ffffff';g.font='bold 30px Impact,sans-serif';g.fillText('WEAR IT',26,36);g.fillStyle='#ff5fae';g.fillText('LOUD',70,54);
    g.strokeStyle='#3ad0d8';g.lineWidth=3;g.beginPath();g.moveTo(4,56);g.lineTo(60,50);g.lineTo(124,56);g.stroke();g.fillStyle='rgba(255,255,255,.2)';for(let k=0;k<30;k++)g.fillRect((k*37)%128,(k*13)%60,2,2)},0),5,1.6,.05);
   b(3.3,1.6,.04,'#15161a',5,1.6,.02);glow(b,5,.74,.06,3.1,.04,'ff5fae');glow(b,5,2.44,.06,3.1,.04,'3ad0d8');
   /* tee wall (left): pipe shelves, folded tees in colour blocks */
   sd(b,1.1,7.0,[.55,1.0,1.45,1.9],'#2d2f36',.42);cl(0,1,.5,7.1);
   const TC=[['#f4f4f4','#e84a8a'],['#2a2c30','#3ad0d8'],['#d9c23a','#2a2c30'],['#4a7fd9','#f4f4f4'],['#8a5ad9','#e8e8e8'],['#3aa66a','#f4f4f4']];
   [.55,1.0,1.45,1.9].forEach((y,r)=>{for(let j=0;j<6;j++){const zz=1.5+j*.9+(r%2)*.0;stk(b,.26,y+.02,zz,.34,.5,TC[(j+r)%6],4+((j+r)%3))}});
   /* denim + jackets shelf (back left) */
   bk(b,.7,3.4,[.5,.95,1.4],'#2d2f36',.4);cl(.6,0,3.5,.6);
   [.5,.95,1.4].forEach((y,r)=>{for(let j=0;j<4;j++)stk(b,1.1+j*.62,y+.02,.22,.46,.34,r==2?['#33363e','#4a4d56']:['#2f4a78','#3c5f96','#26395c'],5-(j%2))});
   /* cap wall (back right): a pegboard of snapbacks and beanies */
   b(2.9,1.3,.04,'#2d2f36',8.2,1.65,.04);for(let r=0;r<3;r++)for(let j=0;j<6;j++){const c=['#e84a8a','#3ad0d8','#f4f4f4','#2a2c30','#ffd23f','#8a5ad9'][(j+r*2)%6];b(.3,.12,.03,c,6.95+j*.46,1.2+r*.4,.08);b(.2,.03,.14,SH(c,.8),6.95+j*.46,1.13+r*.4,.16)}
   bk(b,6.8,9.6,[.5,.95],'#2d2f36',.4);cl(6.7,0,9.7,.6);[.5,.95].forEach((y,r)=>{for(let j=0;j<5;j++)stk(b,7.2+j*.55,y+.02,.22,.42,.32,r?['#e84a8a','#2a2c30']:['#f4f4f4','#3ad0d8','#ffd23f'],5)});
   /* round racks of hoodies and jackets */
   rail(b,cl,2.4,5.3,1.5,['#e84a8a','#2a2c30','#4a7fd9','#f4f4f4','#8a5ad9','#3aa66a']);rail(b,cl,7.6,5.6,1.7,['#2a2c30','#d9c23a','#e84a8a','#4a7fd9','#2a2c30','#f4f4f4']);
   /* folding table with stacks and a boombox */
   H.table(b,cl,7.9,3.4,1.7,.9,'#26282e');[[7.3,'#f4f4f4'],[7.75,'#e84a8a'],[8.2,'#3ad0d8'],[8.6,'#2a2c30']].forEach(q=>stk(b,q[0],.9,3.3,.36,.5,[q[1],SH(q[1],.85)],5));
   b(.5,.22,.18,'#1b1d22',8.35,1.0,3.62);b(.1,.1,.02,'#555a62',8.2,1.0,3.72);b(.1,.1,.02,'#555a62',8.5,1.0,3.72);
   H.table(b,cl,2.3,3.4,1.5,.9,'#26282e');stk(b,1.9,.9,3.3,.4,.5,['#2a2c30','#4a4d56'],4);stk(b,2.4,.9,3.3,.4,.5,['#d9c23a','#f4f4f4'],4);stk(b,2.85,.9,3.3,.34,.5,['#8a5ad9'],3);
   /* fitting booth with a curtain, front left */
   b(.08,2.2,1.9,'#2d2f36',1.9,1.15,6.7);curtain(b,cl,.3,1.86,7.62,'#e84a8a');b(.04,1.5,.9,'#c8dce8',.04,1.4,6.7);cl(0,5.8,1.95,7.45);b(.3,.3,.3,'#3a3d46',.8,.15,6.8);
   /* posters, neon and a plant */
   glow(b,9.0,2.5,.06,.9,.05,'ffd23f');ixPlant(b,cl,9.3,7.2,.9,'#2d2f36');
   b(.5,.5,.5,'#8a6a40',9.2,.25,4.6);b(.5,.5,.5,'#8a6a40',9.2,.75,4.6);cl(8.95,4.35,9.45,4.85);
   ixLampW(b,3.4,2.6,0,'*ffd0e8',0);ixLampW(b,6.6,2.6,0,'*ffd0e8',0)}});

 /* ================= Boutique: a ladies' fashion boutique =================
    Pale wood floor under a rug, blush striped walls, gilt mirror, gold-trimmed counter with flowers, dress mannequins,
    velvet seating, hat and handbag shelves, a curtained fitting room with a dressing mirror, soft sconces. */
 R.rooms['Boutique']=()=>({
  fl:['plank','#c8b496','#a8946f'],wl:['stripe','#e6cfcb','#dcc2bd'],tr:'#f1e7d8',wa:'#c9a99f',fw:'#c9a99f',mat:'#8a3a52',
  sign:['Boutique','#7a2a46','#f6ebe0',2.4,.5,2.62,5,{border:'#a8842a',f:'italic bold ',ff:'Georgia,serif',stroke:'rgba(255,255,255,.0)'}],lights:[[2.4,3],[7.6,3],[5,6.2,.6]],lc:0xfff0e0,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.8,.9,'#efe3d0','#a8842a');b(2.6,.02,.7,'#f3ece0',5,1.07,3.2);
   b(.22,.3,.22,'#d9e8f0',4.2,1.2,3.1);b(.12,.2,.12,'#e8aab8',4.2,1.45,3.1);b(.08,.14,.08,'#f4d35e',4.26,1.5,3.12);b(.06,.1,.06,'#f4f4f4',4.16,1.46,3.08);
   b(.4,.3,.3,'#8a3a52',5.8,1.22,3.1);b(.3,.04,.2,'#a8842a',5.8,1.39,3.1);b(.3,.08,.2,'#f4f4f4',5.1,1.1,3.3);
   /* gilt arched mirror behind the counter */
   b(1.9,1.7,.05,'#a8842a',5,1.35,.03);b(1.66,1.46,.03,'#bcd2de',5,1.35,.06);b(.26,1.2,.02,'#e6f0f6',4.55,1.35,.08);b(.12,1.2,.02,'#e6f0f6',4.85,1.35,.08);b(2.1,.08,.1,'#a8842a',5,2.24,.05);
   ixLampW(b,3.6,1.8,0,'*ffe2a8',0);ixLampW(b,6.4,1.8,0,'*ffe2a8',0);
   /* mannequins in evening dresses */
   mann(b,cl,1.6,1.5,'#7a2a46','#7a2a46',1);mann(b,cl,8.5,1.5,'#2f5a6a','#2f5a6a',1);b(1.1,.1,1.1,'#f3ece0',1.6,.05,1.5);b(1.1,.1,1.1,'#f3ece0',8.5,.05,1.5);
   /* handbags and hats on shelves, left wall */
   sd(b,2.6,6.2,[.5,1.0,1.5,2.0],'#e8dcc8',.4);cl(0,2.5,.5,6.3);
   [[.5,'#7a2a46'],[1.0,'#2a2c30'],[1.5,'#a8842a'],[2.0,'#e8aab8']].forEach((q,r)=>{for(let j=0;j<4;j++){const zz=3.0+j*.8,c=r==3?['#e8aab8','#f4f4f4','#8a3a52','#4a7a8a'][j]:['#7a2a46','#2a2c30','#a8842a','#4a6a8a','#e8aab8'][(j+r)%5];
    if(r==3){b(.34,.04,.34,c,.26,q[0]+.04,zz);b(.2,.12,.2,SH(c,.9),.26,q[0]+.1,zz);b(.04,.03,.36,'#a8842a',.26,q[0]+.12,zz)}
    else{b(.2,.22,.32,c,.2,q[0]+.13,zz);b(.03,.12,.2,'#a8842a',.32,q[0]+.17,zz);b(.04,.1,.04,SH(c,.7),.2,q[0]+.3,zz-.1);b(.04,.1,.04,SH(c,.7),.2,q[0]+.3,zz+.1)}}});
   /* dresses on a wall rail, back left and right */
   [[.9,3.1],[6.9,9.6]].forEach(q=>{b(q[1]-q[0],.04,.04,'#a8842a',(q[0]+q[1])/2,1.9,.3);for(let k=0;k<Math.floor((q[1]-q[0])/.2);k++){const c=['#7a2a46','#e8aab8','#2f5a6a','#f4efe4','#8a6ab0','#a8842a'][(k+(q[0]>5?2:0))%6];b(.16,1.1,.12,c,q[0]+.12+k*.2,1.35,.3);b(.1,.2,.1,SH(c,.8),q[0]+.12+k*.2,1.75,.31)}});
   b(2.3,.7,.06,'#e8dcc8',2.0,.5,.04);b(2.3,.7,.06,'#e8dcc8',8.25,.5,.04);
   /* floor rails and an ottoman rug area */
   rail(b,cl,2.3,5.2,1.5,['#e8aab8','#f4efe4','#7a2a46','#8a6ab0','#2f5a6a'],'#a8842a');rail(b,cl,7.8,5.4,1.6,['#2f5a6a','#e8aab8','#f4efe4','#a8842a','#7a2a46'],'#a8842a');
   H.rug(b,5,5.9,3.2,2.0,'#a8586e','#a8842a');
   /* velvet armchair and pouf */
   b(.9,.45,.8,'#7a2a46',9.0,.22,6.6);b(.9,.7,.16,'#6a2038',9.0,.7,6.28);b(.16,.2,.8,'#8a3a52',8.6,.55,6.6);b(.16,.2,.8,'#8a3a52',9.4,.55,6.6);cl(8.5,6.2,9.5,7.0);
   b(.5,.4,.5,'#a8842a',7.8,.2,7.0);b(.44,.06,.44,'#e8aab8',7.8,.42,7.0);cl(7.5,6.7,8.1,7.3);
   /* fitting room and dressing mirror, front left */
   b(.08,2.2,1.7,'#e8dcc8',1.9,1.15,6.75);curtain(b,cl,.3,1.86,7.62,'#a8586e');b(.04,1.5,.9,'#bcd2de',.04,1.4,6.8);cl(0,5.9,1.95,7.45);
   ixPlant(b,cl,9.3,2.9,1,'#a8842a');b(.5,.05,.5,'#f3ece0',.7,.03,2.0);
   ixFrame(b,3.0,2.2,.04,.6,.5,'#a8842a',['#d9a0ae','#8a3a52'],0)}});

 /* ================= Shoes: a footwear shop =================
    Light oak floor, sneaker walls with lit shelf edges, padded try-on benches with stools and a foot-measure plate,
    stacked shoe boxes, a sock pegboard behind the till, a hero shoe on a pedestal, a low floor mirror. */
 const SHC=['#e84a3a','#f4f4f4','#2f5fb8','#2a2c30','#f1c232','#3aa66a','#8a5ad9','#e8742a','#d9d4cb','#4ad0d0'];
 const shoe=(b,x,y,z,c,s,side)=>{if(!side){b(.32,.045,.12,s,x,y+.03,z);b(.2,.1,.1,c,x-.04,y+.1,z);b(.12,.06,.1,c,x+.08,y+.08,z);b(.08,.05,.1,SH(c,.75),x-.13,y+.1,z);b(.1,.02,.02,'#f4f4f4',x-.02,y+.16,z+.05)}
  else{b(.12,.045,.32,s,x,y+.03,z);b(.1,.1,.2,c,x,y+.1,z-.04);b(.1,.06,.12,c,x,y+.08,z+.08);b(.1,.05,.08,SH(c,.75),x,y+.1,z-.13)}};
 R.rooms['Shoes']=()=>({
  fl:['plank','#c9a672','#a98650'],wl:['plaster','#ecebe6','#e0ded8'],tr:'#8a6a40',wa:null,fw:'#6a5030',mat:'#e8742a',
  sign:['SHOES','#ffffff','#e8742a',2.2,.5,2.62,5,{border:'#ffffff'}],lights:[[2.4,3],[7.6,3],[5,6.2,.6]],lc:0xfff6ea,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.6,.9,'#c9a672','#f1efe8');b(.4,.18,.28,'#e8742a',4.4,1.18,3.2);b(.42,.06,.3,'#f4f4f4',4.4,1.1,3.2);b(.5,.03,.36,'#f4f4f4',5.9,1.09,3.3);H.phone(b,5.5,1.1,3.0,'7fb6ff');
   /* sock pegboard above the till */
   b(3.4,1.0,.04,'#d9cdb4',5,2.0,.04);for(let r=0;r<2;r++)for(let j=0;j<10;j++){const c=SHC[(j*3+r)%10];b(.1,.28,.02,c,3.55+j*.32,2.2-r*.45,.08);b(.1,.08,.02,SH(c,.7),3.55+j*.32,2.3-r*.45,.09)}
   /* sneaker walls: back left, back right, left wall; lit shelf edges */
   const YS=[.4,.8,1.2,1.6,2.0];
   [[.6,3.4],[6.6,9.4]].forEach((q,u)=>{bk(b,q[0],q[1],YS,'#a98650',.4);cl(q[0]-.1,0,q[1]+.1,.55);YS.forEach((y,r)=>{b(q[1]-q[0],.02,.03,'*fff2d0',(q[0]+q[1])/2,y-.04,.38);for(let j=0;j<5;j++)shoe(b,q[0]+.4+j*.5,y,.2,SHC[(j*3+r*2+u*4)%10],r%2?'#f4f4f4':'#e8e4da',0)})});
   sd(b,1.2,6.6,YS,'#a98650',.4);cl(0,1.1,.55,6.7);YS.forEach((y,r)=>{b(.03,.02,5.4,'*fff2d0',.38,y-.04,3.9);for(let j=0;j<8;j++)shoe(b,.2,y,1.55+j*.62,SHC[(j*3+r*2+1)%10],r%2?'#f4f4f4':'#e8e4da',1)});
   /* try-on benches with stools and shoe boxes */
   [[2.4,5.0],[7.6,5.2]].forEach((q,k)=>{b(2.0,.34,.7,'#2f4a6e',q[0],.2,q[1]);b(2.0,.06,.76,'#c9a672',q[0],.4,q[1]);b(2.0,.1,.7,SH('#2f4a6e',1.2),q[0],.46,q[1]);cl(q[0]-1,q[1]-.4,q[0]+1,q[1]+.4);
    for(let j=0;j<3;j++){b(.34,.26,.5,['#e8742a','#f4f4f4','#2a2c30'][(j+k)%3],q[0]-.8+j*.12*0+j*.66,.13,q[1]+.95-.1*j);b(.34,.04,.5,'#fff',q[0]-.8+j*.66,.28,q[1]+.95-.1*j)}
    b(.4,.04,.26,'#bfc4cc',q[0]+.5,.58,q[1]+.05);shoe(b,q[0]-.5,.48,q[1],SHC[k*3+1],'#f4f4f4',0)});
   cl(1.3,5.3,3.5,6.0);
   /* hero pedestal and a low floor mirror */
   b(.8,.5,.8,'#f1efe8',8.4,.25,2.4);b(.86,.05,.86,'#e8742a',8.4,.52,2.4);shoe(b,8.4,.54,2.4,'#e84a3a','#f4f4f4',0);b(.1,.04,.1,'*fff2d0',8.4,.02,2.0);cl(7.95,1.95,8.85,2.85);
   b(1.1,.9,.05,'#6a5030',1.8,.5,7.7);b(.96,.76,.02,'#c4d8e2',1.8,.52,7.73);
   /* shoe-box stacks and a plant */
   [['#e8742a',.5],['#f4f4f4',.55],['#2a2c30',.5]].forEach((q,k)=>{for(let j=0;j<4-k;j++)b(.5,.2,.34,k==1?'#ece7dc':q[0],9.2,.1+j*.2,5.9+k*.5-k*0);});
   cl(8.9,5.7,9.5,6.1);ixPlant(b,cl,9.3,7.2,.9,'#6a5030');ixPlant(b,cl,.7,7.4,.8,'#6a5030')}});

 /* ================= Tailor: a bespoke tailor's shop =================
    Walnut floor, green panelled walls, fabric bolt cubbies, spool wall, long cutting table with cloth and shears,
    a treadle-style sewing desk, dress forms in tweed, a fitting platform with a three-panel mirror, an ironing board. */
 R.rooms['Tailor']=()=>({
  fl:['plank','#7a5a3a','#5a4026'],wl:['panel','#2f4a3c','#26392f'],tr:'#5a4026',wa:'#4a3220',fw:'#4a3220',mat:'#4a2a2a',
  sign:['TAILOR','#f1e6c8','#2f4a3c',2.4,.5,2.62,5,{border:'#a8842a',f:'bold ',ff:'Georgia,serif'}],lights:[[2.4,3],[7.6,3],[5,6.2,.5]],lc:0xffe8c8,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.6,.9,'#6a4a2e','#8a6a40');b(2.4,.03,.7,'#2f4a3c',5,1.065,3.2);
   b(.3,.04,.3,'#d9cdb4',4.2,1.1,3.2);b(.5,.02,.04,'#f1c232',4.8,1.09,3.5);b(.04,.02,.5,'#f1c232',4.9,1.09,3.25);
   for(let k=0;k<4;k++)b(.1,.12,.1,['#c0392b','#2f5fb8','#f1c232','#2a2c30'][k],5.6+k*.14,1.14,3.0);b(.5,.2,.3,'#d9cdb4',5.9,1.17,3.3);
   /* fabric bolt cubbies on the back wall (left) */
   const BC=['#8a2a3a','#2f5a8a','#d9b24a','#3a7a5a','#6a4a8a','#c8c0aa','#2a2c30','#d96a3a','#a8586e'];
   const cub=(x0,x1,rows)=>{const w=x1-x0,t=rows*.5+.1;b(w,t,.04,'#3a2a1a',(x0+x1)/2,t/2,.02);for(let k=0;k<=Math.round(w);k++)b(.05,t,.5,'#8a6a40',x0+k*(w/Math.round(w)),t/2,.25);for(let r=0;r<=rows;r++)b(w,.05,.5,'#8a6a40',(x0+x1)/2,.05+r*.5,.25);
    for(let r=0;r<rows;r++)for(let k=0;k<Math.round(w);k++){const c=BC[(r*4+k*2+(x0>5?3:0))%9],xx=x0+(k+.5)*(w/Math.round(w));b(.4,.36,.4,c,xx,.3+r*.5,.28);b(.34,.3,.02,SH(c,.8),xx,.3+r*.5,.49);b(.1,.1,.02,'#f1e6c8',xx,.3+r*.5,.5)}cl(x0,0,x1,.55)};
   cub(.5,3.5,4);
   /* spool and thread wall (back right) */
   b(2.9,1.7,.04,'#6a4a2e',8.1,1.6,.04);for(let r=0;r<5;r++)for(let j=0;j<11;j++){const c=['#c0392b','#2f5fb8','#f1c232','#2a2c30','#3aa66a','#f4f4f4','#8a5ad9','#e8742a'][(j*3+r)%8];b(.12,.14,.1,c,6.8+j*.25,.95+r*.28,.12);b(.14,.02,.1,'#d9cdb4',6.8+j*.25,.87+r*.28,.12)}
   b(3.0,.06,.3,'#8a6a40',8.1,.78,.15);cl(6.55,0,9.7,.5);
   /* long cutting table with cloth, shears and a tape */
   H.table(b,cl,2.5,4.7,2.5,1.0,'#8a6a40','#5a4026');b(1.7,.015,.8,'#3a5a8a',2.2,.92,4.7);b(.8,.015,.5,'#c8c0aa',3.0,.925,4.85);b(.3,.02,.04,'#d8d8dc',1.7,.94,4.5);b(.1,.02,.06,'#c0392b',1.55,.94,4.5);b(.6,.012,.05,'#f1c232',2.5,.935,5.1);
   b(.3,.12,.3,'#c0392b',3.4,.98,4.6);b(.3,.02,.3,'#f1c232',3.4,1.05,4.6);
   /* sewing desk with machine (right) */
   H.table(b,cl,8.1,3.5,1.5,.8,'#6a4a2e');b(.5,.28,.2,'#f1efe8',8.1,1.04,3.45);b(.24,.2,.16,'#f1efe8',8.3,1.2,3.45);b(.04,.2,.04,'#9a9a9a',8.35,1.1,3.55);b(.7,.02,.4,'#5a7a9a',7.6,.91,3.6);b(.2,.1,.1,'#c0392b',7.4,.96,3.9);ixChair(b,8.1,4.35,'#4a2a2a',0);
   /* garment bags and suits on a rail, right middle */
   rail(b,cl,8.0,5.7,1.8,['#2a2c30','#3a4a6a','#5a5a62','#2a2c30','#6a5a4a','#3a4a6a','#4a4a52'],'#a8842a');
   /* dress forms in tweed */
   [[1.5,6.1,'#6a5a4a'],[9.1,4.6,'#5a6a7a']].forEach(q=>{b(.4,.04,.4,'#2a2c30',q[0],.02,q[1]);b(.05,.9,.05,'#2a2c30',q[0],.5,q[1]);b(.34,.5,.22,q[2],q[0],1.2,q[1]);b(.12,.18,.12,'#2a2c30',q[0],1.55,q[1]);b(.3,.04,.2,'#a8842a',q[0],1.46,q[1]+.02);b(.04,.04,.02,'#f1c232',q[0]-.1,1.3,q[1]+.12);cl(q[0]-.25,q[1]-.2,q[0]+.25,q[1]+.2)});
   /* fitting platform and three-panel mirror, front */
   b(1.7,.22,1.2,'#8a6a40',2.2,.11,7.0);b(1.5,.02,1.0,'#a8886a',2.2,.23,7.0);cl(1.3,6.4,3.1,7.6);
   [1.55,2.2,2.85].forEach(x=>{b(.62,1.5,.05,'#6a4a2e',x,1.0,6.45);b(.5,1.36,.02,'#bcd2de',x,1.0,6.49)});b(.4,.4,.4,'#4a2a2a',3.6,.2,7.3);cl(3.4,7.1,3.8,7.5);
   /* ironing board with iron */
   b(1.1,.06,.34,'#d9cdb4',7.0,.95,6.9);b(.05,.9,.05,'#9a9a9a',6.7,.46,6.9);b(.05,.9,.05,'#9a9a9a',7.3,.46,6.9);b(.2,.08,.12,'#c8ccd2',7.2,1.02,6.9);b(.08,.06,.1,'#c0392b',7.2,1.08,6.9);cl(6.4,6.7,7.6,7.1);
   b(.04,.04,2.6,'#a8842a',.3,1.9,3.0);for(let k=0;k<12;k++){const c=['#2a2c30','#3a4a6a','#5a5a62','#6a5a4a','#3a4a6a','#4a4a52'][k%6];b(.14,1.0,.16,c,.3,1.38,1.8+k*.2)}b(.05,.4,2.6,'#3a2a1a',.04,.5,3.0);ixFrame(b,.03,2.5,6.2,1.0,.5,'#8a6a40',['#c8c0aa','#3a5a8a'],1);cl(0,1.6,.5,4.4);ixPlant(b,cl,9.3,7.2,.9,'#6a4a2e')}});

 /* ================= Jewellery: a fine jeweller =================
    Cream marble floor, midnight-blue panelled walls with gold trim, glass-topped cases with velvet busts and rings,
    a lit watch and necklace wall, a steel vault door, gilt mirrors, a velvet chaise and a rug. */
 R.rooms['Jewellery']=()=>({
  fl:['marble','#d8d2c4','#b0a690'],wl:['panel','#26385a','#1c2b48'],tr:'#a8842a',wa:'#1c2b48',fw:'#1c2b48',mat:'#6a1f3a',
  sign:['JEWELLERY','#f6d77a','#16223a',3.0,.55,2.62,5,{border:'#a8842a',glow:'#f6d77a',f:'bold ',ff:'Georgia,serif'}],lights:[[2.5,3],[7.5,3],[5,5.8,.6]],lc:0xfff0d8,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,3.2,.9,'#16223a','#a8842a');b(3.0,.04,.7,'#6a1f3a',5,1.07,3.2);b(3.0,.03,.04,'#a9cfe0',5,1.12,3.55);
   [[3.9,'#e6b422'],[4.4,'#e84a8a'],[4.9,'#e8e8f0'],[5.4,'#4ad9c0'],[5.9,'#e6b422']].forEach(q=>{b(.16,.14,.16,'#1c1c22',q[0],1.16,3.2);b(.08,.06,.08,q[1],q[0],1.26,3.2);b(.03,.03,.03,'*ffffff',q[0]+.03,1.3,3.22)});
   /* lit watch and necklace wall behind the counter (left), steel vault (right) */
   bk(b,.6,3.5,[.6,1.1,1.6,2.1],'#2a1f36',.34);cl(.5,0,3.6,.5);[.6,1.1,1.6,2.1].forEach((y,r)=>{b(2.8,.02,.03,'*fff2c0',2.05,y-.05,.32);for(let j=0;j<6;j++){const xx=.95+j*.45;if(r<2){b(.12,.1,.12,['#e6b422','#c8ccd2','#e84a8a','#4a7fd9'][(j+r)%4],xx,y+.07,.2);b(.14,.02,.14,'#16223a',xx,y+.015,.2)}else{b(.03,.2,.03,'#a8842a',xx,y+.14,.2);b(.1,.04,.03,['#e84a8a','#4ad9c0','#e8e8f0','#4a7fd9'][(j+r)%4],xx,y+.05,.2)}}});
   b(1.9,2.0,.3,'#4a5058',8.0,1.0,.17);b(1.7,1.8,.04,'#6a727c',8.0,1.0,.34);b(.55,.55,.04,'#3a4046',8.0,1.1,.37);b(.4,.4,.04,'#a8842a',8.0,1.1,.39);b(.05,.5,.05,'#8a9098',8.0,1.1,.42);b(.5,.05,.05,'#8a9098',8.0,1.1,.42);b(.1,.5,.06,'#2a2c30',8.6,.5,.38);cl(7.0,0,9.0,.5);
   ixLampW(b,6.4,2.2,0,'*ffe2a8',0);ixLampW(b,9.6,2.2,0,'*ffe2a8',0);
   /* gilt mirrors on the left wall */
   ixFrame(b,.03,1.8,4.2,1.1,1.4,'#a8842a',['#2f4f78','#3f6088'],1);ixFrame(b,.03,1.8,6.6,1.1,1.4,'#a8842a',['#2f4f78','#3f6088'],1);ixLampW(b,0,2.6,5.4,'*fff2c0',1);
   /* two glass-topped cases with velvet busts, rings and a necklace */
   [[2.2,5.5],[7.8,5.5]].forEach((q,k)=>{const x=q[0],z=q[1];b(1.4,.8,.7,'#16223a',x,.4,z);b(1.46,.06,.76,'#a8842a',x,.83,z);b(1.3,.04,.62,'#6a1f3a',x,.88,z);
    [[-.55,.55],[.55,.55]].forEach(p=>b(.04,.34,.04,'#a8842a',x+p[0]-.0,1.05,z+.34));[-.68,.68].forEach(s=>{b(.04,.4,.04,'#a8842a',x+s,1.05,z-.3);b(.04,.4,.04,'#a8842a',x+s,1.05,z+.3)});b(1.4,.03,.04,'#a8842a',x,1.26,z+.32);b(1.4,.03,.04,'#a8842a',x,1.26,z-.32);
    b(.22,.3,.16,'#f1efe8',x-.4,1.05,z);b(.14,.05,.1,'#f1efe8',x-.4,1.23,z);b(.2,.03,.04,k?'#4ad9c0':'#e84a8a',x-.4,1.0,z+.09);b(.12,.04,.03,'#e6b422',x-.4,.96,z+.1);
    for(let j=0;j<4;j++){b(.06,.07,.06,'#16223a',x+.05+j*.2,.95,z+.05);b(.04,.04,.04,['#e6b422','#e8e8f0','#4ad9c0','#e84a8a'][(j+k)%4],x+.05+j*.2,1.0,z+.05)}b(1.2,.02,.02,'*fff2c0',x,1.22,z+.31);
    cl(x-.75,z-.4,x+.75,z+.4)});
   /* rug, chaise and plants */
   H.rug(b,5,6.0,3.0,2.2,'#6a1f3a','#a8842a');
   b(1.5,.4,.6,'#6a1f3a',8.6,.2,7.1);b(1.5,.55,.16,'#5a1830',8.6,.55,6.84);b(.2,.5,.6,'#7a2a46',9.5,.35,7.1);cl(7.8,6.7,9.6,7.4);
   ixPlant(b,cl,.7,7.2,.9,'#16223a');b(.6,.06,.6,'#a8842a',.7,.46,7.2)}});

 /* ================= Optician: an eyewear clinic and shop =================
    Clean white tile and teal trim, frame walls with every pair on a slim lit shelf, an eye-test chart, an exam chair with
    a phoropter arm, a try-on table with a tilted mirror, a lens lab bench, a light box and a waiting chair. */
 const frame=(b,x,y,z,c,lens)=>{b(.15,.1,.02,c,x-.1,y,z);b(.15,.1,.02,c,x+.1,y,z);b(.11,.07,.025,lens||'#cfe6f2',x-.1,y,z+.002);b(.11,.07,.025,lens||'#cfe6f2',x+.1,y,z+.002);b(.05,.02,.02,c,x,y+.03,z);b(.02,.02,.1,c,x-.18,y+.03,z-.05);b(.02,.02,.1,c,x+.18,y+.03,z-.05)};
 R.rooms['Optician']=()=>({
  fl:['tile','#e8eaee','#cfd5dc'],wl:['plaster','#d6dee3','#c8d2d8'],tr:'#1f6a74',wa:'#1f6a74',fw:'#1f6a74',mat:'#2a8f9a',
  sign:['OPTICIAN','#ffffff','#2a8f9a',2.6,.5,2.62,5,{border:'#ffffff'}],lights:[[2.4,3],[7.6,3],[5,6.2,.6]],lc:0xf4f8ff,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.6,.9,'#f1f4f6','#2a8f9a');b(2.4,.02,.7,'#f6f8fa',5,1.065,3.2);b(.6,.03,.3,'#2a8f9a',4.4,1.09,3.2);frame(b,4.2,1.15,3.2,'#2a2c30');frame(b,4.6,1.15,3.2,'#c0392b');
   b(.5,.1,.3,'#c8ccd2',5.9,1.12,3.3);b(.4,.02,.2,'#2a2c30',5.9,1.18,3.3);H.laptop(b,5.5,1.07,3.0,'9ad0ff','#e8eaee');
   /* frame walls */
   const FC=['#2a2c30','#c0392b','#a8842a','#2f5fb8','#8a5a36','#e8aab8','#3aa66a','#d9d4cb'];
   [[.5,3.7],[6.3,9.5]].forEach((q,u)=>{const ys=[.75,1.2,1.65,2.1,2.55];b(q[1]-q[0],2.8,.04,'#f6f8fa',(q[0]+q[1])/2,1.4,.02);ys.forEach((y,r)=>{b(q[1]-q[0],.03,.14,'#c8ccd2',(q[0]+q[1])/2,y-.06,.08);b(q[1]-q[0],.015,.02,'*ffffff',(q[0]+q[1])/2,y-.075,.16);const n=Math.floor((q[1]-q[0])/.5);for(let j=0;j<n;j++)frame(b,q[0]+.3+j*.5,y,.12,FC[(j*3+r+u*2)%8])});
    b(q[1]-q[0],.5,.5,'#f1f4f6',(q[0]+q[1])/2,.25,.28);b(q[1]-q[0],.04,.54,'#2a8f9a',(q[0]+q[1])/2,.52,.28);for(let j=0;j<Math.round(q[1]-q[0]);j++)b(.02,.4,.005,'#c8ccd2',q[0]+.5+j,.25,.54);cl(q[0],0,q[1],.6)});
   /* eye chart on the left wall and a lit light box */
   add(H.picL(1.0,1.5,40,60,(g,w,h)=>{g.fillStyle='#fafafa';g.fillRect(0,0,w,h);g.fillStyle='#16181c';const L='EFPTOZLPED';[[11,9],[8,7],[6,6],[5,5],[4,4],[3,3]].forEach((q,r)=>{g.font='bold '+q[0]+'px sans-serif';g.textAlign='center';let s='';for(let k=0;k<Math.min(r+1,5);k++)s+=L[(r*3+k)%10];g.fillText(s.split('').join(r<2?'':''),w/2,[11,24,34,43,50,57][r])})},1),.075,1.75,5.4);
   b(.06,1.6,1.1,'#2a2c30',.03,1.75,5.4);b(.02,.05,1.1,'*ffffff',.08,2.58,5.4);
   /* exam chair, phoropter arm, stool, side stand */
   b(.9,.14,.9,'#c8ccd2',2.2,.07,5.9);b(.2,.4,.2,'#8a9098',2.2,.3,5.9);b(.8,.22,.8,'#2f5fb8',2.2,.55,5.9);b(.8,.8,.16,'#2f5fb8',2.2,.95,5.45);b(.4,.18,.12,'#3f73d0',2.2,1.45,5.4);b(.1,.22,.8,'#254a8a',1.8,.7,5.9);b(.1,.22,.8,'#254a8a',2.6,.7,5.9);cl(1.7,5.3,2.8,6.4);
   b(.06,1.4,.06,'#c8ccd2',1.0,.9,5.2);b(.7,.06,.06,'#c8ccd2',1.35,1.6,5.2);b(.4,.28,.22,'#eef1f3',1.7,1.55,5.25);b(.3,.12,.02,'#2a2c30',1.7,1.58,5.37);b(.24,.2,.02,'*9ad0ff',1.7,1.53,5.38);cl(.9,5.0,1.8,5.5);
   b(.4,.08,.4,'#2a2c30',3.5,.5,6.9);b(.06,.45,.06,'#8a9098',3.5,.25,6.9);b(.3,.03,.3,'#8a9098',3.5,.02,6.9);cl(3.3,6.7,3.7,7.1);
   /* try-on table with tilted mirror, frames in a tray */
   H.table(b,cl,7.7,5.0,1.7,.8,'#f1f4f6','#2a8f9a');b(.5,.5,.04,'#2a8f9a',8.15,1.2,4.8);b(.42,.42,.02,'#c4d8e2',8.15,1.2,4.83);b(.7,.03,.4,'#e8eaee',7.4,.93,5.0);[[7.2,'#2a2c30'],[7.45,'#c0392b'],[7.7,'#a8842a'],[7.95,'#2f5fb8']].forEach(q=>frame(b,q[0],.99,5.0,q[1]));
   ixChair(b,8.1,6.0,'#2a8f9a',0);ixChair(b,7.3,6.0,'#a8842a',0);cl(6.9,5.7,8.5,6.3);
   /* lens lab bench with a glowing screen, tall cabinet */
   b(.7,1.7,.7,'#dfe4e8',9.3,.85,2.0);b(.5,.5,.02,'*9ad0ff',9.3,1.3,2.37);b(.4,.04,.4,'#2a8f9a',9.3,1.72,2.0);cl(8.95,1.65,9.65,2.35);
   ixPlant(b,cl,.7,7.2,.9,'#e8eaee');ixLampW(b,3.2,2.2,0,'*ffffff',0);ixLampW(b,6.8,2.2,0,'*ffffff',0)}});

 /* ================= Barbershop: a classic barber =================
    Black-and-white checker floor, green panelled walls, two mirror stations with red leather chairs and tool trays,
    a striped barber pole, a wash basin, a leather waiting bench with magazines, a product shelf and a razor strop. */
 R.rooms['Barbershop']=()=>({
  fl:['tile','#ece8e0','#26262a'],wl:['panel','#2f4a3c','#243a2f'],tr:'#8a6a24',wa:'#4a2e1a',fw:'#4a2e1a',mat:'#6a2020',
  sign:['BARBERSHOP','#f6ebd0','#7a1f1f',3.0,.5,2.62,5,{border:'#a8842a',f:'bold ',ff:'Georgia,serif'}],lights:[[2.2,3],[7.8,3],[5,6.2,.5]],lc:0xfff0dc,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.4,.9,'#5a3a24','#2a2c30');b(.3,.2,.3,'#e8e8f0',4.4,1.2,3.1);b(.2,.12,.2,'#c0392b',4.4,1.36,3.1);b(.4,.04,.26,'#f4f4f4',5.7,1.08,3.2);b(.1,.14,.1,'#2f5fb8',5.4,1.17,3.3);b(.1,.14,.1,'#c0392b',5.55,1.17,3.3);
   /* two mirror stations on the back wall */
   [2.0,8.0].forEach((x,k)=>{b(1.6,1.7,.06,'#a8842a',x,1.65,.04);b(1.44,1.54,.03,'#b8d4e0',x,1.65,.08);b(.3,1.4,.02,'#e0eef4',x-.35,1.65,.1);b(.1,1.4,.02,'#e0eef4',x-.1,1.65,.1);
    b(1.7,.1,.4,'#5a3a24',x,.92,.22);b(1.7,.04,.44,'#2a2c30',x,.97,.22);b(.2,.12,.12,'#f4f4f4',x-.6,1.04,.2);b(.08,.2,.08,'#2f5fb8',x-.3,1.1,.2);b(.08,.16,.08,'#c0392b',x-.15,1.08,.2);b(.28,.04,.1,'#2a2c30',x+.1,1.0,.24);b(.04,.1,.04,'#c8ccd2',x+.4,1.04,.2);b(.04,.14,.04,'#c8ccd2',x+.5,1.06,.2);b(.3,.28,.2,'#c8ccd2',x+.7,1.1,.2);
    b(1.7,.9,.4,'#5a3a24',x,.45,.22);b(1.56,.7,.02,'#3f2a18',x,.46,.43);cl(x-.85,0,x+.85,.5);
    /* red leather chair facing the mirror (its back shows to the camera) */
    const cz=2.1;b(.7,.06,.7,'#c8ccd2',x,.03,cz);b(.14,.4,.14,'#8a9098',x,.26,cz);b(.66,.2,.62,'#7a2222',x,.5,cz);b(.66,.9,.14,'#5e1818',x,1.0,cz+.3);b(.4,.2,.14,'#7a2222',x,1.55,cz+.3);b(.12,.2,.56,'#2a2c30',x-.38,.7,cz);b(.12,.2,.56,'#2a2c30',x+.38,.7,cz);b(.5,.05,.3,'#c8ccd2',x,.18,cz-.45);cl(x-.45,cz-.5,x+.45,cz+.4)});
   /* product shelf behind the till, with a lit strip */
   bk(b,3.2,6.8,[1.35,1.8,2.25],'#5a3a24',.3);[1.35,1.8,2.25].forEach((y,r)=>{b(3.4,.02,.03,'*ffe2a8',5,y-.04,.28);for(let j=0;j<10;j++){const c=['#2f5fb8','#c0392b','#f4f4f4','#2a2c30','#a8842a'][(j+r)%5];b(.12,.2+(j%3)*.04,.12,c,3.5+j*.33,y+.12+(j%3)*.02,.18);b(.1,.04,.1,'#c8ccd2',3.5+j*.33,y+.26+(j%3)*.04,.18)}});
   /* waiting bench and magazines on the left wall */
   b(.8,.4,2.2,'#7a2222',.5,.2,6.2);b(.2,.7,2.2,'#5e1818',.16,.7,6.2);b(.12,.5,.5,'#5e1818',.6,.55,5.2);b(.12,.5,.5,'#5e1818',.6,.55,7.2);cl(.05,5.1,1.0,7.3);
   b(.5,.4,.8,'#5a3a24',1.5,.2,6.2);b(.34,.03,.24,'#e8e8f0',1.5,.42,6.0);b(.34,.03,.24,'#c0392b',1.5,.45,6.0);b(.3,.03,.22,'#2f5fb8',1.5,.48,6.3);cl(1.2,5.8,1.8,6.6);
   ixFrame(b,.03,1.9,3.2,1.0,.7,'#5a3a24',['#c8c0aa','#7a2a2a','#2f4a3c'],1);ixFrame(b,.03,1.9,4.4,.6,.8,'#5a3a24',['#a8842a','#f4f4f4'],1);
   /* barber pole, wash basin with chair, a plant */
   pole(b,9.3,7.2,1.5);cl(9.1,7.0,9.5,7.4);
   b(1.0,.9,.7,'#e8e8f0',8.4,.45,5.4);b(.7,.06,.5,'#2a2c30',8.4,.93,5.5);b(.5,.12,.3,'#8a9098',8.4,.88,5.5);b(.05,.4,.05,'#c8ccd2',8.4,1.14,5.15);b(.2,.04,.05,'#c8ccd2',8.4,1.34,5.25);cl(7.85,5.0,8.95,5.75);
   b(.7,.4,.7,'#7a2222',8.4,.2,6.4);b(.7,.5,.14,'#5e1818',8.4,.65,6.7);cl(8.0,6.0,8.8,6.8);
   ixPlant(b,cl,.7,1.2,.9,'#5a3a24');ixLampW(b,3.0,2.5,0,'*ffe2a8',0);ixLampW(b,7.0,2.5,0,'*ffe2a8',0)}});

 /* ================= Florist: a flower shop =================
    Stone floor and sage walls, tiered wooden steps of zinc buckets full of cut flowers, a glass-door cooler glowing cold,
    a wrapping counter with kraft paper and ribbon, potted plants on shelves, a wire rack of bouquets and a green mat. */
 const FLC=['#e84a5f','#f4d35e','#f4f4f4','#e8742a','#c39bff','#ff8fb0','#f08aa8','#ffd23f'];
 const bucket=(b,x,y,z,c,s=1)=>{b(.34*s,.4,.34*s,'#5e686e',x,y+.2,z);b(.36*s,.04,.36*s,'#7a848a',x,y+.41,z);for(let k=0;k<4;k++)b(.03,.34,.03,'#3a8a4a',x-.1+k*.07,y+.58,z-.08+k%2*.14);b(.3*s,.2,.28*s,c,x,y+.68,z);b(.16*s,.14,.14*s,SH(c,1.25),x+.05,y+.82,z+.02);b(.1,.1,.1,SH(c,.8),x-.08,y+.78,z+.1)};
 R.rooms['Florist']=()=>({
  fl:['concrete','#b4ae9f','#9d978a'],wl:['plaster','#b4c6a2','#a6ba94'],tr:'#5a4426',wa:'#5a4426',fw:'#4a3820',mat:'#3a7a4a',
  sign:['FLORIST','#ffffff','#3a7a4a',2.3,.5,2.62,5,{border:'#f4d35e'}],lights:[[2.4,3],[7.6,3],[5,6.2,.55]],lc:0xfff6e4,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.8,.9,'#8a6a40','#d9cdb4');b(1.0,.18,.36,'#c9a46a',4.3,1.2,3.1);b(.9,.12,.3,'#e8aab8',4.3,1.35,3.1);for(let k=0;k<3;k++){b(.12,.14,.12,['#e84a5f','#f4d35e','#8a5ad9'][k],5.1+k*.2,1.17,3.0);b(.04,.1,.04,'#f4f4f4',5.1+k*.2,1.29,3.0)}b(.5,.03,.36,'#f4f4f4',6.0,1.09,3.4);
   /* back wall: kraft paper rolls, ribbon, a chalkboard */
   b(2.4,1.3,.04,'#3a3f3a',5,1.8,.04);b(2.5,.06,.06,'#8a6a40',5,2.47,.06);b(2.5,.06,.06,'#8a6a40',5,1.13,.06);
   add(H.pic(2.2,1.1,88,44,(g,w,h)=>{g.fillStyle='#2f3630';g.fillRect(0,0,w,h);g.fillStyle='#f4f4f4';g.font='bold 15px Georgia,serif';g.fillText('Fresh Cut',20,16);g.font='11px sans-serif';g.fillStyle='#f4d35e';g.fillText('Roses   3.50',10,28);g.fillStyle='#ffb0c8';g.fillText('Tulips  2.00',10,38);g.fillStyle='#fff';g.fillRect(60,22,24,1);const fl=(x,y,c)=>{g.fillStyle=c;g.fillRect(x,y,5,5);g.fillStyle='#fff';g.fillRect(x+2,y+2,1,1)};fl(62,26,'#e84a5f');fl(70,29,'#f4d35e');fl(76,25,'#c39bff')},0),5,1.85,.07);
   [[3.2,'#c9a46a'],[3.55,'#e8aab8'],[6.45,'#c8d8a8'],[6.8,'#e8c4a0']].forEach(q=>{b(.26,.34,.26,q[1],q[0],1.0,.2);b(.26,.34,.02,SH(q[1],.8),q[0],1.0,.34)});
   /* tiered buckets on the left wall */
   b(.9,.3,5.2,'#8a6a40',.45,.15,4.0);b(.6,.3,5.2,'#9a7a4a',.3,.45,4.0);b(.3,.3,5.2,'#aa8a5a',.18,.75,4.0);cl(0,1.4,.95,6.6);
   for(let j=0;j<6;j++){bucket(b,.7,.3,1.8+j*.8,FLC[(j*3)%8],1);bucket(b,.45,.6,2.0+j*.8,FLC[(j*3+1)%8],.9)}
   /* glass-door cooler, back right, with bouquets inside */
   b(2.3,2.2,.7,'#d8e0e0',8.3,1.1,.37);b(2.1,1.9,.02,'*cfeaff',8.3,1.12,.73);[7.5,8.3,9.1].forEach(x=>b(.04,1.9,.03,'#9aa4aa',x-.4,1.12,.75));b(2.3,.12,.74,'#6a7a7a',8.3,.06,.37);
   [.4,.95,1.5].forEach((y,r)=>{b(2.1,.03,.04,'#9aa4aa',8.3,y-.15,.74);for(let j=0;j<4;j++){const c=FLC[(j*2+r*3)%8];b(.34,.3,.04,c,7.55+j*.5,y+.05,.75);b(.14,.12,.04,SH(c,1.25),7.6+j*.5,y+.18,.76);b(.06,.22,.04,'#3a8a4a',7.55+j*.5,y-.08,.76)}});cl(7.1,0,9.5,.8);
   /* a wire rack of bouquets and a table of potted plants in the middle */
   H.table(b,cl,7.9,4.1,1.6,.9,'#8a6a40','#6a5030');for(let j=0;j<4;j++){b(.22,.2,.22,['#c9774a','#9a6a4a','#b8c0c4','#c9774a'][j],7.3+j*.36,1.0,4.1);b(.28,.22,.28,['#3a8a4a','#4aa463','#2f7a45','#5bb874'][j],7.3+j*.36,1.2,4.1);b(.08,.1,.08,FLC[j*2],7.3+j*.36,1.36,4.1)}
   [[2.4,5.6],[3.1,6.2]].forEach((q,k)=>{bucket(b,q[0],0,q[1],FLC[k*3+1],1.1);bucket(b,q[0]+.5,0,q[1]-.3,FLC[k*3+4],1)});cl(2.0,5.2,3.8,6.6);
   bk(b,6.8,9.6,[.5,.95],'#8a6a40',.34);cl(6.7,.5,9.7,.6);
   [.5,.95].forEach((y,r)=>{for(let j=0;j<5;j++){b(.28,.24,.28,['#c9774a','#9a6a4a','#b8c0c4'][(j+r)%3],7.15+j*.5,y+.14,.18);b(.3,.28,.3,['#3a8a4a','#4aa463','#2f7a45','#5bb874'][(j+r)%4],7.15+j*.5,y+.38,.18)}});
   ixPlant(b,cl,9.3,7.2,1.2,'#9a6a4a');ixPlant(b,cl,.7,7.4,1.0,'#9a6a4a');b(1.4,.012,.8,'#3a7a4a',5,.012,7.5);
   b(.5,.45,.3,'#c9774a',1.6,.22,7.4);b(.3,.05,.3,'#2f7a45',1.6,.48,7.4);b(.25,.2,.25,'#3aa66a',1.6,.6,7.4)}});

 /* ================= Laundry: a self-service launderette =================
    Pale blue block walls, blue and white checker tiles, a wall of front-loading washers, stacked dryers, a folding table,
    a vending machine for soap, a wire cart, orange plastic chairs, a wash-and-fold counter with a scale and a wall clock. */
 const washer=(b,x,y,z,w,warm)=>{b(w,1.0,.7,'#e4e8ec',x,y+.5,z);b(w,.2,.02,'#b0b8c2',x,y+.88,z+.36);b(.1,.06,.02,'#2a2c30',x-.28,y+.88,z+.38);b(.06,.06,.02,'*7ff0b0',x+.28,y+.88,z+.38);b(.5,.5,.02,'#c8ccd0',x,y+.45,z+.36);b(.4,.4,.025,'#2a3038',x,y+.45,z+.37);b(.34,.34,.026,warm?'#e8a86a':'#7fb4d8',x,y+.45,z+.375);b(.16,.1,.027,warm?'#f4d9b0':'#c8e4f4',x-.05,y+.5,z+.38)};
 R.rooms['Laundry']=()=>({
  fl:['tile','#e8edf2','#b8c8dc'],wl:['block','#b8d4e6','#9ec0d8'],tr:'#f1f4f6',wa:'#e8edf2',fw:'#6a8aa8',mat:'#2f6aa8',
  sign:['LAUNDRY','#ffffff','#2f6aa8',2.4,.5,2.62,5,{border:'#ffffff'}],lights:[[2.4,3],[7.6,3],[5,6.2,.6]],lc:0xf4f8ff,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.8,.9,'#f1f4f6','#2f6aa8');b(.7,.06,.5,'#2a2c30',4.2,1.1,3.2);b(.5,.04,.4,'#c8ccd2',4.2,1.15,3.2);b(.14,.2,.03,'*9ad0ff',4.2,1.3,3.0);
   stk(b,5.4,1.08,3.2,.5,.4,['#f4f4f4','#e8aab8','#9ad0ff','#f4f4f4'],6);stk(b,6.0,1.08,3.3,.4,.34,['#f1c232','#f4f4f4'],4);
   /* washers along the back wall, left; dryers stacked, right */
   [1.1,2.15,3.2].forEach((x,k)=>washer(b,x,0,.4,.95,0));b(3.2,.05,.76,'#c8ccd0',2.15,1.02,.4);cl(.55,0,3.7,.8);
   [6.5,7.55,8.6].forEach((x,k)=>{washer(b,x,0,.4,.95,1);washer(b,x,1.0,.4,.95,1)});cl(6.0,0,9.1,.8);
   /* the keeper's wall: soap shelf */
   bk(b,3.9,6.1,[1.5,1.95],'#c8ccd0',.3);[1.5,1.95].forEach((y,r)=>{for(let j=0;j<5;j++){const c=['#2f6aa8','#f1c232','#e84a5f','#3aa66a','#f4f4f4'][(j+r*2)%5];b(.26,.3,.14,c,4.1+j*.4,y+.17,.18);b(.1,.06,.12,SH(c,.7),4.1+j*.4,y+.35,.18)}});
   /* left wall: orange plastic chairs in a row, notice board, wall clock */
   for(let j=0;j<4;j++){const z=2.0+j*.75;b(.5,.08,.5,'#e8742a',.5,.45,z);b(.1,.45,.1,'#6a727c',.7,.22,z+.2);b(.1,.45,.1,'#6a727c',.7,.22,z-.2);b(.1,.45,.1,'#6a727c',.3,.22,z+.2);b(.1,.45,.1,'#6a727c',.3,.22,z-.2);b(.1,.5,.5,'#d9622a',.27,.8,z)}cl(0,1.6,.8,5.0);
   b(.05,.9,1.4,'#8a6a40',.03,1.8,6.0);b(.02,.78,1.28,'#c9a46a',.06,1.8,6.0);[[5.5,'#f4f4f4'],[5.85,'#f1c232'],[6.2,'#e8aab8'],[6.5,'#9ad0ff']].forEach((q,k)=>b(.02,.3,.24,q[1],.08,1.85-(k%2)*.1,q[0]));
   add(H.picL(.7,.7,36,36,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.arc(18,18,17,0,7);g.fill();g.strokeStyle='#2a2c30';g.lineWidth=2;g.stroke();g.beginPath();g.moveTo(18,18);g.lineTo(18,6);g.moveTo(18,18);g.lineTo(26,22);g.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6;g.fillStyle='#2a2c30';g.fillRect(18+Math.sin(a)*14-.5,18-Math.cos(a)*14-.5,1.5,1.5)}},0),.075,2.15,3.3);
   /* soap vending machine, front left */
   b(.7,1.8,.9,'#2f6aa8',.45,.9,7.2);b(.5,.8,.02,'*cfeaff',.82,1.3,7.2);b(.04,.8,.5,'#e8edf2',.8,1.3,7.2);cl(0,6.7,.8,7.7);
   /* folding table with towels and baskets; wire cart */
   H.table(b,cl,7.8,4.3,2.0,.9,'#e8edf2','#9aa4aa');stk(b,7.2,.9,4.3,.46,.4,['#f4f4f4','#9ad0ff','#e8aab8'],5);stk(b,8.0,.9,4.2,.4,.36,['#f1c232','#f4f4f4'],4);b(.5,.2,.4,'#2f6aa8',8.6,1.0,4.4);
   [[2.4,5.5,'#e84a5f'],[3.1,6.0,'#3aa66a'],[2.0,6.3,'#2f6aa8']].forEach(q=>{b(.7,.4,.5,q[2],q[0],.2,q[1]);b(.62,.14,.42,['#f4f4f4','#9ad0ff','#f1c232'][Math.floor(q[0])%3],q[0],.45,q[1]);b(.7,.04,.04,SH(q[2],.8),q[0],.42,q[1]+.25)});cl(1.6,5.2,3.5,6.6);
   b(.9,.06,.6,'#9aa4aa',8.8,.4,6.4);for(let k=0;k<4;k++)b(.04,.7,.04,'#9aa4aa',8.4+k%2*.8,.7,6.15+Math.floor(k/2)*.5);b(.84,.34,.54,'#f4f4f4',8.8,.6,6.4);b(.4,.2,.3,'#e8aab8',8.7,.85,6.4);cl(8.3,6.05,9.3,6.75);
   H.rug(b,5,7.5,1.6,.6,'#2f6aa8');ixPlant(b,cl,9.4,2.0,.9,'#e8edf2');b(1.5,.3,.04,'#2f6aa8',5,2.3,.04);glow(b,5,2.3,.07,1.34,.2,'9ad0ff')}});
})();
