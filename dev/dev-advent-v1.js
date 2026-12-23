/* WaveFern dev: ADVENT CALENDAR (Christmas event). Only loaded on /dev/ for now. Add ?noadvent to the address to skip it.

   24 doors, numbered 1 to 24 in a fixed random order like a real advent calendar. Door N opens from midnight (the player's own
   time) on N December. Behind each door is one free, brand-new Christmas item (made in dev-xmas-items-v1.js): clothing, furniture, a pet, or (only once, door 24) Santa's Sleigh. Never money,
   streams or monthly listeners. A missed door can still be opened later in December. Opening a door swings it open, shows the
   item small inside, then the item comes out big with a Claim button.

   LOCKED UNTIL 1 DECEMBER, in code, not just by being on /dev/:
   - On the real site (no window.FW_DEV) the button only exists from 1 December to 31 December, and nothing can be claimed
     outside those dates. So if this file is ever moved into the main game early, players still see nothing until 1 December.
   - On /dev/ the calendar is NOT locked: every door can be opened and claimed straight away, for testing.
     The dev panel (DEV button, "Advent calendar") can set a TEST DATE to see the real one-door-a-day behaviour; only this
     calendar reads it (sessionStorage, this tab only). It does not move the game clock, so it cannot trigger the fresh-start reset.

   Saved in the career as S.adv = {y: year, c: {day: {t, k, n}}} (claimed doors and what each one gave). */
