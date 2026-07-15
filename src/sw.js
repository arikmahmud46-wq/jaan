import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching'

// Service Worker for handling notifications and background actions

cleanupOutdatedCaches()

// This variable will be replaced with the list of assets to precache
precacheAndRoute(self.__WB_MANIFEST)

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  // Focus the window if open, otherwise open a new one
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Check if there is already a window/tab open with the target URL
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        // If so, just focus it.
        if (client.url === '/' || 'focus' in client) {
          return client.focus();
        }
      }
      // If not, open a new window
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});

// This is where "push" event listener would go if we had a push server.
// For local notifications triggered by the app while running in background,
// the above 'notificationclick' handles the interaction.
