/* WaveFern dev: THE GREEN PRESENT PRIZES (Christmas part two). Live in the game (same date gate as Santa's Lodge, FW_LODGE_LIVE), loads right before dev-workshop-v1.js. ?noworkshop skips it.

   What the Chief Elf's green presents hold (dev-workshop-v1.js rolls them with the lodge's rarity odds). Nothing here is sold anywhere:
   the cars and pets are flagged xm like the lodge ones, so the shops, the pet menu and the garage paint shop leave them out.
   LEGENDARY  Workshop Express (a steam-engine car), Marshal the Nutcracker (pet), Workshop Clock Tower, Workshop Snow Globe
   EPIC       Toy Box Racer (a wind-up tin car), Boing the Jack-in-the-Box (pet), Toy Conveyor Belt, Star Rocket Ride, Gift Wrapping Station
   EXOTIC     Tinker the Wind-up Robot (pet), Jack-in-the-Box, Elf Toy Shelf, Toy Paint Station
   RARE       Patch the Teddy Bear (pet), Letter Block Tower, Toy Drum Stool, Toy Sack Seat, Clockwork Gear Clock, Ribbon Spool Lamp
   Cars are the game's own car bodies (39-car-models.js carGeo, styles 3 and 1) recoloured with toy parts added, one mesh each. Pets are on the
   58-pets.js rig (ptGeo parts, petAnim) with their own moves on top. Furniture is box lists in F (hidden from Amazoom like the lodge's); the
   moving parts of animated pieces are built in their fx (furniture boxes are merged into one mesh before fx runs).
   Saves: cars and pets are indices in CARS / PETS, appended after the lodge's (this file must keep its place in index.html and its order); furniture keys ew_* in S.inv.
   HOOK window.FW_WORKSHOP_ITEMS = {list, byTier(t), CAR1, CAR2, PETS}. */
(function(){
if(!(window.FW_LODGE_LIVE&&window.FW_LODGE_LIVE())||/[?&]noworkshop/.test(location.search))return;
if(typeof THREE=='undefined'||typeof F=='undefined'||typeof CARS=='undefined'||typeof PETS=='undefined'||typeof ptGeo!='function'||typeof carList!='function'||typeof carBuild!='function'||!window.FW_LODGE_ITEMS)return;
const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('workshop items '+t,e)}}};
const RED='#d23a3a',RDD='#a52a2a',WHT='#f6f6f6',GRN='#2f9e4f',DKG='#1f6e36',GOLD='#e8b923',GLD2='#c8961a',BRN='#8d5a2b',INK='#1a1a1a',WD='#b57d46',WD2='#9a6334',WD3='#c99258',WDK='#5a3418',BLU='#2f6fb5',YEL='#f1c40f',SIL='#c8ced6',SIL2='#9aa3ad';

/* ============================================================ CARS ============================================================ */
/* TOY BOX RACER (Epic): a wind-up tin toy car on the low sports body (style 3) in toy red with a cream roof: a big brass wind-up key turning
   up from the roof, a racing roundel with a 7 on each door, rows of tin rivets, a yellow bonnet stripe, chunky toy headlights and gold rims. */
function racerGeo(){const S=CSPEC[3],R0='#d8342c',CR='#fff1d0',{L,W,yh,yhf,yb,cab}=S,[zr0,zr1,zf1,zf0,yt]=cab,Wc=W*S.cw;
 const base=carRecol(carGeo(3,R0),{'#c9ced6':GOLD});
 return carJoin(base,carBuild(({box,cyl,wheel})=>{
  /* cream tin roof with a seam, and the wind-up key: stem, collar and two flat loops */
  box(Wc+.02,.03,zf1-zr1+.04,0,yt+.012,(zf1+zr1)/2,CR,0);box(.02,.035,zf1-zr1+.05,0,yt+.02,(zf1+zr1)/2,'#e0cfa8',1);
  const kz=(zf1+zr1)/2-.04;cyl(.05,.05,.2,0,yt+.12,kz,GOLD,0,8);cyl(.09,.09,.04,0,yt+.04,kz,GLD2,0,10);box(.06,.06,.06,0,yt+.25,kz,GOLD,0);
  [-1,1].forEach(s=>{box(.2,.05,.03,s*.12,yt+.3,kz,GOLD,0);box(.05,.18,.03,s*.21,yt+.36,kz,GOLD,0);box(.2,.05,.03,s*.12,yt+.43,kz,GOLD,0);box(.08,.08,.035,s*.1,yt+.36,kz,'#7a5a10',1)});
  /* yellow racing stripe over the bonnet and boot */
  box(.18,.012,L/2-zf0,0,yhf+.03,(L/2+zf0)/2,YEL,0);box(.18,.012,-L/2-zr0+.05,0,yh+.006,(zr0-L/2)/2+.02,YEL,0);
  /* door roundels with a 7 */
  [-1,1].forEach(s=>{const x=s*(W/2+.012),y=(yh+yb)/2+.03,z=-.06;wheel(.15,.012,x,y,z,WHT,0,16);wheel(.17,.008,x-s*.004,y,z,INK,1,16);
   box(.014,.035,.13,x+s*.006,y+.06,z,INK,1);box(.014,.14,.035,x+s*.006,y-.01,z+.045,INK,1)});
  /* tin rivets along the sills and around the wheel arches */
  [-1,1].forEach(s=>{for(let i=0;i<11;i++)box(.02,.03,.03,s*(W/2+.01),yb+.1,-L/2+.18+i*(L-.36)/10,SIL,0)});
  /* chunky toy headlights and round tail lights */
  [-1,1].forEach(s=>{wheel(.07,.06,s*(W/2-.17),yhf-.05,L/2+.02,SIL,0,10);box(.1,.1,.02,s*(W/2-.17),yhf-.05,L/2+.05,'#fff6c8',2);box(.09,.09,.02,s*(W/2-.15),yh-.06,-L/2-.012,'#ff3b3b',2)});
  /* a little pull-string ring at the back */
  box(.02,.08,.02,0,yb+.08,-L/2-.06,'#d0d0d0',1);box(.08,.02,.02,0,yb+.04,-L/2-.1,RED,0)}))}

/* WORKSHOP EXPRESS (Legendary): a steam engine for the road on the saloon body (style 1) in engine green with red frames: a boiler with gold
   bands along the bonnet, a flared smokestack, a brass bell and whistle, a red cowcatcher, a big lit lamp, side rods on the wheels and No. 25. */
function expressGeo(){const S=CSPEC[1],G0='#1f6b3a',{L,W,r,yb,yh,yhf,fo,ro,cab}=S,[zr0,zr1,zf1,zf0,yt]=cab,Wc=W*S.cw;
 const base=carRecol(carGeo(1,G0),{'#c9ced6':RED,'#2b2c30':'#2a2a2e'});
 return carJoin(base,carBuild(({box,cyl,wheel,cone})=>{
  const bz0=zf0-.05,bz1=L/2+.05,bc=(bz0+bz1)/2,bl=bz1-bz0,by=yhf+.17;
  /* boiler with gold bands and a smokebox door at the front */
  cyl(.2,.2,bl,0,by,bc,G0,0,14,Math.PI/2);[bz0+.05,bc,bz1-.06].forEach(z=>cyl(.212,.212,.04,0,by,z,GOLD,0,14,Math.PI/2));
  cyl(.19,.19,.04,0,by,bz1+.02,'#2a2a2e',1,14,Math.PI/2);cyl(.05,.05,.03,0,by,bz1+.05,GOLD,0,8,Math.PI/2);
  /* smokestack: flared top, red band; steam dome and whistle */
  cyl(.07,.08,.28,0,by+.3,bz1-.14,'#2a2a2e',1,10);cyl(.12,.07,.1,0,by+.48,bz1-.14,'#2a2a2e',1,10);cyl(.125,.125,.025,0,by+.53,bz1-.14,RED,0,10);
  cyl(.08,.09,.1,0,by+.22,bc-.04,GOLD,0,10);box(.025,.12,.025,.07,by+.3,bc-.1,GOLD,0);box(.04,.03,.04,.07,by+.37,bc-.1,GOLD,0);
  /* the bell in a little red frame on the roof */
  [-1,1].forEach(s=>box(.02,.14,.02,s*.07,yt+.07,(zf1+zr1)/2,RED,0));box(.18,.02,.03,0,yt+.14,(zf1+zr1)/2,RED,0);cone(.06,.09,0,yt+.08,(zf1+zr1)/2,GOLD,0);
  /* cab roof canopy overhang and a gold line */
  box(Wc+.12,.03,zf1-zr1+.16,0,yt+.015,(zf1+zr1)/2,'#8f2420',0);box(Wc+.13,.012,zf1-zr1+.17,0,yt+.002,(zf1+zr1)/2,GOLD,0);
  /* cowcatcher: slanted red slats under the nose */
  for(let i=0;i<7;i++){const x=-W/2+.12+i*(W-.24)/6;box(.04,.2,.03,x,yb+.02,L/2+.12,RED,0,-.6)}box(W-.1,.04,.05,0,yb+.11,L/2+.07,RED,0);
  /* the big lamp on the smokebox */
  box(.14,.12,.08,0,by+.27,bz1+.03,'#2a2a2e',1);box(.1,.08,.02,0,by+.27,bz1+.075,'#fff1a8',2);
  /* side rods linking the wheels, red frames and the number plate */
  [-1,1].forEach(s=>{const x=s*(W/2+.03);box(.025,.035,fo-ro,x,r,(fo+ro)/2,SIL,0);box(.03,.05,.05,x,r,fo,RED,0);box(.03,.05,.05,x,r,ro,RED,0);
   box(.012,.11,.3,s*(W/2+.008),(yh+yb)/2+.04,zr0+.15,'#1a1a1a',1);box(.014,.07,.08,s*(W/2+.011),(yh+yb)/2+.04,zr0+.06,GOLD,0);box(.014,.07,.08,s*(W/2+.011),(yh+yb)/2+.04,zr0+.24,GOLD,0);
   for(let i=0;i<6;i++)box(.012,.03,.03,s*(W/2+.008),yb+.06,-L/2+.25+i*.36,GOLD,0)});
  /* coal tender lip at the back with coal */
  box(W-.1,.08,.06,0,yh+.04,-L/2+.06,'#2a2a2e',1);for(let i=0;i<6;i++)box(.1,.05,.08,-W/2+.2+i*.13,yh+.05,-L/2+.14+(i%2)*.04,'#1a1a1a',1)}))}

