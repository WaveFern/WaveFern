/* v49.69.0: the cloud half of the save vault (see 12-save-vault.js). Loads right after 86-google-signin.js. */
/* Firebase project move: runs now, before the game reads its career */
(function(){try{if(FW_TRL)return;const cur=(typeof FB_CFG!='undefined'&&FB_CFG.projectId)||'',old=localStorage.getItem(VT_PROJ);
 if(!cur)return;if(old===null){localStorage.setItem(VT_PROJ,cur);return}if(old===cur)return;
 vtTouch();
 /* the project changed: old account ids mean nothing on the new one. Copy the best careers into the empty guest slots so the player still has them */
 if(!FW_ACCT){const all=vtAll().filter(c=>c.scope!='guest');let moved=0;
  for(let n=1;n<=SLOTS;n++){if(localStorage.getItem('fw_save_'+n))continue;const seen=new Set(vtAll().filter(c=>c.scope=='guest').map(c=>c.artist));
   const b=all.find(c=>!seen.has(c.artist));if(!b)break;localStorage.setItem('fw_save_'+n,b.code);all.splice(all.indexOf(b),1);moved++}
  /* anything left over is kept as a recoverable backup */
  all.forEach(c=>bakKeep(c.code,'Career from an account on this device'));
  if(moved){localStorage.setItem('fw_fbmig','1');sessionStorage.setItem('fw_msg','WaveFern moved to a new cloud. Your career was kept on this device. Sign in with Google to put it back in the cloud.')}}
 localStorage.setItem(VT_PROJ,cur)}catch(e){console.warn('vault project move',e)}})();

/* the first Google sign-in after a move uploads the career from this device without asking */
{const a0=csAsk;csAsk=function(){let g=null;try{g=localStorage.getItem('fw_fbmig')=='1'?csGuestCode():null}catch(e){}
 if(g){try{localStorage.removeItem('fw_fbmig')}catch(e){}return csPick(1)}return a0.apply(this,arguments)}}
/* take the best career on this device when this account has none, not only a guest one */
{const g0=csGuestCode;csGuestCode=function(){return g0.apply(this,arguments)||(()=>{const b=vtAll().find(c=>c.scope!=FW_ACCT);return b?b.code:null})()}}
/* a cloud save that is empty or cannot be read is never loaded: this device keeps its career and uploads it instead */
{const l0=csLoad;csLoad=function(c){vtTouch();if(!c||!c.code||typeof c.code!='string'||!vtOK(c.code)){
  if(FBU){CLD.ok=1;csSetMark(c&&c.t||0);fbRedraw();setTimeout(()=>csPush(1),50)}return}
 return l0.apply(this,arguments)}}
{const p0=csPush;csPush=function(){vtTouch();return p0.apply(this,arguments)}}

/* the cloud copy: an old one is archived on this device and left alone until the new career is saved over it */
{const l0=csLoad;csLoad=function(c){if(c&&typeof c.code=='string'&&rsOn()&&rsIsOld(c.code)){
  rsArchive(c.code,FW_ACCT||'guest',0,'Cloud save before the fresh start');
  if(typeof FBU!='undefined'&&FBU){CLD.ok=1;csSetMark(c.t||0);if(typeof fbRedraw=='function')fbRedraw();}
  return}return l0.apply(this,arguments)}}
/* a cloud save made by a newer version of the game (another device already updated) is neither loaded nor overwritten: this tab says so and stops syncing until it is refreshed */
{const l0=csLoad;csLoad=function(c){let nw=0;try{nw=c&&typeof c.code=='string'&&scNewer(scDecode(c.code))}catch(e){}
 if(nw){CLD.ok=0;CLD.err='Your cloud save is from a newer version of WaveFern. Refresh the page to update.';fbRedraw();return}
 return l0.apply(this,arguments)}}

/* ---------- delete my account (Settings > Save, signed-in players) ----------
   Removes what this account has online: cloud save, public profile, username, leaderboard row, friends data, then the sign-in itself.
   Careers on this device are kept: they move to the signed-out slots (or Recovered backups when those are full).
   Rules from before 23 Dec 2026 do not let a player delete their save; then it is overwritten with an empty one instead.
   Not covered (only the admin can): a Founder list entry, gifts already sent, a claimed one-time code. The privacy page says so. */
