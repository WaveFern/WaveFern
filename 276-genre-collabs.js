/* ---------- v56.0.x: collab offers follow the genre you make ----------
   1. Tops every genre (including Rap, which had almost nobody) up to 60 artists between 5k and 500k, seeded and appended to the end of ART
      (after 275, so saved indexes stay put).
   2. dmWeight (75-collab-fees-dms.js, picks who writes you) is scaled by your main genre: when 60%+ of your last 8 songs (at least 3) are one genre,
      artists of that genre are 4x as likely to write and others are 20x less likely. Rap and Hip-Hop count as one family. Nothing changes until you have 3 songs. */
(function(){
if(typeof ART=='undefined'||typeof fRng!='function'||typeof fHash!='function'||typeof lookFromCode!='function')return;
const F='Ace,Bix,Cyrus,Dre,Eazy,Fenn,Gino,Hakim,Isla,Jax,Keon,Lil Rae,Mace,Nico,Omar,Pharaoh,Quez,Rico,Sly,Tre,Uzi,Vic,Wes,Yung Kai,Zeke,Ari,Bree,Cam,Dani,Enzo,Flo,Gem,Ima,Jules,Kiki,Lenny,Mari,Nas,Opal,Pru,Rhys,Sol,Tia,Vee'.split(','),
 L='Banks,Cruz,Dollar,Ellis,Fox,Gold,Hunt,Ives,Jones,King,Lake,Mills,Nash,Owens,Price,Quick,Rhodes,Stone,Tate,Vance,Ward,Young,Zeal,Bishop,Cain,Drake,Frey,Hood,Knight,Lamar,Mack,Neal,Pierce,Reed,Slate,Tyler,West'.split(','),
 SK=['skin=0','skin=1','skin=2','skin=3','skin=4','skin=5','skin=6'],HR=[0,1,2,13,15,17,19],
 HC=['#0f0f10','#151517','#3a2416','#7a5a3a','#b5523b','#d9b36c','#e8a33a','#6a3fd1','#2b2b30','#9a7a4a'],
 TC=['#c0392b','#2e4a6a','#27ae60','#8e44ad','#d4af37','#111114','#e67e22','#74b9ff','#e84393','#2f2f38','#a3c4f3','#1e8449'],
 PC=['#111114','#2c3e50','#1e1e24','#3a3a40'],PS=['hype','goofy','chill','formal','shy'],
 G=['Rap','Hip-Hop','Pop','Rock','R&B','Latin','Country','Indie','Folk','Electronic','Lo-fi'],WANT=60,
 have=new Set(ART.map(a=>String(a[0]).toLowerCase())),pk=(r,a)=>a[Math.floor(r()*a.length)];
G.forEach(g=>{const n0=ART.filter(a=>a[1]==g&&a[2]>=5000&&a[2]<=500000).length,need=Math.max(0,WANT-n0),rn=fRng(fHash('genre-topup|'+g));
 for(let j=0,t=0;j<need&&t<need*8;t++){
  const nm=pk(rn,F)+' '+pk(rn,L);if(have.has(nm.toLowerCase()))continue;have.add(nm.toLowerCase());
  const r=fRng(fHash('gt|'+nm)),lis=Math.round(5000*Math.pow(100,(j+rn())/need)/10)*10,
   look=pk(r,SK)+' hair='+pk(r,HR)+' hc='+pk(r,HC)+' eyes='+pk(r,[0,4,5,8])+' mouth='+pk(r,[0,3])+' top='+pk(r,[0,1,2])+' tc='+pk(r,TC)+' pc='+pk(r,PC)+' body='+(15+Math.floor(r()*50))+' hgt='+(45+Math.floor(r()*30));
  ART.push([nm,g,lis,Math.max(30,Math.round(6*Math.pow(lis,.6)/10)*10),lookFromCode(look),pk(r,PS),'',0,0,1]);j++}});
if(typeof MKT!='undefined')MKT=null;if(typeof MKT_R!='undefined')MKT_R=null;
const fam=g=>g=='Rap'||g=='Hip-Hop'?'Rap':g;
function mainGenre(){const s=(S.songs||[]).slice(-8).map(x=>fam(x&&x.g)).filter(Boolean);if(s.length<3)return null;
 const c={};s.forEach(g=>c[g]=(c[g]||0)+1);const top=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return c[top]/s.length>=.6?top:null}
if(typeof dmWeight=='function'){const dw=dmWeight;dmWeight=function(i){const w=dw.apply(this,arguments);if(!w)return w;
 try{const mg=mainGenre();if(mg&&ART[i])return w*(fam(ART[i][1])==mg?4:.05)}catch(e){}return w}}
})();
