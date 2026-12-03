// Offline-Betrieb: erst Netz (für Updates), bei fehlender Verbindung Cache.
const V = 'u26-v29';
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png', './jspdf.umd.min.js', './jspdf.plugin.autotable.min.js', './pdfjs.js', './pdfjs.worker.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(DATEIEN)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      const kopie = r.clone();
      caches.open(V).then(c => c.put(e.request, kopie));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
