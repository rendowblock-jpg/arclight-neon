const CACHE_NAME = 'arclight-neon-2a62f1af690d';
const integrity = {"./assets/jwst-nebula-P7UIHVVS.webp":"sha256-F5jLxKEej5rvvo4Umvka8cVqS8EQVYG2OLvEhLvYhJA=","./assets/clouds-7LASLJXR.webp":"sha256-71XJBknUebKvoIkLI1GApeuOV+sDYUHcfeWUzSkHU/s=","./assets/2k_earth_daymap-BYTGAHMX.jpg":"sha256-dn7h3G6zgCaZv8z28mSID4rNC4DeMZHNJJhP4nmwe3w=","./assets/lights-FSGFKXAT.webp":"sha256-JkSrZwKGoQvQO1FnlRgx1kB4q2vdtt7cQygnkfILoKM=","./assets/2k_moon-6O7VU7H7.jpg":"sha256-J2S6ZTXqBIGgYoRu4DPMepCdrgWzGo/RPz6Y86f9kr0=","./assets/2k_saturn-MMFADFJQ.jpg":"sha256-VKkAypv3q2LnD4YoUnWavfNC5tZDapWi/p69trzTu6w=","./assets/2k_mars-OZMHJKM7.jpg":"sha256-LRh/PnepjqqM6l9MxyL2M8Ei7xcLnpSs5rX7bLw/jgE=","./assets/station-hull-albedo-PERLTHZL.webp":"sha256-SpphPsPVum0E3Q44TTFbPcbnx8ORWULbli/l7ncN21I=","./assets/station-hull-nrm-7EHBLL7Y.webp":"sha256-NkWNWNIb5xAVeSpvBR9njMUrgfs4gn7aDC3GoxnDOF8=","./assets/asteroid-rock-albedo-7P3WMSNQ.webp":"sha256-EMOQk0xZPKBuZCqdwtzxpUaVufpV/qu8Lm9fL+v80Ok=","./assets/asteroid-rock-nrm-KNZGEQIK.webp":"sha256-Uq9CiV+LiRQJS9UcX37FUsQQsXnwgbRFOgxymgBGM20=","./assets/nacre-regolith-albedo-ICFY5JYH.webp":"sha256-oMMTS8QV6Z+wyLb03qhyPXmuIfdGlqUzEjMFKVfU7us=","./assets/nacre-regolith-nrm-CYGTABL4.webp":"sha256-NLYxbnj53qb8kh/pB9Na0UVjIznYnk6chOjq70hrrAI=","./assets/ship-skin-albedo-ZT2KKUVO.webp":"sha256-E+nJ9RFvoesP5MsflXabBN8mhWnXPomy2vMEhIOt9bE=","./assets/ship-skin-nrm-R5XDWH45.webp":"sha256-ZePRkaP9i/53PtnfYgD3GVgmxJm761kJcAAYJ4vfwD8=","./assets/landing-pad-albedo-OMFVCKE3.webp":"sha256-FS8A8eWLhAj+tXLpB0QP4ZcHVp+NwfuaSL6fRD30kbw=","./assets/landing-pad-nrm-ZYGFRVYI.webp":"sha256-0ihzMY0zUinfZc2dXfoTQwJWsa0TSTmeBicU3/xg2/E=","./assets/arclight-mk4-07-A7TYL5GK.glb":"sha256-HLXa/owqpy+6odomRjdOBc9O+fIUe8pYve6H6pnE0Ck=","./assets/gcoin-vault-beacon-EKJA4CEF.glb":"sha256-E7PVCGZNBTpUokq+ZEuP5TdX+GuFiA/VaOYRoyTQ+L8=","./assets/gcoin-medallion-I3J437WT.glb":"sha256-/n2naZFOfZGgeJAdf5OgVs86o0xfRVFt2pIdT7KTJ14=","./assets/online-ZZJR6WEN.mp3":"sha256-hcpunAjN/ULdbuYKFj7fNpD6ZvZlsIgPvr3OHZABSbg=","./assets/engage-HRZTGQQJ.mp3":"sha256-Ycqt/cnJLIypiQHgbxvJgqjBuD+xJYjV0MW4xmMjOeo=","./assets/disengage-2EOK3MFD.mp3":"sha256-6jpgilJs1WOwsQW5H0RcdR6XAeE1DHHAjtBpkYxYjf4=","./assets/approach-NUDEVLLK.mp3":"sha256-V4lqKiuZZOeuIs29hn873gvfbQkAhpwlNJeK+ghZWqo=","./assets/jump-THLSYKL6.mp3":"sha256-Fy8YinddEZTuLJ667/+eagBInBq0cd1WhMpDZCTKsTw=","./assets/arrive-kepler-ZVZVP7J4.mp3":"sha256-zh3C4jFUag80Yv0fa5KGexOU3h/b1xlJzNtn/uwZtzo=","./assets/arrive-vesper-U2UQX64D.mp3":"sha256-WeWaUXlrgl9PDtAaOr5E1C62brF7Qj3SoqGpm+jBG3w=","./assets/arrive-umbra-EZ7JEIRI.mp3":"sha256-DulkIv1D8oCI6NZ8UTCF8rfPKOX7QdWSelDKBbUsGYw=","./assets/arrive-CUT3QDOM.mp3":"sha256-7u1wEuuDvoaaM5zEzx9XuT2GyHoe5HSOKzekYhP70DI=","./assets/brake-IGIK2C6X.mp3":"sha256-gYfTcqWgsRWH7EgjKsIUHNKgfONqXQnEreIFgj8A1OE=","./assets/boost-on-2LC3NAPE.mp3":"sha256-QSxQNZm0WWFlGFEwZljpsuLzm5JxVu+LDWYo6iLZPx0=","./assets/boost-empty-EF37L7PY.mp3":"sha256-QHWOnnLi63WZh++Qx05Iky5GoLvHJ0Q2/1JWypXxh4o=","./assets/assist-off-TY5QJYX3.mp3":"sha256-WqL78CQQIaam2n7woIxpYujycfVXO46freCJFYzbPEE=","./assets/assist-on-3XAIOTIA.mp3":"sha256-UKd9N2FtijmKEujCYp5rFR0abcfGA/Ad+uHedywkVV4=","./assets/gear-down-SIHTP4YW.mp3":"sha256-DYVYIa2q1voYdWz3x/2TQ5sq31E5gSQhxBSB/q6ew8c=","./assets/gear-up-67U5OGRB.mp3":"sha256-e+IUWsLIlPj4v5CTLfeCjnv9SnkgN2QPj56jmpJTPaQ=","./assets/clearance-CVR5A7VN.mp3":"sha256-W4P8r01i9GIcGHDrSz+6EW/viHLTb9beqNAPvAs+V9Y=","./assets/dock-UXTYUCVV.mp3":"sha256-D7/7wCSD3tLXwr/IX8samSHGTZ5VWFZIkUzPnNglJs8=","./assets/undock-CTL7S556.mp3":"sha256-IVALdP+pxoMqQqUK+baaTUQ17Spc2h1ARybnWdjzBpM=","./assets/touchdown-2X7WJRG7.mp3":"sha256-RRT5lZBYHyA25iZXO3sb1aOudzaO4OTCiIxlKIz9OqE=","./assets/alert-JXSDVALN.mp3":"sha256-0UYto3wQZlgc9RU1ISW89AQntC4+i7TGF6T30as2PQ0=","./assets/atmo-FKXPGLK7.mp3":"sha256-1UnGrEoAGQOp/bOZh8Qmrox3ztIn7t2dBNVgXtGO8HY=","./assets/echo-lock-ITDXVJPK.mp3":"sha256-Uqj10AhMharYq0xf/ejB1i6rM7V4bWeNNSSvDibF5bY=","./assets/echo-fix-XZOFKW5E.mp3":"sha256-NleY2qYOZgy2wUnHA6dxSyj+Wgt7d/d0MttX+efTekg=","./main-SRV5OWBH.js":"sha256-qvpj0/vIahYRd5nwprRDNxFw1XONM4afIZkwtupAPrQ=","./assets/orbitron-latin-700-normal-KZ2AIJN3.woff2":"sha256-7mrMWtU0kBj5ynH6uBGBRBYOEQg4kxh0FQoaw/l9s40=","./assets/space-grotesk-latin-500-normal-GESQWJQV.woff2":"sha256-GxqBMdnt+XXZ3s7oHi8r9QSBL3pPSY5VAPKKYT4i5kw=","./assets/space-grotesk-latin-700-normal-I3MXRIUZ.woff2":"sha256-NfiuxWz9XL/bA8xoczpUoLBbs2F//NX9MyutwLBFylU=","./assets/ibm-plex-mono-latin-500-normal-UN3XO7U5.woff2":"sha256-bmGDRDNcxDb/0l3rpPTLWmDKbDpIMuZ/I2ykOSL3Tuo=","./ui-AEA6ZA4T.css":"sha256-dniAEk3XrQmSE6sSjv0nG9p/yZv9OcGvX8wHf5OwFGs=","./index.html":"sha256-dSQiVHy0v9kTvDj78g2OinQGmjVcXYOHEN0qfw7kbJQ="};
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const batch = Object.entries(integrity).map(([path, hash]) =>
      new Request(new URL(path, self.registration.scope), {cache: 'reload', integrity: hash}));
    batch.push(new Request(new URL('./pack-manifest.json', self.registration.scope), {cache:'reload'}));
    await cache.addAll(batch);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const old = (await caches.keys()).filter(k => k.startsWith('arclight-neon-') && k !== CACHE_NAME);
    // Keep the preceding pack while a tab may still request its hashed assets.
    await Promise.all(old.slice(0, -1).map(k => caches.delete(k)));
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const index = new URL('index.html', self.registration.scope);
    const home = url.pathname === new URL(self.registration.scope).pathname || url.pathname === index.pathname;
    if (home) {
      try {
        const fresh = await fetch(req, { cache: 'no-cache' });
        if (fresh && fresh.ok) return fresh;
      } catch {}
      const hit = await cache.match(index.href);
      if (hit) return hit;
      return fetch(req);
    }
    const hit = await cache.match(req);
    if (hit) return hit;
    if (!home && /-[A-Z0-9]{8}[.]/.test(url.pathname)) {
      const previous = await caches.match(req);
      if (previous) return previous;
    }
    return fetch(req);
  })());
});
