/* ============================================================
   VIDEO · TEMPLATE (halaman baru, terpisah dari wizard Prompt Video)
   Pintu masuk: tab Panduan -> kartu "Template" (#pb-template-card di index.html)
   -> halaman #pb-tp-page (dibangun di sini).

   POSISI (permintaan user, 5 Des 2026: ditukar): ikon Video di menu bawah menampilkan layar pilihan berisi kartu
   isian cepat (halaman yang sama, ditempel ke tab Video); user sendiri yang memutuskan masuk. Semua mode wizard Prompt Video lama dibuka lewat kartu mode
   di Template (Panduan), bersama template Raw Asset Cepat. Panggilan switchPage('video') dari kode lain
   (Riwayat, tur, dll.) tetap menampilkan wizard lama.

   TAHAP 1 (6 Des 2026, permintaan user):
   - Layar pilihan ikon Video kini punya DUA bagian: "Frame" (template Start Frame yang sudah ada) dan
     "Produk Editorial" (template baru, key 'editorial'). Template ber-flag rumah:true tampil di layar itu,
     judul bagiannya = properti `bagian`.
   - Produk Editorial: video promosi dari 1 foto produk, beberapa pergantian scene, produk harus tetap sama,
     tanpa wajah, voice-over perempuan Jakarta. Teks prompt TIDAK lewat _vbBuildFlowText, ditulis di
     promptEditorial() di bawah. (Diubah 8 Des 2026, permintaan user: tetap tanpa wajah (voice-over), tetapi jenis kelamin dan usia suara narator bisa dipilih, dan 16 detik = 2 prompt per produk,
     Hook + CTA, seperti template Frame. Foto tetap 1 foto produk.)
   - BANYAK PRODUK (Start Frame dan Produk Editorial, flag banyak:true; maks MAKS): isian produk berupa daftar
     (S.items), tiap produk punya skrip/foto/keunggulannya sendiri dan menghasilkan set prompt sendiri.
     "Dibantu AI" mengirim SEMUA produk dalam SATU panggilan mesin skrip (foto tiap produk ikut), sama seperti wizard;
     produk yang sudah jadi tidak diulang kalau ada yang gagal (tanda per produk). Raw Asset tetap 1 produk.
   Belum (tahap 2): kolom skrip bergaya wizard dengan tombol Revisi dan ikon pensil.

   Alur: Galeri kartu video -> (ketuk "Pakai template ini") -> Satu halaman isian -> Hasil prompt.
   Template: RAW ASSET (2 foto), START FRAME (1 Foto AI), PRODUK EDITORIAL (1 foto produk). Semua beda antar template (bahan, nilai
   bawaan, isian yang ditanya) diatur di daftar TEMPLATES; template baru tinggal ditambah ke sana.

   Susunan layar (permintaan user, 3 Des 2026: lebih mudah dimengerti, enak dipakai, to the point):
   - Galeri: video di kiri, keterangan + tombol di kanan, jadi tombol langsung kelihatan.
   - Isian: baris "bahan = Hasilnya", lalu 3 bagian bernomor (Produk, Karakter, Skrip). Nomor berubah
     jadi centang kalau bagiannya lengkap. Skrip punya penghitung kata. Bar "Buat prompt" menempel di
     bawah layar dan menyebut isian berikutnya yang masih kosong.
   - Hasil: satu kartu per klip. Yang sudah disalin ditandai, tombol Salin berikutnya disorot.
   Memilih opsi TIDAK menggambar ulang halaman (video tidak mengulang, layar tidak lompat); hanya
   elemen yang berubah diperbarui lewat segarIsian() / segarHasil(). Pengecualian: tambah/hapus produk
   menggambar ulang isian (gambarForm) dengan posisi gulir dipertahankan.
   Layar hanya digulir otomatis saat user sendiri mengetuk "Buat prompt" (masih ada yang kosong),
   keterangan "Berikutnya". scrollIntoView() tidak dipakai karena dimatikan app.

   Wizard Prompt Video yang lama TIDAK diubah dan tidak dipakai di sini. Yang dipakai ulang hanya
   mesin penyusun prompt, _vbBuildFlowText() (video-revisi-skrip.js), supaya hasilnya sama persis
   dengan mode yang sama di wizard. Pemanggilannya DIISOLASI: state wizard (VB dan peta per-kartu)
   diganti sementara dengan state bersih lalu dipulihkan, jadi progres wizard user tidak terganggu
   dan sisa pengaturan wizard tidak bocor ke prompt Template.

   START FRAME (5 Des 2026, permintaan user): bawaan 16 detik, gaya bicara "Suka bercanda", aksen
   Jakarta (terkunci). Tanpa Lokasi & Cahaya karena ikut Foto AI. Skrip: pilih "Isi sendiri" atau
   "Dibantu AI". "Dibantu AI" memakai mesin yang SAMA dengan wizard (_vbCallBulkBatch),
   memotong jatah generate harian (dlCheckBeforeCall / dlIncrement, 1 jatah per produk), dan skripnya dicatat ke Riwayat
   video. Selama menunggu balasan AI state VB dipinjam; window.PB_VB_DIPINJAM membuat
   umum-draft-otomatis.js tidak menyimpan draft wizard dengan state pinjaman itu.

   "DIBANTU AI" (6 Des 2026, permintaan user): Keunggulan produk bersifat opsional, jadi disembunyikan di
   dalam kotak lipat (tertutup bawaannya; otomatis terbuka kalau sudah ada isinya). Foto produk (opsional tapi
   terpenting) dinaikkan tepat di bawah Target penonton, dengan kotak unggah yang lebih besar.

   TAHAP 2 (6 Des 2026, permintaan user): di layar Hasil, tiap produk dapat baris alat kecil di atas kartu-kartu
   skripnya — ikon pensil (edit karakter) dan, kalau skripnya dari AI, tombol Revisi:
   - Pensil: mengubah jenis kelamin/usia/gaya bicara/aksen KHUSUS produk itu (tersimpan di it.charOvr), lalu
     prompt kartu itu ditulis ulang dari skrip yang SAMA (tidak lewat AI, tidak memakai jatah). Nilai bawaannya
     ikut S.gender/age/pitch/accent; isian form tidak berubah. Isolasi prompt (pinjamState/isolasi/susunKartu)
     sekarang menerima indeks produk supaya nilai per-produk ini ikut terpakai.
   - Revisi: kotak catatan + tombol, memanggil mesin skrip SATU KALI untuk produk itu saja (skrip lama ikut
     dikirim lewat _vbNoteWithOldScript kalau tersedia), boleh berkali-kali, tiap revisi memakai 1 jatah generate; "Kembalikan versi awal" balik ke skrip
     sebelum revisi pertama (it.revisiBackup).
     Dipisah total dari VB_BULK_* milik wizard (vbRevisiProdukAI dkk tidak
     disentuh) — pakai ulang isolasiAI/pakaiSkrip/tandaItem yang sudah ada di tahap 1.

   HASIL DI DALAM LEMBAR (7 Des 2026, permintaan user): untuk template rumah (Frame, p_2, Produk Editorial) hasil prompt TIDAK lagi
   pindah ke halaman Video. Ketuk "Pakai Template" (Isi sendiri maupun Dibantu AI) -> isi lembar yang sama berganti jadi hasil prompt.
   Bar bawah lembar berubah jadi "Ubah isian" (kembali ke kartu isian di lembar yang sama, kartu Skrip terbuka) + "Salin semua".
   #pb-tp-page tetap di dalam lembar; yang berganti hanya data-view-nya (form / hasil), lihat ke() dan modeLembar().

   PENSIL HANYA AKSEN (8 Des 2026, permintaan user): panel ikon pensil di layar Hasil tinggal satu pengaturan, Aksen, dengan dua
   pilihan: Jakarta dan Malaysia (AKSEN_PENSIL / panelPensil). Jenis kelamin, usia, dan gaya bicara tidak bisa diubah dari pensil.

   AKSEN DI AWAL UNTUK SKRIP AI (8 Des 2026, permintaan user; berlaku untuk p_1, p_2, dan Produk Editorial): kalau skripnya "Dibantu AI",
   pilihan Aksen (Jakarta / Malaysia) muncul di isian, tepat di bawah Target penonton, dan dipakai AI saat menulis skrip (S.aksenAI ->
   selarasAksen -> S.accent). Setelah hasil jadi dan skripnya dari AI, ikon pensil tidak muncul lagi (aksennya sudah ikut skrip).
   Skrip "Isi sendiri" tidak berubah: aksen bawaan Jakarta, bisa diubah lewat ikon pensil di layar Hasil.

   EFEK VIDEO BISA DIATUR (8 Des 2026, permintaan user; p_1, p_2, dan Produk Editorial): Tulisan Estetik, Sound Effect, dan Emotikon
   bisa dinyalakan/dimatikan di isian (S.efek, bawaannya mati semua, berlaku untuk semua produk di template itu). Sama seperti wizard,
   Tulisan Estetik membawa Sound Effect (kalimat sound effect mengacu ke tulisan estetik). Tidak mengubah skrip, jadi tidak memakai jatah.
   Template yang punya video pratinjau diberi keterangan bahwa videonya dibuat dengan ketiganya aktif.

   BAGIAN ASSET (11 Des 2026, permintaan user): tab "Asset" (sejak 23 Des 2026 urutan pertama) di layar pilihan ikon Video (GRUP_VIDEO). Template p_1 (key 'asset_p1',
   flag asset:true): foto 1 karakter + foto 2 produk, isian sama dengan Frame ditambah kartu Lokasi (data-sek 4, urutan URUT_SEK) yang
   bawaannya "AI sesuaikan". Teks prompt dari user di promptAsset(); efek video (tulisan estetik, sound effect, emotikon) mati bawaannya (efekAwal).

   Kolom isian sengaja TIDAK diberi atribut id (umum-draft-otomatis.js menyimpan field berdasarkan id).
   Semua kelas berawalan pb-tp-.
   ============================================================ */
(function(){
'use strict';

/* 11 Des 2026 (permintaan user): label video p_1, p_2, p_3 (Frame) dan p_1 (Asset) jadi satu: "Cocok semua produk" (sebelumnya Polos / Multi cut / Karakter + produk).
   Berlaku di kotak galeri (labelTile) dan di kartu besar. p_4–p_7 tetap "Khusus fashion". */
/* 10 Des 2026 (permintaan user): video & foto bahan p_1 diganti (media/p1-video-v2.mp4, media/p1-foto-ai-v2.jpg). */
var VIDEO='media/vbkp-video.mp4',FOTO1='media/vbkp-foto1.jpg',FOTO2='media/vbkp-foto2.jpg',FOTO_AI='media/vbref-foto.jpg',FOTO_P1='media/p1-foto-ai-v2.jpg',FOTO_P2='media/p2-foto-ai.jpg',VIDEO_P1='media/p1-video-v2.mp4',VIDEO_P2='media/p2-video-v4.mp4',FOTO_EDIT='media/p3-foto.jpg',VIDEO_EDIT='media/p3-video.mp4',FOTO_SELFIE='media/selfie-foto.jpg',VIDEO_SELFIE='media/selfie-video.mp4',FOTO_P5='media/p5-foto.jpg',VIDEO_P5='media/p5-video.mp4',FOTO_P6='media/p6-foto.jpg',VIDEO_P6='media/p6-video.mp4',FOTO_P7='media/p7-foto.jpg',VIDEO_P7='media/p7-video.mp4',FOTO_P8='media/p8-foto.jpg',VIDEO_P8='media/p8-video-v2.mp4',FOTO_P9='media/p9-foto.jpg',VIDEO_P9='media/p9-video.mp4';
/* 11 Des 2026 (permintaan user): template p_1 di bagian Asset. Video pratinjau dari user. Foto kecil SEMENTARA memakai foto Raw Asset
   (vbkp-foto1/2.jpg) sampai foto dari user dikirim; nanti cukup ganti alamat FOTO_A1 / FOTO_A2 di sini. */
/* 11 Des 2026 (permintaan user): foto kecil Asset p_1 diganti foto dari user. Foto 1 = karakter (Aleena, sheet 9 pose), Foto 2 = produk (tas corduroy hijau). */
/* 28 Des 2026 (permintaan user): p_1 Asset pakai video pratinjau dan foto produk baru; FOTO_A2 lama tetap dipakai p_2 */
var FOTO_P1_PRODUK='media/asset-p1-foto2-v2.jpg';
var VIDEO_A1='media/asset-p1-video-v2.mp4',FOTO_A1='media/asset-p1-foto1.jpg',FOTO_A2='media/asset-p1-foto2.jpg';
/* 22 Des 2026 (permintaan user): Asset p_3 = video pratinjau, foto karakter, foto produk (tas anyaman). */
/* 1 Jan 2027 (permintaan user): Muse (p_3) pakai video pratinjau + 3 foto referensi baru. */
var FOTO_MUSE1='media/asset-p3-foto1-v2.jpg',FOTO_MUSE2='media/asset-p3-foto2-v2.jpg',FOTO_MUSE3='media/asset-p3-foto3.jpg';
var VIDEO_A3='media/asset-p3-video-v2.mp4',FOTO_P3A='media/asset-p3-foto1.jpg',FOTO_P3B='media/asset-p3-foto2.jpg';
/* 22 Des 2026 (permintaan user): Asset p_4 (video pratinjau, lokasi, produk; karakter sama dengan p_3). Asset p_5: video pratinjau + foto produk dari user, karakter sama dengan p_3. */
var VIDEO_A4='media/asset-p4-video.mp4',FOTO_P4L='media/asset-p4-foto2.jpg',FOTO_P4P='media/asset-p4-foto3.jpg';
var VIDEO_A5='media/asset-p5-video.mp4',FOTO_P5P='media/asset-p5-foto2.jpg';
/* 18 Des 2026 (permintaan user): p_10 (Frame). Satu foto AI + video pratinjau dari user. */
var FOTO_P10='media/p10-foto.jpg',VIDEO_P10='media/p10-video.mp4';
/* 23 Des 2026 (permintaan user): Asset p_6 = vlog 2 karakter + holder HP. 25 Des 2026: foto produk cukup satu (foto 3). */
var VIDEO_A6='media/asset-p6-video.mp4';
/* 23 Des 2026 (permintaan user): Asset p_7 & p_8 = video outfit dari 1 foto (dipakai bersama). */
var VIDEO_A7='media/asset-p7-video-v2.mp4',VIDEO_A8='media/asset-p8-video-v2.mp4',FOTO_A7='media/asset-p7-foto1.jpg';
/* 25 Des 2026 (permintaan user): video pratinjau, foto, dan prompt Asset p_7 diganti. Foto p_8 tetap FOTO_A7. */
var FOTO_A7V2='media/asset-p7-foto1-v2.jpg';
/* 24 Des 2026 (permintaan user): Asset p_11 = video outfit dari 2 foto (karakter + outfit). */
var VIDEO_A11='media/asset-p11-video-v2.mp4',VIDEO_A12='media/asset-p12-video.mp4',VIDEO_A13='media/asset-p13-video-v2.mp4',VIDEO_A14='media/asset-p14-video.mp4',VIDEO_A15='media/asset-p15-video.mp4',VIDEO_A16='media/asset-p16-video.mp4',VIDEO_A17='media/asset-p17-video.mp4',VIDEO_A19='media/asset-p19-video.mp4',VIDEO_A20='media/asset-p20-video.mp4',VIDEO_A21='media/asset-p21-video.mp4',VIDEO_A22='media/asset-p22-video.mp4',VIDEO_A23='media/asset-p23-video.mp4';
/* 23 Des 2026 (permintaan user): Asset p_9 = promosi fokus produk (tanpa wajah). Foto 1 lokasi, foto 2 produk (cukup satu). */
var VIDEO_A9='media/asset-p9-video.mp4';
/* 26 Des 2026 (permintaan user): p_11 (Frame) = video outfit berjalan dari 1 foto. */
var FOTO_P11='media/p11-foto-v2.jpg',VIDEO_P11='media/p11-video-v2.mp4'; // 28 Des 2026: foto, video, dan prompt diganti
/* 28 Des 2026 (permintaan user): p_12 (Frame) = video POV selfie vlog sambil berjalan dari 1 foto. */
var FOTO_P12='media/p12-foto.jpg',VIDEO_P12='media/p12-video.mp4';
var MAKS=10; // batas produk per sesi di template yang boleh banyak produk

/* ── daftar template ──
   mode       = VB.refMode yang dipakai mesin prompt.
   video      = contoh video. '' = belum ada (tampil kotak kosong); kalau videonya sudah jadi, isi alamat filenya di sini.
   bahan      = foto yang disiapkan user: contoh gambar, label kecil di galeri, judul + keterangan di halaman isian.
   awal       = nilai bawaan saat template pertama dibuka.
   suasana    = tanya Lokasi & Cahaya.  pilihSkrip = ada pilihan "Isi sendiri / Dibantu AI".
   rumah      = tampil di layar pilihan ikon Video; bagian = judul bagiannya di layar itu.
   multicut   = gerakan kamera Multi Cut (pergantian scene) selalu aktif.
   banyak     = boleh banyak produk sekaligus.  editorial = alur Produk Editorial (Hook + CTA, suara narator bisa diatur, tanpa wajah, teks prompt sendiri lewat promptEditorial). */
/* 30 Des 2026 (permintaan user): nama tampil template galeri bukan p_1, p_2, ... lagi (lihat properti nama). Komentar lama di file ini
   masih menyebut p_N; padanannya ada di PETA-FITUR.md bagian 8. */
var TEMPLATES=[
  {key:'raw',nama:'Raw Asset Cepat',mode:'kp',video:VIDEO,
   desk:'Cara tercepat, tidak perlu bikin foto AI dulu.',
   bahan:[{src:FOTO1,mini:'Karakter',judul:'Foto 1',ket:'Karakter Sheet',kelas:'pb-tp-sheet'},
          {src:FOTO2,mini:'Produk',judul:'Foto 2',ket:'Produk',kelas:''}],
   catatan:'Kurang cocok untuk produk fashion dan aksesori kecil dengan detail rumit.',
   unggah:'Di Google Flow, unggah <b>Foto 1 (Karakter Sheet)</b> lalu <b>Foto 2 (Produk)</b>. Setelah itu salin dan tempel prompt satu per satu, mulai dari nomor 1.',
   awal:{dur:24,pitch:'ramah',accent:'casual Jakarta accent'},
   suasana:true,pilihSkrip:false,banyak:false},
  {key:'start',atas:'Karakter akan mempromosikan produk tanpa ada transisi atau pergantian angle kamera.',nama:'Classic',rumah:true,arahan:true,bagian:'Frame',mode:'satu',video:VIDEO_P1,lencana:['Cocok semua produk'],
   desk:'Pastikan foto yang kamu siapkan menampilkan wajah dan produk yang ingin kamu promosikan, untuk mendapatkan hasil yang sesuai.',
   bahan:[{src:FOTO_P1,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'Foto AI harus sudah jadi dulu: karakter bersama produknya, di tempat yang kamu mau.',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt. Pakai Foto AI yang sama untuk tiap nomor (Video, 9:16, 8 detik).',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:true},
  /* 7 Des 2026 (permintaan user): p_2 = Start Frame persis sama (bahan, isian, nilai bawaan), bedanya hanya multicut:true
     (gerakan kamera Multi Cut selalu aktif, lihat pinjamState). */
  {key:'p_2',atas:'Karakter akan mempromosikan produk dengan gaya pergantian angle kamera tiap 2 detik.',nama:'Dynamic',rumah:true,arahan:true,bagian:'Frame',mode:'satu',multicut:true,video:VIDEO_P2,lencana:['Cocok semua produk'],
   desk:'Video yang dihasilkan nanti bakalan mulai dari foto bahan, pastikan produk yang ingin kamu promosikan ada dalam foto tersebut.',
   bahan:[{src:FOTO_P2,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'Foto AI harus sudah jadi dulu: karakter bersama produknya, di tempat yang kamu mau.',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt. Pakai Foto AI yang sama untuk tiap nomor (Video, 9:16, 8 detik).',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:true},
  {key:'editorial',atas:'Prompt ini bakalan membuat video promosi yang berfokus ke produk aja, dengan gaya pergantian scene tiap 2 detik.',nama:'Editorial',rumah:true,arahan:true,bagian:'Frame',mode:'satu',editorial:true,video:VIDEO_EDIT,lencana:['Cocok semua produk'],
   desk:'Video promosi dari satu foto produk, dengan beberapa pergantian adegan. Tanpa wajah, narasinya terdengar dari luar layar. Suara bisa diatur (jenis kelamin dan usia). Tiap produk jadi 2 prompt (hook dan CTA).',
   bahan:[{src:FOTO_EDIT,mini:'Produk',judul:'Foto Produk',ket:'Foto referensi',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto Produk</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 8 detik). Pakai Foto Produk yang sama untuk kedua nomor, mulai dari nomor 1 (hook), lalu nomor 2 (CTA).',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:true},
  /* 9 Des 2026 (permintaan user): p_4 = Mirror Selfie, khusus fashion. User hanya mengisi Panjang video dan Teks hook;
     prompt tetap bahasa Inggris lewat promptSelfie(). Tanpa suara, tanpa nama produk, tanpa karakter/skrip.
     12 Des 2026 (permintaan user): p_4 sekarang punya 2 pilihan Panjang video, 8 detik (bawaan) dan 10 detik (lihat durasiSelfie
     di bawah dan cabang 8 detik di promptSelfie()). Durasi lain (p_5–p_7) tetap tunggal 10 detik, tidak berubah. */
  {key:'selfie',atas:'Prompt ini akan membuat video dengan gaya mirror selfie faceless (wajah tertutup). Pastikan kamu mempersiapkan foto yang sesuai untuk hasil yang memuaskan.',nama:'Lounge',rumah:true,bagian:'Frame',mode:'satu',selfie:true,
   durasiSelfie:[['8','8 detik'],['10','10 detik']],video:VIDEO_SELFIE,lencana:['Khusus fashion'],
   desk:'Video mirror selfie 8 atau 10 detik: karakter duduk, HP menutupi wajah, sambil memperlihatkan outfit. Tanpa bicara dan tanpa musik.',
   bahan:[{src:FOTO_SELFIE,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 10 Des 2026 (permintaan user): p_5 = p_4 Mirror Selfie persis sama (isian, alur, Teks hook opsional),
     bedanya hanya teks prompt: karakter BERDIRI (lihat promptSelfie, cabang berdiri). */
  {key:'selfie_berdiri',atas:'Prompt ini akan membuat video dengan gaya mirror selfie faceless (wajah tertutup). Pastikan kamu mempersiapkan foto yang sesuai untuk hasil yang memuaskan.',nama:'Poise',rumah:true,bagian:'Frame',mode:'satu',selfie:true,berdiri:true,video:VIDEO_P5,lencana:['Khusus fashion'],
   desk:'Video mirror selfie 10 detik: karakter berdiri, HP menutupi wajah, sambil memperlihatkan outfit dari atas sampai bawah. Tanpa bicara dan tanpa musik.',
   bahan:[{src:FOTO_P5,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 10 detik).',
   awal:{dur:10,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 10 Des 2026 (permintaan user): p_6 = p_4/p_5 Mirror Selfie persis sama, bedanya hanya gerakan di teks prompt (gerak:'p6'). */
  {key:'selfie_samping',atas:'Prompt ini akan membuat video dengan gaya mirror selfie faceless (wajah tertutup). Pastikan kamu mempersiapkan foto yang sesuai untuk hasil yang memuaskan.',nama:'Silhouette',rumah:true,bagian:'Frame',mode:'satu',selfie:true,berdiri:true,gerak:'p6',video:VIDEO_P6,lencana:['Khusus fashion'],
   desk:'Video mirror selfie 10 detik: karakter berdiri, HP menutupi wajah, memperlihatkan outfit dari depan dan samping. Tanpa bicara dan tanpa musik.',
   bahan:[{src:FOTO_P6,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 10 detik).',
   awal:{dur:10,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 10 Des 2026 (permintaan user): p_7 = p_4/p_5/p_6 Mirror Selfie persis sama, bedanya hanya gerakan di teks prompt (gerak:'p7'). */
  {key:'selfie_mundur',atas:'Prompt ini akan membuat video dengan gaya mirror selfie faceless (wajah tertutup). Pastikan kamu mempersiapkan foto yang sesuai untuk hasil yang memuaskan.',nama:'Full Look',rumah:true,bagian:'Frame',mode:'satu',selfie:true,berdiri:true,gerak:'p7',video:VIDEO_P7,lencana:['Khusus fashion'],
   desk:'Video mirror selfie 10 detik: karakter berdiri, HP menutupi wajah, mendekat lalu mundur sampai outfit terlihat dari kepala sampai kaki. Tanpa bicara dan tanpa musik.',
   bahan:[{src:FOTO_P7,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 10 detik).',
   awal:{dur:10,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 13 Des 2026 (permintaan user): p_8 = p_6/p_7 (layar tunggal Mirror Selfie, Teks hook opsional, Panjang video 8 atau 10 detik seperti p_4),
     bedanya: WAJIB mengisi Jenis outfit (outfit:true; misalnya gamis, tunik, abaya). Jenis outfit masuk ke teks prompt (promptP8).
     Alurnya: outfit di hanger diperlihatkan dulu, karakter merapikan, mengibaskan, lalu (10 detik) berpose. Prompt tidak bisa disalin sebelum Jenis outfit terisi. */
  {key:'selfie_outfit',atas:'Prompt ini akan membuat video yang memperlihatkan outfit dari foto referensi, dimulai dari outfit di hanger lalu dipakai karakter. Isi jenis outfit-nya dan pastikan fotonya sesuai agar hasilnya memuaskan.',nama:'Reveal',rumah:true,bagian:'Frame',mode:'satu',selfie:true,outfit:true,gerak:'p8',
   durasiSelfie:[['8','8 detik'],['10','10 detik']],video:VIDEO_P8,lencana:['Khusus fashion'],
   desk:'Video 8 atau 10 detik: outfit di hanger diperlihatkan dulu, lalu karakter merapikan dan mengibaskan outfit. Jenis outfit wajib diisi. Tanpa bicara dan tanpa musik.',
   bahan:[{src:FOTO_P8,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + outfit',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto AI</b> (foto outfit yang dipakai karakter), tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 13 Des 2026 (permintaan user): p_9 = p_6/p_7 Mirror Selfie persis sama (layar tunggal, Teks hook opsional), bedanya hanya gerakan di teks prompt
     (gerak:'p9', promptP9) dan durasinya tunggal 8 detik. Tidak ada isian wajib (tanpa jenis outfit). */
  {key:'selfie_p9',atas:'Prompt ini akan membuat video dengan gaya mirror selfie faceless (wajah tertutup). Pastikan kamu mempersiapkan foto yang sesuai untuk hasil yang memuaskan.',nama:'Grace',rumah:true,bagian:'Frame',mode:'satu',selfie:true,berdiri:true,gerak:'p9',video:VIDEO_P9,lencana:['Khusus fashion'],
   desk:'Video mirror selfie 8 detik: karakter berdiri, bingkai dari atas hidung sampai kaki sehingga wajah tidak terlihat, merapikan outfit lalu memperlihatkan outfit dari depan. Tanpa bicara dan tanpa musik.',
   bahan:[{src:FOTO_P9,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 18 Des 2026 (permintaan user): p_10 = percakapan 2 suara (1 karakter terlihat + 1 suara off-screen), 8 detik, SATU foto (karakter + tas).
     Prompt JSON diambil dari fitur Percakapan 2 Suara (_vbBuildDuaJson), jadi p_10 punya 2 step: Dialog (4 baris) dan Suara (karakter utama,
     suara luar layar otomatis kebalikannya). Layar tunggal Mirror Selfie (selfie:true); dua:true mengganti langkah Durasi dan Teks hook dengan
     langkah Dialog dan Suara (lihat langkahP10).
     19 Des 2026 (permintaan user): suara luar layar bisa dipilih sendiri, laki-laki atau perempuan (P10.off). Bawaannya tetap kebalikan karakter di foto. */
  {key:'frame_p10',atas:'Di sini akan ada dua suara yang dihasilkan: yang pertama suara karakter di dalam foto, dan yang kedua suara karakter di luar layar. Tanpa ada pergantian angle kamera.',nama:'Dialog',rumah:true,bagian:'Frame',mode:'satu',selfie:true,dua:true,gerak:'p10',video:VIDEO_P10,lencana:['Cocok untuk semua produk'],
   desk:'Video percakapan 16 detik (2 prompt): satu karakter terlihat memegang produk dan satu suara remaja (laki-laki atau perempuan) dari balik kamera, bergantian bicara.',
   bahan:[{src:FOTO_P10,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 8 detik). Ulangi untuk Prompt 2.',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 26 Des 2026 (permintaan user): p_11 = layar tunggal seperti p_9 (8 detik, Teks hook dan Arahan opsional), satu foto. Teks prompt dari user (promptP11). */
  {key:'frame_p11',atas:'Prompt ini akan membuat video outfit: karakter berjalan anggun ke arah kamera dan berpose tanpa melihat kamera, dengan slow motion.',nama:'Cinematic',rumah:true,bagian:'Frame',mode:'satu',selfie:true,berdiri:true,gerak:'p11',video:VIDEO_P11,lencana:['Khusus fashion'],
   desk:'Video outfit 8 detik: karakter berjalan anggun ke arah kamera sambil berpose dan merapikan outfit, dengan slow motion.',
   bahan:[{src:FOTO_P11,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + outfit',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 28 Des 2026 (permintaan user): p_12 = layar tunggal seperti p_11 (8 detik, Teks hook dan Arahan opsional), satu foto. Teks prompt dari user (promptP12). */
  {key:'frame_p12',atas:'Prompt ini akan membuat video POV selfie vlog: karakter berjalan santai sambil memegang kamera sendiri, outfit terlihat sampai sepatu.',nama:'Vlog',rumah:true,bagian:'Frame',mode:'satu',selfie:true,gerak:'p12',video:VIDEO_P12,lencana:['Khusus fashion'],
    desk:'Video outfit 8 detik gaya POV selfie vlog sambil berjalan, wajah tidak terlihat.',
    bahan:[{src:FOTO_P12,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + outfit',kelas:''}],
    catatan:'',
    unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt (Video, 9:16, 8 detik).',
    awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
    suasana:false,pilihSkrip:false,banyak:false},
  /* 11 Des 2026 (permintaan user): bagian baru "Asset", template p_1. Dua foto (1 karakter utama, 2 produk), langkah isian sama dengan
     Frame (nama produk, karakter, skrip isi sendiri / dibantu AI, efek video) ditambah langkah Lokasi (bawaannya "AI sesuaikan", di prompt
     ditulis "Lokasi: kamu aja yang sesuaikan."). Teks prompt dari user apa adanya lewat promptAsset(), tidak lewat _vbBuildFlowText. */
  {key:'asset_p1',atas:'Prompt ini akan membuat karakter di foto 1 berbicara dan mempromosikan produk di foto 2. Lokasinya bisa kamu atur.',nama:'Signature',rumah:true,bagian:'Asset',mode:'satu',asset:true,arahan:true,video:VIDEO_A1,lencana:['Cocok semua produk'],
   desk:'Siapkan dua foto: foto 1 karakter utama, foto 2 produk yang ingin kamu promosikan.',
   bahan:[{src:FOTO_A1,mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:''},
          {src:FOTO_P1_PRODUK,mini:'Produk',judul:'Foto 2',ket:'Produk',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto 1 (Karakter)</b> lalu <b>Foto 2 (Produk)</b>, tambahkan keduanya ke perintah dengan urutan itu, lalu tempel prompt (Video, 9:16, 8 detik). Pakai dua foto yang sama untuk tiap nomor.',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:true},
  /* 22 Des 2026 (permintaan user): Asset p_3 = karakter + produk (tas), 16 detik = 2 prompt, suara voice over. Tanpa langkah Lokasi.
     Teks prompt dari user lewat promptAssetP3(). Video pratinjau & foto dari user (media/asset-p3-*). */
  {key:'asset_p3',atas:'Unboxing lalu dipakai: karakter di foto 1, produk di foto 2, lokasinya dari foto 3. Suaranya dari luar layar.',nama:'Muse',rumah:true,bagian:'Asset',mode:'satu',asset:true,arahan:true,tanpaLokasi:true,video:VIDEO_A3,lencana:['Cocok semua produk','Gaya video voice over'],
   desk:'Siapkan tiga foto: foto 1 karakter utama, foto 2 produk yang ingin kamu promosikan, foto 3 lokasinya.',
   bahan:[{src:FOTO_MUSE1,mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:''},
          {src:FOTO_MUSE2,mini:'Produk',judul:'Foto 2',ket:'Produk',kelas:''},
          {src:FOTO_MUSE3,mini:'Lokasi',judul:'Foto 3',ket:'Lokasi',kelas:''}],
   catatan:'',
   unggah:'Di Google Flow, upload <b>Foto 1 (Karakter)</b>, <b>Foto 2 (Produk)</b>, lalu <b>Foto 3 (Lokasi)</b>, tambahkan ketiganya ke perintah dengan urutan itu, lalu tempel prompt (Video, 9:16, 8 detik). Pakai tiga foto yang sama untuk tiap nomor.',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent',nada:'bisik'},
   suasana:false,pilihSkrip:true,banyak:true},
  /* 22 Des 2026 (permintaan user): Asset p_5 = karakter berbisik, teks lewat promptAssetBisik() (p_4 dihapus 27 Des 2026) */
  {key:'asset_p5',atas:'Karakter akan berbisik dekat ke kamera sambil memperlihatkan produk. Lokasinya bisa kamu atur.',nama:'Whisper',rumah:true,bagian:'Asset',mode:'satu',asset:true,arahan:true,video:VIDEO_A5,lencana:['Cocok untuk semua produk dengan ukuran segenggam tangan','Gaya video berbisik ke kamera'],
   desk:'Siapkan dua foto: foto 1 karakter utama, foto 2 produk.',
   bahan:[{src:FOTO_P3A,mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:''},
          {src:FOTO_P5P,mini:'Produk',judul:'Foto 2',ket:'Produk',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter) lalu Foto 2 (Produk), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:true},
  /* 23 Des 2026 (permintaan user): Asset p_6, teks lewat promptAssetVlog() */
  {key:'asset_p6',atas:'Vlog selfie: karakter 1 bicara, karakter 2 pakai produk.',nama:'Duo Demo',rumah:true,bagian:'Asset',mode:'satu',asset:true,arahan:true,video:VIDEO_A6,lencana:['Cocok semua produk','Gaya video karakter 1 bicara dan karakter 2 memakai/menampilkan produk'],
   desk:'Siapkan foto 1 karakter yang bicara, foto 2 karakter yang memakai produk, dan foto 3 produk.',
   bahan:[{src:'media/asset-p6-foto1.jpg',mini:'Karakter 1',judul:'Foto 1',ket:'Karakter yang bicara',kelas:''},
          {src:'media/asset-p6-foto2.jpg',mini:'Karakter 2',judul:'Foto 2',ket:'Karakter pemakai produk',kelas:''},
          {src:'media/asset-p6-foto3.jpg',mini:'Produk',judul:'Foto 3',ket:'Produk',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter 1), Foto 2 (Karakter 2), lalu Foto 3 (Produk).',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:true},
  /* 23 Des 2026 (permintaan user): Asset p_7 & p_8, teks lewat promptVidOutfit(); step Teks hook, Arahan, Lokasi */
  {key:'asset_p7',atas:'Mirror selfie di depan cermin, outfit terlihat sampai kaki.',nama:'Fitting',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Kamar pas sempit, dinding putih, pintu abu-abu di belakang, lantai kayu, keranjang hitam terpotong di kiri bawah',video:VIDEO_A7,lencana:['Khusus fashion'],
   desk:'Video outfit 8 detik gaya mirror selfie dari 1 foto outfit.',
   bahan:[{src:FOTO_A7V2,mini:'Outfit',judul:'Foto 1',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  {key:'asset_p8',atas:'POV selfie vlog sambil berjalan, outfit terlihat sampai sepatu.',nama:'Stroll',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Trotoar batu abu-abu di luar ruangan',video:VIDEO_A8,lencana:['Khusus fashion'],
   desk:'Video outfit 8 detik gaya selfie sambil berjalan dari 1 foto outfit.',
   bahan:[{src:'media/asset-p8-foto1-v2.jpg',mini:'Outfit',judul:'Foto 1',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 23 Des 2026 (permintaan user): Asset p_9, teks lewat promptAssetP9(); ada langkah Arahan */
  {key:'asset_p9',atas:'Video fokus produk, hanya tangan yang terlihat. Lokasinya dari foto 1.',nama:'Hands-On',rumah:true,bagian:'Asset',mode:'satu',asset:true,tanpaLokasi:true,arahan:true,video:VIDEO_A9,lencana:['Cocok semua produk','Gaya video yang berfokus pada produk dengan berbagai transisi'],
   desk:'Siapkan foto 1 lokasi dan foto 2 produk.',
   bahan:[{src:'media/asset-p9-foto1.jpg',mini:'Lokasi',judul:'Foto 1',ket:'Lokasi',kelas:''},
          {src:'media/asset-p9-foto2.jpg',mini:'Produk',judul:'Foto 2',ket:'Produk',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Lokasi), lalu Foto 2 (Produk).',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:true},
  /* 24 Des 2026 (permintaan user): Asset p_10 = vlog 2 karakter yang sama-sama bicara, teks lewat promptAssetDuo() */
  {key:'asset_p10',atas:'Vlog selfie: dua karakter ngobrol sambil memperlihatkan produk.',nama:'Duo Talk',rumah:true,bagian:'Asset',mode:'satu',asset:true,arahan:true,duo:true,video:'media/asset-p10-video.mp4',lencana:['Cocok semua produk','Gaya video karakter 1 dan karakter 2 bicara, dan karakter 2 yang memegang/menampilkan produk'],
   desk:'Siapkan foto 1 karakter yang membuka vlog, foto 2 karakter pemakai produk, dan foto 3 produk.',
   bahan:[{src:'media/asset-p10-foto1.jpg',mini:'Karakter 1',judul:'Foto 1',ket:'Karakter 1',kelas:''},
          {src:'media/asset-p10-foto2.jpg',mini:'Karakter 2',judul:'Foto 2',ket:'Karakter 2',kelas:''},
          {src:'media/asset-p10-foto3.jpg',mini:'Produk',judul:'Foto 3',ket:'Produk',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter 1), Foto 2 (Karakter 2), lalu Foto 3 (Produk) sesuai urutan itu, lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:false},
  /* Asset p_11: teks lewat promptOutfitKarakter(); step Teks hook, Arahan, Lokasi */
  {key:'asset_p11',atas:'Karakter berjalan anggun memakai outfit, direkam dari bawah.',nama:'Runway',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Jalan aspal abu-abu, tembok putih rendah, pohon hijau besar, bangunan beratap hijau, cahaya matahari cerah. semuanya blur total dibelakang(bokeh)',video:VIDEO_A11,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 karakter dan foto 2 outfit.',
   bahan:[{src:'media/asset-p11-foto1-v2.jpg',mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:'pb-tp-sheet'},
          {src:'media/asset-p11-foto2-v2.jpg',mini:'Outfit',judul:'Foto 2',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter) lalu Foto 2 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_12 (24 Des 2026): teks lewat promptOutfitLempar(); step Teks hook, Arahan, Lokasi */
  {key:'asset_p12',atas:'Karakter melempar outfit ke kamera, lalu muncul sudah memakainya.',nama:'Magic',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Ruangan dengan dinding abu tua dan krem, hiasan dinding logam, cermin berdiri di kiri, karpet abu-abu',video:VIDEO_A12,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 karakter dan foto 2 outfit.',
   bahan:[{src:'media/asset-p11-foto1.jpg',mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:''},
          {src:'media/asset-p12-foto2.jpg',mini:'Outfit',judul:'Foto 2',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter) lalu Foto 2 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_13 (24 Des 2026): teks lewat promptOutfitFlash(); step Teks hook, Arahan, Lokasi */
  {key:'asset_p13',atas:'Mirror selfie dengan flash menyala, outfit terlihat sampai kaki.',nama:'Flash',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Ruangan kamar estetik yang lampunya sedikit redup, dan terlihat bayangan karakter dibelakangnya',video:VIDEO_A13,lencana:['Khusus fashion'],
   desk:'Video outfit 8 detik gaya mirror selfie dari 1 foto outfit.',
   bahan:[{src:'media/asset-p13-foto1.jpg',mini:'Outfit',judul:'Foto 1',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_14 (25 Des 2026): video outfit fokus bawahan, teks lewat promptOutfitBawahan(); step Teks hook, Arahan, Lokasi (bisa foto) */
  {key:'asset_p14',atas:'Fokus bawahan dari sudut rendah, ganti pose tiap 2 detik.',nama:'Hemline',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Halaman luar dengan paving abu-abu pola zig-zag, garis kerikil putih, tembok abu-abu, jendela kayu gelap, dan kursi hitam di belakang',video:VIDEO_A14,lencana:['Khusus fashion'],
   desk:'Video outfit bawahan 8 detik dari 1 foto outfit.',
   bahan:[{src:'media/asset-p14-foto1.jpg',mini:'Outfit',judul:'Foto 1',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_15 (25 Des 2026): foto 1 karakter, 2 outfit, 3 lokasi (tanpa langkah Lokasi), teks lewat promptOutfitAdegan() */
  {key:'asset_p15',atas:'Video fashion 8 adegan, ganti pose tiap detik. Lokasinya dari foto 3.',nama:'Lookbook',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,tanpaLokasi:true,lokasiAwal:'',video:VIDEO_A15,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 karakter, foto 2 outfit, dan foto 3 lokasi.',
   bahan:[{src:'media/asset-p15-foto1.jpg',mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:''},
          {src:'media/asset-p15-foto2.jpg',mini:'Outfit',judul:'Foto 2',ket:'Outfit',kelas:''},
          {src:'media/asset-p15-foto3.jpg',mini:'Lokasi',judul:'Foto 3',ket:'Lokasi',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter), Foto 2 (Outfit), lalu Foto 3 (Lokasi), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_16 (30 Des 2026): foto 1 karakter, 2 outfit (digantung di hanger lalu dipakai), teks lewat promptOutfitHanger(); step Teks hook, Arahan, Lokasi (bisa foto = foto 3) */
  {key:'asset_p16',atas:'Outfit diperlihatkan di hanger, lalu karakter muncul sudah memakainya dengan pose anggun.',nama:'Atelier',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Di dalam rumah klasik mewah bernuansa emas, cokelat tua, dan krem. Di kiri ada lemari gantung berukir emas berpintu kaca gelap berisi peralatan saji, serta bufet panjang berukir emas dengan permukaan marmer cokelat mengilap. Di atas bufet ada kotak hias putih dan botol pompa. Latar belakang berupa pintu tinggi berbingkai emas dengan pilar ukir, di kanan sebagian sofa kulit klasik, lantai krem terang',video:VIDEO_A16,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 karakter dan foto 2 outfit.',
   bahan:[{src:'media/asset-p16-foto1.jpg',mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:'pb-tp-sheet'},
          {src:'media/asset-p16-foto2.jpg',mini:'Outfit',judul:'Foto 2',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter) lalu Foto 2 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_17 (30 Des 2026): 1 foto outfit, wajah di luar frame, teks lewat promptOutfitDagu(); step Teks hook, Arahan, Lokasi (bisa foto = foto 2) */
  {key:'asset_p17',atas:'Video outfit tanpa wajah: berganti dari seluruh badan ke detail outfit dengan pose anggun.',nama:'Couture',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Di dalam rumah klasik mewah bernuansa emas, cokelat tua, dan krem. Di kiri ada lemari gantung berukir emas berpintu kaca gelap berisi peralatan saji, serta bufet panjang berukir emas dengan permukaan marmer cokelat mengilap. Di atas bufet ada kotak hias putih dan botol pompa. Latar belakang berupa pintu tinggi berbingkai emas dengan pilar ukir, di kanan sebagian sofa kulit klasik, lantai krem terang',video:VIDEO_A17,lencana:['Khusus fashion'],
   desk:'Video outfit 8 detik dari 1 foto outfit.',
   bahan:[{src:'media/asset-p17-foto1.jpg',mini:'Outfit',judul:'Foto 1',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_19 (31 Des 2026): duet transisi outfit. Foto 1 & 2 karakter, 3 & 4 outfit, lokasi bisa foto = foto 5; teks lewat promptOutfitDuet() */
  {key:'asset_p19',atas:'Dua karakter saling mengomentari outfit, lompat, lalu outfitnya berganti lewat transisi cut.',nama:'Duet',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Kamar tidur modern minimalis yang luas dengan dinding panel hitam bergaris vertikal, plafon putih bertingkat, kipas angin hitam, AC putih, lantai abu-abu gelap, tempat tidur berseprai biru keabu-abuan dengan boneka, meja samping gelap dengan lampu meja krem, pencahayaan alami yang lembut, suasana rumahan yang rapi dan nyaman',video:VIDEO_A19,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 & 2 karakter, foto 3 & 4 outfit.',
   bahan:[{src:'media/asset-p19-foto1.jpg',mini:'Karakter 1',judul:'Foto 1',ket:'Karakter pertama',kelas:'pb-tp-sheet'},
          {src:'media/asset-p19-foto2.jpg',mini:'Karakter 2',judul:'Foto 2',ket:'Karakter kedua',kelas:'pb-tp-sheet'},
          {src:'media/asset-p19-foto3.jpg',mini:'Outfit 1',judul:'Foto 3',ket:'Outfit karakter 1',kelas:''},
          {src:'media/asset-p19-foto4.jpg',mini:'Outfit 2',judul:'Foto 4',ket:'Outfit karakter 2',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter 1), Foto 2 (Karakter 2), Foto 3 (Outfit Karakter 1), lalu Foto 4 (Outfit Karakter 2), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_20 (31 Des 2026): selfie, kamera ditutup tangan, lalu outfit berganti. Foto 1 karakter, 2 outfit, lokasi bisa foto = foto 3; teks lewat promptOutfitTutup() */
  {key:'asset_p20',atas:'Selfie dari sudut atas, kamera ditutup tangan, lalu muncul memakai outfit baru.',nama:'Eclipse',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Interior kabin mobil modern dan mewah dengan plafon abu-abu, sunroof kaca lebar, jok kulit hitam, pepohonan hijau rindang terlihat dari jendela dan atap, cahaya alami siang hari yang lembut',video:VIDEO_A20,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 karakter dan foto 2 outfit.',
   bahan:[{src:'media/asset-p20-foto1.jpg',mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:'pb-tp-sheet'},
          {src:'media/asset-p20-foto2.jpg',mini:'Outfit',judul:'Foto 2',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter) lalu Foto 2 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_21 (2 Jan 2027): outfit di hanger didekatkan ke kamera sampai gelap, transisi cut, ditutup mirror selfie. Foto 1 karakter, 2 outfit, lokasi bisa foto = foto 3; teks lewat promptOutfitReveal() */
  {key:'asset_p21',atas:'Outfit di hanger didekatkan ke kamera, lalu karakter muncul memakainya dan mirror selfie.',nama:'Reveal',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Ruangan dengan latar tirai satin cokelat marun yang jatuh berlipat-lipat, bagian atasnya dihiasi valance bergelombang senada dengan pinggiran anyaman emas tembaga dan deretan rumbai. Plafon putih berprofil, di sudut kiri bawah ada furnitur berukir warna emas dengan sedikit rumput pampas kering. Pencahayaan hangat dan lembut dari depan, suasana elegan klasik',video:VIDEO_A21,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 karakter dan foto 2 outfit.',
   bahan:[{src:'media/asset-p21-foto1.jpg',mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:'pb-tp-sheet'},
          {src:'media/asset-p21-foto2.jpg',mini:'Outfit',judul:'Foto 2',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter) lalu Foto 2 (Outfit), lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_22 (2 Jan 2027): lensa ditutup telapak tangan, transisi cut di detik 3,5. Durasi 8/10/14 detik (step Durasi). Foto 1 karakter, 2 outfit, lokasi bisa foto = foto 3; teks lewat promptOutfitTelapak() */
  {key:'asset_p22',atas:'Telapak tangan menutup lensa, lalu karakter muncul memakai outfit baru sambil membawa tas.',nama:'Switch',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Ruangan dengan latar tirai satin cokelat marun yang jatuh berlipat-lipat, bagian atasnya dihiasi valance bergelombang senada dengan pinggiran anyaman emas tembaga dan deretan rumbai. Plafon putih berprofil, di sudut kiri bawah ada furnitur berukir warna emas dengan sedikit rumput pampas kering. Pencahayaan hangat dan lembut dari depan, suasana elegan klasik',durasiSelfie:[['8','8 detik'],['10','10 detik'],['14','14 detik']],video:VIDEO_A22,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 karakter dan foto 2 outfit.',
   bahan:[{src:'media/asset-p22-foto1.jpg',mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:'pb-tp-sheet'},
          {src:'media/asset-p22-foto2.jpg',mini:'Outfit',judul:'Foto 2',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter) lalu Foto 2 (Outfit), lalu tempel prompt (Video, 9:16, durasi sesuai pilihan).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* Asset p_23 (2 Jan 2027): transisi kipas di detik 4,5. Durasi 8/10/14 detik. Foto 1 karakter, 2 outfit, lokasi bisa foto = foto 3; teks lewat promptOutfitKipas() */
  {key:'asset_p23',atas:'Kipas dibuka di samping wajah, dan seketika karakter sudah memakai outfit baru.',nama:'Bloom',rumah:true,bagian:'Asset',mode:'satu',selfie:true,vidOutfit:true,lokasiAwal:'Gazebo kayu berwarna gelap di alam terbuka dengan rangka atap kayu, tiang cokelat kehitaman, pagar kayu bilah horizontal di belakang, dan lantai panggung dari papan kayu tua, di depannya tanah berumput dengan daun kering. Di belakangnya hamparan rumput hijau, pepohonan rindang, saung kecil beratap putih di kejauhan, dan langit mendung kebiruan. Cahaya alami siang hari yang lembut, suasana sejuk dan tenang',durasiSelfie:[['8','8 detik'],['10','10 detik'],['14','14 detik']],video:VIDEO_A23,lencana:['Khusus fashion'],
   desk:'Siapkan foto 1 karakter dan foto 2 outfit.',
   bahan:[{src:'media/asset-p23-foto1.jpg',mini:'Karakter',judul:'Foto 1',ket:'Karakter utama',kelas:'pb-tp-sheet'},
          {src:'media/asset-p23-foto2.jpg',mini:'Outfit',judul:'Foto 2',ket:'Outfit',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter) lalu Foto 2 (Outfit), lalu tempel prompt (Video, 9:16, durasi sesuai pilihan).',
   awal:{dur:8,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:false,banyak:false},
  /* 30 Des 2026 (permintaan user): Asset semua produk, karakter 1 merekam karakter 2 (8 detik). Step & 2 prompt sama seperti Duo Talk, teks lewat promptAssetDuo() */
  {key:'asset_p18',atas:'Karakter 1 merekam karakter 2 yang memperlihatkan produk, kamera bergantian ke yang sedang bicara.',nama:'Candid',rumah:true,bagian:'Asset',mode:'satu',asset:true,arahan:true,duo:true,rekam:true,
   /* 30 Des 2026 (permintaan user): lokasi bawaan Candid tetap, bukan "AI sesuaikan" */
   lokasiBawaan:'Di dalam rumah klasik mewah bernuansa emas, cokelat tua, dan krem. Di kiri ada lemari gantung berukir emas berpintu kaca gelap berisi peralatan saji, serta bufet panjang berukir emas dengan permukaan marmer cokelat mengilap. Di atas bufet ada kotak hias putih dan botol pompa. Latar belakang berupa pintu tinggi berbingkai emas dengan pilar ukir, di kanan sebagian sofa kulit klasik, lantai krem terang',
   lokasiBawaanEn:'inside a classic luxury house in gold, dark brown, and cream tones. On the left there is a gold-carved wall cabinet with dark glass doors holding serving ware, and a long gold-carved buffet with a glossy brown marble top. On the buffet there is a white decorative box and a pump bottle. The background is a tall gold-framed door with carved pillars, part of a classic leather sofa on the right, and a light cream floor',
   video:'media/asset-p18-video.mp4',lencana:['Cocok semua produk'],
   desk:'Siapkan foto 1 karakter yang merekam, foto 2 karakter pemakai produk, dan foto 3 produk.',
   bahan:[{src:'media/asset-p18-foto1.jpg',mini:'Karakter 1',judul:'Foto 1',ket:'Karakter 1',kelas:'pb-tp-sheet'},
          {src:'media/asset-p18-foto2.jpg',mini:'Karakter 2',judul:'Foto 2',ket:'Karakter 2',kelas:'pb-tp-sheet'},
          {src:'media/asset-p18-foto3.jpg',mini:'Produk',judul:'Foto 3',ket:'Produk',kelas:''}],
   catatan:'',
   unggah:'Upload Foto 1 (Karakter 1), Foto 2 (Karakter 2), lalu Foto 3 (Produk) sesuai urutan itu, lalu tempel prompt (Video, 9:16, 8 detik).',
   awal:{dur:16,pitch:'teman',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true,banyak:false}
];
/* 29 Des 2026: daftar video galeri, dipakai pengunduh otomatis (fitur/panduan-tur-pertama-kali.js) supaya video
   Asset & Frame ikut tersimpan di HP. Template baru otomatis ikut. Urutan = Asset dulu (yang pertama dilihat). */
window.pbDaftarVideoTemplate=function(){
  function urut(t){return t.rumah?(t.bagian==='Asset'?0:1):2;}
  return TEMPLATES.slice().sort(function(a,b){return urut(a)-urut(b);}).map(function(t){return t.video;}).filter(Boolean);
};

/* ── pilihan: [nilai, label, keterangan]. Nilai sama dengan chip di wizard, jadi mesin prompt mengenalinya ── */
var DURASI=[['16','16 detik','2 klip: hook, CTA'],['24','24 detik','3 klip: hook, cerita, CTA']];
/* p_4–p_7: lama Teks hook tampil di layar (detik 0 sampai N). Bawaan 3; user mengubahnya lewat angka, paling kecil 1 dan paling besar sepanjang video. */
var HOOK_DUR_AWAL=3;
var GENDER=[['male','Laki-laki'],['female','Perempuan']];
var USIA=[['child, approximately 5-10 years old','Anak-anak','5–10 th'],['teenager, approximately 15-20 years old','Remaja','15–20 th'],['young adult, approximately 20-30 years old','Dewasa muda','20–30 th'],['adult, approximately 30-45 years old','Dewasa','30–45 th'],['middle-aged adult, approximately 45-60 years old','Paruh baya','45–60 th']];
var LOKASI=[['ruang tamu mewah','Ruang tamu mewah'],['kamar tidur estetik','Kamar tidur estetik'],['dapur minimalis modern','Dapur minimalis'],['taman outdoor rumah','Taman outdoor'],['cafe estetik','Cafe estetik']];
var LIGHTING=[['cahaya ruangan natural','Ruangan natural'],['golden hour sore hari','Golden hour sore'],['cahaya lampu hangat malam hari','Lampu hangat malam'],['cahaya jendela pagi hari','Jendela pagi']];
var GAYA=[['teman','Ngobrol sama teman']];
var AKSEN=[['casual Jakarta accent','Indonesia'],['light Medan accent','Anak Medan'],['light Malaysian accent','Malaysia']];
var CARA=[['manual','Isi sendiri','Kamu tulis ucapannya'],['ai','Dibantu AI','AI yang isi']];
// penonton untuk "Dibantu AI": nilainya sama dengan preset Target Audience di wizard
var TARGET=[['Gen Z women','Gen Z perempuan'],['bunda','Bunda-bunda']];
var SENDIRI='__sendiri';
// gaya hook di "Lanjutan": nilainya sama dengan wizard (_vbHookDirectiveInline)
var HOOK_GAYA=[['psikologis','Hook Psikologis'],['murah','Hook Harga Murah'],['heboh','Hook Super Heboh'],['custom','Isi sendiri']];

/* ── isian wajib: nama pendek (di bar bawah), pesan kalau kosong, dan pembagian per bagian ──
   Kunci isian per produk ditulis 'nama.indeks' (mis. 'produk.0', 'hook.1'); kunci bersama tanpa titik. */
var NAMA={foto:'Foto produk',produk:'Nama produk',lokasiAset:'Lokasi',gender:'Jenis kelamin',age:'Usia',lokasi:'Lokasi',lighting:'Cahaya',cara:'Cara isi dialog',target:'Target penonton',hook:'Dialog hook',story:'Dialog cerita',cta:'Dialog CTA',narasi:'Narasi'};
var PESAN={foto:'Tambahkan foto produk dulu ya',produk:'Isi nama produknya dulu ya',lokasiAset:'Tulis lokasinya dulu ya',gender:'Pilih jenis kelamin karakter',age:'Pilih usia karakter',lokasi:'Pilih lokasi, atau tulis sendiri',lighting:'Pilih cahaya, atau tulis sendiri',cara:'Pilih dulu: isi sendiri atau dibantu AI',target:'Pilih target penonton, atau tulis sendiri',hook:'Dialog hook belum diisi',story:'Dialog cerita belum diisi',cta:'Dialog CTA belum diisi',narasi:'Narasi belum diisi'};
var BAGIAN={1:['produk','foto'],2:['gender','age','lokasi','lighting'],3:['cara','target','hook','story','cta','narasi']};
var KOLOM_ITEM=['produk','hook','story','cta','narasi','keunggulan','topik','hookCustom']; // isian yang disimpan per produk

/* ── state: tiap template punya isian sendiri, jadi pindah template tidak saling menimpa ── */
// simpan isian yang sudah jadi prompt (foto tidak ikut, terlalu besar)
function awet(){
  try{if(!S||!S.tpl)return;var n='pb_tpl_hasil_'+S.tpl;
    if(!S.diHasil){localStorage.removeItem(n);return;}
    localStorage.setItem(n,JSON.stringify({S:S,p10:T().dua?P10:null},function(k,v){return typeof v==='string'&&v.length>2000&&v.indexOf('data:')===0?'':v;}));
  }catch(e){}
}
var AWET_T;['input','click'].forEach(function(j){document.addEventListener(j,function(){clearTimeout(AWET_T);AWET_T=setTimeout(function(){if(S&&S.diHasil)awet();},400);},true);});
var SIMPAN={},SIBUK=false; // SIBUK = "Dibantu AI" sedang berjalan
function dataTemplate(key){for(var i=0;i<TEMPLATES.length;i++)if(TEMPLATES[i].key===key)return TEMPLATES[i];return TEMPLATES[0];}
function itemBaru(){return {produk:'',hook:'',story:'',cta:'',narasi:'',keunggulan:'',topik:'',hookType:'',hookCustom:'',foto:null,fotoKe:0,ai:null,lama:'',charOvr:{},revisiBackup:null};}
/* 1 Jan 2027 (permintaan user): semua efek video (tulisan estetik, sound effect, emotikon) MATI di semua template; user yang
   mau memakainya menyalakan sendiri di isian. */
function efekAwal(){return {aesthetic:false,sfx:false,vis:false};}
// Asset p_10: tiap klip 4-6 baris bergantian (karakter 1, karakter 2, dst); "-" = baris dikosongkan
var DUO_LABEL=['Dialog 1','Dialog 2','Dialog 3','Dialog 4','Dialog 5 (opsional)','Dialog 6 (opsional)'];
function baru(t){CV={};var d=isianAwal(t);if(t.duo)d.cara='manual';return d;} // 30 Des 2026 (permintaan user): Duo Talk & Candid mulai kosong, user isi sendiri
function isianAwal(t){return {tpl:t.key,items:[itemBaru()],dur:t.awal.dur,hookDur:HOOK_DUR_AWAL,outfit:'',arahan:'',lokTeks:t.lokasiAwal||'',gender:'',age:'',lokasi:'',lighting:'',pitch:t.awal.pitch,accent:t.awal.accent,nada:t.awal.nada||'',
  sendiri:{lokasi:false,lighting:false,target:false,lokasiAset:false},teks:{lokasi:'',lighting:'',target:'',lokasiAset:''},
  efek:efekAwal(),efekManual:true,lokasiAset:'ai',
  cara:t.pilihSkrip?'ai':'',aksenAI:'',target:'',sapaan:'',lanjutan:false,idRiwayat:'',namaRiwayat:'',
  hasil:[],sudah:[],sudahAI:[],dariAI:false};}
function isianUntuk(key){
  var t=dataTemplate(key),d=SIMPAN[key];
  if(!d){d=baru(t); // app dibuka ulang: pulihkan template yang prompt-nya sudah jadi
    try{var v=JSON.parse(localStorage.getItem('pb_tpl_hasil_'+key));if(v&&v.S&&v.S.diHasil){Object.assign(d,v.S);if(!v.S.efekManual)d.efek=efekAwal(); /* simpanan lama: efek ikut dimatikan */if(v.p10)Object.assign(P10,v.p10);}}catch(e){}
    SIMPAN[key]=d;}
  if(t.rumah){d.pitch=t.awal.pitch;selarasAksen(d);} // gaya bicara terkunci di template rumah; aksen: lihat selarasAksen
  return d;
}
/* 8 Des 2026 (permintaan user): di template rumah (p_1, p_2, Produk Editorial) aksen BISA dipilih di isian HANYA kalau skripnya
   "Dibantu AI" (pilihan disimpan di d.aksenAI), karena AI menulis skripnya dengan aksen itu. Skrip "Isi sendiri" tetap memakai aksen
   bawaan template (t.awal.accent) dan aksennya diubah lewat ikon pensil di layar Hasil. */
function selarasAksen(d){
  var t=dataTemplate(d.tpl);
  if(!t.rumah)return;
  d.accent=(d.cara==='ai')?(d.aksenAI||t.awal.accent):t.awal.accent;
}
var S=isianUntuk(TEMPLATES[0].key);
function T(){return dataTemplate(S.tpl);}

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function toast(m,t){try{if(typeof showToast==='function')showToast(m,t||'info');}catch(e){}}

/* ───────── BAHASA HASIL PROMPT TEMPLATE (27 Des 2026, permintaan user) ─────────
   Admin (pbIsAdmin) melihat prompt berbahasa Indonesia, semua user lain berbahasa Inggris.
   Tiap penyusun prompt punya pasangan bahasa lain TEPAT DI BAWAHNYA (en... = Inggris, id... = Indonesia).
   KALAU TEKS PROMPT DIUBAH, UBAH DUA-DUANYA.
   Tidak diterjemahkan: dialog/skrip, teks hook, nama produk, dan isian yang diketik user sendiri. */
function adminPrompt(){try{return typeof pbIsAdmin==='function'&&pbIsAdmin();}catch(e){return false;}}
var EN_TEKS_ESTETIK='A few aesthetic text overlays appear to make the video more visually interesting, and the text shown when the video starts is a catchy hook that fits the product and the script. Make sure the text does not cover the product or the character.';
var EN_TEKS_ESTETIK_PENDEK='A few aesthetic text overlays appear to make the video more visually interesting. Make sure the text does not cover the product or the character.';
var EN_TEKS_BAHASA='The text is in Indonesian.';
var EN_SFX='sound effect: a sound effect plays when the aesthetic text appears';
var EN_VISUAL='visual: a few cute emoticons appear at certain moments';
function enEfek(pendek,produkSaja){
  var e=[];
  if(S.efek.aesthetic){
    var t=pendek?EN_TEKS_ESTETIK_PENDEK:EN_TEKS_ESTETIK;
    if(produkSaja)t=t.replace('the product or the character.','the product.');
    e.push(t+' '+EN_TEKS_BAHASA);
  }
  if(S.efek.sfx)e.push(EN_SFX);
  if(S.efek.vis)e.push(EN_VISUAL);
  return e;
}
function enJk(g){return g==='male'?'Male':'Female';}
var EN_USIA=['child','teenager','young adult','adult','middle-aged adult']; // urutan sama dengan USIA
function enUsia(age){return umurN(age,20)+' years old';}
// Umur = angka pertama dari rentang usia (20–30 th -> 20)
function umurN(age,awal){for(var q=0;q<USIA.length;q++)if(USIA[q][0]===age)return parseInt(USIA[q][2],10);return awal;}
// Nada suara: [id, label, kalimat Indonesia, kalimat Inggris]; yang pertama bawaan
var NADA=[
  ['santai','Santai','santai, kesannya kayak ngobrol sama teman sendiri.','relaxed, like chatting with your own friend.'],
  ['marah','Marah','teriak-teriak, kesannya marah-marah.','shouting, sounding angry.'],
  ['heboh','Heboh','heboh dan antusias, kesannya kayak baru nemu barang yang keren banget.','hyped and enthusiastic, like having just found something really cool.'],
  ['bisik','Berbisik','berbisik pelan, kesannya lagi membocorkan rahasia.','whispering softly, like leaking a secret.'],
  ['panik','Panik','bicara cepat dan panik, kesannya takut kehabisan.','talking fast and panicky, afraid it will sell out.']
];
function nadaPilih(no){var v=no===2?S.nada2:S.nada;for(var i=1;i<NADA.length;i++)if(NADA[i][0]===v)return NADA[i];return NADA[0];}
// gaya kalimat tiap nada untuk AI penulis dialog
var NADA_GAYA={santai:'ngobrol biasa antar teman',marah:'ngegas dan protes, kalimat pendek, tanpa kata kasar',heboh:'antusias, banyak seruan',bisik:'seperti membocorkan rahasia',panik:'buru-buru dan cemas, tanpa mengarang soal stok atau diskon'};
function nadaAturan(a,b){return 'NADA (wajib terasa di pilihan kata dan tanda baca, diutamakan di atas gaya contoh, tetap dipertahankan saat diperbaiki): '+a+' = '+nadaPilih(1)[1]+' ('+NADA_GAYA[nadaPilih(1)[0]]+'); '+b+' = '+nadaPilih(2)[1]+' ('+NADA_GAYA[nadaPilih(2)[0]]+').';}
function nadaId(no){return nadaPilih(no)[2];}
function nadaEn(no){return nadaPilih(no)[3];}
function enNada(no){return '- Tone: '+nadaEn(no)+'\n';}
function enAksen(a){return a==='light Malaysian accent'?'Malaysian Malay':(a==='light Medan accent'?'Medan accent (Indonesian)':(!a||/jakarta|neutral/i.test(a)?'Indonesian':a));}
var EN_LOKASI_AWAL={ // terjemahan lokasiAwal template; lokasi yang diubah user dipakai apa adanya
  asset_p23:'A dark wooden gazebo outdoors with a timber roof frame, blackish-brown posts, a horizontal slatted wooden railing at the back, and a raised deck of weathered planks, with grassy ground and dry leaves in front. Behind it are a stretch of green grass, lush trees, a small white-roofed hut in the distance, and a bluish overcast sky. Soft natural daylight, a cool and calm mood',
  asset_p22:'A room with a maroon-brown satin curtain backdrop falling in deep folds, topped by a matching scalloped valance with copper-gold braided trim and a row of tassels. White moulded ceiling, gold carved furniture with a few dried pampas grass stems in the lower left corner. Warm, soft light from the front, an elegant classic mood',
  asset_p21:'A room with a maroon-brown satin curtain backdrop falling in deep folds, topped by a matching scalloped valance with copper-gold braided trim and a row of tassels. White moulded ceiling, gold carved furniture with a few dried pampas grass stems in the lower left corner. Warm, soft light from the front, an elegant classic mood',
  asset_p20:'Modern luxury car cabin interior with a grey headliner, a wide glass sunroof, black leather seats, lush green trees visible through the windows and roof, soft natural daylight',
  asset_p19:'Spacious modern minimalist bedroom with black vertically striped wall panels, a white tiered ceiling, a black ceiling fan, a white air conditioner, a dark grey floor, a bed with blue-grey sheets and stuffed toys, a dark side table with a cream table lamp, soft natural lighting, a tidy and comfortable home atmosphere',
  asset_p7:'Cramped fitting room, white walls, a grey door at the back, wooden floor, a black basket partly cut off at the bottom left',
  asset_p8:'Outdoor grey stone sidewalk',
  asset_p11:'Grey asphalt road, low white wall, large green tree, green-roofed building, bright sunlight. Everything totally blurred in the background (bokeh)',
  asset_p12:'Room with dark grey and cream walls, metal wall decor, a standing mirror on the left, grey carpet',
  asset_p13:'Aesthetic bedroom with slightly dim light, with the character\'s shadow visible behind them',
  asset_p14:'Outdoor yard with grey zig-zag paving, a line of white gravel, grey wall, dark wooden window, and a black chair at the back',
  asset_p16:'Inside a classic luxury house in gold, dark brown, and cream tones. On the left there is a gold-carved wall cabinet with dark glass doors holding serving ware, and a long gold-carved buffet with a glossy brown marble top. On the buffet there is a white decorative box and a pump bottle. The background is a tall gold-framed door with carved pillars, part of a classic leather sofa on the right, and a light cream floor',
  asset_p17:'Inside a classic luxury house in gold, dark brown, and cream tones. On the left there is a gold-carved wall cabinet with dark glass doors holding serving ware, and a long gold-carved buffet with a glossy brown marble top. On the buffet there is a white decorative box and a pump bottle. The background is a tall gold-framed door with carved pillars, part of a classic leather sofa on the right, and a light cream floor'
};
function enLokasiVid(){
  var l=lokasiVid(),k=T().key;
  return (EN_LOKASI_AWAL[k]&&rapikanIsian(l)===rapikanIsian(T().lokasiAwal))?EN_LOKASI_AWAL[k]:l;
}

/* ───────── teks prompt p_4 Mirror Selfie (permintaan user, 9 Des 2026) ─────────
   Khusus fashion. Prompt tetap (bahasa Inggris), 10 detik, 1 klip. User hanya mengisi Teks hook: kalau diisi, kalimat tulisan estetik
   detik 0-N ditambahkan di akhir (N = durasi tampil yang diatur user lewat angka, bawaan 3: lihat durHook). Tidak lewat _vbBuildFlowText
   dan tidak ada suara/narasi. */
// lama Teks hook tampil: angka dari user, paling kecil 1 dan paling besar sepanjang video; kosong / tidak sah = bawaan
function durHook(){
  var n=parseInt(S.hookDur,10),mak=+S.dur||10;
  if(!(n>=1))n=HOOK_DUR_AWAL;
  return Math.min(n,mak);
}
/* p_8 (permintaan user, 13 Des 2026): jenis outfit wajib diisi user. Kosong = penanda [jenis outfit] (prompt belum bisa disalin, lihat outfitKosong). */
function outfitKosong(){return !!(T()&&T().outfit&&!String(S.outfit||'').trim());}
function outfitTeks(){
  var o=String(S.outfit||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().toLowerCase();
  return o||(adminPrompt()?'[jenis outfit]':'[outfit type]');
}
/* p_8: teks dari user apa adanya, diterjemahkan ke Inggris tanpa tambahan. Detik 8-10 hanya ada di versi 10 detik. */
function promptP8(){
  if(adminPrompt())return idP8();
  var o=outfitTeks(),p=[
    'A natural, ordinary video recording, not a professional studio shoot. Just make it natural.',
    'Seconds 0-0.5: The video starts with the character not in the frame, meaning the opening frame shows only an empty location.\n'
    +'Seconds 0.5-3: The '+o+' worn by the character in the reference photo appears, already on a hanger, held with two hands. The character shows the '+o+' from the side, holding the hanger part, so the '+o+' looks exactly like the reference photo and faces the camera. Only the clothing and the hands are visible. The character\'s face is not visible yet. Do not add anything to, or remove anything from, the '+o+' that is not in the reference photo. It must be 100% the same '+o+' as in the reference photo.\n'
    +'Seconds 3-6: The character tidies the outfit with natural human movements.\n'
    +'Seconds 6-8: The character gently flutters the bottom part or the sleeves of the outfit with both hands, then lets go until the fabric falls naturally.'
  ];
  if(+S.dur===10)p[1]+='\nSeconds 8-10: The character stands with one hand on the waist, the body slightly tilted to the side, then shows the outfit from the front and from the side.';
  p.push('Camera: still.\n'
    +'No music. No physical camera and no physical phone visible in the frame. The character does not speak and makes no sound at all.');
  return p;
}
function idP8(){
  var o=outfitTeks(),p=[
    'Rekaman video yang natural dan biasa saja, bukan pemotretan studio profesional. Buat senatural mungkin.',
    'Detik 0-0.5: Video dimulai dengan karakter belum ada di dalam frame, artinya frame pembuka hanya menampilkan lokasi kosong.\n'
    +'Detik 0.5-3: '+o+' yang dipakai karakter di foto referensi muncul, sudah tergantung di hanger dan dipegang dengan dua tangan. Karakter memperlihatkan '+o+' dari samping sambil memegang bagian hanger, sehingga '+o+' terlihat persis seperti di foto referensi dan menghadap kamera. Yang terlihat hanya pakaian dan tangan. Wajah karakter belum terlihat. Jangan menambah atau mengurangi apa pun pada '+o+' yang tidak ada di foto referensi. Harus 100% '+o+' yang sama seperti di foto referensi.\n'
    +'Detik 3-6: Karakter merapikan outfit dengan gerakan manusia yang natural.\n'
    +'Detik 6-8: Karakter mengibaskan pelan bagian bawah atau lengan outfit dengan kedua tangan, lalu melepasnya sampai kain jatuh secara alami.'
  ];
  if(+S.dur===10)p[1]+='\nDetik 8-10: Karakter berdiri dengan satu tangan di pinggang, badan sedikit miring ke samping, lalu memperlihatkan outfit dari depan dan dari samping.';
  p.push('Kamera: diam.\n'
    +'Tanpa musik. Tidak ada kamera fisik dan tidak ada HP fisik yang terlihat di dalam frame. Karakter tidak berbicara dan tidak mengeluarkan suara sama sekali.');
  return p;
}
/* p_9 (permintaan user, 13 Des 2026): teks dari user apa adanya, diterjemahkan ke Inggris tanpa tambahan. 8 detik. */
function promptP9(){
  if(adminPrompt())return idP9();
  return [
    'A natural, ordinary video recording, not a professional studio shoot. Just make it natural.',
    'This is a mirror selfie video. The character stands in front of the mirror and holds a phone with one hand. The framing is cropped from above the nose down to the feet, so the character\'s face is never visible from the first second until the video ends.',
    'Seconds 0-2: The character stands upright facing the mirror, one hand raised holding the phone, the other hand down at the side. The body is slightly tilted.\n'
    +'Seconds 2-4: The free hand rises and tidies the bottom edge of the outfit at the waist.\n'
    +'Seconds 4-6: The free hand comes down to the side. The body faces the front, then tilts slightly, showing the outfit from the front.\n'
    +'Seconds 6-8: The character stands upright and still, the free hand down at the side until the video ends.',
    'Camera: the phone held by the character, its position stays beside the head and barely moves. Only a slight natural hand shake.\n'
    +'The phone is slightly visible at the top edge of the frame because the character is holding it, but there is no other camera or other phone in the frame.\n'
    +'No music. The character does not speak and makes no sound at all.'
  ];
}
function idP9(){
  return [
    'Rekaman video yang natural dan biasa saja, bukan pemotretan studio profesional. Buat senatural mungkin.',
    'Ini video mirror selfie. Karakter berdiri di depan cermin dan memegang HP dengan satu tangan. Framing dipotong dari atas hidung sampai kaki, sehingga wajah karakter tidak pernah terlihat dari detik pertama sampai video selesai.',
    'Detik 0-2: Karakter berdiri tegak menghadap cermin, satu tangan terangkat memegang HP, tangan satunya turun di samping badan. Badan sedikit miring.\n'
    +'Detik 2-4: Tangan yang bebas naik dan merapikan tepi bawah outfit di bagian pinggang.\n'
    +'Detik 4-6: Tangan yang bebas turun ke samping. Badan menghadap depan, lalu sedikit miring, memperlihatkan outfit dari depan.\n'
    +'Detik 6-8: Karakter berdiri tegak dan diam, tangan yang bebas di samping badan sampai video selesai.',
    'Kamera: HP yang dipegang karakter, posisinya tetap di samping kepala dan hampir tidak bergerak. Hanya sedikit goyangan tangan yang alami.\n'
    +'HP terlihat sedikit di tepi atas frame karena dipegang karakter, tapi tidak ada kamera lain atau HP lain di dalam frame.\n'
    +'Tanpa musik. Karakter tidak berbicara dan tidak mengeluarkan suara sama sekali.'
  ];
}
/* p_10 (permintaan user, 18 Des 2026): prompt JSON mengikuti fitur Percakapan 2 Suara (_vbBuildDuaJson di video-builder-inti.js).
   User mengisi 4 baris dialog (urutan tetap: luar layar, karakter utama, luar layar, karakter utama) dan memilih suara karakter utama;
   suara luar layar otomatis kebalikannya (remaja). Bicara 3 kata per detik, jadi detik tiap dialog dihitung dari jumlah katanya
   (total lebih dari 8 detik dipadatkan, di bawahnya tidak diregangkan). Isi bawaan = dialog dari user (18 Des 2026). */
var P10_KATA_DETIK=3,P10_MIN=23,P10_MAK=25;
var P10_BAWAAN=['hah?!.. serius lu kak?','yaiyalah,, gapercaya coba cek aja keranjang bawah','guys,, cepetan cek, kita buktiin apa bener semurah itu','buruan ya, stocknya gabanyak nih'];
/* gender = suara karakter di foto; off = suara luar layar. offAuto=true: off ikut kebalikan gender sampai user memilih sendiri (bawaan: perempuan di foto, laki-laki di luar layar). */
/* mulai = siapa bicara duluan: 'off' (suara luar layar, bawaan) atau 'on' (karakter di foto); baris berikutnya bergantian. */
var P10={baris:P10_BAWAAN.slice(),gender:'female',off:'male',offAuto:true,mulai:'off'};
var P10_HINT=['Pembuka percakapan','Balasan','Tanggapan singkat','Penutup'];
P10.baris=['','','','','','','','','','','',''];P10.manual=P10.baris.slice(); // 27 Des 2026: 16 detik = 2 prompt x 6 kolom (4 wajib, 2 opsional); semua kolom mulai kosong
function p10Klip(d){return P10.baris.slice(d*6,d*6+6);}
function p10Isi(L){return [0,1,2,3,4,5].filter(function(i){return !!L[i];});}
function p10Hitung(d){return p10Klip(d).reduce(function(a,t){return a+p10Kata(t);},0);}
function p10Lebih(){return p10Hitung(0)>P10_MAK||p10Hitung(1)>P10_MAK;}
// 30 Des 2026 (permintaan user): target penonton (mis. bunda) tidak boleh dipakai kedua karakter untuk saling memanggil.
var DUO_SAPA='SAPAAN ANTAR KARAKTER: Target penonton adalah orang yang MENONTON video, bukan salah satu dari dua orang yang ngobrol. Keduanya berteman dan DILARANG saling memanggil dengan sebutan target penonton (bunda, bun, ibu, buibu, mama, mom, moms, emak, dan sejenisnya). Panggil tanpa sebutan, atau cukup "eh" atau "kak". Hanya kalau ada isian Sapaan, sapaan itu boleh dipakai di baris yang jelas bicara ke penonton.';
/* Contoh percakapan 2 orang dari user (28 Des 2026), dipakai Frame p_10 dan Asset p_9. Satu-satunya contoh di instruksi percakapan. */
var DUO_CONTOH=[
 'CONTOH (hanya untuk alur dan gaya, jangan disalin kalimatnya; produk di contoh bukan produkmu; jumlah baris dan kata TETAP ikut aturan di atas, bukan ikut contoh).',
 'Naskah pertama = gaya prompt/klip 1, naskah kedua = gaya prompt/klip 2.',
 'naskah:',
 'karakter 1: "sepatu apa sih itu?"',
 'karakter 2: "on ini?"',
 'karakter 1: "ya iyalah"',
 'karakter 2: "ini tuh sepatu slip on loh kak"',
 'karakter 1: "hah?? gimana tuh?"',
 'karakter 2: "kalo mau kemana-mana itu, ya tinggal slip aja"',
 'naskah:',
 'karakter 1: "wahh, praktis banget ya?"',
 'karakter 2: "ya iya dong,"',
 'karakter 1: "harganya berapa sih?"',
 'karakter 2: "ini?"',
 'karakter 1: "iyalah!"',
 'karakter 2: "ini murah loh"',
 'karakter 1: "iya... berapa????"',
 'karakter 2: "kepo ya?"',
 'karakter 1: "cepetan berapa"',
 'karakter 2: "rahasia"',
 'karakter 1: "woyy"',
 'karakter 2: "cek aja dikeranjang bawah"'
].join('\n');
// instruksi khusus p_10 (terpisah dari Ajari AI dan Percakapan 2 Suara)
var P10_INSTRUKSI=[
 'Kamu penulis skrip video pendek TikTok Shop berbahasa Indonesia santai sehari-hari.',
 'Tulis percakapan 2 orang untuk video 16 detik, dibagi 2 prompt masing-masing 8 detik.',
 'Tiap prompt 4 sampai 6 baris bergantian (pilih sesuai alur obrolan, baris boleh sangat pendek), 22-24 kata, TIDAK BOLEH lebih dari 25. Hitung sendiri sebelum menjawab.',
 'PERAN (sama di kedua prompt): karakter di foto = pemilik produk, santai dan percaya diri; orang di balik kamera = teman yang penasaran. Peran tetap, siapa pun yang bicara duluan.',
 'ALUR Prompt 1: pancingan, balasan, rasa penasaran, lalu satu bukti produk. Belum ada ajakan beli.',
 'ALUR Prompt 2: langsung menyambung Prompt 1 tanpa salam atau perkenalan ulang, tambah satu keunggulan, mulai tertarik, tutup dengan ajakan cek keranjang bawah.',
 'Tiap baris menanggapi baris sebelumnya. Jangan mengarang harga, diskon, atau klaim.',
 DUO_SAPA,
 DUO_CONTOH,
 'Di contoh: karakter 1 = teman di balik kamera, karakter 2 = karakter di foto. Jangan tulis label itu di dalam baris.',
 'Jawab HANYA JSON: {"prompt1":["","","",""],"prompt2":["","","",""]} (tiap prompt berisi 4 sampai 6 baris)'
].join('\n');
function p10Role(i){return (i%2===0)?P10.mulai:(P10.mulai==='on'?'off':'on');}
function p10Nama(i){return p10Role(i)==='off'?'Luar layar':'Karakter utama';}
function p10Kata(t){return String(t==null?'':t).replace(/\([^()]*\)/g,' ').trim().split(/\s+/).filter(function(w){return /[a-z0-9]/i.test(w);}).length;} // isi kurung tidak diucapkan
function p10Total(){return P10.baris.reduce(function(a,t){return a+p10Kata(t);},0);}
function p10Kosong(){return [0,1].some(function(d){return p10Isi(p10Klip(d)).length<2;});}
function p10Fmt(sec){var t=Math.round(Math.max(0,sec)*10)/10,m=Math.floor(t/60),d=Math.round((t-m*60)*10)/10;return '0'+m+':'+(d<10?'0':'')+d;}
function p10Slot(d){
  var w=p10Klip(d).filter(function(t){return !!String(t||'').trim();}).map(function(t){return Math.max(1,p10Kata(t));}),sum=w.reduce(function(a,b){return a+b;},0);
  var k=(sum/P10_KATA_DETIK>8)?(8*P10_KATA_DETIK/sum):1,cum=0;
  return w.map(function(n){var a=cum;cum+=n;return p10Fmt(a/P10_KATA_DETIK*k)+'-'+p10Fmt(cum/P10_KATA_DETIK*k);});
}
function p10Ringkas(){
  if(!p10Total())return 'Belum diisi';
  return 'Prompt 1: '+p10Hitung(0)+'/'+P10_MAK+' · Prompt 2: '+p10Hitung(1)+'/'+P10_MAK;
}
function promptP10(d){
  if(!adminPrompt())return enP10(d);
  d=d||0;
  var cowok=P10.gender==='male',mw=cowok?'laki-laki':'perempuan',ow=P10.off==='male'?'laki-laki':'perempuan';
  var sama=(P10.off===P10.gender); // dua suara sama jenis kelamin: dibedakan lewat usia dan warna suara, bukan jenis kelamin
  var L=p10Klip(d).map(function(t){return String(t||'').replace(/\s+/g,' ').trim();}),T4=p10Slot(d);
  var offSp='Karakter 2 (OFF-SCREEN, suara '+ow+' remaja)',onSp='Karakter 1 (ON-SCREEN, suara '+mw+')';
  var P={
    "task": "Ubah foto referensi menjadi video percakapan 2 suara (1 karakter terlihat, 1 suara off-screen)",
    "duration": "8 detik",
    "aspect_ratio": "9:16",
    "reference_enforcement": "Gunakan foto referensi sebagai acuan mutlak: wajah, rambut, pakaian, produk, dan latar HARUS identik dengan foto. Produk yang dipromosikan (tas yang terlihat didalam foto referensi) harus terlihat jelas dan tidak berubah bentuk, warna, atau detail.",
    "visible_characters": "HANYA 1 orang di dalam frame: Karakter 1. Dilarang menambah orang lain, wajah lain, atau tangan orang lain di dalam frame.",
    "character_1": {
      "role": "Karakter 1 - ON-SCREEN (terlihat di kamera)",
      "appearance": "Sesuai foto referensi, "+mw+", umur 20 tahun",
      "voice": (cowok?"Suara laki-laki, sedang-rendah":"Suara perempuan muda, tinggi-sedang")+", aksen Indonesia. Nada: "+nadaId(1),
      "behavior": "Bibir bergerak (lip-sync) HANYA saat dialog miliknya. Saat Karakter 2 bicara, mulut Karakter 1 TERTUTUP/diam, ia menyimak sambil menoleh sedikit ke arah kamera, tersenyum, menunjukkan produk."
    },
    "character_2": {
      "role": "Karakter 2 - OFF-SCREEN VOICE ONLY (suara di balik kamera, seperti orang yang merekam)",
      "appearance": "TIDAK TAMPIL di frame sama sekali. Tidak ada wajah, tubuh, bayangan, atau pantulan.",
      "voice": "Suara "+ow+" remaja usia 15 tahun, "+(sama?"warna suara lebih muda dan lebih ringan":(cowok?"nada lebih tinggi dan lebih ringan":"nada lebih berat dan lebih rendah"))+" dari Karakter 1, aksen Indonesia. Nada: "+nadaId(2)+"  Suara terdengar dari arah kamera dengan jarak dekat, natural seperti orang yang sedang merekam.",
      "behavior": "Hanya audio. Tidak ada gerakan bibir di frame yang cocok dengan suaranya."
    },
    "audio_rules": [
      "Ada DUA suara berbeda yang bergantian: suara "+mw+" (Karakter 1) dan suara "+ow+" remaja (Karakter 2).",
      "Jangan gunakan satu suara untuk semua dialog.",
      sama?"Suara "+ow+" remaja (Karakter 2) HARUS terdengar jelas berbeda dari suara "+mw+" Karakter 1 (usia, warna suara, energi).":"Suara "+ow+" HARUS terdengar jelas berbeda dari suara "+mw+" (pitch, warna suara, energi).",
      "Dialog bergantian, tidak tumpang tindih, hampir tanpa jeda: pergantian penutur tepat di batas waktu.",
      "Kecepatan bicara tetap "+P10_KATA_DETIK+" kata per detik (1 detik = "+P10_KATA_DETIK+" kata). Setiap dialog selesai tepat di batas waktunya pada dialogue_timeline, tidak lebih cepat atau lebih lambat.",
      "Tanpa musik latar. Hanya suara dialog dan ambience ringan."
    ],
    "dialogue_timeline": p10Isi(L).map(function(i,n,isi){
      var off=(p10Role(i)==='off'),awal=(n===0),akhir=(n===isi.length-1),aksi;
      if(off)aksi=awal?"Karakter 1 diam, mulut tertutup, memegang/menunjukkan produk (tas yang terlihat didalam foto referensi), menoleh ke arah kamera dengan ekspresi senang.":(akhir?"Karakter 1 diam, mulut tertutup, tersenyum lebar dan mengangguk ke kamera.":"Karakter 1 diam, mulut tertutup, menyimak sambil tersenyum dan mengangguk.");
      else aksi=awal?(d?"Karakter 1 melanjutkan percakapan":"Karakter 1 membuka percakapan")+" dengan lip-sync, memegang/menunjukkan produk (tas yang terlihat didalam foto referensi) ke arah kamera dengan ekspresi senang.":(akhir?"Karakter 1 lip-sync, tersenyum lebar, mengangguk ke kamera.":"Karakter 1 mulai bicara dengan lip-sync, mengangkat produk sedikit, menunjukkan bagian depan produk, lalu menggerakkannya ringan.");
      return {"time": T4[n],"speaker": off?offSp:onSp,"on_screen_action": aksi,"line": L[i]};
    }),
    "camera": "Handheld ringan gaya vlog TikTok, medium close-up setengah badan, kamera terasa seperti dipegang oleh Karakter 2, stabil, fokus pada Karakter 1 dan produk.",
    "lighting_and_location": "Sesuai foto referensi, pencahayaan natural terang.",
    "negative_prompt": "orang kedua di frame, dua wajah, "+(sama?"Karakter 2 terlihat":"karakter "+ow+" terlihat")+", satu suara untuk semua dialog, "+(sama?"semua dialog diucapkan oleh Karakter 1":"semua dialog diucapkan "+mw)+", suara tidak sinkron, bibir bergerak saat tidak bicara, teks/subtitle, watermark, logo, distorsi wajah, produk berubah bentuk, ikon atau elemen tampilan belanja apa pun, keranjang, troli, atau tas belanja fisik (kata keranjang bawah hanya tombol checkout di platform belanja)"
  };
  if(d)P.continuity="Video ini lanjutan langsung dari video pertama: karakter, suara, pakaian, produk, latar, dan posisi kamera HARUS sama. Percakapan langsung menyambung tanpa salam atau pembukaan ulang.";
  var ar=rapikanIsian(S.arahan);if(ar)P.arahan=ar+'.';
  return [JSON.stringify(P,null,2)];
}
function enP10(d){
  d=d||0;
  var cowok=P10.gender==='male',mw=cowok?'male':'female',ow=P10.off==='male'?'male':'female';
  var sama=(P10.off===P10.gender);
  var L=p10Klip(d).map(function(t){return String(t||'').replace(/\s+/g,' ').trim();}),T4=p10Slot(d);
  var offSp='Character 2 (OFF-SCREEN, teenage '+ow+' voice)',onSp='Character 1 (ON-SCREEN, '+mw+' voice)';
  var tas='the product (the bag visible in the reference photo)';
  var P={
    "task": "Turn the reference photo into a two-voice conversation video (1 visible character, 1 off-screen voice)",
    "duration": "8 seconds",
    "aspect_ratio": "9:16",
    "reference_enforcement": "Use the reference photo as the absolute guide: face, hair, clothing, product, and background MUST be identical to the photo. The promoted product (the bag visible in the reference photo) must be clearly visible and must not change shape, color, or detail.",
    "visible_characters": "ONLY 1 person in the frame: Character 1. Do not add other people, other faces, or other people's hands to the frame.",
    "character_1": {
      "role": "Character 1 - ON-SCREEN (visible on camera)",
      "appearance": "As in the reference photo, "+mw+", 20 years old",
      "voice": (cowok?"Male voice, medium-low pitch":"Young female voice, medium-high pitch")+", casual Indonesian accent. Tone: "+nadaEn(1),
      "behavior": "Lips move (lip-sync) ONLY during their own lines. While Character 2 is speaking, Character 1's mouth stays CLOSED and still; Character 1 listens while turning slightly toward the camera, smiling, and showing the product."
    },
    "character_2": {
      "role": "Character 2 - OFF-SCREEN VOICE ONLY (a voice from behind the camera, like the person recording)",
      "appearance": "Does NOT appear in the frame at all. No face, body, shadow, or reflection.",
      "voice": "Teenage "+ow+" voice, 15 years old, "+(sama?"a younger and lighter voice":(cowok?"a higher and lighter tone":"a deeper and lower tone"))+" than Character 1, casual Indonesian accent. Tone: "+nadaEn(2)+"  The voice comes from the direction of the camera at close range, natural, like someone who is recording.",
      "behavior": "Audio only. No lip movement in the frame matches this voice."
    },
    "audio_rules": [
      "There are TWO different voices taking turns: the "+mw+" voice (Character 1) and the teenage "+ow+" voice (Character 2).",
      "Do not use one voice for all the lines.",
      sama?"The teenage "+ow+" voice (Character 2) MUST sound clearly different from Character 1's "+mw+" voice (age, voice color, energy).":"The "+ow+" voice MUST sound clearly different from the "+mw+" voice (pitch, voice color, energy).",
      "The lines take turns without overlapping and with almost no pause: the speaker changes exactly at the time boundary.",
      "Speaking speed stays at "+P10_KATA_DETIK+" words per second (1 second = "+P10_KATA_DETIK+" words). Each line ends exactly at its time limit in dialogue_timeline, no faster and no slower.",
      "No background music. Only the dialogue voices and light ambience."
    ],
    "dialogue_timeline": p10Isi(L).map(function(i,n,isi){
      var off=(p10Role(i)==='off'),awal=(n===0),akhir=(n===isi.length-1),aksi;
      if(off)aksi=awal?"Character 1 is silent, mouth closed, holding and showing "+tas+", turning toward the camera with a happy expression.":(akhir?"Character 1 is silent, mouth closed, smiling widely and nodding at the camera.":"Character 1 is silent, mouth closed, listening while smiling and nodding.");
      else aksi=awal?(d?"Character 1 continues the conversation":"Character 1 opens the conversation")+" with lip-sync, holding and showing "+tas+" toward the camera with a happy expression.":(akhir?"Character 1 lip-syncs, smiling widely and nodding at the camera.":"Character 1 starts speaking with lip-sync, lifting the product a little, showing the front of the product, then moving it gently.");
      return {"time": T4[n],"speaker": off?offSp:onSp,"on_screen_action": aksi,"line": L[i]};
    }),
    "camera": "Light handheld TikTok vlog style, half-body medium close-up, the camera feels like it is held by Character 2, stable, focused on Character 1 and the product.",
    "lighting_and_location": "As in the reference photo, bright natural lighting.",
    "negative_prompt": "a second person in the frame, two faces, "+(sama?"Character 2 visible":"the "+ow+" character visible")+", one voice for all lines, "+(sama?"all lines spoken by Character 1":"all lines spoken by the "+mw+" voice")+", out-of-sync voice, lips moving when not speaking, text or subtitles, watermark, logo, face distortion, product changing shape, any shopping icon or interface element, basket, trolley, or physical shopping bag (the words keranjang bawah only refer to the checkout button on the shopping platform)"
  };
  if(d)P.continuity="This video continues directly from the first video: the characters, voices, clothing, product, background, and camera position MUST be the same. The conversation carries on right away without a greeting or a new opening.";
  var ar=rapikanIsian(S.arahan);if(ar)P.direction=ar+'.';
  return [JSON.stringify(P,null,2)];
}
/* Asset p_7 & p_8 (permintaan user, 23 Des 2026): teks dari user apa adanya. Tambahan hanya dari isian: arahan, lokasi (bawaan
   dari lokasiAwal template, bisa diedit user), dan teks hook (kalau diisi, HINDARI "Teks" jadi "Teks selain teks hook" supaya tidak bertabrakan). */
function rapikanIsian(x){return String(x||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/[.\s]+$/,'');}
function promptVidOutfit(hook){
  var h=String(hook||'').replace(/\s+/g,' ').replace(/"/g,"'").trim();
  if(T().key==='asset_p7')return promptOutfitKamarPas(h);
  if(T().key==='asset_p11')return promptOutfitKarakter(h);
  if(T().key==='asset_p12')return promptOutfitLempar(h);
  if(T().key==='asset_p13')return promptOutfitFlash(h);
  if(T().key==='asset_p14')return promptOutfitBawahan(h);
  if(T().key==='asset_p15')return promptOutfitAdegan(h);
  if(T().key==='asset_p16')return promptOutfitHanger(h);
  if(T().key==='asset_p17')return promptOutfitDagu(h);
  if(T().key==='asset_p19')return promptOutfitDuet(h);
  if(T().key==='asset_p20')return promptOutfitTutup(h);
  if(T().key==='asset_p21')return promptOutfitReveal(h);
  if(T().key==='asset_p22')return promptOutfitTelapak(h);
  if(T().key==='asset_p23')return promptOutfitKipas(h);
  if(!adminPrompt())return enOutfitPov(h);
  /* Stroll / asset_p8 (1 Jan 2027): teks dari user. Dengan foto lokasi: foto 1 = lokasi, foto 2 = outfit.
     Tanpa foto lokasi: foto 1 = outfit, lokasinya dari teks lokasi. */
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?2:1;
  var p=[
    'TUGAS:\nBuat video dimana karakter(wajah tidak terlihat) memakai outfit '+o+' dan memegang kamera(kita) dan memperlihatkan outfitnya sambil terus berjalan sampai vidio selesai. jangan ada pose apapun dalam vidio, cukup berjalan biasa aja.',
    'OUTFIT:\n'+(f?'Foto 1 adalah lokasinya.\n':'')+'Foto '+o+' adalah outfitnya. wajib 100% outfit yang dipakai adalah outfit foto '+o+'.',
    'KAMERA(kita):\nhigh angle.',
    'GERAKAN:\ndetik 0-vidio selesai: vidio langsung dimulai dengan karakter terus berjalan dengan jalan biasa dengan memegang kamera(kita) yang memperlihatkan outfit ke bawah, yang artinya wajahnya tidak terlihat. dari vidio dimulai sampai vidio selesai wajah karakter tidak ada dalam vidio, artinya nanti vidionya dari leher sampai kebawah. karakter akan terus memegang kamera(kita) sampai vidionya selesai tanpa melepaskannya.'
  ];
  if(ar)p.push('arahan: '+ar+'.');
  p.push('LOKASI:\n'+(f?'lokasi ada di foto 1, suasana dan pencahayaan ambil dari foto 1.'
    :lokasiVid()+'. suasana dan pencahayaan sesuaikan dengan lokasi ini, jangan pakai latar dari foto 1.'));
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('HINDARI:\n'+(h?'teks selain teks hook':'teks')+', watermark, logo, outfit berubah. Tidak ada karakter tambahan di dalam video, hanya ada satu karakter sebagai tokoh utama.');
  return p.join('\n\n');
}
function enOutfitPov(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?2:1;
  var p=[
    'TASK:\nCreate a video where the character (face not visible) wears outfit '+o+', holds the camera (our point of view), and shows the outfit while walking continuously until the video ends. No posing of any kind in the video, just normal walking.',
    'OUTFIT:\n'+(f?'Photo 1 is the location.\n':'')+'Photo '+o+' is the outfit. The outfit worn must be 100% the outfit from photo '+o+'.',
    'CAMERA (our view):\nhigh angle.',
    'MOVEMENT:\nSecond 0 to the end of the video: the video starts right away with the character walking continuously at a normal pace while holding the camera (our view), which shows the outfit downward, meaning the face is not visible. From the start to the end of the video the character\'s face never appears, so the video shows the character from the neck down. The character keeps holding the camera (our view) until the video ends without letting go of it.'
  ];
  if(ar)p.push('direction: '+ar+'.');
  p.push('LOCATION:\n'+(f?'The location is in photo 1, take the atmosphere and lighting from photo 1.'
    :enLokasiVid()+'. Match the atmosphere and lighting to this location, do not use the background from photo 1.'));
  if(h)p.push(enTeksHook(h));
  p.push('AVOID:\n'+(h?'text other than the hook text':'text')+', watermarks, logos, changes to the outfit. No extra characters in the video, there is only one character as the main subject.');
  return p.join('\n\n');
}
/* Bagian akhir prompt Asset p_7: arahan, lokasi, teks hook, HINDARI, dan geser nomor foto kalau ada foto lokasi. */
function rakitOutfit(p,ar,lok,h,tanpaHindari){
  if(ar)p.push('arahan: '+ar+'.');
  p.push('LOKASI:\n'+lok+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  if(!tanpaHindari)p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, logo, outfit berubah, tangan atau kaki cacat.');
  var out=p.join('\n\n');
  if(!pakaiFotoLok())return out;
  return geserFoto(out).replace('OUTFIT:\n','OUTFIT:\nFoto 1 adalah lokasi.\n').replace('LOKASI:\n'+lok+'.','LOKASI:\nPakai lokasi pada foto 1.');
}
function enTeksHook(h){return 'HOOK TEXT:\nAt seconds 0-'+durHook()+', an aesthetic text appears as a visual hook without covering the outfit. The text reads: "'+h+'"';}
function enRakitOutfit(p,ar,lok,h,tanpaHindari){
  if(ar)p.push('direction: '+ar+'.');
  p.push('LOCATION:\n'+lok+'.');
  if(h)p.push(enTeksHook(h));
  if(!tanpaHindari)p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, logos, changes to the outfit, deformed hands or feet.');
  var out=p.join('\n\n');
  if(!pakaiFotoLok())return out;
  return geserFoto(out).replace('OUTFIT:\n','OUTFIT:\nPhoto 1 is the location.\n').replace('LOCATION:\n'+lok+'.','LOCATION:\nUse the location in photo 1.');
}
/* Asset p_7 (25 Des 2026): teks dari user apa adanya. Arahan dan teks hook hanya ditambahkan kalau diisi. */
function promptOutfitKamarPas(h){
  if(!adminPrompt())return enOutfitKamarPas(h);
  var p=[
    'TUGAS:\nBuat ulang foto ini jadi mirror selfie baru. Jangan pakai pose, sudut, dan latar foto asli.',
    'OUTFIT:\nFoto 1 adalah outfitnya. Pertahankan 100% model, warna, motif, aksesori, dan sepatunya.',
    'KAMERA:\nJarak dekat, sudut agak dari atas. Atas gambar terpotong tepat di dagu. Tangan memegang HP di pojok kanan atas, HP hampir terpotong. Badan di tengah dan memenuhi layar, sepatu dekat tepi bawah.',
    'POSE:\nBerdiri anggun ala selebgram.'
  ];
  return rakitOutfit(p,rapikanIsian(S.arahan),lokasiVid(),h,true);
}
function enOutfitKamarPas(h){
  var p=[
    'TASK:\nRecreate this photo as a new mirror selfie. Do not use the pose, angle, or background of the original photo.',
    'OUTFIT:\nPhoto 1 is the outfit. Keep the design, colors, patterns, accessories, and shoes 100% the same.',
    'CAMERA:\nClose range, slightly high angle. The top of the image is cut off right at the chin. A hand holds the phone in the top right corner, with the phone almost cut off. The body is centered and fills the screen, shoes near the bottom edge.',
    'POSE:\nStanding gracefully, Instagram influencer style.'
  ];
  return enRakitOutfit(p,rapikanIsian(S.arahan),enLokasiVid(),h,true);
}
/* Asset p_11: teks dari user apa adanya. Arahan dan teks hook hanya ditambahkan kalau diisi.
   Dengan foto lokasi: foto 2 = lokasi, outfit mundur jadi foto 3. */
function promptOutfitKarakter(h){
  if(!adminPrompt())return enOutfitKarakter(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?3:2;
  var p=[
    'TUGAS:\nBuat video outfit realistis dari '+o+' foto referensi.',
    'KARAKTER:\nFoto 1 adalah karakternya. Wajah, dan bentuk tubuh harus sama persis. Jangan pakai outfit atau latar dari foto 1.'
  ];
  if(f)p.push('LOKASI:\nFoto 2 adalah lokasinya. Pakai lokasi pada foto 2.');
  p.push(
    'OUTFIT:\nFoto '+o+' adalah outfitnya. Pastikan 100% outfit yang dipakai oleh karakter foto 1 adalah dari outfit foto '+o+' yang. Jangan ambil wajah atau latar dari foto '+o+'.',
    'sudut pandang:\nlow angle ekstrem. kamera berada sangat rendah sekali, tepat di atas permukaan alas, seolah-olah direkam langsung menyentuh tanah. mengarah sedikir ke atas untuk menangkap subjek. ada goyangan halus pada kamera atau kurang stabil seolah.',
    'GERAKAN:\nBerjalan anggun dan dengan langkah yang manja ke arah kamera. langsung diawali dengan karakter sedang bejalan dan satu tangan menyentuh bagian kepala, lalu kedua tangan di pinggang sambil sesekali berpose dengan kepala menoleh anggun ke atas, lalu satu tangan merapikan outfit dengan gaya yang anggun. disini karakter tidak pernah melihat ke arah kamera'
  );
  if(ar)p.push('arahan: '+ar+'.');
  if(!f)p.push('LOKASI:\n'+lokasiVid()+'.');
  p.push('efek: bokeh, latar belakang sangat blur sehingga tidak lagi kelihatan jelas detail latar belakang.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook atau watermark tambahan':'Teks atau watermark tambahan')+', wajah berubah, outfit berubah, tangan atau kaki cacat.');
  return p.join('\n\n');
}
function enOutfitKarakter(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?3:2;
  var p=[
    'TASK:\nCreate a realistic outfit video from '+o+' reference photos.',
    'CHARACTER:\nPhoto 1 is the character. The face and body shape must be exactly the same. Do not use the outfit or background from photo 1.'
  ];
  if(f)p.push('LOCATION:\nPhoto 2 is the location. Use the location in photo 2.');
  p.push(
    'OUTFIT:\nPhoto '+o+' is the outfit. Make sure the outfit worn by the character from photo 1 is 100% the outfit from photo '+o+'. Do not take the face or background from photo '+o+'.',
    'point of view:\nextreme low angle. The camera is very low, right above the floor, as if recording while touching the ground, aimed slightly upward to capture the subject. There is a gentle camera shake, as if slightly unsteady.',
    'MOVEMENT:\nWalking gracefully with playful, feminine steps toward the camera. It starts right away with the character already walking and one hand touching the head, then both hands on the waist while occasionally posing with the head turned gracefully upward, then one hand tidies the outfit in an elegant way. Here the character never looks at the camera.'
  );
  if(ar)p.push('direction: '+ar+'.');
  if(!f)p.push('LOCATION:\n'+enLokasiVid()+'.');
  p.push('effect: bokeh, the background is very blurry so its details can no longer be seen clearly.');
  if(h)p.push(enTeksHook(h));
  p.push('AVOID:\n'+(h?'Text other than the hook text or extra watermarks':'Text or extra watermarks')+', changes to the face, changes to the outfit, deformed hands or feet.');
  return p.join('\n\n');
}
/* Asset p_12: teks dari user apa adanya. Dengan foto lokasi: foto 2 = lokasi, outfit mundur jadi foto 3. */
function promptOutfitLempar(h){
  if(!adminPrompt())return enOutfitLempar(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?3:2;
  var p=[
    'TUGAS:\nBuat video outfit realistis dari '+o+' foto referensi.',
    'KARAKTER:\nFoto 1. Karakter,(ambil outfit dari karakter ini untuk detik 0-3.'
  ];
  if(f)p.push('LOKASI:\nFoto 2 adalah lokasinya. Pakai lokasi pada foto 2.');
  p.push(
    'OUTFIT:\nFoto '+o+', 100% sama. Dipegang dengan dua tangan di depan badan, belum dipakai.',
    'KAMERA:\nkamera diam, dari kepala sampai kaki.',
    'GERAKAN:\nDetik 0-3 : karakter Memperlihatkan outfit foto '+o+' dengan wajah ngeselin, lalu tersenyum dan melempar outfit ke arah kamera sampai layar tertutup kain dan gelap total.\n\nDetik 3- vidio selesai: karakter sudah memakai outfit foto '+o+', dan melakukan 3 pose ala anak fashion dengan transisi cut tiap pergantian posenya.'
  );
  if(ar)p.push('arahan: '+ar+'.');
  if(!f)p.push('LOKASI:\n'+lokasiVid()+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, wajah atau outfit berubah, tangan cacat.');
  return p.join('\n\n');
}
function enOutfitLempar(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?3:2;
  var p=[
    'TASK:\nCreate a realistic outfit video from '+o+' reference photos.',
    'CHARACTER:\nPhoto 1. The character (use this character\'s outfit for seconds 0-3).'
  ];
  if(f)p.push('LOCATION:\nPhoto 2 is the location. Use the location in photo 2.');
  p.push(
    'OUTFIT:\nPhoto '+o+', 100% the same. Held with both hands in front of the body, not worn yet.',
    'CAMERA:\nstill camera, from head to toe.',
    'MOVEMENT:\nSeconds 0-3: the character shows the outfit from photo '+o+' with a cheeky, teasing face, then smiles and throws the outfit toward the camera until the screen is covered by fabric and goes completely dark.\n\nFrom second 3 until the video ends: the character is already wearing the outfit from photo '+o+', and does 3 fashion-style poses, with a cut transition at every pose change.'
  );
  if(ar)p.push('direction: '+ar+'.');
  if(!f)p.push('LOCATION:\n'+enLokasiVid()+'.');
  if(h)p.push(enTeksHook(h));
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, changes to the face or outfit, deformed hands.');
  return p.join('\n\n');
}
/* Asset p_13: teks dari user apa adanya. Dengan foto lokasi: foto 1 = lokasi, outfit jadi foto 2. */
function promptOutfitFlash(h){
  if(!adminPrompt())return enOutfitFlash(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?2:1;
  var p=['TUGAS:\nBuat video outfit realistis dari foto referensi.'];
  if(f)p.push('LOKASI:\nFoto 1 adalah lokasinya. Pakai lokasi pada foto 1.');
  p.push(
    'OUTFIT:\nFoto '+o+' adalah outfitnya. Pastikan benar-benar 100% outfit dari foto '+o+' yang ditampilkan. Jangan pakai pose atau latar foto '+o+'.',
    'KAMERA:\nMirror selfie , seluruh badan sampai kaki terlihat. HP menutupi wajah dengan flash menyala terang. Kamera hampir diam, sedikit goyang alami.',
    'GERAKAN:\nAwalnya berdiri dengan kaki disilangkan, tangan yang bebas menyentuh outfit. Lalu badan miring sedikit untuk memperlihatkan outfit dari samping, kemudian berdiri lurus sambil merapikan bagian perut. Gerakan pelan dan alami.'
  );
  if(ar)p.push('arahan: '+ar+'.');
  if(!f)p.push('LOKASI:\n'+lokasiVid()+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook atau watermark tambahan':'Teks atau watermark tambahan')+', outfit berubah, tangan atau kaki cacat. wajah tidak terlihat dalam vidio ini.');
  return p.join('\n\n');
}
function enOutfitFlash(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?2:1;
  var p=['TASK:\nCreate a realistic outfit video from the reference photo.'];
  if(f)p.push('LOCATION:\nPhoto 1 is the location. Use the location in photo 1.');
  p.push(
    'OUTFIT:\nPhoto '+o+' is the outfit. Make sure the outfit shown is truly 100% the outfit from photo '+o+'. Do not use the pose or background of photo '+o+'.',
    'CAMERA:\nMirror selfie, the whole body down to the feet is visible. The phone covers the face with a bright flash on. The camera is almost still, with a slight natural shake.',
    'MOVEMENT:\nAt first standing with legs crossed, the free hand touching the outfit. Then the body tilts slightly to show the outfit from the side, then stands straight while tidying the stomach area. Slow and natural movements.'
  );
  if(ar)p.push('direction: '+ar+'.');
  if(!f)p.push('LOCATION:\n'+enLokasiVid()+'.');
  if(h)p.push(enTeksHook(h));
  p.push('AVOID:\n'+(h?'Text other than the hook text or extra watermarks':'Text or extra watermarks')+', changes to the outfit, deformed hands or feet. The face is not visible in this video.');
  return p.join('\n\n');
}
/* Asset p_14: teks dari user apa adanya. Dengan foto lokasi: foto 1 = lokasi, outfit jadi foto 2. */
function promptOutfitBawahan(h){
  if(!adminPrompt())return enOutfitBawahan(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?2:1;
  var p=['TUGAS:\nBuat video outfit bagian bawahan realistis dari foto referensi, fokus pada bawahan.'];
  if(f)p.push('LOKASI:\nFoto 1 adalah lokasinya. Pakai lokasi pada foto 1.');
  p.push(
    'OUTFIT:\nFoto '+o+' adalah outfitnya, fokus pada bawahannya. Pastikan benar-benar 100% outfit dari foto '+o+' yang ditampilkan. Jangan pakai pose atau latar foto '+o+'.',
    'KAMERA:\nkamera diam, low angel menyentuh alas. Frame dari dada ke bawah.',
    'GERAKAN:\nlalukan beberapa pergantian transisi yang berfokus pada bawahnnya, pokoknya setiap 2 detik bakalan ada transisi cut dengan pose gerakan menarik halus bawahan, memperlihatkan bagian samping, mengangkat satu kakinya dan pose terakhir adalah mengelus-elus bawahannya. pokoknya vidionya langsung dimulai dari karakter menarik halus bawahannya, jangan berdiri kaku pas vidio dimulai. gerakannya jangan kaku ya'
  );
  if(ar)p.push('arahan: '+ar+'.');
  if(!f)p.push('LOKASI:\n'+lokasiVid()+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, logo tambahan, outfit berubah, tangan atau kaki cacat.');
  return p.join('\n\n');
}
function enOutfitBawahan(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),o=f?2:1;
  var p=['TASK:\nCreate a realistic video of the bottom part of an outfit from the reference photo, focused on the bottoms.'];
  if(f)p.push('LOCATION:\nPhoto 1 is the location. Use the location in photo 1.');
  p.push(
    'OUTFIT:\nPhoto '+o+' is the outfit, focus on its bottoms. Make sure the outfit shown is truly 100% the outfit from photo '+o+'. Do not use the pose or background of photo '+o+'.',
    'CAMERA:\nstill camera, low angle touching the floor. Framed from the chest down.',
    'MOVEMENT:\nDo several transitions that focus on the bottoms. Every 2 seconds there is a cut transition, with these poses: gently tugging the fabric of the bottoms, showing the side, lifting one leg, and the last pose is smoothing the bottoms with the hands. The video must start right away with the character gently tugging the fabric of the bottoms, no stiff standing when the video starts. The movements must not look stiff.'
  );
  if(ar)p.push('direction: '+ar+'.');
  if(!f)p.push('LOCATION:\n'+enLokasiVid()+'.');
  if(h)p.push(enTeksHook(h));
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, extra logos, changes to the outfit, deformed hands or feet.');
  return p.join('\n\n');
}
/* Asset p_16: teks dari user apa adanya (salah ketik dirapikan). Dengan foto lokasi: foto 3 = lokasi, outfit tetap foto 2,
   dan jumlah foto referensi jadi 3. Arahan dan teks hook hanya ditambahkan kalau diisi. */
function promptOutfitHanger(h){
  if(!adminPrompt())return enOutfitHanger(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'Buat video outfit realistis vertikal dari '+(f?3:2)+' foto referensi.',
    'KARAKTER:\nFoto 1 : karakter.',
    'OUTFIT:\nFoto 2: outfit yang akan dipromosikan. Di detik 0-4 outfitnya belum dipakai, digantung di hanger kayu dan hangernya dipegang di depan badan.',
    'GERAKAN DAN KAMERA:\nDetik 0-4: medium shot dari kepala sampai lutut. Satu tangan mengangkat hanger setinggi bahu, tangan lain memegang sisi outfit.\nPada detik ke-2, tangan memegang lengan baju dan memperlihatkannya ke kamera secara dekat sampai kameranya gelap total. Camera: diam.',
    'Detik 4 sampai videonya selesai: langsung dimulai dengan transisi cut karakter yang sudah memakai outfit Foto 2. lakukan 3 pergantian pose yang sesuai dengan outfitnya, kamu sesuaikan aja pokoknya posenya harus anggun.'
  ];
  if(ar)p.push('arahan: '+ar+'.');
  p.push('LOKASI:\n'+(f?'foto 3 adalah lokasinya. ikuti ruangan, properti, dan pencahayaannya':lokasiVid())+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('GAYA:\nAnggun, elegan dan profesional.');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, wajah atau outfit berubah, tangan cacat, jari berlebih, gerakan patah-patah, ekspresi berlebihan. jangan ada musik atau karakter yang berbicara.');
  return p.join('\n\n');
}
function enOutfitHanger(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'Create a realistic vertical outfit video from '+(f?3:2)+' reference photos.',
    'CHARACTER:\nPhoto 1: the character.',
    'OUTFIT:\nPhoto 2: the outfit to be promoted. In seconds 0-4 the outfit is not worn yet, it hangs on a wooden hanger and the hanger is held in front of the body.',
    'MOVEMENT AND CAMERA:\nSeconds 0-4: medium shot from head to knees. One hand raises the hanger to shoulder height, the other hand holds the side of the outfit.\nAt second 2, the hand holds the sleeve and shows it up close to the camera until the camera goes completely dark. Camera: static.',
    'Second 4 until the end of the video: starts right away with a cut transition to the character already wearing the outfit from Photo 2. Do 3 pose changes that suit the outfit, you choose them, the poses just have to be graceful.'
  ];
  if(ar)p.push('direction: '+ar+'.');
  p.push('LOCATION:\n'+(f?'photo 3 is the location. follow its room, props, and lighting':enLokasiVid())+'.');
  if(h)p.push(enTeksHook(h));
  p.push('STYLE:\nGraceful, elegant, and professional.');
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, changes to the face or outfit, deformed hands, extra fingers, choppy movements, exaggerated expressions. no music and no talking character.');
  return p.join('\n\n');
}
/* Asset p_17: teks dari user apa adanya (salah ketik dirapikan). Dengan foto lokasi: foto 2 = lokasi, outfit tetap foto 1.
   Arahan dan teks hook hanya ditambahkan kalau diisi. */
function promptOutfitDagu(h){
  if(!adminPrompt())return enOutfitDagu(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'Buat video outfit realistis vertikal dari '+(f?'2 ':'')+'foto referensi.\ndengan video outfit yang wajahnya tidak masuk frame, batas atas kamera di dagu.',
    'OUTFIT:\nFoto 1: outfit yang dipromosikan.',
    'GERAKAN DAN KAMERA:\nDetik 0-1: video dimulai dari kamera berada dari alas dan menyoroti outfit, berdiri dengan pose yang sangat anggun dan sangat menarik.',
    'Detik 1-2: cut ke close-up perut dan pinggul. Kedua tangan bertaut lembut di depan, lalu satu tangan mengusap halus bagian depan outfit.',
    'Detik 2-4: cut ke close-up bawahan sampai sepatu. Satu kaki melangkah kecil ke depan.',
    'Detik 4-5: cut ke medium close-up badan, sedikit menyamping. Satu tangan naik dari pinggang ke dada, menyentuh ringan.',
    'Detik 5-6: cut ke sudut kamera agak dari atas. Badan menyamping, satu tangan diletakkan lembut di pinggang.',
    'Detik 6 sampai video selesai: cut ke close-up badan. Tangan bergerak pelan dari dada turun ke pinggang, memperlihatkan motif dan renda ujung lengan. (kalau videonya di atas 8 detik maka kamu sesuaikan pose dan gerakannya yang sesuai dengan gerakan yang telah aku berikan)'
  ];
  if(ar)p.push('arahan: '+ar+'.');
  p.push('LOKASI:\n'+(f?'foto 2 adalah lokasinya. ikuti ruangan, properti, dan pencahayaannya':lokasiVid())+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('GAYA:\nAnggun, elegan dan profesional.');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, wajah terlihat, outfit berubah, tangan cacat, jari berlebih, gerakan patah-patah. jangan ada musik atau karakter yang berbicara.');
  return p.join('\n\n');
}
function enOutfitDagu(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'Create a realistic vertical outfit video from '+(f?'2 reference photos':'the reference photo')+'.\nThe face is not in the frame, the top edge of the camera is at the chin.',
    'OUTFIT:\nPhoto 1: the outfit being promoted.',
    'MOVEMENT AND CAMERA:\nSecond 0-1: the video starts with the camera at floor level highlighting the outfit, standing in a very graceful and very attractive pose.',
    'Second 1-2: cut to a close-up of the stomach and hips. Both hands are softly clasped in front, then one hand gently strokes the front of the outfit.',
    'Seconds 2-4: cut to a close-up of the bottom part down to the shoes. One foot takes a small step forward.',
    'Seconds 4-5: cut to a medium close-up of the body, slightly sideways. One hand rises from the waist to the chest, touching lightly.',
    'Seconds 5-6: cut to a slightly high camera angle. The body is turned sideways, one hand rests softly on the waist.',
    'Second 6 until the end of the video: cut to a close-up of the body. The hand moves slowly from the chest down to the waist, showing the pattern and the lace on the sleeve ends. (if the video is longer than 8 seconds, adjust the poses and movements to match the movements I have given)'
  ];
  if(ar)p.push('direction: '+ar+'.');
  p.push('LOCATION:\n'+(f?'photo 2 is the location. follow its room, props, and lighting':enLokasiVid())+'.');
  if(h)p.push(enTeksHook(h));
  p.push('STYLE:\nGraceful, elegant, and professional.');
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, visible face, changes to the outfit, deformed hands, extra fingers, choppy movements. no music and no talking character.');
  return p.join('\n\n');
}
/* Asset p_19: teks dari user apa adanya (salah ketik dirapikan). Dengan foto lokasi: foto 5 = lokasi (paling akhir, jadi
   nomor foto lain tidak bergeser). Arahan dan teks hook hanya ditambahkan kalau diisi. */
function promptOutfitDuet(h){
  if(!adminPrompt())return enOutfitDuet(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'TUGAS:\nBuat video outfit transisi.\nyang dimana karakter foto 1 akan transisi memakai outfit foto 3 dan karakter foto 2 akan transisi memakai outfit foto 4'+(f?' dan mereka berada di lokasi foto 5':'')+'.',
    'OUTFIT:\nfoto 3: outfit yang akan dipakai oleh karakter foto 1 pada detik ke 4.\nfoto 4: outfit yang akan dipakai oleh karakter foto 2 pada detik ke 4.',
    'GERAKAN DAN KAMERA:\ndetik 0-3: karakter 1 dan karakter 2 saling memandang dan saling menunjuk outfit satu sama lain seakan mereka saling ngomong kalo outfit kamu kok norak sih (tapi tidak berbicara)',
    'detik 3-4: kedua karakter langsung melompat di tempat, dan di detik ke 4 outfit mereka langsung berganti (transisi cut outfit), yang dimana karakter foto 1 memakai outfit foto 3 dan karakter 2 memakai outfit foto 4.',
    'setelah itu mereka sibuk merapikan outfit mereka sendiri seakan akan sangat puas dengan outfitnya, dan setelahnya kedua karakter bakalan melihat outfit satu sama lain dan memberi isyarat kalo outfit nya cocok sama lu (jangan berbicara) dan keduanya berpose yang sesuai dengan gender masing-masing dan sesuai dengan outfitnya'
  ];
  if(ar)p.push('arahan: '+ar+'.');
  p.push('LOKASI:\n'+(f?'foto 5 adalah lokasinya, pencahayaan dan suasana ambil dari foto ini':lokasiVid())+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('GAYA:\ntransisi cut outfit profesional.');
  p.push('kamera: diam.');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, outfit berubah, tangan cacat, jari berlebih. jangan ada musik atau karakter yang berbicara. jangan ada hp atau kamera terlihat dalam video.');
  return p.join('\n\n');
}
function enOutfitDuet(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'TASK:\nCreate an outfit transition video.\nThe character in photo 1 transitions into the outfit in photo 3 and the character in photo 2 transitions into the outfit in photo 4'+(f?', and they are at the location in photo 5':'')+'.',
    'OUTFIT:\nphoto 3: the outfit worn by the character in photo 1 at second 4.\nphoto 4: the outfit worn by the character in photo 2 at second 4.',
    'MOVEMENT AND CAMERA:\nseconds 0-3: character 1 and character 2 look at each other and point at each other\'s outfit as if they are saying why is your outfit so tacky (but without speaking)',
    'seconds 3-4: both characters jump in place, and at second 4 their outfits change instantly (outfit cut transition): the character in photo 1 wears the outfit in photo 3 and character 2 wears the outfit in photo 4.',
    'after that they are busy tidying their own outfits as if very pleased with them, then both characters look at each other\'s outfit and gesture that the outfit suits you (no speaking), and both pose in a way that fits their own gender and their outfit'
  ];
  if(ar)p.push('direction: '+ar+'.');
  p.push('LOCATION:\n'+(f?'photo 5 is the location, take the lighting and atmosphere from this photo':enLokasiVid())+'.');
  if(h)p.push(enTeksHook(h));
  p.push('STYLE:\nprofessional outfit cut transition.');
  p.push('camera: static.');
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, changes to the outfit, deformed hands, extra fingers. no music and no talking character. no phone or camera visible in the video.');
  return p.join('\n\n');
}
/* Asset p_20: teks dari user (1 Jan 2027, salah ketik dirapikan). Dengan foto lokasi: foto 3 = lokasi. Tanpa foto lokasi: lokasi dari teks pilihan,
   "duduk didalam mobil" hanya dipakai selama lokasinya masih bawaan (mobil). Arahan dan teks hook hanya ditambahkan kalau diisi. */
function mobilTutup(){return pakaiFotoLok()||rapikanIsian(lokasiVid())===rapikanIsian(T().lokasiAwal);}
function promptOutfitTutup(h){
  if(!adminPrompt())return enOutfitTutup(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'TUGAS:\nBuat video outfit transisi'+(mobilTutup()?' yang dimana karakter duduk didalam mobil':'')+'.\nyang dimana videonya langsung dimulai dengan karakter foto 1 memegang kamera dengan tangan kanan dan akan transisi memakai outfit foto 2, transisinya adalah transisi cut dengan kamera ditutup dengan tangan kiri karakter sampai videonya gelap total pada detik 4.'+(f?' dan lokasinya ada di foto 3.':''),
    'OUTFIT:\nfoto 2: outfit yang akan dipakai oleh karakter foto 1 pada detik ke 4. pastikan benar-benar 100% outfit foto 2 yang dipakai.',
    'GERAKAN DAN KAMERA:\ndetik 0-4: video langsung dimulai dengan karakter memegang kamera dengan tangan kanan dari sudut high angle yang memperlihatkan dirinya, dan pada detik 3,5 karakter langsung menutup kameranya dengan tangan kiri sampai kamera gelap total.',
    'detik 4: video dimulai dari karakter sudah memakai outfit foto 2, dan kameranya tetap dipegang oleh karakter dengan tangan kanan yang memperlihatkan dirinya sendiri. lakukan beberapa pose yang anggun dimana dimulai dari pose tangan kirinya berada di bawah dagunya dengan jari-jarinya digerakkan dengan anggun.'
  ];
  if(ar)p.push('arahan: '+ar+'.');
  p.push('LOKASI:\n'+(f?'foto 3 adalah lokasinya, pencahayaan dan suasana ambil dari foto ini':lokasiVid())+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('GAYA:\ntransisi cut outfit profesional.');
  p.push('kamera: bergerak sesuai tangan karakter, karena kameranya (kita) dipegang oleh karakter.');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, outfit berubah, tangan cacat, jari berlebih. jangan ada musik atau karakter yang berbicara. jangan ada hp atau kamera terlihat dalam video.');
  return p.join('\n\n');
}
function enOutfitTutup(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'TASK:\nCreate an outfit transition video'+(mobilTutup()?' where the character is sitting inside a car':'')+'.\nThe video starts right away with the character in photo 1 holding the camera with their right hand, then transitions into the outfit in photo 2. The transition is a cut transition where the camera is covered by the character\'s left hand until the video is completely dark at second 4.'+(f?' The location is in photo 3.':''),
    'OUTFIT:\nphoto 2: the outfit worn by the character in photo 1 at second 4. make sure it is truly 100% the outfit in photo 2.',
    'MOVEMENT AND CAMERA:\nseconds 0-4: the video starts right away with the character holding the camera with their right hand from a high angle that shows themselves, and at second 3.5 the character immediately covers the camera with their left hand until the camera is completely dark.',
    'second 4: the video starts with the character already wearing the outfit in photo 2, and the camera is still held by the character with their right hand, showing themselves. do several graceful poses, starting with the left hand under the chin with its fingers moving gracefully.'
  ];
  if(ar)p.push('direction: '+ar+'.');
  p.push('LOCATION:\n'+(f?'photo 3 is the location, take the lighting and atmosphere from this photo':enLokasiVid())+'.');
  if(h)p.push(enTeksHook(h));
  p.push('STYLE:\nprofessional outfit cut transition.');
  p.push('camera: moves with the character\'s hand, because the camera (us) is held by the character.');
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, changes to the outfit, deformed hands, extra fingers. no music and no talking character. no phone or camera visible in the video.');
  return p.join('\n\n');
}
/* Asset p_21: teks dari user (2 Jan 2027, salah ketik dirapikan). Dengan foto lokasi: foto 3 = lokasi. */
function promptOutfitReveal(h){
  if(!adminPrompt())return enOutfitReveal(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'TUGAS:\nBuat video outfit transisi yang dimana karakter berdiri dengan memegang hanger dan di hangernya sudah terpasang outfit foto 2.\nPada detik ke 4, lakukan transisi cut dimana karakternya memakai outfit foto 2.',
    'LOKASI:\n'+(f?'foto 3 adalah lokasinya, suasana dan pencahayaannya ambil dari foto 3':lokasiVid())+'.',
    'OUTFIT:\nfoto 2: outfit yang akan dipakai oleh karakter foto 1 pada detik ke 4. pastikan benar-benar 100% outfit foto 2 yang dipakai.',
    'GERAKAN DAN KAMERA:\ndetik 0-4: video langsung dimulai dengan karakter memegang hanger (outfit foto 2 sudah terpasang di hangernya), gerakan karakter mengisyaratkan seakan mengatakan: "kita pakai ini (outfit) sekarang??". Lalu pada detik ke 3 karakter langsung mendekatkan outfit di hanger ke kamera sampai kamera gelap total pada detik ke 4. Disini kamera diam total.',
    'detik 4-5: video dimulai dari karakter sudah memakai outfit foto 2 dan gerakan karakter menyentuh dagunya dengan anggun. Kamera: close up karakter dari perut sampai kepala.',
    'Detik 5-6: video dimulai dengan karakter sudah memakai outfit foto 2. Kamera: close up bagian detail dari outfit.',
    'Detik 6-7: video langsung dimulai dengan karakter sudah memakai outfit foto 2 dan posenya adalah mirror selfie, dengan memperlihatkan bagian depan outfit.',
    'Detik 7-8: video langsung dimulai dengan karakter sudah memakai outfit foto 2 dan posenya adalah mirror selfie, dengan memperlihatkan bagian samping outfit dengan pose yang anggun.'
  ];
  if(ar)p.push('arahan: '+ar+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('GAYA:\ntransisi cut outfit profesional.');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, outfit berubah, tangan cacat, jari berlebih. jangan ada musik atau karakter yang berbicara.');
  return p.join('\n\n');
}
function enOutfitReveal(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok();
  var p=[
    'TASK:\nCreate an outfit transition video where the character stands holding a hanger with the outfit from photo 2 already on it.\nAt second 4, do a cut transition to the character wearing the outfit from photo 2.',
    'LOCATION:\n'+(f?'photo 3 is the location, take the atmosphere and lighting from photo 3':enLokasiVid())+'.',
    'OUTFIT:\nphoto 2: the outfit worn by the character in photo 1 at second 4. make sure it is truly 100% the outfit in photo 2.',
    'MOVEMENT AND CAMERA:\nseconds 0-4: the video starts right away with the character holding the hanger (the outfit from photo 2 is already on it), and the character\'s gesture suggests they are saying: "shall we wear this (outfit) now??". Then at second 3 the character immediately brings the outfit on the hanger close to the camera until the camera is completely dark at second 4. The camera stays completely still here.',
    'seconds 4-5: the video starts with the character already wearing the outfit from photo 2, gracefully touching their chin. Camera: close up of the character from stomach to head.',
    'Seconds 5-6: the video starts with the character already wearing the outfit from photo 2. Camera: close up of the outfit details.',
    'Seconds 6-7: the video starts right away with the character already wearing the outfit from photo 2 in a mirror selfie pose, showing the front of the outfit.',
    'Seconds 7-8: the video starts right away with the character already wearing the outfit from photo 2 in a mirror selfie pose, showing the side of the outfit with a graceful pose.'
  ];
  if(ar)p.push('direction: '+ar+'.');
  if(h)p.push(enTeksHook(h));
  p.push('STYLE:\nprofessional outfit cut transition.');
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, changes to the outfit, deformed hands, extra fingers. no music and no talking character.');
  return p.join('\n\n');
}
/* Asset p_22: teks dari user (2 Jan 2027, salah ketik dirapikan). Adegan dipotong sesuai durasi: 8 detik = 8 adegan, 10 = 10, 14 = 12. */
var ADEGAN_TELAPAK=[ // [detik selesai, Indonesia, Inggris]
  [0.5,'0–0,5 dtk: video langsung dimulai dengan karakter berdiri santai, menunduk sambil tersenyum, tangan berayun ringan.','0–0.5 s: the video starts right away with the character standing relaxed, looking down and smiling, hands swinging lightly.'],
  [2,'0,5–2 dtk: maju mendekati kamera, tangan kanan membentuk gestur telepon di dekat pipi, sambil menyapa ke kamera.','0.5–2 s: steps toward the camera, right hand making a phone gesture near the cheek, while greeting the camera.'],
  [2.5,'2–2,5 dtk: menurunkan tangan lalu tersenyum.','2–2.5 s: lowers the hand and smiles.'],
  [3.5,'2,5–3,5 dtk: telapak tangan maju sampai lensa gelap total karena ditutup, lalu ditarik (transisi cut).','2.5–3.5 s: the palm moves forward until the lens is covered and completely dark, then pulls away (cut transition).'],
  [4,'3,5–4 dtk: mundur menjauh (di sini karakter sudah memakai outfit foto 2), tangan kanan membawa tas.','3.5–4 s: steps back (the character is now wearing the outfit from photo 2), right hand carrying a bag.'],
  [5,'4–5 dtk: memegang tas dengan dua tangan di depan pinggang, senyum ke kamera.','4–5 s: holds the bag with both hands in front of the waist, smiling at the camera.'],
  [6.5,'5–6,5 dtk: tas pindah ke tangan kanan di samping badan. Tangan kiri direntangkan ke samping, kepala miring, pandangan ke bawah.','5–6.5 s: the bag moves to the right hand beside the body. Left arm stretched out to the side, head tilted, eyes looking down.'],
  [8,'6,5–8 dtk: tangan kiri kembali memegang tas di depan, kaki melangkah kecil.','6.5–8 s: the left hand holds the bag in front again, small steps.'],
  [9.5,'8–9,5 dtk: tas di tangan kanan, kedua lengan berayun santai, badan bergoyang pelan.','8–9.5 s: bag in the right hand, both arms swinging casually, body swaying gently.'],
  [10,'9,5–10 dtk: badan menyamping ke kiri, wajah tetap ke kamera, tas di depan.','9.5–10 s: body turned sideways to the left, face still toward the camera, bag in front.'],
  [11,'10–11 dtk: berjalan mendekati kamera, lalu memegang tas dengan dua tangan.','10–11 s: walks toward the camera, then holds the bag with both hands.'],
  [14,'11–14 dtk: tetap memegang tas, kepala sedikit miring sambil tersenyum ke kamera sampai video selesai.','11–14 s: keeps holding the bag, head slightly tilted, smiling at the camera until the video ends.']
];
function adeganTelapak(i){var d=+S.dur||8;return ADEGAN_TELAPAK.filter(function(a){return a[0]<=d;}).map(function(a){return '• '+a[i];}).join('\n');}
function promptOutfitTelapak(h){
  if(!adminPrompt())return enOutfitTelapak(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),d=+S.dur||8;
  var p=[
    'TUGAS:\nBuat video outfit transisi berdurasi '+d+' detik.\nPada detik ke 3,5, lakukan transisi cut dimana karakternya memakai outfit foto 2.',
    'LOKASI:\n'+(f?'foto 3 adalah lokasinya, suasana dan pencahayaannya ambil dari foto 3':lokasiVid())+'.',
    'KARAKTER:\nfoto 1: karakter utama. detik 0-3,5: karakter memakai outfit foto 1 dulu.',
    'OUTFIT:\nfoto 2: outfit yang akan dipakai oleh karakter foto 1 mulai detik ke 3,5. pastikan benar-benar 100% outfit foto 2 yang dipakai.',
    'GERAKAN DAN KAMERA:\n'+adeganTelapak(1)
  ];
  if(ar)p.push('arahan: '+ar+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('GAYA:\ntransisi cut outfit.');
  p.push('kamera: diam.');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, outfit berubah, tangan cacat, jari berlebih. jangan ada musik atau karakter yang berbicara.');
  return p.join('\n\n');
}
function enOutfitTelapak(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),d=+S.dur||8;
  var p=[
    'TASK:\nCreate a '+d+'-second outfit transition video.\nAt second 3.5, do a cut transition to the character wearing the outfit from photo 2.',
    'LOCATION:\n'+(f?'photo 3 is the location, take the atmosphere and lighting from photo 3':enLokasiVid())+'.',
    'CHARACTER:\nphoto 1: the main character. seconds 0-3.5: the character first wears the outfit from photo 1.',
    'OUTFIT:\nphoto 2: the outfit worn by the character in photo 1 from second 3.5. make sure it is truly 100% the outfit in photo 2.',
    'MOVEMENT AND CAMERA:\n'+adeganTelapak(2)
  ];
  if(ar)p.push('direction: '+ar+'.');
  if(h)p.push(enTeksHook(h));
  p.push('STYLE:\noutfit cut transition.');
  p.push('camera: still.');
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, changes to the outfit, deformed hands, extra fingers. no music and no talking character.');
  return p.join('\n\n');
}
/* Asset p_23: teks dari user (2 Jan 2027, salah ketik dirapikan). Adegan dipotong/diperpanjang sesuai durasi. */
var ADEGAN_KIPAS=[ // [mulai, selesai, Indonesia, Inggris]
  [0,1.5,'berdiri santai, tangan kanan memegang kipas tertutup di samping badan, tangan kiri di pinggang. Senyum, kepala miring, badan bergoyang pelan.','stands relaxed, right hand holding the closed fan beside the body, left hand on the waist. Smiling, head tilted, body swaying gently.'],
  [1.5,2.5,'tangan kiri lepas dari pinggang, kedua lengan berayun mengikuti goyangan badan.','the left hand leaves the waist, both arms swing along with the sway of the body.'],
  [2.5,3.5,'kipas tertutup diangkat ke dekat pipi, kepala miring manja, senyum ke kamera.','the closed fan is raised near the cheek, head tilted sweetly, smiling at the camera.'],
  [3.5,4.5,'kipas diayunkan ke bawah lalu ke atas dengan lebar (momen transisi).','the fan swings down then up in a wide motion (transition moment).'],
  [4.5,6.5,'begitu kipas sudah terbuka di samping wajah dan menutupi sebagian pipi, karakter sudah memakai outfit foto 2. Tangan kiri memegang tas kecil, kepala miring.','as soon as the fan is open beside the face, covering part of the cheek, the character is already wearing the outfit from photo 2. Left hand holding a small bag, head tilted.'],
  [6.5,7,'kipas diayunkan ke samping luar.','the fan swings outward to the side.'],
  [7,8,'kipas dibawa ke depan dada, tepat di bawah dagu, sambil senyum.','the fan is brought in front of the chest, just below the chin, while smiling.'],
  [8,9.5,'kipas diturunkan ke samping paha, badan bergoyang pelan.','the fan is lowered beside the thigh, body swaying gently.'],
  [9.5,11,'kipas naik lagi ke samping wajah, mata sesekali terpejam sambil senyum lebar.','the fan rises beside the face again, eyes closing now and then with a wide smile.'],
  [11,12.5,'berjalan pelan mendekati kamera, kipas tetap di samping wajah.','walks slowly toward the camera, the fan still beside the face.'],
  [12.5,14,'berhenti dekat kamera, badan agak menyerong, kepala miring, senyum lebar ke kamera.','stops close to the camera, body slightly angled, head tilted, smiling widely at the camera.']
];
function adeganKipas(en){
  var d=+S.dur||8,angka=function(n){return en?String(n):String(n).replace('.',',');};
  return ADEGAN_KIPAS.filter(function(a){return a[0]<d;}).map(function(a){return '• '+angka(a[0])+'–'+angka(Math.min(a[1],d))+(en?' s: ':' dtk: ')+a[en?3:2];}).join('\n');
}
function promptOutfitKipas(h){
  if(!adminPrompt())return enOutfitKipas(h);
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),d=+S.dur||8;
  var p=[
    'TUGAS:\nBuat video outfit transisi berdurasi '+d+' detik.\nPada detik ke 4,5, lakukan transisi cut dengan kipas dimana karakternya langsung sudah memakai outfit foto 2.\nMomen transisinya pas ketika kipasnya terbuka di detik 4,5.',
    'LOKASI:\n'+(f?'foto 3 adalah lokasinya, suasana dan pencahayaannya ambil dari foto 3':lokasiVid())+'.',
    'KARAKTER:\nfoto 1: karakter utama. detik 0-4,5: karakter memakai outfit foto 1 dulu.',
    'OUTFIT:\nfoto 2: outfit yang akan dipakai oleh karakter foto 1 mulai detik ke 4,5. pastikan benar-benar 100% outfit foto 2 yang dipakai.',
    'GERAKAN DAN KAMERA:\n'+adeganKipas(false)
  ];
  if(ar)p.push('arahan: '+ar+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('GAYA:\ntransisi cut outfit.');
  p.push('kamera: diam.');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, outfit berubah, tangan cacat, jari berlebih. jangan ada musik atau karakter yang berbicara.');
  return p.join('\n\n');
}
function enOutfitKipas(h){
  var ar=rapikanIsian(S.arahan),f=pakaiFotoLok(),d=+S.dur||8;
  var p=[
    'TASK:\nCreate a '+d+'-second outfit transition video.\nAt second 4.5, do a cut transition with a hand fan, where the character is instantly wearing the outfit from photo 2.\nThe transition happens exactly when the fan opens at second 4.5.',
    'LOCATION:\n'+(f?'photo 3 is the location, take the atmosphere and lighting from photo 3':enLokasiVid())+'.',
    'CHARACTER:\nphoto 1: the main character. seconds 0-4.5: the character first wears the outfit from photo 1.',
    'OUTFIT:\nphoto 2: the outfit worn by the character in photo 1 from second 4.5. make sure it is truly 100% the outfit in photo 2.',
    'MOVEMENT AND CAMERA:\n'+adeganKipas(true)
  ];
  if(ar)p.push('direction: '+ar+'.');
  if(h)p.push(enTeksHook(h));
  p.push('STYLE:\noutfit cut transition.');
  p.push('camera: still.');
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, changes to the outfit, deformed hands, extra fingers. no music and no talking character.');
  return p.join('\n\n');
}
/* Asset p_15: teks dari user apa adanya (hanya "outfit dari foto 1" di adegan hanger dibetulkan jadi foto 2). */
function promptOutfitAdegan(h){
  if(!adminPrompt())return enOutfitAdegan(h);
  var ar=rapikanIsian(S.arahan);
  var p=[
    'TUGAS:\nBuat video fashion realistis dari 3 foto referensi, seperti direkam dengan HP.',
    'KARAKTER (Foto 1):\nWajah, warna kulit, dan bentuk tubuh sama persis di semua adegan. Jangan ambil baju, pose,outfitnya atau latar dari Foto 1.',
    'OUTFIT (Foto 2):\nPakai outfit persis seperti di Foto 2, termasuk semua detail yang terlihat. Jangan menambah, mengurangi, atau mengubah apa pun. Jangan ambil wajah atau latar dari Foto 2.',
    'KAMERA:\nkamera diam setinggi pinggang, karakter di tengah, kepala sampai kaki terlihat.',
    'ADEGAN:\ndetik 0-1: dimulai dari karakter dari sisi agak miring kesamping dan langsung balik hadap kamera dengan gerakan yang gak kaku(dan kemudian langsung transisi cut).\ndetik 1-2: langsung dimulai dari pose karakter yang tangannya ada dibawah dagu dan satu kakinya didepan(dan kemudian langsung transisi cut).\ndetik 2-3: langsung dimulai dimana karakter tidak lagi terlihat didalam frame, jadi lokasinya kosong, dan langsung masuk satu tangan yang memegang hanger, dimana hanger tersebut sudah terpasang outfit dari foto 2.(dan kemudian langsung transisi cut).\ndetik 3-4: vidio langsung dimulai dengan pose karakter adalah miror selfie, dimana satu tangannya melentikkan jarinya didagu.(dan kemudian langsung transisi cut).\ndetik 4-5: vidio langsung dimulai dimana pose karakter agak miring kesamping dan mengibaskan halus outfitnya dengan hadap kekamera.(dan kemudian langsung transisi cut).\ndetik 5-6: vidio langsung dimulai dengan karakter melipat tangannya didada.(dan kemudian langsung transisi cut).\ndetik 6-7: vidio langsung dimulai dengan pose karakter miror selfie yang sangat dekat dengan kamera, kemudian mundur dua langkah kebelakang dengan gerakan yang manja.(dan kemudian langsung transisi cut).\ndetik 7-8: vidio langsung dimulai dengan karakter berpose 2 jari yang sangat dekat dengan kamera.'
  ];
  if(ar)p.push('arahan: '+ar+'.');
  p.push('LOKASI:\nlokasinya ada di foto 3.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks')+', watermark, logo tambahan, wajah atau outfit berubah, tangan atau kaki cacat.');
  return p.join('\n\n');
}
function enOutfitAdegan(h){
  var ar=rapikanIsian(S.arahan);
  var p=[
    'TASK:\nCreate a realistic fashion video from 3 reference photos, as if recorded on a phone.',
    'CHARACTER (Photo 1):\nThe face, skin tone, and body shape are exactly the same in every scene. Do not take the clothes, pose, outfit, or background from Photo 1.',
    'OUTFIT (Photo 2):\nWear the outfit exactly as in Photo 2, including every visible detail. Do not add, remove, or change anything. Do not take the face or background from Photo 2.',
    'CAMERA:\nstill camera at waist height, character in the center, visible from head to toe.',
    'SCENES:\n'
    +'second 0-1: starts with the character seen slightly from the side, then turns straight back to face the camera with a movement that is not stiff (then an immediate cut transition).\n'
    +'second 1-2: starts right away with the character posing with a hand under the chin and one foot forward (then an immediate cut transition).\n'
    +'second 2-3: starts right away with the character no longer visible in the frame, so the location is empty, then one hand comes in holding a hanger that already has the outfit from photo 2 on it (then an immediate cut transition).\n'
    +'second 3-4: the video starts right away with the character in a mirror selfie pose, daintily curving the fingers of one hand at the chin (then an immediate cut transition).\n'
    +'second 4-5: the video starts right away with the character turned slightly to the side, gently swishing the outfit while facing the camera (then an immediate cut transition).\n'
    +'second 5-6: the video starts right away with the character crossing their arms over the chest (then an immediate cut transition).\n'
    +'second 6-7: the video starts right away with the character in a mirror selfie pose very close to the camera, then taking two steps back with a playful, feminine movement (then an immediate cut transition).\n'
    +'second 7-8: the video starts right away with the character doing a two-finger pose very close to the camera.'
  ];
  if(ar)p.push('direction: '+ar+'.');
  p.push('LOCATION:\nThe location is in photo 3.');
  if(h)p.push(enTeksHook(h));
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Text')+', watermarks, extra logos, changes to the face or outfit, deformed hands or feet.');
  return p.join('\n\n');
}
/* p_11 Frame (26 Des 2026): teks dari user apa adanya. Arahan dan teks hook hanya ditambahkan kalau diisi;
   kalau ada teks hook, HINDARI "Teks" jadi "Teks selain teks hook" supaya tidak bertabrakan. */
function promptP11(h){
  if(!adminPrompt())return enP11(h);
  var ar=rapikanIsian(S.arahan);
  var p=[`TUGAS:
mulai dari foto referensi, vidio langsung dimulai dengan karakter berjalan ala model fashion profesional. berjalan lurus ke arah kamera

KAMERA:
ada goyangan halus pada kamera atau kurang stabil seolah.

GERAKAN:
Berjalan anggun dan dengan langkah yang profesional ke arah kamera. langsung diawali dengan karakter sedang bejalan dan satu tangan menyentuh bagian kepala, lalu kedua tangan di pinggang sambil sesekali berpose dengan kepala menoleh anggun ke atas, lalu satu tangan merapikan outfit dengan gaya yang anggun. disini karakter tidak pernah menatap ke arah kamera.

efek: ada beberapa efek slow motion saat karakter mengangkat kaki.`
  ];
  if(ar)p.push('arahan: '+ar+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  p.push('HINDARI:\n'+(h?'Teks selain teks hook':'Teks tambahan')+' atau watermark, wajah berubah, outfit berubah, tangan atau kaki cacat.');
  return p.join('\n\n');
}
function enP11(h){
  var ar=rapikanIsian(S.arahan);
  var p=[
    'TASK:\nstarting from the reference photo, the video opens right away with the character walking like a professional fashion model, walking straight toward the camera',
    'CAMERA:\nthere is a gentle camera shake, as if slightly unsteady.',
    'MOVEMENT:\nWalking gracefully with professional steps toward the camera. It starts right away with the character already walking and one hand touching the head, then both hands on the waist while occasionally posing with the head turned gracefully upward, then one hand tidies the outfit in an elegant way. Here the character never looks at the camera.',
    'effect: there are a few slow motion effects when the character lifts their feet.'
  ];
  if(ar)p.push('direction: '+ar+'.');
  if(h)p.push(enTeksHook(h));
  p.push('AVOID:\n'+(h?'Text other than the hook text':'Extra text')+' or watermarks, changes to the face, changes to the outfit, deformed hands or feet.');
  return p.join('\n\n');
}
/* p_12 Frame (28 Des 2026): teks dari user apa adanya. Arahan dan teks hook hanya ditambahkan kalau diisi. */
function promptP12(h){
  if(!adminPrompt())return enP12(h);
  var ar=rapikanIsian(S.arahan);
  var p=[`TUGAS:
mulai dari foto referensi, Buat video POV selfie vlog. Dari video dimulai sampai selesai, karakter selalu memegang kameranya (lensa adalah sudut pandang kita).

KAMERA:
POV selfie vlog. Penonton melihat langsung dari lensa kamera yang digenggam karakter itu sendiri. Bagian atas frame terpotong di dagu. Seluruh badan sampai sepatu terlihat. Artinya wajahnya tidak terlihat karena fokus pada outfitnya.

GERAKAN:
Karakter berjalan santai ke depan sambil terus memegang kamera. Guncangan halus mengikuti langkah kaki.`];
  if(ar)p.push('arahan: '+ar+'.');
  if(h)p.push('TEKS HOOK:\nDi detik 0-'+durHook()+' muncul tulisan estetik sebagai visual hook, tidak menutupi outfit. Tulisannya: "'+h+'"');
  var x='Sudut pandang orang ketiga, teks, watermark, logo, outfit berubah. Tidak ada karakter tambahan di dalam video, hanya ada satu karakter sebagai tokoh utama.';
  p.push('HINDARI:\n'+(h?x.replace(', teks,',', teks selain teks hook,'):x));
  return p.join('\n\n');
}
function enP12(h){
  var ar=rapikanIsian(S.arahan);
  var p=[
    'TASK:\nstarting from the reference photo, create a POV selfie vlog video. From the start of the video to the end, the character keeps holding their camera (the lens is our point of view).',
    'CAMERA:\nPOV selfie vlog. The viewer sees directly from the lens of the camera held by the character. The top of the frame is cut off at the chin. The whole body down to the shoes is visible. This means the face is not visible, because the focus is on the outfit.',
    'MOVEMENT:\nThe character walks casually forward while still holding the camera. A gentle shake follows the footsteps.'
  ];
  if(ar)p.push('direction: '+ar+'.');
  if(h)p.push(enTeksHook(h));
  p.push('AVOID:\nThird-person point of view, '+(h?'text other than the hook text':'text')+', watermarks, logos, changes to the outfit. No extra characters in the video, there is only one character as the main subject.');
  return p.join('\n\n');
}
// pilihan khusus Dialog (p_10 Frame): nada per karakter
function pilRk(k,label){
  var g=k.indexOf('gender')===0,now=S[k]||(g?'female':'santai');
  return '<div class="pb-tp-sf-f"><span class="pb-tp-lbl">'+label+'</span><div class="pb-tp-grid pb-tp-g2" role="group" aria-label="'+esc(label)+'">'
    +(g?[['female','Perempuan'],['male','Laki-laki']]:NADA).map(function(o){return '<button type="button" class="pb-tp-pil" data-rks="'+k+':'+o[0]+'" aria-pressed="'+(now===o[0])+'"><span>'+o[1]+'</span></button>';}).join('')+'</div></div>';
}
function promptSelfie(hook){
  if(T()&&T().vidOutfit)return promptVidOutfit(hook);
  var h=String(hook||'').replace(/\s+/g,' ').replace(/"/g,"'").trim();
  if(T()&&T().gerak==='p11')return promptP11(h);
  if(T()&&T().gerak==='p12')return promptP12(h);
  /* p_5 (permintaan user, 10 Des 2026): teks dari user apa adanya, diterjemahkan ke Inggris tanpa tambahan */
  var p=(T()&&T().gerak==='p10')?promptP10():(T()&&T().gerak==='p8')?promptP8():(T()&&T().gerak==='p9')?promptP9():adminPrompt()?idCermin():(T()&&T().berdiri)?[
    'A natural, ordinary recording, not a professional studio shoot. Just make it natural.',
    'This is a mirror selfie video. The character holds a phone in front of their face and takes a photo of themselves in the mirror. The character\'s face is always covered by the phone from the first second until the video ends, and the face is never visible at all.',
    (T().gerak==='p7')?
     /* p_7 (permintaan user, 10 Des 2026): teks dari user apa adanya, diterjemahkan ke Inggris tanpa tambahan */
     'Seconds 0-2.5: The character stands upright in front of the mirror, one hand holding the phone covering the face, the other hand holding their waist. The character slowly steps closer to the mirror, showing the top.\n'
    +'Seconds 2.5-5: The body tilts slightly to the side, then the character looks down at the outfit, showing off the outfit.\n'
    +'Seconds 5-7.5: The character slowly steps back away from the mirror, showing the outfit from top to bottom.\n'
    +'Seconds 7.5-10: The character steps back again until the whole body is visible from head to toe. The body tilts slightly and moves slowly so the outfit fabric falls naturally.'
    :
    (T().gerak==='p6')?
     /* p_6 (permintaan user, 10 Des 2026): teks dari user apa adanya, diterjemahkan ke Inggris tanpa tambahan */
     'Seconds 0-2.5: One hand holds the phone covering the face. The other hand tidies something near the shoulder, then comes down. The character steps slightly closer to the mirror, the body slightly tilted.\n'
    +'Seconds 2.5-5: The character stands facing the mirror, the free hand touches the waist or stomach, then comes down to the side. The body is slightly tilted while showing the outfit from the front.\n'
    +'Seconds 5-7.5: The character turns the body to the side and leans slightly against the wall, showing the outfit from the side, the phone still covering the face.\n'
    +'Seconds 7.5-10: The character turns back to face the mirror again, the free hand swings gently, then comes down and stays still.'
    :
    'Seconds 0-2.5: The character stands close to the mirror, one hand holding the phone covering the face, the other hand down at the side. The character steps back slightly so the lower part of the outfit is more fully visible.\n'
    +'Seconds 2.5-5: The character stands facing the mirror with feet slightly apart. The free hand is at the side and the body is slightly tilted, showing the outfit from top to bottom.\n'
    +'Seconds 5-7.5: The character steps closer to the mirror. The free hand touches the waist or the lower part of the outfit.\n'
    +'Seconds 7.5-10: The free hand touches the bottom hem of the outfit and the waist of the outfit. The body tilts slightly to show the cut of the outfit, and the character moves closer to the mirror and both hands hold the phone near the face. The face stays covered by the phone until the video ends.',
    'Camera: the phone held by the character, its position stays in front of the face and barely moves. Only a slight natural hand shake.\n'
    +'The phone is visible in the mirror because the character is holding it, but there is no other camera or other phone in the frame.\n'
    +'No music. The character does not speak and makes no sound at all.'
  ]:(+S.dur===8?[
    /* p_4, 8 detik (permintaan user, 12 Des 2026): teks dari user apa adanya; hanya "and" penyambung dua kalimat di detik 5-8 dirapikan */
    'A natural, ordinary recording, not a professional studio shoot. Just make it natural.',
    'This is a mirror selfie video. The character sits, holding a phone in front of their face and taking a photo of themselves in the mirror. The character\'s face is always covered by the phone from the first second until the video ends, and the face is never visible at all. The character stays seated throughout the video.',
    'Seconds 0-2.5: The character sits facing the mirror, one hand holding the phone covering the face, the other hand resting on the lap. The free hand then slowly rises to adjust the sleeve.\n'
    +'Seconds 2.5-5: The free hand rises to adjust the area beside the head, then comes down to touch the chest and the neckline of the outfit.\n'
    +'Seconds 5-8: The free hand stretches out to the side to show the sleeve, then returns to near the chest. The free hand alternately touches the arm and the stomach. The body tilts slightly and moves slowly while showing off the outfit.',
    'Camera: the phone held by the character, its position stays in front of the face and barely moves. Only a slight natural hand shake.\n'
    +'The phone is visible in the mirror because the character is holding it, but there is no other camera or other phone in the frame.\n'
    +'No music. The character does not speak and makes no sound at all.'
  ]:[
    'A natural, ordinary recording, not a professional studio shoot. Just make it natural.',
    'This is a mirror selfie video. The character sits, holding a phone in front of their face and taking a photo of themselves in the mirror. The character\'s face is always covered by the phone from the first second until the video ends, and the face is never visible at all. The character stays seated throughout the video.',
    'Seconds 0-2.5: The character sits facing the mirror, one hand holding the phone covering the face, the other hand resting on the lap. The free hand then slowly rises to adjust the sleeve.\n'
    +'Seconds 2.5-5: The free hand rises to adjust the area beside the head, then comes down to touch the chest and the neckline of the outfit.\n'
    +'Seconds 5-7.5: The free hand stretches out to the side to show the sleeve, then returns to near the chest.\n'
    +'Seconds 7.5-10: The free hand alternately touches the arm and the stomach. The body tilts slightly and moves slowly while showing off the outfit.',
    'Camera: the phone held by the character, its position stays in front of the face and barely moves. Only a slight natural hand shake.\n'
    +'The phone is visible in the mirror because the character is holding it, but there is no other camera or other phone in the frame.\n'
    +'No music. The character does not speak and makes no sound at all.'
  ]);
  if(T().gerak!=='p10')p.push.apply(p,barisArahan()); // p_10: arahan sudah ada di dalam JSON
  if(h)p.push(adminPrompt()?'Di detik 0-'+durHook()+', muncul tulisan estetik sebagai visual hook. Tulisan yang muncul: "'+h+'"':'At seconds 0-'+durHook()+', an aesthetic text appears as a visual hook. The text that appears: "'+h+'"');
  return p.join('\n\n');
}
function idCermin(){ // versi Indonesia mirror selfie p_4-p_7 di promptSelfie
  var buka='Rekaman yang natural dan biasa saja, bukan pemotretan studio profesional. Buat senatural mungkin.';
  var kamera='Kamera: HP yang dipegang karakter, posisinya tetap di depan wajah dan hampir tidak bergerak. Hanya sedikit goyangan tangan yang alami.\n'
    +'HP terlihat di cermin karena dipegang karakter, tapi tidak ada kamera lain atau HP lain di dalam frame.\n'
    +'Tanpa musik. Karakter tidak berbicara dan tidak mengeluarkan suara sama sekali.';
  if(T().berdiri)return [buka,
    'Ini video mirror selfie. Karakter memegang HP di depan wajahnya dan memotret dirinya sendiri di cermin. Wajah karakter selalu tertutup HP dari detik pertama sampai video selesai, dan wajahnya tidak pernah terlihat sama sekali.',
    (T().gerak==='p7')?
      'Detik 0-2.5: Karakter berdiri tegak di depan cermin, satu tangan memegang HP yang menutupi wajah, tangan satunya memegang pinggang. Karakter pelan-pelan melangkah mendekati cermin, memperlihatkan bagian atasan.\n'
     +'Detik 2.5-5: Badan sedikit miring ke samping, lalu karakter menunduk melihat outfit, memamerkan outfit.\n'
     +'Detik 5-7.5: Karakter pelan-pelan mundur menjauhi cermin, memperlihatkan outfit dari atas sampai bawah.\n'
     +'Detik 7.5-10: Karakter mundur lagi sampai seluruh badan terlihat dari kepala sampai kaki. Badan sedikit miring dan bergerak pelan supaya kain outfit jatuh secara alami.'
    :(T().gerak==='p6')?
      'Detik 0-2.5: Satu tangan memegang HP yang menutupi wajah. Tangan satunya merapikan sesuatu di dekat bahu, lalu turun. Karakter melangkah sedikit mendekati cermin, badan agak miring.\n'
     +'Detik 2.5-5: Karakter berdiri menghadap cermin, tangan yang bebas menyentuh pinggang atau perut, lalu turun ke samping. Badan sedikit miring sambil memperlihatkan outfit dari depan.\n'
     +'Detik 5-7.5: Karakter memutar badan ke samping dan sedikit bersandar ke dinding, memperlihatkan outfit dari samping, HP tetap menutupi wajah.\n'
     +'Detik 7.5-10: Karakter kembali menghadap cermin, tangan yang bebas mengayun lembut, lalu turun dan diam.'
    :
      'Detik 0-2.5: Karakter berdiri dekat cermin, satu tangan memegang HP yang menutupi wajah, tangan satunya turun di samping badan. Karakter mundur sedikit supaya bagian bawah outfit terlihat lebih utuh.\n'
     +'Detik 2.5-5: Karakter berdiri menghadap cermin dengan kaki sedikit dibuka. Tangan yang bebas di samping badan dan badan sedikit miring, memperlihatkan outfit dari atas sampai bawah.\n'
     +'Detik 5-7.5: Karakter melangkah mendekati cermin. Tangan yang bebas menyentuh pinggang atau bagian bawah outfit.\n'
     +'Detik 7.5-10: Tangan yang bebas menyentuh tepi bawah outfit dan bagian pinggang outfit. Badan sedikit miring untuk memperlihatkan potongan outfit, lalu karakter mendekat ke cermin dan kedua tangan memegang HP di dekat wajah. Wajah tetap tertutup HP sampai video selesai.',
    kamera];
  return [buka,
    'Ini video mirror selfie. Karakter duduk, memegang HP di depan wajahnya dan memotret dirinya sendiri di cermin. Wajah karakter selalu tertutup HP dari detik pertama sampai video selesai, dan wajahnya tidak pernah terlihat sama sekali. Karakter tetap duduk sepanjang video.',
    'Detik 0-2.5: Karakter duduk menghadap cermin, satu tangan memegang HP yang menutupi wajah, tangan satunya bertumpu di pangkuan. Tangan yang bebas lalu pelan-pelan naik membetulkan lengan baju.\n'
    +'Detik 2.5-5: Tangan yang bebas naik membetulkan area di samping kepala, lalu turun menyentuh dada dan garis leher outfit.\n'
    +(+S.dur===8?
      'Detik 5-8: Tangan yang bebas direntangkan ke samping untuk memperlihatkan lengan baju, lalu kembali ke dekat dada. Tangan yang bebas bergantian menyentuh lengan dan perut. Badan sedikit miring dan bergerak pelan sambil memamerkan outfit.'
     :'Detik 5-7.5: Tangan yang bebas direntangkan ke samping untuk memperlihatkan lengan baju, lalu kembali ke dekat dada.\n'
     +'Detik 7.5-10: Tangan yang bebas bergantian menyentuh lengan dan perut. Badan sedikit miring dan bergerak pelan sambil memamerkan outfit.'),
    kamera];
}

/* ───────── teks prompt Produk Editorial (permintaan user, 6 Des 2026) ─────────
   Tidak lewat _vbBuildFlowText. Yang berubah per produk hanya {produk} dan {narasi}. */
function promptEditorial(produk,ucapan,label,gender,age,accent){
  if(!adminPrompt())return enEditorial(produk,ucapan,label,gender,age,accent);
  var n=String(ucapan||'').replace(/\s+/g,' ').trim();
  var cta=(label==='CTA');
  var jk=gender==='male'?'Laki-laki':'Perempuan';
  var um='umur '+umurN(age,20)+' tahun';
  // efek video: kalimatnya sama dengan template Frame/wizard (video-edit-karakter.js)
  var efek=[];
  if(S.efek.aesthetic&&typeof VB_AESTHETIC_TEXT!=='undefined')efek.push((cta?VB_AESTHETIC_TEXT_SHORT:VB_AESTHETIC_TEXT)+' '+VB_AESTHETIC_ID);
  if(S.efek.sfx&&typeof VB_SFX_TEXT!=='undefined')efek.push(VB_SFX_TEXT);
  if(S.efek.vis&&typeof VB_VISUAL_TEXT!=='undefined')efek.push(VB_VISUAL_TEXT);
  return [
    'Aku ingin kamu bikin satu video promosi produk yang berkualitas, mulai dari foto yang kukirim. Lakukan 4 pergantian scene, mulai dari close up produk dan lain-lain. pokoknya pergantian scene/transisi nya harus cocok dengan konteks vidio, jadi sesuaikan dengan isi skrip dan kerjakan dengan super hati-hati.',
    'Lokasinya tetap di lokasi pada foto referensi.',
    'Jangan tampilkan wajah manusia sama sekali, tangan saja boleh.\nIni video dengan voice-over: tidak ada orang di layar yang berbicara. Narasi hanya terdengar sebagai suara dari luar layar, karakter suaranya ada di suara narator dibawah.',
    'Tidak ada logo tambahan, dan tidak ada musik yang berlirik.',
    'Produk yang dipromosikan adalah '+String(produk||'').trim()+' yang terlihat di foto referensi.',
    'Suara narator (off-screen):\n'
    +'- Usia: '+jk+'(foto 1, jadi sesuaikan suarannya biar pas), '+um+'.\n' // 22 Des 2026 (permintaan user)
    +'Nada: '+nadaId()+'\n'
    +'Aksen: '+aksenAsset(accent),
    'Naskah narasi: "'+n+'"',
    'Suasana (ambient): suara karakter seperti direkam dari HP biasa, ada suara ruangan atau angin yang tipis, santai dan tidak terlalu sempurna seperti rekaman studio.'
  ].concat(barisArahan(),efek).join('\n\n');
}
function enEditorial(produk,ucapan,label,gender,age,accent){
  var n=String(ucapan||'').replace(/\s+/g,' ').trim();
  return [
    'I want you to make one high-quality product promo video, starting from the photo I send. Use 4 scene changes, starting with a product close-up and so on. The scene changes and transitions must fit the context of the video, so match them to the script and work very carefully.',
    'The location stays the same as in the reference photo.',
    'Do not show any human face at all; hands only are fine.\nThis is a voice-over video: no one on screen speaks. The narration is heard only as an off-screen voice; the voice character is described under narrator voice below.',
    'No extra logos, and no music with lyrics.',
    'The product being promoted is '+String(produk||'').trim()+', which is visible in the reference photo.',
    'Narrator voice (off-screen):\n'
    +'- Age: '+enJk(gender)+' (photo 1, so match the voice to it), '+enUsia(age,'young adult, around 20–30 years old')+'.\n'
    +'Tone: '+nadaEn()+'\n'
    +'Accent: '+enAksen(accent),
    'Narration script: "'+n+'"',
    'Ambience: the character\'s voice sounds like it was recorded on an ordinary phone, with faint room or wind noise, relaxed and not too perfect like a studio recording.'
  ].concat(barisArahan(),enEfek(label==='CTA')).join('\n\n');
}

/* ───────── teks prompt Asset p_1 (permintaan user, 11 Des 2026) ─────────
   Kalimat dari user apa adanya. Yang berubah hanya: nama produk, jenis kelamin + usia, aksen (kalau Malaysia dipilih), naskah,
   dan kalimat efek video (sama dengan Frame) di akhir. Lokasi di layar tampil \"AI sesuaikan\", di prompt tetap kalimat user. */
// Lokasi Asset p_1: bawaan "AI sesuaikan" = kalimat user; "Tulis sendiri" = lokasi dari user
function kalimatLokasiAsset(){
  var l=S.sendiri.lokasiAset?String(S.teks.lokasiAset||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/[.\s]+$/,''):'';
  return l?'Lokasi: '+l+'.':'Lokasi: kamu aja yang sesuaikan.';
}
// baris aksen di semua template Asset (22 Des 2026, permintaan user: aksen Medan tertulis "Medan" saja)
function aksenAsset(a){return a==='light Malaysian accent'?'Malaysia':(a==='light Medan accent'?'Medan':(!a||/jakarta|neutral/i.test(a)?'Indonesia':a));}
// Arahan (opsional) di template Asset: kosong = tidak ada baris tambahan
function barisArahan(){var a=rapikanIsian(S.arahan);return a?[(adminPrompt()?'arahan: ':'direction: ')+a+'.']:[];}
/* Asset p_10 (permintaan user, 24 Des 2026): teks dari user apa adanya; prompt 1 dan 2 sama, bedanya hanya naskah yang diisi */
function umurDuo(age){return 'umur '+umurN(age,20)+' tahun';}
function promptAssetDuo(produk,ucapan,gender,age,accent){
  if(!adminPrompt())return enAssetDuo(produk,ucapan,gender,age,accent);
  var p=String(produk||'').trim();
  var l=S.sendiri.lokasiAset?rapikanIsian(S.teks.lokasiAset):'';
  var naskah=String(ucapan||'').split('\n').map(function(x,n){
    x=x.replace(/\s+/g,' ').replace(/"/g,"'").trim();
    return x&&x!=='-'?'karakter '+(n%2?2:1)+': "'+x+'"':'';
  }).filter(Boolean).join('\n');
  function suara(no,g,u){
    return 'Suara karakter dalam foto '+no+':\n- Usia: '+(g==='male'?'Laki-laki':'Perempuan')+'(foto '+no+', jadi sesuaikan suarannya biar pas), '+u+'\n'
      +'- Nada: '+nadaId(no)+'\n- Aksen: '+aksenAsset(accent);
  }
  var bagian=[
    T().rekam
      ?'Bikin satu vidio, dimana vidionya dimulai dari memperlihatkan karakter 2 menampilkan atau memakai produk di foto 3 dan seterusnya (kalo ada) dan situasi nya adalah karakter 1 sedang merekam karakter 2.\nDan setiap karakter 1 berbicara maka kamera nya bakalan diarahkan ke dirinya sendiri dan kembali lagi di arahkan ke karakter 2 ketika karakter 2 berbicara.\n\nProduk nya adalah '+p+'\nDari vidio dimulai sampai vidionya selesai, produk nya akan selalu ada di karakter 2, baik itu dipakai, digunakan, atau diperlihatkan.'
      :'Bikin satu vidio vlog, dimana vidionya dimulai dari karakter 1 memegang hp ala selfie ala vloger. Terus kemudian bakalan diarahkan ke karakter 2, yang dimana karakter 2 sedang menggunakan produk, produk nya adalah '+p+' yang ada dalam foto 3 dan seterusnya(kalo ada).',
    pakaiFotoLok()?'lokasi: foto § adalah lokasi, pakai tempat itu.':'lokasi: '+(l||T().lokasiBawaan||'kamu aja yang sesuaikan, pokoknya tempatnya harus sesuai dengan konteks vidio')+'.',
    'Dialog:\n'+suara(1,gender,umurDuo(age,'dewasa muda, sekitar 20\u201330 tahun')),
    suara(2,S.gender2,umurDuo(S.age2,'dewasa muda, sekitar 20 tahun')),
    '-naskah:\n'+naskah
  ];
  if(S.efek.aesthetic)bagian.push('Muncul beberapa tulisan estetik yang bikin visual vidio jadi lebih menarik dan tulisan pas vidio dimulai berupa tulisan hook yang menarik yang sesuai dengan produk dan isi skrip. Pastikan tulisannya jangan menutupi produk dan karakter. Tulisannya dalam bahasa Indonesia.');
  if(S.efek.sfx&&typeof VB_SFX_TEXT!=='undefined')bagian.push(VB_SFX_TEXT);
  if(S.efek.vis&&typeof VB_VISUAL_TEXT!=='undefined')bagian.push(VB_VISUAL_TEXT);
  bagian.push.apply(bagian,barisArahan());
  bagian.push('larangan: jangan pernah menampilkan hp di vidio, karna hp yang dipegang oleh karakter 1 adalah kamera(kita)');
  return bagian.join('\n\n');
}
function enAssetDuo(produk,ucapan,gender,age,accent){
  var p=String(produk||'').trim();
  var l=S.sendiri.lokasiAset?rapikanIsian(S.teks.lokasiAset):'';
  var naskah=String(ucapan||'').split('\n').map(function(x,n){
    x=x.replace(/\s+/g,' ').replace(/"/g,"'").trim();
    return x&&x!=='-'?'character '+(n%2?2:1)+': "'+x+'"':'';
  }).filter(Boolean).join('\n');
  function suara(no,g,u){
    return 'Voice of the character in photo '+no+':\n- Age: '+enJk(g)+' (photo '+no+', so match the voice to it), '+u+'\n'
      +enNada(no)+'- Accent: '+enAksen(accent);
  }
  function umur(a){return enUsia(a);}
  var bagian=[
    T().rekam
      ?'Make one video that starts by showing character 2 presenting or wearing the product in photo 3 and any later photos (if any). The situation is that character 1 is filming character 2.\nEvery time character 1 speaks, the camera turns to character 1, and it goes back to character 2 when character 2 speaks.\n\nThe product is: '+p+'\nFrom the start of the video to the end, the product is always with character 2, whether worn, used, or shown.'
      :'Make a vlog video that starts with character 1 holding the phone selfie-style, like a vlogger. Then the camera moves to character 2, who is using the product; the product is '+p+', shown in photo 3 and any later photos (if any).',
    pakaiFotoLok()?'location: photo § is the location, use that place.':'location: '+(l||T().lokasiBawaanEn||'you choose; the place just has to fit the context of the video')+'.',
    'Dialogue:\n'+suara(1,gender,umur(age,'young adult, around 20–30 years old')),
    suara(2,S.gender2,umur(S.age2,'young adult, around 20 years old')),
    '-script:\n'+naskah
  ];
  bagian.push.apply(bagian,enEfek(false));
  bagian.push.apply(bagian,barisArahan());
  bagian.push('restriction: never show the phone in the video, because the phone held by character 1 is the camera (us)');
  return bagian.join('\n\n');
}
function promptAsset(produk,ucapan,label,gender,age,accent){
  return geserFoto(promptAssetDasar(produk,ucapan,label,gender,age,accent));
}
function promptAssetDasar(produk,ucapan,label,gender,age,accent){
  if(T().key==='asset_p1')return promptAssetP1(produk,ucapan,label,gender,age,accent);
  if(T().key==='asset_p10'||T().rekam)return promptAssetDuo(produk,ucapan,gender,age,accent);
  if(T().key==='asset_p3')return promptAssetP3(produk,ucapan,label,gender,age,accent);
  if(T().key==='asset_p4'||T().key==='asset_p5')return promptAssetBisik(produk,ucapan,label,gender,age,accent);
  if(T().key==='asset_p9')return promptAssetP9(produk,ucapan,label,gender,age,accent);
  if(T().key==='asset_p6')return promptAssetVlog(produk,ucapan,label,gender,age,accent);
  if(!adminPrompt())return enAssetDasar(produk,ucapan,label,gender,age,accent);
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim();
  var cta=(label==='CTA');
  var jk=gender==='male'?'Laki-laki':'Perempuan';
  var um='umur '+umurN(age,20)+' tahun';
  var efek=[];
  if(S.efek.aesthetic&&typeof VB_AESTHETIC_TEXT!=='undefined')efek.push((cta?VB_AESTHETIC_TEXT_SHORT:VB_AESTHETIC_TEXT)+' '+VB_AESTHETIC_ID);
  if(S.efek.sfx&&typeof VB_SFX_TEXT!=='undefined')efek.push(VB_SFX_TEXT);
  if(S.efek.vis&&typeof VB_VISUAL_TEXT!=='undefined')efek.push(VB_VISUAL_TEXT);
  return ['aku ingin kamu membuat konten promosi yang sangat berkualitas, foto 1 adalah karakter utama, '+(pakaiFotoLok()?'foto § adalah lokasinya, ':'')+'dan foto 2 adalah produk yang akan dipromosikan nama produknya adalah '+String(produk||'').trim()+'. '+(T().tanpaLokasi?'foto 3 adalah lokasinya.':(pakaiFotoLok()?'':kalimatLokasiAsset()+' '))+'Pencahayaan: natural tanpa efek apa pun. jangan kamu merusak produk ketika membuat vidio.\n'
    +'aku ingin vidionya punya 4 pergantian scane yang sangat menarik dan sangat sesuai dengan konteks utama vidionya\n' // 12 Des 2026 (permintaan user): Asset p_1 & p_2
    +'Dialog:\n'
    +'Suara karakter:\n'
    +'- Usia: '+jk+', '+um+'\n'
    +'- Nada: '+nadaId()+'\n'
    +'- Aksen: '+aksenAsset(accent)+'\n'
    +'-naskah: "'+n+'".'
  ].concat(barisArahan(),efek).join('\n\n');
}
/* Asset p_1 (permintaan user, 28 Des 2026): teks dari user apa adanya. Foto lokasi = foto 3. Visual hook detik 0-2 hanya di prompt pertama. */
function promptAssetP1(produk,ucapan,label,gender,age,accent){
  var id=adminPrompt(),n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim(),f=pakaiFotoLok(),nama=String(produk||'').trim();
  var l=S.sendiri.lokasiAset?rapikanIsian(S.teks.lokasiAset):'';
  var um='umur '+umurN(age,20)+' tahun';
  var baris=id?[
    'bikin satu vidio, foto 1 adalah karakter utama, dan foto 2 adalah produk yang akan dipromosikan nama produknya adalah '+nama+'. '+(f?'foto § adalah lokasinya. Pencahayaan: ikutin pencahayaan dari lokasi. ':'')+'jangan kamu merusak produk ketika membuat vidio.',
    'aku ingin vidionya punya 4 pergantian scane yang sangat menarik.'
  ]:[
    'Make one video. Photo 1 is the main character and photo 2 is the product to be promoted; the product name is '+nama+'. '+(f?'Photo § is the location. Lighting: follow the lighting of the location. ':'')+'Do not damage or alter the product when making the video.',
    'I want the video to have 4 very engaging scene changes.'
  ];
  if(!f)baris.push((id?'lokasi: ':'Location: ')+(l||(id
    ?'kafe taman outdoor bernuansa hutan pada malam hari, pepohonan rimbun berdaun lebar, batang pohon besar bertekstur di sisi kanan, kursi besi bergaris dan lampu hangat di belakang, cahaya lembut dari depan dengan latar gelap'
    :'outdoor forest-style garden cafe at night, dense trees with broad leaves, a large textured tree trunk on the right, striped metal chairs and warm lights in the background, soft front light against a dark backdrop'))+'.');
  baris=baris.concat(id?[
    'Dialog:\nSuara karakter:\n- Usia: '+(gender==='male'?'Laki-laki':'Perempuan')+', '+um+'\n- Nada: '+nadaId()+'\n- Aksen: '+aksenAsset(accent)+'\n-naskah: "'+n+'".'
  ]:[
    'Dialogue:\nCharacter voice:\n- Age: '+enJk(gender)+', '+enUsia(age,'young adult, around 20–30 years old')+'\n'+enNada()+'- Accent: '+enAksen(accent)+'\n-script: "'+n+'".'
  ]);
  if(label!=='CTA')baris.push(id?'detik 0-2 berikan satu visual hook yang bisa bikin penonton penasaran.':'Seconds 0-2: give one visual hook that makes viewers curious.');
  return baris.concat(barisArahan(),id?efekAsset(label==='CTA'):enEfek(label==='CTA')).join('\n\n');
}
function efekAsset(cta){
  var e=[];
  if(S.efek.aesthetic&&typeof VB_AESTHETIC_TEXT!=='undefined')e.push((cta?VB_AESTHETIC_TEXT_SHORT:VB_AESTHETIC_TEXT)+' '+VB_AESTHETIC_ID);
  if(S.efek.sfx&&typeof VB_SFX_TEXT!=='undefined')e.push(VB_SFX_TEXT);
  if(S.efek.vis&&typeof VB_VISUAL_TEXT!=='undefined')e.push(VB_VISUAL_TEXT);
  return e;
}
function enAssetDasar(produk,ucapan,label,gender,age,accent){
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim();
  var f=pakaiFotoLok(),l=S.sendiri.lokasiAset?rapikanIsian(S.teks.lokasiAset):'';
  return ['I want you to create very high-quality promotional content. Photo 1 is the main character, '+(f?'photo § is the location, ':'')+'and photo 2 is the product to be promoted; the product name is '+String(produk||'').trim()+'. '+(T().tanpaLokasi?'Photo 3 is the location. ':(f?'':'Location: '+(l||'you choose a fitting one')+'. '))+'Lighting: natural, with no effects at all. Do not damage or distort the product when making the video.\n'
    +'I want the video to have 4 very engaging scene changes that closely match the main context of the video\n'
    +'Dialogue:\n'
    +'Character voice:\n'
    +'- Age: '+enJk(gender)+', '+enUsia(age,'young adult, around 20–30 years old')+'\n'
    +enNada()
    +'- Accent: '+enAksen(accent)+'\n'
    +'-script: "'+n+'".'
  ].concat(barisArahan(),enEfek(label==='CTA')).join('\n\n');
}

/* Asset p_3 Muse (permintaan user, 1 Jan 2027): teks dari user apa adanya. Prompt 1 = unboxing (dengan visual hook), prompt 2 dst =
   karakter puas. Yang berubah hanya nama produk, jenis kelamin + usia, nada, aksen, dan naskah. */
function promptAssetP3(produk,ucapan,label,gender,age,accent){
  if(!adminPrompt())return enAssetP3(produk,ucapan,label,gender,age,accent);
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/\.+$/,'');
  var jk=gender==='male'?'Laki-laki':'Perempuan';
  var um='umur '+umurN(age,20)+' tahun';
  var awal=label==='Hook';
  var baris=[
    'tugas:',
    awal?'buatkan vidio voice over, dimana vidio dimulai dengan unboxing produk yang menarik, memperlihatkan produk, dan memakai produk.'
        :'buatkan vidio voice over, dimana vidio dimulai dengan scane dimana karakter sangat puas dengan produknya, dan memperlihatkan lagi produknya kekamera, pokoknya kamu sesuaikan aja.',
    'foto 1 adalah karakter.',
    'foto 2 adalah produknya yaitu '+String(produk||'').trim()+'.',
    'foto 3 adalah lokasinya, suasana dan pencahayan ambil dari foto lokasi.',
    'Dialog:',
    'Suara karakter:',
    '- Usia: '+jk+'(foto 1, jadi sesuaikan suarannya biar pas), '+um,
    '- Nada: '+nadaId(),
    '- Aksen: '+aksenAsset(accent),
    '-naskah: "'+n+'".'
  ];
  if(awal)baris.push('visual:','-hook: dari detik 0-3 wajib ada visual hook yang sangat menarik dan cocok dengan konteks vidio.');
  baris.push('-karakter: didalam vidio ini, karakter tidak boleh berbicara sedikitpun(artinya adalah dialog harus dari luar layar atau voice over)',
    'scane: lakukan 4 pergantian scane, saat pergantian scane, gunakan transisi cut.');
  return [baris.join('\n')].concat(barisArahan(),efekAsset(label==='CTA')).join('\n\n');
}
function enAssetP3(produk,ucapan,label,gender,age,accent){
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/\.+$/,'');
  var awal=label==='Hook';
  var baris=[
    'task:',
    awal?'make a voice-over video that opens with an engaging unboxing of the product, shows the product, and shows the product being used.'
        :'make a voice-over video that opens with a scene where the character is very satisfied with the product, and shows the product to the camera again; just adjust it as you see fit.',
    'photo 1 is the character.',
    'photo 2 is the product, namely '+String(produk||'').trim()+'.',
    'photo 3 is the location; take the atmosphere and lighting from the location photo.',
    'Dialogue:',
    'Character voice:',
    '- Age: '+enJk(gender)+' (photo 1, so match the voice to it), '+enUsia(age,'young adult, around 20–30 years old'),
    '- Tone: '+nadaEn(),
    '- Accent: '+enAksen(accent),
    '-script: "'+n+'".'
  ];
  if(awal)baris.push('visuals:','-hook: from second 0-3 there must be a very eye-catching visual hook that fits the context of the video.');
  baris.push('-character: in this video the character must not speak at all (meaning the dialogue must come from off-screen, as a voice-over)',
    'scenes: use 4 scene changes, with a cut transition between scenes.');
  return [baris.join('\n')].concat(barisArahan(),enEfek(label==='CTA')).join('\n\n');
}

/* Asset p_4 & p_5 (permintaan user, 22 Des 2026): teks dari user apa adanya. p_4: foto 2 lokasi, foto 3 produk. p_5: foto 2 produk,
   lokasi dari langkah Lokasi. Visual hook detik 0-3 hanya di prompt 1. */
function promptAssetBisik(produk,ucapan,label,gender,age,accent){
  if(!adminPrompt())return enAssetBisik(produk,ucapan,label,gender,age,accent);
  var p4=T().key==='asset_p4',no=p4?3:2;
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/\.+$/,'');
  var jk=gender==='male'?'Laki-laki':'Perempuan';
  var um='umur '+umurN(age,20)+' tahun';
  var lok='';
  if(pakaiFotoLok())lok='\n-lokasi: pakai lokasi pada foto §.';
  else if(!p4){
    var l=S.sendiri.lokasiAset?String(S.teks.lokasiAset||'').replace(/\s+/g,' ').trim().replace(/[.\s]+$/,''):'';
    lok='\n-lokasi: '+(l||'kamu aja yang sesuakan, pokoknya lokasinya wajib lokasi yang menarik dan bukan lokasi yang tempate')+'.';
  }
  var bagian=[
    'aku ingin kamu bikin satu vidio promosi yang dimana karakter didalam foto satu bakalan terus berbisik kekamera ketika berbicara, dan satuhal yang perlu kamu ingat, kita akan bikin promosi produk, jadi pastikan produk yang kamu bikin wajib 100% sesuai dengan foto '+no+' dan seterusnya(kalo memang ada).',
    'foto 1 adalah karakter.\n'+(p4?'foto 2 adalah lokasi.\n':(pakaiFotoLok()?'foto § adalah lokasi.\n':''))+'foto '+no+' dan seterusnya(kalo ada) adalah produknya yaitu '+String(produk||'').trim()+'.',
    'Dialog:\nSuara karakter:\n-suara: wajib berbisik kekamera secara dekat.\n'
    +'- Usia: '+jk+'(foto 1, jadi sesuaikan suarannya biar pas), '+um+'\n'
    +'- Nada: '+nadaId()+'\n'
    +'- Aksen: '+aksenAsset(accent)+'\n'
    +'-naskah: "'+n+'".',
    'visual:\n'
    +(label==='CTA'?'':'-hook: dari detik 0-3 wajib ada visual hook yang sangat menarik dan cocok dengan konteks vidio.\n')
    +'-karakter: karakter dalam foto 1 bakalan sangat dekat dengan kamera, dan ketika berbisik maka langsung mendekat ke kamera dengan sangat dekat dengan gerakan ala-ala orang yang lagi berbisik. gunanya supaya suaranya keliahatan berbisik, pastikan suara yang dihasilkan benar-benar bisikan.\n'
    +'-yang dilakukan oleh karakter : karakter bakalan berbisik kekamera sambil sesekali memperlihatkan produk, jadi kamu sesuaikan aja.\n'
    +'scane: tidak ada pergantian scane, disini kameranya diam dan karakter sangat dekat dengan kamera.'+lok
  ];
  bagian.push.apply(bagian,barisArahan());
  if(S.efek.aesthetic)bagian.push('Muncul beberapa tulisan estetik yang bikin visual vidio jadi lebih menarik dan tulisan pas vidio dimulai berupa tulisan hook yang menarik yang sesuai dengan produk dan isi skrip. Pastikan tulisannya jangan menutupi produk dan karakter. Tulisannya dalam bahasa Indonesia.');
  if(S.efek.sfx&&typeof VB_SFX_TEXT!=='undefined')bagian.push(VB_SFX_TEXT);
  if(S.efek.vis&&typeof VB_VISUAL_TEXT!=='undefined')bagian.push(VB_VISUAL_TEXT);
  return bagian.join('\n\n');
}
function enAssetBisik(produk,ucapan,label,gender,age,accent){
  var p4=T().key==='asset_p4',no=p4?3:2;
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/\.+$/,'');
  var lok='';
  if(pakaiFotoLok())lok='\n-location: use the location in photo §.';
  else if(!p4){
    var l=S.sendiri.lokasiAset?String(S.teks.lokasiAset||'').replace(/\s+/g,' ').trim().replace(/[.\s]+$/,''):'';
    lok='\n-location: '+(l||'you choose; it must be an interesting location, not a generic template-looking one')+'.';
  }
  var bagian=[
    'I want you to make a promo video where the character in photo 1 keeps whispering into the camera whenever they speak, and one thing you need to remember: we are making a product promotion, so make sure the product you create is 100% identical to photo '+no+' and any later photos (if there are any).',
    'photo 1 is the character.\n'+(p4?'photo 2 is the location.\n':(pakaiFotoLok()?'photo § is the location.\n':''))+'photo '+no+' and any later photos are the product, namely '+String(produk||'').trim()+'.',
    'Dialogue:\nCharacter voice:\n-voice: must whisper into the camera up close.\n'
    +'- Age: '+enJk(gender)+' (photo 1, so match the voice to it), '+enUsia(age,'young adult, around 20–30 years old')+'\n'
    +enNada()
    +'- Accent: '+enAksen(accent)+'\n'
    +'-script: "'+n+'".',
    'visuals:\n'
    +(label==='CTA'?'':'-hook: from second 0-3 there must be a very eye-catching visual hook that fits the context of the video.\n')
    +'-character: the character in photo 1 is very close to the camera, and when whispering moves right up to the camera with the gestures of someone who is whispering. The point is to make it look like whispering; make sure the generated voice is a real whisper.\n'
    +'-what the character does: the character whispers into the camera while occasionally showing the product, so adjust as needed.\n'
    +'scenes: no scene changes; the camera stays still and the character is very close to the camera.'+lok
  ];
  bagian.push.apply(bagian,barisArahan());
  bagian.push.apply(bagian,enEfek(false));
  return bagian.join('\n\n');
}

/* Asset p_6 (permintaan user, 23 Des 2026): teks dari user. Prompt 1 (Hook) = kamera berpindah ke karakter 2; prompt 2 (CTA) = karakter 2
   di samping karakter 1. Di prompt 2 user menulis "tas"; dipakai nama produk yang diisi supaya cocok dengan foto 3. */
function promptAssetVlog(produk,ucapan,label,gender,age,accent){
  if(!adminPrompt())return enAssetVlog(produk,ucapan,label,gender,age,accent);
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/\.+$/,'');
  var p=String(produk||'').trim();
  var jk=gender==='male'?'Laki-laki':'Perempuan';
  var um='umur '+umurN(age,20)+' tahun';
  var l=S.sendiri.lokasiAset?String(S.teks.lokasiAset||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/[.\s]+$/,''):'';
  var adegan=label==='CTA'
    ?'Dan disamping nya ada karakter 2 sedang memegang atau memakai produk, produk nya adalah '+p+' yang ada dalam foto 3 dan seterusnya(kalo ada).'
    :'Terus kemudian bakalan diarahkan ke karakter 2, yang dimana karakter 2 sedang menggunakan produk, produk nya adalah '+p+' yang ada dalam foto 3 dan seterusnya(kalo ada).';
  var bagian=[
    'Bikin satu vidio vlog, dimana vidionya dimulai dari karakter 1 memegang hp ala selfie ala vloger. '+adegan,
    'foto 1 adalah karakter 1.\nfoto 2 adalah karakter 2.\n'+(pakaiFotoLok()?'foto § adalah lokasi.\n':'')+'foto 3 dan seterusnya(kalo ada) adalah produknya yaitu '+p+'. Bentuk dan warna produk wajib sama dengan foto 3.',
    pakaiFotoLok()?'lokasi: pakai lokasi pada foto §.':'lokasi: '+(l||'kamu aja yang sesuaikan, pokoknya tempatnya harus sesuai dengan konteks vidio')+'.',
    'Dialog:\nSuara karakter dalam foto 1:\n'
    +'- Usia: '+jk+'(foto 1, jadi sesuaikan suarannya biar pas), '+um+'\n'
    +'- Nada: '+nadaId()+'\n'
    +'- Aksen: '+aksenAsset(accent)+'\n'
    +'-naskah: "'+n+'".'
  ];
  bagian.push.apply(bagian,barisArahan());
  if(S.efek.aesthetic)bagian.push('Muncul beberapa tulisan estetik yang bikin visual vidio jadi lebih menarik dan tulisan pas vidio dimulai berupa tulisan hook yang menarik yang sesuai dengan produk dan isi skrip. Pastikan tulisannya jangan menutupi produk dan karakter. Tulisannya dalam bahasa Indonesia.');
  if(S.efek.sfx&&typeof VB_SFX_TEXT!=='undefined')bagian.push(VB_SFX_TEXT);
  if(S.efek.vis&&typeof VB_VISUAL_TEXT!=='undefined')bagian.push(VB_VISUAL_TEXT);
  return bagian.join('\n\n');
}
function enAssetVlog(produk,ucapan,label,gender,age,accent){
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/\.+$/,'');
  var p=String(produk||'').trim();
  var l=S.sendiri.lokasiAset?rapikanIsian(S.teks.lokasiAset):'';
  var adegan=label==='CTA'
    ?'And next to them is character 2 holding or using the product; the product is '+p+', shown in photo 3 and any later photos (if any).'
    :'Then the camera moves to character 2, who is using the product; the product is '+p+', shown in photo 3 and any later photos (if any).';
  var bagian=[
    'Make a vlog video that starts with character 1 holding the phone selfie-style, like a vlogger. '+adegan,
    'photo 1 is character 1.\nphoto 2 is character 2.\n'+(pakaiFotoLok()?'photo § is the location.\n':'')+'photo 3 and any later photos are the product, namely '+p+'. The product\'s shape and color must match photo 3.',
    pakaiFotoLok()?'location: use the location in photo §.':'location: '+(l||'you choose; the place just has to fit the context of the video')+'.',
    'Dialogue:\nVoice of the character in photo 1:\n'
    +'- Age: '+enJk(gender)+' (photo 1, so match the voice to it), '+enUsia(age,'young adult, around 20–30 years old')+'\n'
    +enNada()
    +'- Accent: '+enAksen(accent)+'\n'
    +'-script: "'+n+'".'
  ];
  bagian.push.apply(bagian,barisArahan());
  bagian.push.apply(bagian,enEfek(false));
  return bagian.join('\n\n');
}

/* Asset p_9 (permintaan user, 23 Des 2026): teks dari user apa adanya. Prompt 2 (CTA) tanpa baris visual hook. */
function promptAssetP9(produk,ucapan,label,gender,age,accent){
  if(!adminPrompt())return enAssetP9(produk,ucapan,label,gender,age,accent);
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/\.+$/,'');
  var jk=gender==='male'?'Laki-laki':'Perempuan';
  var um='umur '+umurN(age,20)+' tahun';
  var ar=rapikanIsian(S.arahan);
  var bagian=[
    'aku ingin kamu bikin satu vidio promosi yang berfokus pada produk aja, jangan pernah menampilkan wajah manusia, cukup tangan aja. lakukan 4 pergantian scane, scane harus scane yang yang gak membuat produk jadi berbeda dengan foto 2 dan seterusnya (kalo ada),artinya aku gak mau kamu MENGARANG detail apapun yang tidak ada dalam produk di foto 2 dan seterusnya (kalo ada). jadi pastikan produk yang kamu bikin wajib 100% sesuai dengan foto 2 dan seterusnya(kalo memang ada).',
    'Foto 1 adalah lokasi.\nfoto 2 dan seterusnya(kalo ada) adalah produknya yaitu '+String(produk||'').trim()+'.',
    'Dialog:\nSuara dialog manusia, bukan robot ai:\n'
    +'-suara: '+jk+', '+um+'\n'
    +'- Nada: '+nadaId()+'\n'
    +'- Aksen: '+aksenAsset(accent)+'\n'
    +'-naskah: "'+n+'".'
  ];
  if(ar)bagian.push('arahan: '+ar+'.');
  if(label!=='CTA')bagian.push('visual:\n-hook: dari detik 0-3 wajib ada visual hook yang sangat menarik dan cocok dengan konteks vidio.');
  if(S.efek.aesthetic)bagian.push('Muncul beberapa tulisan estetik yang bikin visual vidio jadi lebih menarik dan tulisan pas vidio dimulai berupa tulisan hook yang menarik yang sesuai dengan produk dan isi skrip. Pastikan tulisannya jangan menutupi produk. Tulisannya dalam bahasa Indonesia.');
  if(S.efek.sfx&&typeof VB_SFX_TEXT!=='undefined')bagian.push(VB_SFX_TEXT);
  if(S.efek.vis&&typeof VB_VISUAL_TEXT!=='undefined')bagian.push(VB_VISUAL_TEXT);
  return bagian.join('\n\n');
}
function enAssetP9(produk,ucapan,label,gender,age,accent){
  var n=String(ucapan||'').replace(/\s+/g,' ').replace(/"/g,"'").trim().replace(/\.+$/,'');
  var um='young, around 20–30 years old';
  if(age&&age.indexOf('young adult')!==0)um=enUsia(age,um);
  var ar=rapikanIsian(S.arahan);
  var bagian=[
    'I want you to make a promo video that focuses only on the product. Never show a human face; hands only. Use 4 scene changes, and the scenes must not make the product look different from photo 2 and any later photos (if any), which means I do not want you to MAKE UP any detail that is not on the product in photo 2 and any later photos (if any). So make sure the product you create is 100% identical to photo 2 and any later photos (if there are any).',
    'Photo 1 is the location.\nphoto 2 and any later photos are the product, namely '+String(produk||'').trim()+'.',
    'Dialogue:\nThe dialogue voice sounds like a real human, not an AI robot:\n'
    +'-voice: '+enJk(gender)+', '+um+'\n'
    +enNada()
    +'- Accent: '+enAksen(accent)+'\n'
    +'-script: "'+n+'".'
  ];
  if(ar)bagian.push('direction: '+ar+'.');
  if(label!=='CTA')bagian.push('visuals:\n-hook: from second 0-3 there must be a very eye-catching visual hook that fits the context of the video.');
  bagian.push.apply(bagian,enEfek(false,true));
  return bagian.join('\n\n');
}

/* ───────── isolasi pemanggilan mesin prompt & mesin skrip ───────── */
// ganti state wizard dengan state bersih milik template; nilai baliknya = fungsi untuk memulihkan
// i (opsional) = indeks produk: kalau >=0, jenis kelamin/usia/gaya bicara/aksen EFEKTIF produk itu dipakai
// (override pensil, lihat charVal di bawah) alih-alih nilai bersama S.gender/age/pitch/accent.
function pinjamState(nama,i){
  i=(i===undefined?-1:i);
  var sVB=VB,sC=VB_CHAR_OVR,sH=VB_HOOK_OVERLAY,sT=VB_CARD_TAMPIL,sL=VB_CARD_LOKASI,sF=VB_PRODUCT_FOTOCOUNT,t=T();
  var g=i>=0?charVal(i,'gender'):S.gender,a=i>=0?charVal(i,'age'):S.age,p=i>=0?charVal(i,'pitch'):S.pitch,ac=i>=0?charVal(i,'accent'):S.accent;
  VB={age:a,ageLabel:'',gender:g,genderLabel:'',pitch:'teman',pitchLabel:'',motion:'',
      accent:ac,accentLabel:'',accentStyle:'',accentStyleLabel:'',accentStyleFor:'',script:'',
      refMode:t.mode,mode3Produk:nama||'',mode3Lokasi:t.suasana?S.lokasi:'',mode3LokasiLabel:'',
      mode3Lighting:t.suasana?S.lighting:'',mode3LightingLabel:'',bulkTargetAudience:'',
      produkFotoBase64:'',produkFotoMime:'',produkFotoExtra:[],hookType:'',hookTypeLabel:'',durasi:S.dur};
  /* 8 Des 2026 (permintaan user): di template Frame (Start Frame dan p_2) Tulisan Estetik, Sound Effect, dan Emotikon mengikuti
     pilihan user (S.efek, bawaannya mati semua; mesin prompt membacanya lewat _vbCharVal). p_2 juga selalu memakai gerakan kamera Multi Cut. */
  if(t.rumah&&!t.editorial){VB.aesthetic=S.efek.aesthetic?'1':'';VB.sfx=S.efek.sfx?'1':'';VB.vis=S.efek.vis?'1':'';}
  if(t.multicut)VB.camMove='satu_cuts';
  VB_CHAR_OVR={};VB_HOOK_OVERLAY={};VB_CARD_TAMPIL={};VB_CARD_LOKASI={};VB_PRODUCT_FOTOCOUNT={};
  return function(){VB=sVB;VB_CHAR_OVR=sC;VB_HOOK_OVERLAY=sH;VB_CARD_TAMPIL=sT;VB_CARD_LOKASI=sL;VB_PRODUCT_FOTOCOUNT=sF;};
}
function isolasi(fn,nama,i){
  var pulih=pinjamState(nama,i);
  try{return fn();}finally{pulih();}
}
/* Panggilan AI butuh waktu (async), jadi state pinjaman bertahan sampai balasan datang. Selama itu draft wizard tidak
   disimpan (PB_VB_DIPINJAM), sapaan wizard dikosongkan, dan kartu skrip wizard tidak ikut ditulisi (_vbLive*). */
async function isolasiAI(target,fn){
  var sSapa=VB_SAPAAN,sLI=_vbLiveItems,sLA=_vbLiveArr,sLX=_vbLiveIdx,pulih=pinjamState(S.items[0]?S.items[0].produk.trim():'');
  window.PB_VB_DIPINJAM=true;
  try{
    VB.bulkTargetAudience=target;
    VB_SAPAAN=S.sapaan.replace(/[\r\n"]+/g,' ').trim();_vbLiveItems=null;_vbLiveArr=null;_vbLiveIdx=null;
    return await fn();
  }finally{
    pulih();VB_SAPAAN=sSapa;_vbLiveItems=sLI;_vbLiveArr=sLA;_vbLiveIdx=sLX;
    window.PB_VB_DIPINJAM=false;
  }
}
/* 7 Des 2026 (permintaan user): layar Hasil template Frame (Start Frame dan p_2) memakai tampilan kartu wizard
   (header + Salin, kolom skrip yang bisa diedit, hitungan kata, kotak prompt, ikon pensil). Template lain tidak berubah. */
var IKON_SALIN='<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/></svg>';
var IKON_CEK='<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>';
var IKON_PANAH='<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
// kolom skrip ikut setinggi isinya
function pasTinggi(t){
  if(!t||!t.scrollHeight)return;
  var w=t.closest('.pbi-badan'),y=w?w.scrollTop:0; // posisi gulir lembar dijaga: mengempiskan kolom sesaat bisa membuat layar melompat
  t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px';
  if(w)w.scrollTop=y;
}
// lebar layar berubah (HP diputar dsb.): tinggi kolom skrip dihitung ulang supaya teks tidak terpotong
window.addEventListener('resize',function(){[].forEach.call(document.querySelectorAll('.pb-tp-wz-ta'),pasTinggi);});
function frame(){var t=T();return !!(t&&t.rumah);}
/* p_1 & p_2 (Frame) disusun mesin wizard (_vbBuildFlowText), isinya campuran Indonesia + Inggris. Di sini disatukan:
   admin = potongan Inggris diindonesiakan, user = potongan Indonesia diinggriskan. Isi script:"..." tidak disentuh.
   Kalau kalimat di mesin itu berubah, sesuaikan pasangannya di sini. */
var FLOW_CTA_EKOR=['The keranjang bawah mentioned in the narration is only a checkout button on the shopping platform, so do not show any physical basket, shopping cart, shopping bag, or basket-like object, and the character must not hold, point at, or reach for one. Also do not show any shopping cart icon, basket icon, shopping bag icon, buy button, or any e-commerce interface element anywhere in the frame, as an overlay, sticker, graphic, or animation.',
  'Keranjang bawah yang disebut di narasi hanya tombol checkout di platform belanja, jadi jangan tampilkan keranjang fisik, troli belanja, tas belanja, atau benda mirip keranjang, dan karakter tidak boleh memegang, menunjuk, atau meraihnya. Jangan juga menampilkan ikon troli, ikon keranjang, ikon tas belanja, tombol beli, atau elemen tampilan e-commerce apa pun di bagian mana pun dalam frame, baik sebagai overlay, stiker, grafis, maupun animasi.'];
function flowKeIndonesia(){
  var satu='';try{satu=VB_REF_MODE_TEXT.satu;}catch(e){}
  return [
    [satu,'Gunakan foto terlampir sebagai acuan untuk karakter, outfit, dan lokasi. Jaga semua detail tetap konsisten sepanjang video.'],
    ['dialogue:voice_character:age:Female, ','dialog:suara_karakter:usia:Perempuan, '],
    ['dialogue:voice_character:age:Male, ','dialog:suara_karakter:usia:Laki-laki, '],
    ['dialogue:voice_character:age:','dialog:suara_karakter:usia:'],
    ['child, approximately 5-10 years old','anak-anak, sekitar 5-10 tahun'],
    ['teenager, approximately 15-20 years old','remaja, sekitar 15-20 tahun'],
    ['young adult, approximately 20-30 years old','dewasa muda, sekitar 20-30 tahun'],
    ['middle-aged adult, approximately 45-60 years old','paruh baya, sekitar 45-60 tahun'],
    ['adult, approximately 30-45 years old','dewasa, sekitar 30-45 tahun'],
    [',tone:casual and relaxed, like chatting with a close friend',',nada:santai dan rileks, seperti ngobrol sama teman dekat'],
    [',accent:neutral standard Indonesian accent, clear even standard cadence at a moderate pace',',aksen:Indonesia standar netral, irama baku yang jelas dan rata dengan tempo sedang'],
    [',accent:Javanese accent, unhurried tempo',',aksen:Jawa, tempo santai tidak terburu-buru'],
    [',accent:Sundanese accent, lively sing-song lilt',',aksen:Sunda, alunan berirama yang hidup'],
    [',accent:Medan city accent of a native Medan speaker (everyday Medan Indonesian, not Batak)',',aksen:kota Medan penutur asli (bahasa Indonesia sehari-hari ala Medan, bukan Batak)'],
    [',accent:',',aksen:'],
    [',script:"',',naskah:"'],
    ['Make sure no icon of any kind appears during the CTA.','Pastikan tidak ada ikon apa pun yang muncul saat CTA.'],
    ['Make sure no icon appears during the CTA, except the cute emoticons described at the end of this prompt.','Pastikan tidak ada ikon yang muncul saat CTA, kecuali emoticon lucu yang dijelaskan di akhir prompt ini.'],
    FLOW_CTA_EKOR
  ];
}
function flowKeInggris(){
  var a='',b='',bhs='',sfx='',vis='';
  try{a=VB_AESTHETIC_TEXT;b=VB_AESTHETIC_TEXT_SHORT;bhs=VB_AESTHETIC_ID;sfx=VB_SFX_TEXT;vis=VB_VISUAL_TEXT;}catch(e){}
  return [
    ['Aku ingin kamu bikin satu video promosi produk yang berkualitas, mulai dari foto yang kukirim. Lakukan beberapa pergantian scene, mulai dari close up produk, wajah dan lain-lain. pokoknya pergantian scene/transisi nya harus cocok dengan konteks vidio. dan kerjakan dengan super hati-hati. Lokasinya tetap di lokasi pada foto referensi.',
     'I want you to make one high-quality product promo video, starting from the photo I send. Use several scene changes, starting with close-ups of the product, the face, and so on. The scene changes and transitions must fit the context of the video, and work very carefully. The location stays the same as in the reference photo.'],
    ['Jangan ada pergantian scene.','No scene changes.'],
    [a,EN_TEKS_ESTETIK],[b,EN_TEKS_ESTETIK_PENDEK],[bhs,EN_TEKS_BAHASA],
    ['Tulisannya dalam bahasa Melayu Malaysia.','The text is in Malaysian Malay.'],
    ['ambient: suara karakter seperti direkam dari HP biasa, ada suara ruangan atau angin yang tipis, santai dan tidak terlalu sempurna seperti rekaman studio.',
     'ambient: the character\'s voice sounds like it was recorded on an ordinary phone, with faint room or wind noise, relaxed and not too perfect like a studio recording.'],
    [sfx,EN_SFX],[vis,EN_VISUAL],
    ['kamera: diam.','camera: still.'],
    [',accent:santai,',',accent:casual Indonesian,'],
    [',accent:Malaysia santai,',',accent:casual Malaysian Malay,']
  ];
}
function bahasaFlow(teks){
  var m=String(teks).match(/^([\s\S]*?,script:")([^"]*)("[\s\S]*)$/);
  if(!m)return teks;
  var id=adminPrompt(),daftar=id?flowKeIndonesia():flowKeInggris();
  function ubah(x){
    daftar.forEach(function(p){if(p[0])x=x.split(p[0]).join(p[1]);});
    return x.replace(/The product being promoted is (.*?) which is visible in the reference photo\./,function(semua,nama){
      return id?'Produk yang dipromosikan adalah '+nama+' yang terlihat di dalam foto referensi.':semua;
    });
  }
  function suaraBaru(x){
    x=x.replace(/(child|teenager|young adult|middle-aged adult|adult), approximately (\d+)-\d+ years old/g,'$2 years old')
      .replace(/(anak-anak|remaja|dewasa muda|paruh baya|dewasa), sekitar (\d+)-\d+ tahun/g,'umur $2 tahun')
      .replace(/,(aksen|accent):(Malaysia santai|casual Malaysian Malay),/g,',$1:Malaysia,')
      .replace(/,(aksen|accent):(santai|casual Indonesian),/g,',$1:Indonesia,');
    return x.replace(/,(nada|tone):(santai dan rileks, seperti ngobrol sama teman dekat|casual and relaxed, like chatting with a close friend)/g,function(z,k){return ','+k+':'+(k==='nada'?nadaId():nadaEn()).replace(/\.$/,'');});
  }
  return suaraBaru(ubah(m[1]))+m[2]+suaraBaru(ubah(m[3]));
}
/* 10 Des 2026 (permintaan user): prompt template berskrip (p_1, p_2) diringkas. tone dan accent dipotong jadi 2 bagian pertama, baris delivery dibuang,
   dan khusus p_1 (Start Frame tanpa Multi Cut) ditambah "kamera: diam." di akhir. Hanya berlaku di template ini, wizard tidak berubah. */
function ringkasPrompt(teks){
  var t=T();
  if(!t||!t.rumah||t.editorial||t.selfie||t.asset)return teks;
  var ar=barisArahan();
  var r=String(teks).replace(/,tone:(.*?),accent:(.*?)(?:,delivery:.*?)?,script:"/,function(m,tn,ac){
    function dua(x){return String(x).split(',').slice(0,2).map(function(y){return y.trim();}).join(', ');}
    return ',tone:'+dua(tn)+',accent:'+dua(ac)+',script:"';
  });
  if(t.key==='p_2'){ // pembuka p_2 diganti (permintaan user, 10 Des 2026); bagian dialogue dst. tetap dari mesin prompt
    r=r.replace(/^[\s\S]*? dialogue:voice_character:/,'Aku ingin kamu bikin satu video promosi produk yang berkualitas, mulai dari foto yang kukirim. Lakukan beberapa pergantian scene, mulai dari close up produk, wajah dan lain-lain. pokoknya pergantian scene/transisi nya harus cocok dengan konteks vidio. dan kerjakan dengan super hati-hati. Lokasinya tetap di lokasi pada foto referensi. dialogue:voice_character:');
  }
  if(t.key==='start'&&!t.multicut){
    r=r.replace(/\s+$/,'');
    r+=(/[.!?]$/.test(r)?' ':'. ')+'kamera: diam.';
  }
  r=bahasaFlow(r);
  if(ar.length)r=r.replace(/\s+$/,'')+'\n\n'+ar[0];
  return r;
}
// tulis ulang teks prompt SATU kartu dari ucapan yang diedit user (kartu ke-0 Hook, 1 Cerita, 2 CTA)
function teksKartu(k,ucapan){
  var it=S.items[k.pi];if(!it)return k.text;
  if(T().selfie)return promptSelfie(String(ucapan||'').trim());
  var nama=it.produk.trim(),d=k.label==='Hook'?0:(k.label==='Cerita'?1:2);
  if(T().editorial)return promptEditorial(nama,String(ucapan||'').trim(),k.label,charVal(k.pi,'gender'),charVal(k.pi,'age'),charVal(k.pi,'accent'));
  if(T().asset)return promptAsset(nama,String(ucapan||'').trim(),k.label,charVal(k.pi,'gender'),charVal(k.pi,'age'),charVal(k.pi,'accent'));
  return ringkasPrompt(isolasi(function(){return _vbBuildFlowText(String(ucapan||'').trim(),nama,'','',1,d);},nama,k.pi));
}
function segarKataKartu(a,k){
  var w=a.querySelector('.pb-tp-wz-wc');if(!w)return;
  var n=infoKata(k.ucapan);w.textContent=n.teks.replace(', ',' · ').replace(/(tambah|kurangi) /,'$1\u00a0');w.setAttribute('data-nada',n.nada);
  var t=a.querySelector('.pb-tp-wz-ta');pasTinggi(t);requestAnimationFrame(function(){pasTinggi(t);});
  obHasil(a);
}
function ubahUcapan(n,v){
  var k=S.hasil[n];if(!k)return;
  k.ucapan=v;k.edit=true;k.text=teksKartu(k,v);batalSalin(n);
  // editan disimpan ke sumber skripnya (skrip AI atau isian manual) supaya tidak hilang saat hasil digambar ulang
  var it=S.items[k.pi],sk=it&&(S.dariAI?it.ai&&it.ai.skrip:it);
  if(sk)sk[k.label==='Hook'?'hook':(k.label==='Cerita'?'story':'cta')]=v;
  var a=$page('.pb-tp-out[data-i="'+n+'"]');
  if(a){var pre=a.querySelector('.pb-tp-pre');if(pre)pre.textContent=k.text;segarKataKartu(a,k);}
  if(T().selfie)segarRingkasSelfie();
  segarHasil();
}
// skrip = objek berisi hook/story/cta (atau narasi untuk Produk Editorial); nama = nama produknya; i = indeks produk (lihat pinjamState)
function susunKartu(skrip,nama,i){
  if(T().dua)return [0,1].map(function(d){var k={label:'Prompt '+(d+1),judul:'Prompt '+(d+1),waktu:'8 detik',ucapan:''};
    Object.defineProperty(k,'text',{enumerable:true,get:function(){return promptP10(d).join('\n\n');},set:function(){}});return k;});
  if(T().selfie){var uc=String(skrip.hook||'').trim();return [{label:'Hook',judul:'Teks hook',waktu:'detik 0–'+durHook(),ucapan:uc,text:promptSelfie(uc)}];}
  if(T().asset){
    // Asset p_1, 16 detik = 2 prompt per produk (Hook detik 0-8, CTA detik 8-16), teks lewat promptAsset
    return [['Hook','hook'],['CTA','cta']].map(function(d){
      var i2=infoSkrip(d[1]),ucapan=String(skrip[d[1]]||'').trim();
      return {label:d[0],judul:i2.judul,waktu:i2.waktu,ucapan:ucapan,text:promptAsset(nama,ucapan,d[0],charVal(i,'gender'),charVal(i,'age'),charVal(i,'accent'))};
    });
  }
  if(T().editorial){
    // Produk Editorial 16 detik = 2 prompt per produk: Hook (detik 0-8) dan CTA (detik 8-16), tiap klip ada karakternya
    return [['Hook','hook'],['CTA','cta']].map(function(d){
      var i2=infoSkrip(d[1]),ucapan=String(skrip[d[1]]||'').trim();
      return {label:d[0],judul:i2.judul,waktu:i2.waktu,ucapan:ucapan,text:promptEditorial(nama,ucapan,d[0],charVal(i,'gender'),charVal(i,'age'),charVal(i,'accent'))};
    });
  }
  // 24 detik = Hook, Cerita, CTA (indeks 0,1,2). 16 detik = Hook dan CTA saja (Cerita tidak dipakai), sama seperti wizard.
  var daftar=S.dur===16?[['Hook',0,'hook'],['CTA',2,'cta']]:[['Hook',0,'hook'],['Cerita',1,'story'],['CTA',2,'cta']];
  return isolasi(function(){
    return daftar.map(function(d){
      var i2=infoSkrip(d[2]),ucapan=String(skrip[d[2]]||'').trim();
      return {label:d[0],judul:i2.judul,waktu:i2.waktu,ucapan:ucapan,text:ringkasPrompt(_vbBuildFlowText(ucapan,nama,'','',1,d[1]))};
    });
  },nama,i);
}

/* ───────── aturan isian ───────── */
function kolomSkrip(){return S.dur===16?['hook','cta']:['hook','story','cta'];}
function pakaiAI(){if(T().pilihSkrip&&!S.cara)S.cara='ai';} // 19 Des 2026 (permintaan user): pilihan "Isi sendiri / Dibantu AI" dikembalikan di Frame (p_1, p_2, p_3) dan Asset (p_1, p_2); bawaannya tetap Dibantu AI
function skripManual(){pakaiAI();return !T().pilihSkrip||S.cara==='manual';}
function skripAI(){pakaiAI();return T().pilihSkrip&&S.cara==='ai';}
function daftarWajib(){
  var t=T(),d=[];
  if(t.selfie)return []; // p_4–p_7: tidak ada isian wajib (layar tunggal, lihat tampilSelfie)
  S.items.forEach(function(x,i){d.push('produk.'+i);if(skripAI())d.push('foto.'+i);});
  d.push('gender','age');
  if(t.duo)d.push('gender2','age2');
  if(t.suasana)d.push('lokasi','lighting');
  if(t.asset&&!t.tanpaLokasi&&S.sendiri.lokasiAset)d.push('lokasiAset'); // Asset p_1: lokasi tulis sendiri wajib diisi
  if(t.pilihSkrip)d.push('cara');
  if(skripManual()){S.items.forEach(function(x,i){kolomSkrip().forEach(function(k){d.push(k+'.'+i);});});}
  else if(skripAI())d.push('target');
  return d;
}
function nilai(k){
  var p=k.split('.');
  if(p.length>1){var it=S.items[+p[1]];return it?it[p[0]]:'';}
  return S[k];
}
function kosong(k){return !String(nilai(k)||'').trim();}
function dasar(k){return k.split('.')[0];}
function namaWajib(k){
  var p=k.split('.'),n=NAMA[p[0]]||p[0];
  return p.length>1&&S.items.length>1?n+' '+(+p[1]+1):n;
}
function labelDari(daftar,v){for(var i=0;i<daftar.length;i++)if(daftar[i][0]===v)return daftar[i][1];return '';}
// penanda isian untuk skrip AI: selama sama, skrip yang sudah jadi ditampilkan lagi tanpa memotong jatah.
// 23 Des 2026 (permintaan user): hanya isian bagian Skrip (Dibantu AI) yang membuat ulang. Jenis kelamin, usia, lokasi, arahan, efek TIDAK.
// Nama/foto produk & panjang video tetap dihitung: kalau berganti, skrip lama membahas produk lain / jumlah klipnya beda.
function tandaItem(it){return JSON.stringify([S.dur,it.produk.trim(),it.foto?it.fotoKe:0,T().rumah?S.accent:'',S.target.trim(),S.sapaan.trim(),it.keunggulan.trim(),it.topik.trim(),it.hookType,it.hookType==='custom'?it.hookCustom.trim():'']);}
function itemAIAda(it){return !!(it.ai&&it.ai.tanda===tandaItem(it));}
function adaSkripAI(){return S.items.every(itemAIAda);}
/* 2 Jan 2027 (permintaan user): sesudah "Ubah isian", tombolnya "Kembali ke prompt". "Generate prompt" muncul lagi hanya kalau
   isian yang berubah harus dikirim ke AI (penandanya sama dengan tandaItem). */
function labelTombol(){return S.pernah&&!(skripAI()&&!adaSkripAI())?'Kembali ke prompt':'Generate prompt';}
// rentang kata sama dengan kartu skrip di wizard (VB_FIXED_WORD_RANGE); isi dalam kurung tidak dihitung
function rentang(){try{if(VB_FIXED_WORD_RANGE&&VB_FIXED_WORD_RANGE.min)return VB_FIXED_WORD_RANGE;}catch(e){}return {min:24,max:27};}
function infoKata(t){
  t=String(t||'').replace(/^-$/gm,''); // '-' = penanda baris kosong, bukan kata
  var n=typeof _vbWcNoParen==='function'?_vbWcNoParen(t):String(t||'').replace(/\([^()]*\)/g,' ').trim().split(/\s+/).filter(Boolean).length;
  var r=rentang();
  if(!n)return {teks:'0 kata',nada:''};
  if(n<r.min)return {teks:n+' kata, tambah '+(r.min-n),nada:''};
  if(n>r.max)return {teks:n+' kata, kurangi '+(n-r.max),nada:'lebih'};
  return {teks:n+' kata, pas',nada:'pas'};
}
function infoSkrip(k){
  var d16=S.dur===16;
  if(T().selfie&&k==='hook')return {judul:'Teks hook',waktu:'detik 0–'+durHook(),ph:'Tulisan yang muncul di layar. Contoh: outfit bukber check'};
  if(k==='narasi')return {judul:'Narasi (suara dari luar layar)',waktu:'',ph:'Yang diucapkan narator. Contoh: Coba deh bayangin pakai ini seharian, pasti nyaman banget, yuk cek harganya di keranjang bawah'};
  if(k==='hook')return d16
    ?{judul:'Hook dan cerita',waktu:'detik 0–8',ph:'Pembuka plus manfaat produk. Contoh: Atas kulkas sering berdebu ya, untung ada cover ini jadi dapur kelihatan rapi'}
    :{judul:'Hook (pembuka)',waktu:'detik 0–8',ph:'Kalimat yang bikin orang berhenti scroll. Contoh: Atas kulkas kamu masih sering berdebu ya'};
  if(k==='story')return {judul:'Cerita (manfaat)',waktu:'detik 8–16',ph:'Manfaat produknya. Contoh: Pakai cover ini debunya ketahan dan ada kantong buat barang kecil'};
  return {judul:'CTA (ajakan)',waktu:d16?'detik 8–16':'detik 16–24',ph:'Ajakan beli. Contoh: Yuk cek keranjang bawah sekarang dan pilih motif favorit kamu'};
}

/* ───────── pensil: karakter (jenis kelamin/usia/gaya bicara/aksen) KHUSUS satu produk ─────────
   Terisolasi dari wizard: tersimpan di S.items[i].charOvr (bukan VB_CHAR_OVR milik wizard). Dipakai
   pinjamState() lewat charVal() tiap kali prompt produk itu ditulis ulang (susunKartu/isolasi). */
function charDefault(key){return key==='gender'?S.gender:key==='age'?S.age:key==='pitch'?S.pitch:S.accent;}
function charVal(i,key){
  var it=S.items[i];if(!it)return charDefault(key);
  var o=it.charOvr;
  return (o&&Object.prototype.hasOwnProperty.call(o,key))?o[key]:charDefault(key);
}
function charHasOvr(i){
  var it=S.items[i];if(!it||!it.charOvr)return false;
  return Object.keys(it.charOvr).some(function(k){return String(it.charOvr[k])!==String(charDefault(k));});
}
function charSet(i,key,val){
  var it=S.items[i];if(!it)return;
  var o=it.charOvr||(it.charOvr={});
  if(String(val)===String(charDefault(key)))delete o[key];else o[key]=val;
  if(!Object.keys(o).length)it.charOvr={};
}
function charReset(i){var it=S.items[i];if(it)it.charOvr={};}

/* ───────── tampilan ───────── */
var IKON_BISU='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
var IKON_VIDEO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="12.5" height="12" rx="2.5"/><path d="M15.5 10.5L21 7.5v9l-5.5-3"/></svg>';
var IKON_PENSIL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
var IKON_FOTO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
var KOTAK_GALAT='<div class="pb-tp-galat" role="alert" hidden></div>';
// lencana (opsional) = tulisan kecil di pojok kiri atas video, tampilannya sama dengan catatan "Cocok untuk semua produk" di pratinjau mode
var IKON_PERMATA='<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l-2 5 5 11M15 4l2 5-5 11"/></svg>';
/* 21 Des 2026: anti kedip. Foto frame pertama (media/<nama>-awal.jpg, resolusi penuh) menutupi video sampai gambar video benar-benar tampil.
   Video baru: unggah juga file -awal.jpg-nya; kalau belum ada, tutupnya dibuang sendiri. */
function tirai(src){var m=/^(media\/.+)\.mp4$/.exec(src||'');return m?'<img class="pb-tp-tirai" src="'+esc(m[1])+'-awal.jpg" alt="" decoding="sync" onerror="this.remove()">':'';}
function pasangTirai(v){
  if(v.pbTirai)return;v.pbTirai=true;
  function el(){var n=v.nextElementSibling;return n&&n.classList.contains('pb-tp-tirai')?n:null;}
  function buka(){var t=el();if(t)t.style.visibility='hidden';}
  function tunggu(){if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(buka);}
  if(v.requestVideoFrameCallback)v.addEventListener('playing',tunggu);
  else v.addEventListener('timeupdate',function(){if(v.currentTime>0&&v.readyState>=2)buka();});
  v.addEventListener('emptied',function(){var t=el();if(t)t.style.visibility='';});
}
function kotakVideo(src,lencana){
  if(!src)return '<div class="pb-tp-vid pb-tp-kosong"><span class="pb-tp-kosong-isi">'+IKON_VIDEO+'<span>Video contoh menyusul</span></span></div>';
  return '<div class="pb-tp-vid" data-sound="0" role="button" tabindex="0" aria-label="Contoh video, ketuk untuk bunyi">'
    +'<video muted loop playsinline preload="none" data-src="'+esc(src)+'"></video>'+tirai(src)
    +(lencana?'<span class="pb-tp-lencana-kolom">'+[].concat(lencana).map(function(x){return '<span class="pb-tp-lencana" role="note">'+IKON_PERMATA+'<b>'+esc(x)+(x==='Cocok semua produk'?'<small style="display:block;font-weight:400">misal sepatu, baju, sepeda dll</small>':'')+'</b></span>';}).join('')+'</span>':'')
    +'<span class="pb-tp-snd" aria-hidden="true">'+IKON_BISU+'<span>Ketuk untuk bunyi</span></span></div>';
}
// kelas vbfoto-img = ketuk untuk memperbesar (ditangani video-builder-inti.js)
/* 13 Des 2026 (permintaan user): keterangan "Karakter + produk" dst. tampil sebagai ikon + ikon dengan nama kecil di bawah tiap ikon. Teks lain tetap teks biasa. */
var IKON_B={karakter:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',outfit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3L3 6.5 5.5 10 8 9v11h8V9l2.5 1L21 6.5 16 3c-.6 1.6-2.2 2.5-4 2.5S8.6 4.6 8 3z"/></svg>',produk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',lokasi:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'};
function ketIkon(ket){
  var p=String(ket||'').split('+').map(function(x){return x.trim().toLowerCase();});
  if(!p.length||!p.every(function(k){return IKON_B[k];}))return '';
  return '<span class="pb-tp-ikr" aria-label="'+esc(ket)+'">'+p.map(function(k){return '<span class="pb-tp-ikb">'+IKON_B[k]+'<i>'+esc(k.charAt(0).toUpperCase()+k.slice(1))+'</i></span>';}).join('<span class="pb-tp-ikp" aria-hidden="true">+</span>')+'</span>';
}
function foto(src,judul,ket,kelas){
  return '<figure><img class="vbfoto-img'+(kelas?' '+kelas:'')+'" src="'+esc(src)+'" alt="'+esc(ket?judul+': '+ket:judul)+'" loading="lazy">'
    +'<figcaption>'+(ket?'<b>'+esc(judul)+'</b>'+(ketIkon(ket)||esc(ket)):esc(judul))+'</figcaption></figure>';
}
function tombolPil(grup,o,kelas){
  return '<button type="button" class="pb-tp-pil'+(kelas?' '+kelas:'')+'" data-set="'+grup+'" data-v="'+esc(o[0])+'" aria-pressed="false">'
    +'<span>'+esc(o[1])+'</span>'+(o[2]?'<small>'+esc(o[2])+'</small>':'')+'</button>';
}
function pilihan(grup,daftar,kolom,akhir){
  return '<div class="pb-tp-grid pb-tp-g'+kolom+'" role="group" aria-label="'+esc(NAMA[grup]||grup)+'">'
    +daftar.map(function(o){return tombolPil(grup,o);}).join('')+(akhir||'')+'</div>';
}
function pilihanSendiri(k,daftar,ph,ket){
  if(k==='target')return pilihan(k,daftar,2)+'<input class="inp pb-tp-in pb-tp-sendiri" data-f="target" enterkeyhint="done" maxlength="120" aria-label="Target penonton (tulis sendiri)" placeholder="Atau tulis sendiri" value="'+esc(S.teks.target)+'">';
  return pilihan(k,daftar,2,tombolPil(k,[SENDIRI,'Tulis sendiri',ket||''],'pb-tp-pil-sendiri'))
    +'<input class="inp pb-tp-in pb-tp-sendiri" data-f="'+k+'" maxlength="120" aria-label="'+esc(NAMA[k])+' (tulis sendiri)" placeholder="'+esc(ph)+'" value="'+esc(S.teks[k])+'" hidden>';
}
function pesan(k){var p=PESAN[dasar(k)];return p?'<div class="pb-tp-err" role="alert">'+esc(p)+'</div>':'';}
function bidang(k,label,isi){
  return '<div class="pb-tp-bid" data-bid="'+k+'"><div class="pb-tp-lbl">'+esc(label)+'</div>'+isi+pesan(k)+'</div>';
}
function bidangSkrip(k,i){
  return '<div class="pb-tp-bid" data-bid="'+k+'.'+i+'" data-skrip data-k="'+k+'" data-i="'+i+'">'
    +'<label class="pb-tp-skrip"><span class="pb-tp-lbl"><b data-judul></b><small data-waktu></small></span>'
    +'<textarea class="inp pb-tp-ta" rows="3" data-f="'+k+'" data-i="'+i+'">'+esc(S.items[i][k])+'</textarea></label>'
    +'<div class="pb-tp-bawah">'+pesan(k)+'<span class="pb-tp-kata" data-kata></span></div></div>';
}
/* ── efek video (template rumah): tombol nyala/mati ── */
var EFEK=[['aesthetic','Tulisan estetik'],['sfx','Sound effect'],['vis','Emotikon']];
var EFEK_BUKA=false; // Efek video tertutup dulu tiap lembar dibuka; baru kelihatan setelah user mengetuk judulnya
function isianEfek(){
  return '<div class="pb-tp-efek'+(EFEK_BUKA?' open':'')+'" role="group" aria-label="Efek video">'
    +'<button type="button" class="pb-tp-efek-kepala" data-efek-buka aria-expanded="'+EFEK_BUKA+'"><span class="pb-tp-efek-judul">Efek video</span><span class="pb-tp-efek-chev" aria-hidden="true">&#8250;</span></button>'
    +'<div class="pb-tp-efek-isi">'
    +EFEK.map(function(o){return '<button type="button" class="pb-tp-sakelar" role="switch" data-efek="'+o[0]+'" aria-checked="'+!!S.efek[o[0]]+'"><span>'+o[1]+'</span><i aria-hidden="true"></i></button>';}).join('')
    +'</div></div>';
}
function segarEfek(pg){
  [].forEach.call(pg.querySelectorAll('[data-efek]'),function(b){b.setAttribute('aria-checked',String(!!S.efek[b.getAttribute('data-efek')]));});
}
function ubahEfek(k){
  S.efek[k]=!S.efek[k];
  if(k==='aesthetic')S.efek.sfx=S.efek.aesthetic; // sama seperti wizard: kalimat sound effect mengacu ke tulisan estetik
  else if(k==='sfx'&&S.efek.sfx)S.efek.aesthetic=true;
  S.sudahAI=[]; // isi prompt berubah: tanda "tersalin" tidak berlaku lagi
  segarIsian();
}
// polos = tanpa judul bernomor (template rumah)
var NAMA_KARTU={1:'Nama produk',2:'Suara karakter',3:'Dialog',4:'Lokasi',5:'Arahan'};
// urutan kartu di lembar: Lokasi (4, hanya Asset) ada di antara Karakter dan Skrip
var URUT_SEK=[1,2,4,3,5];
// Asset p_1: pilihan Lokasi. Bawaan 'ai' = di prompt ditulis "Lokasi: kamu aja yang sesuaikan."; "Tulis sendiri" (11 Des 2026) = "Lokasi: <tulisan user>."
var LOKASI_ASET=[['ai','AI sesuaikan','AI pilih tempat yang cocok'],['foto','Tambahkan foto lokasi','Lokasi ikut fotomu']];
function lokasiPilihan(){if(T().lokasiBawaan)return [['ai','Rumah klasik mewah','Lokasi bawaan'],LOKASI_ASET[1]];return T().key==='asset_p1'?[['ai','Kafe taman malam','Lokasi bawaan'],LOKASI_ASET[1]]:LOKASI_ASET;}
/* 24 Des 2026 (permintaan user): foto lokasi opsional di template Asset. Nomornya tepat sebelum foto produk; nomor sesudahnya mundur satu. */
function pakaiFotoLok(){var t=T();return !!t&&t.bagian==='Asset'&&!t.tanpaLokasi&&S.lokasiAset==='foto'&&!S.sendiri.lokasiAset;}
function noFotoLok(){var t=T();if(t.key==='asset_p19')return 5;if(t.key==='asset_p20'||t.key==='asset_p21'||t.key==='asset_p22'||t.key==='asset_p23')return 3;if(t.rekam)return 3;if(t.key==='asset_p16')return 3;if(t.key==='asset_p17')return 2;if(t.key==='asset_p11'||t.key==='asset_p12')return 2;return t.vidOutfit?1:(t.key==='asset_p6'||t.key==='asset_p10'||t.key==='asset_p1'?3:2);} // p_1: urutan karakter, produk, lokasi
/* § = nomor foto lokasi (tidak ikut digeser). Naskah dalam tanda kutip dan baris arahan tidak diubah. */
function geserFoto(teks){
  if(!pakaiFotoLok())return teks;
  var no=noFotoLok();
  return teks.split(/("[^"\n]*"|^(?:arahan|direction): .*$)/m).map(function(x,i){
    return i%2?x:x.replace(/((?:foto|photo) )(\d|satu\b)/gi,function(m,f,n){var a=n==='satu'?1:+n;return a>=no?f+(a+1):m;});
  }).join('').replace(/§/g,no);
}
function bagian(no,judul,isi,polos){
  if(polos)return '<section class="pb-tp-sek" data-sek="'+no+'"><button type="button" class="pbi-kepala" data-kepala><span class="pbi-dot"></span><span class="pbi-nm">'+NAMA_KARTU[no]+'<small class="pbi-sub"></small></span><span class="pbi-nilai"></span><span class="pbi-chev" aria-hidden="true">&#8250;</span></button><div class="pbi-laci"><h2 class="pbi-laci-judul">'+NAMA_KARTU[no]+'</h2>'+isi+'<button type="button" class="pbi-simpan" data-laci-tutup>Simpan</button></div></section>';
  return '<section class="pb-tp-sek" data-sek="'+no+'"><h3 class="pb-tp-h"><span class="pb-tp-no" data-no="'+no+'">'+no+'</span>'+esc(judul)+'</h3>'+isi+'</section>';
}
/* mode wizard lama: kartunya mengikuti chip yang ada di wizard (chip disembunyikan = kartunya ikut tidak ada) */
var MODE=[
  ['satu','Start Frame','PB_IMG_VBREF_VIDEO','Satu Foto AI jadi frame awal. Wizard lengkap, bisa banyak produk.'],
  ['kp','Raw Asset','PB_IMG_VBKP_VIDEO','Karakter Sheet dan foto produk, tanpa perlu bikin Foto AI.'],
  ['uiui','POV Produk','PB_IMG_VBUI_PAKAI','Video unboxing gaya rekaman HP, dengan atau tanpa dialog.'],
  ['fashion','Fashion Editorial','PB_IMG_VBFASHION_VIDEO','Video fashion 8 detik, tanpa bicara dan tanpa musik.'],
  ['ikuti','Motion Control','PB_IMG_VBIKUTI_VIDEO','Foto AI mengikuti gerakan dari video referensi.'],
  ['percobaan','Percobaan','','Voice over, tiap foto jadi satu adegan.']
];
function chipMode(m){return document.getElementById('vb-mode-'+m);}
function modeAda(m){var c=chipMode(m);return !!c&&!c.classList.contains('hidden')&&getComputedStyle(c).display!=='none';}
function kartuMode(){
  return MODE.filter(function(m){return modeAda(m[0]);}).map(function(m){
    var kunci=chipMode(m[0]).classList.contains('pb-locked');
    return '<article class="pb-tp-kartu">'+kotakVideo(m[2]?window[m[2]]||'':'')
      +'<div class="pb-tp-kartu-isi"><h3 class="pb-tp-nama">'+esc(m[1])+'</h3>'
      +'<p class="pb-tp-desk">'+esc(m[3])+'</p>'
      +'<button type="button" class="btn pb-tp-pakai pb-tp-pakai-bawah" data-mode="'+m[0]+'"'+(kunci?' disabled':'')+'>'+(kunci?'Terkunci':'Buka mode ini')+'</button></div></article>';
  }).join('');
}
// foto yang wajib disiapkan (foto bertanda opsional tidak dihitung)
function bahanWajib(t){return (t.bahan||[]).filter(function(b){return !b.opsional;});}
// deret foto kecil di kartu; template dengan foto opsional memakai label panah "Wajib" + kelompok "disarankan"
function miniBahan(t){
  var w=bahanWajib(t),o=t.bahan.filter(function(b){return b.opsional;});
  var h=w.map(function(b){
    var f=foto(b.src,b.mini,'',b.kelas);
    return b.wajibPanah?f.replace('<figure>','<figure class="pb-tp-mini-wajib">').replace('</figcaption>','<span class="pb-tp-panah">&#8593; Wajib</span></figcaption>'):f;
  }).join('');
  if(o.length)h+='<div class="pb-tp-opsi">'+o.map(function(b){return foto(b.src,b.judul,'',b.kelas);}).join('')+'<p>Disarankan, tapi tidak wajib</p></div>';
  return h;
}
function kartuSatu(t,rumah){
  return '<article class="pb-tp-kartu">'+kotakVideo(t.video,t.lencana)
    +'<div class="pb-tp-kartu-isi">'+(rumah?'':'<h3 class="pb-tp-nama">'+esc(t.nama)+'</h3>')
    +(rumah?'':'<p class="pb-tp-desk">'+esc(t.desk)+'</p>')
    +(rumah&&t.atas?'<p class="pb-tp-desk pb-tp-desk-foto">'+esc(t.atas)+'</p>':'')
    +'<div class="pb-tp-bahan">Foto referensi</div>'
    +'<div class="pb-tp-minis'+(rumah?' pb-tp-minis-ket':'')+(rumah&&t.bahan.length>1?' pb-tp-minis-2':'')+(t.bahan.length>3?' pb-tp-minis-4':'')+'">'+miniBahan(t)
    +(rumah&&!t.asset?'<p class="pb-tp-wajib">'+(t.editorial?'Bebas foto apa saja, asalkan produk yang ingin kamu promosikan ada di foto.':(t.vidOutfit&&t.bahan.length<2?'Dalam foto wajib menampilkan outfit yang kamu inginkan.':(t.vidOutfit||t.selfie&&!t.dua)?'Dalam foto wajib menampilkan karakter dan outfit yang kamu inginkan.':'Dalam foto wajib menampilkan karakter dan produk.'))+'</p>':'')+'</div>'
    +'<button type="button" class="btn pb-tp-pakai pb-gen" data-pakai="'+esc(t.key)+'">Pakai promptnya</button></div>'
    +(rumah||!t.catatan?'':'<p class="pb-tp-cat">'+esc(t.catatan)+'</p>')+'</article>';
}
function kartuTemplate(rumah){
  return TEMPLATES.filter(function(t){return !!t.rumah===rumah;}).map(function(t){return kartuSatu(t,rumah);}).join('');
}
function tampilGaleri(){
  return '<div class="pb-tp-galeri">'+kartuMode()+'<h3 class="pb-tp-kelompok">Isian cepat satu halaman</h3>'+kartuTemplate(false)+'</div>';
}
/* layar pertama ikon Video: Frame dan Produk Editorial dipisah dengan tab di atas; tiap template jadi kotak kecil, 4 per baris */
var GRUP_KEY='asset',TPL_PILIH=null;
/* 30 Des 2026 (permintaan user): di tab Asset dan Frame ada 2 sampul, Semua Produk dan Fashion (template berlencana 'Khusus fashion'). Sampulnya ada di panel 'Jenis produk' (Tampilan A), lalu judul 'Pilih template' */
var ASET_JENIS='semua'; // dipakai bersama oleh tab Asset dan Frame
function khususFashion(t){return [].concat(t.lencana||[]).indexOf('Khusus fashion')>-1;}
function sampulAset(semua){
  return '<div class="pb-tp-sampul" role="group" aria-label="Jenis template">'
    +[['semua','Semua produk'],['fashion','Khusus fashion']].map(function(j){
      var on=ASET_JENIS===j[0],foto=semua.filter(function(t){return khususFashion(t)===(j[0]==='fashion');}).slice(0,1);
      return '<button type="button" class="pb-tp-sampul-b'+(on?' on':'')+'" data-jenis="'+j[0]+'" aria-pressed="'+on+'">'
        +foto.map(function(t){return '<img src="'+esc(t.video.replace(/\.mp4$/,'-awal.jpg'))+'" alt="">';}).join('')
        +'<b>'+j[1]+'</b></button>';
    }).join('')+'</div>';
}
var KOLOM_TILE=2; // harus sama dengan repeat(2,...) di .pb-tp-tiles (13 Des 2026: 4 -> 2 kotak per baris karena di HP kekecilan)
/* 30 Des 2026 (permintaan user): ikon tab Asset & Frame gaya Medali emas. */
var GRUP_VIDEO=[{id:'asset',nama:'Asset',ikon:'<rect x="4" y="10" width="18" height="18" rx="4"/><path d="M10 10V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-2M5 25l6-5 4 3 3-2 4 3"/><circle cx="10" cy="16" r="1.5"/>'},
  {id:'frame',nama:'Frame',ikon:'<rect x="4" y="4" width="24" height="24" rx="4"/><rect x="8.5" y="8.5" width="15" height="15" rx="1.5"/><path d="M14 12.5v7l6-3.5z"/>'}]; // 11 Des 2026: bagian Asset; 23 Des 2026: Asset jadi urutan pertama dan terbuka bawaannya (permintaan user)
/* 10 Des 2026 (permintaan user): kotak pilihan template dibuat seperti kartu template video, bukan album foto: rasio 9:16, tombol putar,
   label gerakan kamera, nama + jumlah foto di kaki kartu. Kontrak DOM untuk animasi tetap: .pb-tp-tile > .pb-tp-tile-gambar */
var IKON_PUTAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>';
var IKON_JML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10.5" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/></svg>';
/* 28 Des 2026 (permintaan user): label di kartu galeri pindah ke BAWAH video (versi D, daftar berikon), teksnya lengkap. */
function hiasTile(t){
  return ''; /* 29 Des 2026 (permintaan user): ikon putar di atas video dihapus supaya tidak membingungkan */
}
function labelBawah(t){
  var h=[].concat(t.lencana||[]).map(function(x){
    var gaya=/^gaya video\s+/i.test(x),isi=x;
    if(gaya){isi=x.replace(/^gaya video\s+/i,'');isi=isi.charAt(0).toUpperCase()+isi.slice(1);}
    return '<span class="pb-tp-tile-label'+(gaya?' gaya':'')+'">'+(gaya?IKON_PUTAR:IKON_PERMATA)+'<span>'
      +(gaya?'<small>Gaya video</small><span>'+esc(isi)+'</span>':'<b>'+esc(isi)+'</b>'+(x==='Cocok semua produk'?'<small>misal sepatu, baju, sepeda dll</small>':''))
      +'</span></span>';
  }).join('');
  return h?'<span class="pb-tp-tile-labels">'+h+'</span>':'';
}
/* 2 Jan 2027 (permintaan user): Opsi B, kolom cari + ikon bintang + rak favorit di paling atas */
var CARI_TPL='',FAV_TPL=[],FAV_KETUK=0,CARI_JEDA=0;
// favorit disimpan per akun, supaya ganti akun di HP yang sama tidak tercampur
function kunciFav(){
  // sebelum login selesai dibaca, pakai akun terakhir di perangkat ini
  var u=window.pbCloudUid;
  if(!u){try{u=localStorage.getItem('pb_last_cloud_uid');}catch(e){}}
  return 'pb_fav_video'+(u?'_'+u:'');
}
function muatFav(){
  try{var a=JSON.parse(localStorage.getItem(kunciFav())||'[]');FAV_TPL=Array.isArray(a)?a:[];}catch(e){}
}
function ubahFav(k){
  muatFav();
  var ada=FAV_TPL.indexOf(k)>-1;
  FAV_TPL=ada?FAV_TPL.filter(function(x){return x!==k;}):[k].concat(FAV_TPL);
  try{localStorage.setItem(kunciFav(),JSON.stringify(FAV_TPL));}catch(e){}
  toast(ada?'Dihapus dari Favorit':'Masuk Favorit, disematkan di paling atas','success');
}
function tileVideo(t){var on=TPL_PILIH===t.key;return '<button type="button" class="pb-tp-tile'+(on?' on':'')+'" data-tpl="'+esc(t.key)+'" aria-pressed="'+on+'"><span class="pb-tp-tile-gambar">'+(on?'<span class="pb-tp-tile-pakai">Sedang dipakai</span>':'')+(t.video?'<video class="pb-tp-tile-vid" muted loop playsinline preload="none" data-src="'+esc(t.video)+'"></video>'+tirai(t.video):'<img src="'+esc(t.bahan[0].src)+'" alt="">')+hiasTile(t)+'</span>'+labelBawah(t)+'<span class="pb-tp-tile-kaki"><span class="pb-tp-tile-nama">'+esc(t.nama)+'</span><span class="pb-tp-tile-jml" title="Foto yang perlu disiapkan">'+IKON_JML+bahanWajib(t).length+'</span></span></button>';}
function tileFav(t,cari){
  var on=FAV_TPL.indexOf(t.key)>-1;
  return '<div class="pb-fv-w'+(on?' fav':'')+'">'+tileVideo(t)
    +'<button type="button" class="pb-fv-b" data-fav="'+esc(t.key)+'" aria-pressed="'+on+'" aria-label="'+(on?'Hapus dari favorit ':'Jadikan favorit ')+esc(t.nama)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.9z"/></svg></button>'
    +(cari?'<span class="pb-fv-asal">'+esc(t.bagian)+'</span>':'')+'</div>';
}
function judulFav(teks,n,emas){return '<h3 class="pb-tp-hd pb-fv-hd'+(emas?' emas':'')+'">'+teks+'<span>'+n+'</span></h3>';}
function isiPilihan(){
  muatFav();
  var g=GRUP_VIDEO.filter(function(x){return x.id===GRUP_KEY;})[0]||GRUP_VIDEO[0];
  var q=CARI_TPL.trim().toLowerCase();
  // saat mencari: Asset dan Frame, semua jenis produk
  var daftar=TEMPLATES.filter(function(t){return !!t.rumah&&(q?String(t.nama).toLowerCase().indexOf(q)>-1:t.bagian===g.nama);});
  var fav=FAV_TPL.map(function(k){return daftar.filter(function(t){return t.key===k;})[0];}).filter(Boolean);
  var lain=daftar.filter(function(t){return FAV_TPL.indexOf(t.key)<0&&(q||khususFashion(t)===(ASET_JENIS==='fashion'));});
  var h='';
  if(fav.length)h+=judulFav('Favorit',fav.length,true)+'<div class="pb-fv-rail">'+fav.map(function(t){return tileFav(t,q);}).join('')+'</div>';
  if(lain.length)h+=judulFav(q?'Hasil pencarian':'Pilih template',lain.length)+'<div class="pb-tp-tiles">'+lain.map(function(t){return tileFav(t,q);}).join('')+'</div>';
  if(q&&!daftar.length)h='<div class="pb-fv-kosong">Template tidak ditemukan.<br><button type="button" data-cari-hapus>Lihat semua template</button></div>';
  return h;
}
function segarPilihan(){
  var el=$page('.pb-fv-isi');if(!el)return;
  var q=!!CARI_TPL.trim(),sm=$page('.pb-tp-sampul'),x=$page('.pb-fv-x'),rl=$page('.pb-fv-rail'),geser=rl?rl.scrollLeft:0;
  if(sm)sm.hidden=q;if(x)x.hidden=!CARI_TPL;
  var h=isiPilihan();
  if(el._h===h)return; // hasil sama: video tidak perlu dimuat ulang
  el._h=h;el.innerHTML=h;
  rl=$page('.pb-fv-rail');if(rl)rl.scrollLeft=geser;
  siapVideo();
}
function kolomCari(){
  return '<div class="pb-fv-cari"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>'
    +'<input type="text" class="pb-fv-q" enterkeyhint="search" autocomplete="off" placeholder="Cari nama template" aria-label="Cari nama template" value="'+esc(CARI_TPL)+'">'
    +'<button type="button" class="pb-fv-x" data-cari-hapus aria-label="Hapus pencarian"'+(CARI_TPL?'':' hidden')+'>&times;</button></div>';
}
function tampilPilihan(){
  var g=GRUP_VIDEO.filter(function(x){return x.id===GRUP_KEY;})[0]||GRUP_VIDEO[0];
  var daftar=TEMPLATES.filter(function(t){return !!t.rumah&&t.bagian===g.nama;});
  var semua=daftar;
  daftar=daftar.filter(function(t){return khususFashion(t)===(ASET_JENIS==='fashion');});
  /* 1 Jan 2027 (permintaan user): Opsi 1, semua pilihan di satu panel atas yang ringkas */
  var h='<div class="pb-tp-galeri"><div class="pb-tp-panel"><h2 class="pb-tp-panel-judul">Prompt Video</h2><div class="pb-tp-grup" role="tablist">'
    +GRUP_VIDEO.map(function(x){var on=x.id===g.id;return '<button type="button" role="tab" class="pb-tp-grup-b'+(on?' on':'')+'" data-grup="'+x.id+'" aria-selected="'+on+'">'+esc(x.nama)+'</button>';}).join('')
    +'</div>'+kolomCari()+(CARI_TPL.trim()?sampulAset(semua).replace('class="pb-tp-sampul"','class="pb-tp-sampul" hidden'):sampulAset(semua))+'</div><div class="pb-fv-isi">'+isiPilihan()+'</div>';
  return h+tampilPintu()+'</div>';
}
// baris "Foto 1 + Foto 2 = Hasilnya" (jumlah fotonya mengikuti template)
function tampilAlur(){
  var t=T();
  function tanda(x){return '<span class="pb-tp-tanda" aria-hidden="true">'+x+'</span>';}
  return '<div class="pb-tp-alur'+(t.bahan.length<2?' pb-tp-alur-1':'')+'">'
    +bahanWajib(t).map(function(b){return foto(b.src,b.judul,b.ket,b.kelas);}).join(tanda('+'))
    +tanda('=')+'<figure>'+kotakVideo(t.video)+'<figcaption><b>Hasilnya</b>Video promosi</figcaption></figure></div>';
}
/* daftar nama produk: satu baris per produk, tombol hapus kalau lebih dari satu, tombol tambah kalau template boleh banyak produk */
// tombol foto kecil di samping nama produk (hanya template yang punya "Dibantu AI"; fotonya dikirim ke AI)
function fotoProduk(i){
  return '<div class="pb-tp-up pb-tp-fp" data-i="'+i+'" data-bid="foto.'+i+'"><label class="pb-tp-up-pilih" title="Foto produk">'
    +'<img class="pb-tp-up-img" alt="Foto produk '+(i+1)+'" hidden>'+IKON_FOTO
    +'<input type="file" accept="image/*" data-file="foto" data-i="'+i+'" aria-label="Foto produk '+(i+1)+'"></label>'
    +'<button type="button" class="pb-tp-up-hapus" data-aksi="hapus-foto" data-i="'+i+'" aria-label="Hapus foto produk '+(i+1)+'" hidden>\u2715</button></div>';
}
/* 12 Des 2026 (permintaan user): foto produk ikut tampil di bagian Skrip dan di layar Hasil, supaya produk bernama sama tidak tertukar */
function fotoMini(it){
  return it&&it.foto?'<img class="pb-tp-mini" alt="Foto produk" src="data:'+it.foto.mime+';base64,'+it.foto.base64+'">':'';
}
function judulProduk(i){var n=S.items[i].produk.trim();return 'Produk '+(i+1)+(n?' \u00b7 '+n:'');}
function bidangProduk(){
  var t=T(),n=S.items.length,h='<div class="pb-tp-bid"><div class="pb-tp-lbl">Nama produk</div>';
  if(t.banyak)h+='<p class="pb-tp-ket pb-tp-ket-foto">Boleh lebih dari satu produk. Tiap produk dapat dialog dan prompt sendiri.</p>';
  S.items.forEach(function(it,i){
    h+='<div class="pb-tp-bid pb-tp-prow-w" data-bid="produk.'+i+'">'+(t.pilihSkrip?'<p class="pb-tp-fp-ket">Foto produk · wajib kalau dibantu AI</p>':'')+'<div class="pb-tp-prow">'
      +(t.pilihSkrip?fotoProduk(i):'')
      +'<input class="inp pb-tp-in" data-f="produk" data-i="'+i+'" maxlength="80" aria-label="Nama produk'+(n>1?' '+(i+1):'')+'" placeholder="'+(t.editorial?'Contoh: Celana anak katun':'Contoh: Cover kulkas anti debu')+'" value="'+esc(it.produk)+'">'
      +(n>1?'<button type="button" class="pb-tp-hapusp" data-aksi="hapus-produk" data-i="'+i+'" aria-label="Hapus produk '+(i+1)+'">\u2715</button>':'')
      +'</div>'+pesan('produk')+(t.pilihSkrip?'<div class="pb-tp-err-foto" role="alert">'+PESAN.foto+'</div>':'')+'</div>';
  });
  if(t.banyak)h+='<div class="pb-tp-jml" role="group" aria-label="Atur jumlah produk"><span class="pb-tp-jml-l">Atur jumlah produk</span>'
    +'<span class="pb-tp-jml-k"><button type="button" class="pb-tp-jml-b" data-aksi="jumlah-kurang" aria-label="Kurangi jumlah produk"'+(n<=1?' disabled':'')+'>\u2212</button>'
    +'<output class="pb-tp-jml-n" aria-live="polite">'+n+'</output>'
    +'<button type="button" class="pb-tp-jml-b" data-aksi="jumlah-tambah" aria-label="Tambah jumlah produk"'+(n>=MAKS?' disabled':'')+'>+</button></span></div>';
  return h+'</div>';
}
// Tampilan obrolan (28 Des 2026, preview A): dipakai Asset duo dan Frame percakapan 2 suara. n = indeks foto bahan, -1 = suara luar layar.
// Tampilan obrolan versi A: meter 8 detik, gelembung (ganti suara / hapus), kolom kirim.
// Kunci: 'm' = isi sendiri Asset duo, 'r<i>' = kartu hasil Asset duo, 'p<d>' = Frame 2 suara.
var CV={};
var CV_IC=['<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zM17 8q4 4 0 8"/></svg>','<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-6 15-6 16 0"/></svg>'];
function cvSt(k){return CV[k]||(CV[k]={tab:0,who:0,draf:''});}
function cvKl(k){return k==='m'?['hook','cta'][cvSt(k).tab]:+k.slice(1);}
function cvPeran(k,i){return k.charAt(0)==='p'?(p10Role(cvKl(k)*6+i)==='off'?0:1):i%2;}
function cvNama(k,w){return k.charAt(0)==='p'?['Suara luar layar','Karakter di foto'][w]:'Karakter '+(w+1);}
function cvUkuran(k){return k.charAt(0)==='p'?6:10;}
function cvTa(k){return $page('.pb-tp-wz-ta[data-wz="'+cvKl(k)+'"]');}
function cvBaca(k){
  if(k.charAt(0)==='p')return p10Klip(cvKl(k)).slice();
  var v=k==='m'?S.items[0][cvKl(k)]:(cvTa(k)||{}).value;
  return String(v||'').split('\n').map(function(x){return x==='-'?'':x;});
}
function cvTulis(k,a){
  if(k.charAt(0)==='p'){var d=cvKl(k);for(var i=0;i<6;i++)P10.baris[d*6+i]=a[i]||'';tulisUlangP10();
    var h=$page('[data-p10hit="'+d+'"]');if(h)h.textContent=p10Teks(d);return;}
  var v=Array.from(a,function(x){return x||'-';}).join('\n').replace(/(\n?-)+$/,'');
  if(!/[^-\n]/.test(v))v='';
  if(k==='m'){S.items[0][cvKl(k)]=v;segarIsian();}
  else{var t=cvTa(k);if(t){t.value=v;ubahUcapan(cvKl(k),v);}}
}
function cvDaftar(k){return cvBaca(k).map(function(t,i){return {t:t,i:i,w:cvPeran(k,i)};}).filter(function(l){return String(l.t||'').trim();});}
// susun ulang daftar ke slot sesuai peran; slot dilewati bila suara yang sama bicara dua kali
function cvSusun(k,L){
  var a=[],p=0;
  for(var n=0;n<L.length;n++){while(p<cvUkuran(k)&&cvPeran(k,p)!==L[n].w)p++;if(p>=cvUkuran(k))return false;a[p++]=L[n].t;}
  cvTulis(k,Array.from(a,function(x){return x||'';}));return true;
}
function cvJumlah(k){return cvBaca(k).reduce(function(a,t){return a+p10Kata(t);},0);}
// 1 Jan 2027: gaya naskah (preview Opsi A). Satu baris = foto, nama, detik, ucapan. Detik hanya di tiap baris.
var NK_AV=["data:image/jpeg;base64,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", "data:image/jpeg;base64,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"];
function nkDtk(a,b){function f(x){return (x*8/P10_MAK).toFixed(1).replace('.',',');}return f(a)+'–'+f(b)+' dtk';}
function nkBaris(w,nama,foto,av,ta,del){
  return '<div class="nk-row w'+w+'"><button type="button" class="nk-av" '+av+' aria-label="'+nama+', ketuk untuk ganti">'+foto+'</button><div class="nk-isi"><div class="nk-meta"><b>'+nama+'</b><time></time></div>'+ta+'</div>'+del+'</div>';
}
function cvIsi(k){
  var st=cvSt(k),L=cvDaftar(k),p=k.charAt(0)==='p';
  function baris(w,i,t){
    var baru=i<0;
    return nkBaris(w,cvNama(k,w),p?CV_IC[w]:'<img src="'+NK_AV[w]+'" alt="">','data-cva="'+(baru?'who':'swap')+'" data-n="'+(baru?1-w:i)+'"',
      '<textarea class="nk-ta" rows="1" '+(baru?'data-cvc':'data-cvt="'+i+'"')+' aria-label="'+cvNama(k,w)+'" placeholder="Tulis ucapannya">'+esc(t)+'</textarea>',
      '<button type="button" class="nk-del" data-cva="del" data-n="'+i+'" aria-label="Hapus baris">×</button>');
  }
  if(!st.tambah)st.who=L.length?1-L[L.length-1].w:cvPeran(k,0);
  var h=L.map(function(l){return baris(l.w,l.i,l.t);}).join('');
  if(!L.length||st.tambah)h+=baris(st.who,-1,st.draf);
  return '<div class="nk-klip">'+h+'<div class="nk-kaki"><button type="button" class="nk-add" data-cva="tambah">+ Tambah baris</button><span data-cvn></span></div></div>';
}
function cvMeter(box){
  var k=box.getAttribute('data-cv'),n=0;
  cvDaftar(k).forEach(function(l){var e=box.querySelector('[data-cvt="'+l.i+'"]'),a=n;n+=p10Kata(l.t);
    if(e)e.parentNode.querySelector('time').textContent=nkDtk(a,n);});
  var c=box.querySelector('[data-cvn]');c.textContent=n+'/'+P10_MAK+' kata';c.className=n>P10_MAK?'lebih':'';
  box.querySelector('[data-cva="tambah"]').hidden=n>=P10_MAK||!!box.querySelector('[data-cvc]');
}
var CV_RO=window.ResizeObserver?new ResizeObserver(function(es){es.forEach(function(e){if(e.target.offsetWidth)requestAnimationFrame(function(){[].forEach.call(e.target.querySelectorAll('textarea'),pasTinggi);});});}):null;
function cvPas(box){if(CV_RO)CV_RO.observe(box);requestAnimationFrame(function(){[].forEach.call(box.querySelectorAll('textarea'),pasTinggi);cvMeter(box);});}
function cvGambar(box){box.innerHTML=cvIsi(box.getAttribute('data-cv'));cvPas(box);}
function cvHTML(k){requestAnimationFrame(function(){var b=$page('[data-cv="'+k+'"]');if(b)cvPas(b);});return '<div class="cv" data-cv="'+k+'">'+cvIsi(k)+'</div>';}
// baris baru langsung tersimpan saat diketik (tanpa tombol Kirim)
function cvBaru(box,t){
  var k=box.getAttribute('data-cv'),st=cvSt(k);st.draf=t.value;
  if(!p10Kata(st.draf))return;
  if(cvJumlah(k)+p10Kata(st.draf)>P10_MAK){t.value=st.draf='';toast('Batas '+P10_MAK+' kata = 8 detik','error');return;}
  if(!cvSusun(k,cvDaftar(k).concat({t:st.draf,w:st.who}))){toast('Baris percakapan sudah penuh','error');return;}
  st.draf='';st.tambah=false;t.removeAttribute('data-cvc');t.setAttribute('data-cvt','');
  var L=cvDaftar(k);
  [].forEach.call(box.querySelectorAll('.nk-row'),function(r,x){if(!L[x])return;var i=L[x].i,av=r.querySelector('.nk-av');
    r.querySelector('textarea').setAttribute('data-cvt',i);av.setAttribute('data-cva','swap');av.setAttribute('data-n',i);r.querySelector('.nk-del').setAttribute('data-n',i);});
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-cva]');if(!b)return;
  e.stopPropagation();
  var box=b.closest('[data-cv]'),k=box.getAttribute('data-cv'),st=cvSt(k),a=b.getAttribute('data-cva'),n=+b.getAttribute('data-n');
  if(a==='tambah'){st.tambah=true;st.draf='';cvGambar(box);var f=box.querySelector('[data-cvc]');if(f)f.focus();return;}
  if(a==='who'){st.tambah=true;st.who=n;}
  else{var L=cvDaftar(k);
    if(a==='del'){if(n<0){st.tambah=false;st.draf='';}else L=L.filter(function(l){return l.i!==n;});}else L.forEach(function(l){if(l.i===n)l.w=1-l.w;});
    if(!(a==='del'&&n<0)&&!cvSusun(k,L))toast('Baris percakapan sudah penuh','error');}
  cvGambar(box);
},true);
document.addEventListener('input',function(e){
  var t=e.target,box=t.closest&&t.closest('[data-cv]');if(!box)return;
  e.stopPropagation();
  var k=box.getAttribute('data-cv'),st=cvSt(k);
  if(t.hasAttribute('data-cvc'))cvBaru(box,t);
  else{var i=+t.getAttribute('data-cvt'),a=cvBaca(k),lama=a[i]||'',baru=t.value.replace(/\n/g,' ');
    var total=cvJumlah(k)-p10Kata(lama)+p10Kata(baru);
    if(total>P10_MAK&&p10Kata(baru)>p10Kata(lama)){t.value=lama;toast('Batas '+P10_MAK+' kata = 8 detik','error');return;}
    a[i]=baru;cvTulis(k,a);}
  pasTinggi(t);cvMeter(box);
},true);
document.addEventListener('keydown',function(e){
  var t=e.target;if(e.key!=='Enter'||e.isComposing||!t.closest||!t.closest('[data-cv]'))return;
  e.preventDefault();t.blur();
},true);
(function(){var c=document.createElement('style');c.textContent=[
 '.cv{display:flex;flex-direction:column;gap:12px;margin-top:10px;text-transform:none;letter-spacing:normal;font-weight:400}',
 '.cv .w0{--c:#8FB6EE}.cv .w1{--c:#D9B876}',
 '.cv button{font:inherit;background:none;border:0;color:inherit;cursor:pointer}.cv button:disabled{opacity:.35}',
 '.cv-seg{display:flex;gap:4px;background:#121215;border:1px solid #ffffff18;border-radius:14px;padding:4px}',
 '.cv .cv-seg button{flex:1;padding:8px 4px;border-radius:10px;color:#94919C;font-weight:600;font-size:13px}',
 '.cv .cv-seg [aria-pressed=true]{background:#222228;color:var(--c,#F2F0EC)}',
 '.cv-top{display:flex;align-items:baseline;gap:6px;margin-bottom:8px;color:#94919C}.cv-top b{font:500 36px/1 Georgia,serif;color:#D9B876}.cv-top em{margin-left:auto;font-style:normal;font-weight:600;color:#F2F0EC}',
 '.cv-tape{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;text-align:center;font-size:10px;color:#94919C}.cv-tape p{display:flex;gap:2px;margin:0 0 3px}',
 '.cv-tape i{flex:1;height:22px;border-radius:3px;background:#ffffff14}.cv-tape i[class]:not([class=""]){background:var(--c)}.cv-tape i.draf{opacity:.45}',
 '.cv-ln{width:84%}.cv-ln.w1{align-self:flex-end}',
 '.cv-hd{display:flex;align-items:center;gap:8px;font-size:12px;color:#94919C}.cv .cv-who{display:flex;align-items:center;gap:5px;color:var(--c);font-weight:700;padding:4px 0}.cv .cv-x{margin-left:auto;font-size:20px;padding:0 6px}',
 '.cv svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2}',
 '.cv textarea{display:block;width:100%;min-height:44px;box-sizing:border-box;margin:0;resize:none;overflow:hidden;font:inherit;font-size:15px;color:#F2F0EC;border:0;padding:11px 14px}',
 '.cv-ln textarea{background:color-mix(in srgb,var(--c) 14%,#121215);border-radius:4px 18px 18px}.cv-ln.w1 textarea{border-radius:18px 4px 18px 18px}',
 '.cv-row{display:flex;gap:8px;align-items:flex-end}.cv-row textarea{background:#121215;border:1px solid #ffffff18;border-radius:22px}',
 '.cv .cv-row button{background:#D9B876;color:#17130a;font-weight:700;border-radius:22px;padding:11px 18px}',
 '.cv-kosong{text-align:center;color:#94919C;margin:0;padding:12px}'].join('');document.head.appendChild(c);})();
/* Step Dialog: Opsi B (tab geser + panel rapi) */
(function(){var L='#pb-tp-isi-lembar#pb-tp-isi-lembar ',G='linear-gradient(180deg,#F4E0AA,#D2AD69)';
var SEG=[L+'[data-bid="cara"] .pb-tp-grid',L+'[data-p10-isi] .pb-tp-grid[aria-label="Cara isi dialog"]'];
function s(a,t){return SEG.map(function(x){return x+a;}).join(',')+'{'+t+'}';}
var ik=function(d){return "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%221.8%22%3E%3Cpath d=%22"+d+"%22/%3E%3C/svg%3E') center/contain no-repeat";};
var pena=ik('M4 20l1-4.5L16 4.5a2 2 0 013.5 3L8.5 19z'),ai=ik('M11 3q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7z');
var c=document.createElement('style');c.textContent=[
 L+'[data-bid="cara"]>.pb-tp-lbl,'+L+'[data-p10-isi] .pb-tp-sf-f:first-child>.pb-tp-lbl{display:none}',
 s('','position:relative;display:grid;grid-template-columns:1fr 1fr;gap:0;padding:5px;border-radius:21px;background:#0E0E12;border:1px solid #ffffff17'),
 s('::before','content:"";position:absolute;top:5px;bottom:5px;left:5px;width:calc(50% - 5px);border-radius:16px;background:'+G+';transition:transform .32s cubic-bezier(.3,.9,.3,1)'),
 s(':has([data-v="ai"][aria-pressed="true"])::before',''),
 SEG[0]+':has([data-v="ai"][aria-pressed="true"])::before,'+SEG[1]+':has([data-p10c="ai"][aria-pressed="true"])::before{transform:translateX(100%)}',
 s(' .pb-tp-pil','position:relative;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:8px;min-height:48px;border:0;background:none;box-shadow:none;color:#9C98A3;font-weight:700'),
 s(' .pb-tp-pil[aria-pressed="true"]','background:none;color:#17130A;box-shadow:none;border:0'),
 s(' .pb-tp-pil small','display:none'),
 s(' .pb-tp-pil::after','display:none'),
 s(' .pb-tp-pil::before','content:"";position:static;width:19px;height:19px;border-radius:0;background:currentColor;-webkit-mask:'+pena+';mask:'+pena),
 SEG[0]+' [data-v="ai"]::before,'+SEG[1]+' [data-p10c="ai"]::before{-webkit-mask:'+ai+';mask:'+ai+'}',
 /* panel */
 L+'[data-bid="target"],'+L+'[data-bid="accent"],'+L+'.pb-tp-adv{margin-top:11px;border-radius:22px;border:1px solid #ffffff17;background:#101014;overflow:hidden}',
 L+'[data-bid="target"]>.pb-tp-lbl,'+L+'[data-bid="accent"]>.pb-tp-lbl{margin:0;padding:13px 15px 10px;font-size:15px;font-weight:700;color:#F2F0EC;text-transform:none;letter-spacing:0}',
 L+'[data-bid="target"] .pb-tp-grid{display:flex;flex-wrap:wrap;gap:8px;padding:0 15px 12px}',
 L+'[data-bid="target"] .pb-tp-pil,'+L+'.pb-tp-adv .pb-tp-pil{width:auto;min-height:42px;padding:8px 16px;border-radius:99px}',
 L+'[data-bid="target"] .pb-tp-pil small{display:none}',
 L+'[data-bid="target"] .pb-tp-sendiri{margin:0 15px 12px;width:calc(100% - 30px)}',
 L+'[data-bid="accent"] .pb-tp-grid{display:block}',
 L+'[data-bid="accent"] .pb-tp-pil{display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:12px;width:100%;min-height:52px;margin:0;padding:0 15px;border:0;border-top:1px solid #ffffff17;border-radius:0;box-shadow:none;text-align:left}',
 L+'[data-bid="accent"] .pb-tp-pil::before{content:"";position:static;flex:none;width:26px;height:26px;border-radius:50%;background:linear-gradient(#CE1126 50%,#fff 0)}',
 L+'[data-bid="accent"] .pb-tp-pil[data-v="light Malaysian accent"]::before{background:linear-gradient(#010066,#010066) 0 0/62% 55% no-repeat,repeating-linear-gradient(#CC0001 0 3px,#fff 3px 6px)}',
 L+'[data-bid="accent"] .pb-tp-pil::after{content:"";position:static;margin-left:auto;order:3;width:22px;height:22px;box-sizing:border-box;border-radius:50%;border:2px solid #ffffff2b;transform:none}',
 L+'[data-bid="accent"] .pb-tp-pil[aria-pressed="true"]::after{border:7px solid #F0D9A0}',
 L+'.pb-tp-adv>summary{padding:15px;font-weight:700}',
 L+'.pb-tp-adv-isi{padding:4px 15px 16px;border-top:1px solid #ffffff17}',
 /* kolom isi sendiri */
 L+'[data-skrip] .pb-tp-skrip{display:block;padding:11px 14px 4px;border-radius:16px;border:1px solid #ffffff17;background:#0E0E12}',
 L+'[data-skrip] .pb-tp-skrip:focus-within{border-color:#D9B876}',
 L+'[data-skrip] .pb-tp-ta{border:0;background:none;box-shadow:none;padding:8px 0}',
 L+'.cv-ln textarea{border:1px solid #ffffff17;border-radius:16px;background:#0E0E12}',
 L+'.cv-ln textarea:focus{border-color:var(--c);outline:0}',
 /* Simpan emas */
 L+'.pb-tp-sek:has([data-bid="cara"],.cv) .pbi-simpan,'+L+'.pbi-laci:has([data-p10-isi]) .pbi-simpan{background:'+G+';color:#17130A;border:0;border-radius:18px;font-weight:700}'
,
 /* isi sendiri: kepala Prompt n + meteran */
 L+'[data-item]{counter-reset:klip}',L+'[data-skrip]:not([hidden]){counter-increment:klip}',
 L+'[data-skrip] .pb-tp-lbl{display:flex;align-items:baseline;gap:9px;text-transform:none;letter-spacing:0}',
 L+'[data-skrip] [data-judul]{font-size:0}',L+'[data-skrip] [data-judul]::before{content:"Prompt " counter(klip);font:500 20px/1.2 Newsreader,Georgia,serif;color:#F2F0EC}',
 L+'[data-skrip] [data-waktu]{font-size:12.5px;text-transform:lowercase;color:#9C98A3}',
 L+'[data-skrip] .pb-tp-bawah{position:relative;padding-top:9px}',
 L+'[data-skrip] .pb-tp-bawah::before{content:"";position:absolute;left:0;right:0;top:3px;height:3px;border-radius:9px;background:linear-gradient(90deg,#D9B876 var(--m,0%),#ffffff17 0)}',
 /* percakapan: avatar bernomor, meteran garis */
 L+'.cv-top b{font-size:20px}',L+'.cv-tape{font-size:0;gap:0}',L+'.cv-tape p{gap:0;margin:0}',L+'.cv-tape i{height:3px;border-radius:0}',
 L+'.cv{counter-reset:none}',L+'.cv-ln{position:relative;width:auto;align-self:stretch;margin-left:55px}',
 L+'.cv-ln::before{position:absolute;left:-55px;top:5px;width:44px;height:44px;box-sizing:border-box;border-radius:50%;border:2px solid var(--c);display:grid;place-items:center;font-weight:700;color:var(--c)}',
 L+'.cv-ln.w0::before{content:"1"}',L+'.cv-ln.w1::before{content:"2"}',L+'.cv-ln.w1 textarea,'+L+'.cv-ln textarea{border-radius:16px}',
 /* p_10: panel seperti opsi B */
 L+'[data-p10-isi] .pb-tp-sf-f:has([data-p10m]),'+L+'[data-p10-isi] .pb-tp-sf-f:has(input){margin-top:11px;padding:13px 15px;border-radius:22px;border:1px solid #ffffff17;background:#101014}',
 L+'[data-p10-isi] .pb-tp-sf-f .pb-tp-lbl{text-transform:none;letter-spacing:0;font-size:15px;font-weight:700;color:#F2F0EC}',
 L+'[data-p10-isi] .pb-tp-grid:has([data-p10m],[data-p10t]){display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
 L+'[data-p10m],'+L+'[data-p10t]{width:auto;min-height:42px;padding:8px 16px;border-radius:99px}',
 L+'[data-p10buat]{min-height:52px;border:0;border-radius:18px;background:'+G+';color:#17130A;font-weight:700}'
,
 L+'[data-p10-isi] .pb-tp-sf-f:has(+.pb-tp-grid [data-p10t]){margin-bottom:0;border-bottom:0;border-radius:22px 22px 0 0;padding-bottom:4px}',
 L+'[data-p10-isi] .pb-tp-grid:has([data-p10t]){margin:0;padding:6px 15px 13px;border:1px solid #ffffff17;border-top:0;border-radius:0 0 22px 22px;background:#101014}'
,
 '@media(max-width:360px){'+L+'.cv-ln{margin-left:38px}'+L+'.cv-ln::before{left:-38px;width:30px;height:30px}'+L+'.cv-hd{gap:5px;font-size:11px}'+L+'.cv-who{white-space:nowrap}'+L+'.cv-hd time{white-space:nowrap}}'
].join('');document.head.appendChild(c);})();
function obHasil(a){
  var box=a.querySelector('.pb-ob-chat');if(!box||!a.querySelector('.pb-tp-wz-ta'))return;
  var k='r'+a.getAttribute('data-i');
  if(box.contains(document.activeElement))return;
  box.className='pb-ob-chat cv';box.setAttribute('data-cv',k);cvGambar(box);
}
/* Isi sendiri 2 karakter, gaya Opsi B: Prompt 1 dan 2 tampil sekaligus, baris langsung diisi.
   Disimpan sama seperti editor lama: posisi genap = Karakter 1, ganjil = Karakter 2, '-' = slot kosong. */
var OB_K=['hook','cta'];
function obBaris(p){
  var st=cvSt('ob'),v=S.items[0][OB_K[p]]||'';st.r=st.r||[];st.v=st.v||[];
  if(!st.r[p]||st.v[p]!==v){
    st.r[p]=v.split('\n').map(function(t,i){return {w:i%2,t:t==='-'?'':t};}).filter(function(l){return l.t.trim();});
    while(st.r[p].length<2)st.r[p].push({w:st.r[p].length?1-st.r[p][0].w:0,t:''});
    st.v[p]=v;
  }
  return st.r[p];
}
function obSlot(L){var n=0;L.forEach(function(l){if(n%2!==l.w)n++;n++;});return n;}
function obSimpan(p){
  var a=[],n=0;
  obBaris(p).forEach(function(l){if(n%2!==l.w)n++;a[n++]=l.t.replace(/\s+/g,' ').trim();});
  var v=Array.from(a,function(x){return x||'-';}).join('\n').replace(/(\n?-)+$/,'');
  if(!/[^-\n]/.test(v))v='';
  S.items[0][OB_K[p]]=v;cvSt('ob').v[p]=v;segarIsian();
}
function obIsi(){
  return [0,1].map(function(p){
    var L=obBaris(p);
    return '<div class="nk-klip" data-obp="'+p+'"><div class="nk-kepala"><b>Prompt '+(p+1)+'</b><span></span></div>'
      +L.map(function(l,i){var nama='Karakter '+(l.w+1);return nkBaris(l.w,nama,'<img src="'+NK_AV[l.w]+'" alt="">','data-ob="tukar" data-n="'+i+'"',
        '<textarea class="nk-ta" rows="1" enterkeyhint="next" data-obt="'+i+'" aria-label="Ucapan '+nama+'" placeholder="Tulis ucapannya">'+esc(l.t)+'</textarea>',
        L.length>2?'<button type="button" class="nk-del" data-ob="hapus" data-n="'+i+'" aria-label="Hapus baris">×</button>':'');}).join('')
      +(L.length<6&&obSlot(L)<9?'<div class="nk-kaki"><button type="button" class="nk-add" data-ob="tambah">+ Tambah baris</button></div>':'')+'</div>';
  }).join('');
}
function obPas(box){
  [].forEach.call(box.querySelectorAll('[data-obp]'),function(k){
    var n=0,el=k.querySelectorAll('time');
    obBaris(+k.getAttribute('data-obp')).forEach(function(l,i){var a=n,j=p10Kata(l.t);n+=j;if(el[i])el[i].textContent=j?nkDtk(a,n):'';});
    var c=k.querySelector('.nk-kepala span');c.textContent=n+'/25 kata';c.className=n>25?'lebih':'';
  });
  if(window.CSS&&CSS.supports&&CSS.supports('field-sizing','content'))return; // browser meninggikan kolom sendiri
  var w=box.closest('.pbi-laci'),y=w?w.scrollTop:0;
  [].forEach.call(box.querySelectorAll('textarea'),function(t){if(t.offsetParent){t.style.height='auto';t.style.height=t.scrollHeight+'px';}});
  if(w)w.scrollTop=y; // posisi gulir dijaga supaya tidak loncat saat mengetik
}
var OB_RO=window.ResizeObserver?new ResizeObserver(function(es){es.forEach(function(e){if(e.target.offsetWidth)requestAnimationFrame(function(){obPas(e.target);});});}):null;
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-ob]');if(!b)return;
  var k=b.closest('[data-obp]'),box=k.parentNode,p=+k.getAttribute('data-obp'),L=obBaris(p),n=+b.getAttribute('data-n'),a=b.getAttribute('data-ob');
  if(a==='tambah')L.push({w:1-L[L.length-1].w,t:''});
  else if(a==='hapus')L.splice(n,1);
  else{L[n].w=1-L[n].w;if(obSlot(L)>10){L[n].w=1-L[n].w;toast('Baris percakapan sudah penuh','error');return;}}
  obSimpan(p);box.innerHTML=obIsi();obPas(box);
  if(a==='tambah')box.querySelector('[data-obp="'+p+'"] [data-obt="'+(L.length-1)+'"]').focus();
});
document.addEventListener('input',function(e){
  var t=e.target;if(!t.hasAttribute||!t.hasAttribute('data-obt'))return;
  var k=t.closest('[data-obp]'),p=+k.getAttribute('data-obp');
  obBaris(p)[+t.getAttribute('data-obt')].t=t.value;obSimpan(p);obPas(k.parentNode);
});
// Enter pindah ke ucapan berikutnya, keyboard tetap terbuka (tidak tutup-buka)
document.addEventListener('keydown',function(e){
  var t=e.target;if(e.key!=='Enter'||e.isComposing||!t.hasAttribute||!t.hasAttribute('data-obt'))return;
  e.preventDefault();e.stopPropagation();
  var a=[].slice.call(t.closest('[data-obp]').parentNode.querySelectorAll('textarea[data-obt]')),n=a[a.indexOf(t)+1];
  if(n)n.focus();else t.blur();
},true);
function isianDuo(){
  requestAnimationFrame(function(){var b=$page('.ob');if(b){obPas(b);if(OB_RO)OB_RO.observe(b);}});
  return '<div class="ob">'+obIsi()+'</div>';
}
function isianSkripSendiri(){
  var r=rentang(),t=T(),h;
  if(t.duo)return isianDuo();
  h='<p class="pb-tp-ket">'+(t.editorial?'Tulis narasi yang diucapkan dari luar layar.':'Tulis ucapan karakter di video.')+' Tiap kolom jadi satu klip 8 detik, paling pas '+r.min+'–'+r.max+' kata.</p>';
  S.items.forEach(function(it,i){
    h+='<div class="pb-tp-item" data-item="'+i+'"><h4 class="pb-tp-itemh" data-judul-item hidden></h4>'
      +bidangSkrip('hook',i)+bidangSkrip('story',i)+bidangSkrip('cta',i)+'</div>';
  });
  return h;
}
/* "Dibantu AI": Target penonton (wajib, tetap terlihat). Semua instruksi tambahan untuk AI (sapaan, keunggulan, arah pembahasan,
   hook) disembunyikan di dalam "Lanjutan". Foto produk ada di samping nama produk (kartu Nama produk). */
function tombolLanjut(attr,v,label){return '<button type="button" class="pb-tp-pil" '+attr+' data-v="'+esc(v)+'" aria-pressed="false"><span>'+esc(label)+'</span></button>';}
function isianTeks(f,i,label,ph,maks){
  return '<label class="pb-tp-lbl" for="pb-tp-'+f+'-'+i+'">'+label+'</label>'
    +'<textarea class="inp pb-tp-ta pb-tp-ta-pendek" id="pb-tp-'+f+'-'+i+'" rows="2" maxlength="'+maks+'" data-f="'+f+'" data-i="'+i+'" placeholder="'+ph+'">'+esc(S.items[i][f])+'</textarea>';
}
function isianBantuIsi(){
  var h=bidang('target','Target penonton',pilihanSendiri('target',TARGET,'Contoh: perempuan 20-30 tahun yang suka belanja online'));
  // aksen dipilih DI AWAL, sebelum AI menulis skrip (setelah skrip jadi, ikon pensil tidak punya pilihan aksen lagi)
  if(T().rumah)h+=bidang('accent','Bahasa',pilihan('accent',AKSEN_PENSIL,2)+'<input class="inp pb-tp-in" data-bahasa maxlength="40" aria-label="Bahasa lain" placeholder="Bahasa lain, misalnya Sunda" value="'+esc(AKSEN_PENSIL.some(function(o){return o[0]===S.aksenAI;})?'':S.aksenAI)+'">');
  var sapa=[];try{sapa=VB_SAPAAN_BY_LOGAT[S.accent]||VB_SAPAAN_BY_LOGAT['neutral standard accent'];}catch(e){}
  h+='<details class="pb-tp-lanjut pb-tp-adv"'+(S.lanjutan?' open':'')+'><summary><span>Lanjutan<small data-ringkas-l></small></span><em></em></summary><div class="pb-tp-adv-isi">'
    +'<label class="pb-tp-lbl" for="pb-tp-sapaan">Sapaan</label><div class="pb-tp-grid pb-tp-g3" data-sapa-grid>'
    +sapa.map(function(x){return tombolLanjut('data-sapa',x[0],x[0]);}).join('')+'</div>'
    +'<input class="inp pb-tp-in" id="pb-tp-sapaan" data-sapaan maxlength="30" placeholder="Atau tulis sapaan sendiri" value="'+esc(S.sapaan)+'">';
  S.items.forEach(function(it,i){
    h+='<div class="pb-tp-item" data-item="'+i+'"><h4 class="pb-tp-itemh" data-judul-item hidden></h4>'
      +isianTeks('keunggulan',i,'Keunggulan produk','Contoh: bahannya tebal, ada kantong samping, gampang dipasang',400)
      +isianTeks('topik',i,'Arah pembahasan','Contoh: cocok untuk kerja dan kuliah',150)
      +'<div class="pb-tp-lbl">Gaya hook</div><div class="pb-tp-grid pb-tp-g2">'
      +HOOK_GAYA.map(function(o){return tombolLanjut('data-hook data-i="'+i+'"',o[0],o[1]);}).join('')+'</div>'
      +'<input class="inp pb-tp-in" data-f="hookCustom" data-i="'+i+'" maxlength="150" aria-label="Hook sendiri" placeholder="Contoh: hook yang bikin penasaran soal isi paketnya" value="'+esc(it.hookCustom)+'" hidden></div>';
  });
  return h+'</div></details>';
}
/* aksen berubah -> daftar sapaan ikut aksen baru (sama seperti wizard); sapaan terpilih dari daftar aksen lama dikosongkan */
function gantiSapaanAksen(lama){
  var daftar=function(a){var l=[];try{l=VB_SAPAAN_BY_LOGAT[a]||VB_SAPAAN_BY_LOGAT['neutral standard accent'];}catch(e){}return l;};
  var baruDaftar=daftar(S.accent),dariLama=daftar(lama).some(function(x){return x[0]===S.sapaan;});
  if(S.sapaan&&dariLama&&!baruDaftar.some(function(x){return x[0]===S.sapaan;})){
    S.sapaan='';var si=$page('[data-sapaan]');if(si)si.value='';
  }
  var g=$page('[data-sapa-grid]');
  if(g)g.innerHTML=baruDaftar.map(function(x){return tombolLanjut('data-sapa',x[0],x[0]);}).join('');
}
function segarLanjutan(pg){
  var d=pg.querySelector('.pb-tp-adv');if(!d)return;
  [].forEach.call(d.querySelectorAll('[data-sapa]'),function(b){b.setAttribute('aria-pressed',S.sapaan===b.getAttribute('data-v')?'true':'false');});
  [].forEach.call(d.querySelectorAll('[data-hook]'),function(b){var it=S.items[+b.getAttribute('data-i')];b.setAttribute('aria-pressed',it&&it.hookType===b.getAttribute('data-v')?'true':'false');});
  [].forEach.call(d.querySelectorAll('[data-f="hookCustom"]'),function(x){var it=S.items[+x.getAttribute('data-i')];x.hidden=!it||it.hookType!=='custom';});
  var n=S.sapaan.trim()?1:0;
  S.items.forEach(function(it){n+=(it.keunggulan.trim()?1:0)+(it.topik.trim()?1:0)+(it.hookType&&(it.hookType!=='custom'||it.hookCustom.trim())?1:0);});
  d.querySelector('[data-ringkas-l]').textContent=n?n+' sudah diisi':'Boleh dilewati';
}
/* Start Frame: jenis kelamin berupa bulatan lambang dan usia berupa skala titik, sama seperti wizard (gaya .pcs-* di app.css) */
function pilihanBulat(k){
  k=k||'gender';
  return '<div class="pb-tp-bulat" role="group" aria-label="'+esc(NAMA.gender)+'">'
    +GENDER.map(function(o){return '<button type="button" data-set="'+k+'" data-v="'+o[0]+'" aria-pressed="false"><i aria-hidden="true">'+(o[0]==='male'?'\u2642\uFE0E':'\u2640\uFE0E')+'</i>'+esc(o[1])+'</button>';}).join('')+'</div>';
}
function skalaUsia(k){
  k=k||'age';
  return '<div class="pb-tp-usia"><div class="pcs-rd" aria-live="polite"><div class="pcs-nm" data-usia-nama></div><div class="pcs-rg" data-usia-rentang></div></div>'
    +'<div class="pcs-sc" role="group" aria-label="'+esc(NAMA.age)+'"><u></u><s></s>'
    +USIA.map(function(o){return '<button type="button" data-set="'+k+'" data-v="'+esc(o[0])+'" aria-label="'+esc(o[1]+' '+o[2])+'" aria-pressed="false">'+(T().rumah?esc(o[1])+'<small>'+esc(o[2])+'</small>':'')+'</button>';}).join('')+'</div>'
    +'<div class="pcs-n" aria-hidden="true">'+USIA.map(function(o){return '<span>'+esc(o[2].split('\u2013')[0])+'</span>';}).join('')+'</div></div>';
}
function segarBulat(pg){
  [].forEach.call(pg.querySelectorAll('.pb-tp-bulat button'),function(b){b.setAttribute('aria-pressed',S[b.getAttribute('data-set')]===b.getAttribute('data-v')?'true':'false');});
  [].forEach.call(pg.querySelectorAll('.pb-tp-usia'),function(w){
    var t=w.querySelector('button[data-set]'),v=t?S[t.getAttribute('data-set')]:'',i=-1;
    USIA.forEach(function(o,j){if(o[0]===v)i=j;});
    [].forEach.call(w.querySelectorAll('button'),function(b,j){b.className=i<0?'':j===i?'on':j<i?'pa':'';b.setAttribute('aria-pressed',j===i?'true':'false');});
    w.querySelector('.pcs-sc s').style.width=i<0?'0':i*100/(USIA.length-1)+'%';
    w.querySelector('[data-usia-nama]').textContent=i<0?'Pilih usia':USIA[i][1];
    w.querySelector('[data-usia-rentang]').textContent=i<0?'ketuk salah satu titik':USIA[i][2];
  });
}
function tampilForm(){
  var t=T();
  var h=tampilAlur();
  h+=bagian(1,'Produk',
     bidangProduk()
    +bidang('dur','Panjang video',t.rumah?pilihan('dur',DURASI.slice(0,1),1):pilihan('dur',DURASI,2)),t.rumah);
  {
    h+=bagian(2,t.suasana?'Suara karakter dan suasana':'Suara karakter',
       (t.suasana||t.rumah?'':'<p class="pb-tp-ket">Tempat, baju, dan cahaya mengikuti Foto AI kamu.</p>')
      +(t.rumah
        ?bidang('gender',t.duo?'Jenis Kelamin Karakter 1':'Jenis Kelamin',pilihanBulat())+bidang('age',t.duo?'Usia Karakter 1':'Usia Karakter',skalaUsia())
        :bidang('gender','Jenis kelamin karakter',pilihan('gender',GENDER,2))+bidang('age','Usia karakter',pilihan('age',USIA,3)))
      +(t.duo?bidang('gender2','Jenis Kelamin Karakter 2',pilihanBulat('gender2'))+bidang('age2','Usia Karakter 2',skalaUsia('age2')):'')
      +'<details class="pb-tp-nada"><summary aria-label="Atur nada suara" title="Atur nada suara"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg></summary>'
      +bidang('nada',t.duo?'Nada Karakter 1':'Nada suara',pilihan('nada',NADA.map(function(o){return o.slice(0,2);}),2))
      +(t.duo?bidang('nada2','Nada Karakter 2',pilihan('nada2',NADA.map(function(o){return o.slice(0,2);}),2)):'')+'</details>'
      +(t.suasana
        ?bidang('lokasi','Lokasi',pilihanSendiri('lokasi',LOKASI,'Contoh: balkon apartemen sore hari'))
         +bidang('lighting','Cahaya',pilihanSendiri('lighting',LIGHTING,'Contoh: cahaya redup dari lampu meja'))
        :'')
      +(t.rumah?'' // template rumah: gaya bicara & aksen dikunci ke nilai bawaan (t.awal), tidak bisa diubah user
        :'<details class="pb-tp-lanjut"><summary><span>Gaya bicara dan aksen<small data-ringkas></small></span><em></em></summary>'
         +bidang('accent','Aksen',pilihan('accent',AKSEN,3))+'</details>'),t.rumah);
  }
  if(t.asset&&!t.tanpaLokasi)h+=bagian(4,'Lokasi',bidang('lokasiAset','Lokasi',pilihanSendiri('lokasiAset',lokasiPilihan(),'Contoh: kamar kos estetik, siang hari','Kamu tentukan tempatnya')),t.rumah);
  h+=bagian(3,'Dialog',t.pilihSkrip
    ?bidang('cara','Cara isi dialog',pilihan('cara',CARA,2))+'<div data-area="manual">'+isianSkripSendiri()+'</div><div data-area="ai">'+isianBantuIsi()+'</div>'
    :isianSkripSendiri(),t.rumah);
  if(t.arahan)h+=bagian(5,'Arahan','<div class="pb-tp-bid"><input class="inp pb-tp-in" type="text" data-arahan autocomplete="off" maxlength="200" value="'+esc(S.arahan)+'" aria-label="Arahan" placeholder="Contoh: jangan buka isi tas"></div>',t.rumah);
  if(t.rumah)h+=isianEfek();
  h+=KOTAK_GALAT;
  h+='<div class="pb-tp-bar"><div class="pb-tp-prog" aria-hidden="true"><i></i></div><div class="pb-tp-bar-isi">'
    +'<button type="button" class="pb-tp-sisa" data-aksi="lompat"><b></b><small></small></button>'
    +'<button type="button" class="btn pb-tp-buat pb-gen" data-aksi="buat">Generate prompt</button></div>'
    +'<div class="pb-tp-adsnote" style="text-align:center;padding:0 0 2px;font-size:11px;color:var(--muted2,#858190);">Ads sehari sekali</div></div>';
  return h;
}
/* ── tahap 2: baris alat per produk di layar Hasil (pensil + Revisi) ──
   Satu <div> pembungkus (data-kepala) supaya gampang digambar ulang lewat outerHTML (lihat gambarKepalaProduk). */
function pilihanItem(grup,daftar,kolom,i){
  return '<div class="pb-tp-grid pb-tp-g'+kolom+'" data-pi="'+i+'">'
    +daftar.map(function(o){return '<button type="button" class="pb-tp-pil" data-pset="'+grup+'" data-v="'+esc(o[0])+'" aria-pressed="false"><span>'+esc(o[1])+'</span></button>';}).join('')+'</div>';
}
function pilihanBulatItem(i){
  return '<div class="pb-tp-bulat" data-pi="'+i+'">'
    +GENDER.map(function(o){return '<button type="button" data-pset="gender" data-v="'+o[0]+'" aria-pressed="false"><i aria-hidden="true">'+(o[0]==='male'?'\u2642\uFE0E':'\u2640\uFE0E')+'</i>'+esc(o[1])+'</button>';}).join('')+'</div>';
}
function skalaUsiaItem(i){
  return '<div class="pb-tp-usia"><div class="pcs-rd" aria-live="polite"><div class="pcs-nm" data-usia-nama></div><div class="pcs-rg" data-usia-rentang></div></div>'
    +'<div class="pcs-sc" data-pi="'+i+'"><u></u><s></s>'
    +USIA.map(function(o){return '<button type="button" data-pset="age" data-v="'+esc(o[0])+'" aria-label="'+esc(o[1]+' '+o[2])+'" aria-pressed="false"></button>';}).join('')+'</div>'
    +'<div class="pcs-n" aria-hidden="true">'+USIA.map(function(o){return '<span>'+esc(o[2].split('\u2013')[0])+'</span>';}).join('')+'</div></div>';
}
/* 8 Des 2026 (permintaan user): ikon pensil di layar Hasil HANYA mengatur Aksen, dan pilihannya cuma Jakarta dan Malaysia
   (jenis kelamin, usia, dan gaya bicara tidak bisa diubah dari sini). Nilai aksen sama dengan AKSEN di atas. */
var AKSEN_PENSIL=[['casual Jakarta accent','Indonesia'],['light Malaysian accent','Malaysia']];
function panelPensil(i){
  return '<div class="pb-tp-pensil-panel" data-pensil="'+i+'" hidden>'
    +'<div class="pb-tp-lbl">Aksen</div>'+pilihanItem('accent',AKSEN_PENSIL,2,i)
    +'<button type="button" class="pb-tp-pensil-reset" data-aksi="pensil-reset" data-i="'+i+'">Kembalikan default</button>'
    +'</div>';
}
function panelRevisi(i){
  var it=S.items[i],sudahRevisi=!!it.revisiBackup;
  return '<div class="pb-tp-revisi-panel" data-revisi="'+i+'" hidden>'
    +'<textarea class="inp pb-tp-ta pb-tp-ta-pendek" rows="2" maxlength="300" data-revisi-catatan="'+i+'" placeholder="Catatan revisi (opsional). Contoh: buat lebih santai dan sebutkan harga diskon"></textarea>'
    +'<div class="pb-tp-revisi-aksi">'
    +'<button type="button" class="btn sm" data-aksi="revisi-kirim" data-i="'+i+'">Kirim revisi</button>'
    +(sudahRevisi?'<button type="button" class="btn ghost sm" data-aksi="revisi-undo" data-i="'+i+'">Kembalikan versi awal</button>':'')
    +'</div></div>';
}
/* Baris "8 detik + 8 detik = 16 detik" (2 Jan 2027): jadi satu baris dengan tombol Revisi / Aksen supaya hemat tempat */
function barisDetik(pi){
  if(!frame()||T().duo)return '';
  var grup=[];S.hasil.forEach(function(x,j){if(x.pi===pi)grup.push(j);});
  if(grup.length<2)return '';
  return '<div class="pb-tp-eq">'+grup.map(function(j){var sd=!!pernahSalin(j);return '<b data-eqn="'+j+'"'+(sd?' class="pb-tp-eq-ok"':'')+'>'+(sd?'\u2713 ':'')+'8 detik</b>';}).join('<span>+</span>')+'<span>=</span><b class="pb-tp-eq-total">'+(grup.length*8)+' detik</b></div>';
}
function blokKepalaProduk(pi,banyak){
  var it=S.items[pi],bisaPensil=!S.dariAI,h=''; // 8 Des 2026: skrip dari AI = aksen sudah dipilih di isian, pensil tidak punya aksen lagi
  var judul=banyak||it.foto?'<span class="pb-tp-prod-nama">'+fotoMini(it)+'<span>'+esc(judulProduk(pi))+'</span></span>':'';
  var tombol='';
  if(bisaPensil)tombol+='<button type="button" class="pb-tp-pensil'+(frame()?' pb-tp-ikon':'')+(charHasOvr(pi)?' pb-tp-pensil-on':'')+'" data-aksi="pensil" data-i="'+pi+'" aria-label="Atur aksen produk ini">'+IKON_PENSIL+(frame()?'':'<span>Aksen</span>')+'</button>';
  if(S.dariAI)tombol+='<button type="button" class="pb-tp-revisi" data-aksi="revisi-buka" data-i="'+pi+'">Revisi</button>';
  var aksi=tombol?'<div class="pb-tp-prodh-aksi">'+tombol+'</div>':'',detik=barisDetik(pi);
  if(detik)h=(judul?'<div class="pb-tp-prodh">'+judul+'</div>':'')+'<div class="pb-tp-detik">'+detik+aksi+'</div>';
  else if(judul||aksi)h='<div class="pb-tp-prodh">'+judul+aksi+'</div>';
  if(bisaPensil)h+=panelPensil(pi);
  if(S.dariAI)h+=panelRevisi(pi);
  return '<div class="pb-tp-kepala" data-kepala="'+pi+'">'+h+'</div>';
}
function gambarKepalaProduk(i){
  var el=$page('[data-kepala="'+i+'"]');if(!el)return;
  halusSiap();
  el.outerHTML=blokKepalaProduk(i,S.items.length>1);
  segarPensilPanel(i);
}
function segarPensilPanel(i){
  var p=$page('[data-pensil="'+i+'"]');if(!p)return;
  [].forEach.call(p.querySelectorAll('[data-pset]'),function(b){
    var g=b.getAttribute('data-pset');
    b.setAttribute('aria-pressed',String(charVal(i,g))===b.getAttribute('data-v')?'true':'false');
  });
  var w=p.querySelector('.pb-tp-usia');
  if(w){
    var cur=charVal(i,'age'),idx=-1;USIA.forEach(function(o,j){if(o[0]===cur)idx=j;});
    [].forEach.call(w.querySelectorAll('.pcs-sc button'),function(b,j){b.className=idx<0?'':j===idx?'on':j<idx?'pa':'';b.setAttribute('aria-pressed',j===idx?'true':'false');});
    w.querySelector('.pcs-sc s').style.width=idx<0?'0':idx*100/(USIA.length-1)+'%';
    w.querySelector('[data-usia-nama]').textContent=idx<0?'Pilih usia':USIA[idx][1];
    w.querySelector('[data-usia-rentang]').textContent=idx<0?'':USIA[idx][2];
  }
}
function togglePanel(sel){var p=$page(sel);if(p)p.hidden=!p.hidden;}
// pensil: tulis ulang TEKS PROMPT (bukan ucapan) kartu produk i dari skrip yang sama, pakai nilai karakter efektif baru
function terapkanCharUlang(i){
  var it=S.items[i];if(!it)return;
  var nama=it.produk.trim(),sk=S.dariAI&&it.ai?it.ai.skrip:it;
  var kartuBaru=susunKartu(sk,nama,i),idxMulai=-1;
  S.hasil.forEach(function(k,j){if(k.pi===i&&idxMulai<0)idxMulai=j;});
  if(idxMulai<0)return;
  kartuBaru.forEach(function(kb,off){
    var j=idxMulai+off,lama=S.hasil[j];if(!lama)return;
    lama.text=(frame()&&lama.edit)?teksKartu(lama,lama.ucapan):kb.text; // ucapan yang sudah diedit user dipertahankan
    var art=$page('.pb-tp-out[data-i="'+j+'"]');
    if(art){var pre=art.querySelector('.pb-tp-pre');if(pre)pre.textContent=lama.text;}
  });
}
// revisi: skrip & teks prompt produk i berubah (hasil AI baru) -> ucapan juga ikut diperbarui, status "tersalin" direset
function terapkanUcapanBaru(i){
  var it=S.items[i];if(!it||!it.ai)return;
  halusSiap();
  var nama=it.produk.trim(),kartuBaru=susunKartu(it.ai.skrip,nama,i),idxMulai=-1;
  S.hasil.forEach(function(k,j){if(k.pi===i&&idxMulai<0)idxMulai=j;});
  if(idxMulai<0)return;
  kartuBaru.forEach(function(kb,off){
    var j=idxMulai+off,lama=S.hasil[j];if(!lama)return;
    lama.text=kb.text;lama.ucapan=kb.ucapan;lama.edit=false;batalSalin(j);
    var art=$page('.pb-tp-out[data-i="'+j+'"]');
    if(art){
      var u=art.querySelector('.pb-tp-ucap');if(u){u.textContent=kb.ucapan;u.classList.add('pb-tp-penuh');}
      var taw=art.querySelector('.pb-tp-wz-ta');if(taw){taw.value=kb.ucapan;segarKataKartu(art,lama);}
      var pre=art.querySelector('.pb-tp-pre');if(pre)pre.textContent=kb.text;
    }
  });
  segarHasil();
}
// Revisi 1 produk lewat AI — isolasi total dari wizard (vbRevisiProdukAI dkk tidak disentuh). Tanpa batas; tiap revisi memakai 1 jatah generate.
async function revisiKirim(i,tombol){
  if(SIBUK)return;
  var it=S.items[i];if(!it||!it.ai){toast('Belum ada dialog AI untuk produk ini','error');return;}
  if(!it.foto){toast(PESAN.foto,'error');return;}
  if(!mesinSkripSiap()){toast('Mesin dialog belum siap, muat ulang halaman','error');return;}
  if(_vbGuardGenerating()){toast('Tunggu proses sebelumnya selesai dulu ya','error');return;}
  var jatah=dlCheckBeforeCall(1);
  if(!jatah.ok){toast(jatah.message,'error');return;}
  var catatanEl=$page('[data-revisi-catatan="'+i+'"]'),catatan=catatanEl?catatanEl.value.trim():'';
  SIBUK=true;tampilGalat('');
  var label=tombol.textContent;tombol.disabled=true;tombol.textContent='Memproses...';
  VAI._isGenerating=true;VAI._lastGenTime=Date.now();
  try{if(typeof _vbAcquireWakeLock==='function')_vbAcquireWakeLock();}catch(e){}
  try{
    var backupSkrip=JSON.parse(JSON.stringify(it.ai.skrip));
    if(T().duo){
      // Percakapan 2 karakter: revisi tetap ditulis sebagai percakapan, bukan penulis skrip satu suara
      try{if(typeof _vbStartUsageSession==='function')_vbStartUsageSession('Revisi '+T().nama+' \u2014 '+(it.produk.trim()||'produk'),1);}catch(e){}
      var baris=function(t){return String(t||'').split('\n').filter(function(x){return x.trim()&&x.trim()!=='-';});};
      var pesan=duoPesan(it)+(catatan?'\nCatatan revisi: '+catatan:'');
      var baru=await duoTulis(pesan,'\nINI REVISI. Tetap percakapan dua karakter dengan format yang sama. '+(catatan?'Ikuti catatan revisi, pertahankan yang tidak diminta diubah.':'Buat versi baru yang jelas berbeda.')
        +'\nSKRIP LAMA:\n'+JSON.stringify({klip1:baris(it.ai.skrip.hook),klip2:baris(it.ai.skrip.cta)}),it.foto);
      it.ai={tanda:tandaItem(it),skrip:baru};
      dlIncrement(1); // jatah dipotong hanya kalau revisinya jadi
    }else{
    var target=S.target.trim();
    var produk={nama:it.produk.trim(),keunggulan:it.keunggulan.trim(),topik:it.topik.trim(),hookType:it.hookType,hookCustom:it.hookCustom.trim(),pitch:'',accent:'',
      fotoBase64:it.foto?it.foto.base64:'',fotoMime:it.foto?it.foto.mime:''};
    var skripLama=it.ai.skrip.hook||it.ai.skrip.narasi||'';
    var catatanLengkap=catatan;
    try{if(typeof _vbNoteWithOldScript==='function')catatanLengkap=_vbNoteWithOldScript(catatan,[skripLama]);}catch(e){}
    var arr=await isolasiAI(target,async function(){
      try{if(typeof _vbStartUsageSession==='function')_vbStartUsageSession('Revisi '+T().nama+' \u2014 '+(it.produk.trim()||'produk'),1);}catch(e){}
      return await _vbCallBulkBatch([produk],target,catatanLengkap,undefined,undefined,undefined,false,1,true);
    });
    dlIncrement(Math.max(1,arr.length));
    var tanda=tandaItem(it),ok=pakaiSkrip(arr[0],tanda,it);
    if(!ok)throw new Error('Hasil revisi belum lengkap, coba lagi.');
    }
    if(!it.revisiBackup)it.revisiBackup=backupSkrip; // simpan versi awal saja, tidak ditimpa revisi berikutnya
    terapkanUcapanBaru(i);
    catatRiwayat();
    toast('Produk berhasil direvisi.','success');
    gambarKepalaProduk(i);
  }catch(e){
    console.error('[template] gagal revisi:',e);
    toast('Gagal revisi: '+((e&&(e.toastMsg||e.message))||'coba lagi'),'error');
  }finally{
    SIBUK=false;
    VAI._isGenerating=false;
    try{_vbReleaseWakeLock();}catch(x){}
    tombol.disabled=false;tombol.textContent=label;
  }
}
function revisiUndo(i){
  if(SIBUK)return; // jangan undo saat revisi masih diproses
  var it=S.items[i];if(!it||!it.revisiBackup)return;
  it.ai.skrip=it.revisiBackup;it.revisiBackup=null;
  terapkanUcapanBaru(i);
  gambarKepalaProduk(i);
  toast('Dikembalikan ke versi awal.','success');
}
/* ───────── p_4–p_7 (Mirror Selfie, khusus fashion): satu layar, tanpa langkah wajib (permintaan user, 11 Des 2026) ─────────
   Tidak ada isian wajib, jadi "Pakai template ini" langsung membuka layar ini tanpa halaman isian dulu. Isinya: petunjuk foto, dua
   langkah lipat yang TERTUTUP (Durasi dan Teks hook; user membukanya sendiri kalau mau mengisi) dan kotak prompt yang selalu terlihat
   dan bisa langsung disalin. Isian di langkah Teks hook (tulisan + durasi tampil berupa angka) langsung menulis ulang prompt. */
function ringkasHook(){
  var it=S.items[0],h=it?String(it.hook||'').replace(/\s+/g,' ').trim():'';
  if(!h)return 'Tanpa teks';
  var c=Array.from(h); // per karakter utuh, supaya emoji tidak terbelah saat dipotong
  return '“'+(c.length>24?c.slice(0,24).join('').trim()+'…':h)+'” · detik 0–'+durHook();
}
function ringkasOutfit(){var o=String(S.outfit||'').replace(/\s+/g,' ').trim();return o||'Wajib diisi';}
function ketHookDur(){return 'Tampil dari detik 0 sampai detik '+durHook()+' (angka 1–'+(+S.dur||10)+').';}
function langkahSelfie(no,judul,ringkas,isi){
  // p_10 (dua) punya step Dialog = skrip, jadi tanpa centang. Jenis outfit tetap wajib sampai terisi
  var cek=!T().dua,perlu=!!(no===3&&T().outfit&&outfitKosong());
  return '<section class="pb-tp-sek pb-tp-sf" data-sek="'+no+'"><button type="button" class="pbi-kepala" data-kepala aria-expanded="false">'
    +(cek?'<span class="pbi-dot'+(perlu?'':' ok')+'" aria-hidden="true">'+(perlu?'':'\u2713')+'</span>':'')
    +'<span class="pbi-nm">'+esc(judul)+'<small class="pbi-sub'+(perlu?' pb-tp-wajib':'')+'">'+esc(ringkas)+'</small></span>'
    +(cek?'<span class="pbi-nilai '+(perlu?'need':'ok')+'">'+(perlu?'Perlu diisi':'Boleh diedit')+'</span>':'')+'<span class="pbi-chev" aria-hidden="true">&#8250;</span></button>'
    +'<div class="pb-tp-sf-isi">'+isi+'</div></section>';
}
/* p_10: dua langkah lipat (tertutup sampai dibuka user), isinya mengikuti fitur Percakapan 2 Suara. Langkah 1 = Dialog (4 baris berlabel),
   langkah 2 = Suara (karakter utama; suara luar layar otomatis kebalikannya). */
function ringkasSuaraP10(){return (P10.gender==='male'?'Laki-laki':'Perempuan')+' · luar layar '+(P10.off==='male'?'laki-laki':'perempuan')+' remaja';}
function ketSuaraP10(){
  if(P10.off===P10.gender)return 'Dua suara sama-sama '+(P10.off==='male'?'laki-laki':'perempuan')+', dibedakan lewat usia (remaja 15 tahun) dan warna suaranya.';
  return 'Suara luar layar otomatis kebalikan karakter di foto, tapi bisa kamu ganti sendiri.';
}
function pilSuaraP10(attr,aktif,label){
  return '<div class="pb-tp-grid pb-tp-g2" role="group" aria-label="'+esc(label)+'">'
    +[['female','Perempuan'],['male','Laki-laki']].map(function(o){return '<button type="button" class="pb-tp-pil" '+attr+'="'+o[0]+'" aria-pressed="'+(aktif===o[0]?'true':'false')+'"><span>'+o[1]+'</span></button>';}).join('')
    +'</div>';
}
function ketDialogP10(){
  var n=p10Total();
  return 'Bicara '+P10_KATA_DETIK+' kata per detik, jadi total yang pas '+P10_MIN+'–'+P10_MAK+' kata untuk 8 detik. Sekarang '+n+' kata.';
}
/* p_10 langkah Skrip (21 Des 2026, permintaan user): "Isi sendiri" / "Dibantu AI" seperti p_1. Isian manual dan hasil AI disimpan
   terpisah (P10.manual / P10.ai); P10.baris selalu berisi yang sedang tampil. */
var P10AI={cara:'ai',foto:null,produk:'',target:'',unggul:'',sibuk:false};
function p10Cara(v){
  if((v!=='manual'&&v!=='ai')||v===P10AI.cara||P10AI.sibuk)return;
  if(v==='ai'){P10.manual=P10.baris.slice();P10.baris=(P10.ai||['','','','','','','','','','','','']).slice();}
  else{P10.ai=P10.baris.some(function(x){return x.trim();})?P10.baris.slice():null;P10.baris=P10.manual.slice();}
  P10AI.cara=v;gambarSkripP10();tulisUlangP10();
  var baru=$page('[data-p10-isi]');if(baru&&halusBisa())halusMuncul(baru);
}
function gambarSkripP10(){var el=$page('[data-p10-isi]');if(el){halusSiap();el.innerHTML=isiSkripP10();}}
async function buatSkripP10(tombol){
  if(P10AI.sibuk)return;
  var produk=P10AI.produk.trim(),target=P10AI.target.trim();
  if(!produk){toast('Isi nama produknya dulu ya','error');return;}
  if(!P10AI.foto){toast(PESAN.foto,'error');return;}
  if(!target){toast('Pilih target penonton, atau tulis sendiri','error');return;}
  if(typeof _vbGenerateWithFallback!=='function'||typeof dlCheckBeforeCall!=='function'||typeof dlIncrement!=='function'||typeof startGenLogoBtn!=='function'){toast('Mesin dialog belum siap, muat ulang halaman','error');return;}
  if(_vbGuardGenerating()){toast('Tunggu proses sebelumnya selesai dulu ya','error');return;}
  var jatah=dlCheckBeforeCall(1);
  if(!jatah.ok){toast(jatah.message,'error');return;}
  var layar=null,ok=false;
  P10AI.sibuk=true;VAI._isGenerating=true;VAI._lastGenTime=Date.now();
  try{
    layar=startGenLogoBtn(tombol,'Menulis dialog...');
    if(typeof _vbStartUsageSession==='function')_vbStartUsageSession('Template Dialog — 1 produk',1);
    var suara=function(r){return r==='off'?'orang di balik kamera (remaja)':'karakter di foto (memegang tas)';};
    var sistem=P10_INSTRUKSI;
    var pesan='Produk: '+produk+'\nTarget penonton: '+target+(P10AI.unggul.trim()?'\nKeunggulan: '+P10AI.unggul.trim():'')
      +'\n'+[0,1,2,3,4,5].map(function(i){return 'Baris '+(i+1)+(i>3?' (opsional)':'')+' (di kedua prompt) diucapkan '+suara(p10Role(i));}).join('\n');
    pesan+='\n'+nadaAturan('karakter di foto','orang di balik kamera');
    var out=await _vbGenerateWithFallback(berfoto(pesan,P10AI.foto),undefined,undefined,sistem,false,2048);
    if(!out||!out.resp||!out.resp.ok)throw _vbAiError(out);
    var data=JSON.parse(out.rawText),t=data.candidates[0].content.parts.map(function(x){return x.text||'';}).join('');
    var j=JSON.parse(t.substring(t.indexOf('{'),t.lastIndexOf('}')+1));
    var K=[j.prompt1,j.prompt2].map(function(a){
      var L=(a||[]).slice(0,6).map(function(x){return String(x||'').replace(/\s+/g,' ').trim().slice(0,200);});
      if(L.length<4||L.some(function(x){return !x;}))throw new Error('Dialognya belum lengkap, coba lagi.');
      return L;
    });
    K=await duoRapikan(K,P10_MIN,P10_MAK,pesan);
    var L=[];K.forEach(function(k){for(var n=0;n<6;n++)L.push(k[n]||'');});
    P10.baris=L;P10.ai=L.slice();ok=true;dlIncrement(1); // jatah dipotong hanya kalau skripnya jadi
  }catch(e){
    console.error('[template] dialog p_10 gagal:',e);
    toast('Gagal membuat dialog: '+((e&&(e.toastMsg||e.message))||'coba lagi'),'error');
  }finally{
    stopGenLogoBtn(tombol,layar,ok?'ok':'err');
    P10AI.sibuk=false;VAI._isGenerating=false;
  }
  if(ok){gambarSkripP10();tulisUlangP10();var hasilAI=$page('[data-p10-isi]');if(hasilAI&&halusBisa())halusMuncul(hasilAI);}
}
function fotoNamaP10(){
  var a=P10AI.foto;
  return '<div class="pb-tp-sf-f"><span class="pb-tp-lbl">Nama produk <small>· foto wajib</small></span><div class="pb-tp-prow"><div class="pb-tp-fp'+(a?' ada':'')+'"><label class="pb-tp-up-pilih" title="Foto produk">'
    +(a?'<img class="pb-tp-up-img" alt="Foto produk" src="data:'+a.mime+';base64,'+a.base64+'">':'')+IKON_FOTO
    +'<input type="file" accept="image/*" data-file="fotop10" aria-label="Foto produk"></label></div>'
    +'<input class="inp pb-tp-in" type="text" data-p10in="produk" maxlength="80" aria-label="Nama produk" value="'+esc(P10AI.produk)+'" placeholder="Contoh: tas selempang wanita"></div></div>';
}
function isiSkripP10(){
  var ai=P10AI.cara==='ai';
  var h='<div class="pb-tp-sf-f"><span class="pb-tp-lbl">Cara isi dialog</span><div class="pb-tp-grid pb-tp-g2" role="group" aria-label="Cara isi dialog">'
    +CARA.map(function(o){return '<button type="button" class="pb-tp-pil" data-p10c="'+o[0]+'" aria-pressed="'+(P10AI.cara===o[0]?'true':'false')+'"><span>'+o[1]+'</span><small>'+o[2]+'</small></button>';}).join('')
    +'</div></div>';
  h+='<div class="pb-tp-sf-f"><span class="pb-tp-lbl">Bicara duluan</span><div class="pb-tp-grid pb-tp-g2" role="group" aria-label="Siapa bicara duluan">'
    +[['off','Luar layar'],['on','Karakter utama']].map(function(o){return '<button type="button" class="pb-tp-pil" data-p10m="'+o[0]+'" aria-pressed="'+(P10.mulai===o[0]?'true':'false')+'"><span>'+o[1]+'</span></button>';}).join('')
    +'</div></div>';
  if(ai){
    var f=function(k,label,ph,maks){return '<label class="pb-tp-sf-f"><span class="pb-tp-lbl">'+label+'</span><input class="inp pb-tp-in" type="text" data-p10in="'+k+'" maxlength="'+maks+'" value="'+esc(P10AI[k])+'" placeholder="'+ph+'"></label>';};
    h+=fotoNamaP10()
      +f('target','Target penonton','Contoh: ibu muda yang suka belanja online',120)
      +'<div class="pb-tp-grid pb-tp-g2">'+TARGET.map(function(o){return '<button type="button" class="pb-tp-pil" data-p10t="'+o[0]+'" aria-pressed="'+(P10AI.target===o[0]?'true':'false')+'"><span>'+o[1]+'</span></button>';}).join('')+'</div>'
      +f('unggul','Keunggulan produk <small>· boleh dikosongkan</small>','Contoh: muat banyak, talinya bisa diatur',300)
      +'<div class="pb-tp-sf-f"><button type="button" class="btn" data-p10buat style="width:100%">'+(p10Kosong()?'Buat dialog':'Buat dialog baru')+'</button></div>';
    if(p10Kosong()&&!P10.baris.some(function(x){return x.trim();}))return h;
  }
  h+=[0,1].map(function(d){
    return '<div class="pb-tp-sf-f"><span class="pb-tp-lbl">Prompt '+(d+1)+' · 8 detik <small data-p10hit="'+d+'">'+esc(p10Teks(d))+'</small></span></div>'
      +cvHTML('p'+d);
  }).join('');
  return h;
}
function p10Teks(d){var n=p10Hitung(d);return n+'/'+P10_MAK+' kata'+(n>P10_MAK?' · kepanjangan':(n===P10_MAK?' · penuh':''));}
function langkahP10(){
  var dialog='<div data-p10-isi>'+isiSkripP10()+'</div>';
  var suara='<div class="pb-tp-sf-f"><span class="pb-tp-lbl">Karakter di foto</span>'+pilSuaraP10('data-p10g',P10.gender,'Suara karakter di foto')+'</div>'
    +'<div class="pb-tp-sf-f"><span class="pb-tp-lbl">Suara luar layar <small>· remaja usia 15 tahun</small></span>'+pilSuaraP10('data-p10o',P10.off,'Suara luar layar')+'</div>'
    +pilRk('nada','Nada karakter di foto')+pilRk('nada2','Nada suara luar layar')
    +'<p class="pb-tp-sf-ket" data-p10-ketsuara>'+esc(ketSuaraP10())+'</p>';
  return langkahSelfie(1,'Dialog',p10Ringkas(),dialog)+langkahSelfie(2,'Suara',ringkasSuaraP10(),suara);
}
// dialog p_10 diubah: tulis ulang prompt tanpa menggambar ulang layar (supaya kolom yang sedang diketik tidak hilang fokus)
function tulisUlangP10(){
  S.sudah[0]=S.sudah[1]=false;
  segarRingkasSelfie();segarHasil();
}
function ubahBarisP10(i,v,el){
  if(!(i>=0&&i<12))return;
  var baru=String(v||'').replace(/\s+/g,' ').slice(0,200),d=Math.floor(i/6);
  var sisa=Math.max(0,P10_MAK-(p10Hitung(d)-p10Kata(P10.baris[i])));
  var lama=P10.baris[i];
  if(p10Kata(baru)>sisa&&p10Kata(baru)>p10Kata(lama)){ // hanya tambahan kata yang ditolak; menghapus selalu boleh
    if(lama.trim()){ // sudah ada isi: kembalikan seperti sebelumnya, kata lain tidak ikut terpotong
      var pos=el?Math.max(0,el.selectionStart-(String(v).length-lama.length)):0;
      baru=lama;if(el){el.value=lama;el.setSelectionRange(pos,pos);}
    }else{ // tempel ke kolom kosong: ambil sebanyak sisa kata
      var w=baru.trim().split(' ');while(w.length&&p10Kata(w.join(' '))>sisa)w.pop();
      baru=w.join(' ');if(el)el.value=baru;
    }
    toast('Prompt '+(d+1)+' sudah '+P10_MAK+' kata','error');
  }
  P10.baris[i]=baru;
  tulisUlangP10();
}
function segarTombolP10(){
  [].forEach.call(document.querySelectorAll('[data-p10m]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-p10m')===P10.mulai?'true':'false');});
  [].forEach.call(document.querySelectorAll('[data-p10nama]'),function(e){var i=+e.getAttribute('data-p10nama');e.textContent=(i%6+1)+'. '+p10Nama(i)+(i%6>3?' (opsional)':'');var ta=document.querySelector('[data-p10="'+i+'"]');if(ta)ta.setAttribute('aria-label','Dialog '+(i+1)+', '+p10Nama(i));});
  gambarSkripP10();
  [].forEach.call(document.querySelectorAll('[data-p10g]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-p10g')===P10.gender?'true':'false');});
  [].forEach.call(document.querySelectorAll('[data-p10o]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-p10o')===P10.off?'true':'false');});
}
// suara karakter di foto diganti: suara luar layar ikut kebalikannya, KECUALI user sudah memilihnya sendiri
function ubahSuaraP10(g){
  if(g!=='male'&&g!=='female')return;
  P10.gender=g;
  if(P10.offAuto)P10.off=(g==='male'?'female':'male');
  segarTombolP10();
  tulisUlangP10();
}
// siapa bicara duluan diganti: label dialog dan urutan penutur di prompt ikut berubah
function ubahMulaiP10(v){
  if(v!=='on'&&v!=='off')return;
  P10.mulai=v;
  gambarSkripP10();
  segarTombolP10();
  tulisUlangP10();
}
// suara luar layar dipilih user (laki-laki atau perempuan): tidak ikut berubah lagi saat karakter di foto diganti
function ubahOffP10(g){
  if(g!=='male'&&g!=='female')return;
  P10.off=g;P10.offAuto=false;
  segarTombolP10();
  tulisUlangP10();
}
// langkah Arahan + Lokasi (Asset p_7 & p_8)
function ringkasArahan(){var a=rapikanIsian(S.arahan);return a||'Kosong';}
// kolom dikosongkan = kembali ke lokasi bawaan template
function lokasiVid(){return rapikanIsian(S.lokTeks)||T().lokasiAwal;}
function ringkasLokasiVid(){return pakaiFotoLok()?'Dari foto lokasi':lokasiVid();}
function langkahVidOutfit(hook,durasi){
  var arahan='<label class="pb-tp-sf-f"><span class="pb-tp-lbl">Arahan tambahan</span>'
    +'<input class="inp pb-tp-in" type="text" data-arahan autocomplete="off" maxlength="200" value="'+esc(S.arahan)+'" placeholder="Contoh: memakai jilbab"></label>';
  var foto=pakaiFotoLok();
  var tombol='<button type="button" class="pb-tp-pil pb-tp-pil-sendiri" data-fotolok aria-pressed="'+foto+'">Tambahkan foto lokasi</button>';
  var lokasi=foto?tombol+'<small class="pb-tp-lbl">'+(T().key==='asset_p19'?'Foto 1 & 2 karakter, foto 3 & 4 outfit, foto 5 lokasi.':T().key==='asset_p17'?'Foto 1 outfit, foto 2 lokasi.':T().key==='asset_p16'||T().key==='asset_p20'||T().key==='asset_p21'||T().key==='asset_p22'||T().key==='asset_p23'?'Foto 1 karakter, foto 2 outfit, foto 3 lokasi.':T().bahan.length>1?'Foto 1 karakter, foto 2 lokasi, foto 3 outfit.':'Foto 1 lokasi, foto 2 outfit.')+' Ketuk lagi untuk batal.</small>'
    :tombol+'<label class="pb-tp-sf-f"><span class="pb-tp-lbl">Atau tulis lokasinya</span>'
    +'<textarea class="inp pb-tp-ta pb-tp-ta-pendek" rows="3" data-vlokteks maxlength="'+Math.max(200,T().lokasiAwal.length+100)+'" placeholder="'+esc(T().lokasiAwal)+'">'+esc(lokasiVid())+'</textarea></label>';
  return (T().durasiSelfie?langkahSelfie(4,'Durasi',(+S.dur||10)+' detik',durasi):'')+langkahSelfie(1,'Teks hook',ringkasHook(),hook)+langkahSelfie(2,'Arahan',ringkasArahan(),arahan)+(T().tanpaLokasi?'':langkahSelfie(3,'Lokasi',ringkasLokasiVid(),lokasi));
}
// isian arahan / lokasi berubah: tulis ulang prompt tanpa menggambar ulang layar
function tulisUlangVid(){
  var k=S.hasil[0];
  if(k){k.text=promptSelfie(String(k.ucapan||'').trim());S.sudah[0]=false;}
  var pre=$page('.pb-tp-sf-pr .pb-tp-pre');if(pre&&k)pre.textContent=k.text;
  segarRingkasSelfie();segarHasil();
}
function tampilSelfie(refs){
  var mak=+S.dur||10,it=S.items[0],ph=infoSkrip('hook').ph;
  /* p_4 (permintaan user, 12 Des 2026): bisa punya beberapa pilihan Panjang video (lihat durasiSelfie di template);
     p_5–p_7 tanpa durasiSelfie tetap satu tombol seperti semula. */
  var opsiDur=T().durasiSelfie||[[String(mak),mak+' detik']];
  var durasi='<div class="pb-tp-grid pb-tp-g'+opsiDur.length+'" role="group" aria-label="Panjang video">'
    +opsiDur.map(function(o){return '<button type="button" class="pb-tp-pil" data-set="dur" data-v="'+o[0]+'" aria-pressed="'+(+o[0]===mak?'true':'false')+'"><span>'+o[1]+'</span><small>1 klip</small></button>';}).join('')
    +'</div>'
    +'<p class="pb-tp-sf-ket">Prompt ini dibuat khusus untuk video '+mak+' detik.</p>';
  var hook='<label class="pb-tp-sf-f"><span class="pb-tp-lbl">Tulisan di layar</span>'
    +'<textarea class="inp pb-tp-ta pb-tp-ta-pendek" rows="2" data-wz="0" aria-label="Teks hook" placeholder="'+esc(ph)+'">'+esc(it?it.hook:'')+'</textarea></label>'
    +'<label class="pb-tp-sf-f"><span class="pb-tp-lbl">Durasi tampil</span><span class="pb-tp-hd">'
    +'<input class="inp pb-tp-in pb-tp-hd-in" type="number" inputmode="numeric" min="1" max="'+mak+'" step="1" value="'+durHook()+'" data-hookdur aria-label="Durasi teks hook tampil, dalam detik">'
    +'<span class="pb-tp-hd-sat">detik</span></span></label>'
    +'<p class="pb-tp-sf-ket" data-hd-ket>'+esc(ketHookDur())+'</p>';
  var outfit='';
  if(T().outfit){
    outfit=langkahSelfie(3,'Jenis outfit',ringkasOutfit(),
      '<label class="pb-tp-sf-f"><span class="pb-tp-lbl">Jenis outfit <b>(wajib diisi)</b></span>'
      +'<input class="inp pb-tp-in" type="text" data-outfit autocomplete="off" maxlength="40" value="'+esc(S.outfit)+'" aria-label="Jenis outfit" placeholder="Contoh: gamis, abaya, tunik"></label>'
      +'<p class="pb-tp-sf-ket">Jenis outfit ini masuk ke prompt, jadi isi sesuai baju di foto.</p>');
  }
  var langkah=T().vidOutfit?langkahVidOutfit(hook,durasi):T().dua?langkahP10():langkahSelfie(1,'Durasi',mak+' detik',durasi)+langkahSelfie(2,'Teks hook',ringkasHook(),hook); // p_10: langkah Dialog + Suara (percakapan 2 suara)
  // p_4–p_10 (Frame): langkah Arahan. p_7 & p_8 Asset sudah punya di langkahVidOutfit
  if(!T().vidOutfit)langkah+=langkahSelfie(4,'Arahan',ringkasArahan(),
    '<label class="pb-tp-sf-f"><span class="pb-tp-lbl">Arahan tambahan</span>'
    +'<input class="inp pb-tp-in" type="text" data-arahan autocomplete="off" maxlength="200" value="'+esc(S.arahan)+'" placeholder="Contoh: memakai jilbab"></label>');
  return outfit+langkah+(T().dua?[0,1]:[0]).map(function(n){return '<article class="pb-tp-out pb-tp-wz pb-tp-sf-pr" data-i="'+n+'"'+(S.lihat?'':' hidden')+'>'
    +(T().dua?'<div class="pb-tp-rk-head"><div class="pb-tp-rk-judul"><b>Prompt '+(n+1)+'</b></div></div>':'')
    /* 30 Des 2026 (permintaan user): foto referensi di dalam kartu prompt, ikon salin di kanan atas kartu */
    +'<div class="pb-tp-sf-atas"><div class="pb-tp-sf-ref'+(refs.length>1?' banyak':'')+'">'+refs.map(function(f,i){
      return '<figure>'+ikonRef(f.ket)+'<figcaption><b>'+(refs.length>1?(i+1)+'. ':'')+esc(ketRef(f.ket))+'</b><small>'+(refs.length>1?(f.opsional?'opsional':''):'Foto referensi · '+(T().dua?8:mak)+' detik')+'</small></figcaption></figure>';
    }).join('')+'</div><button type="button" class="pb-tp-salin pb-tp-rk-salin" data-salin="'+n+'" aria-label="Salin prompt">'+IKON_SALIN+'</button></div>'
    +'<pre class="pb-tp-pre pb-tp-wz-json"></pre></article>';}).join('');
}
// ringkasan di judul langkah dan keterangan angka ikut isian terbaru (tanpa menggambar ulang layar, supaya kolom yang sedang diketik tidak hilang fokus)
function segarPraP10(){
  var pg=$page();if(!pg)return;
  [].forEach.call(pg.querySelectorAll('.pb-tp-sf-pr'),function(a){var n=+a.getAttribute('data-i'),pre=a.querySelector('.pb-tp-pre');if(pre&&S.hasil[n])pre.textContent=S.hasil[n].text;});
}
function segarRingkasSelfie(){
  var pg=$page();if(!pg||!T().selfie)return;
  var sa=!T().vidOutfit&&pg.querySelector('[data-sek="4"] .pbi-sub');if(sa)sa.textContent=ringkasArahan();
  if(T().dua){ // p_10: ringkasan langkah Dialog dan Suara
    var d1=pg.querySelector('[data-sek="1"] .pbi-sub');if(d1){d1.textContent=p10Ringkas();d1.classList.toggle('pb-tp-wajib',p10Kosong());}
    var d2=pg.querySelector('[data-sek="2"] .pbi-sub');if(d2)d2.textContent=ringkasSuaraP10();
    var ks=pg.querySelector('[data-p10-ketsuara]');if(ks)ks.textContent=ketSuaraP10();
    [0,1].forEach(function(d){var h=pg.querySelector('[data-p10hit="'+d+'"]');if(h)h.textContent=p10Teks(d);});
    segarPraP10();
    return;
  }
  if(T().vidOutfit){
    [ringkasHook(),ringkasArahan(),ringkasLokasiVid()].forEach(function(x,i){var e=pg.querySelector('[data-sek="'+(i+1)+'"] .pbi-sub');if(e)e.textContent=x;});
    var kd=pg.querySelector('[data-hd-ket]');if(kd)kd.textContent=ketHookDur();
    return;
  }
  var sh=pg.querySelector('[data-sek="2"] .pbi-sub');if(sh)sh.textContent=ringkasHook();
  var kt=pg.querySelector('[data-hd-ket]');if(kt)kt.textContent=ketHookDur();
  var so=pg.querySelector('[data-sek="3"] .pbi-sub');if(so){so.textContent=ringkasOutfit();so.classList.toggle('pb-tp-wajib',outfitKosong());}
  var kp=T().outfit&&pg.querySelector('[data-sek="3"]');
  if(kp){
    var k0=outfitKosong(),d=kp.querySelector('.pbi-dot'),v=kp.querySelector('.pbi-nilai');
    d.className='pbi-dot'+(k0?'':' ok');d.textContent=k0?'':'\u2713';
    v.className='pbi-nilai '+(k0?'need':'ok');v.textContent=k0?'Perlu diisi':'Boleh diedit';
  }
}
// angka Durasi tampil diubah: akhir=false saat mengetik (hanya angka sah yang dipakai), akhir=true saat kolom ditinggalkan (isi kolom dirapikan)
function ubahDurHook(el,akhir){
  var mak=+S.dur||10,n=parseInt(el.value,10);
  if(n>mak){n=mak;el.value=String(n);} // lebih dari panjang video: langsung dibatasi
  if(n>=1)S.hookDur=n;
  if(akhir)el.value=String(durHook()); // kosong / 0 / minus: kembali ke angka sah terakhir
  var k=S.hasil[0];if(!k)return;
  k.waktu='detik 0–'+durHook();
  k.text=promptSelfie(String(k.ucapan||'').trim());S.sudah[0]=false;
  var pre=$page('.pb-tp-sf-pr .pb-tp-pre');if(pre)pre.textContent=k.text;
  segarRingkasSelfie();segarHasil();
}
// Jenis outfit (p_8) diketik: tulis ulang prompt tanpa menggambar ulang layar (supaya kolom yang sedang diketik tidak hilang fokus)
function ubahOutfit(v){
  S.outfit=String(v||'').replace(/\s+/g,' ').slice(0,40);
  var k=S.hasil[0];
  if(k){k.text=promptSelfie(String(k.ucapan||'').trim());S.sudah[0]=false;}
  var pre=$page('.pb-tp-sf-pr .pb-tp-pre');if(pre&&k)pre.textContent=k.text;
  segarRingkasSelfie();segarHasil();
}
// prompt p_8 belum boleh disalin sebelum Jenis outfit terisi: buka langkahnya dan arahkan ke kolomnya
function tolakOutfitKosong(){
  if(T()&&T().dua&&!p10Kosong()&&p10Lebih()){toast('Maksimal '+P10_MAK+' kata per prompt, pendekkan dulu ya','error');if(LEMBAR){LEMBAR.buka=1;segarCek();}return true;}
  if(T()&&T().dua&&p10Kosong()){ // p_10: dialog 1-4 tiap prompt wajib terisi
    toast(P10AI.cara==='ai'?'Buat dialognya dulu ya':'Isi minimal 2 baris di tiap prompt dulu ya','error');
    if(LEMBAR){LEMBAR.buka=1;segarCek();}
    var di=$page('[data-cvc]')||$page('[data-p10in]');if(di)try{di.focus();}catch(e){}
    return true;
  }
  if(!outfitKosong())return false;
  toast('Isi jenis outfit dulu ya, misalnya gamis','error');
  if(LEMBAR){LEMBAR.buka=3;segarCek();}
  var i=$page('[data-outfit]');if(i)try{i.focus();}catch(e){}
  return true;
}
/* 23 Des 2026 (permintaan user): ikon referensi di layar hasil (pengganti foto). Kunci = keterangan bahan (b.ket). */
function ikonRef(ket){
  var F=' fill="currentColor" fill-opacity=".18"';
  var orang='<circle cx="16" cy="10.5" r="5"'+F+'/><path d="M6.5 27c0-5.5 4.2-9 9.5-9s9.5 3.5 9.5 9"'+F+'/>';
  var samping='<circle cx="12" cy="10" r="4.5"'+F+'/><path d="M3.5 26c0-5 3.8-8.5 8.5-8.5 2.3 0 4.3.8 5.8 2.2"/>';
  var I={
    'Karakter utama':orang,
    'Karakter Sheet':'<rect x="3" y="5" width="26" height="22" rx="4"/><circle cx="9.5" cy="12" r="2.3"'+F+'/><circle cx="16" cy="12" r="2.3"'+F+'/><circle cx="22.500" cy="12" r="2.3"'+F+'/><path d="M6.500 22v-2.500a3 3 0 0 1 6 0V22M13 22v-2.500a3 3 0 0 1 6 0V22M19.500 22v-2.500a3 3 0 0 1 6 0V22"/>',
    'Karakter yang bicara':samping+'<path d="M20.500 8.500a5 5 0 0 1 0 7M24 5.500a9.500 9.500 0 0 1 0 13"/>',
    'Karakter + produk':samping+'<path d="M19 18.500h9.500l1.300 8.200a1.500 1.500 0 0 1-1.500 1.800h-9.100a1.500 1.500 0 0 1-1.500-1.8z"'+F+'/><path d="M21 21v-4.300a2.750 2.750 0 0 1 5.500 0V21"/>',
    'Karakter + outfit':samping+'<path d="M20.500 17.500 16.500 20l1.500 3.200 2-.9V29h8v-6.7l2 .9L31.500 20l-4-2.500c-1 2-6 2-7 0z"'+F+'/>',
    'Produk':'<path d="M7 11.500h18l1.500 14a2.500 2.500 0 0 1-2.500 2.800H8a2.500 2.500 0 0 1-2.500-2.800z"'+F+'/><path d="M11.500 15V9a4.500 4.500 0 0 1 9 0v6"/>',
    'Lokasi':'<path d="M16 25s-8.500-7.200-8.500-13.500a8.500 8.500 0 0 1 17 0C24.500 17.800 16 25 16 25z"'+F+'/><circle cx="16" cy="11.500" r="3"/><path d="M9 26.500c1.500 1.500 4 2.300 7 2.300s5.500-.800 7-2.300"/>',
    'Outfit':'<path d="M16 9V8a2.500 2.500 0 1 0-2.500-2.500M16 9l-5 3.500h10z"/><path d="M11 12.500 13 18l-6 10h18l-6-10 2-5.500"'+F+'/><path d="M13 18h6"/>'
  };
  I['Karakter pemakai produk']=I['Karakter + produk'];
  I['Karakter pertama']=I['Karakter kedua']=orang; // Duet
  I['Outfit karakter 1']=I['Outfit karakter 2']=I['Outfit'];
  return '<span class="pb-tp-ref-ikon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+(I[ket]||I['Produk'])+'</svg></span>';
}
/* 2 Jan 2027: ikon panah ulang + tulisan "Mulai lagi" (ikon berkas-plus lama banyak tidak dipahami user) */
var IKON_BARU='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/></svg><span>Mulai lagi</span>';
/* 1 Jan 2027 (permintaan user): "Buat baru" di semua layar hasil = kosongkan isian & prompt template ini, mulai dari awal.
   Kalau ada skrip buatan AI, user diperingatkan dulu. Menggantikan ikon bulat "Buat dialog baru". */
function buatBaru(){
  if(SIBUK)return;
  var duo=!!T().dua;
  var adaAI=S.dariAI||S.items.some(function(it){return !!it.ai;})
    ||(duo&&(!!P10.ai||(P10AI.cara==='ai'&&P10.baris.some(function(x){return x.trim();}))));
  function mulai(){
    var key=S.tpl;
    try{localStorage.removeItem('pb_tpl_hasil_'+key);}catch(e){}
    delete SIMPAN[key];
    if(duo){
      P10.baris=['','','','','','','','','','','',''];P10.manual=P10.baris.slice();P10.ai=null;
      P10.gender='female';P10.off='male';P10.offAuto=true;P10.mulai='off';
      P10AI.cara='ai';P10AI.foto=null;P10AI.produk=P10AI.target=P10AI.unggul='';
    }
    S=isianUntuk(key);
    if(LEMBAR||T().rumah)bukaLembar();else ke('form');
  }
  if(adaAI&&typeof showConfirm==='function')showConfirm('Prompt dan skrip AI yang sudah dibuat akan dihapus.',mulai,null,'Ya, mulai lagi');
  else mulai();
}
// keterangan di bawah ikon referensi (23 Des 2026, permintaan user): "Foto karakter", "Foto produk", dst.
function ketRef(ket){
  if(ket==='Karakter utama')return 'Foto karakter';
  if(ket==='Foto referensi')return 'Foto produk'; // Produk Editorial
  return 'Foto '+ket.toLowerCase();
}
function tampilHasil(){
  var t=T(),banyak=S.items.length>1,pi=-1;
  /* 23 Des 2026 (permintaan user): petunjuk teks diganti foto referensi tiap template + keterangan dalam kurung.
     Label kuning kanan atas = durasi per prompt (8 detik; Mirror Selfie yang dipilih 10 detik tertulis 10).
     Dari foto opsional hanya yang pertama ditampilkan, ditandai "opsional". */
  var refs=bahanWajib(t).concat((t.bahan||[]).filter(function(b){return b.opsional;}).slice(0,1));
  if(pakaiFotoLok())refs.splice(noFotoLok()-1,0,{ket:'Lokasi'});
  var h='<div class="pb-tp-petunjuk pb-tp-ref">'
    +'<span class="pb-tp-ref-durasi">Tiap prompt durasinya adalah '+(t.selfie?(+S.dur||10):8)+' detik</span>'
    +'<p>Foto referensi sesuaikan dengan urutan di bawah</p>'
    +'<div class="pb-tp-ref-deret">'+refs.map(function(b){
      return '<figure'+(b.opsional?' class="pb-tp-ref-ops"':'')+'>'+ikonRef(b.ket)
        +'<figcaption>('+esc(ketRef(b.ket))+(b.opsional?', opsional':'')+')</figcaption></figure>';
    }).join('')+'</div></div>';
  if(t.selfie)return h+tampilSelfie(refs)+KOTAK_GALAT; // p_4–p_7: layar tunggal (langkah tertutup + prompt terlihat)
  if(frame())h=''; // tampilan A: foto referensi pindah ke tiap kartu
  h+=S.hasil.map(function(k,i){
    var kepala='';
    if(k.pi!==pi){pi=k.pi;kepala=blokKepalaProduk(pi,banyak);}
    if(frame()){
      // Tampilan A (30 Des 2026): 8 + 8 = 16, foto referensi di tiap kartu, tombol "Salin prompt"
      var grup=[];S.hasil.forEach(function(x,j){if(x.pi===k.pi)grup.push(j);});
      var ke=grup.indexOf(i),no=ke+1,atas='';
      if(ke>0)atas='<div class="pb-tp-join" aria-hidden="true"><i>+</i></div>';
      var urut='<p class="pb-tp-urut-judul">Foto referensi</p><ol class="pb-tp-urut">'+refs.map(function(b,r){
        var nama=b.ket==='Karakter utama'?'Karakter':(b.ket==='Foto referensi'?'Produk':b.ket);
        return '<li'+(b.opsional?' class="pb-tp-urut-ops"':'')+'>'+(r?'<svg class="pb-tp-urut-ke" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>':'')
          +'<b>'+(r+1)+'</b>'+ikonRef(b.ket)+'<span class="pb-tp-urut-nama">'+esc(nama)+'</span>'+(b.opsional?'<small>opsional</small>':'')+'</li>';
      }).join('')+'</ol>';
      return kepala+atas+'<article class="pb-tp-out pb-tp-wz pb-tp-a'+(ke===grup.length-1?' pb-tp-a-akhir':'')+'" data-i="'+i+'">'
        +'<div class="pb-tp-rk-head"><div class="pb-tp-rk-judul"><b>Prompt '+no+'</b>'+(t.duo?'':'<small>detik '+(ke*8)+'–'+(no*8)+'</small>')+'</div>'
        +'<button type="button" class="pb-tp-salin pb-tp-rk-salin" data-salin="'+i+'" aria-label="Salin prompt '+no+'">'+IKON_SALIN+'<span>Salin prompt</span></button></div>'
        +(t.duo&&ke>0?'':urut)
        +'<textarea class="pb-tp-wz-ta" rows="1" data-wz="'+i+'" aria-label="Dialog prompt '+no+'"'+(t.duo?' hidden':'')+'></textarea>'+(t.duo?'<div class="pb-ob-chat"></div>':'')
        +'<div class="pb-tp-a-bawah"><button type="button" class="pb-tp-rk-lihat" data-lihat aria-expanded="false">'+IKON_PANAH+'<span>Lihat prompt</span></button><span class="pb-tp-wz-wc"></span></div>'
        +'<pre class="pb-tp-pre pb-tp-wz-json" hidden></pre></article>';
    }
    return kepala+'<article class="pb-tp-out" data-i="'+i+'">'
      +'<div class="pb-tp-out-atas"><span class="pb-tp-no">'+(i+1)+'</span><h3>'+esc(k.judul)+'<small>'+esc(k.waktu)+'</small></h3></div>'
      +'<p class="pb-tp-ucap"></p>'
      +'<button type="button" class="btn pb-tp-salin" data-salin="'+i+'"></button>'
      +'<details class="pb-tp-isiprompt"><summary>Lihat isi prompt</summary><pre class="pb-tp-pre"></pre></details></article>';
  }).join('');
  h+=KOTAK_GALAT;
  /* 7 Des 2026: di dalam lembar, "Salin semua" dan "Ubah isian" ada di bar bawah lembar (lihat bukaLembar); di sini tinggal alat skrip AI */
  var aksi='';
  if(!LEMBAR)aksi+='<button type="button" class="btn ghost" data-aksi="ubah">Ubah isian</button>';
  /* 23 Des 2026 (permintaan user): "Edit skrip" dibuang (skrip diedit langsung di kolomnya), "Buat skrip baru" jadi ikon di sebelah "Ubah isian". */
  if(!LEMBAR)aksi+='<button type="button" class="btn ghost pb-tp-baru" data-aksi="baru" aria-label="Mulai lagi" title="Mulai lagi">'+IKON_BARU+'</button>';
  if(aksi)h+='<div class="pb-tp-aksi">'+aksi+'</div>';
  return h;
}

/* ───────── perbarui isian tanpa menggambar ulang ───────── */
function segarFoto(pg){
  [].forEach.call(pg.querySelectorAll('.pb-tp-up'),function(w){
    var it=S.items[+w.getAttribute('data-i')];if(!it)return;
    var img=w.querySelector('.pb-tp-up-img'),src=it.foto?'data:'+it.foto.mime+';base64,'+it.foto.base64:'';
    img.hidden=!src;
    if(src&&img.getAttribute('src')!==src)img.src=src;
    w.classList.toggle('ada',!!src);
    if(src||!skripAI())w.classList.remove('pb-tp-salah');
    w.querySelector('.pb-tp-up-hapus').hidden=!src;
  });
}
function segarIsian(){
  if(!S.nada)S.nada='santai';
  if(!S.nada2)S.nada2='santai';
  var pg=$page();if(!pg||pg.getAttribute('data-view')!=='form')return;
  halusSiap();
  var banyak=S.items.length>1;
  [].forEach.call(pg.querySelectorAll('.pb-tp-pil'),function(b){
    var g=b.getAttribute('data-set'),v=b.getAttribute('data-v'),on;
    if(S.sendiri.hasOwnProperty(g))on=S.sendiri[g]?v===SENDIRI:S[g]===v;
    else on=String(S[g])===v;
    b.setAttribute('aria-pressed',on?'true':'false');
  });
  Object.keys(S.sendiri).forEach(function(k){var i=pg.querySelector('input[data-f="'+k+'"]');if(i)i.hidden=k!=='target'&&!S.sendiri[k];});
  segarBulat(pg);
  segarEfek(pg);
  // template dengan pilihan skrip: kolom mengikuti pilihan "Isi sendiri / Dibantu AI"
  var am=pg.querySelector('[data-area="manual"]'),aa=pg.querySelector('[data-area="ai"]');
  if(am)am.hidden=!skripManual();
  if(aa)aa.hidden=!skripAI();
  segarFoto(pg);
  // kolom skrip mengikuti durasi (16 detik: kolom Cerita disembunyikan, isinya tetap tersimpan)
  [].forEach.call(pg.querySelectorAll('[data-skrip]'),function(b){
    var k=b.getAttribute('data-k'),it=S.items[+b.getAttribute('data-i')];if(!it)return;
    var i=infoSkrip(k),ta=b.querySelector('textarea'),w=b.querySelector('[data-kata]'),n=infoKata(it[k]);
    b.hidden=k==='story'&&S.dur===16;
    b.querySelector('[data-judul]').textContent=i.judul;
    b.querySelector('[data-waktu]').textContent=i.waktu;
    ta.placeholder=i.ph;
    w.textContent=n.teks;w.setAttribute('data-nada',n.nada);b.style.setProperty('--m',Math.min(100,p10Kata(it[k])/rentang().max*100)+'%');
  });
  // judul "Produk 1 · nama" per blok hanya kalau produknya lebih dari satu; keadaan "Lanjutan"
  [].forEach.call(pg.querySelectorAll('[data-item]'),function(w){
    var i=+w.getAttribute('data-item'),it=S.items[i],h=w.querySelector('[data-judul-item]');if(!it)return;
    if(h){
      var isi=banyak?'<span>'+esc(judulProduk(i))+'</span>':''; // 2 Jan 2027: step Dialog tanpa foto produk
      h.hidden=!isi;
      if(h.pbIsi!==isi){h.pbIsi=isi;h.innerHTML=isi;} // tidak digambar ulang tiap ketikan
    }
  });
  segarLanjutan(pg);
  [].forEach.call(pg.querySelectorAll('.pb-tp-salah'),function(b){if(!kosong(b.getAttribute('data-bid')))b.classList.remove('pb-tp-salah');});
  var wajib=daftarWajib(),sisa=wajib.filter(kosong),terisi=wajib.length-sisa.length;
  Object.keys(BAGIAN).forEach(function(no){
    var el=pg.querySelector('[data-no="'+no+'"]');if(!el)return;
    el.classList.toggle('pb-tp-beres',!BAGIAN[no].some(function(k){return sisa.some(function(s){return dasar(s)===k;});}));
  });
  pg.querySelector('.pb-tp-prog i').style.width=(wajib.length?Math.round(terisi/wajib.length*100):100)+'%';
  var s=pg.querySelector('.pb-tp-sisa'),sudahJadi=!sisa.length&&skripAI()&&adaSkripAI();
  s.querySelector('b').textContent=sisa.length?terisi+' dari '+wajib.length+' terisi':'Sudah lengkap';
  s.querySelector('small').textContent=sisa.length?'Berikutnya: '+namaWajib(sisa[0]):(!skripAI()?'Siap dibuat':(sudahJadi?'Dialognya sudah jadi':'Siap dibuat'));
  if(!SIBUK)pg.querySelector('.pb-tp-buat').textContent=labelTombol();
  var rk2=pg.querySelector('[data-ringkas]');if(rk2)rk2.textContent=labelDari(GAYA,S.pitch)+', aksen '+labelDari(AKSEN,S.accent);
}
/* Lipat per produk (1 Jan 2027, permintaan user): kalau produknya lebih dari satu, prompt tiap produk dibungkus satu baris yang bisa dibuka-tutup. */
function lipatProduk(pg){
  if(!S.items||S.items.length<2||T().selfie)return;
  if(!document.getElementById('pb-lipat-css')){var c=document.createElement('style');c.id='pb-lipat-css';
    c.textContent='.pb-lipat{margin:0 0 9px;border:1px solid rgba(255,255,255,.09);border-radius:18px;background:#14161b}.pb-lipat.buka{border-color:rgba(217,184,118,.45)}'
    +'.pb-lipat>button{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;background:none;border:0;color:#f2f4f7;font:inherit;text-align:left;cursor:pointer}'
    +'.pb-lipat>button img,.pb-lipat>button i{flex:none;width:42px;height:42px;border-radius:12px;object-fit:cover;display:grid;place-items:center;background:#262a32;font-style:normal}'
    +'.pb-lipat>button>span{flex:1;min-width:0}.pb-lipat b,.pb-lipat small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.pb-lipat small{font-size:12px;color:#8b93a1}'
    +'.pb-lipat em{font-style:normal;font-size:12px;color:#8b93a1;border:1px solid rgba(255,255,255,.12);border-radius:99px;padding:2px 9px}.pb-lipat em.beres{color:#34d399;border-color:rgba(52,211,153,.45)}'
    +'.pb-lipat>button svg{width:18px;height:18px;flex:none;fill:none;stroke:#8b93a1;stroke-width:2;transition:transform .2s}.pb-lipat.buka>button svg{transform:rotate(180deg)}'
    +'.pb-lipat-isi{padding:0 8px}.pb-lipat-isi[hidden]{display:none}.pb-lipat .pb-tp-prod-nama{display:none}.pb-lipat .pb-tp-prodh+.pb-tp-detik{margin-top:0}';
    document.head.appendChild(c);}
  if(S.lipat===undefined)S.lipat=0;
  [].forEach.call(pg.querySelectorAll('.pb-tp-kepala'),function(k){
    if(k.parentNode.classList.contains('pb-lipat-isi'))return;
    var pi=+k.getAttribute('data-kepala'),it=S.items[pi],box=document.createElement('section'),isi=document.createElement('div'),h=document.createElement('button');
    box.className='pb-lipat';box.setAttribute('data-lipat',pi);isi.className='pb-lipat-isi';h.type='button';
    k.parentNode.insertBefore(box,k);
    var x=k,n;do{n=x.nextElementSibling;isi.appendChild(x);x=n;}while(x&&(x.matches('.pb-tp-out,.pb-tp-join,.pb-tp-eq')));
    var jml=isi.querySelectorAll('.pb-tp-out').length;
    h.innerHTML=(fotoMini(it)||'<i>'+(pi+1)+'</i>')+'<span><b>'+esc(it.produk.trim()||'Produk '+(pi+1))+'</b><small>'+(T().duo?jml+' prompt':(jml*8)+' detik')+'</small></span><em></em>'+IKON_PANAH;
    h.onclick=function(e){e.stopPropagation();S.lipat=S.lipat===pi?-1:pi;aturLipat(pg);if(S.lipat===pi)box.scrollIntoView({block:'nearest'});};
    box.appendChild(h);box.appendChild(isi);
  });
  aturLipat(pg);
}
function aturLipat(pg){
  [].forEach.call(pg.querySelectorAll('.pb-lipat'),function(box){
    var buka=+box.getAttribute('data-lipat')===S.lipat,arts=box.querySelectorAll('.pb-tp-out'),ok=0,em=box.querySelector('em');
    [].forEach.call(arts,function(a){if(pernahSalin(+a.getAttribute('data-i')))ok++;});
    box.classList.toggle('buka',buka);box.firstChild.setAttribute('aria-expanded',buka);box.lastChild.hidden=!buka;
    em.className=ok===arts.length?'beres':'';em.textContent=ok===arts.length?'\u2713 Selesai':ok+'/'+arts.length;
    if(buka)[].forEach.call(box.querySelectorAll('.pb-tp-wz-ta'),pasTinggi);
  });
}
function segarHasil(){
  var pg=$page();if(!pg||pg.getAttribute('data-view')!=='hasil')return;
  lipatProduk(pg);
  var berikut=-1;for(var i=0;i<S.hasil.length;i++){if(!S.sudah[i]&&!pernahSalin(i)){berikut=i;break;}}
  [].forEach.call(pg.querySelectorAll('.pb-tp-out'),function(a){
    var n=+a.getAttribute('data-i'),b=a.querySelector('.pb-tp-salin'),ok=!!S.sudah[n];
    a.classList.toggle('pb-tp-sudah',ok);
    var no=a.querySelector('.pb-tp-no,.pb-tp-rk-no');
    if(no){var dulu=pernahSalin(n);no.classList.toggle('pb-tp-beres',dulu);no.title=dulu?'Sudah pernah disalin':'';}
    if(a.classList.contains('pb-tp-wz')){b.classList.toggle('pb-tp-next',!!T().selfie||n===berikut);
      if(a.classList.contains('pb-tp-a')){ // tombol: Tersalin 2 detik lalu kembali; tanda di angka 8 detik tetap
        var sd=!!pernahSalin(n),eq=pg.querySelector('[data-eqn="'+n+'"]');
        if(eq){eq.classList.toggle('pb-tp-eq-ok',sd);eq.textContent=(sd?'\u2713 ':'')+'8 detik';}
        b.innerHTML=ok?IKON_CEK+'<span>Tersalin</span>':IKON_SALIN+'<span>Salin prompt</span>';
        b.setAttribute('aria-label',ok?'Tersalin, salin lagi':'Salin prompt');return;
      }
      b.innerHTML=ok?IKON_CEK:IKON_SALIN;b.setAttribute('aria-label',ok?'Tersalin, salin lagi':'Salin');return;}
    b.classList.toggle('ghost',n!==berikut); // hanya tombol yang harus ditekan berikutnya yang disorot
    b.textContent=ok?'Tersalin, salin lagi':'Salin prompt '+(n+1);
  });
}

function gambar(){
  var pg=$page();if(!pg)return;
  halusSiap();
  var v=pg.getAttribute('data-view')||'galeri';
  var isi=pg.querySelector('.pb-tp-isi');if(!isi)return;
  var judul=pg.querySelector('.pb-tp-judul'),desk=pg.querySelector('.pb-tp-desk-atas');
  var p=pg.closest('.page'),rumah=DI==='video';if(p)p.setAttribute('data-pb-tp',v);
  pg.querySelector('.pb-tp-kembali').hidden=rumah&&v==='galeri';
  desk.hidden=v==='form'&&!!T().rumah; // isian template rumah: tanpa deskripsi
  judul.hidden=v==='form'&&!!T().rumah; // Start Frame & Produk Editorial: tanpa judul, sama seperti Frame
  judul.style.marginBottom=''; // reset: hanya galeri video rumah yang memberi jarak sendiri (di bawah)
  if(v==='galeri'&&rumah){desk.textContent='';desk.hidden=true;judul.hidden=true;isi.innerHTML=tampilPilihan();}
  else if(v==='galeri'){judul.textContent='Template video';desk.textContent='Pilih mode video. Tonton contohnya dulu.';isi.innerHTML=tampilGaleri();}
  else if(v==='form'){judul.textContent=T().nama;desk.textContent='Siapkan '+bahanWajib(T()).length+' foto, isi 3 bagian, lalu salin prompt-nya.';isi.innerHTML=tampilForm();segarIsian();}
  else{
    judul.textContent='Prompt siap dipakai';
    desk.textContent=S.hasil.length+' prompt untuk video '+S.dur+' detik.';
    isi.innerHTML=tampilHasil();
    [].forEach.call(isi.querySelectorAll('.pb-tp-out'),function(a){
      var k=S.hasil[+a.getAttribute('data-i')],u=a.querySelector('.pb-tp-ucap'),taw=a.querySelector('.pb-tp-wz-ta');
      if(u){u.textContent=k.ucapan;
        if(S.dariAI)u.classList.add('pb-tp-penuh'); // skrip dari AI belum pernah dibaca user: tampilkan utuh
      }
      if(taw){taw.value=k.ucapan;segarKataKartu(a,k);}
      a.querySelector('.pb-tp-pre').textContent=k.text;
    });
    segarHasil();
    S.items.forEach(function(it,i){segarPensilPanel(i);});
  }
  siapVideo();
}
// tambah/hapus produk: isian digambar ulang, posisi gulir tetap
function gambarForm(){
  var pg=$page();if(!pg||pg.getAttribute('data-view')!=='form')return;
  var isi=pg.querySelector('.pb-tp-isi');if(!isi)return;
  halusSiap();
  var y=posisiGulir();
  isi.innerHTML=tampilForm();segarIsian();siapVideo();
  segarCek(); // kartu dibuka lagi dulu: kalau tidak, isinya sesaat pendek dan posisi gulir lembar loncat ke atas
  gulirKe(y);
}
/* layar pilihan tab Video: tombol kembali ke wizard kalau tadi ada yang sedang dikerjakan di sana */
function wizardBerjalan(){
  var c=document.getElementById('v1');if(!c)return false;
  /* Fashion Editorial & POV Produk tidak menandai kartu 1 "selesai": setelah "Lanjut" daftar modenya dikunci */
  return c.classList.contains('done')||c.classList.contains('vb-fe-locked')||c.classList.contains('vb-ui-locked');
}
function tampilPintu(){
  return '<div class="pb-tp-pintu">'
    +(wizardBerjalan()?'<button type="button" data-aksi="ke-wizard">Lanjutkan yang tadi</button>':'')+'</div>';
}
/* draft wizard bisa baru dipulihkan SESUDAH layar pilihan digambar (app dibuka lagi): tombolnya ikut diperbarui */
function segarPintu(){
  var el=$page('.pb-tp-pintu');if(!el)return;
  if(!!el.querySelector('[data-aksi="ke-wizard"]')!==wizardBerjalan())el.outerHTML=tampilPintu();
}
function ke(v){
  var pg=$page();if(!pg)return;
  if(v==='hasil'&&!T().selfie){S.diHasil=true;S.pernah=true;awet();}
  halusSiap(); // catat tampilan lama sebelum diganti (isian <-> hasil)
  /* 7 Des 2026 (permintaan user): selama lembar terbuka, isian DAN hasil sama-sama tampil di dalam lembar. Tidak ada lompat ke halaman lain;
     hanya data-view halaman yang berganti, lalu bar bawah dan judul lembar menyesuaikan (modeLembar). */
  if(LEMBAR&&v==='form'&&T().selfie){tampilkanHasil(false);return;} // p_4–p_7 tidak punya halaman isian: layar tunggalnya ada di tampilan hasil
  if(LEMBAR&&v!=='galeri'){
    if(HALUS_POTRET&&!HALUS_POTRET.hantu&&v!==pg.getAttribute('data-view'))HALUS_POTRET.hantu=halusHantu(); // salin dulu tampilan lama untuk dipudarkan
    pg.setAttribute('data-view',v);gambar();modeLembar();return;
  }
  if(LEMBAR)tutupLembar();
  if(v==='form'&&T().rumah){bukaLembar();return;}
  pg.setAttribute('data-view',v);gambar();gulirKe(0);
}

/* ── video: baru dimuat & diputar saat terlihat; berhenti saat tidak terlihat (hemat baterai & data) ── */
var io=null;
function putar(v){var p=v.play();if(p&&p.catch)p.catch(function(){});}
function siapVideo(){
  var pg=$page();if(!pg)return;
  if(!io&&'IntersectionObserver' in window){
    io=new IntersectionObserver(function(es){es.forEach(function(e){
      var v=e.target;
      if(e.isIntersecting){
        if(!v.getAttribute('src')&&v.getAttribute('data-src'))v.src=v.getAttribute('data-src');
        putar(v);
      }else{try{v.pause();}catch(x){}}
    });},{threshold:.25});
  }
  if(io)io.disconnect();
  [].forEach.call(pg.querySelectorAll('video:not(.pb-tp-tile-vid)'),function(v){
    pasangTirai(v);
    if(io)io.observe(v);
    else{if(!v.getAttribute('src'))v.src=v.getAttribute('data-src');putar(v);}
  });
  segarTile();
}
/* Video di kotak kecil pilihan template. 13 Des 2026 (permintaan user): kotak yang terlihat di layar (ditambah sedikit di atas dan bawahnya) DIPUTAR,
   yang jauh dari layar dijeda (tetap di gambar terakhirnya). Paling banyak MAKS_TILE video kecil jalan bersamaan (yang paling dekat tengah layar),
   karena HP punya batas decoder dan baterai. Kotak terpilih (.on, tulisan "Sedang dipakai") tidak diputar karena sudah diputar di kartu besar.
   Tanpa IntersectionObserver / pengguna minta animasi dikurangi: kembali beku di gambar pertama. */
var MAKS_TILE=6,ioTile=null,DEKAT=[];
function kurangiGerak(){try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches);}catch(e){return false;}}
function aturTile(){
  var pg=$page();if(!pg)return;
  var tengah=(window.innerHeight||800)/2,list=[];
  DEKAT=DEKAT.filter(function(v){return v.isConnected;});
  DEKAT.forEach(function(v){
    var t=v.closest('.pb-tp-tile');if(t&&t.classList.contains('on'))return;
    var r=v.getBoundingClientRect();list.push({v:v,d:Math.abs(r.top+r.height/2-tengah)});
  });
  list.sort(function(a,b){return a.d-b.d;});
  var main=list.slice(0,POP?0:MAKS_TILE).map(function(x){return x.v;});
  [].forEach.call(pg.querySelectorAll('.pb-tp-tile-vid'),function(v){
    if(main.indexOf(v)>-1)putar(v);else{try{v.pause();}catch(e){}}
  });
}
function segarTile(){
  var pg=$page();if(!pg)return;
  var hidup=('IntersectionObserver' in window)&&!kurangiGerak();
  if(hidup&&!ioTile){
    ioTile=new IntersectionObserver(function(es){
      es.forEach(function(e){
        var i=DEKAT.indexOf(e.target);
        if(e.isIntersecting){if(i<0)DEKAT.push(e.target);}else if(i>-1)DEKAT.splice(i,1);
      });
      aturTile();
    },{rootMargin:'20% 0px',threshold:0});
  }
  if(ioTile){ioTile.disconnect();DEKAT=[];}
  [].forEach.call(pg.querySelectorAll('.pb-tp-tile-vid'),function(v){
    if(!v.getAttribute('src')){var u=v.getAttribute('data-src');if(u)v.src=u;}
    pasangTirai(v);
    if(hidup&&ioTile)ioTile.observe(v);
    else{try{v.pause();}catch(e){}}
  });
}
/* Kartu besar tampil sebagai popup melayang di atas galeri. Galeri TIDAK digambar ulang, jadi kotak lain
   tidak bergeser dan videonya tidak dimuat ulang (tidak berkedip). Tutup: tombol X, ketuk area gelap, atau Esc. */
var POP=null;
/* gambar yang sedang tampil di kotak kecil dipakai sebagai poster, supaya video besar tidak hitam dulu */
function posterDari(v){
  try{
    if(!v||v.readyState<2||!v.videoWidth)return '';
    var c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;
    c.getContext('2d').drawImage(v,0,0);
    return c.toDataURL('image/jpeg',.8);
  }catch(e){return '';}
}
function tombolEsc(e){
  if(e.key!=='Escape'||!POP)return;
  e.preventDefault();
  var z=document.getElementById('vb-foto-zoom-overlay');
  if(z)z.remove();else tutupPop(); // foto yang diperbesar ditutup dulu
}
/* tombol Kembali HP/browser menutup popup (polanya sama dengan foto-template.js): satu entri riwayat didorong saat
   popup dibuka, dan dilepas lagi kalau popup ditutup lewat cara lain. ABAIKAN = popstate buatan kita sendiri. */
var RIWAYAT=false,ABAIKAN=0;
function dorongRiwayat(){try{history.pushState({pbTpPop:1},'');RIWAYAT=true;}catch(e){RIWAYAT=false;}}
window.addEventListener('popstate',function(){
  if(ABAIKAN>0){ABAIKAN--;return;}
  if(!POP||!RIWAYAT)return;
  RIWAYAT=false;
  var z=document.getElementById('vb-foto-zoom-overlay');
  if(z){z.remove();dorongRiwayat();}else tutupPop();
});
/* p_11 & p_12 Frame: tombol "Siapkan foto" menggeser panel di kolom kanan popup. Isinya dua Prompt Foto (ChatGPT & Nano Banana);
   ketuk kartu = prompt disalin. Teks prompt diambil dari fitur/foto-template.js. */
var SIAP_FOTO={
  /* p_11: p_3 & p_4 kelompok Karakter+Outfit */
  frame_p11:{foto:['media/template-karakter-outfit-p3-foto1-kecil.jpg','media/template-karakter-outfit-p3-foto2-kecil.jpg'],ket:'2 foto: karakter + outfit',
    kartu:[['media/template-karakter-outfit-p3.jpg','ChatGPT'],['media/template-karakter-outfit-p4.jpg','Nano Banana']],prompt:'pbPromptKarakterOutfit',unggah:'foto karakter, lalu foto outfit'},
  /* p_12: p_1 & p_2 kelompok Outfit saja */
  frame_p12:{foto:['media/template-outfit-foto1-v2-kecil.jpg'],ket:'Cukup 1 foto outfit',
    kartu:[['media/template-outfit-p1.jpg','ChatGPT'],['media/template-outfit-p2-v2.jpg','Nano Banana']],prompt:'pbPromptOutfitSaja',unggah:'foto outfit'}
};
/* 30 Des 2026 (permintaan user): p_5, p_6, p_7 Frame = p_5 kelompok Karakter+Outfit+Lokasi */
['selfie_berdiri','selfie_samping','selfie_mundur'].forEach(function(k){
  SIAP_FOTO[k]={foto:[1,2,3].map(function(n){return 'media/template-karakter-outfit-lokasi-p1-foto'+n+'-kecil.jpg';}),ket:'3 foto: karakter + outfit + lokasi',
    kartu:[['media/template-karakter-outfit-lokasi-p5.jpg','Nano Banana']],prompt:'pbPromptOutfitLokasiBerdiri',unggah:'foto karakter, outfit, lalu lokasi'};
});
function pasangSiapFoto(el,data){
  if(!document.getElementById('pb-sf-css')){
    var c=document.createElement('style');c.id='pb-sf-css';
    c.textContent='#pb-tp-pop .pb-sf-induk{position:relative;overflow:hidden}'
      +'.pb-sf-buka{flex:none;height:36px;margin:6px 0;border-radius:12px;border:1px solid #A98A52;background:#1E1911;color:#F0D9A0;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer}'
      +'.pb-sf{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;gap:8px;padding:10px;background:var(--bg,#09090B);color:var(--text,#F2F0EC);transform:translateX(101%);visibility:hidden;transition:transform .3s,visibility .3s}'
      +'.pb-sf.on{transform:none;visibility:visible}'
      +'.pb-sf-atas{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:800}'
      +'.pb-sf-atas button{width:28px;height:28px;flex:none;border:0;border-radius:50%;background:var(--surface3,#202024);color:inherit;font-size:17px;cursor:pointer}'
      +'.pb-sf-alur{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:600}'
      +'.pb-sf-alur img{width:24px;height:32px;object-fit:cover;border-radius:5px;border:1px solid #A98A52}'
      +'.pb-sf-grid{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:minmax(0,1fr);gap:7px}'
      +'.pb-sf-k{display:flex;flex-direction:column;min-height:0;min-width:0;padding:0;overflow:hidden;border-radius:12px;border:1px solid #ffffff24;background:var(--surface,#121215);color:inherit;font-family:inherit;cursor:pointer}'
      +'.pb-sf-g{position:relative;flex:1;min-height:0;width:100%}'
      +'.pb-sf-g img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
      +'.pb-sf-g b{position:absolute;top:4px;right:4px;font-size:8px;padding:3px 5px;border-radius:99px;background:#000b;color:#fff}'
      +'.pb-sf-salin{margin:5px;padding:7px 2px;border-radius:8px;background:linear-gradient(135deg,#F0D9A0,#B8965F);color:#1E1911;font-size:10.5px;font-weight:800;white-space:nowrap}'
      +'.pb-sf-k.ok{border-color:#F0D9A0}.pb-sf-k.ok .pb-sf-salin{background:#34D399}'
      +'.pb-sf-info{min-height:28px;margin:0;font-size:10.5px;line-height:1.3;text-align:center;color:var(--accent,#D9B876)}'
      +'@media (max-width:340px){.pb-sf{padding:8px}.pb-sf-grid{gap:5px}.pb-sf-salin{margin:4px;font-size:9.5px}}'
      +'@media (max-height:480px){.pb-sf{gap:6px}.pb-sf-alur{display:none}}'
      +'@media (prefers-reduced-motion:reduce){.pb-sf{transition:none}}';
    document.head.appendChild(c);
  }
  var isi=el.querySelector('.pb-tp-kartu-isi'),buka=document.createElement('button'),pnl=document.createElement('div');
  buka.type='button';buka.className='pb-sf-buka';buka.textContent='Foto referensi';
  isi.classList.add('pb-sf-induk');
  isi.insertBefore(buka,isi.querySelector('.pb-tp-pakai'));
  pnl.className='pb-sf';
  pnl.innerHTML='<div class="pb-sf-atas"><button type="button" aria-label="Kembali">\u2039</button>'+(data.kartu.length>1?'Pilih gaya foto':'Prompt foto')+'</div>'
    +'<div class="pb-sf-alur">'+data.foto.map(function(s){return '<img data-src="'+s+'" alt="">';}).join('')+data.ket+'</div>'
    +'<div class="pb-sf-grid">'+data.kartu.map(function(d){
      return '<button type="button" class="pb-sf-k" data-model="'+d[1]+'"><span class="pb-sf-g"><img data-src="'+d[0]+'" alt="Contoh hasil '+d[1]+'"><b>'+d[1]+'</b></span><span class="pb-sf-salin">Salin prompt</span></button>';
    }).join('')+'</div><p class="pb-sf-info" role="status"></p>';
  if(data.kartu.length===1)pnl.querySelector('.pb-sf-grid').style.gridTemplateColumns='minmax(0,1fr)';
  isi.appendChild(pnl);
  buka.onclick=function(){[].forEach.call(pnl.querySelectorAll('img[data-src]'),function(i){i.src=i.getAttribute('data-src');i.removeAttribute('data-src');});pnl.classList.add('on');};
  pnl.querySelector('.pb-sf-atas button').onclick=function(){pnl.classList.remove('on');};
  var kartu=[].slice.call(pnl.querySelectorAll('.pb-sf-k')),info=pnl.querySelector('.pb-sf-info'),jamSalin;
  kartu.forEach(function(k){k.onclick=function(){
    var teks=typeof window[data.prompt]==='function'?window[data.prompt]():'';
    if(!teks){info.textContent='Prompt belum siap, muat ulang aplikasi';return;}
    function hasil(ok){
      kartu.forEach(function(o){var y=ok&&o===k;o.classList.toggle('ok',y);o.querySelector('.pb-sf-salin').textContent=y?'Tersalin \u2713':'Salin prompt';});
      clearTimeout(jamSalin); // tanda Tersalin cuma 2 detik, lalu tombol kembali
      if(ok)jamSalin=setTimeout(function(){k.classList.remove('ok');k.querySelector('.pb-sf-salin').textContent='Salin prompt';},2000);
      info.textContent=ok?'Tempel di '+k.getAttribute('data-model')+', lalu unggah '+data.unggah:'Gagal menyalin, ketuk lagi';
    }
    function cara2(){var t=document.createElement('textarea');t.value=teks;t.readOnly=true;document.body.appendChild(t);t.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}t.remove();hasil(ok);}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(teks).then(function(){hasil(true);},cara2);else cara2();
  };});
}
function bukaPop(tile){
  var key=tile.getAttribute('data-tpl');
  if(POP)tutupPop(true,true);
  TPL_PILIH=key;
  var el=document.createElement('div');el.id='pb-tp-pop';
  el.innerHTML='<div class="pb-tp-pop-gelap" data-tutup-pop></div>'
    +'<div class="pb-tp-pop-kotak" tabindex="-1" role="dialog" aria-modal="true" aria-label="'+esc(dataTemplate(key).nama)+'">'
    +'<button type="button" class="pb-tp-pop-x" data-tutup-pop aria-label="Tutup">\u2715</button>'
    +'<div class="pb-tp-pop-isi">'+kartuSatu(dataTemplate(key),true)+'</div></div>';
  /* 14 Des 2026 (permintaan user): semua popup seukuran p_4. Isi di atas tombol dibungkus, tombolnya selalu menempel di bawah */
  var isiK=el.querySelector('.pb-tp-kartu-isi'),teks=document.createElement('div'),tbl=isiK.querySelector('.pb-tp-pakai');
  teks.className='pb-tp-pop-teks';
  while(isiK.firstChild&&isiK.firstChild!==tbl)teks.appendChild(isiK.firstChild);
  isiK.insertBefore(teks,tbl);
  teks.insertAdjacentHTML('afterbegin','<h3 class="pb-tp-nama">'+esc(dataTemplate(key).nama)+'</h3>'); /* 1 Jan 2027 (permintaan user): judul template di popup */
  if(SIAP_FOTO[key])pasangSiapFoto(el,SIAP_FOTO[key]); /* 28 Des 2026 (permintaan user): Siapkan foto = panel geser p_1 & p_2 Prompt Foto */
  document.body.appendChild(el);
  POP=el;
  var v=el.querySelector('.pb-tp-vid video');
  if(v){
    pasangTirai(v);
    var poster=posterDari(tile.querySelector('video'));if(poster)v.poster=poster;
    v.src=v.getAttribute('data-src');putar(v);
  }
  el.addEventListener('click',function(e){
    if(e.target.closest('[data-tutup-pop]')){tutupPop();return;}
    var vid=e.target.closest('.pb-tp-vid');
    if(vid){bunyikan(vid);return;}
    var b=e.target.closest('[data-pakai]');
    if(b&&!SIBUK){var k=b.getAttribute('data-pakai');tutupPop();S=isianUntuk(k);if(T().rumah)bukaLembar();else if(S.diHasil)tampilkanHasil(!!S.dariAI);else ke('form');} // popup memudar selagi lembar naik
  });
  el.addEventListener('keydown',function(e){ // Enter/Spasi pada video = bunyi, sama seperti di galeri
    if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('pb-tp-vid')){e.preventDefault();bunyikan(e.target);}
  });
  el.querySelector('.pb-tp-pop-kotak').focus({preventScroll:true});
  document.addEventListener('keydown',tombolEsc);
  if(!RIWAYAT)dorongRiwayat();
  aturTile(); // video kecil dijeda selama popup terbuka
}
function tutupPop(langsung,gantiKartu){
  if(!POP)return;
  var el=POP;POP=null;TPL_PILIH=null;
  document.removeEventListener('keydown',tombolEsc);
  if(RIWAYAT&&!gantiKartu){RIWAYAT=false;ABAIKAN++;try{history.back();}catch(e){ABAIKAN--;}}
  [].forEach.call(el.querySelectorAll('video'),function(v){try{v.pause();}catch(e){}});
  function buang(){if(el.parentNode)el.parentNode.removeChild(el);}
  if(langsung||kurangiGerak())buang();
  else{el.className='keluar';setTimeout(buang,180);}
  aturTile(); // video kecil lanjut dari posisi terakhir
}
function bungkamSemuaVideo(){var pg=$page();if(!pg)return;[].forEach.call(pg.querySelectorAll('video'),function(v){try{v.pause();}catch(e){}});}
function bunyikan(kotak){
  var v=kotak.querySelector('video');if(!v)return;
  v.muted=!v.muted;kotak.setAttribute('data-sound',v.muted?'0':'1');
  if(!v.getAttribute('src'))v.src=v.getAttribute('data-src');
  putar(v);
}

/* ───────── aksi ───────── */
function salin(teks,ok){
  function gagal(){toast('Gagal salin. '+(frame()?'Ketuk "Lihat prompt", tahan teksnya':'Buka "Lihat isi prompt", tahan teksnya')+', lalu pilih Salin','error');}
  function cadangan(){
    var ta=document.createElement('textarea');ta.value=teks;ta.style.cssText='position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);ta.focus();ta.select();
    try{if(document.execCommand('copy'))ok();else gagal();}catch(e){gagal();}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(teks).then(ok).catch(cadangan);else cadangan();
}
// skrip yang dikosongkan di layar hasil tidak boleh ikut tersalin
function skripKosong(daftar){
  if(T().selfie)return false; // p_4: Teks hook opsional, kosong boleh disalin
  if(!daftar.some(function(k){return !String(k.ucapan||'').trim();}))return false;
  toast('Dialognya masih kosong, isi dulu ya','error');return true;
}
// salin semua prompt sekaligus (tombol di halaman biasa maupun di bar bawah lembar)
// centang hanya 2 detik, lalu ikon salin muncul lagi
function tandaiSalin(daftar){
  var s=S.sudah,jam=s.jam||(s.jam={}),salinan=S.tersalin||(S.tersalin={});
  daftar.forEach(function(n){
    s[n]=true;salinan[kunciSalin(n)]=true;clearTimeout(jam[n]);
    jam[n]=setTimeout(function(){s[n]=false;segarHasil();},2000);
  });
  segarHasil();
}
// isi kartu berubah: dianggap belum pernah disalin, jadi disorot lagi
function batalSalin(n){S.sudah[n]=false;segarHasil();}
// tanda "pernah disalin" menempel ke isi prompt: isinya diubah = dianggap belum disalin
function kunciSalin(n){return n+'|'+(S.hasil[n]||{}).text;}
function pernahSalin(n){return !!(S.tersalin&&S.tersalin[kunciSalin(n)]);}
function salinSemua(b){
  if(tolakOutfitKosong())return;
  if(T().dua){var n=(pernahSalin(0)&&!pernahSalin(1))?1:0;salin(S.hasil[n].text,function(){tandaiSalin([n]);b.textContent='Prompt '+(n+1)+' tersalin';setTimeout(function(){b.textContent='Salin prompt '+(pernahSalin(1)?1:2);},1600);});return;}
  if(skripKosong(S.hasil))return;
  var banyak=S.items.length>1,awal=T().selfie?'Salin prompt':'Salin semua',selesai=T().selfie?'Tersalin':'Semua tersalin';
  // p_4–p_7: satu prompt, disalin apa adanya (tanpa baris penomoran "1. Hook")
  var teks=T().selfie?S.hasil[0].text:S.hasil.map(function(k,i){return (banyak?'Produk '+(k.pi+1)+' · '+k.produk+'\n':'')+(i+1)+'. '+k.label+'\n'+k.text;}).join('\n\n');
  salin(teks,function(){
    tandaiSalin(S.hasil.map(function(k,i){return i;}));
    b.textContent=selesai;setTimeout(function(){b.textContent=awal;},1600);
  });
}
// gulir ke isian yang kosong (hanya dipanggil dari ketukan user)
function tunjuk(k){
  var b=$page('[data-bid="'+k+'"]');if(!b)return;
  var f=b.querySelector('textarea,input:not([hidden]):not([type=file])')||b.querySelector('[data-set]');
  if(f){try{f.focus({preventScroll:true});}catch(e){}}
  if(LEMBAR){var sl=LEMBAR.el.querySelector('.pbi-badan');if(sl)halusGulir(sl,sl.scrollTop+b.getBoundingClientRect().top-sl.getBoundingClientRect().top-24);return;}
  var s=document.getElementById('app-shell')||document.scrollingElement;
  if(s)s.scrollTop+=b.getBoundingClientRect().top-Math.round(window.innerHeight*.2);
}
function tampilGalat(teks){
  var g=$page('.pb-tp-galat');if(!g)return;
  halusSiap();
  if(teks)g.textContent=teks;g.hidden=!teks; // saat disembunyikan teks lamanya dibiarkan, supaya kotaknya tidak kosong selagi mengempis
}
// dariAI = true: skrip dibaca dari hasil AI tiap produk; false: dari isian manual tiap produk
function tampilkanHasil(dariAI){
  var hasil=[];
  if(dariAI&&T().rumah)S.items.forEach(function(it,pi){charReset(pi);}); // skrip AI: aksen ditentukan di isian; sisa pilihan pensil dari skrip "Isi sendiri" sebelumnya dibuang
  S.items.forEach(function(it,pi){
    var nama=it.produk.trim(),sk=dariAI?it.ai.skrip:it;
    susunKartu(sk,nama,pi).forEach(function(k){k.produk=nama;k.pi=pi;hasil.push(k);});
  });
  S.hasil=hasil;
  if(dariAI)S.sudah=S.sudahAI;else S.sudah=[]; // tanda "tersalin" skrip AI diingat selama skripnya sama
  S.dariAI=!!dariAI;
  ke('hasil');
}
function buat(tombol){
  var sisa=daftarWajib().filter(kosong);
  if(sisa.length){
    sisa.forEach(function(k){var b=$page('[data-bid="'+k+'"]');if(b)b.classList.add('pb-tp-salah');});
    tunjuk(sisa[0]);return;
  }
  if(typeof window.pbMaybeShowAd==='function')window.pbMaybeShowAd(); // ads sekali sehari, cuma saat beneran berhasil Pakai/Buat prompt
  if((!T().editorial&&!T().selfie&&typeof _vbBuildFlowText!=='function')||typeof VB==='undefined'){toast('Mesin prompt belum siap, muat ulang halaman','error');return;}
  if(skripAI()&&!adaSkripAI()){buatSkripAI(tombol,false);return;}
  try{tampilkanHasil(skripAI());}
  catch(e){toast('Gagal membuat prompt: '+(e&&e.message?e.message:'coba lagi'),'error');}
}

/* ───────── "Dibantu AI": skrip ditulis mesin yang sama dengan wizard, 1 produk = 1 panggilan = 1 jatah generate ───────── */
function mesinSkripSiap(){
  return typeof _vbCallBulkBatch==='function'&&typeof dlCheckBeforeCall==='function'&&typeof dlIncrement==='function'
    &&typeof _vbGuardGenerating==='function'&&typeof startGenLogoBtn==='function'&&typeof VAI!=='undefined';
}
// semua = true: tulis ulang skrip SEMUA produk ("Buat skrip baru"); false: hanya produk yang skripnya belum jadi
async function buatSkripAI(tombol,semua){
  if(SIBUK)return;
  if(S.items.some(function(it){return !it.foto;})){toast(PESAN.foto,'error');return;}
  if(!mesinSkripSiap()){toast('Mesin dialog belum siap, muat ulang halaman','error');return;}
  var antre='Tunggu proses sebelumnya selesai dulu ya';
  if(_vbGuardGenerating()){toast(antre,'error');return;}
  SIBUK=true;tampilGalat('');
  try{
    var perlu=S.items.filter(function(it){return semua||!itemAIAda(it);}).length;
    if(!perlu)return;
    // punya skrip di Album Skripku: tanya dulu mau pakai yang mana, sama seperti wizard (false = Batal)
    if(!T().duo&&typeof window.pbPilihSumberSkrip==='function'&&!(await window.pbPilihSumberSkrip([String(S.dur)])))return;
    if(_vbGuardGenerating()){toast(antre,'error');return;}
    var jatah=dlCheckBeforeCall(perlu);
    if(!jatah.ok){tampilGalat(jatah.message);toast(jatah.message,'error');return;}
    await (T().duo?mintaSkripDuo:mintaSkrip)(tombol,semua);
  }finally{
    SIBUK=false;segarIsian();
  }
}
/* Tim kreatif + perbaikan kata untuk skrip 2 percakapan (Frame p_10 dan Asset p_9), 28 Des 2026.
   klip = [[baris prompt 1],[baris prompt 2]]. 1x tim kreatif, lalu maksimal 2x perbaikan kata. Gagal apa pun = skrip lama dipakai. */
async function duoPanggil(sistem,pesan,jenis,klip){
  _vbUsageKindOverride=jenis;
  try{
    var waktu;
    var out=await Promise.race([
      _vbGenerateWithFallback([{text:pesan}],undefined,undefined,sistem,false,2048),
      new Promise(function(_,tolak){waktu=setTimeout(function(){tolak(new Error('waktu habis'));},45000);})
    ]).finally(function(){clearTimeout(waktu);});
    if(!out||!out.resp||!out.resp.ok)return null;
    var t=JSON.parse(out.rawText).candidates[0].content.parts.map(function(x){return x.text||'';}).join('');
    var j=JSON.parse(t.substring(t.indexOf('{'),t.lastIndexOf('}')+1));
    var hasil=[j.prompt1,j.prompt2].map(function(a,d){
      if(!Array.isArray(a)||a.length!==klip[d].length)return null;
      var L=a.map(function(x){return String(x||'').replace(/\s+/g,' ').trim().slice(0,200);});
      return L.every(Boolean)?L:null;
    });
    return (hasil[0]&&hasil[1])?hasil:null;
  }catch(e){console.warn('[template] '+jenis+' 2 percakapan dilewati:',e);return null;}
  finally{_vbUsageKindOverride='';}
}
async function duoRapikan(klip,min,mak,konteks){
  function kata(L){return L.reduce(function(a,t){return a+p10Kata(t);},0);}
  function jarak(L){var n=kata(L);return n<min?min-n:(n>mak?n-mak:0);}
  function data(){return konteks+'\n\nSKRIP SEKARANG:\n'+JSON.stringify({prompt1:klip[0],prompt2:klip[1]})+'\nJumlah kata: prompt1 = '+kata(klip[0])+', prompt2 = '+kata(klip[1])+'.';}
  var aturan='Jumlah baris tiap prompt dan urutan siapa bicara TIDAK berubah. Tiap prompt '+min+'-'+mak+' kata (semua baris digabung), TIDAK BOLEH lebih dari '+mak+'. '
    +'Prompt 2 adalah lanjutan langsung prompt 1: baris pertamanya menanggapi baris terakhir prompt 1, tanpa salam, perkenalan ulang, atau pindah topik. '
    +'Jangan mengarang harga, diskon, stok, atau klaim. Tanpa label nama dan emoji. Ajakan cek keranjang bawah yang sudah ada tetap ada. '+DUO_SAPA+' '
    +'Jawab HANYA JSON {"prompt1":[...],"prompt2":[...]} berisi SEMUA baris.';
  var kreatif=await duoPanggil('Kamu tim kreatif video pendek TikTok Shop. Periksa percakapan 2 orang ini: alurnya nyambung, terdengar seperti teman ngobrol (tidak kaku atau seperti iklan), tiap baris menanggapi baris sebelumnya, dan pembukanya menarik. Perbaiki hanya yang kurang, pertahankan yang sudah bagus, gaya bahasa dan aksen tetap. '+aturan,data(),'cek',klip);
  if(kreatif)klip=klip.map(function(L,d){return jarak(kreatif[d])<=jarak(L)?kreatif[d]:L;});
  for(var i=0;i<2&&(jarak(klip[0])||jarak(klip[1]));i++){
    var fix=await duoPanggil('Kamu editor jumlah kata. Perbaiki HANYA prompt yang jumlah katanya di luar rentang, dengan menambah atau mengurangi sesedikit mungkin kata. Prompt yang sudah pas disalin apa adanya. '+aturan,data(),'fix',klip);
    if(!fix)break;
    klip=klip.map(function(L,d){return jarak(fix[d])<jarak(L)?fix[d]:L;});
  }
  return klip;
}
// Asset p_10: instruksi, data, dan penulisan percakapan dipakai bersama oleh skrip baru dan revisi (28 Des 2026)
function duoSistem(){
  return 'Kamu penulis skrip vlog pendek TikTok Shop berbahasa Indonesia santai. Tulis percakapan dua karakter untuk 2 klip, masing-masing 8 detik. '
    +'Tiap klip 4 sampai 6 baris bergantian, mulai dari karakter 1, lalu karakter 2 (memakai produk, menjawab), dan seterusnya. Pilih jumlah baris sesuai alur obrolan; baris boleh sangat pendek. Total 22 sampai 25 kata per klip, TIDAK BOLEH lebih dari 25. Hitung sendiri sebelum menjawab. '
    +'Klip 1 = bagian "hook", klip 2 = bagian "cta". Kedua klip adalah SATU percakapan yang bersambung: baris pertama klip 2 langsung menanggapi baris terakhir klip 1, topik dan suasananya sama, tanpa salam, perkenalan ulang, atau pindah topik. Jangan mengarang harga, diskon, atau klaim yang tidak disebutkan. Tanpa label nama di dalam baris. '
    +'Klip 2 ditutup ajakan singkat cek harga di keranjang bawah; jangan pernah menyebut keranjang kuning.\n'+DUO_SAPA+'\n'+DUO_CONTOH+'\n'
    +'Jawab HANYA JSON: {"klip1":["","","",""],"klip2":["","","",""]} (tiap klip berisi 4 sampai 6 baris)';
}
function duoPesan(it){
  function orang(g,u){return (g==='male'?'laki-laki':'perempuan')+', '+labelDari(USIA,u).toLowerCase();}
  return ['Produk: '+it.produk.trim(),T().rekam&&'Situasi: karakter 1 sedang merekam temannya (karakter 2) yang memakai produk. Ini bukan vlog selfie.','Target penonton: '+S.target.trim(),
    'Karakter 1: '+orang(S.gender,S.age),'Karakter 2: '+orang(S.gender2,S.age2),'Aksen: '+aksenAsset(S.accent),
    it.keunggulan.trim()&&'Keunggulan: '+it.keunggulan.trim(),it.topik.trim()&&'Arah pembahasan: '+it.topik.trim(),
    S.sapaan.trim()&&'Sapaan: '+S.sapaan.trim(),nadaAturan('karakter 1','karakter 2'),it.hookType&&'Gaya hook: '+(it.hookType==='custom'?it.hookCustom.trim():it.hookType)].filter(Boolean).join('\n');
}
// tambahan = skrip lama + catatan (khusus revisi); konteks = data yang ikut ke tim kreatif dan editor kata (tanpa skrip lama)
// foto produk ikut dikirim ke AI (Duo Talk, Candid, Dialog)
function berfoto(teks,foto){
  return foto?[{text:teks+'\nKalau foto produk terlampir, kenali jenis produknya dari foto itu dan jangan mengarang detail yang tidak terlihat.'},{inline_data:{mime_type:foto.mime,data:foto.base64}}]:[{text:teks}];
}
async function duoTulis(konteks,tambahan,foto){
  var out=await _vbGenerateWithFallback(berfoto(konteks+(tambahan||''),foto),undefined,undefined,duoSistem(),false,2048);
  if(!out||!out.resp||!out.resp.ok)throw _vbAiError(out);
  var t=JSON.parse(out.rawText).candidates[0].content.parts.map(function(x){return x.text||'';}).join('');
  var j=JSON.parse(t.substring(t.indexOf('{'),t.lastIndexOf('}')+1));
  function klip(a){
    var L=(a||[]).slice(0,6).map(function(x){return String(x||'').replace(/\s+/g,' ').trim().slice(0,200);});
    if(L.length<4||L.some(function(x){return !x;}))throw new Error('Dialognya belum lengkap, coba lagi.');
    return L;
  }
  var K=await duoRapikan([klip(j.klip1),klip(j.klip2)],22,25,konteks);
  return {hook:K[0].join('\n'),story:'',cta:K[1].join('\n')};
}
// Asset p_10: menulis percakapan 2 karakter untuk kedua prompt (1 jatah)
async function mintaSkripDuo(tombol){
  var it=S.items[0],tanda=tandaItem(it),layar=null,gagal='';
  if(typeof _vbGenerateWithFallback!=='function'){tampilGalat('Mesin dialog belum siap, muat ulang halaman');return;}
  VAI._isGenerating=true;VAI._lastGenTime=Date.now();
  try{
    layar=startGenLogoBtn(tombol,'Menulis dialog...');
    if(typeof _vbStartUsageSession==='function')_vbStartUsageSession('Template '+T().nama+' — 1 produk',1);
    var skrip=await duoTulis(duoPesan(it),'',it.foto);
    it.ai={tanda:tanda,skrip:skrip};it.revisiBackup=null;
    dlIncrement(1); // jatah dipotong hanya kalau skripnya jadi
  }catch(e){
    console.error('[template] dialog p_10 asset gagal:',e);
    gagal='Gagal membuat dialog: '+((e&&(e.toastMsg||e.message))||'coba lagi');
  }finally{
    stopGenLogoBtn(tombol,layar,gagal?'err':'ok');
    VAI._isGenerating=false;
  }
  if(gagal){tampilGalat(gagal);toast(gagal,'error');return;}
  S.sudahAI=[];tampilkanHasil(true);
}
async function mintaSkrip(tombol,semua){
  var target=S.target.trim(),layar=null,gagalMsg='',antri=[];
  if(semua)S.items.forEach(function(it){
    it.lama=it.ai&&it.ai.skrip?(it.ai.skrip.hook||it.ai.skrip.narasi||''):'';
    it.ai=null;it.revisiBackup=null;
  });
  S.items.forEach(function(it,i){if(!itemAIAda(it))antri.push(i);});
  VAI._isGenerating=true;VAI._lastGenTime=Date.now();
  try{
    if(typeof _vbAcquireWakeLock==='function')_vbAcquireWakeLock();
    layar=startGenLogoBtn(tombol,'Menulis dialog...');
    await isolasiAI(target,async function(){
      if(typeof _vbStartUsageSession==='function')_vbStartUsageSession('Template '+T().nama+' — '+antri.length+' produk',antri.length);
      /* 8 Des 2026 (permintaan user): SEMUA produk dikirim dalam SATU panggilan AI, sama seperti wizard (bukan satu-satu lagi). */
      var daftar=antri.map(function(i){
        var it=S.items[i];
        return {it:it,idx:i,tanda:tandaItem(it),p:{nama:it.produk.trim(),keunggulan:it.keunggulan.trim(),topik:it.topik.trim(),hookType:it.hookType,hookCustom:it.hookCustom.trim(),pitch:'',accent:'',
          fotoBase64:it.foto?it.foto.base64:'',fotoMime:it.foto?it.foto.mime:''}};
      });
      // hook yang tidak boleh diulang: skrip lama ("Buat skrip baru") + produk yang sudah jadi
      function hookTerpakai(){
        return S.items.map(function(it){return it.lama||(it.ai&&it.ai.skrip?(it.ai.skrip.hook||it.ai.skrip.narasi||''):'');}).filter(Boolean).slice(-MAKS);
      }
      function tunggu(tungguMs,percobaan,status){
        var alasan=typeof _vbWaitReasonLabel==='function'?_vbWaitReasonLabel(status):'Menunggu server';
        updateGenLogoLabel(layar,status==='thinking'?'🤔 '+alasan+'...':'⏳ '+alasan+' (~'+Math.ceil(tungguMs/1000)+'dtk)...');
      }
      // hasil dicocokkan ke produknya lewat nomor (_vbAssignIdx), supaya skrip tidak tertukar kalau AI melewatkan produk
      function pasang(arr,kirim){
        var jadi=0;
        _vbAssignIdx(arr,kirim);
        arr.forEach(function(o){
          var x=o&&kirim.filter(function(k){return k.idx===o._idx;})[0];
          if(x&&pakaiSkrip(o,x.tanda,x.it)){x.it.lama='';jadi++;}
        });
        return jadi;
      }
      async function minta(kirim){
        var arr;
        try{
          arr=await _vbCallBulkBatch(kirim.map(function(x){return x.p;}),target,undefined,tunggu,undefined,hookTerpakai(),false,antri.length,true);
        }catch(e){
          // hasil yang sudah terlanjur jadi sebelum error tetap dipakai (dan dihitung jatahnya), sama seperti wizard
          if(e&&Array.isArray(e.partialResults)&&e.partialResults.length){
            try{var n=pasang(e.partialResults,kirim);if(n)dlIncrement(n);}catch(x){console.warn('[template] hasil sebagian tidak terpakai:',x);}
          }
          throw e;
        }
        var jadi=pasang(arr,kirim);
        if(jadi)dlIncrement(jadi); // jatah dipotong hanya untuk skrip yang benar-benar jadi dan terpakai
      }
      function sisa(){return daftar.filter(function(x){return !itemAIAda(x.it);});}
      updateGenLogoLabel(layar,antri.length>1?'Menulis '+antri.length+' dialog sekaligus...':'Menulis dialog...');
      try{
        await minta(daftar);
        // produk yang dilewatkan AI diulang otomatis 1x (hanya yang belum jadi), sama seperti wizard
        var kurang=sisa();
        if(kurang.length&&kurang.length<daftar.length&&dlCheckBeforeCall(kurang.length).ok){
          updateGenLogoLabel(layar,'Mengulang '+kurang.length+' produk yang terlewat...');
          await minta(kurang);
        }
      }catch(e){
        console.error('[template] gagal membuat dialog:',e);
        if(sisa().length)gagalMsg=(e&&(e.toastMsg||e.message))||'coba lagi';
      }
      var belum=sisa();
      if(belum.length){
        var siapa=belum.map(function(x){return x.it.produk.trim()||'produk '+(x.idx+1);}).join(', ');
        gagalMsg='Dialog untuk '+siapa+' gagal: '+(gagalMsg||'belum berhasil dibuat, coba lagi.');
      }
    });
  }catch(e){
    console.error('[template] gagal membuat dialog:',e);
    gagalMsg='Gagal membuat dialog: '+((e&&(e.toastMsg||e.message))||'coba lagi');
  }finally{
    stopGenLogoBtn(tombol,layar,gagalMsg?'err':'ok');
    VAI._isGenerating=false;
    try{_vbReleaseWakeLock();}catch(x){}
  }
  if(!gagalMsg&&adaSkripAI()){
    S.sudahAI=[];
    catatRiwayat();
    tampilkanHasil(true);
  }else{
    var jadi=S.items.filter(itemAIAda).length;
    var m=gagalMsg||'Dialognya belum lengkap, coba lagi.';
    if(jadi&&S.items.length>1)m+=' ('+jadi+' dari '+S.items.length+' produk sudah jadi, ketuk lagi untuk melanjutkan sisanya.)';
    tampilGalat(m);toast(gagalMsg||m,'error');
  }
}
// true = skripnya terpakai untuk produk ini (it.ai terisi)
function pakaiSkrip(balasan,tanda,it){
  if(!balasan)return false;
  function rapi(t){return String(t||'').replace(/\s+/g,' ').trim();}
  var d16=S.dur===16,sk={hook:rapi(balasan.hook),story:d16?'':rapi(balasan.story),cta:rapi(balasan.cta)};
  if(sk.hook&&sk.cta&&(d16||sk.story)){
    it.ai={tanda:tanda,skrip:sk};
    return true;
  }
  // baru sebagian: taruh di kolom isian produk ini supaya bagian yang sudah jadi tidak terbuang (tetap dihitung belum jadi)
  if(sk.hook)it.hook=sk.hook;if(!d16&&sk.story)it.story=sk.story;if(sk.cta)it.cta=sk.cta;
  return false;
}
// Riwayat video sudah dihapus (Des 2026): fungsi dibiarkan kosong supaya pemanggilnya tidak perlu diubah.
function catatRiwayat(){}

function pilih(g,v){
  var aksenLama=S.accent;
  if(g==='dur'){
    S.dur=+v;
    /* p_4 (permintaan user, 12 Des 2026): ganti Panjang video (8/10 detik) -> tulis ulang prompt & label waktu hook,
       lalu gambar ulang layar hasil supaya tombol durasi, prompt, dan "detik tampil" ikut sesuai yang baru dipilih. */
    if(T().selfie){
      var k=S.hasil[0];
      if(k){k.waktu='detik 0\u2013'+durHook();k.text=promptSelfie(String(k.ucapan||'').trim());}
    }
  }
  else if(S.sendiri.hasOwnProperty(g)){S.sendiri[g]=v===SENDIRI;S[g]=S.sendiri[g]?S.teks[g].trim():v;
    if(g==='target'){S.teks.target='';var ti=$page('input[data-f="target"]');if(ti)ti.value='';}}
  else if(g==='gender'||g==='age'||g==='gender2'||g==='age2'||g==='pitch'||g==='accent'||g==='cara'||g==='nada'||g==='nada2')S[g]=v;
  else return;
  if(T().rumah&&(g==='accent'||g==='cara')){
    if(g==='accent'){S.aksenAI=v;var bl=$page('[data-bahasa]');if(bl)bl.value='';}
    selarasAksen(S); // template rumah: aksen dihitung ulang dari pilihan terbaru (AI = pilihan user, Isi sendiri = bawaan)
    if(S.accent!==aksenLama)gantiSapaanAksen(aksenLama);
  }
  tampilGalat('');
  segarIsian();
  if(T().selfie&&g==='dur'){var pg=$page();if(pg&&pg.getAttribute('data-view')==='hasil'){gambar();segarCek();}} // segarCek: langkah yang sedang terbuka (mis. Jenis outfit p_8) tidak ikut menutup saat layar digambar ulang
  if(v===SENDIRI){var i=$page('input[data-f="'+g+'"]');if(i)try{i.focus();}catch(e){}}
}
/* Saat keyboard HP terbuka, menyentuh tombol memindahkan fokus, lalu menu bawah dan bar langsung muncul lagi di tengah
   ketukan: jari "mendarat" di menu/bar dan tombolnya tidak jadi tertekan. Jadi fokus ditahan sampai ketukan selesai
   (mousedown), baru keyboard ditutup di handler klik. */
var BISA_DIKETUK='button,summary,.pb-tp-vid,.pb-tp-up-pilih';
function sedangMengetik(){var a=document.activeElement,pg=$page();return !!(a&&pg&&pg.contains(a)&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&a.type!=='file')));}
function pasangEvent(pg){
  pg.addEventListener('mousedown',function(e){
    /* pb-kb-open masih menempel sebentar sesudah keyboard diminta tutup: ketukan beruntun yang cepat juga dijaga */
    if((sedangMengetik()||document.documentElement.classList.contains('pb-kb-open'))&&e.target.closest(BISA_DIKETUK))e.preventDefault();
  });
  pg.addEventListener('click',function(e){
    var t=e.target;
    if(sedangMengetik()&&t.closest(BISA_DIKETUK))document.activeElement.blur();
    var vid=t.closest('.pb-tp-vid');
    if(vid){bunyikan(vid);return;}
    var b=t.closest('button');
    if(!b||!pg.contains(b)||SIBUK)return;
    if(b.hasAttribute('data-grup')){
      var grup=b.getAttribute('data-grup'),pindah=grup!==GRUP_KEY;if(pindah)CARI_TPL='';GRUP_KEY=grup;gambar();
      var deretTile=pindah&&pg.querySelector('.pb-tp-tiles'); // Frame <-> Asset: kotaknya memudar masuk
      if(deretTile&&deretTile.animate&&!kurangiGerak())deretTile.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:HALUS_LAMA,easing:HALUS_KURVA});
      return;
    }
    if(b.hasAttribute('data-jenis')){
      var jenis=b.getAttribute('data-jenis');if(jenis===ASET_JENIS)return;
      ASET_JENIS=jenis;gambar();
      var deretJenis=pg.querySelector('.pb-tp-tiles');
      if(deretJenis&&deretJenis.animate&&!kurangiGerak())deretJenis.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:HALUS_LAMA,easing:HALUS_KURVA});
      return;
    }
    if(b.hasAttribute('data-fav')){if(Date.now()-FAV_KETUK<400)return;FAV_KETUK=Date.now();ubahFav(b.getAttribute('data-fav'));segarPilihan();return;}
    if(b.hasAttribute('data-cari-hapus')){CARI_TPL='';var iq=$page('.pb-fv-q');if(iq)iq.value='';segarPilihan();return;}
    if(b.hasAttribute('data-tpl')){var kk=b.getAttribute('data-tpl');if(!isianUntuk(kk).diHasil){bukaPop(b);return;}S=isianUntuk(kk);if(T().rumah)bukaLembar();else tampilkanHasil(!!S.dariAI);return;}
    var aksi=b.getAttribute('data-aksi');
    if(b.classList.contains('pb-tp-kembali')){
      var cur=pg.getAttribute('data-view');
      if(cur==='hasil')ke('form');else if(cur==='form')ke('galeri');else window.pbTemplateTutup();
    }
    else if(b.hasAttribute('data-mode'))bukaMode(b.getAttribute('data-mode'));
    else if(aksi==='ke-wizard'){var n2=document.getElementById('ntab-video');if(n2)switchPage('video',n2);}
    else if(b.hasAttribute('data-pakai')){S=isianUntuk(b.getAttribute('data-pakai'));if(T().rumah)bukaLembar();else if(S.diHasil)tampilkanHasil(!!S.dariAI);else ke('form');}
    else if(aksi==='pensil'){togglePanel('[data-pensil="'+b.getAttribute('data-i')+'"]');}
    else if(aksi==='pensil-reset'){var piR=+b.getAttribute('data-i');charReset(piR);segarPensilPanel(piR);terapkanCharUlang(piR);gambarKepalaProduk(piR);}
    else if(b.hasAttribute('data-pset')){
      var panelEl=b.closest('[data-pensil]'),piP=panelEl?+panelEl.getAttribute('data-pensil'):-1;
      if(piP>=0){charSet(piP,b.getAttribute('data-pset'),b.getAttribute('data-v'));segarPensilPanel(piP);terapkanCharUlang(piP);
        var hd=$page('[data-kepala="'+piP+'"] .pb-tp-pensil');if(hd)hd.classList.toggle('pb-tp-pensil-on',charHasOvr(piP));}
    }
    else if(aksi==='revisi-buka'){togglePanel('[data-revisi="'+b.getAttribute('data-i')+'"]');}
    else if(aksi==='revisi-kirim')revisiKirim(+b.getAttribute('data-i'),b);
    else if(aksi==='revisi-undo')revisiUndo(+b.getAttribute('data-i'));
    else if(b.hasAttribute('data-sapa')){var sv=b.getAttribute('data-v');S.sapaan=S.sapaan===sv?'':sv;var si=$page('[data-sapaan]');if(si)si.value=S.sapaan;segarIsian();}
    else if(b.hasAttribute('data-hook')){var ih=S.items[+b.getAttribute('data-i')],hv=b.getAttribute('data-v');if(ih){ih.hookType=ih.hookType===hv?'':hv;segarIsian();}}
    else if(b.hasAttribute('data-p10c'))p10Cara(b.getAttribute('data-p10c'));
    else if(b.hasAttribute('data-p10t')){P10AI.target=b.getAttribute('data-p10t');gambarSkripP10();}
    else if(b.hasAttribute('data-p10buat'))buatSkripP10(b);
    else if(b.hasAttribute('data-rks')){
      var kv=b.getAttribute('data-rks').split(':');S[kv[0]]=kv[1];
      [].forEach.call(b.parentNode.children,function(x){x.setAttribute('aria-pressed',x===b);});
      if(T().dua)tulisUlangP10();else tulisUlangVid();
    }
    else if(b.hasAttribute('data-p10g'))ubahSuaraP10(b.getAttribute('data-p10g'));
    else if(b.hasAttribute('data-p10o'))ubahOffP10(b.getAttribute('data-p10o'));
    else if(b.hasAttribute('data-p10m'))ubahMulaiP10(b.getAttribute('data-p10m'));
    else if(b.hasAttribute('data-efek-buka')){
      var ef=b.closest('.pb-tp-efek');EFEK_BUKA=!EFEK_BUKA;
      if(ef)ef.classList.toggle('open',EFEK_BUKA);
      b.setAttribute('aria-expanded',String(EFEK_BUKA));
      if(EFEK_BUKA&&ef)setTimeout(function(){try{ef.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(x){}},60);
    }
    else if(b.hasAttribute('data-efek'))ubahEfek(b.getAttribute('data-efek'));
    else if(b.hasAttribute('data-set'))pilih(b.getAttribute('data-set'),b.getAttribute('data-v'));
    else if(aksi==='buat')buat(b);
    else if(aksi==='lompat'){var k=daftarWajib().filter(kosong)[0];if(k)tunjuk(k);else buat($page('.pb-tp-buat'));}
    else if(aksi==='jumlah-tambah'){if(S.items.length<MAKS){S.items.push(itemBaru());gambarForm();}}
    else if(aksi==='jumlah-kurang'){if(S.items.length>1){S.items.pop();gambarForm();}}
    else if(aksi==='tambah-produk'){if(S.items.length<MAKS){S.items.push(itemBaru());gambarForm();}}
    else if(aksi==='hapus-produk'){var hi=+b.getAttribute('data-i');if(S.items.length>1&&hi>=0&&hi<S.items.length){S.items.splice(hi,1);gambarForm();}}
    else if(aksi==='hapus-foto'){var fi=S.items[+b.getAttribute('data-i')];if(fi){fi.foto=null;segarIsian();}}
    else if(aksi==='ubah'){S.diHasil=false;ke('form');}
    else if(aksi==='baru')buatBaru();
    else if(aksi==='salin-semua')salinSemua(b);
    else if(b.hasAttribute('data-lihat')){
      var pr=b.closest('.pb-tp-out').querySelector('.pb-tp-pre'),buka=pr.hidden;pr.hidden=!buka;b.setAttribute('aria-expanded',String(buka));
      b.querySelector('span').textContent=buka?'Sembunyikan prompt':'Lihat prompt';
    }
    else if(b.hasAttribute('data-salin')){var n=+b.getAttribute('data-salin');if(tolakOutfitKosong())return;if(!skripKosong([S.hasil[n]]))salin(S.hasil[n].text,function(){tandaiSalin([n]);});}
  });
  pg.addEventListener('keydown',function(e){
    /* Enter di kolom isian cuma menutup keyboard. Tanpa ini pintasan global (umum-alat-bantu.js) ikut mengklik "Buat prompt" dan jatah generate terpakai */
    if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='file'){e.preventDefault();e.stopPropagation();e.target.blur();return;}
    if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('pb-tp-vid')){e.preventDefault();bunyikan(e.target);}
  });
  pg.addEventListener('click',function(e){ // Asset p_7 & p_8: pilihan Lokasi
    if(!e.target.closest('[data-fotolok]'))return;
    S.lokasiAset=S.lokasiAset==='foto'?'ai':'foto';
    var k=S.hasil[0];
    if(k){k.text=promptSelfie(String(k.ucapan||'').trim());S.sudah[0]=false;}
    gambar();
  });
  pg.addEventListener('input',function(e){
    if(e.target.classList.contains('pb-fv-q')){CARI_TPL=e.target.value;clearTimeout(CARI_JEDA);CARI_JEDA=setTimeout(segarPilihan,250);return;}
    var el=e.target,wz=el.getAttribute&&el.getAttribute('data-wz');
    if(el.hasAttribute&&el.hasAttribute('data-hookdur')){ubahDurHook(el,false);return;}
    if(el.hasAttribute&&el.hasAttribute('data-outfit')){ubahOutfit(el.value);return;}
    if(el.hasAttribute&&el.hasAttribute('data-arahan')){S.arahan=el.value;if(T().selfie)tulisUlangVid();else segarIsian();return;}
    if(el.hasAttribute&&el.hasAttribute('data-vlokteks')){S.lokTeks=el.value;tulisUlangVid();return;}
    if(el.hasAttribute&&el.hasAttribute('data-p10in')){P10AI[el.getAttribute('data-p10in')]=el.value;return;}
    if(el.hasAttribute&&el.hasAttribute('data-p10')){ubahBarisP10(+el.getAttribute('data-p10'),el.value,el);return;}
    if(wz!==null&&wz!==undefined){ubahUcapan(+wz,el.value);return;}
    if(el.hasAttribute&&el.hasAttribute('data-sapaan')){S.sapaan=el.value;segarIsian();return;}
    if(el.hasAttribute&&el.hasAttribute('data-bahasa')){var bLama=S.accent;S.aksenAI=el.value.trim();selarasAksen(S);if(S.accent!==bLama)gantiSapaanAksen(bLama);segarIsian();return;}
    var f=el.getAttribute&&el.getAttribute('data-f');if(!f)return;
    if(S.sendiri.hasOwnProperty(f)){S.teks[f]=el.value;S[f]=el.value.trim();if(f==='target')S.sendiri.target=!!S[f];}
    else if(KOLOM_ITEM.indexOf(f)>-1){var it=S.items[+el.getAttribute('data-i')];if(it)it[f]=el.value;}
    segarIsian();
  });
  // buka/tutup "Lanjutan" diingat, supaya tidak menutup sendiri saat jumlah produk diubah
  pg.addEventListener('toggle',function(e){if(e.target.classList&&e.target.classList.contains('pb-tp-adv'))S.lanjutan=e.target.open;},true);
  pg.addEventListener('change',function(e){
    var el=e.target;
    if(el.hasAttribute&&el.hasAttribute('data-hookdur')){ubahDurHook(el,true);return;}
    if(el.getAttribute&&el.getAttribute('data-file')==='fotop10'){
      var f10=el.files&&el.files[0];el.value='';
      if(f10&&typeof _vbCompressImageFile==='function')_vbCompressImageFile(f10).then(function(r){P10AI.foto=r;gambarSkripP10();})
        .catch(function(err){toast(err&&err.message?err.message:'Gagal memuat foto','error');});
      return;
    }
    if(!el.getAttribute||el.getAttribute('data-file')!=='foto')return;
    var file=el.files&&el.files[0],isian=S.items[+el.getAttribute('data-i')];if(!file||!isian)return;
    el.value='';
    if(typeof _vbCompressImageFile!=='function'){toast('Foto belum bisa dibaca, muat ulang halaman','error');return;}
    _vbCompressImageFile(file).then(function(r){isian.foto=r;isian.fotoKe++;segarIsian();})
      .catch(function(err){toast(err&&err.message?err.message:'Gagal memuat foto','error');});
  });
}

/* ───────── buka / tutup halaman ───────── */
// wadah yang digulir: di dalam lembar = badan lembar, di luar = app-shell
function wadahGulir(){return LEMBAR?LEMBAR.el.querySelector('.pbi-badan'):(document.getElementById('app-shell')||document.scrollingElement);}
function gulirKe(y){var s=wadahGulir();if(!s)return;var l=s.style.scrollBehavior;s.style.scrollBehavior='auto';s.scrollTop=y;s.style.scrollBehavior=l;}
function posisiGulir(){var s=wadahGulir();return s?s.scrollTop:0;}
var _posisi=0,DI='panduan',KUNCI_TAMPIL='pb_video_tampil_v1';
function halaman(){
  var pg=$page();if(pg)return pg;
  var wrap=document.querySelector('#panduan > .wrap');if(!wrap)return null;
  pg=document.createElement('div');pg.id='pb-tp-page';pg.setAttribute('data-view','galeri');
  pg.innerHTML='<button type="button" class="pb-tp-kembali"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 6 9 12 15 18"/></svg>Kembali</button>'
    +'<div class="sec-title pb-tp-judul" role="heading" aria-level="2"></div>'
    +'<p class="sec-desc pb-tp-desk-atas"></p>'
    +'<div class="pb-tp-isi"></div>';
  wrap.appendChild(pg);
  pasangEvent(pg);
  return pg;
}
function $page(sel){var p=document.getElementById('pb-tp-page');return p?(sel?p.querySelector(sel):p):null;}

/* ───────── gerak halus (22 Des 2026, permintaan user: semua yang muncul dan menyusut harus mulus, tidak patah) ─────────
   Berlaku untuk lembar isian Frame & Asset, dari dibuka sampai prompt jadi. Sebelum isi lembar diubah, tinggi tiap kotak
   (kartu langkah, Efek video, Lanjutan, kartu prompt, bar bawah) dicatat (halusSiap); tepat sebelum layar digambar lagi,
   tinggi barunya diukur lalu digerakkan dari yang lama ke yang baru (halusTerapkan). Yang diatur hanya tampilannya:
   logika isian dan teks prompt tidak disentuh. HP yang meminta animasi dikurangi: semuanya langsung seperti biasa. */
var HALUS_LAMA=300,HALUS_KURVA='cubic-bezier(.4,0,.2,1)',HALUS_POTRET=null,HALUS_JALAN=[];
var HALUS_KOTAK='.pb-tp-sek,.pb-tp-efek,.pb-tp-lanjut,.pb-tp-kepala,.pb-tp-out,.pb-tp-galat';
var HALUS_LIPAT='.pb-tp-pre,.pb-tp-pensil-panel,.pb-tp-revisi-panel'; // panel ber-atribut hidden: saat ditutup isinya tetap tampak sambil mengempis
var HALUS_MUNCUL=HALUS_LIPAT+',[data-area],input[data-f],.pb-tp-err,.pb-tp-galat,.pb-tp-up-hapus,[data-skrip]';
function halusBisa(){return !!(LEMBAR&&LEMBAR.siap&&!LEMBAR.tutup&&LEMBAR.sec.animate&&!kurangiGerak());}
function halusTampak(el){return el.getClientRects().length>0;}
function halusAsli(el){return !el.closest('.pb-tp-hantu');} // salinan tampilan lama (halusHantu) tidak ikut dihitung
function halusKotak(){return [].filter.call(LEMBAR.pg.querySelectorAll(HALUS_KOTAK),halusAsli).concat(LEMBAR.el.querySelector('.pbi-bawah'));}
// nama tetap tiap kotak, supaya tetap dikenali walau isinya digambar ulang
function halusKunci(el){
  var c=el.classList;
  if(c.contains('pb-tp-sek'))return 'sek'+el.getAttribute('data-sek');
  if(c.contains('pb-tp-kepala'))return 'kepala'+el.getAttribute('data-kepala');
  if(c.contains('pb-tp-out'))return 'out'+el.getAttribute('data-i');
  if(c.contains('pb-tp-lanjut'))return c.contains('pb-tp-adv')?'lanjut-ai':'lanjut';
  return c.contains('pb-tp-efek')?'efek':(c.contains('pbi-bawah')?'bawah':'galat');
}
function halusBuka(el){return el.tagName==='DETAILS'?el.open:(el.classList.contains('open')||el.classList.contains('pb-tp-menutup'));}
function halusPotret(){
  var pg=LEMBAR.pg,a=document.activeElement,p={lembar:LEMBAR,view:pg.getAttribute('data-view'),tinggi:LEMBAR.sec.offsetHeight,kotak:{},
    tampak:[].filter.call(pg.querySelectorAll(HALUS_MUNCUL),function(el){return halusTampak(el)&&halusAsli(el);}),baris:pg.querySelectorAll('[data-bid^="produk."]').length,gulir:posisiGulir(),
    ketik:a&&a.tagName==='TEXTAREA'&&pg.contains(a)?{el:a,h:a.offsetHeight}:null};
  halusKotak().forEach(function(el){p.kotak[halusKunci(el)]={el:el,h:el.getBoundingClientRect().height,buka:halusBuka(el)};});
  return p;
}
// dipanggil SEBELUM isi lembar diubah. Aman dipanggil berkali-kali: sampai layar digambar lagi hanya catatan pertama yang dipakai.
function halusSiap(){
  // mengetik huruf tidak perlu dipotret: mengukur seluruh lembar di tiap ketukan bikin tersendat
  var ev=window.event;if(ev&&ev.type==='input'&&ev.target&&ev.target.matches&&ev.target.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range])'))return;
  if(HALUS_POTRET||!halusBisa())return;
  HALUS_POTRET=halusPotret();
  halusSelesaikan(); // gerakan yang masih jalan dituntaskan dulu (posisinya sudah ikut tercatat di atas)
  requestAnimationFrame(halusTerapkan);
}
function halusSelesaikan(){HALUS_JALAN.slice().forEach(function(selesai){selesai();});}
// satu gerakan; bersih() mengembalikan keadaan asli setelah selesai atau saat disela
function halusAnim(el,bingkai,bersih,lama,tunda){
  var a=el.animate(bingkai,{duration:lama||HALUS_LAMA,delay:tunda||0,easing:HALUS_KURVA,fill:'both'}),sudah=false;
  function selesai(){
    if(sudah)return;sudah=true;
    var i=HALUS_JALAN.indexOf(selesai);if(i>-1)HALUS_JALAN.splice(i,1);
    if(bersih)bersih();a.cancel();
  }
  a.onfinish=selesai;HALUS_JALAN.push(selesai);
}
function halusGerakKotak(el,bingkai,bersih){
  var lama=el.style.overflow;el.style.overflow='hidden';
  halusAnim(el,bingkai,function(){el.style.overflow=lama;if(bersih)bersih();});
}
function halusTinggi(el,dari,ke,bersih){halusGerakKotak(el,[{height:dari+'px'},{height:ke+'px'}],bersih);}
// kotak yang muncul dari tidak ada (atau hilang sama sekali): jarak luar & dalamnya ikut digerakkan supaya tidak loncat
function halusTumbuh(el,tinggi,keluar,bersih){
  var cs=getComputedStyle(el),sisi=['marginTop','marginBottom','paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'];
  var nol={height:'0px',opacity:0},penuh={height:tinggi+'px',opacity:1};
  sisi.forEach(function(s){nol[s]='0px';penuh[s]=cs[s];});
  halusGerakKotak(el,keluar?[penuh,nol]:[nol,penuh],bersih);
}
function halusMuncul(el,geser,tunda){halusAnim(el,[{opacity:0,transform:'translateY('+(geser||-6)+'px)'},{opacity:1,transform:'none'}],null,tunda?HALUS_LAMA-tunda:0,tunda);}
function halusPudar(el,bersih){halusAnim(el,[{opacity:1},{opacity:0,offset:.75},{opacity:0}],bersih);}
// isi kotak lipat (selain judulnya)
function halusIsi(el){
  if(el.classList.contains('pb-tp-efek'))return [].slice.call(el.querySelectorAll('.pb-tp-efek-isi'));
  return [].filter.call(el.children,function(c){return !c.classList.contains('pbi-kepala')&&c.tagName!=='SUMMARY';});
}
// kotak yang ditutup: isinya tetap tampak (memudar) sampai kotaknya selesai mengempis
function halusMenyusut(el,dari,ke){
  var lipat=el.tagName==='DETAILS';
  el.classList.add('pb-tp-menutup');if(lipat)el.open=true;
  halusTinggi(el,dari,ke,function(){
    el.classList.remove('pb-tp-menutup');
    if(lipat){el.open=false;if(el.classList.contains('pb-tp-adv'))S.lanjutan=false;}
  });
  halusIsi(el).forEach(function(c){halusPudar(c);});
}
function halusPalingBawah(el){for(var n=el.nextElementSibling;n;n=n.nextElementSibling)if(halusTampak(n))return false;return true;}
function halusTerapkan(){
  var p=HALUS_POTRET;HALUS_POTRET=null;
  if(!p||p.lembar!==LEMBAR||!halusBisa())return;
  var pg=LEMBAR.pg,badan=wadahGulir();
  if(pg.getAttribute('data-view')!==p.view){halusGantiTampilan(p);return;}
  if(p.view==='form')return; // isian tampil di laci, kartu tidak digeser
  // layar terpotong ke atas karena isi barunya lebih pendek: posisinya dikembalikan setelah tinggi lama terpasang lagi
  var kejepit=badan.scrollTop<p.gulir-1&&badan.scrollTop>=badan.scrollHeight-badan.clientHeight-1;
  // ukur dulu SEMUA keadaan akhir, baru digerakkan (gerakan yang satu tidak mengacaukan ukuran yang lain)
  var kotak=halusKotak().map(function(el){return {el:el,dulu:p.kotak[halusKunci(el)],h:el.getBoundingClientRect().height,buka:halusBuka(el)};});
  var muncul=[].filter.call(pg.querySelectorAll(HALUS_MUNCUL),function(el){return halusTampak(el)&&p.tampak.indexOf(el)<0;});
  var lipat=[].filter.call(pg.querySelectorAll(HALUS_LIPAT),function(el){return el.hidden&&p.tampak.indexOf(el)>-1&&halusPalingBawah(el);});
  var baris=pg.querySelectorAll('[data-bid^="produk."]');
  kotak.forEach(function(k){
    var el=k.el,d=k.dulu;
    if(p.ketik&&el.contains(p.ketik.el)&&p.ketik.el.offsetHeight&&p.ketik.el.offsetHeight!==p.ketik.h)return; // baris bertambah saat mengetik: biarkan apa adanya
    if(!d||!d.h){if(k.h)halusTumbuh(el,k.h);return;}
    if(d.buka&&!k.buka){halusMenyusut(el,d.h,k.h);return;}
    if(!k.h){if(el.hidden){if(el.classList.contains('pb-tp-galat'))el.textContent=d.el.textContent;el.hidden=false;halusTumbuh(el,d.h,true,function(){el.hidden=true;});}return;}
    if(Math.abs(d.h-k.h)>.5)halusTinggi(el,d.h,k.h);
    if(!d.buka&&k.buka)halusIsi(el).forEach(function(c){halusMuncul(c);});
  });
  lipat.forEach(function(el){el.hidden=false;halusPudar(el,function(){el.hidden=true;});});
  muncul.forEach(function(el){
    var b=el.closest(HALUS_KOTAK),d=b&&p.kotak[halusKunci(b)];
    if(d&&(d.el!==b||!d.h||(!d.buka&&halusBuka(b))))return; // kotaknya digambar ulang atau baru dibuka: sudah ditangani di atas
    halusMuncul(el);
  });
  for(var i=p.baris;i<baris.length;i++)halusMuncul(baris[i]); // kolom produk yang baru ditambahkan
  if(kejepit)gulirKe(p.gulir);
}
/* isian <-> hasil: isi layar diganti seluruhnya. Salinan tampilan lama (halusHantu) ditaruh sebentar di tempat yang sama lalu
   memudar, isi barunya memudar masuk, dan tinggi lembar berubah pelan. */
function halusHantu(){
  var isi=LEMBAR.pg.querySelector('.pb-tp-isi'),badan=wadahGulir();if(!isi||!isi.firstChild)return null;
  var r=isi.getBoundingClientRect(),b=badan.getBoundingClientRect(),el=isi.cloneNode(true);
  el.classList.add('pb-tp-hantu');el.setAttribute('aria-hidden','true');
  [].forEach.call(el.querySelectorAll('[id]'),function(x){x.removeAttribute('id');});
  return {el:el,atas:r.top,kiri:r.left,lebar:r.width,tinggi:Math.max(0,Math.min(r.bottom,b.bottom)-r.top)}; // cukup sampai batas bawah yang tadi terlihat
}
function halusGantiTampilan(p){
  var h=LEMBAR.sec.offsetHeight,g=p.hantu;
  if(Math.abs(h-p.tinggi)>1)halusTinggi(LEMBAR.sec,p.tinggi,h);
  var isi=LEMBAR.pg.querySelector('.pb-tp-isi');if(isi)halusMuncul(isi,10,g?70:0); // menunggu sebentar supaya tidak menumpuk dengan yang lama
  [LEMBAR.el.querySelector('.pbi-bawah'),LEMBAR.cek].forEach(function(el){if(el)halusMuncul(el,10);});
  if(!g)return;
  var el=g.el;LEMBAR.pg.appendChild(el);
  el.style.left='0px';el.style.top='0px';el.style.width=g.lebar+'px';el.style.height=g.tinggi+'px';
  var nol=el.getBoundingClientRect(); // letak titik nol salinan, supaya pas di posisi layar yang lama
  el.style.left=(g.kiri-nol.left)+'px';el.style.top=(g.atas-nol.top)+'px';
  halusAnim(el,[{opacity:1},{opacity:0}],function(){if(el.parentNode)el.parentNode.removeChild(el);},140);
}
function halusGulir(wadah,ke){
  if(!halusBisa()){wadah.scrollTop=ke;return;}
  var dari=0,mulai=0,perilaku=wadah.style.scrollBehavior;wadah.style.scrollBehavior='auto';
  requestAnimationFrame(function langkah(t){
    if(!mulai){mulai=t;dari=wadah.scrollTop;}var x=Math.min(1,(t-mulai)/HALUS_LAMA);
    wadah.scrollTop=dari+(ke-dari)*(1-Math.pow(1-x,3));
    if(x<1)requestAnimationFrame(langkah);else wadah.style.scrollBehavior=perilaku;
  });
}
/* Galeri di belakang lembar: dulu ikut pindah ke dalam lembar (latar jadi hitam), lalu digambar ulang saat ditutup (video
   dimuat lagi = kedip). Sekarang isi galeri dititipkan di tempat yang sama, dan dikembalikan apa adanya saat lembar ditutup. */
function latarGaleri(pg){
  var isi=pg.querySelector('.pb-tp-isi');
  if(pg.getAttribute('data-view')!=='galeri'||!isi||!isi.firstChild)return null;
  var el=document.createElement('div'),wadah=document.createElement('div');
  el.className='pb-tp-latar';el.setAttribute('aria-hidden','true');wadah.className='pb-tp-isi';
  var kepala=['.pb-tp-kembali','.pb-tp-judul','.pb-tp-desk-atas'].map(function(s,n){
    var a=pg.querySelector(s);el.appendChild(a.cloneNode(true));
    return {el:a,sembunyi:a.hidden,teks:n?a.textContent:null,gaya:a.style.cssText}; // tombol Kembali berisi gambar: teksnya jangan ditimpa
  });
  while(isi.firstChild)wadah.appendChild(isi.firstChild);
  el.appendChild(wadah);pg.parentNode.insertBefore(el,pg);
  [].forEach.call(el.querySelectorAll('video'),function(v){try{v.pause();}catch(e){}}); // di balik lembar cukup diam di gambar terakhir
  return {el:el,wadah:wadah,kepala:kepala};
}
function pulihkanGaleri(pg,latar){
  var isi=pg.querySelector('.pb-tp-isi');
  isi.textContent='';
  while(latar.wadah.firstChild)isi.appendChild(latar.wadah.firstChild);
  latar.kepala.forEach(function(k){k.el.hidden=k.sembunyi;if(k.teks!==null)k.el.textContent=k.teks;k.el.style.cssText=k.gaya;});
  pg.setAttribute('data-view','galeri');
  if(latar.el.parentNode){latar.el.parentNode.insertBefore(pg,latar.el);latar.el.parentNode.removeChild(latar.el);}
}

/* ───────── lembar isian: Frame & Produk Editorial (permintaan user, 6 Des 2026) ─────────
   Ketuk \"Pakai template ini\" -> lembar dari bawah berisi SEMUA isian (produk, karakter, skrip) dan satu tombol
   \"Pakai Template\" yang langsung membuat prompt. Halaman isian (#pb-tp-page) dipindah ke dalam lembar: handler
   event-nya ikut terbawa. 7 Des 2026: hasil prompt juga tampil di lembar yang sama (bar bawah: Ubah isian + Salin semua).
   Halaman dikembalikan ke tempat semula hanya saat lembar ditutup. */
var LEMBAR=null;
function skripBeres(){
  if(!S.cara)return false;
  if(skripAI())return !kosong('target')&&adaSkripAI();
  var k=daftarWajib().filter(function(x){return /^(hook|story|cta|narasi)\./.test(x);});
  return k.length>0&&k.every(function(x){return !kosong(x);});
}
// kartu n (1 produk, 2 karakter, 3 skrip) ada di form ini?
function sekAda(n){return !!(LEMBAR&&LEMBAR.pg.querySelector('[data-sek="'+n+'"]'));}
function sekSelesai(n){
  if(n===1)return S.items.every(function(it){return it.produk.trim()&&(it.foto||!skripAI());});
  if(n===2)return !kosong('gender')&&!kosong('age')&&(!T().duo||(!kosong('gender2')&&!kosong('age2')));
  if(n===4)return !S.sendiri.lokasiAset||!kosong('lokasiAset'); // Lokasi Asset: bawaan "AI sesuaikan" selalu beres; tulis sendiri wajib diisi
  if(n===5)return true; // Arahan opsional
  return skripAI()?!kosong('target'):skripBeres();
}
// kartu pertama yang belum lengkap (null kalau semua sudah lengkap)
function sekBelumLengkap(){
  for(var x=0;x<URUT_SEK.length;x++){var n=URUT_SEK[x];if(sekAda(n)&&!sekSelesai(n))return n;}
  return null;
}
function nilaiKartu(n){
  if(n===1){var p=sekSelesai(1);return {ok:p,t:p?S.items.map(function(it){return it.produk.trim();}).join(', '):(S.items.every(function(it){return it.produk.trim();})?'Perlu foto produk':'Perlu diisi')};}
  if(n===4){if(!S.sendiri.lokasiAset)return {ok:true,t:labelDari(lokasiPilihan(),S.lokasiAset)||'AI sesuaikan'};var l=sekSelesai(4);return {ok:l,t:l?S.lokasiAset:'Perlu diisi'};}
  if(n===2){var k=sekSelesai(2);return {ok:k,t:k?labelDari(GENDER,S.gender)+', '+labelDari(USIA,S.age).toLowerCase():'Perlu diisi'};}
  if(n===5)return {ok:true,t:rapikanIsian(S.arahan)||'Opsional'};
  var s3=sekSelesai(3);return {ok:s3,t:s3?(skripAI()?'Dibantu AI':'Sudah diisi'):'Perlu diisi'};
}
// segarkan judul & nilai tiap kartu, buka/tutup sesuai pilihan, dan progres di bawah judul
function segarCek(){
  if(!LEMBAR)return;
  halusSiap();
  LEMBAR.sec.classList.toggle('laci',LEMBAR.pg.getAttribute('data-view')==='form'&&!!LEMBAR.buka);
  if(LEMBAR.buka!==LEMBAR.laciLama){LEMBAR.laciLama=LEMBAR.buka;[].forEach.call(LEMBAR.pg.querySelectorAll('.pb-tp-sek'),function(x){x.classList.toggle('masuk',+x.getAttribute('data-sek')===LEMBAR.buka);});}
  if(LEMBAR.pg.getAttribute('data-view')==='hasil'){
    LEMBAR.cek.innerHTML=T().selfie&&!S.lihat?'':'<b>'+S.hasil.length+'</b> prompt siap'; // belum "Bikin prompt" = belum ada prompt
    if(T().selfie)[1,2,3,4].forEach(function(n){ // p_4–p_8: langkah lipat (p_8 ditambah Jenis outfit = langkah 3), tertutup sampai user membukanya
      var sek=LEMBAR.pg.querySelector('[data-sek="'+n+'"]');if(!sek)return;
      var buka=LEMBAR.buka===n,kep=sek.querySelector('.pbi-kepala');
      sek.classList.toggle('open',buka);if(kep)kep.setAttribute('aria-expanded',String(buka));
    });
    return;
  }
  if(!SIBUK)LEMBAR.go.textContent=labelTombol();
  var ada=0,total=0,nxt=sekBelumLengkap();
  URUT_SEK.forEach(function(n){
    var sek=LEMBAR.pg.querySelector('[data-sek="'+n+'"]');if(!sek)return;
    total++;
    var v=nilaiKartu(n),kep=sek.querySelector('.pbi-kepala'),dot=kep.querySelector('.pbi-dot'),nl=kep.querySelector('.pbi-nilai'),sub=kep.querySelector('.pbi-sub');
    if(v.ok)ada++;
    sek.classList.toggle('open',LEMBAR.buka===n);
    dot.className='pbi-dot'+(v.ok?' ok':'');
    dot.textContent=v.ok?'\u2713':'';
    sek.classList.toggle('nx',nxt===n);
    nl.innerHTML=v.ok?'Selesai':'<i></i>Perlu diisi';
    nl.classList.toggle('need',!v.ok);
    nl.classList.toggle('ok',!!v.ok);
    if(sub)sub.textContent=v.ok?v.t:'';
  });
  // Desain A (8 Des 2026): cincin progres + petunjuk di atas tombol
  LEMBAR.cek.innerHTML='<span class="pbi-ring" role="img" aria-label="'+ada+' dari '+total+' selesai" style="--p:'+(total?Math.round(ada/total*360):0)+'deg"><b>'+ada+'/'+total+'</b></span>';
  LEMBAR.go.classList.toggle('rdy',total>0&&ada===total);
  if(LEMBAR.hint)LEMBAR.hint.textContent=ada<total?'Isi '+(total-ada)+' langkah lagi untuk lanjut':'Semua langkah sudah terisi';
}
// kartu yang sedang terbuka sudah lengkap -> tutup, lalu buka kartu berikutnya yang belum lengkap
function cekFokusSelesai(){} // v28.3: laci tidak pindah otomatis, ditutup lewat "Simpan"
// buka kartu n di lembar (dipakai "Ubah isian" supaya kartu Skrip langsung terbuka)
function bukaKartu(n){
  if(!LEMBAR||!sekAda(n))return;
  LEMBAR.buka=n;segarCek();
}
/* sesuaikan lembar dengan halaman yang sedang tampil di dalamnya: isian (kartu lipat + tombol "Pakai Template")
   atau hasil (judul "N prompt siap" + tombol "Ubah isian" dan "Salin semua"). Selalu mulai dari atas. */
function modeLembar(){
  if(!LEMBAR)return;
  var hasil=LEMBAR.pg.getAttribute('data-view')==='hasil';
  LEMBAR.el.setAttribute('data-mode',hasil?'hasil':'form');
  if(!hasil)LEMBAR.buka=null;
  segarCek();
  var badan=LEMBAR.el.querySelector('.pbi-badan');if(badan)badan.scrollTop=0;
}
function kunciLembar(e){
  if(!LEMBAR)return;
  var laci=LEMBAR.buka&&LEMBAR.pg.getAttribute('data-view')==='form';
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(laci){LEMBAR.buka=null;segarCek();}else batalLembar();}
  else if(laci&&e.key==='Enter'&&e.target.matches('input.pb-tp-in')&&!e.target.closest('[data-sek="3"]')){e.preventDefault();LEMBAR.buka=null;segarCek();}
}
function bukaLembar(){
  var pg=halaman();if(!pg||!pg.parentNode)return;
  if(LEMBAR)tutupLembar();
  EFEK_BUKA=false;
  var t=T();
  var el=document.createElement('div');el.id='pb-tp-isi-lembar';el.setAttribute('data-mode','form');
  el.innerHTML='<div class="pbi-scrim" data-tutup></div>'
    +'<section class="pbi-sec" role="dialog" aria-modal="true" aria-label="'+esc(t.nama)+'">'
    +'<div class="pbi-grab"></div>'
    +'<div class="pbi-atas"><h2>'+esc(t.nama)+'</h2><span class="pbi-hitung"></span><button type="button" class="pbi-x" data-tutup aria-label="Tutup">\u2715</button></div>'
    +(t.selfie?'<p class="pbi-info">'+esc(S.dur+' detik')+'</p>':'')
    +'<div class="pbi-badan"></div>'
    +'<div class="pbi-bawah"><p class="pbi-hint" aria-live="polite"></p><button type="button" class="btn pbi-go pb-gen" data-go>Generate prompt</button>'
    +'<div class="pbi-adsnote" style="text-align:center;margin-top:5px;font-size:11px;color:var(--muted2,#858190);">Ads sehari sekali</div>'
    +'<div class="pbi-bawah-hasil"><button type="button" class="btn ghost pbi-act" data-lb="ubah">Ubah isian</button>'
    +'<button type="button" class="btn ghost pbi-act pb-tp-baru" data-lb="baru" aria-label="Mulai lagi" title="Mulai lagi">'+IKON_BARU+'</button>'
    +'<button type="button" class="btn pbi-act pbi-act-main" data-lb="salin-semua">Salin semua</button></div></div>'
    +'<div class="pbi-laci-scrim" data-laci-tutup></div></section>';
  document.body.appendChild(el);
  var latar=latarGaleri(pg);
  LEMBAR={el:el,pg:pg,asal:pg.parentNode,next:pg.nextSibling,latar:latar,sec:el.querySelector('.pbi-sec'),cek:el.querySelector('.pbi-hitung'),go:el.querySelector('[data-go]'),hint:el.querySelector('.pbi-hint'),buka:null};
  el.querySelector('.pbi-badan').appendChild(pg);
  ['click','input','change'].forEach(function(jenis){el.addEventListener(jenis,halusSiap,true);}); // catat tampilan lama sebelum handler mana pun mengubahnya
  el.addEventListener('click',function(e){
    if(!LEMBAR)return;
    if(e.target.closest('[data-laci-tutup]')){LEMBAR.buka=null;segarCek();return;}
    if(e.target.closest('[data-tutup]')){batalLembar();return;}
    var lb=e.target.closest('[data-lb]');
    if(lb){ // tombol bar bawah saat hasil tampil
      if(SIBUK)return;
      var al=lb.getAttribute('data-lb');
      if(al==='ubah'){if(T().selfie)tutupPrompt();else{S.diHasil=false;ke('form');}}
      else if(al==='salin-semua')salinSemua(lb);
      else if(al==='bikin')bikinPrompt();
      else if(al==='baru')buatBaru();
      return;
    }
    if(e.target.closest('[data-go]')){
      var kos=daftarWajib().filter(function(x){return kosong(x);}),nk=null;
      if(kos.length){for(var q=1;q<=3&&!nk;q++){if(BAGIAN[q]&&BAGIAN[q].indexOf(dasar(kos[0]))>-1&&sekAda(q))nk=q;}}
      LEMBAR.buka=nk||sekBelumLengkap();
      if(kos.length||(skripAI()&&!adaSkripAI()))segarCek();   // kalau masih ada yang kosong, kartunya dibuka dulu. Langsung ke hasil: kartu tidak ditutup dulu, ikut memudar apa adanya
      buat(LEMBAR.go);return;
    }
    var kep=e.target.closest('.pbi-kepala');
    // buka kartu lain atau ubah jumlah produk: batalkan "tutup otomatis" yang masih tertunda dari kolom teks
    if(kep||e.target.closest('[data-aksi="jumlah-tambah"],[data-aksi="jumlah-kurang"],[data-aksi="hapus-produk"],[data-aksi="hapus-foto"],.pb-tp-up-pilih'))clearTimeout(LEMBAR.tunda);
    if(kep){var n=+kep.parentNode.getAttribute('data-sek');LEMBAR.buka=LEMBAR.buka===n?null:n;segarCek();
      if((LEMBAR.buka===1||LEMBAR.buka===5)&&LEMBAR.pg.getAttribute('data-view')==='form'){var f=kep.parentNode.querySelector('input.pb-tp-in');if(f)f.focus({preventScroll:true});}
      return;}
    var tb=e.target.closest('button');
    if(tb&&tb.hasAttribute('data-set')&&tb.closest('.pb-tp-sek'))setTimeout(cekFokusSelesai,0); // pilihan (jenis kelamin, usia, cara) selesai saat diketuk
    segarCek();
  });
  el.addEventListener('input',segarCek);
  // kolom teks dianggap selesai saat fokus keluar, bukan tiap huruf
  var badanEl=el.querySelector('.pbi-badan');
  el.addEventListener('focusout',function(e){
    if(!LEMBAR||LEMBAR.pg.getAttribute('data-view')!=='form'||!e.target.matches('input:not([type=file]),textarea'))return;
    if(e.relatedTarget&&badanEl.contains(e.relatedTarget))return;
    clearTimeout(LEMBAR.tunda);
    LEMBAR.tunda=setTimeout(cekFokusSelesai,150);
  });
  document.addEventListener('keydown',kunciLembar,true);
  if(t.selfie){ // p_4–p_7: tidak ada isian wajib, langsung layar tunggal (langkah tertutup + prompt terlihat)
    el.setAttribute('data-selfie','1');
    if(t.outfit&&!String(S.outfit||'').trim())LEMBAR.buka=3; // p_8: Jenis outfit wajib, langkahnya langsung terbuka
    S.lihat=!!S.diHasil; // prompt baru tampil setelah "Bikin prompt", kecuali sudah pernah dibuat
    var bk=el.querySelector('[data-lb="salin-semua"]');bk.setAttribute('data-lb','bikin');bk.textContent=labelTombol();bk.classList.add('pb-gen');
    if(S.lihat)el.setAttribute('data-lihat','1');
    try{tampilkanHasil(false);if(S.lihat)[].forEach.call(pg.querySelectorAll('.pb-tp-sf-pr'),function(x){x.hidden=false;});}
    catch(e){toast('Gagal membuat prompt: '+(e&&e.message?e.message:'coba lagi'),'error');}
  }else{
    if(S.diHasil)tampilkanHasil(!!S.dariAI);
    else{pg.setAttribute('data-view','form');gambar();modeLembar();}
  }
  LEMBAR.sec.scrollTop=0;
  LEMBAR.siap=true; // gambar pertama tidak dianimasikan (lembarnya sendiri sudah naik pelan); perubahan sesudahnya baru
}
function bikinPrompt(){
  if(tolakOutfitKosong())return; // jenis outfit / dialog p_10 wajib dulu
  var L=LEMBAR;if(!L.pg.querySelector('.pb-tp-sf-pr')||L.el.getAttribute('data-lihat'))return;
  L.buka=null;segarCek();
  L.el.setAttribute('data-lihat','muat');
  var badan=L.el.querySelector('.pbi-badan'),muat=document.createElement('div');
  muat.className='pb-tp-muat';muat.setAttribute('role','status');muat.innerHTML='<i></i>Menyiapkan prompt…';
  badan.appendChild(muat);
  setTimeout(function(){
    muat.remove();
    if(LEMBAR!==L)return; // lembar sudah ditutup
    S.lihat=true;S.diHasil=true;awet();
    [].forEach.call(L.pg.querySelectorAll('.pb-tp-sf-pr'),function(x){x.hidden=false;});
    L.el.setAttribute('data-lihat','1');
    if(T().dua)segarPraP10();
    segarCek();badan.scrollTop=0;
  },2000);
}
function tutupPrompt(){ // "Ubah isian" di layar tunggal: kembali ke step, lalu generate lagi
  S.lihat=false;S.diHasil=false;S.pernah=true;awet();
  LEMBAR.el.querySelector('[data-lb="bikin"]').textContent=labelTombol();
  [].forEach.call(LEMBAR.pg.querySelectorAll('.pb-tp-sf-pr'),function(x){x.hidden=true;});
  LEMBAR.el.removeAttribute('data-lihat');
  segarCek();LEMBAR.el.querySelector('.pbi-badan').scrollTop=0;
}
function tutupLembar(){
  if(!LEMBAR)return null;
  var L=LEMBAR;
  clearTimeout(L.jamTutup);clearTimeout(L.tunda);halusSelesaikan();HALUS_POTRET=null;
  LEMBAR=null;
  document.removeEventListener('keydown',kunciLembar,true);
  if(L.latar){L.pg.classList.add('pb-tp-diam');pulihkanGaleri(L.pg,L.latar);} // pb-tp-diam: galeri tidak "masuk halaman" lagi (tidak kedip)
  else if(L.next&&L.next.parentNode===L.asal)L.asal.insertBefore(L.pg,L.next);else L.asal.appendChild(L.pg);
  if(L.el.parentNode)L.el.parentNode.removeChild(L.el);
  return L.pg;
}
// ditutup dari X / scrim / Esc / Kembali: lembar turun pelan dulu baru dilepas. Isian tetap tersimpan, layar kembali ke galeri
function batalLembar(){
  var L=LEMBAR;
  if(!L||SIBUK||L.tutup)return;
  function lepasLembar(){
    if(LEMBAR!==L)return;
    var pg=tutupLembar();if(!pg)return;
    if(L.latar){segarPintu();siapVideo();} // galeri dikembalikan apa adanya, tidak digambar ulang
    else{pg.setAttribute('data-view','galeri');gambar();}
  }
  if(kurangiGerak()){lepasLembar();return;}
  clearTimeout(L.tunda);halusSelesaikan();HALUS_POTRET=null;
  L.tutup=true;L.el.classList.add('pbi-keluar');
  L.jamTutup=setTimeout(lepasLembar,260); // sedikit lebih lama dari geraknya (240ms) supaya tidak terpotong di ujung
}
/* satu halaman, bisa ditempel di tab Panduan (galeri Template) atau tab Video (isian cepat) */
function lepas(){
  tutupPop(true);
  if(LEMBAR){var pl=tutupLembar();if(pl)pl.setAttribute('data-view','galeri');}
  var pg=$page(),p=pg&&pg.closest('.page');if(!p||!p.classList.contains('pb-tp-on'))return false;
  bungkamSemuaVideo();
  p.classList.remove('pb-tp-on');p.removeAttribute('data-pb-tp');
  return true;
}
function tempel(di,view){
  if(LEMBAR){var pl=tutupLembar();if(pl)pl.setAttribute('data-view','galeri');}
  var pg=halaman(),p=document.getElementById(di),wrap=p&&p.querySelector(':scope > .wrap');if(!pg||!wrap)return false;
  lepas();DI=di;
  pg.classList.remove('pb-tp-diam');
  if(pg.parentNode!==wrap)wrap.appendChild(pg);
  pg.setAttribute('data-view',view);
  p.classList.add('pb-tp-on');
  gambar();gulirKe(0);
  return true;
}
function ingatTampil(v){try{localStorage.setItem(KUNCI_TAMPIL,v);}catch(e){}}
function sedangGenerate(){try{return !!VAI._isGenerating;}catch(e){return false;}}
function bukaRumah(){
  var p=document.getElementById('video');
  if(!p||!p.classList.contains('active'))return;
  if(document.body.classList.contains('pb-tour-active'))return; // tur menjelaskan wizard lama
  if(sedangGenerate()&&!SIBUK)return; // wizard sedang menulis skrip: jangan tutupi prosesnya
  S=isianUntuk('start');
  if(tempel('video','galeri'))ingatTampil('cepat');
}
function bukaMode(m){
  var nav=document.getElementById('ntab-video'),c=chipMode(m);
  if(!nav||!c||c.classList.contains('pb-locked'))return;
  window.pbTemplateTutup();
  switchPage('video',nav);
  if(sedangGenerate())return;
  var kini='';try{kini=VB.refMode;}catch(e){}
  if(kini===m||(m==='uiui'&&kini==='aset'))return; // mode yang sama: biarkan isian yang sudah ada
  var v1=document.getElementById('v1');
  if(v1&&v1.classList.contains('done')){var h=v1.querySelector('.whead');if(h)h.click();}
  c.click();
}
window.pbTemplateBuka=function(){
  var lama=posisiGulir();
  if(tempel('panduan','galeri'))_posisi=lama;
};
window.pbTemplateTutup=function(){
  if(DI!=='panduan'||!lepas())return;
  gulirKe(_posisi);
};
/* dipasang setelah semua script dimuat, dan SEBELUM pemulihan tab terakhir (umum-draft-otomatis.js) */
function pasangTukar(){
  var asli=window.switchPage,tadi='';
  try{tadi=localStorage.getItem(KUNCI_TAMPIL)||'';}catch(e){}
  if(typeof asli!=='function')return;
  var v1=document.getElementById('v1');
  if(v1&&window.MutationObserver)new MutationObserver(segarPintu).observe(v1,{attributes:true,attributeFilter:['class']});
  window.switchPage=function(id){
    if(DI==='video'||id==='video')lepas();
    var r=asli.apply(this,arguments);
    if(id==='video')ingatTampil('wizard');
    return r;
  };
  /* hanya ketukan user di ikon Video (onclick bawaannya sudah jalan duluan) */
  document.addEventListener('click',function(e){if(e.isTrusted&&e.target.closest&&e.target.closest('#ntab-video'))bukaRumah();});
  /* app dibuka lagi dengan tab Video sebagai tab terakhir */
  /* Jangan tunggu 'load' (semua gambar/video selesai): splash bisa hilang duluan dan wizard lama sempat berkedip.
     setTimeout 0 = jalan tepat setelah semua pendengar DOMContentLoaded, termasuk pemulihan tab terakhir. */
  if(tadi!=='wizard'){
    var terpasang=false;
    setTimeout(function(){bukaRumah();var v=document.getElementById('video');terpasang=!!(v&&v.classList.contains('pb-tp-on'));},0);
    window.addEventListener('load',function(){if(!terpasang)bukaRumah();}); // cadangan: hanya kalau pemasangan awal gagal, supaya user yang sudah pindah layar tidak ditarik balik
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pasangTukar);else pasangTukar();

/* ───────── gaya (ditanam di sini supaya app.css tidak diubah) ───────── */
function css(){
  if(document.getElementById('pb-tp-css'))return;
  var st=document.createElement('style');st.id='pb-tp-css';
  st.textContent=[
    /* kartu pintu masuk di tab Panduan */
    '.pb-tp-entry{display:flex;align-items:center;gap:13px;width:100%;margin:0 0 18px;padding:16px 14px 16px 16px;text-align:left;font:inherit;color:var(--text);cursor:pointer;background:var(--surface2);border:1px solid rgba(var(--pulse-rgb),.34);border-radius:var(--radius);-webkit-tap-highlight-color:transparent;}',
    '.pb-tp-entry:active{transform:scale(.985);}',
    '.pb-tp-entry-ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:20px;background:var(--accent-dim-bg);color:var(--accent-2);border:1px solid rgba(var(--pulse-rgb),.35);}',
    '.pb-tp-entry-tx{flex:1;min-width:0;display:block;}',
    '.pb-tp-entry-tx b{display:block;font-size:var(--fs-md2);font-weight:600;letter-spacing:-.2px;}',
    '.pb-tp-entry-tx small{display:block;margin-top:4px;font-size:var(--fs-sm);color:var(--muted);line-height:1.6;}',
    '.pb-tp-entry-go{flex:none;width:18px;height:18px;fill:none;stroke:var(--accent);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    /* kerangka halaman. --pb-tp-b = jarak bar bawah dari tepi layar: tinggi menu bawah (--pb-dock-b) dikurangi padding .app-shell */
    ':root{--pb-tp-b:max(0px,calc(var(--pb-dock-b,0px) - var(--space-7) - var(--safe-b) - 14px));}',
    '#pb-tp-page{display:none;}',
    '#video.pb-tp-on>:not(.wrap){display:none!important;}',
    '.pb-tp-pintu{display:flex;flex-wrap:wrap;gap:9px;margin-bottom:14px;}',
    '.pb-tp-pintu:empty{display:none;}',
    '#pb-tp-page .pb-tp-pintu button,.pb-tp-latar .pb-tp-pintu button{flex:1;min-width:140px;min-height:44px;margin:0;padding:0 14px;border-radius:999px;border:1px solid rgba(var(--pulse-rgb),.4);background:var(--surface2);color:var(--accent-2);font:inherit;font-size:var(--fs-sm);letter-spacing:0;text-transform:none;cursor:pointer;}',
    '.pb-tp-kartu .btn.pb-tp-pakai.pb-tp-pakai-bawah{margin-top:auto;}',
    '.pb-tp-kelompok{margin-top:10px;font-size:var(--fs-md2);font-weight:600;}',
    '.pb-tp-galeri>.pb-tp-kelompok:first-child{margin-top:0;}',
    '.page.pb-tp-on>.wrap>:not(#pb-tp-page):not(.pb-tp-latar){display:none!important;}',
    '.pb-tp-latar [hidden]{display:none!important;}',
    '.page.pb-tp-on #pb-tp-page{display:block;animation:pageIn .22s cubic-bezier(.22,1,.36,1) backwards;}',
    '.page.pb-tp-on[data-pb-tp="form"]>.wrap{padding-bottom:var(--pb-tp-b);}',
    '#pb-tp-page [hidden]{display:none!important;}',
    '.pb-tp-kembali{display:inline-flex;align-items:center;gap:4px;min-height:40px;margin:0 0 14px;padding:0 16px 0 10px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font:inherit;font-size:var(--fs-sm);cursor:pointer;}',
    '.pb-tp-kembali svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    '.pb-tp-judul{font-size:var(--fs-2xl);font-weight:600;letter-spacing:-.4px;margin-bottom:4px;}',
    '.pb-tp-desk-atas{font-size:var(--fs-base);line-height:1.55;margin-bottom:16px;}',
    /* video + foto */
    '.pb-tp-vid{position:relative;background:#000;cursor:pointer;aspect-ratio:9/16;overflow:hidden;}',
    '.pb-tp-vid video{display:block;width:100%;height:100%;object-fit:cover;}',
    '.pb-tp-vid img.pb-tp-tirai,.pb-tp-tile-gambar img.pb-tp-tirai{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;aspect-ratio:auto;border-radius:0;pointer-events:none;}',
    '.pb-tp-tile-gambar::before{z-index:1;}.pb-tp-tile-gambar>span{z-index:2;}',
    '.pb-tp-snd{position:absolute;left:8px;bottom:8px;display:flex;align-items:center;gap:5px;height:26px;white-space:nowrap;padding:0 9px 0 7px;font-size:var(--fs-2xs);color:#fff;background:rgba(0,0,0,.64);border-radius:999px;pointer-events:none;}',
    '.pb-tp-snd svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    '.pb-tp-vid[data-sound="1"] .pb-tp-snd{display:none;}',
    /* lencana kecil di pojok kiri atas video (gaya sama dengan .vbc-note di pratinjau mode) */
    '.pb-tp-lencana-kolom{position:absolute;left:6px;right:6px;top:6px;z-index:2;display:flex;flex-direction:column;align-items:flex-start;gap:4px;}',
    '.pb-tp-lencana{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:3px 8px 3px 6px;border-radius:8px;border:1px solid rgba(217,184,118,.32);background:linear-gradient(135deg,rgba(217,184,118,.16),rgba(217,184,118,.05)),rgba(0,0,0,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.05);color:var(--accent,#D9B876);font-size:10px;line-height:1.25;letter-spacing:.15px;pointer-events:none;}',
    '.pb-tp-lencana svg{flex:none;}',
    '.pb-tp-lencana b{font-weight:600;color:var(--accent-2,#E8CD94);}',
    '.pb-tp-lencana-kolom .pb-tp-lencana{font-size:9px;letter-spacing:0;padding:3px 6px 3px 5px;}',
    '#pb-tp-page img.pb-tp-sheet{object-fit:contain;background:#fff;}',
    '.pb-tp-minis{display:flex;gap:8px;}',
    '.pb-tp-minis figure{flex:1;min-width:0;max-width:62px;text-align:center;}',
    '.pb-tp-minis img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;border:1px solid var(--border-hi);}',
    '.pb-tp-minis figcaption{margin-top:4px;font-size:var(--fs-2xs);color:var(--muted);}',
    '.pb-tp-minis.pb-tp-minis-ket{display:flex;align-items:flex-start;gap:10px;}',
    '.pb-tp-minis-ket figure{flex:none;}',
    /* 23 Des 2026: Asset p_6, label panah di foto wajib + kelompok foto disarankan */
    '.pb-tp-panah{display:block;font-weight:700;color:var(--accent-2);white-space:nowrap;}',
    '.pb-tp-mini-wajib img{outline:2px solid var(--accent-2);outline-offset:-2px;}',
    '.pb-tp-opsi{flex:1 1 100%;display:grid;grid-template-columns:repeat(4,minmax(0,34px));gap:2px 6px;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-minis .pb-tp-opsi figure,.pb-tp-opsi figure{max-width:34px;width:auto;}',
    '.pb-tp-opsi figcaption{display:none;}',
    '.pb-tp-opsi p{grid-column:1/-1;margin:0;font-size:var(--fs-2xs);color:var(--muted);}',
    '.pb-tp-minis-ket .pb-tp-wajib{flex:1;min-width:0;margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--text);}',
    /* Asset p_1 (2 foto): keterangan turun ke baris sendiri di bawah foto supaya tidak terjepit */
    '.pb-tp-minis-ket.pb-tp-minis-2{flex-wrap:wrap;}',
    '.pb-tp-minis-ket.pb-tp-minis-2 .pb-tp-wajib{flex:1 1 100%;}',
    /* galeri */
    '.pb-tp-galeri{display:flex;flex-direction:column;gap:14px;}',
    '.pb-tp-panel{margin:calc(var(--space-8) * -1) calc(var(--space-7) * -1) 8px;padding:16px var(--space-7);background:#1c1e27;border-bottom:2px solid var(--accent-dim);border-radius:0 0 24px 24px;box-shadow:0 12px 24px rgba(0,0,0,.6);}',
    '.pb-tp-panel-judul{margin:0 0 10px;font-size:19px;font-weight:700;text-transform:none;letter-spacing:-.2px;color:var(--text);}',
    '.pb-tp-grup{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:3px;background:var(--bg);border:1px solid var(--border-hi);border-radius:13px;}',
    '.pb-tp-grup-b{min-height:40px;border:0;border-radius:10px;background:none;color:var(--muted);font:inherit;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '.pb-tp-grup-b:only-child{grid-column:1/-1;}',
    '.pb-tp-grup-b.on{background:var(--accent);color:var(--bg);}',
    '.pb-tp-sampul{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;}',
    '.pb-tp-sampul-b{display:flex;align-items:center;gap:8px;min-width:0;padding:6px;text-align:left;border-radius:13px;border:1.5px solid var(--border-hi);background:var(--bg);color:var(--muted);font:inherit;font-size:12.5px;line-height:1.2;cursor:pointer;}',
    '.pb-tp-sampul-b img{flex:none;width:30px;height:40px;object-fit:cover;border-radius:6px;}',
    '.pb-tp-sampul-b.on{border-color:var(--accent);color:var(--text);}',
    '.pb-tp-grup-b:focus-visible,.pb-tp-sampul-b:focus-visible{outline:2px solid var(--accent-2);outline-offset:2px;}',
    '.pb-tp-hd{display:flex;align-items:center;gap:12px;margin:12px 0 -2px;font-size:15px;font-weight:700;}',
    '.pb-tp-hd::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--accent-dim),transparent);}',
    '.pb-tp-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:stretch;}',
    '.pb-fv-cari{margin-top:8px;display:flex;align-items:center;gap:10px;min-height:46px;padding:0 6px 0 15px;border:1px solid var(--border-hi);border-radius:999px;color:var(--muted);}',
    '.pb-fv-cari:focus-within{border-color:var(--accent,#D9B876);color:var(--accent,#D9B876);}',
    '.pb-fv-cari svg,.pb-fv-b svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round;}',
    '.pb-fv-cari input.pb-fv-q{flex:1;min-width:0;margin:0;padding:0;border:0;outline:0;background:none;box-shadow:none;color:var(--text);font:inherit;font-size:16px;}',
    '.pb-fv-x{width:36px;height:36px;border:0;background:none;color:inherit;font-size:20px;}.pb-fv-x[hidden],.pb-tp-sampul[hidden]{display:none!important;}',
    '.pb-fv-isi{display:flex;flex-direction:column;gap:12px;}',
    '.pb-fv-hd{display:flex;justify-content:space-between;}.pb-fv-hd span{color:var(--muted);font-weight:400;}.pb-fv-hd.emas{color:var(--accent-2,#E8CD94);}',
    '.pb-fv-w{position:relative;display:flex;flex-direction:column;min-width:0;}.pb-fv-w>.pb-tp-tile{flex:1;}',
    '.pb-fv-w.fav>.pb-tp-tile{border-color:var(--accent,#D9B876);}',
    '.pb-fv-b{position:absolute;top:40px;right:10px;z-index:4;width:40px;height:40px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(9,9,11,.65);color:#fff;cursor:pointer;}',
    '.pb-fv-w.fav .pb-fv-b{color:var(--accent,#D9B876);}.pb-fv-w.fav .pb-fv-b svg{fill:currentColor;}',
    '.pb-fv-asal{position:absolute;top:10px;left:10px;z-index:4;padding:3px 8px;border-radius:99px;background:rgba(9,9,11,.7);color:#fff;font-size:10px;pointer-events:none;}',
    '.pb-fv-rail{display:flex;gap:10px;overflow-x:auto;padding:10px;border-radius:18px;border:1px solid rgba(217,184,118,.25);background:linear-gradient(rgba(217,184,118,.12),rgba(217,184,118,.03));}',
    '.pb-fv-rail>.pb-fv-w{flex:0 0 112px;}.pb-fv-rail .pb-tp-tile-labels,.pb-fv-rail .pb-tp-tile-jml,.pb-fv-rail .pb-fv-asal{display:none;}',
    '.pb-fv-rail .pb-siap::after{content:"✓"!important;white-space:nowrap;}',
    '.pb-fv-rail .pb-fv-b{top:34px;right:7px;width:32px;height:32px;}',
    '.pb-fv-kosong{padding:40px 10px;text-align:center;color:var(--muted);}.pb-fv-kosong button{margin-top:14px;padding:10px 18px;border:1px solid var(--accent,#D9B876);border-radius:99px;background:none;color:var(--accent,#D9B876);font:inherit;}',
    '#pb-tp-pop{position:fixed;inset:0;z-index:8900;display:flex;align-items:center;justify-content:center;padding:16px;color:var(--text);}',
    '#pb-tp-pop .pb-tp-pop-gelap{position:absolute;inset:0;background:rgba(0,0,0,.72);touch-action:none;animation:pbTpPopGelap .2s ease both;}',
    '#pb-tp-pop .pb-tp-pop-kotak{position:relative;width:100%;max-width:380px;animation:pbTpPopMuncul .26s cubic-bezier(.2,.8,.2,1) both;outline:none;}',
    '#pb-tp-pop .pb-tp-pop-isi{max-height:calc(100vh - 128px);max-height:calc(100dvh - 128px);overflow-y:auto;overscroll-behavior:contain;border-radius:16px;background:var(--bg);}',
    '#pb-tp-pop .pb-tp-pop-isi>.pb-tp-kartu{margin:0;height:344px;height:min(344px,calc(100dvh - 128px));grid-template-rows:minmax(0,1fr);grid-template-columns:42% minmax(0,1fr);}',
    '@media (max-width:340px){#pb-tp-pop .pb-tp-pop-isi>.pb-tp-kartu{grid-template-columns:34% minmax(0,1fr);height:min(384px,calc(100dvh - 128px));}}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-kartu-isi{min-height:0;padding:10px;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-pop-teks{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-nama{margin:0 0 6px;font-size:16px;line-height:1.3;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-desk{margin-top:0;font-size:11.5px;line-height:1.45;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-bahan{margin:8px 0 5px;padding:0;font-size:11.5px;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-minis figure{max-width:46px;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-minis figcaption{margin-top:2px;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-minis-ket{gap:8px;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-minis-ket .pb-tp-wajib{font-size:11px;line-height:1.4;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-minis-ket.pb-tp-minis-4{gap:5px;}', /* 4 foto (Duet): sebaris, supaya keterangan di bawahnya tidak terpotong */
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-minis-4 figure{width:calc((100% - 15px) / 4);min-width:0;}',
    '#pb-tp-pop .pb-tp-pop-isi .pb-tp-minis-4 figure img{width:100%;height:auto;}',
    '#pb-tp-pop .pb-tp-pop-isi .btn.pb-tp-pakai{flex:none;min-height:42px;margin-top:8px;font-size:13px;}',
    '#pb-tp-pop .pb-tp-pop-x{position:absolute;top:-48px;right:0;z-index:3;width:40px;height:40px;margin:0;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.6);color:#fff;font:inherit;font-size:16px;cursor:pointer;}',
    '#pb-tp-pop.keluar{opacity:0;pointer-events:none;transition:opacity .18s ease;}',
    '@keyframes pbTpPopGelap{from{opacity:0;}}',
    '@keyframes pbTpPopMuncul{from{opacity:0;transform:scale(.94);}}',
    '@media (prefers-reduced-motion:reduce){#pb-tp-pop .pb-tp-pop-gelap,#pb-tp-pop .pb-tp-pop-kotak{animation:none;}}',
    '.pb-tp-tile{position:relative;display:flex;flex-direction:column;min-width:0;padding:4px;background:var(--surface);border:1px solid var(--border-hi);border-radius:16px;color:var(--text);font:inherit;cursor:pointer;text-align:left;-webkit-tap-highlight-color:transparent;transition:transform .18s ease,border-color .18s ease,background .18s ease;}',
    '.pb-tp-tile:active{transform:scale(.97);}',
    '.pb-tp-tile:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
    '@media (hover:hover){.pb-tp-tile:hover{border-color:var(--accent-dim);transform:translateY(-2px);}}',
    '.pb-tp-tile.on{border-color:var(--accent);background:var(--accent-dim-bg);}',
    '.pb-tp-tile-pakai{position:absolute;inset:0;z-index:1;display:grid;place-items:center;padding:4px;background:rgba(0,0,0,.58);color:var(--accent-2);font-size:11px;font-weight:700;line-height:1.3;text-align:center;}',
    '.pb-tp-tile-gambar{position:relative;display:block;width:100%;aspect-ratio:9/16;border-radius:12px;overflow:hidden;background:var(--surface2);}',
    '.pb-tp-tile-gambar img,.pb-tp-tile-gambar video{display:block;width:100%;height:100%;object-fit:cover;}',
    '.pb-tp-tile-gambar::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 55%,rgba(0,0,0,.7));}',
    '.pb-tp-tile-play{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;display:grid;place-items:center;border-radius:50%;background:rgba(0,0,0,.38);border:1px solid rgba(255,255,255,.35);color:#fff;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}',
    '.pb-tp-tile-play svg{width:14px;height:14px;margin-left:2px;fill:currentColor;}',
    '.pb-tp-tile-chip{position:absolute;left:6px;bottom:6px;max-width:calc(100% - 12px);padding:3px 7px;border-radius:999px;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.18);color:var(--accent-2);font-size:10px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.pb-tp-tile-labels{display:flex;flex-direction:column;padding:8px 4px 0;}',
    '.pb-tp-tile-label{display:flex;align-items:flex-start;gap:6px;padding:0 0 7px;color:var(--accent-2,#E8CD94);}',
    '.pb-tp-tile-label+.pb-tp-tile-label{border-top:1px solid var(--border-hi);padding-top:7px;}',
    '.pb-tp-tile-label svg{flex:none;width:12px;height:12px;margin-top:2px;}',
    '.pb-tp-tile-label.gaya svg{fill:currentColor;}',
    '.pb-tp-tile-label>span{display:flex;flex-direction:column;min-width:0;}',
    '.pb-tp-tile-label b{font-size:12px;font-weight:800;line-height:1.25;}',
    '.pb-tp-tile-label small{font-size:10px;line-height:1.3;opacity:.7;}',
    '.pb-tp-tile-label.gaya>span>span{font-size:11px;font-weight:500;line-height:1.35;color:var(--text);}',
    '.pb-tp-tile-kaki{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;padding:7px 4px 3px;margin-top:auto;}',
    '.pb-tp-tile-nama{min-width:0;font-size:13px;font-weight:700;letter-spacing:.2px;line-height:1.2;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.pb-tp-tile-jml{flex:none;display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:var(--muted);}',
    '.pb-tp-tile-jml svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}',
    '.pb-tp-tile.on .pb-tp-tile-nama{color:var(--accent-2);}',
    '.pb-tp-tile.on .pb-tp-tile-play,.pb-tp-tile.on .pb-tp-tile-chip{display:none;}',
    '@media (max-width:380px){.pb-tp-tile-chip{font-size:9px;padding:2px 5px;}}',
    '.pb-tp-kartu{display:grid;grid-template-columns:min(46%,220px) minmax(0,1fr);background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;overflow:hidden;}',
    /* video di galeri minimal 9:16, dan ikut memanjang kalau kolom keterangan lebih tinggi (tidak ada celah di bawahnya) */
    '.pb-tp-kartu>.pb-tp-vid{aspect-ratio:auto;align-self:stretch;}',
    '.pb-tp-kartu>.pb-tp-vid::before{content:"";display:block;padding-top:177.78%;}',
    '.pb-tp-kartu>.pb-tp-vid video{position:absolute;inset:0;}',
    '.pb-tp-kartu-isi{display:flex;flex-direction:column;min-width:0;padding:14px 12px 12px;}',
    '.pb-tp-nama{font-size:var(--fs-lg);font-weight:600;letter-spacing:-.3px;}',
    '.pb-tp-desk{margin-top:6px;font-size:var(--fs-sm);color:var(--muted);line-height:1.55;}',
    '.pb-tp-desk-foto{margin-top:0;}',
    '.pb-tp-bahan{margin:auto 0 8px;padding-top:12px;font-size:var(--fs-sm);font-weight:500;}',
    '.btn.pb-tp-pakai[data-pakai]::before{display:none!important;}', /* 1 Jan 2027 (permintaan user): tombol Pakai promptnya tanpa logo P */
    '.pb-tp-kartu .btn.pb-tp-pakai{width:100%;min-height:46px;margin-top:12px;padding:10px 6px;font-weight:600;}',
    '.pb-tp-cat{grid-column:1/-1;padding:11px 14px;border-top:1px solid var(--border);font-size:var(--fs-2xs);color:var(--muted2);line-height:1.55;}',
    '.pb-tp-segera{text-align:center;font-size:var(--fs-sm);color:var(--muted2);}',
    /* Foto 1 + Foto 2 = Hasilnya */
    '.pb-tp-alur{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr) 16px minmax(0,1fr);column-gap:4px;padding:12px 12px 11px;background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;}',
    '.pb-tp-alur figure{min-width:0;text-align:center;}',
    '.pb-tp-alur img,.pb-tp-alur .pb-tp-vid{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;}',
    '.pb-tp-alur figcaption{margin-top:7px;font-size:var(--fs-2xs);line-height:1.4;color:var(--muted);}',
    '.pb-tp-ikr{display:flex;justify-content:center;align-items:flex-start;gap:4px;margin-top:5px;}',
    '.pb-tp-ikb{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;}',
    '.pb-tp-ikb svg{width:24px;height:24px;padding:4px;box-sizing:content-box;border-radius:10px;background:var(--surface2);color:var(--accent-2,var(--text));}',
    '.pb-tp-ikb i{font-style:normal;font-size:var(--fs-2xs);line-height:1.2;color:var(--muted);}',
    '.pb-tp-ikp{padding-top:11px;font-size:14px;font-weight:700;line-height:1;color:var(--muted);}',
    '.pb-tp-alur figcaption b{display:block;font-size:var(--fs-sm);font-weight:600;color:var(--text);}',
    '.pb-tp-alur .pb-tp-snd{left:5px;bottom:5px;width:26px;padding:0;justify-content:center;}',
    '.pb-tp-alur .pb-tp-snd span{display:none;}',
    '.pb-tp-tanda{display:flex;align-items:center;justify-content:center;padding-bottom:38px;font-size:18px;color:var(--muted);}',
    /* tiga bagian isian */
    '.pb-tp-sek{margin-top:28px;}',
    '.pb-tp-h{display:flex;align-items:center;gap:10px;padding-bottom:11px;border-bottom:1px solid var(--border-hi);font-size:var(--fs-lg);font-weight:600;letter-spacing:-.3px;}',
    '.pb-tp-no{position:relative;flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1.5px solid var(--accent);color:var(--accent-2);font-size:var(--fs-sm);font-weight:600;}',
    '.pb-tp-no.pb-tp-beres{background:var(--green);border-color:var(--green);color:transparent;}',
    '.pb-tp-no.pb-tp-beres::after{content:"";position:absolute;left:8.5px;top:5px;width:6px;height:11px;border:solid #06130D;border-width:0 2px 2px 0;transform:rotate(45deg);}',
    '.pb-tp-bid{margin-top:18px;}',
    '.pb-tp-lbl{display:block;margin-bottom:8px;font-size:var(--fs-base);font-weight:500;color:var(--text);}',
    '.pb-tp-ket{margin-top:11px;font-size:var(--fs-sm);color:var(--muted);line-height:1.6;}',
    '.pb-tp-ket+.pb-tp-bid{margin-top:14px;}',
    '.inp.pb-tp-in{min-height:48px;font-size:var(--fs-md);}',
    '.pb-tp-sendiri{margin-top:10px;}',
    '.inp.pb-tp-ta{display:block;width:100%;min-height:90px;resize:vertical;font-size:var(--fs-md);line-height:1.55;}',
    /* tombol pilihan: yang terpilih diberi garis tebal + tanda centang di pojok */
    '.pb-tp-grid{display:grid;gap:9px;}',
    '.pb-tp-g2{grid-template-columns:repeat(2,minmax(0,1fr));}',
    '.pb-tp-g3{grid-template-columns:repeat(3,minmax(0,1fr));}',
    '.pb-tp-g2>.pb-tp-pil:last-child:nth-child(odd){grid-column:1/-1;}',
    '.pb-tp-pil{position:relative;display:flex;flex-direction:column;justify-content:center;gap:2px;min-width:0;min-height:48px;padding:8px 12px;border-radius:12px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font:inherit;font-size:var(--fs-base);line-height:1.3;text-align:left;cursor:pointer;touch-action:manipulation;}',
    '.pb-tp-pil small{font-size:var(--fs-2xs);line-height:1.4;color:var(--muted);}',
    '.pb-tp-g3>.pb-tp-pil{align-items:center;padding:8px 6px;text-align:center;}',
    '.pb-tp-pil-sendiri{border-style:dashed;}',
    '.pb-tp-bulat{display:flex;justify-content:center;gap:34px;}',
    '#pb-tp-page .pb-tp-bulat button{display:flex;flex-direction:column;align-items:center;gap:12px;width:auto;margin:0;padding:0;border:0;background:none;color:var(--muted);font:inherit;font-size:14.5px;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer;touch-action:manipulation;}',
    '.pb-tp-bulat i{display:grid;place-items:center;width:92px;height:92px;border-radius:50%;border:1px solid var(--border-hi);font:400 40px/1 "Newsreader",Georgia,serif;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.07),transparent 60%);transition:.3s;}',
    '#pb-tp-page .pb-tp-bulat button[aria-pressed="true"]{color:var(--accent-2);}',
    '.pb-tp-bulat button[aria-pressed="true"] i{border-color:var(--accent);box-shadow:0 0 0 6px rgba(var(--pulse-rgb),.08),0 0 34px -4px rgba(var(--pulse-rgb),.5);}',
    '.pb-tp-bid[data-bid="gender"]:has(.pb-tp-bulat)>.pb-tp-lbl,.pb-tp-bid:has(.pb-tp-usia)>.pb-tp-lbl,.pb-tp-bid:has(.pb-tp-bulat)>.pb-tp-err,.pb-tp-bid:has(.pb-tp-usia)>.pb-tp-err{text-align:center;}',
    '.pb-tp-salah .pb-tp-bulat i{border-color:rgba(248,113,113,.6);}',
    '.pb-tp-pil[aria-pressed="true"]{border-style:solid;border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);background:rgba(var(--pulse-rgb),.16);color:var(--accent-2);font-weight:600;}',
    '.pb-tp-pil[aria-pressed="true"] small{color:var(--text);font-weight:400;}',
    '.pb-tp-pil[aria-pressed="true"]::before{content:"";position:absolute;top:-6px;right:-5px;width:18px;height:18px;border-radius:50%;background:var(--accent);}',
    '.pb-tp-pil[aria-pressed="true"]::after{content:"";position:absolute;top:-3px;right:1.5px;width:5px;height:9px;border:solid var(--bg);border-width:0 2px 2px 0;transform:rotate(45deg);}',
    '.pb-tp-pil:focus-visible,.pb-tp-vid:focus-visible,.pb-tp-sisa:focus-visible{outline:2px solid var(--accent-2);outline-offset:2px;}',
    /* HP sempit: huruf dan jarak tombol pilihan dirapatkan supaya label tidak turun baris */
    '@media (max-width:374px){.pb-tp-grid{gap:8px;}.pb-tp-pil{padding:8px 9px;font-size:var(--fs-sm);}.pb-tp-g3>.pb-tp-pil{padding:8px 2px;}.pb-tp-snd{left:6px;gap:4px;padding:0 7px 0 6px;}}',
    /* gaya bicara & aksen (sudah ada nilai bawaan) */
    '.pb-tp-lanjut{margin-top:18px;background:var(--surface);border:1px solid var(--border-hi);border-radius:12px;}',
    '.pb-tp-lanjut summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:56px;padding:9px 14px;list-style:none;cursor:pointer;font-size:var(--fs-base);font-weight:500;}',
    '.pb-tp-lanjut summary::-webkit-details-marker{display:none;}',
    '.pb-tp-nada{margin-top:14px;}.pb-tp-nada summary{width:44px;height:44px;display:flex;align-items:center;justify-content:center;list-style:none;cursor:pointer;border:1px solid var(--border-hi);border-radius:12px;background:var(--surface);}',
    '.pb-tp-nada summary::-webkit-details-marker{display:none;}.pb-tp-nada[open] summary{color:var(--accent-2);border-color:var(--accent-2);}',
    '.pb-tp-lanjut summary small{display:block;margin-top:3px;font-size:var(--fs-sm);font-weight:400;color:var(--muted);}',
    '.pb-tp-lanjut summary em{font-style:normal;font-size:var(--fs-sm);color:var(--accent-2);}',
    '.pb-tp-lanjut summary em::after{content:"Ubah";}',
    '.pb-tp-lanjut[open] summary em::after{content:"Tutup";}',
    '.pb-tp-lanjut .pb-tp-bid{margin:0;padding:6px 14px 14px;}',
    /* Keunggulan produk (opsional): kotak lipat bertombol "Tambah", terbuka sendiri kalau sudah ada isinya */
    '.pb-tp-lanjut.pb-tp-opsi summary em::after{content:"Tambah";}',
    '.pb-tp-lanjut.pb-tp-opsi[open] summary em::after{content:"Tutup";}',
    /* skrip */
    '.pb-tp-skrip{display:block;}',
    '.pb-tp-skrip .pb-tp-lbl{display:flex;align-items:baseline;justify-content:space-between;gap:8px;}',
    '.pb-tp-skrip .pb-tp-lbl b{font-weight:600;}',
    '.pb-tp-skrip .pb-tp-lbl small{font-size:var(--fs-sm);font-weight:400;color:var(--muted);}',
    '.pb-tp-bawah{display:flex;justify-content:space-between;gap:10px;margin-top:6px;}',
    '.pb-tp-kata{margin-left:auto;font-size:var(--fs-sm);color:var(--muted);font-variant-numeric:tabular-nums;}',
    '.pb-tp-kata[data-nada="pas"]{color:var(--green);font-weight:600;}',
    '.pb-tp-kata[data-nada="lebih"]{color:var(--warning);}',
    /* isian yang masih kosong setelah "Buat prompt" ditekan */
    '.pb-tp-err{display:none;margin-top:7px;font-size:var(--fs-sm);color:var(--red);}',
    '.pb-tp-bawah .pb-tp-err{margin:0;}',
    '.pb-tp-salah>.pb-tp-err,.pb-tp-salah .pb-tp-err{display:block;}',
    '#pb-tp-page .pb-tp-salah .inp{border-color:var(--red);}',
    '.pb-tp-salah .pb-tp-pil{border-color:rgba(248,113,113,.6);}',
    /* banyak produk: baris nama produk, tombol tambah/hapus, blok per produk */
    '.pb-tp-bid.pb-tp-prow-w{margin-top:10px;}',
    '.pb-tp-prow{display:flex;align-items:center;gap:8px;}',
    '.pb-tp-prow .inp{flex:1;min-width:0;}',
    '#pb-tp-page .pb-tp-hapusp{flex:none;display:grid;place-items:center;width:48px;height:48px;margin:0;padding:0;border-radius:12px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--muted);font:inherit;font-size:15px;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer;touch-action:manipulation;}',
    '#pb-tp-page .pb-tp-jml{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0 0;padding:8px 8px 8px 14px;border-radius:12px;border:1px solid var(--border-hi);}',
    '#pb-tp-page .pb-tp-jml-l{font-size:var(--fs-base);color:var(--text);letter-spacing:0;text-transform:none;}',
    '#pb-tp-page .pb-tp-jml-k{display:inline-flex;align-items:center;gap:6px;}',
    '#pb-tp-page .pb-tp-jml-b{width:40px;height:40px;padding:0;border-radius:10px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--accent-2);font:inherit;font-size:20px;line-height:1;cursor:pointer;touch-action:manipulation;box-shadow:none;}',
    '#pb-tp-page .pb-tp-jml-b:disabled{opacity:.35;cursor:default;}',
    '#pb-tp-page .pb-tp-jml-n{min-width:32px;text-align:center;font-size:var(--fs-base);font-weight:600;color:var(--text);}',
    '#pb-tp-page .pb-tp-tambah{display:block;width:100%;min-height:48px;margin:12px 0 0;padding:0 14px;border-radius:12px;border:1px dashed var(--border-hi);background:none;color:var(--accent-2);font:inherit;font-size:var(--fs-base);letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer;touch-action:manipulation;}',
    '.pb-tp-item+.pb-tp-item{margin-top:22px;padding-top:4px;border-top:1px solid var(--border-hi);}',
    '.pb-tp-itemh{margin:16px 0 0;font-size:var(--fs-base);font-weight:600;color:var(--accent-2);}',
    '.pb-tp-prod{margin:20px 0 10px;font-size:var(--fs-md2);font-weight:600;letter-spacing:-.2px;}',
    /* bar bawah */
    '.pb-tp-bar{position:sticky;bottom:var(--pb-tp-b);z-index:20;margin:28px calc(var(--space-7) * -1) 0;background:var(--surface);border-top:1px solid var(--border-hi);}',
    'html.pb-kb-open .pb-tp-bar{position:static;}', /* saat mengetik, bar tidak menutupi kolom */
    '.pb-tp-prog{height:3px;background:var(--surface3);}',
    '.pb-tp-prog i{display:block;width:0;height:100%;background:var(--green);transition:width .25s;}',
    '.pb-tp-bar-isi{display:flex;align-items:center;gap:12px;padding:10px var(--space-7);}',
    '.pb-tp-sisa{flex:1;min-width:0;min-height:44px;border:0;background:none;color:var(--text);font:inherit;text-align:left;cursor:pointer;}',
    '.pb-tp-sisa b{display:block;font-size:var(--fs-base);font-weight:600;}',
    '.pb-tp-sisa small{display:block;margin-top:2px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:var(--fs-sm);color:var(--muted);}',
    '.pb-tp-bar .btn.pb-tp-buat{flex:none;width:auto;min-width:150px;min-height:48px;margin:0;padding:12px 18px;font-size:var(--fs-md);font-weight:600;}',
    /* hasil */
    '.pb-tp-petunjuk{display:flex;align-items:center;gap:13px;margin-bottom:14px;padding:12px;background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;font-size:var(--fs-sm);color:var(--muted);line-height:1.6;}',
    '.pb-tp-petunjuk .pb-tp-minis{flex:none;}',
    '.pb-tp-petunjuk .pb-tp-minis figure{flex:none;width:48px;}',
    '.pb-tp-petunjuk b{color:var(--text);font-weight:600;}',
    '.pb-tp-petunjuk.pb-tp-ref{flex-direction:column;align-items:stretch;gap:10px;}',
    '.pb-tp-ref-durasi{align-self:flex-end;padding:5px 11px;border-radius:999px;background:#E3C27E;color:#1A1408;font-size:11.5px;font-weight:700;line-height:1.35;}',
    '.pb-tp-ref p{margin:0;color:var(--text);font-weight:600;text-align:center;}',
    '.pb-tp-ref-deret{display:flex;justify-content:center;gap:10px;}',
    '.pb-tp-ref figure{flex:1 1 0;min-width:0;max-width:96px;margin:0;text-align:center;}',
    '.pb-tp-ref-ikon{display:flex;align-items:center;justify-content:center;width:100%;max-width:76px;aspect-ratio:1;margin:0 auto;border-radius:20px;color:#E9CB8B;border:1px solid rgba(227,194,126,.38);background:radial-gradient(120% 90% at 50% 0%,rgba(227,194,126,.22),rgba(227,194,126,.03) 70%),#17161A;box-shadow:inset 0 1px 0 rgba(255,236,190,.14),0 8px 18px rgba(0,0,0,.35);}',
    '.pb-tp-ref-ikon svg{width:56%;height:56%;}',
    '.pb-tp-ref .pb-tp-ref-ops .pb-tp-ref-ikon{border-style:dashed;opacity:.65;}',
    '.pb-tp-ref figcaption{margin-top:6px;font-size:11.5px;line-height:1.35;}',
    '.pb-tp-out{margin-bottom:12px;padding:14px;background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;}',
    '.pb-tp-out.pb-tp-sudah{border-color:rgba(52,211,153,.45);}',
    '.pb-tp-out-atas{display:flex;align-items:center;gap:10px;}',
    '.pb-tp-out h3{flex:1;display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:var(--fs-md2);font-weight:600;}',
    '.pb-tp-out h3 small{font-size:var(--fs-sm);font-weight:400;color:var(--muted);}',
    '.pb-tp-ucap{display:-webkit-box;margin-top:10px;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:3;font-size:var(--fs-base);line-height:1.6;color:var(--muted);}',
    '.pb-tp-out .btn.pb-tp-salin{min-height:48px;margin-top:12px;font-size:var(--fs-md);font-weight:600;}',
    '.pb-tp-out.pb-tp-sudah .btn.pb-tp-salin{color:var(--green);border-color:rgba(52,211,153,.45);}',
    '.pb-tp-isiprompt{margin-top:6px;}',
    '.pb-tp-isiprompt summary{display:flex;align-items:center;min-height:38px;cursor:pointer;font-size:var(--fs-sm);color:var(--muted);}',
    '#pb-tp-page .pb-tp-pre{max-height:260px;overflow:auto;padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border);font-family:\'JetBrains Mono\',ui-monospace,monospace;font-size:var(--fs-xs);line-height:1.65;color:var(--muted);white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text;-webkit-touch-callout:default;}',
    '.pb-tp-aksi{display:grid;grid-template-columns:1fr auto;gap:10px;margin-top:6px;}',
    '.pb-tp-aksi .btn{min-height:48px;margin:0;}',
    '.pb-tp-out .pb-tp-ucap.pb-tp-penuh{display:block;-webkit-line-clamp:unset;color:var(--text);}',
    '.pb-tp-info{margin-top:12px;line-height:1.6;}',
    /* kartu hasil template Frame: tampilan kartu wizard (7 Des 2026) */
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-out.pb-tp-wz{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:16px;background:#141a24;border:1px solid rgba(255,255,255,.08);}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-out.pb-tp-wz.pb-tp-sudah{border-color:rgba(52,211,153,.45);}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-rk-head{display:flex;align-items:center;gap:10px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-rk-no{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.18);font-size:13px;color:#f2f4f7;}',
    // nomor kartu yang prompt-nya pernah disalin: lingkaran hijau (tetap, walau ikon salin sudah kembali)
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-rk-no.pb-tp-beres{background:var(--green,#34D399);border-color:var(--green,#34D399);color:#06130D;font-weight:700;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-rk-judul{flex:1 0 auto;text-align:left;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-rk-judul b{display:block;font-size:15px;font-weight:600;color:#f2f4f7;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-rk-judul small{display:block;font-size:12px;color:#8b93a3;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-wz-wc{flex:0 1 auto;min-width:0;text-align:right;font-size:11.5px;color:#8b93a3;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-wz-wc[data-nada="pas"]{color:#34d399;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-wz-wc[data-nada="lebih"]{color:#e0a05c;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) button.pb-tp-rk-salin{flex:none;display:grid;place-items:center;width:44px;height:44px;min-height:0;margin:0;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:none;box-shadow:none;color:#f2f4f7;cursor:pointer;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) button.pb-tp-rk-salin.pb-tp-next{border-color:var(--accent);color:var(--accent-2);}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-sudah button.pb-tp-rk-salin{border-color:rgba(52,211,153,.45);color:#34d399;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-wz svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) textarea.pb-tp-wz-ta{display:block;width:100%;box-sizing:border-box;margin:0;padding:12px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.06);background:#10141c;color:#e9ebee;font:inherit;font-size:14px;line-height:1.55;resize:none;overflow:hidden;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) textarea.pb-tp-wz-ta:focus{outline:none;border-color:var(--accent);}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) button.pb-tp-rk-lihat{display:flex;align-items:center;justify-content:flex-start;gap:6px;width:100%;min-height:44px;margin:0;padding:10px 0 0;border:0;border-top:1px solid rgba(255,255,255,.08);border-radius:0;background:none;box-shadow:none;color:#8b93a3;font:inherit;font-size:12.5px;letter-spacing:0;text-transform:none;cursor:pointer;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) button.pb-tp-rk-lihat[aria-expanded="true"] svg{transform:rotate(180deg);}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) pre.pb-tp-wz-json{margin:0;max-height:220px;overflow:auto;padding:12px 14px;border-radius:10px;background:#1b2436;border:1px solid rgba(119,140,196,.2);color:#aeb7cc;font-size:12.5px;line-height:1.55;white-space:pre-wrap;word-break:break-word;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) pre.pb-tp-wz-json[hidden]{display:none;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-eq{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:7px;margin:0 0 10px;font-size:12.5px;line-height:1.3;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-eq span{color:#D9B876;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-eq b{padding:4px 11px;border-radius:999px;border:1px solid rgba(217,184,118,.35);background:rgba(217,184,118,.06);font-weight:600;color:#F0D9A0;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-eq b.pb-tp-eq-ok{border-color:rgba(52,211,153,.5);color:#34d399;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-eq b.pb-tp-eq-total{border-color:#F7E6B8;background:linear-gradient(135deg,#F0D9A0,#B8965F);color:#1A1408;font-weight:700;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-out.pb-tp-wz.pb-tp-a{margin-bottom:0;padding:12px 12px 6px;border-radius:18px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-out.pb-tp-wz.pb-tp-a.pb-tp-a-akhir{margin-bottom:12px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-join{position:relative;z-index:1;height:14px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-join::before{content:"";position:absolute;left:50%;top:-1px;bottom:-1px;width:2px;margin-left:-1px;background:#D9B876;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-join i{position:absolute;left:50%;top:50%;width:24px;height:24px;margin:-12px 0 0 -12px;display:grid;place-items:center;border-radius:50%;border:1.5px solid #D9B876;background:var(--surface);color:#F0D9A0;font-style:normal;font-size:16px;line-height:1;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-a .pb-tp-rk-judul{flex:1;display:flex;align-items:baseline;flex-wrap:wrap;gap:0 8px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-a button.pb-tp-rk-salin{display:flex;align-items:center;justify-content:center;gap:6px;width:auto;min-width:136px;height:40px;padding:0 14px;border-radius:999px;font-size:13.5px;font-weight:600;white-space:nowrap;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-a:not(.pb-tp-sudah) button.pb-tp-rk-salin{border-color:#D9B876;background:rgba(217,184,118,.11);color:#F0D9A0;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut-judul{margin:0 0 -3px;font-size:12px;font-weight:600;color:#D9B876;text-align:left;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut{display:flex;gap:24px;margin:0;padding:7px 0 0 7px;list-style:none;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut li{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;flex:0 1 72px;min-width:0;min-height:54px;padding:5px 2px;border-radius:12px;border:1px solid rgba(227,194,126,.42);background:radial-gradient(120% 90% at 50% 0%,rgba(227,194,126,.2),rgba(227,194,126,.03) 70%),#17161A;text-align:center;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut li.pb-tp-urut-ops{border-style:dashed;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut b{position:absolute;top:-8px;left:-8px;display:grid;place-items:center;width:23px;height:23px;border-radius:50%;border:2px solid #141a24;background:linear-gradient(135deg,#F0D9A0,#B8965F);color:#1A1408;font-size:13px;font-weight:800;line-height:1;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut .pb-tp-urut-nama{font-size:11px;font-weight:600;line-height:1.15;color:#f2f4f7;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut small{font-size:10px;line-height:1;color:#8b93a3;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut .pb-tp-ref-ikon{display:flex;width:auto;max-width:none;aspect-ratio:auto;margin:0;border:0;border-radius:0;background:none;box-shadow:none;color:#E9CB8B;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut .pb-tp-ref-ikon svg{width:24px;height:24px;stroke-width:1.9;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-urut svg.pb-tp-urut-ke{position:absolute;left:-22px;top:50%;width:18px;height:18px;margin-top:-9px;stroke-width:2.4;color:#D9B876;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-a-bawah{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:-6px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-a button.pb-tp-rk-lihat{width:auto;min-height:36px;padding:0;border-top:0;}',
    '#pb-tp-page .pb-tp-pensil.pb-tp-ikon{width:36px;padding:0;justify-content:center;}',
    /* template yang contoh videonya belum ada */
    '.pb-tp-vid.pb-tp-kosong{background:var(--surface2);cursor:default;}',
    '.pb-tp-kosong-isi{position:absolute;inset:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:6px;border:1.5px dashed var(--border-hi);border-radius:12px;font-size:var(--fs-sm);line-height:1.45;text-align:center;color:var(--muted);}',
    '.pb-tp-kosong-isi svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;}',
    '.pb-tp-alur .pb-tp-kosong-isi{inset:5px;gap:5px;padding:3px;border-radius:9px;font-size:var(--fs-2xs);}',
    '.pb-tp-alur.pb-tp-alur-1{grid-template-columns:minmax(0,128px) 36px minmax(0,128px);justify-content:center;}',
    /* "Dibantu AI" */
    '.inp.pb-tp-ta.pb-tp-ta-pendek{min-height:72px;}',
    '.pb-tp-ket.pb-tp-ket-foto{margin:0 0 10px;}',
    '.pb-tp-up{display:flex;align-items:center;gap:10px;}',
    '.pb-tp-up-img{flex:none;width:72px;height:72px;object-fit:cover;border-radius:10px;border:1px solid var(--border-hi);}',
    '#pb-tp-page .pb-tp-up-pilih,#pb-tp-page .pb-tp-up-hapus{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin:0;padding:0 16px;border-radius:12px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font:inherit;font-size:var(--fs-base);letter-spacing:0;text-transform:none;cursor:pointer;}',
    '#pb-tp-page .pb-tp-up-pilih{position:relative;flex:1;min-height:64px;border-style:dashed;}',
    '.pb-tp-up-pilih input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;}',
    '.pb-tp-up-pilih:focus-within{outline:2px solid var(--accent-2);outline-offset:2px;}',
    '#pb-tp-page .pb-tp-up-hapus{color:var(--red);}',
    '.pb-tp-galat{margin-top:18px;padding:11px 13px;border-radius:12px;border:1px solid rgba(248,113,113,.4);background:rgba(248,113,113,.1);font-size:var(--fs-sm);line-height:1.55;color:var(--red);}',
    /* tahap 2: baris alat per produk di layar Hasil (pensil + Revisi) */
    '.pb-tp-kepala{margin:22px 0 10px;}',
    '.pb-tp-kepala:first-child{margin-top:0;}',
    '.pb-tp-prodh{display:flex;align-items:center;justify-content:space-between;gap:10px;}',
    '.pb-tp-prod-nama{font-size:var(--fs-md2);font-weight:600;letter-spacing:-.2px;}',
    '.pb-tp-prodh-aksi{display:flex;align-items:center;gap:8px;flex-shrink:0;margin-left:auto;}',
    '.pb-tp-detik{display:flex;align-items:center;gap:6px;}',
    '.pb-tp-prodh+.pb-tp-detik{margin-top:10px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-detik .pb-tp-eq{flex:1;min-width:0;justify-content:flex-start;gap:5px;margin:0;font-size:12px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-detik .pb-tp-eq b{padding:4px 8px;white-space:nowrap;}',
    '.pb-tp-mini{width:64px;height:64px;flex:none;object-fit:cover;border-radius:12px;display:block;}',
    '.pb-tp-itemh,.pb-tp-prod-nama{display:flex;align-items:center;gap:10px;min-width:0;}',
    '.pb-tp-itemh[hidden],.pb-tp-deret[hidden]{display:none;}',
    '.pb-tp-deret{display:flex;gap:10px;overflow-x:auto;margin-top:14px;padding-bottom:4px;}',
    '.pb-tp-deret figure{margin:0;width:88px;flex:none;}',
    '.pb-tp-deret .pb-tp-mini{width:88px;height:88px;}',
    '.pb-tp-deret figcaption{font-size:12px;margin-top:4px;overflow-wrap:anywhere;}',
    '#pb-tp-page .pb-tp-pensil,#pb-tp-page .pb-tp-revisi{display:inline-flex;align-items:center;gap:5px;min-height:36px;margin:0;padding:0 12px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--muted);font:inherit;font-size:var(--fs-sm);letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer;touch-action:manipulation;}',
    '.pb-tp-pensil svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    '#pb-tp-page .pb-tp-pensil.pb-tp-pensil-on{border-color:var(--accent);color:var(--accent-2);}',
    '.pb-tp-pensil-panel,.pb-tp-revisi-panel{margin-top:10px;padding:14px;background:var(--surface);border:1px solid var(--border-hi);border-radius:14px;}',
    '.pb-tp-pensil-panel>.pb-tp-lbl{margin-top:14px;}',
    '.pb-tp-pensil-panel>.pb-tp-lbl:first-child{margin-top:0;}',
    '#pb-tp-page .pb-tp-pensil-reset{display:block;width:100%;min-height:44px;margin-top:16px;padding:0 14px;border-radius:12px;border:1px dashed var(--border-hi);background:none;color:var(--accent-2);font:inherit;font-size:var(--fs-sm);letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer;touch-action:manipulation;}',
    '.pb-tp-revisi-aksi{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;}',
    '.pb-tp-revisi-aksi .btn{min-height:44px;margin:0;}',
    /* efek video: tombol nyala/mati */
    '#pb-tp-isi-lembar .pb-tp-efek{margin:0 0 10px;padding:14px 18px;background:var(--surface,#121215);border:1px solid rgba(255,255,255,.07);border-radius:20px;}',
    '#pb-tp-isi-lembar .pb-tp-efek-kepala{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:32px;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:var(--text,#F2F0EC);font:inherit;text-align:left;text-transform:none;letter-spacing:normal;cursor:pointer;touch-action:manipulation;}',
    '#pb-tp-isi-lembar .pb-tp-efek-judul{margin:0;font-size:16px;font-weight:550;}',
    '#pb-tp-isi-lembar .pb-tp-efek-chev{flex:none;font-size:22px;line-height:1;color:var(--muted,#8B8892);transition:transform .2s;}',
    '#pb-tp-isi-lembar .pb-tp-efek.open .pb-tp-efek-chev{transform:rotate(90deg);}',
    '#pb-tp-isi-lembar .pb-tp-efek:not(.open) .pb-tp-efek-isi{display:none;}',
    '#pb-tp-isi-lembar .pb-tp-efek.open .pb-tp-efek-isi{margin-top:4px;}',
    '#pb-tp-isi-lembar[data-mode="hasil"] .pbi-info-isi{display:none;}',
    '#pb-tp-page .pb-tp-fp-ket{margin:0 0 4px;font-size:11.5px;line-height:1.3;font-weight:550;color:var(--accent-2,#D9B876);letter-spacing:.01em;}',
    '#pb-tp-isi-lembar .pb-tp-sakelar{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:46px;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:var(--text,#F2F0EC);font:inherit;font-size:14px;text-align:left;text-transform:none;letter-spacing:normal;cursor:pointer;}',
    '#pb-tp-isi-lembar .pb-tp-sakelar i{flex:none;position:relative;width:44px;height:26px;border-radius:99px;background:var(--surface3,#202024);border:1px solid rgba(255,255,255,.14);box-sizing:border-box;transition:background .2s;}',
    '#pb-tp-isi-lembar .pb-tp-sakelar i::after{content:"";position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:var(--muted,#8B8892);transition:transform .2s,background .2s;}',
    '#pb-tp-isi-lembar .pb-tp-sakelar[aria-checked="true"] i{background:var(--accent,#D9B876);border-color:var(--accent,#D9B876);}',
    '#pb-tp-isi-lembar .pb-tp-sakelar[aria-checked="true"] i::after{transform:translateX(18px);background:#17130B;}',
    /* lembar isian Frame & Produk Editorial: kartu lipat */
    '#pb-tp-isi-lembar{position:fixed;inset:0;z-index:9000;color:var(--text,#F2F0EC);}',
    '#pb-tp-isi-lembar .pbi-scrim{position:absolute;inset:0;background:rgba(0,0,0,.58);animation:pbiFade .2s ease both;}',
    '#pb-tp-isi-lembar .pbi-sec{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:480px;max-height:90vh;max-height:90dvh;display:flex;flex-direction:column;overflow:hidden;overflow:clip;background:var(--surface,#121215);border:1px solid var(--border-hi,rgba(255,255,255,.14));border-bottom:0;border-radius:28px 28px 0 0;animation:pbiUp .35s cubic-bezier(.2,.8,.2,1) both;}',
    '#pb-tp-isi-lembar .pbi-grab{flex:none;width:40px;height:4px;margin:10px auto 12px;border-radius:9px;background:var(--border-hi,rgba(255,255,255,.14));}',
    '#pb-tp-isi-lembar .pbi-atas{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 20px;}',
    '#pb-tp-isi-lembar h2{margin:0;font-family:Newsreader,Georgia,serif;font-size:26px;font-weight:500;letter-spacing:-.3px;text-transform:none;color:var(--text,#F2F0EC);}',
    '#pb-tp-isi-lembar .pbi-x{flex:none;display:grid;place-items:center;width:40px;height:40px;margin:0;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;color:var(--muted,#8B8892);font:inherit;font-size:16px;letter-spacing:0;text-transform:none;cursor:pointer;}',
    '#pb-tp-isi-lembar .pbi-info{flex:none;margin:6px 20px 0;font-size:13px;color:var(--accent,#D9B876);letter-spacing:.02em;}',
    '#pb-tp-isi-lembar .pbi-cek{flex:none;padding:12px 20px 0;}',
    '#pb-tp-isi-lembar .pbi-prog{display:flex;gap:4px;margin:0 0 8px;}',
    '#pb-tp-isi-lembar .pbi-prog i{flex:1;height:4px;border-radius:9px;background:var(--surface3,#202024);}',
    '#pb-tp-isi-lembar .pbi-prog i.d{background:var(--green,#34D399);}',
    '#pb-tp-isi-lembar .pbi-cnt{margin:0;font-size:13px;color:var(--muted,#8B8892);}',
    '#pb-tp-isi-lembar .pbi-badan{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:12px 20px 8px;}',
    '#pb-tp-isi-lembar .pbi-badan #pb-tp-page{padding:0;}',
    '#pb-tp-isi-lembar #pb-tp-page{display:block!important;animation:none;}',
    '#pb-tp-isi-lembar .pb-tp-kembali,#pb-tp-isi-lembar .pb-tp-judul,#pb-tp-isi-lembar .pb-tp-desk-atas,#pb-tp-isi-lembar .pb-tp-bar,#pb-tp-isi-lembar .pb-tp-alur,#pb-tp-isi-lembar [data-bid="dur"]{display:none!important;}',
    '#pb-tp-isi-lembar .pb-tp-sek{margin:0 0 10px;background:var(--surface,#121215);border:1px solid rgba(255,255,255,.07);border-radius:20px;overflow:hidden;transition:border-color .25s;}',
    '#pb-tp-isi-lembar .pb-tp-sek.open{border-color:var(--accent-dim,#B8965F);}',
    '#pb-tp-isi-lembar .pb-tp-sek>.pbi-kepala{width:100%;display:flex;align-items:center;gap:14px;padding:16px 18px;margin:0;border:0;border-radius:0;background:none;box-shadow:none;color:var(--text,#F2F0EC);font:inherit;font-size:16px;letter-spacing:0;text-transform:none;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '#pb-tp-isi-lembar .pbi-dot{flex:none;display:grid;place-items:center;box-sizing:border-box;width:24px;height:24px;border-radius:50%;border:1.5px solid #FBBF24;color:#06130D;font-size:12px;font-weight:700;}',
    '#pb-tp-isi-lembar .pbi-dot.ok{background:var(--green,#34D399);border-color:var(--green,#34D399);}',
    '#pb-tp-isi-lembar .pbi-nm{flex:1;min-width:0;font-size:16px;font-weight:550;}',
    '#pb-tp-isi-lembar .pbi-nilai{max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:var(--muted,#8B8892);}',
    '#pb-tp-isi-lembar .pbi-nilai.need{color:#FBBF24;}',
    '#pb-tp-isi-lembar .pbi-chev{flex:none;color:var(--muted,#8B8892);font-size:18px;transition:transform .25s;}',
    '#pb-tp-isi-lembar .pb-tp-sek.open .pbi-chev{transform:rotate(90deg);color:var(--accent,#D9B876);}',
    '#pb-tp-isi-lembar .pb-tp-sek>:not(.pbi-kepala){display:none;}',
    '#pb-tp-isi-lembar .pb-tp-sek.open>:not(.pbi-kepala){display:block;padding-left:18px;padding-right:18px;}',
    '#pb-tp-isi-lembar .pb-tp-sek.open{padding-bottom:18px;}',
    '#pb-tp-isi-lembar .pbi-bawah{flex:none;padding:12px 20px calc(14px + var(--safe-b,0px));border-top:1px solid rgba(255,255,255,.07);background:var(--surface,#121215);}',
    '#pb-tp-isi-lembar .btn.pbi-go{display:block;width:100%;min-height:52px;margin:0;font-size:16px;font-weight:600;}',
    '#pb-tp-isi-lembar .pbi-hitung{margin-left:auto;font-size:12px;color:var(--muted,#8B8892);white-space:nowrap;}',
    '#pb-tp-isi-lembar .pbi-hitung b{color:var(--accent-2,#F0D9A0);font-weight:600;}',
    '#pb-tp-isi-lembar .pb-tp-lbl{display:block;margin:16px 0 8px;font-size:11px;font-weight:400;letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#8B8892);}',
    '#pb-tp-isi-lembar .pb-tp-grid{gap:10px;}',
    '#pb-tp-isi-lembar .pb-tp-pil{min-height:0;padding:13px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:var(--surface2,#18181C);color:var(--muted,#8B8892);font-size:14px;text-align:center;align-items:center;}',
    '#pb-tp-isi-lembar .pb-tp-pil small{font-size:11.5px;color:#66636d;}',
    '#pb-tp-isi-lembar .pb-tp-pil[aria-pressed="true"]{border-style:solid;border-color:var(--accent,#D9B876);box-shadow:none;background:var(--accent-dim-bg,rgba(217,184,118,.12));color:var(--accent-2,#F0D9A0);font-weight:600;}',
    '#pb-tp-isi-lembar .pb-tp-pil-sendiri{border-style:solid;}',
    '#pb-tp-isi-lembar .inp,#pb-tp-isi-lembar .pb-tp-in,#pb-tp-isi-lembar .pb-tp-ta{width:100%;background:var(--surface2,#18181C);border:1px solid rgba(255,255,255,.07);border-radius:14px;color:var(--text,#F2F0EC);font:inherit;font-size:16px;padding:13px 14px;outline:none;}',
    '#pb-tp-isi-lembar .inp:focus,#pb-tp-isi-lembar .pb-tp-in:focus,#pb-tp-isi-lembar .pb-tp-ta:focus{border-color:var(--accent,#D9B876);}',
    '#pb-tp-isi-lembar .inp::placeholder,#pb-tp-isi-lembar .pb-tp-ta::placeholder{color:#55525c;}',
    /* kartu Nama produk & Karakter: tanpa label/keterangan ganda, gaya sama dengan preview C */
    '#pb-tp-isi-lembar .pb-tp-ket{display:none!important;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="1"] .pbi-laci>.pb-tp-bid>.pb-tp-lbl{display:none;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="4"] .pbi-laci>.pb-tp-bid>.pb-tp-lbl{display:none;}', /* Lokasi Asset: judul sudah ada di kepala kartu */
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-rd,#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-rg,#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-n{display:none!important;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pb-tp-bid>.pb-tp-lbl{text-align:left;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pb-tp-bid .pb-tp-err{text-align:left;}',
    '#pb-tp-isi-lembar .pb-tp-bulat{display:grid;grid-template-columns:1fr 1fr;gap:10px;}',
    '#pb-tp-isi-lembar .pb-tp-bulat button{width:auto;height:auto;aspect-ratio:auto;border-radius:14px;padding:13px 12px;margin:0;border:1px solid rgba(255,255,255,.14);background:var(--surface2,#18181C);box-shadow:none;color:var(--muted,#8B8892);font:inherit;font-size:14px;}',
    '#pb-tp-isi-lembar .pb-tp-bulat i{display:none;}',
    '#pb-tp-isi-lembar .pb-tp-bulat button[aria-pressed="true"]{border-color:var(--accent,#D9B876);background:var(--accent-dim-bg,rgba(217,184,118,.12));color:var(--accent-2,#F0D9A0);font-weight:600;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-sc{position:static;height:auto;display:flex;gap:8px;margin:6px 0 0;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-sc u,#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-sc s{display:none!important;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-sc button{position:static!important;transform:none!important;flex:1 1 0;min-width:0;width:auto;height:auto;padding:11px 0;margin:0;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:var(--surface2,#18181C);color:var(--muted,#8B8892);font:inherit;font-size:14px;box-shadow:none;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-sc button::before,#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-sc button::after{content:none!important;display:none!important;}',
    '#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-sc button.on,#pb-tp-isi-lembar .pb-tp-sek[data-sek="2"] .pcs-sc button[aria-pressed="true"]{border-color:var(--accent,#D9B876);background:var(--accent-dim-bg,rgba(217,184,118,.12));color:var(--accent-2,#F0D9A0);font-weight:600;}',
    '#pb-tp-isi-lembar .btn.pbi-go{background:linear-gradient(180deg,#2A2216,#1E1911);border:1px solid var(--accent-dim,#B8965F);color:var(--accent-2,#F0D9A0);border-radius:16px;font-weight:600;}',
    /* Desain A (8 Des 2026, pilihan user): cincin progres, status berbentuk pil, garis emas di kartu yang terbuka */
    '#pb-tp-isi-lembar .pbi-ring{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:conic-gradient(var(--accent-2,#F0D9A0) var(--p,0deg),var(--surface3,#202024) 0);}',
    '#pb-tp-isi-lembar .pbi-ring b{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--surface,#121215);font-size:11px;font-weight:600;color:var(--text,#F2F0EC);}',
    '#pb-tp-isi-lembar .pb-tp-sek{--surface2:#0F0F13;border-radius:16px;background:#18181D;}',
    '#pb-tp-isi-lembar .pb-tp-sek.open{border-color:transparent;background:linear-gradient(#18181D,#18181D) padding-box,linear-gradient(140deg,#F0D9A0,#B8965F 40%,#2C2415) border-box;}',
    '#pb-tp-isi-lembar .pb-tp-sek>.pbi-kepala{gap:12px;padding:15px 14px;}',
    '#pb-tp-isi-lembar .pb-tp-sek.open>:not(.pbi-kepala){padding-left:14px;padding-right:14px;}',
    '#pb-tp-isi-lembar .pb-tp-sek.open{padding-bottom:14px;}',
    '#pb-tp-isi-lembar .pbi-laci-judul,#pb-tp-isi-lembar .pbi-simpan,#pb-tp-isi-lembar .pbi-laci-scrim{display:none;}',
    '#pb-tp-isi-lembar .pbi-sec.laci .pbi-laci-scrim{display:block;position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.65);}',
    '#pb-tp-isi-lembar[data-mode="form"] .pbi-sec{min-height:600px;min-height:min(600px,90dvh);}',
    '#pb-tp-isi-lembar[data-mode="form"] .pbi-badan,#pb-tp-isi-lembar[data-mode="form"] .pbi-badan :has(.pbi-laci){position:static!important;transform:none!important;}',
    '#pb-tp-isi-lembar[data-mode="form"] .pb-tp-sek.open{padding-bottom:0;}',
    '#pb-tp-isi-lembar[data-mode="form"] .pb-tp-sek.open>.pbi-laci{position:absolute;left:0;right:0;bottom:0;z-index:6;max-height:92%;overflow-y:auto;overscroll-behavior:contain;padding:20px 16px calc(16px + var(--safe-b,0px));background:#18181D;border-top:1px solid rgba(217,184,118,.5);border-radius:24px 24px 0 0;}',
    '#pb-tp-isi-lembar[data-mode="form"] .pb-tp-sek.masuk>.pbi-laci{animation:pbiUp .25s ease-out;}',
    /* laci Dialog dipatok dari atas: keyboard muncul/tutup hanya memendekkan bagian bawah, isinya tidak bergeser */
    '#pb-tp-isi-lembar[data-mode="form"] .pbi-sec.laci:has(.pb-tp-sek.open[data-sek="3"]){top:calc(env(safe-area-inset-top,0px) + 8px);min-height:0;max-height:none;}',
    '#pb-tp-isi-lembar[data-mode="form"] .pbi-sec.laci .pb-tp-sek.open[data-sek="3"]>.pbi-laci{top:40px;max-height:none;will-change:transform;}',
    '#pb-tp-isi-lembar[data-mode="form"] .pbi-laci .pbi-laci-judul{display:block;margin:0 2px 14px;font-size:22px;}',
    '#pb-tp-isi-lembar[data-mode="form"] .pbi-laci .pbi-simpan{display:block;width:100%;min-height:52px;margin:16px 0 0;border-radius:16px;border:1px solid #A98A52;background:#1E1911;color:#F0D9A0;font:inherit;font-size:16px;font-weight:600;cursor:pointer;}',
    '#pb-tp-isi-lembar[data-mode="form"] .pb-tp-sek[data-sek="2"] .pbi-laci .pcs-sc{display:grid;grid-template-columns:repeat(3,1fr);}',
    '#pb-tp-isi-lembar[data-mode="form"] .pb-tp-sek[data-sek="2"] .pbi-laci .pcs-sc button{border-radius:14px;padding:9px 2px;}',
    '#pb-tp-isi-lembar[data-mode="form"] .pbi-laci .pcs-sc small{display:block;font-size:11.5px;font-weight:400;opacity:.7;}',
    '@media(prefers-reduced-motion:reduce){#pb-tp-isi-lembar[data-mode="form"] .pbi-laci{animation:none!important;}}',
    '#pb-tp-isi-lembar .pbi-nm{display:block;}',
    '#pb-tp-isi-lembar .pbi-sub{display:block;margin-top:1px;font-size:12.5px;font-weight:400;color:var(--muted,#8B8892);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '#pb-tp-isi-lembar .pbi-sub:empty{display:none;}',
    '#pb-tp-isi-lembar .pbi-nilai{flex:none;display:flex;align-items:center;gap:6px;max-width:none;overflow:visible;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:600;}',
    '#pb-tp-isi-lembar .pbi-nilai.need{color:#FBBF24;background:rgba(251,191,36,.09);box-shadow:inset 0 0 0 1px rgba(251,191,36,.22);}',
    '#pb-tp-isi-lembar .pbi-nilai.ok{color:var(--green,#34D399);background:rgba(52,211,153,.08);box-shadow:inset 0 0 0 1px rgba(52,211,153,.2);}',
    '#pb-tp-isi-lembar .pbi-nilai i{width:6px;height:6px;border-radius:50%;background:currentColor;}',
    '#pb-tp-isi-lembar .pb-tp-sek.nx .pbi-nilai i{animation:pbiPl 1.8s ease-in-out infinite;}',
    '@keyframes pbiPl{50%{box-shadow:0 0 0 5px rgba(251,191,36,.16);}}',
    '#pb-tp-isi-lembar .pbi-hint{margin:0 0 10px;text-align:center;font-size:12.5px;color:var(--muted,#8B8892);}',
    '#pb-tp-isi-lembar[data-mode="hasil"] .pbi-hint{display:none;}',
    '#pb-tp-isi-lembar .btn.pbi-go.rdy{background:linear-gradient(135deg,#F0D9A0,#B8965F);border-color:#F7E6B8;color:#1A1408;box-shadow:0 8px 28px rgba(184,150,95,.25);}',
    '@media (prefers-reduced-motion:reduce){#pb-tp-isi-lembar .pb-tp-sek.nx .pbi-nilai i{animation:none;}}',
    /* hasil di dalam lembar (7 Des 2026): bar bawah berganti jadi "Ubah isian" + "Salin semua" */
    '#pb-tp-isi-lembar .pbi-bawah-hasil{display:none;grid-template-columns:1fr;grid-auto-flow:column;grid-auto-columns:auto;gap:10px;}',
    '#pb-tp-isi-lembar .btn.pbi-act.pb-tp-baru,.pb-tp-aksi .btn.pb-tp-baru{display:flex;align-items:center;justify-content:center;gap:8px;width:auto;min-width:56px;padding:0 16px;white-space:nowrap;color:#E9CB8B;border:1px solid rgba(227,194,126,.45);background:rgba(227,194,126,.08);}',
    '#pb-tp-isi-lembar .btn.pb-tp-baru[hidden]{display:none;}',
    '.pb-tp-baru svg{width:22px;height:22px;flex:none;}',
    '#pb-tp-isi-lembar:not([data-selfie]) .btn[data-lb="salin-semua"]{display:none;}',
    '#pb-tp-isi-lembar:not([data-selfie]) .btn[data-lb="baru"]{display:flex;}',
    '#pb-tp-isi-lembar[data-mode="hasil"] .pbi-bawah-hasil{display:grid;}',
    '#pb-tp-isi-lembar[data-mode="hasil"] .btn.pbi-go{display:none;}',
    '#pb-tp-isi-lembar[data-mode="hasil"] .pbi-adsnote{display:none;}',
    '#pb-tp-isi-lembar .btn.pbi-act{display:block;width:100%;min-height:52px;margin:0;padding:12px 10px;border-radius:16px;font-size:16px;font-weight:600;}',
    '#pb-tp-isi-lembar .btn.pbi-act-main{background:linear-gradient(180deg,#2A2216,#1E1911);border:1px solid var(--accent-dim,#B8965F);color:var(--accent-2,#F0D9A0);}',
    '#pb-tp-isi-lembar .pb-tp-petunjuk{margin-top:4px;}',
    '#pb-tp-isi-lembar .pb-tp-aksi{margin-bottom:6px;}',
    '#pb-tp-isi-lembar .pb-tp-out:last-of-type{margin-bottom:12px;}',
    /* foto di samping nama produk */
    '#pb-tp-page .pb-tp-fp{flex:none;position:relative;display:block;}',
    '#pb-tp-page .pb-tp-fp .pb-tp-up-pilih{display:grid;place-items:center;width:50px;height:50px;min-height:0;margin:0;padding:0;overflow:hidden;border-radius:14px;}',
    '#pb-tp-page .pb-tp-fp svg{width:22px;height:22px;fill:none;stroke:var(--accent-2);stroke-width:1.6;stroke-linejoin:round;}',
    '#pb-tp-page .pb-tp-fp .pb-tp-up-img{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0;object-fit:cover;}',
    '#pb-tp-page .pb-tp-fp [hidden]{display:none!important;}',
    '.pb-tp-err-foto{display:none;margin-top:7px;font-size:var(--fs-sm);color:var(--red);}',
    '.pb-tp-prow-w:has(.pb-tp-fp.pb-tp-salah) .pb-tp-err-foto{display:block;}',
    '#pb-tp-page .pb-tp-fp.pb-tp-salah .pb-tp-up-pilih{border-color:var(--red);}',
    '#pb-tp-page .pb-tp-fp.ada svg{display:none;}',
    '#pb-tp-page .pb-tp-fp .pb-tp-up-hapus{position:absolute;top:-7px;right:-7px;width:22px;height:22px;min-height:0;padding:0;border-radius:50%;background:var(--surface,#121215);color:var(--red);font-size:11px;line-height:1;}',
    /* HP sempit: kolom nama produk tetap lega di antara foto dan tombol hapus */
    '@media (max-width:374px){#pb-tp-page .pb-tp-prow{gap:6px;}#pb-tp-page .pb-tp-fp .pb-tp-up-pilih{width:44px;height:44px;}#pb-tp-page .pb-tp-prow .pb-tp-hapusp{width:34px;}}',
    /* "Lanjutan": instruksi tambahan untuk AI */
    '#pb-tp-isi-lembar .pb-tp-adv summary em::after{content:"Buka";}',
    '#pb-tp-isi-lembar .pb-tp-adv[open] summary em::after{content:"Tutup";}',
    '#pb-tp-isi-lembar .pb-tp-adv-isi{padding:0 12px 14px;}',
    '#pb-tp-isi-lembar .pb-tp-adv-isi .pb-tp-in{margin-top:8px;}',
    '#pb-tp-isi-lembar .pb-tp-adv .pb-tp-pil{padding:10px 6px;font-size:13px;}',
    /* p_4–p_7: layar tunggal (langkah lipat + prompt terlihat), 11 Des 2026 */
    '#pb-tp-isi-lembar .pb-tp-sf-isi{padding-top:2px;}',
    '#pb-tp-isi-lembar .pb-tp-sf-f{display:block;}',
    '#pb-tp-isi-lembar .pb-tp-sf-f>.pb-tp-lbl{margin-top:8px;}',
    '#pb-tp-isi-lembar .pb-tp-sf-f+.pb-tp-sf-f>.pb-tp-lbl{margin-top:18px;}',
    '#pb-tp-isi-lembar .pb-tp-sf-ket{margin:8px 0 0;font-size:12.5px;line-height:1.5;color:var(--muted,#8B8892);}',
    '#pb-tp-isi-lembar .pb-tp-hd{display:flex;align-items:center;gap:10px;}',
    '#pb-tp-isi-lembar .pb-tp-hd-in{width:96px;flex:none;text-align:center;font-weight:600;}',
    '#pb-tp-isi-lembar .pb-tp-hd-sat{font-size:14px;color:var(--muted,#8B8892);}',
    '#pb-tp-isi-lembar .pb-tp-sf-pr{margin-top:14px;}',
    '#pb-tp-isi-lembar .pb-tp-sf-f>.pb-tp-lbl b{font-weight:600;color:var(--muted,#8B8892);}',
    '#pb-tp-isi-lembar .pbi-sub.pb-tp-wajib{color:#E5484D;}',
    '#pb-tp-isi-lembar .pb-tp-sf-pr pre.pb-tp-wz-json{max-height:min(46vh,380px);}',
    '#pb-tp-isi-lembar[data-selfie] .pbi-bawah-hasil{grid-template-columns:1fr;}',
    '#pb-tp-isi-lembar[data-selfie] [data-lb="ubah"]{display:none;}',
    '#pb-tp-isi-lembar[data-selfie] .btn[data-lb="baru"]{display:none;}',
    '#pb-tp-isi-lembar[data-selfie][data-lihat="1"] .btn[data-lb="baru"]{display:flex;}',
    '#pb-tp-isi-lembar[data-selfie][data-lihat="muat"] #pb-tp-page{display:none!important;}',
    '#pb-tp-isi-lembar[data-selfie][data-lihat="muat"] :is(.pbi-bawah,#pb-tp-page,.pbi-info){display:none;}',
    '#pb-tp-isi-lembar[data-selfie][data-lihat="1"] :is(.pb-tp-petunjuk,.pb-tp-sek,.pb-tp-efek,.pbi-info,[data-lb="bikin"]){display:none;}',
    '#pb-tp-isi-lembar[data-selfie][data-lihat="1"] .btn[data-lb="ubah"]{display:block;}',
    '.pb-tp-muat{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;min-height:46vh;color:var(--muted,#8B8892);font-size:14px;}',
    '.pb-tp-muat i{width:38px;height:38px;border-radius:50%;border:2px solid rgba(217,184,118,.2);border-top-color:#F0D9A0;animation:pbMuat .8s linear infinite;}',
    '@keyframes pbMuat{to{transform:rotate(360deg);}}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-atas{display:flex;align-items:flex-start;gap:12px;padding-bottom:14px;margin-bottom:12px;border-bottom:1px solid rgba(255,255,255,.08);}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-ref{flex:1;min-width:0;display:flex;gap:10px;}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-ref .pb-tp-ref-ikon svg{width:32px;height:32px;}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-ref figure{display:flex;align-items:center;gap:12px;margin:0;min-width:0;}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-ref .pb-tp-ref-ikon{width:56px;flex:none;margin:0;}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-ref figcaption b{display:block;font-size:14.5px;}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-ref figcaption small{display:block;font-size:12.5px;color:var(--muted,#8B8892);}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-ref.banyak figure{flex:1 1 0;flex-direction:column;gap:6px;text-align:center;}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-ref.banyak figcaption b{font-size:12px;}',
    '#pb-tp-isi-lembar[data-selfie] .pb-tp-sf-atas .pb-tp-rk-salin{flex:none;}',
    '#pb-tp-isi-lembar[data-selfie][data-lihat="1"] .pb-tp-sf-pr{margin-top:4px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-tp-out.pb-tp-wz[hidden]{display:none;}',
    '@keyframes pbiUp{from{transform:translateY(48px);opacity:0;}}',
    '@keyframes pbiFade{from{opacity:0;}}',
    '@media (prefers-reduced-motion:reduce){#pb-tp-isi-lembar .pbi-sec,#pb-tp-isi-lembar .pbi-scrim{animation:none;}}',
    '@media (prefers-reduced-motion:reduce){.page.pb-tp-on #pb-tp-page{animation:none;}.pb-tp-prog i{transition:none;}}',
    /* gerak halus (22 Des 2026): isi kotak tetap tampak selagi mengempis, lembar turun pelan saat ditutup */
    '#pb-tp-isi-lembar .pb-tp-sek.pb-tp-menutup>:not(.pbi-kepala){display:block;padding-left:14px;padding-right:14px;}',
    '#pb-tp-isi-lembar .pb-tp-efek.pb-tp-menutup .pb-tp-efek-isi{display:block;margin-top:4px;}',
    '#pb-tp-isi-lembar .pb-tp-adv.pb-tp-menutup summary em::after{content:"Buka";}',
    '#pb-tp-isi-lembar .pb-tp-out.pb-tp-wz>*{flex-shrink:0;}', /* isi kartu tidak ikut gepeng selagi tingginya digerakkan */
    '#pb-tp-isi-lembar.pbi-keluar{pointer-events:none;}',
    '#pb-tp-isi-lembar.pbi-keluar .pbi-scrim{animation:pbiPergi .24s ease both;}',
    '#pb-tp-isi-lembar.pbi-keluar .pbi-sec{animation:pbiTurun .24s cubic-bezier(.4,0,1,1) both;}',
    '@keyframes pbiPergi{to{opacity:0;}}',
    '@keyframes pbiTurun{to{transform:translateY(48px);opacity:0;}}',
    '#pb-tp-page.pb-tp-diam{animation:none!important;}',
    '#pb-tp-page .pb-tp-hantu{position:absolute;margin:0;overflow:hidden;pointer-events:none;z-index:2;}',
    /* tampilan obrolan */
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-ob{text-transform:none;letter-spacing:normal;font-weight:400;display:flex;gap:9px;align-items:flex-end;margin:12px 0 0;padding-right:34px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-ob.r{flex-direction:row-reverse;padding:0 0 0 34px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-ob-av{width:34px;height:34px;flex:none;border-radius:50%;object-fit:cover;object-position:top;border:1px solid rgba(255,255,255,.19);background:#202024;display:grid;place-items:center;color:#D9B876;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-ob-col{flex:1;min-width:0;display:flex;flex-direction:column;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-ob-nm{font-size:11.5px;color:#8B8892;margin:0 6px 3px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-ob.r .pb-ob-nm{text-align:right;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) textarea.pb-ob-bb{display:block;width:100%;min-height:0;box-sizing:border-box;margin:0;padding:10px 14px;border:1px solid transparent;border-radius:18px 18px 18px 5px;background:#232328;color:#F2F0EC;font:inherit;font-size:15px;line-height:1.45;resize:none;overflow:hidden;field-sizing:content;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) .pb-ob.r textarea.pb-ob-bb{background:#2A2317;color:#F6E8C6;border-radius:18px 18px 5px 18px;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) textarea.pb-ob-bb:focus{outline:none;border-color:#A98A52;}',
    ':is(#pb-tp-page,#pb-tp-isi-lembar) textarea.pb-tp-wz-ta[hidden]{display:none;}'
  ].join('\n');
  document.head.appendChild(st);
}
css();
})();

/* Step Dialog: pelengkap Opsi B (ikon judul kotak, bendera, avatar) */
(function(){var L='#pb-tp-isi-lembar#pb-tp-isi-lembar ';
function u(x){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'+x+'</svg>')+'")';}
function garis(d){return u('<g fill="none" stroke="#F0D9A0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</g>')+' center/19px no-repeat';}
function ikon(sel,d){return sel+'::before{content:"";display:inline-block;width:30px;height:30px;margin-right:11px;vertical-align:middle;border-radius:10px;border:1px solid #D9B87640;background:'+garis(d)+',#D9B8761c}';}
var i,y='';for(i=0;i<14;i++)y+='<rect y="'+(i*24/14)+'" width="24" height="1.8" fill="'+(i%2?'#fff':'#CC0001')+'"/>';
var my=u(y+'<rect width="15" height="13.7" fill="#010066"/><circle cx="6" cy="6.9" r="4" fill="#FC0"/><circle cx="7.3" cy="6.9" r="3.5" fill="#010066"/><circle cx="10.5" cy="6.9" r="2" fill="#FC0"/>');
var c=document.createElement('style');c.textContent=[
 ikon(L+'[data-bid="target"]>.pb-tp-lbl','<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-8 12-8 12 0M16 5a3.5 3.5 0 010 6M18 15c2 1 3 3 3 5"/>'),
 ikon(L+'[data-bid="accent"]>.pb-tp-lbl','<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17-5-5-5-12 0-17"/>'),
 ikon(L+'.pb-tp-adv>summary>span','<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
 L+'[data-bid="accent"] .pb-tp-pil::before{background:'+u('<path fill="#CE1126" d="M0 0h24v12H0z"/><path fill="#fff" d="M0 12h24v12H0z"/>')+' center/cover;box-shadow:0 0 0 1px #ffffff3d}',
 L+'[data-bid="accent"] .pb-tp-pil[data-v="light Malaysian accent"]::before{background:'+my+' center/cover}',
 L+'[data-bid="accent"] [data-bahasa]{display:block;width:100%;margin:0;min-height:52px;padding:0 15px;border:0;border-top:1px solid #ffffff17;border-radius:0;background:none}',
 L+'[data-bid="accent"] [data-bahasa]:not(:placeholder-shown){background:#D9B87618}',
 L+'.cv-ln.w0::before,'+L+'.cv-ln.w1::before{content:"";background-size:cover}',
 L+'.cv-ln.w0::before{background-image:url(data:image/jpeg;base64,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)}',
 L+'.cv-ln.w1::before{background-image:url(data:image/jpeg;base64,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)}',
 '.ob-klip{margin-top:18px}.ob-kepala{display:flex;align-items:baseline;gap:9px;margin-bottom:8px}.ob-kepala b{font:500 20px/1.2 Newsreader,Georgia,serif}.ob-kepala span,.ob-kepala em{font-size:12.5px;font-style:normal;color:#9C98A3}.ob-kepala em{margin-left:auto;font-weight:600}',
 '.ob-meter{height:3px;border-radius:9px;background:#ffffff17;overflow:hidden}.ob-meter i{display:block;height:100%;width:0;background:#D9B876}.ob-klip.lebih em{color:#FBBF24}.ob-klip.lebih .ob-meter i{background:#FBBF24}',
 '.ob-baris{display:flex;gap:11px;align-items:flex-start;margin-top:11px}.ob-baris.w0{--c:#9DC0F0}.ob-baris.w1{--c:#E2BF7C}',
 L+'.ob-av{flex:none;width:44px;height:44px;margin-top:5px;padding:0;border-radius:50%;border:2px solid var(--c);background:center/cover}',
 L+'.w0 .ob-av{background-image:url(data:image/jpeg;base64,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)}',
 L+'.w1 .ob-av{background-image:url(data:image/jpeg;base64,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)}',
 '.ob-sel{flex:1;min-width:0;padding:9px 8px 3px 14px;border-radius:16px;border:1px solid #ffffff17;background:#0E0E12}.ob-sel:focus-within{border-color:var(--c)}.ob-atas{display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:var(--c)}',
 L+'.ob-atas button{border:0;background:none;color:#9C98A3;font-size:18px;line-height:1;padding:0 6px}',
 L+'.ob-sel textarea{field-sizing:content;display:block;width:100%;box-sizing:border-box;padding:4px 0 7px;border:0;outline:0;resize:none;overflow:hidden;background:none;color:#F2F0EC;font:inherit;font-size:16px;line-height:1.45}',
 L+'.ob-tambah{min-height:40px;margin:10px 0 0 55px;padding:0 15px;border-radius:99px;border:1px dashed #ffffff2b;background:none;color:#CFCBD4;font-size:13.5px;font-weight:600}'
].join('');document.head.appendChild(c);})();

/* Opsi C "Ubin Ikon" (31 Des 2026, permintaan user): isi step selain Dialog senada dengan step Dialog. Hanya tampilan (CSS). */
(function(){var L='#pb-tp-isi-lembar#pb-tp-isi-lembar ',G='linear-gradient(180deg,#F4E0AA,#D2AD69)';
function m(d){return "url('data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>')+"')";}
var I={box:'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-7 15-7 16 0',
male:'M10 9a6 6 0 100 12 6 6 0 000-12zM14 11l6-7M14 4h6v6',female:'M12 3a6 6 0 100 12 6 6 0 000-12zM12 15v7M8.5 19h7',smile:'M12 3a9 9 0 100 18 9 9 0 000-18zM8 14q4 4 8 0M9 9v1M15 9v1',
flame:'M12 3c1 5 7 6 7 12a7 7 0 01-14 0c0-3 2-5 3-6 0 2 1 3 2 3-1-4 0-7 2-9z',star:'M11 3q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7zM18 16v5M15.5 18.5h5',low:'M4 9h4l5-4v14l-5-4H4zM17 9q3 3 0 6',bolt:'M13 2L4 14h7l-1 8 9-12h-7z',
mic:'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3',pin:'M12 21s7-6 7-12a7 7 0 00-14 0c0 6 7 12 7 12zM12 7a2 2 0 100 4 2 2 0 000-4z',cam:'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',pen:'M4 20l1-5L16 4a2 2 0 013 3L9 19z'};
var css=[];function r(s,t){css.push(s.split(',').map(function(x){return L+x;}).join(',')+'{'+t+'}');}
function mask(d){return '-webkit-mask:'+m(d)+' center/21px no-repeat;mask:'+m(d)+' center/21px no-repeat';}
/* panel + judul berikon */
var P=[['.pb-tp-sek[data-sek="1"] .pb-tp-bid:not([data-bid])','box'],['[data-bid="dur"]','clock'],['[data-bid^="gender"]','user'],['[data-bid^="age"]','user'],['[data-bid^="nada"]','mic'],['[data-bid="lokasiAset"]','pin'],['[data-bid="lokasi"]','pin'],['[data-bid="lighting"]','star'],['.pb-tp-sek[data-sek="5"] .pb-tp-bid','pen']];
P.forEach(function(p){var s=p[0];
  r(s,'margin-top:11px;padding:0 12px 12px;border:1px solid #ffffff17;border-radius:22px;background:#101014');
  r(s+'>.pb-tp-lbl','display:flex;align-items:center;gap:11px;margin:0;padding:12px 2px;font-size:15px;font-weight:700;color:#F2F0EC;text-transform:none;letter-spacing:0');
  r(s+'>.pb-tp-lbl::before','content:"";flex:none;width:32px;height:32px;background:#F0D9A0;'+mask(I[p[1]]));
});
r('.pb-tp-sek[data-sek="5"] .pb-tp-bid','padding-top:12px');
r('.pb-tp-prow-w','margin:0 0 8px');
/* ubin dua kolom */
var U=['[data-set^="nada"]','[data-set="lokasiAset"]','[data-set="lokasi"]','[data-set="lighting"]'];
var T=U.map(function(x){return '.pb-tp-pil'+x;}).concat(['.pcs-sc button[data-set^="age"]','.pb-tp-pil[data-set^="age"]']);
function t(x){return T.map(function(s){return s+x;}).join(',');}
r('[data-bid^="nada"] .pb-tp-grid,[data-bid="lokasiAset"] .pb-tp-grid,[data-bid="lokasi"] .pb-tp-grid,[data-bid="lighting"] .pb-tp-grid,[data-bid^="age"] .pb-tp-grid,.pb-tp-usia .pcs-sc','display:grid;grid-template-columns:1fr 1fr;gap:8px;height:auto;margin:0;padding:0');
r('.pb-tp-usia .pcs-rd,.pb-tp-usia .pcs-n,.pb-tp-usia .pcs-sc u,.pb-tp-usia .pcs-sc s','display:none');
r(t(''),'position:static;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:8px;width:auto;height:auto;min-height:108px;margin:0;padding:12px;border:1px solid #ffffff17;border-radius:16px;background:#0E0E12;box-shadow:none;transform:none;color:#F2F0EC;font-size:14px;font-weight:700;text-align:left;opacity:1');
r(t(':last-child:nth-child(odd)')+','+t(':nth-last-of-type(1):nth-of-type(odd)'),'grid-column:1/-1;flex-direction:row;align-items:center;min-height:66px');
r(t(' small'),'display:block;margin:0;font-size:12px;font-weight:400;color:#9C98A3');
r(t('::after'),'display:none');
r(t('[aria-pressed="true"]'),'border-color:#D9B876;background:#D9B87618;color:#F2F0EC');
r(t('::before'),'content:"";position:static;flex:none;width:40px;height:40px;border:0;border-radius:13px;transform:none;background:#D9B87626;box-shadow:inset 0 0 0 40px #D9B87600');
var IK={santai:I.smile,marah:I.flame,heboh:I.star,bisik:I.low,panik:I.bolt,ai:I.star,foto:I.cam,'__sendiri':I.pen};
/* ikon di ubin: latar emas muda, ikon digambar sebagai latar */
function ikon(d,w){return "url('data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="'+w+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>')+"')";}
function gambar(sel,d){r(sel+'::before','background:'+ikon(d,'#F0D9A0')+' center/22px no-repeat,#D9B87626');r(sel+'[aria-pressed="true"]::before','background:'+ikon(d,'#17130A')+' center/22px no-repeat,'+G);}
gambar('.pb-tp-pil[data-set="lokasi"]',I.pin);gambar('.pb-tp-pil[data-set="lighting"]',I.star);
Object.keys(IK).forEach(function(k){U.forEach(function(x){gambar('.pb-tp-pil'+x+'[data-v="'+k+'"]',IK[k]);});});
/* usia: angka sebagai ikon */
var A='.pcs-sc button[data-set^="age"],.pb-tp-pil[data-set^="age"]';
function a(x){return A.split(',').map(function(s){return s+x;}).join(',');}
r(a('::before'),'display:grid!important;place-items:center;color:#F0D9A0;font-size:12px;font-weight:700');
r(a('[aria-pressed="true"]::before'),'background:'+G+';color:#17130A');
[['child','5+'],['teenager','15+'],['young','20+'],['adult','30+'],['middle','45+']].forEach(function(u){r(a('[data-v^="'+u[0]+'"]::before'),'content:"'+u[1]+'"!important');});
r('.pcs-sc button[data-set^="age"]:empty::after','content:attr(aria-label);display:block;position:static;background:none;border:0;width:auto;height:auto');
/* jenis kelamin & durasi: tombol geser emas */
var S2='[data-bid^="gender"] .pb-tp-bulat,[data-bid^="gender"] .pb-tp-grid,[data-bid="dur"] .pb-tp-grid';
r(S2,'display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));grid-auto-flow:column;grid-auto-columns:1fr;grid-template-columns:none;gap:0;margin:0;padding:5px;border-radius:21px;background:#0E0E12;border:1px solid #ffffff17');
var B='.pb-tp-bulat button,.pb-tp-pil[data-set^="gender"],.pb-tp-pil[data-set="dur"]';
function b(x){return B.split(',').map(function(s){return s+x;}).join(',');}
r(b(''),'display:flex;flex-direction:row;align-items:center;justify-content:center;gap:8px;width:auto;height:auto;min-height:48px;margin:0;padding:0 8px;border:0;border-radius:16px;background:none;box-shadow:none;color:#9C98A3;font-weight:700;transition:background .25s,color .25s');
r(b('[aria-pressed="true"]'),'background:'+G+';color:#17130A');
r(b('::after')+',.pb-tp-bulat button i','display:none');
r('.pb-tp-pil[data-set="dur"]','flex-wrap:wrap;row-gap:0;padding-top:6px;padding-bottom:6px');
r('.pb-tp-pil[data-set="dur"] small','flex-basis:100%;text-align:center;font-size:11px;font-weight:500;color:inherit');
r(b('::before'),'content:"";position:static;flex:none;width:19px;height:19px;border:0;border-radius:0;background:currentColor');
[['.pb-tp-bulat button[data-v="male"],.pb-tp-pil[data-v="male"]',I.male],['.pb-tp-bulat button[data-v="female"],.pb-tp-pil[data-v="female"]',I.female],['.pb-tp-pil[data-set="dur"]',I.clock]].forEach(function(x){
  r(x[0].split(',').map(function(s){return s+'::before';}).join(','),'-webkit-mask:'+m(x[1])+' center/contain no-repeat;mask:'+m(x[1])+' center/contain no-repeat');});
/* efek video */
r('.pb-tp-efek','border:1px solid #ffffff17;border-radius:22px;background:#101014;overflow:hidden');
r('.pb-tp-efek-judul::before','content:"";display:inline-block;width:32px;height:32px;margin-right:11px;vertical-align:middle;background:#F0D9A0;'+mask('M4 20L15 9M18 3v4M16 5h4M20 11v3'));
r('.pb-tp-efek .pb-tp-efek-kepala','background:none;border:0;box-shadow:none');
r('.pb-tp-prow input::placeholder,.pb-tp-sendiri::placeholder','font-size:13px');
r('[data-bid="lokasiAset"] .pb-tp-pil-sendiri>span','white-space:nowrap');
var c=document.createElement('style');c.textContent=css.join('\n');document.head.appendChild(c);})();

/* 1 Jan 2027: gaya naskah percakapan 2 karakter */
(function(){var c=document.createElement('style');c.textContent=[
 '.nk-klip{border:1px solid #ffffff14;border-radius:18px;background:#18181C;padding:4px 14px 6px;margin-bottom:12px;text-align:left;text-transform:none;letter-spacing:normal;font-weight:400}',
 '.nk-kepala{display:flex;justify-content:space-between;align-items:center;min-height:42px;font-size:12.5px;color:#918E99}.nk-kepala b{font:500 20px Newsreader,Georgia,serif;color:#F2F0EC}',
 '.nk-row{--c:#8FB6EE;display:flex;gap:11px;padding:11px 0;border-top:1px solid #ffffff14}.nk-row:first-child{border-top:0}.nk-row.w1{--c:#D9B876}',
 '.nk-klip button{font:inherit;background:none;border:0;cursor:pointer;color:#918E99}.nk-klip [hidden]{display:none}',
 '.nk-klip .nk-av{width:38px;height:38px;flex:none;border-radius:50%;padding:2px;border:2px solid var(--c);color:var(--c);display:grid;place-items:center}.nk-av img{width:100%;height:100%;border-radius:50%;object-fit:cover}.nk-av svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2}',
 '.nk-isi{flex:1;min-width:0}.nk-meta{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--c)}.nk-meta time{color:#918E99;font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}',
 '.nk-klip textarea.nk-ta{display:block;width:100%;box-sizing:border-box;resize:none;overflow:hidden;field-sizing:content;min-height:26px!important;margin:2px 0 0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none;outline:0;font:inherit;font-size:15.5px;line-height:1.42;color:#F2F0EC}',
 '.nk-klip textarea.nk-ta:focus{box-shadow:0 1px 0 #D9B876}',
 '.nk-klip .nk-del{align-self:flex-end;width:24px;margin-right:-8px;font-size:20px;visibility:hidden}.nk-row:focus-within .nk-del{visibility:visible}',
 '.nk-kaki{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #ffffff14;font-size:12.5px;color:#918E99}.nk-klip .nk-add{min-height:40px;padding:0;color:#F0D9A0;font-weight:700;font-size:14px}.nk-klip .lebih{color:#ff8080}',
 '[data-tpl].pb-siap,.pb-tp-kartu.pb-siap{position:relative}.pb-siap::after{content:"\\2713  Prompt siap";position:absolute;left:8px;top:8px;z-index:3;padding:5px 10px;border-radius:99px;background:linear-gradient(180deg,#F4E0AA,#D2AD69);color:#17130A;font-size:12px;font-weight:800;pointer-events:none}'
].join('');document.head.appendChild(c);})();
/* tanda "Prompt siap" di galeri */
function segarSiap(){
  [].forEach.call(document.querySelectorAll('[data-tpl],[data-pakai]'),function(b){
    var k=b.getAttribute('data-tpl')||b.getAttribute('data-pakai'),ada=false;
    try{ada=SIMPAN[k]?!!SIMPAN[k].diHasil:!!localStorage.getItem('pb_tpl_hasil_'+k);}catch(e){}
    (b.closest('.pb-tp-kartu')||b).classList.toggle('pb-siap',ada);
  });
}
new MutationObserver(function(m){if(m.some(function(x){return x.addedNodes.length||x.removedNodes.length;}))requestAnimationFrame(segarSiap);}).observe(document.documentElement,{childList:true,subtree:true});
