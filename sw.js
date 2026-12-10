/* ============================================================================
 * AMK Field Report — Offline-First PWA Service Worker (v3)
 * - Network-First for HTML/JS/CSS/Manifest (instant updates when online, 100% works offline!)
 * - Cache-First for heavy immutable vendor jsPDF libraries & app icons.
 * ============================================================================ */

const CACHE_NAME = "amk-field-report-pwa-v8";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./vendor/jspdf.umd.min.js",
  "./vendor/jspdf.plugin.autotable.min.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }

  // Immutable vendor libs & icons: Cache-First for instant speed
  const isImmutable =
    url.pathname.includes("/vendor/") || url.pathname.includes("/icons/");

  if (isImmutable) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // App code (index.html, app.js, styles.css, manifest.json):
  // Network-First so updates apply immediately when online, with instant Offline Cache fallback!
  event.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          const cacheKey = req.mode === "navigate" ? "./index.html" : req;
          caches.open(CACHE_NAME).then((c) => c.put(cacheKey, copy));
        }
        return res;
      })
      .catch(() => {
        if (req.mode === "navigate") {
          return caches
            .match("./index.html", { ignoreSearch: true })
            .then((c) => c || caches.match("./", { ignoreSearch: true }));
        }
        return caches.match(req, { ignoreSearch: true });
      })
  );
});
