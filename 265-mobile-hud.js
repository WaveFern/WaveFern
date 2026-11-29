/* ===== v56.0.57: compact mobile HUD, closer mobile camera, menu cover-up fix =====
   Phones and small windows only: body.fwc is set when body.tch (154-touch-controls.js) is on, or the window is narrow (<=640 px)
   or short (<=560 px in landscape). Desktop-sized windows never get it, so desktop is unchanged. No state, nothing saved.
   - Landscape: one slim stats panel (day, money, two thin bars side by side), a slim fame panel, a 56 px minimap, no Near/City/Car text,
     one-line progress bar and prompt at the bottom edge, the centre of the view stays free.
   - Portrait: stats and fame panels share one top row (same height, padding and font), minimap under the stats, and the prompt,
     goal chip and progress bar form one left-aligned column above the joystick, same width and style.
   - Camera: on phones the play and drive views are zoomed in by viewport height (about 60 px per world unit), so the player and
     nearby objects are clear. World units (interaction range) are untouched. Settings > Camera zoom still applies on top.
   - The Big Vee goal card (#fsgoal, #glc) is a one-line chip; tap it to open the full card, tap again to close.
   - While any full-screen menu is up (Pause, Stats, Store, Settings, ... any #ui box, or the phone), the goal card, Big Vee
     bubbles, touch controls and progress bar are hidden so they never draw over the menu. */
