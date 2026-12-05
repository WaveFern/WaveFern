/* ---------- v56: shop counters: every shop's buy screen looks like that shop, not like a laptop ----------
   Talking to a shopkeeper (dev-shops-v1.js devShop) opens the old Browser window on the laptop desk. This file keeps that one
   flow (devShop, siteWrap, PA.cars/pets/guard/prop/clothes/phones, book/buyX) and only changes how it is dressed while the
   shop is open (body.fwk): no desk, monitor bezel, Browser bar or desktop icons; a full-screen counter in the shop's own
   colours and type, a header with the shop's name, your balance and Leave, buttons that say what you do (Buy, Adopt, Hire).
   Themes are the TH table: CSS variables per shop key on body[data-shop]. Cars also get a picture of each car (pvc, as pets have).
   Nothing is saved and no prices or rules change. */
(function(){
 if(typeof devShop!='function'||typeof siteWrap=='undefined'&&typeof SITES=='undefined')return;
 const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('shop counters '+t,e)}}};
 const MONO="ui-monospace,Menlo,Consolas,monospace",PIX="Silkscreen,ui-monospace,monospace";
 /* collar tag: the Pawspot name plate, shared with the owner talk box (272-owner-talk.js) */
 window.FW_PET_TAG="background:#e6d3a3;color:#3d4a2a;border:3px solid #3d4a2a;border-radius:18px 18px 18px 3px;padding:3px 14px 3px 12px";
 const SANS="'Helvetica Neue',Helvetica,Arial,system-ui,sans-serif",SERIF="Georgia,'Times New Roman',serif";
 /* brand, tagline, button verb, then colours: bg ground, ink text, mute, ac accent, ai text on accent, card, line, hb header ground, hi header text, r radius */
 const TH={
  cars:{n:'MOTORLINE',t:'Performance automobiles',v:'Buy',f:SANS,h:SANS,tr:'.34em',bg:'#0e0f11',ink:'#ebe8e1',mute:'#8d8a82',ac:'#c4a76b',ai:'#14110a',card:'#16171a',line:'#2b2c30',hb:'#0e0f11',hi:'#ebe8e1',r:'0px',pv:'radial-gradient(ellipse at 50% 85%,#2c2d32,#121315 70%)'},
  pets:{n:'Pawspot',t:'Adoption centre',v:'Adopt',f:MONO,h:PIX,tr:'0',bg:'#3d4a2a',ink:'#1d2415',mute:'#d9cfae',ac:'#f08a24',ai:'#1a1206',card:'#efe3c0',line:'#000',hb:'#2a331c',hi:'#efe3c0',r:'0px',pv:'#f7efd6'},
  guard:{n:'SHIELD',t:'Close protection services',v:'Hire',f:SANS,h:SANS,tr:'.3em',bg:'#0b1017',ink:'#dfe4ec',mute:'#818b9b',ac:'#b79b62',ai:'#12100a',card:'#121a25',line:'#25303f',hb:'#0b1017',hi:'#dfe4ec',r:'0px',pv:'#0b1017'},
  prop:{n:'Homefield',t:'Estate agents',v:'Book',f:SANS,h:SERIF,tr:'.01em',bg:'#f1eee7',ink:'#1f2a2e',mute:'#5d6a6e',ac:'#0f3d46',ai:'#f4f1ea',card:'#fffdf8',line:'#d6d0c2',hb:'#0f3d46',hi:'#f4f1ea',r:'2px',pv:'linear-gradient(#e7e3d8,#d9d4c4)'},
  clothes:{n:'THREADZ',t:'Streetwear · Footwear · Hats',v:'Buy',f:SANS,h:SANS,tr:'.28em',bg:'#f6f4f0',ink:'#0d0d0d',mute:'#666',ac:'#0d0d0d',ai:'#f6f4f0',card:'#fff',line:'#cfcbc2',hb:'#fff',hi:'#0d0d0d',r:'0px',pv:'linear-gradient(#efece6,#e2ded5)'},
  phones:{n:'Gphone',t:'Store',v:'Buy',f:SANS,h:SANS,tr:'.02em',bg:'#f4f5f7',ink:'#16191d',mute:'#5d6672',ac:'#16191d',ai:'#f4f5f7',card:'#fff',line:'#d9dde3',hb:'#fff',hi:'#16191d',r:'10px',pv:'linear-gradient(#eef0f3,#e2e5ea)'}};
 const css=document.createElement('style');
 css.textContent=Object.keys(TH).map(k=>{const t=TH[k];return`body.fwk[data-shop=${k}]{--fx-bg:${t.bg};--fx-ink:${t.ink};--fx-mute:${t.mute};--fx-ac:${t.ac};--fx-ai:${t.ai};--fx-card:${t.card};--fx-line:${t.line};--fx-hb:${t.hb};--fx-hi:${t.hi};--fx-r:${t.r};--fx-f:${t.f};--fx-h:${t.h};--fx-tr:${t.tr};--fx-pv:${t.pv};--pvb:transparent}`}).join('\n')+`
/* no desk, no monitor: the counter fills the screen */
body.fwk[data-shop] #ui{background:var(--fx-bg)!important}body.fwk[data-shop] #ui::before,body.fwk[data-shop] #ui::after,body.fwk[data-shop] #pc::after{display:none!important}
body.fwk[data-shop] #pc{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;border:0!important;transform:none!important;background:var(--fx-bg)!important;font-family:var(--fx-f)}
body.fwk[data-shop] #pc .win{left:0!important;top:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;border:0;box-shadow:none;background:var(--fx-bg)}
body.fwk[data-shop] #pc :is(.wt,.bwb,.bwu,.ico,.tb,.sb){display:none!important}
body.fwk[data-shop] #pc :is(.mn,.bw,.bwc,.bwp){padding:0!important;background:var(--fx-bg)!important;color:var(--fx-ink)}
body.fwk[data-shop] #pc .site{background:var(--fx-bg);color:var(--fx-ink);font-family:var(--fx-f);min-height:100vh}
/* header */
body.fwk[data-shop] .site .sh{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:22px;padding:16px clamp(16px,4vw,48px);background:var(--fx-hb);color:var(--fx-hi);border:0!important;border-bottom:1px solid var(--fx-line)!important;border-radius:0!important;font-family:var(--fx-f)}
body.fwk[data-shop] .site .sh b{font:600 20px var(--fx-h);letter-spacing:var(--fx-tr);color:var(--fx-hi);text-transform:none}
body.fwk[data-shop=cars] .site .sh b,body.fwk[data-shop=guard] .site .sh b,body.fwk[data-shop=clothes] .site .sh b{font-size:15px;text-transform:uppercase}
body.fwk[data-shop] .site .sh .fx-t{flex:1;font:500 12px var(--fx-f);letter-spacing:.14em;text-transform:uppercase;color:var(--fx-mute)}
body.fwk[data-shop] .site .sh .fx-bal{font:500 13px var(--fx-f);color:var(--fx-mute)}body.fwk[data-shop] .site .sh .fx-bal b{font:600 14px var(--fx-f);letter-spacing:0;color:var(--fx-hi)}
body.fwk[data-shop] .site .sh .fx-x{font:600 12px var(--fx-f);letter-spacing:.1em;text-transform:uppercase;padding:9px 16px;background:transparent;color:var(--fx-hi);border:1px solid var(--fx-line);border-radius:var(--fx-r);box-shadow:none}
body.fwk[data-shop] .site .sh .fx-x:hover{border-color:var(--fx-ac);color:var(--fx-ac)}
/* body */
body.fwk[data-shop] .site .sb2{max-width:1240px;margin:0 auto;padding:30px clamp(16px,4vw,48px) 60px!important;background:transparent!important;color:var(--fx-ink)!important;min-height:0}
body.fwk[data-shop] .site .sb2>h1{display:none}
body.fwk[data-shop] .site h1{font:600 24px var(--fx-h)!important;letter-spacing:var(--fx-tr);color:var(--fx-ink);text-transform:none;margin:0 0 6px}
body.fwk[data-shop=clothes] .site .thh>span{display:none}
body.fwk[data-shop] .site .sb2 p,body.fwk[data-shop] .site .m{color:var(--fx-mute)!important;opacity:1;font-size:14px;line-height:1.55}
body.fwk[data-shop] .site .sb2 .hero{background:none!important;border:0!important;border-bottom:1px solid var(--fx-line)!important;padding:0 0 18px!important;margin:0 0 22px!important;color:var(--fx-ink)}
body.fwk[data-shop] .site .sb2 .hero b{font:600 22px var(--fx-h)!important;letter-spacing:var(--fx-tr);color:var(--fx-ink);text-transform:none}
body.fwk[data-shop] .site .sb2 .hero span{color:var(--fx-mute)!important;font-size:14px;max-width:70ch}
body.fwk[data-shop] .site :is(.card,.pt2-card,.thc2,.prr,.lst){background:var(--fx-card)!important;color:var(--fx-ink)!important;border:1px solid var(--fx-line)!important;border-radius:var(--fx-r)!important;box-shadow:none!important}
body.fwk[data-shop] .site :is(.card,.pt2-card,.thc2,.prr) b,body.fwk[data-shop] .site .thn{color:var(--fx-ink)!important;font-family:var(--fx-h)}
body.fwk[data-shop] .site .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr))!important;gap:18px}
body.fwk[data-shop] .site .card{padding:20px}
body.fwk[data-shop] .site canvas.pv,body.fwk[data-shop] .site .thp{background:var(--fx-pv)!important;border:0!important;border-radius:var(--fx-r)}
body.fwk[data-shop] .site canvas.pv{margin:0 auto 14px!important}
/* buttons say what you do */
body.fwk[data-shop] .site button{font:600 13px var(--fx-f);letter-spacing:.06em;padding:11px 18px;border-radius:var(--fx-r);background:transparent;color:var(--fx-ink);border:1px solid var(--fx-line);box-shadow:none;text-shadow:none;cursor:pointer}
body.fwk[data-shop] .site button:hover:not(:disabled){border-color:var(--fx-ac)}
body.fwk[data-shop] .site button.go{background:var(--fx-ac);color:var(--fx-ai);border-color:var(--fx-ac)}
body.fwk[data-shop] .site button.go:hover:not(:disabled){filter:brightness(1.1)}
body.fwk[data-shop] .site button:disabled{opacity:.4;cursor:default}
body.fwk[data-shop] .site .card>button,body.fwk[data-shop] .site .pt2-card>button,body.fwk[data-shop] .site .thc2>button{width:100%}
body.fwk[data-shop] .site .thh{border-bottom:1px solid var(--fx-line);padding-bottom:12px;margin-bottom:16px}
body.fwk[data-shop] .site .thh button{border:0;border-bottom:2px solid transparent;border-radius:0;padding:6px 12px;background:transparent}
body.fwk[data-shop] .site .thh button.go{background:transparent;color:var(--fx-ink);border-bottom-color:var(--fx-ac)}
body.fwk[data-shop] .site .thr{font:600 15px var(--fx-f)!important;color:var(--fx-ink)!important}
/* shop-specific touches */
body.fwk[data-shop=cars] .site .card{padding:0 0 18px;display:flex;flex-direction:column;gap:6px;overflow:hidden}
body.fwk[data-shop=cars] .site .card canvas.pv{width:100%!important;height:190px!important;margin:0 0 10px!important;object-fit:contain;image-rendering:pixelated}
body.fwk[data-shop=cars] .site .card>:not(canvas){margin-left:20px;margin-right:20px}
body.fwk[data-shop=cars] .site .card>b{font:600 14px var(--fx-f);letter-spacing:.2em;text-transform:uppercase}
body.fwk[data-shop=cars] .site .card>p{margin-top:0;margin-bottom:8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
body.fwk[data-shop=cars] .site .cards{grid-auto-rows:1fr}
body.fwk[data-shop=cars] .site .card>p{flex:1}
body.fwk[data-shop=cars] .site .card>small{order:1;margin-top:0}
body.fwk[data-shop=cars] .site .card>button{order:2;margin-top:auto}
body.fwk[data-shop=pets] .site .sh>b:first-child{font:700 17px/1.2 var(--fx-h);letter-spacing:2px;${FW_PET_TAG}}
body.fwk[data-shop=pets] .site .sh .fx-t{font:13px var(--fx-f);letter-spacing:0;text-transform:none}
body.fwk[data-shop=pets] .site .sh{border-bottom:3px solid #000!important}
body.fwk[data-shop=pets] .site .sh .fx-bal b{font:700 14px var(--fx-f)}
@media(max-width:700px){body.fwk[data-shop=pets] .site .sh{gap:8px}body.fwk[data-shop=pets] .site .sh>b:first-child{font-size:14px;letter-spacing:1px;padding:3px 10px}body.fwk[data-shop=pets] .site .sh .fx-bal{margin-left:auto}body.fwk[data-shop=pets] .site .sh .fx-x{padding:6px 10px}}
body.fwk[data-shop=pets] .site .sh .fx-x,body.fwk[data-shop=pets] .site button{font:700 13px var(--fx-f);letter-spacing:0;border:3px solid #000;border-radius:0;box-shadow:inset 0 -4px 0 #0004;background:#efe3c0;color:#1d2415;padding:8px 14px}
body.fwk[data-shop=pets] .site button.go{background:var(--fx-ac);color:var(--fx-ai)}
body.fwk[data-shop=pets] .site button:hover:not(:disabled){border-color:#000;transform:translateY(-2px);filter:brightness(1.06)}
body.fwk[data-shop=pets] .site .sb2>p{font-size:14px}
body.fwk[data-shop=pets] .site .pt2-shop{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:24px}
body.fwk[data-shop=pets] .site .pt2-card{padding:14px;text-align:left;gap:10px;border:3px solid #000!important;box-shadow:6px 6px 0 #000a!important;color:#1d2415!important}
body.fwk[data-shop=pets] .site .pt2-card canvas.pv{width:100%!important;height:170px!important;object-fit:contain;margin:0}
body.fwk[data-shop=pets] .site .pt2-card>button{margin-top:auto}
body.fwk[data-shop=pets] .site .pt2-n,body.fwk[data-shop=pets] .site .pt2-n b{font:700 16px var(--fx-h)!important;text-align:left;color:#1d2415!important;letter-spacing:1px}
body.fwk[data-shop=pets] .site .pt2-n{justify-content:space-between}
body.fwk[data-shop=pets] .site .pt2-perk{display:block;background:none!important;border:0!important;padding:0!important;color:#4a4a36!important;font-size:13px;line-height:1.45;text-align:left}
body.fwk[data-shop=pets] .site .pt2-perk b{display:block;font:700 14px var(--fx-f)!important;letter-spacing:0;text-transform:none;color:#1d2415!important}
body.fwk[data-shop=guard] .site .card{padding:22px}
body.fwk[data-shop=guard] .site .sb2>button.go{padding:14px 28px}
body.fwk[data-shop=prop] .site .prl{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
body.fwk[data-shop=prop] .site .prr{margin:0!important;display:flex;flex-direction:column;gap:14px;padding:16px!important}
body.fwk[data-shop=prop] .site .prr.cur{border-color:var(--fx-ac)!important;outline:1px solid var(--fx-ac);outline-offset:-1px}
body.fwk[data-shop=prop] .site .prb{width:100%}
body.fwk[data-shop=prop] .site .prb button{width:100%}
body.fwk[data-shop=prop] .site .prb .m[style*=1a7f37]{color:var(--fx-ac)!important}
body.fwk[data-shop=prop] .site .prr h3,body.fwk[data-shop=prop] .site .lst h3{font:600 20px var(--fx-h)!important;color:var(--fx-ink)!important}
body.fwk[data-shop=clothes] .site .thg{gap:18px}
body.fwk[data-shop=clothes] .site .thn{font:600 12px var(--fx-f);letter-spacing:.14em}
body.fwk[data-shop=phones] .site .sb2>div[style*="background:#fff"]{background:var(--fx-card)!important;border:1px solid var(--fx-line);border-radius:var(--fx-r)!important;color:var(--fx-ink)!important}
@media(max-width:700px){body.fwk[data-shop] .site .sh{flex-wrap:wrap;gap:8px 14px}body.fwk[data-shop] .site .sh .fx-t{order:5;flex-basis:100%}}`;
 document.head.appendChild(css);

 const on=()=>document.body.classList.contains('fwk');
 const key=()=>document.body.dataset.shop;
 /* remember which shop is open; clear it when the counter closes */
 {const d0=devShop;window.devShop=devShop=function(k){document.body.dataset.shop=TH[k]?k:'';return d0.apply(this,arguments)}}
 {const c0=closeUI;closeUI=function(){delete document.body.dataset.shop;return c0.apply(this,arguments)}}

 /* cars: show the car, as the pet shop does */
 if(PA.cars&&typeof pvc=='function'){const p0=PA.cars;PA.cars=function(){const h=String(p0.apply(this,arguments));
  return on()?h.replace(/(<div class="?card"? data-pv="(c:\d+)">)/g,(m,a,k)=>a+pvc(k,220)):h}}

 /* header and button wording, after every draw */
 const dress=()=>{const k=key(),t=TH[k];if(!on()||!t)return;
  const sh=document.querySelector('#pc .site .sh');
  if(sh)sh.innerHTML=`<b>${t.n}</b><span class=fx-t>${t.t}</span><span class=fx-bal>Balance <b>${$$(S.money)}</b></span><button class=fx-x onclick="closePC()">Leave</button>`;
  document.querySelectorAll('#pc .site .sb2 p,#pc .site .hero span').forEach(p=>{if(/^Balance \S+(\.| ·) /.test(p.textContent)&&p.firstChild&&p.firstChild.nodeType==3)p.firstChild.nodeValue=p.firstChild.nodeValue.replace(/^Balance \S+(\.| ·)\s*/,'')});
  document.querySelectorAll('#pc .site button').forEach(b=>{const n=b.firstChild;if(n&&n.nodeType==3&&/^Book\b/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/^Book/,t.v)})};
 {const p0=pcR;pcR=function(){const r=p0.apply(this,arguments);safe(dress,'dress');return r}}
})();
