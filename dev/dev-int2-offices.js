/* WaveFern interiors v2, offices rooms. Only on /dev/ (FW_DEV); registers into FW_INT2 (dev/dev-interiors-v2.js). */
(function(){const R=window.FW_INT2;if(!R)return;const H=R.h;
 const rnd=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
 const bars=(g,x,y,w,n,c,gap)=>{g.fillStyle=c;for(let k=0;k<n;k++)g.fillRect(x,y+k*(gap||3),w-(k%3)*Math.floor(w/5),1)};
 /* abstract painting for the gallery; style k picks the composition */
 const art=(k,pal)=>(g,w,h)=>{const r=rnd(k*977+13);g.fillStyle=pal[0];g.fillRect(0,0,w,h);
  if(k%4==0){for(let i=0;i<7;i++){g.fillStyle=pal[1+i%3];g.fillRect(Math.floor(r()*w*.7),Math.floor(r()*h*.7),6+Math.floor(r()*w*.4),4+Math.floor(r()*h*.3))}}
  else if(k%4==1){for(let i=0;i<h;i+=2){g.fillStyle=pal[1+(i>>1)%3];g.fillRect(0,i,w,1+(i%5==0?1:0))}g.fillStyle=pal[0];g.beginPath();g.arc(w*.55,h*.5,h*.3,0,7);g.fill()}
  else if(k%4==2){g.fillStyle=pal[1];g.beginPath();g.arc(w*.5,h*.55,h*.38,0,7);g.fill();g.fillStyle=pal[2];g.beginPath();g.arc(w*.5,h*.55,h*.22,0,7);g.fill();g.fillStyle=pal[3];g.fillRect(0,Math.floor(h*.82),w,Math.ceil(h*.18))}
  else{for(let i=0;i<w;i+=4){g.fillStyle=pal[1+(i>>2)%3];const hh=Math.floor(h*(.2+r()*.7));g.fillRect(i,h-hh,3,hh)}}};

 /* ================= Radio Station: a local broadcast studio =================
    Real features: dark carpet and acoustic foam walls, a red ON AIR lamp, the presenter desk with a mixing board, boom-arm
    mics and a screen, a glass-fronted live studio with its own desk, mics and colourful acoustic cloud panels, a wall of
    records and gold discs, a rack of broadcast gear and big studio monitor speakers, a guest sofa and a frequency display. */
 R.rooms['Radio Station']=()=>({
  fl:['carpet','#2c2a36','#25232d'],wl:['foam','#3b3148','#2f2739'],tr:'#5a2a3a',wa:null,fw:'#2a2a32',mat:'#6a2a3a',
  sign:['RADIO 88.1 FM','#ffffff','#6a2a3a',2.9,.46,2.74,2.9,{border:'#ff4a4a'}],lights:[[2.5,4.5],[7.5,4.5],[5,1.5,.4]],lc:0xffd8d8,
  build(b,cl,add){
   /* presenter desk with mixing board */
   ixCounter(b,cl,5,3.2,2.8,.9,'#3a2a44','#17171c');
   b(1.5,.06,.5,'#26282e',4.9,1.1,3.3);for(let k=0;k<10;k++){b(.04,.012,.22,'#0c0c0e',4.3+k*.15,1.14,3.32);b(.07,.04,.05,k%3?'#dcdcdc':'#ff4a4a',4.3+k*.15,1.16,3.26+(k*37%5)*.04);b(.03,.02,.03,k%2?'*3aff6a':'*ffd23a',4.3+k*.15,1.14,3.52)}
   [[4.0,.5],[6.0,-.5]].forEach(q=>{b(.14,.03,.14,'#222',q[0],1.075,2.95);b(.03,.5,.03,'#9a9aa0',q[0],1.33,2.95);b(.4,.03,.03,'#9a9aa0',q[0]+q[1]*.4,1.58,2.95);b(.08,.08,.18,'#1a1a1a',q[0]+q[1]*.8,1.55,2.95);b(.22,.22,.015,'#2a2a2e',q[0]+q[1]*.8,1.55,3.06)});
   b(.5,.34,.04,'#111',5.95,1.3,2.88);b(.44,.28,.02,'*2aa8ff',5.95,1.3,2.91);b(.1,.18,.04,'#111',5.95,1.15,2.9);
   b(.2,.05,.2,'#1a1a1a',3.85,1.1,3.45);b(.22,.12,.05,'#c0392b',3.85,1.18,3.35);b(.1,.04,.14,'#f4f4f4',6.2,1.09,3.45);
   /* ON AIR lamp and station dial on the back wall */
   b(1.14,.44,.06,'#2a0a0a',7.9,2.4,.06);add(H.pic(.98,.3,70,22,(g,w,h)=>{g.fillStyle='#ff2a2a';g.fillRect(0,0,w,h);g.fillStyle='#ffd0d0';g.font='bold 15px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ON AIR',w/2,h/2+1)},1),7.9,2.4,.1);
   add(H.pic(2.4,1.0,96,40,(g,w,h)=>{g.fillStyle='#0c1218';g.fillRect(0,0,w,h);g.strokeStyle='#3aff8a';g.beginPath();for(let x=0;x<w;x++){g.lineTo(x,14+Math.sin(x*.35)*Math.sin(x*.07)*9)}g.stroke();g.fillStyle='#2a6a4a';for(let x=2;x<w;x+=4)g.fillRect(x,h-9,1,x%16==2?7:4);g.fillStyle='#ffd23a';g.fillRect(58,h-12,1,11);g.fillStyle='#8affc0';g.fillRect(4,31,14,1)},1),1.9,1.6,.05);
   b(2.5,1.1,.04,'#15151a',1.9,1.6,.02);
   b(1.1,.34,.04,'#15151a',5,2.15,.03);add(H.pic(1.0,.28,60,16,(g,w,h)=>{g.fillStyle='#10161c';g.fillRect(0,0,w,h);g.fillStyle='#ff9a3a';g.font='bold 12px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('88.1 MHz',w/2,h/2+1)},1),5,2.15,.06);
   /* live studio: desk, mics, monitors, stools and acoustic cloud panels */
   [['#7a2a3a',7.1],['#2a5a6a',8.1],['#c9a227',9.1]].forEach(q=>{b(.9,.7,.08,q[0],q[1],1.9,.06);b(.9,.04,.1,ixShade(q[0],1.3),q[1],2.27,.06)});
   b(2.6,.8,.75,'#2a2a34',8.2,.4,.95);b(2.74,.05,.85,'#b08a62',8.2,.82,.95);
   [7.5,8.9].forEach(x=>{b(.12,.03,.12,'#222',x,.86,1.1);b(.03,.45,.03,'#9a9aa0',x,1.1,1.1);b(.3,.03,.03,'#9a9aa0',x,1.32,1.2);b(.08,.08,.18,'#1a1a1a',x,1.3,1.35);b(.2,.2,.015,'#2a2a2e',x,1.3,1.44)});
   b(.6,.38,.04,'#111',8.2,1.15,.7);b(.54,.32,.02,'*7aa8ff',8.2,1.15,.73);b(.3,.04,.2,'#e8e8e8',8.2,.87,1.15);
   H.stool(b,7.55,1.75,'#7a2a3a');H.stool(b,8.85,1.75,'#7a2a3a');cl(6.8,0,9.7,1.4);cl(7.35,1.55,7.75,1.95);cl(8.65,1.55,9.05,1.95);
   /* gear rack and studio monitors on the left wall */
   b(.5,1.9,.7,'#1c1c22',.28,.95,1.1);for(let k=0;k<8;k++){b(.02,.14,.62,'#2a2c34',.54,.25+k*.21,1.1);b(.02,.04,.04,k%3?'*3aff6a':'*ff4a4a',.55,.25+k*.21,.9);b(.02,.04,.2,'#555',.55,.25+k*.21,1.3)}cl(0,.7,.55,1.5);
   b(.5,.9,.55,'#1a1a1e',.28,.45,2.35);b(.02,.42,.42,'#101012',.54,.55,2.35);b(.02,.2,.2,'#2e2e34',.55,.55,2.35);b(.02,.12,.12,'#2e2e34',.55,.86,2.35);cl(0,2.05,.55,2.65);
   /* record wall with gold discs */
   b(.4,2.0,2.4,'#3a2a30',.2,1.0,4.8);for(let r=0;r<4;r++){const y=.3+r*.5;b(.42,.04,2.4,'#5a4030',.21,y-.2,4.8);for(let k=0;k<11;k++){const c=['#d94a4a','#e8c24a','#3a7ad9','#f4f4f4','#4ab07a','#1a1a1a','#c47ad9'][(k*3+r*2)%7];b(.03,.34,.15,c,.43,y,3.72+k*.2);b(.015,.12,.1,'#f4f4f4',.45,y+.08,3.72+k*.2)}}b(.42,.04,2.4,'#5a4030',.21,2.03,4.8);cl(0,3.55,.45,6.05);
   [[4.0],[4.8],[5.6]].forEach(q=>{b(.04,.5,.5,'#8a6a1a',.4,2.5,q[0]+.2);b(.03,.4,.4,'#e6c34a',.43,2.5,q[0]+.2);b(.02,.14,.14,'#2a2a2e',.45,2.5,q[0]+.2)});
   /* guest sofa and coffee table */
   b(.95,.4,1.9,'#5a2433',.58,.2,7.0);b(.25,.75,1.9,'#6a2d3d',.2,.58,7.0);b(.8,.1,.85,'#7a3a4a',.68,.45,6.55);b(.8,.1,.85,'#7a3a4a',.68,.45,7.45);b(.2,.4,.12,'#6a1f2f',.58,.6,6.1);b(.2,.4,.12,'#6a1f2f',.58,.6,7.9);cl(0,6.0,1.1,8);
   b(.7,.06,1.0,'#2a2a30',1.9,.42,7.0);b(.05,.4,.05,'#1a1a1e',1.6,.2,6.55);b(.05,.4,.05,'#1a1a1e',2.2,.2,7.45);b(.14,.1,.14,'#f4f4f4',1.9,.5,6.8);b(.2,.03,.14,'#d94a4a',1.9,.46,7.2);cl(1.5,6.45,2.3,7.55);
   /* floor lamp, plant, water cooler */
   b(.3,.04,.3,'#1a1a1e',9.3,.03,3.3);b(.04,1.5,.04,'#1a1a1e',9.3,.8,3.3);b(.4,.34,.4,'*ffd9a0',9.3,1.65,3.3);cl(9.1,3.1,9.5,3.5);
   ixPlant(b,cl,9.3,7.3,1,'#3a2a44');b(.4,.7,.4,'#e8eef2',9.2,.35,5.4);b(.3,.4,.3,'*9ad8f8',9.2,.9,5.4);cl(9,5.2,9.4,5.6)}});

 /* ================= Property office: an estate agency =================
    Real features: listing boards with house photos and prices, a key board with tagged fobs, an architect's scale model of
    the neighbourhood on a display table, a meeting desk with two client chairs, a brochure rack, a floor plan poster, SOLD
    board and a reception desk with a PC. */
 const house=(g,x,y,w,h,wall,roof)=>{g.fillStyle='#bfe0f4';g.fillRect(x,y,w,h);g.fillStyle='#7ab870';g.fillRect(x,y+Math.floor(h*.72),w,Math.ceil(h*.28));g.fillStyle=wall;g.fillRect(x+w*.2,y+h*.38,w*.6,h*.4);g.fillStyle=roof;g.fillRect(x+w*.14,y+h*.26,w*.72,h*.14);g.fillRect(x+w*.28,y+h*.18,w*.44,h*.1);g.fillStyle='#f4e8b0';g.fillRect(x+w*.3,y+h*.5,w*.14,h*.12);g.fillStyle='#4a3a2a';g.fillRect(x+w*.58,y+h*.54,w*.12,h*.24)};
 const board=(cols,rows,roofs,price)=>(g,w,h)=>{g.fillStyle='#e4e9ef';g.fillRect(0,0,w,h);const cw=Math.floor(w/cols),ch=Math.floor(h/rows);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=i+j*cols;g.fillStyle='#ffffff';g.fillRect(i*cw+1,j*ch+1,cw-2,ch-2);house(g,i*cw+3,j*ch+3,cw-6,Math.floor(ch*.64),['#e8d6b0','#d9a89a','#b8c8d8','#cfd8b0','#e0c8e0'][k%5],roofs[k%roofs.length]);g.fillStyle='#2f4a6e';g.fillRect(i*cw+3,j*ch+Math.floor(ch*.76),Math.floor(cw*.45),2);g.fillStyle='#c0392b';g.fillRect(i*cw+3,j*ch+Math.floor(ch*.88),Math.floor(cw*.3),2)}};
 R.rooms['Property office']=()=>({
  fl:['carpet','#5a6878','#4f5c6b'],wl:['panel','#e4e9ef','#c9d2dc'],tr:'#f4f6f8',wa:'#2f4a6e',fw:'#2f4a6e',mat:'#2f4a6e',
  sign:['PROPERTY','#ffffff','#2f4a6e',2.8,.5,2.7,5,{border:'#e6b422'}],lights:[[2.5,4],[7.5,4],[5,6.4,.5]],lc:0xfff4e0,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.8,.9,'#2f4a6e','#e8ecf0');H.laptop(b,5.7,1.06,3.15,'a8d0ff','#cfd6dd');b(.3,.1,.2,'#f4f4f4',4.3,1.1,3.3);b(.2,.03,.15,'#e6b422',4.5,1.07,3.45);b(.1,.18,.1,'#c0392b',4.0,1.14,3.0);b(.06,.1,.06,'#2a2a30',3.8,1.1,3.0);
   /* listing boards on the back wall + SOLD board + clock */
   [[1.9,[3,2],['#b04a3a','#3a5a8a','#5a4a3a']],[8.1,[3,2],['#3a5a8a','#5a4a3a','#b04a3a']]].forEach(q=>{b(2.76,1.4,.05,'#2f4a6e',q[0],1.6,.03);add(H.pic(2.6,1.24,78,38,board(3,2,q[2])),q[0],1.6,.06)});
   b(1.14,.5,.05,'#1a1a1a',5,2.2,.03);add(H.pic(1.04,.4,52,20,(g,w,h)=>{g.fillStyle='#c0392b';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 15px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('SOLD!',w/2,h/2+1)}),5,2.2,.06);
   b(.4,.4,.04,'#1a1a1a',3.6,1.5,.04);b(.34,.34,.02,'#f4f4f4',3.6,1.5,.07);b(.02,.12,.01,'#111',3.6,1.55,.09);b(.1,.02,.01,'#111',3.64,1.5,.09);
   /* key board on the left wall */
   b(.1,1.15,1.5,'#6a4a2e',.06,1.45,1.9);for(let r=0;r<4;r++)for(let k=0;k<6;k++){b(.03,.02,.03,'#c9a227',.13,1.78-r*.25,1.3+k*.24);b(.03,.14,.06,['#c0392b','#e6b422','#3a7ad9','#2ecc71','#f4f4f4'][(r+k)%5],.14,1.68-r*.25,1.3+k*.24)}
   /* floor plan poster and brochure rack */
   add(H.picL(2.0,1.2,80,48,(g,w,h)=>{g.fillStyle='#2f5a8a';g.fillRect(0,0,w,h);g.strokeStyle='#e8f2ff';g.lineWidth=1;g.strokeRect(6,6,68,36);g.beginPath();g.moveTo(30,6);g.lineTo(30,26);g.moveTo(6,26);g.lineTo(44,26);g.moveTo(52,6);g.lineTo(52,42);g.moveTo(52,22);g.lineTo(74,22);g.stroke();g.fillStyle='#e8f2ff';g.fillRect(14,32,6,3);g.fillRect(58,10,10,5)}),.05,2.0,5.0);
   b(.04,1.3,2.1,'#1a1a1a',.03,2.0,5.0);
   b(.3,1.2,1.0,'#cfd6dd',.2,.6,5.4);for(let r=0;r<4;r++){b(.05,.22,.9,'#9aa5b1',.36,.25+r*.28,5.4);for(let k=0;k<4;k++)b(.03,.2,.18,['#c0392b','#3a7ad9','#e6b422','#2ecc71'][(r+k)%4],.38,.28+r*.28,5.05+k*.23)}cl(0,4.8,.45,6);
   /* scale model of the neighbourhood on a display table */
   H.table(b,cl,7.6,5.7,2.6,1.4,'#e8e0d0','#8a8f96');b(2.4,.03,1.2,'#d8dde0',7.6,.94,5.7);b(.5,.01,1.2,'#4a4f56',7.0,.96,5.7);b(2.4,.01,.3,'#4a4f56',7.6,.96,5.9);
   [[6.55,5.3,.4,.3,.4,'#e8d6b0'],[6.55,6.1,.4,.25,.35,'#d9a89a'],[7.6,5.25,.5,.5,.4,'#b8c8d8'],[8.3,5.35,.35,.35,.35,'#e8d6b0'],[8.4,6.2,.5,.2,.4,'#cfd8b0'],[7.6,6.2,.4,.28,.35,'#d9a89a']].forEach(q=>{b(q[2],q[3],q[4],q[5],q[0],.95+q[3]/2,q[1]);b(q[2]+.04,.04,q[4]+.04,'#8a3a2a',q[0],.95+q[3]+.02,q[1])});
   [[7.1,5.0],[8.9,5.7],[7.0,6.4]].forEach(q=>{b(.03,.1,.03,'#6b4a32',q[0],1.0,q[1]);b(.14,.14,.14,'#3fa66a',q[0],1.12,q[1])});b(.05,.3,.05,'#c0392b',9.0,1.1,6.35);b(.1,.06,.02,'#c0392b',9.05,1.22,6.36);
   /* meeting desk with two client chairs and an agent chair */
   b(1.6,.06,.8,'#c8b898',2.5,.78,6.0);b(.06,.74,.7,'#8a7a62',1.85,.37,6.0);b(.06,.74,.7,'#8a7a62',3.15,.37,6.0);ixChair(b,2.0,5.35,'#2f4a6e',0);ixChair(b,3.0,5.35,'#2f4a6e',0);ixChair(b,2.5,6.7,'#5a6878',1);b(.34,.02,.24,'#f4f4f4',2.2,.82,6.0);b(.1,.1,.1,'#e6b422',3.0,.86,6.1);cl(1.6,5.0,3.4,6.95);
   ixPlant(b,cl,9.3,7.4,1,'#2f4a6e');ixPlant(b,cl,9.3,.8,.9,'#2f4a6e')}});

 /* ================= Motors: a car showroom =================
    Real features: polished grey floor, two cars on lit display turntables with spot lights, a big lit brand wall, a spec and price
    board for each car, a tyre and alloy wheel display, a sales desk with a PC and key cabinet, a customer lounge corner with a
    coffee table and magazines, and a racing flag banner. */
 R.rooms['Motors']=()=>({
  fl:['marble','#8a919c','#767d89'],wl:['panel','#8a98ab','#76869b'],tr:'#1d4f9a',wa:'#1d4f9a',fw:'#1d4f9a',mat:'#1d4f9a',
  sign:['MOTORS','#ffffff','#1d4f9a',2.6,.5,2.7,5,{border:'#e03a3a'}],lights:[[2.5,4,.6],[7.5,4,.6],[5,6,.4]],lc:0xe6edf8,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,3,.9,'#1d4f9a','#e8e8ec');H.laptop(b,5.7,1.06,3.15,'9ad0ff','#cfd3d8');b(.5,.04,.36,'#f8f8f8',4.3,1.07,3.3);b(.14,.04,.1,'#e03a3a',4.0,1.1,3.0);b(.1,.12,.02,'#2a2a30',4.6,1.1,3.0);
   /* brand wall: logo and racing stripes */
   add(H.pic(2.6,1.1,104,44,(g,w,h)=>{H.grad(g,0,0,w,h,'#0e2a5a','#1d6ad9',12);g.fillStyle='#e03a3a';g.fillRect(0,34,w,3);g.fillStyle='#fff';g.fillRect(0,38,w,1);g.fillStyle='#fff';g.beginPath();g.moveTo(14,30);g.lineTo(32,8);g.lineTo(50,30);g.lineTo(40,30);g.lineTo(32,18);g.lineTo(24,30);g.fill();g.fillRect(58,10,34,3);g.fillRect(58,17,26,3);g.fillRect(58,24,30,3)},1),5,1.5,.05);b(2.7,1.2,.04,'#14243a',5,1.5,.02);
   /* spec boards by each car, flags */
   [[1.6,'#e03a3a'],[8.4,'#3b82f6']].forEach((q,k)=>{b(1.5,1.2,.05,'#1a1a1a',q[0],1.6,.03);add(H.pic(1.4,1.1,56,44,(g,w,h)=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,w,h);g.fillStyle=q[1];g.fillRect(0,0,w,9);g.fillStyle='#1a1a1a';g.fillRect(4,14,30,3);bars(g,4,22,44,4,'#555',4);g.fillStyle='#1d4f9a';g.fillRect(4,h-9,24,4);g.fillStyle=q[1];g.fillRect(w-14,h-9,10,4)}),q[0],1.6,.06)});
   b(.04,1.4,.04,'#555',3.6,2.3,.06);b(.04,.04,.34,'#555',3.6,2.95,.2);b(.04,.04,.34,'#555',6.4,2.95,.2);
   [[3.2,'#e03a3a'],[6.8,'#f4f4f4']].forEach(q=>{b(.7,.5,.03,q[1],q[0],2.2,.05);b(.7,.25,.035,'#1a1a1a',q[0],2.12,.052)});
   /* key cabinet behind the desk */
   b(.8,.9,.08,'#2a2a30',.7,1.5,.06);for(let r=0;r<3;r++)for(let k=0;k<4;k++)b(.1,.14,.02,['#e03a3a','#3b82f6','#f4f4f4','#ffe066'][(r+k)%4],.4+k*.2,1.8-r*.28,.1);
   /* display turntables and cars */
   [[7.4,5.6],[1.9,6.5]].forEach((q,k)=>{b(3.0,.1,2.3,'#2a2d33',q[0],.05,q[1]);b(2.8,.03,2.1,k?'#e03a3a':'#1d4f9a',q[0],.115,q[1]);b(2.7,.02,.04,'*cfe6ff',q[0],.13,q[1]+1.05);b(.04,.02,2.0,'*cfe6ff',q[0]+1.38,.13,q[1]);cl(q[0]-1.4,q[1]-1.1,q[0]+1.4,q[1]+1.1);
    const m=mkS(typeof carList=='function'?carList(k?0:1,k?'#e03a3a':'#3b82f6',true):carb(1,k?'#e03a3a':'#3b82f6'));m.scale.setScalar(k?.95:1.15);add(m,q[0],.13,q[1],k?Math.PI+.5:Math.PI-.45)});
   /* tyres and alloys rack on the left wall */
   b(.5,1.8,1.7,'#2a2a30',.25,.9,2.3);for(let r=0;r<3;r++)for(let k=0;k<3;k++){const y=.4+r*.55,z=1.7+k*.6;if((r+k)%2){b(.3,.46,.46,'#1a1a1a',.52,y,z);b(.02,.28,.28,'#b8bcc4',.68,y,z);b(.03,.1,.1,'#555',.69,y,z)}else{b(.3,.46,.46,'#1a1a1a',.52,y,z);b(.02,.3,.3,'#e03a3a',.68,y,z);b(.03,.12,.12,'#1a1a1a',.69,y,z)}}cl(0,1.4,.7,3.2);
   /* customer lounge */
   b(.9,.4,1.4,'#2a2d33',.6,.2,4.2);b(.22,.7,1.4,'#33363c',.18,.5,4.2);b(.6,.12,.62,'#3a3d44',.65,.45,4.2);cl(0,3.5,1.1,4.9);b(.6,.06,.7,'#e8e8ec',1.55,.42,4.2);b(.4,.02,.3,'#3b82f6',1.55,.47,4.1);b(.4,.02,.3,'#e03a3a',1.55,.49,4.3);cl(1.2,3.85,1.9,4.55);
   ixPlant(b,cl,9.3,.8,1,'#1d4f9a');ixPlant(b,cl,.7,7.3,.9,'#1d4f9a')}});

 /* ================= Security: a security agency control room =================
    Real features: a wall of CCTV feeds above the desk, a reception desk with two monitors and a radio, staff lockers on the side
    wall, a uniform mannequin with hi-vis vest and cap, a charging rack with radios and body cameras, a safe, a yellow and black
    hazard line, visitor bench, a site map and a fire extinguisher plus first aid box. */
 R.rooms['Security']=()=>({
  fl:['concrete','#4a5058','#3d434a'],wl:['panel','#3a4658','#2e3846'],tr:'#c9a227',wa:'#232c3a',fw:'#232c3a',mat:'#232c3a',
  sign:['SECURITY','#ffffff','#1a2230',2.6,.5,2.74,5,{border:'#e6b422'}],lights:[[2.5,4],[7.5,4],[5,1.5,.4]],lc:0xdfeaff,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.8,.9,'#232c3a','#6a7480');
   [4.4,5.3].forEach(x=>{b(.5,.34,.04,'#111',x,1.32,2.9);b(.44,.28,.02,'*3aff9a',x,1.32,2.93);b(.1,.16,.04,'#111',x,1.14,2.92)});b(.12,.2,.08,'#1a1a1e',6.0,1.14,3.0);b(.02,.1,.02,'#1a1a1e',6.04,1.3,3.0);b(.3,.03,.22,'#f4f4f4',3.9,1.07,3.4);b(.1,.04,.1,'#e03a3a',6.0,1.07,3.5);
   for(let k=0;k<9;k++)b(.3,.012,.3,k%2?'#14181e':'#e6b422',3.7+k*.3,.012,4.2);
   b(3.7,1.5,.05,'#0e1218',5,1.6,.03);
   add(H.pic(3.5,1.3,132,48,(g,w,h)=>{const r=rnd(5);for(let j=0;j<2;j++)for(let i=0;i<3;i++){const x=i*44,y=j*24;g.fillStyle='#0a1a14';g.fillRect(x+1,y+1,42,22);g.fillStyle='#173a2a';g.fillRect(x+1,y+10,42,13);g.strokeStyle='#2a8a5a';g.beginPath();g.moveTo(x+1,y+22);g.lineTo(x+14,y+10);g.lineTo(x+30,y+10);g.lineTo(x+43,y+22);g.stroke();g.fillStyle='#3aff9a';const q=(i+j*3)%3;if(q==0)g.fillRect(x+20,y+12,3,6);else if(q==1){g.fillRect(x+10,y+8,4,10);g.fillRect(x+28,y+12,3,7)}else g.fillRect(x+30,y+5,8,8);g.fillStyle='#ff3a3a';g.fillRect(x+3,y+3,2,2);g.fillStyle='#6affb8';g.fillRect(x+30,y+19,11,2);g.fillStyle='rgba(60,255,150,.07)';for(let k=0;k<24;k+=2)g.fillRect(x+1,y+k,42,1)}},1),5,1.6,.06);
   [[3.3],[6.7]].forEach(q=>{b(.24,.2,.2,'#2a2a2e',q[0],2.38,.14);b(.16,.14,.04,'*ff8a2a',q[0],2.38,.25)});
   /* lockers on the left wall */
   b(.5,2.05,4.0,'#3a4452',.25,1.02,5.6);for(let k=0;k<6;k++){const z=3.9+k*.65;b(.02,1.8,.6,['#5a6a7a','#62727f','#566676'][k%3],.51,1.0,z);b(.02,.05,.3,'#232a34',.53,1.7,z);b(.02,.05,.3,'#232a34',.53,1.6,z);b(.03,.12,.03,'#d8d8d8',.54,1.0,z+.2);b(.03,.1,.14,'#e6b422',.54,1.45,z)}b(.55,.06,4.0,'#232a34',.28,2.05,5.6);cl(0,3.55,.55,7.65);
   add(H.picL(2.0,1.2,80,48,(g,w,h)=>{g.fillStyle='#0e1a28';g.fillRect(0,0,w,h);g.strokeStyle='#4aa8ff';g.strokeRect(6,6,68,36);g.beginPath();g.moveTo(6,24);g.lineTo(74,24);g.moveTo(40,6);g.lineTo(40,42);g.stroke();g.fillStyle='#ff4a4a';g.fillRect(20,14,3,3);g.fillRect(58,32,3,3);g.fillStyle='#3aff9a';g.fillRect(52,12,3,3);g.fillRect(14,34,3,3)},1),.07,1.9,2.0);b(.04,1.3,2.1,'#15191f',.03,1.9,2.0);
   b(.06,.32,.24,'#15191f',.04,1.35,3.15);b(.02,.14,.14,'*3a8aff',.08,1.4,3.15);
   /* uniform mannequin, charging rack, safe, extinguisher and first aid */
   b(.4,.06,.4,'#3a3f46',9.0,.03,1.3);b(.05,.9,.05,'#555',9.0,.5,1.3);b(.5,.62,.3,'#1a2230',9.0,1.2,1.3);b(.54,.5,.32,'#e6b422',9.0,1.15,1.3);b(.54,.06,.33,'#e8e8e8',9.0,1.1,1.3);b(.14,.2,.14,'#d9c2a8',9.0,1.62,1.3);b(.3,.1,.3,'#1a2230',9.0,1.78,1.3);b(.2,.03,.14,'#e6b422',9.0,1.74,1.42);cl(8.75,1.05,9.25,1.55);
   b(2.0,1.2,.1,'#2a3038',7.4,1.5,.07);b(2.0,.06,.3,'#4a525c',7.4,1.3,.18);b(2.0,.06,.3,'#4a525c',7.4,1.0,.18);for(let k=0;k<5;k++){b(.12,.26,.1,'#15181c',6.7+k*.28,1.46,.2);b(.04,.04,.02,k%2?'*3aff6a':'*ff4a4a',6.7+k*.28,1.6,.26);b(.14,.12,.1,'#15181c',6.7+k*.28,1.14,.2);b(.05,.05,.02,'*3a8aff',6.7+k*.28,1.16,.26)}
   b(.36,.7,.16,'#e8e8ec',6.3,.9,.1);b(.14,.04,.02,'#c0392b',6.3,.95,.2);b(.04,.14,.02,'#c0392b',6.3,.95,.2);b(.2,.5,.2,'#c0392b',6.0,.3,.2);b(.1,.1,.1,'#222',6.0,.6,.2);
   b(1.0,1.2,.9,'#3a3f46',9.3,.6,3.0);b(.04,1.0,.8,'#586270',9.82,.62,3.0);b(.05,.2,.2,'#c9a227',9.84,.7,3.0);b(.05,.08,.08,'#222',9.84,.9,3.0);cl(8.8,2.5,10,3.5);
   b(1.9,.1,.5,'#4a525c',8.2,.45,6.5);b(1.9,.5,.08,'#4a525c',8.2,.78,6.78);[7.4,9.0].forEach(x=>b(.08,.42,.4,'#2a2f36',x,.21,6.5));cl(7.2,6.2,9.2,6.9);
   ixPlant(b,cl,9.4,5.2,.8,'#232c3a')}});

 /* ================= Gym: a weights and cardio floor =================
    Real features: black rubber floor over concrete, mirrored wall, a row of treadmills with consoles, a squat rack with a loaded
    barbell and a bench, a hex dumbbell rack along the wall, kettlebells and rolled mats, a lit protein-shake fridge, a plate
    tree, a water cooler and a front desk with towels and shakers. */
 R.rooms['Gym']=()=>({
  fl:['concrete','#3d4248','#33383d'],wl:['block','#5a5f66','#4a4f56'],tr:'#c0392b',wa:'#2a2a32',fw:'#2a2a32',mat:'#c0392b',
  sign:['GYM','#ffffff','#2a2a32',1.9,.5,2.74,5,{border:'#e03a3a',glow:'#e03a3a'}],lights:[[2.5,4],[7.5,4],[5,6,.5]],lc:0xfff0e0,
  build(b,cl,add){
   b(9.4,.012,3.5,'#202024',5,.01,5.9);b(9.4,.014,.08,'#e03a3a',5,.014,4.15);
   ixCounter(b,cl,5,3.2,2.6,.9,'#2a2a32','#c0392b');for(let k=0;k<3;k++){b(.4,.06,.3,['#f4f4f4','#e8e8ec','#cfd3d8'][k],4.2,1.08+k*.06,3.2);b(.12,.34,.12,['#3b82f6','#2ecc71','#e03a3a'][k],5.0+k*.3,1.22,3.4);b(.13,.05,.13,'#222',5.0+k*.3,1.42,3.4)}b(.4,.04,.3,'#15151a',6.0,1.06,3.0);
   /* mirror wall */
   [[1.9,3.0],[8.3,2.8]].forEach(q=>{b(q[1]+.1,1.5,.05,'#1a1a1e',q[0],1.75,.03);add(H.pic(q[1],1.4,96,44,(g,w,h)=>{H.grad(g,0,0,w,h,'#aebfcc','#7d8d9c',10);g.fillStyle='rgba(255,255,255,.18)';for(let k=0;k<4;k++){g.beginPath();g.moveTo(10+k*26,h);g.lineTo(18+k*26,0);g.lineTo(26+k*26,0);g.lineTo(18+k*26,h);g.fill()}},1),q[0],1.75,.06)});
   /* treadmills */
   [1.0,2.3].forEach(x=>{b(.7,.2,1.6,'#1a1a1e',x,.3,1.2);b(.56,.02,1.4,'#303038',x,.41,1.2);for(let k=0;k<5;k++)b(.5,.005,.03,'#555',x,.425,.7+k*.28);b(.06,.28,1.6,'#555',x-.38,.34,1.2);b(.06,.28,1.6,'#555',x+.38,.34,1.2);b(.06,1.1,.06,'#555',x-.3,.95,.5);b(.06,1.1,.06,'#555',x+.3,.95,.5);b(.74,.28,.14,'#2a2a30',x,1.5,.5);b(.5,.14,.02,'*7fd0ff',x,1.52,.58);b(.04,.04,.02,'*ff4a4a',x+.28,1.42,.58);cl(x-.42,.25,x+.42,2.05)});
   /* shake fridge and plate tree */
   b(.9,1.8,.6,'#15151a',3.4,.9,.4);b(.76,1.5,.02,'*cfe8ff',3.4,.95,.72);for(let r=0;r<4;r++)for(let k=0;k<3;k++)b(.12,.2,.1,['#3b82f6','#e03a3a','#2ecc71','#ffe066'][(r+k)%4],3.15+k*.25,.4+r*.36,.74);b(.5,.14,.02,'*e03a3a',3.4,1.9,.72);cl(2.95,.1,3.85,.75);
   b(.4,.05,.4,'#1a1a1e',6.5,.025,.5);b(.05,1.3,.05,'#444',6.5,.7,.5);[[.4,.28,'#222'],[.32,.5,'#3a3a40'],[.26,.72,'#222'],[.22,.94,'#c0392b']].forEach(q=>b(.3,q[0]*.5,q[0]*.5,q[2],6.5,q[1],.5));cl(6.25,.25,6.75,.75);
   /* squat rack with loaded barbell */
   [7.7,9.2].forEach(x=>{b(.1,2.3,.1,'#1a1a1e',x,1.15,1.1);b(.1,2.3,.1,'#1a1a1e',x,1.15,2.2);b(.1,.1,1.2,'#1a1a1e',x,2.3,1.65);b(.18,.04,.14,'#c0392b',x,1.45,1.55)});b(1.6,.06,.06,'#bbb',8.45,1.5,1.55);[7.62,9.28].forEach(x=>{b(.07,.55,.55,'#15151a',x,1.5,1.55);b(.07,.4,.4,'#e03a3a',x+.07,1.5,1.55)});b(2.2,.03,1.5,'#15151a',8.45,.025,1.65);cl(7.5,.9,9.4,2.35);
   /* bench with dumbbells */
   b(.5,.34,1.3,'#2a2a30',8.5,.17,4.0);b(.46,.1,1.3,'#e03a3a',8.5,.4,4.0);b(.08,.34,.08,'#555',8.35,.17,3.4);cl(8.2,3.3,8.9,4.7);
   [8.0,9.0].forEach(x=>{b(.14,.14,.4,'#15151a',x,.07,5.3);b(.04,.04,.46,'#aaa',x,.14,5.3)});
   /* dumbbell rack on the left wall */
   b(.5,1.1,3.0,'#2a2a30',.25,.55,5.5);[0,1].forEach(t=>{b(.55,.05,3.0,'#3a3a42',.27,.4+t*.5,5.5);for(let k=0;k<9;k++){const z=4.1+k*.33,c=t?'#15151a':'#303036';b(.06,.2,.1,c,.32,.58+t*.5,z-.14);b(.06,.2,.1,c,.32,.58+t*.5,z+.14);b(.04,.06,.2,'#aaa',.32,.58+t*.5,z)}});cl(0,3.9,.55,7.1);
   add(H.picL(2.2,.9,88,36,(g,w,h)=>{g.fillStyle='#1a1a1e';g.fillRect(0,0,w,h);g.fillStyle='#e03a3a';g.fillRect(0,0,w,6);g.fillRect(0,h-6,w,6);g.fillStyle='#f4f4f4';g.font='bold 15px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('NO EXCUSES',w/2,h/2)}),.05,2.0,5.5);
   /* kettlebells, mats, water cooler */
   b(1.8,.02,.7,'#c0392b',1.6,.02,7.0);[0,1,2,3].forEach(k=>{const x=.9+k*.42,c=['#15151a','#c0392b','#15151a','#3b82f6'][k];b(.28,.26,.28,c,x,.15,7.0);b(.2,.04,.04,c,x,.32,7.0);b(.04,.1,.04,c,x-.1,.3,7.0);b(.04,.1,.04,c,x+.1,.3,7.0)});cl(.6,6.6,2.5,7.4);
   b(.4,.7,.4,'#e8eef2',9.3,.35,6.7);b(.3,.4,.3,'*9ad8f8',9.3,.9,6.7);cl(9.1,6.5,9.5,6.9)}});

 /* ================= Bank: a branch with a vault =================
    Real features: cream marble floor, a teller counter with a glass screen, a round vault door with a wheel, two cash machines in
    the side wall, marble pillars with brass caps, a standing deposit desk with pens on chains, a pedestal of gold bars, leather
    waiting chairs, a wall clock and a rates board. */
 R.rooms['Bank']=()=>({
  fl:['marble','#e8e2d0','#cfc6b0'],wl:['panel','#f4efe0','#d9cfb8'],tr:'#c9a227',wa:'#2f4a6e',fw:'#2f4a6e',mat:'#2f4a6e',
  sign:['BANK','#f6e3a0','#2f4a6e',2.2,.5,2.72,5,{border:'#c9a227'}],lights:[[2.5,4],[7.5,4],[5,6,.5]],lc:0xfff0d8,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,3.2,.9,'#cfc6b0','#2f4a6e');b(3.3,.05,.06,'#c9a227',5,1.78,3.6);b(3.2,.7,.02,'#a8c8dc',5,1.4,3.6);[3.4,6.6].forEach(x=>b(.06,.74,.06,'#c9a227',x,1.4,3.6));b(.6,.1,.3,'#c9a227',3.8,1.1,3.3);b(.4,.03,.3,'#f4f4f4',5.9,1.07,3.3);b(.1,.14,.1,'#e8a0b8',6.3,1.12,3.0);b(.5,.34,.04,'#111',4.5,1.3,2.88);b(.44,.28,.02,'*9ad0ff',4.5,1.3,2.91);
   /* vault door */
   b(2.7,2.7,.12,'#5a6068',8.0,1.4,.06);add(H.pic(2.4,2.4,96,96,(g,w,h)=>{const c=48;g.fillStyle='#5a6068';g.fillRect(0,0,w,h);g.fillStyle='#8a929c';g.beginPath();g.arc(c,c,44,0,7);g.fill();g.fillStyle='#a8b0ba';g.beginPath();g.arc(c,c,36,0,7);g.fill();g.fillStyle='#7a828c';g.beginPath();g.arc(c,c,26,0,7);g.fill();g.fillStyle='#c9a227';for(let k=0;k<12;k++){const a=k*Math.PI/6;g.fillRect(c+Math.cos(a)*40-2,c+Math.sin(a)*40-2,4,4)}g.strokeStyle='#d8b43a';g.lineWidth=4;for(let k=0;k<3;k++){const a=k*Math.PI/3+.3;g.beginPath();g.moveTo(c-Math.cos(a)*20,c-Math.sin(a)*20);g.lineTo(c+Math.cos(a)*20,c+Math.sin(a)*20);g.stroke()}g.fillStyle='#e6c34a';g.beginPath();g.arc(c,c,7,0,7);g.fill();g.fillStyle='#4a5058';g.fillRect(c-1,c-1,3,3)}),8.0,1.4,.14);
   /* ATMs in the left wall */
   [1.5,2.8].forEach(z=>{b(.5,1.7,.8,'#3a4658',.27,.85,z);b(.03,.4,.5,'#10161c',.53,1.35,z);b(.02,.34,.44,'*5aa8ff',.55,1.35,z);b(.03,.2,.3,'#586270',.53,1.0,z);for(let k=0;k<3;k++)b(.02,.04,.04,'#ddd',.55,.95+k*.04,z-.1+k*.1);b(.03,.04,.3,'#222',.53,.72,z);b(.03,.1,.6,'*3a8aff',.53,1.85,z)});cl(0,.9,.55,3.3);
   /* pillars, deposit desk, gold pedestal, seats, clock, rates board */
   [[2.5,.32],[7.5,.32]].forEach(q=>{b(.6,.2,.6,'#d9cfb8',q[0],.1,q[1]);b(.46,2.6,.46,'#f4efe0',q[0],1.5,q[1]);b(.6,.16,.6,'#c9a227',q[0],2.88,q[1]);cl(q[0]-.3,q[1]-.3,q[0]+.3,q[1]+.3)});
   b(1.4,1.0,.55,'#2f4a6e',2.4,.5,7.0);b(1.5,.06,.65,'#d9cfb8',2.4,1.03,7.0);for(let k=0;k<3;k++){b(.02,.2,.02,'#c9a227',1.9+k*.5,1.16,7.15);b(.12,.02,.08,'#f4f4f4',1.9+k*.5,1.07,6.8)}cl(1.6,6.65,3.2,7.4);
   b(.7,.9,.7,'#f4efe0',.6,.45,5.4);b(.76,.06,.76,'#c9a227',.6,.93,5.4);[[0,0],[.2,0],[-.2,0],[.1,.12],[-.1,.12]].forEach((q,k)=>b(.28,.08,.14,'#e6c34a',.6+q[0],1.0+q[1]*.0+(k>2?.08:0),5.4+(k>2?0:.0)));b(.3,.08,.14,'#f6d86a',.6,1.17,5.4);cl(.2,5.0,1.0,5.8);
   [[7.4,6.7],[8.6,6.7]].forEach(q=>{ixChair(b,q[0],q[1],'#5a3a22',1);b(.5,.12,.5,'#6a4a30',q[0],.52,q[1])});b(.7,.06,.5,'#cfc6b0',8.0,.4,5.8);b(.4,.02,.3,'#2f4a6e',8.0,.45,5.8);b(.04,.35,.04,'#c9a227',7.7,.2,5.55);b(.04,.35,.04,'#c9a227',8.3,.2,6.05);cl(7.1,5.5,8.9,7.0);
   add(H.pic(.9,.9,36,36,(g,w,h)=>{g.fillStyle='#c9a227';g.beginPath();g.arc(18,18,17,0,7);g.fill();g.fillStyle='#f4efe0';g.beginPath();g.arc(18,18,14,0,7);g.fill();g.fillStyle='#222';g.fillRect(17,6,2,12);g.fillRect(17,17,9,2)}),2.3,1.9,.05);
   add(H.pic(1.4,1.0,56,40,(g,w,h)=>{g.fillStyle='#10202e';g.fillRect(0,0,w,h);g.fillStyle='#e6c34a';g.fillRect(3,3,22,3);for(let k=0;k<4;k++){g.fillStyle='#bcd8ec';g.fillRect(3,11+k*7,24,2);g.fillStyle=['#3aff9a','#3aff9a','#ff6a6a','#3aff9a'][k];g.fillRect(36,11+k*7,14,2)}},1),1.4,1.7,.05);b(1.5,1.1,.02,'#c9a227',1.4,1.7,.015);
   ixPlant(b,cl,9.3,7.4,1,'#2f4a6e');ixPlant(b,cl,3.0,.8,.8,'#2f4a6e')}});

 /* ================= Gallery: a white-cube art gallery =================
    Real features: pale boards floor, plain white walls, big paintings each with a picture light and a name plaque, sculptures on white
    plinths, a low platform with an installation, a black leather viewing bench, a small reception desk with a guest book and
    a glossy catalogue stand. */
 R.rooms['Gallery']=()=>({
  fl:['plank','#e8dcc8','#cfc0a8'],wl:['plaster','#f4f1ea','#e2dccf'],tr:'#d9d4c8',wa:null,fw:'#2a2a30',mat:'#2a2a30',
  sign:['GALLERY','#1a1a1a','#f4f1ea',2.2,.44,2.74,5,{border:'#1a1a1a',f:'italic ',ff:'Georgia,serif',k:.55,stroke:'rgba(255,255,255,0)'}],lights:[[2.5,4],[7.5,4],[5,6,.5]],lc:0xfff4e4,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.4,.9,'#f4f1ea','#1a1a1e');b(.5,.03,.36,'#f4f4f4',4.4,1.08,3.3);b(.5,.02,.34,'#8a1d2a',4.4,1.1,3.3);b(.3,.2,.3,'#2a2a30',5.6,1.14,3.0);b(.2,.03,.14,'#f4f4f4',5.9,1.08,3.5);b(.06,.22,.06,'#3fa66a',6.1,1.15,3.0);b(.14,.12,.14,'#e8d9c0',6.1,1.08,3.0);
   const P=[['#f2ead8','#d9533a','#2f4a8a','#e8b83a'],['#1a2a4a','#e8c24a','#d9533a','#f4f1ea'],['#f4f1ea','#2f8a6a','#d9533a','#1a1a1e'],['#d9533a','#f4f1ea','#1a1a1e','#e8b83a']];
   const hang=(x,w,h,k,side,y)=>{const fr='#1a1a1e';if(side){b(.05,h+.1,w+.1,fr,.03,y,x);add(H.picL(w,h,Math.round(w*40),Math.round(h*40),art(k,P[k%4])),.07,y,x);b(.02,.1,.22,'#f4f4f4',.05,y-h/2-.2,x);b(.12,.04,w*.5,'#1a1a1e',.08,y+h/2+.15,x);b(.02,.02,w*.45,'*fff2c0',.13,y+h/2+.14,x)}
    else{b(w+.1,h+.1,.05,fr,x,y,.03);add(H.pic(w,h,Math.round(w*40),Math.round(h*40),art(k,P[k%4])),x,y,.07);b(.22,.1,.02,'#f4f4f4',x+w/2-.2,y-h/2-.2,.04);b(w*.5,.04,.12,'#1a1a1e',x,y+h/2+.15,.08);b(w*.45,.02,.02,'*fff2c0',x,y+h/2+.14,.13)}};
   hang(1.7,1.9,1.3,0,0,1.6);hang(3.4,.7,.9,1,0,1.6);hang(6.6,.7,.9,2,0,1.6);hang(8.3,1.9,1.3,3,0,1.6);
   hang(1.8,1.3,.9,4,1,1.7);hang(4.2,1.3,1.1,5,1,1.7);hang(6.4,1.1,1.1,6,1,1.7);
   /* sculptures on plinths */
   b(.7,1.0,.7,'#f4f1ea',2.6,.5,5.0);b(.74,.04,.74,'#d9d4c8',2.6,1.02,5.0);[[.0,.0,.34,'#d9533a'],[.1,.0,.28,'#e8b83a'],[-.05,.0,.22,'#2f4a8a'],[.05,.0,.16,'#f4f1ea']].forEach((q,k)=>b(q[2],.2,q[2],q[3],2.6+q[0],1.14+k*.2,5.0+q[1]));cl(2.2,4.6,3.0,5.4);
   b(.7,1.0,.7,'#f4f1ea',7.6,.5,4.6);b(.74,.04,.74,'#d9d4c8',7.6,1.02,4.6);b(.14,.9,.14,'#c9a227',7.6,1.5,4.6);b(.5,.14,.14,'#c9a227',7.6,1.8,4.6);b(.14,.5,.14,'#c9a227',7.8,1.25,4.6);b(.3,.3,.3,'#1a1a1e',7.4,1.2,4.7);cl(7.2,4.2,8.0,5.0);
   /* installation on a low platform */
   b(1.7,.14,1.6,'#f4f1ea',8.3,.07,2.4);b(1.7,.02,.04,'#1a1a1e',8.3,.15,3.2);[[-.4,-.3,.5,'#d9533a'],[.2,-.4,.7,'#2f4a8a'],[.35,.2,.4,'#e8b83a'],[-.3,.3,.6,'#2f8a6a'],[0,0,.9,'#f4f1ea']].forEach(q=>{b(.3,q[2],.3,q[3],8.3+q[0],.14+q[2]/2,2.4+q[1]);});b(.8,.04,.04,'#1a1a1e',8.3,1.2,2.4);cl(7.45,1.6,9.15,3.2);
   /* viewing benches */
   b(2.0,.42,.6,'#1a1a1e',2.6,.21,6.9);b(2.0,.06,.62,'#2a2a30',2.6,.43,6.9);b(.04,.2,.4,'#2a2a30',1.7,.1,6.9);cl(1.55,6.55,3.65,7.25);
   b(1.5,.42,.6,'#1a1a1e',7.6,.21,6.9);b(1.5,.06,.62,'#2a2a30',7.6,.43,6.9);cl(6.8,6.55,8.4,7.25);
   b(.5,1.0,.4,'#f4f1ea',9.3,.5,6.9);for(let k=0;k<4;k++)b(.4,.04,.3,['#d9533a','#2f4a8a','#e8b83a','#2f8a6a'][k],9.3,1.02+k*.04,6.9);cl(9.0,6.7,9.6,7.1);
   ixPlant(b,cl,.7,7.4,1,'#f4f1ea')}});

 /* ================= Gramophone Awards: the reception before the ceremony =================
    Real features: red carpet with brass stanchions and velvet ropes, gold-trimmed guest list desk, a step-and-repeat press wall
    with the award mark, velvet curtains, a small stage with podium and microphone beside a gold gramophone trophy, a lit
    trophy case, a champagne tower table and guests in gowns and tuxedos. */
 R.rooms['Gramophone Awards']=()=>({
  fl:['tile','#7a1010','#6a0c0c'],wl:['stripe','#1e1428','#2c1c3c'],tr:'#a8861f',wa:'#2a1a38',fw:'#2a1a38',mat:'#a8861f',
  sign:['GRAMOPHONE AWARDS','#f6d86a','#1a1020',4.4,.55,2.66,5,{border:'#c9a227'}],lights:[[2.2,3.2],[7.8,3.2],[5,6,.6]],lc:0xffe0a0,
  build(b,cl,add){
   b(2.4,.03,6.6,'#b01020',5,.02,4.6);b(2.5,.02,6.7,'#d4a52a',5,.012,4.6);[-1.35,1.35].forEach(s=>{for(let z=2.6;z<=7.4;z+=1.6){b(.08,.9,.08,'#e6c34a',5+s,.45,z);b(.2,.05,.2,'#c9a227',5+s,.03,z);b(.14,.1,.14,'#f6d86a',5+s,.93,z);if(z<7)b(.03,.05,1.5,'#8a0f1e',5+s,.8,z+.8)}});
   ixCounter(b,cl,5,3.2,2.8,.9,'#2a1a38','#8a6e1c');b(.5,.04,.36,'#f4f4f4',4.3,1.08,3.15);b(.34,.08,.34,'#e6c34a',5.7,1.1,3.2);b(.1,.18,.1,'#e6c34a',5.7,1.23,3.2);b(.22,.1,.22,'#f2d466',5.74,1.36,3.2);b(.06,.3,.06,'#2a1a38',6.2,1.2,3.0);b(.22,.16,.22,'*ffe0a0',6.2,1.45,3.0);
   /* press wall with award mark, curtains */
   b(7.3,1.8,.05,'#1a1020',5,1.5,.03);add(H.pic(7.1,1.6,200,45,(g,w,h)=>{g.fillStyle='#1c1230';g.fillRect(0,0,w,h);for(let j=0;j<2;j++)for(let i=0;i<9;i++){const x=i*22+(j?11:0)+2,y=j*22+3;g.fillStyle='#d9b13a';g.fillRect(x+3,y+11,10,3);g.beginPath();g.moveTo(x+6,y+11);g.lineTo(x+14,y+2);g.lineTo(x+16,y+9);g.fill();g.fillRect(x+4,y+14,8,2);g.fillStyle='#8a6a1a';g.fillRect(x+2,y+16,12,2)}}),5,1.5,.06);
   [[.9,'#6a0f1e'],[9.1,'#6a0f1e']].forEach(q=>{b(1.1,2.9,.22,q[1],q[0],1.45,.14);for(let k=0;k<5;k++)b(.08,2.9,.24,'#8a1626',q[0]-.45+k*.22,1.45,.14);b(1.2,.14,.28,'#c9a227',q[0],2.88,.14)});
   /* stage with podium, mic and trophy */
   b(2.6,.3,1.9,'#2a1a38',8.5,.15,1.7);b(2.6,.05,.05,'#c9a227',8.5,.3,2.67);b(.7,1.0,.5,'#3a2448',8.9,.8,1.9);b(.4,.4,.02,'#c9a227',8.9,.8,2.17);b(.04,.4,.04,'#9a9aa0',8.9,1.35,1.9);b(.06,.06,.16,'#222',8.9,1.56,2.0);
   b(.4,.1,.4,'#c9a227',7.6,.35,1.3);b(.1,.5,.1,'#e6c34a',7.6,.65,1.3);b(.36,.24,.36,'#f2d466',7.7,1.0,1.3);b(.2,.1,.2,'#c9a227',7.6,.95,1.3);cl(7.1,.4,9.4,2.7);
   /* trophy case on the left wall with two shelves of cups */
   b(.5,2.0,1.8,'#2a1a38',.25,1.0,6.0);b(.04,1.8,1.6,'*5a7488',.5,1.0,6.0);b(.06,.08,1.7,'#c9a227',.53,1.95,6.0);[.5,1.0,1.45].forEach(y=>{b(.4,.04,1.6,'#c9a227',.3,y,6.0);for(let k=0;k<3;k++){const z=5.5+k*.5;b(.14,.04,.14,'#8a6a1a',.3,y+.06,z);b(.05,.18,.05,'#e6c34a',.3,y+.17,z);b(.16,.14,.16,'#f6d86a',.3,y+.3,z)}});cl(0,5.1,.55,6.9);ixLampW(b,.1,2.5,6,'*ffe9a8',1);
   b(.3,.12,.9,'#2a1a38',.3,.06,4.0);ixLampW(b,.1,2.4,3.0,'*ffe9a8',1);
   /* champagne table */
   b(1.8,.9,.9,'#2a1a38',9.1,.45,6);b(2,.06,1.1,'#8a6e1c',9.1,.93,6);b(.4,.3,.4,'#cfd3d8',8.6,1.1,6);b(.1,.3,.1,'#2e5a2e',8.6,1.4,6);for(let k=0;k<5;k++)b(.07,.16,.07,'*f4e7a6',9+k*.17,1.04,6.1);for(let r=0;r<3;r++)for(let k=0;k<3-r;k++)b(.09,.14,.09,'*f4e7a6',9.4+k*.12+r*.06,1.2+r*.15,5.8);cl(8.1,5.5,10,6.5);
   [[3,5.3,'#8a1d4a','#c98b6a'],[3.6,5.6,'#1a1a22','#8a5a3a'],[7.2,4.2,'#1c4a7a','#e0b090'],[7.9,4.0,'#111','#6a4a30'],[2.5,7.4,'#b8860b','#d9a47a']].forEach(q=>{b(.4,.9,.3,q[2],q[0],.45,q[1]);b(.34,.4,.26,q[2],q[0],1.1,q[1]);b(.22,.22,.22,q[3],q[0],1.45,q[1]);b(.24,.08,.24,q[2]=='#111'||q[2]=='#1a1a22'?'#222':'#2a1a1a',q[0],1.58,q[1]);cl(q[0]-.25,q[1]-.25,q[0]+.25,q[1]+.25)});
   ixPlant(b,cl,9.3,3.2,.9,'#2a1a38');ixPlant(b,cl,2.0,3.2,.9,'#2a1a38')}});
})();
