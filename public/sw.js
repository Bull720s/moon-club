/* Service worker de Moon Club (app Vite). Cachea el shell y los assets; las rutas SPA caen a /index.html.
 * Caché "moon-v3": se subió la versión junto con la corrección del rewrite SPA
 * en vercel.json (se quitó "cleanUrls": true, que impedía que el destino
 * /index.html coincidiera y hacía que /app y /login dieran 404), para que los
 * navegadores descarten cualquier caché anterior. */
const C = "moon-v3";
const SHELL = ["/", "/index.html", "/manifest.webmanifest", "/icon.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(() => caches.match("/index.html")));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)).catch(() => {}); }
    return res;
  }).catch(() => hit)));
});
