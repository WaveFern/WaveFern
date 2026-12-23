/* WaveFern service worker: faster return visits and offline play. Registered by 94-update-check.js, only in the built game (it needs the fw-bundle parts).
   - fw-bundle-<hash>.js and the pinned 3D library never change under the same address: served from the cache.
   - The game page and its few ?v= files: always asked from the network first, the cache is only used without a connection. So a release is never held back.
   - Everything else (wiki, newsletter, /dev/, version.json, music, Firebase, other sites) is not touched.
   To switch it off for everyone: replace this file with one whose activate step deletes the caches and calls registration.unregister(). Deleting the file does not remove it. */
const C='fw-game-1',PART=/^\/fw-bundle-\w+\.js$/,LIB=/\/three(\.js\/r|@0\.)\d[^?]*\/three\.min\.js$/,FILE=/^\/[^/]+\.(js|css)$/;
const isPage=u=>u.origin==location.origin&&(u.pathname=='/'||u.pathname=='/index.html');
/* every address the page needs to start */
const needs=html=>{let lib=0;/* the first 3D library address only: the second is its fallback */return [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>new URL(m[1],location.origin+'/')).filter(u=>u.origin==location.origin?PART.test(u.pathname)||(FILE.test(u.pathname)&&u.searchParams.has('v')):LIB.test(u.pathname)&&!lib++).map(u=>u.href)};
/* keep the page and what it needs, fetch what is missing, drop the rest (old releases) */
async function keep(res){const html=await res.clone().text(),want=new Set(needs(html));if(![...want].some(u=>PART.test(new URL(u).pathname)))return;
 const c=await caches.open(C),have=new Set((await c.keys()).map(r=>r.url));
 for(const u of want)if(!have.has(u)){const r=await fetch(u,{mode:'cors',credentials:'omit'});if(!r.ok)return;await c.put(u,r)}
 await c.put('/',res);
 for(const u of have)if(!want.has(u)&&new URL(u).pathname!='/')await c.delete(u)}
addEventListener('install',e=>{skipWaiting();e.waitUntil(fetch('/').then(r=>r.ok?keep(r):0).catch(()=>0))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||q.headers.has('range'))return;
 if(q.mode=='navigate'){if(!isPage(u))return;
  return e.respondWith(fetch(q).then(r=>{if(r.ok&&!r.redirected){const k=r.clone();e.waitUntil(keep(k).catch(()=>0))}return r},async x=>{const r=await caches.match('/');if(r)return r;throw x}))}
 const same=u.origin==location.origin;
 if((same&&PART.test(u.pathname))||(!same&&LIB.test(u.pathname)))return e.respondWith(caches.match(q.url).then(r=>r||fetch(q)));
 if(same&&FILE.test(u.pathname)&&u.searchParams.has('v'))return e.respondWith(fetch(q).catch(async x=>{const r=await caches.match(q.url);if(r)return r;throw x}))});
