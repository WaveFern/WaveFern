/* ===== v57.0.45: touch controls for the activity sessions (surf, skate, fishing, golf) =====
   Those sessions run in their own modes ('surf','skate','fish','golf') with their own capture-phase keyboard handlers, and
   154-touch-controls.js only showed its pad for walking and driving, so on a phone you could start a session and then not move,
   pop up, ollie, cast or swing. Phones and tablets only (WF_TOUCH); desktop is unchanged. Nothing saved, no new globals but FW_TACT.
   - Joystick (the one from 154, now shown for surf, skate and golf): this file turns it into W/A/S/D key events on window while a
     session runs, because those sessions read their own key state, not the shared `keys` object.
   - #tact: the action buttons of the running session. Each one sends the same key a keyboard would (down on finger down, up on lift).
     Surf: Pop/Land (Space), Pause. Skate: Ollie (hold and release), Kickflip J, Heelflip K, Shove-it L, spins Q/E, grab F, Manual
     (Shift, toggles), Pause. Fishing: Cast/Hook (Space), Twitch W, Reel S, spot Q/E, Release R, Journal J, Pause; a finger drag aims
     and a finger held anywhere on the water also charges the cast, as before. Golf: drag on the screen to swing (pull back, push
     forward, like the mouse), buttons for Club, Auto club, View, Card, Skip/Next (Space), Go (Enter), Out of cart (E), Pause.
   - Everything lets go when the session ends or the page loses focus, so no key stays stuck. */
(function(){
if(window.FW_TACT)return;
const MODES={surf:1,skate:1,fish:1,golf:1};
const M=()=>{try{return mode}catch(_){return ''}};
const touchOn=()=>{try{return window.WF_TOUCH&&window.WF_TOUCH()}catch(_){return false}};
const LAY={
 surf:{big:[' ','POP'],small:[]},
 skate:{big:[' ','OLLIE'],small:[['j','KICK'],['k','HEEL'],['l','SHOVE'],['q','◀SPIN'],['e','SPIN▶'],['f','GRAB'],['shift','MAN',1]]},
 fish:{big:[' ','CAST'],small:[['w','TWITCH'],['s','REEL'],['q','◀SPOT'],['e','SPOT▶'],['r','FREE'],['j','LOG']]},
 golf:{big:[' ','SKIP'],small:[['q','CLUB'],['x','AUTO'],['v','VIEW'],['tab','CARD'],['enter','GO'],['e','OUT']]}};
const NAME={' ':' ',shift:'Shift',enter:'Enter',tab:'Tab',escape:'Escape'};
let el=null,cur='',held={},tog={},jd={},lastSig='';
const send=(k,down)=>{try{window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:NAME[k]||k,bubbles:true,cancelable:true}))}catch(_){}};

