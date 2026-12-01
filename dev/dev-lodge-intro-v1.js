/* WaveFern dev: SANTA'S LODGE LOGIN CUTSCENE ("The elves build the lodge", 19 s). Same gate as the lodge (FW_LODGE_LIVE(): /dev/ always, the real site from
   00:00 1 Dec 2026 London), loads right after dev-lodge-v1.js, ?nolodge or ?nointro skips it.

   WHEN      Once per player, on the first login after the lodge exists: the first time the game is in the open world (not the title screen,
             not paused, no What's new / must-read notice open) for 1.5 s in a row. Saved as S.lodge.intro plus localStorage fw_lodge_intro (so a
             second career on the same device does not see it again). It is marked seen the moment it starts, so a reload never repeats it.
   LOOK      A 320x180 pixel canvas (nearest-neighbour scaled, like the game's other pixel art) with DOM captions in Silkscreen: four elves
             walk in, hammer up the log walls row by row and the shingle roof from scaffolds, the chimney, door, windows and string lights
             come on, the elves cheer, Santa waves from the door, his sleigh flies over, then the title slams in: SANTA'S LODGE, NOW OPEN.
   SOUND     Kenney Impact Sounds (CC0) in audio/sfx/lodge-build-*.mp3 (credited in docs/SFX-CREDITS.md and audio/sfx/LICENSE.txt) for the
             hammering, planks, nails and bell; the lodge's own glock/celesta cues (FW_LSFX) for the sparkles, Santa's ho ho ho and the title.
             Every cue is timed from the same clock as the picture (the AUD list below), plays through the game's master gain, and is skipped if
             effects are muted or the sample is not loaded yet.
   SAFE      Skippable at any time (SKIP button, Esc, Enter, Space). Swallows keys while it plays, ends at once if the game pauses or leaves
             the open world. One 2D canvas, about 300 fillRects a frame, no per-frame DOM writes, no allocation in the frame loop.
   HOOK      window.FW_LODGE_INTRO = {play(opts), skip(), seen(), reset(), seek(t), draw(t), AUD, DUR, on()}. play({force:1}) replays it,
             play({force:1,manual:1}) shows it without a clock so seek(t) steps it (used to render the video). */
(function(){
if(!(window.FW_LODGE_LIVE&&window.FW_LODGE_LIVE())||/[?&]nolodge/.test(location.search)||/[?&]nointro/.test(location.search))return;
if(typeof S=='undefined'||!window.FW_LODGE)return;
const W=320,H=180,DUR=20,KEY='fw_lodge_intro2',GY=138;/* canvas size, length in s, ground line */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const fr=x=>x-Math.floor(x),hs=n=>fr(Math.sin(n*127.1+311.7)*43758.5453);
const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('lodge intro '+t,e)}}};

/* ---------- once per player ---------- */
const seen=()=>{try{if(S.lodge&&S.lodge.intro2)return true}catch(e){}try{return !!localStorage.getItem(KEY)}catch(e){return false}};
const mark=()=>{safe(()=>{if(!S.lodge||typeof S.lodge!='object')S.lodge={};S.lodge.intro2=1},'mark');try{localStorage.setItem(KEY,'1')}catch(e){}safe(()=>autoSave(),'save')};

/* ---------- sound: Kenney CC0 samples, fetched once, decoded off the main thread ---------- */
const SM={tap1:'lodge-build-tap1',tap2:'lodge-build-tap2',knock:'lodge-build-knock',pl1:'lodge-build-plank1',pl2:'lodge-build-plank2',nail:'lodge-build-nail',bell:'lodge-build-bell',
 s0:'step-snow-0',s1:'step-snow-1',s2:'step-snow-2',s3:'step-snow-3'};
const BUF={};let want=0;
const fxOn=()=>{try{return typeof FX!='undefined'&&FX>0&&ac()&&AC.state!='closed'}catch(e){return false}};
function preload(){if(want)return;want=1;if(!fxOn())return;safe(()=>{ac();Object.keys(SM).forEach(k=>{BUF[k]=null;
 fetch('audio/sfx/'+SM[k]+'.mp3?v='+(typeof GAME_VERSION=='string'?GAME_VERSION:'')).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(d=>{BUF[k]=d}).catch(()=>{BUF[k]=false})});
 if(window.FW_LSFX&&FW_LSFX.preload)FW_LSFX.preload()},'preload')}
const ready=()=>!want||Object.keys(BUF).every(k=>BUF[k]!==null);
function play(k,o){const b=BUF[k];if(!b||!fxOn())return;o=o||{};safe(()=>{const s=AC.createBufferSource(),g=AC.createGain();let n=g;
 if(o.pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);g.connect(p);n=p}
 n.connect(MG);if(o.rev&&typeof RV!='undefined'&&RV){const r=AC.createGain();r.gain.value=o.rev;n.connect(r);r.connect(RV)}
 g.gain.value=o.v==null?.6:o.v;s.buffer=b;s.playbackRate.value=o.rate||1;let d=g;
 if(o.hp){const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=o.hp;f.connect(g);d=f}
 s.connect(d);s.start()},'play')}
const cue=(n,...a)=>{if(window.FW_LSFX&&FW_LSFX.cue)FW_LSFX.cue(n,...a)};

/* ---------- the script (one clock for picture and sound) ---------- */
const BEAT=.32,RT0=2.6,PT0=6.3,NW=10,NR=7;/* first wall row, first roof row, wall rows above the foundation, roof rows */
const RT=[],PT=[];for(let i=0;i<=NW;i++)RT.push(RT0+i*BEAT);for(let j=0;j<NR;j++)PT.push(PT0+j*BEAT);
const T_CHIM=8.95,T_DOOR=9.45,T_WIN=9.8,T_LIGHT=10.5,T_CHEER=11.5,T_SANTA=12.3,T_SACK=12.8,T_BOMBIN=13.3,T_PLACE=14.5,T_FUSE=14.7,T_BOOM=15.7,T_TITLE=16.1,T_OPEN=16.9,T_FINE=17.6,T_OUT=19.4;
const NB=18;/* bulbs on the roof */
const AUD=[];const A=(t,k,o)=>AUD.push({t,k,o:o||{}});
{/* footsteps as the elves walk in */
 for(let i=0;i<8;i++){A(.95+i*.2,'s'+(i&3),{v:.16,rate:.95+hs(i)*.2,pan:-.5});A(1.0+i*.2,'s'+((i+1)&3),{v:.14,rate:1+hs(i+4)*.2,pan:.5})}
 /* scaffolds go up */
 A(5.35,'pl1',{v:.5,rate:.9,pan:-.5});A(5.55,'pl2',{v:.5,rate:.9,pan:.5});
 /* foundation, then a log every beat */
 A(RT[0],'knock',{v:.85,rate:.62,pan:-.3});A(RT[0],'pl1',{v:.4,rate:.7});
 const tp=['tap1','tap2','knock'];
 for(let i=1;i<=NW;i++){const left=i&1;A(RT[i],tp[i%3],{v:.62,rate:.92+hs(i)*.2,pan:left?-.4:.4});if(i%3==0)A(RT[i]+.06,'nail',{v:.2,rate:1.1,pan:left?-.4:.4})}
 for(let j=0;j<NR;j++){const left=j&1;A(PT[j],j&1?'pl2':'pl1',{v:.55,rate:.95+hs(j+20)*.15,pan:left?-.45:.45});A(PT[j]+.02,'tap'+(1+(j&1)),{v:.4,rate:1.1,pan:left?-.45:.45});if(j%2==1)A(PT[j]+.08,'nail',{v:.2,rate:1.2})}
 A(8.55,'bell',{v:.18,rate:1.5,rev:.3});/* star on the roof */
 A(T_CHIM,'knock',{v:.8,rate:.55,pan:.35});A(T_CHIM+.02,'pl1',{v:.35,rate:.7});
 A(T_DOOR,'knock',{v:.7,rate:.8});A(T_DOOR+.16,'knock',{v:.7,rate:.9});
 A(T_WIN,'bell',{v:.28,rate:1.3,rev:.4});A(T_WIN,'c:sparkle',{a:[3]});
 for(let i=0;i<NB;i+=2)A(T_LIGHT+i*.07,'c:spark');
 A(T_CHEER,'bell',{v:.65,rev:.5});A(T_CHEER,'c:present');A(T_CHEER+.15,'c:sparkle',{a:[5]});
 A(T_SANTA,'c:ho',{a:[3]});
 A(T_SACK+.25,'pl1',{v:.8,rate:.45,pan:.5});A(T_SACK+.25,'knock',{v:.7,rate:.4,pan:.5});A(T_SACK+.55,'knock',{v:.35,rate:.5,pan:.5});
 for(let i=0;i<5;i++)A(T_BOMBIN+i*.2,'s'+(i&3),{v:.18,rate:.9,pan:.6});
 A(T_PLACE,'knock',{v:.6,rate:.7,pan:.6});A(T_PLACE+.04,'nail',{v:.4,rate:.7,pan:.6});
 A(T_FUSE,'c:charge',{a:[0]});A(T_FUSE+.4,'c:charge',{a:[1]});A(T_FUSE+.8,'c:charge',{a:[2]});
 for(let i=0;i<6;i++)A(T_FUSE+i*.16,'nail',{v:.1,rate:1.8+i*.1,pan:.6,hp:3000});
 A(T_BOOM,'knock',{v:1,rate:.3,pan:.4});A(T_BOOM,'pl1',{v:.9,rate:.4});A(T_BOOM,'c:rumble',{a:[1,.9]});A(T_BOOM+.02,'bell',{v:.35,rate:.5,rev:.5});
 A(T_BOOM+.15,'c:whoosh',{a:[1]});for(let i=0;i<5;i++)A(T_BOOM+.3+i*.2,'c:sparkle',{a:[3]});
 A(T_TITLE,'knock',{v:.95,rate:.5});A(T_TITLE,'bell',{v:.8,rate:.8,rev:.5});A(T_TITLE+.02,'c:rarity',{a:[3]});
 A(T_OPEN,'c:claim');A(T_OPEN,'bell',{v:.5,rate:1.2,rev:.5});
 AUD.sort((a,b)=>a.t-b.t)}
