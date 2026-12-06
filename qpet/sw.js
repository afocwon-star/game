/* QUANTUM PET RESCUE — offline app shell. tools/build.py stamps VERSION on every release. */
var VERSION = 'qpet-1.0.0';
var SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'src/styles.css',
  'src/data.js', 'src/puzzle.js', 'src/shooter.js', 'src/game.js', 'src/store.js', 'src/i18n.js', 'src/art.js', 'src/audio.js', 'src/app.js',
  'assets/qroom/lumi.jpg', 'assets/qroom/tori.jpg', 'assets/qroom/orbi.jpg', 'assets/qroom/zero.jpg',
  'assets/qroom/nexi.jpg', 'assets/qroom/chrono.jpg', 'assets/qroom/nova.jpg', 'assets/qroom/qubi.jpg',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('qpet-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.indexOf(new URL('./', self.registration.scope).pathname) !== 0) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return req.mode === 'navigate' ? caches.match('index.html') : Response.error(); });
  }));
});
