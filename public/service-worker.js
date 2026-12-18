const APP_CACHE = "worldly-app-shell-v6-16-0"; // Bump this cache version with every published app release.
const PACK_CACHE = "worldly-vocabulary-packs-v1";
const CORE_URLS = ["/", "/site.webmanifest", "/worldly-icon.png", "/worldly-icon-192.png"];
const IS_LOCAL_DEV = self.location.hostname === "localhost" || self.location.hostname === "127.0.0.1";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    await Promise.all(CORE_URLS.map(async (url) => {
      try { await cache.add(url); } catch (_) { /* optional core asset */ }
    }));
    // Stay in the waiting state until the learner taps "Update now" in Wordly.
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith("worldly-") && ![APP_CACHE, PACK_CACHE].includes(key))
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
    return;
  }
  if (event.data?.type !== "CACHE_APP_SHELL") return;
  const urls = Array.isArray(event.data.urls) ? event.data.urls.filter((url) => typeof url === "string" && url.startsWith("/")) : [];
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    for (const url of [...new Set(urls)]) {
      try { await cache.add(url); } catch (_) { /* a missed chunk can be fetched next time online */ }
    }
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Vite development modules must always come from the live dev server.
  // Cache-first handling here would hide freshly edited TSX and CSS files.
  if (IS_LOCAL_DEV && (
    url.pathname.startsWith("/src/") ||
    url.pathname.startsWith("/@vite/") ||
    url.pathname.startsWith("/@id/") ||
    url.pathname.startsWith("/@fs/") ||
    url.pathname.startsWith("/@react-refresh")
  )) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  if (url.pathname.startsWith("/__worldly_packs__/")) {
    event.respondWith((async () => {
      const pack = await caches.open(PACK_CACHE);
      return (await pack.match(request)) || new Response("Offline vocabulary pack not found.", { status: 404 });
    })());
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put("/", response.clone());
        return response;
      } catch (_) {
        return (await cache.match("/")) || new Response("Wordly is not available offline yet. Open it once while connected, then try again.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })());
    return;
  }

  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/src/") || url.pathname.startsWith("/@vite/") || url.pathname.startsWith("/@react-refresh") || /\.(?:css|js|tsx?|png|svg|woff2?)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch (_) {
        return new Response("", { status: 503, statusText: "Offline asset unavailable" });
      }
    })());
  }
});
