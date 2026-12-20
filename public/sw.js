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

  const { title = 'Kitaab', body = '', url = '/notifications', tag, actions = [], quick_action: quickAction } = payload;
  // A button may carry its own page; the browser only needs its name and label.
  const actionUrls = {};
  actions.forEach((action) => { if (action.url) actionUrls[action.action] = action.url; });

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      actions: actions.map(({ action, title: label }) => ({ action, title: label })),
      data: { url, actionUrls, quickAction },
      icon: '/icons/icon-192x192.png',
      // Android draws the small status-bar icon from transparency only, so this is a white logo on a transparent background.
      badge: '/icons/badge-96x96.png',
      // Android pops a banner up for notifications that make a sound or vibrate; without this they only reach the status bar.
      vibrate: [200, 100, 200]
    })
  );
});

const RESULT_TAG = 'kitaab-action-result';
const RESULT_SHOWN_MS = 5000;

const localDate = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// Tells the user how it went, then removes the message, since there is no app window to show it in.
const showResult = async (message) => {
  await self.registration.showNotification('Kitaab', { body: message, tag: RESULT_TAG, icon: '/icons/icon-192x192.png', badge: '/icons/badge-96x96.png' });
  await new Promise((resolve) => setTimeout(resolve, RESULT_SHOWN_MS));
  (await self.registration.getNotifications({ tag: RESULT_TAG })).forEach((notification) => notification.close());
};

// Does what the button says without opening the app and without a login: the token that came inside the push is the proof.
// Returns false when it could not reach the server, so the caller can open the page instead.
const runQuickAction = async ({ endpoint, token }) => {
  let response;
  try {
    response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, date: localDate() }) });
  } catch {
    return false;
  }
  if (response.ok) {
    const { copied } = await response.json().catch(() => ({ copied: 0 }));
    await showResult(copied ? "Yesterday's records were added to today." : 'Nothing to copy: yesterday has no records, or today is already recorded.');
    return true;
  }
  // Used already or past 24 hours: tell them, do not open anything.
  if (response.status === 410) {
    await showResult('This reminder was already used or has expired.');
    return true;
  }
  return false;
};

// Tapping the notification opens the app on the page in the payload. A button with its own page opens that one instead,
// and the button named "dismiss" only closes the notification.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;
  const data = event.notification.data || {};
  const quick = data.quickAction;
  if (quick && event.action === quick.action) {
    event.waitUntil(runQuickAction(quick).then((done) => done || openApp(data, event.action)));
    return;
  }
  event.waitUntil(openApp(data, event.action));
});

const openApp = (data, action) => {
  const path = (action && data.actionUrls && data.actionUrls[action]) || data.url || '/notifications';
  const requested = new URL(path, self.location.origin);
  // Only ever open Kitaab itself.
  const target = (requested.origin === self.location.origin ? requested : new URL('/notifications', self.location.origin)).href;

  return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
    const open = windows.find((client) => client.url.startsWith(self.location.origin));
    if (open) return open.navigate(target).then((client) => client && client.focus());
    return self.clients.openWindow(target);
  });
};
