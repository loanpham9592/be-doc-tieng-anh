// Offline support. Code/data: network first (always newest when online).
// Audio/images: cache first. Precache bypasses the HTTP cache so a new version
// never stores stale files.
const CACHE = 'bedoc-20261204-1555';
const FILES = ["app.js", "icon.png", "index.html", "manifest.json", "scenes.js", "stories.json", "style.css", "talkscenes.js", "version.js"];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.all(['./', ...FILES].map(f =>
    fetch(new Request(f, { cache: 'reload' })).then(r => r.ok && c.put(f, r)).catch(() => {})
  ))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(old =>
    // carry already-downloaded audio over to the new version, then drop the old cache
    caches.open(old).then(oc => oc.keys().then(reqs => caches.open(CACHE).then(nc => Promise.all(reqs.filter(r => /\.mp3$/.test(r.url)).map(r => oc.match(r).then(m => m && nc.put(r, m))))))).then(() => caches.delete(old))
  ))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isMedia = /\.(mp3|png|jpg|svg|webp)$/.test(url.pathname);
  if (isMedia) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  e.respondWith(
    fetch(new Request(req, { cache: 'no-cache' })).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./')))
  );
});