function fire(a){if(a.k.charAt(1)==':'&&a.k.charAt(0)=='c')cue(a.k.slice(2),...(a.o.a||[]));else play(a.k,a.o)}

/* ---------- the picture ---------- */
const cv=document.createElement('canvas');cv.width=W;cv.height=H;

const cx=null;/* the old 2D painter below is unused; kept for its shared helpers */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const R=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x|0,y|0,w|0,h|0)};
let BG=null,GLOW=null,GLOW2=null;
const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const x=p(a),y=p(b);return'rgb('+x.map((v,i)=>Math.round(lerp(v,y[i],t))).join(',')+')'};
function pine(g,x,yb,h,w,snow){/* stacked tiers of rects */
 const tiers=Math.round(h/7);for(let k=0;k<tiers;k++){const y=yb-h+k*7,hw=Math.round(2+(w/2-2)*(k+1)/tiers);g.fillStyle=k&1?'#14452f':'#1a5a3c';g.fillRect(x-hw,y,hw*2,7);
  if(snow){g.fillStyle='#e6f0ff';g.fillRect(x-hw,y,Math.max(2,hw*.5|0),2);g.fillRect(x+hw-Math.max(2,hw*.5|0),y,Math.max(2,hw*.5|0),2)}}
 g.fillStyle='#4a2a14';g.fillRect(x-2,yb,4,4)}
function bake(){
 BG=mk(W,H);const g=BG.getContext('2d');
 /* sky in 6 px bands: night blue to a warm glow behind the hills */
 const cols=['#080c26','#0b1233','#101a44','#1a2152','#2a2a64','#3d3274','#5a3c7c','#85467a','#b0567a','#d9707a'];
 for(let y=0;y<130;y+=6){const k=y/130*(cols.length-1),i=Math.min(cols.length-2,k|0);g.fillStyle=mix(cols[i],cols[i+1],k-i);g.fillRect(0,y,W,6)}
 /* the moon */
 g.fillStyle='#fff3cf';g.beginPath();g.arc(258,30,9,0,7);g.fill();g.fillStyle='#e8d9a8';[[255,27,2],[261,33,2],[257,34,1]].forEach(c=>g.fillRect(c[0],c[1],c[2],c[2]));
 /* far hills, far forest, near hills */
 g.fillStyle='#2b2a5e';for(let x=0;x<W;x+=4){g.fillRect(x,100+Math.round(Math.sin(x*.035)*6+Math.sin(x*.09)*3),4,60)}
 g.fillStyle='#161d44';for(let x=0;x<W;x+=6){const h=16+hs(x)*12|0;g.fillRect(x,125-h,5,h+14);g.fillRect(x+1,125-h-5,3,5);g.fillRect(x+2,125-h-8,1,3)}
 g.fillStyle='#cfdcf0';for(let x=0;x<W;x+=4){g.fillRect(x,120+Math.round(Math.sin(x*.05+1)*4),4,40)}
 /* the meadow */
 g.fillStyle='#e6f0ff';g.fillRect(0,GY,W,H-GY);g.fillStyle='#d3e2f6';for(let y=GY+10;y<H;y+=10){g.fillRect(0,y,W,4)}
 g.fillStyle='#f4f9ff';g.fillRect(0,GY,W,2);
 g.fillStyle='#bccfe8';[[20,158,60],[140,170,90],[240,160,70],[40,174,50]].forEach(d=>g.fillRect(d[0],d[1],d[2],3));
 /* trees: two big ones framing the lodge, a few small */
 pine(g,38,GY+3,60,34,1);pine(g,22,GY+5,40,24,1);pine(g,292,GY+3,48,30,1);pine(g,52,GY+4,28,16,1);pine(g,306,GY+6,34,22,1);
 /* little glow sprites for lights */
 GLOW=mk(32,32);{const q=GLOW.getContext('2d'),r=q.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,230,150,.95)');r.addColorStop(.35,'rgba(255,190,80,.4)');r.addColorStop(1,'rgba(255,170,60,0)');q.fillStyle=r;q.fillRect(0,0,32,32)}
 GLOW2=mk(8,8);{const q=GLOW2.getContext('2d'),r=q.createRadialGradient(4,4,0,4,4,4);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=r;q.fillRect(0,0,8,8)}}
const glow=(x,y,s,a)=>{cx.globalAlpha=a;cx.drawImage(GLOW,x-s/2,y-s/2,s,s);cx.globalAlpha=1};

/* the lodge */
const WX0=108,WX1=212,CX=160;
function logRow(k,y,dy){/* k=1..NW */
 const y0=y+dy,a=k&1;R(WX0,y0,WX1-WX0,5,a?'#80502a':'#905c32');R(WX0,y0,WX1-WX0,1,a?'#9a6a3c':'#a87442');R(WX0,y0+4,WX1-WX0,1,'#3b2210');
 for(let x=WX0+6;x<WX1-4;x+=17){const hx=x+(hs(k*9+x)*8|0);R(hx,y0+2,3,1,'#5a3418')}
 const ox=a?5:3;R(WX0-ox,y0,ox+2,5,a?'#6e4222':'#7a4a28');R(WX0-ox,y0,ox+2,1,'#9a6a3c');R(WX0-ox+1,y0+4,ox+1,1,'#3b2210');R(WX0-ox+1,y0+2,2,2,'#c89a62');
 R(WX1-2,y0,ox+2,5,a?'#6e4222':'#7a4a28');R(WX1-2,y0,ox+2,1,'#9a6a3c');R(WX1-1,y0+4,ox+1,1,'#3b2210');R(WX1+ox-3,y0+2,2,2,'#c89a62')}
function stones(dy){const y=GY-4+dy;R(WX0-5,y,WX1-WX0+10,4,'#7d8798');R(WX0-5,y,WX1-WX0+10,1,'#a9b3c4');for(let x=WX0-5;x<WX1+5;x+=9){R(x,y+1,1,3,'#4c5566');R(x+4,y+2,1,2,'#4c5566')}R(WX0-5,y+3,WX1-WX0+10,1,'#3e4655')}
const hw=j=>Math.round(63-j*8.4);
function shingle(j,dy,t){const y=79-5*j+dy,w=hw(j),a=j&1,x0=CX-w;
 R(x0,y,w*2,5,a?'#a8283a':'#962033');R(x0,y,w*2,1,'#c43a4e');R(x0,y+4,w*2,1,'#5c1220');
 for(let x=x0+3;x<CX+w-2;x+=7){R(x+(j&1)*3,y+1,1,3,'#7a1828')}
 R(x0-1,y,Math.min(8,w),2,'#f2f8ff');R(CX+w-Math.min(8,w)+1,y,Math.min(8,w),2,'#f2f8ff')}
function star(x,y,s){R(x-1,y-4*s,2,8*s,'#ffd75e');R(x-4*s,y-1,8*s,2,'#ffd75e');R(x-2,y-2,4,4,'#fff3a0')}
function bulbPos(i){/* along both roof edges, left foot to peak to right foot */
 const u=i/(NB-1),L=u<.5,k=L?u*2:(u-.5)*2,x=L?lerp(CX-hw(0)-1,CX-3,k):lerp(CX+3,CX+hw(0)+1,k),y=L?lerp(84,50,k):lerp(50,84,k);return[x|0,y|0]}
