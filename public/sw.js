// Service worker del prototipo: red primero, caché como respaldo.
// Estando en línea siempre se ve la versión nueva; sin señal, la última que se abrió.
const CACHE = 'talento-v2'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(c => c !== CACHE).map(c => caches.delete(c))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // La API (/api/*) nunca se guarda en caché: los datos siempre vienen de la base.
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  event.respondWith(
    fetch(req)
      .then(res => {
        if (!res.ok) return res
        const copia = res.clone()
        caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {})
        return res
      })
      .catch(() => caches.match(req).then(r => r || caches.match('/'))),
  )
})
