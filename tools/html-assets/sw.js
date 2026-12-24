/* 자동 복사: tools/html-assets/sw.js → html/sw.js. html/ 쪽을 직접 고치지 마세요. */
// 같은 출처의 GET 요청을 "캐시 먼저, 뒤에서 새로 받아 갱신"(stale-while-revalidate)으로 처리한다.
// 한 번 열어 본 페이지는 오프라인에서도 열리고, 다시 빌드한 내용은 그다음 방문에 반영된다.
var CACHE = 'ethica-v1';
var CORE = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
