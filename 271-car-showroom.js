/* ===== 271-car-showroom.js (last script): "View and buy" showroom for the Motors shop =====
   The Cars shop no longer shows a second hover model (the cards drop their `data-pv`, which is what the floating hover preview of
   15-homes-shop-interiors-hover-previews reads). Instead the card's own picture (269's canvas) spins while the mouse is over the
   card: the cards get class `uec`, which pvLoop of 11-os-v2 treats as a hover target; on leave the picture is redrawn at rest. Every card gets a View and buy button
   (carShow(i)) that opens a full-screen showroom over the shop: the car is big and spins on a turntable (drag to turn it),
   next to a panel with its name, price, stats (carStatBars of 270-car-stats, plus 0-60 and horsepower where the car has them)
   and the Buy button, which calls the shop's own book('car',i) (so listener gates, money and the garage rules are unchanged).
   The room is a low-res voxel-style 3D scene on its own canvas (rendered at 1/3 size and scaled up with hard pixel edges):
   chequered floor, turntable, night-city skyline wall, pillars, light bars and beams, floating dust. Built once, kept, re-used.
   The car is the same model as everywhere else (carb(i) + B), so paint-shop colours and new cars work with no changes here.
   Hook window.FW_SHOWROOM = {open(i), close()}. */
(function(){
if(typeof THREE=='undefined'||typeof CARS=='undefined'||typeof PA!='object'||!PA||typeof PA.cars!='function'||typeof carb!='function'||typeof B!='function')return;
const GOLD='#c4a76b',INK='#14110a',PX=3;
let R=null,SC=null,CAM=null,cvs=null,ov=null,pan=null,pivot=null,tbl=null,dust=null,beams=[],cur=-1,loop=0,t0=0,yaw=0,drag=null,spin=.7,tick=0;

const css=document.createElement('style');css.textContent=`
#csr{position:fixed;inset:0;z-index:9000;background:#0b0d12;display:none;font-family:Silkscreen,ui-monospace,Menlo,Consolas,monospace;color:#e8f3ec}
#csr.on{display:block}
#csr canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;cursor:grab;touch-action:none}
#csr canvas:active{cursor:grabbing}
#csr .cs-p{position:absolute;right:28px;top:50%;transform:translateY(-50%);width:min(340px,calc(100vw - 40px));background:#101412ee;border:3px solid #000;box-shadow:inset 0 0 0 2px ${GOLD};border-radius:8px;padding:20px 20px 18px}
#csr .cs-t{font:9px/1 Silkscreen,ui-monospace,monospace;letter-spacing:2px;color:${GOLD};margin-bottom:8px}
#csr h2{font:700 20px/1.15 Silkscreen,ui-monospace,monospace;letter-spacing:1px;text-transform:uppercase;margin:0 0 4px;color:#f2efe7}
#csr .cs-d{font:11px/1.4 ui-monospace,Menlo,Consolas,monospace;color:#8aa094;margin:0 0 6px}
#csr .cs-x{font:700 11px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#e8f3ec;margin:6px 0 0}
#csr .cs-x b{color:${GOLD}}
#csr .cs-pr{font:700 26px/1 ui-monospace,Menlo,Consolas,monospace;color:${GOLD};margin:14px 0 2px}
#csr .cs-b{font:11px/1.4 ui-monospace,Menlo,Consolas,monospace;color:#8aa094;margin:0 0 12px}
#csr button{font:700 13px/1 Silkscreen,ui-monospace,monospace;letter-spacing:2px;text-transform:uppercase;cursor:pointer;border:3px solid #000;border-radius:6px;padding:13px 10px;width:100%}
#csr .cs-buy{background:${GOLD};color:${INK};box-shadow:inset 0 0 0 2px #e6d3a3}
#csr .cs-buy:disabled{background:#3a372e;color:#8d8a82;box-shadow:none;cursor:not-allowed}
#csr .cs-own{font:700 12px/1 Silkscreen,ui-monospace,monospace;letter-spacing:2px;color:#2fe68a;text-align:center;padding:12px 0;border:3px solid #000;box-shadow:inset 0 0 0 2px #2fe68a;border-radius:6px}
#csr .cs-back{position:absolute;left:24px;top:22px;width:auto;background:#101412ee;color:#e8f3ec;box-shadow:inset 0 0 0 2px ${GOLD};padding:11px 18px}
#csr .cs-hint{position:absolute;left:24px;bottom:20px;font:9px/1 Silkscreen,ui-monospace,monospace;letter-spacing:2px;color:#8aa094}
@media (max-width:700px){#csr .cs-p{right:50%;transform:translate(50%,0);top:auto;bottom:16px}}`;
document.head.appendChild(css);

/* ---- pixel textures ---- */
function tex(w,h,draw,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry||rx)}return t}
function rnd(s){return()=>(s=(s*1664525+1013904223)>>>0)/4294967296}
const skyTex=()=>tex(160,64,(x,w,h)=>{const bands=['#150f33','#1d1445','#2a1a58','#3b2169','#552a72','#7a3470','#a3446a','#cf5b5d','#ee8450','#ffb15a'];
 for(let y=0;y<46;y++){x.fillStyle=bands[Math.min(9,Math.floor(y/46*10))];x.fillRect(0,y,w,1)}x.fillStyle='#ffd98a';x.beginPath();x.arc(118,38,9,0,7);x.fill();x.fillStyle='#ffe9b8';x.beginPath();x.arc(118,38,6,0,7);x.fill();
 const r=rnd(7);for(let i=0;i<40;i++){x.fillStyle='#fff';x.fillRect(r()*w|0,r()*26|0,1,1)}
 for(let px=0,k=0;px<w;k++){const bw=7+(r()*9|0),bh=14+(r()*34|0);x.fillStyle=k%3?'#0f1120':'#171a2e';x.fillRect(px,h-bh,bw,bh);
  for(let wy=h-bh+3;wy<h-2;wy+=3)for(let wx=px+1;wx<px+bw-1;wx+=3)if(r()<.4){x.fillStyle=r()<.8?'#ffd873':'#7fe3ff';x.fillRect(wx,wy,1,2)}px+=bw}});
