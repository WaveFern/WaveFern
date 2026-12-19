/* ===== v57: festival stalls look lived-in (287-festival-stalls.js, test hook window.FW_FSTALL) =====
   The food vans, carts and the Field Bar (FFOOD, 70a) were bare coloured boxes with a name sign. Each now gets, built once into the
   'fest' group the first time the festival shows (wraps festApply, like 282):
   - a chalkboard menu on a stand beside the hatch with the stall's real items and prices from FFOOD (so it reads as that stall)
   - a string of warm bulbs over the serving side (unlit material, so they glow at night like the other festival lights)
   - set dressing that fits the stall: crates and a gas bottle behind vans, a bin and a stack of cups by carts, kegs by the bar
   - steam rising from the hot-food vans (burger, taco, crepe): 3 soft sprites each, looping slowly, only while the festival shows */
(function(){
'use strict';
if(typeof festApply!=='function'||typeof FFOOD==='undefined'||typeof THREE==='undefined')return;
const FS=window.FW_FSTALL={built:0,boards:0,steam:0};
const HOT={burger:1,taco:1,crepe:1};
let steam=[],T=0;
function menuTex(f){const[,name,,,,col,,menu]=f;return fTex(128,160,(x,W,H)=>{
 x.fillStyle='#1f2a24';x.fillRect(0,0,W,H);x.strokeStyle='#7a5a38';x.lineWidth=8;x.strokeRect(0,0,W,H);
 x.fillStyle=col;x.fillRect(10,10,W-20,3);x.fillStyle='#f4efe4';x.font='bold 13px monospace';x.textAlign='center';x.fillText(name.replace(' Cart','').toUpperCase().slice(0,15),W/2,30);
 x.textAlign='left';x.font='11px monospace';let y=54;(menu||[]).slice(0,6).forEach(m=>{const nm=m[0].length>13?m[0].slice(0,12)+'.':m[0];x.fillStyle='#e8e2d0';x.fillText(nm,10,y);x.fillStyle='#ffe066';x.textAlign='right';x.fillText('$'+m[1],W-10,y);x.textAlign='left';y+=17});
 x.fillStyle='#e8e2d0';x.globalAlpha=.5;x.fillRect(10,H-16,W-20,1)});}
function steamTex(){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)}
function build(grp){
 const G=fAll(),Gl=fAll(),st=steamTex(),addCol=(x0,z0,x1,z1)=>{const c=[x0,z0,x1,z1];FEST.colsF.push(c);FEST.cols.push(c);try{cols.push(c)}catch(e){}};
 FFOOD.forEach(f=>{const[k,,x,z,fc,col,kind]=f;const face=fc>0?Math.PI/2:-Math.PI/2;
  /* the chalkboard menu on a stand */
  let bx,bz;if(kind=='bar'){bx=x+3.4;bz=z-6.2}else if(kind=='van'){bx=x+fc*2.7;bz=z+2.2}else{bx=x+fc*1.9;bz=z+1.6}
  fBox(G,.08,1.15,.08,'#5a3a20',bx,.58,bz-.5);fBox(G,.08,1.15,.08,'#5a3a20',bx,.58,bz+.5);fBox(G,.06,1.3,1.1,'#5a3a20',bx,1.35,bz);
  fPlane(menuTex(f),.95,1.18,bx+fc*.04,1.35,bz,face,grp);FS.boards++;addCol(bx-.2,bz-.6,bx+.2,bz+.6);
  /* warm bulbs over the serving side */
  if(kind=='van')for(let i=0;i<7;i++)fBox(Gl,.12,.12,.12,['#ffd36a','#fff2b0'][i%2],x+fc*1.6,2.85-Math.sin(i/6*Math.PI)*.25,z-1.8+i*.5);
  else if(kind=='cart')for(let i=0;i<5;i++)fBox(Gl,.1,.1,.1,['#ffd36a','#fff2b0'][i%2],x+fc*.8,2.65-Math.sin(i/4*Math.PI)*.15,z-1+i*.5);
  /* set dressing */
  if(kind=='van'){const bk=x-fc*1.6;fBox(G,.7,.5,.5,'#8a6a42',bk,.25,z-1.6,0,'#a07e52');fBox(G,.7,.5,.5,'#7a5a38',bk,.75,z-1.55,0,'#957048');fBox(G,.6,.45,.5,'#8a6a42',bk,.23,z-1,0,'#a07e52');
   xgPrism(G,.18,.18,.75,8,'#c8ccd2',bk,0,z+.2,{top:'#9aa0a8'});xgPrism(G,.26,.26,.9,8,'#2f6b3a',x+fc*2.4,0,z-2.6,{top:'#1f1f1f'});addCol(bk-.4,z-1.9,bk+.4,z+.4)}
  else if(kind=='cart'){xgPrism(G,.24,.24,.85,8,'#2f55a0',x+fc*1.4,0,z-1.6,{top:'#1f1f1f'});for(let i=0;i<4;i++)fBox(G,.14,.1,.14,'#f4efe4',x-fc*.2,1.4+i*.1,z+1.15)}
  else{for(let i=0;i<4;i++)xgPrism(G,.28,.28,.6,10,'#8a8f96',x-4.4+(i%2)*.65,0,z+4.6+(i>>1)*.65,{top:'#6a6e74'})}
  /* steam from the hot-food vans */
  if(HOT[k])for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:st,transparent:true,depthWrite:false,opacity:0}));s.userData={x:x+fc*.2+(i-1)*.25,z:z-1+i*.3,ph:i/3};grp.add(s);steam.push(s);FS.steam++}});
 fMerge(G,grp);fMerge(Gl,grp,new THREE.MeshBasicMaterial({vertexColors:true}));FS.built=1}
const a0=festApply;
festApply=function(ph){a0.apply(this,arguments);if(ph=='fest'&&!FS.built&&FEST.grp.fest){try{build(FEST.grp.fest)}catch(e){FS.built=-1;FS.err=String(e&&e.stack||e)}}};
const u0=update;
update=function(dt){u0(dt);if(!steam.length)return;const g=FEST.grp&&FEST.grp.fest;if(!g||!g.visible||!(dt>0))return;T+=Math.min(dt,.05);
 for(const s of steam){const d=s.userData,k=(T*.4+d.ph)%1;s.position.set(d.x+Math.sin(T*.9+d.ph*6)*.15*k,2.6+k*1.6,d.z);s.scale.setScalar(.5+k*1.1);s.material.opacity=.38*Math.sin(k*Math.PI)}};
})();
