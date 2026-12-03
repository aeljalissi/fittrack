// Service worker FitTrack : met l'app en cache pour qu'elle marche sans réseau (salle sans 4G).
// Change VERSION à chaque mise à jour de tes fichiers pour forcer le rechargement du cache.
const VERSION = 'fittrack-v3';
const FILES = [
  './', './index.html', './app.css', './chart.umd.js', './manifest.webmanifest',
  './manrope-400.woff2', './manrope-500.woff2', './manrope-600.woff2', './manrope-700.woff2', './manrope-800.woff2',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Réseau d'abord (pour récupérer tes mises à jour), cache si hors ligne
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(VERSION).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
