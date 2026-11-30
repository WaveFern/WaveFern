/* WaveFern: ONE shared date gate for Santa's Lodge and everything that belongs with it (Lodge tour/tutorial, Lodge login cutscene,
   Lodge map polish, Lodge sounds, Lodge prizes). Loads before dev-xmas-items-v1.js.
   window.FW_LODGE_LIVE() is true on /dev/ (FW_DEV) and, on the real site, from 00:00 on 1 December 2026 British time
   (Europe/London, GMT in winter, so the same instant for every player). It stays true afterwards. It reads the clock on every call.
   Every Lodge file starts with:  if(!(window.FW_LODGE_LIVE&&window.FW_LODGE_LIVE())||/[?&]nolodge/.test(location.search))return;
   Pre-midnight the Lodge adds nothing: no meshes, no map markers, no cutscene, no timers. A tab already open at midnight gets it on the next load. */
(function(){
const LON=(()=>{try{const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'numeric',day:'numeric'});return t=>{const o={};f.formatToParts(new Date(t)).forEach(x=>{o[x.type]=+x.value});return o}}catch(e){return t=>{const d=new Date(t);return{year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()}}}})();
const OPEN=20261201;
window.FW_LODGE_OPEN_DATE=OPEN;
window.FW_LODGE_LIVE=function(){if(window.FW_DEV)return true;try{const o=LON(Date.now());return o.year*10000+o.month*100+o.day>=OPEN}catch(e){return false}};
})();
