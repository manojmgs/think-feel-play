const ASSET_CACHE_NAME = 'pequemente-assets-v3';
const NAVIGATION_CACHE_NAME = 'pequemente-navigation-v1';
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
  '/index.html',
  '/manifest.json',
  '/sw.js',
  '/app-version.json',
]);
const CACHEABLE_PREFIXES = ['/assets/', '/embedded-games/'];

function isProtectedPath(pathname) {
  return NETWORK_ONLY_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isCacheableAsset(pathname) {
  return CACHEABLE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const fresh = await fetch(request);
  if (fresh.ok) {
    const cache = await caches.open(ASSET_CACHE_NAME);
    await cache.put(request, fresh.clone());
  }
  return fresh;
}

async function networkFirstNavigation(request) {
  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      const cache = await caches.open(NAVIGATION_CACHE_NAME);
      await cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }

    const rootFallback = await caches.match(new Request(`${self.location.origin}/`));
    if (rootFallback) {
      return rootFallback;
    }

    throw error;
  }
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.map((key) => (
        key === ASSET_CACHE_NAME || key === NAVIGATION_CACHE_NAME
          ? Promise.resolve()
          : caches.delete(key)
      )),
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
    isProtectedPath(requestUrl.pathname)
    || NO_CACHE_PATHS.has(requestUrl.pathname)
  ) {
    event.respondWith(fetch(request));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (!isCacheableAsset(requestUrl.pathname)) {
    return;
  }

  event.respondWith(cacheFirst(request));
});

