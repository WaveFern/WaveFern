/* WaveFern: COSY CHRISTMAS LOOK, part 1 (look only: no mechanics, no saves, player furniture untouched).
   Asks ONE switch, window.FW_XMAS_COZY() (dev/dev-xmas-cozy-v1.js). Off = old look exactly: room dressing hides, lamps get their old
   colour back, the UI trim drops, tips and title line go, NPC bags hide. Nothing here duplicates what the game already has:
   trees, stockings, wreaths, candles, cocoa and cookies already exist as Christmas furniture; NPC hats, scarves, coats and lights
   come from dev-christmas-v1.js; there is NO fireplace.
   Adds: a garland along the four home rooms' walls, a frosted bedroom window, three pixel film posters, warmer lamp light,
   cream / pine / berry UI trim with pixel holly and a pixel snowflake on panel titles, cosy loading tips, an Advent countdown line on the
   title screen, NPC gift bags, and "Merry Christmas" on the existing autograph toast and DM reply banks. */
(function(){
if(!window.FW_XMAS_COZY||typeof THREE=='undefined')return;
const on=()=>{try{return window.FW_XMAS_COZY()}catch(e){return false}};
const pk=a=>a[Math.floor(Math.random()*a.length)];
const CREAM='#efe2c0',PINE='#1f5e3a',BERRY='#a8283a';
const BC=['#ffd27a','#ff8f6b','#9fd4ff','#b8f0a0'],BM=BC.map(c=>new THREE.MeshBasicMaterial({color:c}));
const bulb=(g,x,y,z,i)=>{const m=new THREE.Mesh(geo(.1,.1,.1),BM[i&3]);m.position.set(x,y,z);g.add(m)};
function garland(g,ax,c,a,b,y){const len=b-a,n=Math.round(len/.3),step=len/n;let k=0;
 for(let i=0;i<n;i++){const t=a+step*(i+.5),dy=-Math.sin(((i*step)%1.6)/1.6*Math.PI)*.2,x=ax=='x'?t:c,z=ax=='x'?c:t;
  B(g,ax=='x'?step+.02:.2,.2,ax=='x'?.2:step+.02,i%3?'*15501f':'*1d6a2c',x,y+dy,z);
  if(i%5==0)B(g,.22,.22,.12,'*c0202f',ax=='x'?x:x+.06,y+dy+.02,ax=='x'?z+.06:z);if(i%4==1)B(g,.1,.1,.1,'*d23a4e',ax=='x'?x:x+.08,y+dy-.1,ax=='x'?z+.08:z);
  if(i%2==0)bulb(g,ax=='x'?x:x+.07,y+dy-.07,ax=='x'?z+.07:z,k++)}}
function poster(g,ax,x,y,z,kind){const W=36,H=52,c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d');k.imageSmoothingEnabled=false;
 const R=(col,a,b,w,h)=>{k.fillStyle=col;k.fillRect(a,b,w,h)},T=(s,f,a,b)=>{k.fillStyle=CREAM;k.font=f+'px monospace';k.fillText(s,a,b)};
 if(kind==0){R('#16264a',0,0,W,H);R('#22376a',0,0,W,22);for(let i=0;i<14;i++)R('#fff',(i*13)%W,(i*7)%20,1,1);R('#f4e9b8',24,4,6,6);R('#16264a',26,3,5,6);R('#e8f0f8',0,38,W,14);R('#fff',10,30,16,12);R('#fff',13,22,10,10);R('#222',15,25,2,2);R('#222',20,25,2,2);R('#ff8a30',17,28,4,2);R('#222',12,20,12,2);R('#222',14,15,8,6);R('#b3263a',12,19,12,1);T('FROSTY',6,5,48)}
 else if(kind==1){R('#3b1620',0,0,W,H);R('#6a2230',0,0,W,26);R('#e8f0f8',0,34,W,18);R('#7a4a2a',9,22,18,14);R('#a8283a',6,17,24,5);R('#c9503a',9,13,18,5);R('#ffd27a',12,26,4,5);R('#ffd27a',20,26,4,5);R('#3a2214',16,29,4,7);R('#2f6b3a',2,24,4,12);R('#2f6b3a',31,22,3,14);for(let i=0;i<8;i++)R('#fff',(i*9)%W,(i*5)%30,1,1);T('HOME FOR',5,5,44);T('CHRISTMAS',5,3,50)}
 else{R('#0e2a2a',0,0,W,H);R('#1e4f4a',0,0,W,28);for(let i=0;i<12;i++)R('#ffe9a0',(i*11)%W,(i*9)%24,1,1);R('#222',4,34,28,6);R('#a8283a',6,28,8,6);R('#333',16,30,14,4);R('#ffd27a',8,30,2,2);R('#e8f0f8',0,40,W,12);R('#555',0,41,W,1);R('#555',0,45,W,1);T('THE POLAR',5,4,12);T('LINE',5,11,18)}
 const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;const w=.72,h=w*H/W,P=new THREE.Group();P.position.set(x,y,z);if(ax=='x')P.rotation.y=Math.PI/2;g.add(P);
 B(P,w+.1,h+.1,.03,'*3a2a1c',0,0,0);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:'#d8d8d8'}));m.position.z=.02;P.add(m)}
