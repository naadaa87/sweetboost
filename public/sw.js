// 당충전 오프라인 지원 — 빌드 때 자동으로 만들어집니다.
const CACHE = 'sweet-myac0h0x';
const PRE = ["/","/menu","/rank","/play","/offline","/css/base.css?v=myac0h0x","/css/pan.css?v=myac0h0x","/css/pan2.css?v=myac0h0x","/css/sweet.css?v=myac0h0x","/js/site.js?v=myac0h0x","/css/coral.css?v=myac0h0x","/css/coral-catalog.css?v=myac0h0x","/css/coral-interact.css?v=myac0h0x","/img/coral/mark.svg","/img/coral/cover0.webp","/img/coral/pretendard.woff2"];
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
