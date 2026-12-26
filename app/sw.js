// Macht die App offline nutzbar: Beim ersten Öffnen wird alles gespeichert, danach im Hintergrund aktualisiert.
const C = 'wl-6', FILES = ['./', 'index.html', 'style.css', 'kalender.js', 'content.js', 'store.js', 'fragen.js', 'heilige.js', 'antworten.js', 'musik.js', 'vorlesen.js', 'bilder.js', 'app.js', 'data/verses.json', 'icon-192.png', ...'mose koenige weisheit propheten evangelium paulus offenbarung krippe noah mond feld magier maria gebet verkuendigung taufe petrus kreuz georg musik kirche ostern nazaret lilien hieronymus ambrosius franziskus katharina tobias'.split(' ').map(n => `bilder/${n}.jpg`), ...Array.from({ length: 73 }, (_, i) => `data/bible/${i + 1}.json`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