const CAR1=CARS.length;CARS.push({n:'Toy Box Racer',p:160000,c:'#d8342c',top:38,mph:110,xm:1,ews:1});
const CAR2=CARS.length;CARS.push({n:'Workshop Express',p:280000,c:'#1f6b3a',top:36,mph:105,xm:1,ews:1});
const CG={},MYC={[CAR1]:[racerGeo,3],[CAR2]:[expressGeo,1]};
{const c0=carList;carList=function(i,cc,fixed){if(MYC[i]&&cc===undefined){const st=MYC[i][1],S=CSPEC[st],a=[[S.W,S.yh-S.yb,S.L,CARS[i].c,0,(S.yh+S.yb)/2,0]];
  a.forEach=function(cb){const m=cb([1,1,1,'#fff',0,0,0]);if(m&&m.isMesh){m.geometry=CG[i]||(CG[i]=MYC[i][0]());m.material=carMats();m.scale.set(1,1,1)}};return a}
 return c0.apply(this,arguments)}}

/* ============================================================ PETS ============================================================ */
/* Four toys come to life, on the same 58-pets.js rig as the lodge pets (parts with pivots, ptGeo, blinking eyes). */
const PX={};
const mkPart=S=>(n,par,p,f,eye)=>{const L=[];f(L);S[n]={n,par,p,L,eye}};
/* PATCH THE TEDDY BEAR (Rare): a well-loved teddy with a stitched-on blue patch, one button eye, a red bow tie and a waddle */
function teddy(){const S={},part=mkPart(S),C='#b07a46',C2='#9a6636',M='#e8c9a0',ST='#5a3418';
 part('body','R',[0,.2,0],L=>{ptp(L,C,.34,.32,.28,0,.32,0,.28,.24);pbx(L,M,.22,.2,.03,0,.3,.13);pbx(L,'#5b8fd0',.09,.09,.02,.06,.36,.148);
  [[-.01,.405],[.13,.405],[-.01,.315],[.13,.315]].forEach(([x,y])=>pbx(L,ST,.025,.006,.01,x-.0,y,.16));pbx(L,ST,.006,.07,.012,.0,.36,.158);
  pbx(L,C2,.006,.26,.012,0,.32,.142);pbx(L,RED,.18,.05,.04,0,.5,.14);pbx(L,RED,.09,.07,.04,-.07,.5,.15);pbx(L,RED,.09,.07,.04,.07,.5,.15);pbx(L,'#8f2420',.05,.05,.045,0,.5,.155)});
 part('head','R',[0,.5,0],L=>{ptp(L,C,.3,.26,.26,0,.64,0,.28,.24);pbx(L,M,.14,.1,.08,0,.6,.13);pbx(L,'#3a2010',.06,.04,.03,0,.63,.175);pbx(L,ST,.006,.04,.01,0,.595,.172);
  pbx(L,ST,.05,.008,.01,-.02,.575,.172,0,0,.4);pbx(L,ST,.05,.008,.01,.02,.575,.172,0,0,-.4);pbx(L,C2,.2,.01,.02,0,.77,.08)});
 part('eyes','head',[0,.68,.13],L=>{pbx(L,'#141414',.05,.05,.01,-.07,.68,.132);pbx(L,'#ffffff',.014,.014,.011,-.06,.69,.136);
  /* the button eye, sewn on with a cross */
  pbx(L,'#3a5ad0',.06,.06,.012,.07,.68,.132);pbx(L,'#ffffff',.04,.008,.013,.07,.68,.138,0,0,.785);pbx(L,'#ffffff',.04,.008,.013,.07,.68,.138,0,0,-.785)},1);
 [-1,1].forEach((s,i)=>part('ear'+i,'head',[s*.12,.76,0],L=>{pbx(L,C,.1,.1,.05,s*.13,.78,0);pbx(L,M,.06,.06,.01,s*.13,.78,.028)}));
 [-1,1].forEach((s,i)=>part('arm'+i,'body',[s*.16,.45,0],L=>{pseg(L,C,[s*.16,.45,0],[s*.22,.26,.04],.09,.08);pbx(L,M,.07,.04,.05,s*.22,.24,.05)}));
 [-1,1].forEach((s,i)=>part('leg'+i,'R',[s*.09,.2,0],L=>{pbx(L,C,.12,.2,.14,s*.09,.1,.01);pbx(L,M,.1,.08,.02,s*.09,.05,.085)}));
 return S}
/* TINKER THE WIND-UP ROBOT (Exotic): a tin robot with a glowing visor, a bulb on his antenna, rivets, claw hands and a turning key in his back */
function robot(){const S={},part=mkPart(S),T='#b8c0c9',T2='#8c96a2',T3='#d6dce2';
 part('body','R',[0,.24,0],L=>{pbx(L,T,.32,.3,.24,0,.38,0);pbx(L,T2,.34,.04,.26,0,.24,0);pbx(L,T2,.24,.18,.02,0,.4,.125);
  [[-.06,'#ff5a3a'],[0,'#46e083'],[.06,'#ffd23f']].forEach(([x,c])=>pbx(L,c,.035,.035,.02,x,.44,.135));for(let i=0;i<3;i++)pbx(L,'#2a3038',.18,.014,.02,0,.37-i*.03,.135);
  [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>pbx(L,T3,.025,.025,.025,a*.14,.38+b*.12,.125));pbx(L,GOLD,.3,.03,.22,0,.535,0)});
 part('head','R',[0,.55,0],L=>{pbx(L,T3,.26,.2,.22,0,.66,0);pbx(L,'#2a3038',.21,.07,.02,0,.67,.115);[-1,1].forEach(s=>{pbx(L,GOLD,.04,.1,.1,s*.15,.66,0);pbx(L,T2,.02,.02,.02,s*.17,.66,.0)});
  pbx(L,T2,.03,.12,.03,0,.82,0);pbx(L,'#5a6470',.18,.03,.03,0,.585,.115);for(let i=0;i<4;i++)pbx(L,'#ffffff',.02,.02,.012,-.045+i*.03,.585,.128)});
 part('eyes','head',[0,.67,.12],L=>{pbx(L,'#7dfcff',.07,.04,.012,-.05,.67,.12);pbx(L,'#7dfcff',.07,.04,.012,.05,.67,.12);pbx(L,'#ff4b4b',.06,.06,.06,0,.9,0)},1);
 part('key','body',[0,.4,-.12],L=>{pbx(L,GOLD,.03,.03,.1,0,.4,-.16);pbx(L,GOLD,.2,.06,.02,0,.4,-.21);pbx(L,GOLD,.06,.12,.02,-.1,.4,-.21);pbx(L,GOLD,.06,.12,.02,.1,.4,-.21)});
 [-1,1].forEach((s,i)=>part('arm'+i,'body',[s*.18,.5,0],L=>{pbx(L,GOLD,.06,.06,.06,s*.19,.5,0);pseg(L,T2,[s*.2,.49,0],[s*.22,.3,.02],.05,.05);pbx(L,T,.07,.04,.07,s*.22,.28,.02);
  pbx(L,'#5a6470',.02,.06,.04,s*.2,.24,.02);pbx(L,'#5a6470',.02,.06,.04,s*.24,.24,.02)}));
 [-1,1].forEach((s,i)=>part('leg'+i,'R',[s*.08,.24,0],L=>{pbx(L,T2,.08,.16,.08,s*.08,.15,0);pbx(L,T,.12,.06,.16,s*.08,.03,.02);pbx(L,GOLD,.09,.02,.09,s*.08,.235,0)}));
 return S}
