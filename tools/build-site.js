#!/usr/bin/env node
/* Copies only what players need into _site/ (the folder GitHub Pages publishes) and writes _site/version.json for the update check.
   Run by the deploy workflow AFTER the wiki, newsletter and bundle steps. Internal notes, tools, rules, the mail Worker and node_modules stay out.
   A new top-level folder is published by default; add it to SKIP if it is internal.
   usage: node tools/build-site.js [outDir]   (default _site) */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),out=path.resolve(process.argv[2]||path.join(root,'_site'));
const SKIP=new Set(['docs','tools','node_modules','firebase-rules','worker','graphify-out','_site','package.json','package-lock.json']);
const skip=n=>SKIP.has(n)||n[0]=='.'||/\.md$/i.test(n)||path.join(root,n)==out;
if(out==root||root.startsWith(out+path.sep))throw new Error('refusing to write the site over the repo');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
let n=0,bytes=0;
const copy=(a,b)=>{const s=fs.statSync(a);if(s.isDirectory()){fs.mkdirSync(b,{recursive:true});for(const f of fs.readdirSync(a))if(f[0]!='.'&&!/\.md$/i.test(f))copy(path.join(a,f),path.join(b,f));return}fs.copyFileSync(a,b);n++;bytes+=s.size};
for(const f of fs.readdirSync(root))if(!skip(f))copy(path.join(root,f),path.join(out,f));
/* version.json: v build id, n history length, s the number players see */
const vj=fs.readFileSync(path.join(root,'version.js'),'utf8'),r=new Function(vj+';return{v:GAME_VERSION,n:VERSION_HISTORY.length,s:fwShowVer(GAME_VERSION)}')();
fs.writeFileSync(path.join(out,'version.json'),JSON.stringify(r));
/* every local script, stylesheet and page file index.html asks for must be in the folder */
const miss=[];for(const page of ['index.html','index-src.html']){const p=path.join(out,page);if(!fs.existsSync(p))continue;
 for(const m of fs.readFileSync(p,'utf8').matchAll(/<(?:script|link)[^>]*?\s(?:src|href)="([^"]+)"/g)){const u=m[1].split(/[?#]/)[0];if(!u||/^(https?:)?\/\//.test(u)||/^data:/.test(u))continue;if(!fs.existsSync(path.join(out,u)))miss.push(page+': '+u)}}
if(miss.length){console.error('MISSING from the site folder:\n  '+miss.join('\n  '));process.exit(1)}
console.log('site: '+n+' files, '+(bytes/1048576).toFixed(1)+' MB, version.json '+JSON.stringify(r));