const BC=['#ff4a4a','#ffd75e','#5ee08a','#6ab8ff'];
function window_(x,y,t,on){R(x-2,y-2,22,19,'#3b2210');
 if(on){const f=.85+.15*Math.sin(t*9+x);R(x,y,18,15,'#ffd36a');R(x,y,18,2,'#fff0a8');cx.globalAlpha=f*.4;R(x,y+5,18,10,'#ff9f3a');cx.globalAlpha=1}else R(x,y,18,15,'#1c2236');
 R(x+8,y,2,15,'#3b2210');R(x,y+6,18,2,'#3b2210');R(x-3,y+15,24,3,'#e6f0ff');R(x-3,y+17,24,1,'#9fb3d1')}
function door(t,openK){const x=CX-9,y=GY-26;R(x-2,y-2,22,28,'#3b2210');
 R(x,y,18,26,openK>0?'#ffcf6b':'#5a3418');
 if(openK>0){R(x,y,18,3,'#fff0a8');/* inside glow */}
 const w=Math.round(18*(1-openK));/* the door swings: it narrows to a sliver on the hinge side */
 if(w>0){R(x,y,w,26,'#6a3e1c');R(x,y,w,1,'#8a5a30');R(x+2,y+3,Math.max(0,w-4),9,'#552f14');R(x+2,y+14,Math.max(0,w-4),9,'#552f14');if(w>12)R(x+w-4,y+14,2,2,'#ffd75e')}
 R(x-3,y+26,24,2,'#e6f0ff')}
function wreath(x,y){R(x-4,y-3,9,7,'#1f7a3a');R(x-2,y-1,5,3,'#14522a');[[x-4,y-1],[x+3,y+1],[x,y-3],[x-1,y+3]].forEach(p=>R(p[0],p[1],1,1,'#ff4a4a'));R(x-2,y+3,2,2,'#ff4a4a');R(x+1,y+3,2,2,'#ff4a4a')}

/* the elves: x = feet centre, y = feet */
function elf(x,y,dir,o){/* o: hat colour index, walk phase, arm angle (hammer) or carry, cheer */
 x=Math.round(x);y=Math.round(y);const L=(o.walk&1)?1:0,bob=o.bob|0;y-=bob;
 R(x-3,y-3+(o.walk?L:0),2,3,'#4a2a14');R(x+1,y-3+(o.walk?1-L:0),2,3,'#4a2a14');/* boots */
 R(x-3,y-6,2,3,'#c0392b');R(x+1,y-6,2,3,'#c0392b');/* legs */
 R(x-4,y-13,8,7,o.tunic||'#2f9a4d');R(x-4,y-13,8,1,'#58c874');R(x-4,y-9,8,1,'#ffd75e');R(x-4,y-7,8,1,'#1f6a35');/* tunic, belt */
 R(x-3,y-18,6,5,'#f3c9a0');R(x-4,y-17,1,2,'#f3c9a0');R(x+3,y-17,1,2,'#f3c9a0');R(x-2+(dir>0?1:0),y-16,1,1,'#2a1a10');R(x+1+(dir>0?1:0),y-16,1,1,'#2a1a10');R(x-1,y-14,2,1,'#c0584a');/* head, ears, eyes, smile */
 const hc=o.hat||'#1f7a3a',hl='#2fa050';R(x-4,y-20,8,3,hc);R(x-3,y-23,6,3,hc);R(x-2,y-25,4,2,hc);R(x-4,y-20,8,1,'#d7263d');R(x-3,y-23,1,3,hl);/* hat */
 const tipx=x+(dir>0?-1:1)*(2+((o.pom|0)&1)),tipy=y-27+((o.pom|0)>>1);R(x-1,y-26,2,1,hc);R(tipx-1,tipy,3,3,'#fff');
 /* arms and tools */
 if(o.arm!=null){const a=o.arm,sx=x+dir*3,sy=y-11,ex=sx+Math.cos(a)*dir*8,ey=sy+Math.sin(a)*8;
  for(let k=0;k<=8;k++)R(sx+(ex-sx)*k/8,sy+(ey-sy)*k/8,2,2,'#6a4a2a');R(ex-1.5,ey-2.5,5,5,'#aeb7c4');R(ex-1.5,ey-2.5,5,1,'#e6edf5');R(sx-1,sy-1,3,3,'#f3c9a0')}
 else if(o.hold){R(x-6,y-23-bob,12,3,o.hold=='plank'?'#b47a44':'#c0392b');R(x-6,y-23-bob,12,1,'#d89a62');R(x-5,y-16,2,5,'#f3c9a0');R(x+3,y-16,2,5,'#f3c9a0')}
 else if(o.cheer){R(x-6,y-21,2,5,'#f3c9a0');R(x+4,y-21,2,5,'#f3c9a0');R(x-7,y-23,3,3,'#f3c9a0');R(x+4,y-23,3,3,'#f3c9a0')}
 else{R(x-5,y-12,2,5,'#f3c9a0');R(x+3,y-12,2,5,'#f3c9a0')}}
/* keyframes: [t,x,dy,jump height] eased between neighbours, dy = how far above the ground line */
const KF=[
 [[.8,-16,0],[2.5,96,0],[5.6,96,0],[6.1,95,-50,10],[8.8,95,-50],[9.3,100,0,8],[11.2,100,0],[11.4,100,0]],
 [[1.0,336,0],[2.5,224,0],[5.7,224,0],[6.2,225,-50,10],[8.8,225,-50],[9.3,220,0,8],[11.2,220,0]],
 [[.7,-30,0],[2.3,64,0],[9.3,64,0],[10.0,126,0],[11.2,126,0]],
 [[.9,350,0],[2.4,252,0],[9.3,252,0],[10.0,194,0],[11.2,194,0]]];
function kf(a,t){if(t<=a[0][0])return[a[0][1],a[0][2],0,0];let i=0;while(i<a.length-1&&t>a[i+1][0])i++;if(i>=a.length-1){const l=a[a.length-1];return[l[1],l[2],0,0]}
 const p=a[i],q=a[i+1],u=clamp((t-p[0])/(q[0]-p[0]),0,1),e=(p[1]!=q[1]&&p[2]==q[2])?u:sm(0,1,u);/* walking is steady, jumps ease */
 return[lerp(p[1],q[1],e),lerp(p[2],q[2],e)-(q[3]?Math.sin(u*Math.PI)*q[3]:0),p[1]!=q[1]?(q[2]!=p[2]?0:1):0,0]}
const HITS=[[],[]];/* hammer hit times per roof/wall elf: even rows left elf, odd rows right elf */
for(let i=0;i<=NW;i++)HITS[i&1].push(RT[i]);for(let j=0;j<NR;j++)HITS[j&1].push(PT[j]);
function hammerAng(e,t){/* 0 = pointing at the wall, negative = raised. Slam on the hit time, wind up between */
 const H=HITS[e];let p=-9,n=99;for(let i=0;i<H.length;i++){if(H[i]<=t+.0001)p=H[i];else{n=H[i];break}}
 if(p<0&&n>50)return -1.2;const gap=n>50?.64:n-p,q=p<0?1:(t-p)/gap;
 if(p<0)return lerp(.2,-1.35,sm(n-.5,n-.12,t))+(t>n-.12?lerp(0,1.55,sm(n-.12,n,t)):0)*0;
 if(q<.16)return .25-.0*q;if(n>50)return lerp(.25,-1.2,sm(.16,.6,q));
 return q<.8?lerp(.25,-1.35,sm(.16,.78,q)):lerp(-1.35,.25,sm(.8,.99,q))}

function santa(x,y,t,wave){/* in the door: red coat, white beard, waving arm */
 R(x-5,y-12,10,12,'#c8202e');R(x-5,y-7,10,2,'#2a1a10');R(x-1,y-7,2,2,'#ffd75e');R(x-5,y-12,10,1,'#fff');R(x-5,y-1,10,1,'#fff');
 R(x-4,y-18,8,6,'#f3c9a0');R(x-4,y-15,8,6,'#fff');R(x-3,y-13,6,2,'#f3c9a0');R(x-2,y-17,1,1,'#2a1a10');R(x+1,y-17,1,1,'#2a1a10');R(x-1,y-15,2,1,'#e08a8a');
 R(x-5,y-21,10,4,'#c8202e');R(x-3,y-24,6,3,'#c8202e');R(x-5,y-18,10,2,'#fff');R(x+2,y-26,3,3,'#fff');
 const w=Math.sin(t*10)>0?1:0;R(x+5,y-12-w*4,2,6,'#c8202e');R(x+5,y-14-w*4,2,2,'#fff');R(x-7,y-10,2,5,'#c8202e')}
