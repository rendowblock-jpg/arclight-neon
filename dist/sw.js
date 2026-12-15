const CACHE_NAME = 'arclight-neon-5966063b0d32';
const PRECACHE = ["./","./index.html","./assets/2k_earth_daymap-BYTGAHMX.jpg","./assets/2k_mars-OZMHJKM7.jpg","./assets/2k_moon-6O7VU7H7.jpg","./assets/2k_saturn-MMFADFJQ.jpg","./assets/clouds-7LASLJXR.webp","./assets/dust-TU5JHZ3J.webp","./assets/ibm-plex-mono-latin-500-normal-UN3XO7U5.woff2","./assets/lights-FSGFKXAT.webp","./assets/orbitron-latin-700-normal-KZ2AIJN3.woff2","./assets/space-grotesk-latin-500-normal-GESQWJQV.woff2","./assets/space-grotesk-latin-700-normal-I3MXRIUZ.woff2","./main-XYEY656Y.js","./ui-O5WWULN3.css","./pack-manifest.json"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('arclight-neon-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(res => {
      if (res && res.ok && new URL(event.request.url).origin === self.location.origin) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(event.request, copy)).catch(() => {});
      }
      return res;
    }))
  );
});
