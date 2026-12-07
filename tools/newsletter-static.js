#!/usr/bin/env node
/* Static newsletter (AI/search findability): newsletter/index.html is a JavaScript shell and articles live at #id, which crawlers
   that skip JavaScript or ignore the # cannot read. This reads newsletter/articles.js and writes
   newsletter/<id>/index.html (full text, JSON-LD, canonical), newsletter/feed.xml (RSS 2.0), a plain-HTML list inside the index page
   (between the <!--static--> markers), and the newsletter entries in sitemap.xml and llms.txt. Safe to run again any time.
   Articles published from the page by an admin (Firestore) are not in articles.js, so they are not covered.
   Run from the repo root:  node tools/newsletter-static.js   (no dependencies; the deploy workflow runs it after wiki-static.js) */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..'),SITE='https://wavefern.com',NL=path.join(ROOT,'newsletter');
const src=fs.readFileSync(path.join(NL,'articles.js'),'utf8');
const ctx={};vm.createContext(ctx);vm.runInContext(src+';this.__N=NEWSLETTER;',ctx);
const A=ctx.__N.filter(a=>a.id&&a.title&&a.date).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const body=a=>(a.body||[]).map(String);
const desc=a=>{const t=body(a)[0]||a.title;return t.length>200?t.slice(0,197).replace(/\s+\S*$/,'')+'...':t};
const url=a=>`${SITE}/newsletter/${a.id}/`;
const img=a=>a.img?`${SITE}/newsletter/${a.img}`:`${SITE}/og-image.png`;
const fmt=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const CSS=`:root{--bg:#0c0f0d;--t:#e8f3ec;--m:#8aa094;--g:#2fe68a;--amb:#e6b422;--line:#2a352e}body{margin:0;background:var(--bg);color:var(--t);font:16px/1.7 ui-monospace,Menlo,Consolas,monospace}a{color:var(--g)}main{max-width:720px;margin:0 auto;padding:24px 18px 80px}nav,footer{font-size:13px;color:var(--m)}h1{font-size:clamp(26px,5vw,38px);line-height:1.2;margin:18px 0 8px}.meta{font-size:13px;color:var(--m)}.tag{color:var(--amb)}img{max-width:100%;height:auto;border:3px solid #000;margin:16px 0}footer{margin-top:40px;border-top:1px solid var(--line);padding-top:14px}li{margin-bottom:10px}`;
function page(a,i){const n=A[i-1],p=A[i+1],ld={'@context':'https://schema.org','@graph':[{'@type':'Article','headline':a.title,'description':desc(a),'url':url(a),'mainEntityOfPage':url(a),'datePublished':a.date,'dateModified':a.date,'inLanguage':'en','articleSection':a.tag||'Update','image':img(a),'author':{'@type':'Organization','name':'WaveFern','url':SITE+'/'},'publisher':{'@type':'Organization','name':'WaveFern','logo':{'@type':'ImageObject','url':SITE+'/favicon.png'}},'isPartOf':{'@type':'Blog','name':'WaveFern Newsletter','url':SITE+'/newsletter/'},'about':{'@type':'VideoGame','name':'WaveFern','url':SITE+'/'}},
  {'@type':'BreadcrumbList','itemListElement':[['WaveFern',SITE+'/'],['Newsletter',SITE+'/newsletter/'],[a.title,url(a)]].map((c,k)=>({'@type':'ListItem','position':k+1,'name':c[0],'item':c[1]}))}]};
 const title=a.title+' | WaveFern Newsletter';
 return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<!-- Made by tools/newsletter-static.js from newsletter/articles.js. Edit articles.js, not this file. -->
<title>${esc(title)}</title><meta name="description" content="${esc(desc(a))}"><link rel="canonical" href="${url(a)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="WaveFern"><meta property="og:title" content="${esc(a.title)}"><meta property="og:description" content="${esc(desc(a))}"><meta property="og:url" content="${url(a)}"><meta property="og:image" content="${img(a)}"><meta property="article:published_time" content="${a.date}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(a.title)}"><meta name="twitter:image" content="${img(a)}">
<link rel="alternate" type="application/rss+xml" title="WaveFern Newsletter" href="/newsletter/feed.xml">
<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/png" href="/favicon.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script><style>${CSS}</style></head><body><main>
<nav><a href="/">WaveFern</a> / <a href="/newsletter/">Newsletter</a></nav>
<article><h1>${esc(a.title)}</h1><p class="meta"><time datetime="${a.date}">${fmt(a.date)}</time> · <span class="tag">${esc(a.tag||'Update')}</span>${a.v?' · '+esc(a.v):''}</p>
${a.img?`<img src="/newsletter/${esc(a.img)}" alt="${esc(a.alt||a.title)}" width="960">`:''}
${body(a).map(t=>'<p>'+esc(t)+'</p>').join('\n')}</article>
<footer>${n?`Newer: <a href="/newsletter/${n.id}/">${esc(n.title)}</a><br>`:''}${p?`Older: <a href="/newsletter/${p.id}/">${esc(p.title)}</a><br>`:''}<a href="/newsletter/">All newsletter articles</a> · <a href="/newsletter/feed.xml">RSS feed</a> · <a href="/">Play WaveFern</a> · <a href="/wiki/">Wiki</a></footer></main></body></html>
`}
A.forEach((a,i)=>{const d=path.join(NL,a.id);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'index.html'),page(a,i))});

/* RSS feed */
const rfc=d=>new Date(d+'T09:00:00Z').toUTCString();
fs.writeFileSync(path.join(NL,'feed.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>WaveFern Newsletter</title><link>${SITE}/newsletter/</link><atom:link href="${SITE}/newsletter/feed.xml" rel="self" type="application/rss+xml"/><description>Short write-ups of every big WaveFern update, with a weekly roundup on Thursdays.</description><language>en</language><lastBuildDate>${rfc(A[0].date)}</lastBuildDate>\n`+
 A.slice(0,30).map(a=>`<item><title>${esc(a.title)}</title><link>${url(a)}</link><guid isPermaLink="true">${url(a)}</guid><pubDate>${rfc(a.date)}</pubDate><category>${esc(a.tag||'Update')}</category><description>${esc(desc(a))}</description><content:encoded><![CDATA[${body(a).map(t=>'<p>'+esc(t)+'</p>').join('').replace(/]]>/g,']]&gt;')}]]></content:encoded></item>`).join('\n')+'\n</channel></rss>\n');

