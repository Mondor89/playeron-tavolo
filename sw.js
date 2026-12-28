// Prima la rete, poi la copia salvata: la pagina si apre anche senza connessione.
const CACHE = 'playeron-tavolo-v2';

// Un file alla volta: se uno fallisce, gli altri restano salvati
const save = (urls) =>
  caches.open(CACHE).then((cache) => Promise.allSettled(urls.map((url) => cache.add(url))));

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(() => caches.match(request)),
  );
});

// Alla prima apertura la pagina è già caricata: salva anche quello che ha chiesto prima
self.addEventListener('message', (event) => {
  event.waitUntil(save(event.data));
});
