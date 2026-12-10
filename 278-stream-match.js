/* v56.0.244: song streams match monthly listeners.
   Before: the whole catalogue made about 12 x monthly listeners of streams over a career, so a 70k-listener artist's top song sat at ~25k and a
   400M one at ~50M (under one day of the listener's own streams). Real top songs are about 4-40 x the artist's monthly listeners.
   Now every song shows streams x S.sm, where S.sm is a display multiplier that moves toward  SM.K x monthly listeners / natural top song  (K=8:
   70k listeners -> top song ~560k, 5M -> ~40M, 400M -> ~3.2B). S.sm rises at most 25% a night and falls at most 5% a night, never below 1, and is off
   below SM.minL listeners. Old songs catch up: each night their total is lifted toward natural x S.sm by at most 25%, so saves converge in ~3 weeks.
   Nothing in the economy sees the extra: s.dx is the extra streams per song, S.sx their sum, s.dxt the part added today (taken off again at wake-up,
   before the real nightly maths runs, then re-added as permanent). Earnings, listeners, h.st, the viral formula and collab boosts all run on natural streams.
   The extra is also added to s.rc so songCap() is unchanged. h.sx is the displayed streams of a night (the summary shows it); h.st stays natural. */
(function(){
const SM={K:8,minL:1000,up:1.25,down:.95,max:200};window.FW_SM=SM;
let inWake=false;
const num=v=>isFinite(v)?+v:0;
function put(s,ex){if(!(ex>0))return 0;s.streams=num(s.streams)+ex;s.rc=num(s.rc)+ex;s.dx=num(s.dx)+ex;S.streams=num(S.streams)+ex;S.sx=num(S.sx)+ex;return ex}
function take(s,ex){ex=Math.min(ex,num(s.dx));if(!(ex>0))return;s.streams=Math.max(0,num(s.streams)-ex);s.rc=Math.max(0,num(s.rc)-ex);s.dx=num(s.dx)-ex;S.streams=Math.max(0,num(S.streams)-ex);S.sx=Math.max(0,num(S.sx)-ex)}
/* live: streams that trickle in during the day are shown multiplied */
{const a0=addSt;addSt=function(s,k){a0.apply(this,arguments);try{if(inWake||!(k>0)||!(S.sm>1))return;const ex=Math.round(k*(S.sm-1));if(ex>0){put(s,ex);s.today=num(s.today)+ex;s.dxt=num(s.dxt)+ex}}catch(e){}}}
/* label offers need real (natural) streams */
if(typeof lbElig=='function'){const o=lbElig;lbElig=function(l){const s0=S.streams;S.streams=Math.max(0,s0-num(S.sx));try{return o.apply(this,arguments)}finally{S.streams=s0}}}
{const w0=wakeUp;wakeUp=function(){
 let ok=false,hs=null;
 try{(S.songs||[]).forEach(s=>{const x=num(s.dxt);if(x>0){take(s,x);s.today=Math.max(0,num(s.today)-x)}s.dxt=0})}catch(e){}
 inWake=true;let r;try{r=w0.apply(this,arguments)}finally{inWake=false}
 try{if(S.cheat)return r;
  const L=+S.listeners||0,sm0=Math.max(1,+S.sm||1),d=S.day-1;let night=0;
  const songs=S.songs||[];
  songs.forEach(s=>{if(s.pd===d){const ex=put(s,Math.round(num(s.today)*(sm0-1)));if(ex){s.today=num(s.today)+ex;const e=(s.dh||[]).find(x=>x[0]===d);if(e)e[1]=Math.round(s.today)}}});
  let sm1=1;
  if(L>=SM.minL&&songs.length){let nt=1;songs.forEach(s=>{nt=Math.max(nt,num(s.streams)-num(s.dx))});
   const Mt=Math.max(1,Math.min(SM.max,SM.K*L/nt));
   sm1=Mt>sm0?Math.min(Mt,sm0*SM.up+.05):Math.max(Mt,1,sm0*SM.down)}
  S.sm=+sm1.toFixed(4);
  /* catch-up: lift every song toward natural x S.sm, at most 25% a night */
  songs.forEach(s=>{const nat=num(s.streams)-num(s.dx),want=Math.round(nat*S.sm),have=num(s.streams);if(want>have){const ex=put(s,Math.min(want-have,Math.ceil(have*(SM.up-1))));if(ex&&s.pd===d){s.today=num(s.today)+ex;const e=(s.dh||[]).find(x=>x[0]===d);if(e)e[1]=Math.round(s.today)}}});
  songs.forEach(s=>{if(s.pd===d)night+=num(s.today)});
  const h=(S.hist||[])[S.hist.length-1];if(h&&h.d===d){h.sx=Math.round(night);hs=h.sx}
  /* the morning summary's Streams card shows the displayed number */
  const cs=document.querySelectorAll('#ui .box .cards .card');
  if(hs!=null&&hs>0&&cs.length&&/^Streams/.test(cs[0].textContent)){const b=cs[0].querySelector('b');if(b){const c=b.cloneNode(false);b.replaceWith(c);c.textContent='+'+hs.toLocaleString();const cu=typeof window.countUp=='function'?window.countUp:null;if(cu)cu(c,0,hs,1100,v=>'+'+Math.round(v).toLocaleString())}}
 }catch(e){console.error('stream match',e)}
 return r}}
window.FW_STREAMMATCH={wake:()=>wakeUp(0)};
})();
