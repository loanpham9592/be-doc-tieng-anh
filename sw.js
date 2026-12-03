// Offline support. Code/data: network first (always newest when online).
// Audio/images: cache first. Precache bypasses the HTTP cache so a new version
// never stores stale files.
const CACHE = 'bedoc-20261203-1628';
const FILES = ["app.js", "audio/animal1/female/p1.mp3", "audio/animal1/female/p2.mp3", "audio/animal1/female/p3.mp3", "audio/animal1/female/p4.mp3", "audio/animal1/female/title.mp3", "audio/animal1/male/p1.mp3", "audio/animal1/male/p2.mp3", "audio/animal1/male/p3.mp3", "audio/animal1/male/p4.mp3", "audio/animal1/male/title.mp3", "audio/animal2/female/p1.mp3", "audio/animal2/female/p2.mp3", "audio/animal2/female/p3.mp3", "audio/animal2/female/p4.mp3", "audio/animal2/female/title.mp3", "audio/animal2/male/p1.mp3", "audio/animal2/male/p2.mp3", "audio/animal2/male/p3.mp3", "audio/animal2/male/p4.mp3", "audio/animal2/male/title.mp3", "audio/animal3/female/p1.mp3", "audio/animal3/female/p2.mp3", "audio/animal3/female/p3.mp3", "audio/animal3/female/p4.mp3", "audio/animal3/female/title.mp3", "audio/animal3/male/p1.mp3", "audio/animal3/male/p2.mp3", "audio/animal3/male/p3.mp3", "audio/animal3/male/p4.mp3", "audio/animal3/male/title.mp3", "audio/duck/female/p1.mp3", "audio/duck/female/p2.mp3", "audio/duck/female/p3.mp3", "audio/duck/female/p4.mp3", "audio/duck/female/title.mp3", "audio/duck/male/p1.mp3", "audio/duck/male/p2.mp3", "audio/duck/male/p3.mp3", "audio/duck/male/p4.mp3", "audio/duck/male/title.mp3", "audio/feedback/female/good.mp3", "audio/feedback/female/great.mp3", "audio/feedback/female/try.mp3", "audio/feedback/male/good.mp3", "audio/feedback/male/great.mp3", "audio/feedback/male/try.mp3", "audio/fruit1/female/p1.mp3", "audio/fruit1/female/p2.mp3", "audio/fruit1/female/p3.mp3", "audio/fruit1/female/p4.mp3", "audio/fruit1/female/title.mp3", "audio/fruit1/male/p1.mp3", "audio/fruit1/male/p2.mp3", "audio/fruit1/male/p3.mp3", "audio/fruit1/male/p4.mp3", "audio/fruit1/male/title.mp3", "audio/fruit2/female/p1.mp3", "audio/fruit2/female/p2.mp3", "audio/fruit2/female/p3.mp3", "audio/fruit2/female/p4.mp3", "audio/fruit2/female/title.mp3", "audio/fruit2/male/p1.mp3", "audio/fruit2/male/p2.mp3", "audio/fruit2/male/p3.mp3", "audio/fruit2/male/p4.mp3", "audio/fruit2/male/title.mp3", "audio/fruit3/female/p1.mp3", "audio/fruit3/female/p2.mp3", "audio/fruit3/female/p3.mp3", "audio/fruit3/female/p4.mp3", "audio/fruit3/female/title.mp3", "audio/fruit3/male/p1.mp3", "audio/fruit3/male/p2.mp3", "audio/fruit3/male/p3.mp3", "audio/fruit3/male/p4.mp3", "audio/fruit3/male/title.mp3", "audio/me1/female/p1.mp3", "audio/me1/female/p2.mp3", "audio/me1/female/p3.mp3", "audio/me1/female/p4.mp3", "audio/me1/female/title.mp3", "audio/me1/male/p1.mp3", "audio/me1/male/p2.mp3", "audio/me1/male/p3.mp3", "audio/me1/male/p4.mp3", "audio/me1/male/title.mp3", "audio/me2/female/p1.mp3", "audio/me2/female/p2.mp3", "audio/me2/female/p3.mp3", "audio/me2/female/p4.mp3", "audio/me2/female/title.mp3", "audio/me2/male/p1.mp3", "audio/me2/male/p2.mp3", "audio/me2/male/p3.mp3", "audio/me2/male/p4.mp3", "audio/me2/male/title.mp3", "audio/me3/female/p1.mp3", "audio/me3/female/p2.mp3", "audio/me3/female/p3.mp3", "audio/me3/female/p4.mp3", "audio/me3/female/title.mp3", "audio/me3/male/p1.mp3", "audio/me3/male/p2.mp3", "audio/me3/male/p3.mp3", "audio/me3/male/p4.mp3", "audio/me3/male/title.mp3", "audio/mimi/female/p1.mp3", "audio/mimi/female/p2.mp3", "audio/mimi/female/p3.mp3", "audio/mimi/female/p4.mp3", "audio/mimi/female/title.mp3", "audio/mimi/male/p1.mp3", "audio/mimi/male/p2.mp3", "audio/mimi/male/p3.mp3", "audio/mimi/male/p4.mp3", "audio/mimi/male/title.mp3", "icon.png", "index.html", "manifest.json", "scenes.js", "stories.json", "style.css", "talkscenes.js", "version.js"];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.all(['./', ...FILES].map(f =>
    fetch(new Request(f, { cache: 'reload' })).then(r => r.ok && c.put(f, r)).catch(() => {})
  ))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isMedia = /\.(mp3|png|jpg|svg|webp)$/.test(url.pathname);
  if (isMedia) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(
    fetch(new Request(req, { cache: 'no-cache' })).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./')))
  );
});
