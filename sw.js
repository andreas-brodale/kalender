// Hält die App auf dem Handy bereit, damit sie auch ohne Internet startet.
const LAGER = 'mein-kalender-1';
const DATEIEN = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maske.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('mein-kalender-') && k !== LAGER).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const schrift = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  // Die Termine von Google laufen hier nie durch.
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !schrift)) return;
  e.respondWith(caches.open(LAGER).then(async c => {
    const da = await c.match(e.request, {ignoreSearch: !schrift});
    const netz = fetch(e.request).then(a => { if (a.ok) c.put(e.request, a.clone()); return a; });
    if (da) { e.waitUntil(netz.catch(() => {})); return da; }
    return netz;
  }));
});
