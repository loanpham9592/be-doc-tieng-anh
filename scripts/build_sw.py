"""Regenerate app/sw.js + app/version.js. Run after any change in app/ (deploy.sh does it)."""
import os, json, time
APP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "app")
ver = time.strftime("%Y%m%d-%H%M")
open(os.path.join(APP, "version.js"), "w").write("window.APP_VERSION = '%s';\n" % ver)
files = []
for root, _, names in os.walk(APP):
    for n in names:
        if n.startswith(".") or n == "sw.js":
            continue
        if n.endswith(".mp3"):   # audio is cached the first time it is played
            continue
        files.append(os.path.relpath(os.path.join(root, n), APP).replace(os.sep, "/"))
files.sort()
js = """// Offline support. Code/data: network first (always newest when online).
// Audio/images: cache first. Precache bypasses the HTTP cache so a new version
// never stores stale files.
const CACHE = 'bedoc-%s';
const FILES = %s;
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.all(['./', ...FILES].map(f =>
    fetch(new Request(f, { cache: 'reload' })).then(r => r.ok && c.put(f, r)).catch(() => {})
  ))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(old =>
    // carry already-downloaded audio over to the new version, then drop the old cache
    caches.open(old).then(oc => oc.keys().then(reqs => caches.open(CACHE).then(nc => Promise.all(reqs.filter(r => /\\.mp3$/.test(r.url)).map(r => oc.match(r).then(m => m && nc.put(r, m))))))).then(() => caches.delete(old))
  ))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isMedia = /\\.(mp3|png|jpg|svg|webp)$/.test(url.pathname);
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
""" % (ver, json.dumps(files))
open(os.path.join(APP, "sw.js"), "w").write(js)
print(len(files), "files, version", ver)