/* plain-HTML list inside the index page, for readers without JavaScript */
const ip=path.join(NL,'index.html');let ih=fs.readFileSync(ip,'utf8');
const list=`<!--static--><noscript><nav aria-label="All newsletter articles"><h2>All articles</h2><p><a href="/newsletter/feed.xml">RSS feed</a> · <a href="/versions.html">Every change</a></p><ul>`+
 A.map(a=>`<li><a href="/newsletter/${a.id}/">${esc(a.title)}</a> (${fmt(a.date)}, ${esc(a.tag||'Update')}): ${esc(desc(a))}</li>`).join('')+`</ul></nav></noscript><!--/static-->`;
const old=/<!--static-->[\s\S]*<!--\/static-->/,legacy=/<noscript><p>This page needs JavaScript[^]*?<\/noscript>/;
ih=old.test(ih)?ih.replace(old,()=>list):ih.replace(legacy,()=>list);
if(!/rel="alternate" type="application\/rss\+xml"/.test(ih))ih=ih.replace('<link rel="canonical" href="https://wavefern.com/newsletter/">',m=>m+'\n<link rel="alternate" type="application/rss+xml" title="WaveFern Newsletter" href="/newsletter/feed.xml">');
fs.writeFileSync(ip,ih);

/* sitemap.xml: keep other entries, replace the newsletter ones */
const sp=path.join(ROOT,'sitemap.xml');let sm=fs.readFileSync(sp,'utf8');
sm=sm.split('\n').filter(l=>!/<loc>https:\/\/wavefern\.com\/newsletter\//.test(l)).join('\n');
const ent=(l,d,f,pr)=>` <url><loc>${l}</loc><lastmod>${d}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`;
sm=sm.replace('</urlset>',[ent(SITE+'/newsletter/',A[0].date,'weekly','0.7')].concat(A.map(a=>ent(url(a),a.date,'monthly','0.5'))).join('\n')+'\n</urlset>');
fs.writeFileSync(sp,sm);

/* llms.txt: own marker block, which tools/wiki-static.js leaves alone */
const lp=path.join(ROOT,'llms.txt');let lt=fs.readFileSync(lp,'utf8');
const blk=`<!-- newsletter: made by tools/newsletter-static.js -->\n## Newsletter\n\nPlain-words write-ups of each big WaveFern update, newest first. Feed: ${SITE}/newsletter/feed.xml\n\n- [Newsletter index](${SITE}/newsletter/)\n`+A.map(a=>`- [${a.title}](${url(a)}): ${fmt(a.date)}. ${desc(a)}`).join('\n')+'\n<!-- /newsletter -->';
lt=/<!-- newsletter:[\s\S]*<!-- \/newsletter -->/.test(lt)?lt.replace(/<!-- newsletter:[\s\S]*<!-- \/newsletter -->/,()=>blk):lt.replace(/(- \[Version history\][^\n]*\n)/,'$1- [Newsletter](https://wavefern.com/newsletter/): short write-ups of each big update, with an RSS feed\n').trimEnd()+'\n\n'+blk+'\n';
fs.writeFileSync(lp,lt);
console.log('wrote',A.length,'newsletter pages, feed.xml, index list, sitemap.xml and llms.txt entries');
