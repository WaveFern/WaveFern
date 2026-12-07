/* ===== v56.1.x: eight more cars for the Motors shop (270-more-cars.js, loads right before 269-shop-counters) =====
   Fiato Cinquo (classic), Land Rova Series Won (classic), Skodo Enyak, BMV 1N Coupe, Lamborgoni Adventador, Ferrario F41 (classic),
   Bugotti Chirano and Kenigzag Jeskoh. Each is only INSPIRED by a real car: the same idea of a silhouette, a made-up name,
   no badges, no logos, no lettering (number plates stay blank). All eight use the shared car pieces of 39-car-models.js
   (carBuild: one merged mesh on the three shared car materials) through ONE generator `gen(spec,colour)` below; a car is a
   spec row (size, side profile, cabin, lights, wheels) plus an optional `x(h)` for its own parts. The body colour is the car's
   stock colour `c`, or the paint shop's S.carCust[i].c (geometry cached per colour).
   Stat fields on every row (read by the stats card): mph = top speed (the in-game drive cap, see 63-car-speed), acc = 0-60 mph
   seconds, hp = power; `classic:1` marks the old cars (Fiato, Land Rova, Ferrario).
   Save: the cars are indices in CARS appended after the lodge cars and the Disbimp. Never reorder. They are always pushed (so
   indices never shift); HELD=false since v56.0.180 so the shop cards are live.
   Shop: the pages of 14/dev-xmas-items hide every car after the sleigh, so this file adds its own cards back, after the
   normal ones, in price order (needs to load before 269 so its picture wrapper sees them). HOOK window.FW_MORECARS = {i, geo(k,col), spec}. */
