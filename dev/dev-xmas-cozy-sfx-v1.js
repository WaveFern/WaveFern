/* WaveFern: cozy Christmas sound effects, all synthesised (no files, no music). Gate: FW_XMAS_COZY() (dev-xmas-cozy-v1.js); off = nothing runs.
   1. Snow hush: a very quiet muffled wind bed outdoors while it is snowing (FW_SNOWU>.3). Follows the Ambience on/off and OPT.amb.
   2. Door bells: a soft sleigh-bell jingle when you go through any door (house, shop, city room, Lodge): one watcher on the "inside" state.
   3. Hearth: a quiet fire crackle ONLY while you stand inside Santa's Lodge (FW_LODGE.inside). No fireplace sound anywhere else.
   Reuses: the game's noise buffer NB, sdHit/sdNz one-shots, MG master gain (so FX/mute/volume apply), Ambience.state().outdoors.
   Footsteps in snow already exist (dev-footsteps-v1.js, Kenney snow recordings): unchanged. One 250 ms timer, only does work when audible. */
(function(){
 if(!(window.FW_XMAS_COZY&&window.FW_XMAS_COZY()))return;
 if(typeof sdHit!='function'||typeof sdNz!='function')return;
 const R=(a,b)=>a+Math.random()*(b-a),warn=(t,e)=>{if(!warn[t]){warn[t]=1;console.warn('cozy sfx '+t,e)}};
 const on=()=>{try{return window.FW_XMAS_COZY()&&typeof FX=='number'&&FX>0&&typeof VOL=='number'&&VOL>0&&!document.hidden&&!PAUSED&&(mode=='play'||mode=='drive')&&AC&&AC.state=='running'}catch(e){return false}};
 const amb=()=>(typeof OPT=='object'&&OPT.amb!=null?OPT.amb:1);
 /* ---- two looped beds (built on first use): snow hush and hearth rumble ---- */
 let HUSH=null,HEARTH=null;
 function bed(fc,q){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;s.playbackRate.value=R(.8,1.1);f.type='lowpass';f.frequency.value=fc;f.Q.value=q||.5;g.gain.value=0;s.connect(f);f.connect(g);g.connect(MG);s.start(0,R(0,.8));return{s,f,g}}
 function level(b,v,tc){b.g.gain.setTargetAtTime(v,AC.currentTime,tc||.8)}
 let T=0,wasIn=null,lastDoor=0,popAt=0;
 const indoorKey=()=>{try{return !!((typeof IN!='undefined'&&IN)||(typeof HIN!='undefined'&&HIN)||(window.DCITY&&DCITY.room)||(window.FW_LODGE&&FW_LODGE.inside&&FW_LODGE.inside(P.x,P.z))||(typeof INTERIOR_Z=='number'&&P.z>=INTERIOR_Z))}catch(e){return false}};
 const inLodge=()=>{try{return !!(window.FW_LODGE&&FW_LODGE.inside&&FW_LODGE.inside(P.x,P.z))}catch(e){return false}};
 /* sleigh bells: a handful of tiny bright pings, shaken */
 function jingle(){const n=5+(Math.random()*3|0);let d=0;for(let i=0;i<n;i++){sdHit(R(3300,5200),.22,.028*(1-i/(n+2)),[[1,1,1],[2.76,.3,.5],[5.4,.1,.3]],{del:d,jit:.02,pan:R(-.3,.3),rev:.2,lp:9000});d+=.045+R(0,.04)}
  sdHit(1568,.6,.025,[[1,1,1],[2.76,.2,.4]],{del:.02,jit:0,rev:.3})}
 function tick(){try{
  const ok=on();
  const key=ok?indoorKey():wasIn;
  if(ok&&wasIn!==null&&key!==wasIn&&performance.now()-lastDoor>1500){lastDoor=performance.now();jingle()}
  if(ok)wasIn=key;
  const snowy=ok&&!key&&window.FW_SNOWU&&FW_SNOWU.value>.3&&typeof Ambience=='object'&&Ambience.state().outdoors;
  const fire=ok&&inLodge();
  if(!snowy&&!fire&&!HUSH&&!HEARTH)return;
  if(snowy&&!HUSH)HUSH=bed(430);
  if(fire&&!HEARTH)HEARTH=bed(240,.7);
  if(HUSH){T+=.25;const sw=.6+.4*Math.sin(T*.31+Math.sin(T*.11)*2);level(HUSH,snowy?.03*amb()*sw:0,.9);HUSH.f.frequency.setTargetAtTime(330+160*sw,AC.currentTime,.8)}
  if(HEARTH)level(HEARTH,fire?.03:0,.6);
  if(fire&&performance.now()>popAt){/* a crackle: a few dry ticks, now and then a bigger snap */
   const big=Math.random()<.18,n=big?1:1+(Math.random()*3|0);let d=0;
   for(let i=0;i<n;i++){sdNz(.012+R(0,.014),1800+R(0,3200),(big?.06:.032)*R(.5,1),{q:1.6+R(0,2),ty:'bandpass',del:d,pan:R(-.25,.25)});d+=.02+R(0,.05)}
   if(big)sdHit(170+R(0,60),.05,.03,[[1,1,1]],{jit:.1,lp:500,del:.005});
   popAt=performance.now()+R(120,900)}
 }catch(e){warn('tick',e)}}
 setInterval(tick,250);
 window.FW_COZYSFX={jingle,state:()=>({hush:HUSH?+HUSH.g.gain.value.toFixed(3):0,hearth:HEARTH?+HEARTH.g.gain.value.toFixed(3):0,indoors:wasIn})};
})();
