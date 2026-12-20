/* ===== v57: one lighting direction for the whole game (289-look.js, test hook window.FW_LOOK, ?nolook skips it) =====
   Direction: a winter model town under real light. Colour comes from the light, not from paint: warm sun on every lit face,
   cool blue in every shadow, so shapes read at a glance and every time of day has its own mood.
   - day: less flat fill (ambient down, tinted cool sky blue), stronger warm sun, so the shadow side of buildings, cars and people
     is clearly blue-grey and the lit side warm; snow stops reading as one white sheet
   - golden hour (from about 16:00): the sun goes amber and low, the fill goes lilac
   - dusk: deep orange sun into violet fill
   - night: a deep navy fill instead of the flat periwinkle, so the warm street lamps, windows and lights carry the scene
   Runs as the outermost renderer.render wrapper for the main camera only (rooms, previews, photo cameras untouched) and restores
   the lights right after the draw, like dev-graphics-v12 and dev-hd-v1 do. The canvas grade is set once (contrast and saturation). */
(function(){
'use strict';
if(/[?&]nolook/.test(location.search)||typeof renderer==='undefined'||typeof amb==='undefined'||typeof sun==='undefined')return;
const L=window.FW_LOOK={on:true,k:{}};
const C=h=>new THREE.Color(h);
/* key frames over the in-game clock S.t (0 = 06:00, 240 = 16:00, 300 = 20:00, 330+ = night) */
const KF=[
 {t:0,  aI:.66,aC:C('#9cb2de'),aM:.5,sI:1.0,sC:C('#ffdcae'),sM:.5},
 {t:60, aI:.62,aC:C('#98b0e0'),aM:.5,sI:1.02,sC:C('#ffe2b8'),sM:.45},
 {t:200,aI:.62,aC:C('#98b0e0'),aM:.5,sI:1.02,sC:C('#ffe2b8'),sM:.45},
 {t:255,aI:.7, aC:C('#a898d0'),aM:.5, sI:1.12,sC:C('#ffbe7a'),sM:.6},
 {t:295,aI:.86,aC:C('#8a78c0'),aM:.55,sI:1.2, sC:C('#ff8c50'),sM:.65},
 {t:330,aI:.8, aC:C('#33416e'),aM:.6, sI:.9,  sC:C('#7d8fc8'),sM:.5},
 {t:600,aI:.8, aC:C('#33416e'),aM:.6, sI:.9,  sC:C('#7d8fc8'),sM:.5}];
const A=new THREE.Color(),B=new THREE.Color(),SA=new THREE.Color(),SB=new THREE.Color(),ac0=new THREE.Color(),sc0=new THREE.Color();
function frame(t){let i=0;while(i<KF.length-2&&t>KF[i+1].t)i++;const a=KF[i],b=KF[i+1],k=Math.max(0,Math.min(1,(t-a.t)/Math.max(1,b.t-a.t))),m=(x,y)=>x+(y-x)*k;
 A.copy(a.aC).lerp(b.aC,k);SA.copy(a.sC).lerp(b.sC,k);return{aI:m(a.aI,b.aI),aM:m(a.aM,b.aM),sI:m(a.sI,b.sI),sM:m(a.sM,b.sM)}}
const r0=renderer.render.bind(renderer);
renderer.render=function(s,c){
 if(!L.on||s!==scene||c!==cam||typeof S!=='object'||!S)return r0(s,c);
 let st=0;try{if(!(typeof IN!=='undefined'&&IN)&&!(typeof DCITY!=='undefined'&&DCITY.room)&&!(typeof FEST!=='undefined'&&FEST.view)&&!(typeof mode!=='undefined'&&(mode==='dshow'||mode==='fest')))st=1}catch(e){}
 if(!st)return r0(s,c);
 const t=+S.t||0,f=frame(t);L.k=f;
 const a0=amb.intensity,s0=sun.intensity;ac0.copy(amb.color);sc0.copy(sun.color);
 amb.intensity=a0*f.aI;amb.color.lerp(A,f.aM);sun.intensity=s0*f.sI;sun.color.lerp(SA,f.sM);
 try{return r0(s,c)}finally{amb.intensity=a0;sun.intensity=s0;amb.color.copy(ac0);sun.color.copy(sc0)}};
/* canvas grade: a touch more contrast and colour than before (dev-graphics-v12 sets contrast 1.08 / saturate 1.05) */
function grade(){try{const cv=renderer.domElement;if(cv.style.filter&&!/contrast\(1\.13\)/.test(cv.style.filter))cv.style.filter='contrast(1.13) saturate(1.12) brightness(.99)'}catch(e){}}
setInterval(grade,1000);grade();
})();