/* BOING THE JACK-IN-THE-BOX (Epic): a painted box that hops along on little feet; now and then the lid flips up and Jack springs out */
function jack(){const S={},part=mkPart(S),A='#2f6fb5',B2='#e84393',Y='#f1c40f',G='#2e9e55',SK='#f6cba8';
 part('body','R',[0,.1,0],L=>{pbx(L,A,.36,.3,.36,0,.26,0);[[0,0,.181,.3,.26,.01,B2],[0,0,-.181,.3,.26,.01,Y],[.181,0,0,.01,.26,.3,G],[-.181,0,0,.01,.26,.3,RED]].forEach(([x,_,z,w,h,d,c])=>pbx(L,c,w,h,d,x,.26,z));
  /* a star on the front, dots on the sides */
  pbx(L,Y,.1,.03,.012,0,.27,.188);pbx(L,Y,.03,.1,.012,0,.27,.188);pbx(L,Y,.06,.06,.012,0,.27,.189,0,0,.785);
  [-1,1].forEach(s=>{pbx(L,WHT,.012,.05,.05,s*.188,.3,.06);pbx(L,WHT,.012,.05,.05,s*.188,.22,-.06)});
  [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>pbx(L,GOLD,.04,.32,.04,a*.17,.26,b*.17));pbx(L,GOLD,.38,.03,.38,0,.1,0);
  /* the crank on the right side */
  pbx(L,GOLD,.06,.03,.03,.21,.26,0);pbx(L,GOLD,.02,.1,.02,.24,.22,0);pbx(L,RED,.03,.05,.03,.24,.16,0)});
 part('lid','R',[0,.41,-.18],L=>{pbx(L,A,.37,.04,.37,0,.43,0);pbx(L,GOLD,.38,.015,.38,0,.41,0);pbx(L,Y,.08,.03,.08,0,.46,0)});
 part('spr','R',[0,.41,0],L=>{for(let i=0;i<6;i++)pbx(L,i%2?SIL:SIL2,.14-i*.006,.03,.14-i*.006,0,.43+i*.04,0)});
 part('head','R',[0,.62,0],L=>{pbx(L,SK,.2,.18,.18,0,.66,0);pbx(L,'#ff6b6b',.05,.05,.03,0,.65,.095);[-1,1].forEach(s=>pbx(L,'#ffb0b0',.04,.025,.01,s*.065,.62,.091));pbx(L,'#7a2e2e',.08,.014,.01,0,.595,.091);
  /* ruff collar and a jester hat with bells */
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;pbx(L,i%2?WHT:Y,.06,.04,.06,Math.cos(a)*.11,.57,Math.sin(a)*.11)}
  [-1,1].forEach(s=>{pseg(L,s<0?B2:G,[s*.04,.75,0],[s*.16,.84,-.02],.1,.03);pbx(L,GOLD,.04,.04,.04,s*.17,.82,-.02)});pbx(L,B2,.2,.05,.18,0,.75,0)});
 part('eyes','head',[0,.69,.092],L=>[-1,1].forEach(s=>{pbx(L,'#ffffff',.045,.045,.008,s*.05,.69,.092);pbx(L,'#141414',.025,.03,.01,s*.05,.688,.096)}),1);
 [-1,1].forEach((s,i)=>part('leg'+i,'R',[s*.1,.1,0],L=>{pbx(L,'#3a2a20',.06,.1,.06,s*.1,.06,0);pbx(L,'#3a2a20',.09,.04,.12,s*.1,.02,.02)}));
 return S}
/* MARSHAL THE NUTCRACKER (Legendary): a proud toy soldier: tall black busby with a gold plume, a red coat with gold buttons and a white belt,
   a white beard, a jaw that clacks, a little sabre, white trousers and shiny black boots. He marches with his knees high. */
function nut(){const S={},part=mkPart(S),RC='#c0392b',RC2='#962d22',SK='#f2c9a4',BK='#16161a',BL='#2f4fa0';
 part('body','R',[0,.42,0],L=>{pbx(L,RC,.3,.3,.2,0,.58,0);pbx(L,RC2,.32,.06,.22,0,.45,0);pbx(L,WHT,.32,.04,.22,0,.49,0);pbx(L,GOLD,.06,.05,.02,0,.49,.112);
  [-1,1].forEach(s=>{pbx(L,WHT,.04,.32,.02,s*.07,.6,.105,0,0,s*.6)});for(let i=0;i<3;i++)pbx(L,GOLD,.03,.03,.02,0,.54+i*.07,.112);
  [-1,1].forEach(s=>{pbx(L,GOLD,.1,.03,.12,s*.17,.73,0);for(let i=0;i<3;i++)pbx(L,GOLD,.015,.04,.015,s*(.13+i*.03),.7,.06)})});
 part('head','R',[0,.74,0],L=>{pbx(L,SK,.22,.2,.2,0,.84,0);pbx(L,'#e07a6a',.05,.05,.05,0,.85,.11);[-1,1].forEach(s=>pbx(L,'#f09a8a',.04,.03,.01,s*.075,.81,.102));
  pbx(L,WHT,.24,.06,.06,0,.8,.09);pbx(L,'#e8e8e8',.1,.03,.04,-.07,.84,.112,0,0,-.3);pbx(L,'#e8e8e8',.1,.03,.04,.07,.84,.112,0,0,.3);
  [-1,1].forEach(s=>pbx(L,WHT,.04,.14,.16,s*.115,.82,0));pbx(L,'#5a3a20',.2,.03,.02,0,.9,.103);
  /* the busby: tall black fur hat, gold band and chin strap, a plume */
  pbx(L,BK,.25,.28,.23,0,1.06,-.01);pbx(L,'#26262c',.23,.04,.21,0,1.21,-.01);pbx(L,GOLD,.26,.04,.24,0,.95,-.01);pbx(L,GOLD,.08,.08,.02,0,1.02,.107);pbx(L,RC,.04,.04,.02,0,1.02,.112);
  pseg(L,WHT,[.1,1.08,.0],[.15,1.28,-.03],.04,.07);pbx(L,RC,.07,.06,.07,.15,1.3,-.03)});
 part('eyes','head',[0,.87,.1],L=>[-1,1].forEach(s=>{pbx(L,'#ffffff',.05,.04,.008,s*.05,.87,.101);pbx(L,BL,.03,.035,.01,s*.05,.868,.105);pbx(L,'#111111',.07,.015,.01,s*.05,.9,.106,0,0,-s*.2)}),1);
 part('jaw','head',[0,.78,.05],L=>{pbx(L,SK,.16,.05,.12,0,.765,.06);pbx(L,WHT,.18,.07,.06,0,.75,.1);pbx(L,'#6a1e1e',.1,.015,.01,0,.785,.12)});
 [-1,1].forEach((s,i)=>part('arm'+i,'body',[s*.18,.71,0],L=>{pseg(L,RC,[s*.18,.71,0],[s*.2,.5,.02],.08,.07);pbx(L,GOLD,.08,.03,.08,s*.2,.5,.02);pbx(L,WHT,.07,.06,.07,s*.2,.46,.02);
  if(s>0){pbx(L,GOLD,.02,.04,.06,.2,.44,.06);pbx(L,'#d8dde3',.015,.3,.025,.2,.6,.09)}}));
 [-1,1].forEach((s,i)=>part('leg'+i,'R',[s*.075,.43,0],L=>{pbx(L,WHT,.1,.22,.12,s*.075,.33,0);pbx(L,BK,.11,.2,.13,s*.075,.12,.0);pbx(L,BK,.11,.05,.18,s*.075,.025,.03);pbx(L,'#3a3a44',.112,.02,.132,s*.075,.21,0)}));
 return S}
