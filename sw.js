// Opens the test page without internet. Only this page's own files are kept; nothing from Google is touched.
const CACHE = 'masdaco-trial-1';
const FILES = ['./', 'index.html', 'trial.css', 'config.js', 'samples.js', 'locks.js', 'trial.js', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-512.png', 'Vazirmatn-Regular.ttf', 'Vazirmatn-Bold.ttf'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('masdaco-trial-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
