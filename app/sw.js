// Macht die App offline nutzbar: Jede Fassung wird vollständig gespeichert und erst dann ausgetauscht.
// tools/build_site.py setzt den Namen des Speichers nach dem Inhalt.
const C = 'wl-8', FILES = ['./', 'index.html', 'style.css', 'kalender.js', 'content.js', 'store.js', 'fragen.js', 'heilige.js', 'antworten.js', 'musik.js', 'vorlesen.js', 'bilder.js', 'app.js', 'data/verses.json', 'icon-192.png', 'icon-180.png', 'manifest.webmanifest', 'fonts/figtree-400.woff2', 'fonts/figtree-500.woff2', 'fonts/figtree-600.woff2', 'fonts/spectral-400.woff2', 'fonts/spectral-500.woff2', 'fonts/spectral-600.woff2', ...'mose koenige weisheit propheten evangelium paulus offenbarung krippe noah mond feld magier maria gebet verkuendigung taufe petrus kreuz georg musik kirche ostern nazaret lilien hieronymus ambrosius franziskus katharina tobias'.split(' ').map(n => `bilder/${n}.jpg`), ...Array.from({ length: 73 }, (_, i) => `data/bible/${i + 1}.json`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('wl-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
