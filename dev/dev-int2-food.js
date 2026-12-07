/* WaveFern interiors v2, food rooms. Only on /dev/ (FW_DEV); registers into FW_INT2 (dev/dev-interiors-v2.js). */
(function(){const R=window.FW_INT2;if(!R)return;const H=R.h;
 /* ---- local helpers (room coordinates; fronts face +z, left-wall items face +x) ---- */
 const row=(b,x0,y,z,n,dx,w,h,d,cols)=>{for(let k=0;k<n;k++)b(w,h,d,cols[k%cols.length],x0+k*dx,y+h/2,z)};
 /* a wall shelf unit on the back wall: x centre, width, shelf heights, item colours per shelf, optional item size */
 const wallShelf=(b,cl,x,w,ys,cols,o)=>{o=o||{};const wd=o.wood||'#8a6a48',dp=o.dp||.34,top=ys[ys.length-1]+.3;
  b(w,top,.04,ixShade(wd,.8),x,top/2,.02);b(.06,top,dp,wd,x-w/2,top/2,dp/2);b(.06,top,dp,wd,x+w/2,top/2,dp/2);
  ys.forEach((y,k)=>{b(w,.04,dp,wd,x,y,dp/2);const c=cols[k%cols.length],n=Math.floor((w-.2)/(o.dx||.2));row(b,x-(n-1)*(o.dx||.2)/2,y+.02,dp*.6,n,o.dx||.2,o.iw||.15,(o.ih||.22)+((k*7+3)%3)*.04,o.id||.15,c)});
  cl(x-w/2,0,x+w/2,dp)};
 /* small round-looking bistro table (square top) with a pedestal */
 const bt=(b,cl,x,z,top,leg,s)=>{s=s||.8;b(s,.05,s,top,x,.78,z);b(s+.06,.03,s+.06,ixShade(top,.8),x,.755,z);b(.08,.72,.08,leg,x,.37,z);b(.5,.04,.5,leg,x,.03,z);cl(x-s/2,z-s/2,x+s/2,z+s/2)};
 const cup=(b,x,y,z,c,s)=>{s=s||1;b(.09*s,.09*s,.09*s,c||'#f4f1ea',x,y+.045*s,z);b(.07*s,.005,.07*s,'#4a2e1c',x,y+.09*s,z)};
 const menu=(w,h,pw,ph,bg,fg,ac,title,lines)=>H.pic(w,h,pw,ph,(g,W,Hh)=>{g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.fillStyle=ac;g.fillRect(0,0,W,2);g.fillRect(0,Hh-2,W,2);g.fillStyle=fg;g.font='bold 11px sans-serif';g.textAlign='center';g.fillText(title,W/2,15);
  g.font='8px sans-serif';g.textAlign='left';lines.forEach((l,k)=>{g.fillStyle=k%2?fg:ac;g.fillText(l[0],6,26+k*10);g.textAlign='right';g.fillText(l[1],W-6,26+k*10);g.textAlign='left'})});
 const frame=(b,x,y,z,w,h,c)=>{b(w+.12,h+.12,.05,c,x,y,z);};
 const glass=(b,x,y,z,w,h,d,c)=>{/* frame of a glass case: posts and top rim */b(.03,h,.03,c,x-w/2,y+h/2,z+d/2);b(.03,h,.03,c,x+w/2,y+h/2,z+d/2);b(w,.03,.03,c,x,y+h,z+d/2);b(w,.03,d,c,x,y+h,z)};

 /* ================= City Cafe: specialty coffee bar =================
    Real features: 1) espresso machine + grinder on the bar with a back bar of cups; 2) chalkboard menu; 3) glass pastry case in
    the counter; 4) banquette seating along the wall with small tables; 5) shelves of retail beans and brewing gear; 6) exposed brick, dark wood. */
 R.rooms['City Cafe']=()=>({
  fl:['plank','#6a4a32','#4a3222'],wl:['brick','#8a4a38','#5a3a30'],tr:'#2a2220',wa:'#2f4a42',fw:'#2f3a38',mat:'#3a2f28',
  sign:['CITY CAFE','#f2e2c0','#24342f',2.6,.5,2.62,5,{border:'#c9a227',k:.6}],lights:[[2.4,4],[7.6,4.5],[5,2,.5]],lc:0xffe2b8,
  build(b,cl,add){
   /* bar: green tiled front, stone top */
   ixCounter(b,cl,5,3.2,3.0,.9,'#2f4a42','#c9c2b4');for(let k=0;k<12;k++){b(.2,.5,.01,k%2?'#3a5a50':'#2a423a',3.65+k*.24,.5,3.655)}
   /* pastry case on the bar (right) */
   b(1.0,.1,.55,'#e8e4dc',5.85,1.12,3.2);glass(b,5.85,1.17,3.2,1.0,.34,.55,'#9aa6ae');
   row(b,5.5,1.17,3.35,3,.35,.26,.07,.2,['#d9a05a','#e6c27a','#b0623a']);row(b,5.5,1.24,3.35,3,.35,.2,.06,.15,['#f2d8d0','#b0623a','#f0e0a0']);
   /* espresso machine, grinder, cups, till */
   b(.9,.46,.42,'#b8bcc2',4.2,1.28,3.0);b(.9,.1,.44,'#2a2c30',4.2,1.56,3.0);b(.7,.04,.2,'#2a2c30',4.2,1.04,3.34);[3.95,4.2,4.45].forEach(x=>{b(.1,.08,.1,'#2a2c30',x,1.2,3.28);cup(b,x,1.06,3.38,'#f4f1ea')});b(.1,.1,.02,'*ffd98a',4.2,1.45,3.22);
   b(.22,.42,.22,'#2a2c30',3.75,1.23,3.0);b(.2,.18,.2,'#8a5a36',3.75,1.54,3.0);b(.16,.03,.16,'#4a2e1c',3.75,1.65,3.0);
   b(.3,.2,.26,'#3a3d42',4.85,1.12,3.1);b(.24,.005,.14,'*7ff0b0',4.85,1.225,3.12);
   /* back bar under the sign with cup rows, plus a lit shelf */
   b(2.4,.9,.5,'#3a2f28',5,.45,.25);b(2.5,.06,.54,'#c9c2b4',5,.93,.25);row(b,4.1,.96,.3,8,.25,.1,.1,.1,['#f4f1ea','#e0b04a','#4a7a6a']);b(.5,.4,.36,'#b8bcc2',5.9,1.16,.25);b(.46,.05,.3,'#2a2c30',5.9,1.38,.25);
   b(2.4,.05,.3,'#6a4a32',5,1.9,.15);row(b,4.0,1.92,.15,7,.28,.18,.26,.12,['#e8d8b0','#b88a5a','#d8d0c0']);cl(3.7,0,6.3,.5);
   /* chalkboard menu on the back wall, left */
   b(2.1,1.36,.05,'#5a3a22',2.0,1.65,.03);add(menu(1.94,1.2,128,72,'#262a28','#e8e4d8','#e8c070','TODAY',[['Espresso','2.5'],['Flat white','3.2'],['Latte','3.4'],['Cold brew','3.6'],['Cake slice','3.8'],['Toastie','5.5']]),2.0,1.65,.065);
   cl(.9,0,3.1,.15);
   /* retail shelves right: coffee bags, jars, brewers */
   wallShelf(b,cl,8.0,2.6,[.5,1.0,1.5,2.0],[['#c8a070','#3a3f5a','#7a4a36','#d8d0c0','#4a6a50'],['#e8e4d8','#c0463a','#e8e4d8','#d8a850'],['#b8bcc2','#2a2c30','#b8bcc2','#8a5a36','#e8e4d8'],['#d8a850','#4a6a50','#c8a070']],{iw:.17,ih:.28,id:.14,dx:.24});
   b(.4,.03,.4,'#e8e4d8',9.2,1.6,.2);
   /* banquette along the left wall with two tables */
   b(.6,.42,3.4,'#7a3a2e',.32,.21,5.75);b(.62,.06,3.4,'#8a463a',.33,.45,5.75);b(.16,.6,3.4,'#6a2e26',.1,.78,5.75);for(let k=0;k<4;k++)b(.02,.5,.02,'#5a241e',.19,.78,4.4+k*.9);cl(0,4,.65,7.5);
   [[1.7,4.9],[1.7,6.6]].forEach(q=>{bt(b,cl,q[0],q[1],'#c9b090','#2a2a2a');cup(b,q[0]-.1,.805,q[1]+.1,'#f4f1ea');cup(b,q[0]+.15,.805,q[1]-.1,'#e0b04a');ixChair(b,q[0]+.9,q[1],'#4a5a52',1);cl(q[0]+.65,q[1]-.25,q[0]+1.15,q[1]+.25)});
   ixFrame(b,.06,1.9,5.0,.8,.6,'#2a2220',['#e0a060','#c0463a','#f2e2c0'],1);ixFrame(b,.06,1.9,6.5,.8,.6,'#2a2220',['#4a7a6a','#e0b04a','#f2e2c0'],1);
   ixLampW(b,.0,2.25,4.2,'*ffd98a',1);ixLampW(b,.0,2.25,7.0,'*ffd98a',1);
   /* right side seating, plants, rug */
   H.rug(b,8.4,6.0,3.0,2.4,'#7a4a3a','#5a3a2e');[[8.0,5.2],[8.2,7.0]].forEach(q=>{bt(b,cl,q[0],q[1],'#c9b090','#2a2a2a',.7);cup(b,q[0],.805,q[1],'#f4f1ea');ixChair(b,q[0]+.7,q[1],'#c9a227',1);ixChair(b,q[0]-.7,q[1],'#4a5a52',0);cl(q[0]-.95,q[1]-.25,q[0]-.45,q[1]+.25);cl(q[0]+.45,q[1]-.25,q[0]+.95,q[1]+.25)});
   ixPlant(b,cl,9.4,4.3,1.1);ixPlant(b,cl,1.0,7.5,.9);
   /* floor stand: chalk A-board by the door */
   b(.5,.8,.06,'#2a2c2a',6.7,.45,7.4);b(.56,.05,.1,'#8a6a48',6.7,.86,7.4);cl(6.4,7.2,7.0,7.6)}});

 /* ================= Cafe: bright neighbourhood tea room =================
    Real features: 1) pastel tiled floor and sage wainscot; 2) cake stands and a tiered cake display on the counter; 3) mismatched
    armchair/sofa corner with a low table; 4) wall of mugs and teapots on shelves; 5) round tables with chairs and a window; 6) hanging-plant look (wall planters). */
 R.rooms['Cafe']=()=>({
  fl:['tile','#d8cdb0','#bfb394'],wl:['plaster','#b8cdb0','#a8bfa0'],tr:'#f2ede0',wa:'#7a9a82',fw:'#7a9a82',mat:'#8a5a4a',
  sign:['CAFE','#fff6e0','#5f8a6e',2.0,.5,2.6,5,{border:'#f2ede0',k:.62}],lights:[[2.4,3.5],[7.6,4],[5,6.2,.5]],lc:0xfff0d0,
  build(b,cl,add){
   ixCounter(b,cl,5,3.2,2.8,.9,'#e8dcc4','#8a6a48');for(let k=0;k<7;k++)b(.02,.7,.005,'#cbbf9f',3.9+k*.37,.5,3.652);b(2.6,.06,.04,'#7a9a82',5,.88,3.66);
   /* tiered cake stands and domes */
   const stand=(x,c,n)=>{b(.05,.3,.05,'#f2ede0',x,1.2,3.1);b(.42,.03,.42,'#f2ede0',x,1.06,3.1);b(.34,.03,.34,'#f2ede0',x,1.36,3.1);b(.3,.1,.3,c,x,1.13,3.12);b(.3,.04,.3,'#f6e8d0',x,1.2,3.12);b(.22,.08,.22,n,x,1.42,3.1);b(.22,.03,.22,'#f2a0b0',x,1.48,3.1)};
   stand(4.0,'#c8845a','#e8c8d8');stand(4.55,'#e8d8a0','#b0e0c8');
   b(.5,.2,.5,'#f2ede0',6.0,1.1,3.15);b(.4,.18,.4,'#d8b070',6.0,1.29,3.15);b(.1,.04,.1,'#c0463a',6.0,1.4,3.15);
   b(.4,.28,.3,'#b8bcc2',5.2,1.16,3.0);b(.32,.04,.2,'*ffd98a',5.2,1.32,3.12);
   /* shelves of mugs and teapots, tea tins */
   wallShelf(b,cl,2.1,2.6,[.6,1.1,1.6,2.1],[['#f2a0b0','#fff6e0','#7ab0c8','#f2d070'],['#f2ede0','#c8845a','#f2ede0','#7a9a82'],['#d8c8a0','#c0463a','#e8e0d0','#4a6a8a','#d8c8a0'],['#f2d070','#fff6e0','#f2a0b0']],{dx:.22,iw:.16,ih:.2,id:.16});
   wallShelf(b,cl,8.0,2.4,[.6,1.1,1.6],[['#d8c8a0','#a8845a','#c0463a','#7a9a82','#e8e0d0'],['#e8e0d0','#4a6a8a','#d8c8a0','#c8845a'],['#7a9a82','#f2d070','#f2a0b0']],{dx:.24,iw:.18,ih:.26,id:.18});
   /* window on the left wall and wall planters */
   ixWin(b,0,3.0,1.8);b(.28,.3,.9,'#8a5a4a',.17,.98,3.0);for(let k=0;k<5;k++)b(.2,.24,.2,['#4aa463','#5bb874','#2f7a45'][k%3],.2,1.2+(k%2)*.06,2.62+k*.19);
   /* sofa corner on the left with armchair and low table, rug */
   H.rug(b,1.9,5.7,3.3,2.6,'#c8788a','#a85a6a');
   b(.8,.42,2.0,'#d8788a',.5,.21,5.2);b(.2,.5,2.0,'#c8647a',.15,.65,5.2);b(.7,.1,1.9,'#e08a9a',.52,.47,5.2);b(.8,.5,.2,'#c8647a',.5,.3,6.3);cl(0,4.1,.9,6.4);
   b(.9,.45,.9,'#7aa8c0',1.8,.22,7.0);b(.9,.3,.18,'#6a98b0',1.8,.62,7.42);b(.15,.3,.9,'#6a98b0',1.4,.5,7.0);b(.15,.3,.9,'#6a98b0',2.2,.5,7.0);cl(1.3,6.5,2.35,7.6);
   b(.9,.05,.6,'#a8845a',1.9,.42,5.2);b(.06,.4,.06,'#6a4a30',1.55,.2,5.0);b(.06,.4,.06,'#6a4a30',2.25,.2,5.0);b(.06,.4,.06,'#6a4a30',1.55,.2,5.4);b(.06,.4,.06,'#6a4a30',2.25,.2,5.4);cup(b,1.7,.45,5.2,'#f2a0b0');b(.16,.14,.16,'#f2ede0',2.1,.52,5.2);cl(1.4,4.85,2.4,5.55);
   ixFrame(b,.06,2.0,6.8,.9,.7,'#f2ede0',['#f2a0b0','#f2d070','#7ab0c8','#f2ede0'],1);ixLampW(b,0,2.3,5.2,'*ffe2a8',1);
   /* round-ish tables right side with chairs */
   [[7.9,5.0],[8.5,6.9]].forEach((q,k)=>{bt(b,cl,q[0],q[1],'#f2ede0','#7a9a82',.9);b(.2,.03,.2,'#f2a0b0',q[0],.815,q[1]);b(.1,.14,.1,'#f2d070',q[0]+.18,.89,q[1]-.1);ixChair(b,q[0]-.75,q[1],'#c8845a',0);ixChair(b,q[0],q[1]+.7,'#7aa8c0',1);cl(q[0]-1,q[1]-.25,q[0]-.5,q[1]+.25);cl(q[0]-.25,q[1]+.45,q[0]+.25,q[1]+.95)});
   ixPlant(b,cl,9.4,3.9,1.1,'#c8845a');ixPlant(b,cl,6.7,7.4,.8,'#f2ede0');
   b(.5,.5,.06,'#f2ede0',3.2,.55,7.5);b(.4,.05,.1,'#c8845a',3.2,.82,7.5);cl(2.95,7.3,3.45,7.7)}});

 /* ================= Bakery: artisan bread shop =================
    Real features: 1) tall wooden bread racks with loaves, baguettes and baskets; 2) glass pastry case with croissants and tarts;
    3) brick oven glowing at the back; 4) flour sacks, wooden peels and rolling rack of trays; 5) cream tile wall, warm floor; 6) chalk price board. */
 R.rooms['Bakery']=()=>({
  fl:['tile','#c8a070','#b08a5a'],wl:['plaster','#e8dcc4','#d8c8a8'],tr:'#8a5a36',wa:'#f2ede0',fw:'#8a5a36',mat:'#6a4a30',
  sign:['BAKERY','#fff0d0','#8a4a2a',2.4,.5,2.62,5,{border:'#e8c070',k:.62}],lights:[[2.4,3.5],[7.6,3.5],[5,5.5,.5]],lc:0xffe0b0,
  build(b,cl,add){
   /* wainscot tile band (white subway) */
   for(let k=0;k<20;k++)b(.5,.5,.012,k%2?'#f4efe4':'#ebe4d4',.25+k*.5,.75,.01);
   /* counter: wood front, glass case on top */
   ixCounter(b,cl,5,3.2,3.0,.9,'#a8743c','#e8dcc4');for(let k=0;k<8;k++)b(.02,.8,.005,'#8a5a30',3.7+k*.37,.5,3.652);
   b(2.4,.16,.55,'#f2ede0',5,1.14,3.2);glass(b,5,1.2,3.2,2.4,.4,.55,'#a8b0b6');row(b,4.2,1.22,3.3,4,.52,.34,.08,.22,['#d8a050','#e8c070','#c8803a','#e8b060']);
   row(b,4.3,1.3,3.12,4,.52,.14,.06,.14,['#c8803a','#f0e0b0','#a8603a','#e8c070']);b(.4,.12,.3,'#f2ede0',6.0,1.1,3.0);b(.34,.1,.26,'#d89a6a',6.0,1.21,3.0);
   b(.34,.2,.3,'#3a3d42',3.7,1.12,3.3);b(.28,.005,.16,'*7ff0b0',3.7,1.225,3.32);
   /* bread racks on the back wall (left and right) with baguette bundles */
   wallShelf(b,cl,1.9,2.8,[.5,1.0,1.5,2.0],[['#d8a050','#c8803a','#e8c070','#b0702a'],['#e8c070','#d8a050','#c8803a'],['#c8803a','#e8c070','#b0702a','#d8a050'],['#f0d8a0','#d8a050']],{wood:'#a8743c',dx:.28,iw:.24,ih:.16,id:.2});
   for(let k=0;k<5;k++)b(.07,.9,.07,['#d8a050','#c8803a'][k%2],8.2+k*.1,1.1,.5);b(.55,.05,.4,'#a8743c',8.4,.55,.5);
   wallShelf(b,cl,8.6,1.6,[.5,1.0,1.5,2.0],[['#e8c070','#c8803a'],['#d8a050','#b0702a','#e8c070'],['#f0d8a0','#d8a050'],['#c8803a']],{wood:'#a8743c',dx:.3,iw:.26,ih:.14,id:.22});
   /* brick oven with a glowing mouth, back wall centre-left sits behind keeper area? keep it at far left of the sign */
   b(1.3,1.4,.5,'#8a4a38',5,.7,.25);b(1.4,.12,.56,'#5a3a30',5,1.45,.28);b(.8,.5,.06,'*ff8a3a',5,.7,.52);b(.9,.08,.08,'#3a2a22',5,.98,.53);b(.9,.08,.08,'#3a2a22',5,.42,.53);b(.08,.6,.08,'#3a2a22',4.5,.7,.53);b(.08,.6,.08,'#3a2a22',5.5,.7,.53);cl(4.3,0,5.7,.6);
   /* price chalkboard left wall */
   b(.05,1.0,1.7,'#5a3a22',.03,1.75,5.0);add(H.picL(1.6,.9,96,56,(g,w,h)=>{g.fillStyle='#262a28';g.fillRect(0,0,w,h);g.fillStyle='#e8c070';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('FRESH TODAY',w/2,13);g.font='8px sans-serif';g.textAlign='left';[['Sourdough','4.5'],['Baguette','2.2'],['Croissant','2.8'],['Cinnamon bun','3.2'],['Rye loaf','4.8']].forEach((l,k)=>{g.fillStyle=k%2?'#e8e4d8':'#e8c070';g.fillText(l[0],6,26+k*10);g.textAlign='right';g.fillText(l[1],w-6,26+k*10);g.textAlign='left'})}),.07,1.75,5.0);
   /* rolling tray rack and flour sacks, left */
   b(.8,1.5,.5,'#b8bcc2',.7,.75,6.4);for(let k=0;k<5;k++){b(.76,.03,.46,'#7a7a7a',.7,.3+k*.28,6.4);row(b,.42,.33+k*.28,6.5,3,.28,.22,.1,.2,['#d8a050','#c8803a','#e8c070'])}cl(.3,6.1,1.1,6.7);
   b(.6,.55,.4,'#e8e0cc',.5,.28,7.4);b(.12,.2,.02,'#c0463a',.5,.3,7.62);b(.55,.5,.4,'#e0d8c0',1.2,.25,7.45);cl(.15,7.2,1.5,7.7);
   /* display table with baskets, right side */
   H.table(b,cl,8.2,5.2,2.2,1.0,'#a8743c');for(let k=0;k<4;k++){const x=7.5+k*.45;b(.36,.14,.36,'#c8a060',x,1.0,5.2);row(b,x-.08,1.07,5.2,2,.16,.12,.1,.3,['#d8a050','#c8803a'])}
   b(1.9,.04,.1,'#f2ede0',8.2,.96,5.7);ixPlant(b,cl,9.4,3.8,1.0);b(.5,.5,.5,'#a8743c',8.8,.25,7.0);b(.4,.14,.4,'#c8a060',8.8,.57,7.0);row(b,8.65,.64,7.0,2,.16,.12,.14,.3,['#d8a050','#c8803a']);cl(8.5,6.7,9.1,7.3);
   H.table(b,cl,1.9,4.7,1.7,.8,'#a8743c');[[1.4,'#f2ede0'],[1.9,'#e8c070'],[2.4,'#f2ede0']].forEach(q=>{b(.34,.22,.34,q[1],q[0],1.0,4.7);b(.36,.02,.04,'#c0463a',q[0],1.08,4.88)});
   ixLampW(b,0,2.3,3.0,'*ffd98a',1);ixLampW(b,0,2.3,7.0,'*ffd98a',1)}});

 /* ================= Juice bar: smoothie and cold-press bar =================
    Real features: 1) bright citrus palette with wall painted fruit mural; 2) fruit crates and a pyramid of fruit; 3) blenders and
    cold-press machine on the counter; 4) lit drinks fridge; 5) high stools along a bar on the left wall; 6) neon sign and menu board. */
 R.rooms['Juice bar']=()=>({
  fl:['tile','#e8d8b0','#d8c898'],wl:['plaster','#f0d878','#e8c860'],tr:'#fff6e0',wa:'#4aa463',fw:'#4aa463',mat:'#e0603a',
  sign:['JUICE BAR','#fff6e0','#e0603a',2.6,.55,2.62,5,{border:'#fff6e0',k:.62}],lights:[[2.4,3.5],[7.6,4],[5,6,.5]],lc:0xfff4d8,
  build(b,cl,add){
   const FR=['#e0603a','#f2c030','#7ac040','#d83a5a','#f09030','#a0d050'];
   ixCounter(b,cl,5,3.2,3.0,.9,'#4aa463','#f4efe4');for(let k=0;k<6;k++)b(.34,.5,.01,['#3a8f52','#5bb874'][k%2],3.9+k*.44,.5,3.655);
   /* blenders, juicer, fruit bowl, cups with straws */
   [3.9,4.35].forEach((x,k)=>{b(.26,.2,.26,'#2a2c30',x,1.15,3.0);b(.2,.34,.2,['#d83a5a','#7ac040'][k],x,1.42,3.0);b(.22,.04,.22,'#2a2c30',x,1.61,3.0)});
   b(.45,.5,.3,'#c8ccd2',5.1,1.3,3.0);b(.3,.1,.3,'#e8ecf0',5.1,1.6,3.0);b(.12,.12,.12,'#f09030',5.1,1.67,3.0);
   b(.5,.12,.5,'#f4efe4',6.0,1.1,3.2);row(b,5.85,1.16,3.2,3,.15,.14,.14,.14,['#e0603a','#f2c030','#7ac040']);b(.1,.1,.1,'#d83a5a',6.0,1.3,3.2);
   [3.8,4.7].forEach((x,k)=>{b(.1,.2,.1,'#e8f0e8',x+.2,1.14,3.55);b(.012,.1,.012,['#e0603a','#2a6a3c'][k],x+.2,1.3,3.55)});
   /* lit drinks fridge behind the bar on the right, crates with fruit on the left */
   b(1.6,1.8,.5,'#e8ecf0',8.2,.9,.25);b(1.4,1.6,.04,'*bfe8ff',8.2,.92,.5);for(let k=0;k<4;k++){b(1.4,.03,.04,'#c8ccd2',8.2,.35+k*.4,.52);row(b,7.65,.38+k*.4,.54,6,.22,.14,.22,.04,FR)}cl(7.35,0,9.05,.55);
   b(1.4,.12,.55,'#2a6a3c',5,2.0,.2);/* canopy above bar */b(2.6,.05,.3,'#8a6a48',5,1.9,.15);row(b,3.9,1.92,.15,6,.4,.2,.22,.2,FR);
      for(let k=0;k<4;k++){const x=1.0+k*.75;b(.62,.3,.5,'#a8845a',x,.15,.4);b(.64,.03,.52,'#8a6a48',x,.3,.4);row(b,x-.2,.31,.45,3,.2,.17,.17,.17,[FR[k],FR[(k+2)%6],FR[(k+4)%6]])}cl(.5,.1,3.4,.7);
   b(2.4,.05,.3,'#a8845a',2.0,1.4,.15);row(b,1.0,1.42,.15,6,.4,.18,.24,.18,['#e0603a','#f2c030','#7ac040','#d83a5a']);
   /* fruit mural on the left wall (picture) and menu board on back wall */
   add(H.picL(2.6,1.3,128,64,(g,w,h)=>{g.fillStyle='#fff6e0';g.fillRect(0,0,w,h);const f=(x,y,r,c,l)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle=l;g.fillRect(x-1,y-r-3,3,4)};f(20,34,14,'#f09030','#3a8f52');f(52,30,12,'#d83a5a','#3a8f52');f(84,36,15,'#f2c030','#3a8f52');f(110,28,10,'#7ac040','#2a6a3c');g.fillStyle='#e0603a';g.font='bold 11px sans-serif';g.textAlign='center';g.fillText('FRESH PRESSED',w/2,57)}),.07,1.8,3.2);b(.05,1.4,2.7,'#4aa463',.02,1.8,3.2);
   add(menu(1.7,1.1,112,72,'#fff6e0','#2a3a2a','#e0603a','SMOOTHIES',[['Berry blast','4.5'],['Green zing','4.8'],['Mango lassi','4.6'],['Orange press','3.9'],['Ginger shot','2.5']]),2.4,1.8,.04);
   /* high stools along a bar on the left, tables */
   b(.55,.06,2.6,'#8a6a48',.4,1.0,5.5);b(.1,1.0,.1,'#4a3a2a',.2,.5,4.3);b(.1,1.0,.1,'#4a3a2a',.2,.5,6.7);cl(0,4.1,.75,6.9);
   [4.7,5.5,6.3].forEach((z,k)=>{b(.36,.05,.36,FR[k*2%6],1.0,.78,z);b(.06,.7,.06,'#2a2c30',1.0,.37,z);b(.34,.03,.34,'#2a2c30',1.0,.03,z);cl(.8,z-.2,1.2,z+.2);cup(b,.4,1.03,z,'#f09030',.9)});
   [[8.3,5.2],[8.5,6.9]].forEach((q,k)=>{b(.7,.05,.7,'#f4efe4',q[0],.95,q[1]);b(.08,.9,.08,'#2a2c30',q[0],.46,q[1]);b(.45,.04,.45,'#2a2c30',q[0],.03,q[1]);cl(q[0]-.35,q[1]-.35,q[0]+.35,q[1]+.35);cup(b,q[0],.975,q[1],FR[k+3],.9);
    [[-.65,0],[.65,0]].forEach(s=>{b(.36,.05,.36,FR[k*2],q[0]+s[0],.62,q[1]+s[1]);b(.07,.6,.07,'#2a2c30',q[0]+s[0],.3,q[1]+s[1]);cl(q[0]+s[0]-.2,q[1]-.2,q[0]+s[0]+.2,q[1]+.2)})});
   ixPlant(b,cl,9.4,3.9,1.1,'#e0603a');b(.5,.5,.5,'#a8845a',1.3,.25,7.4);row(b,1.1,.52,7.4,3,.2,.17,.17,.17,FR);cl(1.0,7.15,1.6,7.65)}});

 /* ================= Deli: delicatessen =================
    Real features: 1) long glass service case with meats, cheeses and salads on ice; 2) meat slicer and scales on the counter;
    3) hanging salami and cured legs on a rail; 4) shelves of jars, tins and bottles; 5) red-and-cream tile and dark wood; 6) cheese wheels and barrel. */
 R.rooms['Deli']=()=>({
  fl:['tile','#a8a090','#8a4a3a'],wl:['plaster','#e0d4b8','#d0c4a4'],tr:'#4a2e22',wa:'#8a2f2a',fw:'#6a2a24',mat:'#5a2a22',
  sign:['DELI','#f6e8c8','#7a2a24',1.8,.55,2.62,5,{border:'#e8c070',k:.66}],lights:[[2.4,3.5],[7.6,4],[5,6,.5]],lc:0xffe6c0,
  build(b,cl,add){
   for(let k=0;k<20;k++)b(.5,.5,.012,k%2?'#f2ece0':'#e8e0d0',.25+k*.5,.75,.012);
   ixCounter(b,cl,5,3.3,3.2,.9,'#6a2a24','#c0b8a8');for(let k=0;k<9;k++)b(.2,.55,.01,'#7a342c',3.6+k*.35,.5,3.755);
   /* glass service case (top of the counter, stepped) with trays */
   b(2.6,.12,.7,'#e8e4dc',5,1.1,3.2);glass(b,5,1.16,3.2,2.6,.4,.7,'#9aa6ae');const M=['#c0463a','#e8a0a0','#d8b060','#f2e0a0','#8a3a30','#e0c070'];
   row(b,3.85,1.16,3.4,6,.46,.36,.07,.22,M);row(b,3.95,1.23,3.1,5,.5,.28,.07,.2,['#f2e0a0','#e8c070','#f2e0a0','#d8a050','#e8d8a0']);
   b(.3,.3,.3,'#e0c070',3.3,1.16,3.1);b(.3,.25,.3,'#f0dc90',3.3,1.45,3.1);
   b(.5,.1,.5,'#b8bcc2',6.1,1.12,3.3);b(.42,.2,.36,'#c8ccd2',6.1,1.3,3.3);b(.4,.03,.04,'#8a8a8a',6.1,1.42,3.5);b(.12,.2,.36,'#a8a8a8',5.9,1.3,3.3);
   b(.3,.26,.24,'#c8ccd2',6.5,1.15,3.0);b(.3,.04,.2,'#e8e8e8',6.5,1.3,3.05);
   /* hanging cured meats on a rail across the back wall */
   b(3.4,.04,.04,'#3a2a22',2.4,2.35,.2);b(.04,.2,.04,'#3a2a22',.8,2.25,.2);b(.04,.2,.04,'#3a2a22',4.0,2.25,.2);
   [[1.0,'#8a3a30',.55],[1.4,'#a04a3a',.5],[1.8,'#8a3a30',.6],[2.2,'#6a2a24',.5],[2.6,'#a04a3a',.55],[3.0,'#8a3a30',.6],[3.4,'#7a3028',.5]].forEach(q=>{b(.012,.2,.012,'#d8c8a0',q[0],2.25,.2);b(.1,q[2],.1,q[1],q[0],2.2-q[2]/2,.2);b(.08,.04,.08,'#e8dcc0',q[0],2.18-q[2]*.45,.2)});
   b(.2,.5,.3,'#a8624a',3.7,1.7,.2);b(.05,.4,.05,'#e8dcc0',3.7,1.4,.2);
   /* shelves of jars and tins, right of the keeper */
   wallShelf(b,cl,8.0,3.0,[.5,1.0,1.5,2.0],[['#c0463a','#e8c070','#7a9a52','#d8a050','#8a3a30','#f2e0a0'],['#e8c070','#c0463a','#e8e0d0','#7a9a52'],['#7a9a52','#8a3a30','#d8a050','#e8c070','#c0463a'],['#e8e0d0','#d8a050','#c0463a']],{dx:.25,iw:.18,ih:.24,id:.17});
   b(.5,.22,.05,'#f2e8d0',5,1.9,.06);
   /* left wall: wine/oil shelf and cheese wheels table, chalk menu */
   b(.05,1.0,1.9,'#4a2e22',.03,1.75,2.2);add(H.picL(1.8,.9,112,56,(g,w,h)=>{g.fillStyle='#262a28';g.fillRect(0,0,w,h);g.fillStyle='#e8c070';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('SANDWICHES',w/2,13);g.font='8px sans-serif';g.textAlign='left';[['Pastrami rye','7.5'],['Ham and swiss','6.8'],['Turkey club','7.2'],['Veggie melt','6.5'],['Soup of day','4.5']].forEach((l,k)=>{g.fillStyle=k%2?'#e8e4d8':'#e8c070';g.fillText(l[0],6,26+k*10);g.textAlign='right';g.fillText(l[1],w-6,26+k*10);g.textAlign='left'})}),.07,1.75,2.2);
   [1.6,2.2,2.8].forEach((z,k)=>{b(.5,.04,.4,'#6a4a30',.35,.8+k*.0,z)});
   b(.8,.85,2.6,'#6a4a30',.4,.43,4.5);for(let k=0;k<3;k++){b(.5,.2,.5,'#e0c070',.4,.95,3.6+k*.8);b(.4,.2,.4,k==1?'#e8e0d0':'#d89a50',.4,1.15,3.6+k*.8);b(.2,.12,.15,'#f0dc90',.7,.93,3.6+k*.8)}cl(0,3.1,.85,5.85);
   /* wine rack and barrel */
   b(.8,.9,.6,'#3a2a22',.4,.45,6.9);for(let k=0;k<4;k++)for(let j=0;j<3;j++)b(.1,.1,.4,['#3a5a3a','#6a2a30','#e0c070'][(k+j)%3],.2+j*.22,.15+k*.22,7.1);cl(0,6.5,.85,7.3);
   b(.7,.8,.7,'#6a4a30',8.9,.4,4.4);b(.74,.06,.74,'#3a2a22',8.9,.2,4.4);b(.74,.06,.74,'#3a2a22',8.9,.6,4.4);cl(8.5,4.0,9.3,4.8);
   /* stack of crates and a bread basket by the door, plant */
   b(.7,.25,.5,'#a8845a',8.5,.13,6.9);b(.7,.25,.5,'#9a7650',8.5,.38,6.9);row(b,8.25,.5,7.0,3,.25,.2,.22,.2,['#7a9a52','#d8a050','#c0463a']);cl(8.1,6.6,8.9,7.2);
   ixPlant(b,cl,9.4,5.6,.9,'#8a5a36');ixLampW(b,0,2.3,6.0,'*ffd98a',1)}});

 /* ================= Corner shop: convenience store =================
    Real features: 1) two aisles of shelves with packets, tins and bottles; 2) lit drinks fridge; 3) newspaper and magazine rack;
    4) sweets and chocolate display by the till; 5) fruit and veg crates by the door; 6) hanging price signs, lottery and cigarette-free gantry (snacks) behind the till. */
 R.rooms['Corner shop']=()=>({
  fl:['tile','#b8b4a8','#9a968a'],wl:['plaster','#d8d8cc','#c8c8bc'],tr:'#3a4a6a',wa:'#3a4a6a',fw:'#3a4a6a',mat:'#3a4a6a',
  sign:['CORNER SHOP','#ffffff','#2f6a4a',2.9,.5,2.62,5,{border:'#f2c030',k:.6}],lights:[[2.4,3.5],[7.6,4],[5,6,.5]],lc:0xfff4e0,
  build(b,cl,add){
   const P=['#e0463a','#f2c030','#3a7ad0','#4aa463','#f09030','#e8e4d8','#a050c0'];
   ixCounter(b,cl,5,3.2,2.8,.9,'#3a4a6a','#d8d4c8');
   /* till, card reader, sweets display on the bar, lottery box */
   b(.4,.16,.34,'#2a2c30',3.9,1.14,3.0);b(.34,.2,.06,'#2a2c30',3.9,1.28,2.86);b(.26,.12,.01,'*7ff0b0',3.9,1.3,2.9);b(.14,.03,.2,'#e8e4d8',4.4,1.06,3.4);
   b(1.2,.14,.5,'#e8e4d8',5.4,1.1,3.0);row(b,4.9,1.17,3.1,5,.2,.16,.12,.16,P);row(b,4.95,1.29,3.0,4,.22,.14,.1,.14,[P[1],P[0],P[2],P[4]]);b(.6,.1,.5,'#a8845a',6.0,1.12,3.4);row(b,5.82,1.17,3.4,3,.17,.12,.08,.2,['#6a3a22','#e8c070','#c0463a']);
   /* gantry behind the till: snack boxes and cigarette-free tobacco-style cabinet as tea/coffee jars */
   wallShelf(b,cl,5,1.6,[1.2,1.65],[['#e0463a','#f2c030','#3a7ad0','#4aa463'],['#e8e4d8','#a050c0','#f09030']],{wood:'#d8d4c8',dx:.24,iw:.18,ih:.24,id:.16,dp:.3});
   /* left aisle: two shelving runs on the left wall with stock, and a freestanding gondola */
   wallShelf(b,cl,1.8,3.2,[.4,.85,1.3,1.75,2.2],[[P[0],P[1],P[2],P[3],P[4]],[P[5],P[2],P[0],P[6]],[P[1],P[3],P[0],P[5],P[4]],[P[6],P[4],P[2],P[1]],[P[3],P[0],P[5]]],{wood:'#cfcab8',dx:.2,iw:.15,ih:.24,id:.2,dp:.4});
      b(.6,1.5,2.4,'#cfcab8',.35,.75,5.6);[.35,.75,1.15,1.5].forEach((y,k)=>{b(.5,.03,2.3,'#e8e4d8',.4,y,5.6);for(let j=0;j<7;j++)b(.18,.22+(j%3)*.05,.14,P[(j+k*2)%7],.58,y+.14,4.6+j*.32)});cl(0,4.35,.65,6.85);
   /* newspaper rack on the left wall near the door */
   b(.4,1.3,1.2,'#3a4a6a',.2,.65,7.4);for(let k=0;k<4;k++){b(.38,.02,1.15,'#e8e4d8',.22,.4+k*.3,7.4);row(b,.3,.42+k*.3,6.9,5,.22,.04,.24,.18,[P[k],P[k+2],'#e8e4d8'])}cl(0,6.75,.45,8);
   /* right side: lit drinks fridges along the right of the back wall and a freezer chest */
   [7.0,8.4].forEach((x,k)=>{b(1.3,1.9,.55,'#e8ecf0',x,.95,.28);b(1.1,1.7,.04,'*bfe8ff',x,.98,.56);for(let s=0;s<4;s++){b(1.1,.03,.04,'#c8ccd2',x,.4+s*.4,.58);row(b,x-.5,.42+s*.4,.6,6,.19,.13,.24,.04,[P[0],P[2],P[3],P[1],P[4],P[5]].slice(k,k+6).concat(P))}});b(3.0,.07,.1,'#2f6a4a',7.7,1.95,.64);cl(6.3,0,9.1,.6);
   b(1.3,.8,.7,'#e8ecf0',9.2,.4,2.8);b(1.2,.04,.6,'*bfe8ff',9.2,.82,2.8);cl(8.5,2.4,9.9,3.2);
   /* snack gondola right with crisps */
   b(.7,1.4,1.9,'#cfcab8',8.9,.7,5.0);[.3,.7,1.1,1.4].forEach((y,k)=>{b(.62,.03,1.8,'#e8e4d8',8.9,y,5.0);for(let j=0;j<6;j++)b(.12,.26,.2,P[(j+k)%7],9.15,y+.15,4.3+j*.28)});cl(8.5,4.0,9.4,6.0);
   /* fruit and veg crates by the door, price boards */
   [[7.4,7.2,'#e0463a'],[8.1,7.2,'#f2c030'],[8.8,7.2,'#7ac040']].forEach(q=>{b(.6,.35,.5,'#a8845a',q[0],.18,q[1]);b(.5,.1,.4,q[2],q[0],.4,q[1]);b(.3,.12,.3,ixShade(q[2],.9),q[0]+.05,.5,q[1]-.05)});cl(7.0,6.9,9.2,7.5);
   b(.4,.3,.04,'#f2c030',8.1,.7,7.5);ixPlant(b,cl,6.8,5.4,.8);
   /* wall: hanging price and sale boards, clock, poster */
   ixFrame(b,3.0,1.9,.05,.9,.6,'#2a2c30',['#e0463a','#f2c030','#e0463a'],0);ixFrame(b,6.8,2.5,.06,.7,.4,'#2a2c30',['#4aa463','#e8e4d8'],0);ixLampW(b,0,2.45,3.4,'*ffe2a8',1)}});
})();
