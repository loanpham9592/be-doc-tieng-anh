"""Regenerate app/sw.js with the full offline file list. Run after gen_audio.py."""
import os, json, time
APP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "app")
files = []
for root, _, names in os.walk(APP):
    for n in names:
        if n.startswith(".") or n == "sw.js":
            continue
        files.append(os.path.relpath(os.path.join(root, n), APP).replace(os.sep, "/"))
files.sort()
ver = time.strftime("%Y%m%d%H%M%S")
js = """const CACHE = 'bedoc-%s';
const FILES = %s;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', ...FILES])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
""" % (ver, json.dumps(files))
open(os.path.join(APP, "sw.js"), "w").write(js)
print(len(files), "files cached, version", ver)