(function(){
const s=document.createElement('style');s.id='mhudcss';s.textContent=`
body.fwc{--mj:0px;--mr:0px;--mL:10px;--mT:8px;--mB:10px}
body.tch{--mj:var(--tjs);--mr:calc(var(--tbb) + 28px);--mL:var(--tsl);--mB:var(--tsb)}
/* top panels */
body.fwc #hud .hb.tl,body.fwc #hud .hb.tr{top:var(--mT);padding:4px 7px;font-size:10px;line-height:1.3;border-width:2px;box-shadow:inset 0 0 0 1px #2a352e,2px 2px 0 #0008}
body.fwc #hud .hb.tl{left:var(--mL);max-width:calc(100vw - var(--mL) - var(--tsr,10px) - 150px)}
body.fwc #hud .hb.tr{right:var(--tsr,10px);max-width:150px;min-width:0}
body.fwc #hud .hb.tl>span{display:none}
body.fwc #hud .hb.tl small.m{display:none}
body.fwc #hud .hb.tl .bar{display:inline-block;vertical-align:middle;width:calc(50% - 2px)!important;height:4px!important;margin:3px 0 0;border-width:1px;box-sizing:border-box}
body.fwc #hud .hb.tl .bar+.bar{margin-left:4px}
body.fwc #hud .hb.tr br{display:none}
body.fwc #hud .hb.tr b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.fwc #hud .hb.tr small{display:block;font-size:9px;white-space:nowrap}
/* minimap (canvas with inline left:10px) and its Near/City/Car text */
body.fwc canvas[style*="left: 10px"]{left:var(--mL)!important;top:calc(var(--mT) + 56px)!important;width:56px!important;height:56px!important;border-width:2px!important;border-radius:3px!important;display:block!important;opacity:.92}
body.fwc div[style*="font-size: 11px"][style*="text-shadow"][style*="pointer-events: none"]{display:none!important}
/* bottom column: prompt, goal chip, progress bar */
body.fwc #hud .hb.pr{left:var(--mL);right:auto;transform:none;bottom:calc(var(--mB) + var(--mj) + 70px);width:auto;max-width:calc(100vw - var(--mL) - var(--mr) - var(--tsr,10px));padding:3px 7px;font-size:10px;line-height:1.3;border-width:2px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.fwc #fsgoal,body.fwc #glc{display:block!important;box-sizing:border-box;left:var(--mL);right:auto;bottom:calc(var(--mB) + var(--mj) + 38px)!important;width:min(260px,calc(100vw - var(--mL) - var(--mr) - var(--tsr,10px)))!important;max-width:none;padding:3px 7px;font-size:10px;line-height:1.3;border-width:2px;pointer-events:auto;cursor:pointer}
body.fwc #fsgoal .v,body.fwc #fsgoal .d,body.fwc #fsgoal .x,body.fwc #fsgoal .b,body.fwc #glc small,body.fwc #glc .g3{display:none}
body.fwc #fsgoal .t,body.fwc #glc .g2{font-size:11px;margin:1px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.fwc #fsgoal .k,body.fwc #glc .g1{font-size:8px}
body.fwc #fsgoal.open,body.fwc #glc.open{width:min(280px,calc(100vw - var(--mL) - var(--tsr,10px)))!important;max-width:none;padding:6px 9px}
body.fwc #fsgoal.open .v,body.fwc #fsgoal.open .d,body.fwc #fsgoal.open .x,body.fwc #fsgoal.open .b{display:block}
body.fwc #fsgoal.open .t{white-space:normal}
body.fwc #hkbar{left:var(--mL)!important;transform:none!important;bottom:calc(var(--mB) + var(--mj) + 10px)!important;width:calc(100vw - var(--mL) - var(--mr) - var(--tsr,10px))!important;max-width:260px;font-size:8px!important;line-height:1.2;text-align:left!important}
body.fwc #hkbar .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.fwc #hkbar>div:last-child{height:6px!important;border-width:1px!important;margin-top:2px!important}
body.fwc #tdlg{font-size:11px;line-height:1.3;padding:5px 7px;gap:7px;border-width:2px}
body.fwc #tdlg canvas,body.fwc #tdlg img{width:36px;height:36px}
body.fwc #hud .hb.gear{padding:3px 7px;font-size:9px;border-width:2px}
@media(orientation:landscape) and (max-height:560px){
body.fwc{--mT:6px}
body.fwc #tdlg{font-size:9px;padding:3px 6px;gap:6px;width:min(420px,calc(100vw - 2*(var(--tjs,0px) + 62px)))}
body.fwc #tdlg canvas,body.fwc #tdlg img{width:30px;height:30px}
body.fwc #hud .hb.tl,body.fwc #hud .hb.tr{padding:3px 6px;font-size:9px}
body.fwc #hud .hb.tl{max-width:min(240px,calc(100vw - var(--mL) - var(--tsr,10px) - 130px))}
body.fwc #hud .hb.tr{max-width:130px}
body.fwc #hud .hb.tr small.m{display:none}
body.fwc #hud .hb.tr small{font-size:9px}
body.fwc canvas[style*="left: 10px"]{top:calc(var(--mT) + 50px)!important;width:52px!important;height:52px!important}
body.fwc #hud .hb.pr{left:50%;transform:translateX(-50%);bottom:calc(var(--mB) + 12px);max-width:calc(100vw - 2*(var(--mL) + var(--tjs,0px) + 12px));font-size:9px;text-align:center}
body.fwc #fsgoal,body.fwc #glc{bottom:calc(var(--mB) + var(--mj) + 12px)!important;width:min(200px,calc(var(--tjs,150px) + 80px))!important;font-size:9px}
body.fwc #hkbar{left:50%!important;transform:translateX(-50%)!important;bottom:4px!important;width:min(240px,calc(100vw - 2*(var(--mL) + var(--tjs,0px) + 16px)))!important}}
@media(orientation:portrait){
body.fwc #hud .hb.tl{max-width:calc(100vw - var(--mL) - var(--tsr,10px) - 156px)}
body.fwc #hud .hb.tl,body.fwc #hud .hb.tr{min-height:46px;box-sizing:border-box}
body.fwc #hud .hb.tr{max-width:148px}
}
body:has(#ui>.box,#pzm) :is(#fsgoal,#glc,#tdlg,#tbub,#tch,#hkbar,#khint,#gpl){display:none!important}
body:has(#ph) :is(#fsgoal,#glc,#tdlg,#tbub,#tch,#hkbar){display:none!important}
`;document.head.appendChild(s);
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('#fsgoal,#glc');if(g&&document.body.classList.contains('fwc'))g.classList.toggle('open')},true);
/* body.fwc: touch controls on, or a narrow / short window */
const sm=()=>innerWidth<=640||(innerWidth>innerHeight&&innerHeight<=560);
const fwc=()=>{const b=document.body,on=b.classList.contains('tch')||sm();if(b.classList.contains('fwc')!=on)b.classList.toggle('fwc',on)};
fwc();addEventListener('resize',fwc);addEventListener('orientationchange',fwc);
try{new MutationObserver(fwc).observe(document.body,{attributes:true,attributeFilter:['class']})}catch(e){}
/* closer camera on phones: the normal view is 9 world units tall, which is ~41 px per unit on a 375 px screen. Aim for ~60 px per
   unit in landscape (portrait is already narrow, so it keeps 1). Runs after the normal camera step and Settings > Camera zoom. */
window.FW_MCAM=()=>{if(!document.body.classList.contains('fwc')||innerWidth<=innerHeight)return 1;return Math.max(.62,Math.min(1,innerHeight/540))};
{const u0=update;update=function(){const r=u0.apply(this,arguments);
 if((mode=='play'||mode=='drive')&&!(typeof TRL!='undefined'&&TRL&&TRL.run)){const z=FW_MCAM();if(z!=1){cam.left*=z;cam.right*=z;cam.top*=z;cam.bottom*=z;cam.updateProjectionMatrix()}}return r}}
})();
