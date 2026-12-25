/* ===== v56.0.59: compact mobile HUD, closer mobile camera, menu cover-up fix; later: Gphone camera fits phones, Big Vee hides while making songs =====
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
/* Rotation fix: phones (iOS Safari especially) fire resize/orientationchange before innerWidth/innerHeight and the safe-area insets have
   updated, so the HUD class, the 3D canvas size and the touch buttons were laid out for the old orientation. Re-run them as the size settles. */
{let t=[];const fix=()=>{try{fwc()}catch(e){}try{gfxSize()}catch(e){}try{if(window.PH&&PH.camOn)camPx()}catch(e){}try{const u=document.getElementById('tch');if(u){u.style.display='none';void u.offsetHeight;u.style.display=''}}catch(e){}};
 const go=()=>{t.forEach(clearTimeout);t=[0,120,350,800].map(d=>setTimeout(fix,d))};
 addEventListener('orientationchange',go);try{screen.orientation&&screen.orientation.addEventListener('change',go)}catch(e){}
 try{let w=innerWidth>innerHeight;visualViewport.addEventListener('resize',()=>{const n=innerWidth>innerHeight;if(n!=w){w=n;go()}})}catch(e){}}
try{new MutationObserver(fwc).observe(document.body,{attributes:true,attributeFilter:['class']})}catch(e){}
/* closer camera on phones: the normal view is 9 world units tall, which is ~41 px per unit on a 375 px screen. Aim for ~60 px per
   unit in landscape (portrait is already narrow, so it keeps 1). Runs after the normal camera step and Settings > Camera zoom. */
window.FW_MCAM=()=>{if(!document.body.classList.contains('fwc')||innerWidth<=innerHeight)return 1;return Math.max(.62,Math.min(1,innerHeight/540))};
{const u0=update;update=function(){const r=u0.apply(this,arguments);
 if((mode=='play'||mode=='drive')&&!(typeof TRL!='undefined'&&TRL&&TRL.run)){const z=FW_MCAM();if(z!=1){cam.left*=z;cam.right*=z;cam.top*=z;cam.bottom*=z;cam.updateProjectionMatrix()}}return r}}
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

/* ---- v2.690 mobile bug pass: overlays that drew over menus, a toast that covered the phone header, clipped Advent labels ---- */
{const f=document.createElement('style');f.id='mfixcss';f.textContent=`
body:has(#ui>.box,#pzm,#ph) :is(#sbkp,#sbki){display:none!important}
body.fwc #sfincb{top:max(8px,env(safe-area-inset-top,0px));right:max(8px,env(safe-area-inset-right,0px))}
body.fwc .sfinc{width:min(250px,calc(100vw - 16px));padding:6px 8px;font-size:11px;gap:7px}
body.fwc .sfinc b{font-size:12px}body.fwc .sfinc img{width:22px;height:22px;padding:3px}
body.fwc:has(#ph) #sfincb,body.fwc:has(#ui>.box) #sfincb{top:auto;bottom:max(10px,env(safe-area-inset-bottom,0px));align-items:center;left:8px;right:8px}
body.fwc .advd .crl{font-size:8px;letter-spacing:0;padding:1px 3px;max-width:100%;box-sizing:border-box;overflow:hidden;white-space:nowrap}
`;document.head.appendChild(f)}
})();
