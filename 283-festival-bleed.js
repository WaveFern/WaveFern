/* ===== v57: each festival stage has its own sound that you hear as you walk past (283-festival-bleed.js, hook window.FW_FBLEED) =====
   While the festival is on and you are outside (walking or driving, not in your own set) every stage plays a quiet synthesised backing
   loop, as heard from the field. It gets louder and clearer as you get close and muffled (low-pass) when you are far away, so walking
   the concourse moves you through four soundscapes. Different tempo, key and instruments per stage so they never line up:
     Fresh Fern Tent  96 bpm  plucked bass + shaker, A minor (village fete)
     The Pit         124 bpm  four-on-the-floor kick, offbeat hat, saw bass (club)
     Riverside        84 bpm  slow kick, soft snare, round sine bass, two-note pad (water)
     Main Stage      110 bpm  big kick, clap on 2 and 4, power-chord stabs (stadium)
   Cheap: only stages within 120 m run; one scheduler tick every 90 ms looks 0.25 s ahead; all voices share one noise buffer.
   Follows the Effects slider (via MG like the engine sound) and the Ambience slider; silent when paused, muted or the tab is hidden. */
(function(){
'use strict';
if(typeof FSTG==='undefined'||typeof festPhase!=='function')return;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mtof=m=>440*Math.pow(2,(m-69)/12);
const FB=window.FW_FBLEED={on:0,near:null,v:[]};
let C=null,out=null,nb=null;
const SONGS={
 4:{bpm:96,bass:[45,45,52,45,43,43,50,43],kind:'pluck'},
 3:{bpm:124,bass:[40,40,43,40,38,38,45,43],kind:'club'},
 2:{bpm:84,bass:[48,48,43,43,45,45,41,41],kind:'soft',pad:[[60,64],[55,59],[57,60],[53,57]]},
 1:{bpm:110,bass:[41,41,48,41,43,43,50,43],kind:'big',pad:[[53,60],[55,62],[48,55],[50,57]]}};
function noise(c){const n=c.sampleRate|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b}
function ctxOk(){try{if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return false;C=ac();if(!out){out=C.createGain();out.gain.value=1;out.connect(typeof MG!='undefined'&&MG&&MG.connect?MG:C.destination);nb=noise(C)}return true}catch(e){return false}}
function voice(s){
 const g=C.createGain(),lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=400;g.gain.value=0;lp.connect(g);g.connect(out);
 return{s,g,lp,step:0,next:0,song:SONGS[s.n]}}
const env=(g,t,a,d,v)=>{g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+a);g.exponentialRampToValueAtTime(.0008,t+a+d)};
function tone(V,t,type,f,dur,v,det){const o=C.createOscillator(),e=C.createGain();o.type=type;o.frequency.value=f;if(det)o.detune.value=det;o.connect(e);e.connect(V.lp);env(e.gain,t,.01,dur,v);o.start(t);o.stop(t+dur+.05)}
function kick(V,t,v){const o=C.createOscillator(),e=C.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);o.connect(e);e.connect(V.lp);env(e.gain,t,.004,.26,v);o.start(t);o.stop(t+.3)}
function hit(V,t,hz,q,dur,v){const s=C.createBufferSource(),f=C.createBiquadFilter(),e=C.createGain();s.buffer=nb;s.loopStart=Math.random();f.type='bandpass';f.frequency.value=hz;f.Q.value=q;s.connect(f);f.connect(e);e.connect(V.lp);env(e.gain,t,.003,dur,v);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
/* one 16th-note step of the stage's loop; bar = 16 steps, bass line changes every bar (8 bars) */
function play(V,st,t){
 const so=V.song,bar=(st>>4)&7,k=st&15,b=so.bass[bar],f=mtof(b);
 if(so.kind=='pluck'){if(k==0||k==6||k==10)tone(V,t,'triangle',f,.4,.5);if(k%4==2)hit(V,t,7000,1.5,.06,.12);if(k==0||k==8)kick(V,t,.35);if(k==4||k==12)hit(V,t,1800,.8,.09,.1)}
 else if(so.kind=='club'){if(k%4==0)kick(V,t,.7);if(k%4==2)hit(V,t,8500,2,.05,.16);tone(V,t,'sawtooth',f,.13,.22);if(k==4||k==12)hit(V,t,1500,.9,.12,.2)}
 else if(so.kind=='soft'){if(k==0||k==10)kick(V,t,.5);if(k==4||k==12)hit(V,t,2400,.6,.16,.14);if(k==0||k==3||k==8||k==11)tone(V,t,'sine',f,.45,.6);if(k%2==1)hit(V,t,9000,2,.03,.05);
  if(k==0){const p=so.pad[bar>>1&3];p.forEach(m=>tone(V,t,'sine',mtof(m),3.2,.12,6))}}
 else{if(k==0||k==6||k==8||k==14)kick(V,t,.8);if(k==4||k==12){hit(V,t,1700,.7,.18,.28);hit(V,t,900,.7,.1,.12)}if(k%2==0)hit(V,t,9000,2,.04,.07);
  if(k==0||k==3||k==8||k==11){const p=so.pad[bar>>1&3];tone(V,t,'sawtooth',f*2,.3,.14);p.forEach(m=>tone(V,t,'sawtooth',mtof(m),.3,.07,-8))}tone(V,t,'sine',f,.3,.5)}}
function active(){try{return festPhase()=='fest'&&(mode=='play'||mode=='drive')&&!PAUSED&&!IN&&!HIN&&!FEST.view&&!document.hidden&&typeof FX=='number'&&FX>0&&typeof MU!='undefined'&&MU&&MU.on&&P.z<INTERIOR_Z}catch(e){return false}}
function tick(){
 const on=active();
 if(!on&&!FB.on)return;
 if(on&&!C&&!ctxOk())return;
 if(!C)return;
 const t=C.currentTime,amb=typeof OPT=='object'&&OPT.amb!=null?OPT.amb:1;let best=null,bd=1e9;
 FSTG.forEach(s=>{
  const d=on?Math.hypot(clamp(P.x,s.x0,s.x1)-P.x,clamp(P.z,s.zb,s.zf+6)-P.z):1e9;
  let V=FB.v.find(q=>q.s===s);
  const near=on&&d<120;
  if(near&&!V){V=voice(s);FB.v.push(V);V.next=t+.05}
  if(!V)return;
  /* level: strong within ~15 m of the stage, soft by ~60 m; the filter opens as you get closer */
  const lv=near?clamp(1.15/(1+Math.pow(d/26,2)),0,1)*(.07+.05*(4-s.n)/3)*amb:0;
  V.g.gain.setTargetAtTime(lv,t,.5);V.lp.frequency.setTargetAtTime(220+4200*Math.exp(-d/34),t,.4);
  if(near&&d<bd){bd=d;best=s}
  if(!near&&V.g.gain.value<.002&&lv==0){V.g.disconnect();V.lp.disconnect();FB.v.splice(FB.v.indexOf(V),1);return}
  if(near){const dur=60/V.song.bpm/4;if(V.next<t-.5)V.next=t+.05;let n=0;while(V.next<t+.25&&n++<8){play(V,V.step++,V.next);V.next+=dur}}});
 FB.on=FB.v.length>0;FB.near=best?best.n:null}
try{setInterval(tick,90)}catch(e){}
})();
