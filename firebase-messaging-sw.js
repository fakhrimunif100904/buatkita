importScripts("https://www.gstatic.com/firebasejs/11.6.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.6.1/firebase-messaging-compat.js");

firebase.initializeApp({
    apiKey: "AIzaSyAWqIQPRpM8hhyNczyxRcQG7F7YGwfJJHk",
    authDomain: "buatkita.firebaseapp.com",
    databaseURL: "https://buatkita-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "buatkita",
    storageBucket: "buatkita.firebasestorage.app",
    messagingSenderId: "705271621323",
    appId: "1:705271621323:web:c72ab0a0dd21c844b01d4e"
});

const messaging = firebase.messaging();

const DEFAULT_ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='26' fill='%23FF2D55'/%3E%3Ccircle cx='50' cy='50' r='31' fill='%23FFFFFF'/%3E%3Cpath d='M50 67.5C50 67.5 31.5 55.8 31.5 43.2C31.5 37.3 36.1 33 41.5 33C45.1 33 48.1 34.8 50 37.6C51.9 34.8 54.9 33 58.5 33C63.9 33 68.5 37.3 68.5 43.2C68.5 55.8 50 67.5 50 67.5Z' fill='%23E11D48'/%3E%3C/svg%3E";

// Menangani push notification saat aplikasi tertutup atau layar HP mati
messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || payload.data?.title || "BuatKita ❤️";
    const options = {
        body: payload.notification?.body || payload.data?.body || "Ada pesan baru dari pasanganmu!",
        icon: payload.notification?.icon || DEFAULT_ICON,
        badge: DEFAULT_ICON,
        tag: payload.data?.tag || "buatkita-push",
        renotify: true,
        vibrate: [200, 100, 200],
        data: { url: payload.data?.url || "/" }
    };

    return self.registration.showNotification(title, options);
});

// Membuka aplikasi saat notifikasi diklik
self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const targetUrl = event.notification.data?.url || "/";
    event.waitUntil(
        clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if (client.url.includes(self.location.origin) && "focus" in client) {
                    return client.focus();
                }
            }
            return clients.openWindow(targetUrl);
        })
    );
});