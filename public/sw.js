const CACHE_NAME = "openlaw-pwa-v2";
const IS_LOCALHOST =
  self.location.hostname === "localhost" || self.location.hostname === "127.0.0.1";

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
  if (!IS_LOCALHOST) {
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) =>
        cache.addAll(STATIC_ASSETS).catch(() => {})
      )
    );
  }
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || IS_LOCALHOST) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({
              error: "You appear to be offline. Connect to the internet for live AI or forum features.",
            }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          )
      )
    );
    return;
  }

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