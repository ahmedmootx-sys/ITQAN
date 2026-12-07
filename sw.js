const C='itqan-v30';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-180.png'];
const AUDIO_RE=/\.(mp3|wav|opus|ogg|m4a|aac)(\?|$)/i;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  if(u.origin!==self.location.origin) return;
  if(u.pathname.endsWith('.apk') || AUDIO_RE.test(u.pathname)) return;
  e.respondWith(
    caches.open(C).then(cache => cache.match(r).then(cached => {
      const net = fetch(r).then(res => {
        if (res && res.ok) cache.put(r, res.clone());
        return res;
      }).catch(err => {
        if (cached) return cached;
        if (r.mode === 'navigate') return cache.match('./index.html') || caches.match('./index.html');
        throw err;
      });
      if (cached) { e.waitUntil(net.catch(() => { })); return cached; }
      return net;
    }))
  );
});

  self.addEventListener('notificationclick', e => {
    e.notification.close();
    e.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
        for (const client of clientList) {
          if (client.url && 'focus' in client) return client.focus();
        }
        if (clients.openWindow) return clients.openWindow('./index.html');
      })
    );
  });
