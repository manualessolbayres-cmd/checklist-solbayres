// Service worker — SIM Solbayres
// Estrategia: red primero (siempre la versión más nueva), caché como respaldo si no hay señal.
// Las llamadas al Apps Script NUNCA se cachean.
const VERSION = 'ck-v36';
const SHELL = ['index.html', 'login.html', 'checklist.html', 'dashboard.html', 'novedades.html', 'estadisticas.html', 'config.html', 'cargados.html', 'controles.html', 'ordenes.html', 'ot.html', 'historial.html', 'servicios.html', 'noautorizado.html', 'common.js', 'planillas.js', 'styles.css', 'impresion.css', 'manifest.json', 'icon.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Apps Script, fuentes, etc. van directo
  e.respondWith(
    fetch(req).then(function (res) {
      if (res.ok) { const copia = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copia); }); }
      return res;
    }).catch(function () { return caches.match(req); })
  );
});
