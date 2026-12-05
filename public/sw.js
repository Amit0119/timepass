self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

const APP_ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23ec4899'/%3E%3Cstop offset='100%25' stop-color='%238b5cf6'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100' height='100' rx='24' fill='url(%23g)'/%3E%3Ctext x='50' y='67' font-size='52' text-anchor='middle'%3E%F0%9F%92%96%3C/text%3E%3C/svg%3E";

self.addEventListener('push', (event) => {
  let data = {
    title: 'MINI-WORLD',
    body: 'New message received',
    tag: 'mini-world-msg',
    forceShow: false
  };

  if (event.data) {
    try {
      data = Object.assign(data, event.data.json());
    } catch (e) {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const isActivelyFocused = clientList.some((client) => client.focused === true);
      if (isActivelyFocused && !data.forceShow) {
        return;
      }

      return self.registration.showNotification(data.title, {
        body: data.body,
        icon: APP_ICON,
        badge: APP_ICON,
        tag: data.tag || 'mini-world-msg',
        renotify: true,
        requireInteraction: data.tag === 'incoming-call',
        vibrate: [250, 120, 250],
        data: { url: self.location.origin }
      });
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('/');
    })
  );
});