const CACHE = 'ghost-yourself-game-v7';
const PREFIX = 'ghost-yourself-game-';
const LEGACY = ['v5-ghost-yourself-game'];
const CDN_CACHE = 'ghost-yourself-game-cdn-v1';
const KEEP = [CACHE];
function isOwnCache(k) { return (k.startsWith(PREFIX) || LEGACY.indexOf(k) !== -1) && KEEP.indexOf(k) === -1; }
// كل شيء محلي الآن (Phaser + الخط + الرسم الإجرائي) — لا اعتماد على CDN
const CORE = ['./', './index.html', './art.js', './phaser.min.js', './install.js',
  './cairo-ar.woff2', './cairo-lat.woff2',
  './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(isOwnCache).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(res => {
    const cp = res.clone();
    caches.open(CACHE).then(c => c.put(r, cp));
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
});
