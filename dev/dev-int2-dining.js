/* WaveFern interiors v2, dining rooms. Only on /dev/ (FW_DEV); registers into FW_INT2 (dev/dev-interiors-v2.js). */
(function(){const R=window.FW_INT2;if(!R)return;const H=R.h;
 /* ---- local helpers ---- */
 /* chrome pole stool with a coloured round-ish seat */
 const pstool=(b,cl,x,z,c)=>{b(.07,.5,.07,'#b9bec6',x,.25,z);b(.3,.06,.3,'#b9bec6',x,.03,z);b(.34,.1,.34,c,x,.55,z);b(.3,.03,.3,ixShade(c,1.15),x,.61,z);cl(x-.2,z-.2,x+.2,z+.2)};
 /* a round-ish small cafe table on one pedestal */
 const ctab=(b,cl,x,z,w,d,top,cloth)=>{b(.1,.7,.1,'#3a3a3e',x,.35,z);b(.4,.04,.4,'#3a3a3e',x,.02,z);if(cloth){b(w+.1,.05,d+.1,cloth,x,.78,z);b(w+.1,.22,.02,cloth,x,.66,z+d/2+.05)}else b(w,.05,d,top,x,.78,z);cl(x-w/2,z-d/2,x+w/2,z+d/2)};
 const bottle=(b,x,y,z,c,h)=>{h=h||.3;b(.09,h*.62,.09,c,x,y+h*.31,z);b(.04,h*.38,.04,c,x,y+h*.81,z)};
 const dot=(b,x,y,z,c)=>b(.04,.04,.04,c,x,y,z);

 /* ================= Pizza: a wood-fired neighbourhood pizzeria =================
    Real features: red-and-cream checkerboard floor; a domed brick wood-fired oven with a glowing mouth, chimney and log
    stack; chalkboard menu; red-and-white check cloth tables with a candle in a bottle; shelves of flour, tomato tins and
    flat pizza boxes; glass-top counter showing pizzas under a heat lamp. */
 R.rooms['Pizza']=()=>({
  fl:['tile','#a8342c','#e4d8c2'],wl:['brick','#9c4e36','#5e3224'],tr:'#e4d8c2',wa:'#2f5a3c',fw:'#2f5a3c',mat:'#6a2a22',
  sign:['PIZZA FORNO','#fff2d0','#a8342c',2.6,.5,2.62,5,{border:'#e4d8c2',k:.6}],lights:[[2.4,3.4],[7.6,3.4],[5,6,.5]],lc:0xffe0b0,
  build(b,cl,add){
   /* counter: red front, cream top, glass pizza display + heat lamp */
   ixCounter(b,cl,5,3.2,3,.9,'#8f3328','#e4d8c2');
   [[4.1,'#d9a441','#c0392b'],[4.9,'#f0d68a','#6a8f3a'],[5.7,'#d98a3a','#3a3a3a']].forEach((q,k)=>{b(.62,.03,.62,'#b8bcc4',q[0],1.08,3.2);b(.56,.04,.56,q[1],q[0],1.11,3.2);for(let j=0;j<5;j++)b(.07,.03,.07,q[2],q[0]-.2+(j*37%5)*.1,1.14,3.0+(j*3%5)*.1);b(.01,.01,.01,'#000',q[0],1.14,3.2)});
   b(2.3,.02,.04,'#cfe6f2',4.9,1.42,3.62);b(.03,.35,.03,'#6a6e76',3.8,1.24,3.62);b(.03,.35,.03,'#6a6e76',6.0,1.24,3.62);b(2.3,.04,.06,'#6a6e76',4.9,1.42,3.62);
   b(.4,.08,.26,'*ffb060',4.5,1.48,3.3);b(.3,.2,.12,'#2a2a2a',6.3,1.15,3.0);b(.22,.1,.02,'*9ad0ff',6.3,1.2,3.07);
   /* back wall: shelves with flour sacks, tins, pizza boxes behind the keeper's area */
   for(const y of [1.3,1.85]){b(3.0,.05,.34,'#7a5436',5,y,.2);}
   [[-1.1,'#e8e0cf'],[-.7,'#e0d6bd'],[.9,'#e8e0cf']].forEach(q=>{b(.34,.5,.24,q[1],5+q[0],1.58,.22);b(.2,.12,.01,'#b8342c',5+q[0],1.62,.35)});
   for(let k=0;k<5;k++)b(.15,.2,.15,'#c8382e',4.55+k*.17,1.4,.24);b(.46,.12,.34,'#d8b074',5.8,1.37,.22);b(.46,.12,.34,'#c9a064',5.8,1.49,.22);b(.46,.12,.34,'#d8b074',5.8,1.61,.22);
   for(let k=0;k<6;k++)bottle(b,3.9+k*.15,1.85,.2,['#2f6b3a','#3f7a45','#6a2a2a'][k%3],.34);for(let k=0;k<4;k++)b(.16,.22,.16,['#d9a441','#c0392b'][k%2],6.0+k*.2,1.97,.22);
   /* wood-fired oven: brick base, dome, glowing mouth, chimney, log stack, tools */
   b(2.2,.85,1.5,'#8a4a34',8.4,.425,1.0);b(2.3,.07,1.6,'#4a3a30',8.4,.88,1.0);b(1.9,.45,1.3,'#b0603e',8.4,1.14,1.0);b(1.5,.4,1.05,'#c07048',8.4,1.55,1.0);b(1.0,.3,.8,'#cc7c52',8.4,1.9,1.0);
   for(let k=0;k<6;k++)b(.5,.02,.01,'#7a3a28',8.4,1.0+k*.2,1.67-(k>2?.12*(k-2):0));
   b(.8,.52,.03,'#2a1a14',8.4,1.1,1.66);b(.64,.4,.03,'*ff8a2c',8.4,1.06,1.675);b(.34,.2,.03,'*ffd070',8.4,1.0,1.69);b(.9,.08,.06,'#3a2a22',8.4,1.38,1.68);
   b(.38,1.0,.38,'#8a4a34',8.4,2.55,.8);b(.46,.07,.46,'#3a2a22',8.4,3.0,.8);cl(7.25,.25,9.55,1.8);
   [[9.55,.2],[9.55,.5]].forEach(q=>{b(.3,.22,.45,'#6a4a2e',q[0],.11,q[1]+.4);b(.3,.2,.45,'#7a5636',q[0],.32,q[1]+.4)});b(.3,.2,.3,'#7a5636',9.55,.55,.7);
   b(.04,.9,.04,'#8a6a46',7.2,1.45,1.9);b(.4,.4,.03,'#8a6a46',7.2,1.7,1.92);
   /* chalkboard menu on the back wall (left), frames on the side wall */
   b(1.7,1.05,.05,'#6a4a2e',1.9,1.75,.03);b(1.56,.91,.03,'#26332b',1.9,1.75,.06);
   add(H.pic(1.5,.85,60,34,(g,w,h)=>{g.fillStyle='#e8e4d8';g.fillRect(6,3,48,2);[8,13,18,23,28].forEach((y,k)=>{g.fillRect(6,y,22+(k*7%14),1);g.fillRect(46,y,8,1)});g.fillStyle='#e8b040';g.fillRect(6,30,20,1)},1),1.9,1.75,.09);
   H.rug(b,5,5.9,2.0,.9,'#8a2a22','#e4d8c2');
   /* left wall: pizza paddles, a big pizza picture, wall lamps */
   add(H.picL(1.3,1.3,52,52,(g,w,h)=>{g.fillStyle='#5a3a26';g.fillRect(0,0,w,h);g.fillStyle='#d9a441';g.beginPath();g.arc(26,26,22,0,7);g.fill();g.fillStyle='#e8c070';g.beginPath();g.arc(26,26,18,0,7);g.fill();
    [[16,16],[30,14],[38,26],[22,32],[32,36],[14,26],[26,24]].forEach(p=>{g.fillStyle='#c0392b';g.fillRect(p[0],p[1],5,5)});[[20,22],[34,22],[26,40],[40,34]].forEach(p=>{g.fillStyle='#4a8a3a';g.fillRect(p[0],p[1],3,3)})}),.04,1.9,1.8);
   b(.04,1.5,.1,'#9a7650',.06,1.6,3.3);b(.04,.5,.46,'#a8825a',.06,2.2,3.3);b(.04,1.5,.1,'#9a7650',.08,1.6,3.9);b(.04,.46,.4,'#a8825a',.08,2.2,3.9);
   ixLampW(b,.0,1.9,5.0,'*ffd98a',1);ixLampW(b,.0,1.9,7.0,'*ffd98a',1);
   /* four check-cloth tables with candle bottles + chairs */
   [[1.7,5.2],[1.7,6.95],[8.3,4.9],[8.3,6.7]].forEach(q=>{ctab(b,cl,q[0],q[1],.95,.95,'#fff','#e8e0d0');
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)if((i+j)%2==0)b(.46,.012,.46,'#c8382e',q[0]-.22+i*.45,.81,q[1]-.22+j*.45);
    bottle(b,q[0]+.12,.8,q[1]-.12,'#3a5a3a',.26);dot(b,q[0]+.12,1.1,q[1]-.12,'*ffb050');b(.14,.08,.14,'#e8e0d0',q[0]-.18,.84,q[1]+.1);
    ixChair(b,q[0]-.3,q[1]+.72,'#9a6a3e',1);ixChair(b,q[0]+.3,q[1]-.72,'#9a6a3e',0);cl(q[0]-.5,q[1]+.5,q[0]-.1,q[1]+.95);cl(q[0]+.1,q[1]-.95,q[0]+.5,q[1]-.5)});
   ixPlant(b,cl,.55,7.4,.9);ixPlant(b,cl,9.4,3.0,.8,'#a8522e');
   b(.04,.5,.06,'#6a4a2e',9.78,2.4,3.0);
  }});

 /* ================= Noodles: a ramen bar =================
    Real features: dark timber floor and slatted-wood walls; a long counter bar with stools (also a bar along the side
    wall); glowing red paper lanterns; noren cloth curtains over the kitchen; shelves of bowls, big stock pots with steam;
    a vertical wooden menu board with prices; ticket-machine by the door. */
 R.rooms['Noodles']=()=>({
  fl:['plank','#4a3426','#2c1e16'],wl:['panel','#3a2c24','#241a14'],tr:'#201812',wa:'#2a1e18',fw:'#2a1e18',mat:'#8a1f1f',
  sign:['RAMEN BAR','#f4e4c0','#7a1c1c',2.4,.5,2.62,5,{border:'#e0b050',k:.6}],lights:[[2.4,3.6],[7.6,3.6],[5,6.4,.4]],lc:0xffc890,
  build(b,cl,add){
   /* the bar: dark wood front with a lighter top, a rail */
   ixCounter(b,cl,5,3.2,3,.9,'#3a2a20','#a8825a');
   /* bowls on the bar, chopsticks, a tray of condiments */
   [[4.2,'#e8e4d8','#d9a441'],[5.1,'#2a2a2e','#c9783a'],[5.9,'#e8e4d8','#cfae50']].forEach(q=>{b(.34,.14,.34,q[1],q[0],1.13,3.4);b(.28,.02,.28,q[2],q[0],1.21,3.4);b(.1,.02,.1,'#3f7a3f',q[0]+.05,1.23,3.44);b(.14,.02,.12,'#f4f0e0',q[0]-.07,1.23,3.36)});
   [[3.9,'#f4f0e0'],[4.4,'#c0392b'],[4.6,'#6a4a2e']].forEach(q=>{b(.09,.16,.09,q[1],q[0],1.15,2.9)});b(.5,.03,.2,'#2a1e18',5.6,1.07,2.9);b(.04,.04,.18,'#e0b050',5.5,1.1,3.0);b(.04,.04,.18,'#e0b050',5.58,1.1,3.0);
   /* stools at the bar */
   [3.25,3.75,6.25,6.75].forEach(x=>pstool(b,cl,x,4.2,'#8a1f1f'));
   /* back wall: noren curtains, shelves of bowls, stock pots */
   [[3.4,'#7a1c1c'],[4.1,'#1c2a4a'],[5.9,'#7a1c1c'],[6.6,'#1c2a4a']].forEach(q=>{b(.62,.8,.03,q[1],q[0],1.88,.06);b(.62,.05,.03,'#f4e4c0',q[0],1.5,.07);b(.24,.2,.01,'#f4e4c0',q[0],1.9,.085)});
   b(.06,.06,3.6,'#6a4a2e',5,2.3,.05);for(const y of [1.0,1.4]){b(3.2,.05,.4,'#5a4030',5,y,.22)}
   for(let k=0;k<8;k++){b(.3,.12,.3,k%2?'#e8e4d8':'#2a3a5a',3.6+k*.4,1.09,.3)}for(let k=0;k<6;k++)b(.26,.14,.26,k%2?'#2a3a5a':'#e8e4d8',3.8+k*.42,1.5,.3);
   b(.5,.5,.5,'#8a8e96',3.1,.25,.55);b(.5,.04,.5,'#b9bec6',3.1,.52,.55);b(.5,.5,.5,'#8a8e96',6.9,.25,.55);b(.5,.04,.5,'#b9bec6',6.9,.52,.55);cl(2.8,.3,3.4,.9);cl(6.6,.3,7.2,.9);
   b(.4,.2,.4,'#3a3e46',3.1,.62,.55);b(.4,.03,.4,'#4a4e56',3.1,.73,.55);b(.4,.2,.4,'#3a3e46',6.9,.62,.55);b(.4,.03,.4,'#4a4e56',6.9,.73,.55);
   /* side wall: a bar with stools, hanging menu slats */
   b(.7,.96,5.0,'#3a2a20',.5,.48,5.2);b(.86,.07,5.14,'#a8825a',.55,1.0,5.2);cl(0,2.6,.95,7.8);
   [3.2,4.0,4.8,5.6,6.4,7.2].forEach(z=>{pstool(b,cl,1.5,z,'#8a1f1f')});
   [3.7,5.0,6.3].forEach((z,k)=>{b(.28,.14,.28,k%2?'#2a2a2e':'#e8e4d8',.45,1.11,z);b(.22,.02,.22,'#d9a441',.45,1.19,z)});b(.05,.1,5,'#6a4a2e',.06,1.9,5.2);
   [3.2,4.1,5.0,5.9,6.8].forEach((z,k)=>{b(.04,1.0,.4,'#c8a878',.07,1.5,z);b(.01,.8,.2,'#3a2a20',.1,1.5,z);b(.01,.1,.2,'#a8342c',.1,1.9,z);b(.01,.1,.2,'#a8342c',.1,1.7,z)});
   /* glowing red lanterns, spread along the back and left walls */
   [[1.5,.35],[8.5,.35]].forEach(q=>{b(.07,.4,.07,'#222',q[0],2.5,q[1]);b(.4,.45,.4,'*d8302a',q[0],2.0,q[1]+.02);b(.44,.05,.44,'#222',q[0],2.26,q[1]+.02);b(.44,.05,.44,'#222',q[0],1.78,q[1]+.02);b(.2,.06,.01,'*ffd070',q[0],2.0,q[1]+.24)});
   [[.3,2.5],[.3,7.4]].forEach(q=>{b(.4,.45,.4,'*d8302a',q[0],1.9,q[1]);b(.44,.05,.44,'#222',q[0],2.15,q[1]);b(.44,.05,.44,'#222',q[0],1.68,q[1]);b(.01,.2,.1,'*ffd070',q[0]+.2,1.9,q[1])});
   /* menu board on back wall right, ticket machine by the door, two low tables on the right */
   b(1.2,1.2,.05,'#201812',8.6,1.9,.03);b(1.1,1.1,.02,'#e8dcc0',8.6,1.9,.06);for(let k=0;k<5;k++){b(.7+(k%2)*.2,.04,.01,'#2a1e18',8.5,2.3-k*.2,.075);b(.14,.04,.01,'#a8342c',9.0,2.3-k*.2,.075)}
   b(.6,1.1,.5,'#8a1f1f',9.0,.55,7.2);b(.5,.4,.02,'*9ad0ff',9.0,.9,7.46);b(.5,.2,.1,'#3a2a20',9.0,.7,7.47);for(let j=0;j<4;j++)b(.1,.05,.02,'#e8e8e8',8.83+j*.11,.55,7.48);cl(8.7,6.95,9.3,7.45);
   [[8.0,5.2],[8.0,3.8]].forEach(q=>{b(1.1,.07,.9,'#6a4a2e',q[0],.78,q[1]);b(1.0,.03,.8,'#8a6a44',q[0],.82,q[1]);b(.1,.76,.1,'#3a2a20',q[0]-.4,.38,q[1]);b(.1,.76,.1,'#3a2a20',q[0]+.4,.38,q[1]);b(.3,.12,.3,'#e8e4d8',q[0]-.2,.9,q[1]);b(.22,.02,.22,'#d9a441',q[0]-.2,.97,q[1]);b(.3,.12,.3,'#2a2a2e',q[0]+.2,.9,q[1]);b(.22,.02,.22,'#c9783a',q[0]+.2,.97,q[1]);cl(q[0]-.55,q[1]-.45,q[0]+.55,q[1]+.45);
    b(.34,.34,.34,'#8a1f1f',q[0]-.2,.17,q[1]+.7);b(.34,.34,.34,'#8a1f1f',q[0]+.2,.17,q[1]+.7);cl(q[0]-.4,q[1]+.52,q[0]+.4,q[1]+.9)});
   ixPlant(b,cl,9.45,2.2,.8,'#3a2a20');b(2.2,.012,.6,'#8a1f1f',5,.012,7.4);
  }});

 /* ================= Diner: a chrome-and-vinyl American diner =================
    Real features: black and white checker floor; counter with chrome-and-red swivel stools; red vinyl booths with
    formica tables along the side wall; a jukebox with glowing front; milkshake mixers and a glass pie case on the
    counter; a teal and cream wall with a chrome band and neon clock/sign; menu boards. */
 R.rooms['Diner']=()=>({
  fl:['tile','#1e1e22','#e8e4da'],wl:['plaster','#58b4ab','#4aa39a'],tr:'#cfd3d8',wa:'#c8383a',fw:'#b8383a',mat:'#c8383a',
  sign:['DINER','#fff4e0','#b8282c',1.9,.55,2.6,5,{border:'#e8e4da',k:.7,glow:'#ff6a6a'}],lights:[[2.4,3.4],[7.6,3.4],[5,6.2,.5]],lc:0xfff0dc,
  build(b,cl,add){
   /* counter with chrome band, red front, cream top */
   ixCounter(b,cl,5,3.2,3,.9,'#c8383a','#e8e4da');b(3.1,.05,.04,'#cfd3d8',5,.55,3.68);b(3.1,.05,.04,'#cfd3d8',5,.3,3.68);
   [3.5,4.0,6.0,6.5].forEach(x=>pstool(b,cl,x,4.2,'#c8383a'));
   /* on the counter: pie case (glass box with pies), shake mixer, napkins, coffee pot, menu */
   b(.8,.05,.5,'#cfd3d8',4.2,1.09,3.2);b(.76,.4,.46,'#cfe6f2',4.2,1.32,3.2);b(.82,.04,.52,'#cfd3d8',4.2,1.54,3.2);[1.17,1.4].forEach(y=>b(.7,.02,.4,'#cfd3d8',4.2,y,3.2));
   [[3.95,'#c9783a'],[4.2,'#e8c070'],[4.45,'#a8342c']].forEach(q=>{b(.2,.07,.2,q[1],q[0],1.2,3.25);b(.2,.07,.2,'#e8e4da',q[0],1.44,3.25)});
   b(.28,.5,.2,'#cfd3d8',6.2,1.28,3.0);b(.08,.18,.08,'#3a3a3e',6.2,1.62,3.0);b(.2,.12,.2,'#c8383a',6.2,1.1,3.28);b(.2,.22,.2,'#e8e4da',6.55,1.2,3.0);b(.16,.2,.16,'#cfd3d8',5.6,1.17,3.3);b(.12,.04,.06,'#3a3a3e',5.6,1.28,3.3);
   b(.1,.16,.14,'#cfd3d8',5.2,1.14,3.3);b(.14,.02,.2,'#e8e4da',5.0,1.07,3.4);b(.2,.3,.02,'#fff4e0',5.2,1.25,3.2);
   /* back wall: chrome shelves with cups and plates, menu boards, neon clock */
   b(3.0,.9,.05,'#cfd3d8',5,1.2,.03);b(2.9,.82,.02,'#2c8a82',5,1.2,.06);for(const y of [.95,1.35]){b(2.9,.04,.3,'#cfd3d8',5,y,.18)}
   for(let k=0;k<8;k++){b(.2,.14,.2,k%2?'#e8e4da':'#c8383a',3.8+k*.34,1.04,.2);b(.2,.12,.2,k%2?'#c8383a':'#e8e4da',3.8+k*.34,1.43,.2)}
   b(.9,.9,.04,'#1a1a1e',2.0,1.9,.03);b(.8,.8,.02,'#fff4e0',2.0,1.9,.06);for(let k=0;k<5;k++){b(.5,.04,.01,'#2a2a2e',1.95,2.2-k*.15,.075);b(.1,.04,.01,'#c8383a',2.3,2.2-k*.15,.075)}
   b(.9,.9,.04,'#1a1a1e',8.0,1.9,.03);b(.8,.8,.02,'#fff4e0',8.0,1.9,.06);for(let k=0;k<5;k++){b(.5,.04,.01,'#2a2a2e',7.95,2.2-k*.15,.075);b(.1,.04,.01,'#c8383a',8.3,2.2-k*.15,.075)}
   b(.5,.5,.05,'#cfd3d8',6.8,2.3,.03);b(.4,.4,.02,'*ffe9b0',6.8,2.3,.06);b(.03,.15,.01,'#222',6.8,2.34,.075);b(.1,.03,.01,'#222',6.85,2.3,.075);
   b(3.0,.9,.7,'#3a3a3e',2.0,.45,.6);b(3.0,.05,.74,'#cfd3d8',2.0,.92,.62);b(.4,.3,.4,'#b9bec6',3.0,1.08,.6);cl(.5,.25,3.5,.95);
   /* jukebox (back right): rounded top, glowing front */
   b(1.0,1.5,.55,'#a82a2e',9.0,.75,.6);b(.9,.2,.5,'#a82a2e',9.0,1.6,.6);b(.7,.2,.4,'#a82a2e',9.0,1.78,.6);b(.8,.7,.03,'*ffcf70',9.0,1.05,.9);b(.7,.5,.03,'*ff7a50',9.0,1.1,.915);b(.56,.18,.03,'#2a2a2e',9.0,1.55,.9);b(.9,.08,.04,'#cfd3d8',9.0,.4,.9);b(.04,1.4,.06,'*7fe0ff',8.55,.85,.9);b(.04,1.4,.06,'*7fe0ff',9.45,.85,.9);cl(8.45,.3,9.55,1.0);
   /* booths along left wall (red vinyl, white formica table, chrome edge) */
   [[4.8],[6.7]].forEach(q=>{const z=q[0];
    b(.55,.45,1.5,'#8a2024',.38,.22,z);b(.2,.6,1.5,'#a82a2e',.15,.75,z);b(.5,.05,1.5,'#c8383a',.4,.5,z);
    b(.9,.07,.9,'#e8e4da',1.45,.78,z);b(.96,.03,.96,'#cfd3d8',1.45,.76,z);b(.12,.74,.12,'#3a3a3e',1.45,.37,z);
    b(.55,.45,1.5,'#8a2024',2.55,.22,z);b(.5,.05,1.5,'#c8383a',2.5,.5,z);b(.2,.8,1.5,'#a82a2e',2.78,.75,z);b(.2,.05,1.5,'#cfd3d8',2.78,1.16,z);
    b(.1,.14,.08,'#cfd3d8',1.4,.88,z-.2);b(.1,.14,.08,'#c8383a',1.5,.88,z);b(.08,.1,.05,'#e8c070',1.45,.86,z+.24);cl(0,z-.8,3.0,z+.8)});
   /* right-hand tables with chairs */
   [[8.1,4.8],[8.1,6.7]].forEach(q=>{ctab(b,cl,q[0],q[1],.9,.9,'#e8e4da');b(.9,.03,.9,'#cfd3d8',q[0],.76,q[1]);b(.12,.12,.1,'#c8383a',q[0],.88,q[1]);ixChair(b,q[0]-.3,q[1]+.7,'#c8383a',1);ixChair(b,q[0]+.3,q[1]-.7,'#c8383a',0);cl(q[0]-.5,q[1]+.5,q[0]-.1,q[1]+.95);cl(q[0]+.1,q[1]-.95,q[0]+.5,q[1]-.5)});
   /* neon "OPEN" and coffee sign on left wall; plant */
   b(.05,.5,1.2,'#222',.04,2.0,2.2);b(.03,.4,1.1,'*ff5a7a',.07,2.0,2.2);b(.03,.04,.9,'*7fe0ff',.08,1.82,2.2);
   ixPlant(b,cl,9.4,7.5,.8,'#c8383a');b(2.0,.012,.6,'#c8383a',5,.012,7.45);
  }});

 /* ================= Tacos: a street-style taqueria =================
    Real features: terracotta tile floor and sunny yellow/teal walls; a striped awning over a taco stand counter; strings
    of papel picado flags and chilli ristras; salsa bar with bowls and bottles; a big painted mural; picnic benches with
    bright cloth; cacti in painted pots; a griddle (plancha) with taco stacks behind the counter. */
 R.rooms['Tacos']=()=>({
  fl:['tile','#b86a42','#a45a38'],wl:['plaster','#c9a878','#bb9a6a'],tr:'#3d6e66',wa:'#3d6e66',fw:'#3d6e66',mat:'#d8502a',
  sign:['TACOS','#fff4d0','#d8502a',1.9,.55,2.62,5,{border:'#2c8a82',k:.7}],lights:[[2.4,3.4],[7.6,3.4],[5,6.2,.5]],lc:0xffe6b0,
  build(b,cl,add){
   /* counter with a striped awning */
   ixCounter(b,cl,5,3.2,3,.9,'#2c8a82','#e8d4a8');
   for(let k=0;k<9;k++)b(.34,.06,.5,k%2?'#fff4d0':'#d8502a',3.7+k*.32,2.1,3.0);
   for(let k=0;k<9;k++)b(.34,.14,.04,k%2?'#fff4d0':'#d8502a',3.7+k*.32,2.0,3.28);
   [3.65,6.35].forEach(x=>b(.05,1.0,.05,'#6a4a2e',x,1.55,3.55));b(.05,.5,.05,'#6a4a2e',3.65,1.3,3.1);b(.05,.5,.05,'#6a4a2e',6.35,1.3,3.1);
   /* plates of tacos, lime wedges, salsa jars and a tortilla press on the counter */
   [[4.2,'#f4e4c0'],[4.8,'#d98a3a'],[5.4,'#f4e4c0']].forEach(q=>{b(.4,.03,.3,'#e8e8e8',q[0],1.08,3.4);for(let j=0;j<3;j++){b(.12,.1,.16,'#e8d090',q[0]-.1+j*.1,1.15,3.4);b(.1,.04,.12,'#4a8a3a',q[0]-.1+j*.1,1.2,3.4);b(.04,.04,.06,'#c0392b',q[0]-.1+j*.1,1.22,3.4)}});
   [[6.0,'#c0392b'],[6.3,'#4a8a3a'],[6.15,'#e8a030']].forEach((q,k)=>{b(.16,.2,.16,q[1],q[0],1.17,3.0+k*.1)});b(.4,.08,.4,'#6a6e76',3.9,1.1,3.0);b(.04,.2,.04,'#6a6e76',3.75,1.2,3.0);
   /* back wall: plancha, tortilla stacks, pots, hanging chilli ristras, shelf of hot sauces */
   b(2.4,.95,.7,'#3a3a3e',5,.475,.5);b(2.3,.04,.62,'#6a6e76',5,.97,.5);b(.9,.03,.5,'#2a2a2e',4.4,.99,.5);b(.9,.03,.5,'#4a4a4e',5.6,.99,.5);
   [[4.2,.5],[4.5,.55],[4.6,.4]].forEach(q=>{b(.16,.04,.1,'#c0392b',q[0],1.02,q[1])});b(.12,.18,.12,'#e8e0c8',5.7,1.1,.4);b(.24,.2,.22,'#6a6e76',6.1,1.1,.6);b(.3,.3,.04,'#fff4d0',5,1.5,.04);
   for(const y of [1.5,1.95])b(2.6,.05,.28,'#8a5a36',5,y,.16);
   for(let k=0;k<9;k++)bottle(b,3.8+k*.3,1.52,.15,['#c0392b','#4a8a3a','#e8a030'][k%3],.3);for(let k=0;k<7;k++){b(.18,.2,.18,'#d8502a',3.9+k*.35,2.07,.18);b(.1,.04,.1,'#e8d4a8',3.9+k*.35,2.19,.18)}
   [[3.0],[7.0]].forEach(q=>{const x=q[0];b(.04,.1,.04,'#6a4a2e',x,2.7,.05);for(let k=0;k<7;k++){b(.12,.14,.1,'#c0392b',x-.03+(k%2)*.05,2.55-k*.17,.06);}b(.14,.1,.1,'#4a8a3a',x,2.76,.06)});
   /* mural on the back wall left and right of the sign */
   const mural=(w)=>add(H.pic(w,1.5,40,44,(g,pw,ph)=>{H.grad(g,0,0,pw,ph,'#2c8a82','#e8b238',12);g.fillStyle='#e8d4a8';g.beginPath();g.arc(30,10,5,0,7);g.fill();g.fillStyle='#d8502a';g.fillRect(0,26,pw,18);g.fillStyle='#3a8a3a';g.fillRect(6,12,4,20);g.fillRect(2,16,4,3);g.fillRect(10,19,4,3);g.fillStyle='#c0392b';g.fillRect(18,22,8,10);g.fillStyle='#4a2a1a';g.fillRect(19,18,6,4);g.fillStyle='#e8d4a8';g.fillRect(20,19,4,2)}));
   add(mural(1.6),1.7,1.8,.05);add(mural(1.6),8.3,1.8,.05);b(1.7,.06,.05,'#2c8a82',1.7,1.07,.04);b(1.7,.06,.05,'#2c8a82',8.3,1.07,.04);
   /* papel picado banner: coloured flag strips on a line across the back top */
   for(let k=0;k<22;k++)b(.2,.24,.02,['#d8502a','#2c8a82','#e8b238','#c0508a','#4a8a3a'][k%5],.5+k*.43,2.85-(k%2)*.05,.08);b(9.8,.02,.02,'#6a4a2e',5,2.97,.08);
   /* picnic benches (bright cloth tops) */
   [[2.0,5.0],[8.0,5.0],[8.0,7.0]].forEach(q=>{b(1.5,.07,.8,'#d8502a',q[0],.78,q[1]);b(1.5,.012,.1,'#fff4d0',q[0],.82,q[1]);b(.1,.76,.1,'#6a4a2e',q[0]-.6,.38,q[1]);b(.1,.76,.1,'#6a4a2e',q[0]+.6,.38,q[1]);b(1.5,.08,.3,'#8a5a36',q[0],.4,q[1]+.65);b(1.5,.08,.3,'#8a5a36',q[0],.4,q[1]-.65);b(.12,.12,.12,'#c0392b',q[0]-.3,.88,q[1]);b(.16,.1,.16,'#e8e8e8',q[0]+.2,.86,q[1]);b(.1,.04,.1,'#4a8a3a',q[0]+.2,.92,q[1]);cl(q[0]-.75,q[1]-.8,q[0]+.75,q[1]+.85)});
   b(.9,.06,.7,'#2c8a82',2.0,.4,6.9);b(.12,.4,.7,'#6a4a2e',1.6,.2,6.9);cl(1.5,6.5,2.5,7.3);
   /* cacti in painted pots + tiles rug */
   const cactus=(x,z,s,pot)=>{b(.5*s,.4*s,.5*s,pot,x,.2*s,z);b(.5*s,.5*s,.5*s,'#3a8a4a',x,.65*s,z);b(.3*s,.9*s,.3*s,'#3a8a4a',x,1.2*s,z);b(.14*s,.45*s,.14*s,'#4aa35a',x-.28*s,.95*s,z);b(.14*s,.2*s,.14*s,'#3a8a4a',x-.2*s,.75*s,z);b(.14*s,.4*s,.14*s,'#4aa35a',x+.25*s,1.15*s,z);cl(x-.28*s,z-.28*s,x+.28*s,z+.28*s)};
   cactus(.6,3.0,1,'#d8502a');cactus(9.4,3.0,.9,'#2c8a82');cactus(.6,7.4,.8,'#e8b238');
   /* salsa bar by the left wall */
   b(.5,.9,2.2,'#8a5a36',.35,.45,3.9);b(.6,.05,2.3,'#e8d4a8',.4,.92,3.9);for(let k=0;k<4;k++){b(.22,.1,.22,'#fff4d0',.4,.99,3.1+k*.5);b(.16,.02,.16,['#c0392b','#4a8a3a','#e8a030','#8a2a2a'][k],.4,1.05,3.1+k*.5)}cl(0,2.7,.7,5.1);
   add(H.picL(1.6,1.3,48,40,(g,pw,ph)=>{H.grad(g,0,0,pw,ph,'#d8502a','#e8b238',12);g.fillStyle='#2c8a82';g.fillRect(0,28,pw,12);g.fillStyle='#fff4d0';g.beginPath();g.arc(24,16,7,0,7);g.fill();g.fillStyle='#3a8a3a';g.fillRect(34,10,4,22);g.fillRect(30,16,4,3);g.fillRect(38,13,4,3);g.fillStyle='#c0392b';g.fillRect(8,22,10,8)}),.07,1.9,6.2);b(.04,1.5,1.7,'#2c8a82',.03,1.9,6.2);
   for(let k=0;k<6;k++)b(.1,.16,.1,'#c0392b',.1,2.4-k*.2,7.5);
   b(2.0,.012,.6,'#d8502a',5,.012,7.45);
  }});

 /* ================= Sushi: a conveyor-belt sushi bar =================
    Real features: pale ash wood floor and cream plaster walls with dark beams; a belt (kaiten) running the length of the
    counter with colour-coded plates; a sushi chef's glass fish case; sake bottles and tea cups on a shelf; paper
    lanterns and noren; low tatami booth with a table and cushions; a big painted wave picture; bamboo. */
 R.rooms['Sushi']=()=>({
  fl:['plank','#c8a878','#a88860'],wl:['plaster','#ece0c4','#ddd0b0'],tr:'#2c2018',wa:'#3a2a20',fw:'#3a2a20',mat:'#1c2a4a',
  sign:['SUSHI','#f4e4c0','#1c1c26',1.9,.55,2.6,5,{border:'#a8342c',k:.7}],lights:[[2.4,3.4],[7.6,3.4],[5,6.2,.5]],lc:0xfff0d8,
  build(b,cl,add){
   /* the kaiten bar: dark counter, belt with plates, glass case front */
   ixCounter(b,cl,5,3.2,3,.9,'#2c2018','#c8a878');b(2.9,.03,.5,'#1c1c20',5,1.07,3.2);b(2.9,.02,.04,'#8a8e96',5,1.085,2.95);b(2.9,.02,.04,'#8a8e96',5,1.085,3.45);
   const PC=['#c0392b','#2c5aa8','#e8b238','#2a2a2e','#e8e4da','#3a8a5a'];
   for(let k=0;k<8;k++){const x=3.75+k*.35,c=PC[k%6];b(.28,.03,.28,c,x,1.1,3.2);b(.14,.06,.2,'#f4f0e0',x,1.15,3.2);b(.15,.04,.1,[ '#e8604a','#f0a060','#e8e0c0','#3a7a4a'][k%4],x,1.2,3.2)}
   b(3.0,.5,.03,'#cfe6f2',5,.55,3.68);b(3.0,.04,.05,'#8a8e96',5,.3,3.69);
   [3.35,3.85,6.15,6.65].forEach(x=>pstool(b,cl,x,4.2,'#1c2a4a'));
   b(.14,.12,.14,'#6a4a2e',4.2,1.17,2.95);b(.14,.12,.14,'#6a4a2e',5.8,1.17,2.95);b(.3,.2,.02,'#e8e4da',5,1.17,2.93);
   /* back wall: noren, sake shelf, tea cups, a rice cooker, knife block */
   [[3.5],[6.5]].forEach(q=>{b(.8,.7,.03,'#1c2a4a',q[0],1.9,.06);b(.8,.05,.03,'#f4e4c0',q[0],1.55,.07);b(.3,.3,.01,'#f4e4c0',q[0],1.95,.085);b(.1,.1,.01,'#a8342c',q[0],1.95,.09)});
   b(3.0,.05,.34,'#5a4030',5,1.0,.2);b(3.0,.05,.34,'#5a4030',5,1.45,.2);
   for(let k=0;k<9;k++)bottle(b,3.7+k*.3,1.47,.2,['#e8e4da','#7a9ab0','#a87a4a'][k%3],.34);for(let k=0;k<8;k++)b(.12,.1,.12,k%2?'#e8e4da':'#1c2a4a',3.8+k*.34,1.07,.2);
   b(.4,.4,.4,'#e8e4da',3.4,1.22,.55);b(.2,.08,.2,'#6a6e76',3.4,1.46,.55);b(.5,.04,.5,'#2c2018',6.6,1.0,.5);b(.03,.04,.3,'#cfd3d8',6.5,1.03,.5);b(.03,.04,.3,'#cfd3d8',6.6,1.03,.5);b(3.4,.9,.7,'#2c2018',5,.45,.55);b(3.5,.06,.74,'#c8a878',5,.93,.57);cl(3.2,.2,6.8,.95);
   /* glass fish case on the chef side: a lit ice case at the counter's right */
   b(1.2,.5,.6,'#cfe6f2',8.3,.5,1.1);b(1.2,.1,.6,'#8a8e96',8.3,.2,1.1);b(1.1,.04,.5,'#e8f0f4',8.3,.7,1.1);[[7.9,'#e8604a'],[8.2,'#f0a060'],[8.5,'#e8e0c0'],[8.8,'#c8402e']].forEach(q=>{b(.26,.08,.4,q[1],q[0],.77,1.1)});b(1.3,.05,.7,'#8a8e96',8.3,.78,1.1);cl(7.6,.7,9.0,1.5);
   
   /* the big wave picture on the back wall (right) */
   add(H.pic(1.8,1.2,72,48,(g,w,h)=>{g.fillStyle='#ece0c4';g.fillRect(0,0,w,h);g.fillStyle='#e8c0a0';g.beginPath();g.arc(50,16,9,0,7);g.fill();for(let r=0;r<4;r++){g.fillStyle=['#1c3a6a','#2a5090','#4a78b8','#8ab0d8'][r];g.fillRect(0,26+r*5,w,6)}
    g.fillStyle='#1c3a6a';g.fillRect(8,10,6,20);g.fillRect(14,6,8,10);g.fillRect(22,4,6,4);g.fillStyle='#f4f0e0';g.fillRect(24,8,4,2);g.fillRect(18,10,4,2);g.fillRect(12,14,3,2);g.fillStyle='#1c3a6a';g.fillRect(0,46,w,2)}),8.4,2.15,.06);b(1.9,1.3,.04,'#2c2018',8.4,2.15,.03);
   /* left wall: low tatami booth with floor cushions and a low table + shoji screens */
   b(2.2,.12,2.4,'#c8b878',1.2,.07,5.4);b(2.0,.02,2.2,'#a89a60',1.2,.14,5.4);for(let k=0;k<4;k++)b(.02,.03,2.2,'#6a5a30',.5+k*.5,.16,5.4);
   b(.8,.28,1.2,'#5a4030',1.4,.28,5.4);b(.9,.05,1.3,'#8a5a36',1.4,.45,5.4);b(.18,.06,.18,'#e8e4da',1.3,.5,5.0);b(.18,.06,.18,'#1c2a4a',1.5,.5,5.9);b(.3,.04,.2,'#c0392b',1.4,.49,5.5);
   [[.55,4.7],[.55,6.2]].forEach(q=>{b(.5,.1,.5,'#1c2a4a',q[0]+1.7,.2,q[1]);b(.5,.1,.5,'#a8342c',q[0]+.05,.2,q[1]+.0)});b(.4,.1,.4,'#1c2a4a',2.35,.2,5.4);cl(0,4.2,2.3,6.6);
   [[3.0,2.0],[5.0,2.0],[7.0,2.0]].forEach(()=>{});
   [[.02,1.2,.9],[.02,1.2,2.0]].forEach(q=>{});
   for(let k=0;k<2;k++){const z=3.3+k*1.0;b(.06,1.5,.94,'#6a4a2e',.04,1.0,z);b(.02,1.4,.84,'#f4ecd0',.08,1.0,z);b(.025,1.4,.04,'#6a4a2e',.09,1.0,z);b(.025,.04,.84,'#6a4a2e',.09,1.0,z)}
   b(.06,.06,1.9,'#6a4a2e',.04,1.8,6.0);for(let k=0;k<4;k++)b(.04,.4,.3,['#1c2a4a','#a8342c'][k%2],.06,1.55,5.2+k*.4);
   /* paper lanterns that glow, hung on posts at the bar ends */
   [[2.5,2.9],[7.5,2.9]].forEach(q=>{b(.04,.5,.04,'#222',q[0],2.55,q[1]);b(.34,.4,.34,'*ffe6b0',q[0],2.15,q[1]);b(.4,.04,.4,'#222',q[0],2.38,q[1]);b(.4,.04,.4,'#222',q[0],1.93,q[1]);b(.16,.2,.01,'*d8302a',q[0],2.15,q[1]+.18)});
   /* bamboo in tall pots + mat + a small right-hand table with stools */
   [[9.35,3.2],[9.35,6.6]].forEach(q=>{b(.5,.5,.5,'#2c2018',q[0],.25,q[1]);for(let k=0;k<3;k++)b(.09,1.2+k*.25,.09,['#5a9a4a','#6aaa5a','#4a8a3a'][k],q[0]-.12+k*.12,.5+(1.2+k*.25)/2,q[1]);for(let k=0;k<3;k++)b(.2,.05,.1,'#5a9a4a',q[0]-.1+k*.1,.9+k*.25,q[1]);cl(q[0]-.3,q[1]-.3,q[0]+.3,q[1]+.3)});
   b(1.0,.07,.8,'#5a4030',8.1,.78,5.4);b(.9,.03,.7,'#c8a878',8.1,.82,5.4);b(.1,.76,.1,'#2c2018',8.1,.38,5.4);cl(7.6,5.0,8.6,5.8);b(.22,.1,.22,'#e8e4da',8.0,.87,5.4);b(.1,.06,.1,'#1c2a4a',8.3,.87,5.5);
   H.stool(b,7.2,5.4,'#1c2a4a');H.stool(b,9.0,5.4,'#1c2a4a');H.stool(b,8.1,6.2,'#a8342c');cl(7.0,5.2,7.4,5.6);cl(8.8,5.2,9.2,5.6);cl(7.9,6.0,8.3,6.4);
   b(2.0,.012,.6,'#1c2a4a',5,.012,7.45);
  }});
})();
