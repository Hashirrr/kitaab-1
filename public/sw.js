// Shows push notifications from Kitaab. It does nothing else: no caching, no offline mode.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const { title = 'Kitaab', body = '', url = '/notifications', tag, actions = [] } = payload;

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      actions,
      data: { url },
      icon: '/icons/icon-192x192.png',
      // Android draws the small status-bar icon from transparency only, so this is a white logo on a transparent background.
      badge: '/icons/badge-96x96.png',
      // Android pops a banner up for notifications that make a sound or vibrate; without this they only reach the status bar.
      vibrate: [200, 100, 200]
    })
  );
});

// Tapping the notification, or its "View Notifications" button, opens the app on the page in the payload.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const requested = new URL((event.notification.data && event.notification.data.url) || '/notifications', self.location.origin);
  // Only ever open Kitaab itself.
  const target = (requested.origin === self.location.origin ? requested : new URL('/notifications', self.location.origin)).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => client.url.startsWith(self.location.origin));
      if (open) return open.navigate(target).then((client) => client && client.focus());
      return self.clients.openWindow(target);
    })
  );
});
