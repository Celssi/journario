const CACHE_NAME = 'journario-20261111T092';
const urlsToCache = [
  '/',
  '/blog',
  '/privacy-policy',
  '/terms-of-service',
  '/cookie-policy',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/background.jpg',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      // Cache entries individually so one missing asset never breaks the install.
      Promise.all(urlsToCache.map(url => cache.add(url).catch(() => undefined)))
    )
  );
  // Activate updated service worker immediately
  self.skipWaiting();
});

function cacheResponse(request, response) {
  if (!response || response.status !== 200 || response.type !== 'basic') {
    return;
  }
  const responseToCache = response.clone();
  caches.open(CACHE_NAME).then(cache => {
    cache.put(request, responseToCache);
  });
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Pages: network first so users always get the latest (and correctly localized) HTML,
  // falling back to the cache when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          cacheResponse(request, response);
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match('/')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) {
        return cached;
      }
      return fetch(request).then(response => {
        cacheResponse(request, response);
        return response;
      });
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    Promise.all([
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== CACHE_NAME) {
              return caches.delete(cacheName);
            }
          })
        );
      }),
      // Ensure new worker starts controlling existing clients ASAP
      self.clients.claim(),
    ])
  );
});

self.addEventListener('push', event => {
  if (!event.data) return;
  let payload;
  try {
    payload = event.data.json();
  } catch {
    return;
  }
  const title = payload.title || 'Task reminder';
  const body = payload.body || '';
  const taskId = payload.data?.taskId;
  const options = {
    body: body,
    icon: '/icons/icon-192x192.png',
    // Android draws the status-bar badge from the alpha channel only, so this
    // must be a white silhouette on a transparent background.
    badge: '/icons/badge-96x96.png',
    tag: taskId || 'task-due',
    data: payload.data || {},
    requireInteraction: false,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const taskId = event.notification.data?.taskId;
  const url = taskId ? '/app/tasks/' + taskId : '/app/tasks';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url.indexOf(self.location.origin) === 0 && 'focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
