// reLoad: menampilkan pengingat imsak/berbuka/isya yang dikirim server saat aplikasi tertutup.
// Terpisah dari sw.js (cakupan ./push/) agar sw.js tidak perlu diubah. Pesan datang tanpa isi;
// teksnya diambil dari jadwal yang disimpan aplikasi di perangkat ini.
const NEAR = 20 * 60e3;
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('push', e => e.waitUntil((async () => {
  let list = [];
  try {
    const r = await (await caches.open('rl-remind')).match('rl-remind-list');
    if (r) list = await r.json();
  } catch (err) {}
  const now = Date.now(), gap = x => Math.abs(x.at - now);
  const x = list.filter(i => gap(i) < NEAR).sort((a, b) => gap(a) - gap(b))[0];
  const title = x ? x.title : 'Pengingat reLoad';
  await self.registration.showNotification(title, {
    body: x ? x.body : 'Buka aplikasi untuk melihat jadwal imsak, berbuka, dan isya.',
    icon: new URL('icon-192.png', self.location).href,
    tag: title // sama dengan notifikasi dari aplikasi yang sedang terbuka, jadi tidak dobel
  });
})()));

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const app = new URL('./', self.location).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(all => {
    const w = all.find(c => c.url.startsWith(app));
    return w ? w.focus() : self.clients.openWindow(app);
  }));
});
