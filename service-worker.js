/* Service Worker Amazal — notifications push + mise en cache minimale */

const CACHE_NAME = 'amazal-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

/* Réception d'une notification push envoyée par le serveur (Edge Function Supabase) */
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: 'Amazal', body: event.data ? event.data.text() : 'Nouvelle livraison disponible' };
  }

  const title = data.title || 'Amazal — Nouvelle livraison';
  const options = {
    body: data.body || 'Une nouvelle livraison vient d\'être publiée',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    vibrate: [300, 100, 300, 100, 300],
    tag: 'amazal-annonce-' + Date.now(),
    renotify: true,
    requireInteraction: true,
    data: { url: data.url || './index.html' }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

/* Clic sur la notification -> ouvre / met au premier plan l'app */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './index.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
