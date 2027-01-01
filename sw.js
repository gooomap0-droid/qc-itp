const CACHE = 'qc-guide-v7';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192-v2.png', './icon-512-v2.png', './icon-maskable-512-v2.png', './apple-touch-icon-v2.png', './favicon-32-v2.png', './icon.svg', './app.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (!/^https?:/i.test(e.request.url)) return;  // never cache blob:/data: (the private copy)
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put('./index.html', c)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  if (/\.html?(\?|$)/i.test(new URL(e.request.url).pathname)) {  // the app shell: always fresh, cache only as offline fallback
    e.respondWith(fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put('./app.html', c)); return res; }).catch(() => caches.match('./app.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
