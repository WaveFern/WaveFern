/* ---------- v57: Property website (Homefield) rebuilt as a listings page ----------
   Reads the card data from the live PA.prop (so 210's listener gate, 95's hidden starter row and book()/buyX stay as they are) and
   re-lays it as a listing: photo first, price first, one stats row (beds, baths, area), one sentence, one button.
   Garage is an add-on row under the listings, not a fake house card. Look only: no saved field, no price or rule change. */
(function(){
 if(typeof PA!='object'||typeof PA.prop!='function'||typeof PROPS=='undefined'||typeof PBD=='undefined')return;
 const p0=PA.prop,money=n=>'$'+Math.round(n).toLocaleString('en-US');
 const css=document.createElement('style');
 css.textContent=`
.hf{max-width:1180px;margin:0 auto;padding:36px 32px 56px;color:var(--fx-ink,#1f2a2e);font-family:var(--fx-f,sans-serif)}
.hf-top{display:flex;align-items:baseline;justify-content:space-between;gap:24px;margin-bottom:22px;padding-bottom:14px;border-bottom:1px solid var(--fx-line,#d6d0c2)}
.hf-top h1{margin:0;font:600 26px var(--fx-h,Georgia,serif);letter-spacing:0}
.hf-top p{margin:0;font-size:13px;color:var(--fx-mute,#5d6a6e);max-width:46ch;text-align:right;line-height:1.45}
.hf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:28px}
.hf-l{display:flex;flex-direction:column;background:var(--fx-card,#fffdf8);border:1px solid var(--fx-line,#d6d0c2);border-radius:2px;overflow:hidden}
.hf-ph{position:relative;aspect-ratio:16/10;background:#e3dfd2;display:flex;align-items:center;justify-content:center;border-bottom:1px solid var(--fx-line,#d6d0c2)}
.hf-ph canvas,.hf-ph img{height:88%!important;width:auto!important;max-width:100%;object-fit:contain;image-rendering:pixelated;background:none!important;border:0!important}
.hf-tag{position:absolute;left:0;top:14px;background:var(--fx-ac,#0f3d46);color:var(--fx-ai,#f4f1ea);font:600 11px var(--fx-f,sans-serif);letter-spacing:.08em;text-transform:uppercase;padding:5px 10px}
.hf-tag.own{background:#fffdf8;color:var(--fx-ink,#1f2a2e);border:1px solid var(--fx-line,#d6d0c2);border-left:0}
.hf-b{padding:18px 20px 20px;display:flex;flex-direction:column;flex:1}
.hf-pr{font:600 28px/1.1 var(--fx-h,Georgia,serif);font-variant-numeric:lining-nums tabular-nums}
.hf-n{margin:6px 0 0!important;font:600 15px var(--fx-f,sans-serif)!important;color:var(--fx-ink,#1f2a2e)!important;letter-spacing:0}
.hf-st{display:flex;margin:16px 0 0;padding:12px 0;border-top:1px solid var(--fx-line,#d6d0c2);border-bottom:1px solid var(--fx-line,#d6d0c2)}
.hf-st div{flex:1;padding:0 14px;border-left:1px solid var(--fx-line,#d6d0c2)}
.hf-st div:first-child{padding-left:0;border-left:0}
.hf-st dd{margin:0;font:600 18px var(--fx-f,sans-serif);font-variant-numeric:tabular-nums}
.hf-st dt{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--fx-mute,#5d6a6e);margin-top:2px}
.hf-d{margin:14px 0 18px;font-size:14px;line-height:1.5;color:var(--fx-mute,#5d6a6e)}
.hf-a{margin-top:auto}
.hf-a button{width:100%;padding:12px 16px;font:600 14px var(--fx-f,sans-serif);border-radius:2px}
.hf-a small,.hf-a .hf-note{display:block;margin-top:8px;font-size:12px;color:var(--fx-mute,#5d6a6e)!important}
.hf-l.own .hf-ph{filter:saturate(.6)}
.hf-g{display:flex;align-items:center;gap:24px;margin-top:28px;padding:18px 20px;background:var(--fx-card,#fffdf8);border:1px solid var(--fx-line,#d6d0c2);border-radius:2px}
.hf-g h2{margin:0;font:600 12px var(--fx-f,sans-serif);letter-spacing:.1em;text-transform:uppercase;color:var(--fx-mute,#5d6a6e);width:96px;flex:none}
.hf-g .hf-gn{font:600 15px var(--fx-f,sans-serif)}
.hf-g p{margin:2px 0 0;font-size:13px;color:var(--fx-mute,#5d6a6e)}
.hf-g .hf-gi{flex:1}
.hf-g .hf-gp{font:600 20px var(--fx-h,Georgia,serif);margin-right:8px}
.hf-g .hf-a{margin:0;width:200px;flex:none}
@media(max-width:700px){.hf{padding:20px 14px}.hf-top{display:block}.hf-top p{text-align:left;margin-top:6px}.hf-grid{grid-template-columns:1fr}.hf-g{flex-wrap:wrap}.hf-g .hf-a{width:100%}}`;
 document.head.appendChild(css);
 PA.prop=function(){
  const html=p0.apply(this,arguments);
  try{
   const d=document.createElement('div');d.innerHTML=html;
   const rows=[...d.querySelectorAll('.prr')];if(!rows.length)return html;
   const hm=Math.max(1,S.home||0);let list='',garage='';
   rows.forEach((r,k)=>{
    const btn=r.querySelector('button.go'),gate=btn&&btn.nextElementSibling&&btn.nextElementSibling.tagName=='SMALL'?btn.nextElementSibling.outerHTML:'';
    const m=btn&&/book\('(home|garage)',(\d+)\)/.exec(btn.getAttribute('onclick')||'');
    const isG=r.textContent.indexOf('Garage')>-1&&!r.querySelector('.thp');
    if(isG){
     garage=`<section class=hf-g><h2>Add-on</h2><div class=hf-gi><div class=hf-gn>Garage</div><p>Needed to park and drive your cars. Built on the pad next to your house.</p></div><div><span class=hf-gp>${money(GARAGE_P)}</span></div><div class=hf-a>${S.garage?'<span class=hf-note>Built</span>':btn?btn.outerHTML+gate:''}</div></section>`;return}
    const i=k+1,c=PROPS[i],own=i<S.home,cur=i==hm,pic=(r.querySelector('.thp')||{}).innerHTML||'';
    const act=own?'<span class=hf-note>You own this home.</span>':i>hm?`<span class=hf-note>Available after you buy the ${PROPS[i-1][0]}.</span>`:(btn?btn.outerHTML+gate:'');
    list+=`<article class="hf-l ${own?'own':''}"><div class=hf-ph>${pic}${own?'<span class="hf-tag own">Owned</span>':cur?'<span class=hf-tag>Next home</span>':''}</div><div class=hf-b><div class=hf-pr>${money(c[1])}</div><h3 class=hf-n>${c[0]}</h3><dl class=hf-st><div><dd>${PBD[i][0]}</dd><dt>Beds</dt></div><div><dd>${PBD[i][1]}</dd><dt>Baths</dt></div><div><dd>${PBD[i][2]}</dd><dt>m²</dt></div></dl><p class=hf-d>${PRF[i]}.</p><div class=hf-a>${act}</div></div></article>`;
   });
   return`<div class=hf><header class=hf-top><h1>Homes for sale</h1><p>Book a viewing here, then sign at the Property office on the highway.</p></header><div class=hf-grid>${list}</div>${garage}</div>`;
  }catch(e){console.warn('property listings',e);return html}
 };
})();
