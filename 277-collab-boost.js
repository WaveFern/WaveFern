/* ---------- v56.0.x: collab with a bigger artist = a moderate stream boost ----------
   A feature with someone whose monthly listeners are above yours multiplies that day's streams by 1 + min(0.6, 0.45 x log10(theirs / yours)):
   5x your size is about +31%, 10x about +45%, 21x or more is capped at +60%. It shrinks on its own as you grow (it uses your listeners today),
   and it stacks on the existing fan streams and collab multiplier. Same size or smaller: no change. Nothing is saved. Wraps planOf (last wrapper). */
(function(){
if(typeof planOf!='function'||typeof artLis!='function')return;
const p=planOf;planOf=function(s){
 if(!s||!s.ft||s.pd===S.day)return p.apply(this,arguments);
 const r=p.apply(this,arguments);
 try{const AL=artLis(s),L=Math.max(S.listeners||0,1);
  if(AL>L*1.5&&s.pv>0){const k=1+Math.min(.6,.45*Math.log10(AL/L));s.pv=Math.round(s.pv*k);return s.pv}}catch(e){console.error('collab boost',e)}
 return r}
})();
