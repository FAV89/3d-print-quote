// Service Worker: offline cache for the app shell and pinned CDN libraries.
// Bump VERSION when the precached shell changes; old caches are removed on activate.
const VERSION = 'pq-v1';
const SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];
const CDN_HOSTS = ['cdn.jsdelivr.net', 'cdnjs.cloudflare.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    e.respondWith(networkFirst(req));
  } else if (CDN_HOSTS.includes(url.hostname)) {
    // CDN URLs are version-pinned (and SRI-checked by the page), so cache-first is safe.
    e.respondWith(cacheFirst(req));
  }
  // Anything else (Worker API, wa.me, donation links) goes straight to the network.
});

// Same-origin: prefer fresh content, fall back to cache when offline.
async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const cached =
      (await cache.match(req)) ||
      (req.mode === 'navigate' ? await cache.match(new URL('./index.html', self.registration.scope)) : undefined);
    if (cached) return cached;
    throw err;
  }
}

// CDN: serve from cache; opaque responses are cached too (no-cors script loads).
async function cacheFirst(req) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
  return res;
}
