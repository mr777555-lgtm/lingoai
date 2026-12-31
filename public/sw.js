/* LingoAI service worker — offline app shell (stale-while-revalidate). All paths are relative so the app works from any folder/host. */
const CACHE = 'lingoai-v1.2.0';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './icons/icon.svg', './icons/favicon.ico', './icons/favicon-32.png', './icons/icon-192.png', './icons/icon-512.png',
  './data/placement.js', './data/curriculum-a1.js', './data/curriculum-a2.js', './data/curriculum-b1.js',
  './data/curriculum-b2.js', './data/curriculum-c1.js', './data/dialogues.js', './data/stories.js', './data/exams.js',
  './js/util.js', './js/store.js', './js/speech.js', './js/engine.js', './js/ai.js',
  './js/views-learn.js', './js/views-ai.js', './js/views-more.js', './js/views-extra.js', './js/app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/api/state') || url.pathname.endsWith('/api/ai/chat') || url.pathname.includes('/api/')) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then((cached) => {
      if (cached) return cached;
      const fromNetwork = fetch(e.request).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match('./index.html'));
      return fromNetwork;
    })
  );
});
