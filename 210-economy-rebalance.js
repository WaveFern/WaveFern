/* WaveFern listener pacing (v4): a game day is ~5 real minutes (12 days per hour of play).
   Target path (hours of play): 1K 0.5h, 2K 1h, 10K 3h, 100K 7.5h, 1M 12h, 10M 17h, 100M 22.5h, 1B 28h, 4B 35h, 8B 40h.
   Daily growth follows the rate of that path at the player's current listeners, so a player who skips releases falls behind.
   Every player gets their own pace (+-10%), a different day-1 number (54 to 67) and noisy nights; sometimes (about 6%) a slow patch
   of 2 to 5 days starts. Monthly listeners = streams of the last 31 days / a random divisor (4 to 9), so each night's streams are set
   to match the listeners: songs, summary, earnings and the stats all agree. Money follows the streams.
   Energy: walking drains energy, slowly less with each level of the Energy pack in the gear shop. ?noeco skips this file. */
(()=>{
if(/[?&]noeco/.test(location.search))return;
/* income per stream is scaled by how many listeners you have, so cash in hand follows: ~$300 at 1K, $3K at 10K, $200K at 1M, $25M at 1B, $100M at 8B */
/* v55.13.0: the first days pay more (EARLY below), so the opening loop is not starved of cash */
const MFP=[[1e3,.12],[1e4,.46],[1e5,.42],[1e6,.4],[1e7,.17],[1e8,.08],[1e9,.024],[4e9,.011],[8e9,.0095]];
const MF=L=>{if(L<=MFP[0][0])return MFP[0][1]*Math.max(.5,Math.min(1,L/1e3+.3));for(let i=1;i<MFP.length;i++)if(L<MFP[i][0]){const a=MFP[i-1],b=MFP[i],t=Math.log(L/a[0])/Math.log(b[0]/a[0]);return Math.exp(Math.log(a[1])+t*(Math.log(b[1])-Math.log(a[1])))}return MFP[MFP.length-1][1]};
/* EARLY: money per stream is multiplied by up to x5 for a brand-new artist, fading out (log scale) to x1 at 30K listeners.
   It only touches the first days: at 10 days a player earned about $14 in total, now about $150 (a first gear upgrade is within reach). */
const EARLY=L=>1+4*Math.max(0,Math.min(1,1-Math.log10(Math.max(L,1e3)/1e3)/1.48));
/* LATE: from day 30 the industry pushes back. P ramps 0 -> 1 between day 30 and day 210. It slows growth by up to 25%, adds an upkeep cut
   on streaming income (management, touring and label costs, up to 45%), kills idle growth and makes a player who stops releasing
   lose listeners every night. There is no wall at 50M: progress keeps going, slower than before, so the road to 4B stays the real end game. */
const LATE0=30,LATE1=210;
const press=d=>Math.max(0,Math.min(1,((+d||0)-LATE0)/(LATE1-LATE0)));
const upkeep=d=>1-.45*press(d);
window.__ecoPress=press;window.__ecoMF=MF;
const PAY=.04,ADD=60,IDLE=.3,CAPX=1.15,FIX=1.065;
const PATH=[[100,1],[1e3,5],[2e3,9],[1e4,30],[1e5,90],[1e6,144],[1e7,204],[1e8,270],[1e9,336],[4e9,420],[8e9,480]];
const RT=PATH.slice(1).map((p,i)=>[PATH[i][0],p[0],Math.log(p[0]/PATH[i][0])/(p[1]-PATH[i][1])]);
const rate=L=>{for(const s of RT)if(L<s[1])return s[2];return RT[RT.length-1][2]*.5};
const gauss=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return (u-3)/Math.sqrt(.5)};
function step(L0,rel,st,day){const P=press(day);let m;if(st.slow>0){st.slow--;m=.2;if(!st.slow)st.catch=2}else if(Math.random()<.06){st.slow=1+Math.floor(Math.random()*4);m=.2}else{m=Math.max(.5,Math.min(1.6,Math.exp(gauss()*.2)));if(st.catch>0){st.catch--;m*=1.4}}
 const g=rate(L0)*m*(st.p||1)*(1-.25*P),idle=rel?1:IDLE*(1-P);let tgt=Math.floor(L0*Math.exp(g*FIX*idle)+ADD*(rel?1:.2)*(1-P));
 if(!rel&&P>0&&L0>1e3){tgt=Math.min(tgt,Math.floor(L0*(1-.012*P*(.5+Math.random()))));st.dec=1}else st.dec=0;
 const cap=Math.floor(L0*Math.exp(g*FIX*CAPX)+ADD*1.5);return{tgt,cap}}
/* v56 quality drive: song quality (avg of your last 5 songs) scales both streams per listener (QS) and growth speed (QG), at ANY listener count.
   Neutral by design: at the quality a typical player has at that stage (QEXP) both are x1, so the pacing and income tables are unchanged.
   Far above it (even 1 listener with q 500) streams per listener go up to x4 and growth up to x2.5; far below, down to x0.6 and x0.7. */
const QEXP=L=>35+10*Math.log10(Math.max(L,1e3)/1e3),QCL=(x,a,b)=>Math.max(a,Math.min(b,x));
function qdrive(L){let q=0;try{const a=(S.songs||[]).slice(-5).map(x=>+x.q||0);q=a.length?a.reduce((x,y)=>x+y,0)/a.length:0}catch(e){}
 if(!(q>0))return{qs:1,qg:1,q:0};const r=q/QEXP(L);return{qs:QCL(Math.pow(r,.8),.6,4),qg:QCL(Math.pow(r,.6),.7,2.5),q}}
window.__ecoQ=qdrive;
window.__ecoStep=step;/* a festival day counts like a release day: no idle slump when nothing was released that day */
/* the official listener count only changes at night: catalogue boosts, gifts and stream bursts during the day cannot inflate it */
setInterval(()=>{try{if(typeof S=='object'&&S&&S.eco&&S.eco.L!=null&&!S.cheat){const m=Math.floor(S.eco.L*1.02+30);if(S.listeners>m)S.listeners=m}}catch(e){}},1000);
const w0=wakeUp;wakeUp=function(){let L0=0;try{L0=+S.listeners||0;if(S.eco&&S.eco.L!=null)L0=S.eco.L;else if((S.day||1)<=1)L0=0}catch(e){}
 const r0=w0.apply(this,arguments);
 try{if(S.cheat)return r0;
  S.eco=S.eco||{slow:0,catch:0};if(!S.eco.p)S.eco.p=.9+Math.random()*.2;
  if(!(S.mlDiv>=4)){S.mlDiv=4+Math.floor(Math.random()*6)}
  const fd=(()=>{try{return FEST.adm===S.day-1||festPhaseOf(S.day-1)=='fest'}catch(e){return false}})(),rel=fd||(S.songs||[]).some(s=>s.day==S.day-1),T=step(L0,rel,S.eco,S.day),QD=S.cheat?{qs:1,qg:1}:qdrive(L0);let tgt=T.tgt,cap=T.cap;
  /* quality speeds up or slows down the night's growth (neutral at the typical quality for this stage) */if(L0>=1&&QD.qg!==1){const kq=tgt>=L0?QD.qg:1/QD.qg;tgt=Math.floor(L0+(tgt-L0)*kq);cap=Math.floor(L0+(cap-L0)*QD.qg)}
  /* festival boost: +3% on the night after a festival day */if(fd&&L0>=1){tgt=Math.ceil(tgt*1.03);cap=Math.ceil(cap*1.03);S.eco.fb=1}else S.eco.fb=0;
  if(L0<1){tgt=cap=Math.round((54+Math.floor(Math.random()*14))*QD.qg)}
  const Ln=+S.listeners||0,Lf=S.eco.dec?Math.max(1,Math.min(cap,tgt)):Math.min(cap,Math.max(Ln,tgt)),h=S.hist&&S.hist[S.hist.length-1],md=S.mlDiv*QD.qs;S.eco.qs=+QD.qs.toFixed(2);
  /* streams of the last 31 days must add up to listeners x divisor: set last night's streams to fill the gap */
  if(h&&h.d===S.day-1&&!h.cp){h.cp=1;
   const prev=S.hist.slice(-31,-1).reduce((a,x)=>a+(x.st||0),0),want=Math.max(Lf*md-prev,Lf*md/62),tot=Math.round(want);
   const songs=(S.songs||[]).filter(s=>s.pd===S.day-1),nat=songs.reduce((a,s)=>a+(s.today||0),0);
   if(nat>0){const k=tot/nat,mean=tot/songs.length;/* v55.31: part of the night's streams is shared evenly so weak songs keep earning (the total is unchanged). v55.42: 60% shared (was 35%) and songs at 0 streams that night (stream cap reached) are included, so a 30k-listener artist's weakest song gets about 0.6 x the average song's streams, not ~200 total */songs.forEach(s=>{const t0=s.today||0,dl=Math.round(t0*k*.4+mean*.6-t0);s.today=t0+dl;s.streams=(s.streams||0)+dl;const e=(s.dh||[]).find(x=>x[0]===S.day-1);if(e)e[1]=Math.round(s.today);else if(Array.isArray(s.dh)&&dl>0)s.dh.push([S.day-1,Math.round(s.today)])})}
   const dS=tot-(h.st||0),e1=+(tot*PAY*MF(Lf)*EARLY(Lf)*upkeep(S.day)).toFixed(2),dE=e1-(+h.e||0);
   S.streams=(S.streams||0)+dS;h.st=tot;h.e=e1;
   S.money=+Math.max(0,S.money+dE).toFixed(2);S.earn=+((S.earn||0)+dE).toFixed(2)}
  try{if(S.eco.fb){const bx=document.querySelector('#ui .box.modal'),cs=bx&&bx.querySelector('.cards');if(cs&&!bx.querySelector('.fwfb')){const p=document.createElement('p');p.className='m fwfb';p.style.margin='6px 0';p.innerHTML='<b style="color:#ff6ad5">Festival boost:</b> +3% monthly listeners from the festival.';cs.after(p)}}}catch(e){}
  S.listeners=Lf;S.eco.L=Lf;S.monthStreams=Math.round(Lf*md);
  if(Array.isArray(S.mlHist)){const m=S.mlHist[S.mlHist.length-1];if(m)m.ml=Lf}
  /* the morning summary was drawn before this adjustment: redraw its three numbers with the final figures */
  try{const cs=document.querySelectorAll('#ui .box .cards .card');if(cs.length>=3&&h&&h.d===S.day-1&&/Streams/.test(cs[0].textContent)&&/Monthly listeners/.test(cs[2].textContent)){
   /* the base screen's "before" is the day-before-yesterday entry, and its count-up animation would overwrite these numbers: use the real official figure and detach the animated nodes */
   const fresh=n=>{if(!n)return n;const c=n.cloneNode(false);n.replaceWith(c);return c},cu=typeof countUp=='function'?countUp:null,
    b0=fresh(cs[0].querySelector('b')),b1=fresh(cs[1].querySelector('b')),b2=fresh(cs[2].querySelector('b')),sm=cs[2].querySelector('small'),ov=L0;
   if(b0){b0.textContent='+'+(h.st||0).toLocaleString();if(cu&&h.st>0)cu(b0,0,h.st,1100,v=>'+'+Math.round(v).toLocaleString())}
   if(b1){b1.textContent=$$(h.e||0);if(cu&&h.e>0)cu(b1,0,h.e,1100,v=>$$(v))}
   if(b2){b2.textContent=ov.toLocaleString()+' → '+Lf.toLocaleString();if(cu&&Lf>ov)cu(b2,ov,Lf,1100,v=>ov.toLocaleString()+' → '+Math.round(v).toLocaleString())}
   if(sm)sm.textContent=Lf>ov?'+'+(Lf-ov).toLocaleString():Lf<ov?'-'+(ov-Lf).toLocaleString():'no change'}}catch(e){}
 }catch(e){console.error('economy pacing',e)}
 return r0};

/* ---- big purchases need listeners as well as cash ---- */
const GATE={car:[1e3,1e4,6e4,4e5,2e6],home:[3e4,4e5,5e6],guard:[1e5,1e6,1e7],garage:[5e3]};
const fm=n=>n>=1e9?n/1e9+'B':n>=1e6?n/1e6+'M':n>=1e3?n/1e3+'K':n;
const gateNeed=(t,i)=>{const g=GATE[t];return g&&g[t=='guard'?(S.guards||0):t=='garage'?0:i]||0};
if(typeof buyX=='function'){const b0=buyX;buyX=function(t,i){try{const need=gateNeed(t,i);if(need&&(+S.listeners||0)<need&&!S.cheat){snd('err');return say('Unlocks at '+fm(need)+' monthly listeners.')}}catch(e){}return b0.apply(this,arguments)}}
/* the same listener requirement is shown next to every Book button that buys a gated item, and the button stays off until it is met */
for(const k of ['cars','prop','guard']){const p0=PA[k];if(typeof p0!='function')continue;PA[k]=function(){const h=p0.apply(this,arguments);if(typeof h!='string')return h;
 try{return h.replace(/<button class=go([^>]*?)onclick="book\('(car|home|garage|guard)',(\d+)\)">([^<]*)<\/button>/g,(m,a,t,i,txt)=>{const need=gateNeed(t,+i);if(!need)return m;const ok=S.cheat||(+S.listeners||0)>=need,a2=ok||/disabled/.test(a)?a:' disabled'+a;
  return'<button class=go'+a2+'onclick="book(\''+t+'\','+i+')">'+txt+'</button><small class=m style="display:block;margin-top:4px;'+(ok?'':'color:#e07a7a')+'">Needs '+fm(need)+' monthly listeners</small>'})}catch(e){return h}}}
/* ---- clothes and furniture follow the money curve: clothes x3, furniture x2.5 (each item scaled once) ---- */
const seen=new WeakSet();
const scalePrices=()=>{try{[[typeof GM!='undefined'&&GM,3],[typeof CLM!='undefined'&&CLM,3],[typeof F!='undefined'&&F,2.5]].forEach(([m,k])=>{if(!m)return;Object.values(m).forEach(x=>{if(x&&typeof x=='object'&&typeof x.p=='number'&&x.p>0&&!seen.has(x)){seen.add(x);x.p=Math.round(x.p*k)}})})}catch(e){console.error('price scale',e)}};
scalePrices();setTimeout(scalePrices,3000);
/* ---- energy: walking drains it; the Energy pack in the gear shop slows the drain (capacity x1 to x4) ---- */
let said=-1;
/* tuning (energy per real second). A song costs 15 over roughly 40 s of play (~.37/s), so sprinting is about 1.4x a song's rate and walking well under it; sprint is always ~3x walk.
   Standing still drains nothing. The Energy pack divides both. */
const MOVE_DRAIN={walk:.16,sprint:.5};/* v56.0.x: was walk .08 / sprint .22. One full bar = ~10 min walking or ~3.3 min sprinting (Energy pack divides it). */
let lx=null,lz=null,lt=0;
setInterval(()=>{try{
 const now=performance.now(),el=Math.min(1,(now-lt)/1000);lt=now;
 if(typeof S!='object'||!S||!S.artist||S.cheat||typeof P=='undefined'||mode!='play'||PAUSED){lx=null;return}
 if(typeof TT!='undefined'&&TT&&TT.on){lx=null;return}
 const moved=lx!==null&&Math.hypot(P.x-lx,P.z-lz)>.01;lx=P.x;lz=P.z;
 if(!moved||el<=0||!isFinite(S.energy))return;
 const lv=Math.min(5,(S.gear&&S.gear.stamina)||0),cap=1+.6*lv,sprint=(P.sv||0)>4.9;
 S.energy=Math.max(0,(+S.energy||0)-(sprint?MOVE_DRAIN.sprint:MOVE_DRAIN.walk)*el/cap);
 if(S.energy<=0&&said!==S.day){said=S.day;say('Out of energy! Eat something, or sleep, and look at the Energy pack in the gear shop.')}
}catch(e){}},200);
})();
