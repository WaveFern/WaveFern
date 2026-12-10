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
   const hip=(w,d,h,c,x,y,z)=>{const m=new T.Mesh(new T.ConeGeometry(1,h,4),M(c));m.rotation.y=Math.PI/4;m.scale.set(w/1.414,1,d/1.414);m.position.set(x,y+h/2,z);m.castShadow=true;grp.add(m)};
   const tree=(x,z,s=1,c=0x4f8a4a)=>{bx(.35*s,1.4*s,.35*s,0x6b4a2f,x,.7*s,z);const m=new T.Mesh(new T.IcosahedronGeometry(1.2*s,0),M(c));m.position.set(x,2.1*s,z);m.castShadow=true;grp.add(m)};
   const win=(w,h,x,y,z,ax)=>{const g=ax=='x'?[.12,h+.3,w+.3]:[w+.3,h+.3,.12],gl=ax=='x'?[.16,h,w]:[w,h,.16];bx(...g,0xf4f1ea,x,y,z,0);bx(...gl,0x7fa9c2,x+(ax=='x'?.03:0),y,z+(ax=='x'?0:.03),0)};
   if(i==2){ /* penthouse loft: concrete base, glazed upper floor, roof terrace, city behind */
    bx(13,.4,10.5,0xb9b5a8,0,-.2,0);
    bx(9,3.6,6,0xb9b6ac,0,1.8,0);bx(9.4,.35,6.4,0xd9d5cb,0,3.78,0);
    bx(6.6,2.8,4.6,0x7fa9c2,-.9,5.4,-.2);for(let k=-3;k<=3;k++)bx(.1,2.8,4.7,0x2c3a42,-.9+k*1.1,5.4,-.2,0);
    bx(7,.3,5,0xd9d5cb,-.9,6.95,-.2);bx(2.2,.1,5.6,0xb89a6a,3.6,3.98,0);
    win(1.6,1.8,4.55,1.9,1.4,'x');win(1.6,1.8,4.55,1.9,-1.4,'x');win(2,1.8,-2,1.9,3.05,'z');win(2,1.8,1.6,1.9,3.05,'z');bx(1.2,2.2,.15,0x3b3430,-4.2,1.1,3.05,0);
    bx(1.2,.7,.7,0x4f8a4a,3,4.3,1.8);bx(1.2,.7,.7,0x4f8a4a,4.2,4.3,-1.6);
    tree(-5,3.6,.6);
   }else{ /* hillside villa: cream stucco, terracotta hip roof, porch, garden */
    bx(13,.4,10.5,0x7da465,0,-.2,0);bx(1.8,.05,4,0xd9cfb6,0,.02,4.8,0);
    bx(8,.5,6.4,0xb7ab94,0,.25,0);bx(7.4,4.6,5.6,0xece0c4,0,2.8,0);bx(7.6,.18,5.8,0xd9c9a4,0,2.9,0,0);
    hip(8.6,6.8,2.4,0xb5553a,0,5.1,0);bx(.8,2.2,.8,0x9c8a78,2.2,6.2,-.8);
    win(1.1,1.5,-2.2,1.7,2.82,'z');win(1.1,1.5,2.2,1.7,2.82,'z');win(1.1,1.5,-2.2,4,2.82,'z');win(1.1,1.5,0,4,2.82,'z');win(1.1,1.5,2.2,4,2.82,'z');
    win(1.2,1.5,3.72,1.7,-1,'x');win(1.2,1.5,3.72,4,-1,'x');win(1.2,1.5,3.72,1.7,1.3,'x');win(1.2,1.5,3.72,4,1.3,'x');
    bx(1.2,2.1,.15,0x5b3a28,0,1.55,2.85,0);bx(2.4,.18,1.4,0xf4f1ea,0,2.7,3.5);bx(.18,2.2,.18,0xf4f1ea,-1.1,1.6,4.1);bx(.18,2.2,.18,0xf4f1ea,1.1,1.6,4.1);
    bx(4,.7,.5,0x4f8a4a,-3,.5,4.2);bx(.5,.7,4,0x4f8a4a,5.2,.5,3);
    tree(-5.2,2.2,.9);tree(5,-3.2,.8,0x5d9a55);
   }
   grp.rotation.y=0;
   sc.add(new T.HemisphereLight(0xffffff,0x9a8f7a,.62));const dl=new T.DirectionalLight(0xfff1d6,.6);dl.position.set(-8,16,12);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);const c=dl.shadow.camera;c.left=c.bottom=-16;c.right=c.top=16;c.near=1;c.far=50;sc.add(dl);
   const k=i==2?8.2:8.4,cam=new T.OrthographicCamera(-k*1.6,k*1.6,k,-k,.1,100);cam.position.set(15,14,17);cam.lookAt(0,i==2?2.6:2.4,0);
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
