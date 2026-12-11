/* WaveFern quality governor (v1). On by default; ?nogov skips it; hook window.FW_GOV {on,tier,fps,lights,shiMul,set(t)}.
   Watches real frame times. Under ~55 fps for 2 s it steps down one tier, once it holds the target for a while it steps back up (the wait doubles each time a restore fails).
   Tiers (look stays the same as far as possible, only costs go away):
    1: real lamp point lights 3 -> 1 (floor-glow pools stay), sun shadow redrawn at half rate
    2: shadow map capped at 2048, redraw at a third, HD ambient occlusion off, 1 real lamp light
    3: shadow map 1024, HD glow + glare off, no real lamp lights (pools stay), shadow at a quarter rate
   Does nothing while paused, in menus, hidden or unfocused, or with Fancy Graphics off (that path is already light). Nothing is saved. */
(function(){
 if(/[?&]nogov\b/.test(location.search))return;
 const G=window.FW_GOV={on:true,tier:0,fps:0,lights:3,shiMul:1,wait:15,ups:0,downs:0};
 const LT=[3,1,1,0],SH=[1,2,3,4];
 let base=null,t0=0,n=0,sum=0,last=0,low=0,good=0,cool=0,lastUp=0;
 const hd=()=>window.FW_HD,fancy=()=>{try{return OPT.fancy!==0&&hd()&&hd().on!==false}catch(e){return false}};
 function apply(){
  const t=G.tier;G.lights=LT[t];G.shiMul=SH[t];
  const H=hd();if(H){if(!base)base={ao:H.ao,glow:H.glow,glare:H.glare};
   H.ao=base.ao&&t<2;H.glow=base.glow&&t<3;H.glare=base.glare&&t<3}
  try{const s=sun.shadow;if(s){if(!s.baseSize)s.baseSize=s.mapSize.x;
   const want=t>=3?1024:t>=2?Math.min(2048,s.baseSize):s.baseSize;if(s.mapSize.x!==want)resize(s,want)}}catch(e){}
  if(t==0)base=null}
 function resize(s,z){s.mapSize.set(z,z);if(s.map){s.map.dispose();s.map=null}try{renderer.shadowMap.needsUpdate=true}catch(e){}}
 G.set=t=>{G.tier=Math.max(0,Math.min(3,t|0));apply()};
 const skip=()=>{try{return document.hidden||!document.hasFocus()||document.getElementById('load')||(typeof PAUSED!='undefined'&&PAUSED)||(typeof mode!='undefined'&&mode=='menu')||(window.FW_ARCADE&&FW_ARCADE.isOpen)||!G.on||!fancy()}catch(e){return true}};
 function tick(x){requestAnimationFrame(tick);
  const d=x-last;last=x;
  if(d>250||d<=0||skip()){n=0;sum=0;t0=0;low=0;return}
  if(G.tier==0)try{sun.shadow.baseSize=sun.shadow.mapSize.x}catch(e){}
  if(!cool)cool=x+4000;if(x<cool)return;
  if(!t0)t0=x;n++;sum+=d;
  if(x-t0<1000)return;
  const fps=n*1000/sum;n=0;sum=0;t0=0;G.fps=Math.round(fps);
  let cap=0;try{cap=+gfxCur().fps||0}catch(e){}
  const tgt=cap>0&&cap<60?cap*.92:55;
  if(fps<tgt){good=0;if(++low>=3&&G.tier<3){low=0;
    /* a restore that fell straight back down: wait longer next time */
    if(lastUp&&x-lastUp<20000)G.wait=Math.min(120,G.wait*2);/* slower to drop (3 s under target) and slower to restore: tiers no longer flip back and forth on a GPU running close to its limit */
    G.tier++;G.downs++;cool=x+3000;apply()}}
  else{low=0;if(G.tier>0&&fps>=tgt+3){if(++good>=G.wait){good=0;G.tier--;G.ups++;lastUp=x;cool=x+3000;apply()}}else good=0}
 }
 requestAnimationFrame(tick);
 /* show the tier next to the FPS counter (Settings > Graphics > FPS counter) */
 try{const f0=fpsTick;fpsTick=function(n){f0(n);try{const e=FPSC.el;if(e&&G.tier&&!/ Q\d$/.test(e.textContent))e.textContent+=' Q'+G.tier}catch(_){}}}catch(e){}
})();