function frost(g,cx,cy,cz,w,h){const F=new THREE.MeshBasicMaterial({color:'#eaf6ff',transparent:true,opacity:.6}),f=(a,b,dw,dh)=>{const m=new THREE.Mesh(geo(dw,dh,.012),F);m.position.set(cx+a,cy+b,cz);g.add(m)},hw=w/2,hh=h/2;
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(s=>{const sx=s[0],sy=s[1];f(sx*(hw-.1),sy*(hh-.04),.2,.08);f(sx*(hw-.04),sy*(hh-.1),.08,.2);f(sx*(hw-.22),sy*(hh-.03),.1,.05);f(sx*(hw-.03),sy*(hh-.24),.05,.1);f(sx*(hw-.15),sy*(hh-.14),.08,.08)});
 f(0,-hh+.03,w,.06);f(-.3,hh-.03,.5,.05);B(g,w+.3,.06,.16,'*f4f9fc',cx,cy-hh-.08,cz+.04)}
let G=null;
function build(){if(G||typeof scene=='undefined'||typeof B!='function'||typeof geo!='function')return;
 const g=G=new THREE.Group();g.name='xmas-cozy-decor';scene.add(g);
 garland(g,'x',.25,.3,7.7,2.75);garland(g,'z',.25,.3,5.7,2.75);garland(g,'x',.25,8.3,15.7,2.75);garland(g,'z',.25,6.3,11.7,2.75);
 frost(g,6,1.95,.2,1.55,1.05);
 poster(g,'x',.22,2.1,3.2,0);poster(g,'z',3.6,2.2,.22,1);poster(g,'x',.22,2.0,11.2,2)}
let was=null,acc=0,t0=0;const bags=[];
function warm(o){try{if(typeof lamps!='undefined')lamps.forEach(l=>{if(!l||!l.color)return;if(l.userData.xc0==null)l.userData.xc0=l.color.getHex();l.color.setHex(o?0xff9f55:l.userData.xc0)})}catch(e){}}
function refresh(){const o=on();if(o&&!G)try{build()}catch(e){console.warn('xmas cozy build',e)}
 if(G)G.visible=o;bags.forEach(b=>{b.visible=o});if(bags.length>500)bags.splice(0,250);
 document.body.classList.toggle('xcz',o);advent();if(o!==was){was=o;warm(o)}else if(o)warm(true)}
function tick(dt){if(!G||!G.visible)return;acc+=dt;t0+=dt;if(acc<.08)return;acc=0;
 BM.forEach((m,i)=>{const w=.5+.5*Math.sin(t0*2.6-i*1.7);m.color.setStyle(BC[i]).multiplyScalar(.5+.5*w*w)})}
if(typeof worldTick=='function'){const w0=worldTick;worldTick=function(dt){const r=w0.apply(this,arguments);try{if(P.x<26&&P.z<22&&P.x>-12&&P.z>-14)tick(dt)}catch(e){}return r}}
setInterval(()=>{try{refresh()}catch(e){}},3000);refresh();
/* ---------- UI trim, all under body.xcz ---------- */
{const px=(rows,u,cols)=>{const s=[];rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=cols[r[x]];if(c)s.push(`${x*u}px ${y*u}px 0 ${c}`)}});return s.join(',')};
 const holly=px(['..gg..g.','.gggggg.','gggrrggg','.ggrrgg.','..gggg..'],2,{g:'#2f8a50',r:BERRY});
 const flake='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 7" shape-rendering="crispEdges" fill="'+CREAM+'">'+[[3,0],[3,1],[3,2],[3,3],[3,4],[3,5],[3,6],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[1,1],[2,2],[4,4],[5,5],[5,1],[4,2],[2,4],[1,5]].map(a=>'<rect x="'+a[0]+'" y="'+a[1]+'" width="1" height="1"/>').join('')+'</svg>')+'")';
 const PN='body.xcz :is(#ui>.box.modal,#pzm,#ttl)',st=document.createElement('style');st.id='xmas-cozy-css';
 st.textContent=`body.xcz{--ga:#efe2c0;--gad:#bfa974;--gat:#2a1710}
body.xcz #ui>.box.modal,body.xcz #pzm{border-color:${BERRY}!important;box-shadow:0 0 0 2px #000,0 0 0 4px ${PINE}!important}
${PN} h2{border-bottom:2px solid ${PINE}!important}
${PN} h2::before{content:"";display:inline-block;width:14px;height:14px;margin-right:8px;vertical-align:-1px;background:${flake} center/contain no-repeat;image-rendering:pixelated}
${PN} button.go{background:${BERRY}!important;border-color:#d9a441!important;color:#fbf1dc!important}
${PN} button:hover{border-color:#d9a441!important}
body.xcz #ui>.box.modal::after{content:"";position:absolute;left:8px;top:-8px;width:2px;height:2px;box-shadow:${holly};pointer-events:none}
body.xcz #ui>.box.modal{background-image:${flake};background-repeat:no-repeat;background-size:12px 12px;background-position:right 8px top 8px}
.xcz-adv{display:none}
body.xcz .xcz-adv{display:block;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:${CREAM};margin:8px 0 2px;text-shadow:0 2px 0 #000}
body.xcz .xcz-adv::before,body.xcz .xcz-adv::after{content:"";display:inline-block;width:12px;height:12px;margin:0 8px;vertical-align:-1px;background:${flake} center/contain no-repeat;image-rendering:pixelated}`;
 document.head.appendChild(st)}
