// Service worker de Tsena Market (PWA).
// - Pages : toujours depuis le réseau (données à jour, pages privées jamais mises en cache) ;
//   hors connexion, page « Vous êtes hors ligne ».
// - Code, styles, photos et polices : laissés au cache du navigateur (durées fixées par server.cjs), plus rapide
//   que de faire passer chaque fichier par ce script.
const VERSION = 'v5';
const STATIC = `tsena-static-${VERSION}`;
const OFFLINE = '/offline.html';
const PRECACHE = [OFFLINE, '/favicon.svg', '/icons/icon-192.png?v=2'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(STATIC)
      .then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /^(tsena|sunu)-/.test(k) && k !== STATIC).map((k) => caches.delete(k))))
      // La page est demandée pendant que ce script démarre, pas après
      .then(() => self.registration.navigationPreload?.enable())
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        return (await e.preloadResponse) || (await fetch(req));
      } catch {
        return caches.match(OFFLINE);
      }
    })());
    return;
  }

  // Images de la page hors connexion
  const url = new URL(req.url);
  if (url.origin === self.location.origin && PRECACHE.includes(url.pathname + url.search)) {
    e.respondWith(fetch(req).catch(() => caches.match(req)));
  }
});
