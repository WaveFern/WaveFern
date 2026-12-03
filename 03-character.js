/* ---------- character ---------- */
const HAIRC=['#1b1b1f','#4a2c1a','#8b5a2b','#d9a441','#e8d9a0','#c0392b','#e66a9b','#3b82f6','#2ee59d','#8e44ad','#e8e8ec','#ff8a30'],SKIN=['#fddcc0','#f2c09a','#d99a6c','#b57248','#8a5230','#5b3420'],
TOPC=['#e74c3c','#3498db','#2ecc71','#f1c40f','#9b59b6','#ecf0f1','#2c3e50','#e67e22','#1abc9c','#e84393'],PANTC=['#2c3e50','#34495e','#7f8c8d','#8d6e4a','#1e1e24','#5b7db1','#a04050','#3f6f4a'];
const NM={eyes:['Dots','Wide','Sleepy','Tall','Shades'],mouth:['Smile','Flat','Open','Smirk'],hair:['Bald','Buzz','Short','Spiky','Mohawk','Long','Bob','Ponytail','Bun','Afro','Pigtails','Quiff'],top:['T-shirt','Hoodie','Jacket','Striped','Tank']};
let ch={skin:2,eyes:0,mouth:0,hair:2,hc:1,top:0,tc:1,pc:0,body:.4,hgt:.5};
/* Sushil, the art gallery keeper and tower gallery curator: very tall, very slim, glasses, black side-swept hair (57, 115) */
const SUSHIL={hair:17,hc:0,hc_custom:'#121214',eyes:5,mouth:0,top:2,tc:6,tc_custom:'#2b2b30',pc:4,skin:3,body:0,hgt:1.3};
function buildChar(c){
 const g=new THREE.Group(),w=.42+c.body*.5,d=.3+c.body*.28,sk=SKIN[c.skin],tc=c.tc_custom||TOPC[c.tc],pc=c.pc_custom||PANTC[c.pc],hc=c.hc_custom||HAIRC[c.hc],T=c.top;
 const pv=(x,y,z,p=g)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o};
 const sh=new THREE.Mesh(new THREE.CircleGeometry(.42,8),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;g.add(sh);
 const legs=[-1,1].map(s=>{const p=pv(s*w*.26,.5,0);if(c.bt==2){B(p,w*.44,.34,d*.84,pc,0,-.17,0);B(p,w*.34,.14,d*.7,sk,0,-.37,0);B(p,w*.36,.06,d*.72,dk(pc,.8),0,-.3,0)}else if(c.bt==3){B(p,w*.58,.42,d*.97,pc,0,-.21,0);B(p,w*.6,.05,d*.99,dk(pc,.8),0,-.43,0)}else if(c.bt==1){B(p,w*.42,.24,d*.8,pc,0,-.12,0);B(p,w*.34,.2,d*.7,sk,0,-.34,0);B(p,w*.36,.1,d*.72,'#fff',0,-.42,0)}else B(p,w*.42,.42,d*.8,pc,0,-.21,0);const sc=(c.sh>=0&&SHC[c.sh])||['#1d1d22',0];if(sc[1])B(p,w*.46,.3,d*.85+.1,sc[0],0,-.36,.05);else B(p,w*.42,.1,d*.8+.1,sc[0],0,-.45,.05);return p});
 B(g,w,.6,d,tc,0,.8,0);if(c.jk>=0){const jc=JKC[c.jk];B(g,w+.08,.62,d+.08,jc,0,.8,0);B(g,w*.4,.6,.02,'#f4f4f4',0,.8,d/2+.05);B(g,w*.7,.2,.3,dk(jc,.8),0,1.12,-d/2)}if(c===ch&&S.bling>0)B(g,w*.6,.05,d+.03,['#cfd3d8','#e6b422','#7fe3ff','#ff6ad5'][S.bling-1],0,1.0,0);
 if(T==1){B(g,w*.8,.18,.22,dk(tc,.8),0,1.12,-d/2);B(g,w*.6,.16,.04,dk(tc,.75),0,.64,d/2+.01)}
 if(T==2){B(g,.05,.6,d+.02,'#ddd',0,.8,0);B(g,w+.02,.08,d+.02,dk(tc,.55),0,1.1,0)}
 if(T==3)[0,1,2].forEach(i=>B(g,w+.02,.07,d+.02,'#f4f4f4',0,.62+i*.18,0));
 if(T==5){B(g,w*.5,.1,d+.03,'#f4f4f4',0,1.08,0);B(g,.05,.3,.02,dk(tc,.7),0,.95,d/2+.02)}
 if(T==6){B(g,w+.08,.1,d+.08,dk(tc,.8),0,.52,0);B(g,w*.55,.1,d*.9,dk(tc,.8),0,1.12,0)}
 if(T==7){[-1,1].forEach(q=>B(g,.04,.6,d+.02,'#f4f4f4',q*(w/2+.005),.8,0));B(g,.25,.3,.02,'#f4f4f4',0,.85,d/2+.01)}
 if(T==9)[0,1,2,3].forEach(i=>B(g,w+.06,.04,d+.06,dk(tc,.75),0,.58+i*.15,0));
 if(c.jk>=0&&c.jks==1)B(g,w*.8,.22,.3,dk(JKC[c.jk],.8),0,1.1,-d/2-.05);
 if(c.jk>=0&&c.jks==2){B(g,w+.1,.4,d+.1,JKC[c.jk],0,.34,0);B(g,w+.12,.04,d+.12,dk(JKC[c.jk],.7),0,.15,0)}
 if(c.jk>=0&&c.jks==3)[0,1,2,3].forEach(i=>B(g,w+.1,.04,d+.1,dk(JKC[c.jk],.75),0,.58+i*.15,0));
 const sl=c.jk>=0?.5:[.25,.5,.5,.3,0,.25,.5,.3,.5,0][T]??.25,arms=[-1,1].map(s=>{const p=pv(s*(w/2+.09),1.08,0);if(sl)B(p,.17,sl,.22,c.jk>=0?JKC[c.jk]:tc,0,-sl/2,0);B(p,.17,.5-sl,.22,sk,0,-sl-(.5-sl)/2,0);return p});
 B(g,.2,.1,.2,sk,0,1.12,0);const h=pv(0,1.4,0);B(h,.55,.55,.55,sk,0,0,0);B(h,.06,.12,.1,sk,-.3,0,0);B(h,.06,.12,.1,sk,.3,0,0);
 [-1,1].forEach(s=>{const x=s*.13,e=c.eyes;
  if(e==0)B(h,.07,.09,.02,'#111',x,.04,.28);
  if(e==1){B(h,.14,.14,.02,'#fff',x,.04,.28);B(h,.07,.1,.02,'#111',x,.04,.29)}
  if(e==2)B(h,.14,.04,.02,'#111',x,.02,.28);
  if(e==3){B(h,.06,.17,.02,'#111',x,.05,.28);B(h,.03,.03,.02,'#fff',x+.01,.1,.29)}if(e==5){B(h,.2,.2,.02,'#222',x,.04,.285);B(h,.15,.15,.02,'#cfe8ff',x,.04,.29);B(h,.06,.08,.02,'#111',x,.04,.295)}if(e==6){B(h,.15,.15,.02,'#fff',x,.04,.28);B(h,.09,.09,.02,'#3a6fd8',x,.04,.29);B(h,.03,.03,.02,'#fff',x+.02,.07,.295)}if(e==7){B(h,.07,.09,.02,'#111',x,.04,.28);B(h,.15,.03,.02,'#111',x,.14,.285)}if(e==8){B(h,.12,.03,.02,'#111',x,.05,.28);B(h,.03,.04,.02,'#111',x-.05,.03,.28);B(h,.03,.04,.02,'#111',x+.05,.03,.28)}});
 if(c.eyes==4)SHD3(h,'#08080b');
 const mc='#7a2b2b';
 if(c.mouth==0){B(h,.18,.04,.02,mc,0,-.15,.28);B(h,.04,.04,.02,mc,-.11,-.12,.28);B(h,.04,.04,.02,mc,.11,-.12,.28)}
 if(c.mouth==1)B(h,.16,.03,.02,mc,0,-.14,.28);
 if(c.mouth==2){B(h,.13,.11,.02,'#5a1515',0,-.15,.28);B(h,.08,.04,.025,'#e56',0,-.18,.285)}
 if(c.mouth==3){B(h,.14,.04,.02,mc,.03,-.14,.28);B(h,.04,.04,.02,mc,.12,-.11,.28)}if(c.mouth==4){B(h,.2,.07,.02,'#fff',0,-.15,.28);B(h,.2,.02,.025,mc,0,-.12,.285)}if(c.mouth==5)B(h,.08,.07,.02,'#c0504d',0,-.15,.28);if(c.mouth==6){B(h,.14,.03,.02,mc,0,-.14,.28);B(h,.06,.08,.02,'#e56',.03,-.19,.285)}if(c.mouth==7)B(h,.18,.06,.02,'#e6b422',0,-.15,.28);
 const HR0=h.children.length,H=(a,b,e,x,y,z)=>B(h,a,b,e,hc,x,y,z),hs=c.hair,top=()=>H(.6,.14,.6,0,.3,0),back=(hh,y)=>H(.6,hh,.12,0,y,-.27);
 if(hs==1)H(.58,.07,.58,0,.3,0);
 if(hs>=2&&hs!=9)top(),back(.3,.12),H(.07,.2,.4,-.3,.15,-.05),H(.07,.2,.4,.3,.15,-.05);
 if(hs==3)[-.2,-.07,.07,.2].forEach((x,i)=>H(.08,.2+i%2*.08,.08,x,.45,0));
 if(hs==4)H(.12,.22,.5,0,.44,0);
 if(hs==5)back(.8,-.08),H(.08,.6,.4,-.3,-.05,-.05),H(.08,.6,.4,.3,-.05,-.05);
 if(hs==6)back(.45,.05),H(.08,.35,.45,-.3,.05,-.02),H(.08,.35,.45,.3,.05,-.02);
 if(hs==7)H(.12,.4,.12,0,-.02,-.38);
 if(hs==8)H(.24,.24,.24,0,.5,0);
 if(hs==9)H(.9,.4,.9,0,.38,0),H(.9,.6,.3,0,.12,-.3),H(.15,.55,.5,-.38,.1,-.05),H(.15,.55,.5,.38,.1,-.05);
 if(hs==10)H(.14,.4,.14,-.4,-.05,0),H(.14,.4,.14,.4,-.05,0);
 if(hs==11)H(.4,.18,.35,0,.42,.12);if(hs==12){H(.58,.06,.58,0,.31,0);for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x=-.24+i*.12,z=-.21+j*.14,l=.16+((i*3+j*5)%4)*.04,m=H(.1,l,.1,x,.36+l/2,z);m.rotation.z=-x*1.3;m.rotation.x=z>.05?.5:z<-.1?-.25:.1;if(z>.05)m.position.y-=.03}}if(hs==13)[-.2,-.07,.07,.2].forEach(x=>H(.1,.18,.1,x,.45,0));if(hs==14)[-.2,-.07,.07,.2].forEach(x=>H(.05,.06,.6,x,.4,0));if(hs==15)H(.8,.35,.8,0,.4,0);if(hs==16)H(.42,.22,.5,0,.44,0);if(hs==17){back(.6,0);H(.1,.55,.45,.3,-.05,-.02);H(.4,.12,.62,-.08,.4,0)}if(hs==18){H(.22,.22,.22,-.26,.5,0);H(.22,.22,.22,.26,.5,0)}if(hs==19)[-.3,.3].forEach(x=>H(.1,.75,.1,x,-.2,0));
 if(hs>0){const hl=dk(hc,1.45),hd=dk(hc,.65);if([12,13,14,16].includes(hs)){[-1,1].forEach(q=>B(h,.04,.26,.5,dk(hc,.5),q*.29,.12,-.02));B(h,.58,.22,.04,dk(hc,.5),0,.12,-.29)}if(![1,3,4,9,15,16,18,13,14].includes(hs)){B(h,.5,.07,.05,hc,0,.25,.29);B(h,.12,.05,.05,hc,-.2,.19,.29);B(h,.1,.05,.05,hc,.22,.2,.29)}
  if([6,11,16,17].includes(hs)){B(h,.05,.14,.06,hc,-.29,.05,.2);B(h,.05,.14,.06,hc,.29,.05,.2)}
  if([5,6,7,12,17,19].includes(hs))[-.2,0,.2].forEach(x=>B(h,.04,.5,.02,hd,x,-.05,-.34));
  if(hs==9||hs==15)for(let i=0;i<12;i++){const a=i*2.4;H(.14,.14,.14,Math.cos(a)*(hs==9?.46:.36),.3+(i%3)*.1,Math.sin(a)*(hs==9?.46:.36)-.04)}
  if(hs==3)[-.2,.07].forEach(x=>B(h,.04,.08,.04,hl,x,.62,0));if(hs==4)B(h,.04,.2,.4,hl,0,.56,0);if(hs==14)[-.2,0,.2].forEach(x=>B(h,.02,.02,.6,hd,x,.44,0));if(hs==13)[-.2,0,.2].forEach(x=>B(h,.05,.05,.05,hl,x,.56,0));if(hs==18){B(h,.26,.04,.26,hd,-.26,.4,0);B(h,.26,.04,.26,hd,.26,.4,0)}if(hs==8)B(h,.28,.04,.28,hd,0,.38,0);if(hs==10){B(h,.16,.04,.16,'#e84a8a',-.4,.16,0);B(h,.16,.04,.16,'#e84a8a',.4,.16,0)}}
 for(let i=HR0;i<h.children.length;i++)h.children[i].userData.hair=1;/* hair meshes are tagged so 64-hat-hair.js can tuck them under a hat */
 if(c.ht>=0){const HT0=h.children.length,hh=HTC[c.ht]||['#222222',''],sy=c.hts!==undefined?c.hts:[0,1,2,0,3,1,2][c.ht]??0,hk=hh[0];
  if(sy==0){B(h,.64,.16,.64,hk,0,.36,0);B(h,.64,.04,.34,dk(hk,.8),0,.3,.42)}else if(sy==1){B(h,.62,.22,.62,hk,0,.38,0);B(h,.66,.1,.66,dk(hk,.8),0,.27,0)}else if(sy==2){B(h,.6,.16,.6,hk,0,.37,0);B(h,.95,.04,.95,dk(hk,.85),0,.3,0)}else if(sy==3){B(h,.62,.14,.62,hk,0,.36,0);B(h,.6,.03,.38,dk(hk,.7),0,.3,.45)}else if(sy==4){B(h,.62,.09,.62,hk,0,.19,0)}else{B(h,.62,.06,.62,dk(hk,.8),0,.3,0);B(h,.7,.1,.7,hk,.02,.36,0);B(h,.56,.06,.56,hk,.03,.43,0);B(h,.08,.06,.08,dk(hk,.7),.03,.48,0)}for(let i=HT0;i<h.children.length;i++)h.children[i].userData.hat=1}
 if(c.ac>=0){const ak=c.acc||'#222222',ac=c.ac;if(ac==0){B(h,.66,.06,.1,ak,0,.34,0);B(h,.1,.22,.22,ak,-.35,.02,0);B(h,.1,.22,.22,ak,.35,.02,0)}else if(ac==1)SHD3(h,ak);else if(ac==2){B(g,w*.7,.05,.04,ak,0,1.05,d/2+.02);B(g,.08,.1,.03,ak,0,.97,d/2+.03)}else{B(g,w+.05,.14,d+.05,ak,0,1.1,0);B(g,.12,.32,.05,ak,.14,.9,d/2+.04)}}
 /* v26.59: height. hgt 0 (shortest) to 1 (tallest), .5 is average. Most NPCs land near average (three random draws averaged). */
 {const hv=c.hgt!=null?c.hgt:c===ch?0.5:(Math.random()+Math.random()+Math.random())/3;g.scale.y=.84+hv*.32}
 /* a guitar strap across the chest (used by Panic Man Dan), from one shoulder down to the opposite hip */
 if(c.strap)B(g,.07,.98,.03,'#1a1a1a',0,.82,d/2+.025).rotation.z=-.62;
 g.userData.head=h;/* v56.0.152: idle animations (267) move the head */
 return{g,legs,arms}}
const P={x:4.5,z:3.8,rot:Math.PI/4,mesh:null,legs:[],arms:[],t:0,moving:0};
function refresh(){const o=buildChar(ch);if(P.mesh)scene.remove(P.mesh);P.mesh=o.g;P.legs=o.legs;P.arms=o.arms;scene.add(o.g)}

