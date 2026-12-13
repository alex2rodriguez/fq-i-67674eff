// Offline cache for the formulation app. The version changes whenever a file changes.
const CACHE = 'formulacio-685f04d1d8';
const FILES = [
 "./",
 "fonts/AtkinsonHyperlegible-400-latin-ext.woff2",
 "fonts/AtkinsonHyperlegible-400-latin.woff2",
 "fonts/AtkinsonHyperlegible-700-latin-ext.woff2",
 "fonts/AtkinsonHyperlegible-700-latin.woff2",
 "fonts/Kalam-400-latin-ext.woff2",
 "fonts/Kalam-400-latin.woff2",
 "fonts/Kalam-700-latin-ext.woff2",
 "fonts/Kalam-700-latin.woff2",
 "fonts/fonts.css",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "index.html",
 "manifest.webmanifest"
];
// Online: the page always comes from the network (newest version). Offline: the saved copy.
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) {
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).then(function (res) {
        if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', copy); }); }
        return res;
      }).catch(function () { return caches.match('index.html'); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).catch(function () {
        if (e.request.mode === 'navigate') return caches.match('index.html');
      });
    })
  );
});