function deer(x,y,t,k){const b=Math.sin(t*9+k)>0?1:0;
 R(x-6,y-5,10,4,'#7a4a28');R(x-6,y-5,10,1,'#9a6a3c');R(x+3,y-9,3,5,'#7a4a28');R(x+4,y-11,4,3,'#8a5a30');R(x+7,y-10,1,1,'#2a1a10');R(x+8,y-9,2,2,k?'#7a4a28':'#ff3b3b');
 R(x-6,y-1,1,2+b,'#4a2a14');R(x-3,y-1,1,2+(1-b),'#4a2a14');R(x+1,y-1,1,2+b,'#4a2a14');R(x+3,y-1,1,2+(1-b),'#4a2a14');
 R(x+4,y-14,1,3,'#e6d9b0');R(x+3,y-15,1,2,'#e6d9b0');R(x+6,y-14,1,3,'#e6d9b0');R(x+7,y-15,1,2,'#e6d9b0')}

const SKX=250;
function sack(x,y,t){const u=clamp((t-T_SACK)/.6,0,1),d=u<1?-(1-u)*(1-u)*70:0,sq=u>=1&&t<T_SACK+.9?Math.sin((t-T_SACK-.6)/.3*Math.PI)*2:0;y+=d;
 R(x-9,y-14+sq,18,14-sq,'#b48a52');R(x-10,y-12+sq,20,10,'#c49a5e');R(x-10,y-12+sq,2,10,'#d8b074');R(x+8,y-12+sq,2,10,'#8e6a3a');R(x-9,y-2,18,2,'#7a5a2e');
 R(x-4,y-18+sq,8,5,'#b48a52');R(x-5,y-15+sq,10,2,'#d7263d');R(x-7,y-19+sq,4,4,'#d7263d');R(x+3,y-19+sq,4,4,'#d7263d');/* tied top and bow */
 R(x-6,y-9+sq,3,3,'#e8b45a');R(x+2,y-8+sq,3,3,'#e8b45a');R(x-1,y-6+sq,3,1,'#fff');/* cookie and cane peeking out */
 R(x-7,y-21+sq,2,3,'#c8a060');R(x+4,y-23+sq,2,5,'#fff');R(x+4,y-23+sq,2,1,'#d7263d');R(x+4,y-20+sq,2,1,'#d7263d')}
function bomb(x,y,t,fuse){R(x-5,y-9,10,9,'#1c1c24');R(x-4,y-10,8,1,'#1c1c24');R(x-4,y-1,8,1,'#1c1c24');R(x-4,y-8,3,3,'#55556a');R(x-1,y-12,3,3,'#8a8a96');
 const k=fuse?clamp((T_BOOM-t)/(T_BOOM-T_FUSE),0,1):1,fy=y-12-k*5;R(x,y-15,1,3+(1-k)*0,'#c8a060');R(x,fy,1,y-12-fy+0,'#c8a060');
 if(fuse){const f=Math.sin(t*40)>0?1:0;R(x-1,fy-2,3,3,f?'#ffd75e':'#ff7a2a');R(x,fy-3,1,1,'#fff');cx.globalCompositeOperation='lighter';glow(x,fy-1,16+f*6,.8);cx.globalCompositeOperation='source-over';
  for(let i=0;i<4;i++){const a=fr(t*5+i*.25);cx.globalAlpha=1-a;R(x+Math.sin(i*5+t*30)*4,fy-2-a*8,1,1,i&1?'#ffd75e':'#ff7a2a')}cx.globalAlpha=1}}
const TREATS=[];for(let i=0;i<16;i++){const a=-Math.PI*(.08+.84*hs(i+200)),sp=70+hs(i+210)*150;TREATS.push([Math.cos(a)*sp*(i&1?1:-1)*(.7+hs(i+7)*.6),Math.sin(a)*sp*1.25,hs(i+220)*6.28,i%3==0])}
function treat(x,y,r,c,a){const q=3;if(c){/* candy cane */R(x-1,y-4,2,8,'#fff');R(x-1,y-4,2,2,'#d7263d');R(x-1,y,2,2,'#d7263d');R(x,y-5,3,2,'#fff');R(x+2,y-5,1,1,'#d7263d')}
 else{R(x-4,y-3,8,6,'#c8864a');R(x-3,y-4,6,8,'#c8864a');R(x-3,y-3,3,2,'#e8b45a');R(x-2,y-1,1,1,'#4a2a14');R(x+1,y+1,1,1,'#4a2a14');R(x+1,y-2,1,1,'#4a2a14')}}
function boomFx(t){if(t<T_BOOM)return;const u=t-T_BOOM,bx=SKX+10,by=GY-6;
 if(u<.45){cx.globalCompositeOperation='lighter';glow(bx,by,40+u*420,(1-u/.45)*.95);cx.globalCompositeOperation='source-over';
  const r=u*140;cx.globalAlpha=(1-u/.45)*.6;R(bx-r,by-2,r*2,3,'#fff');cx.globalAlpha=1;for(let i=0;i<14;i++){const a=i/14*6.283,d=u*120;R(bx+Math.cos(a)*d,by+Math.sin(a)*d*.8,3,3,i&1?'#ffd75e':'#ff7a2a')}}
 /* smoke cloud */
 for(let k=0;k<9;k++){const v=clamp(u/2.6,0,1),x=bx+(hs(k)-.5)*40*(1+v),y=by-v*34-hs(k+3)*14,s=8+v*14+hs(k+9)*8;cx.globalAlpha=(1-v)*.55;R(x-s/2,y-s/2,s,s,k&1?'#6a6a7a':'#8a8a96')}cx.globalAlpha=1;
 /* the treats fly all over the map */
 for(let i=0;i<TREATS.length;i++){const q=TREATS[i],x=bx+q[0]*u,y=by-6+q[1]*u+260*u*u;if(x<-10||x>W+10||y>H+10)continue;treat(x,y,0,q[3])}
 if(u<.5){cx.globalAlpha=(1-u/.5)*.7;R(0,0,W,H,'#fff');cx.globalAlpha=1}}
const FL=[];for(let i=0;i<64;i++)FL.push([hs(i)*W,hs(i+9)*H,10+hs(i+3)*24,i%5==0?2:1,hs(i+30)*6.28]);
const ST=[];for(let i=0;i<46;i++)ST.push([hs(i+50)*W,hs(i+80)*88|0,hs(i+90)*6.28]);

/* ---------- the picture: a real 3D voxel scene (three.js, boxes only, like the rest of the game) rendered at 320x180 and scaled up with hard pixel edges ---------- */
const U=.1,wx=px=>(px-160)*U,MAT={};
const mat=(c,e,tr)=>{const k=c+'|'+(e||0)+'|'+(tr||0);if(!MAT[k]){const m=e?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshLambertMaterial({color:c});if(tr){m.transparent=true}MAT[k]=m}return MAT[k]};
const BOXG=new THREE.BoxGeometry(1,1,1);
let RN=null,SC=null,CAM=null,AMB=null,MOON=null,WL=null,FL3=null,Q={};
function bx(par,w,h,d,c,x,y,z,e){const m=new THREE.Mesh(BOXG,mat(c,e));m.scale.set(w,h,d);m.position.set(x,y,z);par.add(m);return m}
function grp(par,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g}
function pine3(par,x,z,h,s,lit){const g=grp(par,x,0,z),n=Math.max(3,Math.round(h/1.4));bx(g,.5*s,.8,.5*s,'#4a2a14',0,.4,0);
 for(let k=0;k<n;k++){const w=(1-k/n)*3.4*s+.8;bx(g,w,1.1,w,k&1?'#14452f':'#1a5a3c',0,.8+k*1.05,0);bx(g,w*.55,.25,w*.55,'#e6f0ff',0,1.38+k*1.05,0)}return g}
function elf3(par,hat,tunic){const g=new THREE.Group(),A={g};
 A.legL=grp(g,-.3,.9,0);A.legR=grp(g,.3,.9,0);bx(A.legL,.45,.5,.45,'#c0392b',0,-.25,0);bx(A.legL,.5,.35,.6,'#4a2a14',0,-.72,.06);bx(A.legR,.45,.5,.45,'#c0392b',0,-.25,0);bx(A.legR,.5,.35,.6,'#4a2a14',0,-.72,.06);
 A.body=grp(g,0,0,0);bx(A.body,1.1,.95,.8,tunic,0,1.4,0);bx(A.body,1.12,.12,.82,'#ffd75e',0,1.1,0);bx(A.body,1.1,.1,.8,'#58c874',0,1.9,0);
 const hd=grp(A.body,0,2.35,0);bx(hd,.9,.8,.8,'#f3c9a0',0,0,0);bx(hd,.18,.3,.3,'#f3c9a0',-.52,0,0);bx(hd,.18,.3,.3,'#f3c9a0',.52,0,0);bx(hd,.14,.14,.05,'#2a1a10',-.2,.05,.41);bx(hd,.14,.14,.05,'#2a1a10',.2,.05,.41);bx(hd,.3,.08,.05,'#c0584a',0,-.2,.41);
 bx(hd,1,.28,.9,hat,0,.5,0);bx(hd,1,.12,.92,'#d7263d',0,.34,0);bx(hd,.7,.4,.65,hat,0,.85,-.05);bx(hd,.4,.4,.4,hat,0,1.2,-.12);A.pom=bx(hd,.34,.34,.34,'#ffffff',-.1,1.55,-.2,1);A.hd=hd;
 A.armR=grp(A.body,.72,1.85,0);bx(A.armR,.34,.9,.34,'#f3c9a0',0,-.4,0);A.armL=grp(A.body,-.72,1.85,0);bx(A.armL,.34,.9,.34,'#f3c9a0',0,-.4,0);
 A.hammer=grp(A.armR,0,-.8,.1);bx(A.hammer,.2,.2,1.1,'#6a4a2a',0,0,.5);bx(A.hammer,.5,.6,.5,'#aeb7c4',0,0,1.15);A.hammer.visible=false;
 A.carry=bx(A.body,1.5,.35,.5,'#b47a44',0,3.7,0);A.carry.visible=false;
 par.add(g);return A}
