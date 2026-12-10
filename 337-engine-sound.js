/* ===== v57.0.21: your car now has a real engine sound (the old one was a harsh sawtooth blip every 0.1 s, in 14-world...js).
   One continuous voice, cheap: 3 oscillators + 2 noise layers, updated every 60 ms with setTargetAtTime (no clicks).
   - firing pitch = rpm/60*2 (4-cylinder), two slightly detuned saws + a sine sub, soft-clipped, then a low-pass that opens with rpm and throttle
   - idle rumble: a slow 6 Hz lope on the gain, strongest at idle
   - 5 gears from the speed fraction: rpm climbs inside a gear, drops on the shift, and the throttle lifts for ~110 ms
   - intake hiss (band-passed noise) follows the throttle, road/tyre rush (low-passed noise) follows speed
   - quiet on purpose (cozy): quiet master gain x the Effects slider, silent when paused, muted, or the tab is hidden
   Test hook: window.FW_ENGINE = {make(ctx,dest), state()}. make() works on an OfflineAudioContext too. */
(function(){
'use strict';
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const IDLE=850,REDL=4300,GEARS=5;
function noise(c){const n=c.sampleRate*2|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){p=p*.6+(Math.random()*2-1)*.4;d[i]=p*1.6}return b}
function make(c,dest){
 const mk=(t,f)=>{const o=c.createOscillator();o.type=t;o.frequency.value=f;return o};
 const o1=mk('sawtooth',30),o2=mk('sawtooth',30),o3=mk('sine',15),lfo=mk('sine',6);o2.detune.value=9;
 const g1=c.createGain(),g2=c.createGain(),g3=c.createGain(),mix=c.createGain(),lg=c.createGain();
 g1.gain.value=.5;g2.gain.value=.35;g3.gain.value=.55;mix.gain.value=1;lg.gain.value=.12;
 const sh=c.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;cv[i]=Math.tanh(x*1.8)}sh.curve=cv;
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;lp.Q.value=.8;
 const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=32;
 const vg=c.createGain();vg.gain.value=0;
 o1.connect(g1);o2.connect(g2);o3.connect(g3);g1.connect(mix);g2.connect(mix);g3.connect(mix);lfo.connect(lg);lg.connect(mix.gain);
 mix.connect(sh);sh.connect(lp);lp.connect(hp);hp.connect(vg);
 const nb=noise(c),ns=c.createBufferSource();ns.buffer=nb;ns.loop=true;
 const ib=c.createBiquadFilter();ib.type='bandpass';ib.frequency.value=700;ib.Q.value=.7;const ig=c.createGain();ig.gain.value=0;
 const rl=c.createBiquadFilter();rl.type='lowpass';rl.frequency.value=420;const rg=c.createGain();rg.gain.value=0;
 ns.connect(ib);ib.connect(ig);ig.connect(vg);ns.connect(rl);rl.connect(rg);rg.connect(vg);
 vg.connect(dest);
 [o1,o2,o3,lfo,ns].forEach(n=>n.start());
 const E={o1,o2,o3,lfo,lg,lp,ib,ig,rg,vg,mix,ns,rpm:IDLE,gear:0,lift:0,u:0,
  /* u = speed 0..1 of top speed, th = throttle 0..1, vol = master 0..1; t = ctx time */
  set(u,th,vol,t){
   const gf=clamp(u,0,1)*GEARS,g=Math.min(GEARS-1,gf|0);
   if(g!==E.gear){if(g>E.gear)E.lift=.11;E.gear=g}
   if(E.lift>0)E.lift=Math.max(0,E.lift-.06);
   const inG=gf-g,frac=g===0?inG:.22+.78*inG,rpm=IDLE+(REDL-IDLE)*clamp(frac,0,1);
   const eff=th*(E.lift>0?.25:1),f=rpm/60*2;
   const rise=E.lift>0?.05:.12;/* revs fall faster than they rise, like a real engine */
   [E.o1,E.o2].forEach(o=>o.frequency.setTargetAtTime(f,t,rise));E.o3.frequency.setTargetAtTime(f*.5,t,rise);
   const idl=1-clamp((rpm-IDLE)/900,0,1);
   E.lfo.frequency.setTargetAtTime(4.5+idl*2.5,t,.2);E.lg.gain.setTargetAtTime(.04+.14*idl,t,.2);
   E.lp.frequency.setTargetAtTime(180+rpm*.11+eff*260,t,.08);
   E.ig.gain.setTargetAtTime(eff*.16*clamp((rpm-IDLE)/2500,.15,1),t,.07);E.ib.frequency.setTargetAtTime(500+rpm*.18,t,.1);
   E.rg.gain.setTargetAtTime(clamp(u,0,1)*.22,t,.2);E.rpm=rpm;E.u=u;
   E.vg.gain.setTargetAtTime(vol*(.55+.45*eff)*(1-.15*clamp(rpm/REDL,0,1)),t,.1)},
  stop(){try{[o1,o2,o3,lfo,ns].forEach(n=>n.stop());vg.disconnect()}catch(e){}}};
 E.rl=rl;return E}
let E=null,idleT=0,timer=0;
function userOk(){try{return typeof FX=='number'&&FX>0&&typeof VOL=='number'&&VOL>0&&!PAUSED&&!document.hidden&&!(MU&&MU.on===false)}catch(e){return false}}
function tick(){
 let on=false,u=0,th=0;
 try{if(mode=='drive'&&dr&&userOk()){on=true;const mx=typeof mphW=='function'&&typeof carMax=='function'?mphW(carMax(dr.i)):30;u=clamp(Math.abs(dr.v)/Math.max(1,mx),0,1);th=(keys.w||keys.arrowup)?1:(keys.s||keys.arrowdown)&&dr.v>.3?.1:.12}}catch(e){on=false}
 if(!on){if(E){const t=E.vg.context.currentTime;E.vg.gain.setTargetAtTime(0,t,.08);idleT+=.06;if(idleT>1){E.stop();E=null}}return}
 idleT=0;
 if(!E){try{const c=ac();E=make(c,typeof MG!='undefined'&&MG&&MG.connect?MG:c.destination);E.vg.gain.value=0}catch(e){E=null;return}}
 E.set(u,th,.2,E.vg.context.currentTime)}
window.FW_ENGINE={make,state:()=>E?{rpm:Math.round(E.rpm),gear:E.gear+1,u:E.u}:null,tick};
try{timer=setInterval(tick,60)}catch(e){}
})();
