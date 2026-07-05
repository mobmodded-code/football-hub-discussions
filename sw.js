const CACHE_NAME = 'football-hub-v5';
const PRECACHE_URLS = [
  './index.html', './nav.css', './theme.js', './search.js', './manifest.json', './giscus.js', './ball-outline.svg',
  './quiz/index.html', './quiz/styles.css', './quiz/app.js', './quiz/topics.js',
  './tables/index.html', './tables/styles.css', './tables/app.js', './tables/leagues-data.js',
  './worldcup/index.html', './worldcup/styles.css', './worldcup/app.js', './worldcup/data.js',
  './transfers/index.html', './transfers/styles.css', './transfers/app.js', './transfers/data.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
