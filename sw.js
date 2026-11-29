const CACHE_NAME = 'sgroup-acao-static-v1';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await self.skipWaiting();
    // Keep install resilient if a cached resource fails.
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(['./','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png']);
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => { await self.clients.claim(); })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    try { return await fetch(request); }
    catch (err) {
      const cached = await caches.match(request);
      if (cached) return cached;
      throw err;
    }
  })());
});
self.addEventListener('push', event => {
  let data = {title:'SGroup Nacional',body:'Nova atualização da Equipe de Ação.'};
  try { if (event.data) data = event.data.json(); } catch(e) { if (event.data) data.body=event.data.text(); }
  event.waitUntil(self.registration.showNotification(data.title || 'SGroup Nacional', {
    body:data.body || '', tag:data.tag || 'sgroup-push', renotify:true,
    requireInteraction:true, data:{url:data.url || './'}
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{
    if(clients.length) return clients[0].focus();
    return self.clients.openWindow('./');
  }));
});