function css(){if(document.getElementById('tactcss'))return;const s=document.createElement('style');s.id='tactcss';s.textContent=`
#tact{position:fixed;z-index:51;right:var(--tsr,16px);bottom:var(--tsb,16px);display:none;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}
#tact.on{display:flex}
#tact *{box-sizing:border-box;touch-action:none}
#tact .row{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:calc(var(--tas,44px) * 4 + 18px);pointer-events:none}
#tact button{pointer-events:auto;margin:0;padding:0 4px;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--t,#e8f0ea);background:#0b0f0dd9;border:3px solid #000;box-shadow:inset 0 0 0 2px #2a352e,3px 3px 0 #0008;font:9px Silkscreen,ui-monospace,monospace;line-height:1;letter-spacing:.2px;min-width:var(--tas,44px);height:var(--tas,44px);border-radius:8px}
#tact button:active,#tact button.dn,#tact button.on{transform:scale(.94);background:#1c221e}
#tact button.on{background:#f5c542;color:#1a1300}
#tact .big{width:var(--tab,72px);height:var(--tab,72px);border-radius:50%;font-size:11px;background:var(--g,#35f09a);color:#04120a;box-shadow:inset 0 -4px 0 #0004,3px 3px 0 #0008}
#tact .big:active,#tact .big.dn{background:#7dffbf}
/* keyboard hint bars name keys a phone does not have; the buttons say it, and the walking goal chip and minimap only crowd the session */
body.tactg :is(#sb_keys,#sk_keys,#fh_keys,#fsgoal,#glc,#tdlg,#tbub,#hkbar,#khint,#gpl),body.tactg canvas[style*="left: 10px"]{display:none!important}
body.tch #tact{--tas:clamp(38px,10.5vmin,48px);--tab:clamp(60px,17vmin,78px)}
@media(orientation:landscape) and (max-height:560px){#tact{flex-direction:row;align-items:flex-end;gap:8px}#tact .row{max-width:calc(var(--tas,44px) * 4 + 18px);order:-1}}
body.tactg #c{touch-action:none}
#tacttip{position:fixed;z-index:51;left:50%;bottom:max(8px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);max-width:calc(100vw - 2*(var(--tjs,110px) + 28px));padding:5px 9px;background:#0b0f0dd9;border:2px solid #000;box-shadow:inset 0 0 0 1px #2a352e;color:var(--t,#e8f0ea);font:10px Silkscreen,ui-monospace,monospace;line-height:1.3;text-align:center;pointer-events:none;display:none}
body.tactg.tgolf #tacttip{display:block}
/* golf HUD is laid out for a desktop window: compact top row, shorter power bar, club tiles above the joystick, no keyboard hints */
body.tgolf #gf_hint,body.tgolf #gf_tip{display:none!important}
body.tgolf #gf_hole{left:8px;top:8px;gap:8px;padding:5px 8px 5px 5px}body.tgolf .gfnum{width:36px;height:36px;font-size:20px}
body.tgolf .gfbig{font-size:13px;margin:0 0 3px}body.tgolf #gf_hole small{font-size:8px}body.tgolf .gfdots i{width:10px;height:6px}
body.tgolf #gf_dist{top:8px;min-width:0;padding:4px 10px}body.tgolf #gf_dist b{font-size:22px}body.tgolf #gf_dist small,body.tgolf #gf_dist div{font-size:8px}
body.tgolf #gf_wind{right:8px;top:8px;min-width:64px;padding:5px 8px}body.tgolf #gf_arr{width:24px;height:24px;margin-bottom:2px}
body.tgolf #gf_bar{left:10px;top:auto;margin-top:0;bottom:calc(var(--tsb,16px) + var(--tjs,110px) + 64px);width:48px;height:min(200px,calc(100vh - 150px - var(--tsb,16px) - var(--tjs,110px)));padding:22px 0 26px}
body.tgolf #gf_bar .t{font-size:8px}body.tgolf #gf_bar .tr{width:22px}body.tgolf #gf_bar .pc{font-size:10px;bottom:6px}
body.tgolf #gf_clubs{left:var(--tsl,10px);bottom:calc(var(--tsb,16px) + var(--tjs,110px) + 12px);padding:4px;gap:4px}
body.tgolf .gfc{min-width:34px;padding:3px 2px}body.tgolf .gfc b{font-size:8px}body.tgolf .gfc small,body.tgolf .gflie{display:none}
@media(orientation:portrait){body.tgolf #gf_hole .gfdots,body.tgolf #gf_hole small{display:none}body.tgolf #gf_wind small{display:none}}
@media(orientation:landscape) and (max-height:560px){body.tgolf #tacttip{bottom:max(56px,calc(env(safe-area-inset-bottom,0px) + 50px));max-width:340px}body.tactg #fh_hint{white-space:normal!important;max-width:min(380px,calc(100vw - 360px));text-align:center}body.tgolf #gf_clubs{left:calc(var(--tsl,10px) + var(--tjs,110px) + 20px);bottom:calc(var(--tsb,16px) + 4px)}}
`;document.head.appendChild(s)}