function santa3(par){const g=new THREE.Group();bx(g,1.2,1.5,.9,'#c8202e',0,1.1,0);bx(g,1.22,.18,.92,'#2a1a10',0,.95,0);bx(g,.26,.26,.05,'#ffd75e',0,.95,.47);bx(g,1.24,.2,.94,'#fff',0,.4,0);
 const hd=grp(g,0,2.2,0);bx(hd,.95,.85,.85,'#f3c9a0',0,0,0);bx(hd,.96,.55,.9,'#fff',0,-.35,.05);bx(hd,.14,.14,.05,'#2a1a10',-.22,.12,.43);bx(hd,.14,.14,.05,'#2a1a10',.22,.12,.43);bx(hd,.3,.12,.05,'#e08a8a',0,-.2,.46);bx(hd,1.05,.3,.95,'#c8202e',0,.55,0);bx(hd,.7,.5,.7,'#c8202e',0,.95,-.05);bx(hd,1.1,.22,1,'#fff',0,.38,0);bx(hd,.4,.4,.4,'#fff',.35,1.35,-.2,1);
 const w=grp(g,.8,1.7,0);bx(w,.34,.9,.34,'#c8202e',0,-.35,0);bx(w,.36,.3,.36,'#fff',0,-.85,0);g.userData.wave=w;bx(g,.34,.9,.34,'#c8202e',-.8,1.2,0);par.add(g);return g}
function cookie3(par){const g=new THREE.Group();bx(g,.9,.26,.9,'#c8864a',0,0,0);bx(g,.7,.28,.7,'#d99a58',0,0,0);bx(g,.14,.3,.14,'#4a2a14',.12,0,.1);bx(g,.14,.3,.14,'#4a2a14',-.2,0,-.1);return g}
function cane3(par){const g=new THREE.Group();for(let i=0;i<4;i++)bx(g,.2,.3,.2,i&1?'#d7263d':'#fff',0,i*.3-.45,0);bx(g,.5,.2,.2,'#fff',.2,.95,0);bx(g,.2,.3,.2,'#d7263d',.4,.8,0);return g}
function init3(){
 RN=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'low-power'});RN.setPixelRatio(1);RN.setSize(W,H,false);
 SC=new THREE.Scene();SC.background=new THREE.Color('#0b1233');SC.fog=new THREE.Fog('#2a2a64',50,95);
 CAM=new THREE.PerspectiveCamera(36,W/H,.5,200);
 AMB=new THREE.AmbientLight('#7d8cc8',.75);SC.add(AMB);MOON=new THREE.DirectionalLight('#cfd8ff',.7);MOON.position.set(14,18,20);SC.add(MOON);
 WL=new THREE.PointLight('#ffb347',0,22,1.5);WL.position.set(0,2.6,6.5);SC.add(WL);FL3=new THREE.PointLight('#ff9a3a',0,30,1.4);FL3.position.set(9.5,1.5,3);SC.add(FL3);
 /* sky dome: banded gradient on a big plane; moon; stars */
 const gc=mk(1,64),g=gc.getContext('2d'),cols=['#080c26','#101a44','#2a2a64','#5a3c7c','#b0567a','#e08a6a'];for(let y=0;y<64;y++){const k=y/63*(cols.length-1),i=Math.min(cols.length-2,k|0);g.fillStyle=mix(cols[i],cols[i+1],k-i);g.fillRect(0,y,1,1)}
 const gt=new THREE.CanvasTexture(gc);gt.magFilter=THREE.NearestFilter;const sky=new THREE.Mesh(new THREE.PlaneGeometry(260,110),new THREE.MeshBasicMaterial({map:gt,fog:false}));sky.position.set(0,22,-90);SC.add(sky);
 const mo=new THREE.Mesh(new THREE.BoxGeometry(5,5,1),new THREE.MeshBasicMaterial({color:'#fff3cf',fog:false}));mo.position.set(24,26,-80);SC.add(mo);
 const sp=new Float32Array(120*3);for(let i=0;i<120;i++){sp[i*3]=(hs(i)-.5)*200;sp[i*3+1]=8+hs(i+9)*50;sp[i*3+2]=-85}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));Q.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:'#fff8d8',size:2,sizeAttenuation:false,fog:false}));SC.add(Q.stars);
 /* ground and the forest */
 bx(SC,220,2,120,'#e6f0ff',0,-1,-30);bx(SC,220,.2,60,'#d3e2f6',0,.02,16);
 for(let i=0;i<46;i++){const a=hs(i+300),x=(a-.5)*150,z=-16-hs(i+320)*34;pine3(SC,x,z,6+hs(i+340)*7,1.5+hs(i+360),0)}
 for(let i=0;i<14;i++){const x=(i<7?-1:1)*(15+hs(i+400)*16);pine3(SC,x,-4+hs(i+410)*9,4+hs(i+420)*5,1.1+hs(i+430)*.6,0)}
 /* the lodge */
 const L=grp(SC,0,0,0);Q.L=L;Q.stones=bx(L,11.4,.5,9.6,'#7d8798',0,.25,0);Q.rows=[];for(let k=1;k<=NW;k++){const r=grp(L,0,0,0),a=k&1;bx(r,10.4,.5,8.4,a?'#80502a':'#905c32',0,0,0);bx(r,10.4,.08,8.42,'#3b2210',0,-.23,0);
  for(const sx of[-1,1])for(const sz of[-1,1])bx(r,.9,.5,.9,a?'#6e4222':'#7a4a28',sx*(5.05+(a?.15:-.05)),0,sz*4.1);Q.rows.push(r)}
 Q.roof=[];for(let j=0;j<NR;j++){const r=grp(L,0,0,0),w=hw(j)*.2;bx(r,w,.5,9.8,j&1?'#a8283a':'#962033',0,0,0);bx(r,w+.1,.08,9.9,'#5c1220',0,-.22,0);bx(r,Math.min(.9,w),.18,9.9,'#f2f8ff',-w/2+.4,.3,0);bx(r,Math.min(.9,w),.18,9.9,'#f2f8ff',w/2-.4,.3,0);Q.roof.push(r)}
 Q.chim=grp(L,3.2,6.6,-1);bx(Q.chim,1.2,2.4,1.2,'#8a8a96',0,0,0);bx(Q.chim,1.4,.3,1.4,'#f2f8ff',0,1.3,0);
 Q.star=grp(L,0,9.2,0);bx(Q.star,.3,1.2,.3,'#ffd75e',0,0,0,1);bx(Q.star,1.2,.3,.3,'#ffd75e',0,0,0,1);bx(Q.star,.4,.4,.4,'#fff3a0',0,0,0,1);
 Q.win=[];for(const sx of[-1,1]){const w=grp(L,sx*3.4,2.9,4.25);bx(w,1.9,1.6,.15,'#3b2210',0,0,0);const p=bx(w,1.5,1.2,.2,'#ffd36a',0,0,.02,1);bx(w,.14,1.6,.22,'#3b2210',0,0,.04);bx(w,1.9,.14,.22,'#3b2210',0,0,.04);bx(w,2.3,.25,.4,'#e6f0ff',0,-.95,.1);w.userData.p=p;Q.win.push(w)}
 Q.door=grp(L,0,1.35,4.25);bx(Q.door,2.1,2.7,.15,'#3b2210',0,0,-.02);Q.hole=bx(Q.door,1.7,2.5,.2,'#ffcf6b',0,0,.02,1);const dp=grp(Q.door,-.85,0,.15);bx(dp,1.7,2.5,.16,'#6a3e1c',.85,0,0);bx(dp,1.3,.9,.18,'#552f14',.85,.6,0);bx(dp,1.3,.9,.18,'#552f14',.85,-.6,0);bx(dp,.16,.16,.2,'#ffd75e',1.4,-.1,0);Q.dp=dp;
 Q.wreath=grp(L,0,3.1,4.4);bx(Q.wreath,.9,.9,.2,'#1f7a3a',0,0,0);bx(Q.wreath,.5,.5,.22,'#14522a',0,0,0);bx(Q.wreath,.3,.3,.24,'#ff4a4a',0,-.5,.02);
 Q.bulbs=[];for(let i=0;i<NB;i++){const u=i/(NB-1),Lf=u<.5,k=Lf?u*2:(u-.5)*2,x=(Lf?lerp(-hw(0)-1,-.3,k):lerp(.3,hw(0)+1,k))*.1,y=(Lf?lerp(84,50,k):lerp(50,84,k));const b=bx(L,.34,.34,.34,BC[i&3],x,(GY-y)*U+.7,4.95,1);Q.bulbs.push(b)}
 /* trees by the lodge, lit later */
 Q.tree=pine3(SC,13,2.2,9,1.4,0);Q.tbulbs=[];for(let i=0;i<14;i++){Q.tbulbs.push(bx(Q.tree,.3,.3,.3,BC[(i+1)&3],Math.sin(i*2.3)*(1.8-i*.1),1+i*.55,1.2-(i%3)*.5,1))}Q.tstar=bx(Q.tree,.4,.4,.4,'#ffd75e',0,8.9,0,1);
 pine3(SC,-13,2.5,8,1.3,0);pine3(SC,-17,1,5,1,0);pine3(SC,18,0,6,1.1,0);
 /* scaffolds */
 Q.sc=[];for(const sx of[-1,1]){const s=grp(SC,sx*7,0,0);bx(s,2.6,.3,2.4,'#b47a44',0,5,0);bx(s,.25,5,.25,'#7a4a28',-1.1,2.5,.9);bx(s,.25,5,.25,'#7a4a28',1.1,2.5,.9);bx(s,.25,5,.25,'#7a4a28',-1.1,2.5,-.9);bx(s,.25,5,.25,'#7a4a28',1.1,2.5,-.9);bx(s,2.4,.2,.2,'#7a4a28',0,2,.9);bx(s,.2,5,.2,'#9a6a3c',sx*1.6,2.5,.4);Q.sc.push(s)}
 /* people */
 Q.el=[elf3(SC,'#c0392b','#2f9a4d'),elf3(SC,'#1f7a3a','#c0392b'),elf3(SC,'#c0392b','#2f9a4d'),elf3(SC,'#1f7a3a','#c0392b'),elf3(SC,'#2a2a38','#7a1e2a')];
 Q.santa=santa3(SC);Q.santa.position.set(0,0,5.3);Q.santa.visible=false;
 /* the sack, the bomb, the treats, the blast */
 const sk=Q.sack=grp(SC,wx(SKX),0,4.8);Q.sackB=bx(sk,2.2,2.2,2,'#c49a5e',0,1.1,0);bx(sk,1.6,.9,1.4,'#b48a52',0,2.5,0);bx(sk,1.9,.3,1.7,'#d7263d',0,2.1,0);bx(sk,.5,.5,.5,'#d7263d',-.5,2.8,0);bx(sk,.5,.5,.5,'#d7263d',.5,2.8,0);bx(sk,.5,.2,.2,'#fff',.4,3.2,0);bx(sk,.5,.5,.1,'#e8b45a',-.4,1.2,1.02);bx(sk,.5,.5,.1,'#e8b45a',.5,.9,1.02);sk.visible=false;
 const bm=Q.bomb=grp(SC,wx(SKX)+1.4,0,4.9);const bs=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),mat('#1c1c24'));bs.position.y=.7;bm.add(bs);bm.scale.setScalar(.6);bx(bm,.4,.3,.4,'#55556a',0,1.4,0);Q.fuse=bx(bm,.12,.9,.12,'#c8a060',0,1.8,0);Q.spark=bx(bm,.3,.3,.3,'#ffd75e',0,2.3,0,1);bm.visible=false;
 Q.tr=[];for(let i=0;i<16;i++){const g=i%3==0?cane3():cookie3();g.visible=false;SC.add(g);Q.tr.push(g)}
 Q.blast=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:'#ffb347',transparent:true,opacity:0,fog:false}));Q.blast.position.set(wx(SKX)+1,1.5,4.8);Q.blast.visible=false;SC.add(Q.blast);
 Q.smoke=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(BOXG,new THREE.MeshBasicMaterial({color:i&1?'#6a6a7a':'#8a8a96',transparent:true,opacity:0}));m.visible=false;SC.add(m);Q.smoke.push(m)}
 Q.cs=[];for(let i=0;i<7;i++){const m=new THREE.Mesh(BOXG,new THREE.MeshBasicMaterial({color:'#dde6f4',transparent:true,opacity:0}));m.visible=false;SC.add(m);Q.cs.push(m)}
 /* snow */
 const fp=new Float32Array(150*3);Q.fp=fp;const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));Q.fg=fg;Q.snow=new THREE.Points(fg,new THREE.PointsMaterial({color:'#ffffff',size:2,sizeAttenuation:false,fog:false}));Q.snow.frustumCulled=false;SC.add(Q.snow)}
