// Service worker: gör att appen fungerar offline.
// Hämtar alltid senaste versionen när det finns internet (så nya ord dyker upp),
// annars används den sparade versionen.

const CACHE = "glosor-v1";
const FILER = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./ord.js",
  "./manifest.json",
  "./apple-touch-icon.png",
  "./ikon-192.png",
  "./ikon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILER)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((nycklar) => Promise.all(nycklar.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function medTimeout(promise, ms) {
  return Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;

  e.respondWith(
    medTimeout(fetch(req.url, { cache: "no-cache" }), 4000)
      .then((svar) => {
        if (svar.ok) {
          const kopia = svar.clone();
          caches.open(CACHE).then((c) => c.put(req, kopia));
        }
        return svar;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((svar) => svar || caches.match("./index.html"))
      )
  );
});
