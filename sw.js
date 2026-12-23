// CHIBI管理画面 Service Worker
// 目的はPWAインストール条件を満たすことと、画面ファイルのキャッシュ。
// データ（GAS窓口への通信）はキャッシュしない。常に最新を取りに行く。
var CACHE = 'chibi-dash-v1';
var ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  // GAS窓口（別オリジン）は素通し。鍵付きデータをキャッシュに残さない
  if (url.origin !== self.location.origin) return;
  // 画面ファイルはネットワーク優先、失敗したらキャッシュ
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match(e.request); })
  );
});
