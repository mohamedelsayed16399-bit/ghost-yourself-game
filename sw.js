const CACHE = 'ghost-yourself-game-v6';
const PREFIX = 'ghost-yourself-game-';
const LEGACY = ['v5-ghost-yourself-game'];
function isOwnCache(k) { return (k.startsWith(PREFIX) || LEGACY.indexOf(k) !== -1) && k !== CACHE && k !== CDN_CACHE && KEEP.indexOf(k) === -1; }
const CDN_CACHE = 'ghost-yourself-game-cdn-v1';
const KEEP = [CACHE, CDN_CACHE];
const CDN_PREFIXES = ['https://cdn.jsdelivr.net/npm/phaser@3.80.1/', 'https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];
function isCDN(url) { return CDN_PREFIXES.some(function (p) { return url.indexOf(p) === 0; }); }
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(isOwnCache).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (isCDN(r.url)) {
    e.respondWith(caches.open(CDN_CACHE).then((cache) => cache.match(r).then((hit) => {
      if (hit) return hit;
      return fetch(r).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(r, res.clone());
        return res;
      });
    })));
    return;
  }
  if (new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
});
