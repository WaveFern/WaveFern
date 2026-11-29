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
/* Gphone fit (compact bezel on short screens, edge-to-edge on phones). CSS only, wins by loading last. */
const g=document.createElement('style');g.id='phfitcss';g.textContent=`
#ph{max-width:calc(100vw - var(--sal,0px) - var(--sar,0px) - 12px)}
@media(max-height:560px){
#ph{top:max(6px,var(--sat,0px))!important;bottom:max(6px,var(--sab,0px))!important;right:max(6px,var(--sar,0px))!important;height:auto!important;width:min(350px,calc(100vw - 12px - var(--sal,0px) - var(--sar,0px)))!important;padding:5px 5px 5px!important;border-radius:18px!important;box-shadow:inset 0 0 0 2px #364439,3px 3px 0 #0008!important}
#ph .phsb,#ph .phnt{display:none!important}
#ph .phscr{border-width:2px!important;border-radius:12px!important}
#ph .phs{padding:3px 10px!important;font-size:10px!important;min-height:0!important}
#ph .pha{padding:3px 6px!important}#ph .pha h2{font-size:12px!important}#ph .pha button{min-width:34px;min-height:30px;padding:2px 8px!important}
#ph .phn{padding:3px 0 4px!important}#ph .phn button{height:6px!important}
#ph .phh{padding:6px 10px!important}
#ph .phk{margin:0 0 8px!important;display:flex;align-items:baseline;justify-content:center;gap:10px}#ph .phk .tm{font-size:22px!important;text-shadow:2px 2px 0 #000!important}#ph .phk .dt{margin:0!important;font-size:11px!important}
#ph .phg2{gap:8px 2px!important}
#ph .phi .t{width:44px!important;height:44px!important}#ph .phi .t img{width:30px!important;height:30px!important}
#ph .phc,#ph .phs2{padding:8px!important;gap:8px!important}#ph .pcd,#ph .pnx{padding:6px 8px!important}#ph .pnx{margin-top:10px!important}
#ph .pcd .big{font-size:18px!important}
}
@media(max-width:640px){
#ph{top:0!important;left:0!important;right:0!important;bottom:0!important;width:auto!important;max-width:none!important;height:100dvh!important;padding:max(0px,var(--sat,0px)) var(--sar,0px) max(0px,var(--sab,0px)) var(--sal,0px)!important;border:0!important;border-radius:0!important;box-shadow:none!important;animation:none!important}
#ph .phsb,#ph .phnt{display:none!important}
#ph .phscr{border:0!important;border-radius:0!important}
#ph .phs{padding:6px 14px!important}
#ph .pha button{min-width:40px;min-height:36px}
}
@media(max-width:640px) and (min-height:561px){#ph .phi .t{width:60px;height:60px}#ph .phi .t img{width:40px;height:40px}}
`;document.head.appendChild(g);
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('#fsgoal,#glc');if(g&&document.body.classList.contains('tch'))g.classList.toggle('open')},true);
})();