const FP=[];for(let i=0;i<150;i++)FP.push([hs(i+500)*44-22,hs(i+510)*20,hs(i+520)*26-6,3+hs(i+530)*4,hs(i+540)*6.28]);
const walkK=(e,t)=>kf(KF[e],t);
function draw(t){
 if(!RN)init3();
 const dropK=(t0)=>(1-sm(t0,t0+.14,t))*1.6;
 Q.stones.visible=t>=RT[0];Q.stones.position.y=.25+(Q.stones.visible?-dropK(RT[0]):0);
 for(let k=1;k<=NW;k++){const r=Q.rows[k-1];r.visible=t>=RT[k];r.position.y=.5+k*.5-.25+.25+.25-.5+.25-.0+(-dropK(RT[k]))+.0}
 for(let j=0;j<NR;j++){const r=Q.roof[j];r.visible=t>=PT[j];r.position.y=5.75+j*.5-.25+(-dropK(PT[j]))}
 Q.star.visible=t>=PT[NR-1]+.1;Q.star.position.y=9.2+(1-sm(PT[NR-1]+.1,PT[NR-1]+.4,t))*2;Q.star.rotation.y=t*2;
 Q.chim.visible=t>=T_CHIM;Q.chim.position.y=6.6-dropK(T_CHIM)*1.5;
 const sc=sm(5.2,5.7,t)*(1-sm(9.0,9.4,t));Q.sc.forEach(s=>{s.visible=sc>.02;s.position.y=-(1-sc)*5});
 Q.door.visible=t>=T_DOOR;const oz=sm(T_SANTA-.4,T_SANTA,t);Q.dp.rotation.y=-oz*1.7;Q.hole.visible=oz>0;Q.wreath.visible=t>=T_DOOR&&oz<.5;
 const wk=t>=T_WIN;Q.win.forEach(w=>{const b=t>=T_DOOR+.1;w.visible=b;w.position.y=2.9+(b?(1-sm(T_DOOR+.1,T_DOOR+.3,t))*1.2:0);w.userData.p.material=wk?mat('#ffd36a',1):mat('#1c2236',1)});
 WL.intensity=(wk?sm(T_WIN,T_WIN+.6,t)*.9:0)*(1+.06*Math.sin(t*9));
 /* chimney smoke */
 for(let k=0;k<Q.cs.length;k++){const m=Q.cs[k];if(t<T_CHIM+.2){m.visible=false;continue}const age=fr((t-T_CHIM-.2)/3.2+k/7)*3.2,u=age/3.2,s=.5+u*.9;m.visible=true;m.position.set(3.2+Math.sin(age*2+k)*.3+age*.3,8.2+age*1.4,-1);m.scale.set(s,s,s);m.material.opacity=(1-u)*.6*sm(0,.3,age)}
 /* lights: on one after another, then twinkle */
 for(let i=0;i<NB;i++){const b=Q.bulbs[i],on=t-(T_LIGHT+i*.07);b.visible=on>=0;if(on>=0){const f=on<.15?1.8:.8+.2*Math.sin(t*6+i*1.7);b.scale.setScalar(.34*f)}}
 for(let i=0;i<14;i++){const on=t-(T_LIGHT+.4+i*.09);Q.tbulbs[i].visible=on>=0;if(on>=0)Q.tbulbs[i].scale.setScalar(.3*(.8+.25*Math.sin(t*7+i*2)))}Q.tstar.visible=t>T_LIGHT+1.3;Q.tstar.rotation.y=t*2;
 /* elves */
 const dirs=[1,-1,1,-1];
 for(let e=0;e<4;e++){const A=Q.el[e],k=walkK(e,t),x=wx(k[0]),y=Math.max(0,-k[1])*U*1;A.g.position.set(x,y,5.2);
  const moving=k[2]>0&&t<9.6||(e>1&&t>9.3&&t<10.0),work=e<2&&(t>RT[0]-.3&&t<8.9&&k[1]==0||t>PT[0]-.6&&t<8.85&&k[1]<-20);
  A.g.rotation.y=moving?(dirs[e]*Math.PI/2):(e<2&&t>T_CHEER-.01?Math.PI*.12*dirs[e]*-1:dirs[e]*Math.PI/2);
  if(t>T_DOOR+.3&&!moving&&!work)A.g.rotation.y=dirs[e]*.35*-1+0;
  const ph=Math.floor(t*10);A.legL.rotation.x=moving?Math.sin(t*16)*.7:0;A.legR.rotation.x=moving?-Math.sin(t*16)*.7:0;
  A.hammer.visible=work;A.carry.visible=e>1&&t<9.3&&t>1.2;
  A.armL.rotation.x=0;A.armR.rotation.x=0;let bob=0;
  if(work){const ang=hammerAng(e,t);A.armR.rotation.x=-1.3+(ang-.25)*.8125-.0;A.armL.rotation.x=A.armR.rotation.x*.6}
  else if(e>1&&t<9.3&&t>1.2){A.armL.rotation.x=A.armR.rotation.x=-2.5;bob=Math.sin(t*5+e)>.6?.1:0}
  if(!work&&t>T_CHEER&&t<T_SACK+.3){A.armL.rotation.x=A.armR.rotation.x=-3;bob=Math.abs(Math.sin(((t-T_CHEER)*3+e*.3)*Math.PI))*.6}
  if(moving)bob=Math.abs(Math.sin(t*16))*.12;A.body.position.y=bob;A.legL.position.y=A.legR.position.y=.9+bob;A.pom.position.x=-.1+Math.sin(t*8+e)*.1;
  A.g.scale.setScalar(.4)}
 {/* the bomb elf */
  const A=Q.el[4];A.g.visible=t>=T_BOMBIN&&t<T_BOOM+.1;const k=clamp((t-T_BOMBIN)/(T_PLACE-T_BOMBIN),0,1),go=t>T_FUSE+.15,xp=go?lerp(SKX+22,W+30,sm(T_FUSE+.15,T_BOOM,t)):lerp(W+16,SKX+22,k);
  A.g.scale.setScalar(.4);A.g.position.set(wx(xp),0,5.2);const mv=(t<T_PLACE)||go;A.g.rotation.y=go?Math.PI/2:-Math.PI/2;A.legL.rotation.x=mv?Math.sin(t*(go?24:16))*.8:0;A.legR.rotation.x=-A.legL.rotation.x;
  A.body.position.y=mv?Math.abs(Math.sin(t*(go?24:16)))*.15:0;A.armL.rotation.x=A.armR.rotation.x=t<T_PLACE?-1.2:(go?-2.8:-1.2);A.hammer.visible=false;A.carry.visible=false}
 /* Santa */
 Q.santa.visible=t>T_SANTA-.1;if(Q.santa.visible){const k=sm(T_SANTA-.1,T_SANTA+.35,t);Q.santa.scale.setScalar((.01+k)*.55);Q.santa.position.y=Math.abs(Math.sin(t*4))*.12;Q.santa.userData.wave.rotation.z=2.4+Math.sin(t*10)*.5}
 /* the sack, bomb, blast */
 const su=clamp((t-T_SACK)/.6,0,1);Q.sack.visible=t>=T_SACK&&t<T_BOOM;Q.sack.position.y=su<1?(1-su)*(1-su)*9:0;const sq=su>=1&&t<T_SACK+.9?Math.sin((t-T_SACK-.6)/.3*Math.PI)*.15:0;Q.sack.scale.set((1+sq*.6)*.7,(1-sq)*.7,(1+sq*.6)*.7);
 const bom=t>=T_BOMBIN&&t<T_BOOM;Q.bomb.visible=bom;if(bom){const placed=t>=T_PLACE;if(!placed){Q.bomb.position.set(Q.el[4].g.position.x-.7,1.2+(Math.abs(Math.sin(t*10))>.8?.1:0),5.7)}else Q.bomb.position.set(wx(SKX)+1.2,0,5.4);
  const fz=t>=T_FUSE,kk=fz?clamp((T_BOOM-t)/(T_BOOM-T_FUSE),0,1):1;Q.fuse.scale.y=.9*kk+.05;Q.fuse.position.y=1.4+.45*kk;Q.spark.visible=fz;Q.spark.position.y=1.4+.9*kk+.15;Q.spark.scale.setScalar(.28+(Math.sin(t*40)>0?.18:0));FL3.intensity=fz?(Math.sin(t*40)>0?.7:.4):0;FL3.position.set(Q.bomb.position.x,2.2,5.6)}else FL3.intensity=0;
 const u=t-T_BOOM,bo=t>=T_BOOM;Q.blast.visible=bo&&u<.5;if(Q.blast.visible){const r=1+u*26;Q.blast.scale.setScalar(r);Q.blast.material.opacity=(1-u/.5)*.9;FL3.intensity=6*(1-u/.5);FL3.position.set(wx(SKX)+1,3,6.5)}
 for(let i=0;i<Q.tr.length;i++){const m=Q.tr[i],q=TREATS[i];m.visible=bo&&u<3;if(m.visible){m.position.set(wx(SKX)+1+q[0]*u*.1,1.5+q[1]*-1*u*.1*-1+(-q[1])*0+q[1]*u*.1*-1*-1,5+Math.abs(q[2])*u*.5);m.position.y=1.8-(q[1]*u*.1)*-1*-1+0;const py=1.8+(-q[1])*u*.1-26*u*u*.1*10*.1;m.position.y=Math.max(-3,1.8+(-q[1])*u*.1-14*u*u);m.rotation.set(u*6+i,u*8+q[2],u*5);m.scale.setScalar(.9)}}
 for(let k=0;k<Q.smoke.length;k++){const m=Q.smoke[k];m.visible=bo&&u<2.6;if(m.visible){const v=clamp(u/2.6,0,1),s=1.2+v*3+hs(k+9)*1.5;m.position.set(wx(SKX)+1+(hs(k)-.5)*4*(1+v),1+v*3.4+hs(k+3)*1.4,5.2+hs(k+5));m.scale.set(s,s,s);m.rotation.y=k;m.material.opacity=(1-v)*.55}}
 /* snow */
 for(let i=0;i<FP.length;i++){const f=FP[i];Q.fp[i*3]=f[0]+Math.sin(t*1.3+f[4])*.8+t*.5;Q.fp[i*3+1]=((f[1]-t*f[3])%20+20)%20;Q.fp[i*3+2]=f[2]}for(let i=0;i<FP.length;i++){let x=Q.fp[i*3];Q.fp[i*3]=((x+22)%44+44)%44-22}Q.fg.attributes.position.needsUpdate=true;
 /* the night lifts as the lights come on; the camera creeps in, shakes on the blast and eases out for the title */
 const day=sm(T_WIN,T_CHEER+.6,t);AMB.intensity=lerp(.75,.9,day);AMB.color.set(mix('#7d8cc8','#ffe8c8',day));MOON.intensity=lerp(.7,.45,day);
 const push=sm(0,12,t)*3-sm(T_TITLE-.4,T_TITLE+1,t)*1.5,sh=t>T_BOOM&&t<T_BOOM+.5?(1-(t-T_BOOM)/.5)*.35:0;
 CAM.position.set(Math.sin(t*.35)*1.2+(Math.random()-.5)*sh,6.2+sm(0,5,t)*.4+(Math.random()-.5)*sh,31.5-push);CAM.lookAt(Math.sin(t*.2)*.8+(t>T_SACK?sm(T_SACK,T_BOOM,t)*2.2:0),6.4,0);
 RN.render(SC,CAM)}

