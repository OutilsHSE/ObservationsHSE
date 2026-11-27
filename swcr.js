/* CR HSE — CDES · Service worker
 * Rend l'appli installable (« Installer l'application » dans Chrome)
 * et utilisable hors connexion (réseau d'abord, cache en secours). */
const CACHE = 'crhse-v4';   // 27/11/2026 : ne supprime plus que ses propres anciennes copies (préfixe crhse-), plus celles des autres outils

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(cles => Promise.all(cles.filter(c => c.startsWith('crhse-') && c !== CACHE).map(c => caches.delete(c))))   // l'ancienne page gardée hors ligne contenait l'adresse du serveur
    .then(() => clients.claim())
));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return; // l'envoi PA / l'IA (POST) passent en direct
  e.respondWith(
    fetch(req)
      .then(res => {
        // on ne met en cache que les vraies réponses du site (jamais une page de
        // portail wifi ni une redirection, qui « empoisonneraient » le hors-ligne)
        if (res.ok && res.type === 'basic' && !res.redirected && req.url.startsWith(self.location.origin)) {
          const copie = res.clone();
          caches.open(CACHE).then(c => c.put(req, copie));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