const NEWP=[['Patch the Teddy Bear','#b07a46',teddy,2,['Well loved','A stitched-up teddy from the workshop sack. Adds +1 song quality like every pet.']],
 ['Tinker the Wind-up Robot','#b8c0c9',robot,5,['Fully wound','He clicks and whirs as he walks. Adds +1 song quality like every pet.']],
 ['Boing the Jack-in-the-Box','#2f6fb5',jack,3,['Surprise!','Hops after you and pops out when you least expect it. Adds +1 song quality like every pet.']],
 ['Marshal the Nutcracker','#c0392b',nut,4,['On parade','The Chief Elf’s favourite toy, marching at your side. Adds +1 song quality like every pet.']]];
NEWP.forEach(([n,c,fn,tier,perk])=>{const k=PETS.length;PETS.push([n,0]);PETC.push(c);if(window.PET_PERK)window.PET_PERK.push(perk);PX[k]={fn,tier,n}});
{const g0=ptSpecGet;ptSpecGet=function(k){if(!PX[k])return g0(k);if(PTSP[k])return PTSP[k];const S=PX[k].fn();for(const n in S){const s=S[n];s.L=s.L.filter(r=>r[4]>0);s.geo=ptGeo(s.L,s.p)}return PTSP[k]=S}}
{const a0=petAnim;petAnim=function(g,dt){a0.apply(this,arguments);const r=g.userData.pr;if(!r||!PX[r.k])return;const P=r.P,t=r.t,m=r.mv,s=Math.sin(r.ph),c=Math.cos(r.ph),q=1-m,f=PX[r.k].fn;
 if(r.jt==null){r.jt=3+Math.random()*4;r.j=0}if(m<.15){r.jt-=dt;if(r.jt<0&&r.j<=0){r.j=1;r.jt=5+Math.random()*6}}if(r.j>0)r.j=Math.max(0,r.j-dt*.9);const jj=r.j>0?Math.sin((1-r.j)*Math.PI):0;
 if(f===teddy){/* a soft waddle; when standing he waves now and then and wiggles his ears */
  r.R.rotation.z=s*.12*m+Math.sin(t*1.4+r.sd)*.025*q;r.R.position.y=Math.abs(s)*.025*m;
  if(P.leg0)P.leg0.rotation.x=s*.55*m;if(P.leg1)P.leg1.rotation.x=-s*.55*m;
  if(P.arm0)P.arm0.rotation.x=-s*.5*m;if(P.arm1){P.arm1.rotation.x=s*.5*m-jj*.4;P.arm1.rotation.z=jj*(2.2+Math.sin(t*14)*.3)}}
 else if(f===robot){/* stiff clockwork steps, arms straight, his key turns all the time (faster when he walks); a whirring spin when idle */
  if(P.key)P.key.rotation.z+=dt*(2+m*7);r.R.position.y=Math.abs(s)*.02*m;r.R.rotation.z=s*.06*m;
  if(P.leg0)P.leg0.rotation.x=s*.45*m;if(P.leg1)P.leg1.rotation.x=-s*.45*m;if(P.arm0)P.arm0.rotation.x=-s*.6*m-jj*.3;if(P.arm1)P.arm1.rotation.x=s*.6*m-jj*.3;
  r.R.rotation.y=jj*Math.PI*2*(1-r.j);if(P.head)P.head.rotation.z+=Math.sin(t*20)*.02*m}
 else if(f===jack){/* hops along; standing still, the lid flips and Jack springs out, wobbles, and sinks back in */
  const h=Math.abs(Math.sin(r.ph*.6));r.R.position.y=h*.12*m;if(P.body)P.body.scale.set(1+(1-h)*.08*m,1-(1-h)*.1*m,1+(1-h)*.08*m);
  if(P.leg0)P.leg0.rotation.x=-h*.4*m;if(P.leg1)P.leg1.rotation.x=-h*.4*m;
  const pop=r.j>0?Math.min(1,Math.sin(Math.min(1,(1-r.j)*2.2)*Math.PI*.5)*1.15)*(r.j<.3?r.j/.3:1):0,wob=pop>.5?Math.sin(t*16)*.12*pop:0;
  if(P.lid)P.lid.rotation.x=-Math.min(1,pop*2.5)*2.1;if(P.spr){P.spr.scale.y=.08+pop*1;P.spr.visible=pop>.02}
  if(P.head){P.head.position.y=P.head.userData.y0-.2+pop*.2;P.head.visible=pop>.04;P.head.rotation.z=wob;P.head.rotation.x=0}}
 else if(f===nut){/* he marches: knees high, arms swinging stiff, and his jaw clacks now and then */
  const mk=Math.sin(r.ph);if(P.leg0)P.leg0.rotation.x=-Math.max(0,mk)*.9*m+Math.max(0,-mk)*.2*m;if(P.leg1)P.leg1.rotation.x=-Math.max(0,-mk)*.9*m+Math.max(0,mk)*.2*m;
  if(P.arm0)P.arm0.rotation.x=mk*.5*m;if(P.arm1)P.arm1.rotation.x=-mk*.5*m-jj*1.6;r.R.position.y=Math.abs(c)*.03*m;r.R.rotation.x=-.03*m;
  if(P.jaw)P.jaw.rotation.x=Math.max(0,Math.sin(t*9))*(Math.sin(t*.8+r.sd)>.6?.35:0)+jj*.2;if(P.head&&m>.2)P.head.rotation.y*=.3}}}

/* ============================================================ FURNITURE ============================================================ */
const defF=(k,n,w,d,b,fx)=>{Object.defineProperty(F,k,{value:{n,p:0,w,d,b,fx,xm:1,ews:1},enumerable:false,writable:true,configurable:true})};
const fxA=(g,f)=>{if(typeof fxAdd=='function')fxAdd(g,f)};
/* a moving part: its own boxes in a group (furniture boxes are merged into one mesh before fx runs, so moving parts are built here) */
const sub=(g,x,y,z,list)=>{const pv=new THREE.Group();pv.position.set(x,y,z);list.forEach(a=>B(pv,...a));g.add(pv);return pv};
/* a ring of n boxes (round things out of boxes, like the lodge's carousel) */
const ring=(b,n,r,y,w,h,d,c,x0,z0,alt)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;b.push([w,h,d,alt&&i%2?alt:c,(x0||0)+Math.cos(a)*r,y,(z0||0)+Math.sin(a)*r])}};
const disc=(b,r,y,h,c,x,z)=>{x=x||0;z=z||0;b.push([r*2,h,r*1.2,c,x,y,z],[r*1.2,h,r*2,c,x,y,z],[r*1.7,h,r*1.7,c,x,y,z])};
/* 3x5 pixel letters for blocks and plates (each pixel a little box on a face) */
const GLY={A:['010','101','111','101','101'],B:['110','101','110','101','110'],C:['011','100','100','100','011'],E:['111','100','110','100','111'],L:['100','100','100','100','111'],F:['111','100','110','100','100'],
 T:['111','010','010','010','010'],O:['111','101','101','101','111'],Y:['101','101','010','010','010'],'7':['111','001','010','010','010']};
const glyph=(b,ch,px,x,y,z,c,face)=>{const g=GLY[ch];if(!g)return;g.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!='1')return;const u=(i-1)*px,w=(2-j)*px;
 if(face=='z')b.push([px*.92,px*.92,.012,c,x+u,y+w,z]);else b.push([.012,px*.92,px*.92,c,x,y+w,z-u])}))};

/* ---- RARE ---- */
/* Letter Block Tower: six wooden ABC blocks stacked in a pyramid, ABC and ELF, with painted edges and a toy hammer lying by them */
{const b=[],S2=.26,BC=[['#e74c3c','#f4d03f'],['#3fa9ff','#ffffff'],['#46c97a','#ffffff'],['#f39c12','#ffffff'],['#9b59b6','#f4d03f'],['#e84393','#ffffff']];
 const blk=(x,y,z,i,ch)=>{const[c,lc]=BC[i];b.push([S2,S2,S2,c,x,y,z]);
  /* light wooden edges */[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,e])=>{b.push([.025,S2+.004,.025,'#f1dcb4',x+a*S2/2,y,z+e*S2/2],[S2+.004,.025,.025,'#f1dcb4',x,y+a*S2/2,z+e*S2/2],[.025,.025,S2+.004,'#f1dcb4',x+a*S2/2,y+e*S2/2,z])});
  b.push([S2*.78,S2*.78,.01,lc=='#ffffff'?'#fdf6e3':'#fff3b0',x,y,z+S2/2+.002]);glyph(b,ch,.038,x,y,z+S2/2+.009,c,'z');
  b.push([.01,S2*.6,S2*.6,lc,x+S2/2+.003,y,z],[.01,S2*.6,S2*.6,lc,x-S2/2-.003,y,z]);glyph(b,'ABCELF'[(i+3)%6],.03,x+S2/2+.01,y,z,'#333333','x')};
 [['A',-.28],['B',0],['C',.28]].forEach(([ch,x],i)=>blk(x,.13,0,i,ch));[['E',-.14],['L',.14]].forEach(([ch,x],i)=>blk(x,.39,.01,i+3,ch));blk(0,.65,0,5,'F');
 b.push([.36,.03,.04,'#8a5a36',.18,.015,.24],[.08,.06,.12,'#5a5f66',.34,.03,.24],[.09,.065,.04,'#7d8590',.34,.032,.3]);
 defF('ew_blocks','Letter Block Tower',.9,.6,b)}
