/* Service worker BuatKita — letakkan di ROOT situs (sejajar index.html), URL: /firebase-messaging-sw.js
   Menerima push data-only dari Cloud Function dan langsung menampilkannya, walau app tertutup. */
importScripts('https://www.gstatic.com/firebasejs/11.6.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.6.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyAWqIQPRpM8hhyNczyxRcQG7F7YGwfJJHk",
  authDomain: "buatkita.firebaseapp.com",
  projectId: "buatkita",
  storageBucket: "buatkita.firebasestorage.app",
  messagingSenderId: "705271621323",
  appId: "1:705271621323:web:c72ab0a0dd21c844b01d4e"
});

const messaging = firebase.messaging();
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3ClinearGradient id='bg' x1='0' y1='0' x2='100' y2='100' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0%25' stop-color='%23FF2D55'/%3E%3Cstop offset='100%25' stop-color='%23E11D48'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100' height='100' rx='26' fill='url(%23bg)'/%3E%3Ccircle cx='50' cy='50' r='31' fill='%23FFFFFF'/%3E%3Cpath d='M50 67.5C50 67.5 31.5 55.8 31.5 43.2C31.5 37.3 36.1 33 41.5 33C45.1 33 48.1 34.8 50 37.6C51.9 34.8 54.9 33 58.5 33C63.9 33 68.5 37.3 68.5 43.2C68.5 55.8 50 67.5 50 67.5Z' fill='%23E11D48'/%3E%3C/svg%3E";

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Push data-only => SW yang menampilkan notifikasi (wajib juga untuk iOS Home Screen Web App)
messaging.onBackgroundMessage((payload) => {
  const d = payload.data || {};
  const isAlarm = d.alarm === '1';
  return self.registration.showNotification(d.title || 'BuatKita ❤️', {
    body: d.body || '',
    icon: ICON,
    badge: ICON,
    tag: d.tag || ('buatkita-' + Date.now()),   // tag sama dengan notifikasi lokal => tidak dobel
    renotify: isAlarm || !d.tag,
    requireInteraction: isAlarm,
    vibrate: isAlarm ? [500, 200, 500, 200, 500] : [200, 100, 200],
    data: { url: d.url || './' }
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if ('focus' in c) return c.focus();
    }
    return self.clients.openWindow(url);
  })());
});
