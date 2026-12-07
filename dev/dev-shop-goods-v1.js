/* WaveFern shop goods (v1). Only on /dev/ (FW_DEV). ?nogoods skips it. Test hook: window.FW_GOODS.
   Shops whose counter only said a line (home-city street shops: florist, books, vinyl, records, guitars, hardware, gallery,
   shoes, boutique, tailor, optician, pharmacy) now open a real shop menu, and the tour-city buys that did nothing (bookshop,
   electronics, beauty, florist roses and plants, the keepsake T-shirt) now put a real item in Storage.
   - Things for the home are hidden F entries (not on Amazoom, like the souvenirs of 192-souvenir-shops.js) with small box
     models; buying one adds it to S.inv, so it waits in Storage and is placed like furniture. You can buy them again.
   - Shoes, boutique, tailor and optician sell real clothes and accessories from GAR into the wardrobe (S.wr), like the tour
     boutiques; the pharmacy sells remedies that give energy.
   - The talk box of 272-owner-talk keeps working: its first button runs the shop action, which is now the menu.
   No new saved fields (S.inv, S.wr, S.wc already exist). */
(function(){
 if(!window.FW_DEV)return;
 if(/[?&]nogoods\b/.test(location.search))return;
 if(typeof F=='undefined'||typeof shopModal!='function')return;
 const G=window.FW_GOODS={items:{},hooked:{},err:null};

 /* ---------------- models: [w,h,d,colour,x,y,z] in the item's own space, y up from the floor, +z the front ---------------- */
 const pot=(c,w=.3,h=.28)=>[[w,h,w,c,0,h/2,0],[w+.04,.04,w+.04,c,0,h,0],[w-.06,.02,w-.06,'#4a3422',0,h+.01,0]];
 const stems=(n,h,y0,col,fl,sp=.07)=>{const o=[];for(let k=0;k<n;k++){const a=k*2.4,r=k?sp*(1+(k%3)*.5):0,x=Math.cos(a)*r,z=Math.sin(a)*r,hh=h*(.82+(k%4)*.08);o.push([.02,hh,.02,col,x,y0+hh/2,z],[.08,.07,.08,fl[k%fl.length],x,y0+hh+.03,z])}return o};
 const onT=(m,top='#8a6640',leg='#6b4a2e',w=.5,d=.42)=>[[w,.04,d,top,0,.48,0],[w-.04,.02,d-.04,'#a07a50',0,.505,0],...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,c])=>[.05,.46,.05,leg,a*(w/2-.05),.23,c*(d/2-.05)]),[w-.1,.03,.03,leg,0,.12,d/2-.05],...m.map(q=>[q[0],q[1],q[2],q[3],q[4],q[5]+.51,q[6]])];
 const M={
  rose:[...[[.16,.32,.16,'#bfe3ff',0,.16,0],[.18,.03,.18,'#d8eef8',0,.32,0]],...stems(5,.32,.3,'#2f7a3a',['#d02a3a','#e84a5a'],.04),[.1,.04,.03,'#2f7a3a',.06,.45,.02]],
  sunflower:[[.26,.3,.26,'#c9a477',0,.15,0],[.28,.03,.28,'#9a7650',0,.3,0],...stems(3,.5,.3,'#3f8a3a',['#f2c230'],.06),[.06,.06,.03,'#5a3a1a',0,.84,.04]],
  fern:[...pot('#b8643a',.34,.3),[.5,.18,.5,'#3a8a4a',0,.42,0],[.4,.16,.4,'#4aa45a',.04,.56,-.03],[.26,.14,.26,'#5ab86a',-.03,.68,.03],[.12,.3,.08,'#3a8a4a',.2,.5,.08],[.08,.28,.12,'#3a8a4a',-.2,.48,-.06]],
  orchid:[...pot('#f4f1ea',.22,.2),[.02,.5,.02,'#5a6a3a',0,.45,0],[.16,.03,.02,'#5a6a3a',.06,.68,0],...[[0,.72],[.06,.66],[.12,.6],[-.05,.58]].map(([x,y],k)=>[.08,.07,.05,k%2?'#e8a8d8':'#f4d0ec',x,y,.02]),[.2,.05,.06,'#3a7a3a',0,.24,.06]],
  cactus2:[...pot('#c87a4a',.24,.22),[.12,.42,.12,'#3a8a4a',0,.43,0],[.08,.16,.08,'#3a8a4a',.1,.45,0],[.06,.08,.06,'#3a8a4a',.1,.55,0],[.08,.12,.08,'#3a8a4a',-.09,.38,0],[.05,.05,.05,'#ff6ad5',0,.66,0]],
  books:(()=>{const o=[];const C=['#c0392b','#2d5a8d','#2f8f5a','#e6b422','#8e44ad','#f4f1ea','#1a1a1a'];let y=0;for(let k=0;k<6;k++){const h=.05+(k%3)*.012,w=.3-(k%2)*.04;o.push([w,h,.22-(k%3)*.02,C[k],(k%2?.02:-.02),y+h/2,0],[w-.02,h-.01,.005,'#f4f1ea',(k%2?.02:-.02),y+h/2,.11-(k%3)*.01]);y+=h}return o})(),
  bookends:(()=>{const o=[[.06,.24,.16,'#2a2a2a',-.24,.12,0],[.06,.24,.16,'#2a2a2a',.24,.12,0],[.56,.02,.18,'#6b4a2e',0,.01,0]];const C=['#c0392b','#2d5a8d','#2f8f5a','#e6b422','#8e44ad','#1a1a1a','#e84a8a'];for(let k=0;k<7;k++){const h=.15+(k%3)*.03;o.push([.05,h,.14,C[k],-.17+k*.057,.02+h/2,0])}return o})(),
  bookcase:(()=>{const o=[[.8,1.3,.04,'#6b4a2e',0,.65,-.15],[.04,1.3,.32,'#7a5636',-.38,.65,0],[.04,1.3,.32,'#7a5636',.38,.65,0],[.8,.04,.32,'#7a5636',0,1.3,0]];const C=['#c0392b','#2d5a8d','#2f8f5a','#e6b422','#8e44ad','#f4f1ea','#1a1a1a','#e84a8a'];
   [.05,.47,.89].forEach((y,r)=>{o.push([.74,.03,.3,'#8a6640',0,y,0]);let x=-.34;for(let k=0;x<.3;k++){const w=.04+(k%3)*.012,h=.24+((k+r)%4)*.03;o.push([w,h,.22,C[(k+r*3)%8],x+w/2,y+.015+h/2,.02]);x+=w+.004}});return o})(),
  notebook:[[.26,.03,.34,'#2a2a2a',0,.015,0],[.24,.004,.32,'#f4f1ea',0,.032,0],[.02,.01,.3,'#c0392b',-.08,.036,0],[.03,.012,.16,'#e6b422',.08,.038,.02]],
  framedrec:[[.5,.5,.04,'#1a1a1a',0,.6,0],[.44,.44,.02,'#f4f1ea',0,.6,.02],[.34,.34,.01,'#111',0,.6,.035],[.1,.1,.012,'#e6b422',0,.6,.042],[.06,.6,.06,'#2a2a2a',0,.3,-.06],[.3,.03,.2,'#2a2a2a',0,.015,-.04]],
  crate:(()=>{const o=[[.5,.3,.36,'#a8834c',0,.15,0],[.46,.26,.005,'#8a6a3a',0,.15,.18]];const C=['#1a1a1a','#e84393','#3498db','#f1c40f','#2ecc71','#e74c3c','#1a1a1a','#9b59b6'];for(let k=0;k<8;k++)o.push([.02,.32,.32,C[k],-.2+k*.057,.2+(k%2)*.01,0]);return o})(),
  turntable:[[.46,.08,.36,'#3a2a20',0,.04,0],[.3,.012,.3,'#1a1a1a',-.05,.086,0],[.08,.014,.08,'#e84393',-.05,.094,0],[.03,.04,.03,'#c8c8c8',.15,.1,-.1],[.02,.02,.18,'#c8c8c8',.15,.11,-.02],[.04,.02,.04,'#e8e8e8',.17,.09,.12]],
  uke:[[.24,.03,.24,'#2a2a2a',0,.015,0],[.03,.36,.03,'#2a2a2a',0,.2,-.04],[.22,.26,.06,'#c68a3c',0,.3,0],[.18,.16,.065,'#d89a4c',0,.48,0],[.07,.07,.07,'#3a2a1a',0,.32,.01],[.04,.34,.04,'#3a2a1a',0,.72,0],[.06,.08,.04,'#2a1a10',0,.92,0]],
  amp:[[.46,.4,.26,'#1a1a1a',0,.2,0],[.4,.26,.005,'#3a3a3a',0,.17,.13],[.42,.06,.005,'#c68a3c',0,.34,.131],[.04,.03,.01,'#e8e8e8',-.12,.34,.135],[.04,.03,.01,'#e8e8e8',.02,.34,.135],[.3,.04,.04,'#111',0,.42,0]],
  pedals:[[.6,.04,.22,'#2a2a2a',0,.02,0],...['#e03a3a','#2fe68a','#3a7ad9','#f2c230'].map((c,k)=>[.11,.06,.16,c,-.21+k*.14,.07,0]),...[0,1,2,3].map(k=>[.03,.01,.03,'*ff4040',-.21+k*.14,.105,-.04])],
  toolbox:[[.46,.22,.22,'#c0392b',0,.11,0],[.46,.04,.22,'#a02a20',0,.24,0],[.26,.04,.04,'#2a2a2a',0,.29,0],[.04,.06,.04,'#2a2a2a',-.11,.26,0],[.04,.06,.04,'#2a2a2a',.11,.26,0],[.06,.04,.005,'#d0d0d0',0,.18,.111]],
  paint:[[.2,.24,.2,'#c8ccd0',-.11,.12,0],[.2,.24,.2,'#c8ccd0',.11,.12,0],[.2,.24,.2,'#c8ccd0',0,.36,0],[.2,.09,.005,'#e67e22',-.11,.12,.101],[.2,.09,.005,'#3a7ad9',.11,.12,.101],[.2,.09,.005,'#2ecc71',0,.36,.101],[.21,.02,.21,'#9aa0a6',-.11,.245,0],[.21,.02,.21,'#9aa0a6',.11,.245,0],[.21,.02,.21,'#9aa0a6',0,.485,0],[.03,.02,.2,'#e67e22',-.11,.255,0],[.03,.3,.03,'#8a6a4a',.3,.15,.1],[.08,.1,.03,'#d8d8d8',.3,.32,.1]],
  ladder:[[.04,1.2,.04,'#c8ccd0',-.2,.6,0],[.04,1.2,.04,'#c8ccd0',.2,.6,0],...[.25,.5,.75,1.0].map(y=>[.4,.04,.12,'#9aa0a6',0,y,.02]),[.44,.06,.2,'#e67e22',0,1.2,0]],
  foam:(()=>{const o=[[.6,.6,.04,'#2a2a30',0,.6,0],[.06,.3,.2,'#2a2a2a',0,.15,-.06]];for(let i=0;i<4;i++)for(let j=0;j<4;j++)o.push([.13,.13,.03,(i+j)%2?'#4a3a5a':'#3a2e48',-.21+i*.14,.39+j*.14,.035]);return o})(),
  worklamp:[[.24,.04,.24,'#2a2a2a',0,.02,0],[.03,.7,.03,'#2a2a2a',0,.37,0],[.2,.14,.12,'#f2c230',0,.74,.04],[.16,.1,.01,'*fff2c8',0,.74,.105]],
  print:[[.6,.8,.04,'#1a1a1a',0,.5,0],[.52,.72,.02,'#f4f1ea',0,.5,.02],[.26,.26,.01,'#e84a5a',-.08,.62,.032],[.2,.34,.01,'#3a7ad9',.1,.42,.032],[.12,.12,.01,'#f2c230',.06,.68,.034],[.05,.4,.05,'#6b4a2e',0,.2,-.08]],
  sculpt:[[.3,.5,.3,'#f4f1ea',0,.25,0],[.34,.04,.34,'#e0ddd6',0,.5,0],[.08,.2,.08,'#c9a227',0,.62,0],[.2,.06,.06,'#c9a227',.04,.76,0],[.06,.16,.06,'#c9a227',.12,.86,0],[.1,.1,.1,'#c9a227',-.04,.9,0]],
  photo:[[.36,.28,.03,'#c9a227',0,.18,0],[.3,.22,.01,'#3a5a7a',0,.18,.016],[.3,.08,.012,'#6a9a5a',0,.12,.018],[.06,.06,.012,'#f2c230',.08,.24,.018],[.04,.2,.04,'#8a6a3a',0,.08,-.06]],
  mannequin:[[.4,.04,.4,'#2a2a2a',0,.02,0],[.04,.7,.04,'#9a9aa2',0,.39,0],[.3,.36,.2,'#e8d8c8',0,.92,0],[.34,.08,.22,'#e8d8c8',0,1.12,0],[.26,.3,.18,'#e8d8c8',0,1.3,0],[.08,.1,.08,'#e8d8c8',0,1.5,0],[.12,.06,.12,'#6b4a2e',0,1.58,0],[.02,.5,.005,'#f2c230',.06,1.2,.102],[.22,.02,.005,'#c0392b',0,1.02,.101]],
  shoebox:[[.4,.16,.26,'#f4f4f4',0,.08,0],[.42,.04,.28,'#e03a3a',0,.17,0],[.3,.08,.12,'#1a1a1a',0,.23,0],[.32,.03,.14,'#f4f4f4',0,.19,0],[.06,.04,.01,'#3b82f6',.08,.24,.06]],
  earbuds:[[.12,.05,.08,'#f4f4f4',0,.025,0],[.1,.01,.07,'#e0e0e0',0,.055,0],[.02,.01,.005,'*7ff0b0',0,.03,.041]],
  powerbank:[[.16,.03,.26,'#2a2c30',0,.015,0],[.03,.004,.03,'*7fd0ff',.04,.032,.09],[.02,.004,.02,'#888',-.04,.032,.12]],
  adapter:[[.12,.12,.12,'#f4f4f4',0,.06,0],[.02,.06,.02,'#c8c8c8',-.03,.15,0],[.02,.06,.02,'#c8c8c8',.03,.15,0],[.08,.02,.005,'#3a7ad9',0,.06,.061]],
  glitter:[[.08,.14,.08,'#e8e8f0',0,.07,0],[.09,.04,.09,'#e84a8a',0,.16,0],[.06,.04,.005,'*ffd0f0',0,.08,.041],[.06,.1,.06,'#b07aff',.12,.05,0],[.07,.03,.07,'#2a2a2a',.12,.115,0]],
  tee:[[.3,.03,.3,'#2a2a2a',0,.015,0],[.03,.9,.03,'#888',0,.45,0],[.5,.04,.03,'#888',0,.92,0],[.44,.5,.04,'#f4f1ea',0,.66,.02],[.16,.16,.005,'#e84a5a',0,.72,.042],[.14,.16,.04,'#f4f1ea',-.26,.82,.02],[.14,.16,.04,'#f4f1ea',.26,.82,.02]]};
 ['rose','notebook','earbuds','powerbank','adapter','glitter','photo'].forEach(k=>{M[k]=onT(M[k])});M.turntable=[[.56,.5,.42,'#3a2a20',0,.25,0],[.5,.02,.005,'#5a4030',0,.36,.211],[.5,.02,.005,'#5a4030',0,.14,.211],...[0,1,2,3,4,5].map(k=>[.02,.18,.16,['#1a1a1a','#e84393','#1a1a1a','#3498db','#f1c40f','#1a1a1a'][k],-.2+k*.06,.13,.08]),...M.turntable.map(q=>[q[0],q[1],q[2],q[3],q[4],q[5]+.5,q[6]])];
 const ITEMS=[/* key, name, price, model */
  ['rose','Roses on a side table',12,'rose'],['sunflower','Sunflowers in a jug',15,'sunflower'],['fern','Potted fern',18,'fern'],['orchid','Orchid',24,'orchid'],['cactus2','Flowering cactus',9,'cactus2'],
  ['books','Stack of books',10,'books'],['bookends','Books with bookends',16,'bookends'],['bookcase','Small bookcase',65,'bookcase'],['notebook','Songwriting notebook on a side table',8,'notebook'],
  ['framedrec','Framed record on a stand',30,'framedrec'],['crate','Crate of records',34,'crate'],['turntable','Turntable on a record cabinet',85,'turntable'],
  ['uke','Ukulele on a stand',45,'uke'],['amp','Little practice amp',55,'amp'],['pedals','Pedalboard',40,'pedals'],
  ['toolbox','Toolbox',25,'toolbox'],['paint','Paint tins',18,'paint'],['ladder','Step ladder',30,'ladder'],['foam','Acoustic foam panel',35,'foam'],['worklamp','Work lamp',22,'worklamp'],
  ['print','Abstract print',30,'print'],['sculpt','Gold sculpture',48,'sculpt'],['photo','Framed photo on a side table',20,'photo'],
  ['mannequin','Dress form',40,'mannequin'],['shoebox','Sneakers in their box',35,'shoebox'],
  ['earbuds','Wireless earbuds on a side table',35,'earbuds'],['powerbank','Power bank on a side table',20,'powerbank'],['adapter','Travel adapter on a side table',12,'adapter'],['glitter','Stage glitter and lip balm on a side table',9,'glitter'],['tee','Local T-shirt on a stand',28,'tee']];
 const key=k=>'sg_'+k;
 ITEMS.forEach(([k,n,p,m])=>{const b=M[m].map(q=>q.slice(0,7));let w=.3,d=.3;b.forEach(a=>{w=Math.max(w,Math.abs(a[4])*2+a[0]);d=Math.max(d,Math.abs(a[6])*2+a[2])});
  const K=key(k);G.items[K]={n,p};if(!F[K])Object.defineProperty(F,K,{enumerable:false,writable:true,configurable:true,value:{n,p,sv:1,w:+w.toFixed(2),d:+d.toFixed(2),b,show:b}})});

 /* ---------------- buying ---------------- */
 const pay=p=>{if(S.money<p){snd('err');say('Not enough money.');return false}S.money=+(S.money-p).toFixed(2);return true};
 const toStore=K=>{S.inv=S.inv||{};S.inv[K]=(S.inv[K]||0)+1};
 G.give=K=>toStore(K);
 const wear=(g)=>{S.wr=S.wr||[];S.wr.push(g.id);S.wc=S.wc||{};S.wc[g.id]=(typeof THC!='undefined'&&THC[g.id])||g.dc};
 const garPick=(slots,re,n,seed)=>{const pool=(typeof GAR!='undefined'?GAR:[]).filter(g=>!g.fdr&&g.p>=20&&!/elf|reindeer|santa|snow|xmas|christmas|candy|ginger|festive|jingle/i.test(g.n)&&slots.includes(g.slot)&&(!re||re.test(g.n)));const out=[];let h=0;for(const ch of String(seed))h=(h*31+ch.charCodeAt(0))>>>0;
  for(let i=0;i<pool.length*2&&out.length<Math.min(n,pool.length);i++){const g=pool[(h+i*37)%pool.length];if(!out.includes(g))out.push(g)}return out};
 /* one menu: rows are {n,p,t:'inv'|'wr'|'eat',k|g|e,d} */
 function menu(title,kind,greet,rows){GR=greet;
  shopModal('<i data-k='+kind+'></i>'+esc(title),()=>rows.map(r=>{const own=r.t=='wr'&&(S.wr||[]).includes(r.g.id);return[esc(r.n),r.p,own?'Owned':r.d||(r.t=='inv'?'Goes to your Storage at home':r.t=='wr'?'Goes to your wardrobe at home':'+'+r.e+' energy')]}),
   i=>{const r=rows[i];if(!r)return;
    if(r.t=='wr'){if((S.wr||[]).includes(r.g.id))return snd('err');if(!pay(r.p))return;wear(r.g);snd('cash');return say('Bought '+r.n+'. It is in your wardrobe at home.')}
    if(r.t=='eat'){if(S.energy>=100){snd('err');return say('You are already full of energy.')}if(!pay(r.p))return;S.energy=Math.min(100,S.energy+r.e);snd('eat');return say(r.n+' · +'+r.e+' energy')}
    if(!pay(r.p))return;toStore(r.k);snd('cash');say('Bought: '+r.n+' · it is waiting in your Storage at home')});
  if(typeof SM!='undefined'&&SM){SM.sg=rows.map(r=>r.t=='inv'?r.k:null);pics()}}
 /* a small spinning preview of each thing for the home, in place of the row icon (drawn by the preview loop of 11-os-v2.js) */
 function pics(){const o=typeof SM!='undefined'&&SM;if(!o||!o.sg)return;const its=document.querySelectorAll('#ui .shx-it');let any=0;
  its.forEach((b,i)=>{const k=o.sg[i],ii=b.querySelector('.shx-ii');if(!k||!ii)return;any=1;ii.innerHTML='<canvas class=pv data-k="f:'+k+'" width=128 height=128 style="width:44px;height:44px;image-rendering:pixelated;display:block"></canvas>';ii.style.background='transparent'});
  if(any&&!document.querySelector('#ui .wrd')){const h=document.createElement('i');h.className='wrd';h.style.display='none';const m=document.querySelector('#ui .shx');if(m)m.appendChild(h)}}
 if(typeof smR=='function'){const r0=smR;smR=function(){const v=r0.apply(this,arguments);try{pics()}catch(e){}return v}}
 const inv=(...ks)=>ks.map(k=>({t:'inv',k:key(k),n:G.items[key(k)].n,p:G.items[key(k)].p}));
 const wr=(gs,off=1)=>gs.map(g=>({t:'wr',g,n:g.n,p:Math.max(5,Math.round(g.p*off))}));
 /* home-city shops by SHOPS name: [menu kind for the look, greeting, rows()] */
 const SH={
  Florist:['flowers','"Fresh in this morning. Flowers make a room."',()=>inv('rose','sunflower','orchid','fern','cactus2')],
  Books:['books','"Every song starts as a story. Take one home."',()=>inv('notebook','books','bookends','bookcase')],
  Vinyl:['records','"Dig in. Everything here sounds better on a shelf at home."',()=>inv('crate','framedrec','turntable')],
  Records:['records','"New releases on the wall, and the deck you need to play them."',()=>inv('framedrec','crate','turntable')],
  Guitars:['records','"Strings, amps, pedals. Plug in at home."',()=>inv('uke','amp','pedals')],
  Hardware:['shop','"Building a studio? Foam is aisle two."',()=>inv('foam','toolbox','worklamp','paint','ladder')],
  Gallery:['shop','"Every piece here is by a local artist."',()=>inv('print','photo','sculpt')],
  Shoes:['cloth','"Clean kicks, clean fit."',()=>wr(garPick(['sh'],null,5,'shoes')).concat(inv('shoebox'))],
  Boutique:['cloth','"Fresh drop this week, darling."',()=>wr(garPick(['top','jk','bt'],null,5,'boutique')).concat(inv('mannequin'))],
  Tailor:['cloth','"Made to measure. Well, nearly."',()=>wr(garPick(['jk','top'],/suit|blazer|coat|shirt|jacket|vest/i,5,'tailor')).concat(inv('mannequin'))],
  Optician:['shop','"Shades for the stage are on the right."',()=>{const g=garPick(['ac'],/glass|shade|spec|visor/i,5,'optic');return wr(g.length?g:garPick(['ac'],null,4,'optic'))}],
  Pharmacy:['pharm','"Throat sweets on the left. Singers swear by them."',()=>[{t:'eat',n:'Throat sweets',p:3,e:3},{t:'eat',n:'Vitamin drink',p:4,e:6},{t:'eat',n:'Energy tablets',p:6,e:10},{t:'eat',n:'Bottle of water',p:2,e:2}]]};
 G.open=function(name){const s=SH[name];if(!s)return false;try{menu(name,s[0],s[1],s[2]())}catch(e){G.err=String(e);return false}return true};
 /* point the counter of every such room at its menu (the talk box's first button runs it) */
 function hook(){if(typeof SHOPS=='undefined'||typeof INT=='undefined')return;
  SHOPS.forEach((s,i)=>{if(!SH[s.name]||s.ox==null)return;const x=s.ox+5,z=324.7;
   INT.forEach(t=>{if(t.__sg==s.name||Math.abs(t.x-x)>.3||Math.abs(t.z-z)>.3||!/^Talk to|^Shop /.test(t.l||''))return;t.__sg=s.name;const nm=s.name;t.a=()=>{if(!G.open(SHOPS[i].name||nm))snd('err')};G.hooked[s.name]=(G.hooked[s.name]||0)+1})})}
 let tries=0;const iv=setInterval(()=>{hook();if(++tries>40)clearInterval(iv)},1500);hook();
 G.hook=hook;

 /* ---------------- tour cities: the keepsake buys now leave something in Storage ---------------- */
 const TOUR=[[/^Poetry from|^City guide|^Phrasebook/,'books'],[/^Songwriting notebook/,'notebook'],[/^A single rose/,'rose'],[/^Potted plant/,'fern'],[/^Local T-shirt/,'tee'],
  [/^Wireless earbuds/,'earbuds'],[/^Power bank/,'powerbank'],[/^Travel adapter/,'adapter'],[/^Phone case/,'powerbank'],[/^Lip balm|^Stage glitter/,'glitter']];
 const strip=s=>String(s).replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
 const sm0=shopModal;
 shopModal=function(t,mk,fn){if(!window.DCITY||!DCITY.on)return sm0.apply(this,arguments);
  const map=i=>{try{const r=mk()[i];if(!r)return null;const n=strip(r[0]);const m=TOUR.find(q=>q[0].test(n));return m?key(m[1]):null}catch(e){return null}};
  const mk2=()=>mk().map((r,i)=>{const K=map(i);return K&&r[2]!=='Owned'?[r[0],r[1],'Goes to your Storage at home']:r});
  const fn2=i=>{const K=map(i),m0=S.money;const r=fn(i);if(K&&S.money<m0){toStore(K);say(strip(mk()[i][0])+' · it is waiting in your Storage at home')}return r};
  return sm0.call(this,t,mk2,fn2)};
})();
