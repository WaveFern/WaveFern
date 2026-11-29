/* ===== v56.0.56: compact mobile HUD and menu cover-up fix; later: Gphone camera fits phones, Big Vee hides while making songs =====
   Touch devices only (body.tch, set by 154-touch-controls.js); desktop is unchanged. No state, nothing saved.
   - Top stats boxes shrink, minimap scales down, the "Near/City" text is hidden.
   - The Big Vee goal card (#fsgoal, #glc) is a one-line chip; tap it to open the full card, tap again to close.
   - The bottom progress bar (#hkbar) sits above the joystick instead of under the buttons.
   - While any full-screen menu is up (Pause, Stats, Store, Settings, ... any #ui box, or the phone), the goal card, Big Vee
     bubbles, touch controls and progress bar are hidden so they never draw over the menu. */
(function(){
const s=document.createElement('style');s.id='mhudcss';s.textContent=`
body.tch #hud .hb.tl{padding:4px 7px;font-size:10px;line-height:1.25;max-width:calc(60% - 10px)}
body.tch #hud .hb.tl small.m,body.tch #hud .hb.tr small.m{display:none}
body.tch #hud .hb.tl .bar{height:5px!important;margin-top:3px}
body.tch #hud .hb.tr{padding:4px 7px;font-size:10px;line-height:1.25;max-width:calc(40% - 10px)}
body.tch #hud .hb.tr small{font-size:10px}
body.tch canvas[style*="left: 10px"]{transform:scale(.62);transform-origin:0 0}
body.tch div[style*="font-size: 11px"][style*="text-shadow"][style*="pointer-events: none"]{display:none!important}
body.tch #fsgoal,body.tch #glc{left:var(--tsl);bottom:calc(var(--tsb) + var(--tjs) + 58px)!important;width:auto!important;max-width:calc(100vw - var(--tsl) - var(--tsr) - var(--tbb) - 36px);padding:4px 8px;font-size:11px;pointer-events:auto;cursor:pointer}
body.tch #fsgoal .v{display:none}
body.tch #fsgoal .d,body.tch #fsgoal .x,body.tch #fsgoal .b,body.tch #glc small,body.tch #glc .g3{display:none}
body.tch #fsgoal .t,body.tch #glc .g2{font-size:12px;margin:1px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.tch #fsgoal .k,body.tch #glc .g1{font-size:9px}
body.tch #fsgoal.open,body.tch #glc.open{width:min(280px,calc(100vw - var(--tsl) - var(--tsr)))!important;max-width:none;padding:6px 9px}
body.tch #fsgoal.open .v{display:block}
body.tch #fsgoal.open .d,body.tch #fsgoal.open .x,body.tch #fsgoal.open .b{display:block}
body.tch #fsgoal.open .t{white-space:normal}
body.tch #hkbar{left:var(--tsl)!important;transform:none!important;bottom:calc(var(--tsb) + var(--tjs) + 20px)!important;width:min(200px,calc(100vw - var(--tsl) - var(--tsr) - var(--tbb) - 30px))!important;font-size:9px!important;text-align:left!important}
body.tch #hud .hb.pr{bottom:calc(var(--tsb) + var(--tjs) + 40px)}
@media(orientation:landscape) and (max-height:560px){
body.tch #fsgoal,body.tch #glc{bottom:calc(var(--tsb) + var(--tjs) + 14px)!important}
body.tch #hkbar{bottom:calc(var(--tsb) + 4px)!important;left:50%!important;transform:translateX(-50%)!important;width:min(260px,calc(100vw - 420px))!important}
body.tch #hud .hb.pr{bottom:calc(var(--tsb) + 6px)}}
body:has(#ui>.box,#pzm) :is(#fsgoal,#glc,#tdlg,#tbub,#tch,#hkbar,#khint,#gpl){display:none!important}
body:has(#ph) :is(#fsgoal,#glc,#tdlg,#tbub,#tch,#hkbar){display:none!important}
`;document.head.appendChild(s);
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('#fsgoal,#glc');if(g&&document.body.classList.contains('tch'))g.classList.toggle('open')},true);

