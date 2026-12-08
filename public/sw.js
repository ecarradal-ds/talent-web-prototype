// Service worker del prototipo: red primero, caché como respaldo.
// Estando en línea siempre se ve la versión nueva; sin señal, la última que se abrió.
const CACHE = 'talento-v1'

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
  if (new URL(req.url).origin !== self.location.origin) return

  event.respondWith(
    fetch(req)
      .then(res => {
        const copia = res.clone()
        caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {})
        return res
      })
      .catch(() => caches.match(req).then(r => r || caches.match('/'))),
  )
})
