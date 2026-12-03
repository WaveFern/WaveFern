/* ---------- v56: garage exterior ----------
   Dresses the plain grey garage box (19-v6...js, door at x 22.5 z 7.04, front wall z 7, east wall x 27.5) with a stepped red roof, fascia,
   corner posts, siding, side windows, a roller door with a sign and lamps, forecourt markings and props. Everything is one merged mesh
   (boxGeo, 38-city-detail.js, same material SBM as the street details) plus two glowing lamps, all pushed into GARM so the existing
   garageSync() hides it until the garage is bought. The old GARAGE label (GLBL) moves onto the new sign. Nothing here is solid. */
{const bv=buildVenues;buildVenues=function(){bv();try{
 const L=[],a=(...b)=>L.push(b),W='#f4f1ea',D='#22252b',Y='#e6b422',G='#868c94';
 /* roof: three steps, fascia, gutter, downpipe, AC unit, vent pipe */
 a(9.6,.22,5.2,'#8a3b32',22.5,3.56,4.25);a(8.2,.2,4.2,'#9c463b',22.5,3.77,4.25);a(6.4,.18,3.2,'#a8503f',22.5,3.96,4.25);
 a(10.5,.18,.12,W,22.5,3.22,7.28);a(.12,.18,6,W,27.72,3.22,4.25);a(10.5,.08,.14,'#7d8288',22.5,3.06,7.32);a(.08,3,.08,'#7d8288',27.62,1.5,7.22);
 a(1.2,.5,.9,'#c3c7cc',24.6,4.3,3.4);a(.7,.05,.6,'#4a4f55',24.6,4.57,3.4);a(.25,.8,.25,'#7d8288',20,4.25,3);
 /* walls: plinth, corner posts, siding lines on the front and the east wall */
 a(10.1,.5,.1,'#6b7078',22.5,.25,7.04);a(.1,.5,5.6,'#6b7078',27.54,.25,4.25);a(.3,3.2,.3,W,27.5,1.6,7);a(.3,3.2,.3,W,17.5,1.6,7);
 [.9,1.3,1.7,2.1,2.5,2.9].forEach(y=>{a(10,.04,.04,G,22.5,y,7.02);a(.04,.04,5.5,G,27.52,y,4.25)});
 /* roller door: frame, panel lines, window row, handle, hazard strip along the bottom */
 a(.25,2.75,.12,W,20.3,1.375,7.08);a(.25,2.75,.12,W,24.7,1.375,7.08);a(4.7,.25,.12,W,22.5,2.62,7.08);
 for(let y=.3;y<2.4;y+=.3)a(4,.05,.04,'#7a8088',22.5,y,7.12);
 [-1.35,-.45,.45,1.35].forEach(o=>a(.8,.3,.04,'#bfe3ff',22.5+o,2.15,7.13));a(.5,.08,.05,D,22.5,1,7.14);
 for(let i=0;i<10;i++)a(.4,.12,.04,i%2?D:Y,20.7+i*.4,.1,7.13);
 /* sign board over the door (the GARAGE label sits on it) and two lamp arms */
 a(4.6,.5,.16,D,22.5,2.97,7.14);a(4.7,.05,.17,Y,22.5,3.25,7.14);a(4.7,.05,.17,Y,22.5,2.72,7.14);
 [20.8,24.2].forEach(x=>{a(.1,.1,.4,D,x,3.4,7.3);a(.5,.08,.3,D,x,3.33,7.45)});
 [19.9,25.1].forEach(x=>a(.12,.34,.12,D,x,2.1,7.06));
 /* east windows with frame and sill, vent */
 [2.8,5.4].forEach(z=>{a(.08,1.05,1.35,W,27.52,1.9,z);a(.05,.9,1.2,'#bfe3ff',27.55,1.9,z);a(.05,.9,.06,W,27.57,1.9,z);a(.14,.08,1.5,'#bdb6aa',27.57,1.4,z)});a(.04,.4,.6,'#555',27.52,2.85,4.1);
 /* forecourt: pad extension, yellow front edge, hazard apron at the door, white bay lines, stop line, concrete seams */
 a(1.2,.05,6,'#7a8087',27.1,-.01,9);a(10,.02,.12,Y,22.5,.03,6.15);
 for(let i=0;i<9;i++)a(.5,.02,.5,i%2?D:Y,20.5+i*.5,.03,7.4);
 [20.7,24.3].forEach(x=>a(.1,.02,3.2,'#f2f2f2',x,.03,10));a(10,.02,.1,'#f2f2f2',22.5,.03,11.8);
 [8.2,10.2].forEach(z=>a(10,.01,.04,'#6a7077',21.5,.027,z));
 /* props: tyre stacks, cones, oil drums, planter, shrubs along the east wall */
 [[19.2,7.55,3],[18.55,7.6,2]].forEach(([x,z,n])=>{for(let i=0;i<n;i++)a(.7,.22,.7,'#2a2d31',x,.11+.22*i,z)});
 [[25.2,7.7],[25.6,8.1]].forEach(([x,z])=>{a(.3,.1,.3,'#ff8a30',x,.05,z);a(.2,.35,.2,'#ff8a30',x,.27,z);a(.22,.08,.22,'#fff',x,.27,z)});
 [['#c0392b',26.3,7.5],['#2d5a8d',26.95,7.45]].forEach(([c,x,z])=>{a(.6,.9,.6,c,x,.45,z);a(.62,.08,.62,'#2a2d31',x,.6,z)});
 a(.9,.4,.5,'#8a5a36',18.4,.2,7.4);a(.8,.25,.4,'#2e7d32',18.4,.5,7.4);['#ff6ad5','#ffe066','#fff','#ff8a30'].forEach((c,i)=>a(.14,.14,.14,c,18.1+i*.2,.68,7.4));
 [2.4,4.1,5.8].forEach(z=>{a(.6,.5,.6,'#2e7d32',27.95,.25,z);a(.4,.3,.4,'#3a9a3f',27.95,.6,z)});
 const m=new THREE.Mesh(boxGeo(L),SBM);WORLD.add(m);GARM.push(m);
 [20.8,24.2].forEach(x=>GARM.push(B(WORLD,.4,.06,.2,'*#ffe9a8',x,3.28,7.45)));[19.9,25.1].forEach(x=>GARM.push(B(WORLD,.2,.12,.2,'*#ffe9a8',x,1.9,7.12)));
 if(GLBL){GLBL.position.set(22.5,2.97,7.3);GLBL.scale.set(3.6,3.6*48/256,1);GLBL.material.depthTest=true}
}catch(e){console.error('garage exterior',e)}}}