/* ---------- loading tips: reuse the #ltip line ---------- */
{const TIPS=['Cocoa first, then the mix.','Lights on the trees, snow on the roofs.','Take the long way home tonight.','A warm lamp makes a late session feel short.','Old carols, new beats: try the Christmas genre.','Someone is wrapping presents. No peeking.','Scarves on, headphones on.','Tip: sleep at your bed to end the day. Snow looks best in the morning.','Tip: the Advent calendar opens a new door every day.'],el=document.getElementById('ltip');
 if(el&&on()){el.textContent=pk(TIPS);const iv=setInterval(()=>{if(!document.getElementById('load'))return clearInterval(iv);if(on())el.textContent=pk(TIPS)},4500)}}
/* ---------- title screen: Advent countdown ---------- */
const LONY=(()=>{try{const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'numeric',day:'numeric'});return t=>{const o={};f.formatToParts(new Date(t)).forEach(x=>{o[x.type]=+x.value});return o}}catch(e){return t=>{const d=new Date(t);return{year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()}}}})();
function adventLine(){const l=LONY(Date.now()),n=Math.round((Date.UTC(l.year,11,25)-Date.UTC(l.year,l.month-1,l.day))/864e5);return n>1?n+' sleeps until Christmas':n==1?'One sleep until Christmas':n==0?'Merry Christmas':'Happy holidays'}
function advent(){try{if(!on())return;const px=document.querySelector('#ttl .ttm .px');if(px&&!document.querySelector('#ttl .xcz-adv')){const d=document.createElement('div');d.className='xcz-adv';d.textContent=adventLine();px.insertAdjacentElement('afterend',d)}}catch(e){}}
if(typeof titleUI=='function'){const t1=titleUI;titleUI=function(){const r=t1.apply(this,arguments);advent();return r}}
setTimeout(advent,0);
/* ---------- NPCs: gift bags and Merry Christmas lines ---------- */
if(typeof buildChar=='function'){const b0=buildChar;buildChar=function(c){const o=b0.apply(this,arguments);
 try{if(c&&!c.noXmas&&!(typeof ch!='undefined'&&c===ch)&&o&&o.arms&&o.arms.length&&!o.g.userData.xbag&&Math.random()<.3){o.g.userData.xbag=1;
  const p=o.arms[Math.random()<.5?0:1]||o.arms[0],q=new THREE.Group(),col=pk(['#b3263a','#2f6b46','#efe2c0','#c9a227']);q.visible=on();
  B(q,.2,.24,.12,col,0,-.6,.05);B(q,.21,.05,.13,'#f6f2ea',0,-.46,.05);B(q,.05,.1,.03,CREAM,-.05,-.43,.05);B(q,.05,.1,.03,CREAM,.05,-.43,.05);B(q,.1,.05,.06,pk(['#2f6b46','#b3263a']),.02,-.5,.08);p.add(q);bags.push(q)}}catch(e){}
 return o}}
if(typeof sign=='function'){const s0=sign;sign=function(n){if(!on())return s0.apply(this,arguments);
 const say0=say;say=function(m){say=say0;return say0(pk(['"Merry Christmas!" ','"Happy holidays!" ','"Merry Christmas, love your music!" '])+m)};
 try{return s0.apply(this,arguments)}finally{say=say0}}}
try{if(on()&&typeof RB=='object'){if(RB.greet)RB.greet=RB.greet.concat(['merry christmas {n}!','hey {n}, happy holidays!']);if(RB.bye)RB.bye=RB.bye.concat(['merry christmas, talk soon','have a cosy one, {n}'])}}catch(e){}
window.FW_XMAS_COZY_DECOR={refresh,build,adventLine,get group(){return G}};
})();