function mk(m){const L=LAY[m];el.innerHTML='';held={};tog={};
 const row=document.createElement('div');row.className='row';
 const add=(par,k,lab,cls,t)=>{const b=document.createElement('button');b.textContent=lab;b.dataset.k=k;if(cls)b.className=cls;if(t)b.dataset.t=1;b.setAttribute('aria-label',lab);par.appendChild(b);return b};
 L.small.forEach(x=>add(row,x[0],x[1],'',x[2]));
 add(row,'escape','PAUSE','');
 el.appendChild(row);
 add(el,L.big[0],L.big[1],'big');
 el.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();
   if(b.dataset.t){tog[k]=!tog[k];b.classList.toggle('on',!!tog[k]);send(k,!!tog[k]);return}
   if(held[e.pointerId])return;held[e.pointerId]=k;b.classList.add('dn');try{b.setPointerCapture(e.pointerId)}catch(_){}send(k,true)});
  const up=e=>{const kk=held[e.pointerId];if(kk==null)return;delete held[e.pointerId];b.classList.remove('dn');send(kk,false)};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
  b.addEventListener('contextmenu',e=>e.preventDefault())})}

let tp=null;
const TIPS={golf:'DRAG DOWN TO PULL BACK, THEN FLICK UP TO SWING. LEFT OR RIGHT SENDS THE BALL THAT WAY'};
function tip(m){if(!tp){tp=document.createElement('div');tp.id='tacttip';document.body.appendChild(tp)}tp.textContent=TIPS[m]||''}
function relAll(){for(const id in held){send(held[id],false);delete held[id]}for(const k in tog){if(tog[k])send(k,false);delete tog[k]}
 for(const k in jd){if(jd[k])send(k,false);delete jd[k]}if(el)el.querySelectorAll('.dn,.on').forEach(b=>b.classList.remove('dn','on'))}

/* joystick -> W/A/S/D key events while a session runs (surf also reads TCHJ itself, which is harmless) */
function joy(m){const J=window.TCHJ;if(!J||m=='fish')return;const t=.38,x=J.on?J.x:0,y=J.on?J.y:0;
 const want={d:x>t,a:x<-t,s:y>t,w:y<-t};for(const k in want){if(want[k]!=!!jd[k]){jd[k]=want[k];send(k,want[k])}}}

/* golf swing: a finger drag is a mouse drag (pull back, then push forward). Pointer events on the canvas only, never on the pad. */
let sw=null;
const mev=(type,e,mx,my)=>{try{const ev=new MouseEvent(type,{bubbles:true,cancelable:true,button:0,buttons:type=='mouseup'?0:1,clientX:e.clientX,clientY:e.clientY});
 Object.defineProperty(ev,'movementX',{value:mx||0});Object.defineProperty(ev,'movementY',{value:my||0});(e.target||document.body).dispatchEvent(ev)}catch(_){}};
addEventListener('pointerdown',e=>{if(M()!='golf'||e.pointerType!='touch'||sw)return;if(e.target.closest&&e.target.closest('#tch,#tact,#gf_card,button'))return;
 sw={id:e.pointerId,x:e.clientX,y:e.clientY};e.preventDefault();mev('mousedown',e,0,0)},true);
addEventListener('pointermove',e=>{if(!sw||e.pointerId!=sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw.x=e.clientX;sw.y=e.clientY;e.preventDefault();mev('mousemove',e,dx,dy)},true);
const swEnd=e=>{if(!sw||e.pointerId!=sw.id)return;mev('mouseup',e,0,0);sw=null};
addEventListener('pointerup',swEnd,true);addEventListener('pointercancel',swEnd,true);

function tick(){const m=M(),on=!!MODES[m]&&touchOn()&&!document.getElementById('load');
 if(!on){if(cur){relAll();cur='';lastSig='';if(el)el.classList.remove('on');document.body.classList.remove('tactg','tgolf');tip('')}return}
 if(!el){css();el=document.createElement('div');el.id='tact';el.addEventListener('contextmenu',e=>e.preventDefault());document.body.appendChild(el)}
 if(cur!=m){relAll();cur=m;mk(m);el.classList.add('on');document.body.classList.add('tactg');document.body.classList.toggle('tgolf',m=='golf');tip(m)}
 joy(m)}
setInterval(tick,40);
addEventListener('blur',relAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)relAll()});
window.FW_TACT={get mode(){return cur},relAll,LAY};
})();
