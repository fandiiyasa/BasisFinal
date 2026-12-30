/* NovaFeel service worker — production only (registered when import.meta.env.PROD).
   Strategy:
   - App shell (navigations): network-first, fall back to cached index.html offline
   - /assets/* (hashed): cache-first
   - /images/*, /fonts/*, logo: stale-while-revalidate
   - API calls (other origin / other port): untouched, always network
*/
const VERSION = 'v1';
const STATIC_CACHE = `novafeel-static-${VERSION}`;

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/logo.svg',
  '/fonts/inter.css',
  '/fonts/inter-400.woff2',
  '/fonts/inter-600.woff2',
  '/fonts/inter-700.woff2',
  '/images/barber-hero.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('novafeel-') && key !== STATIC_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

const putInCache = (request, response) => {
  if (!response || !response.ok) return;
  const copy = response.clone();
  caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // API lives on another origin (localhost:5001): never cache it.
  if (url.origin !== self.location.origin) return;

  // Navigations: network-first with offline fallback to the cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          putInCache('/index.html', response.clone());
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Hashed build output: cache-first.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            putInCache(request, response);
            return response;
          })
      )
    );
    return;
  }

  // Images, fonts and logo: serve cached copy, refresh in the background.
  if (
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname === '/logo.svg'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            putInCache(request, response);
            return response;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
  }
});
