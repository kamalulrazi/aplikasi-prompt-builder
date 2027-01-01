// fitur/video-film-pendek.js — "Bikin Film Pendek" (tab Akun & Panduan).
// 23 Des 2026 (permintaan user): TAMPILAN TIDAK TERPISAH LAGI. Diskusi dengan AI ada di dalam kartu adegan (AI menulis dialog
// langsung ke kartu), tombol "Buat prompt" dan halaman "Prompt siap" dihapus. Ketuk "Prompt" di kartu = AI mengisi deskripsi/suara
// pemain yang masih kosong + alur adegan itu, lalu prompt-nya muncul di kartu yang sama. Catatan lama di bawah yang menyebut
// halaman hasil / "Buat prompt" / kolom diskusi sudah tidak berlaku.
// User mengisi pemain, foto lokasi, dan dialog, lalu dapat SATU prompt video per adegan (foto 1 = lokasi, foto 2 dst = pemain).
// Storyboard sudah DIHAPUS (22 Des 2026). Alur cerita per detik ditulis AI (Gemini) saat "Buat prompt"; detik dan dialog disusun aplikasi.
// Catatan lama di bawah yang menyebut storyboard / prompt foto tidak berlaku lagi.
// S.dialog = adegan 1, S.lanjut = daftar adegan lanjutan [{id,tutup,baris:[]}].
//
// DETIK (20 Des 2026, permintaan user): "detik" SELALU dihitung otomatis dari jumlah kata
// (KATA_PER_DETIK kata = 1 detik), dihitung ulang realtime tiap user mengetik (lihat
// dialogFoto(); badge detik per baris di layar isian dihapus 21 Des 2026), BUKAN dari urutan baris. 1 baris TIDAK SAMA DENGAN 1 detik:
// satu baris dialog boleh berisi kata berapa pun, dan tombol "Tambah baris" hanya menambah satu
// baris dialog kosong — jumlah baris dibatasi oleh MAKS_KATA (bukan MAKS_BARIS), sebab cuma
// jumlah kata yang membatasi durasi. BARIS_ADEGAN (8 baris x KATA_PER_DETIK kata = 24 kata = 8 detik) dipakai KHUSUS
// oleh AI: tiap adegan buatan AI dibuat pas segitu (lihat mintaDiskusi()). AI sekarang menulis SATU CERITA UTUH: user cukup memilih
// jumlah adegan (stepper "Adegan" di panel AI, tanpa batas sejak 22 Des 2026) dan semua adegan dibuat bersambung.
//
// DUA PROMPT PER ADEGAN (permintaan user, 24 Des 2026): kartu menampilkan prompt storyboard (promptVideo) lalu prompt video (promptFilm).
//
// PROMPT STORYBOARD (permintaan user, 24 Des 2026): prompt per adegan yang dulu untuk video sekarang meminta STORYBOARD: kalimat pembuka
// "bikin story board ..." ditambahkan di TEMPLAT_BAWAAN.video, isi lainnya (termasuk suara, alur per detik, musik) tetap. Nama promptVideo dipertahankan.
//
// ATURAN DARI USER (jangan diubah tanpa diminta):
//  - Kalimat storyboard (promptVideo) boleh direvisi sejak 24 Des 2026 (izin user). Kalimat promptFilm() milik user: JANGAN tambah
//    instruksi apa pun. Yang boleh berubah hanya nomor foto, nama, deskripsi, suara (hanya prompt video), dan dialog.
//    Format "deskripsi:", "suara:" (hanya di prompt video), "dialog:", dan "musik:" (musik hanya di prompt video) dari contoh user.
//  - SUARA PEMAIN (permintaan user, 20 Des 2026): tiap kartu pemain punya kolom "Suara" (teks bebas, ikon mikrofon) di bawah Deskripsi.
//    Isinya ikut Simpan pemain (`pb_film_pemain_v1`, ikut tersinkron ke akun) dan draf. Di prompt VIDEO (adegan 1 dan lanjutan) suara tampil
//    sebagai baris "suara: ..." di bawah "deskripsi:" tiap pemain; kolom kosong = barisnya tidak ditulis. Prompt FOTO (storyboard dan
//    lanjutan) tidak memuat suara karena gambar tidak bersuara. Mengubah suara TIDAK membatalkan "Storyboard sudah jadi" (storyboard tidak
//    berubah). AI cerita dan AI revisi ikut membaca suara pemain supaya gaya bicaranya cocok. Tanpa kalimat keterangan di layar.
//  - SUARA DIBANTU AI (permintaan user, 20 Des 2026): di samping kolom Suara ada tombol ikon AI (tanpa tulisan). AI (Gemini) menulis suara pemain
//    itu dari data yang sudah diisi (deskripsi, dialog pemain itu dan yang menyebut/ditujukan ke dia, arah cerita, pemain lain, foto kalau ada);
//    suara yang sudah ditulis user dipertahankan lalu dilengkapi. Hasilnya masuk ke kolom Suara (user boleh mengubah) dan ikut draf; permanen
//    setelah Simpan pemain. Tidak ada data sama sekali = berhenti dengan pesan singkat (lihat bantuSuara()). AI deskripsi dan AI suara TERPISAH:
//    masing-masing punya tombol dan status sibuk sendiri (sibukPemain[id] = deskripsi, sibukPemain['s'+id] = suara), boleh jalan bersamaan;
//    tombol Simpan/Buat prompt menunggu semuanya.
//  - RIWAYAT AI (permintaan user, 20 Des 2026): tiap kali user minta bantu AI lagi di kolom Deskripsi atau Suara, hasilnya DITAMBAH ke daftar
//    versi kolom itu (p.rw.d / p.rw.s = {l:[teks], i:posisi}, ikut draf, maks MAKS_RIWAYAT, tidak ikut Simpan pemain). Tulisan user yang ada
//    sebelum AI jalan ikut dicatat sebagai versi awal supaya bisa dikembalikan. Kalau versinya 2 atau lebih, muncul pemilih "< 2/3 >" (tombol
//    chevron + hitungan, tanpa kalimat keterangan): < dan > memindah isi kolom ke versi sebelum/sesudahnya (lihat geserRw()). Deskripsi
//    yang dipindah mengikuti aturan mengetik deskripsi (storyboard dianggap belum jadi); suara tidak.
//    PEMILIH VERSI UNTUK SEMUA ISIAN AI (permintaan user, 20 Des 2026): selain Deskripsi dan Suara, pemilih "< 2/3 >" yang sama ada di
//    (a) tombol "Revisi" tiap adegan: versi isi baris adegan itu (S.rwAdegan[kunciAdegan] = {l:[[baris]], i}), dan
//    (c) di bawah tombol "Tulis dengan AI": versi SELURUH cerita (S.rwCerita = {l:[{d,t1,s1,l:[{t,s,b}]}], i}; ikut mengganti cerita baru maupun
//    "Lanjutkan cerita"). Versi disimpan tanpa id baris (id dibuat baru saat dipakai); memindah versi cerita menyusun ulang semua adegan dan mengosongkan
//    riwayat revisi per adegan. Tulisan/ketikan user yang belum tercatat dicatat dulu di ujung daftar sebelum pindah versi supaya tidak hilang
//    (pindahRw()). Memindah versi adegan 1 atau cerita membuat "Storyboard sudah jadi" dianggap belum jadi; adegan lanjutan tidak.
//  - EDIT PROMPT (permintaan user, 19 Des 2026): ikon pensil di tiap kartu prompt membuka editor berisi PROMPT YANG SUDAH JADI
//    (nama, deskripsi, dan dialog sudah terisi). User boleh menambah atau mengubah apa pun, termasuk dialog. Hasil simpan
//    hanya berlaku untuk kartu itu dan dipakai oleh tombol Salin. Kalau isian di halaman isian berubah (prompt dasarnya
//    ikut berubah), editan lama otomatis dibuang. Disimpan di localStorage `pb_film_ubahan_v1` (hanya perangkat ini).
//    Tombol "kembalikan bawaan" mengembalikan prompt buatan aplikasi. Kalimat BAWAAN tetap persis seperti di atas
//    (lihat TEMPLAT_BAWAAN); templat lama di `pb_film_templat_v1` dibuang otomatis (tidak ada lagi tombol edit templat).
//  - PEMAIN (permintaan user, 20 Des 2026): pengisian pemain TIDAK tampil sendiri. Di samping label "Pemain" hanya ada logo pemain kecil
//    (htmlBagianPemain); isiannya (kartu pemain, Tambah pemain, Simpan) baru muncul setelah logo diketuk. Tombol Simpan menyimpan nama dan
//    deskripsi DAN FOTO semua pemain di `pb_film_pemain_v1` dan menutup panel. Key itu masuk PB_SYNC_KEYS (akun-login-firebase.js), jadi ikut
//    tersinkron ke akun Gmail yang login dan muncul lagi di perangkat lain dengan Gmail yang sama. Foto pemain dikecilkan dulu (maks
//    SISI_FOTO px, JPEG) lalu disimpan sebagai data URL di dalam JSON itu. Foto yang belum di-Simpan hanya pratinjau di layar.
//    Pemain tersimpan dipakai terus: isian baru (kosong() / "Mulai baru") langsung berisi mereka. Mengetik di panel tetap langsung masuk
//    ke draf seperti biasa; yang membedakan hanya Simpan = jadi pemain tetap. Panel dibuka otomatis kalau "Buat prompt" atau AI
//    terhenti karena nama pemain kosong (kolomnya tersembunyi). Tetap tanpa kalimat keterangan di layar.
//  - DIBANTU AI (permintaan user, 20 Des 2026): tiap kartu pemain punya tombol "Dibantu AI" di bawah kolom Deskripsi. AI (Gemini) mencari data
//    yang sudah diisi user di fitur ini (deskripsi yang sudah ditulis, dialog pemain itu dan dialog yang menyebut/ditujukan ke dia, arah cerita,
//    nama + deskripsi pemain lain), lalu menulis deskripsi pemain itu ke kolom Deskripsi (lihat bantuDeskripsi()). Foto pemain (kalau ada)
//    ikut dikirim sebagai data tambahan; kalau isian belum ada sama sekali, foto jadi satu-satunya sumber. Tidak ada isian dan tidak ada foto =
//    berhenti dengan pesan singkat. Deskripsi yang sudah ditulis user dipertahankan lalu dilengkapi. Hasilnya tidak disimpan permanen sampai
//    user menekan Simpan (sama seperti mengetik sendiri). Tanpa kalimat keterangan di layar: hanya ikon + label "Dibantu AI".
//  - REVISI ADEGAN (permintaan user, 20 Des 2026): tiap adegan (diketik sendiri atau buatan AI) punya tombol "Revisi" di bawah barisnya
//    (adegan kosong ditolak dengan pesan singkat). User menulis perubahan yang diinginkan, AI menulis ulang HANYA adegan itu (dialognya diganti) dan tetap nyambung dengan adegan
//    sebelum dan sesudahnya yang sudah ada (lihat htmlObrol() dan kirimObrol()). Adegan lain, pemain, dan tanda Penutup/Bersambung tidak berubah.
//    Revisi adegan 1 membatalkan "storyboard sudah jadi" (seperti mengetik dialog adegan 1); revisi adegan lanjutan tidak. Selama AI menulis,
//    "Buat prompt" dan tombol AI lain menunggu. Tanpa kalimat keterangan di layar.
//  - Prompt foto lanjutan adegan (promptLanjut) juga kalimat milik user: "lanjutkan adegan story board dari foto N yang kukirim",
//    N = storyboard = foto setelah semua pemain. Dialognya sendiri (S.lanjut), terpisah dari dialog adegan pertama.
//  - HALAMAN HASIL (permintaan user, 20 Des 2026): SATU ADEGAN = SATU KARTU. Di kartu itu ada 2 ikon: ikon pertama storyboard (prompt foto),
//    ikon kedua video. Ketuk ikon video = isi kartu berganti ke prompt video, ketuk ikon storyboard = kembali ke prompt foto. Yang tampil
//    di bawah ikon (foto yang diupload, kotak prompt, Salin, Google Flow, pensil edit) ikut berganti sesuai ikon yang aktif.
//    Kunci tetap seperti dulu: ikon video adegan 1 terkunci sampai "Storyboard sudah jadi" ditekan (lalu kartu otomatis pindah ke video);
//    kartu adegan lanjutan terkunci penuh sampai itu. Ikon yang aktif hanya keadaan tampilan (tabAdegan), tidak disimpan di draf.
//    Urutan prompts[] tidak berubah: 0 foto, 1 video, lalu per adegan lanjutan: foto lanjutan (genap), video lanjutan (ganjil).
//  - TAMPILAN ISIAN DIALOG (permintaan user, 21 Des 2026):
//    (1) AKORDEON ADEGAN: tiap adegan = kartu yang dibuka/ditutup lewat kepalanya; hanya SATU adegan terbuka sekaligus (membuka adegan 5
//        otomatis menutup yang lain). S.buka = kunci adegan terbuka (0 = adegan 1, id adegan lanjutan, null = semua tertutup), ikut draf supaya
//        kembali ke adegan terakhir. Kepala kartu yang tertutup tetap menampilkan nomor, hitungan kata, bar kata (merah kalau kelebihan),
//        foto kecil pembicara, dan baris dialog pertama (bukaAdegan()).
//    (2) SATU KOLOM DIALOG per adegan: baris-baris dialog tidak lagi berupa kotak terpisah; semuanya satu lembar (.pb-fp-lembar), tiap baris =
//        foto pemain + nama + ucapan. Ketuk foto = ganti pembicara, Enter = baris baru (pembicara berikutnya otomatis), Backspace di baris
//        kosong = hapus baris, tempel dialog "Nama: ucapan" per baris langsung terurai jadi baris-baris (tempel()).
//    (3) Kolom "ke siapa" (d.kepada) DIHAPUS: dialog Rin cukup "Rin", tidak ada lagi "Rin ke Aleena" di layar, prompt, maupun jawaban AI.
//        Akibatnya pemain yang HANYA mendengarkan ikut masuk prompt kalau punya barisnya sendiri (gerakan dalam kurung, lihat ATURAN_UCAPAN).
//    (4) Kata bernomor satu per satu dan badge detik per baris DIHAPUS dari layar isian (batas 24 kata tetap dihitung per adegan).
//    (5) Foto pemain tampil di dialog (layar isian dan halaman hasil) lewat htmlAvatar(); tanpa foto = huruf pertama nama di atas warna pemain.
//    Tetap tanpa kalimat keterangan di layar.
//  - DIBANTU AI DI TIAP BARIS DIALOG (permintaan user, 21 Des 2026): di kepala tiap baris dialog ada ikon AI kecil (tanpa tulisan). Diketuk = muncul
//    2 pilihan di bawah baris: "Dialog" (AI menulis ucapan baris itu) dan "Scene" (AI menulis keterangan gerakan/ekspresi pemain, ditulis DALAM
//    KURUNG di depan ucapan dan tidak dihitung sebagai kata). Lihat bantuBaris(), pisahTeks(), gabungTeks(). Dialog hanya mengganti ucapan,
//    Scene hanya mengganti kurungnya; tulisan user yang sudah ada dipakai sebagai dasar. Ucapan paling banyak 8 kata dan tidak
//    melewati sisa jatah MAKS_KATA adegan itu. Hanya satu baris ditulis AI sekaligus (sibukBaris).
//  - Video 8 detik = dialog maksimal 24 kata (dihitung per adegan, kata TIDAK lagi ditampilkan satu per satu bernomor).
//    Tulisan dalam (kurung) tidak dihitung. Kurung dipakai untuk gerakan pemain, mis. "(aleena menatap jendela mendengarkan)"; baris boleh hanya
//    berisi gerakan (pemain yang mendengarkan) atau gerakan + ucapan; AI cerita dan AI revisi diberi tahu lewat ATURAN_UCAPAN (permintaan user, 20 Des 2026).
//  - TAMPILAN (permintaan user, 18 Des 2026): TIDAK ADA kalimat deskripsi, petunjuk, atau contoh di layar
//    (termasuk placeholder yang berisi contoh). User harus langsung paham dari bentuk tampilannya saja:
//    label pendek, ikon, nomor, warna, dan urutan. Jangan menambah keterangan baru; kalau ada yang kurang jelas,
//    ubah bentuknya, jangan tambah tulisan. Tombol "Isi pakai contoh" dan "Mulai baru" ada di menu titik tiga.
//
// Kolom isian SENGAJA tidak diberi atribut `id`: umum-draft-otomatis.js memotret semua
// field ber-id di dalam #app-shell. Draf disimpan sendiri di pb_film_draft_v1 (teks saja; foto tidak
// masuk draf). Foto pemain baru disimpan/disinkronkan lewat tombol Simpan di panel pemain (lihat atas);
// foto lokasi hanya pratinjau di layar dan tidak disimpan/dikirim ke mana pun.
(function(){
  var KATA_PER_DETIK=3, MAKS_KATA=24, MAKS_BARIS=8, BARIS_ADEGAN=8, MAKS_ADEGAN=Infinity, MAKS_PEMAIN=6, MAKS_SUARA=120, MAKS_RIWAYAT=10, KUNCI='pb_film_draft_v1', KUNCI_PEMAIN='pb_film_pemain_v1', SISI_FOTO=360;
  var halaman=null, S=null, foto={}, fotoLokasi='', fotoLokasiData='', sibukPr=null, galatAdg={}, prompts=[], SIBUK=false, galatAI='', fotoProses=[]; // foto = {idPemain: data URL kecil}; fotoProses = foto yang sedang dikecilkan
  // keadaan tampilan saja (tidak disimpan di draf)
  var sibukPemain={}; // {idPemain:true} selama tombol "Dibantu AI" di kartu pemain itu sedang menulis deskripsi
  var revisiTeks={}, sibukRevisi=null; // revisiTeks = usulan per adegan; sibukRevisi = adegan yang sedang ditulis AI (0 = adegan 1, 'baru' = adegan berikutnya)
  var pilihBuka=null; // id baris yang daftar pembicaranya (foto pemain) sedang terbuka
  var aiBarisBuka=null, sibukBaris=null; // aiBarisBuka = id baris yang menu AI-nya (Dialog / Scene) sedang terbuka; sibukBaris = id baris yang sedang ditulis AI
  var orang='', menuBuka=false, aiBuka=false, pemainBuka=false, promptBuka={}, geserSetelah=null, edit=null, promptPanel=null, dasar=[], ubahan={}, tabAdegan={}; // edit = {idx,teks,galat} selama editor prompt terbuka; dasar = prompt buatan aplikasi; ubahan = {idx:{dasar,teks}}; tabAdegan = {noAdegan-1: 'foto'|'video'} ikon yang sedang aktif di tiap kartu adegan (kosong = 'foto')
  // warna tiap pemain menurut urutannya: bulatan foto, nama pembicara, dan nomor kata
  var WARNA=['217,184,118','125,183,240','242,155,181','116,211,174','185,160,245','244,166,114'];

  // GERAKAN DALAM KURUNG (permintaan user, 20 Des 2026): isi dialog boleh memuat gerakan/ekspresi pemain dalam tanda kurung, mis.
  // "(aleena menatap jendela mendengarkan)". Pemain yang sedang mendengarkan boleh hanya berisi gerakan; kalau ia berbicara, ucapannya ikut ditulis
  // ("(menatap jendela) ucapan"). Tulisan dalam kurung tidak dihitung sebagai kata (kata()), jadi batas 24 kata tetap hanya untuk ucapan.
  // Dipakai AI cerita dan AI revisi (permintaan user, 24 Des 2026): dialog WAJIB mengisi 8 detik penuh, 1 detik = KATA_PER_DETIK kata.
  var MIN_KATA_AI=22; // cadangan kalau sampai percobaan terakhir AI tidak pernah tepat MAKS_KATA
  var ATURAN_UCAPAN='Isi "teks" adalah ucapan yang wajar dan utuh. Video berdurasi 8 detik dan 1 detik = '+KATA_PER_DETIK+' kata, jadi total ucapan adegan ini WAJIB TEPAT '+MAKS_KATA+' kata, tidak boleh kurang dan tidak boleh lebih. '
    +'Supaya pas, buat panjang tiap baris kelipatan 3 kata (3, 6, atau 9 kata), lalu hitung ulang totalnya sebelum menjawab. '
    +'Boleh menyelipkan gerakan atau ekspresi pemain dalam tanda kurung, singkat saja, contoh: (menatap jendela) lalu ucapannya. '
    +'Pemain yang hanya mendengarkan boleh berisi gerakan dalam kurung tanpa ucapan. Tulisan dalam kurung tidak dihitung sebagai kata. ';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

  // ── ikon (garis tipis, warna ikut teks) ─────────────────────────
  function ik(isi,kelas){return '<svg class="pb-fp-i'+(kelas?' '+kelas:'')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+isi+'</svg>';}
  var IKON={
    kirim:ik('<path d="M4.5 12l15-7.5-5 15-3-6z"/><path d="M11.5 13.5l8-9"/>'),
    kunci:ik('<circle cx="8" cy="15" r="4.5"/><path d="M11.3 11.7L20 3M16 7l3 3M13.5 9.5l2 2"/>'),
    kembali:ik('<polyline points="15 6 9 12 15 18"/>'),
    maju:ik('<polyline points="9 6 15 12 9 18"/>'),
    plus:ik('<path d="M12 5v14M5 12h14"/>'),
    kurang:ik('<path d="M5 12h14"/>'),
    silang:ik('<path d="M6 6l12 12M18 6L6 18"/>'),
    panah:ik('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    centang:ik('<polyline points="5 12.5 10 17.5 19 7.5"/>'),
    lingkaran:ik('<circle cx="12" cy="12" r="8.5"/>'),
    pensil:ik('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    ulang:ik('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'),
    gembok:ik('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    gembokKecil:ik('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>','pb-fp-tab-kunci'),
    storyboard:ik('<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 12h17M12 4v8"/>'),
    video:ik('<rect x="3" y="6.5" width="13" height="11" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3z"/>'),
    prompt:ik('<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M8 9l3 3-3 3M13 15h3"/>'),
    salin:ik('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V7.5A2.5 2.5 0 0 1 7.5 5H15"/>'),
    luar:ik('<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
    ai:ik('<path d="M12 3.5l1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6L5.7 9.8l4.6-1.7z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
    titik:ik('<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>'),
    sampah:ik('<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>'),
    mic:ik('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
    kamera:ik('<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2a1 1 0 0 0 .8-.4l.9-1.2a1 1 0 0 1 .8-.4h3.6a1 1 0 0 1 .8.4l.9 1.2a1 1 0 0 0 .8.4h1.2A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.3"/>'),
    orang:ik('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5"/>'),
    pemain:ik('<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.5-3.3 3-5 6-5s5.5 1.7 6 5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M16.6 14.6c2.6-.1 4.5 1.3 5 4.4"/>'),
    pin:ik('<path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
    gambar:ik('<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17l4.5-4.5 3.5 3.5 3-3 4 4"/>'),
    bawah:ik('<polyline points="6 9 12 15 18 9"/>'),
    atas:ik('<polyline points="6 15 12 9 18 15"/>'),
    bicara:ik('<path d="M5 5.5h14a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-6l-4.5 3.5V17H5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2z"/>'),
    adegan:ik('<rect x="3.5" y="9.5" width="17" height="10.5" rx="2.5"/><path d="M4 9.5l15-5 1 3.2M9 7.8l2 3M14 6.2l2 3"/>'),
    putar:ik('<path d="M12 3a9 9 0 1 0 9 9"/>','pb-fp-spin')
  };

  // ── API KEY GEMINI MILIK USER (22 Des 2026) ─────────────────────
  // Kalau diisi: SEMUA panggilan AI fitur ini langsung ke Google memakai key itu (biayanya ke key user, tidak lewat
  // Worker, tidak dicatat di statistik pemilik aplikasi). Key gagal = tampil pesan, TIDAK diam-diam pindah ke Worker.
  // Kosong = seperti biasa lewat Worker. Key hanya disimpan di perangkat ini (tidak ikut PB_SYNC_KEYS / draf).
  var KUNCI_GK='pb_film_gemini_key_v1', GK_URL='https://generativelanguage.googleapis.com/v1beta/models/';
  var gkBuka=false, gkKetik='', gkPesan='', gkCek=false;
  function gkAmbil(){try{return localStorage.getItem(KUNCI_GK)||'';}catch(e){return '';}}
  function gkGalat(status,teks){
    if(status===429)return 'Kuota API key kamu habis, coba lagi nanti.';
    if(status===401||status===403||(status===400&&/API[ _]?key/i.test(teks||'')))return 'API key kamu ditolak Google.';
    if(status===404)return 'Model AI tidak tersedia untuk API key kamu.';
    if(status>=500)return 'Server Google sedang sibuk, coba lagi.';
    return 'AI gagal ('+status+'), coba lagi.';
  }
  async function gkFetch(url,opsi,ms){
    var ctl=new AbortController(), tm=setTimeout(function(){ctl.abort();},ms);
    opsi.signal=ctl.signal;
    try{var r=await fetch(url,opsi);return {status:r.status,ok:r.ok,teks:await r.text()};}
    catch(e){throw new Error('Tidak bisa tersambung ke Google, cek internet.');}
    finally{clearTimeout(tm);}
  }
  // bentuk balikannya sama dengan _vbStreamClaudeJSONWithRetryModel: {resp:{ok,status}, rawText}
  // Semua pemakaian AI (lewat Worker maupun key milik user) dicatat di statistik biaya dan cache.
  var aiJalan=0, aiLama=null; // panggilan bersamaan: label lama dipulihkan setelah yang terakhir selesai
  // Pesan gagal panggilan AI lewat Worker. Penolakan karena lokasi jaringan dijelaskan, bukan cuma angka (1 Jan 2027).
  function gagalAI(r){
    var st=(r&&r.resp&&r.resp.status)||0;
    if(_vbIsRegionBlock(st,r&&r.rawText))return new Error(_VB_REGION_SINGKAT);
    if(!st)return new Error('AI tidak bisa dijangkau dari jaringan ini. '+_pbSaranDns());
    return new Error('AI gagal ('+st+'), coba lagi.');
  }
  async function panggilAI(bagian,sistem,maks,ms){
    if(!aiJalan++)aiLama=[_vbCurrentSessionId,_vbCurrentSessionLabel,_vbCurrentSessionTotal,_vbCurrentCallMode,_vbCurrentCallProdukCount,_vbCurrentCallFotoCount];
    _vbStartUsageSession('Film Pendek',1);_vbCurrentCallMode='film';_vbCurrentCallProdukCount=1;
    _vbCurrentCallFotoCount=bagian.filter(function(p){return !p.text;}).length;
    try{return await kirimAI(bagian,sistem,maks,ms);}
    finally{if(!--aiJalan){_vbCurrentSessionId=aiLama[0];_vbCurrentSessionLabel=aiLama[1];_vbCurrentSessionTotal=aiLama[2];_vbCurrentCallMode=aiLama[3];_vbCurrentCallProdukCount=aiLama[4];_vbCurrentCallFotoCount=aiLama[5];}}
  }
  async function kirimAI(bagian,sistem,maks,ms){
    var key=gkAmbil(), model=PB_AI_MODELS.gemini.id;
    if(!key)return _vbStreamClaudeJSONWithRetryModel(model,bagian,null,null,sistem,false,maks,ms);
    var r=await gkFetch(GK_URL+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
      body:JSON.stringify({systemInstruction:{parts:[{text:sistem}]},contents:[{role:'user',parts:bagian}],generationConfig:{maxOutputTokens:maks}})},ms);
    if(!r.ok){
      try{_vbLogUsageEvent('generate','film',null,0,{model:'gemini',failed:true,status:r.status});}catch(e){}
      throw new Error(gkGalat(r.status,r.teks));
    }
    try{
      var u=JSON.parse(r.teks).usageMetadata||{}, dariCache=u.cachedContentTokenCount||0;
      _vbTrackUsage({input_tokens:Math.max(0,(u.promptTokenCount||0)-dariCache),output_tokens:(u.candidatesTokenCount||0)+(u.thoughtsTokenCount||0),cache_creation_input_tokens:0,cache_read_input_tokens:dariCache},{model:model});
    }catch(e){console.warn('[film] catat pemakaian gagal:',e);}
    var teks='';
    try{teks=JSON.parse(r.teks).candidates[0].content.parts.filter(function(p){return !p.thought;}).map(function(p){return p.text||'';}).join('');}catch(e){}
    return {resp:{ok:true,status:200},rawText:JSON.stringify({candidates:[{content:{parts:[{text:teks}]}}]})};
  }
  // Simpan = cek dulu ke Google (hanya membaca info model, tidak memakai token)
  async function gkSimpan(){
    if(gkCek)return;
    var key=gkKetik.replace(/[\s"'`]/g,'');
    if(!key){gkPesan='Isi API key dulu.';gambar();return;}
    if(/[^\x21-\x7e]/.test(key)){gkPesan='API key tidak sah.';gambar();return;}
    gkCek=true;gkPesan='';gambar();
    try{
      var r=await gkFetch(GK_URL+PB_AI_MODELS.gemini.id,{headers:{'x-goog-api-key':key}},30000);
      if(!r.ok)throw new Error(gkGalat(r.status,r.teks));
      localStorage.setItem(KUNCI_GK,key);gkKetik='';
    }catch(e){gkPesan=(e&&e.message)||'Gagal menyimpan.';}
    finally{gkCek=false;if(terbuka())gambar();}
  }
  function gkHapus(){
    tanya('Hapus API key ini?','Ya, hapus',function(){try{localStorage.removeItem(KUNCI_GK);}catch(e){}gkKetik='';gkPesan='';gambar();});
  }
  function htmlTombolKey(){
    return '<button type="button" class="pb-fp-chip pb-fp-gk-t'+(gkAmbil()?' ada':'')+(gkBuka?' on':'')+'" data-aksi="gk" aria-label="API key Gemini'+(gkAmbil()?' (aktif)':'')+'" aria-expanded="'+(gkBuka?'true':'false')+'">'+IKON.kunci+'</button>';
  }
  function htmlKey(){
    if(!gkBuka)return '';
    var k=gkAmbil();
    return '<div class="pb-fp-gk">'
      +(k?'<div class="pb-fp-gk-baris"><span class="pb-fp-gk-aktif">'+IKON.centang+'<span>API key aktif ••••'+esc(k.slice(-4))+'</span></span>'
          +'<button type="button" class="pb-fp-btn pb-fp-gk-b" data-aksi="gk-hapus" aria-label="Hapus API key">'+IKON.sampah+'</button></div>'
        :'<div class="pb-fp-gk-baris"><input type="password" class="pb-fp-in" data-gk value="'+esc(gkKetik)+'" placeholder="API key Gemini" aria-label="API key Gemini" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">'
          +'<button type="button" class="pb-fp-btn pb-fp-gk-b" data-aksi="gk-simpan" aria-label="Simpan API key"'+(gkCek?' disabled':'')+'>'+(gkCek?IKON.putar:IKON.centang)+'</button></div>')
      +'<div class="pb-fp-err" role="alert">'+esc(gkPesan)+'</div></div>';
  }

  // ── data ────────────────────────────────────────────────────────
  // Pemain tersimpan (tombol Simpan di panel pemain): dipakai terus di isian baru (draf kosong dan "Mulai baru").
  // Hanya nama dan deskripsi; foto tetap pratinjau di layar saja. Disimpan di localStorage `pb_film_pemain_v1` (hanya perangkat ini).
  function muatPemainTersimpan(){
    try{
      var d=JSON.parse(localStorage.getItem(KUNCI_PEMAIN));
      if(Array.isArray(d)){
        var r=d.filter(function(p){return p&&typeof p.nama==='string'&&p.nama.trim();}).slice(0,MAKS_PEMAIN)
          .map(function(p){return {nama:p.nama.trim().slice(0,30),deskripsi:String(p.deskripsi||'').trim(),suara:String(p.suara||'').trim().slice(0,MAKS_SUARA),
            foto:(typeof p.foto==='string'&&p.foto.indexOf('data:image/')===0&&p.foto.length<400000)?p.foto:''};});
        if(r.length)return r;
      }
    }catch(e){}
    return [];
  }
  function simpanPemainTetap(){
    try{
      localStorage.setItem(KUNCI_PEMAIN,JSON.stringify(S.pemain.map(function(p){
        var f=foto[p.id];
        return {nama:p.nama.trim(),deskripsi:deskripsi(p),suara:suaraPemain(p),foto:(typeof f==='string'&&f.indexOf('data:image/')===0)?f:''};
      })));
      if(typeof pbCloudQueue==='function')pbCloudQueue(KUNCI_PEMAIN); // sinkron ke akun Gmail (belum login: menunggu sampai login)
      return true;
    }catch(e){return false;}
  }
  // true kalau pemain di isian persis sama dengan yang tersimpan (artinya bukan isian baru dari user)
  function pemainSamaTersimpan(){
    var t=muatPemainTersimpan();
    if(!t.length||t.length!==S.pemain.length)return false;
    return S.pemain.every(function(p,i){return p.nama.trim()===t[i].nama&&deskripsi(p)===t[i].deskripsi&&suaraPemain(p)===t[i].suara;});
  }
  // foto pemain tersimpan dipasang ke pemain yang namanya sama di urutan yang sama (foto yang baru dipilih user tidak ditimpa)
  function pasangFotoTersimpan(){
    var t=muatPemainTersimpan();
    S.pemain.forEach(function(p,i){
      var x=t[i];
      if(x&&x.foto&&!foto[p.id]&&x.nama===p.nama.trim())foto[p.id]=x.foto;
    });
  }
  // foto dari kamera/galeri -> data URL JPEG kecil (hemat tempat di HP dan di Firestore)
  function kecilkanFoto(file){
    return new Promise(function(ok,gagal){
      var r=new FileReader();
      r.onerror=function(){gagal(r.error);};
      r.onload=function(){
        var im=new Image();
        im.onerror=function(){gagal(new Error('foto'));};
        im.onload=function(){
          try{
            var s=Math.min(1,SISI_FOTO/Math.max(im.width,im.height,1)), c=document.createElement('canvas');
            c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
            var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
            ok(c.toDataURL('image/jpeg',0.82));
          }catch(e){gagal(e);}
        };
        im.src=r.result;
      };
      r.readAsDataURL(file);
    });
  }
  function tanpaKepada(b){if(Array.isArray(b))b.forEach(function(x){if(x&&typeof x==='object')delete x.kepada;});}
  function kosong(){
    var t=muatPemainTersimpan(), p=[], i;
    if(t.length){for(i=0;i<t.length;i++)p.push({id:i+1,nama:t[i].nama,deskripsi:t[i].deskripsi,suara:t[i].suara});}
    else p=[{id:1,nama:''},{id:2,nama:''}];
    return {urut:p.length+1,pemain:p,dialog:[{id:p.length+1,siapa:1,teks:''}],tahap:'isi',jadi:false,lanjut:[],buka:0};
  }
  function muat(){
    try{
      var d=JSON.parse(localStorage.getItem(KUNCI));
      // draf versi lama: halaman hasil dan kolom diskusi terpisah sudah tidak ada
      if(d){d.tahap='isi';if(d.dk&&d.dk.v!==2)delete d.dk;}
      if(d&&Array.isArray(d.pemain)&&Array.isArray(d.dialog)&&d.pemain.length&&d.dialog.length
        &&d.pemain.every(function(p){return p&&typeof p.nama==='string';})
        &&d.dialog.every(function(x){return x&&typeof x.teks==='string'&&d.pemain.some(function(p){return p.id===x.siapa;});})){
        var L=Array.isArray(d.lanjut)?d.lanjut:[];
        if(L[0]&&!L[0].baris)L=[{id:(d.urut=(d.urut||0)+1),baris:L}]; // draf lama: 1 adegan lanjutan
        d.lanjut=L.filter(function(a){return a&&Array.isArray(a.baris);});
        d.lanjut.forEach(function(a){a.baris=a.baris.filter(function(x){return x&&typeof x.teks==='string'&&d.pemain.some(function(p){return p.id===x.siapa;});});});
        // 21 Des 2026: kolom "ke siapa" (kepada) dihapus; sisanya di draf lama dan di riwayat versi dibuang supaya perbandingan versi tetap cocok
        tanpaKepada(d.dialog);d.lanjut.forEach(function(a){tanpaKepada(a.baris);});
        if(d.rwAdegan&&typeof d.rwAdegan==='object')Object.keys(d.rwAdegan).forEach(function(k){var r=d.rwAdegan[k];if(r&&Array.isArray(r.l))r.l.forEach(function(v){tanpaKepada(v);});});
        if(d.rwCerita&&Array.isArray(d.rwCerita.l))d.rwCerita.l.forEach(function(c){if(c){tanpaKepada(c.d);if(Array.isArray(c.l))c.l.forEach(function(a){if(a)tanpaKepada(a.b);});}});
        // adegan yang terbuka (akordeon) harus adegan yang masih ada
        if(d.buka===undefined||(d.buka!==null&&d.buka!==0&&!d.lanjut.some(function(a){return a.id===d.buka;})))d.buka=0;
        // draf yang isinya masih kosong semua (mis. perangkat baru / baru login) memakai pemain tersimpan dari akun
        var kosongSemua=d.pemain.every(function(p){return !String(p.nama||'').trim()&&!String(p.deskripsi||'').trim()&&!String(p.suara||'').trim();})
          &&d.dialog.every(function(x){return !x.teks.trim();})
          &&d.lanjut.every(function(a){return a.baris.every(function(x){return !x.teks.trim();});});
        if(kosongSemua&&muatPemainTersimpan().length)return kosong();
        return d;
      }
    }catch(e){}
    return kosong();
  }
  function simpan(){try{localStorage.setItem(KUNCI,JSON.stringify(S));}catch(e){}}
  function cari(daftar,id){for(var i=0;i<daftar.length;i++)if(daftar[i].id===id)return daftar[i];return null;}
  function idBaru(){S.urut=(S.urut||0)+1;return S.urut;}
  function nama(id){var p=cari(S.pemain,id);if(!p)return '';return p.nama.trim()||('pemain '+(S.pemain.indexOf(p)+1));}
  function adaIsian(){return !!(semuaObjek().length||(!pemainSamaTersimpan()&&S.pemain.some(function(p){return p.nama.trim()||deskripsi(p)||suaraPemain(p);}))||S.dialog.some(function(d){return d.teks.trim();})||semuaLanjut().some(function(d){return d.teks.trim();}));}
  function semuaLanjut(){return S.lanjut.reduce(function(r,a){return r.concat(a.baris);},[]);}
  function terisi(b){return b.filter(function(d){return d.teks.trim();});}
  function adeganIsi(){return S.lanjut.filter(function(a){return terisi(a.baris).length;});}
  function hitungBaris(b){return b.reduce(function(n,d){return n+kata(d.teks).length;},0);}
  function warna(id){for(var i=0;i<S.pemain.length;i++)if(S.pemain[i].id===id)return WARNA[i%WARNA.length];return WARNA[0];}

  // ── hitung kata ─────────────────────────────────────────────────
  function kata(t){
    return String(t||'').replace(/\([^)]*\)?/g,' ').match(/\p{N}+(?:[.,]\p{N}+)+|[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[];
  }
  function barisTerisi(){return S.dialog.filter(function(d){return d.teks.trim();});}

  // ── PROMPT (kalimat milik user) ─────────────────────────────────
  function hurufBesar(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function deskripsi(p){return String(p.deskripsi||'').trim().replace(/^deskripsi\s*:\s*/i,'');}
  function suaraPemain(p){return String(p.suara||'').trim().replace(/^suara\s*:\s*/i,'');}
  // KATA SENSITIF (23 Des 2026, permintaan user): model video (Omni 1.2 Flash) bisa menolak prompt yang memuat kata bernada
  // kasar/merendahkan. Kata itu diganti padanan yang lebih halus di SELURUH prompt video (deskripsi, suara, dialog, alur).
  // Isian user di layar tidak diubah. Kalau ada kata lain yang ketahuan ditolak, tambahkan di KATA_HALUS (frasa ditaruh di atas).
  var KATA_HALUS={'menatap tajam':'menatap serius','menggertakkan gigi':'menahan napas','keras kepala':'teguh pendirian','blak-blakan':'terus terang',
    ketus:'tegas',meremehkan:'cuek',mengejek:'menggoda',ejekan:'godaan',menghina:'menggoda',menyebalkan:'usil',nyebelin:'usil',sombong:'percaya diri',angkuh:'percaya diri',
    marah:'kesal',kemarahan:'kekesalan',amarah:'rasa kesal',geram:'kesal',membenci:'kurang suka',benci:'kurang suka',dibenci:'kurang disukai',
    membelalak:'membesar',mencengkeram:'memegang',cengkeraman:'pegangan',membentak:'menegaskan',bentak:'tegur',berteriak:'berseru',
    penakut:'pemalu',bodoh:'polos',goblok:'polos',tolol:'polos',sialan:'aduh'};
  var RE_HALUS=new RegExp('\\b('+Object.keys(KATA_HALUS).join('|')+')\\b','gi');
  var ATURAN_HALUS='Pakai kata yang halus dan netral, jangan memakai kata: '+Object.keys(KATA_HALUS).join(', ')+'. ';
  function lunak(t){
    return String(t||'').replace(RE_HALUS,function(m){
      var g=KATA_HALUS[m.toLowerCase()];
      return m.charAt(0)===m.charAt(0).toUpperCase()?g.charAt(0).toUpperCase()+g.slice(1):g;
    });
  }
  // denganSuara = true hanya untuk prompt video: baris "suara: ..." di bawah "deskripsi:" (kosong = tidak ditulis)
  function daftarFoto(mulai,denganSuara,daftarPemain){
    var list=daftarPemain||S.pemain;
    return list.map(function(p,i){var d=deskripsi(p),sv=denganSuara?suaraPemain(p):'';return 'foto '+(i+mulai)+' namanya '+nama(p.id)+(i?'.':',')+(d?'\ndeskripsi: '+d:'')+(sv?'\nsuara: '+sv:'');}).join('\n\n');
  }
  // PEMAIN DI PROMPT VIDEO (permintaan user, 20 Des 2026): prompt video tiap adegan hanya memuat pemain yang benar-benar
  // bicara di dialog ADEGAN ITU, bukan semua pemain yang pernah diisi/disimpan. Supaya kalau dialog sebuah adegan cuma
  // melibatkan 2 dari 5 pemain, hanya 2 pemain itu yang ikut masuk prompt (nomor foto-nya tetap urut rapi dari [mulai],
  // tidak bolong). Fallback ke semua pemain hanya kalau daftarnya kosong (tidak seharusnya terjadi, sebab "Buat prompt"
  // mewajibkan tiap adegan terisi dulu). Prompt FOTO (storyboard) memakai daftar yang sama.
  // 21 Des 2026: kolom "ke siapa" dihapus, jadi pemain yang HANYA mendengarkan baru ikut kalau punya barisnya sendiri
  // (gerakan dalam kurung, lihat ATURAN_UCAPAN).
  function pemainDipakai(daftar){
    var d=daftar||barisTerisi(), ids={};
    d.forEach(function(x){ids[x.siapa]=1;});
    var r=S.pemain.filter(function(p){return ids[p.id];});
    return r.length?r:S.pemain;
  }
  function dialog(daftar){return 'dialog:\n'+(daftar||barisTerisi()).map(function(d){return hurufBesar(nama(d.siapa).replace(/\s+/g,''))+': '+d.teks.trim();}).join('\n\n');}
  function dd(n){return (n<10?'0':'')+n;}
  // prompt foto: tabel Detik/Dialog, detik dihitung dari jumlah kata (KATA_PER_DETIK kata = 1 detik); tiap baris "Nama: ucapan" (tanpa "ke ...")
  function dialogFoto(daftar){
    var list=daftar||barisTerisi(), w=0, akhir=0;
    return 'Detik\tDialog\n'+list.map(function(d,i){
      var mulai=akhir;
      w+=kata(d.teks).length;akhir=Math.max(mulai+1,Math.min(Math.ceil(w/KATA_PER_DETIK),8-(list.length-1-i)));
      return '00:'+dd(mulai)+'\u201300:'+dd(akhir)+'\t'+hurufBesar(nama(d.siapa).replace(/\s+/g,''))+': '+d.teks.trim();
    }).join('\n');
  }
  // jumlah (permintaan user, 20 Des 2026): dulu selalu dihitung dari SEMUA pemain; sekarang dihitung dari jumlah pemain
  // yang dikirim (hasil pemainDipakai()), supaya kalimat "karakter 1,2 dan 3" cocok dengan berapa pemain yang benar-benar
  // dikirim di prompt itu (lihat promptFoto()/promptLanjut()).
  function nomorKarakter(jumlah){
    var n=[];for(var i=1;i<=jumlah;i++)n.push(i);
    return n.length>1?n.slice(0,-1).join(',')+' dan '+n[n.length-1]:'1';
  }
  // ── TEMPLAT PROMPT: kalimat tetapnya bisa diedit user lewat ikon pensil ──
  // BAWAAN = kalimat milik user, persis seperti sebelum fitur edit ada. Kata dalam [kurung siku] diisi otomatis:
  //   [karakter] nomor foto pemain · [lokasi] / [storyboard] nomor foto lokasi atau storyboard
  //   [pemain] daftar "foto N namanya ..., deskripsi: ..." · [dialog] dialog (isinya TIDAK bisa diedit, wajib ada tepat satu)
  var KUNCI_TPL='pb_film_templat_v1', MAKS_TPL=3000;
  var TEMPLAT_BAWAAN={
    video:'bikin story board yang sangat lengkap dan mendetail untuk cerita dibawah:\n\n\nkita akan buat film dengan durasi pendek. lokasinya ada di foto 1.\n\n[pemain]\n\n[dialog]'
  };
  var TOKEN_TPL={video:['pemain','dialog']};
  var RE_TOKEN=/\[(karakter|lokasi|storyboard|pemain|dialog)\]/g;
  function templatTersimpan(){
    try{var d=JSON.parse(localStorage.getItem(KUNCI_TPL));return(d&&typeof d==='object'&&!Array.isArray(d))?d:{};}catch(e){return {};}
  }
  // '' = sah, selain itu pesan singkat untuk user
  function templatSahih(jenis,t){
    if(typeof t!=='string')return 'Isi tidak sah';
    if(t.length>MAKS_TPL)return 'Terlalu panjang';
    var n=0,salah='';
    t.replace(RE_TOKEN,function(m,k){if(k==='dialog')n++;if(TOKEN_TPL[jenis].indexOf(k)<0&&!salah)salah=m;return m;});
    if(salah)return salah+' tidak dipakai di prompt ini';
    if(n<1)return '[dialog] harus ada';
    if(n>1)return '[dialog] hanya boleh satu';
    return '';
  }
  // templat yang dipakai: milik user kalau ada dan sah, kalau tidak bawaan (data rusak tidak boleh merusak prompt)
  function templat(jenis){
    // Tombol edit templat sudah tidak ada. Templat lama di perangkat dibuang supaya tidak diam-diam mengubah prompt buatan aplikasi.
    try{if(localStorage.getItem(KUNCI_TPL)!==null)localStorage.removeItem(KUNCI_TPL);}catch(e){}
    return TEMPLAT_BAWAAN[jenis];
  }
  function simpanTemplat(jenis,t){
    var d=templatTersimpan();
    if(t===TEMPLAT_BAWAAN[jenis])delete d[jenis];else d[jenis]=t;
    try{
      if(Object.keys(d).length)localStorage.setItem(KUNCI_TPL,JSON.stringify(d));else localStorage.removeItem(KUNCI_TPL);
      return true;
    }catch(e){return false;}
  }
  // satu kali ganti (isi dialog/nama user tidak dipindai ulang, jadi tulisan "[pemain]" di dalam dialog tetap apa adanya)
  function rakit(jenis,isi){
    return templat(jenis).replace(RE_TOKEN,function(m,k){return isi[k]!=null?isi[k]:m;});
  }
  // ── ALUR CERITA (permintaan user, 22 Des 2026) ──────────────────
  // Detik tiap bagian dihitung aplikasi (selalu pas 0-8), dialog disalin dari isian. AI hanya mengisi suasana, sambungan,
  // kamera, sorotan, visual, dan pergantian, jadi struktur dan detiknya tidak bisa melenceng.
  var DURASI=8, MIN_PANEL=4, prKe=0;
  function semuaAdegan(){return [barisTerisi()].concat(adeganIsi().map(function(a){return terisi(a.baris);}));}
  function segmen(daftar){
    var n=Math.min(daftar.length,DURASI), grup=[], i;
    for(i=0;i<n;i++)grup.push(daftar.slice(Math.floor(i*daftar.length/n),Math.floor((i+1)*daftar.length/n)));
    var bobot=grup.map(function(g){return Math.max(1,hitungBaris(g));}), total=bobot.reduce(function(a,b){return a+b;},0), w=0, akhir=0;
    return grup.map(function(g,i){
      var mulai=akhir;w+=bobot[i];
      akhir=i===n-1?DURASI:Math.max(mulai+1,Math.min(Math.round(w/total*DURASI),DURASI-(n-1-i)));
      return {waktu:'00:'+dd(mulai)+'\u201300:'+dd(akhir),mulai:mulai,selesai:akhir,baris:g};
    });
  }
  function ucapan(d){return hurufBesar(nama(d.siapa).replace(/\s+/g,''))+': '+d.teks.trim();}
  // PANEL STORYBOARD: minimal MIN_PANEL per adegan, bagian terpanjang dibelah dua. Dialog hanya ditulis di panel pertamanya.
  function panel(daftar){
    var p=segmen(daftar).map(function(g){return {m:g.mulai,s:g.selesai,awal:g.mulai,baris:g.baris,lanjut:false};});
    while(p.length<MIN_PANEL){
      var j=0;p.forEach(function(x,n){if(x.s-x.m>p[j].s-p[j].m)j=n;});
      var x=p[j];if(!x||x.s-x.m<2)break;
      var t=x.m+Math.ceil((x.s-x.m)/2);
      p.splice(j,1,{m:x.m,s:t,awal:x.awal,baris:x.baris,lanjut:x.lanjut},{m:t,s:x.s,awal:x.awal,baris:x.baris,lanjut:true});
    }
    return p;
  }
  function waktuPanel(x){return '00:'+dd(x.m)+'\u201300:'+dd(x.s);}
  function masihBicara(x){return !x.lanjut||hitungBaris(x.baris)>(x.m-x.awal)*KATA_PER_DETIK;}
  // sidik per adegan: isi adegan itu + apa yang diwarisi dari adegan sebelumnya
  function sidikAlur(d,st){
    var pm=pemainDipakai(d);
    return JSON.stringify([5,pm.map(function(p){return [p.id,nama(p.id),deskripsi(p),suaraPemain(p)];}),d.map(function(x){return [x.siapa,x.teks.trim()];}),
      [st.gaya,st.lokasi,st.cahaya,st.akhir,pm.map(function(p){return st.pakaian[p.id]||'';})]]);
  }
  function kunciKe(i){var a=i?adeganIsi()[i-1]:null;return a?a.id:0;}
  // KESINAMBUNGAN TANPA FOTO ADEGAN SEBELUMNYA (permintaan user, 24 Des 2026): adegan disambung lewat TULISAN yang sama
  // persis: gaya, lokasi, cahaya, pakaian (dikunci sejak pertama muncul) dan keadaan akhir adegan sebelumnya. Dihitung
  // berurutan dari adegan 1, jadi kalau adegan awal berubah, prompt adegan sesudahnya ikut dianggap usang.
  function rantai(i){
    var semua=semuaAdegan(), st={gaya:'',lokasi:'',cahaya:'',pakaian:{},akhir:'',dari:0}, r;
    for(var j=0;j<=i;j++){
      var d=semua[j]||[], sig=sidikAlur(d,st), x=S.alur&&S.alur[kunciKe(j)];
      var a=d.length&&x&&x.sig===sig&&!(fotoLokasiData&&x.foto!==fotoLokasiData.length)?x.a:null;
      r={a:a,sig:sig,st:st};
      if(a){
        var baju=Object.assign({},a.pakaian,st.pakaian);
        st={gaya:st.gaya||a.gaya,lokasi:st.lokasi||a.lokasi,cahaya:st.cahaya||a.cahaya,pakaian:baju,akhir:a.akhir,dari:j+1};
      }
    }
    return r;
  }
  function alurUntuk(i){return rantai(i).a;}
  function namaTulis(id){return hurufBesar(nama(id).replace(/\s+/g,''));}
  function gabungNama(l){return l.length>1?l.slice(0,-1).join(', ')+' dan '+l[l.length-1]:l[0];}
  // PEMAIN YANG TIDAK ADA DI ADEGAN (permintaan user, 23 Des 2026): tidak boleh muncul sama sekali
  function aturanHadir(daftar){
    return 'pemain di adegan ini hanya '+gabungNama(pemainDipakai(daftar).map(function(p){return namaTulis(p.id);}))+'. karakter lain DILARANG muncul sama sekali, termasuk yang namanya hanya disebut di dialog.';
  }
  // hanya pemain yang punya ucapan (di luar kurung) yang boleh bicara; pemain lain DI ADEGAN INI diam
  function aturanBicara(baris,hadir){
    var siapa=[];
    baris.forEach(function(d){var n=namaTulis(d.siapa);if(kata(d.teks).length&&siapa.indexOf(n)<0)siapa.push(n);});
    var diam=hadir.map(function(p){return namaTulis(p.id);}).filter(function(n){return siapa.indexOf(n)<0;});
    var h=siapa.length?'larangan: hanya '+gabungNama(siapa)+' yang berbicara'+(siapa.length>1?' secara bergantian sesuai urutan dialog':'')+'.':'larangan: tidak ada yang berbicara.';
    if(diam.length)h+=' '+gabungNama(diam)+' diam dengan mulut tertutup, tidak menggerakkan bibir.';
    return h;
  }
  function akhirUntuk(t,daftar){
    var re=reAbsen(daftar);
    return String(t||'').split(/\s*;\s*|\.\s+/).filter(function(x){return x&&!(re&&re.test(x));}).join('; ');
  }
  // pakaian terkunci hanya dipakai selama foto pemainnya masih sama (foto ditambah/diganti = ikuti foto)
  function tandaFoto(id){return fotoUntukAI(foto[id])?foto[id].length:0;}
  function bajuKunci(q,id){var f=tandaFoto(id);return q&&(!f||f===q.f)?q.b:'';}
  function nomorAdegan(j){return j?S.lanjut.indexOf(adeganIsi()[j-1])+2:1;}
  function teksAlur(daftar,a,i){
    var st=rantai(i).st, hadir=pemainDipakai(daftar), p=panel(daftar), no=nomorAdegan(i), baju=a.pakaian||{};
    var tulis=function(label,v){return v?label+': '+v+'\n':'';};
    var h='BENTUK LEMBAR\n'
      +'- satu gambar lembar storyboard profesional, posisi potret. judul di atas: "ADEGAN '+no+' | '+DURASI+' DETIK | TANPA MUSIK".\n'
      +'- '+p.length+' panel disusun 2 kolom, dibaca kiri ke kanan lalu atas ke bawah. tiap panel bingkai vertikal 9:16.\n'
      +'- tiap panel berupa foto realistis sinematik seperti cuplikan film, bukan sketsa atau coretan, mengikuti gaya foto pemain.\n'
      +'- di bawah tiap panel ada kotak keterangan. tulis dialog persis huruf demi huruf, jangan diubah, diterjemahkan, atau ditambah. tidak ada tulisan di dalam gambar.\n'
      +'\nKUNCI TAMPILAN (sama persis di semua panel dan semua adegan)\n'
      +tulis('gaya visual',st.gaya||a.gaya)+tulis('lokasi (foto 1)',st.lokasi||a.lokasi)+tulis('cahaya dan waktu',st.cahaya||a.cahaya)
      +hadir.map(function(q,n){var b=bajuKunci(st.pakaian[q.id]||baju[q.id],q.id);return namaTulis(q.id)+': wajah, rambut, dan bentuk badan persis foto '+(n+2)+(b?'. pakaian: '+b:(tandaFoto(q.id)?'. pakaian persis foto '+(n+2):''))+'\n';}).join('');
    var lalu=semuaAdegan().slice(0,i).map(function(d,j){return d.length?'adegan '+nomorAdegan(j)+':\n'+d.map(ucapan).join('\n'):'';}).filter(Boolean);
    if(lalu.length){
      h+='\nSAMBUNGAN CERITA (tidak ada foto adegan sebelumnya, ikuti tulisan ini)\nsudah terjadi, hanya konteks, JANGAN digambar lagi:\n'+lalu.join('\n')+'\n';
      var akhirLalu=akhirUntuk(st.akhir,daftar);
      if(akhirLalu)h+='keadaan di akhir adegan '+nomorAdegan(st.dari-1)+': '+akhirLalu+'\n(hanya pemain di adegan ini yang digambar)\npanel 1 dimulai persis dari keadaan itu: posisi kiri-kanan, arah hadap, ekspresi, dan benda yang dipegang sama.\n';
    }
    h+='\nADEGAN '+no+' (yang digambar sekarang)\n'+tulis('suasana',a.suasana)+tulis('tata letak',a.tata)+aturanHadir(daftar);
    p.forEach(function(x,n){
      var b=a.bagian[n]||{};
      h+='\n\nPANEL '+(n+1)+'\ntulis di kotak keterangan:\nPANEL '+(n+1)+' | '+waktuPanel(x)+'\n'
        +tulis('shot',b.kamera)+tulis('aksi',b.akting)+'dialog: '+(x.lanjut?(masihBicara(x)?'(lanjutan kalimat sebelumnya)':'-'):x.baris.map(ucapan).join(' / '))+'\n'
        +tulis('efek suara',b.suara)+tulis('transisi',b.pergantian)
        +'isi gambar (jangan ditulis):\n'+tulis('komposisi',b.komposisi)+tulis('visual',b.visual)+tulis('sorotan',b.sorotan)
        +aturanBicara(masihBicara(x)?x.baris:[],hadir);
    });
    if(a.akhir)h+='\n\npanel '+p.length+' berakhir dengan keadaan: '+a.akhir;
    return h+'\n\nPERIKSA SEBELUM SELESAI\n- wajah, rambut, pakaian, tinggi badan, dan proporsi pemain sama di semua panel.\n- posisi kiri-kanan pemain tidak tertukar kecuali diceritakan berpindah.\n- perabot dan benda di lokasi tidak berubah atau berpindah sendiri.\n- tangan dan anggota tubuh wajar.\n- tidak ada pemain tambahan, subtitle di dalam gambar, logo, atau watermark.';
  }
  var BIDANG=['kamera','komposisi','sorotan','akting','visual','suara','pergantian'];
  function promptVideo(i){
    var daftar=semuaAdegan()[i], a=alurUntuk(i);
    var hadir=pemainDipakai(daftar), objek=barisObjek(2+hadir.length,kunciKe(i));
    return lunak(rakit('video',{pemain:daftarFoto(2,false,hadir)+(objek?'\n\n'+objek:''),dialog:a?teksAlur(daftar,a,i):dialog(daftar)}));
  }
  // PROMPT VIDEO (permintaan user, 24 Des 2026): foto 1 = storyboard, lalu pemain, lalu objek.
  // Foto referensi adegan sebelumnya dibuang (permintaan user, 24 Des 2026).
  // Kalimatnya milik user, jangan ditambah.
  function promptFilm(i){
    var hadir=pemainDipakai(semuaAdegan()[i]), objek=barisObjek(2+hadir.length,kunciKe(i));
    return lunak('kita akan buat film. foto 1 adalah story board.\n\n'
      +daftarFoto(2,true,hadir)+(objek?'\n\n'+objek:''));
  }
  // Pengaman kalau AI tetap menyebut pemain yang tidak ada di adegan: isian yang menyebut namanya dibuang dari prompt.
  function reAbsen(daftar){
    var ada=pemainDipakai(daftar).map(function(p){return namaTulis(p.id).toLowerCase();});
    var absen=[];
    S.pemain.forEach(function(p){
      var n=p.nama.trim();if(!n||ada.indexOf(namaTulis(p.id).toLowerCase())>=0)return;
      absen.push(n.split(/\s+/).map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}).join('\\s*'));
    });
    if(!absen.length)return null;
    return new RegExp('(^|[^\\p{L}\\p{N}])('+absen.join('|')+')(?![\\p{L}\\p{N}])','iu');
  }
  function buangPemainAbsen(a,daftar){
    var re=reAbsen(daftar);if(!re)return;
    var bersih=function(o){Object.keys(o).forEach(function(n){if(n!=='akhir'&&n!=='gaya'&&n!=='lokasi'&&n!=='cahaya'&&typeof o[n]==='string'&&re.test(o[n]))o[n]='';});}; // tempat boleh bernama "rumah nenek"
    bersih(a);a.bagian.forEach(bersih);
  }
  // Baca jawaban alur dari AI. null = tidak terbaca sama sekali. lengkap = semua isian ada dan jumlah bagian pas.
  function bacaAlur(mentah,jumlah){
    try{
      var j=JSON.parse(JSON.parse(mentah).candidates[0].content.parts[0].text.match(/\{[\s\S]*\}/)[0]);
      var x=Array.isArray(j.adegan)?j.adegan[0]:(j.adegan||j), isi=0, kurang=0;
      if(!x||!Array.isArray(x.bagian))return null;
      var rapikan=function(o,f){f.forEach(function(n){var v=o[n];
        if(n==='akhir'&&v&&typeof v==='object')v=Object.keys(v).map(function(q){var x=v[q];return x&&typeof x==='object'?Object.keys(x).map(function(y){return x[y];}).join(' '):(Array.isArray(v)?'':q+' ')+x;}).join('; ');
        o[n]=String(Array.isArray(v)?v.join(', '):(typeof v==='string'?v:'')).replace(/\s+/g,' ').trim();if(o[n])isi++;else kurang++;});};
      rapikan(x,['gaya','cahaya','suasana','tata','akhir']);
      x.lokasi=typeof x.lokasi==='string'?x.lokasi.replace(/\s+/g,' ').trim():''; // kosong kalau tanpa foto lokasi
      x.bagian=x.bagian.slice(0,jumlah).map(function(b){b=b&&typeof b==='object'?b:{};rapikan(b,BIDANG);return b;});
      return isi?{a:x,isi:isi,lengkap:!kurang&&x.bagian.length===jumlah}:null;
    }catch(e){return null;}
  }
  async function buatAlur(i,k){
    var sesi=S, adegan=semuaAdegan(), d=adegan[i], ru=rantai(i), sig=ru.sig, st=ru.st, fotoAI=fotoUntukAI(fotoLokasiData), pm=pemainDipakai(d), pn=panel(d);
    var sistem='Kamu sutradara, penata kamera, dan pencatat kesinambungan film pendek berbahasa Indonesia. Tulis rincian storyboard yang lengkap sesuai pembagian panel yang diberikan. '
      +'DILARANG mengarang pemain, dialog, atau kejadian baru. Detail pendukung (cahaya, warna, suara sekitar, gerak kecil) boleh ditambah selama cocok dengan dialog dan foto lokasi. '
      +'HANYA pemain di daftar "Pemain" yang ada di adegan itu. Pemain lain tidak ada di lokasi: DILARANG menampilkan atau menyebut mereka di isian mana pun, walaupun namanya disebut di dialog. '
      +'Jaga kesinambungan posisi, arah pandang, cahaya, dan emosi antar panel. '+ATURAN_HALUS
      +'Tiap isian 1 kalimat konkret. "gaya" = tampilan film, warna, lensa. "lokasi" = ciri tetap tempat: dinding, lantai, perabot dan letaknya. "cahaya" adegan = waktu, sumber, arah, warna cahaya. "pakaian" = pakaian tiap pemain persis seperti fotonya (warna, model, aksesori); tanpa foto, tentukan satu pakaian sederhana. "tata" = posisi awal pemain (kiri, tengah, kanan) dan benda. "akhir" = keadaan persis di akhir adegan: posisi, arah hadap, pose, ekspresi, dan benda yang dipegang; satu kalimat per pemain, diawali namanya, dipisah titik koma. '
      +'Di tiap panel: "kamera" = jenis shot dan gerak, maksimal 8 kata. "akting" = aksi dan ekspresi, maksimal 12 kata. "suara" = efek atau suara sekitar, bukan musik, maksimal 5 kata. "pergantian" = transisi, maksimal 4 kata. "komposisi" = susunan bingkai, "visual" = detail latar dan benda, "sorotan" = titik fokus; masing-masing maksimal 15 kata. '
      +(st.dari?'Adegan ini LANJUTAN LANGSUNG: "tata" dan panel 1 WAJIB berangkat dari keadaan akhir adegan sebelumnya; "gaya", "lokasi", "cahaya", "pakaian" di kunci dipakai tanpa diubah. ':'')
      +'Balas HANYA JSON: {"adegan":[{"gaya":"","lokasi":"","cahaya":"","pakaian":[{"nama":"","baju":""}],"suasana":"","tata":"","akhir":"","bagian":[{"kamera":"","komposisi":"","sorotan":"","akting":"","visual":"","suara":"","pergantian":""}]}]}. Jumlah "bagian" HARUS sama dengan jumlah panel.';
    var objek=daftarObjek(k).map(namaObjek).filter(Boolean), sebelum=adegan.slice(0,i).map(function(x,j){return x.length?'adegan '+(j+1)+': '+x.map(ucapan).join(' / '):'';}).filter(Boolean);
    var isi='Pemain:\n'+pm.map(function(p){return '- '+nama(p.id)+(deskripsi(p)?': '+deskripsi(p):'');}).join('\n')
      +(fotoAI?'':'\nFoto lokasi tidak terlampir: jangan menyebut detail tempat.')
      +(objek.length?'\nBenda di adegan: '+objek.join(', '):'')
      +(sebelum.length?'\nCerita sebelumnya:\n'+sebelum.join('\n'):'')
      +(st.dari?'\nKunci: '+JSON.stringify({gaya:st.gaya,lokasi:st.lokasi,cahaya:st.cahaya,pakaian:pm.map(function(p){return {nama:nama(p.id),baju:bajuKunci(st.pakaian[p.id],p.id)};})})+'\nKeadaan akhir adegan '+st.dari+': '+akhirUntuk(st.akhir,d):'')
      +'\n\nAdegan '+(i+1)+(i===adegan.length-1?' (terakhir)':'')+':\n'
      +pn.map(function(x,j){return 'panel '+(j+1)+' ['+waktuPanel(x)+'] '+(x.lanjut?(masihBicara(x)?'(kalimat sebelumnya masih diucapkan)':'(tanpa dialog, reaksi)'):x.baris.map(ucapan).join(' / '));}).join('\n');
    var bagian=[{text:isi}];if(fotoAI)bagian.push({text:'Foto lokasi film:'},fotoAI);
    pm.forEach(function(p){var f=fotoUntukAI(foto[p.id]);if(f)bagian.push({text:'Foto pemain '+nama(p.id)+':'},f);});
    var out=null, cadangan=null;
    for(var c=0;c<3&&!out;c++){
      var r=await panggilAI(bagian,sistem,16384,120000);
      if(!r||!r.resp||!r.resp.ok){if(cadangan)break;throw gagalAI(r);}
      var h=bacaAlur(r.rawText,pn.length);
      if(!h)continue;
      if(h.lengkap)out=h.a;
      else if(!cadangan||h.isi>cadangan.isi)cadangan=h;
    }
    // tidak pernah lengkap: pakai jawaban paling terisi (isian kosong tidak ditulis di prompt, lihat teksAlur)
    if(!out&&cadangan)out=cadangan.a;
    if(!out)throw new Error('Jawaban AI belum pas, coba lagi.');
    buangPemainAbsen(out,d);
    if(!fotoAI)out.lokasi=''; // tanpa foto lokasi, tempat karangan AI bisa bentrok dengan foto yang dipasang di Flow
    var baju={}, pk=out.pakaian;
    if(pk&&typeof pk==='object'&&!Array.isArray(pk))pk=Object.keys(pk).map(function(n){return {nama:n,baju:pk[n]};});
    (Array.isArray(pk)?pk:[]).forEach(function(q){
      pm.forEach(function(p){if(q&&typeof q.baju==='string'&&String(q.nama||'').replace(/\s+/g,'').toLowerCase()===namaTulis(p.id).toLowerCase())baju[p.id]={b:q.baju.trim(),f:tandaFoto(p.id)};});
    });
    out.pakaian=baju;
    out.akhir=akhirUntuk(out.akhir,d);
    var z=out.bagian[out.bagian.length-1]||{};if(!out.akhir)out.akhir=[z.akting,z.komposisi].filter(Boolean).join(' '); // dipakai adegan berikutnya
    if(S!==sesi)return;
    (S.alur&&!S.alur.l?S.alur:(S.alur={}))[k]={sig:sig,foto:fotoAI?fotoLokasiData.length:0,a:out};simpan();
  }

  // dialog konfirmasi milik aplikasi (bukan confirm() bawaan HP)
  function tanya(pesan,tombol,lanjut){
    if(typeof showConfirm==='function')showConfirm(pesan,lanjut,null,tombol);
    else if(confirm(pesan))lanjut();
  }

  // ── alat bantu tampilan ─────────────────────────────────────────
  function cariEl(sel){return halaman.querySelector(sel);}
  // satu-satunya elemen yang di-scroll di aplikasi ini adalah #app-shell, bukan window
  function cangkang(){return document.getElementById('app-shell');}
  function keAtas(){
    var s=cangkang();
    try{if(s){s.scrollTo({top:0,behavior:'instant'});return;}}catch(e){try{s.scrollTop=0;return;}catch(_){}}
    try{window.scrollTo(0,0);}catch(e){}
  }
  function geserKe(el){
    var s=cangkang();if(!s||!el)return;
    try{
      var r=el.getBoundingClientRect(),sr=s.getBoundingClientRect();
      s.scrollTo({top:Math.max(0,s.scrollTop+(r.top-sr.top)-84),behavior:'smooth'});
    }catch(e){}
  }
  function autoTinggi(el){
    if(!el||!el.scrollHeight)return;
    el.style.height='auto';
    var h=el.scrollHeight+(el.classList.contains('pb-fp-dl-ta')?0:2);
    var maks=el.classList.contains('pb-fp-edit-ta')?420:240;
    el.style.height=Math.min(h,maks)+'px';
    el.style.overflowY=h>maks?'auto':'hidden';
  }
  function autoTinggiSemua(){if(halaman)[].forEach.call(halaman.querySelectorAll('textarea'),autoTinggi);}

  // ── tampilan: isian ─────────────────────────────────────────────
  function tileFoto(url,ikon,no,kelas){
    return '<span class="pb-fp-foto'+(kelas?' '+kelas:'')+(url?' ada':'')+'">'+(url?'<img src="'+esc(url)+'" alt="">':ikon)
      +(no?'<span class="pb-fp-nomor">'+no+'</span>':'')+'</span>';
  }
  function kotakFoto(url,kunci,label,ikon,no){
    return '<label class="pb-fp-fw" aria-label="'+esc(label)+'">'+tileFoto(url,ikon,no)
      +'<input type="file" accept="image/*" data-foto="'+kunci+'"></label>';
  }
  // ── foto pemain di dialog (permintaan user, 21 Des 2026) ────────────────────
  // Bulatan pemain: foto kalau pemain itu punya foto; kalau tidak, huruf pertama namanya (nomor urut kalau nama masih kosong)
  // di atas warna pemain. data-av = id pemain, supaya foto/nama yang baru diisi langsung memperbarui semua bulatannya.
  function hurufAvatar(id){
    var p=cari(S.pemain,id);if(!p)return '?';
    var h=p.nama.trim().charAt(0);
    return h?h.toUpperCase():String(S.pemain.indexOf(p)+1);
  }
  function isiAvatar(id){
    var url=foto[id];
    return url?'<img src="'+esc(url)+'" alt="">':'<b>'+esc(hurufAvatar(id))+'</b>';
  }
  function htmlAvatar(id,ukuran){
    return '<span class="pb-fp-av'+(ukuran?' '+ukuran:'')+(foto[id]?' foto':'')+'" data-av="'+id+'" style="--pcr:'+warna(id)+'">'+isiAvatar(id)+'</span>';
  }
  function segarAvatar(id){
    if(!halaman)return;
    [].forEach.call(halaman.querySelectorAll('[data-av="'+id+'"]'),function(el){
      el.classList.toggle('foto',!!foto[id]);el.innerHTML=isiAvatar(id);
    });
  }
  // nama pemain berubah (diketik): semua label nama dan huruf bulatan ikut berubah
  function segarNama(id){
    if(!halaman)return;
    [].forEach.call(halaman.querySelectorAll('[data-nm="'+id+'"]'),function(el){el.textContent=hurufBesar(nama(id));});
    segarAvatar(id);
  }
  // pratinjau adegan di kepala kartu yang tertutup: foto kecil pembicara + baris dialog pertama
  function htmlPratinjau(daftar){
    var b=terisi(daftar);if(!b.length)return '';
    var ids=[];b.forEach(function(d){if(ids.indexOf(d.siapa)<0)ids.push(d.siapa);});
    return '<span class="pb-fp-tumpuk">'+ids.slice(0,4).map(function(id){return htmlAvatar(id,'mini');}).join('')+'</span>'
      +'<span class="pb-fp-pra-t">'+esc(b[0].teks.trim())+'</span>';
  }
  function htmlAtas(judul,kembali,denganMenu){
    return '<div class="pb-fp-atas"><button type="button" class="pb-fp-kembali" data-aksi="kembali">'+IKON.kembali+'<span>'+kembali+'</span></button>'
      +(denganMenu?'<button type="button" class="pb-fp-menu'+(menuBuka?' on':'')+'" data-aksi="menu" aria-label="Menu" aria-expanded="'+(menuBuka?'true':'false')+'">'+IKON.titik+'</button>':'')
      +'</div>'
      +(denganMenu?'<div class="pb-fp-menu-isi"'+(menuBuka?'':' hidden')+'><button type="button" class="pb-fp-chip" data-aksi="contoh">Isi pakai contoh</button>'
        +'<button type="button" class="pb-fp-chip" data-aksi="baru">Mulai baru</button>'+htmlTombolKey()+htmlKey()+'</div>':'')
      +'<div class="pb-fp-judul" role="heading" aria-level="2">'+judul+'</div>';
  }
  function htmlPemain(){
    return S.pemain.map(function(p,i){
      return '<div class="pb-fp-kartu pb-fp-pemain" style="--pcr:'+WARNA[i%WARNA.length]+'">'
        +kotakFoto(foto[p.id],p.id,'Foto pemain '+(i+1),IKON.kamera,i+1)
        +'<div class="pb-fp-kolom"><div class="pb-fp-nama-baris">'
        +'<input type="text" class="pb-fp-in" data-nama="'+p.id+'" value="'+esc(p.nama)+'" maxlength="30" placeholder="Nama pemain" aria-label="Nama pemain '+(i+1)+'" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="next">'
        +(S.pemain.length>1?'<button type="button" class="pb-fp-x" data-hapus-pemain="'+p.id+'" aria-label="Hapus pemain '+(i+1)+'">'+IKON.silang+'</button>':'')
        +'</div><textarea class="pb-fp-in pb-fp-desk" data-desk="'+p.id+'" rows="1" placeholder="Umur, wajah, baju" aria-label="Deskripsi pemain '+(i+1)+'" autocapitalize="none" spellcheck="false" enterkeyhint="next">'+esc(p.deskripsi||'')+'</textarea>'
        +'<div class="pb-fp-ai-baris">'+htmlTombolAI(p.id)+'<span class="pb-fp-rw-w" data-rw-w="d:'+p.id+'">'+htmlRw(p,'d')+'</span></div>'
        +'<div class="pb-fp-suara-baris"><label class="pb-fp-suara">'+IKON.mic+'<input type="text" class="pb-fp-in" data-suara="'+p.id+'" value="'+esc(p.suara||'')+'" maxlength="'+MAKS_SUARA+'" placeholder="Gaya suara" aria-label="Suara pemain '+(i+1)+'" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="next"></label>'
        +htmlTombolSuaraAI(p.id)+'</div><div class="pb-fp-rw-w pb-fp-rw-suara" data-rw-w="s:'+p.id+'">'+htmlRw(p,'s')+'</div></div></div>';
    }).join('');
  }
  // Pengisian pemain (permintaan user, 20 Des 2026): tertutup, hanya logo pemain kecil di samping label.
  // Isinya baru tampil setelah logo diketuk; tombol Simpan menyimpan pemain untuk dipakai seterusnya.
  function htmlBagianPemain(){
    return '<div class="pb-fp-baris-av">'+S.pemain.map(function(p){
        return '<button type="button" class="pb-fp-org" data-aksi="pemain-buka" data-p="'+p.id+'" aria-expanded="'+(pemainBuka?'true':'false')+'">'+htmlAvatar(p.id)+'<span data-nm="'+p.id+'">'+esc(hurufBesar(nama(p.id)))+'</span></button>';
      }).join('')
      +(S.pemain.length<MAKS_PEMAIN?'<button type="button" class="pb-fp-org baru" data-aksi="tambah-pemain"><span class="pb-fp-av">'+IKON.plus+'</span><span>Tambah</span></button>':'')
      +'</div>'
      +(pemainBuka?htmlPemain()+'<div class="pb-fp-err pb-fp-err-pemain" data-err-pemain role="alert"></div>'
        +'<button type="button" class="pb-fp-emas pb-fp-simpan-pemain" data-aksi="pemain-simpan">'+IKON.centang+'<span>Simpan</span></button>':'');
  }
  function htmlLangkah(no,teks){return '<div class="pb-fp-lkh" data-step="'+no+'"><i>'+no+'</i><b>'+teks+'</b></div>';}
  function htmlLokasi(){
    // badge nomor lokasi disamakan dengan yang nanti dipakai di prompt (pemainDipakai), bukan jumlah semua pemain —
    // supaya nomornya tidak kelihatan beda antara halaman isian dan halaman hasil (permintaan user, 20 Des 2026).
    return '<label class="pb-fp-kartu pb-fp-lokasi" aria-label="Foto lokasi">'+tileFoto(fotoLokasi,IKON.pin,1,'lok')
      +'<span class="pb-fp-lok-teks">'+(fotoLokasi?'Ganti foto':'Upload foto lokasi')+'</span>'
      +'<input type="file" accept="image/*" data-foto="lokasi"></label>';
  }
  // FOTO OBJEK (permintaan user, 24 Des 2026): nomornya sesudah foto pemain di adegan itu; di prompt cukup "foto N adalah mobil."
  function daftarObjek(k){var w=k?cari(S.lanjut,k):S;if(!w)return [];return Array.isArray(w.objek)?w.objek:(w.objek=[]);}
  function semuaObjek(){return S.lanjut.reduce(function(r,a){return r.concat(daftarObjek(a.id));},daftarObjek(0));}
  function namaObjek(o){return String(o.nama||'').replace(/\s+/g,' ').trim().replace(/\.+$/,'');}
  function barisObjek(mulai,k){
    return daftarObjek(k).map(function(o,i){return namaObjek(o)?'foto '+(mulai+i)+' adalah '+namaObjek(o)+'.':'';}).filter(Boolean).join('\n');
  }
  // OBJEK PER ADEGAN: cukup nama, tanpa upload; fotonya dilampirkan user di Google Flow
  function htmlObjek(k){
    return '<div class="pb-fp-obj">'+daftarObjek(k).map(function(o){
      return '<div class="pb-fp-obj-item">'+IKON.gambar+'<input type="text" maxlength="60" data-nama-objek="'+o.id+'" value="'+esc(o.nama)+'" placeholder="Nama objek" aria-label="Nama objek">'
        +'<button type="button" data-hapus-objek="'+o.id+'" aria-label="Hapus objek">'+IKON.silang+'</button></div>';
    }).join('')
      +'<button type="button" class="pb-fp-obj-tambah" data-tambah-objek="'+k+'">'+IKON.plus+'<span>Objek di adegan ini</span></button></div>';
  }

  // SATU KOLOM DIALOG (permintaan user, 21 Des 2026): satu baris = foto pemain + nama + ucapan, tanpa kotak sendiri dan tanpa kolom "ke siapa";
  // semua baris satu adegan menyatu dalam satu lembar. aw = '' (adegan pertama) atau 'l-' (adegan lanjutan). Foto/nama diketuk = ganti pembicara.
  function htmlBaris(d,i,aw,jml){
    return '<div class="pb-fp-dl" data-baris="'+d.id+'" style="--pcr:'+warna(d.siapa)+'">'
      +'<button type="button" class="pb-fp-dl-av" data-pilih="'+d.id+'" aria-label="Pembicara baris '+(i+1)+'" aria-expanded="false">'+htmlAvatar(d.siapa)+IKON.bawah+'</button>'
      +'<div class="pb-fp-dl-isi"><div class="pb-fp-dl-kop"><span class="pb-fp-dl-nama" data-nm="'+d.siapa+'">'+esc(hurufBesar(nama(d.siapa)))+'</span>'
      +'<span class="pb-fp-dl-aksi">'+htmlTombolBaris(d.id)
      +(jml>1?'<button type="button" class="pb-fp-dl-x" data-'+aw+'hapus-baris="'+d.id+'" aria-label="Hapus baris '+(i+1)+'">'+IKON.silang+'</button>':'')+'</span></div>'
      +'<textarea class="pb-fp-dl-ta" data-'+aw+'teks="'+d.id+'" rows="1" placeholder="Ketik ucapannya" aria-label="Dialog baris '+(i+1)+'" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="next">'+esc(d.teks)+'</textarea></div>'
      +'</div>';
  }
  // ── DIBANTU AI DI TIAP BARIS DIALOG (permintaan user, 21 Des 2026) ───────────
  // Tiap baris dialog punya ikon AI kecil (tanpa tulisan) di kepala barisnya. Diketuk = muncul 2 pilihan di bawah baris: "Dialog" (AI menulis
  // ucapan baris itu) dan "Scene" (AI menulis keterangan gerakan/ekspresi pemain, ditulis DALAM KURUNG di depan ucapan). Tulisan dalam kurung
  // tidak dihitung sebagai kata (kata()), jadi batas MAKS_KATA tetap hanya untuk ucapan. Isi baris = [(scene)] [ucapan]: Dialog hanya mengganti
  // ucapan (scene yang ada dipertahankan), Scene hanya mengganti kurungnya (ucapan yang ada dipertahankan). Tulisan user yang sudah ada dipakai
  // sebagai dasar. Ucapan buatan AI paling banyak 8 kata (atau sepanjang tulisan user yang ada) dan tidak melewati sisa jatah
  // MAKS_KATA adegan itu. Hanya satu baris yang ditulis AI sekaligus (sibukBaris); "Buat prompt", revisi adegan, dan AI cerita menunggu.
  var MAKS_SCENE=120;
  function htmlTombolBaris(id){
    var s=sibukBaris===id, b=aiBarisBuka===id;
    return '<button type="button" class="pb-fp-dl-ai'+(s?' sibuk':'')+(b?' on':'')+'" data-ai-baris="'+id+'" aria-label="Dibantu AI" aria-expanded="'+(b?'true':'false')+'"'+(s?' disabled':'')+'>'
      +(s?IKON.putar:IKON.ai)+'</button>';
  }
  function htmlMenuAI(id){
    return '<div class="pb-fp-aimenu" role="group" aria-label="Dibantu AI">'
      +'<button type="button" class="pb-fp-chip-ai" data-ai-baris-jenis="'+id+':dialog">'+IKON.bicara+'<span>Dialog</span></button>'
      +'<button type="button" class="pb-fp-chip-ai" data-ai-baris-jenis="'+id+':scene">'+IKON.adegan+'<span>Scene</span></button></div>';
  }
  function segarTombolBaris(id){
    var b=halaman&&cariEl('[data-ai-baris="'+id+'"]');
    if(b)b.outerHTML=htmlTombolBaris(id);
  }
  function tutupMenuAI(){
    aiBarisBuka=null;
    if(!halaman)return;
    [].forEach.call(halaman.querySelectorAll('.pb-fp-aimenu'),function(x){x.remove();});
    [].forEach.call(halaman.querySelectorAll('[data-ai-baris].on'),function(b){b.classList.remove('on');b.setAttribute('aria-expanded','false');});
  }
  function toggleMenuAI(id){
    var row=cariEl('[data-baris="'+id+'"]'), tadi=aiBarisBuka;
    if(!row)return;
    tutupMenuAI();
    if(pilihBuka!==null)tutupPilihCepat();
    if(tadi===id)return; // diketuk lagi = tutup
    aiBarisBuka=id;
    row.insertAdjacentHTML('afterend',htmlMenuAI(id));
    var b=row.querySelector('[data-ai-baris]');if(b){b.classList.add('on');b.setAttribute('aria-expanded','true');}
  }
  // isi baris dipisah: scene = semua tulisan dalam kurung, bicara = sisanya (ucapan)
  function pisahTeks(t){
    var scene=[], bicara=String(t||'').replace(/\(([^)]*)\)?/g,function(m,x){x=x.trim();if(x)scene.push(x);return ' ';}).replace(/\s+/g,' ').trim();
    return {scene:scene.join(' '),bicara:bicara};
  }
  function gabungTeks(scene,bicara){
    scene=String(scene||'').trim();bicara=String(bicara||'').trim();
    return (scene?'('+scene+')':'')+(scene&&bicara?' ':'')+bicara;
  }
  function galatBaris(id,pesan){
    if(typeof showToast==='function')showToast(pesan,'error');
    var r=halaman&&cariEl('[data-baris="'+id+'"]');if(r)r.classList.add('salah');
  }
  async function bantuBaris(id,jenis){
    if(jenis!=='dialog'&&jenis!=='scene')return;
    if(sibukBaris!==null||sibukRevisi!==null||sibukPr!==null||SIBUK||Object.keys(sibukPemain).length){
      if(typeof showToast==='function')showToast('Tunggu AI selesai dulu.','error');
      return;
    }
    var info=cariBaris(id);if(!info)return;
    var pm=cari(S.pemain,info.baris.siapa), nm=pm?pm.nama.trim():'';
    if(!nm){galatBaris(id,'Isi nama pemain dulu.');return;}
    var r0=cariEl('[data-baris="'+id+'"]');if(r0)r0.classList.remove('salah');
    var tp=pisahTeks(info.baris.teks), lain=0;
    info.daftar.forEach(function(d){if(d!==info.baris)lain+=kata(d.teks).length;});
    var sisa=MAKS_KATA-lain;
    if(jenis==='dialog'&&sisa<1){galatBaris(id,'Jatah '+MAKS_KATA+' kata adegan ini sudah penuh.');return;}
    var batas=Math.max(1,Math.min(sisa,Math.max(8,kata(tp.bicara).length)));
    var arah=String(S.arah||'').trim(), sesi=S, adaKonteks=false, pos=0;
    var semua=[S.dialog].concat(S.lanjut.map(function(a){return a.baris;}));
    var cerita=semua.map(function(b,i){
      var baris=b.filter(function(d){return d===info.baris||d.teks.trim();});
      if(!baris.length)return '';
      var ini=(b===info.daftar);if(ini)pos=i+1;
      return 'Adegan '+(i+1)+(ini?' (ADEGAN YANG DIISI)':'')+':\n'+baris.map(function(d){
        var sendiri=(d===info.baris);
        if(!sendiri)adaKonteks=true;
        return nama(d.siapa)+': '+(sendiri?(d.teks.trim()||'[KOSONG]')+'   <== BARIS YANG DIISI':d.teks.trim());
      }).join('\n');
    }).filter(Boolean).join('\n\n');
    var daftarPemain='Pemain:\n'+S.pemain.map(function(p){return '- '+nama(p.id)+(deskripsi(p)?': '+deskripsi(p):'')+(suaraPemain(p)?' (suara: '+suaraPemain(p)+')':'');}).join('\n');
    var sistem=ATURAN_HALUS+'Kamu penulis dialog film pendek berbahasa Indonesia sehari-hari. Tugasmu mengisi SATU baris dalam satu adegan, nyambung dengan baris sebelum dan sesudahnya '
      +'serta adegan lain, tanpa mengulang dialog yang sudah ada. Pakai hanya pemain yang diberikan dan sesuaikan dengan sikap dan suara pemain itu. '
      +'Kalau isi cerita masih sedikit, tulis sesuatu yang wajar untuk membuka atau melanjutkan adegan. ';
    if(jenis==='dialog'){
      sistem+='Tulis UCAPAN baris itu untuk pemain '+nm+', paling banyak '+batas+' kata, tanpa tanda kurung, tanpa nama pemain di depan, tanpa tanda kutip. '
        +'Gerakan atau ekspresi ditulis terpisah oleh aplikasi, jangan dicampur ke ucapan. '
        +(tp.bicara?'User sudah menulis ucapan: "'+tp.bicara+'". Jadikan itu dasar: pertahankan maksudnya, lalu rapikan dan sesuaikan supaya pas dengan cerita. ':'')
        +(tp.scene?'Baris ini juga punya keterangan gerakan "'+tp.scene+'": jangan ditulis ulang, tapi ucapannya harus cocok dengan gerakan itu. ':'');
    }else{
      sistem+='Tulis SATU keterangan scene untuk pemain '+nm+' pada baris ini: apa yang tampak di layar (gerakan, ekspresi, tatapan, atau posisi), singkat, 3 sampai 12 kata, '
        +'kalimat biasa tanpa tanda kurung (aplikasi yang menambahkan kurung), tanpa ucapan, tanpa tanda kutip. Hanya yang terlihat, bukan isi pikiran. '
        +(tp.bicara?'Pemain ini sedang berbicara di baris ini ("'+tp.bicara+'"), jadi keterangan harus cocok dengan ucapan itu dan jangan menyebut nama pemain di awal, contoh: menatap jendela sambil menghela napas. '
          :'Baris ini belum ada ucapan (pemain sedang mendengarkan atau diam), jadi awali dengan nama pemain dalam huruf kecil, contoh: '+nm.toLowerCase()+' menatap jendela mendengarkan. ')
        +(tp.scene?'User sudah menulis keterangan: "'+tp.scene+'". Jadikan itu dasar: pertahankan maksudnya, lalu rapikan. ':'');
    }
    sistem+='Balas HANYA JSON: {"teks":"..."}';
    var isi=daftarPemain+(arah?'\n\nArah cerita: '+arah:'')+(cerita?'\n\nCerita saat ini:\n'+cerita:'')
      +'\n\nIsi '+(jenis==='dialog'?'ucapan':'keterangan scene')+' untuk baris pemain '+nm+(pos?' di adegan '+pos:'')+'.';
    sibukBaris=id;segarTombolBaris(id);
    try{
      var hasil='', tambahan='', lebih=false;
      for(var coba=0;coba<2&&!hasil;coba++){
        var r=await panggilAI([{text:isi+tambahan}],sistem,1024,40000);
        if(!r||!r.resp||!r.resp.ok)throw gagalAI(r);
        var tk='';
        try{
          var t=JSON.parse(r.rawText).candidates[0].content.parts[0].text, m=t.match(/\{[\s\S]*\}/);
          tk=String(JSON.parse(m[0]).teks||'');
        }catch(e){tk='';}
        tk=tk.replace(/\s+/g,' ').trim().replace(/^["\u201C\u201D']+|["\u201C\u201D']+$/g,'');
        if(jenis==='dialog'){
          tk=tk.replace(/\([^)]*\)?/g,' ').replace(/\s+/g,' ').trim();
          S.pemain.forEach(function(q){var qn=q.nama.trim().toLowerCase();if(qn&&tk.toLowerCase().indexOf(qn+':')===0)tk=tk.slice(qn.length+1).trim();}); // awalan "Nama:" dibuang
          if(tk&&kata(tk).length>batas){lebih=true;tk='';tambahan='\n\nPENTING: ucapan paling banyak '+batas+' kata.';}
        }else{
          tk=tk.replace(/[()]/g,' ').replace(/\s+/g,' ').trim().slice(0,MAKS_SCENE).trim();
        }
        hasil=tk;
      }
      if(!hasil)throw new Error(lebih?'Hasil AI kelebihan kata, coba lagi.':'Jawaban AI tidak terbaca, coba lagi.');
      if(S!==sesi||S.tahap!=='isi')return; // isian sudah berganti selama AI menulis
      var info2=cariBaris(id);if(!info2)return; // barisnya sudah dihapus
      var tp2=pisahTeks(info2.baris.teks); // bagian yang tidak diganti memakai tulisan user yang terbaru
      var baru=jenis==='dialog'?gabungTeks(tp2.scene,hasil):gabungTeks(hasil,tp2.bicara);
      info2.baris.teks=baru;
      if(info2.key)simpan();else ubah(); // adegan 1 berubah: storyboard lama tidak cocok lagi
      var ta=terbuka()&&halaman&&cariEl('[data-'+(info2.key?'l-':'')+'teks="'+id+'"]');
      if(ta){ta.value=baru;autoTinggi(ta);}
      var rb=halaman&&cariEl('[data-baris="'+id+'"]');if(rb)rb.classList.remove('salah');
      hitung();
      if(typeof showToast==='function')showToast(jenis==='dialog'?'Dialog dibuat':'Scene dibuat');
    }catch(e){
      if(S===sesi)galatBaris(id,(e&&e.message)||'AI gagal, coba lagi.');
    }finally{
      if(sibukBaris===id)sibukBaris=null;
      if(S===sesi)segarTombolBaris(id);
    }
  }
  // daftar pembicara (foto pemain) yang dibuka di bawah satu baris
  function htmlPilih(d){
    return '<div class="pb-fp-pilih" role="radiogroup" aria-label="Pembicara">'+S.pemain.map(function(p){
      var on=p.id===d.siapa;
      return '<button type="button" class="pb-fp-chip-p'+(on?' on':'')+'" style="--pcr:'+warna(p.id)+'" role="radio" aria-checked="'+(on?'true':'false')+'" data-pilih-siapa="'+d.id+':'+p.id+'">'
        +htmlAvatar(p.id,'kecil')+'<span data-nm="'+p.id+'">'+esc(hurufBesar(nama(p.id)))+'</span></button>';
    }).join('')+'</div>';
  }
  function htmlLembar(daftar,aw,key){
    return daftar.map(function(d,i){return htmlBaris(d,i,aw,daftar.length);}).join('')
      +(daftar.length<MAKS_KATA?'<button type="button" class="pb-fp-dl-tambah" data-aksi="'+(aw?'tambah-baris-l':'tambah-baris')+'" data-ad="'+key+'"><span class="pb-fp-dl-plus">'+IKON.plus+'</span><span>Tambah baris</span></button>':'');
  }
  // tanda akhir adegan buatan AI: 'Penutup' (cerita tamat) atau 'Bersambung' (menggantung). a = adegan lanjutan, kosong = adegan 1
  function lencanaAkhir(a){
    var ada=a?terisi(a.baris).length:terisi(S.dialog).length;
    if(!ada)return '';
    var tutup=a?a.tutup:S.tutup1, sambung=a?a.sambung:S.sambung1;
    return tutup?'Penutup':(sambung?'Bersambung':'');
  }
  // true kalau adegan terakhir cerita ditandai Bersambung: AI berikutnya melanjutkan dari situ (bukan mengganti)
  function bisaLanjutCerita(){
    var a=S.lanjut.length?S.lanjut[S.lanjut.length-1]:null;
    return !!lencanaAkhir(a)&&lencanaAkhir(a)==='Bersambung';
  }
  // satu adegan = satu kartu AKORDEON (hanya satu terbuka, lihat bukaAdegan()): kepala (nomor, judul, pratinjau, hitungan kata, bar) selalu terlihat,
  // isinya (lembar dialog, Revisi, hapus adegan) terbuka/tertutup. a = adegan lanjutan (kosong untuk adegan pertama)
  function htmlAdegan(no,daftar,aw,a){
    var key=a?a.id:0, buka=S.buka===key, lc=lencanaAkhir(a);
    return '<section class="pb-fp-kartu pb-fp-adegan'+(buka?' buka':'')+'" data-adegan="'+key+'">'
      +'<button type="button" class="pb-fp-ad-kepala" data-aksi="adegan-buka" data-ad-k="'+key+'" aria-expanded="'+(buka?'true':'false')+'" aria-controls="pb-fp-ad-'+key+'">'
      +'<span class="pb-fp-ad-no">'+no+'</span>'
      +'<span class="pb-fp-ad-tengah"><span class="pb-fp-ad-baris1"><span class="pb-fp-adegan-judul">Adegan '+no+'</span>'+(lc?'<span class="pb-fp-lencana">'+lc+'</span>':'')+'</span>'
      +'<span class="pb-fp-ad-pra" data-pra></span></span>'
      +'<span class="pb-fp-hitung" data-hitung></span>'+IKON.bawah
      +'<span class="pb-fp-garis"><u></u></span></button>'
      +'<div class="pb-fp-ad-isi" id="pb-fp-ad-'+key+'"><div class="pb-fp-ad-dalam"><div class="pb-fp-ad-pad">'
      +(((S.obrol||{})[key]||{}).u||[]).slice(-1).map(function(t){return '<div class="pb-fp-psn saya">'+esc(t)+'</div>';}).join('')
      +'<div class="pb-fp-lembar" data-lembar="'+key+'">'+htmlLembar(daftar,aw,key)+'</div>'
      +htmlObjek(key)
      +htmlObrol(key,no,a?a.id:0) // selalu ada: adegan yang baru diketik tidak digambar ulang, jadi kolomnya tidak boleh bergantung pada isi saat digambar
      +'</div></div></div></section>';
  }
  // ── DISKUSI LANGSUNG DI KARTU ADEGAN ────────────────────────────
  // Tidak ada kolom obrolan terpisah: AI menulis dialog langsung ke kartu, lalu di bawah dialog ada balasan AI, 3 saran, dan kolom usulan.
  // S.dk = {v:2,cast,arah,jml,sambung,sebelum,awal} (rencana cerita), S.obrol[kunciAdegan] = {a:balasan,s:[saran],u:[usulan user]}
  function pilihan(){S.pilih=(S.pilih||[]).filter(function(id){return cari(S.pemain,id);});return S.pilih;}
  function sisiZigzag(d){var kanan=false;return d.map(function(x,i){if(i&&x.siapa!==d[i-1].siapa)kanan=!kanan;return kanan;});}
  function kartuSemua(){
    return [{k:0,baris:S.dialog,tanda:S.tutup1?'tutup':(S.sambung1?'sambung':'')}]
      .concat(S.lanjut.map(function(x){return {k:x.id,baris:x.baris,tanda:x.tutup?'tutup':(x.sambung?'sambung':'')};}));
  }
  function aiSedang(){return SIBUK||sibukRevisi!==null||sibukPr!==null||sibukBaris!==null||Object.keys(sibukPemain).length>0;}
  function sibukTolak(){ // true = masih ada AI bekerja; user diberi tahu, bukan tombolnya diam saja
    if(!aiSedang())return false;
    if(typeof showToast==='function')showToast('Tunggu AI selesai dulu.','error');
    return true;
  }
  function htmlObrol(k,no,hapusId){
    var o=(S.obrol||{})[k], sb=sibukRevisi===k, mati=sibukRevisi!==null||SIBUK?' disabled':'';
    var semua=kartuSemua(), akhir=semua[semua.length-1], dk=S.dk;
    var lanjut=dk&&akhir.k===k&&terisi(akhir.baris).length&&semua.length<dk.awal+dk.jml;
    return '<div class="pb-fp-ob">'
      +(o&&o.a?'<div class="pb-fp-psn">'+esc(o.a)+'</div>':'')
      +'<div class="pb-fp-ai-baris pb-fp-rev-baris"><button type="button" class="pb-fp-ai-pemain pb-fp-pr-btn'+(promptPanel===k?' on':'')+'" data-pr-buka="'+k+'" aria-expanded="'+(promptPanel===k)+'" hidden>'+IKON.prompt+'<span>Buat prompt</span></button>'
      +'<span class="pb-fp-rw-w" data-rw-w="a:'+k+'">'+htmlNav('a:'+k,rwAdegan(k))+'</span>'
      +(hapusId?'<button type="button" class="pb-fp-x pb-fp-hapus-ad" data-hapus-adegan="'+hapusId+'" aria-label="Hapus adegan '+no+'">'+IKON.sampah+'</button>':'')
      +'</div><div class="pb-fp-pr" data-pr="'+k+'" hidden></div>'
      +(lanjut?'<button type="button" class="pb-fp-emas pb-fp-ob-lanjut" data-aksi="ob-lanjut"'+mati+'>'+(sibukRevisi==='baru'?IKON.putar+'<span>AI menulis...</span>':'<span>Lanjut adegan '+(semua.length+1)+'</span>')+'</button>':'')
      +(o&&o.s&&o.s.length?'<div class="pb-fp-saran">'+o.s.map(function(t,i){return '<button type="button" data-aksi="ob-saran" data-rev-k="'+k+'" data-i="'+i+'"'+mati+'>'+esc(t)+'</button>';}).join('')+'</div>':'')
      +'<div class="pb-fp-ob-kirim"><textarea class="pb-fp-in" data-rev="'+k+'" rows="1" placeholder="Tulis ide, AI buatkan" aria-label="Usulan untuk adegan '+no+'" spellcheck="false"'+(sb?' disabled':'')+'>'+esc(revisiTeks[k]||'')+'</textarea>'
      +'<button type="button" class="pb-fp-btn pb-fp-ikon" data-aksi="ob-kirim" data-rev-k="'+k+'" aria-label="Kirim ke AI"'+mati+'>'+(sb?IKON.putar:IKON.kirim)+'</button></div>'
      +'<div class="pb-fp-err" data-err-rev="'+k+'" role="alert">'+esc(galatAdg[k]||'')+'</div>'
      +'</div>';
  }
  // tombol di bawah semua adegan
  function htmlAksiBawah(){
    return '<button type="button" class="pb-fp-tambah" data-aksi="adegan-manual">'+IKON.plus+'<span>Tambah adegan</span></button>';
  }
  function teksAdegan(){
    var semua=[S.dialog].concat(S.lanjut.map(function(a){return a.baris;})).map(terisi).filter(function(b){return b.length;});
    return semua.map(function(b,i){return 'Adegan '+(i+1)+':\n'+b.map(function(d){return nama(d.siapa)+': '+d.teks.trim();}).join('\n');}).join('\n\n');
  }
  // satu permintaan ke AI = dialog SATU adegan + balasan + saran. o = {cast,no,total,tanda,arah,sebelum,cerita,draf,usul,minta}
  async function tulisAdegan(o){
    var daftarNama=function(a){return a.filter(function(x){return cari(S.pemain,x.siapa);}).map(function(x){return nama(x.siapa)+': '+x.teks.trim();}).join('\n');};
    var sistem=ATURAN_HALUS+'Kamu penulis skenario film pendek berbahasa Indonesia sehari-hari, sedang berdiskusi santai dengan pembuat film. Ceritanya harus seperti film sungguhan: tokoh punya keinginan, ada konflik yang meningkat, titik balik, dan penutup yang bermakna; tiap adegan punya sebab-akibat dengan adegan lain. '
      +'Balas HANYA satu objek JSON: {"balasan":"","dialog":[{"siapa":"nama","teks":""}],"saran":[]}. "balasan" = 1-2 kalimat menanggapi user lalu menanyakan apakah sudah sesuai. "saran" = tepat 3 usulan perubahan yang berbeda, masing-masing maksimal 10 kata. '
      +'Film ini '+o.total+' adegan. Tulis HANYA adegan '+o.no+', nyambung dengan adegan sebelum dan sesudahnya tanpa mengulang dialognya. 2 sampai '+BARIS_ADEGAN+' baris. '+ATURAN_UCAPAN
      +(o.tanda==='sambung'?'Adegan ini sengaja menggantung (bersambung). ':(o.tanda==='tutup'?'Adegan ini menuntaskan cerita. ':''))
      +'Pakai hanya nama pemain yang diberikan. "saran" wajib berisi 3 butir.';
    var isi='Pemain:\n'+o.cast.map(function(id){var p=cari(S.pemain,id);return '- '+nama(id)+(deskripsi(p)?': '+deskripsi(p):'')+(suaraPemain(p)?' (suara: '+suaraPemain(p)+')':'');}).join('\n')
      +'\nArah cerita dari user: '+(o.arah||'bebas, usulkan yang menarik')
      +(o.sebelum?'\nCerita sebelumnya (lanjutkan):\n'+o.sebelum:'')
      +(o.cerita?'\n\nAdegan lain yang sudah ada:\n'+o.cerita:'')
      +(o.draf&&o.draf.length?'\n\nIsi adegan '+o.no+' sekarang:\n'+daftarNama(o.draf):'')
      +(o.usul&&o.usul.length?'\nUsulan user sebelumnya (tetap dihormati): '+o.usul.join(' | '):'')
      +(o.minta?'\nUsulan user sekarang, wajib diikuti: '+o.minta:'');
    var out=null, cadangan=null, sebagian=null, jarak=Infinity, ulang='', asing=[], terbaca=false;
    var bolehNama=o.cast.map(nama).join(', ');
    var rapat=function(t){return String(t||'').replace(/\([^)]*\)?/g,'').replace(/[^\p{L}\p{N}]+/gu,'').toLowerCase();};
    for(var c=0;c<4&&!out;c++){
      var r=await panggilAI([{text:isi+ulang}],sistem,8192,90000);
      if(!r||!r.resp||!r.resp.ok){if(cadangan||sebagian)break;throw gagalAI(r);}
      var j=null;try{j=JSON.parse(JSON.parse(r.rawText).candidates[0].content.parts[0].text.match(/\{[\s\S]*\}/)[0]);}catch(e){}
      ulang='\n\nPENTING: ikuti format JSON, pakai nama pemain yang diberikan, total ucapan harus tepat '+MAKS_KATA+' kata.';
      if(!j)continue;
      terbaca=true;
      var d=(Array.isArray(j.dialog)?j.dialog:[]).filter(function(x){return x&&String(x.teks||'').trim();}).map(function(x){
        var n=rapat(x.siapa);
        if(!o.cast.some(function(id){return rapat(nama(id))===n;})&&asing.indexOf(String(x.siapa))<0)asing.push(String(x.siapa));
        return {siapa:o.cast.filter(function(id){return rapat(nama(id))===n;})[0],teks:String(x.teks).trim()};});
      if(!d.length)continue;
      if(!d.every(function(x){return x.siapa;})){
        // ada pembicara di luar daftar: minta AI mengulang, simpan baris yang sah sebagai cadangan terakhir
        var sah=d.filter(function(x){return x.siapa;});
        if(sah.length&&(!sebagian||sah.length>sebagian.d.length))sebagian={a:'Sebagian baris dibuang karena pembicaranya belum ada di daftar pemain.',s:(Array.isArray(j.saran)?j.saran:[]).slice(0,3).map(String),d:sah};
        ulang+=' Jawabanmu tadi memakai pembicara yang tidak ada. \"siapa\" HANYA boleh: '+bolehNama+'. Tokoh lain tidak boleh bicara.';
        continue;
      }
      var n=hitungBaris(d), saran=(Array.isArray(j.saran)?j.saran:[]).slice(0,3).map(String);
      var hasil={a:String(j.balasan||'Sudah sesuai?'),s:saran,d:d};
      var pas=d.length<=BARIS_ADEGAN;
      if(pas&&n===MAKS_KATA&&(saran.length===3||c>1)){out=hasil;break;}
      // simpan hasil yang paling mendekati: di bawah batas lebih diutamakan daripada kelebihan
      var nilai=(n<=MAKS_KATA?MAKS_KATA-n:100+n-MAKS_KATA)+(pas?0:50);
      if(nilai<jarak){cadangan=hasil;cadangan.n=n;jarak=nilai;}
      if(pas&&c>0&&n>=MIN_KATA_AI&&n<=MAKS_KATA)break;
      if(n!==MAKS_KATA)ulang+=' Jawabanmu tadi '+n+' kata ('+(n<MAKS_KATA?'kurang '+(MAKS_KATA-n):'kelebihan '+(n-MAKS_KATA))+'). Perbaiki dialog ini: '+JSON.stringify(j.dialog);
    }
    if(!out&&cadangan){
      out=cadangan;
      if(out.n>MAKS_KATA)out.a='Dialognya '+out.n+' kata, kelebihan '+(out.n-MAKS_KATA)+'. Pendekkan dulu, atau kirim "persingkat dialognya".';
      else if(out.n<MIN_KATA_AI)out.a='Dialognya baru '+out.n+' kata dari '+MAKS_KATA+'. Kamu bisa tambah sendiri atau minta AI memanjangkannya.';
    }
    if(!out)out=sebagian;
    if(!out)throw new Error(asing.length?'AI memakai tokoh yang belum ada di adegan: '+asing.join(', ')+'. Tambahkan dulu sebagai pemain.'
      :(terbaca?'AI tidak menulis dialog, coba tulis idemu lebih jelas.':'Jawaban AI terpotong atau tidak terbaca, coba lagi.'));
    return out;
  }
  function barisBaru(d){return d.map(function(x){return {id:idBaru(),siapa:x.siapa,teks:x.teks};});}
  // pemain untuk AI: pilihan cerita (atau semua yang bernama) ditambah yang sudah bicara di adegan itu
  function castAI(draf){
    var c=(S.dk?S.dk.cast:pilihan()).filter(function(id){return cari(S.pemain,id);});
    if(!c.length)c=S.pemain.map(function(p){return p.id;});
    (draf||[]).forEach(function(d){if(c.indexOf(d.siapa)<0&&cari(S.pemain,d.siapa))c.push(d.siapa);});
    return c.filter(function(id){return cari(S.pemain,id).nama.trim();});
  }
  function ceritaLain(semua,pos){
    return semua.map(function(x,i){
      var b=terisi(x.baris);if(!b.length||i===pos)return '';
      return 'Adegan '+(i+1)+':\n'+b.map(function(d){return nama(d.siapa)+': '+d.teks.trim();}).join('\n');
    }).filter(Boolean).join('\n\n');
  }
  function geserKartu(k){var el=cariEl('[data-adegan="'+k+'"]');if(el)geserKe(el);}
  // usulan untuk adegan k (diketik atau dari tombol saran): dialog di kartu itu langsung diperbarui
  async function kirimObrol(k,minta){
    if(sibukTolak())return;
    var semua=kartuSemua(), pos=-1;semua.forEach(function(x,i){if(x.k===k)pos=i;});
    if(pos<0)return;
    var draf=terisi(semua[pos].baris);
    minta=String(minta||'').trim();
    var cast=castAI(draf);
    // pemain yang disebut di usulan ikut boleh bicara
    S.pemain.forEach(function(p){
      var n=p.nama.trim();if(!n||cast.indexOf(p.id)>=0)return;
      var re=new RegExp('(^|[^\\p{L}\\p{N}])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','iu');
      if(re.test(minta))cast.push(p.id);
    });
    galatAdg[k]=draf.length&&!minta?'Tulis usulanmu dulu.':(!cast.length?'Isi nama pemain dulu.':'');
    if(galatAdg[k]){gambar();return;}
    var sesi=S, dk=S.dk, o=(S.obrol||{})[k]||{}, total=Math.max(semua.length,dk?dk.awal+dk.jml:0);
    var tanda=semua[pos].tanda||(dk&&pos+1===dk.awal+dk.jml?(dk.sambung?'sambung':'tutup'):'');
    sibukRevisi=k;gambar();
    try{
      var out=await tulisAdegan({cast:cast,no:pos+1,total:total,tanda:tanda,arah:dk?dk.arah:String(S.arah||'').trim(),sebelum:dk?dk.sebelum:'',
        cerita:ceritaLain(semua,pos),draf:draf,usul:o.u,minta:minta});
      var ad=k?cari(S.lanjut,k):null;
      if(S!==sesi||(k&&!ad))return; // isian sudah berganti selama AI menulis
      var sebelumB=salinBaris(k?ad.baris:S.dialog), baru=barisBaru(out.d);
      if(k)ad.baris=baru;else S.dialog=baru;
      catatRwUmum(rwAdegan(k,true),sebelumB,barisIsi(sebelumB),salinBaris(baru));
      (S.obrol=S.obrol||{})[k]={a:out.a,s:out.s,u:(o.u||[]).concat(minta?[minta]:[]).slice(-6)};
      delete revisiTeks[k];sibukRevisi=null;edit=null;simpan();gambar();geserKartu(k);
    }catch(e){if(S===sesi)galatAdg[k]=(e&&e.message)||'AI gagal, coba lagi.';}
    finally{if(S===sesi&&sibukRevisi===k){sibukRevisi=null;if(terbuka())gambar();}}
  }
  async function lanjutAdegan(){
    if(!S.dk||sibukTolak())return;
    var sesi=S, dk=S.dk, semua=kartuSemua(), terakhir=semua[semua.length-1].k, no=semua.length+1, total=dk.awal+dk.jml;
    var tanda=no===total?(dk.sambung?'sambung':'tutup'):'';
    var cast=castAI();
    if(!cast.length){galatAdg[terakhir]='Isi nama pemain dulu.';gambar();return;}
    var usul=[];Object.keys(S.obrol||{}).forEach(function(x){usul=usul.concat(S.obrol[x].u||[]);});
    sibukRevisi='baru';galatAdg[terakhir]='';gambar();
    try{
      var out=await tulisAdegan({cast:cast,no:no,total:total,tanda:tanda,arah:dk.arah,sebelum:dk.sebelum,cerita:ceritaLain(semua,-1),usul:usul.slice(-6)});
      if(S!==sesi)return;
      var k=idBaru();
      S.lanjut.push({id:k,tutup:tanda==='tutup',sambung:tanda==='sambung',baris:barisBaru(out.d)});
      (S.obrol=S.obrol||{})[k]={a:out.a,s:out.s,u:[]};
      S.buka=k;promptPanel=null;edit=null;sibukRevisi=null;simpan();gambar();geserKartu(k);
    }catch(e){if(S===sesi)galatAdg[terakhir]=(e&&e.message)||'AI gagal, coba lagi.';}
    finally{if(S===sesi&&sibukRevisi==='baru'){sibukRevisi=null;if(terbuka())gambar();}}
  }
  function klikDiskusi(t){
    var a=t.getAttribute('data-aksi')||'', k=+t.getAttribute('data-rev-k');
    if(a==='ob-kirim'){kirimObrol(k,revisiTeks[k]);return true;}
    if(a==='ob-saran'){kirimObrol(k,((S.obrol||{})[k]||{s:[]}).s[+t.getAttribute('data-i')]);return true;}
    if(a==='ob-lanjut'){lanjutAdegan();return true;}
    return false;
  }

  function htmlIsi(){
    return htmlAtas('Bikin Film Pendek','Kembali',true)
      +htmlLangkah(1,'Siapa pemainnya?')+htmlBagianPemain()
      +htmlLangkah(2,'Di mana tempatnya?')+htmlLokasi()
      +htmlLangkah(3,'Apa ceritanya?')
      +htmlAdegan(1,S.dialog,'',null)
      +S.lanjut.map(function(a,i){return htmlAdegan(i+2,a.baris,'l-',a);}).join('')
      +htmlAksiBawah();
  }

  // ── tombol Prompt di kartu adegan ───────────────────────────────
  function slot(n,url,ikon,label){
    return '<div class="pb-fp-slot"><div class="pb-fp-slot-gb">'+(url?'<img src="'+esc(url)+'" alt="">':ikon)+'<i>'+n+'</i></div><span>'+esc(label)+'</span></div>';
  }
  var TOMBOL_FLOW='<a class="pb-fp-btn pb-fp-flow" href="https://flow.google.com" target="_blank" rel="noopener"><span>Google Flow</span>'+IKON.luar+'</a>';
  function dialogAdegan(k){var a=k?cari(S.lanjut,k):null;return terisi(k?(a?a.baris:[]):S.dialog);}
  function idxAdegan(k){return k?adeganIsi().indexOf(cari(S.lanjut,k))+1:0;}
  function htmlPanelPrompt(k){
    if(sibukPr===k)return '<div class="pb-fp-aksi"><button type="button" class="pb-fp-emas" disabled>'+IKON.putar+'<span>'+(prKe?'AI menyiapkan adegan '+prKe+' dulu...':'AI mengisi prompt...')+'</span></button></div>';
    var i=idxAdegan(k), hadir=pemainDipakai(dialogAdegan(k)), objek=daftarObjek(k);
    // prompts[]: genap = storyboard, ganjil = video
    var sb=i*2, vd=sb+1;
    prompts[sb]=promptVideo(i);terapkanUbahan(sb);
    prompts[vd]=promptFilm(i);terapkanUbahan(vd);
    // kotak "Upload foto" harus cocok dengan promptnya
    var pemain=hadir.map(function(p,n){return slot(n+2,foto[p.id],IKON.orang,nama(p.id));}).join(''), sesudah=2+hadir.length;
    function slotObjek(mulai){return objek.map(function(o,n){return slot(mulai+n,'',IKON.gambar,namaObjek(o));}).join('');}
    return htmlHasil(sb,'Storyboard',slot(1,fotoLokasi,IKON.pin,'Lokasi')+pemain+slotObjek(sesudah))
      +htmlHasil(vd,'Video',slot(1,'',IKON.gambar,'Storyboard')+pemain+slotObjek(sesudah));
  }
  function htmlHasil(idx,judul,kotak){
    var buka=!!promptBuka[idx];
    return '<div class="pb-fp-up-label">Prompt '+judul+'</div><div class="pb-fp-up">'+kotak+'</div>'
      +((edit&&edit.idx===idx)?htmlEditor(idx)
        :'<div class="pb-fp-pre-bungkus'+(buka?' buka':'')+'" data-pre="'+idx+'">'
        +'<button type="button" class="pb-fp-lihat" data-lihat="'+idx+'" aria-expanded="'+buka+'"><span>Lihat prompt</span>'+IKON.maju+'</button>'
        +'<div class="pb-fp-pre-isi"><pre>'+esc(prompts[idx])+'</pre></div></div>'
        +'<div class="pb-fp-aksi"><button type="button" class="pb-fp-emas" data-salin="'+idx+'">'+IKON.salin+'<span>Salin prompt '+judul.toLowerCase()+'</span></button>'+TOMBOL_FLOW+tombolPensil(idx)+'</div>');
  }
  // panel hanya tampil selama alurnya masih cocok dengan isian; isian berubah = tertutup, ketuk Prompt lagi
  function segarPrompt(){
    [].forEach.call(halaman.querySelectorAll('[data-pr]'),function(box){
      var k=+box.getAttribute('data-pr'), ada=!!dialogAdegan(k).length;
      var buka=ada&&promptPanel===k&&(sibukPr===k||!!alurUntuk(idxAdegan(k)));
      var b=cariEl('[data-pr-buka="'+k+'"]');
      if(b){b.hidden=!ada;b.classList.toggle('on',buka);b.setAttribute('aria-expanded',buka?'true':'false');}
      if(!buka&&promptPanel===k)promptPanel=null; // panel usang tertutup: satu ketukan berikutnya langsung membuat yang baru
      var h=buka?htmlPanelPrompt(k):'';
      box.hidden=!buka;
      if(box._h!==h){box._h=h;box.innerHTML=h;}
    });
  }
  function geserPanel(k){var el=cariEl('[data-pr="'+k+'"]');if(el&&!el.hidden)geserKe(el);} // prompt langsung terlihat tanpa menggulir
  function galatKartu(k,pesan){
    galatAdg[k]=pesan;
    var er=cariEl('[data-err-rev="'+k+'"]');if(er)er.textContent=pesan;
    if(typeof showToast==='function')showToast(pesan,'error');
  }
  // Ketuk Prompt: deskripsi dan suara pemain yang MASIH KOSONG diisi AI, lalu AI mengisi alur adegan itu. Tulisan user tidak ditimpa.
  async function bukaPrompt(k){
    if(promptPanel===k&&sibukPr===null){promptPanel=null;edit=null;segarPrompt();return;}
    if(sibukTolak())return;
    var d=dialogAdegan(k);if(!d.length)return;
    var n=hitungBaris(d);
    if(n>MAKS_KATA){galatKartu(k,'Dialog '+n+' kata. Maksimal '+MAKS_KATA+' kata.');return;}
    if(pemainDipakai(d).some(function(p){return !p.nama.trim();})){pemainBuka=true;gambar();galatKartu(k,'Isi nama pemain dulu.');return;}
    if(daftarObjek(k).some(function(o){return !namaObjek(o);})){galatKartu(k,'Isi nama objek dulu.');return;}
    // adegan sebelumnya ikut disiapkan, karena adegan ini disambung dari sana
    var semua=semuaAdegan(), urut=[], pm=[];
    semua.slice(0,idxAdegan(k)+1).forEach(function(x,j){
      if(!x.length)return;urut.push(j);
      pemainDipakai(x).forEach(function(p){if(pm.indexOf(p)<0)pm.push(p);});
    });
    if(pm.some(function(p){return !p.nama.trim();})){pemainBuka=true;gambar();galatKartu(k,'Isi nama pemain dulu.');return;}
    var sesi=S;
    promptPanel=k;edit=null;bersihGalat(k);
    if(alurUntuk(idxAdegan(k))){segarPrompt();geserPanel(k);return;}
    sibukPr=k;prKe=0;segarPrompt();
    try{
      if(fotoProses.length)await Promise.all(fotoProses);
      for(var i=0;i<pm.length;i++){
        if(S!==sesi)return;
        if(!deskripsi(pm[i]))await bantuDeskripsi(pm[i].id);
        if(S!==sesi)return;
        if(cari(S.pemain,pm[i].id)&&!suaraPemain(pm[i]))await bantuSuara(pm[i].id);
      }
      for(var u=0;u<urut.length;u++){
        if(S!==sesi||(k&&!cari(S.lanjut,k))||!dialogAdegan(k).length)return;
        var j=urut[u];
        if(j>idxAdegan(k)||!(semuaAdegan()[j]||[]).length||alurUntuk(j))continue;
        prKe=j===idxAdegan(k)?0:j+1;segarPrompt();
        await buatAlur(j,kunciKe(j));
      }
      if(S!==sesi)return;
      sibukPr=null;prKe=0;segarPrompt();geserPanel(k);
      if(!alurUntuk(idxAdegan(k)))galatKartu(k,'Isian berubah, ketuk Buat prompt lagi.');
    }catch(e){if(S===sesi){promptPanel=null;galatKartu(k,(e&&e.message)||'AI gagal, coba lagi.');}}
    finally{if(S===sesi&&sibukPr===k){sibukPr=null;prKe=0;if(terbuka())segarPrompt();}}
  }
  function bersihGalat(k){delete galatAdg[k];var er=cariEl('[data-err-rev="'+k+'"]');if(er)er.textContent='';}

  // ── hitungan kata dan pemeriksaan ───────────────────────────────
  // Tiap adegan: hitungan kata + bar + pratinjau di kepala kartu (tetap terlihat waktu adegan tertutup) dan penanda baris yang melewati
  // batas MAKS_KATA. Kata TIDAK lagi ditampilkan satu per satu bernomor (permintaan user, 21 Des 2026).
  function hitung(){
    segarPrompt();
    var semua=[{id:0,baris:S.dialog,no:1}].concat(S.lanjut.map(function(a,i){return {id:a.id,baris:a.baris,no:i+2};}));
    semua.forEach(function(ad){
      var n=0, kartu=cariEl('[data-adegan="'+ad.id+'"]'), sisi=sisiZigzag(ad.baris);
      ad.baris.forEach(function(d,bi){
        n+=kata(d.teks).length;
        var r=kartu&&kartu.querySelector('[data-baris="'+d.id+'"]');
        if(r){r.classList.toggle('lebih',n>MAKS_KATA);r.classList.toggle('kanan',sisi[bi]);}
      });
      var over=n>MAKS_KATA;
      if(kartu){
        kartu.classList.toggle('lewat',over);
        kartu.classList.toggle('kosong',!terisi(ad.baris).length);
        var h=kartu.querySelector('[data-hitung]');if(h)h.innerHTML='<b>'+n+'</b>/'+MAKS_KATA+' kata';
        var g=kartu.querySelector('.pb-fp-garis u');if(g)g.style.width=Math.min(100,n/MAKS_KATA*100)+'%';
        var pr=kartu.querySelector('[data-pra]');if(pr)pr.innerHTML=htmlPratinjau(ad.baris);
      }
    });
    [S.pemain.some(function(p){return p.nama.trim();}),!!fotoLokasi,semua.some(function(a){return terisi(a.baris).length;})].forEach(function(ok,i){var el=cariEl('[data-step="'+(i+1)+'"]');if(el)el.classList.toggle('beres',!!ok);});
  }
  function gambar(){
    if(S.buka!=null&&S.buka!==0&&!cari(S.lanjut,S.buka))S.buka=0; // adegan yang terbuka harus masih ada
    pilihBuka=null; // daftar pembicara hanya ada selama dibuka, tidak ikut digambar ulang
    aiBarisBuka=null; // menu AI baris juga
    halaman.innerHTML=htmlIsi();
    hitung();
    autoTinggiSemua();
  }

  // ── tombol Kembali HP/browser ───────────────────────────────────
  // Buka halaman = 1 entri riwayat. ABAIKAN = popstate buatan kita sendiri.
  var LAPIS=0, ABAIKAN=0;
  function dorong(){try{history.pushState({pbFp:1},'');LAPIS++;}catch(e){}}
  function lepas(n){if(n<1)return;ABAIKAN++;try{history.go(-n);}catch(e){ABAIKAN--;}}
  function terbuka(){var h=document.getElementById('panduan');return !!(h&&h.classList.contains('pb-fp-on'));}
  function mundur(){document.getElementById('panduan').classList.remove('pb-fp-on');keAtas();} // isian -> tab Panduan
  window.addEventListener('popstate',function(){
    if(ABAIKAN>0){ABAIKAN--;return;}
    if(!LAPIS||!terbuka())return;
    LAPIS--;mundur();
  });

  window.pbFilmBuka=function(){
    var tab=document.getElementById('panduan'),wrap=tab&&tab.querySelector('.wrap');
    if(!wrap)return;
    if(!halaman){
      halaman=document.createElement('div');halaman.id='pb-fp-page';
      // Tombol tidak boleh merebut fokus dari kolom isian: kalau keyboard menutup saat jari mengetuk,
      // menu bawah muncul lagi, tombolnya bergeser, dan ketukan pertama hilang.
      halaman.addEventListener('mousedown',function(e){if(e.target.closest('button'))e.preventDefault();});
      halaman.addEventListener('click',klik);
      halaman.addEventListener('input',ketik);
      halaman.addEventListener('change',ganti);
      halaman.addEventListener('keydown',tekan);
      halaman.addEventListener('beforeinput',sebelumKetik);
      halaman.addEventListener('paste',tempel);
      halaman.addEventListener('focusin',fokusMasuk);
      wrap.appendChild(halaman);
    }
    S=muat();pasangFotoTersimpan();ubahan=muatUbahan();sibukPemain={};revisiTeks={};sibukRevisi=null;sibukPr=null;galatAdg={};promptPanel=null;menuBuka=false;gkBuka=false;gkKetik='';gkPesan='';pemainBuka=false;pilihBuka=null;aiBarisBuka=null;sibukBaris=null;SIBUK=false;promptBuka={};tabAdegan={};galatAI='';edit=null;aiBuka=!S.dialog.concat(semuaLanjut()).some(function(d){return d.teks.trim();});gambar();
    tab.classList.add('pb-fp-on');
    autoTinggiSemua(); // baru bisa diukur setelah halaman tampil
    LAPIS=0;dorong();
    keAtas();
  };
  window.pbFilmTutup=function(){
    if(!terbuka())return;
    document.getElementById('panduan').classList.remove('pb-fp-on');
    var n=LAPIS;LAPIS=0;lepas(n);
  };

  // ── interaksi ───────────────────────────────────────────────────
  function ubah(){S.jadi=false;simpan();} // isian berubah -> storyboard lama tidak cocok lagi
  function ketik(e){
    var t=e.target,d,er;
    if(t.classList.contains('salah'))t.classList.remove('salah');
    var rsalah=t.closest&&t.closest('.pb-fp-dl.salah');if(rsalah)rsalah.classList.remove('salah');
    if(t.hasAttribute('data-gk')){gkKetik=t.value;gkPesan='';return;}
    if(t.hasAttribute('data-nama-objek')){
      var ob=cari(semuaObjek(),+t.getAttribute('data-nama-objek'));if(ob){ob.nama=t.value;ubah();segarPrompt();}
      return;
    }
    if(t.hasAttribute('data-arah')){
      S.arah=t.value;simpan();autoTinggi(t);
      if(galatAI){galatAI='';er=cariEl('[data-err-ai]');if(er)er.textContent='';}
    }else if(t.hasAttribute('data-nama')){
      d=cari(S.pemain,+t.getAttribute('data-nama'));d.nama=t.value;ubah();
      segarNama(d.id);hitung(); // nama di dialog dan huruf bulatan ikut berubah saat mengetik
      er=cariEl('[data-err]');if(er)er.textContent='';
      er=cariEl('[data-err-pemain]');if(er)er.textContent='';
    }else if(t.hasAttribute('data-desk')){
      cari(S.pemain,+t.getAttribute('data-desk')).deskripsi=t.value.replace(/\n+/g,' ');ubah();autoTinggi(t);
    }else if(t.hasAttribute('data-suara')){
      cari(S.pemain,+t.getAttribute('data-suara')).suara=t.value.replace(/\s+/g,' ').slice(0,MAKS_SUARA);simpan(); // suara tidak mengubah storyboard: "storyboard sudah jadi" tetap
    }else if(t.hasAttribute('data-teks')){
      if(t.value.indexOf('\n')>=0)t.value=t.value.replace(/\s*\n+\s*/g,' '); // satu baris = satu ucapan
      cari(S.dialog,+t.getAttribute('data-teks')).teks=t.value;ubah();autoTinggi(t);hitung();
    }else if(t.hasAttribute('data-l-teks')){
      if(t.value.indexOf('\n')>=0)t.value=t.value.replace(/\s*\n+\s*/g,' ');
      // dialog lanjutan tidak membatalkan "storyboard sudah jadi": storyboard adegan pertama tidak berubah
      cari(semuaLanjut(),+t.getAttribute('data-l-teks')).teks=t.value;simpan();autoTinggi(t);hitung();
    }else if(t.hasAttribute('data-rev')){
      revisiTeks[t.getAttribute('data-rev')]=t.value;autoTinggi(t);bersihGalat(+t.getAttribute('data-rev'));
    }else if(t.hasAttribute('data-edit-ta')&&edit){
      edit.teks=t.value;autoTinggi(t);
      if(edit.galat)galatEdit('');
      return;
    }
    segarPrompt(); // nama, deskripsi, suara, atau dialog berubah: panel prompt yang sudah usang ditutup
  }
  function pasangFoto(input,url){
    setTimeout(hitung,0);
    var ub=input.parentNode.querySelector('.pb-fp-foto');if(!ub)return;
    var im=ub.querySelector('img');
    if(!im){
      var ic=ub.querySelector('svg');if(ic)ic.remove();
      im=document.createElement('img');im.alt='';ub.insertBefore(im,ub.firstChild);
    }
    im.src=url;ub.classList.add('ada');
    var tk=input.parentNode.querySelector('.pb-fp-lok-teks');if(tk)tk.textContent='Ganti foto';
  }
  function ganti(e){
    var t=e.target;
    if(t.hasAttribute('data-foto')&&t.files&&t.files[0]){
      var k=t.getAttribute('data-foto'),berkas=t.files[0];
      if(k==='lokasi'){
        var url=URL.createObjectURL(berkas);
        if(fotoLokasi)URL.revokeObjectURL(fotoLokasi);fotoLokasi=url;
        fotoLokasiData='';
        var pl=kecilkanFoto(berkas).then(function(d){if(fotoLokasi===url){fotoLokasiData=d||'';if(halaman)segarPrompt();}},function(){})
          .then(function(){fotoProses=fotoProses.filter(function(x){return x!==pl;});});
        fotoProses.push(pl);
        pasangFoto(t,url);
      }else{
        // foto pemain dikecilkan jadi data URL supaya bisa ikut Simpan dan tersinkron ke akun
        var pr=kecilkanFoto(berkas).then(function(du){
          if(!cari(S.pemain,+k))return;
          if(typeof foto[k]==='string'&&foto[k].indexOf('blob:')===0)URL.revokeObjectURL(foto[k]);
          foto[k]=du;
          var kolom=halaman&&cariEl('[data-foto="'+k+'"]');if(kolom)pasangFoto(kolom,du);
          segarAvatar(+k); // foto pemain langsung tampil di dialog dan pratinjau adegan
          segarPrompt(); // kotak Upload foto di panel prompt ikut berganti
        }).catch(function(){
          if(typeof showToast==='function')showToast('Foto tidak bisa dibaca','error');
        }).then(function(){fotoProses=fotoProses.filter(function(x){return x!==pr;});});
        fotoProses.push(pr);
      }
      t.value=''; // memilih foto yang sama lagi tetap terbaca
    }
  }
  // Enter: nama -> deskripsi -> suara -> nama pemain berikutnya; dialog -> baris berikutnya (baris baru kalau sudah di ujung)
  function tekan(e){
    if(pintasanDialog(e))return;
    // Pintasan global "C = salin hasil Prompt Foto" (umum-alat-bantu.js) tidak mengecek apakah user sedang mengetik:
    // tanpa ini huruf c dan Ctrl+C di kolom halaman ini bisa terblokir saat hasil Prompt Foto sedang tampil.
    if(e.key==='c'||e.key==='C'){e.stopPropagation();return;}
    if(e.key==='Backspace'){ // Backspace di baris dialog yang sudah kosong = hapus baris itu, kursor pindah ke baris sebelumnya
      var tb=e.target;
      if(tb.hasAttribute&&(tb.hasAttribute('data-teks')||tb.hasAttribute('data-l-teks'))&&tb.value===''&&!e.isComposing){
        var ib=cariBaris(+tb.getAttribute(tb.hasAttribute('data-l-teks')?'data-l-teks':'data-teks'));
        if(ib&&hapusBaris(ib.baris.id,true))e.preventDefault();
      }
      return;
    }
    if(e.key!=='Enter')return;
    if(e.target.hasAttribute&&e.target.hasAttribute('data-gk')){e.preventDefault();e.stopPropagation();gkKetik=e.target.value;gkSimpan();return;}
    // Aplikasi punya pintasan Enter di tingkat dokumen (umum-alat-bantu.js): Enter di kolom isian "mengklik tombol .btn
    // terdekat". Di halaman ini pintasan itu salah sasaran (membuka jendela Upgrade), jadi Enter dihentikan di sini.
    e.stopPropagation();
    if(e.isComposing||e.shiftKey||e.altKey||e.ctrlKey||e.metaKey)return;
    var t=e.target,kd,i;
    if(t.hasAttribute('data-nama')){
      e.preventDefault();kd=cariEl('[data-desk="'+t.getAttribute('data-nama')+'"]');if(kd)kd.focus();
    }else if(t.hasAttribute('data-desk')){
      e.preventDefault();kd=cariEl('[data-suara="'+t.getAttribute('data-desk')+'"]');
      if(kd)kd.focus();else t.blur();
    }else if(t.hasAttribute('data-suara')){
      e.preventDefault();
      i=S.pemain.indexOf(cari(S.pemain,+t.getAttribute('data-suara')));
      kd=S.pemain[i+1]&&cariEl('[data-nama="'+S.pemain[i+1].id+'"]');
      if(kd)kd.focus();else t.blur();
    }else if(t.hasAttribute('data-teks')||t.hasAttribute('data-l-teks')){
      e.preventDefault();enterBaris(t);
    }
  }
  // PINTASAN DI KOLOM DIALOG (permintaan user, 25 Des 2026): Ctrl+1 = ganti pembicara baris itu ke pemain berikutnya (berputar),
  // Ctrl+5 = sisipkan "()" dengan kursor di dalamnya (teks yang sedang diblok ikut masuk kurung).
  function pintasanDialog(e){
    var t=e.target;
    if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||!t.hasAttribute||!(t.hasAttribute('data-teks')||t.hasAttribute('data-l-teks')))return false;
    var satu=e.code==='Digit1'||e.code==='Numpad1'||e.key==='1', lima=e.code==='Digit5'||e.code==='Numpad5'||e.key==='5';
    if(!satu&&!lima)return false;
    e.preventDefault();e.stopPropagation(); // supaya browser tidak pindah tab
    var aw=t.hasAttribute('data-l-teks')?'l-':'', info=cariBaris(+t.getAttribute('data-'+aw+'teks'));
    if(!info)return true;
    var m=t.selectionStart, n=t.selectionEnd;
    if(lima){
      // kursor sudah di dalam kurung, atau blok teksnya berisi kurung = jangan tambah kurung lagi (tidak boleh dobel)
      var depan=t.value.slice(0,m);
      if(depan.lastIndexOf('(')>depan.lastIndexOf(')')||/[()]/.test(t.value.slice(m,n)))return true;
      t.setRangeText('('+t.value.slice(m,n)+')',m,n,'end');
      var pos=n+1;t.setSelectionRange(pos,pos);
      t.dispatchEvent(new Event('input',{bubbles:true})); // simpan, hitung kata, dan tinggi kolom ikut diperbarui
    }else if(!e.repeat&&S.pemain.length>1){
      info.baris.siapa=berikut(info.baris.siapa);
      if(info.key)simpan();else ubah();
      segarLembar(info.key,info.baris.id);
      var baru=cariEl('[data-'+aw+'teks="'+info.baris.id+'"]');
      if(baru)baru.setSelectionRange(m,n);
    }
    return true;
  }
  // Enter di kolom dialog: ke baris berikutnya; di baris terakhir yang sudah terisi = baris baru (pembicara berikutnya otomatis)
  function enterBaris(t){
    var aw=t.hasAttribute('data-l-teks')?'l-':'', info=cariBaris(+t.getAttribute('data-'+aw+'teks')), kd;
    if(!info)return;
    var daftar=info.daftar, i=daftar.indexOf(info.baris);
    if(daftar[i+1]){kd=cariEl('[data-'+aw+'teks="'+daftar[i+1].id+'"]');if(kd)kd.focus();}
    else if(t.value.trim()&&daftar.length<MAKS_KATA)tambahBaris(daftar,aw,info.key);
    else t.blur();
  }
  // keyboard HP kadang tidak mengirim keydown Enter yang bisa dibatalkan: tangkap juga lewat beforeinput supaya tidak ada baris berganti di dalam kolom
  function sebelumKetik(e){
    var t=e.target;
    if(!t.hasAttribute||!(t.hasAttribute('data-teks')||t.hasAttribute('data-l-teks')))return;
    if(e.inputType==='insertLineBreak'||e.inputType==='insertParagraph'){e.preventDefault();enterBaris(t);}
  }

  // ── baris dialog: cari, gambar ulang satu lembar, hapus, tempel ─────────────
  // key adegan: 0 = adegan 1 (S.dialog), selain itu id adegan lanjutan. id baris unik di seluruh film (idBaru()).
  function daftarKunci(key){
    if(!key)return S.dialog;
    var a=cari(S.lanjut,key);return a?a.baris:null;
  }
  function cariBaris(id){
    var i,b;
    for(i=0;i<S.dialog.length;i++)if(S.dialog[i].id===id)return {baris:S.dialog[i],daftar:S.dialog,key:0};
    for(i=0;i<S.lanjut.length;i++){b=cari(S.lanjut[i].baris,id);if(b)return {baris:b,daftar:S.lanjut[i].baris,key:S.lanjut[i].id};}
    return null;
  }
  // gambar ulang HANYA lembar dialog satu adegan (adegan lain, panel revisi, dan kolom lain tidak tersentuh); fokusId = baris yang diberi kursor
  function segarLembar(key,fokusId){
    var el=halaman&&cariEl('[data-lembar="'+key+'"]'), daftar=daftarKunci(key);
    if(!el||!daftar)return;
    var aw=key?'l-':'';
    pilihBuka=null;aiBarisBuka=null;
    el.innerHTML=htmlLembar(daftar,aw,key);
    [].forEach.call(el.querySelectorAll('textarea'),autoTinggi);
    hitung();
    if(fokusId){
      var t=el.querySelector('[data-'+aw+'teks="'+fokusId+'"]');
      if(t){t.focus();try{var n=t.value.length;t.setSelectionRange(n,n);}catch(e){}}
    }
  }
  // hapus satu baris (minimal harus tersisa satu baris). kefokus = kursor pindah ke baris di dekatnya
  function hapusBaris(id,kefokus){
    var info=cariBaris(id);if(!info||info.daftar.length<2)return false;
    var i=info.daftar.indexOf(info.baris);
    info.daftar.splice(i,1);
    if(info.key)simpan();else ubah();
    var tetangga=info.daftar[Math.max(0,i-1)];
    segarLembar(info.key,kefokus&&tetangga?tetangga.id:0);
    return true;
  }
  function berikut(id){var p=cari(S.pemain,id), i=p?S.pemain.indexOf(p):-1;return S.pemain[(i+1)%S.pemain.length].id;}
  // satu baris tempelan -> {siapa, teks}; "Nama: ucapan" dengan Nama = salah satu pemain memilih pembicaranya (siapa 0 = tidak ada nama)
  function urai(baris){
    var x=baris.replace(/^[\s>*\u2022\-\u2013\u2014_#]+/,'');
    var m=/^([^:\uFF1A]{1,30}?)[\s*_]*[:\uFF1A]\s*([\s\S]*)$/.exec(x);
    if(m){
      var kunci=m[1].replace(/[\s*_]+/g,'').toLowerCase();
      var p=S.pemain.filter(function(q){return q.nama.trim().replace(/\s+/g,'').toLowerCase()===kunci;})[0];
      if(p)return {siapa:p.id,teks:m[2].replace(/^[\s*_]+|[\s*_]+$/g,'')};
    }
    return {siapa:0,teks:baris};
  }
  // Tempel dialog (mis. dari AI lain): tiap baris "Nama: ucapan" jadi satu baris dialog dengan pembicara sesuai nama pemain;
  // baris tanpa nama memakai pembicara berikutnya. Tempel satu baris biasa (tanpa nama) tetap tempel biasa.
  function tempel(e){
    var t=e.target;
    if(!t.hasAttribute||!(t.hasAttribute('data-teks')||t.hasAttribute('data-l-teks')))return;
    var cd=e.clipboardData, isi=cd&&cd.getData('text/plain');
    if(!isi)return;
    var bagian=isi.replace(/\r\n?/g,'\n').split('\n').map(function(x){return x.trim();}).filter(Boolean).map(urai);
    if(!bagian.length||(bagian.length<2&&!bagian[0].siapa))return;
    var aw=t.hasAttribute('data-l-teks')?'l-':'', info=cariBaris(+t.getAttribute('data-'+aw+'teks'));
    if(!info||!S.pemain.length)return;
    e.preventDefault();
    var daftar=info.daftar, i=daftar.indexOf(info.baris), prev=info.baris.siapa, baru=[];
    bagian.forEach(function(h,j){
      var sp=h.siapa||(j===0?prev:berikut(prev));
      baru.push({siapa:sp,teks:h.teks});prev=sp;
    });
    var kosongIni=!info.baris.teks.trim(), ruang=MAKS_KATA-daftar.length+(kosongIni?1:0);
    if(baru.length>ruang){
      baru=baru.slice(0,Math.max(0,ruang));
      if(typeof showToast==='function')showToast('Maksimal '+MAKS_KATA+' baris','error');
    }
    if(!baru.length)return;
    var sisip=[], terakhir=0;
    baru.forEach(function(b,j){
      if(j===0&&kosongIni){info.baris.siapa=b.siapa;info.baris.teks=b.teks;terakhir=info.baris.id;}
      else{var nb={id:idBaru(),siapa:b.siapa,teks:b.teks};sisip.push(nb);terakhir=nb.id;}
    });
    daftar.splice.apply(daftar,[i+1,0].concat(sisip));
    if(info.key)simpan();else ubah();
    segarLembar(info.key,terakhir);
  }

  // ── ganti pembicara lewat foto pemain (daftar dibuka di bawah baris, tanpa menggambar ulang halaman sehingga keyboard tetap terbuka) ──
  function tutupPilihCepat(){
    pilihBuka=null;
    if(!halaman)return;
    [].forEach.call(halaman.querySelectorAll('.pb-fp-pilih'),function(x){x.remove();});
    [].forEach.call(halaman.querySelectorAll('[data-pilih][aria-expanded="true"]'),function(b){b.setAttribute('aria-expanded','false');});
  }
  function togglePilih(id){
    var row=cariEl('[data-baris="'+id+'"]'), tadi=pilihBuka;
    if(!row)return;
    if(aiBarisBuka!==null)tutupMenuAI();
    tutupPilihCepat();
    if(tadi===id)return; // diketuk lagi = tutup
    var info=cariBaris(id);if(!info)return;
    pilihBuka=id;
    row.insertAdjacentHTML('afterend',htmlPilih(info.baris));
    var b=row.querySelector('[data-pilih]');if(b)b.setAttribute('aria-expanded','true');
  }
  function setSiapa(idBaris,idPemain){
    var info=cariBaris(idBaris), row=cariEl('[data-baris="'+idBaris+'"]');
    if(!info||!row||!cari(S.pemain,idPemain))return;
    if(info.baris.siapa!==idPemain){info.baris.siapa=idPemain;if(info.key)simpan();else ubah();}
    row.style.setProperty('--pcr',warna(idPemain));
    var b=row.querySelector('[data-pilih]');if(b)b.innerHTML=htmlAvatar(idPemain)+IKON.bawah;
    var n=row.querySelector('.pb-fp-dl-nama');if(n){n.setAttribute('data-nm',idPemain);n.textContent=hurufBesar(nama(idPemain));}
    tutupPilihCepat();
    hitung(); // pratinjau di kepala adegan ikut berubah
  }
  // daftar pembicara menutup sendiri begitu kolom dialog lain diketuk
  function fokusMasuk(e){
    if(pilihBuka===null&&aiBarisBuka===null)return;
    var t=e.target;
    if(t.classList&&t.classList.contains('pb-fp-dl-ta')){tutupPilihCepat();tutupMenuAI();}
  }

  // ── AKORDEON ADEGAN (permintaan user, 21 Des 2026) ──────────────────────────
  // S.buka = kunci adegan yang terbuka (0 = adegan 1, id adegan lanjutan, null = semua tertutup). Membuka satu adegan otomatis menutup yang
  // lain. Dipasang lewat kelas CSS tanpa menggambar ulang halaman, jadi isi kolom, kursor, dan keyboard tidak terganggu.
  // o.paksa = hanya pastikan terbuka (tidak menutup kalau sudah terbuka); o.tanpaFokus = jangan beri kursor ke baris pertama adegan kosong.
  function bukaAdegan(key,o){
    o=o||{};
    if(S.buka===key&&o.paksa)return;
    S.buka=(S.buka===key)?null:key;
    simpan();
    if(pilihBuka!==null)tutupPilihCepat();
    if(aiBarisBuka!==null)tutupMenuAI();
    var kartuBuka=null;
    [].forEach.call(halaman.querySelectorAll('.pb-fp-adegan'),function(k){
      var kk=+k.getAttribute('data-adegan'), mau=(S.buka===kk), ada=k.classList.contains('buka'), kb=k.querySelector('.pb-fp-ad-kepala');
      if(kb)kb.setAttribute('aria-expanded',mau?'true':'false');
      if(mau){kartuBuka=k;if(!ada)k.classList.add('buka');}
      else if(ada){
        // ditutup karena adegan lain dibuka: langsung tanpa animasi, supaya posisi adegan yang dibuka tidak bergeser lama
        if(S.buka!==null){k.classList.add('snap');k.classList.remove('buka');void k.offsetHeight;k.classList.remove('snap');}
        else k.classList.remove('buka'); // ditutup user sendiri: dianimasikan
      }
    });
    if(!kartuBuka)return;
    geserKe(kartuBuka);
    var daftar=daftarKunci(key);
    if(!o.tanpaFokus&&daftar&&!terisi(daftar).length){ // adegan kosong: langsung siap diisi
      var ta=kartuBuka.querySelector('.pb-fp-dl-ta');
      if(ta){try{ta.focus({preventScroll:true});}catch(e){ta.focus();}}
    }
  }
  function isiContoh(){
    var urut=S.urut||0;
    var p=[
      ['aleena','umur 25 tahun, memiliki sikap yang blak-blakan dan keras kepala, selalu bertindak semaunya. kepribadiannya adalah seorang yang sangat nyebelin.','perempuan dewasa, nada santai dan tegas'],
      ['rin','remaja yang berumur 15 tahun, adik kandungnya aleena, memiliki sikap yang manja, dan sangat membenci aleena karena sikapnya yang suka bertindak semaunya. kepribadiannya adalah sangat baik hati.','remaja perempuan, nada manja dan cempreng'],
      ['revan','pemuda berumur 22 tahun dan adik kandung aleena serta abang kandung rin, memiliki sikap penyabar dan selalu orang yang suka mengalah, suka memberi nasehat, kepribadian: kadang suka ceroboh.','laki-laki muda, nada tenang dan lembut']
    ].map(function(x){return {id:++urut,nama:x[0],deskripsi:x[1],suara:x[2]};});
    var a=p[0].id,k=p[1].id,r=p[2].id;
    var baris=[[r,'rin, aduk kuahnya.'],[k,'Sudah, hampir matang.'],[a,'Aduh, lemas banget.'],[r,'Kak, bantu sebentar.'],
      [a,'Nggak kuat, Van.'],[k,'Kak, ambil piring.'],[a,'Jalannya jauh banget.'],[r,'Cuma dua langkah!']
    ].map(function(x){return {id:++urut,siapa:x[0],teks:x[1]};});
    // dialog adegan lanjutan (contoh dari user): Revan, Rin, Aleena rebutan makanan
    var lanjut=[[r,'Kak, tunggu dulu!'],[k,'Belum dibagi rata!'],[a,'Aku cuma lihat.'],[r,'Katanya lemas tadi?'],
      [a,'Sudah sembuh mendadak.'],[k,'Kok bisa begitu?'],[a,'Begitu lihat makanan!'],[r,'Pura-pura lemas, ya?!']
    ].map(function(x){return {id:++urut,siapa:x[0],teks:x[1]};});
    S={urut:urut,pemain:p,dialog:baris,tahap:'isi',jadi:false,lanjut:[{id:++urut,baris:lanjut}],buka:0};
  }
  function hapusPemain(id){
    S.pemain=S.pemain.filter(function(p){return p.id!==id;});
    S.dialog=S.dialog.filter(function(d){return d.siapa!==id;});
    S.lanjut.forEach(function(a){a.baris=a.baris.filter(function(d){return d.siapa!==id;});});
    if(!S.dialog.length)S.dialog=[{id:idBaru(),siapa:S.pemain[0].id,teks:''}];
    if(foto[id]){URL.revokeObjectURL(foto[id]);delete foto[id];}
    ubah();gambar();
  }
  function gantiIsian(jenis){
    Object.keys(foto).forEach(function(k){URL.revokeObjectURL(foto[k]);});foto={};
    if(fotoLokasi){URL.revokeObjectURL(fotoLokasi);fotoLokasi='';fotoLokasiData='';}
    galatAI='';sibukPemain={};revisiTeks={};sibukRevisi=null;sibukPr=null;SIBUK=false;galatAdg={};promptPanel=null;menuBuka=false;gkBuka=false;gkKetik='';gkPesan='';aiBuka=false;pemainBuka=false;pilihBuka=null;aiBarisBuka=null;sibukBaris=null;promptBuka={};tabAdegan={};edit=null;ubahan={};simpanUbahan();
    if(jenis==='contoh')isiContoh();else{S=kosong();pasangFotoTersimpan();}
    S.objek=[];S.lanjut.forEach(function(a){delete a.objek;});
    delete S.dk;S.pilih=[]; // diskusi lama memakai pemain lama, jadi ikut dibersihkan
    aiBuka=jenis==='baru';
    simpan();gambar();
  }
  // ── Riwayat AI per kolom (k = 'd' deskripsi, 's' suara): versi-versi isian yang bisa dipilih dengan < dan > ──
  function rwData(p,k){
    if(!p.rw||typeof p.rw!=='object')p.rw={};
    var r=p.rw[k];
    if(!r||!Array.isArray(r.l))r=p.rw[k]={l:[],i:0};
    r.l=r.l.filter(function(x){return typeof x==='string'&&x;});
    if(!(r.i>=0))r.i=0;
    if(r.i>r.l.length-1)r.i=Math.max(0,r.l.length-1);
    return r;
  }
  // pre = kunci pemilih ('d:id' deskripsi, 's:id' suara, 'a:kunciAdegan' revisi adegan, 'c:0' cerita); r = {l:[versi], i:posisi aktif}
  function htmlNav(pre,r){
    if(!r||r.l.length<2)return '';
    return '<span class="pb-fp-rw" role="group" aria-label="Versi AI">'
      +'<button type="button" data-rw="'+pre+':-1" aria-label="Sebelumnya"'+(r.i<=0?' disabled':'')+'>'+IKON.kembali+'</button>'
      +'<b>'+(r.i+1)+'/'+r.l.length+'</b>'
      +'<button type="button" data-rw="'+pre+':1" aria-label="Berikutnya"'+(r.i>=r.l.length-1?' disabled':'')+'>'+IKON.maju+'</button></span>';
  }
  function segarkanNav(pre,r){
    var w=halaman&&cariEl('[data-rw-w="'+pre+'"]');
    if(w)w.innerHTML=htmlNav(pre,r);
  }
  function htmlRw(p,k){return htmlNav(k+':'+p.id,rwData(p,k));}
  function segarkanRw(p,k){segarkanNav(k+':'+p.id,rwData(p,k));}
  // pindah versi: kalau isian sekarang belum ada di daftar (user mengetik sendiri), dicatat dulu di ujung supaya tidak hilang.
  // sekarang = null kalau isian kosong (tidak perlu dicatat). Mengembalikan indeks baru, atau -1 kalau sudah di ujung.
  function pindahRw(r,sekarang,sama,arah){
    var j=-1,i;
    if(sekarang!==null){
      for(i=0;i<r.l.length;i++)if(sama(r.l[i],sekarang)){j=i;break;}
      if(j>=0)r.i=j;
      else{r.l.push(sekarang);if(r.l.length>MAKS_RIWAYAT){r.l.shift();r.i=Math.max(0,r.i-1);}}
    }
    var n=r.i+arah;
    if(n<0||n>=r.l.length)return -1;
    r.i=n;return n;
  }
  // catat hasil AI untuk versi berbentuk objek (adegan, cerita): isian sebelum AI ikut jadi versi awal kalau berisi dan belum ada
  function catatRwUmum(r,sebelum,ada,sesudah){
    var l=r.l, j=-1, i, js=JSON.stringify(sesudah);
    if(ada&&!l.some(function(x){return JSON.stringify(x)===JSON.stringify(sebelum);}))l.push(sebelum);
    for(i=0;i<l.length;i++)if(JSON.stringify(l[i])===js){j=i;break;}
    if(j>=0)l.splice(j,1);
    l.push(sesudah);
    while(l.length>MAKS_RIWAYAT)l.shift();
    r.i=l.length-1;
  }
  function samaObj(a,b){return JSON.stringify(a)===JSON.stringify(b);}
  // salinan baris dialog tanpa id (versi bisa dibandingkan); terapBaris = jadi baris hidup baru (id baru, pemain yang sudah dihapus dibuang)
  function salinBaris(b){return b.map(function(x){return {siapa:x.siapa,teks:x.teks};});}
  function barisIsi(sb){return sb.some(function(x){return String(x.teks||'').trim();});}
  function terapBaris(sb){
    var r=sb.filter(function(x){return cari(S.pemain,x.siapa);}).map(function(x){
      return {id:idBaru(),siapa:x.siapa,teks:String(x.teks||'')};
    });
    return r.length?r:[{id:idBaru(),siapa:S.pemain[0].id,teks:''}];
  }
  function rwAdegan(k,buat){
    var r=S.rwAdegan&&S.rwAdegan[k];
    if(!r||!Array.isArray(r.l)){
      if(!buat)return {l:[],i:0};
      if(!S.rwAdegan||typeof S.rwAdegan!=='object')S.rwAdegan={};
      r=S.rwAdegan[k]={l:[],i:0};
    }
    r.l=r.l.filter(Array.isArray);
    if(!(r.i>=0))r.i=0;
    if(r.i>r.l.length-1)r.i=Math.max(0,r.l.length-1);
    return r;
  }
  function rwCerita(buat){
    var r=S.rwCerita;
    if(!r||!Array.isArray(r.l)){
      if(!buat)return {l:[],i:0};
      r=S.rwCerita={l:[],i:0};
    }
    r.l=r.l.filter(function(x){return x&&Array.isArray(x.d)&&Array.isArray(x.l);});
    if(!(r.i>=0))r.i=0;
    if(r.i>r.l.length-1)r.i=Math.max(0,r.l.length-1);
    return r;
  }
  function fotoCerita(){
    return {d:salinBaris(S.dialog),t1:!!S.tutup1,s1:!!S.sambung1,
      l:S.lanjut.map(function(a){return {t:!!a.tutup,s:!!a.sambung,b:salinBaris(a.baris)};})};
  }
  function ceritaIsi(c){return barisIsi(c.d)||c.l.some(function(a){return barisIsi(a.b);});}
  function terapCerita(c){
    S.dialog=terapBaris(c.d);S.tutup1=!!c.t1;S.sambung1=!!c.s1;
    var obL=S.lanjut.map(function(x){return x.objek;});
    S.lanjut=c.l.map(function(a,i){return {objek:obL[i],id:idBaru(),tutup:!!a.t,sambung:!!a.s,baris:terapBaris(a.b)};});
    S.rwAdegan={};S.jadi=false;S.obrol={};delete S.dk;galatAdg={};promptPanel=null;tabAdegan={};revisiTeks={};S.buka=0;simpan();
  }
  function geserAdegan(k,arah){
    var ad=k?cari(S.lanjut,k):null, daftar=k?(ad&&ad.baris):S.dialog;
    if(!daftar)return;
    var r=rwAdegan(k,true), cur=salinBaris(daftar);
    var n=pindahRw(r,barisIsi(cur)?cur:null,samaObj,arah);
    if(n<0){simpan();segarkanNav('a:'+k,r);return;}
    var baru=terapBaris(r.l[n]);
    if(k){ad.baris=baru;simpan();}else{S.dialog=baru;ubah();}
    if(S.obrol)delete S.obrol[k]; // balasan AI milik versi sebelumnya
    gambar();
  }
  function geserCerita(arah){
    if(SIBUK||sibukRevisi!==null)return; // AI sedang menulis ke versi yang sekarang
    var r=rwCerita(true), cur=fotoCerita();
    var n=pindahRw(r,ceritaIsi(cur)?cur:null,samaObj,arah);
    if(n<0){simpan();segarkanNav('c:0',r);return;}
    terapCerita(r.l[n]);
    gambar();
  }
  function geserRw(k,id,arah){
    if(k==='c'){geserCerita(arah);return;}
    if(k==='a'){geserAdegan(id,arah);return;}
    var p=cari(S.pemain,id);if(!p)return;
    var r=rwData(p,k), cur=k==='d'?deskripsi(p):suaraPemain(p);
    var n=pindahRw(r,cur?cur:null,function(a,b){return a===b;},arah);
    if(n<0){simpan();segarkanRw(p,k);return;}
    var v=r.l[n], el;
    if(k==='d'){
      p.deskripsi=v;ubah();
      el=cariEl('[data-desk="'+id+'"]');if(el){el.value=v;autoTinggi(el);}
    }else{
      p.suara=v;simpan();
      el=cariEl('[data-suara="'+id+'"]');if(el)el.value=v;
    }
    segarkanRw(p,k);
    segarPrompt();
  }
  // dipanggil tepat sebelum hasil AI dipasang: tulisan user saat ini (kalau belum ada di daftar) dan hasil AI jadi versi, hasil AI jadi yang aktif
  function catatRw(p,k,sekarang,hasil){
    var r=rwData(p,k), l=r.l, cur=String(sekarang||'').trim(), j;
    if(cur&&l.indexOf(cur)<0)l.push(cur);
    j=l.indexOf(hasil);if(j>=0)l.splice(j,1);
    l.push(hasil);
    while(l.length>MAKS_RIWAYAT)l.shift();
    r.i=l.length-1;
  }
  // ── "Dibantu AI" di kartu pemain: AI menulis deskripsi pemain dari data isian user (dan foto) ──
  function htmlTombolAI(id){
    var s=!!sibukPemain[id];
    return '<button type="button" class="pb-fp-ai-pemain'+(s?' sibuk':'')+'" data-ai-pemain="'+id+'"'+(s?' disabled':'')+'>'
      +(s?IKON.putar+'<span>AI menulis...</span>':IKON.ai+'<span>Dibantu AI</span>')+'</button>';
  }
  function segarkanTombolAI(id){
    var b=halaman&&cariEl('[data-ai-pemain="'+id+'"]');
    if(b)b.outerHTML=htmlTombolAI(id);
  }
  // pesan di panel pemain; kalau panelnya sudah tertutup, pakai toast
  function galatPemain(pesan,sel){
    var er=halaman&&cariEl('[data-err-pemain]');
    if(er)er.textContent=pesan;
    else if(typeof showToast==='function')showToast(pesan,'error');
    var el=sel&&halaman&&cariEl(sel);
    if(el){el.classList.add('salah');el.focus();}
  }
  // data URL foto pemain -> bagian gambar untuk Gemini ({inline_data}); bukan data URL gambar = tidak dikirim
  function fotoUntukAI(url){
    var m=/^data:(image\/[A-Za-z0-9.+-]+);base64,([A-Za-z0-9+\/=]+)$/.exec(typeof url==='string'?url:'');
    return m?{inline_data:{mime_type:m[1],data:m[2]}}:null;
  }
  async function bantuDeskripsi(id){
    if(sibukPemain[id])return;
    var p=cari(S.pemain,id);if(!p)return;
    var er0=cariEl('[data-err-pemain]');if(er0)er0.textContent='';
    var nm=p.nama.trim();
    if(!nm){galatPemain('Isi nama pemain '+(S.pemain.indexOf(p)+1)+' dulu.','[data-nama="'+id+'"]');return;}
    var sesi=S;
    sibukPemain[id]=true;segarkanTombolAI(id);
    try{
      if(fotoProses.length)await Promise.all(fotoProses); // foto yang baru dipilih selesai dikecilkan dulu
      if(S!==sesi||!cari(S.pemain,id))return;
      // 1) kumpulkan data yang sudah diisi user di fitur ini
      var lama=deskripsi(p), arah=String(S.arah||'').trim(), fotoAI=fotoUntukAI(foto[id]), baris=[], milik=0, no=0;
      [S.dialog].concat(S.lanjut.map(function(a){return a.baris;})).forEach(function(b){
        var isi=terisi(b);if(!isi.length)return;
        baris.push('Adegan '+(++no)+':');
        isi.forEach(function(d){
          // dialog "milik" pemain ini: dia yang bicara atau namanya disebut
          if(d.siapa===id||kata(d.teks).some(function(k){return k.toLowerCase()===nm.toLowerCase();}))milik++;
          baris.push(nama(d.siapa)+': '+d.teks.trim());
        });
      });
      var lain=S.pemain.filter(function(q){return q.id!==id&&q.nama.trim();}).map(function(q){return '- '+q.nama.trim()+(deskripsi(q)?': '+deskripsi(q):'');});
      var ada=!!(lama||milik||arah); // ada data isian tentang pemain ini
      // 2) tidak ada isian dan tidak ada foto: berhenti
      if(!ada&&!fotoAI){galatPemain('Belum ada data. Isi dialog atau tambah foto dulu.');return;}
      var sistem=ATURAN_HALUS+'Kamu penulis deskripsi karakter untuk film pendek berbahasa Indonesia sehari-hari. '
        +'Tulis SATU deskripsi untuk pemain bernama '+nm+': perkiraan umur, sikap, dan kepribadiannya, ditambah hubungannya dengan pemain lain kalau terlihat dari data. '
        +(ada?'Pakai data isian user lebih dulu (deskripsi yang sudah ditulis, dialog, arah cerita, pemain lain) dan jangan mengarang yang bertentangan dengan data itu. '
          :'Isian user belum ada, jadi foto adalah satu-satunya data: tulis perkiraan umur, penampilan, dan kesan yang terlihat di foto, jangan mengarang latar belakang. ')
        +(fotoAI&&ada?'Foto pemain dipakai hanya untuk melengkapi (perkiraan umur dan kesan penampilan); data isian tetap yang utama. ':'')
        +'Jangan menebak siapa orang di foto dan jangan menyebut nama orang selain pemain yang ada di data. '
        +(lama?'Pertahankan semua isi deskripsi yang sudah ditulis user, lalu lengkapi. ':'')
        +'Satu paragraf, 2 sampai 3 kalimat pendek, maksimal 300 karakter, tanpa tanda kutip dan tanpa menulis nama pemain di awal. '
        +'Balas HANYA JSON: {"deskripsi":"..."}';
      var isi='Pemain yang dideskripsikan: '+nm
        +(lama?'\n\nDeskripsi yang sudah ditulis user: '+lama:'')
        +(lain.length?'\n\nPemain lain:\n'+lain.join('\n'):'')
        +(arah?'\n\nArah cerita: '+arah:'')
        +(baris.length?'\n\nDialog film:\n'+baris.join('\n'):'')
        +(fotoAI?'\n\nFoto terlampir adalah foto pemain '+nm+'.':'');
      var bagian=[{text:isi}];if(fotoAI)bagian.push(fotoAI);
      // 3) minta AI (maksimal 2 percobaan kalau jawabannya tidak terbaca)
      var hasil='';
      for(var coba=0;coba<2&&!hasil;coba++){
        var r=await panggilAI(bagian,sistem,2048,45000);
        if(!r||!r.resp||!r.resp.ok)throw gagalAI(r);
        try{
          var t=JSON.parse(r.rawText).candidates[0].content.parts[0].text, m=t.match(/\{[\s\S]*\}/);
          hasil=String(JSON.parse(m[0]).deskripsi||'');
        }catch(e){hasil='';}
        hasil=hasil.replace(/\s+/g,' ').trim().replace(/^["\u201C\u201D']+|["\u201C\u201D']+$/g,'').replace(/^deskripsi\s*:\s*/i,'').slice(0,600).trim();
      }
      if(!hasil)throw new Error('Jawaban AI tidak terbaca, coba lagi.');
      // 4) pasang ke kolom Deskripsi (user masih bisa mengubahnya)
      if(S!==sesi||S.tahap!=='isi'||!cari(S.pemain,id))return;
      if(deskripsi(p)!==lama)return; // user mengetik sendiri selama AI menulis: tulisannya tidak ditimpa
      catatRw(p,'d',deskripsi(p),hasil);
      p.deskripsi=hasil;ubah();
      segarkanRw(p,'d');
      var ta=terbuka()&&halaman&&cariEl('[data-desk="'+id+'"]');
      if(ta){ta.value=hasil;autoTinggi(ta);}
      segarPrompt();
      if(typeof showToast==='function')showToast('Deskripsi dibuat');
    }catch(e){
      if(S===sesi)galatPemain((e&&e.message)||'AI gagal, coba lagi.');
    }finally{
      if(S===sesi){delete sibukPemain[id];segarkanTombolAI(id);}
    }
  }
  // ── Suara dibantu AI: tombol ikon di samping kolom Suara. Kunci sibuk = 's'+id (terpisah dari AI deskripsi) ──
  function htmlTombolSuaraAI(id){
    var s=!!sibukPemain['s'+id];
    return '<button type="button" class="pb-fp-ai-suara'+(s?' sibuk':'')+'" data-ai-suara="'+id+'" aria-label="Suara dibantu AI"'+(s?' disabled':'')+'>'
      +(s?IKON.putar:IKON.ai)+'</button>';
  }
  function segarkanTombolSuara(id){
    var b=halaman&&cariEl('[data-ai-suara="'+id+'"]');
    if(b)b.outerHTML=htmlTombolSuaraAI(id);
  }
  async function bantuSuara(id){
    var p=cari(S.pemain,id);if(!p)return;
    if(sibukPemain['s'+id])return;
    var er0=cariEl('[data-err-pemain]');if(er0)er0.textContent='';
    var nm=p.nama.trim();
    if(!nm){galatPemain('Isi nama pemain '+(S.pemain.indexOf(p)+1)+' dulu.','[data-nama="'+id+'"]');return;}
    var sesi=S;
    sibukPemain['s'+id]=true;segarkanTombolSuara(id);
    try{
      if(fotoProses.length)await Promise.all(fotoProses);
      if(S!==sesi||!cari(S.pemain,id))return;
      var desk=deskripsi(p), lama=suaraPemain(p), arah=String(S.arah||'').trim(), fotoAI=fotoUntukAI(foto[id]), baris=[], milik=0, no=0;
      [S.dialog].concat(S.lanjut.map(function(a){return a.baris;})).forEach(function(b){
        var isi=terisi(b);if(!isi.length)return;
        baris.push('Adegan '+(++no)+':');
        isi.forEach(function(d){
          if(d.siapa===id||kata(d.teks).some(function(k){return k.toLowerCase()===nm.toLowerCase();}))milik++;
          baris.push(nama(d.siapa)+': '+d.teks.trim());
        });
      });
      var lain=S.pemain.filter(function(q){return q.id!==id&&q.nama.trim();}).map(function(q){return '- '+q.nama.trim()+(deskripsi(q)?': '+deskripsi(q):'')+(suaraPemain(q)?' (suara: '+suaraPemain(q)+')':'');});
      var ada=!!(desk||lama||milik||arah);
      if(!ada&&!fotoAI){galatPemain('Belum ada data. Isi deskripsi, dialog, atau tambah foto dulu.');return;}
      var sistem='Kamu penulis deskripsi suara karakter untuk film pendek berbahasa Indonesia sehari-hari. '
        +'Tulis SATU deskripsi suara untuk pemain bernama '+nm+': jenis kelamin dan perkiraan usia suaranya, nada, dan cara bicaranya (misalnya cepat, pelan, tegas, lembut, cempreng, berat). '+ATURAN_HALUS
        +'Suara harus cocok dengan umur, sikap, dan kepribadian pemain itu serta suasana dialognya, dan berbeda dari suara pemain lain supaya mudah dibedakan. '
        +(ada?'Pakai data isian user lebih dulu dan jangan mengarang yang bertentangan dengan data itu. '
          :'Isian user belum ada, jadi foto adalah satu-satunya data: tulis suara yang cocok dengan perkiraan jenis kelamin dan umur di foto. ')
        +(fotoAI&&ada?'Foto pemain dipakai hanya untuk melengkapi (perkiraan jenis kelamin dan umur); data isian tetap yang utama. ':'')
        +'Jangan menebak siapa orang di foto dan jangan menyebut nama orang atau artis. '
        +(lama?'Pertahankan isi suara yang sudah ditulis user, lalu lengkapi. ':'')
        +'Satu baris pendek, maksimal 100 karakter, tanpa tanda kutip, tanpa kalimat penuh, tanpa menulis nama pemain. '
        +'Balas HANYA JSON: {"suara":"..."}';
      var isi='Pemain yang dibuatkan suara: '+nm
        +(desk?'\n\nDeskripsi: '+desk:'')
        +(lama?'\n\nSuara yang sudah ditulis user: '+lama:'')
        +(lain.length?'\n\nPemain lain:\n'+lain.join('\n'):'')
        +(arah?'\n\nArah cerita: '+arah:'')
        +(baris.length?'\n\nDialog film:\n'+baris.join('\n'):'')
        +(fotoAI?'\n\nFoto terlampir adalah foto pemain '+nm+'.':'');
      var bagian=[{text:isi}];if(fotoAI)bagian.push(fotoAI);
      var hasil='';
      for(var coba=0;coba<2&&!hasil;coba++){
        var r=await panggilAI(bagian,sistem,1024,40000);
        if(!r||!r.resp||!r.resp.ok)throw gagalAI(r);
        try{
          var t=JSON.parse(r.rawText).candidates[0].content.parts[0].text, m=t.match(/\{[\s\S]*\}/);
          hasil=String(JSON.parse(m[0]).suara||'');
        }catch(e){hasil='';}
        hasil=hasil.replace(/\s+/g,' ').trim().replace(/^["\u201C\u201D']+|["\u201C\u201D']+$/g,'').replace(/^suara\s*:\s*/i,'').slice(0,MAKS_SUARA).trim();
      }
      if(!hasil)throw new Error('Jawaban AI tidak terbaca, coba lagi.');
      if(S!==sesi||S.tahap!=='isi'||!cari(S.pemain,id))return;
      if(suaraPemain(p)!==lama)return; // user mengetik sendiri selama AI menulis: tulisannya tidak ditimpa
      catatRw(p,'s',suaraPemain(p),hasil);
      p.suara=hasil;simpan(); // suara tidak mengubah storyboard
      segarkanRw(p,'s');
      var kol=terbuka()&&halaman&&cariEl('[data-suara="'+id+'"]');
      if(kol)kol.value=hasil;
      segarPrompt();
      if(typeof showToast==='function')showToast('Suara dibuat');
    }catch(e){
      if(S===sesi)galatPemain((e&&e.message)||'AI gagal, coba lagi.');
    }finally{
      if(S===sesi){delete sibukPemain['s'+id];segarkanTombolSuara(id);}
    }
  }
  // tombol Simpan di panel pemain: semua pemain harus bernama; hasilnya jadi pemain bawaan di isian baru
  function simpanPemain(){
    if(Object.keys(sibukPemain).length){galatPemain('Tunggu AI selesai dulu.');return;} // deskripsi dari AI belum masuk
    if(fotoProses.length){Promise.all(fotoProses).then(simpanPemain);return;} // tunggu foto selesai dikecilkan dulu
    var er=cariEl('[data-err-pemain]'), i, el;
    for(i=0;i<S.pemain.length;i++){
      if(!S.pemain[i].nama.trim()){
        if(er)er.textContent='Isi nama pemain '+(i+1)+' dulu.';
        el=cariEl('[data-nama="'+S.pemain[i].id+'"]');
        if(el){el.classList.add('salah');el.focus();}
        return;
      }
    }
    if(!simpanPemainTetap()){if(er)er.textContent='Gagal menyimpan';return;}
    pemainBuka=false;simpan();gambar();
    if(typeof showToast==='function')showToast('Pemain tersimpan');
  }
  // tambah satu baris di ujung daftar (pembicaranya pemain setelah pembicara terakhir), lalu kolomnya dibuka untuk diketik.
  // key = kunci adegan (0 = adegan 1). Hanya lembar adegan itu yang digambar ulang.
  function tambahBaris(daftar,aw,key){
    if(daftar.length>=MAKS_KATA)return;
    var akhir=daftar[daftar.length-1];
    var i=akhir?(S.pemain.indexOf(cari(S.pemain,akhir.siapa))+1)%S.pemain.length:0;
    var baru={id:idBaru(),siapa:S.pemain[i].id,teks:''};
    daftar.push(baru);
    if(aw)simpan();else ubah();
    segarLembar(key,baru.id);
  }
  // tombol Salin: ikon dan tulisan kembali seperti semula setelah 1,8 detik
  function salin(idx,tombol){
    var teks=prompts[idx];if(typeof teks!=='string')return;
    if(tombol.getAttribute('data-asli')===null)tombol.setAttribute('data-asli',tombol.innerHTML);
    function sukses(){
      tombol.classList.add('ok');tombol.innerHTML=IKON.centang+'<span>Tersalin</span>';
      clearTimeout(tombol._t);
      tombol._t=setTimeout(function(){tombol.classList.remove('ok');tombol.innerHTML=tombol.getAttribute('data-asli');},1800);
    }
    function gagal(){
      promptBuka[idx]=true; // dibuka penuh supaya bisa ditahan dan disalin manual
      var b=halaman.querySelector('[data-pre="'+idx+'"]');
      if(b){b.classList.add('buka');var lb=b.querySelector('.pb-fp-lihat');if(lb)lb.setAttribute('aria-expanded','true');}
      if(typeof showToast==='function')showToast(b?'Tidak bisa menyalin. Tahan tulisan prompt lalu salin.':'Tidak bisa menyalin. Ketuk Prompt lagi.','error');
    }
    function cadangan(){
      var ta=document.createElement('textarea'),ok=false;
      ta.value=teks;ta.setAttribute('readonly','');
      ta.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
      document.body.appendChild(ta);ta.select();
      try{ta.setSelectionRange(0,teks.length);}catch(e){}
      try{ok=document.execCommand('copy');}catch(e){}
      document.body.removeChild(ta);
      if(ok)sukses();else gagal();
    }
    if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext)navigator.clipboard.writeText(teks).then(sukses,cadangan);
    else cadangan();
  }
  function bukaTutupPrompt(idx,tombol){
    var b=tombol.closest('.pb-fp-pre-bungkus');if(!b)return;
    var buka=!b.classList.contains('buka');
    b.classList.toggle('buka',buka);promptBuka[idx]=buka;
    tombol.setAttribute('aria-expanded',buka?'true':'false');
    if(!buka&&b.getBoundingClientRect().top<70)geserKe(b);
  }
  // ── edit prompt (ikon pensil) ───────────────────────────────────
  // Editor berisi prompt yang SUDAH JADI. Editan hanya untuk satu kartu dan berlaku selama prompt dasarnya tidak berubah.
  var KUNCI_UBAHAN='pb_film_ubahan_v1', MAKS_UBAHAN=12000, TAMBAH_UBAHAN=4000;
  // batas panjang = prompt bawaan + ruang tambahan, supaya prompt bawaan yang panjang tidak pernah ditolak sendiri
  function batasUbahan(idx){return Math.max(MAKS_UBAHAN,(dasar[idx]||'').length+TAMBAH_UBAHAN);}
  function muatUbahan(){
    try{var d=JSON.parse(localStorage.getItem(KUNCI_UBAHAN));return(d&&typeof d==='object'&&!Array.isArray(d))?d:{};}catch(e){return {};}
  }
  function simpanUbahan(){
    try{
      if(Object.keys(ubahan).length)localStorage.setItem(KUNCI_UBAHAN,JSON.stringify(ubahan));else localStorage.removeItem(KUNCI_UBAHAN);
      return true;
    }catch(e){return false;}
  }
  // prompts[] = hasil rakitan aplikasi; editan user menggantikannya hanya kalau prompt dasarnya masih sama persis
  // kunci editan: storyboard memakai kunci adegan (seperti dulu), video ditambah 'v'
  function kunciUbah(idx){return kunciKe(idx>>1)+(idx%2?'v':'');}
  function terapkanUbahan(i){
    dasar[i]=prompts[i];
    var k=kunciUbah(i), u=ubahan[k];if(!u)return;
    if(typeof u.teks==='string'&&u.dasar===dasar[i]&&u.teks!==dasar[i])prompts[i]=u.teks;
    else{delete ubahan[k];simpanUbahan();}
  }
  function tombolPensil(idx){
    var ada=!!ubahan[kunciUbah(idx)];
    return '<button type="button" class="pb-fp-btn pb-fp-ikon'+(ada?' ada':'')+'" data-edit-buka="'+idx+'" aria-label="Edit prompt" title="Edit prompt">'+IKON.pensil+'</button>';
  }
  function htmlEditor(idx){
    return '<div class="pb-fp-edit">'
      +'<textarea class="pb-fp-in pb-fp-edit-ta" data-edit-ta="'+idx+'" rows="10" maxlength="'+batasUbahan(idx)+'" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" aria-label="Edit prompt">'+esc(edit.teks)+'</textarea>'
      +'<div class="pb-fp-err" data-err-edit role="alert">'+esc(edit.galat||'')+'</div>'
      +'<div class="pb-fp-aksi"><button type="button" class="pb-fp-emas" data-edit-simpan>'+IKON.centang+'<span>Simpan</span></button>'
      +'<button type="button" class="pb-fp-btn" data-edit-batal>'+IKON.silang+'<span>Batal</span></button>'
      +'<button type="button" class="pb-fp-btn pb-fp-ikon" data-edit-asli aria-label="Kembalikan bawaan" title="Kembalikan bawaan">'+IKON.ulang+'</button></div></div>';
  }
  function bukaEdit(idx){
    edit={idx:idx,teks:prompts[idx],galat:''};
    gambar();
    var ta=cariEl('[data-edit-ta]');
    if(ta){autoTinggi(ta);geserKe(ta.closest('.pb-fp-pr'));}
  }
  function tutupEdit(){edit=null;gambar();}
  function galatEdit(pesan){
    if(!edit)return;
    edit.galat=pesan;
    var er=cariEl('[data-err-edit]');if(er)er.textContent=pesan;
  }
  function simpanEdit(){
    if(!edit)return;
    var ta=cariEl('[data-edit-ta]');
    if(ta)edit.teks=ta.value;
    var t=edit.teks.replace(/\r\n?/g,'\n').trim(), idx=edit.idx;
    if(!t){galatEdit('Prompt tidak boleh kosong');return;}
    if(t.length>batasUbahan(idx)){galatEdit('Terlalu panjang');return;}
    if(t===dasar[idx])delete ubahan[kunciUbah(idx)];else ubahan[kunciUbah(idx)]={dasar:dasar[idx],teks:t};
    if(!simpanUbahan()){galatEdit('Gagal menyimpan');return;}
    edit=null;gambar();
    if(typeof showToast==='function')showToast('Prompt tersimpan');
  }
  // isi editor dikembalikan ke prompt buatan aplikasi; baru berlaku setelah Simpan
  function asliEdit(){
    if(!edit)return;
    edit.teks=dasar[edit.idx];edit.galat='';
    var ta=cariEl('[data-edit-ta]');
    if(ta){ta.value=edit.teks;autoTinggi(ta);}
    galatEdit('');
  }

  function klik(e){
    var hb=e.target.closest&&e.target.closest('[data-hapus-objek]');
    if(hb){
      var hid=+hb.getAttribute('data-hapus-objek');
      [S].concat(S.lanjut).forEach(function(w){if(w.objek)w.objek=w.objek.filter(function(o){return o.id!==hid;});});
      promptPanel=null;edit=null;ubah();gambar();return;
    }
    var t=e.target.closest('button');if(!t||!halaman.contains(t))return;
    if(t.hasAttribute('data-tambah-objek')){
      var idO=idBaru();daftarObjek(+t.getAttribute('data-tambah-objek')).push({id:idO,nama:''});
      promptPanel=null;edit=null;ubah();gambar();
      var inO=cariEl('[data-nama-objek="'+idO+'"]');if(inO)inO.focus();return;
    }
    var a=t.getAttribute('data-aksi'),id;
    if(klikDiskusi(t))return;
    if(t.hasAttribute('data-pr-buka')){bukaPrompt(+t.getAttribute('data-pr-buka'));return;}
    if(t.hasAttribute('data-ai-baris')){toggleMenuAI(+t.getAttribute('data-ai-baris'));return;}
    if(t.hasAttribute('data-ai-baris-jenis')){var aj=t.getAttribute('data-ai-baris-jenis').split(':');tutupMenuAI();bantuBaris(+aj[0],aj[1]);return;}
    if(t.hasAttribute('data-ai-pemain')){bantuDeskripsi(+t.getAttribute('data-ai-pemain'));return;}
    if(t.hasAttribute('data-ai-suara')){bantuSuara(+t.getAttribute('data-ai-suara'));return;}
    if(t.hasAttribute('data-rw')){var rw=t.getAttribute('data-rw').split(':');geserRw(rw[0],+rw[1],+rw[2]);return;}
    if(t.hasAttribute('data-salin')){salin(+t.getAttribute('data-salin'),t);return;}
    if(t.hasAttribute('data-lihat')){bukaTutupPrompt(+t.getAttribute('data-lihat'),t);return;}
    if(t.hasAttribute('data-edit-buka')){bukaEdit(+t.getAttribute('data-edit-buka'));return;}
    if(t.hasAttribute('data-edit-simpan')){simpanEdit();return;}
    if(t.hasAttribute('data-edit-batal')){tutupEdit();return;}
    if(t.hasAttribute('data-edit-asli')){asliEdit();return;}
    if(t.hasAttribute('data-hapus-pemain')){
      id=+t.getAttribute('data-hapus-pemain');
      var punya=S.dialog.concat(semuaLanjut()).some(function(d){return d.siapa===id&&d.teks.trim();});
      if(punya||deskripsi(cari(S.pemain,id))||suaraPemain(cari(S.pemain,id)))tanya('Hapus '+nama(id)+' beserta isiannya?','Ya, hapus',function(){hapusPemain(id);});
      else hapusPemain(id);
      return;
    }
    if(t.hasAttribute('data-hapus-baris')||t.hasAttribute('data-l-hapus-baris')){
      hapusBaris(+(t.getAttribute('data-hapus-baris')||t.getAttribute('data-l-hapus-baris')),false);return;
    }
    if(t.hasAttribute('data-pilih')){togglePilih(+t.getAttribute('data-pilih'));return;}
    if(t.hasAttribute('data-pilih-siapa')){var ps=t.getAttribute('data-pilih-siapa').split(':');setSiapa(+ps[0],+ps[1]);return;}
    if(t.hasAttribute('data-hapus-adegan')){
      id=+t.getAttribute('data-hapus-adegan');
      tanya('Hapus adegan ini?','Ya, hapus',function(){
        var prev=0;S.lanjut.forEach(function(x,i){if(x.id===id)prev=i>0?S.lanjut[i-1].id:0;});
        S.lanjut=S.lanjut.filter(function(x){return x.id!==id;});
        if(S.buka===id)S.buka=prev; // adegan yang terbuka dihapus: buka adegan sebelumnya
        if(S.obrol)delete S.obrol[id];
        if(promptPanel===id)promptPanel=null;
        simpan();gambar();
      });
      return;
    }
    if(a==='kembali'){ if(LAPIS>0)history.back(); else mundur(); }
    else if(a==='menu'){
      menuBuka=!menuBuka;
      if(!menuBuka&&gkBuka){gkBuka=false;gkKetik='';gkPesan='';gambar();return;}
      var mi=cariEl('.pb-fp-menu-isi');if(mi)mi.hidden=!menuBuka;
      t.classList.toggle('on',menuBuka);t.setAttribute('aria-expanded',menuBuka?'true':'false');
    }else if(a==='gk'){
      gkBuka=!gkBuka;gkPesan='';gambar();
    }else if(a==='gk-simpan'){
      gkSimpan();
    }else if(a==='gk-hapus'){
      gkHapus();
    }else if(a==='pemain-buka'){
      var ob=e.target.closest('[data-p]'), idp=ob?ob.getAttribute('data-p'):'';
      if(!pemainBuka||idp===orang){pemainBuka=!pemainBuka;gambar();}
      orang=idp;
      var kp=pemainBuka&&cariEl('[data-nama="'+idp+'"]');if(kp)geserKe(kp.closest('.pb-fp-pemain'));
    }else if(a==='pemain-simpan'){
      simpanPemain();
    }else if(a==='tambah-pemain'){
      if(S.pemain.length>=MAKS_PEMAIN)return;
      var pm={id:idBaru(),nama:''};S.pemain.push(pm);pemainBuka=true;ubah();gambar();
      var kn=cariEl('[data-nama="'+pm.id+'"]');if(kn)kn.focus();
    }else if(a==='adegan-buka'){
      bukaAdegan(+t.getAttribute('data-ad-k'));
    }else if(a==='tambah-baris'){
      tambahBaris(S.dialog,'',0);
    }else if(a==='tambah-baris-l'){
      var ad=cari(S.lanjut,+t.getAttribute('data-ad'));
      if(ad)tambahBaris(ad.baris,'l-',ad.id);
    }else if(a==='adegan-manual'){
      var as={id:idBaru(),baris:[{id:idBaru(),siapa:S.pemain[0].id,teks:''}]};
      S.lanjut.push(as);S.buka=as.id;simpan();gambar(); // adegan baru langsung terbuka, yang lain tertutup
      var ks=cariEl('[data-l-teks="'+as.baris[0].id+'"]');if(ks){ks.focus();geserKe(ks.closest('.pb-fp-adegan'));}
    }else if(a==='ai-buka'){
      if(SIBUK)return;
      aiBuka=!aiBuka;galatAI='';gambar();
      if(aiBuka){var ar=cariEl('[data-arah]');if(ar)ar.focus();}
    }else if(a==='jml-kurang'||a==='jml-tambah'){
      S.jmlAdegan=Math.max(1,Math.min(MAKS_ADEGAN,(S.jmlAdegan||3)+(a==='jml-tambah'?1:-1)));simpan();
      var nl=cariEl('[data-jml-nilai]'),nk=cariEl('[data-jml-detik]'),tb=t.parentNode.querySelectorAll('button');
      if(nl)nl.textContent=S.jmlAdegan+' adegan';
      if(nk)nk.textContent=S.jmlAdegan*BARIS_ADEGAN+' detik';
      tb[0].disabled=S.jmlAdegan<=1;tb[tb.length-1].disabled=S.jmlAdegan>=MAKS_ADEGAN;
    }else if(a==='akhir-tutup'||a==='akhir-sambung'){
      S.akhir=a==='akhir-sambung'?'sambung':'tutup';simpan();
      [].forEach.call(t.parentNode.querySelectorAll('button'),function(b){
        var on=b===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
      });
    }else if(a==='contoh'||a==='baru'){
      if(!adaIsian())gantiIsian(a);
      else if(a==='contoh')tanya('Isian kamu akan diganti dengan contoh.','Ya, ganti',function(){gantiIsian(a);});
      else tanya('Kosongkan semua isian?','Ya, kosongkan',function(){gantiIsian(a);});
    }
  }

  // ── gaya ────────────────────────────────────────────────────────
  function css(){
    if(document.getElementById('pb-fp-css'))return;
    var st=document.createElement('style');st.id='pb-fp-css';
    // @@ = #pb-fp-page (supaya semua aturan hanya berlaku di halaman ini)
    st.textContent=`
#pb-fp-page{display:none;}
#panduan.pb-fp-on>.wrap>:not(#pb-fp-page){display:none!important;}
#panduan.pb-fp-on #pb-fp-page{display:block;animation:pageIn .22s cubic-bezier(.22,1,.36,1) backwards;}
@@,@@ *{box-sizing:border-box;}
@@ button,@@ input,@@ select,@@ textarea{font-family:inherit;}
@@ button{-webkit-tap-highlight-color:transparent;}
@@ [hidden]{display:none!important;}
@@ button:focus-visible,@@ a:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
@@ .pb-fp-i{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;}
@@ .pb-fp-spin{animation:pbFpPutar .9s linear infinite;}
@keyframes pbFpPutar{to{transform:rotate(360deg);}}

/* kepala halaman */
@@ .pb-fp-atas{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;}
@@ .pb-fp-kembali{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 16px 0 10px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font-size:var(--fs-sm);cursor:pointer;}
@@ .pb-fp-kembali .pb-fp-i{width:17px;height:17px;}
@@ .pb-fp-menu{flex:none;display:grid;place-items:center;width:40px;height:40px;padding:0;border-radius:50%;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);cursor:pointer;}
@@ .pb-fp-menu.on{border-color:var(--accent);color:var(--accent-2);}
@@ .pb-fp-menu-isi{display:flex;flex-wrap:wrap;gap:8px;margin:-2px 0 14px;}
@@ .pb-fp-chip{min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font-size:var(--fs-sm);cursor:pointer;}
@@ .pb-fp-gk-t{display:grid;place-items:center;width:40px;padding:0;}
@@ .pb-fp-gk-t.on{border-color:var(--accent);color:var(--accent-2);}
@@ .pb-fp-gk-t.ada{border-color:rgba(52,211,153,.5);color:var(--green);}
@@ .pb-fp-gk{flex:0 0 100%;}
@@ .pb-fp-gk-baris{display:flex;align-items:center;gap:8px;}
@@ .pb-fp-gk-baris input{flex:1;min-width:0;}
@@ .pb-fp-gk-aktif{flex:1;min-width:0;display:flex;align-items:center;gap:8px;color:var(--green);font-size:var(--fs-sm);}
@@ .pb-fp-gk .pb-fp-gk-b{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;}
@@ .pb-fp-gk .pb-fp-err:not(:empty){margin-top:6px;}
@@ .pb-fp-judul{margin:0 0 18px;font-size:var(--fs-2xl);font-weight:600;letter-spacing:-.4px;line-height:1.2;}
@@ .pb-fp-label{margin:26px 2px 10px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}
@@ .pb-fp-judul+.pb-fp-label{margin-top:2px;}
@@ .pb-fp-label-pemain{display:flex;align-items:center;gap:10px;margin-bottom:8px;}
@@ .pb-fp-logo{position:relative;flex:none;display:grid;place-items:center;width:32px;height:32px;padding:0;border-radius:50%;border:1px solid var(--border-hi);background:var(--surface2);color:var(--muted);cursor:pointer;}
@@ .pb-fp-logo::after{content:'';position:absolute;inset:-6px;}
@@ .pb-fp-logo .pb-fp-i{width:16px;height:16px;}
@@ .pb-fp-logo.on{border-color:var(--accent);color:var(--accent-2);}
@@ .pb-fp-logo:active{transform:scale(.94);}
@@ .pb-fp-err-pemain{margin-top:10px;}
@@ .pb-fp-simpan-pemain{margin-top:10px;}

/* kartu, kolom isian, tombol */
@@ .pb-fp-kartu{margin-top:10px;padding:12px;background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;}
@@ .pb-fp-label+.pb-fp-kartu{margin-top:0;}
@@ .pb-fp-in{display:block;width:100%;min-width:0;min-height:46px;margin:0;padding:11px 13px;background:var(--surface3);color:var(--text);border:1px solid var(--border);border-radius:12px;font-size:16px;line-height:1.35;outline:none;transition:border-color .15s,box-shadow .15s;scroll-margin:90px 0 120px;}
@@ .pb-fp-in::placeholder{color:var(--muted);opacity:.75;}
@@ .pb-fp-in:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(var(--pulse-rgb),.16);}
@@ .pb-fp-in.salah{border-color:var(--red);box-shadow:0 0 0 3px rgba(248,113,113,.2);}
@@ textarea.pb-fp-in{resize:none;overflow:hidden;}
@@ .pb-fp-x{flex:none;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--muted);cursor:pointer;}
@@ .pb-fp-x .pb-fp-i{width:16px;height:16px;}
@@ .pb-fp-x:active{background:var(--surface3);color:var(--text);}
@@ .pb-fp-tambah{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:46px;margin-top:10px;padding:0 14px;border-radius:14px;border:1.5px dashed var(--border-hi);background:transparent;color:var(--muted);font-size:var(--fs-md);font-weight:500;cursor:pointer;}
@@ .pb-fp-tambah .pb-fp-i{width:18px;height:18px;}
@@ .pb-fp-tambah:active{background:var(--surface2);color:var(--text);}
@@ .pb-fp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 14px;border-radius:14px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font-size:var(--fs-md);font-weight:500;text-decoration:none;cursor:pointer;}
@@ .pb-fp-btn .pb-fp-i{width:18px;height:18px;}
@@ .pb-fp-btn:disabled{opacity:.55;cursor:default;}
@@ .pb-fp-emas{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:50px;padding:0 16px;border:0;border-radius:14px;color:#17130a;font-size:var(--fs-md2);font-weight:700;cursor:pointer;background:linear-gradient(135deg,var(--accent-2),var(--accent) 55%,var(--accent-dim));}
@@ .pb-fp-emas .pb-fp-i{width:19px;height:19px;}
@@ .pb-fp-emas:disabled{opacity:.7;cursor:default;}
@@ .pb-fp-emas.ok{background:rgba(52,211,153,.16);color:var(--green);box-shadow:inset 0 0 0 1px rgba(52,211,153,.45);}
@@ .pb-fp-kembali:active,@@ .pb-fp-chip:active,@@ .pb-fp-menu:active,@@ .pb-fp-btn:active,@@ .pb-fp-emas:active,@@ .pb-fp-jadi:active{transform:scale(.98);}
@@ .pb-fp-err{padding:9px 12px;border-radius:12px;background:rgba(248,113,113,.12);color:#FCA5A5;font-size:var(--fs-base);line-height:1.45;}
@@ .pb-fp-err:empty{display:none;}
@@ .pb-fp-lencana{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:var(--accent-dim-bg);color:var(--accent-2);font-size:11px;font-weight:700;letter-spacing:.02em;}

/* pemain dan lokasi */
@@ .pb-fp-pemain{display:flex;align-items:flex-start;gap:12px;}
@@ .pb-fp-fw{flex:none;display:block;cursor:pointer;}
@@ .pb-fp-fw input,@@ .pb-fp-lokasi input{display:none;}
@@ .pb-fp-foto{position:relative;display:grid;place-items:center;width:56px;height:56px;border-radius:50%;border:1.5px dashed var(--border-hi);background:var(--surface3);color:var(--muted);}
@@ .pb-fp-foto.ada{border-style:solid;border-color:rgb(var(--pcr));}
@@ .pb-fp-foto.lok{border-radius:14px;}
@@ .pb-fp-foto img{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;object-fit:cover;}
@@ .pb-fp-nomor{position:absolute;right:-4px;bottom:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;border:2px solid var(--surface);background:rgb(var(--pcr));color:#17130a;font-size:11px;font-weight:700;line-height:16px;text-align:center;}
@@ .pb-fp-kolom{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px;}
@@ .pb-fp-nama-baris{display:flex;align-items:center;gap:4px;}
@@ .pb-fp-desk{max-height:240px;}
@@ .pb-fp-ai-baris{display:flex;align-items:center;justify-content:space-between;gap:8px;}
@@ .pb-fp-pr-btn[hidden],@@ .pb-fp-pr[hidden]{display:none;}
@@ .pb-fp-pr{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:8px 0 0;}
@@ .pb-fp-pr-b{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border:1px solid rgba(127,127,127,.3);border-radius:12px;}
@@ .pb-fp-pr-b b,@@ .pb-fp-pr-b small{display:block;}
@@ .pb-fp-pr-b small{opacity:.7;font-size:12px;}
@@ .pb-fp-pr-b button{flex:0 0 auto;}
@@ .pb-fp-rw-w:empty{display:none;}
@@ .pb-fp-rw-suara{align-self:flex-end;}
@@ .pb-fp-rw-cerita:not(:empty){display:flex;justify-content:flex-end;margin-top:10px;}
@@ .pb-fp-rev-baris{margin-top:12px;justify-content:flex-start;}
@@ .pb-fp-hapus-ad{margin-left:auto;}
@@ .pb-fp-rev-baris .pb-fp-rev-btn{margin-top:0;}
@@ .pb-fp-rw{display:inline-flex;align-items:center;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface3);}
@@ .pb-fp-rw button{display:grid;place-items:center;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--text);cursor:pointer;}
@@ .pb-fp-rw button .pb-fp-i{width:16px;height:16px;}
@@ .pb-fp-rw button:active:not(:disabled){transform:scale(.92);}
@@ .pb-fp-rw button:disabled{opacity:.35;cursor:default;}
@@ .pb-fp-rw b{min-width:38px;text-align:center;font-size:var(--fs-sm);font-weight:600;font-variant-numeric:tabular-nums;}
@@ .pb-fp-suara-baris{display:flex;align-items:center;gap:8px;}
@@ .pb-fp-suara{position:relative;display:block;flex:1 1 auto;min-width:0;}
@@ .pb-fp-ai-suara{flex:none;display:grid;place-items:center;width:46px;height:46px;padding:0;border-radius:12px;border:1px solid var(--border-hi);background:var(--surface3);color:var(--accent);cursor:pointer;}
@@ .pb-fp-ai-suara .pb-fp-i{width:19px;height:19px;}
@@ .pb-fp-ai-suara:active{transform:scale(.95);}
@@ .pb-fp-ai-suara.sibuk{opacity:.75;cursor:default;}
@@ .pb-fp-suara .pb-fp-i{position:absolute;left:13px;top:50%;width:17px;height:17px;margin-top:-8.5px;color:var(--muted);pointer-events:none;}
@@ .pb-fp-suara .pb-fp-in{padding-left:40px;}
@@ .pb-fp-suara:focus-within .pb-fp-i{color:var(--accent-2);}
@@ .pb-fp-ai-pemain{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface3);color:var(--accent-2);font-size:var(--fs-sm);font-weight:600;cursor:pointer;}
@@ .pb-fp-ai-pemain .pb-fp-i{width:16px;height:16px;color:var(--accent);}
@@ .pb-fp-ai-pemain:active{transform:scale(.97);}
@@ .pb-fp-ai-pemain.sibuk{opacity:.75;cursor:default;}
@@ .pb-fp-rev-btn{margin-top:10px;}
@@ .pb-fp-rev-btn.on{border-color:var(--accent);background:var(--accent-dim-bg);}
@@ .pb-fp-rev{display:flex;flex-direction:column;gap:10px;margin-top:10px;}
@@ .pb-fp-rev .pb-fp-in{min-height:64px;}
@@ .pb-fp-lokasi{--pcr:217,184,118;display:flex;align-items:center;gap:14px;cursor:pointer;}
@@ .pb-fp-lok-teks{font-size:var(--fs-md2);font-weight:500;}

/* adegan: kartu akordeon (hanya satu terbuka) berisi satu lembar dialog */
@@ .pb-fp-adegan{position:relative;padding:0;overflow:hidden;transition:border-color .22s,box-shadow .22s;}
@@ .pb-fp-adegan.buka{border-color:rgba(var(--pulse-rgb),.5);box-shadow:0 10px 28px rgba(0,0,0,.34);}
@@ .pb-fp-ad-kepala{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:70px;margin:0;padding:14px 14px 16px;border:0;border-radius:0;background:transparent;color:var(--text);text-align:left;cursor:pointer;}
@@ .pb-fp-ad-kepala:focus-visible{outline-offset:-3px;}
@@ .pb-fp-ad-kepala:active{background:rgba(255,255,255,.03);}
@@ .pb-fp-ad-kepala>.pb-fp-i{flex:none;width:18px;height:18px;color:var(--muted);transition:transform .26s cubic-bezier(.22,1,.36,1),color .2s;}
@@ .pb-fp-adegan.buka .pb-fp-ad-kepala>.pb-fp-i{transform:rotate(180deg);color:var(--accent-2);}
@@ .pb-fp-ad-no{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;border:1px solid rgba(var(--pulse-rgb),.45);background:var(--accent-dim-bg);color:var(--accent-2);font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;transition:background .2s,border-color .2s,color .2s;}
@@ .pb-fp-adegan.kosong .pb-fp-ad-no{border:1.5px dashed var(--border-hi);background:transparent;color:var(--muted);}
@@ .pb-fp-adegan.lewat .pb-fp-ad-no{border:1px solid rgba(248,113,113,.55);background:rgba(248,113,113,.14);color:#FCA5A5;}
@@ .pb-fp-ad-tengah{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;}
@@ .pb-fp-ad-baris1{display:flex;align-items:center;gap:8px;min-width:0;}
@@ .pb-fp-adegan-judul{font-size:var(--fs-md2);font-weight:600;white-space:nowrap;}
@@ .pb-fp-ad-pra{display:flex;align-items:center;gap:8px;min-width:0;font-size:var(--fs-base);color:var(--muted);}
@@ .pb-fp-ad-pra:empty,@@ .pb-fp-adegan.buka .pb-fp-ad-pra{display:none;}
@@ .pb-fp-pra-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
@@ .pb-fp-tumpuk{flex:none;display:inline-flex;}
@@ .pb-fp-tumpuk .pb-fp-av+.pb-fp-av{margin-left:-7px;}
@@ .pb-fp-hitung{flex:none;font-size:var(--fs-sm);color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap;}
@@ .pb-fp-hitung b{color:var(--text);font-weight:700;}
@@ .pb-fp-adegan.lewat .pb-fp-hitung,@@ .pb-fp-adegan.lewat .pb-fp-hitung b{color:#FCA5A5;}
@@ .pb-fp-garis{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.05);}
@@ .pb-fp-garis u{display:block;height:100%;width:0;background:var(--accent);text-decoration:none;transition:width .2s,background .2s;}
@@ .pb-fp-adegan.lewat .pb-fp-garis u{background:var(--red);}
@@ .pb-fp-ad-isi{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .3s cubic-bezier(.22,1,.36,1),visibility 0s linear .3s;}
@@ .pb-fp-adegan.buka .pb-fp-ad-isi{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .3s cubic-bezier(.22,1,.36,1),visibility 0s;}
@@ .pb-fp-adegan.snap .pb-fp-ad-isi{transition:none;}
@@ .pb-fp-ad-dalam{min-height:0;overflow:hidden;}
@@ .pb-fp-ad-pad{padding:4px 10px 12px;}
/* satu lembar dialog: foto pemain + nama + ucapan, tanpa kotak per baris */
@@ .pb-fp-lembar{padding:6px 4px;border-radius:16px;background:var(--surface2);border:1px solid var(--border);}
@@ .pb-fp-dl{position:relative;display:flex;align-items:flex-start;gap:12px;padding:8px 10px 8px 8px;border-radius:12px;transition:background .15s,box-shadow .15s;}
@@ .pb-fp-dl:focus-within{background:rgba(var(--pcr),.09);}
@@ .pb-fp-dl.lebih{background:rgba(248,113,113,.08);}
@@ .pb-fp-dl.lebih .pb-fp-dl-nama{color:#FCA5A5;}
@@ .pb-fp-dl.salah{background:rgba(248,113,113,.12);box-shadow:inset 0 0 0 1px rgba(248,113,113,.5);}
@@ .pb-fp-dl-av{position:relative;flex:none;width:42px;height:42px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;}
@@ .pb-fp-dl-av::after{content:'';position:absolute;inset:-4px -6px;}
@@ .pb-fp-dl-av .pb-fp-av{transition:transform .12s;}
@@ .pb-fp-dl-av:active .pb-fp-av{transform:scale(.92);}
@@ .pb-fp-dl-av>.pb-fp-i{position:absolute;right:-3px;bottom:-3px;width:17px;height:17px;padding:3px;border-radius:50%;border:1px solid var(--border-hi);background:var(--surface3);color:var(--muted);stroke-width:2.6;transition:transform .2s;}
@@ .pb-fp-dl-av[aria-expanded="true"]>.pb-fp-i{border-color:var(--accent);background:var(--accent-dim-bg);color:var(--accent-2);transform:rotate(180deg);}
@@ .pb-fp-dl-isi{flex:1;min-width:0;padding-top:1px;}
@@ .pb-fp-dl-kop{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:20px;}
@@ .pb-fp-dl-nama{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-sm);font-weight:700;line-height:1.3;color:rgb(var(--pcr));}
@@ .pb-fp-dl-x{flex:none;display:grid;place-items:center;width:30px;height:30px;margin:-5px -6px -5px 0;padding:0;border:0;border-radius:50%;background:transparent;color:var(--muted);cursor:pointer;opacity:0;pointer-events:none;transition:opacity .15s;}
@@ .pb-fp-dl:focus-within .pb-fp-dl-x{opacity:1;pointer-events:auto;}
@@ .pb-fp-dl-x .pb-fp-i{width:16px;height:16px;}
@@ .pb-fp-dl-x:active{background:var(--surface3);color:var(--text);}
@@ .pb-fp-dl-ta{display:block;width:100%;min-width:0;margin:0;padding:2px 0 3px;border:0;border-radius:0;background:transparent;color:var(--text);font-size:16px;line-height:1.4;resize:none;overflow:hidden;outline:none;scroll-margin:110px 0 140px;}
@@ .pb-fp-dl-ta::placeholder{color:var(--muted);opacity:.65;}
@@ .pb-fp-pilih{display:flex;flex-wrap:wrap;gap:6px;margin:0 8px 8px 8px;}
@@ .pb-fp-chip-p{flex:1 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:42px;padding:0 12px 0 5px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface3);color:var(--text);font-size:var(--fs-base);font-weight:500;cursor:pointer;}
@@ .pb-fp-chip-p.on{border-color:rgba(var(--pcr),.85);background:rgba(var(--pcr),.16);}
@@ .pb-fp-chip-p:active{transform:scale(.97);}
@@ .pb-fp-dl-aksi{flex:none;display:flex;align-items:center;gap:2px;margin-right:-6px;}
@@ .pb-fp-dl-aksi .pb-fp-dl-x{margin:-5px 0;}
@@ .pb-fp-dl-ai{flex:none;display:grid;place-items:center;width:30px;height:30px;margin:-5px 0;padding:0;border:0;border-radius:50%;background:transparent;color:var(--accent);cursor:pointer;transition:background .15s;}
@@ .pb-fp-dl-ai .pb-fp-i{width:17px;height:17px;}
@@ .pb-fp-dl-ai.on{background:var(--accent-dim-bg);color:var(--accent-2);}
@@ .pb-fp-dl-ai:active{background:var(--surface3);}
@@ .pb-fp-dl-ai.sibuk{opacity:.75;cursor:default;}
@@ .pb-fp-aimenu{display:flex;gap:6px;margin:0 8px 8px 8px;}
@@ .pb-fp-chip-ai{flex:1 1 0;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:0 14px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface3);color:var(--text);font-size:var(--fs-base);font-weight:500;cursor:pointer;}
@@ .pb-fp-chip-ai .pb-fp-i{width:17px;height:17px;color:var(--accent);}
@@ .pb-fp-chip-ai:active{transform:scale(.97);}
@@ .pb-fp-dl-tambah{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;margin:0;padding:6px 10px 6px 8px;border:0;border-radius:12px;background:transparent;color:var(--muted);font-size:var(--fs-md);font-weight:500;text-align:left;cursor:pointer;}
@@ .pb-fp-dl-plus{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:1.5px dashed var(--border-hi);}
@@ .pb-fp-dl-plus .pb-fp-i{width:18px;height:18px;}
@@ .pb-fp-dl-tambah:active{background:rgba(255,255,255,.04);color:var(--text);}
/* bulatan pemain: foto, atau huruf pertama nama di atas warna pemain */
@@ .pb-fp-av{position:relative;flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:2px solid rgba(var(--pcr),.8);background:rgba(var(--pcr),.16);color:rgb(var(--pcr));font-size:16px;font-weight:700;line-height:1;overflow:hidden;}
@@ .pb-fp-av.foto{background:var(--surface3);}
@@ .pb-fp-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}
@@ .pb-fp-av b{font-weight:700;}
@@ .pb-fp-av.kecil{width:30px;height:30px;border-width:1.5px;font-size:13px;}
@@ .pb-fp-av.mini{width:22px;height:22px;border-width:1.5px;font-size:11px;box-shadow:0 0 0 2px var(--surface);}

/* tombol di bawah adegan dan panel AI */
@@ .pb-fp-dua{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;}
@@ .pb-fp-dua>*{flex:1 1 190px;min-width:0;margin-top:0;}
@@ .pb-fp-ai-btn .pb-fp-i{color:var(--accent);}
@@ .pb-fp-ai-btn.on{border-color:var(--accent);background:var(--accent-dim-bg);color:var(--accent-2);}
@@ .pb-fp-ai{display:flex;flex-direction:column;gap:12px;}
@@ .pb-fp-ai .pb-fp-in{min-height:64px;}
@@ .pb-fp-durasi{display:flex;align-items:center;flex-wrap:wrap;gap:10px;}
@@ .pb-fp-lbl{font-size:var(--fs-base);color:var(--muted);}
@@ .pb-fp-step{display:inline-flex;align-items:center;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface3);}
@@ .pb-fp-step button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--text);cursor:pointer;}
@@ .pb-fp-step button:disabled{opacity:.35;cursor:default;}
@@ .pb-fp-step b{min-width:78px;text-align:center;font-size:var(--fs-md2);font-weight:600;font-variant-numeric:tabular-nums;}
@@ .pb-fp-kecil{font-size:var(--fs-sm);color:var(--muted);}

/* tombol Buat prompt: menempel di atas menu bawah */

/* hasil: langkah bernomor */
@@ .pb-fp-langkah{margin-top:12px;padding:14px;background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;}
@@ .pb-fp-langkah.sudah{border-color:rgba(52,211,153,.45);}
@@ .pb-fp-langkah.kunci{padding:12px 14px;opacity:.5;}
@@ .pb-fp-lk-atas{display:flex;align-items:center;gap:10px;}
@@ .pb-fp-lk-atas>.pb-fp-i{width:18px;height:18px;color:var(--muted);}
@@ .pb-fp-no{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--accent-dim-bg);border:1px solid rgba(var(--pulse-rgb),.4);color:var(--accent-2);font-size:13px;font-weight:700;}
@@ .pb-fp-no .pb-fp-i{width:15px;height:15px;stroke-width:2.4;}
@@ .pb-fp-langkah.sudah .pb-fp-no{background:rgba(52,211,153,.16);border-color:rgba(52,211,153,.5);color:var(--green);}
@@ .pb-fp-lk-judul{flex:1;min-width:0;font-size:var(--fs-lg);font-weight:600;letter-spacing:-.2px;}
@@ .pb-fp-lk-ket{font-size:var(--fs-sm);color:var(--muted);}
/* pilihan akhir cerita di panel AI: Penutup / Bersambung */
@@ .pb-fp-seg{display:inline-flex;gap:2px;padding:3px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface3);}
@@ .pb-fp-seg button{min-height:38px;padding:0 16px;border:0;border-radius:999px;background:transparent;color:var(--muted);font-size:var(--fs-base);font-weight:600;cursor:pointer;}
@@ .pb-fp-seg button.on{background:var(--accent-dim-bg);color:var(--accent-2);box-shadow:inset 0 0 0 1px rgba(var(--pulse-rgb),.45);}
@@ .pb-fp-seg button:disabled{opacity:.55;cursor:default;}
/* dua ikon di kepala kartu adegan: storyboard dan video */
@@ .pb-fp-tab{flex:none;display:inline-flex;gap:2px;padding:3px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface3);}
@@ .pb-fp-tab-b{position:relative;display:grid;place-items:center;width:42px;height:36px;padding:0;border:0;border-radius:999px;background:transparent;color:var(--muted);cursor:pointer;}
@@ .pb-fp-tab-b.on{background:var(--accent-dim-bg);color:var(--accent-2);box-shadow:inset 0 0 0 1px rgba(var(--pulse-rgb),.45);}
@@ .pb-fp-tab-b.kunci{opacity:.55;cursor:default;}
@@ .pb-fp-tab-b:active:not(.kunci){transform:scale(.94);}
@@ .pb-fp-tab-b .pb-fp-tab-kunci{position:absolute;right:4px;bottom:3px;width:12px;height:12px;stroke-width:2.4;color:var(--text);}
@@ .pb-fp-up-label{margin:16px 0 8px;font-size:11.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);}
@@ .pb-fp-up{display:flex;flex-wrap:wrap;gap:10px;}
@@ .pb-fp-slot{width:64px;text-align:center;font-size:11.5px;line-height:1.25;color:var(--muted);}
@@ .pb-fp-slot-gb{position:relative;display:grid;place-items:center;width:64px;height:64px;margin-bottom:5px;border-radius:14px;border:1px solid var(--border-hi);background:var(--surface3);color:var(--muted);overflow:hidden;}
@@ .pb-fp-slot-gb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}
@@ .pb-fp-slot-gb i{position:absolute;left:4px;top:4px;min-width:20px;height:20px;border-radius:10px;background:var(--accent);color:#17130a;font-style:normal;font-size:12px;font-weight:700;line-height:20px;text-align:center;}
@@ .pb-fp-slot span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
/* dialog di atas prompt (foto pemain + nama + ucapan, tanpa detik) */
@@ .pb-fp-dlg{margin-top:14px;padding:4px 12px;border-radius:14px;background:var(--surface2);border:1px solid var(--border);}
@@ .pb-fp-dlg-b{display:flex;align-items:flex-start;gap:10px;margin:0;padding:8px 0;}
@@ .pb-fp-dlg-b.kanan{flex-direction:row-reverse;text-align:right;}
@@ .pb-fp-dlg-b+.pb-fp-dlg-b{border-top:1px solid var(--border);}
@@ .pb-fp-dlg-t{flex:1;min-width:0;padding-top:3px;font-size:var(--fs-md);line-height:1.5;overflow-wrap:anywhere;}
@@ .pb-fp-dlg-t b{margin-right:7px;font-weight:700;color:rgb(var(--pcr));}
/* kotak prompt tertutup; panah kanan membuka */
@@ .pb-fp-pre-bungkus{margin-top:12px;border-radius:14px;border:1px solid var(--border);background:var(--surface3);overflow:hidden;}
@@ .pb-fp-lihat{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:46px;padding:0 14px;border:0;background:transparent;color:var(--text);font-size:var(--fs-md);font-weight:600;cursor:pointer;}
@@ .pb-fp-lihat .pb-fp-i{width:18px;height:18px;color:var(--muted);transition:transform .18s;}
@@ .pb-fp-pre-bungkus.buka .pb-fp-lihat .pb-fp-i{transform:rotate(90deg);}
@@ .pb-fp-pre-isi{display:none;border-top:1px solid var(--border);}
@@ .pb-fp-pre-bungkus.buka .pb-fp-pre-isi{display:block;}
@@ .pb-fp-pre-bungkus pre{margin:0;padding:12px;white-space:pre-wrap;overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.6;color:var(--text);user-select:text;-webkit-user-select:text;}
@@ .pb-fp-aksi{display:flex;gap:8px;margin-top:12px;}
@@ .pb-fp-aksi .pb-fp-emas{flex:1 1 0;width:auto;min-width:0;padding:0 10px;white-space:nowrap;}
@@ .pb-fp-aksi .pb-fp-btn{flex:1 1 0;min-width:0;min-height:50px;padding:0 10px;white-space:nowrap;}
/* edit prompt (ikon pensil) */
@@ .pb-fp-aksi .pb-fp-btn.pb-fp-ikon{flex:0 0 50px;width:50px;padding:0;}
@@ .pb-fp-btn.pb-fp-ikon.ada{border-color:var(--accent);background:var(--accent-dim-bg);color:var(--accent-2);}
@@ .pb-fp-edit{margin-top:14px;}
@@ textarea.pb-fp-edit-ta{min-height:200px;line-height:1.5;}
@@ .pb-fp-edit .pb-fp-err{margin-top:10px;}
@@ .pb-fp-jadi{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;margin-top:8px;padding:0 14px;border-radius:14px;border:1px solid var(--border-hi);background:transparent;color:var(--text);font-size:var(--fs-md);font-weight:500;cursor:pointer;}
@@ .pb-fp-jadi .pb-fp-i{width:20px;height:20px;}
@@ .pb-fp-jadi:disabled{cursor:default;}
@@ .pb-fp-jadi.sudah{border-color:rgba(52,211,153,.5);background:rgba(52,211,153,.12);color:var(--green);}
@media (prefers-reduced-motion:reduce){@@ *{animation:none!important;transition:none!important;}}
@@ .pb-fp-dl.kanan,@@ .pb-fp-dl.kanan .pb-fp-dl-kop{flex-direction:row-reverse;}
@@ .pb-fp-dl.kanan .pb-fp-dl-kop,@@ .pb-fp-dl.kanan .pb-fp-dl-ta{text-align:right;}
@@ .pb-fp-cast,@@ .pb-fp-saran{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 10px;}
@@ .pb-fp-saran{flex-direction:column;}
@@ .pb-fp-saran button{border-radius:14px;padding:8px 14px;line-height:1.4;}
@@ .pb-fp-cast button,@@ .pb-fp-saran button{display:flex;align-items:center;gap:6px;min-height:40px;padding:4px 12px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);text-align:left;cursor:pointer;}
@@ .pb-fp-cast button.on{border-color:var(--accent);background:rgba(var(--pulse-rgb),.18);}
@@ .pb-fp-dk{display:flex;flex-direction:column;gap:10px;}
@@ .pb-fp-dk-kop{display:flex;justify-content:space-between;gap:8px;}
@@ .pb-fp-dk-kop span,@@ .pb-fp-adg small{color:var(--muted);}
@@ .pb-fp-psn{align-self:flex-start;max-width:90%;padding:10px 12px;border-radius:14px;background:var(--surface2);line-height:1.5;}
@@ .pb-fp-psn.saya{align-self:flex-end;background:rgba(var(--pulse-rgb),.2);}
@@ .pb-fp-psn ol{margin:6px 0 0;padding-left:20px;}
@@ .pb-fp-adg{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--border);border-radius:14px;}
@@ .pb-fp-gl{display:flex;align-items:flex-start;gap:8px;max-width:88%;}
@@ .pb-fp-gl.kanan{align-self:flex-end;flex-direction:row-reverse;text-align:right;}
@@ .pb-fp-gl>div{padding:7px 11px;border-radius:14px;background:rgba(var(--pcr),.14);overflow-wrap:anywhere;}
@@ .pb-fp-gl b{color:rgb(var(--pcr));font-size:13px;}
@@ .pb-fp-gl p{margin:2px 0 0;}
@@ .pb-fp-ob{display:flex;flex-direction:column;gap:10px;margin-top:12px;}
@@ .pb-fp-ob .pb-fp-saran{margin:0;}
@@ .pb-fp-ob .pb-fp-err:empty{display:none;}
@@ .pb-fp-ob-kirim{display:flex;align-items:flex-end;gap:8px;}
@@ .pb-fp-ob-kirim .pb-fp-in{flex:1;min-width:0;min-height:48px;}
@@ .pb-fp-ob-kirim .pb-fp-btn{flex:0 0 48px;width:48px;min-height:48px;padding:0;}
@@ .pb-fp-ob .pb-fp-rev-baris{margin-top:0;}
@@ .pb-fp-ai-atas{width:100%;margin-top:14px;}
@@ .pb-fp-ob .pb-fp-saran button{min-width:0;overflow-wrap:anywhere;}
@@ .pb-fp-ob .pb-fp-psn{overflow-wrap:anywhere;}
@@ .pb-fp-pr .pb-fp-aksi{flex-wrap:wrap;}
@@ .pb-fp-pr .pb-fp-aksi .pb-fp-emas[data-salin]{flex:1 1 100%;}
@@ .pb-fp-ai-atas+.pb-fp-ai{margin-top:8px;}
/* v24.4: tampilan 3 langkah */
@@ .pb-fp-judul{font-size:26px;letter-spacing:-.6px;margin-bottom:4px;}
@@ .pb-fp-lkh{display:flex;align-items:center;gap:12px;margin:30px 0 14px;}
@@ .pb-fp-lkh i{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;border:1px solid var(--accent);color:var(--accent-2);font-style:normal;font-size:14px;font-weight:700;}
@@ .pb-fp-lkh b{font-size:18px;font-weight:600;letter-spacing:-.2px;}
@@ .pb-fp-lkh.beres i{border-color:transparent;color:#17130a;background:linear-gradient(135deg,var(--accent),var(--accent-2));}
@@ .pb-fp-baris-av{display:flex;flex-wrap:wrap;gap:14px;padding:3px;}
@@ .pb-fp-org{display:flex;flex-direction:column;align-items:center;gap:8px;width:66px;padding:0;border:0;background:none;color:var(--text);font-size:12px;cursor:pointer;}
@@ .pb-fp-org>span:last-child{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
@@ .pb-fp-org .pb-fp-av{display:grid;place-items:center;width:60px;height:60px;font-size:21px;box-shadow:0 0 0 1px var(--accent);}
@@ .pb-fp-org.baru{color:var(--muted);}
@@ .pb-fp-org.baru .pb-fp-av{background:none;box-shadow:none;border:1.5px dashed var(--border-hi);color:var(--accent-2);}
@@ .pb-fp-org.baru svg{width:22px;height:22px;}
@@ .pb-fp-kartu{border-color:var(--border);border-radius:22px;box-shadow:0 14px 32px -22px rgba(0,0,0,.6);}
@@ .pb-fp-adegan.buka{border-color:rgba(var(--pulse-rgb),.45);}
@@ .pb-fp-lokasi{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:128px;margin-top:0;border:1.5px dashed var(--border-hi);cursor:pointer;}
@@ .pb-fp-lokasi:has(.ada){border:1px solid var(--accent);}
@@ .pb-fp-lokasi .pb-fp-foto.ada{width:100%;height:164px;border:0;border-radius:14px;}
@@ .pb-fp-lokasi .pb-fp-foto.ada img{width:100%;height:100%;object-fit:cover;border-radius:14px;}
@@ .pb-fp-rev-baris{flex-wrap:wrap;}
@@ .pb-fp-rev-baris .pb-fp-pr-btn:not([hidden]){order:-1;flex:1 0 100%;justify-content:center;min-height:52px;border:0;border-radius:16px;font-size:15px;font-weight:700;color:#17130a;background:linear-gradient(135deg,var(--accent),var(--accent-2));}
@@ .pb-fp-lembar{padding:0;background:none;border:0;}
@@ .pb-fp-dl{align-items:flex-end;gap:8px;padding:5px 0;}
@@ .pb-fp-dl:focus-within{background:none;}
@@ .pb-fp-dl-av{width:34px;height:34px;}
@@ .pb-fp-dl-av .pb-fp-av{width:34px;height:34px;font-size:14px;}
@@ .pb-fp-dl-isi{flex:0 1 86%;padding:8px 13px;border-radius:18px 18px 18px 4px;background:var(--surface2);}
@@ .pb-fp-dl.kanan .pb-fp-dl-isi{border-radius:18px 18px 4px 18px;background:rgba(var(--pcr),.16);}
@@ .pb-fp-dl.kanan .pb-fp-dl-ta{text-align:left;}
@@ .pb-fp-psn.saya{width:fit-content;max-width:82%;margin:0 0 8px auto;border-radius:18px 18px 4px 18px;overflow-wrap:anywhere;}
@@ .pb-fp-ob>.pb-fp-psn{align-self:center;max-width:92%;background:none;padding:0 8px;text-align:center;font-size:13px;color:var(--muted);}
@@ .pb-fp-ob>.pb-fp-psn::before{content:'✦ ';color:var(--accent);}
@@ .pb-fp-ob .pb-fp-rev-baris{flex-wrap:wrap;}
@@ .pb-fp-ob .pb-fp-pr-btn:not([hidden]){flex:1 0 100%;justify-content:center;min-height:48px;background:var(--accent);color:#17130a;font-weight:700;}
@@ .pb-fp-ob .pb-fp-pr-btn .pb-fp-i{color:#17130a;}
@@ .pb-fp-ob .pb-fp-saran{flex-direction:row;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;}
@@ .pb-fp-ob .pb-fp-saran button{flex:none;border-radius:999px;font-size:13px;white-space:nowrap;}
@@ .pb-fp-ob-kirim .pb-fp-in{border-radius:24px;}
@@ .pb-fp-ob-kirim .pb-fp-btn{border-radius:50%;background:var(--accent);color:#17130a;}
@@ .pb-fp-obj{display:flex;flex-direction:column;gap:8px;margin-top:10px;}
@@ .pb-fp-obj-item{display:flex;align-items:center;gap:8px;}
@@ .pb-fp-obj-item>.pb-fp-i{flex:none;width:20px;height:20px;color:var(--accent);}
@@ .pb-fp-obj-item input{flex:1;min-width:0;padding:8px 12px;font-size:16px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface);color:var(--text);}
@@ .pb-fp-obj-item button{flex:none;display:grid;place-items:center;width:40px;height:40px;border:0;background:none;color:var(--muted);}
@@ .pb-fp-obj-item button .pb-fp-i{width:16px;height:16px;}
@@ .pb-fp-obj-tambah{align-self:center;display:flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border:1px dashed var(--border-hi);border-radius:999px;background:none;color:var(--muted);font-size:13px;}
@@ .pb-fp-obj-tambah .pb-fp-i{width:16px;height:16px;}
`.replace(/@@/g,'#pb-fp-page');
    (document.head||document.documentElement).appendChild(st);
  }

  function init(){
    try{css();}catch(e){}
    // Pindah tab (atau menekan tab Akun & Panduan lagi) menutup halaman film dan melepas entri riwayatnya,
    // supaya tombol Kembali HP di tab lain tidak "kosong". Isian tetap tersimpan.
    var sp=window.switchPage;
    if(typeof sp==='function'&&!sp.__pbFp){
      var w=function(){try{window.pbFilmTutup();}catch(e){}return sp.apply(this,arguments);};
      w.__pbFp=1;window.switchPage=w;
    }
    // layar diputar / ukuran berubah: ukur ulang kotak prompt dan tinggi kolom deskripsi
    var tunda=0;
    window.addEventListener('resize',function(){
      clearTimeout(tunda);
      tunda=setTimeout(function(){if(halaman&&terbuka()){autoTinggiSemua();}},150);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
