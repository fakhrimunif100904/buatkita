import admin from 'firebase-admin';

// 1. Inisialisasi Firebase Admin menggunakan kunci rahasia dari Vercel
if (!admin.apps.length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

// 2. Fungsi utama yang berjalan saat URL /api/send-push dipanggil
export default async function handler(req, res) {
  // Tolak jika diakses langsung lewat browser (GET), hanya terima pengiriman data (POST)
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Ambil data tujuan dan isi pesan yang dikirim dari aplikasi
  const { targetToken, title, body, tag } = req.body;

  if (!targetToken) {
    return res.status(400).json({ error: 'Target token kosong' });
  }

  try {
    // Susun paket notifikasi untuk HP penerima
    const message = {
      token: targetToken,
      notification: {
        title: title,
        body: body
      },
      data: {
        title: title,
        body: body,
        tag: tag || 'buatkita-push',
        url: '/'
      },
      // Aturan agar langsung muncul di Android
      android: {
        priority: 'high',
        notification: {
          sound: 'default'
        }
      },
      // Aturan agar langsung tembus ke Lock Screen iPhone (iOS PWA)
      apns: {
        headers: {
          'apns-priority': '10'
        },
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
            'content-available': 1
          }
        }
      }
    };

    // Kirim notifikasi ke server Firebase
    const response = await admin.messaging().send(message);
    return res.status(200).json({ success: true, messageId: response });
  } catch (error) {
    console.error('FCM Error:', error);
    return res.status(500).json({ error: error.message });
  }
}