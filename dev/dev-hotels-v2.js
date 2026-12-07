/* WaveFern hotels v2. Only on /dev/ (FW_DEV). ?noint2 skips it. Test hook: window.FW_HOTEL2. Loads right after dev-world-v1.js so its DCITY.mkRoom wrapper is the outermost (dev-abroad-v1 and dev-world-v1 recolour the hotel too).
   The tour-city hotel (lobby + your room, hotelRooms() in 152-tour-city-life.js) looked the same in every country.
   This wraps DCITY.mkRoom for the 'lobby' and 'room' keys only: the floor and wall colours come from the country's
   theme, every box the original builder adds is recoloured through the theme's palette, and before the room is
   flushed the theme's own floor pattern, wall treatment, centrepiece, wall art and signature furniture are added.
   The layout, collisions and every spot (reception, lift, rest sofa, bed, TV, minibar, bath, window, leave) are the
   original ones, so the hotel works exactly as before.
   Themes (from how real hotels in those places are styled):
   ryokan (Japan): pale wood, shoji grids, tatami, tokonoma niche with a scroll, low tea table, stone basin
   hanok (Korea): warm wood posts, hanji lattice, ondol-yellow floor, low table, celadon vases
   chinese (China): red lacquer and gold, moon gate, lattice screens, silk lanterns, blue-and-white vases
   parisian (France): herringbone parquet, white panel mouldings, gilt mirrors, marble, velvet
   palazzo (Italy, Spain): chequered marble, terracotta and cream, arches, frescoed art, tile band
   english (UK, Ireland): dark wood panelling, tartan carpet, leather chesterfields, oil portraits
   nordic (Germany, Netherlands, Sweden, Toronto): pale oak, white, wool, simple lines, design lamps
   deco (New York): black and gold, geometric sunburst panels, terrazzo, brass
   coastal (LA, Miami, Sydney, Melbourne, New Zealand): white-washed wood, sea blue, rattan, palms
   hacienda (Latin America): terracotta tiles, white stucco, colourful textiles, arches, cactus
   arabian (UAE, Egypt, Morocco): gold, arches, mashrabiya screens, brass lanterns, zellige, fountain
   mughal (India): jharokha arches, jewel colours, brass, carved wood, marigold
   tropical (Thailand, Indonesia): teak, rattan, carved panels, orchids, water bowl
   lodge (Nigeria, South Africa, Kenya): warm wood, woven baskets, earthy textiles, carved art */