/* ---------- the DOM: captions, title, skip button ---------- */
let ON=null;
const CSS=`#lodgeintro{position:fixed;inset:0;z-index:100100;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .6s;font-family:Silkscreen,ui-monospace,monospace;user-select:none;-webkit-user-select:none;touch-action:none}
#lodgeintro.on{opacity:1}#lodgeintro.out{opacity:0;transition:opacity .5s}
#lodgeintro .lis{position:relative;width:min(100vw,calc(100vh*16/9));aspect-ratio:16/9;overflow:hidden;--u:calc(min(100vw,calc(100vh*16/9))/320);box-shadow:0 0 0 3px #000,0 0 0 5px #e6b42266}
#lodgeintro canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges}
#lodgeintro .lic,#lodgeintro .lit{position:absolute;left:0;right:0;text-align:center;color:#fff;pointer-events:none;text-shadow:2px 2px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000}
#lodgeintro .lic{top:5%;font-size:max(10px,calc(var(--u)*7));letter-spacing:.14em;opacity:0;transition:opacity .35s}
#lodgeintro .lic.on{opacity:1}
#lodgeintro .lit{top:0;bottom:0}
#lodgeintro .lit b{position:absolute;top:4%;left:0;right:0;font-size:max(18px,calc(var(--u)*16));letter-spacing:.08em;color:#ffd75e;opacity:0;transition:opacity .3s;white-space:nowrap}
#lodgeintro .lit b.on{opacity:1}
#lodgeintro .lit .sb{position:absolute;left:50%;bottom:3.5%;transform:translateX(-50%);width:max-content;max-width:94%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 14px;background:#000a;border:2px solid #000;box-shadow:inset 0 0 0 1px #e6b42266;opacity:0;transition:opacity .35s}
#lodgeintro .lit .sb.on{opacity:1}
#lodgeintro .lit i{font-style:normal;font-size:max(12px,calc(var(--u)*8));letter-spacing:.3em;color:#7dff9b;line-height:1.3}
#lodgeintro .lit p{margin:0;font-size:max(9px,calc(var(--u)*5));letter-spacing:.06em;line-height:1.4;opacity:1}
#lodgeintro .lit p.pin{color:#ffd75e;opacity:0;transition:opacity .4s}#lodgeintro .lit p.pin.on{opacity:1}
#lodgeintro .lib{position:absolute;left:50%;top:48%;transform:translate(-50%,0) scale(.6);padding:calc(var(--u)*2) calc(var(--u)*5);background:#fff;color:#c8202e;border:calc(var(--u)*1.5) solid #000;font-size:max(10px,calc(var(--u)*7));letter-spacing:.1em;opacity:0;transition:opacity .15s,transform .25s cubic-bezier(.2,1.6,.4,1);white-space:nowrap}
#lodgeintro .lib.on{opacity:1;transform:translate(-50%,0) scale(1)}
#lodgeintro .lisk{position:absolute;right:max(10px,2vw);bottom:max(10px,2vh);z-index:2;min-height:40px;padding:8px 14px;background:#3a0a10;color:#f6e6e0;border:3px solid #000;box-shadow:inset 0 -3px 0 #200408,inset 0 0 0 1px #e6b42233;font:700 12px Silkscreen,ui-monospace,monospace;letter-spacing:1px;cursor:pointer;opacity:.85}
#lodgeintro .lisk:hover{opacity:1;filter:brightness(1.2)}#lodgeintro .lisk small{display:block;font-size:8px;color:#f0b8ad;margin-top:2px}
@media (prefers-reduced-motion:reduce){#lodgeintro .lit b,#lodgeintro .lit i,#lodgeintro .lic,#lodgeintro .lib{transition:opacity .2s}}`;
const FLAGS={};
const sw=(el,k,v)=>{if(FLAGS[k]!==v){FLAGS[k]=v;el.classList.toggle('on',v)}};
function dom(t){const o=ON;if(!o)return;
 sw(o.c1,'c1',t>.5&&t<3.5);sw(o.c2,'c2',t>6.0&&t<8.6);
 sw(o.bub,'bub',t>T_SANTA+.3&&t<T_SANTA+2.2);
 sw(o.t1,'t1',t>=T_TITLE);sw(o.t2,'t2',t>=T_OPEN);sw(o.t4,'t4',t>=T_FINE+.5);
 if(t>=T_OUT&&!FLAGS.out){FLAGS.out=1;o.root.classList.add('out');o.root.classList.remove('on')}}