const floorTex=()=>tex(16,16,(x)=>{x.fillStyle='#1a1c22';x.fillRect(0,0,16,16);x.fillStyle='#22252d';x.fillRect(0,0,8,8);x.fillRect(8,8,8,8);x.fillStyle='#2e2a20';x.fillRect(0,0,16,1);x.fillRect(0,0,1,16)},14,14);
const topTex=()=>tex(48,48,(x)=>{x.fillStyle='#262932';x.fillRect(0,0,48,48);for(let a=0;a<16;a++){x.fillStyle=a%2?'#2f333d':'#22252d';x.beginPath();x.moveTo(24,24);x.arc(24,24,24,a/16*6.283,(a+1)/16*6.283);x.fill()}x.fillStyle=GOLD;x.beginPath();x.arc(24,24,3,0,7);x.fill()});
const blobTex=()=>tex(32,32,(x)=>{const g=x.createRadialGradient(16,16,2,16,16,16);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,32,32)});

function build(){
 cvs=document.createElement('canvas');R=new THREE.WebGLRenderer({canvas:cvs,antialias:false});R.setPixelRatio(1);
 SC=new THREE.Scene();SC.background=new THREE.Color('#0b0d12');SC.fog=new THREE.Fog('#0b0d12',16,42);
 CAM=new THREE.PerspectiveCamera(38,1.7,.1,80);CAM.position.set(7.2,3,9.2);CAM.lookAt(1.7,1,-1.4);
 SC.add(new THREE.HemisphereLight(0xcfd8ff,0x2a2530,.85));const key=new THREE.DirectionalLight(0xfff0d0,.85);key.position.set(4,8,6);SC.add(key);
 const rim=new THREE.PointLight(0xffb15a,.9,22);rim.position.set(-5,3,-4);SC.add(rim);const fill=new THREE.PointLight(0x6fd3ff,.5,20);fill.position.set(6,2.5,-2);SC.add(fill);
 const M=(c)=>new THREE.MeshBasicMaterial({color:c}),L=(c)=>new THREE.MeshLambertMaterial({color:c});
 const add=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);SC.add(o);return o};
 /* floor, back wall with the skyline, side walls, ceiling */
 const fl=add(new THREE.PlaneGeometry(60,60),new THREE.MeshLambertMaterial({map:floorTex()}),0,0,0);fl.rotation.x=-Math.PI/2;
 add(new THREE.PlaneGeometry(40,15),new THREE.MeshBasicMaterial({map:skyTex(),fog:false}),0,7.5,-14);
 [-1,1].forEach(s=>{const w=add(new THREE.PlaneGeometry(40,15),L('#14161c'),s*16,7.5,-2);w.rotation.y=-s*Math.PI/2;
  for(let z=-10;z<12;z+=5.5){add(new THREE.BoxGeometry(.25,15,.35),L('#0e0f13'),s*15.8,7.5,z);add(new THREE.BoxGeometry(.12,11,.12),M(z%2?'#c4a76b':'#6fd3ff'),s*15.6,6,z+2.7)}});
 add(new THREE.PlaneGeometry(40,40),L('#0e0f13'),0,13,0).rotation.x=Math.PI/2;
 /* glass-wall frame: pillars, a lintel and a sill in front of the skyline */
 [-12,-6,0,6,12].forEach(x=>add(new THREE.BoxGeometry(.6,13,.6),L('#101114'),x,6.5,-13.6));
 add(new THREE.BoxGeometry(40,.7,.7),L('#101114'),0,13,-13.6);add(new THREE.BoxGeometry(40,.5,.7),M('#c4a76b'),0,.9,-13.55);
 /* turntable: dark drum, gold rim, patterned top */
 tbl=new THREE.Group();SC.add(tbl);
 const drum=new THREE.Mesh(new THREE.CylinderGeometry(3.7,3.9,.3,24),L('#15171c'));drum.position.y=.15;tbl.add(drum);
 const rimM=new THREE.Mesh(new THREE.CylinderGeometry(3.74,3.74,.06,24,1,true),M(GOLD));rimM.position.y=.3;tbl.add(rimM);
 const ring=new THREE.Mesh(new THREE.RingGeometry(3.45,3.62,24),M(GOLD));ring.rotation.x=-Math.PI/2;ring.position.y=.335;tbl.add(ring);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,.04,24),new THREE.MeshLambertMaterial({map:topTex()}));top.position.y=.32;tbl.add(top);
 const blob=new THREE.Mesh(new THREE.PlaneGeometry(6.2,3.2),new THREE.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.36;tbl.add(blob);
 /* ceiling light bars and beams */
 [-6,0,6].forEach((x,i)=>{add(new THREE.BoxGeometry(.3,.1,7),M('#fff6dc'),x,12.7,-8);const b=new THREE.Mesh(new THREE.ConeGeometry(4.2,12,14,1,true),new THREE.MeshBasicMaterial({color:i==1?0xffe9b0:0x9fd8ff,transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  b.position.set(x*.2,6.5,0);SC.add(b);beams.push(b)});
 /* floating dust */
 const n=90,pa=new Float32Array(n*3),r=rnd(3);for(let i=0;i<n;i++){pa[i*3]=(r()-.5)*20;pa[i*3+1]=r()*9;pa[i*3+2]=(r()-.5)*16}
 const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pa,3));dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0xffe2a0,size:2,sizeAttenuation:false,transparent:true,opacity:.8}));SC.add(dust);
 pivot=new THREE.Group();pivot.position.y=.34;SC.add(pivot);
 ov=document.createElement('div');ov.id='csr';ov.innerHTML='<div class=cs-p></div><button class="cs-back" type=button>&lsaquo; Back to shop</button><div class=cs-hint>DRAG TO TURN THE CAR</div>';
 ov.insertBefore(cvs,ov.firstChild);pan=ov.querySelector('.cs-p');document.body.appendChild(ov);
 ov.querySelector('.cs-back').onclick=hide;
 cvs.addEventListener('pointerdown',e=>{drag={x:e.clientX};try{cvs.setPointerCapture(e.pointerId)}catch(x){}});
 cvs.addEventListener('pointermove',e=>{if(drag){yaw+=(e.clientX-drag.x)*.012;drag.x=e.clientX}});
 const up=()=>{drag=null};cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);
 addEventListener('resize',fit);
 addEventListener('keydown',e=>{if(ov.classList.contains('on')&&e.key=='Escape'){e.stopPropagation();e.preventDefault();hide()}},true)}

