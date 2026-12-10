#!/usr/bin/env node
/* HD graphics benchmark (dev build). Boots the game with the /dev/ shim (so FW_DEV is on and the HD pass loads; it skips the password page),
   starts a new career, picks a graphics preset, then walks the player round a fixed square (same camera path every run) while it counts frames.
   Configs are interleaved over several rounds in ONE page so slow drift (warm-up, other load on the machine) hits all of them equally; the median is reported.
   Headless software GL (SwiftShader) is slow and noisy, so compare the ratio between rows, not the absolute fps.
   Configs: before = shadow map at the preset size and CSS grade/vignette (the old behaviour); after = what the build does now; hdoff = HD pass off.
   Serve the repo (python3 -m http.server 8099), then:
     THREE_JS=<three@0.128.0 build/three.min.js> node tools/hd-bench.js [preset=best] [seconds=8] [rounds=3] [url]  */
const fs=require('fs');
let pw;for(const p of ['playwright','/opt/node-tools/node_modules/playwright'])try{pw=require(p);break}catch(e){}
if(!pw){console.error('Playwright is not installed.');process.exit(2)}
const PRE=process.argv[2]||'best',SECS=+process.argv[3]||8,ROUNDS=+process.argv[4]||3,URL=process.argv[5]||'http://127.0.0.1:8099/index.html';
const click=re=>`(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&${re}.test(b.textContent));if(b[0])b[0].click();return !!b[0]})()`;
const CFG={
 before:"FW_HD.set({on:true,shfit:false,grade:false});true",
 after:"FW_HD.set({on:true,shfit:true,grade:true});true",
 hdoff:"FW_HD.set({on:false});true"};
/* CONFIGS='{"name":"js to run"}' replaces the three configs, e.g. to ablate one FW_HD switch at a time */
if(process.env.CONFIGS){for(const k in CFG)delete CFG[k];Object.assign(CFG,JSON.parse(process.env.CONFIGS))}
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
(async()=>{
 const b=await pw.chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-frame-rate-limit','--disable-gpu-vsync']});
 const p=await b.newPage({viewport:{width:1280,height:720}});
 if(process.env.THREE_JS)await p.route(/three(\.js\/r128|@0\.128\.0)\/.*three\.min\.js/,r=>r.fulfill({contentType:'application/javascript',body:fs.readFileSync(process.env.THREE_JS,'utf8')}));
 p.on('pageerror',e=>console.log('pageerror',e.message));
 await p.addInitScript({path:require('path').join(__dirname,'../dev/dev-shim.js')});
 await p.goto(URL);await p.waitForTimeout(20000);
 for(const s of [click('/^Single player$/'),click('/New career/'),click('/Confirm/'),click('/^Skip tutorial$/')]){await p.evaluate(s);await p.waitForTimeout(2500)}
 await p.evaluate(click('/^No thanks$/'));
 await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/^[×✕xX]$/.test(b.textContent.trim())).forEach(x=>x.click()));
 await p.evaluate(k=>gfxSet('p',k),PRE);await p.waitForTimeout(3000);
 if(!await p.evaluate(()=>!!(window.FW_HD&&FW_HD.ok))){console.log('HD pass is not running (FW_HD.ok false)');await b.close();process.exit(1)}
 const res={};
 for(let r=0;r<ROUNDS;r++)for(const [name,js] of Object.entries(CFG)){
  await p.evaluate(js);await p.waitForTimeout(6000);
  const m=await p.evaluate(secs=>new Promise(res=>{const wp=[[8,14],[60,14],[60,60],[8,60]];let t0=0,n=0,rt=0;renderer.info.autoReset=false;
   const r0=renderer.render;renderer.render=function(a,b){const s=performance.now();const x=r0.call(this,a,b);rt+=performance.now()-s;return x};
   const f=t=>{if(!t0){t0=t;renderer.info.reset()}n++;const q=((t-t0)/(secs*1000))*wp.length,k=Math.floor(q)%wp.length,a=wp[k],bb=wp[(k+1)%wp.length],u=q-Math.floor(q);P.x=a[0]+(bb[0]-a[0])*u;P.z=a[1]+(bb[1]-a[1])*u;
    if(t-t0<secs*1000)requestAnimationFrame(f);else{const i=renderer.info.render;renderer.render=r0;renderer.info.autoReset=true;res({fps:n*1000/(t-t0),calls:i.calls/n,tris:i.triangles/n,renderMs:rt/n,shadow:sun.shadow.mapSize.x,px:gfxPX})}};requestAnimationFrame(f)}),SECS);
  (res[name]=res[name]||[]).push(m);console.log(r+1+'/'+ROUNDS,name,m.fps.toFixed(2),'fps shadow',m.shadow)}
 const rows=Object.entries(res).map(([k,v])=>({config:k,fps:+med(v.map(x=>x.fps)).toFixed(2),renderMs:+med(v.map(x=>x.renderMs)).toFixed(1),drawCalls:Math.round(med(v.map(x=>x.calls))),triangles:Math.round(med(v.map(x=>x.tris))),shadowMap:v[v.length-1].shadow,pixel:v[0].px}));
 console.log('preset '+PRE+', '+SECS+' s per run, median of '+ROUNDS);console.table(rows);
 await b.close()})();
