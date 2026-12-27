// 당충전 오프라인 지원 — 빌드 때 자동으로 만들어집니다.
const CACHE = 'sweet-my6i8u20';
const PRE = ["/","/menu","/rank","/play","/offline","/css/base.css?v=my6i8u20","/css/pan.css?v=my6i8u20","/css/pan2.css?v=my6i8u20","/css/sweet.css?v=my6i8u20","/js/site.js?v=my6i8u20","/css/coral.css?v=my6i8u20","/css/coral-catalog.css?v=my6i8u20","/css/coral-interact.css?v=my6i8u20","/img/coral/mark.svg","/img/coral/cover0.webp","/img/coral/pretendard.woff2"];
const SKIP = /^\/(api|admin|auth|me|login|join|community)(\/|$)/;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || SKIP.test(url.pathname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); if (res.ok) caches.open(CACHE).then((c) => c.put(url.pathname, copy)); return res; }).catch(() => caches.match(url.pathname).then((r) => r || caches.match('/offline'))));
    return;
  }
  if (/^\/(css|js|img)\//.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => { const net = fetch(req).then((res) => { if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())); return res; }).catch(() => hit); return hit || net; }));
  }
});
