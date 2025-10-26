const CACHE_NAME = 'gamehub-shell-v1';
const ASSETS = [
  './index.html',
  './Store.html',
  './Home.html',
  './Store.css',
  './Store.js',
  './profile.html',
  './icons/icon-192.svg',
  './icons/icon-512.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  // cache-first for navigation and same-origin requests
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(resp => {
      // cache fetched responses for future
      if (event.request.method === 'GET' && resp && resp.ok) {
        const respClone = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, respClone));
      }
      return resp;
    }).catch(()=>{
      // fallback: try to return cached index.html for navigation
      if (event.request.mode === 'navigate') return caches.match('./index.html');
    }))
  );
});
