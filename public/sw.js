/* ==============================================================================
 * SHREE MAHAVEER COLLECTIONS — PRODUCTION PROGRESSIVE WEB APP SERVICE WORKER
 * Version: 1.0.1
 * Multi-Tiered Strategy: Cache-First (Assets) | Stale-While-Revalidate (Media) |
 * Network-First (Navigation) | Strictly Network-Only (Checkout, Auth & Payments)
 * ============================================================================== */

const VERSION = 'smc-v1.0.1';
const CACHE_STATIC = `${VERSION}-static`;
const CACHE_IMAGES = `${VERSION}-images`;
const CACHE_PAGES = `${VERSION}-pages`;

const MAX_IMAGE_ENTRIES = 120;

// Essential static app assets to precache on installation (never precache HTML entrypoints
// as static cache-first assets so new deploys always resolve current hashed JS bundles)
const PRECACHE_ASSETS = [
  '/offline.html',
  '/manifest.webmanifest',
  '/manifest.json',
  '/favicon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/maskable-icon-512x512.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png'
];

// Sensitive URLs that must NEVER be cached under any circumstances
const SENSITIVE_URL_PATTERNS = [
  /\/checkout/i,
  /\/api\/payment/i,
  /\/api\/checkout/i,
  /\/api\/auth/i,
  /\/api\/user/i,
  /\/orders\/create/i,
  /razorpay/i,
  /stripe/i,
  /paypal/i
];

// Vite dev-server & HMR paths that must never be intercepted or cached by SW
const DEV_MODULE_PREFIXES = [
  '/src/',
  '/@vite',
  '/@react-refresh',
  '/@id/',
  '/@fs/',
  '/node_modules/'
];

/**
 * Check if a request URL matches any sensitive non-cacheable routes
 */
function isSensitiveRequest(url) {
  return SENSITIVE_URL_PATTERNS.some((pattern) => pattern.test(url));
}

/**
 * Check if a response returned HTML (e.g. SPA fallback for a missing JS/CSS chunk)
 */
function isHtmlResponse(response) {
  if (!response || !response.headers) return false;
  const ct = (response.headers.get('content-type') || '').toLowerCase();
  return ct.includes('text/html');
}

/**
 * Trim cache to maintain size boundaries (LRU purge)
 */
async function trimCache(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      await cache.delete(keys[0]);
      await trimCache(cacheName, maxItems);
    }
  } catch (err) {
    // console.warn('[PWA SW] Cache trim error:', err);
  }
}

// -----------------------------------------------------------------------------
// LIFECYCLE: INSTALL
// -----------------------------------------------------------------------------
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      // console.log('[PWA SW] Installing Shree Mahaveer Collections Service Worker version:', VERSION);
      const cache = await caches.open(CACHE_STATIC);
      try {
        await cache.addAll(PRECACHE_ASSETS);
      } catch (err) {
        // console.warn('[PWA SW] Precache partial error (ignored for non-critical assets):', err);
      }
      return self.skipWaiting();
    })()
  );
});

// -----------------------------------------------------------------------------
// LIFECYCLE: ACTIVATE (CACHE ROTATION & CLEANUP)
// -----------------------------------------------------------------------------
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // console.log('[PWA SW] Activating Shree Mahaveer Collections Service Worker...');
      const allowedCaches = [CACHE_STATIC, CACHE_IMAGES, CACHE_PAGES];
      const cacheKeys = await caches.keys();

      await Promise.all(
        cacheKeys.map((key) => {
          if (!allowedCaches.includes(key)) {
            // console.log('[PWA SW] Deleting obsolete cache bucket:', key);
            return caches.delete(key);
          }
          return null;
        })
      );

      // Take immediate control of all open clients
      await self.clients.claim();
      // console.log('[PWA SW] Clients claimed and active.');
    })()
  );
});

