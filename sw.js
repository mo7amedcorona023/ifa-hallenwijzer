const CACHE = "hallenwijzer-55c865d80b";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest",
                "./icon-192.png", "./icon-512.png", "./icon-maskable.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(names.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(hit => {
      if (hit) {
        // Op de achtergrond verversen, zodat een volgende start actueel is.
        event.waitUntil(fetch(event.request)
          .then(fresh => fresh.ok && caches.open(CACHE).then(c => c.put(event.request, fresh.clone())))
          .catch(() => {}));
        return hit;
      }
      return fetch(event.request).catch(() => caches.match("./index.html"));
    })
  );
});
