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
.hf-ph img{width:100%;height:100%;object-fit:cover;display:block;image-rendering:pixelated}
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

 /* listing photos: one small lit 3D render per home (320x200, shown with hard pixels), made once and kept */
 const PH={};
 function photo(i){
  if(PH[i]!==undefined)return PH[i];PH[i]='';
  let r;try{
   const W=320,H=200,sc=new THREE.Scene(),T=THREE;
   r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.setClearColor(0xe3dfd2);
   const M=c=>new T.MeshLambertMaterial({color:c,flatShading:true}),grp=new T.Group();sc.add(grp);
   const bx=(w,h,d,c,x,y,z,sh=1)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=!!sh;grp.add(m);return m};
   /* the real in-game home (hseb model, the same one standing in town), on a plinth */
   const mdl=pvModel('h:'+i).clone(true);mdl.scale.multiplyScalar(6.4/1.6);mdl.updateMatrixWorld(true);
   const bb=new T.Box3().setFromObject(mdl),ct=bb.getCenter(new T.Vector3());mdl.position.set(-ct.x,-bb.min.y,-ct.z);grp.add(mdl);
   mdl.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
   bx(10,.4,8.4,[0,0x7da465,0xb9b5a8,0xa6aab0][i]||0xb9b5a8,0,-.2,0);
   const hy=(bb.max.y-bb.min.y)/2;
   grp.rotation.y=0;
   sc.add(new T.HemisphereLight(0xffffff,0x9a8f7a,.62));const dl=new T.DirectionalLight(0xfff1d6,.6);dl.position.set(-8,16,12);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);const c=dl.shadow.camera;c.left=c.bottom=-16;c.right=c.top=16;c.near=1;c.far=50;sc.add(dl);
   const k=5.7,cam=new T.OrthographicCamera(-k*1.6,k*1.6,k,-k,.1,100);cam.position.set(15,14,17);cam.lookAt(0,hy,0);
   r.render(sc,cam);PH[i]=r.domElement.toDataURL();
  }catch(e){console.warn('listing photo',e)}
  try{r&&r.forceContextLoss&&r.forceContextLoss();r&&r.dispose()}catch(e){}
  return PH[i]};
 window.FW_LISTPHOTO=photo;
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
    const i=k+1,c=PROPS[i],own=i<S.home,cur=i==hm,pic0=(r.querySelector('.thp')||{}).innerHTML||'',u=photo(i),pic=u?`<img src="${u}" alt="${c[0]}">`:pic0;
    const act=own?'<span class=hf-note>You own this home.</span>':i>hm?`<span class=hf-note>Available after you buy the ${PROPS[i-1][0]}.</span>`:(btn?btn.outerHTML+gate:'');
    list+=`<article class="hf-l ${own?'own':''}"><div class=hf-ph>${pic}${own?'<span class="hf-tag own">Owned</span>':cur?'<span class=hf-tag>Next home</span>':''}</div><div class=hf-b><div class=hf-pr>${money(c[1])}</div><h3 class=hf-n>${c[0]}</h3><dl class=hf-st><div><dd>${PBD[i][0]}</dd><dt>Beds</dt></div><div><dd>${PBD[i][1]}</dd><dt>Baths</dt></div><div><dd>${PBD[i][2]}</dd><dt>m²</dt></div></dl><p class=hf-d>${PRF[i]}.</p><div class=hf-a>${act}</div></div></article>`;
   });
   return`<div class=hf><header class=hf-top><h1>Homes for sale</h1><p>Book a viewing here, then sign at the Property office on the highway.</p></header><div class=hf-grid>${list}</div>${garage}</div>`;
  }catch(e){console.warn('property listings',e);return html}
 };
})();
