// كيخلي الأبليكاسيون تحل حتى بلا كونيكسيون
const CACHE = 'cod-v7';
const LIBS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './icon.png', './manifest.json'])));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cod-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const keep = res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(r, c))); } return res; };
  if (u.origin === location.origin) {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(keep).catch(async () => (await caches.match(r)) || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
  } else if (LIBS.includes(u.hostname)) {
    e.respondWith(caches.match(r).then(h => h || fetch(r).then(keep)));
  }
});
