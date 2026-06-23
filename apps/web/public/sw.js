const CACHE_NAME = 'pequemente-assets-v2';
const NETWORK_ONLY_PREFIXES = [
  '/api/',
  '/ftue',
  '/auth',
  '/parent',
  '/login',
  '/signup',
  '/admin',
];
const NO_CACHE_PATHS = new Set([
  '/',
  '/index.html',
  '/manifest.json',
  '/sw.js',
  '/app-version.json',
]);

function isProtectedPath(pathname) {
  return NETWORK_ONLY_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isCacheableAsset(pathname) {
  return pathname.startsWith('/assets/');
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const fresh = await fetch(request);
  if (fresh.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, fresh.clone());
  }
  return fresh;
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.map((key) => (key === CACHE_NAME ? Promise.resolve() : caches.delete(key))),
    )),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  if (
    request.mode === 'navigate'
    || isProtectedPath(requestUrl.pathname)
    || NO_CACHE_PATHS.has(requestUrl.pathname)
  ) {
    event.respondWith(fetch(request));
    return;
  }

  if (!isCacheableAsset(requestUrl.pathname)) {
    return;
  }

  event.respondWith(cacheFirst(request));
});

