// Service Worker — إصلاح أوفلاين 2026-12-27 (ghost-yourself-game)
const CACHE='ghost-yourself-game-fix20261227-v1-31a1ad16';
const CORE=["./", "./index.html", "./sw.js", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./install.js", "./phaser.min.js", "./art.js", "./cairo-ar.woff2", "./cairo-lat.woff2", "./manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ghost-yourself-game-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return; // خارجي: شبكة فقط، لا نرجع HTML مكان سكريبت
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
   const net=fetch(e.request).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(e.request,c))}return res}).catch(()=>null);
   if(hit){net.catch(()=>{});return hit}
   return net.then(res=>res||(e.request.mode==='navigate'?caches.match('./index.html'):new Response('',{status:504,statusText:'offline'})));
 }));
});
