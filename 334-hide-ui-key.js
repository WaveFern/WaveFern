/* v57.x: U toggles hiding all UI (HUD, menus, buttons, overlays, toasts, minimap) for clean screenshots and video. U again shows it. Ignored while typing. */
(function(){
if(!window.FW_DEV)return; /* dev only: /dev/ page, FW_DEV */
const st=document.createElement('style');
st.textContent='body.nohud>*:not(#c):not(script):not(style):not(link),body.nohud canvas:not(#c){visibility:hidden!important}';
document.head.appendChild(st);
addEventListener('keydown',e=>{
 if(e.key!=='u'&&e.key!=='U')return;
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 const t=e.target,n=t&&t.tagName;
 if(n==='INPUT'||n==='TEXTAREA'||n==='SELECT'||(t&&t.isContentEditable))return;
 document.body.classList.toggle('nohud');
});
})();