function build(){
 if(!document.getElementById('lodgeintrocss')){const s=document.createElement('style');s.id='lodgeintrocss';s.textContent=CSS;document.head.appendChild(s)}
 const r=document.createElement('div');r.id='lodgeintro';r.setAttribute('role','dialog');r.setAttribute('aria-label','Santa\'s Lodge');
 r.innerHTML='<div class=lis><div class=lic></div><div class=lic id=lic2></div><div class=lib>HO HO HO!</div><div class=lit><b>SANTA\'S LODGE</b><div class=sb><i>NOW OPEN</i><p>Feed Santa treats. Win cars, pets and gifts!</p><p class=pin>Find the lodge on your map, south of Central Park</p></div></div></div><button class=lisk type=button>SKIP &#9654;<small>Esc</small></button>';
 const st=r.querySelector('.lis');st.insertBefore(cv,st.firstChild);
 const c=r.querySelectorAll('.lic');c[0].textContent='SOMETHING IS BEING BUILT...';c[1].textContent='ALMOST THERE!';
 const p=r.querySelectorAll('.lit p');
 ON.root=r;ON.c1=c[0];ON.c2=c[1];ON.bub=r.querySelector('.lib');ON.t1=r.querySelector('.lit b');ON.t2=r.querySelector('.lit .sb');ON.t4=p[1];
 r.querySelector('.lisk').addEventListener('click',e=>{e.stopPropagation();skip()});
 document.body.appendChild(r);requestAnimationFrame(()=>{if(ON&&ON.root===r)r.classList.add('on')})}

/* ---------- running it ---------- */
function update(t){draw(t);dom(t);const o=ON;if(o.quiet)return;
 while(o.ai<AUD.length&&AUD[o.ai].t<=t){const a=AUD[o.ai++];if(t-a.t<.3)fire(a)}}
function frame(now){const o=ON;if(!o||o.manual)return;const dt=Math.min(.1,Math.max(0,(now-o.last)/1000));o.last=now;o.t+=dt;
 /* the game paused or left the open world: end cleanly */
 if((typeof PAUSED!='undefined'&&PAUSED)||(typeof mode!='undefined'&&mode!='play'&&mode!='drive')){return finish()}
 if(o.t>=DUR)return finish();update(o.t);o.raf=requestAnimationFrame(frame)}
function keys(e){if(!ON)return;
 if(e.type=='keydown'&&(e.key=='Escape'||e.key=='Enter'||e.key==' ')){e.preventDefault();e.stopImmediatePropagation();skip();return}
 if(e.type=='keydown'){e.stopImmediatePropagation();if(e.key.length>1||e.key==' ')e.preventDefault()}}
function start(o){if(ON)return false;o=o||{};ON={t:0,ai:0,last:performance.now(),manual:!!o.manual,quiet:!!o.quiet||!!o.manual,raf:0};for(const k in FLAGS)delete FLAGS[k];
 if(!o.force)mark();build();addEventListener('keydown',keys,true);addEventListener('keypress',keys,true);
 if(ON.manual){update(0);return true}
 update(0);ON.raf=requestAnimationFrame(frame);return true}
function finish(){const o=ON;if(!o)return;cancelAnimationFrame(o.raf);removeEventListener('keydown',keys,true);removeEventListener('keypress',keys,true);ON=null;
 const r=o.root;r.classList.remove('on');r.classList.add('out');setTimeout(()=>{r.remove()},560);safe(()=>{if(typeof hudSync=='function')FW_LODGE.hudSync&&FW_LODGE.hudSync(1)},'hud')}
function skip(){if(!ON)return;try{snd('click')}catch(e){}finish()}

/* ---------- when: the first quiet moment in the open world ---------- */
let calm=0,tries=0;
const elig=()=>{try{
 if(seen()||ON)return false;
 const l=document.getElementById('load');if(l&&getComputedStyle(l).display!='none')return false;
 if(typeof mode=='undefined'||mode!='play')return false;
 if(typeof PAUSED!='undefined'&&PAUSED)return false;
 if(!(S&&S.artist))return false;
 if(document.getElementById('advw')||document.getElementById('advr')||document.getElementById('wfnews')||document.getElementById('annov')||document.getElementById('lodged')&&document.getElementById('lodged').classList.contains('on'))return false;
 const F=window.FW_LODGE;if(F&&F.SANTA&&F.SANTA.busy)return false;
 try{if(window.TRAVEL&&TRAVEL.abroad())return false}catch(e){}
 try{if(window.DCITY&&DCITY.on)return false}catch(e){}
 return true}catch(e){return false}};
const iv=setInterval(()=>{if(seen()){clearInterval(iv);return}
 if(!elig()){calm=0;return}
 if(!calm){calm=performance.now();preload()}
 /* 1.5 s of quiet and the samples are in (or 4 s have passed): go */
 const q=performance.now()-calm;if(q>1500&&(ready()||q>4000)){calm=0;start()}},400);

window.FW_LODGE_INTRO={play:start,skip,seen,reset:()=>{safe(()=>{if(S.lodge)delete S.lodge.intro2},'reset');try{localStorage.removeItem(KEY)}catch(e){}},seek:t=>{if(!ON)return;ON.t=t;update(t)},draw,AUD,DUR,on:()=>!!ON,preload,ready,fire,mark};
})();