/* Toy Drum Stool: a big toy drum to sit on: red staves with a gold zigzag, white cords, a drumhead and two drumsticks */
{const b=[];ring(b,16,.24,.2,.1,.36,.1,'#c0392b',0,0,'#a52a2a');ring(b,16,.255,.04,.08,.06,.08,GOLD);ring(b,16,.255,.37,.08,.06,.08,GOLD);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;b.push([.04,.04,.04,i%2?GOLD:'#fff1c0',Math.cos(a)*.29,i%2?.14:.26,Math.sin(a)*.29]);b.push([.02,.14,.02,WHT,Math.cos(a+.2)*.3,.2,Math.sin(a+.2)*.3])}
 disc(b,.24,.405,.03,'#f6efe0');disc(b,.1,.42,.01,'#e9dfc8');b.push([.03,.03,.46,'#c99258',-.06,.44,.02],[.06,.06,.06,WHT,-.06,.44,.26],[.46,.03,.03,'#c99258',.02,.455,.07],[.06,.06,.06,WHT,.26,.455,.07]);
 defF('ew_drumstool','Toy Drum Stool',.6,.6,b)}
/* Toy Sack Seat: a squashy burlap sack of toys to flop onto, tied with gold rope, with a candy cane, a teddy and a train poking out of the top */
{const b=[],K='#b08a5a',K2='#9a7646',K3='#c49a68';
 [[.78,.16,.7,0,.08],[.84,.18,.76,0,.22],[.8,.16,.72,0,.38],[.68,.12,.6,0,.5]].forEach(([w,h,d,x,y],i)=>{b.push([w,h,d,i%2?K:K2,x,y,0],[w-.1,h+.02,d+.04,K3,x,y,0],[w+.04,h-.04,d-.12,K,x,y,0])});
 b.push([.4,.08,.36,K2,0,.6,0],[.22,.1,.2,K,0,.68,-.05],[.26,.04,.24,GOLD,0,.62,-.04],[.06,.14,.04,GOLD,.1,.55,.11],[.06,.12,.04,GOLD,.14,.5,.12]);
 /* patches */b.push([.16,.14,.012,'#6a8f3a',-.2,.28,.39],[.14,.12,.012,'#c0392b',.22,.4,.38]);[[-.27,.33],[-.13,.33],[-.27,.23],[-.13,.23],[.16,.45],[.28,.45],[.16,.35],[.28,.35]].forEach(([x,y])=>b.push([.02,.008,.014,'#3a2410',x,y,.395]));
 /* toys poking out */for(let i=0;i<6;i++)b.push([.05,.06,.05,i%2?WHT:RED,-.12,.66+i*.06,.06]);b.push([.05,.05,.12,RED,-.12,1.03,.1],[.05,.07,.05,WHT,-.12,.99,.16]);
 b.push([.16,.14,.14,'#b07a46',.12,.74,.02],[.06,.06,.04,'#b07a46',.06,.83,.02],[.06,.06,.04,'#b07a46',.18,.83,.02],[.06,.04,.02,'#e8c9a0',.12,.72,.095],[.025,.025,.01,'#141414',.09,.77,.093],[.025,.025,.01,'#141414',.15,.77,.093]);
 b.push([.2,.1,.12,'#2f6fb5',.02,.7,-.18],[.06,.1,.06,'#2a2a2e',.07,.79,-.18],[.08,.03,.08,GOLD,.07,.85,-.18],[.06,.06,.13,RED,-.06,.68,-.18]);
 defF('ew_toysack','Toy Sack Seat',.8,.8,b)}
/* Clockwork Gear Clock: a wooden standing clock with an open front full of brass gears that turn, and a face whose hands go round */
{const b=[[.7,.08,.36,WDK,0,.04,0],[.06,1.5,.32,WD2,-.32,.79,0],[.06,1.5,.32,WD2,.32,.79,0],[.7,.06,.36,WDK,0,1.57,0],[.6,1.4,.03,'#3a2410',0,.82,-.15],[.66,.04,.04,GOLD,0,1.15,.15],[.66,.04,.04,GOLD,0,.36,.15]];
 [[-.3,0],[.3,0]].forEach(([x])=>{for(let i=0;i<5;i++)b.push([.07,.03,.34,i%2?WD3:WD,x,.3+i*.3,0])});
 b.push([.5,.5,.04,'#fff4d6',0,1.32,.13]);ring(b,12,.2,1.32,.03,.03,.02,'#3a2410');b.push([.1,.1,.06,WDK,0,1.66,0],[.3,.06,.3,DKG,0,1.62,0],[.08,.08,.08,GOLD,0,1.72,0]);
 b.push([.66,.05,.04,DKG,0,1.06,.16],[.66,.05,.04,DKG,0,.12,.16]);
 const gear=(r,n,c)=>{const L=[[r*1.5,r*1.5,.04,c,0,0,0],[r*1.1,r*1.9,.04,c,0,0,0],[r*1.9,r*1.1,.04,c,0,0,0],[r*.5,r*.5,.06,'#6a4a10',0,0,0]];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;L.push([r*.32,r*.32,.04,c,Math.cos(a)*r,Math.sin(a)*r,0])}return L};
 defF('ew_gearclock','Clockwork Gear Clock',.7,.4,b,g=>{const G=[[0,.85,.18,10,GOLD,1],[.13,.62,.11,8,'#c8961a',-1.65],[-.12,.58,.1,8,'#d4a83a',-1.8],[-.06,.36,.12,9,GOLD,1.5],[.14,.95,.07,6,'#c8961a',-2.6]].map(([x,y,r,n,c,sp])=>({p:sub(g,x,y,.02+((n%2)*.03),gear(r,n,c)),sp}));
  const hm=sub(g,0,1.32,.16,[[.03,.13,.015,'#3a2410',0,.06,0]]),hh=sub(g,0,1.32,.165,[[.035,.09,.015,'#c0392b',0,.04,0]]),pin=sub(g,0,1.32,.17,[[.04,.04,.02,GOLD,0,0,0]]);
  fxA(g,t=>{G.forEach(o=>o.p.rotation.z=t*o.sp*.8);hm.rotation.z=-t*.6;hh.rotation.z=-t*.05})})}
/* Ribbon Spool Lamp: three fat ribbon spools stacked on a wooden spindle under a glowing green-and-gold shade with a bow */
{const b=[[.44,.05,.44,WDK,0,.025,0],[.06,1.1,.06,WD3,0,.6,0]];
 [[.16,RED],[.42,GRN],[.68,GOLD]].forEach(([y,c])=>{disc(b,.2,y-.1,.03,WD);disc(b,.2,y+.1,.03,WD);disc(b,.15,y,.17,c);ring(b,10,.155,y,.04,.17,.04,c);b.push([.1,.02,.02,c,.19,y-.09,.0])});
 [[.38,.12,.38,'*d8ffd0',1.18],[.32,.1,.32,'*c8ffc0',1.28],[.24,.08,.24,'*e8ffe0',1.36]].forEach(([w,h,d,c,y])=>b.push([w,h,d,c,0,y,0]));
 b.push([.42,.03,.42,DKG,0,1.11,0],[.42,.03,.42,GOLD,0,1.14,0],[.26,.03,.26,DKG,0,1.41,0],[.14,.08,.06,RED,-.08,1.46,0],[.14,.08,.06,RED,.08,1.46,0],[.06,.06,.07,RDD,0,1.46,0]);
 defF('ew_spoollamp','Ribbon Spool Lamp',.5,.5,b)}