(function(){
 if(!window.FW_DEV)return;
 if(/[?&]noint2\b/.test(location.search))return;
 const D=window.DCITY;if(!D||typeof D.mkRoom!='function')return;
 const HT=window.FW_HOTEL2={built:{},err:null,theme:null};
 const BY={tyo:'ryokan',osa:'ryokan',sel:'hanok',sha:'chinese',par:'parisian',rom:'palazzo',mad:'palazzo',bcn:'palazzo',lon:'english',man:'english',irl:'english',
  ber:'nordic',ams:'nordic',swe:'nordic',tor:'nordic',nyc:'deco',la:'coastal',mia:'coastal',syd:'coastal',mel:'coastal',nzl:'coastal',
  mex:'hacienda',rio:'hacienda',sao:'hacienda',bue:'hacienda',col:'hacienda',chl:'hacienda',dxb:'arabian',cai:'arabian',mar:'arabian',mum:'mughal',
  bkk:'tropical',idn:'tropical',lag:'lodge',jnb:'lodge',cpt:'lodge',ken:'lodge'};
 /* fl floor, f2 floor pattern, wl wall, w2 lower wall/panels, wd wood, wk dark wood, tp desk top, fb fabric, f3 second fabric,
    rg rug, re rug edge, mt metal, ac accent, lt lamp glow */
 const T={
  ryokan:{fl:'#c9b48a',f2:'#b8a274',wl:'#efe8d8',w2:'#d9c8a4',wd:'#b8925e',wk:'#5a4330',tp:'#d8c49a',fb:'#6a7a5a',f3:'#3a4a5a',rg:'#a8b47a',re:'#5a4330',mt:'#3a3a38',ac:'#a8382a',lt:'#ffe6b0',floor:'tatami',wall:'shoji',centre:'stone'},
  hanok:{fl:'#d8b46a',f2:'#c8a058',wl:'#f2ead8',w2:'#8a5a3a',wd:'#9a6a42',wk:'#5a3a24',tp:'#c89a62',fb:'#4a6a8a',f3:'#b84a4a',rg:'#e8d8b0',re:'#8a5a3a',mt:'#4a4a48',ac:'#6aa89a',lt:'#ffe2a8',floor:'ondol',wall:'lattice',centre:'celadon'},
  chinese:{fl:'#7a2a24',f2:'#5a1e1a',wl:'#f0e2c8',w2:'#a8261e',wd:'#8a2a1e',wk:'#3a1a14',tp:'#2a1a14',fb:'#c8a040',f3:'#a8261e',rg:'#c8302a',re:'#e8c050',mt:'#d8a830',ac:'#2a5aa8',lt:'#ffb070',floor:'plank',wall:'lacquer',centre:'moon'},
  parisian:{fl:'#a8784a',f2:'#8a5e38',wl:'#f2ede4',w2:'#e6dfd2',wd:'#e8e2d6',wk:'#3a2a24',tp:'#e8e4e0',fb:'#3a4a7a',f3:'#a83a4a',rg:'#3a4a7a',re:'#c8a050',mt:'#c9a040',ac:'#a83a4a',lt:'#fff0c8',floor:'herring',wall:'moulding',centre:'flowers'},
  palazzo:{fl:'#e8e2d4',f2:'#7a6a5a',wl:'#f0dcc0',w2:'#c86a3a',wd:'#7a4a2a',wk:'#4a2a1a',tp:'#e8e0d0',fb:'#a83a2a',f3:'#3a6a5a',rg:'#a83a2a',re:'#e8c070',mt:'#b8902a',ac:'#2a6aa8',lt:'#ffe2a8',floor:'check',wall:'tileband',centre:'urn'},
  english:{fl:'#5a2a2a',f2:'#2a4a3a',wl:'#d8ccb0',w2:'#5a3a24',wd:'#5a3a24',wk:'#3a2416',tp:'#2a4a3a',fb:'#6a2a24',f3:'#2a4a3a',rg:'#7a2a2a',re:'#c8a050',mt:'#b8902a',ac:'#2a4a3a',lt:'#ffd890',floor:'tartan',wall:'wainscot',centre:'flowers'},
  nordic:{fl:'#d8c4a0',f2:'#c8b48e',wl:'#f2f0ea',w2:'#e0d4bc',wd:'#d2b88e',wk:'#8a7458',tp:'#f2f0ea',fb:'#8a9aa0',f3:'#d8b06a',rg:'#e8e4da',re:'#b8b0a0',mt:'#2a2a2a',ac:'#d86a4a',lt:'#fff2d8',floor:'plank',wall:'slats',centre:'birch'},
  deco:{fl:'#2a2a2e',f2:'#e8e2d0',wl:'#e8dcc4',w2:'#1e1e22',wd:'#1e1e22',wk:'#0e0e10',tp:'#e8e2d0',fb:'#1e4a4a',f3:'#c9a040',rg:'#1e4a4a',re:'#c9a040',mt:'#d4aa48',ac:'#c9a040',lt:'#ffe2a0',floor:'terrazzo',wall:'sunburst',centre:'deco'},
  coastal:{fl:'#e0d4bc',f2:'#cfc2a8',wl:'#f4f2ec',w2:'#dce8ec',wd:'#e8dcc8',wk:'#a8987e',tp:'#f4f2ec',fb:'#4a8aa8',f3:'#e8b090',rg:'#e8e0cc',re:'#4a8aa8',mt:'#c8b48a',ac:'#e8805a',lt:'#fff4dc',floor:'plank',wall:'beadboard',centre:'palm'},
  hacienda:{fl:'#b8603a',f2:'#9a4a2a',wl:'#f4ecdc',w2:'#2a8aa8',wd:'#6a3a1e',wk:'#3a2010',tp:'#e8d0a0',fb:'#d84a6a',f3:'#e8b030',rg:'#d84a3a',re:'#2a8aa8',mt:'#2a2a2a',ac:'#2aa86a',lt:'#ffd8a0',floor:'terracotta',wall:'talavera',centre:'cactus'},
  arabian:{fl:'#e8dcc8',f2:'#c8a050',wl:'#f2e6d0',w2:'#c8a050',wd:'#7a4a2a',wk:'#3a2416',tp:'#e8dcc8',fb:'#1e5a6a',f3:'#a8261e',rg:'#8a1e2a',re:'#d8a830',mt:'#d8a830',ac:'#1e6a8a',lt:'#ffcc70',floor:'zellige',wall:'arches',centre:'fountain'},
  mughal:{fl:'#efe6d8',f2:'#7a2a4a',wl:'#f4e4c8',w2:'#c8582a',wd:'#6a3a1e',wk:'#3a2010',tp:'#efe6d8',fb:'#7a2a6a',f3:'#e8a020',rg:'#a8261e',re:'#e8a020',mt:'#c9a040',ac:'#2a7a5a',lt:'#ffc870',floor:'inlay',wall:'jharokha',centre:'marigold'},
  tropical:{fl:'#8a5a32',f2:'#6a4224',wl:'#efe2c8',w2:'#7a4e2a',wd:'#8a5a32',wk:'#4a2e18',tp:'#c8a46a',fb:'#3a7a5a',f3:'#e8a040',rg:'#c8b080',re:'#6a4224',mt:'#b88a3a',ac:'#c84a7a',lt:'#ffdca0',floor:'plank',wall:'carved',centre:'waterbowl'},
  lodge:{fl:'#8a5a3a',f2:'#6a4428',wl:'#e8d8bc',w2:'#7a4a2a',wd:'#6a4428',wk:'#3a2416',tp:'#c89a62',fb:'#c8602a',f3:'#e8c060',rg:'#c8602a',re:'#2a2a2a',mt:'#8a6a3a',ac:'#2a7a6a',lt:'#ffcc88',floor:'plank',wall:'woven',centre:'baskets'}};
 HT.T=T;HT.BY=BY;
 const lc=c=>String(c).toLowerCase();
 function themeOf(C){const id=C&&C.d&&C.d.id;return (id&&BY[id])||((C&&C.s&&(C.s.minaret||C.s.desert))?'arabian':(C&&C.s&&C.s.temple)?'ryokan':'nordic')}

 const m0=D.mkRoom;
 D.mkRoom=function(key,x0,z0,w,d,o){
  if(key!=='lobby'&&key!=='room')return m0.apply(this,arguments);
  const C=D.building||D.C;let tn,t;try{tn=themeOf(C);t=T[tn]}catch(e){}
  if(!t)return m0.apply(this,arguments);
  const o2=Object.assign({},o,{floor:t.fl,wall:t.wl});
  const rm=m0.call(this,key,x0,z0,w,d,o2);if(!rm)return rm;
  try{
   const M=recolourMap(key,t,C);const b0=rm.box;rm.box=(w2,h,d2,c,x,y,z,cl)=>b0(w2,h,d2,M[lc(c)]||c,x,y,z,cl);
   const done0=rm.done;rm.done=function(){try{(key==='lobby'?lobby:room)(rm,t,tn,C,b0)}catch(e){HT.err=key+': '+(e&&e.stack||e);console.error('hotel v2 '+key,e)}HT.built[key]=tn;HT.theme=tn;return done0.apply(this,arguments)};
  }catch(e){HT.err='wrap: '+e}
  return rm};

 /* original colours (152-tour-city-life.js hotelRooms) to theme colours */
 function recolourMap(key,t,C){const M={},put=(a,b)=>{M[lc(a)]=b};const acc=(C&&C.s&&C.s.acc)||'#3a5a8a';
  /* dress(): trims made from the wall colour */
  if(key==='lobby'){put(dk('#e8dcc4',.78),dk(t.w2,.9));put(dk('#e8dcc4',.92),dk(t.wl,.9));
   put('#7a2a3a',t.rg);put('#5a3a2a',t.wd);put('#e8d8b0',t.tp);put('#4a2a1a',t.wk);put('#e8c040',t.mt);put('#a8a4a0',dk(t.mt,.85));put('#3a5a6a',t.fb);put('#c8a040',t.mt);put('#8a4a2a',t.f3);
   put('#7a3a2a',t.re);put('#8a5a3a',t.wk);put('#3a8a4a','#3f8a4a')}
  else{put(dk('#efe6d6',.78),dk(t.w2,.9));put(dk('#efe6d6',.92),dk(t.wl,.9));put(dk('#efe6d6',.8),dk(t.w2,.85));put(dk('#9a7452',.86),dk(t.fl,.88));
   put('#6a4a3a',t.wd);put('#4a3226',t.wk);put('#7a5a46',t.wd);put('#8a6a4a',t.wd);put('#3a2a20',t.wk);put('#c8b89a',t.tp);put('#d8b860',t.mt);put('#7a3a2a',t.re);
   [1,.8,.75,1.25,.9,.85,.7,.55].forEach(k=>put(dk(acc,k),dk(t.fb,k)));put(acc,t.fb)}
  return M}

 /* ---------- pieces ---------- */
 const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%1e6)/1e6}};
 /* floor pattern over an area (x0..x1, z0..z1), lying just above the floor */
 function floorPat(rm,t,x0,z0,x1,z1){const B=(w,d,c,x,z)=>rm.box(w,.004,d,c,x,.008,z),W=x1-x0,Dd=z1-z0,f=t.floor,r=hs(f+x0);
  if(f==='tatami'){for(let x=x0;x<x1-.01;x+=1.8)for(let z=z0;z<z1-.01;z+=3.6){const w=Math.min(1.8,x1-x),d=Math.min(3.6,z1-z);B(w-.06,d-.06,(Math.floor(x/1.8)+Math.floor(z/3.6))%2?t.fl:t.f2,x+w/2,z+d/2);B(.06,d,'#3a3a2a',x+.03,z+d/2);B(w,.06,'#3a3a2a',x+w/2,z+.03)}}
  else if(f==='ondol'){for(let x=x0;x<x1-.01;x+=1.2)for(let z=z0;z<z1-.01;z+=1.2){const w=Math.min(1.2,x1-x),d=Math.min(1.2,z1-z);B(w-.04,d-.04,r()<.5?t.fl:t.f2,x+w/2,z+d/2)}}
  else if(f==='herring'){for(let z=z0;z<z1-.01;z+=.6)for(let x=x0,k=0;x<x1-.01;x+=.6,k++){const w=Math.min(.6,x1-x),d=Math.min(.6,z1-z),c=(k+Math.round(z/.6))%2?t.fl:t.f2;if((k+Math.round(z/.6))%2)B(w-.03,.14,c,x+w/2,z+.15),B(w-.03,.14,c,x+w/2,z+.45);else B(.14,d-.03,c,x+.15,z+d/2),B(.14,d-.03,c,x+.45,z+d/2)}}
  else if(f==='check'||f==='terracotta'||f==='zellige'||f==='inlay'){const s=f==='check'?1:f==='terracotta'?.8:1.2;for(let x=x0;x<x1-.01;x+=s)for(let z=z0;z<z1-.01;z+=s){const w=Math.min(s,x1-x),d=Math.min(s,z1-z),i=Math.round((x-x0)/s)+Math.round((z-z0)/s);
    if(f==='check')B(w-.02,d-.02,i%2?t.fl:t.f2,x+w/2,z+d/2);
    else if(f==='terracotta')B(w-.05,d-.05,r()<.3?dk(t.fl,.9):r()<.5?dk(t.fl,1.06):t.fl,x+w/2,z+d/2);
    else{B(w-.04,d-.04,t.fl,x+w/2,z+d/2);if(w>.5&&d>.5&&(f==='inlay'||i%2==0)){B(.36,.36,f==='zellige'?(i%2?t.ac:t.f2):t.f2,x+w/2,z+d/2);B(.16,.16,f==='zellige'?t.re:t.f3,x+w/2,z+d/2)}}}}
  else if(f==='tartan'){B(W,Dd,t.fl,(x0+x1)/2,(z0+z1)/2);for(let x=x0+.5;x<x1;x+=1.2)rm.box(.18,.005,Dd,t.f2,x,.010,(z0+z1)/2);for(let z=z0+.5;z<z1;z+=1.2)rm.box(W,.006,.18,t.f2,(x0+x1)/2,.011,z);for(let x=x0+.9;x<x1;x+=1.2)rm.box(.04,.007,Dd,t.re,x,.013,(z0+z1)/2)}
  else if(f==='terrazzo'){B(W,Dd,t.fl,(x0+x1)/2,(z0+z1)/2);for(let k=0;k<W*Dd*1.6;k++)rm.box(.06,.006,.06,r()<.5?t.f2:t.mt,x0+.1+r()*(W-.2),.012,z0+.1+r()*(Dd-.2));
   for(let x=x0+2;x<x1;x+=4)rm.box(.05,.007,Dd,t.mt,x,.014,(z0+z1)/2)}
  else{/* planks */for(let x=x0;x<x1-.01;x+=.4){const w=Math.min(.4,x1-x);let z=z0+(Math.round(x/.4)%3)*.7;B(.02,Dd,dk(t.fl,.82),x+w,(z0+z1)/2);while(z<z1){const L=Math.min(2.1,z1-z);B(w-.03,.02,dk(t.fl,.86),x+w/2,z);z+=2.1}}}}
 /* wall treatment along the back (z=z0) and left (x=x0) walls between a..b; skip lists ranges that must stay clear */
 function walls(rm,t,x0,z0,w,d,hh,skipX,skipZ){const back=z0+.02,L=x0+.02,free=(v,S)=>!S.some(q=>v>q[0]&&v<q[1]),wl=t.wall;
  const runX=(fn,step)=>{for(let x=x0+step/2;x<x0+w;x+=step)if(free(x,skipX))fn(x)},runZ=(fn,step)=>{for(let z=z0+step/2;z<z0+d;z+=step)if(free(z,skipZ))fn(z)};
  if(wl==='shoji'||wl==='lattice'){const h=Math.min(hh-.6,2.6),c=wl==='shoji'?'#f6f0e2':'#f2e6c8';
   runX(x=>{rm.box(1.1,h,.03,c,x,h/2+.1,back+.02);rm.box(.06,h,.05,t.wk,x-.55,h/2+.1,back+.03);for(let k=1;k<4;k++)rm.box(1.1,.03,.04,t.wk,x,.1+k*h/4,back+.04);rm.box(.03,h,.04,t.wk,x,h/2+.1,back+.04);rm.box(1.1,.08,.06,t.wk,x,h+.12,back+.04)},1.2);
   runZ(z=>{rm.box(.03,h,1.1,c,L+.02,h/2+.1,z);rm.box(.05,h,.06,t.wk,L+.03,h/2+.1,z-.55);for(let k=1;k<4;k++)rm.box(.04,.03,1.1,t.wk,L+.04,.1+k*h/4,z);rm.box(.04,h,.03,t.wk,L+.04,h/2+.1,z);rm.box(.06,.08,1.1,t.wk,L+.04,h+.12,z)},1.2)}
  else if(wl==='moulding'||wl==='wainscot'||wl==='beadboard'||wl==='slats'||wl==='woven'||wl==='carved'){
   const lo=wl==='slats'?hh-.4:1.1;
   runX(x=>{if(wl==='slats'){rm.box(.06,lo,.04,t.wd,x,lo/2,back+.02)}else if(wl==='beadboard'){rm.box(.18,lo,.03,dk(t.w2,(Math.round(x*5)%2)?1:.94),x,lo/2,back+.015)}else if(wl==='woven'){rm.box(.58,lo,.03,(Math.round(x/.6)%2)?t.w2:dk(t.w2,.85),x,lo/2,back+.015);rm.box(.58,.04,.035,t.wk,x,lo*.5,back+.02)}
    else{rm.box(1.1,lo,.03,t.w2,x,lo/2,back+.015);rm.box(.8,lo-.35,.035,dk(t.w2,wl==='moulding'?.94:1.12),x,lo/2,back+.02);if(wl==='carved')rm.box(.3,.3,.04,dk(t.w2,.7),x,lo/2,back+.035);
     if(wl==='moulding'){rm.box(.9,1.1,.02,dk(t.wl,.95),x,2.3,back+.01);rm.box(.8,1,.025,t.wl,x,2.3,back+.015)}}},wl==='slats'?.2:wl==='beadboard'?.2:wl==='woven'?.6:1.2);
   runZ(z=>{if(wl==='slats'){rm.box(.04,lo,.06,t.wd,L,lo/2,z)}else if(wl==='beadboard'){rm.box(.03,lo,.18,dk(t.w2,(Math.round(z*5)%2)?1:.94),L,lo/2,z)}else if(wl==='woven'){rm.box(.03,lo,.58,(Math.round(z/.6)%2)?t.w2:dk(t.w2,.85),L,lo/2,z);rm.box(.035,.04,.58,t.wk,L+.005,lo*.5,z)}
    else{rm.box(.03,lo,1.1,t.w2,L,lo/2,z);rm.box(.035,lo-.35,.8,dk(t.w2,wl==='moulding'?.94:1.12),L+.005,lo/2,z);if(wl==='carved')rm.box(.04,.3,.3,dk(t.w2,.7),L+.02,lo/2,z);
     if(wl==='moulding'){rm.box(.02,1.1,.9,dk(t.wl,.95),L-.005,2.3,z);rm.box(.025,1,.8,t.wl,L,2.3,z)}}},wl==='slats'?.2:wl==='beadboard'?.2:wl==='woven'?.6:1.2);
   if(wl!=='slats'){rm.box(w,.06,.06,t.wk,x0+w/2,lo+.02,back+.03);rm.box(.06,.06,d,t.wk,L+.01,lo+.02,z0+d/2)}}
  else if(wl==='tileband'||wl==='talavera'){const y=1.0;runX(x=>{rm.box(.38,.38,.03,(Math.round(x/.4)%2)?t.w2:t.ac,x,y,back+.015);rm.box(.16,.16,.035,'#f4ecdc',x,y,back+.02)},.4);runZ(z=>{rm.box(.03,.38,.38,(Math.round(z/.4)%2)?t.w2:t.ac,L,y,z);rm.box(.035,.16,.16,'#f4ecdc',L+.005,y,z)},.4);
   rm.box(w,.06,.05,t.wk,x0+w/2,y+.22,back+.02);rm.box(w,.06,.05,t.wk,x0+w/2,y-.22,back+.02);rm.box(.05,.06,d,t.wk,L+.01,y+.22,z0+d/2);rm.box(.05,.06,d,t.wk,L+.01,y-.22,z0+d/2)}
  else if(wl==='arches'||wl==='jharokha'){runX(x=>{arch(rm,t,x,back,0,hh)},2.2);runZ(z=>{arch(rm,t,L,z,1,hh)},2.2)}
  else if(wl==='lacquer'){runX(x=>{rm.box(1.4,1.2,.03,t.w2,x,.6,back+.015);rm.box(1.2,1,.035,dk(t.w2,.8),x,.6,back+.02);rm.box(.5,.5,.04,t.mt,x,.6,back+.03);rm.box(.3,.3,.045,t.w2,x,.6,back+.035)},1.6);runZ(z=>{rm.box(.03,1.2,1.4,t.w2,L,.6,z);rm.box(.035,1,1.2,dk(t.w2,.8),L+.005,.6,z);rm.box(.04,.5,.5,t.mt,L+.01,.6,z);rm.box(.045,.3,.3,t.w2,L+.015,.6,z)},1.6)}
  else if(wl==='sunburst'){runX(x=>{rm.box(1.6,1.3,.03,t.w2,x,.65,back+.015);for(let k=0;k<5;k++)rm.box(.05,1.1-Math.abs(k-2)*.22,.035,t.mt,x-.5+k*.25,.1+(1.1-Math.abs(k-2)*.22)/2,back+.02);rm.box(1.6,.06,.04,t.mt,x,1.3,back+.02)},1.8);
   runZ(z=>{rm.box(.03,1.3,1.6,t.w2,L,.65,z);for(let k=0;k<5;k++)rm.box(.035,1.1-Math.abs(k-2)*.22,.05,t.mt,L+.005,.1+(1.1-Math.abs(k-2)*.22)/2,z-.5+k*.25);rm.box(.04,.06,1.6,t.mt,L+.005,1.3,z)},1.8)}}
 /* a pointed / cusped arch niche (on the back wall when side=0, the left wall when side=1) */
 function arch(rm,t,a,c,side,hh){const h=Math.min(2.8,hh-.8),B=(w,hgt,x,y,cc,dd)=>side?rm.box(.03+(dd||0),hgt,w,cc,a+(dd||0)/2,y,c+x):rm.box(w,hgt,.03+(dd||0),cc,c+x,y,a+(dd||0)/2);
  const col=t.wall==='jharokha'?t.w2:dk(t.wl,.9);B(1.4,h,0,h/2,col,0);B(1.1,h-.3,0,(h-.3)/2+.05,dk(col,.82),.01);
  for(let k=0;k<4;k++){const ww=1.1-k*.26;B(ww,.12,0,h-.25+k*.12,t.wl,.02)}B(1.5,.08,0,h+.06,t.mt,.03);B(.08,h,-.72,h/2,t.mt,.03);B(.08,h,.72,h/2,t.mt,.03);
  if(t.wall==='arches'){for(let i=0;i<4;i++)for(let j=0;j<5;j++)if((i+j)%2)B(.18,.18,-.33+i*.22,.5+j*.3,t.wk,.03)}else{B(.6,.6,0,1.3,t.f3,.025);B(.3,.3,0,1.3,t.mt,.035)}}
 /* a canvas picture: a framed artwork in the theme's style */
 function art(rm,t,tn,face,c,a,b,y0,y1,k){rm.sign(face,c,a,b,y0,y1,128,96,(g,W,H)=>{const r=hs(tn+k),F=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};F(t.mt,0,0,W,H);F('#f4ecdc',6,6,W-12,H-12);
   if(tn==='ryokan'||tn==='hanok'||tn==='chinese'){F('#efe6d2',6,6,W-12,H-12);g.fillStyle='#2a2a2a';for(let i=0;i<5;i++){const x=20+i*18,h=20+r()*40;g.fillRect(x,H-14-h,3,h);g.fillRect(x-6,H-14-h,12,3)}F(t.ac,W-30,14,14,14);g.fillStyle='rgba(60,60,60,.5)';g.beginPath();g.moveTo(10,H-14);g.lineTo(40,30);g.lineTo(70,H-14);g.fill()}
   else if(tn==='arabian'||tn==='mughal'){F(t.wl,6,6,W-12,H-12);for(let i=0;i<6;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?t.ac:t.mt;g.save();g.translate(14+i*20,16+j*20);g.rotate(Math.PI/4);g.fillRect(-5,-5,10,10);g.restore()}}
   else if(tn==='deco'){F('#1e1e22',6,6,W-12,H-12);g.strokeStyle=t.mt;g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.moveTo(W/2,H-8);g.lineTo(8+i*(W-16)/8,10);g.stroke()}F(t.mt,W/2-10,H-24,20,16)}
   else if(tn==='english'||tn==='parisian'||tn==='palazzo'){H&&(()=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#8ab0c8');gr.addColorStop(1,'#e8d8b0');g.fillStyle=gr;g.fillRect(8,8,W-16,H-16);g.fillStyle='#4a6a3a';g.beginPath();g.moveTo(8,H-8);g.lineTo(40,H-40);g.lineTo(80,H-30);g.lineTo(W-8,H-50);g.lineTo(W-8,H-8);g.fill();if(tn!=='palazzo'){g.fillStyle='#3a2a20';g.fillRect(W/2-8,H-60,16,30);g.beginPath();g.arc(W/2,H-64,9,0,7);g.fill()}})()}
   else{for(let i=0;i<5;i++){g.fillStyle=[t.ac,t.fb,t.f3,t.rg,t.mt][i];g.fillRect(10+r()*(W-50),10+r()*(H-40),20+r()*30,14+r()*20)}}
   g.strokeStyle=dk(t.mt,.6);g.lineWidth=4;g.strokeRect(2,2,W-4,H-4)},'h2art'+tn+k)}
 /* big plant in a pot (theme pot colour) */
 const pot=(rm,t,x,z,s,leaf)=>{rm.box(.6*s,.55*s,.6*s,t.wk,x,.28*s,z,1);rm.box(.66*s,.06*s,.66*s,t.mt,x,.56*s,z);leaf=leaf||'#3f8a4a';rm.box(.8*s,.6*s,.8*s,leaf,x,.95*s,z);rm.box(.6*s,.5*s,.6*s,dk(leaf,1.18),x+.1*s,1.4*s,z-.05*s);rm.box(.4*s,.4*s,.4*s,dk(leaf,1.3),x-.05*s,1.75*s,z+.06*s)};
 const palm=(rm,t,x,z)=>{rm.box(.7,.6,.7,t.wk,x,.3,z,1);rm.box(.12,1.8,.12,'#8a6a42',x,1.5,z);[[.7,0],[-.7,0],[0,.7],[0,-.7],[.5,.5],[-.5,-.5]].forEach(([a,b])=>{rm.box(Math.abs(a)>.1?1.1:.25,.06,Math.abs(b)>.1?1.1:.25,'#3f9a4a',x+a*.6,2.4-Math.abs(a*b),z+b*.6)});rm.box(.4,.3,.4,'#4aa858',x,2.5,z)};
 const lantern=(rm,t,x,y,z,c)=>{rm.box(.36,.5,.36,c||t.ac,x,y,z);rm.glow(.28,.42,.28,t.lt,x,y,z);rm.box(.4,.06,.4,t.mt,x,y+.28,z);rm.box(.4,.06,.4,t.mt,x,y-.28,z)};
 const sconce=(rm,t,x,y,z,side)=>{if(side){rm.box(.06,.3,.16,t.mt,x+.03,y,z);rm.glow(.16,.22,.22,t.lt,x+.14,y+.12,z)}else{rm.box(.16,.3,.06,t.mt,x,y,z+.03);rm.glow(.22,.22,.16,t.lt,x,y+.12,z+.14)}};

 /* ---------- the lobby (22 x 14, h 5): desk back-left, lifts back-right, sofas front corners ---------- */
 function lobby(rm,t,tn,C,raw){const x0=rm.x0,z0=rm.z0,w=rm.w,d=rm.d,cx=x0+w/2;
  floorPat(rm,t,x0+.1,z0+.1,x0+w-.1,z0+d-.1);
  walls(rm,t,x0,z0,w,d,5,[[x0+2.2,x0+9.8],[x0+12.6,x0+18.6]],[[z0+d*.3-1.5,z0+d*.3+1.5],[z0+d*.72-1.5,z0+d*.72+1.5]]);
  /* desk front panel in the theme */
  raw(7.04,.9,.04,dk(t.wd,.85),x0+6,.55,z0+3.62);for(let k=0;k<6;k++)raw(.06,.9,.05,t.mt,x0+2.8+k*1.28,.55,z0+3.63);raw(7.3,.06,1.36,t.mt,x0+6,1.32,z0+3);
  /* bell, ledger, flowers on the desk */
  raw(.2,.1,.2,t.mt,x0+4.4,1.36,z0+3.2);raw(.5,.04,.36,'#f4ecdc',x0+7.2,1.33,z0+3.1);raw(.2,.3,.2,t.wk,x0+8.6,1.45,z0+2.9);raw(.4,.3,.4,t.ac,x0+8.6,1.75,z0+2.9);
  /* wall art beside the lifts and above the sofas */
  art(rm,t,tn,'z',z0+.12,x0+10.2,x0+12.2,2.0,3.4,1);art(rm,t,tn,'z',z0+.12,x0+19.2,x0+21.2,2.0,3.4,2);
  [x0+10.6,x0+18.8].forEach(x=>sconce(rm,t,x,3.9,z0+.05,0));
  /* centrepiece in the middle of the rug */
  const X=cx,Z=z0+7.4;centre(rm,t,tn,X,Z);
  /* theme extras by the entrance */
  if(tn==='coastal'||tn==='tropical'||tn==='hacienda'){palm(rm,t,x0+w-1.2,z0+d-2.2)}else pot(rm,t,x0+w-1.2,z0+d-2.2,1.1);
  if(tn==='chinese'||tn==='ryokan'||tn==='hanok'||tn==='arabian'||tn==='mughal'||tn==='tropical'){[x0+1.3,x0+11.2,x0+20.2].forEach(x=>lantern(rm,t,x,3.5,z0+.45))}
  if(tn==='english'||tn==='parisian'||tn==='deco'||tn==='palazzo'){/* tall mirror between the left windows */raw(.06,2.6,1.2,t.mt,x0+.08,2.2,z0+d*.51);raw(.04,2.4,1,'#cfe2ea',x0+.12,2.2,z0+d*.51);raw(.3,.9,1.3,t.wd,x0+.25,.45,z0+d*.51,1)}}

 function centre(rm,t,tn,X,Z){const R=rm.box,col=(x0,z0,x1,z1)=>rm.cols.push([x0,z0,x1,z1]);
  if(tn==='ryokan'){R(2.2,.3,2.2,'#8a8a84',X,.15,Z,1);R(1.8,.04,1.8,'#5a7a8a',X,.31,Z);[[.6,.5,.4],[-.5,-.4,.3],[.2,-.6,.25]].forEach(([a,b,s])=>R(s,s*.8,s,'#6a6a64',X+a,.3+s*.3,Z+b));R(.12,.6,.12,'#5a4330',X-.3,.6,Z+.3);R(.7,.25,.5,'#3a6a3a',X-.3,1,Z+.3);R(.5,.2,.4,'#4a7a4a',X-.1,1.15,Z+.2)}
  else if(tn==='hanok'||tn==='celadon'){R(1.6,.4,1.6,t.wk,X,.2,Z,1);R(1.7,.06,1.7,t.wd,X,.42,Z);[[-.4,0,.7],[.35,.2,.5],[0,-.4,.4]].forEach(([a,b,h])=>{R(.28,h,.28,'#8ac0aa',X+a,.45+h/2,Z+b);R(.18,.08,.18,'#a8d8c4',X+a,.45+h+.04,Z+b)})}
  else if(tn==='chinese'){R(1.8,.5,1.8,t.wk,X,.25,Z,1);R(1.9,.06,1.9,t.mt,X,.52,Z);R(.5,.9,.5,'#e8eef4',X,1,Z);R(.52,.2,.52,'#2a4a9a',X,1.1,Z);R(.3,.12,.3,'#2a4a9a',X,1.5,Z);[-.8,.8].forEach(a=>{R(.06,1.2,.06,t.wk,X+a,1.1,Z+.8);lantern(rm,t,X+a,1.9,Z+.8,'#c8302a')})}
  else if(tn==='parisian'||tn==='english'||tn==='flowers'){R(1.6,.08,1.6,t.wk,X,.8,Z,1);R(.3,.76,.3,t.wk,X,.38,Z);R(.8,.06,.8,t.mt,X,.04,Z);R(.4,.4,.4,t.tp,X,1.04,Z);const fl=tn==='english'?['#e8e0f0','#c84a6a','#f4f0e0']:['#f4e0e8','#e8a0b8','#ffffff'];[[0,0],[.25,.1],[-.2,.18],[.1,-.22],[-.15,-.15]].forEach(([a,b],k)=>R(.3,.3,.3,fl[k%3],X+a,1.45+(k%2)*.12,Z+b));R(.5,.2,.5,'#4a7a4a',X,1.28,Z)}
  else if(tn==='palazzo'||tn==='urn'){R(1.4,.6,1.4,t.tp,X,.3,Z,1);R(1.5,.08,1.5,dk(t.tp,.85),X,.64,Z);R(.7,.6,.7,t.w2,X,1,Z);R(.9,.12,.9,dk(t.w2,.85),X,1.36,Z);R(.8,.5,.8,'#4a7a4a',X,1.66,Z);R(.5,.4,.5,'#5a8a5a',X+.1,2,Z)}
  else if(tn==='nordic'||tn==='birch'){R(2.4,.4,1.2,t.wd,X,.2,Z,1);R(2.44,.04,1.24,dk(t.wd,1.1),X,.42,Z);[-.6,.2,.8].forEach((a,k)=>{R(.1,1.6+k*.3,.1,'#f0ece4',X+a,1.2+k*.15,Z-.2);R(.12,.04,.11,'#2a2a2a',X+a,.9+k*.3,Z-.2)});R(.5,.06,.4,'#e8e4da',X-.2,.47,Z+.25)}
  else if(tn==='deco'){R(1.8,.12,1.8,t.mt,X,.06,Z,1);R(1.4,.9,1.4,'#1e1e22',X,.55,Z);R(1.5,.08,1.5,t.mt,X,1.02,Z);R(.5,.9,.5,t.mt,X,1.5,Z);R(.3,.4,.3,'#e8e2d0',X,2.1,Z);for(let k=0;k<4;k++)R(.06,.6,1.42,t.mt,X-.45+k*.3,.55,Z+.01)}
  else if(tn==='coastal'||tn==='palm'){R(1.8,.4,1.8,'#e8dcc8',X,.2,Z,1);R(1.7,.06,1.7,'#a8c8d8',X,.42,Z);palm(rm,t,X,Z);rm.cols.pop()}
  else if(tn==='hacienda'||tn==='cactus'){R(1.6,.5,1.6,t.fl,X,.25,Z,1);R(1.7,.06,1.7,t.ac,X,.52,Z);R(.3,1.4,.3,'#3a8a4a',X,1.25,Z);R(.2,.6,.2,'#3a8a4a',X+.3,1.2,Z);R(.2,.2,.2,'#3a8a4a',X+.25,.95,Z);R(.2,.5,.2,'#3a8a4a',X-.3,1.4,Z);R(.12,.12,.12,'#e84a8a',X,2,Z)}
  else if(tn==='arabian'||tn==='fountain'){for(let k=0;k<8;k++){const a=k*Math.PI/4;R(.95,.5,.3,'#e8dcc8',X+Math.cos(a)*1.05,.25,Z+Math.sin(a)*1.05)}col(X-1.2,Z-1.2,X+1.2,Z+1.2);R(1.9,.04,1.9,'#3a9ac0',X,.4,Z);R(.5,.9,.5,'#e8dcc8',X,.6,Z);R(.7,.1,.7,t.mt,X,1.08,Z);rm.glow(.16,.4,.16,'#bfe8ff',X,1.3,Z);R(.4,.08,.4,'#3a9ac0',X,1.14,Z)}
  else if(tn==='mughal'||tn==='marigold'){R(2,.06,2,t.mt,X,.03,Z,1);R(1.6,.04,1.6,'#e8a020',X,.07,Z);R(1.1,.05,1.1,'#d8501a',X,.1,Z);R(.6,.06,.6,'#f4e0a0',X,.13,Z);for(let k=0;k<8;k++){const a=k*Math.PI/4;R(.12,.2,.12,t.mt,X+Math.cos(a)*.9,.2,Z+Math.sin(a)*.9);rm.glow(.06,.08,.06,'#ffd070',X+Math.cos(a)*.9,.34,Z+Math.sin(a)*.9)}}
  else if(tn==='tropical'||tn==='waterbowl'){R(1.8,.6,1.8,'#5a5048',X,.3,Z,1);R(1.6,.04,1.6,'#3a7a8a',X,.61,Z);[[.3,.2,'#f4f0f4'],[-.3,-.1,'#e88ac0'],[0,-.4,'#f4f0f4'],[-.2,.35,'#e88ac0']].forEach(([a,b,c])=>R(.22,.04,.22,c,X+a,.64,Z+b));pot(rm,t,X+1.4,Z-1,.8,'#4a9a5a')}
  else{/* lodge: big woven basket cluster and a carved stool */R(1.4,.08,1.4,t.wk,X,.04,Z,1);[[-.4,-.3,.8,.6,t.f3],[.35,-.2,.6,.9,t.fb],[0,.35,.7,.5,t.f3]].forEach(([a,b,s,h,c])=>{R(s,h,s,c,X+a,h/2+.08,Z+b);for(let k=0;k<3;k++)R(s+.02,.05,s+.02,t.wk,X+a,.15+k*h/3,Z+b)})}}

 /* ---------- your room (16 x 12, h 4): bathroom back-left, bed back-middle, window and desk back-right, lounge front-left ---------- */
 function room(rm,t,tn,C,raw){const x0=rm.x0,z0=rm.z0,w=rm.w,d=rm.d;
  floorPat(rm,t,x0+4.6,z0+.1,x0+w-.1,z0+d-.1);floorPat(rm,t,x0+.1,z0+4.7,x0+4.6,z0+d-.1);
  walls(rm,t,x0,z0,w,d,4,[[x0,x0+4.7],[x0+5.5,x0+9.8],[x0+10.2,x0+15.8]],[[z0,z0+4.6],[z0+6.4,z0+10]]);
  /* headboard panel and bedside wall lamps in the theme */
  raw(3.8,.12,.25,t.mt,x0+7.6,2.26,z0+.2);
  if(tn==='ryokan'||tn==='hanok'){/* tokonoma niche with a hanging scroll and ikebana, low tea table with cushions in the free corner */
   art(rm,t,tn,'x',x0+.12,z0+4.95,z0+6.05,1.0,2.7,3);raw(.3,.12,1.3,t.wd,x0+.2,.06,z0+5.5);raw(.14,.3,.14,'#e8e4d8',x0+.2,.27,z0+5.5);raw(.3,.24,.3,'#a8382a',x0+.2,.52,z0+5.5);
   raw(1.6,.3,1,t.wd,x0+12.6,.15,z0+7.6,1);raw(1.64,.04,1.04,t.wk,x0+12.6,.32,z0+7.6);[[-1.1,0],[1.1,0],[0,.9]].forEach(([a,b])=>raw(.7,.1,.7,t.fb,x0+12.6+a,.05,z0+7.6+b));raw(.2,.12,.2,'#e8e4d8',x0+12.4,.4,z0+7.5);raw(.14,.1,.14,'#8ac0aa',x0+12.8,.39,z0+7.7)}
  else if(tn==='chinese'){/* moon window frame round the art and a lacquer cabinet with a vase */raw(1.4,1.1,.6,t.w2,x0+13,.55,z0+7.2,1);raw(1.44,.06,.64,t.mt,x0+13,1.12,z0+7.2);raw(.3,.6,.3,'#e8eef4',x0+13,1.45,z0+7.2);raw(.32,.16,.32,'#2a4a9a',x0+13,1.5,z0+7.2);lantern(rm,t,x0+14.6,2.6,z0+.6,'#c8302a')}
  else if(tn==='arabian'||tn==='mughal'){/* floor cushions round a brass tray table, lanterns */raw(1.2,.06,1.2,t.mt,x0+12.8,.5,z0+7.4,1);raw(.2,.45,.2,t.wk,x0+12.8,.25,z0+7.4);[[-1,0,t.fb],[1,0,t.f3],[0,1,t.fb]].forEach(([a,b,c])=>{raw(.8,.25,.8,c,x0+12.8+a,.13,z0+7.4+b);raw(.6,.04,.6,t.mt,x0+12.8+a,.27,z0+7.4+b)});lantern(rm,t,x0+11.6,3.0,z0+.5);lantern(rm,t,x0+14.8,2.7,z0+7.4)}
  else if(tn==='english'){/* wingback armchair, side table with a lamp and books */raw(.9,.45,.9,t.f3,x0+12.6,.23,z0+7.4,1);raw(.9,.8,.2,t.f3,x0+12.6,.85,z0+7);[-.45,.45].forEach(a=>raw(.15,.6,.9,dk(t.f3,.85),x0+12.6+a,.6,z0+7.4));raw(.6,.6,.6,t.wd,x0+13.6,.3,z0+6.6,1);raw(.14,.3,.14,t.mt,x0+13.6,.75,z0+6.6);rm.glow(.36,.3,.36,t.lt,x0+13.6,1.05,z0+6.6);[0,1,2].forEach(k=>raw(.35,.08,.25,['#6a2a24','#2a4a3a','#c8a050'][k],x0+13.5,.64+k*.08,z0+6.75))}
  else if(tn==='parisian'||tn==='deco'||tn==='palazzo'){/* gilt mirror over a console and a velvet chaise */raw(1.6,.06,.5,t.tp,x0+12.8,.85,z0+7.2,1);[-.7,.7].forEach(a=>raw(.06,.82,.06,t.mt,x0+12.8+a,.42,z0+7.2));raw(.3,.3,.3,t.ac,x0+12.6,1.03,z0+7.2);raw(1.2,.5,.6,t.f3,x0+12.6,.25,z0+8.6,1);raw(.3,.7,.6,t.f3,x0+12.05,.6,z0+8.6)}
  else if(tn==='coastal'||tn==='tropical'){/* rattan lounge chair and a palm */raw(.9,.4,.9,'#c8a46a',x0+12.6,.2,z0+7.4,1);for(let k=0;k<5;k++)raw(.92,.02,.92,'#a8844a',x0+12.6,.06+k*.08,z0+7.4);raw(.8,.1,.8,'#f4f2ec',x0+12.6,.44,z0+7.4);raw(.9,.6,.15,'#c8a46a',x0+12.6,.75,z0+7);palm(rm,t,x0+14.4,z0+6.2)}
  else if(tn==='hacienda'||tn==='lodge'){/* woven throw on the bed foot, a wooden chest and a pot */raw(3.24,.04,.9,t.f3,x0+7.6,.75,z0+4.1);for(let k=0;k<4;k++)raw(.12,.042,.9,t.ac,x0+6.4+k*.8,.76,z0+4.1);raw(1.3,.6,.6,t.wd,x0+12.8,.3,z0+7.2,1);raw(1.34,.06,.64,t.mt,x0+12.8,.62,z0+7.2);[-.4,.4].forEach(a=>raw(.1,.1,.02,t.mt,x0+12.8+a,.4,z0+7.51));pot(rm,t,x0+14.6,z0+7.2,.8)}
  else{/* nordic: sheepskin, a lounge chair, a slim floor lamp */raw(1.2,.02,.9,'#f4f2ec',x0+12.6,.02,z0+7.6);raw(.8,.4,.8,t.fb,x0+12.6,.3,z0+7.4,1);raw(.8,.5,.12,t.fb,x0+12.6,.75,z0+7.05);[[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]].forEach(([a,b])=>raw(.05,.1,.05,t.wd,x0+12.6+a,.05,z0+7.4+b));raw(.04,1.6,.04,'#2a2a2a',x0+13.6,.8,z0+6.6);rm.glow(.3,.2,.3,t.lt,x0+13.6,1.65,z0+6.6)}
  /* art on the lounge side of the left wall (the TV hangs further front) and a second piece by the door */
  art(rm,t,tn,'x',x0+.12,z0+10.3,z0+11.7,1.4,2.5,5);
}
})();