async function acctDelete(){if(!FBU||!FBA||acctDelete.b)return;snd('click');
 if(!confirm('Delete your WaveFern account?\n\nThis removes your cloud save, public profile, username, leaderboard place and friends list, and signs you out. It cannot be undone.\n\nCareers saved on this device stay on this device.'))return;
 acctDelete.b=1;const u=FBU,uid=u.uid,F=FBF;let left=[];
 try{
  /* Firebase only deletes an account that signed in a moment ago, so confirm who it is BEFORE anything is removed */
  const pw=u.providerData.some(p=>p.providerId=='google.com')?null:prompt('Type your password to confirm:');if(pw==='')throw{code:'cancel'};
  if(pw===null&&!u.providerData.some(p=>p.providerId=='google.com'))throw{code:'cancel'};
  if(pw)await FBM.reauthenticateWithCredential(u,FBM.EmailAuthProvider.credential(u.email,pw));else await FBM.reauthenticateWithPopup(u,new FBM.GoogleAuthProvider());
  if(mode!='title'||TT.game)autoSave();
  CLD.ok=0;CLD.busy=1;wiping=true;/* from here nothing syncs back up */say('Deleting your account…');
  const no=n=>e=>{left.push(n);console.warn('[delete account] '+n,e&&e.code||e)};
  let h='';try{const p=await F.getDoc(F.doc(FBD,'profiles',uid));h=p.exists()&&p.data().h||''}catch(e){}
  await F.deleteDoc(F.doc(FBD,'saves',uid)).catch(()=>F.setDoc(F.doc(FBD,'saves',uid),{code:'FW4-deleted',day:0,artist:'',t:Date.now()})).catch(no('cloud save'));
  await F.deleteDoc(F.doc(FBD,'leaderboard',uid)).catch(no('leaderboard'));
  await F.deleteDoc(F.doc(FBD,'profiles',uid)).catch(no('profile'));
  if(h)await F.deleteDoc(F.doc(FBD,'usernames',h)).catch(no('username'));
  /* friends (Realtime Database) */
  try{const{R,db}=await Promise.race([FRX.rtdb(),new Promise((_,j)=>setTimeout(()=>j(new Error('no answer')),12000))]);FRX.FR.on=1;FRX.FR.h='';
   const val=p=>R.get(R.ref(db,p)).then(s=>s.val()).catch(()=>null),rm=(p,n)=>R.remove(R.ref(db,p)).catch(no(n)),keys=o=>Object.keys(o||{});
   const me=await val('f/p/'+uid);
   for(const f of keys(await val('f/l/'+uid))){await rm('f/l/'+f+'/'+uid,'friends');await rm('f/l/'+uid+'/'+f,'friends')}
   for(const k of ['q','i','k'])for(const f of keys(await val('f/'+k+'/'+uid)))await rm('f/'+k+'/'+uid+'/'+f,'friends');
   for(const f of keys(FRX.FR.sent))if(/^[A-Za-z0-9]{6,128}$/.test(f))await rm('f/q/'+f+'/'+uid,'friends');
   await rm('f/b/'+uid,'blocked list');await rm('f/p/'+uid,'presence');
   for(const n of new Set([h,me&&me.h].filter(Boolean)))if(await val('f/n/'+n)===uid)await rm('f/n/'+n,'username');
   await rm('f/s/'+uid,'friends');await rm('f/u/'+uid,'friends')}catch(e){no('friends')(e)}
  if(left.length){wiping=false;CLD.busy=0;acctDelete.b=0;snd('err');return say('Some of your data could not be deleted ('+[...new Set(left)].join(', ')+'). Your account is still there: try again, or email support@wavefern.com.')}
  await FBM.deleteUser(u);
  /* this device: keep the careers, forget the account */
  const pre='fw_u_'+uid+'_';let ok=true;for(let n=1;n<=SLOTS;n++){const c=localStorage.getItem(pre+'save_'+n);if(!c)continue;let done=false;
   for(let k=1;k<=SLOTS&&!done;k++)if(!localStorage.getItem('fw_save_'+k)){localStorage.setItem('fw_save_'+k,c);done=true}
   if(!done)done=bakKeep(c,'Career from your deleted account');if(done)localStorage.removeItem(pre+'save_'+n);else ok=false}
  if(ok)for(const k of Object.keys(localStorage))if(k.startsWith(pre)||k=='fw_pfp_'+uid)localStorage.removeItem(k);
  for(const k of ['fw_acct','fw_acctnm','fw_fbp','fw_prof_mock'])localStorage.removeItem(k);
  sessionStorage.setItem('fw_msg','Your account is deleted. Careers from this device are still here.');location.reload()
 }catch(e){const c=e&&e.code||'';wiping=false;CLD.busy=0;acctDelete.b=0;if(c=='cancel'||/popup-closed|cancelled-popup/.test(c))return say('Nothing was deleted.');
  snd('err');console.warn('[delete account]',c||e);say(/wrong-password|invalid-credential/.test(c)?'Wrong password. Nothing was deleted.':/user-mismatch/.test(c)?'That is a different account. Nothing was deleted.':'Could not delete the account ('+(c||'error')+'). Try again.')}}
{const b0=stBody;stBody=function(){const h=b0.apply(this,arguments);if(STAB!='save'||!FBU)return h;
 return h+'<div class=row2 style="margin-top:14px"><button onclick="acctDelete()" style="color:#ff9b9b">Delete account</button></div><p class=m><small>Removes your cloud save, profile, username, leaderboard place and friends list. Careers on this device stay.</small></p>'}}
