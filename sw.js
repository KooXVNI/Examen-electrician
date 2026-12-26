// Funcționare fără internet. La o versiune nouă, schimbă numărul de mai jos.
const PREFIX = 'electrician-', CACHE = PREFIX + 'v3';
const FISIERE = ["./", "index.html", "privacy.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "fonts/barlow-condensed-latin-600-normal.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-condensed-latin-ext-600-normal.woff2", "fonts/barlow-condensed-latin-ext-700-normal.woff2", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-latin-700-normal.woff2", "fonts/barlow-latin-ext-400-normal.woff2", "fonts/barlow-latin-ext-500-normal.woff2", "fonts/barlow-latin-ext-600-normal.woff2", "fonts/barlow-latin-ext-700-normal.woff2"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FISIERE)).then(() => self.skipWaiting()));
});

// Șterge doar versiunile vechi ale acestei aplicații: pe același site mai sunt și altele.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith(PREFIX) && x !== CACHE).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const net = () => fetch(r).then(x => {
    if (x.ok) { const c = x.clone(); caches.open(CACHE).then(m => m.put(r, c)); }
    return x;
  });
  // Paginile vin întâi de pe internet, ca să ajungă versiunile noi; restul din memorie.
  e.respondWith(r.mode === 'navigate'
    ? net().catch(() => caches.match(r, {ignoreSearch: true}).then(x => x || caches.match('index.html')))
    : caches.match(r).then(x => x || net()));
});
