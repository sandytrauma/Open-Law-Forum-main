const CACHE_NAME = "openlaw-pwa-v1";
const STATIC_ASSETS = [
  "/",
  "/constitution_articles",
  "/Central_Acts",
  "/DocAnalyzer",
  "/saved",
  "/manifest.json",
  "/data/central_acts_index.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/reshot-icon-india-YAP234SRF6.svg",
  "/reshot-icon-law-Q7HKRPSXMY.svg",
  "/reshot-icon-constitutional-law-Q6FLU2XMRJ.svg",
  "/reshot-icon-namaste-FNKJ7G32XH.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {
        // Ignore individual asset pre-cache failures in dev
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache dynamic AI/API endpoints
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({
              error: "You appear to be offline. Connect to the internet to use live AI or forum features.",
            }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          )
      )
    );
    return;
  }

  // Cache-first for static JSON datasets, icons, and immutable assets
  if (
    url.pathname.startsWith("/data/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/_next/static/") ||
    /\.(svg|png|jpg|jpeg|webp|woff2?)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  // Network-first with cache fallback for HTML navigation & app pages
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const home = await caches.match("/");
        return (
          home ||
          new Response("Offline — Open Law Forum", {
            status: 503,
            headers: { "Content-Type": "text/plain" },
          })
        );
      })
  );
});
