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
  // A button may carry its own page; the browser only needs its name and label.
  const actionUrls = {};
  actions.forEach((action) => { if (action.url) actionUrls[action.action] = action.url; });

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      actions: actions.map(({ action, title: label }) => ({ action, title: label })),
      data: { url, actionUrls },
      icon: '/icons/icon-192x192.png',
      // Android draws the small status-bar icon from transparency only, so this is a white logo on a transparent background.
      badge: '/icons/badge-96x96.png',
      // Android pops a banner up for notifications that make a sound or vibrate; without this they only reach the status bar.
      vibrate: [200, 100, 200]
    })
  );
});

// Tapping the notification opens the app on the page in the payload. A button with its own page opens that one instead,
// and the button named "dismiss" only closes the notification.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;
  const data = event.notification.data || {};
  const path = (event.action && data.actionUrls && data.actionUrls[event.action]) || data.url || '/notifications';
  const requested = new URL(path, self.location.origin);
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
