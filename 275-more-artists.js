/* ---------- v56.0.x: 300 more artists between 5k and 500k monthly listeners ----------
   Built in code at load (no data file): seeded names, genres and looks, so the same names appear for everyone and old saves keep their indexes
   (they are appended to the end of ART after every other script has added theirs). They reach you through the same paths as the rest:
   the Messages search, New chat suggestions, and the daily DMs. Names already in ART are skipped. */
(function(){
if(typeof ART=='undefined'||typeof fRng!='function'||typeof fHash!='function'||typeof lookFromCode!='function')return;
const F='Ada,Aiden,Alba,Amir,Anya,Archie,Bella,Benji,Bo,Bruno,Cleo,Cody,Dara,Deon,Eden,Eli,Elio,Esi,Faye,Finn,Gus,Hana,Harlow,Ivy,Jada,Jonah,Juno,Kai,Kira,Kofi,Lark,Leo,Lola,Luz,Maya,Milo,Nia,Noor,Nova,Oren,Otis,Paz,Quinn,Remy,Rio,Rosa,Sage,Selah,Tala,Teo,Uma,Vera,Wren,Xavi,Yuki,Zara,Zion,Abel,Bex,Cato,Dex'.split(','),
 L='Adler,Banks,Baptiste,Cho,Dunn,Ellery,Fagan,Gomez,Hale,Ibarra,Jovanovic,Keane,Lowe,Mbeki,Nakamura,Okonkwo,Prince,Quade,Rahman,Santos,Teague,Underhill,Vega,Wilder,Yoon,Zielinski,Ashby,Boyd,Cruz,Dacosta,Emery,Frost,Gill,Hayes,Iyer,Jarvis,Knox,Lund,Moss,Novak,Ortega,Pryce,Rowe,Sims,Tran,Ueda,Voss,Webb,Xu,York,Zane,Beck,Cole,Dahl,Flynn,Grant,Holt,Ivers,Kerr,Lang,Marsh,Nolan,Oakes,Pike,Reyes'.split(','),
 G=['Pop','Rock','Hip-Hop','R&B','Latin','Country','Indie','Folk','Electronic','Lo-fi'],
 SK=['skin=0','skin=1','skin=2','skin=3','skin=4','skin=5','skin=6'],HR=[0,1,2,13,15,17,19],
 HC=['#0f0f10','#151517','#3a2416','#7a5a3a','#b5523b','#d9b36c','#e8a33a','#6a3fd1','#2b2b30','#9a7a4a'],
 TC=['#c0392b','#2e4a6a','#27ae60','#8e44ad','#d4af37','#111114','#e67e22','#74b9ff','#e84393','#2f2f38','#a3c4f3','#1e8449'],
 PC=['#111114','#2c3e50','#1e1e24','#3a3a40'],PS=['hype','goofy','chill','formal','shy'],N=300,
 have=new Set(ART.map(a=>String(a[0]).toLowerCase())),rn=fRng(fHash('more-artists-5k-500k'));
const pk=(r,a)=>a[Math.floor(r()*a.length)];
for(let j=0,tries=0;j<N&&tries<N*6;tries++){
 const nm=pk(rn,F)+' '+pk(rn,L);if(have.has(nm.toLowerCase()))continue;have.add(nm.toLowerCase());
 const r=fRng(fHash('ma|'+nm)),lis=Math.round(5000*Math.pow(100,(j+rn())/N)/10)*10,
  look=pk(r,SK)+' hair='+pk(r,HR)+' hc='+pk(r,HC)+' eyes='+pk(r,[0,4,5,8])+' mouth='+pk(r,[0,3])+' top='+pk(r,[0,1,2])+' tc='+pk(r,TC)+' pc='+pk(r,PC)+' body='+(15+Math.floor(r()*50))+' hgt='+(45+Math.floor(r()*30)),
  fee=Math.max(30,Math.round(6*Math.pow(lis,.6)/10)*10);
 ART.push([nm,pk(r,G),lis,fee,lookFromCode(look),pk(r,PS),'',0,0,1]);j++}
if(typeof MKT!='undefined')MKT=null;if(typeof MKT_R!='undefined')MKT_R=null;
})();