/* ---- Gphone camera on phones: the viewfinder was a 156 px sliver in portrait, the goal chip, touch pad, minimap and Big Vee drew over it,
   there was no way to turn the view by touch and the 3D canvas was drawn at 3 px blocks. Now: bars go top/bottom in portrait and
   slim down in landscape, the overlays hide, dragging the viewfinder turns (and tilts) the view, and the canvas is finer while it is open. ---- */
{const c=document.createElement('style');c.id='mcamcss';c.textContent=`
body.phcam :is(#fsgoal,#glc,#tdlg,#tbub,#tch,#hkbar,#khint,#gpl),body.phcam canvas[style*="left: 10px"]{display:none!important}
#phcam .pcmb{z-index:2}#pcmdrag{position:absolute;inset:0;z-index:1;pointer-events:auto;touch-action:none}
@media(orientation:landscape) and (max-height:560px){
#phcam .pcml{width:68px;padding:8px 4px}#phcam .pcmr{width:108px;padding:8px 4px}
#phcam .pcml select{width:60px}#phcam .pcmfl{width:42px;height:30px;font-size:22px}
#phcam .pcmsh{width:62px;height:62px}#phcam .pcmsh i{width:50px;height:50px}#phcam .pcmth{width:44px;height:44px}
#phcam .pcmmd{gap:14px}#phcam .pcmmd button{font-size:13px}}
@media(orientation:portrait) and (max-width:700px){
#phcam .pcml,#phcam .pcmr{left:0;right:0;width:auto;flex-direction:row;padding:6px 12px}
#phcam .pcml{top:0;bottom:auto;height:56px}#phcam .pcmr{top:auto;bottom:0;height:112px;padding-bottom:max(6px,env(safe-area-inset-bottom))}
#phcam .pcml small{font-size:10px}#phcam .pcml select{width:110px}
#phcam .pcmmd{flex-direction:row;gap:18px}#phcam .pcmmd button{writing-mode:horizontal-tb;transform:none;font-size:14px}
#phcam .pcmsh{width:68px;height:68px}#phcam .pcmsh i{width:54px;height:54px}}`;document.head.appendChild(c)}
{const o0=phCamR;phCamR=function(){const r=o0.apply(this,arguments);try{const e=document.getElementById('phcam');if(e&&!e.querySelector('#pcmdrag')){const d=document.createElement('div');d.id='pcmdrag';e.insertBefore(d,e.firstChild)}}catch(x){}return r}}
{let dr=null;
 document.addEventListener('pointerdown',e=>{if(e.target&&e.target.id=='pcmdrag'&&PH.camOn){dr={id:e.pointerId,x:e.clientX,y:e.clientY};try{e.target.setPointerCapture(e.pointerId)}catch(x){}}});
 document.addEventListener('pointermove',e=>{if(!dr||e.pointerId!=dr.id||!PH.camOn)return;const dx=e.clientX-dr.x,dy=e.clientY-dr.y;dr.x=e.clientX;dr.y=e.clientY;
  PH.yaw+=dx*.006;if(PH.cam=='land')PH.pitch=Math.max(-.6,Math.min(.6,PH.pitch+dy*.004))});
 const up=e=>{if(dr&&e.pointerId==dr.id)dr=null};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}
const camPx=()=>{if(!PH.camOn)return;const w=Math.ceil(innerWidth/2),h=Math.ceil(innerHeight/2),cv=renderer.domElement;if(cv.width!=w||cv.height!=h)renderer.setSize(w,h,false)};
{const o0=openCamera;openCamera=function(){const r=o0.apply(this,arguments);camPx();return r}}
{const c0=closeCamera;closeCamera=function(){const r=c0.apply(this,arguments);try{gfxSize()}catch(e){}return r}}
addEventListener('resize',()=>setTimeout(camPx,0));setInterval(camPx,700);

/* ---- Big Vee (talk box, speech bubble, goal card, hints) stays away while you make a song: the Beat, Lyrics and Mix games (mode rec),
   the song title box and the minigame panel. The talk box waits (tutOK false) and carries on afterwards. ---- */
const mkSong=()=>{try{return mode=='rec'||!!rec||!!document.getElementById('mg')||!!document.getElementById('tin')}catch(e){return false}};
{const o0=tutOK;tutOK=function(){return !mkSong()&&o0.apply(this,arguments)}}
{const c=document.createElement('style');c.id='mvsongcss';c.textContent=`body.mksong :is(#fsgoal,#glc,#tdlg,#tbub,#hkbar,#khint){display:none!important}`;document.head.appendChild(c)}
setInterval(()=>{try{document.body.classList.toggle('mksong',mkSong())}catch(e){}},200);
})();