(function(){
const HELD=false;
if(typeof THREE=='undefined'||typeof CARS=='undefined'||typeof carBuild!='function'||typeof carList!='function')return;
const DEV=!!window.FW_DEV;

const GL='#4b6f86',RB='#1b1b1d',BLK='#17181c',CHR='#c9ced6',DRK='#2b2c30',LAMP='#fff6c8',TAIL='#e02828',AMB='#ffab2e';
/* spec: L,W length, width; r wheel radius; yb body bottom; fo/ro axles; top = side profile [z,y] from the tail's top edge to the
   nose's top edge; cab = cabin polygon [z,y] (first and last points sit on the body line); cw = cabin width share;
   rim/spk = rim colour and spoke count (0 = solid disc); hl/tl = front/rear lamps [x,y,z,w,h,tiltX,colour,round] mirrored left/right */
const SPEC=[
{k:'fiato',n:'Fiato Cinquo',p:9000,c:'#efeadc',mph:40,acc:22,hp:18,
 L:1.7,W:.84,r:.15,yb:.13,fo:.52,ro:-.5,
 top:[[-.85,.5],[-.8,.6],[-.55,.64],[.36,.62],[.6,.54],[.8,.46]],noseY:.36,
 cab:[[-.64,.62],[-.6,.82],[-.48,.93],[-.1,.97],[.14,.93],[.3,.82],[.44,.62]],cw:.9,rf:.62,sm:3,
 rim:'#c9ced6',spk:8,spc:'#9aa0a8',gl:'#262a30',bc:1,
 hl:[],tl:[[.36,.5,-.855,.05,.15,0,TAIL]],
 x(h){const{box,cyl,L,W}=h,C=h.col,PI=Math.PI/2;
  /* round headlamps in chrome rings with a thin chrome brow, round fog lamps low down, a bonnet-edge strip, a wide perforated light-grey lower grille */
  [-1,1].forEach(s=>{cyl(.115,.115,.02,s*.27,.5,L/2-.02,CHR,0,20,PI);cyl(.095,.095,.03,s*.27,.5,L/2-.01,'#f4f6f4',2,20,PI);cyl(.04,.04,.034,s*.27,.5,L/2-.008,'#9fb4c4',2,12,PI);
   box(.15,.014,.03,s*.27,.615,L/2-.045,CHR,0);cyl(.05,.05,.03,s*.31,.21,L/2,'#3b3f44',1,14,PI);cyl(.03,.03,.034,s*.31,.21,L/2+.004,'#f4f6f4',2,10,PI);
   box(.06,.16,.03,s*.3,.46,-L/2-.012,TAIL,2)});
  box(W*.6,.1,.024,0,.21,L/2+.002,'#d6d6d0',1);for(let r=0;r<3;r++)for(let c=0;c<10;c++)box(.014,.014,.03,(c-4.5)*.045,.18+r*.032,L/2+.01,'#6f7176',1);
  box(W*.5,.09,.02,0,.25,-L/2-.004,'#2b2c30',1);box(W*.6,.012,.016,0,.4,-L/2-.006,CHR,0)}},
{k:'rova',n:'Land Rova Series Won',p:22000,c:'#3f5a2c',stockColor:'#3f5a2c',mph:45,acc:26,hp:52,classic:1,
 L:2.2,W:1.14,r:.23,yb:.29,fo:.64,ro:-.6,
 top:[[-1.1,.82],[.2,.82],[.2,.74],[1.1,.74]],noseY:.74,
 cab:[[-1.09,.82],[-1.09,1.25],[-1.05,1.29],[.2,1.29],[.24,1.25],[.24,.82]],cw:.9,sm:0,cabCol:'#66704a',glass:0,nomir:1,
 rim:'#3f5a2c',spk:0,
 hl:[],tl:[[.4,.5,-1.106,.06,.06,0,TAIL]],
 x(h){const{box,cyl,L,W}=h,G='#b9bdb5',C=h.col,D=dk(C,.7),F=L/2;
  /* galvanised windscreen frame with two panes, folded-flat look */
  box(W*.84,.36,.02,0,1.02,.26,GL,0);[-1,0,1].forEach(s=>box(.035,.4,.04,s*W*.42,1.02,.265,G,0));box(W*.88,.035,.04,0,1.22,.265,G,0);box(W*.88,.04,.05,0,.83,.265,G,0);
  /* canvas tilt: door-top window frames, rear window, roof seam and tie-down rail */
  [-1,1].forEach(s=>{const x=s*(W*.45+.004);box(.012,.28,.34,x,1.04,.03,GL,0);box(.016,.03,.38,x,1.19,.03,G,0);box(.016,.03,.38,x,.89,.03,G,0);[-.15,.21].forEach(z=>box(.016,.33,.03,x,1.04,z,G,0));
   box(.014,.02,1.3,s*(W*.45+.005),.86,-.44,D,1)});
  box(W*.4,.14,.012,0,1.1,-1.097,GL,0);box(W*.9,.012,1.32,0,1.296,-.43,dk('#66704a',.85),1);
  /* bonnet: raised centre panel with seams, spare wheel lying on it by the windscreen */
  box(W*.52,.025,.76,0,.752,.7,C,0);[-1,1].forEach(s=>{box(.012,.02,.8,s*W*.27,.75,.7,D,1);box(.26,.012,.86,s*(W/2-.13),.746,.67,dk(C,.92),0)});
  cyl(.2,.2,.11,0,.81,.45,RB,1,18);cyl(.12,.12,.12,0,.81,.45,C,0,14);cyl(.04,.04,.125,0,.81,.45,'#55595f',1,8);
  /* front: tall mesh grille between round headlamps, wing-front side lamps and amber indicators */
  box(W*.26,.32,.03,0,.56,F+.004,'#1d1f1c',1);for(let i=0;i<7;i++)box(W*.26,.008,.034,0,.41+i*.05,F+.008,G,0);for(let i=0;i<6;i++)box(.008,.32,.034,(i-2.5)*.045,.56,F+.008,G,0);
  [-1,1].forEach(s=>{cyl(.085,.085,.04,s*.24,.6,F+.004,G,0,16,Math.PI/2);cyl(.068,.068,.045,s*.24,.6,F+.008,LAMP,2,16,Math.PI/2);
   cyl(.028,.028,.03,s*.42,.66,F+.006,'#f4f1e6',2,10,Math.PI/2);cyl(.025,.025,.03,s*.34,.66,F+.006,AMB,2,10,Math.PI/2);
   box(.2,.012,.8,s*(W/2-.1),.745,.7,dk(C,1.08),0)});
  /* galvanised bumper on dumb-irons, chassis rails, axles, exhaust */
  box(W+.16,.09,.06,0,.36,F+.08,G,0);[-1,1].forEach(s=>{box(.06,.08,.1,s*.3,.37,F+.03,BLK,1);box(.07,.07,L*.92,s*.3,.3,0,BLK,1)});
  box(W*.7,.06,.06,0,.2,h.s.fo,BLK,1);box(W*.7,.06,.06,0,.2,h.s.ro,BLK,1);cyl(.1,.1,.12,0,.2,h.s.fo,BLK,1,10,Math.PI/2,0,0);cyl(.025,.025,1.2,-W*.22,.24,-.2,'#6b5a4a',1,6,Math.PI/2);
  /* tub: door seams, hinges and handle, galvanised top capping, tailgate */
  [-1,1].forEach(s=>{const x=s*(W/2+.004);[-.12,.24].forEach(z=>box(.012,.46,.014,x,.58,z,D,1));[.42,.72].forEach(y=>box(.02,.05,.04,x+s*.006,y,.22,G,0));box(.02,.025,.06,x+s*.006,.72,-.06,G,0);
   box(.03,.02,1.34,x,.83,-.43,G,0)});
  box(W-.06,.012,.016,0,.8,-F-.004,D,1);[-1,1].forEach(s=>box(.012,.46,.016,s*(W/2-.04),.56,-F-.004,D,1));
  box(W+.03,.06,.08,0,.34,-F+.02,DRK,1)}},
{k:'enyak',n:'Skodo Enyak',p:40000,c:'#15171a',mph:90,acc:6.5,hp:295,
 L:2.5,W:1.02,r:.21,yb:.2,fo:.8,ro:-.78,
 top:[[-1.25,.58],[-1.2,.66],[-.9,.66],[.56,.62],[.84,.58],[1.1,.53],[1.25,.47]],noseY:.38,
 cab:[[-1.0,.66],[-.84,.84],[-.6,.9],[.1,.92],[.3,.88],[.62,.62]],cw:.88,fb:.02,
 rim:'#d9dde3',spk:0,
 hl:[[.34,.44,1.248,.2,.035,0,'#e8fbff']],tl:[],
 x(h){const{box,L,W}=h;
  box(W*.46,.015,.03,0,.42,L/2+.004,'#e8fbff',2);box(W-.1,.035,.03,0,.6,-L/2-.006,TAIL,2);[-1,1].forEach(s=>box(.2,.06,.03,s*.36,.6,-L/2-.006,TAIL,2));
  box(W*.46,.11,.02,0,.34,L/2+.004,BLK,1);for(let i=0;i<9;i++)box(.012,.1,.024,(i-4)*.05,.34,L/2+.006,'#c9ced6',0);
  [-1,1].forEach(s=>{box(.03,.03,.8,s*Wc(h,.88)*.4,.935,-.3,CHR,0);
   box(.18,.16,.02,s*.28,.28,L/2+.002,BLK,1)});
  box(W+.012,.04,.12,0,.26,L/2-.06,DRK,1);box(W+.012,.04,.12,0,.26,-L/2+.06,DRK,1)}},
{k:'bmv',n:'BMV 1N Coupe',p:48000,c:'#f4f4f2',mph:120,acc:4.9,hp:335,
 L:2.35,W:1.04,r:.185,yb:.13,fo:.72,ro:-.72,
 top:[[-1.175,.56],[-1.1,.6],[-.74,.6],[.5,.6],[.82,.55],[1.175,.5]],noseY:.42,
 cab:[[-.78,.6],[-.52,.88],[.06,.9],[.44,.6]],cw:.86,rf:.75,fb:.02,tr:.05,
 rim:'#6e737b',spk:5,spc:'#8a8f98',
 hl:[],tl:[[.38,.56,-1.178,.2,.07,0,TAIL],[.2,.56,-1.178,.1,.05,0,'#fff6c8']],
 x(h){const{box,cyl,L,W}=h;
  /* box-flared arches: a thick lip around each wheel standing out from the body, no logo */
  {const{ext}=h,S=h.s,R0=S.r+.03,R1=S.r+.1,yb=S.yb,c2=dk(h.col,.96);
   [[S.fo,.9],[S.ro,1]].forEach(([zc,k])=>[-1,1].forEach(sd=>{const a=[];for(let i=0;i<=14;i++){const q=i/14*Math.PI;a.push([zc+Math.cos(q)*R1,yb+Math.sin(q)*R1])}
    for(let i=14;i>=0;i--){const q=i/14*Math.PI;a.push([zc+Math.cos(q)*R0,yb+Math.sin(q)*R0])}
    const x0=sd>0?W/2-.02:-W/2-.075*k,x1=sd>0?W/2+.075*k:-W/2+.02;ext(a,x0,x1,c2);
   }))}
  /* clear swept-back headlight housings with twin round projectors, twin kidney grilles, corner intakes, mesh centre intake, chrome side gills */
  const O=h.col;
  [-1,1].forEach(s=>{box(.3,.09,.05,s*.36,.5,L/2-.015,'#dde5ea',2,0,s*.14,0);
   [.43,.3].forEach(x=>{cyl(.062,.062,.02,s*x,.5,L/2+.014,BLK,1,14,Math.PI/2);cyl(.044,.044,.022,s*x,.5,L/2+.018,'#9fb4c4',2,12,Math.PI/2)});
   box(.16,.1,.03,s*.088,.455,L/2+.004,BLK,1,0,0,s*.14);for(let i=0;i<4;i++)box(.15,.008,.034,s*.088,.425+i*.026,L/2+.008,'#2b2c30',1,0,0,s*.14);
   box(.2,.1,.03,s*.4,.25,L/2+.004,BLK,1);box(.012,.1,.034,s*.4,.25,L/2+.008,O,0);box(.012,.1,.034,s*.35,.25,L/2+.008,O,0);
   box(.012,.04,.14,s*(W/2+.005),.42,.56,'#c9ced6',0);box(.012,.02,.14,s*(W/2+.005),.46,.56,'#8a8f96',0);
   box(.07,.06,.12,s*.26,.2,-L/2-.02,'#8a8f96',0);box(.12,.03,.4,s*.22,.615,.55,O,0)});
  box(W*.44,.09,.03,0,.25,L/2+.004,BLK,1);for(let i=0;i<4;i++)box(W*.44,.006,.034,0,.215+i*.022,L/2+.008,'#2b2c30',1);
  box(W*.92,.03,.1,0,.16,L/2-.02,BLK,1);box(W-.2,.03,.14,0,.6,-L/2+.06,dk(O,.8),0)}},
{k:'adv',n:'Lamborgoni Adventador',p:1500000,c:'#e6c010',mph:145,acc:2.9,hp:700,
 L:2.6,W:1.2,r:.19,yb:.1,fo:.84,ro:-.82,
 top:[[-1.3,.46],[-1.2,.5],[-.7,.52],[.2,.48],[1.0,.34],[1.3,.2]],noseY:.16,
 cab:[[-.74,.5],[-.3,.74],[.12,.74],[.6,.4]],cw:.8,rf:.72,fb:.05,sm:1,
 rim:'#2b2c30',spk:5,
 hl:[],tl:[],
 x(h){const{box,cyl,L,W}=h;
  /* angled Y light bars, sharp nose, big side intakes, ribbed engine cover, hexagonal exhaust */
  [-1,1].forEach(s=>{box(.3,.02,.04,s*.34,.26,1.0,'#e8fbff',2,-.32,s*.08,0);box(.16,.02,.04,s*.5,.3,.88,'#e8fbff',2,-.1,-s*.5,0);
   box(.05,.2,.6,s*(W/2+.005),.26,-.58,BLK,1);box(.012,.1,.5,s*(W/2+.008),.2,.3,dk(h.col,.7),1)});
  box(W*.6,.03,.14,0,.12,L/2-.02,BLK,1,-.3);[-1,1].forEach(s=>cyl(.075,.075,.025,s*.36,.42,-L/2-.006,TAIL,2,6,Math.PI/2));
  for(let i=0;i<6;i++)box(W*.46,.02,.05,0,.535-i*.0,-.7-i*.1,BLK,1);
  box(W*.5,.02,.5,0,.52,-1.05,BLK,1);cyl(.1,.1,.06,0,.34,-L/2-.02,'#55595f',1,6,Math.PI/2);
  box(W*.92,.03,.1,0,.22,-L/2+.04,BLK,1)}},
{k:'f41',n:'Ferrario F41',p:3000000,c:'#c0192b',stockColor:'#c0192b',mph:135,acc:4.2,hp:471,classic:1,
 L:2.45,W:1.12,r:.18,yb:.12,fo:.8,ro:-.8,
 top:[[-1.225,.5],[-1.17,.54],[-.6,.54],[.4,.38],[.95,.3],[1.225,.24]],noseY:.2,
 cab:[[-.62,.54],[-.4,.74],[.06,.74],[.42,.4]],cw:.84,rf:.62,fb:.045,
 rim:'#d3d7dd',spk:5,spc:'#9aa0a8',
 hl:[[.4,.3,1.12,.22,.06,.18,'#2b3238']],tl:[],
 x(h){const{box,cyl,L,W}=h;
  /* big rear wing on stilts with end plates, louvres over the engine, scoop on the nose, side vents, centre exhaust */
  [-1,1].forEach(s=>{box(.03,.26,.3,s*(W/2-.02),.66,-L/2+.06,dk(h.col,.8),0);box(.04,.2,.04,s*.3,.62,-L/2+.06,BLK,1);box(.012,.1,.5,s*(W/2+.006),.28,-.6,BLK,1)});
  box(W-.02,.03,.3,0,.79,-L/2+.06,dk(h.col,.8),0);box(W-.3,.2,.02,0,.4,-L/2-.004,BLK,1);[-1,1].forEach(s=>[.05,.16].forEach(x=>cyl(.05,.05,.025,s*x*1.2+s*.12,.4,-L/2-.012,TAIL,2,14,Math.PI/2)));box(W+.01,.024,L-.12,0,.2,0,BLK,1);[-1,1].forEach(s=>{box(.1,.02,.22,s*.4,.31,.86,BLK,1);box(.16,.07,.02,s*.42,.17,L/2+.004,BLK,1)});box(W*.46,.07,.02,0,.17,L/2+.004,BLK,1);
  for(let i=0;i<7;i++)box(.56,.015,.05,0,.56,-.6-i*.075,BLK,1);
  box(.3,.05,.3,0,.34,.5,BLK,1,-.2);box(W*.5,.03,.08,0,.14,L/2-.02,BLK,1);cyl(.05,.05,.1,0,.2,-L/2-.03,'#8a8f96',0,8,Math.PI/2)}},
{k:'chi',n:'Bugotti Chirano',p:4500000,c:'#1f4a99',mph:155,acc:2.4,hp:1479,
 L:2.7,W:1.2,r:.2,yb:.12,fo:.9,ro:-.88,
 top:[[-1.35,.5],[-1.28,.56],[-.9,.56],[.2,.5],[.8,.46],[1.35,.36]],noseY:.3,
 cab:[[-.86,.54],[-.5,.82],[.1,.84],[.56,.48]],cw:.8,rf:.66,fb:.05,
 rim:'#b9bec6',spk:5,
 hl:[[.38,.42,1.349,.18,.04,0,'#e8fbff']],tl:[[.0,.5,-1.352,.9,.04,0,TAIL]],
 x(h){const{box,cyl,L,W}=h;
  /* black spine over roof and deck, wide oval grille, accent line down the flank, quad exhausts, low spoiler */
  box(.3,.012,.8,0,.575,-.95,BLK,0);
  cyl(.135,.135,.018,0,.34,L/2+.002,CHR,0,18,Math.PI/2);box(.27,.17,.018,0,.25,L/2+.002,CHR,0);cyl(.115,.115,.022,0,.34,L/2+.004,BLK,1,18,Math.PI/2);box(.23,.15,.022,0,.25,L/2+.004,BLK,1);[-1,1].forEach(s=>box(.2,.07,.02,s*W*.32,.2,L/2+.003,BLK,1));box(W+.012,.1,1.3,0,.2,.01,BLK,1);
  [-1,1].forEach(s=>{for(let a=-95,n=0;n<14;n++,a+=14){const q=a*Math.PI/180,q2=(a+14)*Math.PI/180,R=.22,zc=-.05,yc=.32,z1=zc+R*Math.cos(q),y1=yc+R*Math.sin(q),z2=zc+R*Math.cos(q2),y2=yc+R*Math.sin(q2);box(.012,.034,Math.hypot(z2-z1,y2-y1)+.01,s*(W/2+.007),(y1+y2)/2,(z1+z2)/2,'#d9dde3',0,-Math.atan2(y2-y1,z2-z1))}box(.04,.16,.5,s*(W/2+.005),.26,-.62,BLK,1)});
  [-.12,.12].forEach(x=>[.22,.3].forEach(y=>box(.1,.05,.04,x,y,-L/2-.015,'#55595f',1)));
  box(W*.9,.025,.14,0,.57,-L/2+.06,BLK,0)}},
{k:'jes',n:'Kenigzag Jeskoh',p:6000000,c:'#eeeeea',mph:160,acc:2.5,hp:1600,
 L:2.5,W:1.16,r:.19,yb:.1,fo:.82,ro:-.8,
 top:[[-1.25,.46],[-1.18,.5],[-.7,.5],[.2,.44],[.9,.32],[1.25,.18]],noseY:.14,
 cab:[[-.7,.5],[-.3,.76],[.1,.76],[.5,.4]],cw:.78,rf:.68,fb:.05,
 rim:'#2b2c30',spk:0,
 hl:[[.4,.28,1.1,.26,.025,0,'#e8fbff']],tl:[[.0,.42,-1.253,.7,.03,0,TAIL]],
 x(h){const{box,cyl,L,W}=h;
  /* very tall twin-plane wing on end plates, splitter and canards in orange, dark underbody, one central exhaust */
  const O='#ff7a00';box(.2,.06,.24,0,h.ry(.76)+.015,-.15,BLK,1);box(.16,.04,.01,0,h.ry(.76)+.015,-.03,'#050507',2);
  [-1,1].forEach(s=>{box(.04,.28,.4,s*(W/2+.02),.84,-L/2+.14,O,0);box(.1,.3,.04,s*.34,.66,-L/2+.2,BLK,1);});
  box(W+.04,.03,.34,0,.98,-L/2+.14,BLK,0,.12);box(W+.04,.03,.2,0,.84,-L/2+.2,dk(h.col,.8),0,.12);
  box(W+.08,.025,.2,0,.1,L/2-.04,O,0,-.08);box(W*.5,.03,.5,0,.46,-.95,BLK,1);
  cyl(.1,.1,.08,0,.34,-L/2-.03,'#55595f',1,12,Math.PI/2);
  [-1,1].forEach(s=>box(.012,.2,.6,s*(W/2+.007),.24,-.5,BLK,1))}}
];
const Wc=(h,cw)=>h.W*cw;

/* Chaikin corner cutting: rounds a polyline, keeps both ends */
const chk=(P,n)=>{for(let k=0;k<n;k++){const o=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(P[P.length-1]);P=o}return P};
function gen(s0,col){const s=Object.assign({},s0),sm=s.sm==null?2:s.sm,{L,W,r,yb,fo,ro}=s,ra=r+.035,dkc=dk(col,.55),cw=s.cw||.9,Wc2=W*cw;
 /* rf lowers the roof toward the beltline (real height-to-length), then both outlines are rounded */
 const bl=s.cab[0][1],rf=s.rf||1,ry=y=>bl+(y-bl)*rf;
 s.cab=chk(s.cab.map(([z,y])=>[z,ry(y)]),sm);s.top=chk(s.top,sm);
 const ytop=z=>{const T=s.top;if(z<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z<=T[i][0]){const a=T[i-1],b=T[i],u=(z-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*u}return s.noseY};
 const arch=zc=>{const a=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI;a.push([zc+Math.cos(t)*ra,yb+Math.sin(t)*ra])}return a};
 return carBuild(h=>{const{box,ext,cyl,wheel}=h;
  /* body: tail up, along the top, down the nose, under the car with wheel arches */
  ext([[-L/2,yb+.05],...s.top,[L/2,s.noseY],[L/2,yb+.07],[L/2-.06,yb],...arch(fo),...arch(ro),[-L/2+.06,yb]],-W/2,W/2,col);
  /* cabin, glass a little proud of it, pillars */
  ext(s.cab,-Wc2/2,Wc2/2,s.cabCol||col);
  /* rounded fender bulges over each wheel on the outer edges */
  if(s.fb)[fo,ro].forEach(zc=>[-1,1].forEach(sd=>{const y0=Math.min(ytop(zc-.4),ytop(zc+.4));ext(chk([[zc-.44,ytop(zc-.44)-.01],[zc-.26,y0+s.fb],[zc+.26,y0+s.fb],[zc+.44,ytop(zc+.44)-.01]],2).concat([[zc+.44,y0-.08],[zc-.44,y0-.08]]),sd>0?W/2-.17:-W/2,sd>0?W/2:-W/2+.17,col)}));
  if(s.glass!==0){const C=s.cab,ym=Math.max(...C.map(p=>p[1])),yl=C[0][1],n=C.length;
   /* glass: the cabin outline pushed out along its normal (so windscreen and rear window show), kept under the roof */
   ext(C.map((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy)||1;
     let z=p[0]-dy/l*.014,y=p[1]+dz/l*.014;if(i==0){z-=.02;y=yl+.03}if(i==n-1){z+=.02;y=yl+.03}return[z,Math.min(y,ym-.045)]}),-Wc2/2-.012,Wc2/2+.012,s.gl||GL);
   const zc=(s.cab[1][0]+s.cab[s.cab.length-2][0])/2;box(Wc2+.03,ym-yl-.1,.05,0,(ym+yl)/2,zc,s.cabCol||col)}
  /* wheels */
  [fo,ro].forEach(z=>[-1,1].forEach(sd=>{const x=sd*(W/2-.075+(s.tr||0));wheel(r,.15,x,r,z,RB,1,20);wheel(r*(s.spk?.62:.78),.16,x,r,z,s.rim,0,12);
   for(let k=0;k<s.spk;k++)box(.17,r*1.1,.025,x,r,z,s.spc||'#6a6f77',0,k*Math.PI/s.spk);wheel(r*.22,.17,x,r,z,'#55595f',1,6)}));
  /* bumpers, lamps, plates (blank), door seam, mirrors, skirt */
  box(W+.02,.07,.09,0,yb+.07,-L/2+.03,s.bc?col:DRK,s.bc?0:1);box(W*.9,.07,.09,0,yb+.06,L/2-.03,s.bc?col:DRK,s.bc?0:1);
  s.hl.forEach(l=>[-1,1].forEach(sd=>{if(l[7])cyl(l[3]/2,l[3]/2,.03,sd*l[0],l[1],l[2],l[6],2,14,Math.PI/2);else box(l[3],l[4],.03,sd*l[0],l[1],l[2],l[6],2,l[5])}));
  s.tl.forEach(l=>{if(l[0]===0)box(l[3],l[4],.03,0,l[1],l[2],l[6],2);else[-1,1].forEach(sd=>box(l[3],l[4],.03,sd*l[0],l[1],l[2],l[6],2))});
  box(W*.26,.06,.012,0,yb+.1,-L/2-.006,'#f2f2f2',1);box(W*.26,.06,.012,0,yb+.1,L/2+.006,'#f2f2f2',1);
  const dz=(s.cab[0][0]+s.cab[s.cab.length-1][0])/2,sh=s.cab[0][1]-yb-.12;box(W+.008,sh,.014,0,yb+.05+sh/2,dz,dkc,1);
  if(!s.nomir){const lp=s.cab[s.cab.length-1];[-1,1].forEach(sd=>box(.09,.06,.07,sd*(Wc2/2+.05),lp[1]+.07,lp[0]-.1,col))}
  box(W+.006,.035,fo-ro-2*ra-.04,0,yb+.03,(fo+ro)/2,dk(col,.45),1);
  s.x(Object.assign({},h,{L,W,col,ry,s}))})}

const CG={};
const I0=CARS.length,IDX={};
SPEC.forEach((s,j)=>{IDX[I0+j]=s;CARS.push(Object.assign({n:s.n,p:s.p,c:s.c,top:Math.round(s.mph/4),mph:s.mph,acc:s.acc,hp:s.hp,classic:s.classic||0,mc:1}, s.classic?{stockColor:s.c}:{}))});
const geoOf=(i,col)=>{const key=i+col;return CG[key]||(CG[key]=gen(IDX[i],col))};
const colOf=i=>{let col=CARS[i].c;try{const cu=S.carCust&&S.carCust[i];if(cu&&/^#[0-9a-f]{6}$/i.test(cu.c))col=cu.c}catch(e){}return col};
{const c0=carList;carList=function(i,cc,fixed){if(!IDX[i]||cc!==undefined)return c0.apply(this,arguments);
  const s=IDX[i],col=colOf(i),a=[[s.W,.4,s.L,col,0,.3,0]];
  a.forEach=function(cb){const m=cb([1,1,1,'#fff',0,0,0]);if(m&&m.isMesh){m.geometry=geoOf(i,col);m.material=carMats();m.scale.set(1,1,1)}};return a}}

/* shop cards after the normal ones (the older pages cut every car after the sleigh off the list) */
if(typeof PA=='object'&&PA&&PA.cars&&typeof cardOf=='function'&&(!HELD||DEV)){const p0=PA.cars;PA.cars=function(){const h=String(p0.apply(this,arguments));
 try{const mine=SPEC.map((s,j)=>I0+j).filter(i=>!h.includes('data-pv="c:'+i+'"')).map(i=>{const c=CARS[i];
   return cardOf('c:'+i,c.n,'Top speed '+c.mph+' mph · 0-60 in '+c.acc+' s · '+c.hp+' horsepower'+(c.classic?' · Classic':''),
    S.cars.includes(i)?'<small class=m>Owned</small>':`<button class=go ${S.money<c.p?'disabled':''} onclick="book('car',${i})">Book · ${$$(c.p)}</button>`)}).join('');
  const k=h.lastIndexOf('data-pv="c:');if(k<0||!mine)return h;const e=h.indexOf('</div>',k);return e<0?h:h.slice(0,e+6)+mine+h.slice(e+6)}catch(e){console.warn('more cars shop',e);return h}}}

window.FW_MORECARS={i:I0,geo:geoOf,spec:SPEC,gen};
})();
