/* ---------- saves from the old address (v48.8.0) ----------
   The game moved from wavefern.github.io/WaveFern to wavefern.com, and browsers keep saves per address.
   The first time a browser opens wavefern.com, hop to wavefern.github.io/move.html (repo WaveFern.github.io),
   which reads the fw_ and wk_ keys still stored there and comes straight back with them in #fwmove=. Only career keys are taken from it.
   Keys this browser already has here are never overwritten. Runs before anything else reads a save. */
(function(){
 const H=location.hostname;if(H!=='wavefern.com'&&H!=='www.wavefern.com')return;
 let ls;try{ls=localStorage;ls.setItem('fw_moved_t','1');ls.removeItem('fw_moved_t')}catch(e){return}
 /* careers, their backups, labels and slot choice only. Never settings or choices: a crafted link could switch analytics on (fw_an, fw_an_seen), sign-in marks or anything else */
 const KEY=/^fw_(u_[A-Za-z0-9]{6,128}_)?(save|save_[12]|slot)$|^fw_bakw?_\d{1,2}$|^fw_legacy$/;
 const here=location.origin+location.pathname+location.search;
 const m=/^#fwmove=(.*)$/.exec(location.hash);
 if(m){
  const h=m[1];
  if(!/^[gj]\./.test(h)){history.replaceState(null,'',here);return}
  window.stop();
  const bin=atob(h.slice(2).replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const txt=h[0]=='g'?new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text():Promise.resolve(new TextDecoder().decode(u));
  txt.then(t=>{const d=JSON.parse(t);for(const k in d)if(KEY.test(k)&&ls.getItem(k)===null&&typeof d[k]=='string'&&(!/(save_[12]|bak_\d+)$/.test(k)||/^\s*FW[1234]-/i.test(d[k])))ls.setItem(k,d[k])})
   .catch(()=>{}).then(()=>location.replace(here));
  return;
 }
 if(ls.getItem('fw_moved'))return;
 ls.setItem('fw_moved','1');
 for(let i=0;i<ls.length;i++)if(/^fw_(save|bak|u_)/.test(ls.key(i)))return;
 window.stop();
 location.replace('https://wavefern.github.io/move.html?back='+encodeURIComponent(here));
})();
