const API_URL = 'https://script.google.com/macros/s/AKfycbzcvvVtGiI7pfUhWRkRMXYRJ-ha7r7aEf0_STWhf67c_pFa8v5ktukivuo04c2NZwhk8A/exec';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil(show()));
async function show() {
  let list = [];
  try {
    const sub = await self.registration.pushManager.getSubscription();
    const r = await fetch(API_URL, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: 'getNotices', pin: '', args: [sub ? sub.endpoint : ''] }) });
    const j = await r.json();
    if (j.ok && Array.isArray(j.data)) list = j.data;
  } catch (e) {}
  const base = { icon: 'icon-192.png', badge: 'icon-192.png' };
  if (!list.length) return self.registration.showNotification('School Dashboard', Object.assign({ body: 'Something new is on the dashboard.', tag: 'fsd', data: { tab: 'home' } }, base));
  if (list.length > 3) {
    return self.registration.showNotification(list.length + ' new school updates', Object.assign({ body: list.map(n => n.title).join(' · '), tag: 'fsd-many', data: { tab: 'home' } }, base));
  }
  for (const n of list.reverse()) await self.registration.showNotification(n.title, Object.assign({ body: n.body, tag: n.id, data: { tab: n.tab } }, base));
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const tab = (e.notification.data && e.notification.data.tab) || 'home';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { c.postMessage({ tab }); return c.focus(); }
    return self.clients.openWindow('./#' + tab);
  }));
});
