/* ===== v57: festival passport (285-festival-passport.js, test hook window.FW_FPASS) =====
   A small thing to do on festival days: each of the four stages has a banner pole in front of it (282-festival-flags.js); press E there
   to stamp your passport. All four stamps in one festival day pays a prize. Saved as S.fp={d:festival day, s:[stage numbers], p:1 once paid}
   (null on old saves; a stamp book from an earlier festival day is replaced). Interactions come from a dynInt wrapper like 70b's. */
(function(){
'use strict';
if(typeof dynInt!=='function'||typeof FSTG==='undefined'||typeof festPhase!=='function')return;
const PRIZE=150,FP=window.FW_FPASS={prize:PRIZE};
const book=()=>{if(!S.fp||S.fp.d!==S.day)S.fp={d:S.day,s:[],p:0};return S.fp};
function stamp(s){const b=book();
 if(b.s.includes(s.n)){say('Already stamped at '+s.name+'. '+b.s.length+' of 4 stamps.');return}
 b.s.push(s.n);try{snd(b.s.length==4?'chime':'pop')}catch(e){}
 if(b.s.length==4&&!b.p){b.p=1;S.money=+(S.money+PRIZE).toFixed(2);try{S.earn+=PRIZE}catch(e){}say('Passport full! The festival crew gives you $'+PRIZE+' for visiting all four stages.')}
 else say('Stamped at '+s.name+'. '+b.s.length+' of 4 stamps.'+(b.s.length==1?' Visit every stage to fill your passport.':''))}
const d0=dynInt;dynInt=function(){const a=d0();try{
 if(festPhase()=='fest'&&typeof IN!=='undefined'&&!IN&&!HIN){const b=S.fp&&S.fp.d===S.day?S.fp:null;
  FSTG.forEach(s=>{const x=s.x0-1.3,z=s.zf+.7;if(Math.abs(P.x-x)<30&&Math.abs(P.z-z)<30)a.push({x,z:z+1.2,r:2.2,l:b&&b.s.includes(s.n)?'Passport stamped at '+s.name:'Stamp your passport at '+s.name,a:()=>stamp(s)})})}
 }catch(e){}return a};
FP.book=book;
})();
