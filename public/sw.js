// Keeps the site working without a connection. The photo model keeps its own files in the browser.
const CACHE = 'smart-recycling-v3'
const PAGES = ['/', '/town', '/map', '/guide', '/play', '/class', '/how-it-works', '/privacy']

async function save(cache, path) {
  const res = await fetch(path)
  if (!res.ok) return
  await cache.put(path, res.clone())
  const html = await res.text()
  const files = [...new Set(html.match(/\/_next\/static\/[^"'\\ )]+/g) ?? [])]
  await Promise.all(files.map(async (f) => (await cache.match(f)) || cache.add(f).catch(() => {})))
}

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all([...PAGES.map((p) => save(c, p)), c.add('/bins.webp'), c.add('/items.webp')])))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('smart-recycling-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return
  const fixed = /^\/(_next\/static|ort)\/|\.webp$/.test(url.pathname) // these never change under the same name
  if (!fixed && e.request.mode !== 'navigate') return
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const kept = await cache.match(e.request, { ignoreSearch: true })
      if (fixed && kept) return kept
      try {
        const res = await fetch(e.request)
        if (res.ok && !res.redirected) cache.put(fixed ? e.request : url.pathname, res.clone())
        return res
      } catch (error) {
        if (kept) return kept
        throw error
      }
    })
  )
})
