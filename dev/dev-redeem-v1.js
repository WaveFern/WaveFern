/* WaveFern dev: redeem code "Disbimpcustomcar2911" (held with the Disbimp, FW_DEV only; loads right after dev-disbimp-car-v1).
   Type it where a save code goes (title screen / Load). It gives the Disbimp car and works for ONE player, ever:
   the first signed-in player creates the Firestore document redeem/disbimpcustomcar2911 = {uid,t}; the rules (firebase-rules/v56.0.59)
   allow create only and never update or delete, so every later player is refused. The same player typing it again gets the car back
   if it is missing from their save. Needs a signed-in cloud account (Google, or verified email). */
(function(){
if(!window.FW_DEV||typeof loadCode!='function')return;
const KEY='disbimpcustomcar2911';
const l0=loadCode;
loadCode=function(c){
 if(String(c==null?'':c).trim().toLowerCase()!==KEY)return l0.apply(this,arguments);
 try{redeem()}catch(e){console.error('redeem',e);snd('err');say('That did not work.')}
};
function give(){const I=window.FW_DISBIMP&&FW_DISBIMP.i;if(I==null)return false;
 if(!Array.isArray(S.cars))S.cars=[];if(!S.cars.includes(I))S.cars.push(I);S.garage=1;
 try{parkCars()}catch(e){}try{autoSave()}catch(e){}try{csPush(1)}catch(e){}return true}
function redeem(){
 if(typeof mode=='undefined'||mode!='play'){snd('err');return say('Start or continue a career first, then enter the code.')}
 if(typeof FBU=='undefined'||!FBU||typeof FBF=='undefined'||!FBF||typeof FBD=='undefined'||!FBD){snd('err');return say('Sign in to your WaveFern account first. The code works once, for one account.')}
 const ref=FBF.doc(FBD,'redeem',KEY),uid=FBU.uid;
 FBF.setDoc(ref,{uid,t:Date.now()}).then(()=>{if(give()){snd('chime');say('Code accepted! The Disbimp is in your garage.')}else say('Code accepted, but the Disbimp is not available in this build.')},
  ()=>FBF.getDoc(ref).then(d=>{
   if(d.exists()&&d.data().uid===uid){if(give()){snd('chime');say('This code is yours: the Disbimp is back in your garage.')}}
   else{snd('err');say('That code has already been used.')}}).catch(()=>{snd('err');say('Could not check the code. Try again.')}))}
window.FW_REDEEM={key:KEY,give};
})();
