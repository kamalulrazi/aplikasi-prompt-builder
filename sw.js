// Service worker — memberikan media pratinjau langsung dari penyimpanan HP:
//   1) Video pratinjau (media/*.mp4) yang sudah diunduh aplikasi diputar dari cache 'pb-media-v1',
//      tanpa internet. Pengunduhnya ada di fitur/panduan-tur-pertama-kali.js.
//   2) Foto pratinjau panggung Prompt Foto AI (media/chN.webp): dari cache, kalau belum ada diunduh.
// Semua yang lain tetap seperti sebelumnya: tidak di-cache, index.html selalu diambil terbaru (no-store).
//
// CARA GANTI VIDEO: pakai nama file baru (mis. p1-video-v3.mp4) supaya langsung berganti. Kalau namanya
// sama, versi barunya baru tampil di pembukaan kedua setelah diunggah.
//
// CARA GANTI FOTO:
// - Ganti 1-2 foto  -> beri nama file baru (mis. ch12-v2.webp) atau tambah ?v=2 di src.
//   Foto lain TIDAK diunduh ulang.
// - Ganti banyak foto sekaligus -> naikkan PST_CACHE jadi 'pst-media-v2'.
//   Cache lama otomatis dihapus saat activate, foto diunduh ulang sekali.
var PST_CACHE = 'pst-media-v1';
var VIDEO_CACHE = 'pb-media-v1'; // HARUS sama dengan PB_MEDIA_CACHE di fitur/panduan-tur-pertama-kali.js

// Pemutar video meminta file per potongan (Range). Potongannya diiris dari file utuh di penyimpanan.
function potongVideo(res, range) {
  var m = /^bytes=(\d*)-(\d*)$/.exec(range || '');
  if (!m || (!m[1] && !m[2])) return res;
  return res.blob().then(function (blob) {
    var total = blob.size;
    var mulai = m[1] ? Number(m[1]) : Math.max(total - Number(m[2]), 0);
    var akhir = m[1] && m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
    if (mulai > akhir || mulai >= total) {
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + total } });
    }
    var h = new Headers(res.headers);
    h.delete('Content-Encoding');
    if (!h.get('Content-Type')) h.set('Content-Type', 'video/mp4');
    h.set('Accept-Ranges', 'bytes');
    h.set('Content-Range', 'bytes ' + mulai + '-' + akhir + '/' + total);
    h.set('Content-Length', String(akhir - mulai + 1));
    return new Response(blob.slice(mulai, akhir + 1), { status: 206, statusText: 'Partial Content', headers: h });
  });
}

self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        // Hapus HANYA cache foto versi lama. Cache lain tidak disentuh.
        if (k.indexOf('pst-media-') === 0 && k !== PST_CACHE) {
          return caches.delete(k);
        }
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  var url = new URL(req.url);

  // ── Video pratinjau: kalau sudah tersimpan di HP, diberikan dari situ (tanpa internet) ──
  // Belum tersimpan = diambil dari internet seperti biasa. cache:'reload' = sengaja minta versi server
  // (dipakai aplikasi saat video di server diganti).
  if (req.method === 'GET' &&
      url.origin === self.location.origin &&
      /\/media\/[^\/]+\.mp4$/.test(url.pathname) &&
      req.cache !== 'reload') {
    event.respondWith(
      caches.open(VIDEO_CACHE).then(function (cache) {
        return cache.match(url.href, { ignoreVary: true });
      }).then(function (hit) {
        return hit ? potongVideo(hit, req.headers.get('range')) : fetch(req);
      }).catch(function () { return fetch(req); })
    );
    return;
  }

  // ── Foto pratinjau Prompt Foto AI: cache dulu, kalau belum ada baru unduh ──
  // Ditaruh di atas aturan "/media/ lainnya dibiarkan ke browser" di bawah.
  // Hanya file bernama ch<angka>.webp (atau ch<angka>-v2.webp dst.) di folder media/.
  // Foto bukan video, tidak pakai Range, jadi aman di-cache penuh.
  if (req.method === 'GET' &&
      url.origin === self.location.origin &&
      /\/media\/ch\d+(-v\d+)?\.webp$/.test(url.pathname) &&
      !req.headers.has('range')) {
    event.respondWith(
      caches.open(PST_CACHE).then(function (cache) {
        return cache.match(req).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (res) {
            // simpan hanya kalau sukses (hindari menyimpan 404)
            if (res && res.status === 200) cache.put(req, res.clone());
            return res;
          });
        });
      })
    );
    return;
  }

  // Media lain di folder media/ (foto, dan video saat cache:'reload') serta permintaan
  // video/audio lainnya dibiarkan ditangani browser sendiri (tanpa respondWith).
  if (url.origin === self.location.origin &&
      url.pathname.indexOf('/media/') !== -1) {
    return;
  }
  if (req.headers.has('range') ||
      req.destination === 'video' ||
      req.destination === 'audio') {
    return;
  }

  // FIX (audit refresh, "app masih versi lama setelah refresh"): untuk
  // dokumen HTML utama (index.html), fetch dipaksa cache:'no-store' supaya
  // SELALU ambil byte terbaru dari server. (CSS/JS-nya sekarang file
  // terpisah — lihat aturan khusus di bawah.)
  var isDocument = req.mode === 'navigate' ||
                   req.destination === 'document';
  if (isDocument) {
    event.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }
  // BARU (app dipecah jadi banyak file): app.css, js/*.js, dan outfit-studio.html
  // (satu origin) ikut dijaga SELALU TERBARU seperti index.html, supaya tidak
  // pernah ada kombinasi index.html baru + JS/CSS lama dari cache HTTP
  // (GitHub Pages mengirim max-age=600). 'no-cache' = tetap tanya server tiap
  // kali, tapi kalau file tidak berubah server cukup menjawab 304 (tanpa
  // unduh ulang). Tidak berlaku untuk file dari domain lain (Firebase, GSI).
  if (req.method === 'GET' &&
      url.origin === self.location.origin &&
      (/\.(js|css)$/.test(url.pathname) ||
       /\/outfit-studio\.html$/.test(url.pathname))) {
    event.respondWith(fetch(req, { cache: 'no-cache' }));
    return;
  }
  // Selain itu (font CDN, GSI, Firebase SDK, dst.): pass-through
  // apa adanya, supaya tidak mengganggu koneksi long-lived/stream Firestore dkk.
  event.respondWith(fetch(req));
});