// -----------------------------------------------------------------------------
// RUNTIME FETCH DISPATCHER
// -----------------------------------------------------------------------------
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. Strict Security Rule: Never touch non-GET requests (POST, PUT, DELETE, etc.)
  if (request.method !== 'GET') {
    return;
  }

  // 2. Skip Vite dev module/HMR requests and external APIs (except Google Fonts)
  if (DEV_MODULE_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    return;
  }

  const isGoogleFont =
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com');

  if (url.origin !== self.location.origin && !isGoogleFont) {
    return;
  }

  // 3. Strict Security Rule: Never cache payment, checkout, or auth endpoints
  if (isSensitiveRequest(url.pathname) || isSensitiveRequest(url.href)) {
    return;
  }

  // 4. Navigation Requests (HTML Pages): Network-First (bypass HTTP cache) with Offline Fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request, { cache: 'no-cache' });
          if (networkResponse && networkResponse.status === 200 && isHtmlResponse(networkResponse)) {
            const cache = await caches.open(CACHE_PAGES);
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch (err) {
          // console.log('[PWA SW] Navigation offline, checking cache for:', request.url);
          const cachedPage = await caches.match(request);
          if (cachedPage) {
            return cachedPage;
          }

          const cachedIndex =
            (await caches.match('/')) || (await caches.match('/index.html'));
          if (cachedIndex) {
            return cachedIndex;
          }

          const offlineFallback = await caches.match('/offline.html');
          if (offlineFallback) {
            return offlineFallback;
          }

          return new Response('Network offline', { status: 503, statusText: 'Service Unavailable' });
        }
      })()
    );
    return;
  }

  // 5. Product, Banner and Brand Images
  const isImageRequest =
    request.destination === 'image' ||
    /\.(png|jpg|jpeg|webp|svg|gif|avif|ico)$/i.test(url.pathname);

  if (isImageRequest) {
    event.respondWith(
      (async () => {
        const cachedImage = await caches.match(request);
        const fetchPromise = fetch(request)
          .then(async (networkResponse) => {
            if (networkResponse && networkResponse.status === 200 && !isHtmlResponse(networkResponse)) {
              const cache = await caches.open(CACHE_IMAGES);
              await cache.put(request, networkResponse.clone());
              trimCache(CACHE_IMAGES, MAX_IMAGE_ENTRIES);
            }
            return networkResponse;
          })
          .catch(() => null);

        return cachedImage || fetchPromise;
      })()
    );
    return;
  }

  // 6. Static Assets (Vite CSS, JS/Wasm bundles, Web Fonts)
  const isScriptOrStyleAsset =
    url.pathname.startsWith('/assets/') ||
    /\.(js|mjs|jsx|ts|tsx|css|wasm)$/i.test(url.pathname);

  const isFontAsset =
    isGoogleFont || /\.(woff2?|ttf|eot)$/i.test(url.pathname);

  if (isScriptOrStyleAsset || isFontAsset) {
    event.respondWith(
      (async () => {
        const cachedAsset = await caches.match(request);

        // Guard against poisoned cache entries (HTML served for a JS/CSS asset)
        if (cachedAsset && (!isScriptOrStyleAsset || !isHtmlResponse(cachedAsset))) {
          return cachedAsset;
        }

        if (cachedAsset && isScriptOrStyleAsset && isHtmlResponse(cachedAsset)) {
          const cache = await caches.open(CACHE_STATIC);
          await cache.delete(request);
        }

        try {
          const networkResponse = await fetch(request);
          // Never cache HTML fallback responses under script/style URLs
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            !(isScriptOrStyleAsset && isHtmlResponse(networkResponse))
          ) {
            const cache = await caches.open(CACHE_STATIC);
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch (err) {
          return new Response('', { status: 408, statusText: 'Asset Fetch Failed' });
        }
      })()
    );
    return;
  }
});

// -----------------------------------------------------------------------------
// WORKER MESSAGE BUS (SKIP_WAITING & CACHE_CLEAR)
// -----------------------------------------------------------------------------
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    // console.log('[PWA SW] Skipping waiting and taking control on demand.');
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAR_OLD_CACHES') {
    caches.keys().then((keys) => {
      keys.forEach((key) => {
        if (!key.startsWith(VERSION)) {
          caches.delete(key);
        }
      });
    });
  }
});
