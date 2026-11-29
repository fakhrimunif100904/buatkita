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

// Menangani push notification saat aplikasi tertutup atau layar HP mati
messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || payload.data?.title || "BuatKita ❤️";
    const options = {
        body: payload.notification?.body || payload.data?.body || "Ada pesan baru dari pasanganmu!",
        icon: "/icon-192.png", // Pastikan ada ikon PNG statis agar muncul di iOS/Android
        badge: "/icon-192.png",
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