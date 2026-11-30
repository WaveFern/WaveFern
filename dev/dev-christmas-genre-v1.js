/* ===== v56.1.0: the Christmas music genre in the game =====
   The beat engine (dev/dev-music-v1.js) has the Christmas styles and recorded kit/instruments (audio/kits/xmas, audio/inst/handbell, tubular,
   harpsi, recorder, pipeorg: VCSL, CC0, see docs/MUSIC-CREDITS.md). This file only puts "Christmas" in the Make a song list while it is the
   season (1 December to 6 January, British dates like the advent calendar) and on /dev/ always. GEN is appended to once and never shrinks,
   so songs already made keep working after the season. No timers: the check runs when the Make a song screen opens.
   Interface for other features: Beats.play({genre:'Christmas',seed,style}) , FW_XMASMUSIC.styles (names), FW_XMASMUSIC.on() (in season). */
(function(){
'use strict';
const G='Christmas';
const LON=(()=>{try{const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',month:'numeric',day:'numeric'});return t=>{const o={};f.formatToParts(new Date(t)).forEach(x=>{o[x.type]=+x.value});return o}}catch(e){return t=>{const d=new Date(t);return{month:d.getUTCMonth()+1,day:d.getUTCDate()}}}})();
const on=()=>{if(window.FW_DEV)return true;const d=LON(Date.now());return d.month==12||(d.month==1&&d.day<=6)};
function ensure(){try{if(typeof GEN=='undefined'||GEN.includes(G))return;if(!on())return;GEN.push(G);if(typeof S!='undefined'&&S.hype&&S.hype[G]==null)S.hype[G]=1}catch(e){console.error('christmas genre',e)}}
/* the odd tenth button spans the grid and gets a festive red edge with green text */
{const st=document.createElement('style');st.textContent='#ui .recg button.xmg{grid-column:1/-1;border-color:#d8453a;box-shadow:0 0 0 1px #7a1f1a inset,0 3px 0 #5b1511;background:#2a1b1b}#ui .recg button.xmg span{color:#7dffb0;letter-spacing:.2em}#ui .recg button.xmg span:before,#ui .recg button.xmg span:after{content:"*";color:#ff6a5c;margin:0 .6em}';document.head.appendChild(st)}
if(typeof recMenu=='function'){const r0=recMenu;recMenu=function(){ensure();const r=r0.apply(this,arguments);try{document.querySelectorAll('#ui .recg button').forEach(b=>{if(/christmas/i.test(b.textContent))b.classList.add('xmg')})}catch(e){}return r}}
ensure();
/* the Christmas cover look: reuse the winter palette of the Pop weights */
try{if(typeof CVW!='undefined'&&!CVW[G]&&CVW.Pop)CVW[G]=CVW.Pop.slice()}catch(e){}
window.FW_XMASMUSIC={genre:G,on,ensure,get styles(){try{return Beats.styles[G].slice()}catch(e){return[]}}};
})();
