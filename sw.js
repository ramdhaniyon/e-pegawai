/* Hanya aset statis yang di-cache. Data dan API tidak pernah disimpan. Naikkan VERSI setiap rilis. */
var VERSI = 'ep-1.0.0';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== VERSI; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
/* jaringan dulu, cache sebagai cadangan: pembaruan dan config.js langsung berlaku */
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var s = r.clone(); caches.open(VERSI).then(function (c) { c.put(e.request, s); }); } return r; }).catch(function () { return caches.match(e.request); }));
});
