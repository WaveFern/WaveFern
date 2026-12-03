/* WaveFern: ONE shared switch for every "cozy Christmas" touch (quiet sound effects now, other cozy changes read the same call).
   window.FW_XMAS_COZY() is true on /dev/ (FW_DEV) and, on the real site, from 1 Dec to 1 Jan London time (the same window as the snow event,
   dev-christmas-v1.js). Idempotent: the first cozy file to load defines it, later copies keep it.
   TO REVERT after the event: nothing needed (it turns itself off on 2 Jan), or set KILL=true below, or delete this script tag and the
   cozy files' tags; every cozy file does nothing when FW_XMAS_COZY() is false, so the old behaviour is back exactly. ?nocozy turns it off for one visit. */
(function(){
 if(window.FW_XMAS_COZY)return;
 const KILL=false;
 const LON=window.FW_LONDON||(t=>{const d=new Date(t);return{year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()}});
 window.FW_XMAS_COZY=function(){
  if(KILL||/[?&]nocozy/.test(location.search))return false;
  if(window.FW_DEV)return true;
  try{const l=LON(Date.now());return l.month===12||(l.month===1&&l.day===1)}catch(e){return false}};
})();
