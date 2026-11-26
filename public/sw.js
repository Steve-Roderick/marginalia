const CACHE_NAME = 'marginalia-v4';

const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/artifacts/ea-nasir-tablet/',
  '/artifacts/john-dee-mirror/',
  '/artifacts/hoxne-pepper-pot/',
  '/artifacts/vindolanda-birthday-invitation/',
  '/artifacts/rosetta-stone/',
  '/artifacts/lewis-berserker/',
  '/artifacts/cyrus-cylinder/',
  '/artifacts/hoa-hakananaia/',
  '/artifacts/flood-tablet/',
  '/artifacts/sutton-hoo-helmet/',
  '/artifacts/portland-vase/',
  '/artifacts/mechanical-galleon/',
  '/artifacts/ea-nasir-tablet.webp',
  '/artifacts/john-dee-mirror.webp',
  '/artifacts/hoxne-pepper-pot.webp',
  '/artifacts/vindolanda-birthday-invitation.webp',
  '/artifacts/rosetta-stone.webp',
  '/artifacts/lewis-berserker.webp',
  '/artifacts/cyrus-cylinder.webp',
  '/artifacts/hoa-hakananaia.webp',
  '/artifacts/flood-tablet.webp',
  '/artifacts/sutton-hoo-helmet.webp',
  '/artifacts/portland-vase.webp',
  '/artifacts/mechanical-galleon.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/'))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    }),
  );
});