/* ---- EXOTIC ---- */
/* Jack-in-the-Box: a big painted box; the crank turns, the lid flips open and Jack springs out, wobbles about and sinks back down */
{const b=[[.62,.06,.62,GOLD,0,.03,0],[.58,.54,.58,'#2f6fb5',0,.33,0]];
 [[0,.291,'z','#e84393'],[0,-.291,'z','#f1c40f'],[.291,0,'x','#2e9e55'],[-.291,0,'x','#c0392b']].forEach(([x,z,f,c])=>{if(f=='z')b.push([.48,.44,.012,c,0,.33,z]);else b.push([.012,.44,.48,c,x,.33,0])});
 [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,e])=>b.push([.05,.58,.05,GOLD,a*.29,.33,e*.29]));b.push([.62,.04,.62,GOLD,0,.6,0]);
 /* stars and letters on the faces */glyph(b,'T',.05,-.14,.34,.3,'#ffffff','z');glyph(b,'O',.05,0,.34,.3,'#ffffff','z');glyph(b,'Y',.05,.14,.34,.3,'#ffffff','z');
 [[.3,.33,0],[-.3,.33,0]].forEach(([x,y,z])=>{b.push([.012,.16,.05,'#ffffff',x+Math.sign(x)*.004,y,z],[.012,.05,.16,'#ffffff',x+Math.sign(x)*.004,y,z])});
 b.push([.06,.06,.06,GOLD,.33,.38,0]);
 defF('ew_jackbox','Jack-in-the-Box',.7,.7,b,g=>{const SK='#f6cba8';
  const crank=sub(g,.37,.38,0,[[.04,.04,.04,GOLD,0,0,0],[.02,.18,.03,GOLD,0,-.09,0],[.05,.07,.05,RED,.03,-.18,0]]);
  const lid=sub(g,0,.62,-.3,[[.62,.05,.62,'#2f6fb5',0,0,.3],[.64,.02,.64,GOLD,0,-.02,.3],[.12,.05,.12,'#f1c40f',0,.03,.3]]);
  const spr=sub(g,0,.6,0,[0,1,2,3,4,5,6,7].map(i=>[.2-i*.005,.035,.2-i*.005,i%2?SIL:SIL2,0,.02+i*.05,0]));
  const L2=[[.3,.27,.27,SK,0,.15,0],[.07,.07,.04,'#ff6b6b',0,.14,.145],[.12,.02,.01,'#7a2e2e',0,.06,.14],[.06,.06,.012,'#141414',-.07,.2,.14],[.06,.06,.012,'#141414',.07,.2,.14],[.02,.02,.014,'#ffffff',-.06,.21,.146],[.02,.02,.014,'#ffffff',.08,.21,.146],
   [.05,.03,.012,'#ffb0b0',-.1,.1,.14],[.05,.03,.012,'#ffb0b0',.1,.1,.14],[.3,.07,.28,'#e84393',0,.3,0],[.14,.12,.12,'#e84393',-.12,.38,0],[.14,.12,.12,'#2e9e55',.12,.38,0],[.07,.07,.07,GOLD,-.2,.44,0],[.07,.07,.07,GOLD,.2,.44,0]];
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;L2.push([.08,.05,.08,i%2?'#ffffff':'#f1c40f',Math.cos(a)*.16,-.02,Math.sin(a)*.16])}
  const head=sub(g,0,.6,0,L2);
  fxA(g,t=>{const c=t%7;let pop=0;if(c<3.2)crank.rotation.x=c*5;else if(c<3.5)pop=(c-3.2)/.3;else if(c<5.6)pop=1;else if(c<6.6)pop=1-(c-5.6);
   const e=pop<1&&c<3.5?pop*pop*(3-2*pop)*1.15:pop;lid.rotation.x=-Math.min(1,pop*3)*2.2;spr.visible=pop>.02;spr.scale.y=.05+e*1.05;head.visible=pop>.02;
   const w=c>3.5&&c<5.6?Math.sin((c-3.5)*12)*Math.exp(-(c-3.5)*1.6):0;head.position.y=.6+e*.42-.12*(1-Math.min(1,e*1.5));head.rotation.z=w*.3;head.position.x=w*.04})})}
/* Elf Toy Shelf: a carved three-shelf unit with holly along the top, full of finished toys: a robot, a train, a teddy, blocks, a ball, a spinning top and a doll */
{const b=[[1.4,.06,.44,WDK,0,.03,0],[.06,1.7,.42,WD2,-.67,.88,0],[.06,1.7,.42,WD2,.67,.88,0],[1.4,.06,.44,WDK,0,1.75,0],[1.3,1.66,.03,WD,0,.88,-.2]];
 [.06,.62,1.18].forEach(y=>b.push([1.3,.04,.4,WD3,0,y+.02,0],[1.32,.05,.02,GOLD,0,y+.03,.2]));for(let i=0;i<8;i++)[-1,1].forEach(s=>b.push([.02,.05,.05,i%2?GOLD:WD3,s*.7,.2+i*.2,.17]));
 for(let i=0;i<10;i++)b.push([.16,.08,.12,i%2?'#2a8a3e':'#1f6e36',-.6+i*.133,1.8,.12]);[-.45,-.15,.15,.45].forEach(x=>b.push([.05,.05,.05,RED,x,1.84,.17],[.05,.05,.05,RED,x+.05,1.82,.18]));
 /* bottom: blocks and a ball */[[-.5,'#e74c3c'],[-.36,'#3fa9ff'],[-.43,'#46c97a']].forEach(([x,c],i)=>b.push([.12,.12,.12,c,x,i==2?.22:.14,i==2?.0:.02]));
 b.push([.2,.2,.2,'#f1c40f',.0,.18,0],[.22,.06,.21,'#c0392b',0,.18,0],[.06,.21,.21,'#2f6fb5',0,.18,0]);
 b.push([.24,.1,.12,'#2f6fb5',.42,.14,0],[.08,.1,.08,'#2a2a2e',.5,.24,0],[.1,.1,.1,'#c0392b',.33,.22,0],[.05,.07,.13,'#1a1a1a',.36,.09,0],[.05,.07,.13,'#1a1a1a',.48,.09,0],[.04,.04,.04,GOLD,.5,.3,0]);
 /* middle: robot and teddy */b.push([.16,.16,.12,SIL,-.42,.78,0],[.13,.12,.11,'#d6dce2',-.42,.92,0],[.1,.03,.012,'#7dfcff',-.42,.93,.06],[.05,.12,.05,SIL2,-.47,.65,0],[.05,.12,.05,SIL2,-.37,.65,0],[.03,.06,.03,'#ff4b4b',-.42,1.01,0]);
 b.push([.2,.18,.14,'#b07a46',.05,.74,0],[.16,.14,.13,'#b07a46',.05,.89,0],[.05,.05,.04,'#b07a46',-.01,.97,0],[.05,.05,.04,'#b07a46',.11,.97,0],[.06,.04,.02,'#e8c9a0',.05,.87,.07],[.1,.03,.03,RED,.05,.81,.07]);
 b.push([.1,.04,.1,'#9b59b6',.42,.66,0],[.16,.06,.16,'#e84393',.42,.72,0],[.1,.06,.1,'#9b59b6',.42,.78,0],[.03,.08,.03,GOLD,.42,.85,0]);
 /* top: a doll and a little rocket */b.push([.12,.18,.1,'#e84393',-.35,1.3,0],[.1,.1,.09,'#f6cba8',-.35,1.44,0],[.12,.05,.1,'#f1c40f',-.35,1.5,0]);
 b.push([.1,.26,.1,'#f6f6f6',.3,1.34,0],[.08,.08,.08,'#c0392b',.3,1.51,0],[.04,.04,.012,'#5fb4ff',.3,1.38,.052],[.16,.08,.03,'#c0392b',.3,1.23,0],[.03,.08,.16,'#c0392b',.3,1.23,0]);
 b.push([.22,.14,.18,'#2e9e55',.0,1.28,0],[.23,.03,.19,GOLD,0,1.28,0],[.03,.15,.19,GOLD,0,1.28,0]);
 defF('ew_toyshelf','Elf Toy Shelf',1.4,.45,b)}
