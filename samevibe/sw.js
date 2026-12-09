// Service worker: tiene in cache i file dell'app per aprirla anche con rete scarsa.
// Quando pubblichi una nuova versione, aumenta il numero qui sotto.
const CACHE = 'samevibe-v13';
const FILES = [
  './', './index.html', './css/style.css', './manifest.webmanifest', './privacy.html', './termini.html', './css/legal.css',
  './js/app.js', './js/config.js', './js/data.js', './js/swipe.js',
  './js/backend-demo.js', './js/backend-supabase.js', './js/tips.js', './js/moderation.js', './js/i18n.js', './js/strings.js', './js/data.js', './privacy-en.html', './terms-en.html',
  './icons/icon-192.png', './icons/icon-512.png', './js/vendor/supabase.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase e foto: sempre dalla rete
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
