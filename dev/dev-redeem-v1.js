/* WaveFern dev: redeem code "Disbimpcustomcar2911" (live since v56.0.66; loads right after dev-disbimp-car-v1).
   Type it in Settings > Save > Redeem code (not the save-code box). It gives the Disbimp car and works for ONE player, ever:
   the first signed-in player creates the Firestore document redeem/disbimpcustomcar2911 = {uid,t}; the rules (firebase-rules/v56.0.59)
   allow create only and never update or delete, so every later player is refused. The same player typing it again gets the car back
   if it is missing from their save. Needs a signed-in cloud account (Google, or verified email). */
(function(){
if(typeof stBody!='function')return;
const KEY='disbimpcustomcar2911';
/* one entry for the Settings > Save "Redeem code" box (the code no longer works in the save-code Load box) */
function run(c){c=String(c==null?'':c).trim().toLowerCase();
 if(!c){snd('err');return say('Type a code first.')}
 if(c!==KEY){snd('err');return say('That code is not valid.')}
 try{redeem()}catch(e){console.error('redeem',e);snd('err');say('That did not work.')}}
/* Settings > Save: Redeem code box (calls run) */
if(typeof stBody=='function'){const b0=stBody;
 stBody=function(){const h=b0.apply(this,arguments);if(STAB!='save')return h;
  return h+'<h3 style="margin-top:12px">Redeem code</h3><p class=m><small>Got a gift code? Type it here. Each code works once, for one account.</small></p><div class=row2><input id=rc type=text autocomplete=off autocapitalize=off spellcheck=false placeholder="Enter code" style="flex:1;min-width:0" onkeydown="event.stopPropagation();if(event.key==\'Enter\')FW_REDEEM.run(this.value)"><button class=go onclick="FW_REDEEM.run($(\'rc\').value)">Redeem</button></div>'}}
function give(){const I=window.FW_DISBIMP&&FW_DISBIMP.i;if(I==null)return false;
 if(!Array.isArray(S.cars))S.cars=[];if(!S.cars.includes(I))S.cars.push(I);S.garage=1;S.disb=1;
 try{parkCars()}catch(e){}try{autoSave()}catch(e){}try{csPush(1)}catch(e){}return true}
function redeem(){
 if(typeof mode=='undefined'||(mode!='play'&&!(mode=='menu'&&(SP=='play'||SP=='pause')))){snd('err');return say('Start or continue a career first, then enter the code.')}
 if(typeof FBU=='undefined'||!FBU||typeof FBF=='undefined'||!FBF||typeof FBD=='undefined'||!FBD){snd('err');return say('Sign in to your WaveFern account first. The code works once, for one account.')}
 const ref=FBF.doc(FBD,'redeem',KEY),uid=FBU.uid;
 FBF.setDoc(ref,{uid,t:Date.now()}).then(()=>{if(give()){snd('chime');say('Code accepted! The Disbimp is in your garage.')}else say('Code accepted, but the Disbimp is not available in this build.')},
  ()=>FBF.getDoc(ref).then(d=>{
   if(d.exists()&&d.data().uid===uid){if(give()){snd('chime');say('This code is yours: the Disbimp is back in your garage.')}}
   else{snd('err');say('That code has already been used.')}}).catch(()=>{snd('err');say('Could not check the code. Try again.')}))}
/* HEAL (v56.0.124): the Disbimp used to be car 6. When Santa's Lodge went live on 1 Dec its two cars were appended before it, so it became
   car 8 and every save that redeemed it before then holds 6 (now the Sprocket Rocket) and shows the Disbimp as not owned/locked.
   A save that holds the old index 6 and no Disbimp is checked once against the redeem document: if this account is the holder, the Disbimp is
   given back (S.disb=1 stops any further check). Nobody else is touched. A spare 6 stays (it may be a real Lodge prize). */
const LEG=(window.FW_DISBIMP&&FW_DISBIMP.i||0)-CARS.filter(c=>c.lodge).length,no={};let busy=0;
function heal(){try{const I=window.FW_DISBIMP&&FW_DISBIMP.i;
 if(busy||I==null||LEG===I||typeof S!='object'||!S||typeof mode=='undefined'||mode!='play'||!Array.isArray(S.cars))return;
 if(S.cars.includes(I)){if(!S.disb)S.disb=1;return}
 if(S.disb||!S.cars.includes(LEG)||typeof FBU=='undefined'||!FBU||typeof FBF=='undefined'||!FBF||typeof FBD=='undefined'||!FBD||no[FBU.uid])return;
 const uid=FBU.uid;busy=1;
 FBF.getDoc(FBF.doc(FBD,'redeem',KEY)).then(d=>{busy=0;if(!(d.exists()&&d.data().uid===uid)){no[uid]=1;return}
  if(FBU&&FBU.uid===uid&&S.cars.includes(LEG)&&!S.cars.includes(I)){
   const cc=S.carCust;if(cc&&typeof cc=='object'&&cc[LEG]&&!cc[I]){cc[I]=cc[LEG];delete cc[LEG]}
   if(give())say('Your Disbimp is back in your garage.')}},()=>{busy=0;no[uid]=1}).catch(()=>{busy=0})}catch(e){busy=0}}
setInterval(heal,4000);
window.FW_REDEEM={key:KEY,give,run,heal,LEG};
})();
