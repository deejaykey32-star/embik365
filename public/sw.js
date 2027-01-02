const VERSION = 'v15-2027-01-02-full-pwa-v3.3.0';
const SHELL_CACHE = `droga365-shell-${VERSION}`;
const ASSET_CACHE = `droga365-assets-${VERSION}`;
const RUNTIME_CACHE = `droga365-runtime-${VERSION}`;
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.png',
  '/apple-touch-icon.png',
  '/img/icon-192.png',
  '/img/icon-512.png',
  '/img/icon-512-maskable.png'
];

// Never cache: API, installers and large media (they are fetched on demand)
const BYPASS = /^\/(api|downloads)\/|\.(apk|aab|ipa|zip|mp4|webm|docx)$/i;

async function precacheOfflineSections(shellCache, assetCache) {
  let urls = [];
  try {
    const res = await fetch('/precache-manifest.json', { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.urls)) urls = data.urls;
    }
  } catch {
    urls = [];
  }

  // Fetch in controlled batches of 6 to avoid overwhelming mobile browsers during install
  const BATCH_SIZE = 6;
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const res = await fetch(url);
          if (!res || !res.ok) return;
          const targetCache = url.startsWith('/assets/') ? assetCache : shellCache;
          if (url.startsWith('/assets/')) {
            const ct = (res.headers.get('content-type') || '').toLowerCase();
            if (ct.includes('text/html')) return;
          }
          await targetCache.put(url, res);
        } catch {
          // A single missing section file must not block installation.
        }
      })
    );
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([caches.open(SHELL_CACHE), caches.open(ASSET_CACHE)])
      .then(async ([shellCache, assetCache]) => {
        await shellCache.addAll(SHELL_ASSETS);
        await precacheOfflineSections(shellCache, assetCache);
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keep = [SHELL_CACHE, ASSET_CACHE, RUNTIME_CACHE];
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => !keep.includes(n)).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

const putInCache = (cacheName, request, response) => {
  if (response && response.ok && (response.type === 'basic' || response.type === 'cors')) {
    const ct = (response.headers.get('content-type') || '').toLowerCase();
    if (cacheName === ASSET_CACHE && ct.includes('text/html')) {
      return response;
    }
    const copy = response.clone();
    caches.open(cacheName).then((cache) => cache.put(request, copy)).catch(() => {});
  }
  return response;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);

  if (!sameOrigin && !isFont) return;
  if (sameOrigin && BYPASS.test(url.pathname)) return;

  // 1) Navigation: network first, cached app shell when offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => putInCache(SHELL_CACHE, '/index.html', res))
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // 2) Hashed build assets & web fonts: cache first (immutable), never serve cached HTML for /assets/
  if ((sameOrigin && url.pathname.startsWith('/assets/')) || isFont) {
    event.respondWith(
      caches.open(ASSET_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const cachedCt = cached ? (cached.headers.get('content-type') || '').toLowerCase() : '';
          if (cached && !(sameOrigin && url.pathname.startsWith('/assets/') && cachedCt.includes('text/html'))) {
            return cached;
          }
          if (cached) {
            cache.delete(request).catch(() => {});
          }
          return fetch(request).then((res) => putInCache(ASSET_CACHE, request, res));
        })
      )
    );
    return;
  }

  // 3) Everything else (data, images, PDFs): stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((res) => putInCache(RUNTIME_CACHE, request, res))
        .catch(() => cached);
      return cached || network;
    })
  );
});