function fit(){if(!R||!ov||!ov.classList.contains('on'))return;const w=Math.max(2,Math.round(innerWidth/PX)),h=Math.max(2,Math.round(innerHeight/PX));R.setSize(w,h,false);cvs.style.width='100%';cvs.style.height='100%';CAM.aspect=innerWidth/innerHeight;CAM.fov=innerWidth/innerHeight<1?60:38;CAM.updateProjectionMatrix()}

/* put the car on the turntable: same model as everywhere (carb + B), scaled to one length, centred, wheels on the top */
function setCar(i){if(pivot.userData.i===i)return;pivot.userData.i=i;while(pivot.children.length){const c=pivot.children.pop();pivot.remove(c)}
 const g=new THREE.Group();carb(i).forEach(a=>B(g,...a));const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),z=bb.getSize(new THREE.Vector3()),s=5.2/Math.max(z.x,z.z);
 g.position.set(-c.x,-bb.min.y,-c.z);const w=new THREE.Group();w.add(g);w.scale.setScalar(s);pivot.add(w)}

function panel(){if(cur<0)return;const c=CARS[cur],own=(S.cars||[]).includes(cur),can=(+S.money||0)>=c.p;
 const extra=[c.acc?`<b>0-60 mph</b> ${c.acc} s`:'',c.hp?`<b>Horsepower</b> ${c.hp}`:''].filter(Boolean).join('<br>');
 pan.innerHTML=`<div class=cs-t>MOTORLINE${c.classic?' · CLASSIC':''}</div><h2>${c.n}</h2>${typeof carStatBars=='function'?carStatBars(cur):''}${extra?`<div class=cs-x>${extra}</div>`:''}
  <div class=cs-pr>${$$(c.p)}</div><div class=cs-b>Balance ${$$(S.money)}</div>
  ${own?'<div class=cs-own>OWNED</div>':`<button class=cs-buy type=button ${can?'':'disabled'}>${can?'Buy':'Not enough money'}</button>`}`;
 const b=pan.querySelector('.cs-buy');if(b)b.onclick=()=>{try{book('car',cur)}catch(e){console.warn('showroom buy',e)}setTimeout(panel,250);setTimeout(()=>{panel();refreshShop()},900)}}
