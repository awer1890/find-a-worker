const cacheName = 'worker-directory-v1'
const shell = new URL('./', self.location).href
self.addEventListener('install', event => event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([shell, new URL('offline.html', shell).href]))))
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('worker-directory-') && key !== cacheName).map(key => caches.delete(key))))))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(new URL('offline.html', shell).href)))
  } else if (new URL(request.url).pathname.startsWith(new URL('assets/', shell).pathname)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) caches.open(cacheName).then(cache => cache.put(request, response.clone()))
      return response
    })))
  }
})
