/* WaveFern interiors v2, shops rooms. Only on /dev/ (FW_DEV); registers into FW_INT2 (dev/dev-interiors-v2.js).
   Rooms: Music Store, Books, Vinyl, Records, Guitars, Pharmacy, Hardware, Pet Shop. Room is 10 x 8, back wall z 0, left wall x 0. */
(function(){const R=window.FW_INT2;if(!R)return;const H=R.h;
 /* ---------- local helpers ---------- */
 const rn=s=>{let a=s*7919+13;return()=>((a=(a*9301+49297)%233280)/233280)};
 const pk=(L,r)=>L[Math.floor(r()*L.length)];
 /* wall-aware box: w along the wall, d out of the wall (dp = centre distance from the wall), u = position along the wall. side=1 is the left wall */
 const WB=(b,side)=>side?(w,h,d,c,u,y,dp)=>b(d,h,w,c,dp,y,u):(w,h,d,c,u,y,dp)=>b(w,h,d,c,u,y,dp);
 /* a row of book spines on a shelf (spines face the room) */
 const books=(bw,r,u0,u1,y,dp,d,pal)=>{let u=u0;while(u<u1-.06){const w=.04+r()*.07,h=.2+r()*.17;if(u+w>u1)break;if(r()<.07){u+=.1;continue}const c=pk(pal,r);
  bw(w-.006,h,d,c,u+w/2,y+h/2,dp);if(r()<.35)bw(w-.006,.025,d+.004,ixShade(c,1.5),u+w/2,y+h*.72,dp);u+=w}};
 const BP=['#a63d40','#2f5d8a','#d9a441','#3f7a56','#6b4a7a','#c9743a','#e0d8c4','#2a3a4a','#8a2f3a','#4a8a8a','#b8b05a','#d9c9a6'];
 /* acoustic or classical guitar (type ac), electric (el), bass or ukulele (uke) hanging on a wall; bw is a wall box function */
 const guitar=(bw,u,y,c,type,s,dp)=>{s=s||1;dp=dp==null?.1:dp;const el=type=='el'||type=='bass',len=type=='bass'?1.15:type=='uke'?.7:1;
  if(el){bw(.38*s,.34*s,.06,c,u,y,dp);bw(.28*s,.2*s,.06,c,u+.04*s,y+.24*s,dp);bw(.08*s,.2*s,.06,c,u-.12*s,y+.34*s,dp);bw(.18*s,.03,.02,'#15151a',u,y+.04*s,dp+.04);bw(.18*s,.03,.02,'#15151a',u,y+.12*s,dp+.04);bw(.06*s,.06*s,.02,'#d8d8d8',u+.1*s,y-.08*s,dp+.04)}
  else{bw(.42*s,.3*s,.09,c,u,y,dp);bw(.32*s,.22*s,.09,c,u,y+.23*s,dp);bw(.4*s,.03*s,.095,ixShade(c,.6),u,y-.14*s,dp);bw(.14*s,.14*s,.012,'#15100a',u,y+.04*s,dp+.05);bw(.2*s,.03*s,.012,'#2a1a10',u,y-.08*s,dp+.05)}
  const n0=y+.3*s;bw(.065*s,.8*s*len,.05,'#6a4a2a',u,n0+.4*s*len,dp);bw(.05*s,.78*s*len,.012,'#1a120c',u,n0+.4*s*len,dp+.03);
  for(let k=0;k<5;k++)bw(.05*s,.012,.014,'#c8c8c8',u,n0+.12*s+k*.14*s*len,dp+.04);
  const hy=n0+.8*s*len+.1*s;bw(.11*s,.2*s,.045,type=='el'?ixShade(c,.8):'#3a2412',u,hy,dp);[-1,1].forEach(q=>[0,1].forEach(k=>bw(.03,.035,.03,'#d8d8d8',u+q*.07*s,hy-.05*s+k*.08*s,dp)))};
 const potted=(b,cl,x,z,s,pot)=>ixPlant(b,cl,x,z,s||1,pot||'#8a5a36');
 const lampF=(b,cl,x,z,h,sh)=>{b(.3,.05,.3,'#2a2a2a',x,.025,z);b(.04,h,.04,'#2a2a2a',x,h/2,z);b(.34,.28,.34,'*'+(sh||'ffd98a'),x,h+.1,z);cl(x-.17,z-.17,x+.17,z+.17)};
 const rail=(b,u0,u1,y,c,side)=>side?b(.04,.04,u1-u0,c,.2,y,(u0+u1)/2):b(u1-u0,.04,.04,c,(u0+u1)/2,y,.2);

 /* ================= Music Store =================
    Real instrument shops have: a drum riser with a full kit, keyboards on X-stands with a stool, stacked guitar amps, a wall
    of stompbox pedals with lit header, small string instruments hung on slat wall, a sheet-music rack and a counter with
    tuner, pick tin and till. Acoustic foam and neon give the music-room feel. */
 R.rooms['Music Store']=()=>({
  fl:['carpet','#2c3046','#232639'],wl:['plaster','#3a3550','#2e2a44'],tr:'#1b1a24',wa:'#2a2740',fw:'#22202e',mat:'#1b1a24',
  sign:['MUSIC STORE','#ffffff','#1a1420',3,.5,2.72,5,{glow:'#ff4da6',border:'#ff4da6'}],lights:[[2.5,4.2],[7.5,4.2],[5,6.5,.5]],lc:0xffe6f0,
  build(b,cl,add){
   /* counter with till, tuner, pick tin and a small keyboard */
   ixCounter(b,cl,5,3.2,3,.9,'#23232b','#8a5a36');H.laptop(b,5.7,1.07,3.2,'a8d8ff','#2a2c30');
   b(.2,.14,.2,'#c9a227',4.0,1.14,3.35);b(.22,.02,.22,'#e8d9a0',4.0,1.22,3.35);b(.12,.2,.03,'#2a2c30',4.4,1.2,3.1);b(.09,.12,.01,'*7aff9a',4.4,1.22,3.12);
   for(let k=0;k<3;k++)b(.16,.04,.1,['#e84a8a','#2fe68a','#e6b422'][k],4.8+k*.2,1.1,3.45);
   /* foam and neon behind the counter */
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)b(.7,.7,.05,(i+j)%2?'#2d2a46':'#38345a',3.65+i*.9,1.1+j*.8,.05);
   b(3.6,.06,.03,'*ff4da6',5,.5,.03);b(3.6,.06,.03,'*7a4ad9',5,.38,.03);
   /* left back: small string instruments on a slat wall */
   b(2.9,1.7,.05,'#3a2f28',1.75,1.55,.03);for(let k=0;k<7;k++)b(2.9,.025,.06,'#2a211c',1.75,.8+k*.25,.05);
   guitar(WB(b,0),.75,1.0,'#a35b2a','ac',.8);guitar(WB(b,0),1.65,1.05,'#c88a3a','uke',1);guitar(WB(b,0),2.45,1.0,'#7a2f22','ac',.8);
   /* right back: pedal wall, three lit shelves of stompboxes */
   b(2.9,1.7,.05,'#1d1c26',8.25,1.45,.03);b(3.0,.1,.1,'#e8e8ec',8.25,2.38,.07);b(2.8,.02,.04,'*ffd98a',8.25,2.33,.12);
   const r=rn(4);[.78,1.28,1.78].forEach(y=>{b(2.9,.04,.3,'#2a2430',8.25,y,.18);for(let k=0;k<8;k++){const c=pk(['#e84a5f','#4a7fd9','#f2c94c','#2fe68a','#c39bff','#f4f4f4','#ff9f6a'],r);b(.26,.12,.2,c,6.95+k*.34,y+.08,.2);b(.04,.02,.03,'*ff3a3a',6.95+k*.34,y+.15,.3);b(.05,.02,.02,'#eee',6.95+k*.34+.07,y+.12,.31)}});
   b(2.9,.7,.4,'#2a2430',8.25,.4,.22);for(let k=0;k<3;k++){b(.9,.5,.02,'#3a3340',7.35+k*.95,.4,.43);b(.2,.03,.02,'#c9a227',7.35+k*.95,.52,.45)}cl(6.8,0,9.7,.5);
   /* left wall: two amp stacks with a neon wave above */
   const amp=(z,w,h,head)=>{b(.55,h,w,'#17171c',.28,h/2,z);b(.02,h-.16,w-.14,'#4a4038',.565,h/2-.02,z);b(.03,.08,w-.1,'#c9a227',.56,h-.07,z);for(let k=0;k<5;k++)b(.04,.04,.04,'#eee',.58,h-.07,z-w/2+.15+k*(w-.3)/4);b(.03,.03,.03,'*ff3a3a',.58,h-.07,z+w/2-.07);if(head){b(.4,.28,.7,'#1c1c22',.25,h+.14,z);b(.02,.06,.6,'#c9a227',.46,h+.2,z);for(let k=0;k<4;k++)b(.03,.04,.04,'#eee',.47,h+.2,z-.2+k*.13)}cl(0,z-w/2,.56,z+w/2)};
   amp(1.1,.9,.9,1);amp(2.2,.9,.55,0);amp(3.1,.7,.5,0);b(.03,.06,2.3,'*ff4da6',.03,2.62,1.8);b(.03,.06,1.4,'*3ad9ff',.03,2.5,2.3);
   /* left front: a keyboard on an X-stand with a stool, guitars on the wall above */
   b(.5,.07,1.7,'#17171c',1.2,.95,5.7);b(.34,.02,1.6,'#ece8dc',1.32,1.0,5.7);for(let k=0;k<12;k++)if(k%7!=2&&k%7!=6)b(.2,.03,.07,'#111',1.25,1.03,4.96+k*.135);b(.18,.04,1.4,'#2a2c30',.98,1.0,5.7);
   [[1.2,5.05],[1.2,6.35]].forEach(q=>{b(.05,.95,.05,'#555',q[0]+.12,.47,q[1]);b(.05,.95,.05,'#555',q[0]-.12,.47,q[1])});b(.7,.04,.06,'#555',1.2,.4,5.7);cl(.8,4.75,1.6,6.6);H.stool(b,2.2,6.0,'#2a2c30');
   guitar(WB(b,1),3.9,1.45,'#c0392b','el',.85,.1);guitar(WB(b,1),4.5,1.45,'#2a6ab5','el',.85,.1);guitar(WB(b,1),7.1,1.4,'#e6b422','bass',.8,.1);
   /* drum riser at right: kit with kick, toms, snare, hi-hat and cymbals */
   b(3,.14,2.4,'#4a1f2a',8.0,.07,5.7);b(2.8,.02,2.2,'#6a2a38',8.0,.15,5.7);cl(6.5,4.5,9.5,6.9);
   b(.95,.8,.6,'#7a1f2a',8.0,.55,5.2);b(.7,.62,.03,'#ece8dc',8.0,.55,5.52);b(.2,.2,.03,'#7a1f2a',8.0,.55,5.54);b(.15,.04,.15,'#c8ccd2',8.0,.98,5.0);
   [[7.55,'#7a1f2a'],[8.45,'#7a1f2a']].forEach(q=>{b(.46,.3,.4,q[1],q[0],1.17,5.1);b(.38,.03,.34,'#ece8dc',q[0],1.34,5.1)});b(.6,.55,.5,'#7a1f2a',9.1,.45,5.5);b(.5,.03,.45,'#ece8dc',9.1,.74,5.5);
   b(.4,.14,.4,'#c8ccd2',7.0,.67,5.9);b(.34,.02,.34,'#ece8dc',7.0,.75,5.9);b(.03,.5,.03,'#888',7.0,.4,5.9);
   b(.03,.8,.03,'#888',6.8,.55,5.4);b(.36,.025,.36,'#d9b84a',6.8,.97,5.4);b(.03,1.3,.03,'#888',7.9,.8,4.8);b(.5,.025,.5,'#d9b84a',7.9,1.5,4.8);b(.03,1.4,.03,'#888',9.0,.85,4.9);b(.55,.025,.55,'#d9b84a',9.0,1.55,4.9);
   b(.34,.34,.34,'#2a2c30',7.8,.3,6.5);b(.3,.03,.3,'#7a1f2a',7.8,.48,6.5);
   /* sheet-music rack and posters, plants by the door */
   b(.9,1.1,.3,'#8a5a36',9.2,.55,7.4);for(let k=0;k<4;k++){b(.84,.04,.1,'#6b4a2e',9.2,.35+k*.25,7.52);for(let j=0;j<6;j++)b(.1,.2,.02,pk(['#f4f1e6','#e84a5f','#4a7fd9','#f2c94c'],r),8.85+j*.14,.46+k*.25,7.56)}cl(8.7,7.2,9.7,7.6);
   potted(b,cl,.7,7.3,.9,'#2a2430');
   ixFrame(b,3.0,2.25,.03,.8,.55,'#111',['#e84a8a','#2a2030'],0);ixFrame(b,7.0,2.25,.03,.8,.55,'#111',['#2fe68a','#1a1420'],0)}});

 /* ================= Books =================
    A bookshop has: floor-to-ceiling dark-wood bookcases packed with spines, a rolling library ladder, tables of face-out new
    releases, a cosy reading corner with armchairs, rug and floor lamp, a children's corner with low shelves and bean bags,
    wall lamps and a postcard spinner by the till. */
 R.rooms['Books']=()=>({
  fl:['plank','#7a5a3c','#5a3f28'],wl:['plaster','#3a5646','#2f4638'],tr:'#4a3222',wa:'#2f4638',fw:'#4a3222',mat:'#6a2a2a',
  sign:['BOOKS','#f6e7c0','#2a3a30',2.2,.5,2.72,5,{border:'#c9a227',ff:'Georgia,serif'}],lights:[[2.5,3.5],[7.5,4.5],[5,6.5,.5]],lc:0xffe6c0,
  build(b,cl,add){
   const r=rn(11),wood='#5a3a24',dk='#3a2416';
   const caseB=(x0,x1,rows,top)=>{const W=x1-x0,H=top||2.7;b(W,H,.04,dk,(x0+x1)/2,H/2,.02);[x0,x1].forEach(x=>b(.07,H,.42,wood,x,H/2,.21));b(W+.14,.08,.46,wood,(x0+x1)/2,H+.02,.22);
    const bw=WB(b,0);for(let k=0;k<rows;k++){const y=.1+k*(H-.2)/rows;b(W,.04,.4,wood,(x0+x1)/2,y,.2);books(bw,r,x0+.05,x1-.05,y+.02,.2,.3,BP)}cl(x0-.04,0,x1+.04,.46)};
   caseB(.3,3.3,6);caseB(6.7,9.7,6);
   /* between: low cabinet and framed prints behind the counter */
   b(3.2,.8,.4,wood,5,.4,.22);for(let k=0;k<3;k++)books(WB(b,0),r,3.55+k*1.0,4.5+k*1.0,.82,.22,.3,BP);ixFrame(b,3.9,1.7,.03,.9,.7,'#c9a227',['#6a8a9a','#e0c898','#4a6a50'],0);ixFrame(b,6.1,1.7,.03,.9,.7,'#c9a227',['#a65a3a','#e8d8b0','#2f5d8a'],0);
   ixLampW(b,3.2,2.2,.1,'*ffe2a8');ixLampW(b,6.8,2.2,.1,'*ffe2a8');
   /* left wall: bookcases with a library ladder */
   const caseL=(z0,z1,rows)=>{const H=2.7,bw=WB(b,1);b(.04,H,z1-z0,dk,.02,H/2,(z0+z1)/2);[z0,z1].forEach(z=>b(.42,H,.07,wood,.21,H/2,z));b(.46,.08,z1-z0+.14,wood,.22,H+.02,(z0+z1)/2);
    for(let k=0;k<rows;k++){const y=.1+k*(H-.2)/rows;b(.4,.04,z1-z0,wood,.2,y,(z0+z1)/2);books(bw,r,z0+.05,z1-.05,y+.02,.2,.3,BP)}cl(0,z0-.04,.46,z1+.04)};
   caseL(.7,3.6,6);caseL(3.6,6.3,6);b(.04,2.5,.04,'#8a8a8a',.52,1.3,3.6);b(.04,.04,5.4,'#8a8a8a',.52,2.7,3.5);
   b(.06,2.4,.06,'#a8835c',.58,1.2,3.0);b(.06,2.4,.06,'#a8835c',.58,1.2,3.3);for(let k=0;k<6;k++)b(.1,.04,.36,'#a8835c',.6,.4+k*.38,3.15);b(.08,.2,.5,'#a8835c',.55,2.6,3.15);cl(.46,2.9,.65,3.4);
   ixLampW(b,.15,2.0,6.7,'*ffe2a8',1);
   /* reading corner: rug, two armchairs, side table with lamp */
   H.rug(b,2.0,6.9,2.8,1.9,'#7a3a3a','#4a2424');
   const arm=(x,z,c)=>{b(.9,.45,.8,c,x,.28,z);b(.9,.55,.2,ixShade(c,.85),x,.78,z-.32);b(.16,.3,.8,ixShade(c,.8),x-.45,.55,z);b(.16,.3,.8,ixShade(c,.8),x+.45,.55,z);b(.7,.1,.6,ixShade(c,1.12),x,.54,z+.04);cl(x-.5,z-.4,x+.5,z+.4)};
   arm(1.5,6.9,'#2f5a45');arm(3.0,7.1,'#7a2f3a');b(.5,.6,.5,'#5a3a24',2.25,.3,6.4);b(.6,.04,.6,'#6a4a30',2.25,.62,6.4);b(.18,.12,.24,'#d9a441',2.15,.68,6.4);b(.16,.14,.2,'#2f5d8a',2.18,.82,6.4);cl(2.0,6.15,2.55,6.65);
   b(.18,.5,.18,'#2a2a2a',3.55,.6,6.2);b(.34,.28,.34,'*ffd98a',3.55,1.0,6.2);b(.3,.04,.3,'#2a2a2a',3.55,.02,6.2);cl(3.4,6.05,3.7,6.35);
   /* tables of face-out new releases */
   const tbl=(x,z,w,d,tall)=>{H.table(b,cl,x,z,w,d,'#8a6040');for(let k=0;k<Math.floor(w/.34);k++){const c=BP[(k+Math.floor(x))%12];b(.26,.03*(1+(k%3)),.36,c,x-w/2+.35+k*.34,.93,z-.12);b(.2,.02,.28,'#f4f1e6',x-w/2+.35+k*.34,.945+.03*(k%3),z-.12);b(.26,.05,.36,BP[(k+5)%12],x-w/2+.35+k*.34,.92,z+.22);if(tall)b(.2,.34,.03,BP[(k+3)%12],x-w/2+.35+k*.34,1.1,z-.3)}};
   tbl(7.6,3.6,2.4,.9,1);tbl(7.7,5.4,2.4,.9,0);
   /* children's corner: low shelf, bean bags, small rug */
   b(1.6,.7,.35,'#d98a3a',8.8,.35,7.5);for(let k=0;k<2;k++){b(1.6,.04,.35,'#b86a2a',8.8,.2+k*.3,7.5);books(WB(b,0),r,8.05,9.55,.3+k*.3*0,7.52,.25,['#e84a5f','#4a7fd9','#f2c94c','#2fe68a','#ff9f6a','#c39bff'])}cl(8,7.3,9.6,7.7);
   b(.7,.45,.7,'#e84a5f',7.3,.23,7.0);b(.5,.2,.5,'#ff7a8a',7.3,.52,7.0);b(.65,.4,.65,'#4a7fd9',8.1,.2,6.6);b(.45,.18,.45,'#6a9ae8',8.1,.46,6.6);cl(6.9,6.6,7.7,7.4);cl(7.75,6.3,8.45,6.9);
   /* postcard spinner and plant by the door */
   b(.06,1.3,.06,'#444',9.3,.65,3.6);b(.4,.05,.4,'#333',9.3,.03,3.6);for(let k=0;k<4;k++)b(.38,.2,.38,pk(BP,r),9.3,.7+k*.22,3.6);cl(9.05,3.35,9.55,3.85);potted(b,cl,.8,7.7,.8)}});

 /* ================= Vinyl =================
    A record shop has: wooden browser bins in rows with divider cards and tightly packed sleeves, a wall of album covers
    displayed face-out above a ledge, a turntable behind the counter with a speaker, a headphone listening station, posters,
    exposed brick, a stool and an OPEN neon. */
 R.rooms['Vinyl']=()=>({
  fl:['plank','#5a4632','#3e3022'],wl:['brick','#7a4436','#4a2a22'],tr:'#2a2018',wa:null,fw:'#3a2a1e',mat:'#2a2018',
  sign:['VINYL','#ffe9a8','#1c1612',2.2,.5,2.72,5,{border:'#e6b422',glow:'#ffcf5a'}],lights:[[2.5,4],[7.5,4],[5,6.3,.5]],lc:0xffd9a0,
  build(b,cl,add){
   const r=rn(21);
   ixCounter(b,cl,5,3.2,2.8,.9,'#3a2a1e','#6b4a2e');
   /* turntable, speakers and till on the counter */
   b(.6,.08,.5,'#1a1a1a',4.4,1.12,3.2);b(.42,.02,.42,'#0c0c0c',4.38,1.17,3.2);b(.14,.015,.14,'#c0392b',4.38,1.185,3.2);b(.03,.03,.3,'#bbb',4.65,1.2,3.1);
   b(.34,.6,.3,'#2a1e16',3.85,1.38,3.1);b(.2,.2,.02,'#444',3.85,1.5,3.26);b(.34,.6,.3,'#2a1e16',5.6,1.38,3.1);b(.2,.2,.02,'#444',5.6,1.5,3.26);H.laptop(b,5.2,1.07,3.3,'ffe0a0','#3a3a3a');
   /* wall of album covers behind the counter row and on both sides of the back wall */
   const cov=(w,hh,seed)=>H.pic(w,hh,Math.round(w*32),Math.round(hh*32),(g,pw,ph)=>{const q=rn(seed),n=Math.round(w/.5),cw=pw/n,rows=Math.round(hh/.5),ch=ph/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const X=i*cw+1,Y=j*ch+1,hue=Math.floor(q()*360),k=Math.floor(q()*5);g.fillStyle='hsl('+hue+',38%,'+(26+Math.floor(q()*18))+'%)';g.fillRect(X,Y,cw-2,ch-2);
     g.fillStyle='hsl('+((hue+150)%360)+',40%,62%)';if(k==0){g.beginPath();g.arc(X+cw/2,Y+ch/2,cw*.28,0,7);g.fill()}else if(k==1){g.fillRect(X+2,Y+ch*.5,cw-6,ch*.2)}else if(k==2){g.fillRect(X+cw*.3,Y+2,cw*.3,ch-6)}else if(k==3){g.fillStyle='#111';g.fillRect(X+2,Y+2,cw-6,ch*.3);g.fillStyle='#eee';g.fillRect(X+3,Y+4,cw*.4,2)}else{g.beginPath();g.moveTo(X+2,Y+ch-4);g.lineTo(X+cw/2,Y+4);g.lineTo(X+cw-4,Y+ch-4);g.fill()}}},0);
   add(cov(3.0,1.5,5),1.9,1.65,.03);b(3.2,.07,.2,'#5a3a24',1.9,.85,.1);b(3.2,.07,.2,'#5a3a24',1.9,2.45,.1);add(cov(3.0,1.5,9),8.1,1.65,.03);b(3.2,.07,.2,'#5a3a24',8.1,.85,.1);b(3.2,.07,.2,'#5a3a24',8.1,2.45,.1);
   b(3.4,.2,.1,'#3a2a1e',5,2.3,.05);for(let k=0;k<4;k++)b(.5,.06,.02,pk(['#e6b422','#e84a5f','#2fe68a'],r),3.8+k*.8,2.3,.12);
   b(3.0,.5,.4,'#4a3220',1.9,.25,.25);b(3.0,.5,.4,'#4a3220',8.1,.25,.25);cl(.3,0,3.4,.45);cl(6.6,0,9.6,.45);
   /* browser bins in two rows each side */
   const bin=(x,z,w,d)=>{[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>b(.08,.5,.08,'#3a2a1e',x+q[0]*(w/2-.08),.25,z+q[1]*(d/2-.08)));b(w,.34,d,'#8a5a36',x,.67,z);b(w-.1,.04,.03,'#a8744a',x,.68,z+d/2+.005);
    const n=Math.floor((w-.1)/.045);for(let k=0;k<n;k++){const c=pk(['#c0392b','#2f5d8a','#e6b422','#2a2a2a','#e8e0d0','#3f7a56','#8a4a8a','#e07a30'],r),hh=.26+r()*.08;b(.04,hh,d-.1,c,x-w/2+.07+k*.045,.84+hh/2,z-.02)}
    for(let k=0;k<3;k++)b(.16,.1,.02,'#f4f1e6',x-w/2+.4+k*(w-.8)/2,.9,z+d/2-.06);cl(x-w/2,z-d/2,x+w/2,z+d/2)};
   bin(2.0,4.7,2.2,.7);bin(2.0,6.1,2.2,.7);bin(8.0,4.5,2.0,.7);bin(8.0,5.9,2.0,.7);
   H.rug(b,2.0,5.4,3.0,3.0,'#6a3a2a','#3a2018');H.rug(b,8.0,5.2,2.8,2.8,'#2a4a5a','#1a2a34');
   /* left wall: headphone listening station, posters */
   b(.5,.06,1.5,'#6b4a2e',.3,.85,2.4);b(.06,.82,.06,'#3a2a1e',.5,.41,1.7);b(.06,.82,.06,'#3a2a1e',.5,.41,3.1);b(.44,.1,.5,'#1a1a1a',.32,.93,2.0);b(.3,.02,.3,'#0c0c0c',.32,.99,2.0);b(.1,.06,.2,'#2a2a2a',.35,.93,2.8);
   b(.04,.5,.04,'#888',.15,1.35,2.8);b(.12,.04,.04,'#888',.2,1.58,2.8);b(.08,.2,.2,'#1a1a1a',.25,1.5,2.8);b(.04,.5,.04,'#888',.15,1.35,3.0);b(.08,.2,.2,'#c0392b',.25,1.5,3.0);cl(0,1.6,.55,3.2);H.stool(b,1.0,2.4,'#6b4a2e');
   ixFrame(b,.03,2.0,5.0,1.0,1.3,'#111',['#e84a8a','#1a1420','#e6b422'],1);ixFrame(b,.03,1.9,6.4,1.0,1.3,'#111',['#2fe68a','#2a2030'],1);ixFrame(b,.03,1.9,4.2,.7,.9,'#111',['#c9a227','#1a1420'],1);
   ixLampW(b,.15,2.4,1.7,'*ffcf7a',1);
   /* OPEN neon, plants, tote bags, crates */
   b(.5,.2,.03,'*ff5a3a',9.6,2.0,.03);b(.03,.5,.5,'*ffcf7a',.03,2.7,5.7);
   b(.6,.4,.5,'#8a5a36',9.2,.2,7.3);b(.6,.4,.5,'#7a4a2e',9.2,.6,7.3);for(let k=0;k<5;k++)b(.04,.3,.4,pk(['#c0392b','#2f5d8a','#e6b422'],r),8.97+k*.1,.55,7.3);cl(8.85,7,9.6,7.6);potted(b,cl,.7,7.3,.9,'#3a2a1e');}});
 /* ================= Records (a record label's own store) =================
    Label stores have: a wall of framed gold and platinum discs, a wall of CD cases, a merch rail of band tees with folded stacks
    below, a lit TOP 10 chart board, headphone listening kiosks and a small live stage with speakers, all in a dark, neon-lit club look. */
 R.rooms['Records']=()=>({
  fl:['tile','#1d2030','#14172a'],wl:['plaster','#1a1f3a','#141830'],tr:'#0f1222',wa:'#151a34',fw:'#0f1222',mat:'#0f1222',
  sign:['RECORDS','#ffffff','#12142a',2.8,.5,2.72,5,{glow:'#3ad9ff',border:'#3ad9ff'}],lights:[[2.5,4],[7.5,4.5],[5,6.5,.5]],lc:0xe6ecff,
  build(b,cl,add){
   const r=rn(31);
   ixCounter(b,cl,5,3.2,3,.9,'#14172a','#2a2f50');b(2.9,.04,.02,'*3ad9ff',5,.3,3.66);b(2.9,.04,.02,'*ff4da6',5,.22,3.66);H.laptop(b,5.7,1.07,3.2,'9ad0ff','#2a2c30');
   b(.3,.12,.3,'#c9a227',4.1,1.12,3.3);b(.3,.04,.3,'#e8e8ec',4.1,1.2,3.3);b(.18,.02,.18,'#c9a227',4.1,1.23,3.3);
   b(3.4,.05,.03,'*ff4da6',5,2.12,.03);b(3.4,.05,.03,'*3ad9ff',5,2.0,.03);b(3.4,.4,.03,'#0a0c1a',5,1.5,.025);b(3.4,.05,.03,'*ffe27a',5,1.2,.03);
   /* left back: framed gold and platinum discs */
   [[.9,2.0],[1.8,2.0],[2.7,2.0],[.9,1.1],[1.8,1.1],[2.7,1.1]].forEach((q,k)=>{const pl=k%2;
    b(.78,.78,.05,'#0c0e1a',q[0],q[1],.04);add(H.pic(.66,.66,22,22,(g,w,h)=>{g.fillStyle='#16182a';g.fillRect(0,0,w,h);g.fillStyle=pl?'#c8ccd6':'#d9b84a';g.beginPath();g.arc(11,11,9,0,7);g.fill();g.fillStyle=pl?'#9aa0ad':'#a98a2a';g.beginPath();g.arc(11,11,6,0,7);g.fill();g.fillStyle=pl?'#c8ccd6':'#d9b84a';g.beginPath();g.arc(11,11,2.4,0,7);g.fill();g.fillStyle='#fff';g.fillRect(4,5,2,1);g.fillRect(5,4,3,1)},0),q[0],q[1],.075);b(.3,.05,.03,'#d9b84a',q[0],q[1]-.43,.07)});
   /* right back: wall of CD cases on lit shelves */
   b(3.0,2.0,.05,'#10122a',8.2,1.4,.03);[.5,.95,1.4,1.85].forEach(y=>{b(3.0,.04,.2,'#2a2f50',8.2,y,.12);const bw=WB(b,0);let u=6.8;while(u<9.6){const w=.045,h=.28+r()*.04;bw(w,h,.14,pk(['#e84a5f','#3ad9ff','#f2c94c','#c39bff','#2fe68a','#f4f4f4','#ff9f6a','#4a7fd9'],r),u+w/2,y+.02+h/2,.14);u+=w+.005}});b(3.0,.04,.04,'*3ad9ff',8.2,2.4,.06);cl(6.65,0,9.75,.45);
   /* left wall: lit TOP 10 board and a merch rail with tees */
   add(H.picL(2.0,1.2,80,48,(g,w,h)=>{g.fillStyle='#0a0c1a';g.fillRect(0,0,w,h);g.fillStyle='#ff4da6';g.fillRect(0,0,w,9);g.fillStyle='#fff';g.font='bold 8px sans-serif';g.fillText('TOP 10',4,7);for(let k=0;k<7;k++){g.fillStyle='#3ad9ff';g.fillRect(6,13+k*5,3,3);g.fillStyle=k<3?'#ffe27a':'#8a90b0';g.fillRect(12,13+k*5,20+((k*13)%35),3)}},1),.05,1.95,2.2,0);b(.03,1.3,2.1,'#0f1222',.03,1.95,2.2);
   b(.04,.04,2.8,'#aaa',.3,2.15,5.5);[4.4,4.8,5.2,5.6,6.0,6.4,6.8].forEach((z,k)=>{const c=['#e84a5f','#f4f4f4','#3ad9ff','#111','#f2c94c','#c39bff','#2fe68a'][k];b(.04,.04,.1,'#aaa',.3,2.1,z);b(.05,.6,.34,c,.34,1.8,z);b(.05,.2,.1,c,.34,2.0,z-.2);b(.05,.2,.1,c,.34,2.0,z+.2);b(.055,.2,.2,ixShade(c,1.2),.34,1.85,z)});
   b(.45,.7,2.8,'#1b1e36',.25,.35,5.5);for(let k=0;k<3;k++)b(.04,.12,.34,['#e84a5f','#3ad9ff','#f4f4f4'][k],.49,.7-k*.2+.1,5.0+k*.8);cl(0,4.0,.5,6.9);
   /* kiosk and cassette island */
   const kiosk=(x,z,c)=>{b(.5,1.0,.42,'#20243c',x,.5,z);b(.46,.34,.04,'*'+c,x,1.18,z+.2);b(.46,.04,.12,'#2a2f50',x,.98,z+.2);b(.1,.08,.1,'#111',x-.12,1.04,z+.27);b(.1,.08,.1,'#111',x+.12,1.04,z+.27);cl(x-.27,z-.23,x+.27,z+.23)};
   kiosk(2.2,4.5,'3ad9ff');kiosk(3.2,4.9,'ff4da6');
   b(1.6,.8,.7,'#20243c',2.4,.4,6.5);b(1.7,.06,.8,'#2a2f50',2.4,.82,6.5);for(let k=0;k<9;k++)b(.15,.04,.24,pk(['#e84a5f','#3ad9ff','#f2c94c','#c39bff','#2fe68a'],r),1.8+k*.14,.86,6.3+(k%2)*.15);for(let k=0;k<7;k++)b(.18,.14,.02,pk(['#e84a5f','#3ad9ff','#f2c94c','#c39bff'],r),1.9+k*.2,.9,6.7);cl(1.55,6.1,3.25,6.95);
   /* live stage with speakers, mic stand and neon edge */
   b(3.0,.3,2.2,'#1b1e36',8.2,.15,6.2);b(2.8,.02,2.0,'#2a2f55',8.2,.31,6.2);b(3.0,.05,.03,'*ff4da6',8.2,.28,7.32);b(.03,.05,2.2,'*3ad9ff',9.69,.28,6.2);cl(6.7,5.1,9.7,7.3);
   [[7.3,5.7],[9.2,5.7]].forEach(q=>{b(.7,1.3,.6,'#0c0c12',q[0],.95,q[1]);b(.5,.5,.03,'#222',q[0],.8,q[1]+.31);b(.4,.4,.03,'#333',q[0],.8,q[1]+.325);b(.2,.2,.03,'#222',q[0],1.35,q[1]+.31)});
   b(.04,1.3,.04,'#777',8.2,.95,6.3);b(.1,.1,.1,'#222',8.2,1.65,6.35);b(.3,.03,.3,'#777',8.2,.33,6.3);
   b(.7,.6,.5,'#1a1a1a',8.3,.62,5.5);b(.5,.05,.4,'#c0392b',8.3,.94,5.5);
   potted(b,cl,.7,7.5,.9,'#14172a');b(.5,.04,.5,'*ff4da6',9.5,2.2,.03)}});

 /* ================= Guitars (an acoustic and electric luthier shop) =================
    Guitar shops have: slat walls hung with row after row of guitars by the headstock, floor stands with guitars leaning on them,
    a glass counter of strings, picks and pickups, a try-out corner with rug, stool and a tube amp, hard cases stacked by the wall,
    and a repair bench with a vise and a guitar body being worked on, all in warm wood. */
 R.rooms['Guitars']=()=>({
  fl:['plank','#7a5636','#5a3f28'],wl:['plank','#8a6038','#6a4628'],tr:'#3a2616',wa:'#5a3f28',fw:'#3a2616',mat:'#3a2616',
  sign:['GUITARS','#f6e7c0','#2a1c12',2.4,.5,2.72,5,{border:'#c9a227'}],lights:[[2.5,3.5],[7.5,4.5],[5,6.5,.5]],lc:0xffdfb0,
  build(b,cl,add){
   const r=rn(41),WC=['#a35b2a','#c88a3a','#7a2f22','#d9c49a','#2a2a30','#c0392b','#2a6ab5','#e6b422','#3a2a1e','#2f6a4a'],T=['ac','ac','el','ac','el','bass'];
   ixCounter(b,cl,5,3.2,3,.9,'#4a3220','#6b4a2e');b(2.8,.34,.7,'#58707a',5,1.2,3.2);b(2.6,.3,.6,'#2a2a30',5,1.18,3.2);for(let k=0;k<7;k++){b(.14,.1,.02,pk(['#e84a5f','#4a7fd9','#f2c94c','#2fe68a'],r),4.1+k*.3,1.22,3.45);b(.06,.03,.1,'#c8c8c8',4.1+k*.3,1.18,3.1)}
   H.laptop(b,5.6,1.37,3.1,'ffe0a0','#3a3a3a');
   /* back wall: slat walls with guitars, strings and picks behind the counter */
   const slat=(x0,x1,y0,y1,z)=>{b(x1-x0,y1-y0,.05,'#4a3220',(x0+x1)/2,(y0+y1)/2,.03);for(let y=y0+.2;y<y1;y+=.25)b(x1-x0,.025,.06,'#3a2616',(x0+x1)/2,y,.05)};
   slat(.3,3.4,.5,2.6);slat(6.6,9.7,1.3,2.7);
   [[.75,0],[1.5,1],[2.25,2],[3.0,3]].forEach((q,k)=>guitar(WB(b,0),q[0],.95,WC[(k*2+1)%10],T[k],.9));
   [[7.0,4],[7.8,5],[8.6,6],[9.3,7]].forEach((q,k)=>guitar(WB(b,0),q[0],1.45,WC[(k*3+2)%10],T[(k+2)%6],.8));
   b(2.9,.04,.3,'#6b4a2e',5,1.3,.18);for(let k=0;k<12;k++)b(.18,.22,.03,pk(['#e84a5f','#4a7fd9','#f2c94c','#2fe68a','#f4f4f4'],r),3.7+k*.2,1.45,.19);b(2.9,.04,.3,'#6b4a2e',5,1.75,.18);for(let k=0;k<12;k++)b(.18,.2,.03,pk(['#c9a227','#c8ccd2','#e6b422'],r),3.7+k*.2,1.9,.19);
   cl(.25,0,3.45,.45);b(2.8,.2,.1,'#2a1c12',8.1,2.7,.05);
   /* workbench on the back right with vise, a body being worked on and tool rack */
   b(2.9,.9,.7,'#6a4a2a',8.15,.45,.4);b(3.0,.07,.8,'#9a7448',8.15,.93,.4);b(.3,.12,.22,'#555',9.5,1.03,.62);b(.1,.1,.1,'#333',9.5,1.12,.72);
   b(.5,.04,.4,'#c0392b',7.2,.99,.55);b(.4,.03,.3,'#c0392b',7.2,1.02,.55);b(.08,.04,.7,'#6a4a2a',7.65,1.0,.55);
   [0,1,2,3].forEach(k=>b(.04,.18,.03,pk(['#c8ccd2','#2a2a30','#c0392b'],r),8.1+k*.2,1.1,.62));b(.4,.03,.2,'#6a4a2a',8.7,.98,.55);cl(6.7,0,9.7,.8);
   /* left wall: a long slat wall of guitars, hard cases at the front */
   b(.05,2.0,5.0,'#4a3220',.03,1.55,3.0);for(let y=.7;y<2.5;y+=.25)b(.06,.025,5.0,'#3a2616',.05,y,3.0);
   for(let k=0;k<6;k++)guitar(WB(b,1),.8+k*.88,1.15,WC[(k*3+5)%10],T[(k+1)%6],.9,.1);
   b(.4,.2,1.4,'#1c1c20',.25,.1,6.7);b(.38,.18,1.3,'#26262c',.25,.29,6.7);b(.03,.04,.5,'#c9a227',.46,.29,6.7);cl(0,6.0,.5,7.4);
   guitar(WB(b,1),4.8,.4,'#c88a3a','ac',.9,.1);
   /* floor stands with guitars, a try-out rug, stool and tube amp */
   H.rug(b,7.7,5.4,3.0,2.4,'#5a3a2a','#3a2218');
   [[6.9,5.0,'#a35b2a','ac'],[7.7,4.8,'#c0392b','el'],[8.5,5.0,'#d9c49a','ac']].forEach(q=>{b(.4,.04,.4,'#2a2a2a',q[0],.03,q[1]+.1);b(.04,.5,.04,'#2a2a2a',q[0]-.12,.3,q[1]+.15);b(.04,.5,.04,'#2a2a2a',q[0]+.12,.3,q[1]+.15);b(.3,.03,.03,'#2a2a2a',q[0],.5,q[1]+.15);guitar(WB(b,0),q[0],.62,q[2],q[3],.85,q[1]-.05);cl(q[0]-.25,q[1]-.1,q[0]+.25,q[1]+.25)});
   b(.7,.55,.4,'#c9a35a',9.2,.28,6.6);b(.6,.4,.02,'#4a4038',9.2,.28,6.81);b(.5,.04,.03,'#3a2a1e',9.2,.5,6.82);for(let k=0;k<4;k++)b(.04,.04,.03,'#eee',9.0+k*.1,.5,6.83);cl(8.8,6.35,9.6,6.85);
   H.stool(b,7.7,6.4,'#3a2a1e');b(.36,.04,.36,'#a35b2a',7.7,.4,6.4);
   b(.4,.4,.4,'#d9b84a',6.9,.2,7.2);b(.34,.02,.34,'#f6e7c0',6.9,.41,7.2);
   ixLampW(b,3.4,2.3,.1,'*ffe2a8');ixLampW(b,6.6,2.3,.1,'*ffe2a8');ixLampW(b,.15,2.6,7.3,'*ffe2a8',1);potted(b,cl,3.0,7.4,.9,'#3a2616')}});

 /* ================= Pharmacy =================
    A chemist has: a dispensing counter with a wall of labelled drawers behind it, a glowing green cross, shelves of boxed
    medicines by symptom, free-standing aisle gondolas with health and beauty goods, a chilled cabinet, a blood-pressure
    chair and weighing scale, waiting chairs and a leaflet stand, in clean white and mint. */
 R.rooms['Pharmacy']=()=>({
  fl:['tile','#e6ebe9','#cfd8d5'],wl:['plaster','#d6e6e0','#c6dad2'],tr:'#8fb5a8',wa:'#c4ddd4',fw:'#8fb5a8',mat:'#2a8a5a',
  sign:['PHARMACY','#ffffff','#1f8a5a',2.6,.5,2.72,5,{border:'#ffffff'}],lights:[[2.5,4],[7.5,4],[5,6.3,.6]],lc:0xf4fff8,
  build(b,cl,add){
   const r=rn(51),PB=['#e8f0f4','#3a8fd0','#e8e0d0','#2fa56a','#f08a3a','#c8d8e8','#e84a5f','#f4d84a','#9a7acf'];
   const cross=x=>{b(.5,.16,.03,'*2bd17a',x,2.6,.03);b(.16,.5,.03,'*2bd17a',x,2.6,.03)};cross(2.7);cross(7.3);
   ixCounter(b,cl,5,3.2,3.2,.9,'#e4eae8','#9fbdb2');
   b(3.1,.04,.04,'#cfd8d5',5,1.62,2.78);b(.04,.6,.04,'#cfd8d5',3.5,1.34,2.78);b(.04,.6,.04,'#cfd8d5',6.5,1.34,2.78);b(.04,.6,.04,'#cfd8d5',5,1.34,2.78);b(2.9,.3,.02,'#bfe0ea',5,1.5,2.78);
   b(.5,.1,.4,'#2a2c30',4.0,1.12,3.45);b(.4,.14,.3,'#3a3d42',4.0,1.2,3.4);for(let k=0;k<3;k++)b(.2,.24,.14,pk(['#f4f1e6','#f08a3a'],r),5.4+k*.26,1.2,3.4);H.laptop(b,4.6,1.07,3.3,'bfe9d0','#cfd8d5');b(.24,.2,.02,'*2bd17a',6.2,1.4,3.5);
   /* back wall: labelled drawer wall behind the keeper */
   b(3.8,2.1,.06,'#e4eae8',5,1.2,.04);for(let j=0;j<5;j++)for(let i=0;i<9;i++){const x=3.2+i*.4;b(.36,.3,.05,'#f6f8f7',x,.35+j*.4,.09);b(.2,.05,.03,j%2?'#7fb8a2':'#8aa8d0',x,.43+j*.4,.12);b(.08,.02,.03,'#999',x,.3+j*.4,.12)}
   [[.3,3.0],[7.0,9.7]].forEach((q,k)=>{const x0=q[0],x1=q[1],bw=WB(b,0);b(x1-x0,2.5,.04,'#dfe8e5',(x0+x1)/2,1.25,.02);b(x1-x0+.1,.08,.44,'#8fb5a8',(x0+x1)/2,2.52,.22);b(x1-x0,.05,.03,'*ffffff',(x0+x1)/2,2.42,.4);
    for(let j=0;j<5;j++){const y=.3+j*.45;b(x1-x0,.04,.4,'#cfd8d5',(x0+x1)/2,y,.2);let u=x0+.05;while(u<x1-.2){const w=.12+r()*.1,h=.2+r()*.14;bw(w,h,.2,pk(PB,r),u+w/2,y+.02+h/2,.2);bw(w-.04,.05,.01,ixShade(pk(PB,r),.7),u+w/2,y+.02+h*.6,.31);u+=w+.01}}
    cl(x0-.05,0,x1+.05,.46)});
   /* left wall: boxed medicine shelves, then blood-pressure station */
   b(.04,2.4,2.6,'#dfe8e5',.03,1.2,2.4);[1.1,3.7].forEach(z=>b(.42,2.4,.05,'#cfd8d5',.21,1.2,z));[.45,.9,1.35,1.8,2.2].forEach((y,j)=>{b(.42,.04,2.6,'#cfd8d5',.21,y,2.4);let z=1.15;while(z<3.6){const w=.14+r()*.1,h=.2+r()*.13;if(z+w>3.65)break;b(.2,h,w,pk(PB,r),.24,y+.02+h/2,z+w/2);z+=w+.012}});b(.06,.06,2.6,'*ffffff',.4,2.38,2.4);cl(0,1.1,.45,3.7);
   b(.5,.9,.6,'#e8e8ec',.3,.45,5.1);b(.4,.3,.04,'#2a2c30',.45,.78,5.1);b(.3,.2,.02,'*7aff9a',.48,.8,5.1);b(.1,.4,.1,'#e84a5f',.5,.5,4.8);b(.7,.1,.5,'#2f5d8a',1.3,.5,5.0);b(.7,.4,.1,'#2f5d8a',1.3,.85,4.75);b(.07,.5,.07,'#c8ccd2',.95,.25,5.2);b(.07,.5,.07,'#c8ccd2',1.65,.25,5.2);cl(0,4.6,1.7,5.45);
   ixFrame(b,.03,1.9,5.4,1.3,.9,'#8fb5a8',['#9ad0c0','#e8f0ee','#2a8a5a'],1);ixFrame(b,.03,1.9,6.9,1.0,.9,'#8fb5a8',['#e8f0ee','#6a9ae8'],1);
   b(.7,.12,.7,'#e8e8ec',.9,.06,6.6);b(.5,.1,.5,'#2a2c30',.9,.15,6.6);b(.5,.03,.3,'#bfe9d0',.9,.21,6.6);b(.06,.9,.06,'#c8ccd2',1.2,.55,6.4);b(.3,.14,.06,'#2a2c30',1.2,1.05,6.4);cl(.5,6.25,1.25,6.95);
   /* aisle gondolas with products, one with a lit header */
   const gon=(x,z,w,k)=>{b(w,1.5,.05,'#dfe8e5',x,.75,z-.2);[-1,1].forEach(q=>b(.05,1.5,.5,'#dfe8e5',x+q*w/2,.75,z));b(w+.1,.06,.56,'#8fb5a8',x,1.53,z);b(w,.26,.04,'*ffffff',x,1.8,z-.18);b(w+.04,.3,.02,'#2a8a5a',x,1.8,z-.2);b(.9,.03,.03,'#2a8a5a',x,1.8,z-.15);b(w,.1,.5,'#cfd8d5',x,.05,z);
    [.25,.6,.95,1.3].forEach(y=>{b(w-.04,.04,.46,'#cfd8d5',x,y,z);let u=x-w/2+.08;while(u<x+w/2-.2){const ww=.1+r()*.1,h=.16+r()*.14;b(ww,h,.26,pk(k?['#f4b5c5','#f4d84a','#8fd0c0','#e8e0d0']:PB,r),u+ww/2,y+.02+h/2,z-.04);u+=ww+.015}});cl(x-w/2,z-.3,x+w/2,z+.3)};
   gon(2.5,6.9,2.0,0);gon(7.6,5.1,2.2,1);
   /* chilled cabinet, leaflet stand and waiting chairs on the right */
   b(1.2,1.9,.7,'#e4eae8',9.2,.95,1.9);b(1.0,1.5,.03,'*bfe9ff',9.2,1.05,2.26);[.5,.9,1.3,1.7].forEach(y=>{b(1.0,.03,.03,'#dfe8e5',9.2,y-.1,2.27);for(let k=0;k<4;k++)b(.1,.26,.03,pk(['#f08a3a','#2fa56a','#e84a5f','#f4f4f4'],r),8.8+k*.25,y+.04,2.28)});cl(8.55,1.5,9.8,2.3);
   b(.4,.9,.2,'#cfd8d5',9.4,.45,3.5);for(let k=0;k<3;k++){b(.3,.2,.04,pk(PB,r),9.4,.4+k*.25,3.62)}cl(9.2,3.35,9.6,3.65);
   [8.3,9.1].forEach(x=>{ixChair(b,x,7.2,'#2a8a5a',1);cl(x-.25,7.0,x+.25,7.4)});potted(b,cl,9.4,6.0,.9,'#cfd8d5');
   b(.8,.04,.6,'#cfe3dc',6.7,.012,6.5)}});
 /* ================= Hardware =================
    A hardware store has: a pegboard wall with hammers, saws, wrenches, pliers and tape measures hung in rows, a paint wall of colour
    swatch strips with tins stacked below, a huge cabinet of tiny labelled drawers for screws and nails, a timber rack,
    power tools boxed on shelves behind the till, a key-cutting machine, step ladder, wheelbarrow and buckets, on a concrete floor. */
 R.rooms['Hardware']=()=>({
  fl:['concrete','#8c8c88','#727270'],wl:['block','#a29e92','#76726a'],tr:'#d9791f',wa:'#4a4a4e',fw:'#d9791f',mat:'#2a2a2e',
  sign:['HARDWARE','#1a1a1a','#f0a024',2.8,.5,2.72,5,{border:'#1a1a1a'}],lights:[[2.5,4],[7.5,4],[5,6.3,.55]],lc:0xfff0d8,
  build(b,cl,add){
   const r=rn(61);
   ixCounter(b,cl,5,3.2,3,.9,'#3a3d42','#d9791f');
   b(.5,.34,.3,'#6a6e74',4.2,1.2,3.3);b(.3,.1,.1,'#b8a040',4.2,1.4,3.2);b(.08,.08,.08,'*ff5a3a',4.4,1.34,3.46);H.laptop(b,5.7,1.07,3.25,'ffe0a0','#3a3a3a');
   b(.5,.5,.06,'#c8ccd2',4.8,1.35,3.0);for(let k=0;k<5;k++)b(.06,.14,.02,'#e6b422',4.6+k*.1,1.4,3.04);for(let k=0;k<3;k++)b(.34,.06,.34,['#e6b422','#d9791f','#c0392b'][k],5.6,1.1+k*.05,3.5-k*.01);
   /* back wall behind the till: power-tool boxes on shelves */
   b(3.4,2.0,.05,'#4a4a4e',5,1.3,.03);[.9,1.5,2.1].forEach((y,j)=>{b(3.4,.04,.4,'#2a2a2e',5,y,.22);let u=3.4;while(u<6.5){const w=.3+r()*.15,h=.28+r()*.1;b(w,h,.28,pk(['#e6b422','#2a6ab5','#c0392b','#2f8f5a','#f08a3a'],r),u+w/2,y+.02+h/2,.24);b(w*.6,h*.4,.02,'#f4f4f4',u+w/2,y+.02+h*.5,.39);u+=w+.03}});cl(3.3,0,6.7,.5);
   /* left back: paint colour wall and stacked tins */
   add(H.pic(3.0,1.5,60,30,(g,w,h)=>{g.fillStyle='#8a8678';g.fillRect(0,0,w,h);for(let i=0;i<10;i++){const hue=Math.round(i*34);for(let j=0;j<5;j++){g.fillStyle='hsl('+hue+',40%,'+(62-j*9)+'%)';g.fillRect(i*6+1,1+j*6,5,5)}}g.fillStyle='#d9791f';g.fillRect(0,h-3,w,3)},0),1.85,1.95,.03);b(3.2,.07,.12,'#d9791f',1.85,1.17,.06);b(3.2,.07,.12,'#d9791f',1.85,2.73,.06);
   b(3.0,.7,.5,'#4a4a4e',1.85,.35,.27);b(3.0,.04,.5,'#d9791f',1.85,.72,.27);for(let k=0;k<8;k++){const c=pk(['#e8e0d0','#2a6ab5','#c0392b','#2f8f5a','#e6b422','#6a4a8a'],r);b(.26,.3,.26,'#d0d3d8',.55+k*.34,.9,.28);b(.27,.06,.27,c,.55+k*.34,1.0,.28)}cl(.3,0,3.4,.55);
   /* right back: cabinet of tiny drawers for screws, nails and washers */
   b(3.0,2.2,.4,'#25405a',8.2,1.1,.22);for(let j=0;j<7;j++)for(let i=0;i<8;i++){const x=6.85+i*.37,y=.2+j*.3;b(.33,.26,.02,(i+j)%3?'#3a6a9a':'#e0b020',x,y,.43);b(.18,.05,.02,'#f4f4f4',x,y+.04,.45);b(.1,.02,.03,'#ccc',x,y-.06,.45)}cl(6.65,0,9.75,.45);
   /* left wall: pegboard with tools */
   b(.04,1.6,6.2,'#6a5a42',.03,1.9,3.9);for(let z=.9;z<7;z+=.3)for(let y=1.2;y<2.7;y+=.3)b(.01,.02,.02,'#8a7650',.06,y,z);
   for(let row=0;row<3;row++){const y=[1.4,1.9,2.4][row];for(let k=0;k<13;k++){const z=.9+k*.46,t=(k+row*2)%6;
    if(t==0){b(.03,.34,.04,'#8a5a36',.09,y-.03,z);b(.06,.08,.16,'#555',.09,y+.14,z)}
    else if(t==1){b(.03,.4,.05,'#aab0b8',.09,y,z);b(.03,.06,.1,'#aab0b8',.09,y+.2,z)}
    else if(t==2){b(.02,.22,.34,'#c8ccd2',.09,y,z);b(.05,.14,.1,'#e07a30',.09,y+.08,z-.2)}
    else if(t==3){b(.03,.3,.1,'#c0392b',.09,y,z);b(.03,.12,.12,'#2a2a2a',.09,y+.14,z)}
    else if(t==4){b(.03,.14,.04,'#e6b422',.09,y-.1,z);b(.02,.24,.02,'#aab0b8',.09,y+.1,z);b(.03,.14,.04,'#2a6ab5',.09,y-.1,z+.12);b(.02,.24,.02,'#aab0b8',.09,y+.1,z+.12)}
    else{b(.05,.14,.14,'#f2c94c',.1,y,z);b(.06,.04,.14,'#2a2a2a',.1,y-.05,z)}}}
   b(.4,.9,3.0,'#4a4a4e',.22,.45,2.4);[.3,.62,.94].forEach(y=>b(.42,.04,3.0,'#2a2a2e',.22,y,2.4));for(let k=0;k<7;k++){const c=pk(['#c0392b','#2a6ab5','#e6b422','#2f8f5a'],r);b(.3,.22,.3,'#d0d3d8',.28,.43,1.1+k*.4);b(.3,.05,.3,c,.28,.56,1.1+k*.4)}cl(0,.8,.45,4);
   /* floor: bin rack, timber rack, ladder, wheelbarrow, buckets */
   const bins=(x,z,w)=>{b(w,1.5,.05,'#4a4a4e',x,.75,z-.25);[-1,1].forEach(q=>b(.05,1.5,.5,'#4a4a4e',x+q*w/2,.75,z));[.1,.55,1.0,1.45].forEach(y=>{b(w,.04,.5,'#2a2a2e',x,y,z);for(let k=0;k<Math.floor(w/.46);k++){const c=pk(['#2a6ab5','#e6b422','#c0392b','#f4f4f4','#2f8f5a'],r);b(.4,.18,.34,c,x-w/2+.3+k*.44,y+.11,z-.03);b(.3,.1,.02,'#f4f4f4',x-w/2+.3+k*.44,y+.1,z+.15);for(let j=0;j<3;j++)b(.05,.03,.05,'#aab0b8',x-w/2+.2+k*.44+j*.07,y+.21,z-.03)}});b(w+.1,.1,.56,'#d9791f',x,1.55,z);cl(x-w/2,z-.3,x+w/2,z+.3)};
   bins(2.5,5.4,2.0);
   [.3,.5,.7,.9,1.1].forEach((y,k)=>{b(2.3,.1,1.1,pk(['#c9a46a','#a8825a','#d9b98a','#b08a5a'],r),8.3,y,5.0);for(let j=0;j<5;j++)b(.02,.012,1.1,'#7a5a38',7.3+j*.45,y+.06,5.0)});[7.1,9.5].forEach(x=>[4.5,5.5].forEach(z=>b(.1,1.3,.1,'#4a4a4e',x,.65,z)));cl(7.05,4.4,9.6,5.6);
   b(.06,1.1,.06,'#e6b422',9.0,.55,7.0);b(.06,1.1,.06,'#e6b422',9.6,.55,7.0);b(.06,1.1,.06,'#e6b422',9.0,.55,7.4);b(.06,1.1,.06,'#e6b422',9.6,.55,7.4);[.25,.5,.75,1.0].forEach(y=>b(.64,.04,.46,'#bbb',9.3,y,7.2));cl(8.95,6.9,9.65,7.5);
   b(1.0,.34,.6,'#c0392b',1.4,.5,7.0);b(1.04,.04,.64,'#8a2a22',1.4,.69,7.0);b(.34,.34,.12,'#111',.8,.17,7.0);b(.06,.06,.8,'#8a5a36',1.9,.5,6.5);b(.06,.4,.06,'#555',1.8,.2,7.3);cl(.7,6.6,1.95,7.35);
   [[9.3,3.8],[9.3,4.1]].forEach((q,k)=>{b(.3,.36,.3,'#e07a30',q[0],.18,q[1]);b(.32,.04,.32,'#8a4a1a',q[0],.38,q[1]);cl(q[0]-.17,q[1]-.17,q[0]+.17,q[1]+.17)});
   b(.7,.06,.04,'*ffd98a',5,2.38,.3);potted(b,cl,3.4,7.4,.8,'#d9791f')}});

 /* ================= Pet Shop =================
    A pet store has: a wall of lit aquariums with gravel, plants and fish, pets loose on beds (a dog and a cat) with a paw rug,
    a bird perch with a parrot, a cat tree, a food aisle of sacks and tins, a leash and toy rack on the wall, a hamster
    cage table, water bowls and a cheerful adopt board. */
 R.rooms['Pet Shop']=()=>({
  fl:['tile','#f2ead8','#e2d6b8'],wl:['plank','#e8c88a','#c9a46a'],tr:'#6b4a2e',wa:'#2f8f5a',fw:'#6b4a2e',mat:'#2f8f5a',
  sign:['PET SHOP','#ffffff','#2f8f5a',2.6,.5,2.72,5,{border:'#e6b422'}],lights:[[2.5,4],[7.5,4],[5,6.2,.5]],lc:0xfff4dc,
  build(b,cl,add){
   const r=rn(71);
   ixCounter(b,cl,5,3.2,3,.9,'#6b4a2e','#e8d9a0');b(.4,.26,.36,'#333',5.8,1.19,3.2);[[4.2,'#e84a4a'],[4.5,'#3b82f6']].forEach(q=>b(.24,.06,.24,q[1],q[0],1.07,3.35));
   b(.3,.3,.3,'#e8d9a0',4.0,1.2,3.0);b(.12,.12,.02,'#6b4a2e',4.0,1.2,3.16);
   /* aquarium wall, four tanks with sand, plants, a castle and fish */
   [1.6,3.3,6.7,8.4].forEach((x,k)=>{b(1.5,.7,.5,'#2a2a30',x,.35,.3);b(1.5,.9,.5,'#1d3a4a',x,1.15,.3);b(1.4,.8,.02,'*5ac8ff',x,1.15,.56);b(1.4,.12,.02,'#e8d9a0',x,.76,.57);b(1.56,.08,.56,'#2a2a30',x,1.64,.3);b(1.4,.04,.04,'*fff2c0',x,1.6,.58);
    for(let j=0;j<4;j++)b(.14,.07,.02,['#ff8a30','#ffe066','#e84a8a','#7fe3ff'][(j+k)%4],x-.45+j*.3,.95+((j+k)%3)*.17,.58);
    b(.06,.4,.02,'#2e8b57',x+.55,.95,.58);b(.06,.3,.02,'#2e8b57',x+.45,.9,.58);if(k%2==0){b(.28,.22,.02,'#8a8a96',x-.1,.88,.58);b(.1,.1,.02,'#1d3a4a',x-.1,.84,.59)}else{b(.2,.05,.02,'#c0392b',x-.1,.82,.58);b(.12,.12,.02,'#d98a3a',x+.1,.83,.58)}});
   b(.8,.8,.3,'#2a2a30',5,1.0,.18);b(.7,.4,.02,'#5a7a6a',5,1.35,.34);cl(.8,0,9.2,.6);
   /* pets on beds, paw rug and bowls */
   [[.9,4.6,'#9b3a3a',1],[.9,6.2,'#2f6aa8',3]].forEach(q=>{const x=q[0],z=q[1];b(1.1,.16,1.1,q[2],x,.08,z);[[-.5,0,.1,1.1],[.5,0,.1,1.1],[0,-.5,1.1,.1],[0,.5,1.1,.1]].forEach(m=>b(m[2],.12,m[3],ixShade(q[2],.8),x+m[0],.2,z+m[1]));b(.9,.08,.9,'#e8d9a0',x,.2,z);cl(x-.6,z-.6,x+.6,z+.6);
    if(typeof petModel=='function'){const p=mkS([]);petModel(q[3],p);p.scale.setScalar(.62);add(p,x,.24,z,Math.PI/2);if(typeof SFPETS!='undefined')SFPETS.push(p)}});
   [[1.9,4.5],[1.9,5.1],[1.9,6.1]].forEach((q,k)=>{b(.3,.09,.3,k==1?'#e6b422':'#cfd8d5',q[0],.045,q[1]);b(.24,.02,.24,k==1?'#c9a46a':'*5ac8ff',q[0],.095,q[1])});
   b(2.4,.02,1.6,'#2f8f5a',4,.01,5.7);b(2.1,.022,1.3,'#f2ead8',4,.012,5.7);[[-.5,-.2],[-.1,-.4],[.3,-.2],[.7,-.4],[-.6,.3],[-.2,.4]].forEach(q=>{b(.16,.024,.16,'#2f8f5a',4+q[0],.014,5.7+q[1]);b(.07,.024,.07,'#2f8f5a',4+q[0]-.1,.014,5.7+q[1]-.1);b(.07,.024,.07,'#2f8f5a',4+q[0]+.1,.014,5.7+q[1]-.1)});
   /* left wall: leash and toy rack, dog treats shelf */
   b(.06,.6,1.9,'#6b4a2e',.03,2.0,5.4);for(let j=0;j<5;j++){b(.04,.5,.06,['#c0392b','#2f6aa8','#e6b422','#2f8f5a','#e84393'][j],.09,1.95,4.6+j*.35);b(.06,.04,.06,'#cfd3d8',.09,2.25,4.6+j*.35)}
   b(.04,1.6,2.6,'#c9a46a',.03,1.2,2.4);[.5,1.0,1.5,2.0].forEach(y=>{b(.4,.04,2.6,'#8a6a42',.2,y,2.4);for(let k=0;k<9;k++){const c=pk(['#e84a4a','#2f8f5a','#3b82f6','#e6b422','#f4f4f4'],r);b(.2,.22,.2,c,.22,y+.13,1.3+k*.28);b(.21,.06,.21,'#cfd3d8',.22,y+.26,1.3+k*.28)}});cl(0,1.0,.45,3.7);
   /* right side: hamster cage table, toy shelf, bird perch with parrot, cat tree */
   b(1.2,.7,.7,'#a8835c',8.5,.35,2.6);[-.3,.3].forEach(x=>{b(.5,.4,.4,'#bfe9ff',8.5+x,.9,2.6);b(.5,.04,.4,'#c0392b',8.5+x,.72,2.6);b(.05,.2,.02,'#444',8.5+x,.92,2.82);b(.18,.1,.02,'#e8d9a0',8.5+x-.1,.78,2.82)});cl(7.9,2.25,9.1,2.95);
   b(1.8,.9,.5,'#2f8f5a',8.0,.45,3.9);[.3,.65].forEach(y=>b(1.84,.04,.5,'#256f46',8.0,y,3.9));for(let k=0;k<6;k++){b(.2,.2,.2,pk(['#e84a4a','#ffe066','#3b82f6','#ff6ad5'],r),7.3+k*.28,.78,3.95);b(.2,.14,.2,pk(['#e84a4a','#ffe066','#3b82f6','#ff6ad5'],r),7.3+k*.28,.4,3.95)}cl(7.05,3.6,8.95,4.2);
   b(.5,.06,.5,'#555',8.6,.03,5.6);b(.06,1.5,.06,'#555',8.6,.78,5.6);b(.6,.04,.04,'#8a5a36',8.6,1.55,5.6);b(.16,.1,.16,'#e6b422',8.95,1.4,5.6);b(.12,.02,.12,'#c9a46a',8.95,1.46,5.6);cl(8.3,5.3,8.9,5.9);
   if(typeof petModel=='function'){{const pr=mkS([]);petModel(2,pr);pr.scale.setScalar(.45);add(pr,8.5,1.58,5.6,-Math.PI/2);if(typeof SFPETS!='undefined')SFPETS.push(pr)}}
   b(.16,1.4,.16,'#c9a46a',8.4,.7,7.2);b(.8,.08,.8,'#a0522d',8.4,.5,7.2);b(.7,.08,.7,'#a0522d',8.4,1.1,7.2);b(.7,.08,.7,'#a0522d',8.4,1.62,7.2);b(.2,.2,.2,'#e6b422',8.7,1.72,7.45);cl(8,6.8,8.8,7.6);
   if(typeof petModel=='function'){const ct=mkS([]);petModel(0,ct);ct.scale.setScalar(.5);add(ct,8.35,1.66,7.15,-Math.PI/2);if(typeof SFPETS!='undefined')SFPETS.push(ct)}
   /* food aisle: sacks and tins along the front-left */
   for(let k=0;k<3;k++){b(.5,.7,.3,['#c0392b','#2f8f5a','#3b82f6'][k],2.5+k*.6,.35,7.4);b(.4,.1,.02,'#f4f1e6',2.5+k*.6,.5,7.56);b(.52,.04,.32,ixShade(['#c0392b','#2f8f5a','#3b82f6'][k],.8),2.5+k*.6,.72,7.4)}cl(2.1,7.1,4.0,7.7);
   ixFrame(b,.03,2.65,6.4,.9,.4,'#e6b422',['#f4f1e6'],1);ixPlant(b,cl,9.3,.9,.9,'#2f8f5a')}});
})();