/* Toy Paint Station: a paint-splashed table with pots, brushes in a jar and a half-painted toy soldier turning on a little turntable */
{const b=[[1.2,.06,.66,'#c99258',0,.78,0]];[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,e])=>b.push([.07,.76,.07,WD2,a*.54,.38,e*.28]));b.push([1.1,.04,.56,WD,0,.2,0]);
 [['#e74c3c',.18,-.2],['#3fa9ff',.04,-.24],['#f1c40f',-.1,-.22],['#46c97a',.3,-.18],['#9b59b6',-.24,-.2]].forEach(([c,x,z])=>{b.push([.1,.1,.1,'#d8dde3',x,.86,z],[.08,.02,.08,c,x,.92,z]);b.push([.04,.004,.08,c,x+.04,.812,z+.08])});
 b.push([.1,.16,.1,'#cfe6ef',-.45,.89,-.15],[.015,.2,.015,'#8a5a36',-.47,1.0,-.16],[.015,.22,.015,'#8a5a36',-.43,1.01,-.14],[.03,.05,.03,RED,-.47,1.12,-.16],[.03,.05,.03,'#f1c40f',-.43,1.14,-.14]);
 [['#e74c3c',-.3,.1],['#3fa9ff',.38,.14],['#f1c40f',-.12,.2],['#46c97a',.46,-.04]].forEach(([c,x,z])=>b.push([.12,.004,.08,c,x,.812,z]));b.push([.2,.03,.2,'#5a5f66',.1,.82,.08]);
 defF('ew_paintstation','Toy Paint Station',1.2,.7,b,g=>{const S1=[[.22,.025,.22,'#7d8590',0,0,0],[.12,.07,.12,'#2a2a2e',0,.05,0],[.1,.18,.08,'#c0392b',0,.17,0],[.1,.02,.085,'#f6f6f6',0,.12,0],[.08,.08,.08,'#f6cba8',0,.3,0],[.09,.14,.09,'#1a1a1a',0,.41,0],[.1,.02,.1,GOLD,0,.35,0],[.025,.08,.025,'#f6f6f6',0,.5,.0],[.05,.05,.01,'#e74c3c',.0,.31,.04],[.03,.03,.012,'#c0392b',0,.17,.042],[.03,.03,.012,'#f1c40f',0,.2,.042]];
  const tt=sub(g,.1,.835,.08,S1);fxA(g,t=>{tt.rotation.y=t*.8})})}

/* ---- EPIC ---- */
/* Toy Conveyor Belt: a working workshop belt with rollers, hazard rails and a control box; little toys ride along it and drop off the end */
{const b=[[2,.06,.5,'#2a2d33',0,.66,0],[2.06,.08,.06,'#f1c40f',0,.7,.26],[2.06,.08,.06,'#f1c40f',0,.7,-.26]];for(let i=0;i<11;i++)[-1,1].forEach(s=>b.push([.08,.081,.061,'#1a1a1a',-.95+i*.19,.7,s*.26]));
 for(let i=0;i<10;i++)b.push([.06,.06,.46,'#7d8590',-.9+i*.2,.6,0]);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,e])=>b.push([.08,.6,.08,'#4a4f57',a*.92,.3,e*.2]));b.push([1.9,.05,.05,'#4a4f57',0,.18,.2],[1.9,.05,.05,'#4a4f57',0,.18,-.2]);
 b.push([.3,.36,.2,'#c0392b',1.12,.74,.2],[.26,.04,.18,'#8f2420',1.12,.94,.2],[.06,.06,.02,'*46e083',1.06,.8,.31],[.06,.06,.02,'*ff4b4b',1.18,.8,.31],[.08,.08,.03,'#f1c40f',1.12,.66,.31],[.24,.5,.1,'#7d8590',1.12,.3,.2]);
 b.push([.3,.3,.3,'#8a5a36',-1.2,.15,0],[.32,.04,.32,'#6a4426',-1.2,.31,0],[.1,.1,.1,'#e74c3c',-1.25,.33,.05],[.1,.12,.1,'#3fa9ff',-1.13,.34,-.04]);
 defF('ew_conveyor','Toy Conveyor Belt',2.6,.6,b,g=>{const toys=[[[.16,.12,.12,'#2f6fb5',0,.06,0],[.06,.08,.06,'#2a2a2e',.04,.16,0],[.05,.05,.13,'#1a1a1a',-.04,.02,0]],[[.12,.12,.12,'#e74c3c',0,.06,0],[.122,.04,.122,'#f1c40f',0,.06,0]],[[.12,.16,.1,SIL,0,.08,0],[.1,.08,.09,'#d6dce2',0,.2,0],[.06,.02,.012,'#7dfcff',0,.21,.046]],[[.14,.12,.14,'#2e9e55',0,.06,0],[.145,.03,.145,GOLD,0,.06,0],[.03,.125,.145,GOLD,0,.06,0]]];
  const T=toys.map(L=>sub(g,0,.69,0,L)),R=[];for(let i=0;i<10;i++)R.push(sub(g,-.9+i*.2,.6,0,[[.03,.065,.47,'#b8bec6',0,0,0]]));
  fxA(g,t=>{T.forEach((m,i)=>{const u=((t*.18+i/4)%1),x=-.95+u*1.9;m.position.x=x;const k=Math.min(1,u*10,(1-u)*10);m.scale.setScalar(Math.max(.01,k));m.position.y=.69+(u>.95?-(u-.95)*2:0)});R.forEach(r=>r.rotation.z=-t*6)})})}
/* Star Rocket Ride: a coin-op rocket ride on a starry base: it rocks and bobs with a flickering flame, its porthole glows */
{const b=[[1,.14,1,'#1f2a4a',0,.07,0],[1.04,.04,1.04,GOLD,0,.15,0],[.3,.36,.22,'#c0392b',.36,.32,.36],[.08,.03,.02,'#1a1a1a',.36,.42,.48],[.12,.08,.02,'*ffd23f',.36,.32,.48]];
 for(let i=0;i<9;i++){const a=i*2.4;b.push([.05,.012,.05,'#ffd75e',Math.cos(a)*(.2+i*.03),.145,Math.sin(a)*(.2+i*.03)])}glyph(b,'7',.03,.36,.26,.475,'#ffffff','z');
 defF('ew_rocketride','Star Rocket Ride',1,1,b,g=>{const L=[[.34,.6,.34,'#f6f6f6',0,.5,0],[.36,.06,.36,'#c0392b',0,.3,0],[.36,.06,.36,'#c0392b',0,.72,0],[.28,.14,.28,'#c0392b',0,.86,0],[.18,.12,.18,'#c0392b',0,.98,0],[.08,.1,.08,'#f1c40f',0,1.08,0],
   [.16,.16,.02,'#2a3038',0,.56,.18],[.12,.12,.024,'*7dc8ff',0,.56,.182],[.12,.28,.04,'#c0392b',.22,.32,0],[.04,.28,.12,'#c0392b',0,.32,.22],[.12,.28,.04,'#c0392b',-.22,.32,0],[.04,.28,.12,'#c0392b',0,.32,-.22],[.22,.06,.22,'#5a5f66',0,.18,0],[.3,.04,.1,'#2f6fb5',0,.66,-.2],[.06,.14,.06,'#1a1a1a',0,.6,.22]];
  const rk=sub(g,0,.16,0,L),fl=sub(rk,0,.12,0,[[.14,.12,.14,'*ffd23f',0,0,0],[.08,.1,.08,'*ff6a2a',0,-.08,0]]);
  fxA(g,t=>{rk.rotation.z=Math.sin(t*1.6)*.08;rk.rotation.x=Math.sin(t*1.1)*.05;rk.position.y=.16+Math.abs(Math.sin(t*1.6))*.05;fl.scale.y=.7+Math.abs(Math.sin(t*17))*.5})})}
/* Gift Wrapping Station: a long table with a rack of striped paper rolls, ribbon spools on pegs, a half-wrapped present, scissors, tape and a finished stack */
{const b=[[1.6,.06,.66,WD3,0,.8,0],[1.5,.04,.56,WD,0,.24,0]];[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,e])=>b.push([.07,.78,.07,WD2,a*.74,.39,e*.28]));
 b.push([.06,.9,.06,WD2,-.72,1.25,-.28],[.06,.9,.06,WD2,.72,1.25,-.28],[1.5,.05,.05,WD2,0,1.66,-.28]);
 [['#c0392b','#ffffff'],['#2e9e55','#f1c40f'],['#2f6fb5','#ffffff'],['#9b59b6','#f1c40f']].forEach(([c,s2],i)=>{const y=1.0+i*.15;b.push([1.34,.11,.11,c,0,y,-.26]);for(let j=0;j<11;j++)b.push([.04,.115,.115,s2,-.6+j*.12,y,-.26])});
 [-.5,-.2,.1,.4].forEach((x,i)=>{b.push([.03,.03,.12,WDK,x,1.55,-.2]);disc(b,.07,1.5,.06,['#c0392b','#f1c40f','#2e9e55','#e84393'][i],x,-.12)});
 b.push([.5,.004,.6,'#e8f4e8',-.25,.832,.0]);for(let j=0;j<6;j++)b.push([.5,.006,.04,'#46c97a',-.25,.834,-.25+j*.1]);b.push([.26,.18,.22,'#2e9e55',-.25,.92,.02],[.27,.19,.04,GOLD,-.25,.92,.02]);
 b.push([.1,.014,.03,'#c0392b',.25,.84,.18],[.1,.014,.03,'#c0392b',.27,.84,.12],[.06,.04,.06,'#b8bec6',.32,.85,.15],[.14,.08,.1,'#3a3a44',.5,.87,.15],[.06,.06,.08,'#c8d8e0',.5,.93,.15]);
 [[.36,.22,.28,'#c0392b',.6,-.05],[.26,.16,.22,'#2f6fb5',.6,.21],[.18,.12,.16,'#f1c40f',.62,.35]].reduce((y,[w,h,d,c,x,yo])=>{b.push([w,h,d,c,x,y+h/2,-.05],[w+.01,h+.01,.04,GOLD,x,y+h/2,-.05],[.04,h+.01,d+.01,GOLD,x,y+h/2,-.05]);return y+h},.83);
 defF('ew_wrapstation','Gift Wrapping Station',1.6,.7,b)}

