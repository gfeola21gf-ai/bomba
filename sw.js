// Con la rete prende sempre l'ultima versione; senza rete (o rete lentissima) usa la copia salvata.
const V = 'bomba-1'; // cambiare a ogni pubblicazione
const FILES = ['./', 'index.html', 'app.js', 'caso.js', 'suoni.js', 'stile.css', 'manifest.webmanifest', 'icona.svg', 'icona-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  // cancello solo le vecchie copie della Bomba: le altre app stanno sullo stesso indirizzo github.io
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bomba-') && k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V), copia = await c.match(e.request, { ignoreSearch: true });
    const rete = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!copia) return rete;
    return Promise.race([rete.catch(() => copia), new Promise(ok => setTimeout(ok, 3000, copia))]);
  })());
});
