/* ===== v56.0.56: compact mobile HUD and menu cover-up fix =====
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
})();