/* ---- LEGENDARY ---- */
/* Workshop Clock Tower: a little timber tower like the one on the Elf Workshop: stone base, a clock face with gold marks, a green shingle
   spire with a star on top, and a brass pendulum that swings behind a window while the hands go round */
{const b=[[1,.2,1,'#8e9399',0,.1,0],[1.04,.04,1.04,'#a4a9ae',0,.21,0],[.84,1.6,.84,WD,0,1.03,0]];
 for(let i=0;i<5;i++)[-1,1].forEach(s=>{b.push([.86,.03,.02,WD2,0,.36+i*.36,s*.43]);b.push([.02,.03,.86,WD2,s*.43,.36+i*.36,0])});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,e])=>b.push([.08,1.64,.08,WDK,a*.42,1.03,e*.42]));
 b.push([.36,.7,.02,'#2a1a0c',0,.85,.425],[.4,.04,.03,GOLD,0,1.22,.43],[.4,.04,.03,GOLD,0,.48,.43]);
 b.push([.62,.62,.04,'#fff4d6',0,1.55,.43]);ring(b,12,.24,1.55,.04,.04,.02,'#3a2410');for(let i=0;i<4;i++){const a=i/4*Math.PI*2;b.push([.05,.05,.025,GOLD,Math.cos(a)*.24,1.55+Math.sin(a)*.24,.445])}
 [-1,1].forEach(s=>{b.push([.04,.62,.62,'#fff4d6',s*.43,1.55,0])});
 [[1.0,.2,1.96],[.84,.2,2.12],[.66,.2,2.28],[.48,.2,2.44],[.3,.2,2.6]].forEach(([w,h,y],i)=>b.push([w,h,w,i%2?'#256b3d':'#2f7d4a',0,y,0],[w+.04,.03,w+.04,'#eef4fa',0,y-.1,0]));
 b.push([.06,.2,.06,GOLD,0,2.8,0],[.24,.06,.04,'*ffd75e',0,2.92,0],[.06,.24,.04,'*ffd75e',0,2.92,0],[.1,.1,.04,'*fff6c8',0,2.92,0]);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;b.push([.06,.08,.06,['*ff4b4b','*ffd23f','*46e083','*5fb4ff'][i%4],Math.cos(a)*.54,1.86,Math.sin(a)*.54])}
 defF('ew_clocktower','Workshop Clock Tower',1,1,b,g=>{const pd=sub(g,0,1.18,.4,[[.02,.5,.02,GOLD,0,-.25,0],[.14,.14,.03,GOLD,0,-.5,0],[.08,.08,.035,'#fff1a8',0,-.5,0]]);
  const hm=sub(g,0,1.55,.46,[[.035,.2,.015,'#3a2410',0,.09,0]]),hh=sub(g,0,1.55,.465,[[.04,.13,.015,'#c0392b',0,.06,0]]);sub(g,0,1.55,.47,[[.05,.05,.02,GOLD,0,0,0]]);
  fxA(g,t=>{pd.rotation.z=Math.sin(t*2.2)*.32;hm.rotation.z=-Math.floor(t)*.105;hh.rotation.z=-t*.02})})}
/* Workshop Snow Globe: a big snow globe on a carved base with a gold plaque; inside, a tiny Elf Workshop with lit windows and two pines,
   and snow that swirls up and settles again. The glass is real see-through glass. */
{const b=[];disc(b,.46,.08,.16,WDK);disc(b,.42,.2,.08,WD2);ring(b,16,.44,.08,.12,.17,.12,'#4a2a14');disc(b,.36,.26,.04,'#eef4fa');b.push([.36,.12,.02,GOLD,0,.1,.46]);glyph(b,'E',.02,-.06,.1,.472,'#5a3418','z');glyph(b,'L',.02,0,.1,.472,'#5a3418','z');glyph(b,'F',.02,.06,.1,.472,'#5a3418','z');
 /* the tiny workshop */b.push([.34,.2,.24,'#a8703e',0,.38,0],[.38,.03,.28,'#eef4fa',0,.49,0],[.36,.06,.14,'#2f7d4a',0,.53,-.06],[.36,.06,.14,'#256b3d',0,.53,.06],[.3,.06,.08,'#2f7d4a',0,.58,-.02],[.3,.06,.08,'#256b3d',0,.58,.02],[.38,.02,.04,'#eef4fa',0,.62,0],
  [.07,.1,.012,'#1f6b3a',0,.33,.121],[.05,.05,.012,'*ffd27a',-.1,.4,.121],[.05,.05,.012,'*ffd27a',.1,.4,.121],[.05,.1,.05,'#9b4a38',.1,.62,-.05],[.06,.04,.01,'#1f6b3a',0,.47,.123],[.04,.04,.04,'*ffd75e',0,.66,.0]);
 [[-.24,.12],[.24,-.1]].forEach(([x,z])=>{[[.14,.08],[.1,.08],[.06,.08]].forEach(([w,h],i)=>b.push([w,h,w,i%2?'#1f6e36':'#2a8a3e',x,.32+i*.07,z]));b.push([.03,.03,.03,'*ffd75e',x,.53,z])});
 defF('ew_globe','Workshop Snow Globe',1,1,b,g=>{const gl=new THREE.Mesh(new THREE.SphereGeometry(.42,18,12),new THREE.MeshPhongMaterial({color:0xdff4ff,transparent:true,opacity:.18,shininess:120,specular:0xffffff,depthWrite:false}));gl.position.y=.5;g.add(gl);
  const sh=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false}));sh.scale.set(.6,1,.3);sh.position.set(-.18,.68,.28);g.add(sh);
  const SN=[];for(let i=0;i<26;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.022,.022,.022),new THREE.MeshBasicMaterial({color:0xffffff}));g.add(m);SN.push({m,a:Math.random()*6.283,r:.08+Math.random()*.26,h:Math.random(),s:.4+Math.random()*.6})}
  fxA(g,t=>{const c=t%9,stir=c<1.2?c/1.2:Math.max(0,1-(c-1.2)/5);SN.forEach(o=>{o.a+=.02*o.s*(.2+stir*2);o.h=stir>.3?Math.min(1,o.h+.012*o.s):Math.max(0,o.h-.0025*o.s);const y=.27+o.h*.55;
   const rr=Math.min(o.r,Math.sqrt(Math.max(.001,.38*.38-(y-.5)*(y-.5))));o.m.position.set(Math.cos(o.a)*rr,y,Math.sin(o.a)*rr)})})})}

/* ============================================================ THE PRIZE LIST ============================================================ */
/* tier 2 = Rare (Ember), 5 = Exotic, 3 = Epic (Aurora), 4 = Legendary (Starlight); w = weight inside its rarity (cars are the hardest to get) */
const fur=(keys,tier,w)=>keys.map(key=>({t:'f',key,k:'f:'+key,n:F[key].n,tier,w}));
const pet=(i,w)=>({t:'p',i:+i,k:'p:'+i,n:PX[i].n,tier:PX[i].tier,w});
const PK=Object.keys(PX).map(Number);
const list=[
 ...fur(['ew_blocks','ew_drumstool','ew_toysack','ew_gearclock','ew_spoollamp'],2,8),pet(PK[0],6),
 ...fur(['ew_jackbox','ew_toyshelf','ew_paintstation'],5,7),pet(PK[1],5),
 ...fur(['ew_conveyor','ew_rocketride','ew_wrapstation'],3,6),pet(PK[2],4),{t:'c',i:CAR1,k:'c:'+CAR1,n:CARS[CAR1].n,tier:3,w:1},
 ...fur(['ew_clocktower','ew_globe'],4,5),pet(PK[3],3),{t:'c',i:CAR2,k:'c:'+CAR2,n:CARS[CAR2].n,tier:4,w:1}];
const byTier=t=>list.filter(o=>o.tier==t);
window.FW_WORKSHOP_ITEMS={list,byTier,CAR1,CAR2,PETS:PK};
})();