(function(){
 if(/[?&]noadvent/.test(location.search))return;
 const DEV=!!window.FW_DEV;
 const safe=(f,t)=>{try{return f()}catch(e){if(!safe[t]){safe[t]=1;console.warn('advent '+t,e)}}};

 /* ---------- clock: real time, or on /dev/ only a calendar-only test date ---------- */
 const TK='fw_adv_clock';
 const now=()=>{if(DEV){try{const c=JSON.parse(sessionStorage.getItem(TK));if(c&&c.f)return c.f+(Date.now()-c.at)}catch(e){}}return Date.now()};
 const setTest=f=>{try{if(f)sessionStorage.setItem(TK,JSON.stringify({f,at:Date.now()}));else sessionStorage.removeItem(TK)}catch(e){}};
 const testOn=()=>{try{return DEV&&!!sessionStorage.getItem(TK)}catch(e){return false}};
 /* v56.0.71: dates are British dates (Europe/London, which is GMT, UTC+0, all of December), so every player's door opens at the same moment: midnight in Britain. */
 const LON=(()=>{try{const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'numeric',day:'numeric'});return t=>{const o={};f.formatToParts(new Date(t)).forEach(x=>{o[x.type]=+x.value});return o}}catch(e){return t=>{const d=new Date(t);return{year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()}}}})();
 const yr=()=>LON(now()).year;
 const opensAt=(d,y)=>Date.UTC(y==null?yr():y,11,d,0,0,0);
 const season=()=>LON(now()).month==12;/* 1 to 31 December */
 /* on /dev/ every door is open for testing, unless a test date is set (then it behaves like the real game on that date) */
 const devOpen=()=>DEV&&!testOn();
 /* doors open in order: day N only after days 1 to N-1 are claimed (the positions on the board stay shuffled) */
 const ANYK='fw_adv_any',anyOrder=()=>{try{return DEV&&sessionStorage.getItem(ANYK)=='1'}catch(e){return false}};
 const nextDay=()=>{const a=st();for(let d=1;d<=24;d++)if(!(a&&a.c[d]))return d;return 25};
 const dateOk=d=>devOpen()||(season()&&now()>=opensAt(d));
 const ready=d=>dateOk(d)&&(anyOrder()||d<=nextDay());
 const today=()=>season()?Math.min(24,LON(now()).day):0;

 /* ---------- the 24 rewards (items only; exactly one car) ---------- */
 /* t: k = clothing (GAR name), f = furniture (F key), p = pet (PETS name), c = car (CARS name). All of them are made in dev-xmas-items-v1.js. */
 const PLANV=3;
 const PLAN={
  1:{t:'k',n:'Santa Hat'},3:{t:'k',n:'Candy Cane Scarf'},5:{t:'k',n:'Ugly Christmas Sweater'},7:{t:'f',n:'xm_tree'},9:{t:'p',n:'Rudy the Reindeer'},11:{t:'k',n:'Elf Boots'},
  13:{t:'f',n:'xm_ginger'},15:{t:'f',n:'xm_snowman'},17:{t:'p',n:'Snowy the Polar Cub'},19:{t:'k',n:'Santa Coat'},21:{t:'f',n:'xm_globe'},23:{t:'f',n:'xm_nutcracker'},
  24:{t:'L',n:'Legendary Present'}
 };
 /* every other day is a Christmas crate (t:'x'): 2, 4 ... 22. What is inside is rolled when it is opened. */
 for(let d=2;d<=22;d+=2)PLAN[d]={t:'x'};
 /* the doors on the board, left to right, top to bottom (a real advent calendar's mixed-up order). BIG doors are larger. */
 const ORDER=[17,4,22,9,1,13,24,6,19,11,2,15,8,21,3,14,23,10,5,18,12,7,20,16];
 const BIG={24:'b22',12:'b21',6:'b12',18:'b21'};
 const MW={1:'m21',9:'m21'};/* on phones (4 columns) two more wide doors so the board stays a full rectangle */
 const STY=['red','grn','cane','navy','gold','plum'];
 const CAT={L:'Legendary present',k:'Clothing',f:'Furniture',p:'Pet',c:'Car',w:'Car wrap',x:'Present',b:'Profile border'};

 const Sv=()=>{const s=typeof S!='undefined'?S:null;return s&&typeof s=='object'&&s.day!==undefined?s:null};
 /* v56.0.100: a claimed-doors ledger that nothing but a new year clears. The calendar record s.adv is kept when the plan version changes (it used to be wiped, so opened doors reopened and paid out again). The ledger is also mirrored in localStorage so a stale cloud save or another tab cannot reopen a claimed door. */
 const LGK='fw_adv_led';let LG=null;
 const lgLoad=()=>{try{const o=JSON.parse(localStorage.getItem(LGK));LG=o&&o.y===yr()&&o.c&&typeof o.c=='object'?o:{y:yr(),c:{},p:{}};if(!LG.p)LG.p={}}catch(e){LG={y:yr(),c:{},p:{}}}return LG};
 const lgSave=()=>{try{localStorage.setItem(LGK,JSON.stringify(LG))}catch(e){}};
 addEventListener('storage',e=>{if(e.key==LGK)LG=null});
 const st=()=>{const s=Sv();if(!s)return null;const y=yr();if(!s.adv||typeof s.adv!='object'||s.adv.y!==y)s.adv={y,c:{},v:PLANV};s.adv.v=PLANV;
  if(!s.adv.c||typeof s.adv.c!='object')s.adv.c={};if(!s.adv.p||typeof s.adv.p!='object')s.adv.p={};
  const g=(!LG||LG.y!==y)?lgLoad():LG;
  for(const d in g.c)if(!s.adv.c[d])s.adv.c[d]=g.c[d];
  for(const d in g.p)if(!s.adv.p[d]&&!s.adv.c[d])s.adv.p[d]=g.p[d];
  return s.adv};
 /* one-time repair (v56.0.100): doors whose furniture can only come from that door (crates never hold door items) were paid out again when the old plan-version wipe reopened them.
    If Storage holds 2 or more of such an item, at least one is a duplicate, so Storage is cut back to 1. Placed furniture, clothes, pets and cars are never touched. */
 setInterval(()=>{const s=Sv();if(!s||s.advFix>1)return;let n2=0;safe(()=>{s.advFix=1;const un=a=>Array.isArray(a)?a.filter((x,i)=>a.indexOf(x)==i):a;['wr','cars'].forEach(k=>{if(Array.isArray(s[k])){const u=un(s[k]);if(u.length!=s[k].length){s[k]=u;n2++}}});s.advFix=2;s.inv=s.inv||{};let n=0;
  Object.keys(PLAN).forEach(d=>{const p=PLAN[d];if(p.t=='f'&&typeof s.inv[p.n]=='number'&&s.inv[p.n]>1){s.inv[p.n]=1;n++}});
  if(n||n2){safe(()=>autoSave(),'save');safe(()=>{if(typeof csPush=='function')csPush(1)},'cloud')}},'fix')},3000);
 const claimed=d=>{const a=st();return!!(a&&a.c[d])};

 const garFind=n=>typeof GAR!='undefined'?GAR.find(g=>g.n==n&&g.xm):null;
 /* what door d gives this player right now */
 function resolve(d){
  const p=PLAN[d],s=Sv();if(!p||!s)return null;
  if(p.t=='k'){const g=garFind(p.n);if(!g)return fur('xm_presents');const own=(s.wr||[]).includes(g.id);
   return{t:'k',k:'k:'+g.id,id:g.id,n:g.n,note:own?'You already have this one, so it stays in your wardrobe.':'In your wardrobe now. Wear it from the wardrobe in your bedroom.'}}
  if(p.t=='f')return fur(p.n);
  if(p.t=='x'){const a=st(),pr=a&&a.p&&a.p[d];if(pr)return Object.assign({},pr);return{t:'x',k:'x:crate',n:'Christmas Present',note:'Unwrap it to see what is inside: furniture, clothes or a car wrap. You only get one roll, and it is saved the moment the present opens.'}}
  if(p.t=='L'){const a=st(),pr=a&&a.p&&a.p[d];if(pr)return Object.assign({},pr);return{t:'L',k:'x:crate',n:'Legendary Present',rar:4,note:'Santa left one last present. Everything inside is Legendary. Unwrap it for three Legendary items. The roll is saved the moment it opens.'}}
  if(p.t=='p'){
   if(typeof PETS=='undefined')return fur('xm_petbed');
   const pets=s.pets||[],i=PETS.findIndex(x=>x[0]==p.n);
   if(i>=0&&pets.includes(i))return{t:'p',k:'p:'+i,i,n:PETS[i][0],own:1,note:'Already one of your pets, so it keeps following you.'};
   if(i>=0&&pets.length<3)return{t:'p',k:'p:'+i,i,n:PETS[i][0],note:'Your new pet follows you around and adds +1 song quality.'};
   const r=fur(p.n=='Rudy the Reindeer'?'xm_petbed':'xm_sled');r.note='You already have a full pet crew, so here is a '+r.n+' instead. It is in your Storage.';return r}
  if(p.t=='c'){
   if(typeof CARS=='undefined')return fur('xm_presents');
   const cars=s.cars||[],i=CARS.findIndex(c=>c.n==p.n);if(i<0)return fur('xm_presents');
   return{t:'c',k:'c:'+i,i,n:CARS[i].n,own:cars.includes(i),note:cars.includes(i)?'Already in your garage.':'Top speed 80 mph. Parked outside your garage east of the house: walk to it and press E.'+(s.garage?'':' Your garage is unlocked too.')}}
  return null}
 function fur(key){const f=typeof F!='undefined'&&F[key]?F[key]:null;if(!f)return{t:'f',k:'',key,n:key,note:''};return{t:'f',k:'f:'+key,key,n:f.n,note:'Delivered to your Storage. Press F at home to place it.'}}

 /* put a prize into the save (also used by Santa's Lodge presents through FW_ADVENT.crate.grant). false = could not be given. */
 function apply(r){
  const s=Sv();if(!s||!r)return false;
  if(r.t=='L'){let ok=true;(r.items||[]).forEach(x=>{if(!apply(x))ok=false});return ok}
  if(r.t=='w'){s.wraps=s.wraps&&typeof s.wraps=='object'?s.wraps:{};s.wraps[r.pat]=1}
  if(r.t=='k'){s.wr=s.wr||[];if(!s.wr.includes(r.id))s.wr.push(r.id);s.wc=s.wc||{};const g=GAR.find(x=>x.id==r.id);let c=null;safe(()=>{c=THC[r.id]},'thc');if(!s.wc[r.id])s.wc[r.id]=c||g.dc}
  if(r.t=='b'){if(!window.FW_PBORDER||!window.FW_PBORDER.give(r.bid))return false}
  if(r.t=='f'){s.inv=s.inv||{};s.inv[r.key]=(s.inv[r.key]||0)+1}
  if(r.t=='p'){s.pets=s.pets||[];if(Array.isArray(s.petOwn)&&!s.petOwn.includes(r.i))s.petOwn.push(r.i);if(!s.pets.includes(r.i)&&(!Array.isArray(s.petOwn)||s.pets.length<3))s.pets.push(r.i);safe(()=>syncF(),'pet')}
  if(r.t=='c'){s.cars=s.cars||[];if(!s.cars.includes(r.i))s.cars.push(r.i);if(!s.garage)s.garage=1;safe(()=>parkCars(),'car')}
  return true}
 function grant(r){if(!apply(r))return false;safe(()=>updateVersion(),'ver');safe(()=>autoSave(),'save');safe(()=>{if(typeof csPush=='function')csPush(1)},'cloud');return true}
 function give(d){
  LG=null;const s=Sv(),a=st();if(!s||!a||a.c[d]||!ready(d))return null;/* st() also restores a door the ledger says was claimed, so it can never pay out twice */
  const r=resolve(d);if(!r||r.t=='x'||(r.t=='L'&&!(r.items&&r.items.length)))return null;
  const rec={t:r.t,k:r.t=='L'?r.items[0].k:r.k,n:r.n};if(r.t=='L')rec.l=r.items.map(x=>x.n);if(r.rar!=null)rec.r=r.rar;
  /* write the claim record and the ledger first, then pay out; if the payout fails the record is rolled back */
  a.c[d]=rec;const g=lgLoad();g.c[d]=rec;delete g.p[d];lgSave();
  if(!apply(r)){delete a.c[d];delete g.c[d];lgSave();return null}
  if(a.p)delete a.p[d];
  safe(()=>updateVersion(),'ver');safe(()=>autoSave(),'save');safe(()=>{if(typeof csPush=='function')csPush(1)},'cloud');
  return r}


 /* ---------- 3D: the game's own item models (11-os-v2.js pvModel), lit and drawn by this calendar ---------- */
 const lights=sc=>{sc.add(new THREE.AmbientLight(0xfff4e6,.5));const k=new THREE.DirectionalLight(0xffe2b0,.72);k.position.set(3,6,5);sc.add(k);
  const r=new THREE.DirectionalLight(0x9fc8ff,.35);r.position.set(-4,3,-4);sc.add(r);const f=new THREE.DirectionalLight(0xffffff,.18);f.position.set(0,1,6);sc.add(f)};
 /* a copy of the item model, centred, sitting with its bottom at y=0 and about `size` across */
 /* ---------- Christmas crates: rarity tiers, the prize pool, and the models ---------- */
 /* rarity comes from the item's price (Christmas items have no shop price, so dev-xmas-items-v1.js gives each a value) */
 const TIERS=[{n:'Frost',c:'#8fc3e8',min:0,odds:52,flat:30},{n:'Holly',c:'#3fbf6a',min:150,odds:28,flat:28},{n:'Ember',c:'#f08a24',min:500,odds:13,flat:20},
  {n:'Aurora',c:'#b57cff',min:1500,odds:6,flat:14},{n:'Starlight',c:'#ffd23f',min:5000,odds:1,flat:8},
  /* v56: Exotic sits between Ember (Rare) and Aurora (Epic) but is tier 5 so saved tiers 0-4 keep their meaning. Only Santa's presents (the lodge) drop it: min and odds keep the calendar from ever rolling it. */
  {n:'Exotic',c:'#2ec4b6',min:1e9,odds:0,flat:0}];
 /* the look of a tier (colours, sounds, bursts) by how rare it feels: Exotic is level 3, Aurora 4, Starlight 5 */
 const LV=[0,1,2,4,5,3];
 const tierOf=v=>{let t=0;TIERS.forEach((x,i)=>{if(v>=x.min)t=i});return t};
 /* car wraps: pattern number in dev-garage-v1.js, name, value, body colour used for the picture */
 const WRAPS=[[23,'Candy Cane Wrap',600,'#2f8f5a'],[24,'Snowfall Wrap',900,'#2a3f6b'],[25,'Gift Ribbon Wrap',1600,'#1f7a3a'],[26,'Tinsel Garland Wrap',3800,'#7b1e3a'],[27,'Northern Glow Wrap',8000,'#22252b'],[28,'Starlight Foil Wrap',15000,'#1c1d28']];
 let POOL=null;
 function pool(){if(POOL)return POOL;const out=[],X=(window.FW_XMAS_ITEMS&&window.FW_XMAS_ITEMS.VAL)||{};
  if(typeof F!='undefined')Object.getOwnPropertyNames(F).forEach(key=>{const f=F[key];if(!f||!f.b)return;if(key.indexOf('sv_')==0)return;const v=key.indexOf('xm_')==0?X[key]:0;if(v>0)out.push({t:'f',key,n:f.n,v,k:'f:'+key})});
  if(typeof GAR!='undefined')GAR.forEach(g=>{const v=g.xm?X[g.n]:0;if(v>0)out.push({t:'k',id:g.id,n:g.n,v,k:'k:'+g.id})});
  WRAPS.forEach(w=>out.push({t:'w',pat:w[0],n:w[1],v:w[2],k:'w:'+w[0]}));
  /* profile picture borders (256-pfp-borders.js): Christmas-only, they drop from these crates and nowhere else */
  if(window.FW_PBORDER)window.FW_PBORDER.defs.forEach(b=>out.push({t:'b',bid:b.id,n:b.n,v:b.v,k:'b:'+b.id}));
  /* anything a calendar door gives is never in a present, so each prize is only found in one place */
  const door=new Set(Object.values(PLAN).filter(p=>p.t!='x').map(p=>p.n));
  for(let i=out.length-1;i>=0;i--)if(door.has(out[i].n)||door.has(out[i].key))out.splice(i,1);
  out.forEach(o=>o.tier=tierOf(o.v));return POOL=out}
 /* v56.0.143: every prize can only be won once. owned(o) is true for anything already in the save (furniture in storage or placed in the house, clothes, borders, wraps, cars, pets); rolls leave owned prizes out. */
 const owned=o=>{const s=Sv()||{};if(o.t=='f')return !!(s.inv&&s.inv[o.key]>0)||(typeof PL!='undefined'&&Array.isArray(PL)&&PL.some(q=>q&&q.t==o.key));
  if(o.t=='k')return (s.wr||[]).includes(o.id);if(o.t=='b')return !!(window.FW_PBORDER&&window.FW_PBORDER.own(o.bid));if(o.t=='w')return !!(s.wraps&&s.wraps[o.pat]);
  if(o.t=='c')return (s.cars||[]).includes(o.i);if(o.t=='p')return (s.petOwn||[]).includes(o.i)||(s.pets||[]).includes(o.i);return false};
 const byTier=t=>pool().filter(o=>o.tier==t);
 const fresh=t=>byTier(t).filter(o=>!owned(o));
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 /* the real roll: choose a tier by the odds, then any item in it. Every crate is drawn on its own, so you can get the same item again. */
 function rollItem(s,d){
    /* the top tier is guaranteed once per calendar: its odds creep up with every crate that missed, and the last crate (day 22) is certain if none has dropped yet */
  const a=st()||{c:{},p:{}},had=Object.values(a.c).some(x=>x&&x.r===4)||Object.values(a.p).some(x=>x&&x.rar===4),before=Math.max(0,(d||2)/2-1);
  const boost=had?0:before*3,force=!had&&(d||0)>=22,od=TIERS.map(x=>x.odds);od[4]+=boost;od[0]-=boost;
  let r=Math.random()*od.reduce((x,y)=>x+y,0),t=0;for(let i=0;i<od.length;i++){if(r<od[i]){t=i;break}r-=od[i];t=i}
  if(force)t=4;
  for(let d=0;d<TIERS.length;d++)for(const tt of[t-d,t+d]){if(tt<0||tt>=TIERS.length)continue;const c=fresh(tt);if(c.length)return pick(c)}
  const left=pool().filter(o=>!owned(o));return pick(left.length?left:pool())}
 /* the Christmas Eve present: three different Legendary (top tier) items, as many different kinds as possible, unowned ones first */
 function legendPrize(){const s=Sv()||{},all=byTier(4).slice(),own=owned;
  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  sh(all);all.sort((x,y)=>own(x)-own(y));const out=[],kinds={};
  all.forEach(o=>{if(out.length<3&&!kinds[o.t]){kinds[o.t]=1;out.push(o)}});all.forEach(o=>{if(out.length<3&&!out.includes(o))out.push(o)});
  const items=out.map(prizeFrom);return{t:'L',k:'x:crate',n:'Legendary Present',rar:4,items,note:'Three Legendary items: '+items.map(x=>x.n).join(', ')+'.'}}
 function prizeFrom(o){
  const sv=Sv()||{},r={t:o.t,k:o.k,n:o.n,rar:o.tier};
  if(o.t=='f'){const have=(sv.inv&&sv.inv[o.key])||0;r.key=o.key;r.note=have?'DUPLICATE: you already have '+have+' of these, so this is another one. Delivered to your Storage.':'Delivered to your Storage. Press F at home to place it.'}
  if(o.t=='k'){r.id=o.id;const dup=(sv.wr||[]).includes(o.id);r.note=dup?'DUPLICATE: already in your wardrobe, so this one is a spare.':'In your wardrobe now. Wear it from the wardrobe in your bedroom.'}
  if(o.t=='b'){r.bid=o.bid;const P=window.FW_PBORDER,dup=P&&P.own(o.bid);r.note=dup?'DUPLICATE: you already own this border, so this one is a spare.':'A new profile picture border. It is not worn by itself: pause, open your profile, tap the pencil and pick it.'}
  if(o.t=='w'){r.pat=o.pat;const dup=sv.wraps&&sv.wraps[o.pat];r.note=dup?"DUPLICATE: you already own this wrap, so this one is a spare.":"Unlocked in Tom's Garage: pick a car, then Pattern. Wraps are free to apply."}
  return r}
 /* a wrapped Christmas present: red box, lid, white ribbon cross and a big bow */
 let CRATE=null;
 function crateModel(){if(CRATE)return CRATE.clone(true);const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c});
  const bx=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);g.add(m)};
  bx(1,.78,1,0xc0392b,0,.39,0);bx(1.1,.2,1.1,0xa3202f,0,.86,0);
  bx(.2,.8,1.02,0xf4f4f4,0,.4,0);bx(1.02,.8,.2,0xf4f4f4,0,.4,0);bx(.22,.2,1.12,0xf4f4f4,0,.87,0);bx(1.12,.2,.22,0xf4f4f4,0,.87,0);
  bx(.36,.2,.22,0xf4f4f4,-.25,1.07,0);bx(.36,.2,.22,0xf4f4f4,.25,1.07,0);bx(.22,.2,.36,0xf4f4f4,0,1.07,-.25);bx(.22,.2,.36,0xf4f4f4,0,1.07,.25);
  bx(.2,.16,.2,0xe6b422,0,1.14,0);bx(.5,.06,.1,0xe6b422,.45,.98,.45);
  CRATE=g;return g.clone(true)}
 /* the model for any key: crates and wraps are made here, everything else is the game's own item model */
 function rawModel(k){
  if(k=='x:crate')return crateModel();
  if(k.slice(0,2)=='b:'&&window.FW_PBORDER)return window.FW_PBORDER.model(k.slice(2));
  if(k.slice(0,2)=='w:'){const w=WRAPS.find(x=>x[0]==+k.slice(2));const G=window.FW_GARAGE;
   if(w&&G&&typeof mkS=='function')return mkS(G.looked(0,{c:w[3],p:w[0],c2:'#f2f2f2'}))}
  return pvModel(k).clone(true)}
 function itemModel(k,size){const m=rawModel(k),g=new THREE.Group();m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1);g.add(m);
  const bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3()),s=size/Math.max(sz.x,sz.y,sz.z,.001);
  m.scale.setScalar(s);m.position.set(-c.x*s,-bb.min.y*s,-c.z*s);return g}
 /* door pictures: one small renderer, each item drawn once and kept as an image */
 const PIC={};let TR=null,TS=null,TC=null;
 function pic(k){if(!k)return'';if(PIC[k])return PIC[k];return safe(()=>{
  if(!TR){TR=new THREE.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true});TR.setPixelRatio(1);TR.setSize(64,64);TS=new THREE.Scene();lights(TS);TC=new THREE.PerspectiveCamera(30,1,.1,50)}
  const g=itemModel(k,1.6);TS.add(g);g.rotation.y=.62;TC.position.set(0,1.75,4.6);TC.lookAt(0,.62,0);TR.render(TS,TC);TS.remove(g);
  return PIC[k]=TR.domElement.toDataURL()},'pic')||''}

 /* the reveal: a real 3D view of the item on a snowy stand. Drag (mouse or finger) to spin it, wheel or pinch to zoom. */
 function Viewer(cv,k){
  const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false});R.setPixelRatio(1);cv.style.imageRendering='pixelated';const PXS=4;/* one screen pixel of the picture is a 4x4 block, like the game's own pictures */
  const sc=new THREE.Scene();lights(sc);
  const cam=new THREE.PerspectiveCamera(32,1,.1,60);
  const own=[];const mk=(geo,mat)=>{own.push(geo,mat);return new THREE.Mesh(geo,mat)};
  const turn=new THREE.Group();sc.add(turn);
  /* the stand: a chunky stepped plinth built from blocks, snow on top */
  const stand=new THREE.Group();stand.position.y=-.36;stand.scale.set(.74,1,.74);turn.add(stand);
  const blk=(w,h,d,c,x,y,z)=>{const m=mk(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);stand.add(m);return m};
  blk(2.9,.2,2.9,0x7a1420,0,.1,0);blk(2.96,.06,2.96,0xe6b422,0,.23,0);blk(2.7,.2,2.7,0xb5282f,0,.36,0);blk(2.76,.05,2.76,0xf4f4f4,0,.49,0);
  [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2],[0,1.35],[1.35,0],[-1.35,0],[0,-1.35]].forEach(([x,z],i)=>blk(.34,.12+(i%3)*.04,.34,0xf4f4f4,x,.56,z));
  [[-.5,1.28],[.6,-1.25],[1.3,.7],[-1.28,-.4]].forEach(([x,z])=>blk(.12,.12,.12,0xc0392b,x,.58,z));
  const item=itemModel(k,1.75);item.position.y=.02;turn.add(item);
  /* falling snow around it */
  const N=70,pos=new Float32Array(N*3),spd=new Float32Array(N);for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*6;pos[i*3+1]=Math.random()*4-1;pos[i*3+2]=(Math.random()-.5)*4-.5;spd[i]=.004+Math.random()*.01}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pm=new THREE.PointsMaterial({color:0xffffff,size:.11,sizeAttenuation:true,transparent:false,opacity:1,depthWrite:false});own.push(pg,pm);sc.add(new THREE.Points(pg,pm));
  /* controls */
  let yaw=-.5,pitch=.2,vy=0,dist=5.6,drag=null,idle=0,t0=performance.now(),raf=0,dragged=false;const ptr=new Map();let pinch=0;
  const size=()=>{const w=cv.clientWidth||300,h=cv.clientHeight||300;R.setSize(Math.max(8,Math.ceil(w/PXS)),Math.max(8,Math.ceil(h/PXS)),false);cam.aspect=w/h;cam.updateProjectionMatrix()};size();
  const down=e=>{cv.setPointerCapture&&safe(()=>cv.setPointerCapture(e.pointerId),'cap');ptr.set(e.pointerId,[e.clientX,e.clientY]);
   if(ptr.size==1){drag={x:e.clientX,y:e.clientY,t:performance.now()};vy=0;cv.classList.add('grab')}else if(ptr.size==2){const p=[...ptr.values()];pinch=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);drag=null}};
  const move=e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
   if(ptr.size==2&&pinch){const p=[...ptr.values()],d=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);dist=Math.max(3.4,Math.min(8,dist*pinch/d));pinch=d;return}
   if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=Math.max(1,performance.now()-drag.t);
   yaw+=dx*.011;pitch=Math.max(-.25,Math.min(.75,pitch+dy*.007));vy=dx*.011/dt*16;drag={x:e.clientX,y:e.clientY,t:performance.now()};idle=0;
   if(!dragged&&Math.abs(dx)+Math.abs(dy)>2){dragged=true;const h=cv.parentNode&&cv.parentNode.querySelector('.hint');if(h)h.classList.add('gone')}};
  const up=e=>{ptr.delete(e.pointerId);if(ptr.size<2)pinch=0;if(!ptr.size){drag=null;cv.classList.remove('grab')}};
  const wheel=e=>{e.preventDefault();dist=Math.max(3.4,Math.min(8,dist*(1+Math.sign(e.deltaY)*.08)))};
  cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',wheel,{passive:false});
  addEventListener('resize',size);
  const ease=x=>{const c=1.70158*1.3;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
  function loop(){raf=requestAnimationFrame(loop);const t=performance.now(),a=Math.min(1,(t-t0)/750);
   if(!drag){yaw+=vy;vy*=.94;idle++;if(idle>70&&Math.abs(vy)<.002)yaw+=.006}
   const pop=a<1?ease(a):1;item.scale.setScalar(Math.max(.01,pop));item.position.y=.02+Math.sin(t/600)*.04;
   turn.rotation.y=yaw+(1-pop)*-3;
   cam.position.set(0,Math.sin(pitch)*dist+.6,Math.cos(pitch)*dist);cam.lookAt(0,.55,0);
   for(let i=0;i<N;i++){pos[i*3+1]-=spd[i];pos[i*3]+=Math.sin(t/900+i)*.002;if(pos[i*3+1]<-1.2)pos[i*3+1]=3}
   pg.attributes.position.needsUpdate=true;R.render(sc,cam)}
  loop();
  return{dispose(){cancelAnimationFrame(raf);removeEventListener('resize',size);cv.removeEventListener('pointerdown',down);cv.removeEventListener('pointermove',move);
   cv.removeEventListener('pointerup',up);cv.removeEventListener('pointercancel',up);cv.removeEventListener('wheel',wheel);
   own.forEach(o=>safe(()=>o.dispose(),'disp'));safe(()=>R.dispose(),'rd');safe(()=>R.forceContextLoss(),'rl')}}}

 /* ---------- sounds ---------- */
 const jingle=()=>safe(()=>{const N=[659,659,659,0,659,659,659,0,659,784,523,587,659];let t=0;
  N.forEach(f=>{if(f)sdHit(f,.7,.07,TINE,{del:t,jit:0,rev:.3});t+=.13});sdHit(1318,1.2,.03,TINE,{del:t,jit:0,rev:.4})},'jingle')||safe(()=>snd('chime'),'chime');
 const creak=()=>safe(()=>{sdNz(.25,700,.08,{q:6,f2:380,sw:.25});sdHit(220,.12,.12,WOOD,{bend:.2})},'creak')||safe(()=>snd('pop'),'pop');
 const sfx=n=>safe(()=>snd(n),'snd');

 /* ---------- little pixel icons for the doors (16x16) ---------- */
 const ICO={
  star:'<path d="M8 1l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z"/>',
  tree:'<path d="M8 1l4 5h-2l3 4h-2l3 4H2l3-4H3l3-4H4z"/><rect x="7" y="14" width="2" height="2"/>',
  bell:'<path d="M7 1h2v2c3 1 4 3 4 6v3l2 2H1l2-2V9c0-3 1-5 4-6z"/><rect x="6" y="14" width="4" height="2"/>',
  flake:'<path d="M7 0h2v16H7zM0 7h16v2H0zM2 3l1-1 11 11-1 1zM13 2l1 1L3 14l-1-1z"/>',
  bauble:'<rect x="6" y="1" width="4" height="3"/><circle cx="8" cy="10" r="6"/>',
  cane:'<path d="M4 15V6a4 4 0 018 0v2h-3V6a1 1 0 00-2 0v9z"/>',
  gift:'<rect x="1" y="6" width="14" height="10"/><rect x="0" y="4" width="16" height="3"/><path d="M8 4C6 0 3 1 4 4zM8 4c2-4 5-3 4 0z"/>',
  sock:'<path d="M5 0h7v9l-3 5c-1 2-4 2-6 1s-2-4-1-5l3-3z"/>'};
 const ICK=Object.keys(ICO);
 const icon=(n,cls)=>`<svg class="${cls||'ic'}" viewBox="0 0 16 16" aria-hidden="true">${ICO[n]}</svg>`;

 /* ---------- styles ---------- */
 const css=document.createElement('style');
 css.textContent=`
#advb{position:fixed;right:10px;top:96px;z-index:60;display:none;align-items:center;gap:5px;padding:4px 7px;background:#000;color:#e8f3ec;border:2px solid #000;box-shadow:inset 0 -3px #0007,0 0 0 2px #c0392b;font:9px Silkscreen,ui-monospace,monospace;letter-spacing:1px;cursor:pointer}
#advb:hover{background:#1a1a1a}#advb.on{display:flex}
#advb .ic{width:11px;height:11px;fill:#e74c3c}
#advb .bd{min-width:13px;height:13px;padding:0 3px;box-sizing:border-box;background:#c0392b;color:#fff;font:700 9px/13px ui-monospace,monospace;text-align:center}
#advb .bd:empty{display:none}
@keyframes advfade{from{opacity:0}to{opacity:1}}
@keyframes advpop{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}

#advw{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;font:14px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#e8f3ec;background:#000d;animation:advfade .2s ease-out}
#advw .advf{position:relative;width:min(960px,96vw);height:min(760px,94vh);display:flex;flex-direction:column;box-sizing:border-box;padding:22px 18px 12px;background:#0c0c0c;border:3px solid #000;box-shadow:inset 0 0 0 2px #262626,6px 6px 0 #000a;animation:advpop .25s ease-out}
#advw .advf:before{content:'';position:absolute;left:0;right:0;top:0;height:8px;background:repeating-linear-gradient(135deg,#c0392b 0 8px,#f4f4f4 8px 16px);border-bottom:3px solid #000}
#advw .hd{display:flex;align-items:flex-start;gap:14px;margin-bottom:10px}
#advw .hd h2{margin:0 0 4px;font:700 clamp(18px,3vw,26px) Silkscreen,ui-monospace,monospace;letter-spacing:2px;color:#fff}
#advw .hd h2 b{color:#e74c3c}
#advw .sub{flex:1;min-width:0}
#advw .sub p{margin:0 0 7px;color:#8aa094;font-size:13px}
#advw .prog{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#advw .bar{width:150px;height:12px;background:#000;border:2px solid #000;display:flex;gap:1px;padding:1px;box-sizing:border-box}
#advw .bar i{flex:1;background:#262626}#advw .bar i.on{background:#2fe68a}
#advw .st{font:11px Silkscreen,ui-monospace,monospace;letter-spacing:1px;color:#8aa094}
#advw .tt{color:#f2c14e;font-size:11px}
#advw .x{flex:none;width:36px;height:36px;padding:0;font:700 14px Silkscreen,ui-monospace,monospace}
#advw .hd .x{margin-left:auto}
#advw .gw{position:relative;flex:1;min-height:0;overflow:auto;padding:8px;background:#000;border:2px solid #000;box-shadow:inset 0 0 0 2px #1a1a1a;scrollbar-width:thin}
#advw .grid{display:grid;height:100%;min-height:400px;box-sizing:border-box;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(5,1fr);grid-auto-flow:row dense;gap:8px}
#advw .ft{margin-top:8px;color:#8aa094;font-size:12px;text-align:center}

/* a door: a flat painted square, like the rest of the game's buttons */
.advd{position:relative;padding:0;border:0;background:none;cursor:pointer;perspective:800px;font:inherit;color:inherit;min-width:0}
.advd.b22{grid-column:span 2;grid-row:span 2}.advd.b21{grid-column:span 2}.advd.b12{grid-row:span 2}
.advd .in{position:absolute;inset:0;isolation:isolate;z-index:0;background:#2a1a10;border:3px solid #000;box-shadow:inset 0 0 0 3px #4a2f1c,inset 0 -6px 0 #0006;display:flex;align-items:center;justify-content:center;overflow:hidden;box-sizing:border-box}
.advd .in img{position:relative;width:72%;max-width:150px;aspect-ratio:1;object-fit:contain;image-rendering:pixelated}
.advd .lf{position:absolute;inset:0;transform-origin:0 50%;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.35,0,.25,1)}
.advd .fr,.advd .bk{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:3px solid #000;box-sizing:border-box}
.advd .bk{transform:rotateY(180deg);background:#6e4024}
.advd .fr{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;overflow:hidden;background:var(--bg);box-shadow:inset 0 3px 0 #ffffff33,inset 0 -5px 0 #0000004d}
.advd .fr:before{content:'';position:absolute;left:0;right:0;top:0;height:6px;background:#f4f4f4;border-bottom:2px solid #0005}
.advd .knob{position:absolute;right:7px;top:52%;width:6px;height:6px;background:#e6b422;border:2px solid #000}
.advd .n{position:relative;z-index:1;margin-top:4px;font:700 clamp(18px,3vw,32px) Silkscreen,ui-monospace,monospace;color:var(--nc);text-shadow:2px 2px 0 #0006;line-height:1}
.advd .ic{position:relative;z-index:1;width:clamp(12px,1.7vw,18px);height:clamp(12px,1.7vw,18px);fill:var(--ic);shape-rendering:crispEdges}
.advd.b22 .n{font-size:clamp(30px,5.4vw,62px)}
.advd.b22 .ic,.advd.b21 .ic,.advd.b12 .ic{width:clamp(16px,2.2vw,26px);height:clamp(16px,2.2vw,26px)}
.advd .lk{position:absolute;left:7px;bottom:6px;width:10px;height:8px;background:#cfd6d2;border:2px solid #000;z-index:2}
.advd .lk:before{content:'';position:absolute;left:0;top:-7px;width:4px;height:5px;border:2px solid #000;border-bottom:0;background:none;box-shadow:inset 0 0 0 1px #cfd6d2}
.advd .advtg{position:absolute;right:-4px;top:-5px;padding:2px 6px;background:#2fe68a;color:#04120a;font:700 9px Silkscreen,ui-monospace,monospace;letter-spacing:1px;border:2px solid #000;z-index:4}
.advd .ck{position:absolute;right:5px;top:9px;width:18px;height:18px;background:#2fe68a;color:#04120a;border:2px solid #000;font:700 12px/14px ui-monospace,monospace;text-align:center;z-index:3}
.advd .dn{position:absolute;left:9px;top:9px;z-index:2;font:700 11px Silkscreen,ui-monospace,monospace;color:#f2c14e;text-shadow:1px 1px 0 #000}
.advd .nm{position:absolute;z-index:2;left:6px;right:6px;bottom:6px;font:700 10px ui-monospace,monospace;color:#fff;text-shadow:1px 1px 0 #000;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.advd.red{--bg:#b5282f;--nc:#fff;--ic:#f2c14e}
.advd.grn{--bg:#238a4e;--nc:#fff;--ic:#fff}
.advd.cane{--bg:repeating-linear-gradient(135deg,#f4f4f4 0 8px,#c0392b 8px 16px);--nc:#9c1c26;--ic:#238a4e}
.advd.cane .n{background:#f4f4f4;padding:2px 7px;border:2px solid #000;text-shadow:none}
.advd.navy{--bg:#27437d;--nc:#f2c14e;--ic:#cfe9ff}
.advd.gold{--bg:#d9a521;--nc:#7a1420;--ic:#7a1420}
.advd.gold .n{text-shadow:2px 2px 0 #fff6}
.advd.plum{--bg:#7d2f6e;--nc:#fff;--ic:#f2c14e}
.advd.d24 .fr{background:linear-gradient(90deg,transparent 44%,#c0392b 44% 56%,transparent 56%),linear-gradient(transparent 44%,#c0392b 44% 56%,transparent 56%),#1f7a45}
.advd.d24 .n{color:#f2c14e;background:#0f4a28;padding:4px 14px;border:3px solid #000}
.advd.d24 .eve{position:relative;z-index:1;margin-top:6px;padding:2px 8px;background:#c0392b;border:2px solid #000;font:700 clamp(9px,1.2vw,12px) Silkscreen,ui-monospace,monospace;letter-spacing:2px;color:#fff}
.advd.d24 .ic{width:clamp(22px,3vw,34px);height:clamp(22px,3vw,34px);fill:#f2c14e}
.advd.lock{cursor:not-allowed}
.advd.lock .fr{filter:saturate(.45) brightness(.7)}
.advd.rdy .fr{outline:3px solid #f4f4f4;outline-offset:1px}
.advd.rdy:hover{transform:translateY(-2px)}
.advd.rdy:hover .lf{transform:rotateY(-14deg)}
.advd.open .lf{transform:rotateY(-112deg)}
.advd.done .lf,.advd.peek .lf{display:none}
.advd.done:hover .in img{transform:scale(1.06)}
.advd.open .advtg,.advd.peek .advtg{display:none}
.advd.shake{animation:advshake .35s}
@keyframes advshake{20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-2px)}80%{transform:translateX(2px)}}
.advd:focus-visible{outline:3px solid #6fd3ff;outline-offset:2px}
#advw .tip{position:fixed;z-index:5;padding:5px 9px;background:#000;color:#e8f3ec;border:2px solid #2fe68a;font:11px Silkscreen,ui-monospace,monospace;letter-spacing:1px;pointer-events:none;white-space:nowrap;transform:translate(-50%,-100%)}

/* the reveal */
#advr{position:absolute;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;background:#000e;animation:advfade .2s}
#advr .card{position:relative;width:min(500px,94vw);max-height:94vh;overflow:auto;padding:0 0 18px;box-sizing:border-box;text-align:center;background:#0c0c0c;border:3px solid #000;box-shadow:inset 0 0 0 2px #262626,6px 6px 0 #000a;animation:advpop .25s ease-out}
#advr .card:before{content:'';display:block;height:8px;background:repeating-linear-gradient(135deg,#c0392b 0 8px,#f4f4f4 8px 16px);border-bottom:3px solid #000}
#advr .rib{margin:12px 0 0;font:11px Silkscreen,ui-monospace,monospace;letter-spacing:2px;color:#f2c14e}
#advr .stage{position:relative;margin:10px 14px 6px;height:min(320px,40vh);background:linear-gradient(#000 0 72%,#141414 72% 100%);border:2px solid #000;box-shadow:inset 0 0 0 2px #1a1a1a;overflow:hidden}
#advr .stage canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:none}
#advr .stage canvas.grab{cursor:grabbing}
#advr .hint{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);padding:3px 8px;background:#000;border:2px solid #26302a;color:#8aa094;font:10px Silkscreen,ui-monospace,monospace;letter-spacing:1px;pointer-events:none;transition:opacity .4s;white-space:nowrap}
#advr .hint.gone{opacity:0}
#advr h3{margin:8px 12px 5px;font:700 22px Silkscreen,ui-monospace,monospace;color:#fff}
#advr .cat{display:inline-flex;align-items:center;gap:6px;margin-bottom:8px;padding:2px 8px;background:#000;color:#2fe68a;border:2px solid #262626;font:10px Silkscreen,ui-monospace,monospace;letter-spacing:1px}
#advr .cat .ic{width:12px;height:12px;fill:#2fe68a}
#advr p{margin:0 18px 12px;color:#8aa094;font-size:13px;line-height:1.45}
#advr .cl{display:block;margin:12px auto 0;min-width:200px;padding:12px 30px;background:#2fe68a;color:#04120a;border:3px solid #000;box-shadow:inset 0 -4px 0 #0007;font:700 16px Silkscreen,ui-monospace,monospace;letter-spacing:2px;cursor:pointer}
#advr .cl:hover{background:#5cf0a6}
#advr .cl:active{transform:translateY(1px)}
#advr .cl:disabled{background:#262626;color:#8aa094;cursor:default}
#advr .later{display:block;margin:10px auto 0}
#advr .cl.later{min-width:140px;padding:8px 18px;background:#262626;color:#8aa094;font-size:12px}#advr .cl.later:hover{background:#333;color:#e8f3ec}
.advfly{position:fixed;z-index:95;pointer-events:none;will-change:transform;image-rendering:pixelated}
.advcf{position:fixed;z-index:96;width:8px;height:8px;pointer-events:none;will-change:transform,opacity}

/* present doors: a wrapped gift with a white ribbon */
.advd.crt{--bg:#b5282f;--nc:#fff;--ic:#e6b422}
.advd.crt .fr{background:linear-gradient(90deg,transparent 43%,#f4f4f4 43% 57%,transparent 57%),linear-gradient(transparent 43%,#f4f4f4 43% 57%,transparent 57%),#b5282f}
.advd.crt .n{background:#b5282f;padding:2px 8px;border:2px solid #000}
.advd .crl{position:relative;z-index:1;margin-top:3px;padding:1px 6px;background:#e6b422;color:#1a1008;border:2px solid #000;font:700 clamp(8px,1vw,10px) Silkscreen,ui-monospace,monospace;letter-spacing:1px}
/* rarity */
#advr .rar{display:inline-block;margin:0 6px 8px 0;padding:2px 8px;background:#000;color:var(--rc);border:2px solid var(--rc);font:700 10px Silkscreen,ui-monospace,monospace;letter-spacing:2px;vertical-align:top}
#advr .meta{line-height:1}
#advr .stage{border-color:#000;box-shadow:inset 0 0 0 2px #262626,inset 0 -4px 0 var(--rc,#262626)}
#advr .fl{position:absolute;inset:0;pointer-events:none;z-index:4}
#advr .v3{position:absolute;right:8px;bottom:8px;z-index:5;padding:3px 8px;font:10px Silkscreen,ui-monospace,monospace;letter-spacing:1px}
#advr .strip.landed .tl{opacity:.35;transition:opacity .4s}
#advr .strip.landed .tl.won{opacity:1;transform:scale(1.18);transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
#advr .tl.won{animation:advglow .5s steps(2,jump-none) infinite alternate}
@keyframes advglow{from{box-shadow:inset 0 0 0 2px var(--rc),0 0 0 2px var(--rc)}to{box-shadow:inset 0 0 0 2px var(--rc),0 0 0 4px var(--rc),4px 4px 0 4px #000}}
/* the case opening strip */
#advr .strip{position:absolute;inset:0;overflow:hidden;background:#000}
#advr .rail{position:absolute;left:0;top:50%;display:flex;margin-top:-84px;will-change:transform}
#advr .tl{flex:none;width:104px;height:168px;margin:0 3px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:6px 4px;background:#0c0c0c;border:2px solid #000;border-bottom:6px solid var(--rc);box-shadow:inset 0 0 0 2px #1a1a1a}
#advr .tl img{width:84px;height:84px;image-rendering:pixelated}
#advr .tl b{max-width:96px;font:700 10px ui-monospace,monospace;color:#e8f3ec;text-align:center;line-height:1.15;max-height:24px;overflow:hidden}
#advr .tl.rt{background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--rc) 55%,#000) 0,#0c0c0c 72%)}
#advr .tl.rt img{filter:drop-shadow(0 0 6px var(--rc))}
#advr .tl.rt b{font:700 12px Silkscreen,ui-monospace,monospace;color:var(--rc);letter-spacing:1px;max-height:none}
#advr .tl i{font:normal 9px Silkscreen,ui-monospace,monospace;letter-spacing:1px;color:var(--rc)}
#advr .tl.won{background:#1a1a1a;box-shadow:inset 0 0 0 2px var(--rc),0 0 0 2px var(--rc)}
#advr .mk{position:absolute;left:50%;top:0;bottom:0;width:4px;margin-left:-2px;background:#ffd23f;box-shadow:0 0 0 2px #000}
#advr .mk:before,#advr .mk:after{content:'';position:absolute;left:-6px;width:0;height:0;border:8px solid transparent}
#advr .mk:before{top:0;border-top-color:#ffd23f;border-bottom:0}
#advr .mk:after{bottom:0;border-bottom-color:#ffd23f;border-top:0}
#advr .sh{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#000 0,transparent 18%,transparent 82%,#000 100%)}

#advw .gw{display:flex;flex-direction:column;gap:8px}
#advw .grid{height:auto;flex:1 0 auto}
#advr .advcap{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:7;padding:3px 10px;background:#000;border:2px solid #ffd23f;color:#ffd23f;font:700 11px Silkscreen,ui-monospace,monospace;letter-spacing:2px;pointer-events:none;white-space:nowrap}
#advr .lgt{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;gap:8px}
#advr .lgt .tl{width:min(30%,128px);height:auto;aspect-ratio:104/168;transform-origin:50% 80%}
#advr .lgt .tl img{width:min(84px,80%);height:auto;aspect-ratio:1}
@media (max-width:640px){
 #advw .advf{padding:20px 10px 10px;height:96vh}
 #advw .hd{flex-wrap:wrap;gap:8px}
 #advw .sub{order:3;flex-basis:100%}
 #advw .gw{padding:6px}
 #advw .grid{grid-template-columns:repeat(4,1fr);grid-template-rows:none;grid-auto-rows:minmax(76px,1fr);height:auto;gap:6px}
 .advd.m21{grid-column:span 2}
 #advr .stage{height:min(270px,36vh)}
}
#advr .stage.chg{animation:advchg .35s steps(3,end) infinite alternate}
@keyframes advchg{from{box-shadow:inset 0 0 0 2px #262626,inset 0 0 0 0 #fff0}to{box-shadow:inset 0 0 0 2px #f2c14e,inset 0 0 50px 8px #f2c14e55}}
#advr .tl.hot{border-color:var(--rc);transform:translateY(-6px);transition:transform .08s}
#advr .tl{transition:transform .12s}
#advr .skip{position:absolute;right:8px;bottom:8px;z-index:6;padding:3px 8px;background:#000;color:#8aa094;border:2px solid #26302a;font:10px Silkscreen,ui-monospace,monospace;letter-spacing:1px;cursor:pointer}
#advr .skip:hover{color:#fff;border-color:#8aa094}
#advr .advring{position:absolute;left:50%;top:50%;width:90px;height:90px;border:4px solid #fff;border-radius:50%;pointer-events:none;z-index:4;box-sizing:border-box}
#advr .advrays{position:absolute;left:50%;top:50%;width:760px;height:760px;pointer-events:none;z-index:0;opacity:0;background:repeating-conic-gradient(from 0deg,var(--rc) 0 8deg,transparent 8deg 24deg);-webkit-mask:radial-gradient(circle,#000 0,#0000 68%);mask:radial-gradient(circle,#000 0,#0000 68%)}
#advr .strip{z-index:1}
#advr .strip.landed{background:transparent}
/* ---- Santa's present card (gift cfg.theme 'xm'): a night of falling snow, a red wrapped card with a gold edge and a bow,
   gift-tag tiles on a snowy stage, a candy-cane marker and a gold button ---- */
#advr.xm{background:radial-gradient(ellipse at 50% 35%,#1c3a66e6 0,#081226f2 62%,#03060cf7 100%);overflow:hidden}
#advr.xm .snw{position:absolute;inset:-200px 0 0;pointer-events:none;z-index:0;opacity:.85;background-image:radial-gradient(3px 3px at 20px 30px,#fff,#0000),radial-gradient(2px 2px at 120px 80px,#fff,#0000),radial-gradient(3px 3px at 60px 150px,#dfefff,#0000),radial-gradient(2px 2px at 170px 170px,#fff,#0000),radial-gradient(2px 2px at 90px 10px,#fff,#0000);background-size:200px 200px;animation:advsnow 9s linear infinite}
#advr.xm .snw.s2{opacity:.45;background-size:130px 130px;animation-duration:14s;filter:blur(1px)}
@keyframes advsnow{from{transform:translateY(0)}to{transform:translateY(200px)}}
#advr.xm .card{z-index:1;overflow:visible;margin-top:18px;background:repeating-linear-gradient(135deg,#0000 0 14px,#ffffff08 14px 28px),linear-gradient(#8e1420,#5b0b14);border:3px solid #000;box-shadow:inset 0 0 0 3px #e6b422,inset 0 0 0 6px #6d0e18,inset 0 0 0 8px #e6b42266,0 0 70px #ff5a3a40,8px 8px 0 #000b;animation:advxmin .5s cubic-bezier(.2,.9,.3,1.25)}
@keyframes advxmin{from{transform:translateY(40px) scale(.85);opacity:0}to{transform:none;opacity:1}}
#advr.xm .card:before{height:14px;background:radial-gradient(circle at 8px 7px,#ff3b3b 0 3px,#0000 3.5px) 0 0/34px 14px,radial-gradient(circle at 22px 9px,#ffd75e 0 2px,#0000 2.5px) 0 0/34px 14px,repeating-linear-gradient(135deg,#1f6e36 0 7px,#2f9e4f 7px 14px);border-bottom:3px solid #000}
#advr.xm .bow{position:absolute;left:50%;top:-30px;width:84px;height:44px;margin-left:-42px;z-index:3;pointer-events:none;filter:drop-shadow(3px 3px 0 #000a);
 background:radial-gradient(circle at 50% 55%,#fff0b8 0 4px,#e6b422 4px 9px,#000 9px 12px,#0000 12.5px)}
#advr.xm .bow:before,#advr.xm .bow:after{content:'';position:absolute;z-index:-1;top:6px;width:36px;height:30px;background:linear-gradient(#ffd75e,#c8921a);border:3px solid #000;box-sizing:border-box;border-radius:50% 10% 50% 10%}
#advr.xm .bow:before{left:2px;transform:rotate(-14deg)}#advr.xm .bow:after{right:2px;transform:scaleX(-1) rotate(-14deg)}
#advr.xm .rib{margin:18px 0 0;font:700 15px Silkscreen,ui-monospace,monospace;letter-spacing:5px;color:#ffd75e;text-shadow:2px 2px 0 #000}
#advr.xm .rib:before,#advr.xm .rib:after{content:'✦';margin:0 10px;color:#fff6c8}
#advr.xm .stage{position:relative;background:radial-gradient(ellipse at 50% 108%,#ffd27a66 0,#0000 55%),linear-gradient(#0a1631,#1b3561);border:3px solid #000;box-shadow:inset 0 0 0 2px #e6b42299,inset 0 -5px 0 var(--rc,#e6b422)}
#advr.xm .stage canvas{position:relative;z-index:1}
#advr.xm .stage .snw.s3{inset:-200px 0 0;opacity:.55;background-size:110px 110px;animation-duration:7s;z-index:0}
#advr.xm .stage .glw{position:absolute;left:50%;bottom:-40px;width:340px;height:160px;margin-left:-170px;border-radius:50%;background:radial-gradient(ellipse,var(--rc,#ffd75e) 0,#0000 70%);opacity:.28;z-index:0;pointer-events:none;animation:advglw 2.4s ease-in-out infinite alternate}
@keyframes advglw{to{opacity:.5;transform:scale(1.15)}}
#advr.xm .strip{background:#0a1631cc}
#advr.xm .strip.landed{background:#0a163155}
#advr.xm .sh{background:linear-gradient(90deg,#0a1631 0,#0000 20%,#0000 80%,#0a1631 100%)}
#advr.xm .tl{position:relative;background:linear-gradient(#fff9ec,#efe0bf);border:3px solid #000;border-bottom:8px solid var(--rc);box-shadow:inset 0 0 0 2px #fff,0 4px 0 #0006;clip-path:polygon(18% 0,82% 0,100% 9%,100% 100%,0 100%,0 9%)}
#advr.xm .tl:before{content:'';position:absolute;left:50%;top:7px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#0a1631;box-shadow:0 0 0 2px #b08a3a}
#advr.xm .tl img{width:92px;height:92px;margin-top:8px;filter:drop-shadow(2px 3px 0 #0003)}
#advr.xm .tl b{color:#3a1a0a}
#advr.xm .tl i{padding:1px 6px;background:var(--rc);color:#120800;font-weight:700;border:2px solid #000}
#advr.xm .tl.rt{background:linear-gradient(90deg,#0000 41%,#fff6 41% 59%,#0000 59%),linear-gradient(#0000 46%,#fff6 46% 60%,#0000 60%),linear-gradient(color-mix(in srgb,var(--rc) 85%,#fff),color-mix(in srgb,var(--rc) 70%,#000))}
#advr.xm .tl.rt img{filter:drop-shadow(0 0 8px #fff)}
#advr.xm .tl.rt b{color:#fff;text-shadow:2px 2px 0 #000;font-size:13px}
#advr.xm .tl.rt i{background:#000;color:#fff}
#advr.xm .tl.hot{transform:translateY(-8px) rotate(-2deg)}
#advr.xm .strip.landed .tl.won{transform:scale(1.22);filter:drop-shadow(0 0 14px var(--rc)) drop-shadow(0 0 4px #fff)}
#advr.xm .mk{width:8px;margin-left:-4px;background:repeating-linear-gradient(45deg,#fff 0 6px,#e8262b 6px 12px);box-shadow:0 0 0 2px #000,0 0 14px #fff8}
#advr.xm .mk:before{border-top-color:#ffd75e}#advr.xm .mk:after{border-bottom-color:#ffd75e}
#advr.xm h3{font-size:24px;color:#ffe08a;text-shadow:3px 3px 0 #000}
#advr.xm p{color:#f6d6cf}
#advr.xm .cat{background:#0007;border-color:#000;color:#9ff0c0}
#advr.xm .cl{position:relative;overflow:hidden;background:linear-gradient(#ffe07a,#e6a91a);color:#3a1500;border:3px solid #000;box-shadow:inset 0 -5px 0 #a8700a,0 0 22px #ffd75e55;font-size:18px;letter-spacing:3px}
#advr.xm .cl:after{content:'';position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(90deg,#fff0,#fff9,#fff0);transform:skewX(-20deg);animation:advshine 2.6s ease-in-out infinite}
@keyframes advshine{0%,55%{left:-40%}100%{left:130%}}
#advr.xm .cl:hover{background:linear-gradient(#fff0a8,#f0b82a)}
#advr.xm .cl:disabled{background:#3a0a10;color:#e6b42299;box-shadow:inset 0 -5px 0 #200408}#advr.xm .cl:disabled:after{display:none}
#advr.xm .cl.later{background:#3a0a10;color:#f6d6cf;font-size:12px;box-shadow:inset 0 -4px 0 #200408}#advr.xm .cl.later:after{display:none}#advr.xm .cl.later:hover{background:#56101a;color:#fff}
#advr.xm .skip,#advr.xm .v3{background:#0a1631;border-color:#e6b42288;color:#ffe08a}
#advr.xm .advban{font-size:34px;top:14px}
@media (prefers-reduced-motion:reduce){#advr.xm .snw,#advr.xm .cl:after,#advr.xm .glw{animation:none}}
#advr .advban{position:absolute;left:50%;top:10px;z-index:7;pointer-events:none;font:700 28px Silkscreen,ui-monospace,monospace;letter-spacing:3px;text-shadow:3px 3px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000;white-space:nowrap}
@media (prefers-reduced-motion:reduce){#advw *,#advr *{animation-duration:.01s!important}.advd .lf{transition-duration:.2s}}
`;
 document.head.appendChild(css);

 /* ---------- v56.0.74 restyle: a painted wooden cabinet with real doors, string lights and brass, in the game's pixel style ---------- */
 const css2=document.createElement('style');
 css2.textContent=`
#advw{background:#050a14ee}
#advw .advf{background:repeating-linear-gradient(90deg,#2a190e 0 58px,#1c0f07 58px 60px,#32200f 60px 118px,#1c0f07 118px 120px);border:3px solid #000;box-shadow:inset 0 0 0 3px #6b4423,inset 0 0 0 5px #000,inset 0 0 0 7px #3b2412,6px 6px 0 #000a}
#advw .advf:before{height:12px;background:repeating-linear-gradient(135deg,#c0392b 0 8px,#f4f4f4 8px 16px);border-bottom:3px solid #000;box-shadow:0 3px 0 #0005}
#advw .advf:after{content:'';position:absolute;left:10px;right:10px;top:15px;height:12px;pointer-events:none;z-index:1;image-rendering:pixelated;
 background:conic-gradient(from 0deg at 0 0,#0000 0) 0 0/0 0,linear-gradient(90deg,#0000 0 4px,#ff4b4b 4px 12px,#0000 12px 22px,#ffd75e 22px 30px,#0000 30px 40px,#46e083 40px 48px,#0000 48px 58px,#5ab4ff 58px 66px,#0000 66px 72px) 0 2px/72px 8px repeat-x;animation:advlt 1.4s steps(1) infinite}
@keyframes advlt{50%{filter:brightness(.55)}}
#advw .hd{margin-top:12px}
#advw .hd h2{display:inline-block;padding:5px 14px 4px;background:#7a1420;border:3px solid #000;box-shadow:inset 0 0 0 2px #e6b422,3px 3px 0 #000a;color:#fff6c8;text-shadow:2px 2px 0 #000}
#advw .hd h2 b{color:#ffd75e}
#advw .sub p{color:#d8c6a6}
#advw .dly{display:inline-block;margin-right:6px;padding:1px 7px;background:#2fe68a;color:#04120a;border:2px solid #000;font:700 10px Silkscreen,ui-monospace,monospace;letter-spacing:2px;animation:advdly 1s steps(2,jump-none) infinite alternate}
@keyframes advdly{from{background:#2fe68a}to{background:#9ff7c8}}
#advw .bar{width:min(300px,100%);height:16px;gap:2px;padding:2px;background:#120a05;border:2px solid #000;box-shadow:inset 0 0 0 2px #4a2f1c}
#advw .bar i{background:#2a1a10;box-shadow:inset 0 -2px #0006}
#advw .bar i.on{background:#ff4b4b;box-shadow:inset 0 2px #fff6}
#advw .bar i.on:nth-child(3n+2){background:#ffd75e;box-shadow:inset 0 2px #fff6}
#advw .bar i.on:nth-child(3n){background:#46e083;box-shadow:inset 0 2px #fff6}
#advw .st{color:#d8c6a6}
#advw .gw{background:#0d0703;border:3px solid #000;box-shadow:inset 0 0 0 3px #6b4423,inset 0 0 0 5px #000}
#advw .grid{gap:9px}
#advw .ft{color:#b9a37c}
.advd .in{background:#1b0e06;box-shadow:inset 0 0 0 3px #4a2f1c,inset 0 8px 0 #0008,inset 0 -6px 0 #0006}
.advd .fr{box-shadow:inset 0 0 0 3px #ffffff26,inset 0 -6px 0 #0000004d}
.advd .fr:before{height:10px;background:linear-gradient(90deg,#fff 0 6px,#0000 6px 8px) 0 6px/8px 4px repeat-x,linear-gradient(90deg,#fff 0 4px,#0000 4px 12px,#fff 12px 18px,#0000 18px 24px) 0 4px/24px 2px repeat-x,linear-gradient(#fff,#fff) 0 0/100% 4px no-repeat;border-bottom:0;z-index:2}
.advd .fr:after{content:'';position:absolute;left:14%;right:14%;top:20%;bottom:12%;border:2px solid #0005;box-shadow:inset 2px 2px 0 #0004,2px 2px 0 #fff2;pointer-events:none}
.advd.b22 .fr:after,.advd.b12 .fr:after{left:12%;right:12%}
.advd .fr .hg{position:absolute;left:0;width:6px;height:14%;background:#e6b422;border:2px solid #000;border-left:0;z-index:2}
.advd .fr .hg.a{top:16%}.advd .fr .hg.b{bottom:16%}
.advd .knob{width:9px;height:9px;right:9px;background:#e6b422;box-shadow:inset 2px 2px #fff6c8;border:2px solid #000;z-index:2}
.advd .n{text-shadow:3px 3px 0 #000,-1px -1px 0 #0008;-webkit-text-stroke:0}
.advd.cane{--bg:#a8232b}
.advd.cane .fr{background:repeating-linear-gradient(135deg,#d9d2c4 0 6px,#b5282f 6px 14px)}
.advd.cane .n{background:#fff6dc;border:3px solid #000;box-shadow:3px 3px 0 #0007;color:#8a1520}
.advd.crt .n{background:#8e1420;border:3px solid #000;box-shadow:3px 3px 0 #0007}
.advd.rdy .fr{outline:0;animation:advrdy 1.2s steps(1) infinite}
@keyframes advrdy{0%{box-shadow:inset 0 0 0 3px #ffffff26,inset 0 -6px 0 #0000004d,0 0 0 3px #ffd75e}50%{box-shadow:inset 0 0 0 3px #ffffff26,inset 0 -6px 0 #0000004d,0 0 0 3px #46e083}}
.advd.lock .fr{filter:saturate(.35) brightness(.55) contrast(1.1)}
.advd.lock .fr:after{border-color:#0008}
.advd .advtg{background:#ffd75e;border-radius:0;box-shadow:2px 2px 0 #000;animation:advtg .8s steps(2,jump-none) infinite alternate}
@keyframes advtg{to{transform:translateY(-3px)}}
.advd.rdy:hover .lf{transform:rotateY(-18deg)}
.advd .lf{transition:transform .9s cubic-bezier(.3,1.25,.4,1)}
.advd.open .lf{transform:rotateY(-118deg)}
#advr .fk{position:absolute;left:50%;top:-4px;width:0;height:0;margin-left:-9px;border:9px solid transparent;border-top:20px solid #fff;border-bottom:0;transform-origin:50% 0;z-index:3;filter:drop-shadow(2px 2px 0 #000)}
#advr.xm .fk{border-top-color:#ffd75e}
#advr .stage .glw{opacity:.28}
#advr .advring{border-radius:0}
#advr.xm .glw{display:none}
#advr.xm .stage{background:linear-gradient(#0a1631 0 78%,#12254a 78% 100%)}
#advr.xm{background:#050c1af2}
#advr.xm .bow{background:linear-gradient(#e6b422,#e6b422) 50% 55%/18px 18px no-repeat,linear-gradient(#000,#000) 50% 55%/26px 26px no-repeat;filter:drop-shadow(3px 3px 0 #000a)}
#advr.xm .bow:before,#advr.xm .bow:after{border-radius:0;clip-path:polygon(0 25%,25% 25%,25% 0,100% 0,100% 100%,25% 100%,25% 75%,0 75%)}
#advr.xm .card:before{background:linear-gradient(90deg,#ff3b3b 0 6px,#0000 6px 17px,#ffd75e 17px 23px,#0000 23px 34px) 4px 3px/34px 6px repeat-x,repeating-linear-gradient(135deg,#1f6e36 0 7px,#2f9e4f 7px 14px)}
#advr.xm .tl.hot,#advr.xm .strip.landed .tl.won{filter:none}
`;
 document.head.appendChild(css2);

 /* ---------- v56.0.98 pixel pass: the present roll cards and the opened-present card use flat colours, stepped corners, hard shadows and dithering only (no soft glows, gradients or round shapes) ---------- */
 const flakes=(n,seed)=>{let s=seed,r=()=>(s=(s*1664525+1013904223)>>>0)/4294967296,a=[];for(let k=0;k<6;k++)for(let i=0;i<n;i++){s=(seed+i*7919)>>>0;const x=Math.floor(r()*480)*4,y=Math.floor(r()*50)*4+k*200;a.push(x+'px '+y+'px #fff')}return a.join(',')};
 const css3=document.createElement('style');
 css3.textContent=`
html body #advr.xm{--nt:polygon(0 6px,3px 6px,3px 3px,6px 3px,6px 0,calc(100% - 6px) 0,calc(100% - 6px) 3px,calc(100% - 3px) 3px,calc(100% - 3px) 6px,100% 6px,100% calc(100% - 6px),calc(100% - 3px) calc(100% - 6px),calc(100% - 3px) calc(100% - 3px),calc(100% - 6px) calc(100% - 3px),calc(100% - 6px) 100%,6px 100%,6px calc(100% - 3px),3px calc(100% - 3px),3px calc(100% - 6px),0 calc(100% - 6px))}
html body #advr.xm .snw,html body #advr.xm .snw.s2,html body #advr.xm .stage .snw.s3{background:none;filter:none}
html body #advr.xm .snw:before{content:'';position:absolute;left:0;top:0;width:4px;height:4px;background:#fff;box-shadow:${flakes(40,11)}}
html body #advr.xm .snw.s2:before,html body #advr.xm .stage .snw.s3:before{width:4px;height:4px;box-shadow:${flakes(34,977)}}
html body #advr.xm .tl{width:104px;height:168px;clip-path:var(--nt);background:repeating-conic-gradient(#1a1536 0 25%,#16122d 0 50%) 0 0/8px 8px;border:3px solid #000;border-bottom-width:3px;box-shadow:inset 0 0 0 3px var(--rc),inset 0 -26px 0 -0px #0006;padding:10px 4px 6px}
html body #advr.xm .tl:before{content:'';position:absolute;left:50%;top:5px;width:8px;height:6px;margin:0 0 0 -4px;border-radius:0;background:var(--rc);box-shadow:none}
html body #advr.xm .tl img{width:84px;height:84px;margin-top:6px;image-rendering:pixelated;filter:drop-shadow(0 4px 0 #0009)}
html body #advr.xm .tl b{color:#fff4d6;font:700 9px Silkscreen,ui-monospace,monospace;letter-spacing:0;line-height:1.2;text-shadow:1px 1px 0 #000}
html body #advr.xm .tl i{padding:2px 6px;background:var(--rc);color:#0a0610;border:2px solid #000;font:700 9px Silkscreen,ui-monospace,monospace;letter-spacing:1px}
html body #advr.xm .tl.rt{background:repeating-conic-gradient(#0003 0 25%,#0000 0 50%) 0 0/8px 8px,var(--rc);box-shadow:inset 0 0 0 3px #000,inset 0 0 0 5px #fff6}
html body #advr.xm .tl.rt:before{background:#000}
html body #advr.xm .tl.rt img{filter:drop-shadow(0 4px 0 #0007)}
html body #advr.xm .tl.rt b{font-size:11px;color:#fff;text-shadow:2px 2px 0 #000}
html body #advr.xm .tl.rt i{background:#000;color:#fff}
html body #advr.xm .tl.hot{transform:translateY(-8px)}
html body #advr.xm .tl.won{animation:advwon .5s steps(1) infinite}
@keyframes advwon{0%{box-shadow:inset 0 0 0 3px var(--rc),inset 0 0 0 6px #fff}50%{box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 6px var(--rc)}}
html body #advr.xm .strip.landed .tl.won{filter:none;transform:scale(1.16)}
html body #advr.xm .strip{background:#060b1acc}
html body #advr.xm .mk,html body #advr.xm .mk:before,html body #advr.xm .mk:after{display:none!important}
html body #advr.xm .mk{width:6px;margin-left:-3px;background:#fff;box-shadow:0 0 0 3px #000}
html body #advr.xm .mk:before{border-top-color:#ffd75e}html body #advr.xm .mk:after{border-bottom-color:#ffd75e}
html body #advr.xm .card{background:repeating-conic-gradient(#3a0f1a 0 25%,#310c16 0 50%) 0 0/8px 8px;border:4px solid #000;box-shadow:inset 0 0 0 3px #e6b422,inset 0 0 0 6px #000,inset 0 0 0 9px #7a1420,7px 7px 0 #000}
html body #advr.xm .card:before{height:14px;background:repeating-linear-gradient(90deg,#d8232a 0 8px,#f4f4f4 8px 16px);border-bottom:4px solid #000;box-shadow:inset 0 -3px 0 #0003}
html body #advr.xm .bow{width:72px;height:36px;margin-left:-36px;top:-24px;filter:none;background:linear-gradient(#000,#000) 28px 8px/16px 20px no-repeat,linear-gradient(#ffd75e,#ffd75e) 31px 11px/10px 14px no-repeat}
html body #advr.xm .bow:before,html body #advr.xm .bow:after{top:2px;width:30px;height:28px;border-radius:0;background:#ffd75e;border:4px solid #000;box-shadow:inset -4px -4px 0 #c8921a;clip-path:polygon(0 4px,4px 4px,4px 0,100% 0,100% 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px));transform:none}
html body #advr.xm .bow:before{left:0}html body #advr.xm .bow:after{right:0;left:auto;transform:none}
html body #advr.xm .rib{font-size:13px;letter-spacing:4px;color:#ffd75e}
html body #advr.xm .rib:before,html body #advr.xm .rib:after{content:'';display:inline-block;width:8px;height:8px;margin:0 10px 1px;background:#fff6c8;box-shadow:2px 2px 0 #000;transform:none}
html body #advr.xm .stage{background:linear-gradient(#0a1631 0 56%,#0e1f43 56% 70%,#13295a 70% 80%,#e8f1fb 80% 82%,#b7cfe8 82% 100%);border:4px solid #000;box-shadow:inset 0 0 0 3px #e6b422,inset 0 -6px 0 var(--rc,#e6b422)}
html body #advr.xm .hint{background:#000;border:2px solid #e6b422;color:#ffe08a}
html body #advr.xm h3{margin:10px 14px 6px;font-size:22px;letter-spacing:1px;color:#ffe08a;text-shadow:3px 3px 0 #000}
html body #advr.xm .cat{background:#000;border:2px solid #e6b422;color:#ffe08a;box-shadow:2px 2px 0 #000}
html body #advr.xm .rar{background:var(--rc);color:#0a0610;border:2px solid #000;box-shadow:2px 2px 0 #000}
html body #advr.xm p{margin:2px 20px 10px;padding:8px 10px;background:#1a070d;border:3px solid #000;box-shadow:inset 0 0 0 2px #5b1a26;color:#f6d6cf;font:12px/1.45 ui-monospace,monospace}
html body #advr.xm p:empty{display:none}
html body #advr.xm .cl{background:#f0b82a;border:4px solid #000;border-radius:0;box-shadow:inset 0 -5px 0 #a8700a,inset 0 4px 0 #ffe07a,4px 4px 0 #000;color:#3a1500;font-size:16px;letter-spacing:3px;text-shadow:none}
html body #advr.xm .cl:after{display:none}
html body #advr.xm .cl:hover{background:#ffcb3a}
html body #advr.xm .cl:active{transform:translate(2px,2px);box-shadow:inset 0 -3px 0 #a8700a,inset 0 4px 0 #ffe07a,2px 2px 0 #000}
html body #advr.xm .cl:disabled{background:#3a0a10;color:#e6b42299;box-shadow:inset 0 -5px 0 #200408,4px 4px 0 #000}
html body #advr.xm .cl.later{background:#3a0a10;color:#f6d6cf;box-shadow:inset 0 -4px 0 #200408,3px 3px 0 #000}
html body #advr.xm .cl.later:hover{background:#56101a;color:#fff}
`;
 document.head.appendChild(css3);

 /* ---------- HUD button ---------- */
 const btn=document.createElement('button');btn.id='advb';btn.type='button';btn.setAttribute('aria-label','Advent calendar');
 btn.innerHTML=icon('gift')+'<span>ADVENT</span><span class=bd></span>';
 btn.onclick=()=>{sfx('click');open()};
 document.body.appendChild(btn);
 const visible=()=>DEV||season();
 function hudTick(){safe(()=>{
  const m=typeof mode!='undefined'?mode:'',on=!!Sv()&&m=='play'&&visible()&&!document.getElementById('advw')&&!(typeof PAUSED!='undefined'&&PAUSED);
  btn.classList.toggle('on',on);if(!on)return;
  const tr=document.querySelector('#hud .hb.tr');if(tr){const r=tr.getBoundingClientRect();if(r.height)btn.style.top=Math.round(r.bottom+8)+'px'}
  let n=0;for(let d=1;d<=24;d++)if(ready(d)&&!claimed(d))n++;
  const bd=btn.querySelector('.bd'),t=n?String(n):'';if(bd.textContent!==t)bd.textContent=t},'hud')}
 setInterval(hudTick,400);

 /* ---------- the calendar ---------- */
 let W=null,REV=null;const PEEK={};/* doors swung open but not claimed yet (this visit only) */
 const fmtD=d=>d+' December';
 function status(){
  const y=yr(),t=now(),a=st()||{c:{}},got=Object.keys(a.c).length;
  if(devOpen()){const nx=nextDay();return'Dev build: no date lock · '+(nx<25?'next is door '+nx+' · ':'')+got+'/24 claimed'}
  if(!season()){
   if(LON(t).month<12){const ms=opensAt(1,y)-t,days=Math.ceil(ms/864e5);return days>1?'Opens in '+days+' days':ms>36e5?'Opens tomorrow':'Opens at midnight'}
   return'See you next December'}
  const td=today(),left=[];for(let d=1;d<=24;d++)if(ready(d)&&!a.c[d])left.push(d);
  if(td>=24&&!left.length)return'All 24 doors opened. Merry Christmas!';
  return(left.length?(left.length==1?'1 door ready':left.length+' doors ready'):'Next door opens tomorrow')+' · '+got+'/24 claimed'}
 function doorHTML(d,i){
  const a=st(),c=a&&a.c[d],r=ready(d),cr=PLAN[d].t=='x'||d==24,cls=['advd',cr?'crt':STY[(i*5+d)%6],BIG[d]||'',MW[d]||''];
  const pk=!c&&r&&PEEK[d];if(d==24)cls.push('d24');
  if(c)cls.push('done');else if(pk)cls.push('peek');else if(r)cls.push('rdy');else cls.push('lock');
    const inner=c?`<img alt="" src="${pic(c.k)}"><span class=nm>${esc2(c.n)}</span>`:pk?`<img alt="" src="${pic(PEEK[d].k)}">`:'';
  const ic=d==24?icon('tree'):icon(ICK[(d*3+i)%ICK.length]);
  return`<button type=button class="${cls.join(' ')}" data-d="${d}" aria-label="Door ${d}${c?', claimed: '+esc2(c.n):r?', ready to open':', opens on '+fmtD(d)}">
   <span class=in>${inner}</span>
   <span class=lf><span class=fr>${d==24?ic:''}<span class=n>${d}</span>${d==24?'<span class=eve>CHRISTMAS EVE</span>':cr?'<span class=crl>PRESENT</span>':ic}<i class=knob></i><i class="hg a"></i><i class="hg b"></i>${!r&&!c?'<i class=lk></i>':''}</span><span class=bk></span></span>
   ${r&&!c&&d==nextDay()?`<span class=advtg>${today()==d?'TODAY':'NEXT'}</span>`:''}${c?'<span class=ck>&#10003;</span>':''}${c||pk?`<span class=dn>${d}</span>`:''}</button>`}
 const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function render(){if(!W)return;
  W.querySelector('.st').textContent=status();
  const a=st()||{c:{}};W.querySelector('.bar').innerHTML=Array.from({length:24},(x,i)=>`<i class="${a.c[i+1]?'on':''}"></i>`).join('');
  W.querySelector('.tt').textContent=testOn()?'Test date '+new Date(now()).toDateString():'';
  W.querySelector('.grid').innerHTML=ORDER.map(doorHTML).join('')}
 /* v56.0.74: the daily login reward. The first time you are playing on each British day, with a door ready, the calendar opens by itself, once.
    Only in December (or on /dev/ with a test date), and only after 3 calm seconds in the world: no pause, cutscene, other window or open calendar. */
 const dayKey=()=>{const l=LON(now());return l.year+'-'+l.month+'-'+l.day};
 let calmAt=0;
 function dailyTick(){safe(()=>{
  const a=Sv()&&st();if(!a||!(season()||testOn())||a.ld===dayKey())return;
  if((+Sv().day||1)<2)return;/* never over the first day of a new career: that is the tutorial. The calendar button still opens it */
  const m=typeof mode!='undefined'?mode:'';
  if(m!='play'||W||REV||document.getElementById('lodgeintro')||document.body.classList.contains('ewsfilm')||document.getElementById('advw')||(typeof PAUSED!='undefined'&&PAUSED)||document.querySelector('.fwmodal,#modal:not(:empty)')){calmAt=0;return}
  if(!calmAt){calmAt=performance.now();return}
  if(performance.now()-calmAt<3000)return;
  a.ld=dayKey();safe(()=>autoSave(),'save');
  let n=0;for(let d=1;d<=24;d++)if(ready(d)&&!a.c[d])n++;
  if(n)open(true)},'daily')}
 setInterval(dailyTick,500);
 function open(daily){
  if(!Sv())return;if(!visible())return;
  if(typeof mode!='undefined'&&mode!='play'&&mode!='menu')return;
  safe(()=>{$('ui').innerHTML=''},'ui');mode='menu';
    W=document.createElement('div');W.id='advw';W.setAttribute('role','dialog');W.setAttribute('aria-label','Advent calendar');
  if(daily===true){W.classList.add('daily');sfx('whoosh');setTimeout(jingle,250)}
  W.innerHTML=`<div class=advf>
   <div class=hd><div class=sub><h2><b>*</b> ADVENT CALENDAR</h2><p>${daily===true?'<span class=dly>DAILY REWARD</span> Welcome back! Today’s door is ready.':'A free gift behind every door, 1 to 24 December. A new door opens every morning.'}</p><div class=prog><div class=bar></div><span class=st></span><span class=tt></span></div></div>
    <button type=button class=x aria-label=Close>X</button></div>
   <div class=gw><div class=grid></div></div>
   <div class=ft>Clothes, furniture, pets and presents, and on Christmas Day one all-Legendary present. Missed a day? Open it any time in December.</div>
  </div>`;
  document.body.appendChild(W);
  W.querySelector('.x').onclick=()=>{sfx('click');close()};
  W.querySelector('.gw').addEventListener('click',e=>{const b=e.target.closest('.advd');if(b)tap(b,+b.dataset.d)});
  render()}
 function close(){if(REV&&REV.gift){if(!REV.opened)endGift();return}if(REV){if(!REV.done&&!REV.view)return;return endReveal(1)}if(W){W.remove();W=null}if(typeof mode!='undefined'&&mode=='menu')mode='play'}
 function tip(b,t){if(!W)return;W.querySelectorAll('.tip').forEach(x=>x.remove());const r=b.getBoundingClientRect(),e=document.createElement('div');e.className='tip';e.textContent=t;
  e.style.left=(r.left+r.width/2)+'px';e.style.top=(r.top-6)+'px';W.appendChild(e);setTimeout(()=>e.remove(),1600)}
 function tap(b,d){
  if(REV||b.dataset.busy)return;
  if(claimed(d)){const c=st().c[d];sfx('pop');return reveal(b,d,{t:c.t,k:c.k,n:c.n,rar:c.r,note:c.l?'You claimed this on door '+d+': '+c.l.join(', ')+'.':'You claimed this on door '+d+'.'},1)}
  if(!ready(d)){sfx('err');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');tip(b,dateOk(d)?'Open door '+nextDay()+' first':season()||new Date(now()).getMonth()<11?'Opens on '+fmtD(d):'This year’s calendar is over');return}
  const r=resolve(d);if(!r)return;
  if(PEEK[d]){sfx('pop');return reveal(b,d,r)}
  /* swing the door open, show the item small inside, then bring it out big */
  b.dataset.busy=1;b.querySelector('.in').innerHTML=`<img alt="" src="${pic(r.k)}">`;
  PEEK[d]=r;b.classList.remove('rdy');creak();
  requestAnimationFrame(()=>b.classList.add('open'));
  setTimeout(()=>{delete b.dataset.busy;reveal(b,d,r)},1250)}

 /* the item flies out of the door into a 3D stage you can spin. `view` = looking again at something already claimed */
 function reveal(b,d,r,view){
  if(!W)return;
  const img=b.querySelector('.in img'),from=(img||b).getBoundingClientRect();
  REV={b,d,r,view};
  const o=document.createElement('div');o.id='advr';
  o.innerHTML=`<div class=card><div class=rib>DOOR ${d} · ${fmtD(d).toUpperCase()}</div>
   <div class=stage><canvas aria-label="3D view. Drag to spin."></canvas><div class=hint>&#8596; DRAG TO SPIN</div></div>
   <h3></h3><div class=meta></div><p></p>
   ${view?'<button type=button class=cl>CLOSE</button>':`<button type=button class=cl>${r.t=='x'||(r.t=='L'&&!r.items)?'OPEN PRESENT':'CLAIM'}</button>`}</div>`;
  fillCard(o,r);
  o.classList.add('xm');o.insertAdjacentHTML('afterbegin','<div class=snw></div><div class="snw s2"></div>');o.querySelector('.card').insertAdjacentHTML('afterbegin','<div class=bow></div>');o.querySelector('.stage').insertAdjacentHTML('afterbegin','<div class="snw s3"></div><div class=glw></div>');
  W.appendChild(o);REV.o=o;
  const cv=o.querySelector('canvas'),stage=o.querySelector('.stage');
  cv.style.visibility='hidden';
  /* the small picture flies out of the door and grows into the stage, then the 3D model takes over */
  const fly=document.createElement('img');fly.className='advfly';fly.src=pic(r.k);
  Object.assign(fly.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});document.body.appendChild(fly);
  if(img)img.style.visibility='hidden';
  requestAnimationFrame(()=>{const sr=stage.getBoundingClientRect(),s=Math.min(sr.width,sr.height)*.62,to={left:sr.left+(sr.width-s)/2,top:sr.top+(sr.height-s)/2,width:s,height:s};
   const sx=to.width/from.width,sy=to.height/from.height,dx=to.left-from.left,dy=to.top-from.top;
   const an=fly.animate([{transform:'translate(0,0) scale(1) rotate(0)'},{transform:`translate(${dx*.5}px,${dy*.5-70}px) scale(${sx*.6},${sy*.6}) rotate(-10deg)`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy}) rotate(0)`}],{duration:view?420:780,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'});
   an.onfinish=()=>{if(!REV||REV.o!==o){fly.remove();return}cv.style.visibility='';REV.v=safe(()=>Viewer(cv,r.k),'viewer');fly.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=()=>fly.remove();}});
  sfx('whoosh');if(!view)setTimeout(()=>jingle(),380);
  const cb=o.querySelector('.cl');
  if(view){cb.onclick=()=>{sfx('click');endReveal(1)};o.addEventListener('click',e=>{if(e.target===o)endReveal(1)})}
  else{/* claiming is the only way out: no backdrop click, no Esc. pointerup and click both claim (claim() ignores the second), so a tap never gets lost */
   cb.addEventListener('pointerup',e=>{if(e.button===0||e.pointerType=='touch'||e.pointerType=='pen')claim(cb)});cb.addEventListener('click',()=>claim(cb))}}

 /* a tier's name on this card: a gift can rename them (Santa's Lodge: Rare, Epic, Legendary) */
 const tnm=t=>(t==4&&REV&&REV.r&&REV.r.t=='L')?'Legendary':(REV&&REV.gift&&REV.gift.tierNames&&REV.gift.tierNames[t])||TIERS[t].n;
 /* a gift can bring its own sounds (cfg.snd.{tick,hb,charge,land,rarity,claim,open}); each returns true when it played, else the card's own synth plays */
 const gsnd=(n,...a)=>{const g=REV&&REV.gift&&REV.gift.snd;if(!g||!g[n])return false;try{return !!g[n](...a)}catch(e){return false}};
 function fillCard(o,r){
  o.querySelector('h3').textContent=r.n;
  const T=r.rar!=null?TIERS[r.rar]:null;
  o.querySelector('.meta').innerHTML=(T?`<span class=rar style="--rc:${T.c}">${tnm(r.rar).toUpperCase()}</span>`:'')+`<span class=cat>${icon({k:'sock',f:'gift',p:'star',c:'bell',w:'bell',x:'gift',b:'star'}[r.t]||'gift')}${CAT[r.t]||''}</span>`;
  o.querySelector('p').textContent=r.note||'';
  o.querySelector('.stage').style.setProperty('--rc',T?T.c:'#26302a')}
 /* the case opening: a strip of items slides past a marker, slows, and stops on your prize. The roll was made and saved before this starts. */
 /* pixel burst from a point: rarer tiers throw more, and Aurora and Starlight also flash and shake the stage */
 function burst(el,col,n){const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,C=[col,'#ffffff',col,'#f2c14e'],G=620;
  /* each pixel follows a real arc: launch speed, gravity, a little drag, fading out as it falls */
  for(let i=0;i<n;i++){const s=document.createElement('i');s.className='advcf';const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.5,v=120+Math.random()*(220+n),sz=4+Math.floor(Math.random()*3)*3,T=.9+Math.random()*.8,kf=[];
   for(let k=0;k<=10;k++){const t=T*k/10,dr=1-.25*k/10;kf.push({transform:`translate(${Math.cos(a)*v*t*dr}px,${Math.sin(a)*v*t*dr+.5*G*t*t}px) rotate(${(i%2?1:-1)*t*300}deg)`,opacity:k<7?1:1-(k-6)/4})}
   Object.assign(s.style,{left:cx+'px',top:cy+'px',width:sz+'px',height:sz+'px',background:C[i%4]});document.body.appendChild(s);
   s.animate(kf,{duration:T*1000,easing:'linear'}).onfinish=()=>s.remove()}}
 function flash(stage,col,ms){const f=document.createElement('div');f.className='fl';f.style.background=col;stage.appendChild(f);f.animate([{opacity:.7},{opacity:.7,offset:.2},{opacity:0}],{duration:ms||500,easing:'steps(4,end)'}).onfinish=()=>f.remove()}
 function shake(el,amp,ms){el.animate([{transform:'translate(0,0)'},{transform:`translate(${-amp}px,${amp*.6}px)`},{transform:`translate(${amp}px,${-amp*.6}px)`},{transform:`translate(${-amp*.6}px,${-amp}px)`},{transform:`translate(${amp*.6}px,${amp}px)`},{transform:'translate(0,0)'}],{duration:ms||400,iterations:2})}
 /* ---- v55.53: the satisfying roll. Presentation only: the prize, odds and save were fixed before spin() runs. ---- */
 const TFREQ=[392,440,523,587,659,880],TNAME=['','NICE!','GREAT!','WOW!','AMAZING!','LEGENDARY!'];
 const reduced=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
 const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
 /* rising "charging" tones for the wind-up */
 const charge=i=>safe(()=>{sdHit(262*Math.pow(1.26,i*2),.25,.1,TINE,{jit:0,rev:.2});sdNz(.22,900+i*500,.05,{q:5,f2:2400+i*900,sw:.9})},'chg');
 /* shockwave ring and light rays behind the prize */
 function ring(stage,col,big){const r=document.createElement('div');r.className='advring';r.style.borderColor=col;stage.appendChild(r);
  r.animate([{transform:'translate(-50%,-50%) scale(.1)',opacity:1},{transform:`translate(-50%,-50%) scale(${big?6:4})`,opacity:0}],{duration:big?800:560,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>r.remove()}
 function rays(stage,col){const r=document.createElement('div');r.className='advrays';r.style.setProperty('--rc',col);stage.insertBefore(r,stage.firstChild);
  r.animate([{opacity:0,transform:'translate(-50%,-50%) rotate(0) scale(.4)'},{opacity:1,offset:.15},{opacity:1,transform:'translate(-50%,-50%) rotate(110deg) scale(1)'}],{duration:4200,easing:'ease-out',fill:'forwards'})}
 function banner(stage,T,t){const b=document.createElement('div');b.className='advban';b.textContent=TNAME[LV[t]];b.style.color=T.c;stage.appendChild(b);
  b.animate([{transform:'translate(-50%,0) scale(2.6)',opacity:0},{transform:'translate(-50%,0) scale(.9)',opacity:1,offset:.3},{transform:'translate(-50%,0) scale(1)',opacity:1,offset:.4},{transform:'translate(-50%,-18px) scale(1)',opacity:1,offset:.85},{transform:'translate(-50%,-30px) scale(1)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>b.remove()}
 /* the landing: everything scales with the tier (0 Frost ... 4 Starlight) */
 function celebrate(stage,w,T,t0){
  const t=LV[t0],col=TIERS[t0].c,red=reduced(),card=stage.closest('.card');
  ring(stage,col,t>=3);
  burst(w,col,[14,28,46,62,80,130][t]);
  /* a gift that names its own tiers (Santa's Lodge) says the rarity in its own banner, so the calendar's NICE!/GREAT! would only cover it */
  if(t>=1&&!(REV&&REV.gift&&REV.gift.tierNames))banner(stage,TIERS[t0],t0);
  if(t>=2)flash(stage,col,[0,0,380,470,560,820][t]);
  if(t>=3){rays(stage,col);sparkle(w,[0,0,0,10,16,34][t])}
  if(!red){if(t>=1)shake(stage,[0,3,5,6,8,12][t],[0,300,360,410,460,640][t]);if(t>=3&&card)shake(card,t==5?6:3,520)}
  /* sound: a rising run of bell notes, longer the rarer it is, then the full jingle for the top tier */
  const f=TFREQ[t],run=[[1,1.5],[1,1.25,1.5],[1,1.25,1.5,2],[1,1.25,1.5,2,2.25],[1,1.25,1.5,2,2.5],[1,1.25,1.5,2,2.5,3]][t];
  if(!gsnd('land',t)){safe(()=>{run.forEach((m,i)=>sdHit(f*m,.9,.1,TINE,{del:i*.075,jit:0,rev:.35}));sdHit(f/2,.6,.14,WOOD,{jit:0});if(t>=2)sdNz(.5,3000,.05,{q:2,f2:800})},'fan');
  if(t==5)setTimeout(()=>jingle(),500)}
  buzz([[20],[25,40,25],[30,50,30,50,40],[35,55,35,55,40,50],[40,60,40,60,40,60,80],[50,60,50,60,50,60,50,60,160]][t]);
  /* sparkles keep falling on a big win */
  if(t>=3&&!red){let n=0;const iv=setInterval(()=>{if(!REV||REV.o!==stage.closest('#advr')||++n>5){clearInterval(iv);return}sparkle(w,t==5?10:5)},520)}}
 /* the case opening: the strip starts fast and slows onto the prize (tick for every tile, pitched by its rarity, a heartbeat as it
    crawls, a small overshoot and settle), SKIP jumps to the end, and the landing celebrates by rarity. The roll was made and saved before this starts. */
 /* o (optional): fill() gives a random filler tile, win the winning tile, tile(it) its html, dur the spin time, noTease, land(stage,w,T) */
 function spin(stage,pr,done,o){o=o||{};
  const N=56,Wn=44+Math.floor(Math.random()*6),flat=()=>{let r=Math.random()*100;for(let i=0;i<TIERS.length;i++){if(r<TIERS[i].flat)return i;r-=TIERS[i].flat}return 0};
  const items=[];for(let i=0;i<N;i++){if(o.fill){items.push(o.fill());continue}const c=byTier(flat());items.push(c.length?pick(c):pick(pool()))}
  const T=pr.rar;items[Wn]=o.win||{k:pr.k,n:pr.n,tier:T};
  /* tease: put the best rarity (or the next best) right beside the prize */
  const side=Math.random()<.5?1:-1;let teased=0;
  if(o.noTease){}
  else if(T<4&&Math.random()<.4){items[Wn+side]=pick(byTier(4));teased=4}
  else if(T<3&&Math.random()<.4){items[Wn+side]=pick(byTier(3));teased=3}
  else if(T==4&&Math.random()<.4){items[Wn+side]=pick(byTier(3));teased=3}
  const tl=o.tile||(it=>`<div class=tl style="--rc:${TIERS[it.tier].c}"><img alt="" src="${pic(it.k)}"><b>${esc2(it.n)}</b><i>${tnm(it.tier)}</i></div>`);
  const st0=document.createElement('div');st0.className='strip';
  st0.innerHTML=`<div class=rail>${items.map(tl).join('')}</div><div class=mk></div><i class=fk></i><div class=sh></div>`;
  stage.appendChild(st0);stage.classList.add('spin');REV.strip=st0;
  const rail=st0.querySelector('.rail'),tiles=rail.children,TW=tiles[0].offsetWidth+parseFloat(getComputedStyle(tiles[0]).marginRight||0)*2||110,SW=stage.clientWidth;
  const red=reduced(),jit=(Math.random()-.5)*TW*.4,X=Wn*TW+TW/2-SW/2+jit,dur=red?1400:(o.dur||6400),os=red?0:Math.min(18,TW*.16);
  /* fast start, long smooth slow-down, then a small overshoot that settles back: it stays in the same tile, so the stop says nothing about the prize */
  /* pull back a little (anticipation), launch hard, then friction: speed falls off exponentially so the last tiles crawl, and the stop settles like a spring */
  const kf=[],xm=!!(REV&&REV.gift&&REV.gift.theme=='xm'),AN=red||xm?0:.1,KE=5.2,ST=.9,pb=red||xm?0:TW*.24;
  /* Santa's presents: slow start, speeding up for the anticipation, then the same long friction slow-down onto the prize */
  const xs=[0];if(xm&&!red){const P=.38,n=120;let a=0;for(let i=1;i<=n;i++){const u=(i-.5)/n*ST;a+=u<P?.12+.88*Math.pow(u/P,2):Math.exp(-KE*(u-P)/(ST-P));xs.push(a)}for(let i=0;i<=n;i++)xs[i]/=a}
  for(let i=0;i<=120;i++){const u=i/120;let x;
   if(xm&&!red&&u<ST)x=-X*xs[Math.round(u/ST*120)];
   else if(u<AN)x=pb*Math.sin(u/AN*Math.PI/2);
   else if(u<ST){const v=(u-AN)/(ST-AN);x=pb+(-X-pb)*(1-Math.exp(-KE*v))/(1-Math.exp(-KE))}
   else{const w=(u-ST)/(1-ST);x=-X-os*Math.exp(-5*w)*Math.sin(w*Math.PI*2.6)}
   kf.push({transform:`translateX(${x.toFixed(2)}px)`})}
  const an=rail.animate(kf,{duration:dur,easing:'linear',fill:'forwards'});
  const mk=st0.querySelector('.mk'),fk=st0.querySelector('.fk'),sk=document.createElement('button');sk.type='button';sk.className='skip';sk.textContent='SKIP ▸▸';stage.appendChild(sk);
  sk.onclick=e=>{e.stopPropagation();sfx('click');sk.remove();try{an.finish()}catch(x){}};
  let last=-1,raf=0,lt=0,hb=0,hot=null;
  const tick=()=>{if(!REV||REV.o!==stage.closest('#advr')){cancelAnimationFrame(raf);return}
   const now=performance.now(),p=an.currentTime/dur,m=new DOMMatrix(getComputedStyle(rail).transform),idx=Math.floor((-m.m41+SW/2)/TW);
   if(idx!==last&&idx>=0&&idx<N){last=idx;const it=items[idx],dt=now-lt;lt=now;
    mk.animate([{background:TIERS[it.tier].c,boxShadow:`0 0 0 2px #000,0 0 16px ${TIERS[it.tier].c}`},{}],{duration:160});if(fk)fk.animate([{transform:'rotate(-34deg)'},{transform:'rotate(7deg)',offset:.55},{transform:'rotate(0)'}],{duration:Math.min(260,60+dt*.5),easing:'ease-out'});
    if(hot)hot.classList.remove('hot');hot=tiles[idx];hot.classList.add('hot');
    /* slow ticks are fuller and louder; rare tiles ring in their own pitch */
    const slow=Math.min(1,dt/200);
    if(dt>34&&!gsnd('tick',LV[it.tier],slow))safe(()=>{if(LV[it.tier]>=2)sdHit(TFREQ[LV[it.tier]]*2,.18+.2*slow,.05+.07*slow,TINE,{jit:0,rev:.15});sdHit(520+LV[it.tier]*60,.05+.05*slow,.05+.1*slow,WOOD,{jit:.01})},'tk');
    if(slow>.6)buzz(8)}
   /* heartbeat while it crawls to a stop: the closer to the end, the heavier */
   if(p>.72&&p<.99&&now-hb>Math.max(260,620-(p-.72)*900)){hb=now;if(!gsnd('hb',.35+(p-.72)*1.6))safe(()=>sdHit(70,.22,.22,WOOD,{jit:0,bend:.5}),'hb');stage.style.setProperty('--vg',(.25+(p-.72)).toFixed(2));
    st0.animate([{boxShadow:'inset 0 0 0 0 #0000'},{boxShadow:`inset 0 0 40px 6px ${TIERS[teased||T].c}66`},{boxShadow:'inset 0 0 0 0 #0000'}],{duration:360})}
   raf=requestAnimationFrame(tick)};tick();
  an.onfinish=()=>{cancelAnimationFrame(raf);if(!REV)return;sk.remove();
   const w=tiles[Wn];if(hot)hot.classList.remove('hot');
   /* make sure the prize is centred on the marker whatever the layout did meanwhile */
   const mr=mk.getBoundingClientRect(),wr=w.getBoundingClientRect(),dx=(mr.left+mr.width/2)-(wr.left+wr.width/2);
   const cur=new DOMMatrix(getComputedStyle(rail).transform).m41;an.cancel();rail.style.transform=`translateX(${cur+dx}px)`;
   if(Math.abs(dx)>2)rail.animate([{transform:`translateX(${cur}px)`},{transform:`translateX(${cur+dx}px)`}],{duration:260,easing:'ease-out'});
   w.classList.add('won');st0.classList.add('landed');if(!red){safe(()=>sdHit(95,.5,.2,WOOD,{jit:0,bend:.4}),'th');w.animate([{transform:'scale(1,1)'},{transform:'scale(1.32,.84)',offset:.25},{transform:'scale(.94,1.14)',offset:.55},{transform:'scale(1.2,1.2)',offset:.8},{transform:'scale(1.18)'}],{duration:480,easing:'ease-out'})}stage.style.setProperty('--rc',TIERS[T].c);
   /* near miss: the better tile beside it wobbles and fades back */
   if(teased&&teased>T){const nb=tiles[Wn+side];if(nb&&!red)nb.animate([{transform:'translateY(0)'},{transform:'translateY(-10px)'},{transform:'translateY(0)'}],{duration:420,easing:'ease-out'});safe(()=>sdHit(180,.4,.12,WOOD,{jit:0,bend:-.3}),'nm')}
   if(o.land)o.land(stage,w,T);else celebrate(stage,w,T,T);
   setTimeout(done,o.hold||350)}}
 function openCrate(cb){
  if(!REV||REV.opened)return;REV.opened=1;REV.busy=1;const {d,o}=REV,s=Sv(),a=st();
  let pr=a&&a.p&&a.p[d];
  if(!pr){pr=REV.r.t=='L'?legendPrize():prizeFrom(rollItem(s,d));a.p[d]=pr;safe(()=>{const g=lgLoad();g.p[d]=pr;lgSave()},'led');safe(()=>autoSave(),'save')}
  windSpin(o,cb,pr)}
 /* the crate opening itself, shared by calendar crates and free-standing presents (Santa's Lodge): wind-up, strip spin, landing, CLAIM */
 function windSpin(o,cb,pr){
  cb.disabled=true;cb.textContent='OPENING...';
  const stage=o.querySelector('.stage');let cv=stage.querySelector('canvas');
  const h=stage.querySelector('.hint');
  const fin=()=>{if(!REV||REV.o!==o)return;REV.r=pr;fillCard(o,pr);
   /* the prize stays on the strip, lit on the marker; the 3D view is one tap away */
   if(pr.t=='L'){cb.disabled=false;cb.textContent='CLAIM ALL 3';REV.busy=0;REV.claimable=1;return}
   const v3=document.createElement('button');v3.type='button';v3.className='v3';v3.textContent='VIEW 3D';stage.appendChild(v3);
   v3.onclick=()=>{sfx('click');v3.remove();if(REV&&REV.strip){REV.strip.remove();REV.strip=null}stage.classList.remove('spin');
    const nc=document.createElement('canvas');nc.setAttribute('aria-label','3D view. Drag to spin.');cv.replaceWith(nc);cv=nc;cv.style.display='';if(h){h.style.display='';h.classList.remove('gone')}REV.v=safe(()=>Viewer(cv,pr.k),'viewer')};
   cb.disabled=false;cb.textContent='CLAIM';REV.busy=0;REV.claimable=1};
  /* wind-up: the present shakes and flashes, then the strip starts */
  /* wind-up: the stage glows and shakes harder with each rising tone, a white flash, then the strip launches */
  const red=reduced(),WU=red?250:1050;
  sfx('whoosh');if(!red){stage.classList.add('chg');[0,1,2].forEach(i=>setTimeout(()=>{if(!REV||REV.o!==o)return;if(!gsnd('charge',i))charge(i);shake(stage,2+i*2,240);buzz(12+i*8)},i*300));
   setTimeout(()=>{if(!REV||REV.o!==o)return;flash(stage,'#ffffff',360);safe(()=>sdNz(.35,1800,.1,{q:2,f2:300}),'wh');buzz(40)},WU-130)}
  setTimeout(()=>{if(REV&&REV.o===o)stage.classList.remove('chg');if(!REV||REV.o!==o)return;if(REV.v){REV.v.dispose();REV.v=null}cv.style.display='none';if(h)h.style.display='none';
   try{if(pr.t=='L')legendSpin(stage,pr,fin);else if(REV.gift&&REV.gift.rarity)spin2(stage,pr,fin,REV.gift);else spin(stage,pr,fin)}catch(e){fin()}},WU)}
 /* day 24 (Christmas Eve): one spin for each of the three Legendary items (all on gold tiles), then the three prizes sit side by side on the stage */
 function legendSpin(stage,pr,done){const o=REV.o,its=pr.items,c=byTier(4);let i=0;
  const cap=document.createElement('div');cap.className='advcap';stage.appendChild(cap);
  const lite=(st2,w,T)=>{const col=TIERS[4].c;ring(st2,col,true);burst(w,col,60);sparkle(w,14);flash(st2,col,420);if(!reduced())shake(st2,8,420);safe(()=>[1,1.25,1.5,2,2.5].forEach((m,k)=>sdHit(880*m,.8,.1,TINE,{del:k*.07,jit:0,rev:.35})),'lt');buzz([40,60,40,60,80])};
  const go=()=>{if(!REV||REV.o!==o)return;cap.textContent='LEGENDARY ITEM '+(i+1)+' OF '+its.length;const p=its[i],last=i==its.length-1;
   spin(stage,Object.assign({},p,{rar:4}),()=>{if(!REV||REV.o!==o)return;i++;
    if(last){cap.remove();if(REV.strip){REV.strip.remove();REV.strip=null}stage.classList.remove('spin');
     const tray=document.createElement('div');tray.className='lgt';tray.innerHTML=its.map(x=>`<div class=tl style="--rc:${TIERS[4].c}"><img alt="" src="${pic(x.k)}"><b>${esc2(x.n)}</b><i>LEGENDARY</i></div>`).join('');stage.appendChild(tray);
     tray.querySelectorAll('.tl').forEach((t,k)=>t.animate([{transform:'translateY(40px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:k*160,easing:'cubic-bezier(.2,1.4,.4,1)',fill:'backwards'}));
     return done()}
    setTimeout(()=>{if(!REV||REV.o!==o)return;const s0=REV.strip;if(s0){s0.remove();REV.strip=null}stage.classList.remove('spin');go()},950)},
   {fill:()=>pick(c),noTease:1,dur:i?3200:4200,hold:200,land:last?null:lite})};
  go()}
 /* a gift with cfg.rarity spins twice: first which rarity the present is (cfg.rarity = {tier: weight} for the filler tiles), then the item
    inside, on a strip of that rarity's items only (cfg.pool(tier) lists them). The prize was rolled and saved before either spin. */
 function spin2(stage,pr,done,g){const ts=Object.keys(g.rarity).map(Number),tot=ts.reduce((a,t)=>a+g.rarity[t],0),box=pic('x:crate');
  const rpick=()=>{let r=Math.random()*tot;for(const t of ts){if(r<g.rarity[t])return t;r-=g.rarity[t]}return ts[0]};
  const rt=it=>`<div class="tl rt" style="--rc:${TIERS[it.tier].c}"><img alt="" src="${box}"><b>${esc2(tnm(it.tier).toUpperCase())}</b><i>PRESENT</i></div>`;
  const o=REV.o;
  spin(stage,pr,()=>{if(!REV||REV.o!==o)return;
   /* the rarity is in: say it big, then the strip swaps for the items of that rarity */
   const T=pr.rar,b=document.createElement('div');gsnd('rarity',LV[T]);b.className='advban';b.textContent=tnm(T).toUpperCase()+'!';b.style.color=TIERS[T].c;stage.appendChild(b);
   b.animate([{transform:'translate(-50%,0) scale(2.6)',opacity:0},{transform:'translate(-50%,0) scale(.9)',opacity:1,offset:.25},{transform:'translate(-50%,0) scale(1)',opacity:1,offset:.35},{transform:'translate(-50%,0) scale(1)',opacity:1,offset:.85},{transform:'translate(-50%,-20px) scale(1)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>b.remove();
   setTimeout(()=>{if(!REV||REV.o!==o)return;const s0=REV.strip;if(s0){s0.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}).onfinish=()=>s0.remove();REV.strip=null}
    setTimeout(()=>{if(!REV||REV.o!==o)return;stage.classList.remove('spin');safe(()=>sdNz(.3,1600,.08,{q:2,f2:400}),'wh');
     const c=(g.pool&&g.pool(T))||[];spin(stage,pr,done,{fill:()=>c.length?pick(c):{k:pr.k,n:pr.n,tier:T},noTease:1,dur:5200})},240)},1350)},
  {fill:()=>({tier:rpick()}),win:{tier:pr.rar},tile:rt,dur:4300,noTease:1,hold:200})}
 function claim(cb){
  if(REV&&REV.gift)return giftBtn(cb);
  if(!REV||REV.done||REV.view||REV.busy)return;const {d}=REV;
  if(REV.r.t=='x'||(REV.r.t=='L'&&!REV.r.items))return openCrate(cb);
  REV.busy=1;
  let r=null;try{r=claimed(d)?true:give(d)}catch(e){r=null}
  if(!r){REV.busy=0;sfx('err');cb.textContent='TRY AGAIN';return}
  REV.done=1;cb.disabled=true;cb.innerHTML='&#10003; CLAIMED!';sfx('cash');setTimeout(()=>sfx('chime'),120);
  confetti(cb);
  setTimeout(()=>endReveal(0),1500)}

 /* close the reveal: the item shrinks back into its door */
 function endReveal(backOut){
  if(!REV)return;const {d,o,r,v}=REV,done=REV.done||REV.view;REV=null;if(v)v.dispose();
  const stage=o.querySelector('.stage'),sr=stage.getBoundingClientRect(),s=Math.min(sr.width,sr.height)*.62,from={left:sr.left+(sr.width-s)/2,top:sr.top+(sr.height-s)/2,width:s,height:s};
  o.style.transition='opacity .3s';o.style.opacity='0';setTimeout(()=>o.remove(),320);
  if(!W)return;
  render();
  const nb=W.querySelector(`.advd[data-d="${d}"]`);if(!nb)return;
  if(!done)return;/* not claimed: render() left it open with the item inside, tap it again to claim */
  delete PEEK[d];
  const ti=nb.querySelector('.in img');if(!ti||!from.width)return;
  const to=ti.getBoundingClientRect(),fly=document.createElement('img');fly.className='advfly';fly.src=pic(r.k);
  Object.assign(fly.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});document.body.appendChild(fly);ti.style.visibility='hidden';
  const sx=from.width/to.width,sy=from.height/to.height,dx=from.left-to.left,dy=from.top-to.top;
  fly.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},{transform:'translate(0,0) scale(1)'}],{duration:520,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>{fly.remove();ti.style.visibility=''}}

 function sparkle(el,n){const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<n;i++){const s=document.createElement('i');s.className='advcf';const a=Math.random()*Math.PI*2,dist=90+Math.random()*120,sz=4+Math.random()*7;
   Object.assign(s.style,{left:cx+'px',top:cy+'px',width:sz+'px',height:sz+'px',background:Math.random()<.5?'#fff6c8':'#f2c14e',transform:'rotate(45deg)'});document.body.appendChild(s);
   s.animate([{transform:'translate(0,0) rotate(45deg) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*dist}px,${Math.sin(a)*dist}px) rotate(225deg) scale(.2)`,opacity:0}],{duration:700+Math.random()*600,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>s.remove()}}
 function confetti(el){const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top;const C=['#ff4b4b','#f2c14e','#46e083','#fff','#3fa9ff'];
  for(let i=0;i<32;i++){const s=document.createElement('i');s.className='advcf';const a=-Math.PI/2+(Math.random()-.5)*2.2,v=160+Math.random()*260;
   Object.assign(s.style,{left:cx+'px',top:cy+'px',background:C[i%C.length],borderRadius:'0'});document.body.appendChild(s);
   const dx=Math.cos(a)*v,dy=Math.sin(a)*v;
   s.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${360*Math.random()}deg)`,opacity:1,offset:.5},{transform:`translate(${dx*1.3}px,${dy+280}px) rotate(${720*Math.random()}deg)`,opacity:0}],{duration:1300+Math.random()*700,easing:'cubic-bezier(.15,.6,.4,1)'}).onfinish=()=>s.remove()}}

 /* Esc closes (the reveal first), and keeps the game's own Esc (pause) from firing underneath */
 addEventListener('keydown',e=>{if(!W)return;if(e.key=='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!(REV&&!REV.done&&!REV.view))close()}
  else if((e.key=='Enter'||e.key==' ')&&REV&&!REV.done&&!REV.view&&document.activeElement&&!document.activeElement.closest('#advr')){e.preventDefault();e.stopImmediatePropagation();claim(REV.o.querySelector('.cl'))}},true);
 /* anything else that clears the UI (pause, a modal, closeUI) also closes the calendar */
 setInterval(()=>{if(W&&typeof mode!='undefined'&&mode!='menu'){const g=REV&&REV.gift;if(REV&&REV.v)REV.v.dispose();REV=null;W.remove();W=null;if(g)safe(()=>g.onClose&&g.onClose(false),'gclose')}},300);

 /* ---------- a free-standing present (used by Santa's Lodge): the same crate model on the same spinning stand, the same wind-up,
    strip spin and landing as a calendar crate. The prize is rolled and saved by the caller first (cfg.prize), so closing can never re-roll it.
    cfg: {title, prize, note, onClaim(), onClose(claimed)}. Returns false if it cannot open now. ---------- */
 function gift(cfg){
  if(!Sv()||W||REV||!cfg||!cfg.prize)return false;
  if(typeof mode!='undefined'&&mode!='play'&&mode!='menu')return false;
  safe(()=>{$('ui').innerHTML=''},'ui');mode='menu';
  W=document.createElement('div');W.id='advw';W.setAttribute('role','dialog');W.setAttribute('aria-label',cfg.title||'Present');document.body.appendChild(W);
  const r={t:'x',k:'x:crate',n:cfg.name||'Christmas Present',note:cfg.note||'Unwrap it to see what is inside. It was rolled the moment it appeared, with the same roll as the advent calendar presents.'};
  const o=document.createElement('div');o.id='advr';
  o.innerHTML=`<div class=card><div class=rib>${esc2(cfg.title||'PRESENT')}</div>
   <div class=stage><canvas aria-label="3D view. Drag to spin."></canvas><div class=hint>&#8596; DRAG TO SPIN</div></div>
   <h3></h3><div class=meta></div><p></p>
   <button type=button class=cl>OPEN PRESENT</button><button type=button class="cl later">LATER</button></div>`;
  REV={b:null,d:0,r,view:0,gift:cfg,o,pr:cfg.prize};
  /* a themed gift (Santa's Lodge: 'xm') gets its own dress: snow, a bow on the card, gift-tag tiles (CSS #advr.xm below) */
  if(cfg.theme){o.classList.add(cfg.theme);o.insertAdjacentHTML('afterbegin','<div class=snw></div><div class="snw s2"></div>');o.querySelector('.card').insertAdjacentHTML('afterbegin','<div class=bow></div>');o.querySelector('.stage').insertAdjacentHTML('afterbegin','<div class="snw s3"></div><div class=glw></div>')}
  fillCard(o,r);W.appendChild(o);
  const cv=o.querySelector('canvas'),card=o.querySelector('.card');REV.v=safe(()=>Viewer(cv,r.k),'viewer');
  card.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.04)',opacity:1,offset:.7},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'});
  const cb=o.querySelector('.cl'),lt=o.querySelector('.later');
  sfx('whoosh');if(!gsnd('open'))setTimeout(()=>jingle(),300);
  cb.addEventListener('pointerup',e=>{if(e.button===0||e.pointerType=='touch'||e.pointerType=='pen')giftBtn(cb)});cb.addEventListener('click',()=>giftBtn(cb));
  lt.onclick=()=>{sfx('click');endGift()};setTimeout(()=>cb.focus(),60);
  return true}
 function giftBtn(cb){
  if(!REV||!REV.gift||REV.done||REV.busy)return;
  if(REV.claimable)return giftClaim(cb);
  if(REV.opened)return;REV.opened=1;REV.busy=1;const lt=REV.o.querySelector('.later');if(lt)lt.style.display='none';
  windSpin(REV.o,cb,REV.pr)}
 function giftClaim(cb){
  if(!REV||REV.done||REV.busy)return;REV.busy=1;
  if(!grant(REV.pr)){REV.busy=0;sfx('err');cb.textContent='TRY AGAIN';return}
  REV.done=1;safe(()=>REV.gift.onClaim&&REV.gift.onClaim(),'claim');
  cb.disabled=true;cb.innerHTML='&#10003; CLAIMED!';if(!gsnd('claim')){sfx('cash');setTimeout(()=>sfx('chime'),120)}confetti(cb);
  setTimeout(()=>{if(REV)REV.busy=0;endGift()},1500)}
 function endGift(){
  if(!REV||!REV.gift||REV.busy)return;const g=REV.gift,v=REV.v,done=!!REV.done,o=REV.o;REV=null;if(v)v.dispose();
  const w=W;W=null;if(w){w.style.transition='opacity .25s';w.style.opacity='0';setTimeout(()=>w.remove(),260)}
  if(typeof mode!='undefined'&&mode=='menu')mode='play';safe(()=>g.onClose&&g.onClose(done),'gclose')}

 window.FW_ADVENT={gift,open,close,now,ready,resolve,PLAN,ORDER,setTest,claimed,pic,itemModel,Viewer,crate:{TIERS,pool,owned,rollItem,WRAPS,tierOf,prizeFrom,grant}};

 /* ---------- dev panel: calendar-only test dates ---------- */
 if(DEV)safe(()=>{
  const box=document.getElementById('fwdvb');if(!box)return;
  const msg=t=>{const e=document.getElementById('fwdvs');if(e)e.textContent=t};
  const h=document.createElement('h5');h.textContent='Advent calendar (no date lock on dev, doors open in order; a test date shows the real locks)';box.appendChild(h);
  const y=new Date().getFullYear(),at=(m,d,hh)=>Date.UTC(y,m,d,hh||12,0,0);
  const B=[['Open the calendar',()=>{if(!Sv())return msg('Start or load a career first.');if(W)close();open()}],
   ['Test date: 30 Nov (all locked)',()=>{setTest(at(10,30));msg('Advent test date 30 Nov');if(W)render()}],
   ['Test date: 1 Dec',()=>{setTest(at(11,1));msg('Advent test date 1 Dec');if(W)render()}],
   ['Test date: 12 Dec',()=>{setTest(at(11,12));msg('Advent test date 12 Dec');if(W)render()}],
   ['Test date: 24 Dec (every door)',()=>{setTest(at(11,24));msg('Advent test date 24 Dec');if(W)render()}],
   ['Test date: 1 Jan (over)',()=>{setTest(Date.UTC(y+1,0,1,12));msg('Advent test date 1 Jan');if(W)render()}],
   ['Dev: toggle opening doors in any order',()=>{try{if(anyOrder())sessionStorage.removeItem(ANYK);else sessionStorage.setItem(ANYK,'1')}catch(e){}msg(anyOrder()?'Advent: any order allowed (dev)':'Advent: doors open in order');if(W)render()}],
   ['Back to dev: no date lock',()=>{setTest(null);msg('Advent: every door unlocked (dev)');if(W)render()}],
   ['Close all advent doors on this save',()=>{const s=Sv();if(!s)return msg('Start or load a career first.');s.adv={y:yr(),c:{}};safe(()=>autoSave(),'save');msg('Advent doors closed (items you got are kept)');if(W)render()}]];
  B.forEach(([l,f])=>{const b=document.createElement('button');b.textContent=l;b.onclick=f;box.appendChild(b)})},'panel');
})();
