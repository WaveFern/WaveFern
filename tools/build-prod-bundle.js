#!/usr/bin/env node
/* Production script bundle (loading-time stage 1). Run by the Pages deploy workflow AFTER the dev bundle; not committed.
   Reads index.html, takes every local <script src> that comes after the 3D library tag (assets.js ... the last dev/ file),
   minifies each one lightly (no renaming, so the shared global names stay the same) and writes them, in the same order, to about 20 parts named fw-bundle-<hash>.js.
   A part runs each of its files as its own classic script, exactly like separate tags (an error in one file does not stop the rest).
   Why parts and not one file: the browser can draw the loading screen between them, and a release only changes the parts whose files changed, so returning
   players download those alone. Where a part ends depends on the file names (and a size cap), so an edit in one file does not move the other parts.
   index.html then loads the parts instead of ~400 tags. The original page is kept as index-src.html (the dev launcher reads that).
   If a part is missing or stops half way, an inline check right after it writes the original tags for the files it had not run, so the page can never end up without its code.
   usage: node tools/build-prod-bundle.js   (needs `terser`: npm i terser, or TERSER_DIR=<dir containing node_modules/terser>; without it files are bundled unminified) */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),root=path.join(__dirname,'..');
const req=n=>{try{return require(n)}catch(e){return require(path.join(process.env.TERSER_DIR||'','node_modules/'+n))}};
/* files that do nothing without FW_DEV (their first statement returns) stay out of the live game; /dev/ loads them from index-src.html */
const devOnly=code=>/^\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/.*\n\s*)*\(function\(\)\{\s*(?:'use strict';\s*)?if\(!window\.FW_DEV\b(?:\)|\|\|)[^;]*return;/.test(code);
/* empty catch blocks and .catch(()=>{}) report to fwQ (00-guard.js), so an ignored error can still be found: FW_IGNORED() in the console */
let nQ=0;
function noteIgnored(code,file){
 const ast=req('acorn').parse(code,{ecmaVersion:'latest',locations:true}),ed=[];
 (function walk(n){if(!n||typeof n!='object')return;if(Array.isArray(n)){n.forEach(walk);return}if(!n.type)return;
  const at=()=>JSON.stringify(file+':'+n.loc.start.line);
  if(n.type=='CatchClause'&&!n.body.body.length&&(!n.param||n.param.type=='Identifier'))ed.push([n.start,n.end,'catch('+(n.param?n.param.name:'fwE')+'){window.fwQ&&fwQ('+(n.param?n.param.name:'fwE')+','+at()+')}']);
  else if(n.type=='CallExpression'&&n.callee.type=='MemberExpression'&&!n.callee.computed&&n.callee.property.name=='catch'&&n.arguments.length==1){const f=n.arguments[0];
   if(f.type=='ArrowFunctionExpression'&&!f.params.length&&f.body.type=='BlockStatement'&&!f.body.body.length)ed.push([f.start,f.end,'fwE=>{window.fwQ&&fwQ(fwE,'+at()+')}'])}
  for(const k in n)if(k!='loc'&&n[k]&&typeof n[k]=='object')walk(n[k])})(ast);
 nQ+=ed.length;ed.sort((a,b)=>b[0]-a[0]).forEach(([s,e,r])=>{code=code.slice(0,s)+r+code.slice(e)});return code}
let terser=null;try{terser=require('terser')}catch(e){try{terser=require(path.join(process.env.TERSER_DIR||'','node_modules/terser'))}catch(e2){}}
(async()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 if(html.includes('fw-bundle-')){console.log('index.html already uses the bundle; nothing to do');return}
 const re=/<script src="([^"]+)"[^>]*><\/script>/g,tags=[...html.matchAll(re)];
 const cdn=tags.findIndex(t=>/^https?:/.test(t[1]));
 if(cdn<0)throw new Error('3D library tag not found');
 const mine=tags.slice(cdn+1).filter(t=>!/^https?:/.test(t[1]));
 if(mine.length<20)throw new Error('too few scripts found: '+mine.length);
 const files=[],skipped=[];let raw=0,min=0;
 for(const t of mine){
  const f=t[1].split('?')[0];let code=fs.readFileSync(path.join(root,f),'utf8');raw+=code.length;
  /* the game only needs the list of build ids (fwShowVer); the notes are read from version.js itself by versions.html. Saves about 126 KB zipped */
  if(f=='version.js'){const slim=code.replace(/^( ?\{v:'[^']+'),n:(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\}/gm,'$1}');if((slim.match(/^ ?\{v:'/gm)||[]).length!=(code.match(/^ ?\{v:'/gm)||[]).length||/^ ?\{v:'[^']+',n:/m.test(slim))throw new Error('version.js: could not cut the history down to ids');code=slim}
  if(devOnly(code)){console.log('left out (dev only):',f);skipped.push(t);continue}
  try{code=noteIgnored(code,f)}catch(e){throw new Error(f+' does not parse: '+e.message)}
  if(terser){try{const r=await terser.minify(code,{compress:{passes:1,toplevel:false},mangle:false,format:{comments:false}});if(r.code)code=r.code}catch(e){throw new Error(f+' does not parse: '+e.message)}/* a script the browser would skip must not ship */}
  min+=code.length;files.push([f,code]);
 }
 /* cut into parts: after a file whose name hashes to 0 mod 24 once the part has 150 KB, at 700 KB at the latest, and around each boot file */
 const own=/^27-boot/,parts=[];let cur=[],size=0;const cut=()=>{if(cur.length)parts.push(cur);cur=[];size=0};
 for(const f of files){const h=crypto.createHash('sha256').update(f[0]).digest().readUInt32BE(0);
  if(own.test(f[0])||size+f[1].length>700e3)cut();
  cur.push(f);size+=f[1].length;
  if(own.test(f[0])||(size>150e3&&h%24==0))cut()}
 cut();
 for(const f of fs.readdirSync(root))if(/^fw-bundle(-\w+)?\.js$/.test(f))fs.unlinkSync(path.join(root,f));
 const live=mine.filter(t=>!skipped.includes(t));let n=0,tagsOut='';
 for(const p of parts){
  const body='(function(F){window.FWB_N=0;for(var i=0;i<F.length;i++){var e=document.createElement("script");e.text=F[i][1]+"\\n//# sourceURL=/"+F[i][0];window.FWB_N=i+1;document.head.appendChild(e);e.remove()}window.FWB_OK=(window.FWB_OK||0)+1})('+JSON.stringify(p).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+');\n';
  const name='fw-bundle-'+crypto.createHash('sha256').update(body).digest('hex').slice(0,10)+'.js';
  fs.writeFileSync(path.join(root,name),body);
  /* FWB_OK counts the parts that finished; FWB_N is how far the current one got */
  const own=live.slice(n,n+p.length).map(m=>m[0]);n+=p.length;
  tagsOut+='<script>window.FWB_N=0</script><script src="'+name+'"></script><script>window.FWB_OK=='+(parts.indexOf(p)+1)+'||(document.write('+JSON.stringify(own).replace(/<\//g,'<\\/')+'.slice(window.FWB_N).join(\'\')),window.FWB_OK='+(parts.indexOf(p)+1)+')</script>';
 }
 fs.writeFileSync(path.join(root,'index-src.html'),html);
 /* the bundle goes where the first bundled tag was; the other tags are removed */
 let out=html,first=true;
 for(const t of mine){
  if(first){out=out.replace(t[0],()=>tagsOut);first=false}
  else out=out.replace(t[0],'');
 }
 fs.writeFileSync(path.join(root,'index.html'),out);
 console.log('prod bundle:',files.length,'scripts',raw,'->',min,'bytes in',parts.length,'parts,',nQ,'ignored errors now counted');
})().catch(e=>{console.error('prod bundle FAILED:',e.message);process.exit(1)});
