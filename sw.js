/* Tiny worker for the launcher only: keeps this page openable with no network.
   No manifest is served here, so Chrome offers a plain shortcut, not an install. */
'use strict';
const CACHE = 'quran-launch-v1';
const ASSETS = ['./', './index.html', './icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(ASSETS.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  event.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: 'no-store' });
      if (res && res.ok) {
        const c = await caches.open(CACHE);
        c.put('./index.html', res.clone()).catch(() => {});
        return res;
      }
      throw new Error('bad status');
    } catch (e) {
      const cached = await caches.match('./index.html');
      return cached || new Response('offline', { status: 503 });
    }
  })());
});
