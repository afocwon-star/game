/* NEVERENDING QROOM — offline app shell. Bump VERSION on every release (tools/build.py does it). */
var VERSION = 'qroom-1.0.3';
var SHELL = [
  './', 'index.html', 'guide.html', 'manifest.webmanifest', 'src/styles.css',
  'src/core/engine.js', 'src/i18n.js', 'src/store.js', 'src/audio.js', 'src/scenes.js', 'src/card.js', 'src/app.js',
  'assets/brand/mark.svg', 'assets/icons/favicon.svg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
  'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
  'assets/characters/lumi.jpg', 'assets/characters/chrono.jpg', 'assets/characters/nexi.jpg', 'assets/characters/qubi.jpg',
  'assets/characters/tori.jpg', 'assets/characters/orbi.jpg', 'assets/characters/zero.jpg', 'assets/characters/nova.jpg'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('qroom-') === 0 && k !== VERSION && k !== VERSION + '-fonts'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin === location.origin && /\/(mart|tori|qpet|chrono|orbit|stack)\//.test(url.pathname)) return; // G05, G02, qpet, G03, G04 and Lucky Stack have their own service workers
  if (url.origin === location.origin) {
    // cache-first for the shell; navigations fall back to index.html offline
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
        return res;
      }).catch(function () { return req.mode === 'navigate' ? caches.match('index.html') : Response.error(); });
    }));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    // stale-while-revalidate for web fonts; the game still works with system fonts offline
    e.respondWith(caches.open(VERSION + '-fonts').then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
  }
});
