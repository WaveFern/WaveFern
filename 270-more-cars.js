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
 L:1.7,W:.84,r:.15,yb:.13,fo:.53,ro:-.53,
 top:[[-.85,.5],[.8,.46]],noseY:.36,cab:[[-.64,.62],[.44,.62]],
 /* lofted: tall rounded body, short domed bonnet, long raked screen, near-upright hatch; dark glass, white roof */
 body:[[-.85,.33,.22,.52,.44,.31],[-.83,.385,.15,.59,.5,.37],[-.76,.412,.13,.625,.54,.4],[-.5,.42,.13,.635,.55,.41],[0,.42,.13,.635,.55,.41],
  [.36,.42,.13,.625,.54,.41],[.55,.416,.13,.6,.52,.405],[.7,.405,.13,.565,.48,.39],[.79,.39,.14,.535,.45,.375],[.835,.365,.16,.5,.42,.35],[.85,.33,.19,.465,.39,.31]],
 gh:[[-.7,.3,.58,.66,.62,.29],[-.68,.35,.58,.8,.74,.3],[-.62,.37,.58,.9,.84,.31],[-.45,.38,.58,.935,.87,.315],[-.1,.385,.58,.945,.88,.32],
  [.12,.38,.58,.93,.86,.315],[.28,.37,.58,.84,.78,.3],[.42,.36,.58,.7,.66,.3],[.52,.33,.58,.61,.6,.3]],
 roof:[-.6,.18,.05],gl:'#23272d',py:.24,
 rim:'#c9ced6',spk:14,spc:'#aab0b8',hl:[],tl:[],nomir:1,
 x(h){const{box,cyl,B,C,end}=h,PI=Math.PI/2,C0=h.col,DK=dk(C0,.55);
  [-1,1].forEach(s=>{
   /* upper lamps tucked under the bonnet edge (chrome ring, clear lens, LED brow), round lower lamps in the bumper corners */
   let z=end(s*.25,.47,1);cyl(.088,.088,.04,s*.25,.47,z-.008,CHR,0,22,PI);cyl(.073,.073,.046,s*.25,.47,z-.004,'#eef3f6',2,22,PI);cyl(.032,.032,.05,s*.25,.465,z,'#9fb4c4',2,12,PI);
   box(.16,.016,.03,s*.25,.545,end(s*.25,.545,1)-.006,'#f4fbff',2);
   z=end(s*.29,.3,1);cyl(.055,.055,.04,s*.29,.3,z-.008,CHR,0,18,PI);cyl(.044,.044,.046,s*.29,.3,z-.004,'#f4f6f4',2,16,PI);
   /* tall rounded tail lamps, door seam and flush handle, body-colour mirrors on black feet */
   z=end(s*.31,.47,-1);box(.07,.16,.04,s*.31,.47,z+.012,TAIL,2);box(.05,.05,.042,s*.31,.42,z+.01,'#f2e9e9',2);
   const xs=B.hwAt(-.06,.38);box(.01,.36,.012,s*(xs+.002),.36,-.06,DK,1);box(.012,.02,.07,s*(B.hwAt(-.2,.54)+.004),.54,-.2,dk(C0,.8),0);
   const zm=.42,xm=C.hwAt(zm,.62);box(.03,.03,.05,s*(xm+.01),.63,zm,BLK,1);box(.08,.055,.06,s*(xm+.055),.655,zm,C0,0)});
  /* chrome whisker across the nose, light-grey perforated lower grille, black lower lip and rear bumper insert */
  box(.3,.012,.02,0,.45,end(0,.45,1)+.002,CHR,0);
  {const z=end(0,.22,1);box(.44,.1,.02,0,.22,z,'#d8d8d2',1);for(let r=0;r<3;r++)for(let c=0;c<11;c++)box(.014,.014,.024,(c-5)*.038,.19+r*.03,z+.004,'#6f7176',1)}
  box(.6,.03,.06,0,.15,end(0,.15,1)-.02,DRK,1);box(.5,.06,.02,0,.22,end(0,.22,-1)-.004,DRK,1);box(.5,.012,.016,0,.39,end(0,.39,-1)-.006,CHR,0)}},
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
 L:2.35,W:1.06,r:.185,yb:.13,fo:.72,ro:-.72,
 top:[[-1.175,.56],[1.175,.5]],noseY:.42,cab:[[-.84,.6],[.48,.6]],
 /* lofted: long bonnet, cab set back, short boot, flared arches bulging past the doors, swept nose */
 body:[[-1.175,.4,.25,.55,.47,.38],[-1.15,.455,.17,.6,.53,.435],[-1.05,.5,.13,.62,.555,.48],[-.9,.525,.13,.628,.565,.5],[-.72,.53,.13,.63,.565,.505],
  [-.52,.495,.13,.625,.56,.475],[-.3,.475,.13,.62,.555,.46],[.2,.475,.13,.61,.548,.46],[.48,.5,.13,.6,.54,.48],[.72,.53,.13,.585,.525,.5],
  [.92,.505,.13,.56,.5,.475],[1.07,.47,.15,.525,.46,.44],[1.15,.425,.18,.495,.425,.395],[1.175,.38,.2,.465,.395,.35]],
 gh:[[-.86,.36,.58,.635,.62,.35],[-.8,.41,.58,.72,.69,.36],[-.66,.435,.58,.82,.78,.37],[-.45,.445,.58,.88,.835,.375],[-.15,.448,.58,.895,.85,.38],
  [.08,.443,.58,.882,.838,.375],[.26,.435,.58,.8,.76,.37],[.42,.415,.58,.68,.65,.36],[.5,.385,.58,.615,.6,.35]],
 roof:[-.6,.12,.055],gl:'#2e3e4c',py:.27,tr:.02,
 rim:'#6e737b',spk:10,spc:'#7d838c',hl:[],tl:[],nomir:1,
 x(h){const{box,cyl,B,C,end}=h,PI=Math.PI/2,O=h.col,DK=dk(O,.55);
  [-1,1].forEach(s=>{
   /* clear headlamp housing swept back along the wing, twin ringed projectors */
   const za=end(s*.24,.46,1),zb=end(s*.47,.46,1),ry=Math.atan2(za-zb,.23);box(.27,.085,.04,s*.355,.46,(za+zb)/2-.01,'#dde5ea',2,0,s*ry,0);
   [.3,.41].forEach(x=>{const z=end(s*x,.46,1);cyl(.036,.036,.03,s*x,.46,z,'#f6fbff',2,14,PI);cyl(.044,.044,.02,s*x,.46,z-.008,'#9aa4ae',0,14,PI)});
   /* twin kidneys with slats, big corner intakes with body-colour fins */
   {const z=end(s*.085,.43,1);box(.13,.1,.03,s*.085,.43,z,BLK,1);for(let i=0;i<4;i++)box(.12,.008,.034,s*.085,.395+i*.024,z+.004,'#3a3c41',1);box(.14,.11,.02,s*.085,.43,z-.006,CHR,0)}
   {const z=end(s*.38,.26,1);box(.16,.11,.03,s*.38,.26,z,BLK,1);box(.012,.11,.034,s*.34,.26,z+.004,O,0)}
   /* chrome gill behind the front wheel, door seam and handle, body-colour mirrors */
   box(.012,.025,.12,s*(B.hwAt(.42,.44)+.004),.44,.42,'#c9ced6',0);
   box(.01,.36,.012,s*(B.hwAt(.36,.38)+.002),.38,.36,DK,1);box(.01,.32,.012,s*(B.hwAt(-.45,.4)+.002),.4,-.45,DK,1);box(.012,.02,.07,s*(B.hwAt(-.3,.53)+.004),.53,-.3,dk(O,.8),0);
   {const zm=.4,xm=C.hwAt(zm,.62);box(.03,.03,.05,s*(xm+.01),.63,zm,BLK,1);box(.09,.06,.07,s*(xm+.06),.66,zm-.01,O,0)}
   /* L-shaped tail lamps, twin exhausts each side */
   {const z=end(s*.36,.52,-1);box(.2,.06,.04,s*.36,.52,z+.012,TAIL,2);box(.06,.11,.04,s*.43,.49,z+.012,TAIL,2)}
   [.2,.28].forEach(x=>cyl(.035,.035,.08,s*x,.18,end(s*x,.18,-1)-.02,'#8a8f96',0,10,PI))});
  /* wide centre intake, splitter, rear diffuser, boot-lid lip */
  {const z=end(0,.26,1);box(.42,.09,.03,0,.25,z,BLK,1);for(let i=0;i<4;i++)box(.4,.006,.034,0,.215+i*.022,z+.004,'#2b2c30',1)}
  box(.96,.03,.1,0,.155,end(0,.155,1)-.06,BLK,1);box(.8,.07,.03,0,.19,end(0,.19,-1)-.004,BLK,1);
  box(.7,.02,.06,0,B.topAt(-1.08,0)+.004,-1.08,O,0)}},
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
 L:2.45,W:1.12,r:.17,yb:.12,fo:.7,ro:-.7,
 top:[[-1.225,.5],[1.225,.24]],noseY:.2,cab:[[-.56,.44],[.5,.44]],
 /* lofted: low wedge, front wings standing over a dipped bonnet, wide rear haunches, small bubble cabin, full-width wing */
 body:[[-1.225,.5,.2,.5,.44,.48],[-1.18,.54,.14,.55,.48,.52],[-.95,.555,.12,.56,.49,.535],[-.7,.56,.12,.555,.485,.54],[-.45,.55,.12,.525,.455,.53],
  [-.2,.53,.12,.485,.415,.51],[.2,.535,.12,.455,.385,.515],[.5,.55,.13,.45,.39,.53,.06],[.7,.555,.13,.44,.38,.535,.08],[.9,.54,.14,.385,.325,.52,.06],
  [1.08,.5,.15,.31,.26,.48,.03],[1.19,.44,.16,.255,.215,.42],[1.225,.4,.17,.225,.19,.38]],
 gh:[[-.56,.3,.42,.56,.54,.29],[-.48,.36,.42,.62,.6,.3],[-.3,.4,.42,.655,.625,.32],[0,.41,.42,.665,.635,.33],[.2,.4,.42,.64,.61,.325],
  [.38,.38,.42,.555,.535,.32],[.5,.35,.42,.47,.46,.3]],
 roof:[-.52,.16,.07],gl:'#2c3b47',py:.2,
 rim:'#d3d7dd',spk:5,spc:'#c3c8cf',hl:[],tl:[],nomir:1,
 x(h){const{box,cyl,B,C,end}=h,PI=Math.PI/2,O=h.col,D=dk(O,.8);
  [-1,1].forEach(s=>{
   /* wing end plates rising out of the rear haunches */
   box(.035,.2,.26,s*(.5),.63,-1.09,O,0);
   /* twin lamps in black slots at the nose corners, NACA ducts on bonnet and doors, big intake behind the door */
   {const z=end(s*.36,.24,1);box(.22,.06,.03,s*.36,.24,z,BLK,1);[.31,.41].forEach(x=>box(.07,.04,.034,s*x,.24,z+.004,'#e9eef2',2))}
   box(.045,.01,.2,s*.11,B.topAt(.62,.11)-.002,.62,BLK,1,-.1);
   box(.012,.05,.16,s*(B.hwAt(.12,.38)+.003),.38,.12,BLK,1);box(.03,.1,.26,s*(B.hwAt(-.42,.4)+.004),.4,-.42,BLK,1);
   /* black side line, small mirrors on stalks */
   {const xs=B.hwAt(0,.28);box(.012,.016,1.5,s*(xs+.003),.28,0,BLK,1)}
   {const zm=.38,xm=C.hwAt(zm,.47);box(.06,.012,.012,s*(xm+.03),.49,zm,BLK,1);box(.04,.045,.07,s*(xm+.07),.5,zm,O,0)}
   /* two round tail lamps each side on the black mesh tail, side vents */
   [.3,.42].forEach(x=>cyl(.045,.045,.03,s*x,.42,end(s*x,.42,-1)-.012,TAIL,2,14,PI))});
  /* full-width wing on the end plates, louvred engine cover, mesh tail, three exhausts, front intake slot */
  box(1.1,.025,.26,0,.735,-1.09,O,0,-.08);box(1.06,.012,.05,0,.715,-.97,D,0);
  for(let i=0;i<7;i++)box(.64,.014,.04,0,B.topAt(-.6-i*.075,0)+.006,-.6-i*.075,BLK,1);
  box(.9,.2,.02,0,.38,end(0,.38,-1)-.004,BLK,1);[-.08,0,.08].forEach(x=>cyl(.032,.032,.08,x,.22,end(x,.22,-1)-.02,'#8a8f96',0,8,PI));
  box(.56,.05,.03,0,.18,end(0,.18,1),BLK,1)}},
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
/* loft: a smooth body skinned over cross-sections along the car (front = +z), for cars that must read as their real shape
   from every side. A section is [z, hw, yb, yt, ys, hwS, dip]: half-width at the sill, bottom, top, shoulder height (the side
   leans from hw to hwS up to ys, then a superellipse rounds over to the top), and dip (lowers the middle of the top, so the
   wings stand above the bonnet). Sections are Catmull-Rom blended; o.arch = wheel z list cuts round arches (o.r axle height,
   o.ra radius). Returns {geo (indexed, smooth normals), hwAt(z,y), topAt(z,x), at(z)}. */