const refreshShop=()=>{try{if(typeof pcR=='function'&&typeof mode!='undefined'&&mode=='pc')pcR()}catch(e){}};

function frame(t){loop=requestAnimationFrame(frame);if(!ov.classList.contains('on'))return;const dt=Math.min(.05,(t-t0)/1000||0);t0=t;
 if(!drag)yaw+=spin*dt;pivot.rotation.y=yaw;tbl.rotation.y=-yaw*.25;
 const p=dust.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+dt*.12;if(y>9)y=0;p.setY(i,y)}p.needsUpdate=true;
 beams.forEach((b,i)=>{b.material.opacity=.045+.012*Math.sin(t/900+i*2)});
 CAM.position.y=3+Math.sin(t/2400)*.12;R.render(SC,CAM);if(++tick%30==0)panel()}

function show(i){if(!CARS[i])return;if(!R)build();cur=i;setCar(i);yaw=.6;ov.classList.add('on');fit();panel();try{snd('ping')}catch(e){}if(!loop){t0=performance.now();loop=requestAnimationFrame(frame)}}
function hide(){if(!ov)return;ov.classList.remove('on');cur=-1;cancelAnimationFrame(loop);loop=0}
window.carShow=show;window.carHide=hide;

/* cars shop: no hover model; a View and buy button on every card (outermost wrapper, after 269 and the stats) */
{const p0=PA.cars,BT=/<button class=go[^>]*onclick="book\('car',\d+\)">[^<]*<\/button>/,OWN='<small class=m>Owned</small>',MK='<div class="card uec" data-cv="';
 PA.cars=function(){const h=String(p0.apply(this,arguments));
 try{return h.replace(/<div class="?card"? data-pv="c:(\d+)">/g,(m,i)=>MK+i+'">').split(MK).map((s,k)=>{if(!k)return s;const i=parseInt(s,10),btn=`<button class=go onclick="carShow(${i})">View and buy</button>`;
  return BT.test(s)?s.replace(BT,btn):s.replace(OWN,OWN+btn.replace('View and buy','View'))}).join(MK)}catch(e){console.warn('showroom cards',e);return h}}}
{const c0=typeof closeUI=='function'?closeUI:null;if(c0)closeUI=function(){hide();return c0.apply(this,arguments)}}
{const c0=typeof closePC=='function'?closePC:null;if(c0)closePC=function(){hide();return c0.apply(this,arguments)}}
addEventListener('mouseout',e=>{const c=e.target.closest&&e.target.closest('.card[data-cv]');if(c&&!(e.relatedTarget&&c.contains(e.relatedTarget)))c.querySelectorAll('canvas.pv').forEach(v=>delete v.dataset.d)});
window.FW_SHOWROOM={open:show,close:hide};
})();
