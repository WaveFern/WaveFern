/* ---------- v56: car stats ----------
   Every car in CARS shows the same three numbers wherever it is picked or shown (Cars shop, Tom's garage list and paint screen):
   TOP SPEED (the car's own mph from 63-car-speed), ACCEL (seconds from standstill to 20 mph, solved from the real drvV step:
   dv/dt = A(1-.45 v/max), A = 3+max*.35, so what you read is what you feel) and an overall RATING out of 100.
   Nothing is stored in CARS or in saves: it is all derived from CARS[i].mph, so cars added later (and event cars) get stats free. */
(function(){
if(typeof CARS=='undefined'||typeof carMax!='function'||typeof mphW!='function')return;
const T_MAX=150,A_BEST=.45,A_WORST=2.1,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function carStat(i){const m=carMax(i),mx=mphW(m),A=3+mx*.35,v=mphW(20),k=.45*v/mx;
 const t=k>=1?A_WORST:-(mx/(.45*A))*Math.log(1-k),top=clamp(m/T_MAX,0,1),acc=clamp((A_WORST-t)/(A_WORST-A_BEST),0,1);
 return{mph:m,t:t,top:top,acc:acc,rating:Math.round((top*.55+acc*.45)*100)}}
window.carStat=carStat;
{const st=document.createElement('style');st.textContent=`.cst{margin:8px 0 6px;font:10px/1 Silkscreen,ui-monospace,monospace;letter-spacing:1px;color:#8aa094;text-align:left}
.cst div{display:grid;grid-template-columns:66px 1fr 78px;align-items:center;gap:6px;margin:4px 0}
.cst i{display:block;height:8px;background:#1a211d;border:2px solid #000;position:relative}.cst i u{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#2fe68a,#f5c542 70%,#ff5a5a)}
.cst b{color:#e8f3ec;text-align:right;font:700 10px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:0;white-space:nowrap}.cst span{font:9px/1 Silkscreen,ui-monospace,monospace;letter-spacing:1px;white-space:nowrap}.cst em{font-style:normal;color:#e8f3ec}`;document.head.appendChild(st)}
window.carStatBars=function(i){if(!CARS[i])return'';const s=carStat(i),bar=f=>`<i><u style="width:${Math.max(4,Math.round(f*100))}%"></u></i>`;
 return`<div class=cst data-cs="${i}"><div><span>TOP SPEED</span>${bar(s.top)}<b>${s.mph} mph</b></div><div><span>ACCEL</span>${bar(s.acc)}<b>0-20 ${s.t.toFixed(1)}s</b></div><div><span>RATING</span>${bar(s.rating/100)}<b>${s.rating}/100</b></div></div>`};
/* Cars shop: put the bars under each car's description (after the Disbimp/event wrappers, so every card gets them once) */
if(typeof PA=='object'&&PA&&PA.cars){const p0=PA.cars;PA.cars=function(){const h=String(p0.apply(this,arguments));
 try{return h.replace(/(<div class="?card"? data-pv="c:(\d+)">(?:(?!<\/p>)[\s\S])*<\/p>)/g,(m,a,i)=>a+carStatBars(+i))}catch(e){console.warn('car stats',e);return h}}}
})();