const LN=(p,a,b,u)=>a+(b-a)*u;
function loftS(S0){const S=S0.map(s=>[s[0],s[1],s[2],s[3],s[4],s[5]==null?s[1]-.015:s[5],s[6]||0]),n=S.length;
 return z=>{let i=0;while(i<n-2&&z>S[i+1][0])i++;const u=Math.max(0,Math.min(1,(z-S[i][0])/((S[i+1][0]-S[i][0])||1))),r=[z],
  g=(j,k)=>S[Math.max(0,Math.min(n-1,j))][k];
  for(let k=1;k<7;k++){const p0=g(i-1,k),p1=g(i,k),p2=g(i+1,k),p3=g(i+2,k);r.push(.5*(2*p1+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u))}
  return r}}
function loft(S0,o){o=o||{};const N=o.N||4,ne=o.n||3.4,at=loftS(S0),z0=S0[0][0],z1=S0[S0.length-1][0],ra=o.ra||0,A=o.arch||[];
 const fix=p=>{let[z,hw,yb,yt,ys,hs,dp]=p;A.forEach(zc=>{const d=z-zc;if(Math.abs(d)<ra)yb=Math.max(yb,o.r+Math.sqrt(ra*ra-d*d))});
  yb=Math.min(yb,yt-.05);ys=Math.max(ys,yb+.035);if(ys>yt-.015)ys=yt-.015;return[z,hw,yb,yt,ys,hs,dp]};
 const zs=[];for(let k=0;k<=Math.ceil((z1-z0)/.07);k++)zs.push(Math.min(z1,z0+k*(z1-z0)/Math.ceil((z1-z0)/.07)));
 A.forEach(zc=>{for(let k=0;k<=8;k++)zs.push(zc+Math.cos(k/8*Math.PI)*ra*.999);zs.push(zc-ra-.004,zc+ra+.004)});
 const e=o.e||0;if(e)for(let k=1;k<=2;k++){const d=e*(1-Math.cos(k/2*Math.PI/2));zs.push(z0+d,z1-d)}
 const Z=zs.filter(z=>z>=z0&&z<=z1).sort((a,b)=>a-b).filter((z,i,a)=>i==0||z-a[i-1]>.003);
 const half=p=>{const[,hw,yb,yt,ys,hs,dp]=p,q=[[hw-.035,yb],[hw,yb+Math.min(.05,(ys-yb)*.5)],[hs,ys]];
  for(let k=1;k<N;k++){const t=k/N*Math.PI/2,x=hs*Math.pow(Math.cos(t),2/ne),y=ys+(yt-ys)*Math.pow(Math.sin(t),2/ne);q.push([x,y-dp*Math.max(0,1-Math.pow(x/(hs*.8),2))])}
  q.push([0,yt-dp]);return q};
 /* rounded ends: within e of either end the section shrinks on a quarter circle, so the tail and nose roll over instead of ending in a flat slab */
 const rnd=p=>{if(!e)return p;const d=Math.min(p[0]-z0,z1-p[0]);if(d>=e)return p;const q=p.slice(),sh=e-Math.sqrt(Math.max(0,e*e-(e-d)*(e-d)));
  q[1]-=sh;q[5]-=sh;q[2]+=sh*.5;q[3]-=sh*.7;q[4]=Math.min(q[4],q[3]-.02);return q};
 /* ring: right side bottom to top, left side down, then a separate copy of the two bottom corners, so the floor keeps its own hard edge */
 const P=[],I=[],R=[];Z.forEach(z=>{const h=half(fix(rnd(at(z)))),ring=h.concat(h.slice(0,-1).reverse().map(([x,y])=>[-x,y]));ring.push(ring[ring.length-1],ring[0]);R.push(ring.map(([x,y])=>[x,y,z]))});
 const M=R[0].length;R.forEach(r=>r.forEach(v=>P.push(...v)));
 for(let j=0;j<R.length-1;j++)for(let k=0;k<M-1;k++){if(k==M-3)continue;const a=j*M+k,b=a+1,c=a+M,d=b+M;I.push(a,b,c,b,d,c)}
 [0,R.length-1].forEach(j=>{const r=R[j],b=P.length/3;let cx=0,cy=0;r.forEach(v=>{cx+=v[0];cy+=v[1]});P.push(cx/M,cy/M,r[0][2]);r.forEach(v=>P.push(...v));
  for(let k=0;k<M;k++)I.push(b,b+1+k,b+1+(k+1)%M)});
 const nS=I.length;
 /* sides face out; both caps were fanned the same way, so turn the back cap round */
 {const nb=nS-2*M*3;for(let t=nb;t<nb+M*3;t+=3){const x=I[t+1];I[t+1]=I[t+2];I[t+2]=x}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
 /* flat faces: the game's low-poly look (lit per facet, like the other cars) */
 const gf=g.toNonIndexed();gf.computeVertexNormals();
 const hwAt=(z,y)=>{const[,hw,yb,yt,ys,hs]=fix(at(z));if(y<yb||y>yt)return 0;if(y<ys)return LN(0,hw,hs,(y-yb)/((ys-yb)||1));return hs*Math.pow(Math.max(0,1-Math.pow((y-ys)/(yt-ys),ne)),1/ne)};
 const topAt=(z,x)=>{const[,,,yt,ys,hs,dp]=fix(at(z)),u=Math.min(1,Math.abs(x)/hs);return ys+(yt-ys)*Math.pow(Math.max(0,1-Math.pow(u,ne)),1/ne)-dp*Math.max(0,1-Math.pow(Math.abs(x)/(hs*.8),2))};
 return{geo:gf,hwAt,topAt,at,z0,z1}}
/* the nose / tail surface: the furthest z (from the front or back) where the loft still covers point (x,y) */
const loftEnd=(B,x,y,dir)=>{for(let k=0;k<=200;k++){const z=dir>0?B.z1-k*.005:B.z0+k*.005;if(B.hwAt(z,y)>=Math.abs(x))return z}return 0};
function gen(s0,col){const s=Object.assign({},s0),sm=s.sm==null?2:s.sm,{L,W,r,yb,fo,ro}=s,ra=r+.035,dkc=dk(col,.55),cw=s.cw||.9,Wc2=W*cw;
 /* rf lowers the roof toward the beltline (real height-to-length), then both outlines are rounded */
 const bl=s.cab[0][1],rf=s.rf||1,ry=y=>bl+(y-bl)*rf;
 s.cab=chk(s.cab.map(([z,y])=>[z,ry(y)]),sm);s.top=chk(s.top,sm);
 const ytop=z=>{const T=s.top;if(z<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z<=T[i][0]){const a=T[i-1],b=T[i],u=(z-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*u}return s.noseY};
 const arch=zc=>{const a=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI;a.push([zc+Math.cos(t)*ra,yb+Math.sin(t)*ra])}return a};
 /* lofted cars: smooth body B, glasshouse C and a body-colour roof panel over it (s.roof = [z0,z1,inset]) */
 let B=null,C=null,RF=null;if(s.body){B=loft(s.body,{arch:[fo,ro],r,ra:r+.035,n:s.bn||2.6,e:s.be||.07});C=loft(s.gh,{n:s.gn||3});
  if(s.roof){const[q0,q1,ins]=s.roof,zz=[q0,...s.gh.map(g=>g[0]).filter(z=>z>q0&&z<q1),q1];
   RF=loft(zz.map(z=>{const p=C.at(z),y0=p[3]-ins,x=C.hwAt(z,y0)+.008;return[z,x,y0,p[3]+.012,y0+.004,x]}),{n:s.gn||3,N:3})}}
 const lofted=carBuild(h=>{const{box,ext,cyl,wheel}=h;
  if(B){[fo,ro].forEach(zc=>{const y1=Math.min(2*r+.04,B.topAt(zc,0)-.07);box(W-.36,y1-r,2*ra,0,(y1+r)/2,zc,'#111214',1)});}
  /* body: tail up, along the top, down the nose, under the car with wheel arches */
  if(!B)ext([[-L/2,yb+.05],...s.top,[L/2,s.noseY],[L/2,yb+.07],[L/2-.06,yb],...arch(fo),...arch(ro),[-L/2+.06,yb]],-W/2,W/2,col);
  /* cabin, glass a little proud of it, pillars */
  if(!B)ext(s.cab,-Wc2/2,Wc2/2,s.cabCol||col);
  /* rounded fender bulges over each wheel on the outer edges */
  if(s.fb&&!B)[fo,ro].forEach(zc=>[-1,1].forEach(sd=>{const y0=Math.min(ytop(zc-.4),ytop(zc+.4));ext(chk([[zc-.44,ytop(zc-.44)-.01],[zc-.26,y0+s.fb],[zc+.26,y0+s.fb],[zc+.44,ytop(zc+.44)-.01]],2).concat([[zc+.44,y0-.08],[zc-.44,y0-.08]]),sd>0?W/2-.17:-W/2,sd>0?W/2:-W/2+.17,col)}));
  if(s.glass!==0&&!B){const C=s.cab,ym=Math.max(...C.map(p=>p[1])),yl=C[0][1],n=C.length;
   /* glass: the cabin outline pushed out along its normal (so windscreen and rear window show), kept under the roof */
   ext(C.map((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy)||1;
     let z=p[0]-dy/l*.014,y=p[1]+dz/l*.014;if(i==0){z-=.02;y=yl+.03}if(i==n-1){z+=.02;y=yl+.03}return[z,Math.min(y,ym-.045)]}),-Wc2/2-.012,Wc2/2+.012,s.gl||GL);
   const zc=(s.cab[1][0]+s.cab[s.cab.length-2][0])/2;box(Wc2+.03,ym-yl-.1,.05,0,(ym+yl)/2,zc,s.cabCol||col)}
  /* wheels */
  [fo,ro].forEach(z=>[-1,1].forEach(sd=>{const x=sd*(W/2-.075+(s.tr||0));wheel(r,.15,x,r,z,RB,1,20);wheel(r*(s.spk?.62:.78),.16,x,r,z,s.rim,0,12);
   for(let k=0;k<s.spk;k++)box(.17,r*1.1,.025,x,r,z,s.spc||'#6a6f77',0,k*Math.PI/s.spk);wheel(r*.22,.17,x,r,z,'#55595f',1,6)}));
  /* bumpers, lamps, plates (blank), door seam, mirrors, skirt */
  if(!B){box(W+.02,.07,.09,0,yb+.07,-L/2+.03,s.bc?col:DRK,s.bc?0:1);box(W*.9,.07,.09,0,yb+.06,L/2-.03,s.bc?col:DRK,s.bc?0:1);}
  s.hl.forEach(l=>[-1,1].forEach(sd=>{if(l[7])cyl(l[3]/2,l[3]/2,.03,sd*l[0],l[1],l[2],l[6],2,14,Math.PI/2);else box(l[3],l[4],.03,sd*l[0],l[1],l[2],l[6],2,l[5])}));
  s.tl.forEach(l=>{if(l[0]===0)box(l[3],l[4],.03,0,l[1],l[2],l[6],2);else[-1,1].forEach(sd=>box(l[3],l[4],.03,sd*l[0],l[1],l[2],l[6],2))});
  {const py=s.py||yb+.1;box(W*.26,.06,.012,0,py,B?loftEnd(B,0,py,-1)-.004:-L/2-.006,'#f2f2f2',1);box(W*.26,.06,.012,0,py,B?loftEnd(B,0,py,1)+.004:L/2+.006,'#f2f2f2',1);}
  const dz=(s.cab[0][0]+s.cab[s.cab.length-1][0])/2,sh=s.cab[0][1]-yb-.12;if(!B)box(W+.008,sh,.014,0,yb+.05+sh/2,dz,dkc,1);
  if(!s.nomir&&!B){const lp=s.cab[s.cab.length-1];[-1,1].forEach(sd=>box(.09,.06,.07,sd*(Wc2/2+.05),lp[1]+.07,lp[0]-.1,col))}
  if(!B)box(W+.006,.035,fo-ro-2*ra-.04,0,yb+.03,(fo+ro)/2,dk(col,.45),1);
  s.x(Object.assign({},h,{L,W,col,ry,s,B,C,end:(x,y,d)=>loftEnd(B,x,y,d)}))});
 if(!B)return lofted;
 return carJoin(lofted,carMerge([[[B.geo,col],[C.geo,s.gl||GL]].concat(RF?[[RF.geo,col]]:[]),[],[]]))}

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
