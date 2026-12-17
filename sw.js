// Service worker: shows push alerts for 444 (no customer data) and opens the conversation on tap.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  const conv = d.conv || '';
  e.waitUntil(self.registration.showNotification(d.title || 'הודעה חדשה ב־444', {
    body: 'לפתיחת התיבה',
    tag: conv || '444',
    renotify: true,
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    lang: 'he', dir: 'rtl',
    data: { conv }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const conv = (e.notification.data && e.notification.data.conv) || '';
  const url = new URL(conv ? './?c=' + conv : './', self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope)) {
        await c.focus();
        if (conv) c.postMessage({ open: conv });
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
