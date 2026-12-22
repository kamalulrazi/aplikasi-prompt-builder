// fitur/video-film-pendek.js — "Bikin Film Pendek" (tab Akun & Panduan).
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
// ATURAN DARI USER (jangan diubah tanpa diminta):
//  - Kalimat di promptFoto()/promptVideo() adalah kalimat milik user. JANGAN tambah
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
//    sebelum dan sesudahnya yang sudah ada (lihat htmlRevisi() dan revisiAdegan()). Adegan lain, pemain, dan tanda Penutup/Bersambung tidak berubah.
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
  var halaman=null, S=null, foto={}, fotoLokasi='', fotoLokasiData='', sibukAlur=false, galatAlur='', prompts=[], SIBUK=false, galatAI='', fotoProses=[]; // foto = {idPemain: data URL kecil}; fotoProses = foto yang sedang dikecilkan
  // keadaan tampilan saja (tidak disimpan di draf)
  var sibukPemain={}; // {idPemain:true} selama tombol "Dibantu AI" di kartu pemain itu sedang menulis deskripsi
  var revisiBuka=null, revisiTeks={}, sibukRevisi=null; // revisi adegan: kunci adegan yang panel revisinya terbuka (0 = adegan 1, selain itu id adegan lanjutan), teks permintaan per adegan, kunci adegan yang sedang direvisi AI
  var pilihBuka=null; // id baris yang daftar pembicaranya (foto pemain) sedang terbuka
  var aiBarisBuka=null, sibukBaris=null; // aiBarisBuka = id baris yang menu AI-nya (Dialog / Scene) sedang terbuka; sibukBaris = id baris yang sedang ditulis AI
  var menuBuka=false, aiBuka=false, pemainBuka=false, promptBuka={}, geserSetelah=null, edit=null, promptPanel=null, dasar=[], ubahan={}, tabAdegan={}; // edit = {idx,teks,galat} selama editor prompt terbuka; dasar = prompt buatan aplikasi; ubahan = {idx:{dasar,teks}}; tabAdegan = {noAdegan-1: 'foto'|'video'} ikon yang sedang aktif di tiap kartu adegan (kosong = 'foto')
  // warna tiap pemain menurut urutannya: bulatan foto, nama pembicara, dan nomor kata
  var WARNA=['217,184,118','125,183,240','242,155,181','116,211,174','185,160,245','244,166,114'];

  // GERAKAN DALAM KURUNG (permintaan user, 20 Des 2026): isi dialog boleh memuat gerakan/ekspresi pemain dalam tanda kurung, mis.
  // "(aleena menatap jendela mendengarkan)". Pemain yang sedang mendengarkan boleh hanya berisi gerakan; kalau ia berbicara, ucapannya ikut ditulis
  // ("(menatap jendela) ucapan"). Tulisan dalam kurung tidak dihitung sebagai kata (kata()), jadi batas 24 kata tetap hanya untuk ucapan.
  // Dipakai AI cerita dan AI revisi: ucapan di luar kurung PALING BANYAK KATA_PER_DETIK kata per baris (0 = baris gerakan saja).
  var ATURAN_UCAPAN='Isi "teks" adalah ucapan yang wajar dan utuh. Panjang tiap baris bebas mengikuti cerita, tidak harus 3 kata. Total ucapan satu adegan paling banyak '+MAKS_KATA+' kata, boleh lebih sedikit, jangan dipaksa penuh. '
    +'Boleh menyelipkan gerakan atau ekspresi pemain dalam tanda kurung kalau pas dengan suasana, singkat saja, contoh: (aleena menatap jendela mendengarkan). '
    +'Pemain yang sedang mendengarkan atau diam boleh hanya berisi gerakan dalam kurung tanpa ucapan; kalau pemain itu sedang berbicara, tulis ucapannya juga, contoh: (menatap jendela) lalu ucapannya. '
    +'Tulisan dalam kurung tidak dihitung sebagai kata. ';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

  // ── ikon (garis tipis, warna ikut teks) ─────────────────────────
  function ik(isi,kelas){return '<svg class="pb-fp-i'+(kelas?' '+kelas:'')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+isi+'</svg>';}
  var IKON={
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
  async function panggilAI(bagian,sistem,maks,ms){
    var key=gkAmbil(), model=PB_AI_MODELS.gemini.id;
    if(!key)return _vbStreamClaudeJSONWithRetryModel(model,bagian,null,null,sistem,false,maks,ms);
    var r=await gkFetch(GK_URL+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
      body:JSON.stringify({systemInstruction:{parts:[{text:sistem}]},contents:[{role:'user',parts:bagian}],generationConfig:{maxOutputTokens:maks}})},ms);
    if(!r.ok)throw new Error(gkGalat(r.status,r.teks));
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
  function adaIsian(){return !!((!pemainSamaTersimpan()&&S.pemain.some(function(p){return p.nama.trim()||deskripsi(p)||suaraPemain(p);}))||S.dialog.some(function(d){return d.teks.trim();})||semuaLanjut().some(function(d){return d.teks.trim();}));}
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
  function jumlahKata(){return hitungBaris(S.dialog);}

  // ── PROMPT (kalimat milik user) ─────────────────────────────────
  function hurufBesar(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function deskripsi(p){return String(p.deskripsi||'').trim().replace(/^deskripsi\s*:\s*/i,'');}
  function suaraPemain(p){return String(p.suara||'').trim().replace(/^suara\s*:\s*/i,'');}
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
    video:'kita akan buat film dengan durasi pendek. lokasinya ada di foto 1.\n\n[pemain]\n\n[dialog]\n\nmusik: jangan berikan musik apapun.'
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
  var DURASI=8, ADEGAN_PER_PANGGIL=5;
  function semuaAdegan(){return [barisTerisi()].concat(adeganIsi().map(function(a){return terisi(a.baris);}));}
  function segmen(daftar){
    var n=Math.min(daftar.length,DURASI), grup=[], i;
    for(i=0;i<n;i++)grup.push(daftar.slice(Math.floor(i*daftar.length/n),Math.floor((i+1)*daftar.length/n)));
    var bobot=grup.map(function(g){return Math.max(1,hitungBaris(g));}), total=bobot.reduce(function(a,b){return a+b;},0), w=0, akhir=0;
    return grup.map(function(g,i){
      var mulai=akhir;w+=bobot[i];
      akhir=i===n-1?DURASI:Math.max(mulai+1,Math.min(Math.round(w/total*DURASI),DURASI-(n-1-i)));
      return {waktu:'00:'+dd(mulai)+'\u201300:'+dd(akhir),baris:g};
    });
  }
  function ucapan(d){return hurufBesar(nama(d.siapa).replace(/\s+/g,''))+': '+d.teks.trim();}
  function sidikAlur(){
    return JSON.stringify([String(S.arah||'').trim(),S.pemain.map(function(p){return [p.id,nama(p.id),deskripsi(p),suaraPemain(p)];}),
      semuaAdegan().map(function(d){return d.map(function(x){return [x.siapa,x.teks.trim()];});})]);
  }
  function alurUntuk(i){
    var a=S.alur;
    if(!a||a.sig!==sidikAlur()||(fotoLokasiData&&a.foto!==fotoLokasiData.length))return null;
    return a.l[i]||null;
  }
  function teksAlur(daftar,a){
    var h=a?'suasana: '+a.suasana+'\nsambungan: '+a.sambungan+'\n\n':'';
    h+='alur cerita ('+DURASI+' detik):';
    segmen(daftar).forEach(function(g,i){
      h+='\n\n['+g.waktu+']\ndialog:\n'+g.baris.map(ucapan).join('\n');
      var x=a&&a.bagian[i];
      if(x)h+='\nkamera: '+x.kamera+'\nsorotan: '+x.sorotan+'\nvisual: '+x.visual+'\npergantian: '+x.pergantian;
    });
    return h+(a?'\n\nikuti alur di atas sesuai detiknya. jangan menambah adegan, pemain, atau dialog di luar yang tertulis.':'');
  }
  function promptVideo(i){
    var daftar=semuaAdegan()[i], a=alurUntuk(i);
    return rakit('video',{pemain:daftarFoto(2,true,pemainDipakai(daftar)),dialog:a?teksAlur(daftar,a):dialog(daftar)});
  }
  async function buatAlur(){
    if(sibukAlur)return;
    var sesi=S, sig=sidikAlur(), adegan=semuaAdegan(), hasil=[], fotoAI=fotoUntukAI(fotoLokasiData);
    if(adegan.every(function(_,i){return alurUntuk(i);}))return; // sudah ada dan isian tidak berubah: tidak memanggil AI lagi
    sibukAlur=true;galatAlur='';gambar();
    var sistem='Kamu sutradara film pendek berbahasa Indonesia. Tulis alur visual untuk tiap adegan sesuai pembagian detik yang diberikan. '
      +'DILARANG mengarang: jangan menambah pemain, dialog, kejadian, benda penting, atau tempat di luar data. Visual hanya boleh menjelaskan lokasi, dialog, gerakan dalam kurung, dan deskripsi pemain yang diberikan. '
      +'Antar bagian dan antar adegan harus nyambung (posisi pemain, arah pandang, cahaya, emosi tetap konsisten). Tanpa musik. '
      +'Tiap isian 1 kalimat pendek yang jelas. "kamera" = angle, jarak, dan gerak kamera. "sorotan" = kamera fokus ke siapa. "visual" = yang terlihat di layar. "pergantian" = cara pindah ke bagian berikutnya. "sambungan" = hubungan dengan adegan sebelumnya atau pembuka cerita. '
      +'Balas HANYA JSON: {"adegan":[{"suasana":"","sambungan":"","bagian":[{"kamera":"","sorotan":"","visual":"","pergantian":""}]}]}. '
      +'Jumlah "adegan" dan jumlah "bagian" tiap adegan HARUS sama persis dengan data.';
    try{
      for(var m=0;m<adegan.length;m+=ADEGAN_PER_PANGGIL){
        var potong=adegan.slice(m,m+ADEGAN_PER_PANGGIL);
        var isi='Pemain:\n'+S.pemain.map(function(p){return '- '+nama(p.id)+(deskripsi(p)?': '+deskripsi(p):'');}).join('\n')
          +(String(S.arah||'').trim()?'\nArah cerita: '+S.arah.trim():'')
          +(fotoAI?'\nFoto terlampir adalah lokasi film.':'\nFoto lokasi tidak terlampir: jangan menyebut detail tempat.')
          +(hasil.length?'\nAlur adegan sebelumnya (lanjutkan dengan konsisten): '+JSON.stringify(hasil[hasil.length-1]):'')
          +potong.map(function(d,i){return '\n\nAdegan '+(m+i+1)+(m+i===adegan.length-1?' (terakhir)':'')+':\n'
            +segmen(d).map(function(g,j){return 'bagian '+(j+1)+' ['+g.waktu+'] '+g.baris.map(ucapan).join(' / ');}).join('\n');}).join('');
        var bagian=[{text:isi}];if(fotoAI)bagian.push(fotoAI);
        var out=null;
        for(var c=0;c<2&&!out;c++){
          var r=await panggilAI(bagian,sistem,8192,60000);
          if(!r||!r.resp||!r.resp.ok)throw new Error('AI gagal ('+((r&&r.resp&&r.resp.status)||'jaringan')+'), coba lagi.');
          try{
            var j=JSON.parse(JSON.parse(r.rawText).candidates[0].content.parts[0].text.match(/\{[\s\S]*\}/)[0]).adegan;
            var ok=Array.isArray(j)&&j.length===potong.length&&j.every(function(a,i){
              var isiSah=function(o,k){return o&&k.every(function(x){o[x]=String(o[x]||'').replace(/\s+/g,' ').trim();return !!o[x];});};
              return isiSah(a,['suasana','sambungan'])&&Array.isArray(a.bagian)&&a.bagian.length===segmen(potong[i]).length
                &&a.bagian.every(function(b){return isiSah(b,['kamera','sorotan','visual','pergantian']);});
            });
            if(ok)out=j;
          }catch(e){}
        }
        if(!out)throw new Error('Jawaban AI belum pas, coba lagi.');
        hasil=hasil.concat(out);
      }
      if(S!==sesi)return;
      S.alur={sig:sig,foto:fotoAI?fotoLokasiData.length:0,l:hasil};simpan();
    }catch(e){galatAlur=(e&&e.message)||'AI gagal, coba lagi.';}
    finally{sibukAlur=false;if(terbuka()&&S.tahap==='hasil')gambar();}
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
        +'<input type="text" class="pb-fp-in" data-nama="'+p.id+'" value="'+esc(p.nama)+'" maxlength="30" placeholder="Nama" aria-label="Nama pemain '+(i+1)+'" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="next">'
        +(S.pemain.length>1?'<button type="button" class="pb-fp-x" data-hapus-pemain="'+p.id+'" aria-label="Hapus pemain '+(i+1)+'">'+IKON.silang+'</button>':'')
        +'</div><textarea class="pb-fp-in pb-fp-desk" data-desk="'+p.id+'" rows="1" placeholder="Deskripsi" aria-label="Deskripsi pemain '+(i+1)+'" autocapitalize="none" spellcheck="false" enterkeyhint="next">'+esc(p.deskripsi||'')+'</textarea>'
        +'<div class="pb-fp-ai-baris">'+htmlTombolAI(p.id)+'<span class="pb-fp-rw-w" data-rw-w="d:'+p.id+'">'+htmlRw(p,'d')+'</span></div>'
        +'<div class="pb-fp-suara-baris"><label class="pb-fp-suara">'+IKON.mic+'<input type="text" class="pb-fp-in" data-suara="'+p.id+'" value="'+esc(p.suara||'')+'" maxlength="'+MAKS_SUARA+'" placeholder="Suara" aria-label="Suara pemain '+(i+1)+'" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="next"></label>'
        +htmlTombolSuaraAI(p.id)+'</div><div class="pb-fp-rw-w pb-fp-rw-suara" data-rw-w="s:'+p.id+'">'+htmlRw(p,'s')+'</div></div></div>';
    }).join('');
  }
  // Pengisian pemain (permintaan user, 20 Des 2026): tertutup, hanya logo pemain kecil di samping label.
  // Isinya baru tampil setelah logo diketuk; tombol Simpan menyimpan pemain untuk dipakai seterusnya.
  function htmlBagianPemain(){
    return '<div class="pb-fp-label pb-fp-label-pemain"><span>Pemain</span>'
      +'<button type="button" class="pb-fp-logo'+(pemainBuka?' on':'')+'" data-aksi="pemain-buka" aria-label="Pemain" aria-expanded="'+(pemainBuka?'true':'false')+'">'+IKON.pemain+'</button></div>'
      +(pemainBuka?htmlPemain()
        +(S.pemain.length<MAKS_PEMAIN?'<button type="button" class="pb-fp-tambah" data-aksi="tambah-pemain">'+IKON.plus+'<span>Tambah pemain</span></button>':'')
        +'<div class="pb-fp-err pb-fp-err-pemain" data-err-pemain role="alert"></div>'
        +'<button type="button" class="pb-fp-emas pb-fp-simpan-pemain" data-aksi="pemain-simpan">'+IKON.centang+'<span>Simpan</span></button>':'');
  }
  function htmlLokasi(){
    // badge nomor lokasi disamakan dengan yang nanti dipakai di prompt (pemainDipakai), bukan jumlah semua pemain —
    // supaya nomornya tidak kelihatan beda antara halaman isian dan halaman hasil (permintaan user, 20 Des 2026).
    return '<label class="pb-fp-kartu pb-fp-lokasi" aria-label="Foto lokasi">'+tileFoto(fotoLokasi,IKON.pin,1,'lok')
      +'<span class="pb-fp-lok-teks">'+(fotoLokasi?'Ganti foto':'Tambah foto')+'</span>'
      +'<input type="file" accept="image/*" data-foto="lokasi"></label>';
  }
  // SATU KOLOM DIALOG (permintaan user, 21 Des 2026): satu baris = foto pemain + nama + ucapan, tanpa kotak sendiri dan tanpa kolom "ke siapa";
  // semua baris satu adegan menyatu dalam satu lembar. aw = '' (adegan pertama) atau 'l-' (adegan lanjutan). Foto/nama diketuk = ganti pembicara.
  function htmlBaris(d,i,aw,jml){
    return '<div class="pb-fp-dl" data-baris="'+d.id+'" style="--pcr:'+warna(d.siapa)+'">'
      +'<button type="button" class="pb-fp-dl-av" data-pilih="'+d.id+'" aria-label="Pembicara baris '+(i+1)+'" aria-expanded="false">'+htmlAvatar(d.siapa)+IKON.bawah+'</button>'
      +'<div class="pb-fp-dl-isi"><div class="pb-fp-dl-kop"><span class="pb-fp-dl-nama" data-nm="'+d.siapa+'">'+esc(hurufBesar(nama(d.siapa)))+'</span>'
      +'<span class="pb-fp-dl-aksi">'+htmlTombolBaris(d.id)
      +(jml>1?'<button type="button" class="pb-fp-dl-x" data-'+aw+'hapus-baris="'+d.id+'" aria-label="Hapus baris '+(i+1)+'">'+IKON.silang+'</button>':'')+'</span></div>'
      +'<textarea class="pb-fp-dl-ta" data-'+aw+'teks="'+d.id+'" rows="1" placeholder="Ketik dialog" aria-label="Dialog baris '+(i+1)+'" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="next">'+esc(d.teks)+'</textarea></div>'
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
    if(sibukBaris!==null||sibukRevisi!==null||SIBUK||Object.keys(sibukPemain).length){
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
    var sistem='Kamu penulis dialog film pendek berbahasa Indonesia sehari-hari. Tugasmu mengisi SATU baris dalam satu adegan, nyambung dengan baris sebelum dan sesudahnya '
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
        if(!r||!r.resp||!r.resp.ok)throw new Error('AI gagal ('+((r&&r.resp&&r.resp.status)||'jaringan')+'), coba lagi.');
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
      +'<div class="pb-fp-lembar" data-lembar="'+key+'">'+htmlLembar(daftar,aw,key)+'</div>'
      +htmlRevisi(key,no,a?a.id:0) // selalu ada: adegan yang baru diketik tidak digambar ulang, jadi tombolnya tidak boleh bergantung pada isi saat digambar
      +'<div class="pb-fp-pr" data-pr="'+key+'" hidden></div>'
      +'</div></div></div></section>';
  }
  // ── REVISI ADEGAN (permintaan user, 20 Des 2026) ────────────────────────────
  // Tiap adegan yang sudah terisi (diketik sendiri atau buatan AI) punya tombol "Revisi". User menulis perubahan yang diinginkan, AI menulis ulang
  // HANYA adegan itu (dialognya diganti), dengan tetap nyambung ke adegan sebelum dan sesudahnya yang sudah ada. Adegan lain, tanda Penutup/Bersambung,
  // dan pemain tidak berubah. Lihat revisiAdegan(). Kunci adegan: 0 = adegan 1 (S.dialog), selain itu id adegan lanjutan.
  function htmlRevisi(k,no,hapusId){
    var buka=revisiBuka===k, sb=sibukRevisi===k;
    return '<div class="pb-fp-ai-baris pb-fp-rev-baris"><button type="button" class="pb-fp-ai-pemain pb-fp-rev-btn'+(buka?' on':'')+'" data-aksi="revisi-buka" data-rev-k="'+k+'" aria-expanded="'+(buka?'true':'false')+'">'+IKON.ai+'<span>Revisi</span></button>'
      +'<button type="button" class="pb-fp-ai-pemain pb-fp-pr-btn'+(promptPanel===k?' on':'')+'" data-pr-buka="'+k+'" aria-expanded="'+(promptPanel===k)+'" hidden>'+IKON.prompt+'<span>Prompt</span></button>'
      +'<span class="pb-fp-rw-w" data-rw-w="a:'+k+'">'+htmlNav('a:'+k,rwAdegan(k))+'</span>'
      +(hapusId?'<button type="button" class="pb-fp-x pb-fp-hapus-ad" data-hapus-adegan="'+hapusId+'" aria-label="Hapus adegan '+no+'">'+IKON.sampah+'</button>':'')
      +'</div>'
      +(buka?'<div class="pb-fp-rev"><textarea class="pb-fp-in" data-rev="'+k+'" rows="2" placeholder="Perubahan" aria-label="Revisi adegan '+no+'" spellcheck="false"'+(sb?' disabled':'')+'>'+esc(revisiTeks[k]||'')+'</textarea>'
        +'<div class="pb-fp-err" data-err-rev="'+k+'" role="alert"></div>'
        +'<button type="button" class="pb-fp-emas" data-aksi="revisi-jalan" data-rev-k="'+k+'"'+(sibukRevisi!==null?' disabled':'')+'>'
        +(sb?IKON.putar+'<span>AI menulis...</span>':'<span>Revisi adegan '+no+'</span>')+'</button></div>':'');
  }
  function galatRevisi(k,pesan,sel){
    var er=cariEl('[data-err-rev="'+k+'"]');
    if(er)er.textContent=pesan;
    else if(typeof showToast==='function')showToast(pesan,'error');
    var el=sel&&cariEl(sel);
    if(el){el.classList.add('salah');el.focus();}
  }

  // ── AI Gemini: SATU CERITA UTUH (permintaan user, 20 Des 2026) ──────────────
  // User hanya memilih jumlah adegan (S.jmlAdegan, 1 ke atas, tanpa batas) dan menulis arah cerita. AI menulis SELURUH cerita sekaligus:
  // tiap adegan 8 detik (BARIS_ADEGAN baris x KATA_PER_DETIK kata), adegan berikutnya melanjutkan tepat dari ujung adegan sebelumnya
  // (tempat, suasana, dan percakapan nyambung), adegan terakhir menamatkan cerita. Hasilnya MENGGANTI semua dialog yang ada
  // (adegan 1 = S.dialog, sisanya = S.lanjut). Tombol AI hanya ada di halaman isian.
  // AKHIR CERITA (permintaan user, 20 Des 2026): S.akhir = 'tutup' (default, cerita tamat, adegan terakhir bertanda Penutup) atau 'sambung'
  // (adegan terakhir sengaja menggantung dan bertanda Bersambung: tutup/sambung disimpan per adegan di a.tutup/a.sambung, adegan 1 di S.tutup1/S.sambung1).
  // Kalau adegan terakhir bertanda Bersambung, tombol AI berubah jadi "Lanjutkan cerita": AI membaca cerita sebelumnya dan MENAMBAH adegan baru
  // dari titik menggantung itu (adegan lama tidak diganti, arah cerita boleh kosong); selain itu AI membuat cerita baru yang mengganti semua dialog.
  function htmlAI(){
    if(S.dk)return htmlDiskusi();
    if(!aiBuka&&!SIBUK)return '';
    var cast=pilihan();
    var mati=SIBUK?' disabled':'', jml=S.jmlAdegan||3, akhir=S.akhir==='sambung'?'sambung':'tutup', lanjutCerita=bisaLanjutCerita();
    return '<div class="pb-fp-kartu pb-fp-ai">'
      +'<span class="pb-fp-lbl">Pemain dalam cerita (wajib pilih)</span><div class="pb-fp-cast">'+S.pemain.map(function(p){var on=cast.indexOf(p.id)>=0;return '<button type="button" data-aksi="cast" data-i="'+p.id+'" aria-pressed="'+on+'" class="'+(on?'on':'')+'">'+htmlAvatar(p.id,'kecil')+'<span data-nm="'+p.id+'">'+esc(hurufBesar(nama(p.id)))+'</span></button>';}).join('')+'</div>'
      +'<textarea class="pb-fp-in" data-arah rows="2" placeholder="Arah cerita (boleh kosong)" aria-label="Arah cerita" spellcheck="false">'+esc(S.arah||'')+'</textarea>'
      +'<div class="pb-fp-durasi"><span class="pb-fp-lbl">Adegan</span><div class="pb-fp-step">'
      +'<button type="button" data-aksi="jml-kurang" aria-label="Kurangi adegan"'+(jml<=1||SIBUK?' disabled':'')+'>'+IKON.kurang+'</button>'
      +'<b data-jml-nilai>'+jml+' adegan</b>'
      +'<button type="button" data-aksi="jml-tambah" aria-label="Tambah adegan"'+(jml>=MAKS_ADEGAN||SIBUK?' disabled':'')+'>'+IKON.plus+'</button></div>'
      +'<span class="pb-fp-kecil" data-jml-detik>'+jml*BARIS_ADEGAN+' detik</span></div>'
      +'<div class="pb-fp-durasi"><span class="pb-fp-lbl">Akhir</span><div class="pb-fp-seg">'
      +'<button type="button" data-aksi="akhir-tutup" aria-pressed="'+(akhir==='tutup'?'true':'false')+'" class="'+(akhir==='tutup'?'on':'')+'"'+mati+'>Penutup</button>'
      +'<button type="button" data-aksi="akhir-sambung" aria-pressed="'+(akhir==='sambung'?'true':'false')+'" class="'+(akhir==='sambung'?'on':'')+'"'+mati+'>Bersambung</button></div></div>'
      +'<div class="pb-fp-err" data-err-ai role="alert">'+esc(galatAI)+'</div>'
      +'<button type="button" class="pb-fp-emas" data-aksi="dk-mulai"'+mati+'><span>'+(lanjutCerita?'Diskusikan lanjutannya':'Mulai diskusi')+'</span></button></div>';
  }
  // baris tombol di bawah semua adegan: tambah adegan dan AI (hanya di halaman isian)
  function htmlAksiBawah(denganAdegan){
    if(!denganAdegan)return '';
    var aktif=aiBuka||SIBUK;
    return '<div class="pb-fp-dua">'
      +'<button type="button" class="pb-fp-tambah" data-aksi="adegan-manual">'+IKON.plus+'<span>Tambah adegan</span></button>'
      +'<button type="button" class="pb-fp-btn pb-fp-ai-btn'+(aktif?' on':'')+'" data-aksi="ai-buka" aria-expanded="'+(aktif?'true':'false')+'">'+IKON.ai+'<span>Tulis dengan AI</span></button></div>'
      +'<div class="pb-fp-rw-w pb-fp-rw-cerita" data-rw-w="c:0">'+htmlNav('c:0',rwCerita())+'</div>'
      +htmlAI();
  }
  function teksAdegan(){
    var semua=[S.dialog].concat(S.lanjut.map(function(a){return a.baris;})).map(terisi).filter(function(b){return b.length;});
    return semua.map(function(b,i){return 'Adegan '+(i+1)+':\n'+b.map(function(d){return nama(d.siapa)+': '+d.teks.trim();}).join('\n');}).join('\n\n');
  }
  async function revisiAdegan(k){
    if(sibukRevisi!==null||sibukBaris!==null||SIBUK||Object.keys(sibukPemain).length)return;
    var minta=String(revisiTeks[k]||'').trim(), sel='[data-rev="'+k+'"]';
    var ad=k?cari(S.lanjut,k):null, daftar=k?(ad&&ad.baris):S.dialog;
    if(!daftar)return;
    if(!terisi(daftar).length){galatRevisi(k,'Isi dialog adegan ini dulu.');return;}
    if(!minta){galatRevisi(k,'Tulis perubahannya dulu.',sel);return;}
    if(S.pemain.some(function(p){return !p.nama.trim();})){galatRevisi(k,'Isi semua nama pemain dulu.');return;}
    var sesi=S, semua=[{k:0,baris:S.dialog,tanda:S.tutup1?'tutup':(S.sambung1?'sambung':'')}]
      .concat(S.lanjut.map(function(x){return {k:x.id,baris:x.baris,tanda:x.tutup?'tutup':(x.sambung?'sambung':'')};}));
    var pos=0;semua.forEach(function(x,i){if(x.k===k)pos=i;});
    var cerita=semua.map(function(x,i){
      var b=terisi(x.baris);if(!b.length)return '';
      return 'Adegan '+(i+1)+(x.k===k?' (YANG DIREVISI)':'')+':\n'+b.map(function(d){
        return nama(d.siapa)+': '+d.teks.trim();
      }).join('\n');
    }).filter(Boolean).join('\n\n');
    var tanda=semua[pos].tanda;
    var sistem='Kamu penulis dialog film pendek berbahasa Indonesia sehari-hari. Tugasmu merevisi SATU adegan sesuai permintaan user. '
      +'Tulis ulang HANYA adegan nomor '+(pos+1)+', adegan lain jangan diubah dan jangan ditulis ulang. '
      +'Adegan hasil revisi harus tetap nyambung dengan cerita yang sudah ada: awalnya melanjutkan tepat dari ujung adegan sebelumnya (kalau ada), '
      +'akhirnya mengarah mulus ke awal adegan sesudahnya (kalau ada), tanpa lompatan tempat atau suasana dan tanpa mengulang dialog adegan lain. '
      +(tanda==='tutup'?'Adegan ini penutup cerita, jadi akhirnya tetap menyelesaikan cerita. ':(tanda==='sambung'?'Adegan ini sengaja menggantung (bersambung), jadi akhirnya tetap menggantung. ':''))
      +'Ikuti permintaan user sejauh tidak merusak kesinambungan itu. Pakai hanya nama pemain yang diberikan. '
      +'Balas HANYA JSON array berisi satu adegan: [{"siapa":"nama","teks":"ucapan"}]. '
      +'2 sampai '+BARIS_ADEGAN+' objek. '+ATURAN_UCAPAN;
    var isi='Pemain:\n'+S.pemain.map(function(p){return '- '+p.nama.trim()+(deskripsi(p)?': '+deskripsi(p):'')+(suaraPemain(p)?' (suara: '+suaraPemain(p)+')':'');}).join('\n')
      +'\n\nCerita saat ini:\n'+cerita+'\n\nPermintaan revisi untuk adegan '+(pos+1)+': '+minta;
    var jumlah=function(sc){return sc.reduce(function(n,o){return n+kata(o.teks).length;},0);};
    var pas=function(sc){return sc.length>0&&sc.length<=BARIS_ADEGAN&&hitungBaris(sc)<=MAKS_KATA;};
    sibukRevisi=k;gambar();
    try{
      var hasil=null, tambahan='', lebih=false;
      for(var coba=0;coba<2;coba++){
        var r=await panggilAI([{text:isi+tambahan}],sistem,2048,50000);
        if(!r||!r.resp||!r.resp.ok)throw new Error('AI gagal ('+((r&&r.resp&&r.resp.status)||'jaringan')+'), coba lagi.');
        var sc=null;
        try{
          var t=JSON.parse(r.rawText).candidates[0].content.parts[0].text, m=t.match(/\[[\s\S]*\]/), arr=JSON.parse(m[0]);
          if(Array.isArray(arr)&&Array.isArray(arr[0]))arr=arr[0]; // kalau AI membungkus dalam array adegan
          sc=(Array.isArray(arr)?arr:[]).filter(function(o){return o&&String(o.teks||'').trim();}).slice(0,BARIS_ADEGAN);
        }catch(e){sc=null;}
        if(sc&&sc.length){
          if(jumlah(sc)>MAKS_KATA){lebih=true;}
          else if(!hasil||(pas(sc)&&!pas(hasil)))hasil=sc;
        }
        if(hasil&&pas(hasil))break;
        tambahan='\n\nPENTING: balas satu adegan saja, maksimal '+BARIS_ADEGAN+' objek, ucapan di luar kurung (total maksimal '+MAKS_KATA+' kata).';
      }
      if(!hasil)throw new Error(lebih?'Hasil AI kelebihan kata, coba lagi.':'Jawaban AI tidak terbaca, coba lagi.');
      var adBaru=k?cari(S.lanjut,k):null;
      if(S!==sesi||S.tahap!=='isi'||(k&&!adBaru))return; // isian sudah berganti selama AI menulis
      var idNama=function(n){var x=String(n||'').trim().toLowerCase();var p=S.pemain.filter(function(q){return q.nama.trim().toLowerCase()===x;})[0];return p?p.id:0;};
      var baru=hasil.map(function(o,i){return {id:idBaru(),siapa:idNama(o.siapa)||S.pemain[i%S.pemain.length].id,teks:String(o.teks).trim()};});
      var sebelumB=salinBaris(k?adBaru.baris:S.dialog);
      if(k){adBaru.baris=baru;simpan();}
      else{S.dialog=baru;ubah();} // adegan 1 berubah: storyboard lama tidak cocok lagi
      catatRwUmum(rwAdegan(k,true),sebelumB,barisIsi(sebelumB),salinBaris(baru));simpan();
      revisiBuka=null;delete revisiTeks[k];sibukRevisi=null;
      gambar();
      var el=cariEl('[data-adegan="'+k+'"]');if(el)geserKe(el);
      if(typeof showToast==='function')showToast('Adegan direvisi');
    }catch(e){
      if(S===sesi){sibukRevisi=null;gambar();galatRevisi(k,(e&&e.message)||'AI gagal, coba lagi.');}
    }finally{
      if(S===sesi&&sibukRevisi===k){sibukRevisi=null;if(terbuka())gambar();}
    }
  }
  // validasi dulu; kalau sudah ada dialog, tanya dulu sebelum diganti cerita baru
  // ── DISKUSI CERITA DENGAN AI: konsep dulu, lalu per adegan, disetujui user satu-satu ──
  function pilihan(){S.pilih=(S.pilih||[]).filter(function(id){return cari(S.pemain,id);});return S.pilih;}
  function sisiZigzag(d){var kanan=false;return d.map(function(x,i){if(i&&x.siapa!==d[i-1].siapa)kanan=!kanan;return kanan;});}
  function htmlGelembung(d){
    var s=sisiZigzag(d);
    return d.map(function(x,i){return '<div class="pb-fp-gl'+(s[i]?' kanan':'')+'" style="--pcr:'+warna(x.siapa)+'">'+htmlAvatar(x.siapa,'kecil')
      +'<div><b>'+esc(hurufBesar(nama(x.siapa)))+'</b><p>'+esc(x.teks)+'</p></div></div>';}).join('');
  }
  function htmlPesan(m){
    if(m.u)return '<div class="pb-fp-psn saya">'+esc(m.u)+'</div>';
    var k=m.k;
    return (k?'<div class="pb-fp-psn"><b>'+esc(k.judul)+'</b><br>'+esc(k.premis)+'<br><i>Makna: '+esc(k.pesan)+'</i><ol>'+k.adegan.map(function(a){return '<li>'+esc(a)+'</li>';}).join('')+'</ol></div>':'')
      +(m.d?'<div class="pb-fp-adg"><b>Adegan '+m.no+'</b><small>'+esc(m.latar)+'</small>'+htmlGelembung(m.d.filter(function(x){return cari(S.pemain,x.siapa);}))+'</div>':'')
      +'<div class="pb-fp-psn">'+esc(m.a)+'</div>';
  }
  function htmlDiskusi(){
    var k=S.dk, mati=SIBUK?' disabled':'', selesai=k.jadi.length>=k.jml, siap=k.draf&&!SIBUK;
    if(k.draf&&!Array.isArray(k.draf)){k.draf=null;k.saran=[];siap=false;} // sisa diskusi versi lama (konsep)
    k.oke=true;
    return '<div class="pb-fp-kartu pb-fp-dk"><div class="pb-fp-dk-kop"><b>Diskusi cerita</b><span>'+(k.tanya?k.jml+' adegan':'Adegan '+Math.min(k.jml,k.jadi.length+1)+' dari '+k.jml)+'</span></div>'
      +k.log.map(htmlPesan).join('')
      +(SIBUK?'<div class="pb-fp-psn">'+IKON.putar+' AI sedang menulis...</div>':'')
      +(galatAI||(!SIBUK&&!k.draf&&!selesai&&!k.tanya)?'<div class="pb-fp-err" role="alert">'+esc(galatAI)+'</div><button type="button" class="pb-fp-btn" data-aksi="dk-coba">Coba lagi</button>':'')
      +(selesai?'<button type="button" class="pb-fp-emas" data-aksi="dk-pakai">Pakai cerita ini</button>'
      :(siap?'<button type="button" class="pb-fp-emas" data-aksi="dk-setuju">'+(k.jadi.length+1<k.jml?'Sudah pas, lanjut adegan '+(k.jadi.length+2):'Sudah pas, selesaikan cerita')+'</button>'
        +'<div class="pb-fp-saran">'+k.saran.map(function(t,i){return '<button type="button" data-aksi="dk-saran" data-i="'+i+'">'+esc(t)+'</button>';}).join('')+'</div>':'')
        +'<textarea class="pb-fp-in" data-dk rows="2" placeholder="'+(k.tanya?'Ceritakan idemu':'Atau tulis usulanmu sendiri')+'" aria-label="Usulanmu">'+esc(k.tulis||'')+'</textarea>'
        +'<button type="button" class="pb-fp-btn" data-aksi="dk-kirim"'+mati+'>'+(k.tanya?'Kirim':'Kirim usulan')+'</button>'
        +(k.tanya?'<button type="button" class="pb-fp-btn" data-aksi="dk-bebas">Terserah AI</button>':''))
      +'<button type="button" class="pb-fp-tambah" data-aksi="dk-batal"'+mati+'>Akhiri diskusi</button></div>';
  }
  function geserDiskusi(){var e=halaman.querySelectorAll('.pb-fp-dk>.pb-fp-adg,.pb-fp-dk>.pb-fp-psn');if(e.length)geserKe(e[e.length-(e.length>1?2:1)]);}
  function mulaiDiskusi(){
    if(SIBUK||sibukRevisi!==null||sibukBaris!==null)return;
    var cast=pilihan();
    galatAI=!cast.length?'Pilih dulu pemain yang masuk cerita.':(cast.some(function(id){return !cari(S.pemain,id).nama.trim();})?'Isi nama pemain yang dipilih dulu.':'');
    if(galatAI){if(cast.length)pemainBuka=true;gambar();return;}
    var lanjut=bisaLanjutCerita();
    S.dk={cast:cast.slice(),arah:String(S.arah||'').trim(),jml:S.jmlAdegan||3,sambung:S.akhir==='sambung',lanjut:lanjut,sebelum:lanjut?teksAdegan():'',oke:true,kerangka:null,jadi:[],draf:null,saran:[],log:[],minta:''};
    if(S.dk.arah){mintaDiskusi();return;}
    S.dk.tanya=true;galatAI='';
    S.dk.log.push({a:lanjut?'Lanjutannya mau dibawa ke mana?':'Mau cerita tentang apa?'});
    simpan();gambar();geserDiskusi();
  }
  async function mintaDiskusi(){
    if(SIBUK)return;
    var k=S.dk, sesi=S, no=k.jadi.length+1;
    var ada=k.cast.filter(function(id){return cari(S.pemain,id);});
    if(!ada.length){galatAI='Semua pemain cerita sudah dihapus. Akhiri diskusi lalu mulai lagi.';gambar();return;}
    k.cast=ada;
    var tulis=function(a){return a.filter(function(x){return cari(S.pemain,x.siapa);}).map(function(x){return nama(x.siapa)+': '+x.teks;}).join('\n');};
    var sistem='Kamu penulis skenario film pendek berbahasa Indonesia sehari-hari, sedang berdiskusi santai dengan pembuat film. Ceritanya harus seperti film sungguhan: tokoh punya keinginan, ada konflik yang meningkat, titik balik, dan penutup yang bermakna; tiap adegan punya sebab-akibat dengan adegan lain. '
      +'Balas HANYA satu objek JSON. "balasan" = 1-2 kalimat menanggapi user lalu menanyakan apakah sudah sesuai. "saran" = tepat 3 usulan perubahan yang berbeda, masing-masing maksimal 10 kata. '
      +'Film ini '+k.jml+' adegan. Langsung tulis dialog, HANYA adegan '+no+': {"balasan":"","latar":"tempat dan kejadian, 1 kalimat","dialog":[{"siapa":"nama","teks":""}],"saran":[]}. 2 sampai '+BARIS_ADEGAN+' baris. '+ATURAN_UCAPAN
      +(k.sambung?'Adegan terakhir menggantung (bersambung). ':'Adegan terakhir menuntaskan cerita. ')+'Pakai hanya nama pemain yang diberikan, dan semuanya harus tampil di cerita (tidak harus di tiap adegan). "saran" wajib berisi 3 butir.';
    var isi='Pemain:\n'+k.cast.map(function(id){var p=cari(S.pemain,id);return p?'- '+p.nama.trim()+(deskripsi(p)?': '+deskripsi(p):'')+(suaraPemain(p)?' (suara: '+suaraPemain(p)+')':''):'';}).join('\n')
      +'\nArah cerita dari user: '+(k.arah||'bebas, usulkan yang menarik')+(k.sebelum?'\nCerita sebelumnya (lanjutkan):\n'+k.sebelum:'')
      +(k.kerangka?'\nKonsep: '+JSON.stringify(k.kerangka):'')
      +k.jadi.map(function(a,i){return '\nAdegan '+(i+1)+' (sudah disetujui):\n'+tulis(a);}).join('')
      +(k.oke&&k.draf?'\nDraf adegan '+no+' sekarang:\n'+tulis(k.draf):'')
      +(k.log.some(function(m){return m.u&&m.u!=='Sudah sesuai.'&&m.u!=='Terserah AI.';})?'\nUsulan user sebelumnya (tetap dihormati): '+k.log.filter(function(m){return m.u&&m.u!=='Sudah sesuai.'&&m.u!=='Terserah AI.';}).map(function(m){return m.u;}).join(' | '):'')
      +(k.minta?'\nUsulan user sekarang, wajib diikuti: '+k.minta:'');
    SIBUK=true;galatAI='';gambar();geserDiskusi();
    try{
      var out=null, ulang='';
      for(var c=0;c<3&&!out;c++){
        var r=await panggilAI([{text:isi+ulang}],sistem,4096,60000);
        if(!r||!r.resp||!r.resp.ok)throw new Error('AI gagal ('+((r&&r.resp&&r.resp.status)||'jaringan')+'), coba lagi.');
        var j=null;try{j=JSON.parse(JSON.parse(r.rawText).candidates[0].content.parts[0].text.match(/\{[\s\S]*\}/)[0]);}catch(e){}
        ulang='\n\nPENTING: ikuti format JSON, pakai nama pemain terpilih, total ucapan maksimal '+MAKS_KATA+' kata.';
        if(!j)continue;
        if((!Array.isArray(j.saran)||j.saran.length<3)&&c<2)continue;
        var d=(Array.isArray(j.dialog)?j.dialog:[]).filter(function(o){return o&&String(o.teks||'').trim();}).map(function(o){
          var x=String(o.siapa||'').trim().toLowerCase();
          return {siapa:k.cast.filter(function(id){return nama(id).toLowerCase()===x;})[0],teks:String(o.teks).trim()};});
        if(d.length&&d.length<=BARIS_ADEGAN&&d.every(function(o){return o.siapa;})&&hitungBaris(d)<=MAKS_KATA){j.dialog=d;out=j;}
      }
      if(!out)throw new Error('Jawaban AI belum pas, coba lagi.');
      if(S!==sesi||S.dk!==k)return;
      k.saran=(Array.isArray(out.saran)?out.saran:[]).slice(0,3).map(String);
      var m={a:String(out.balasan||'Sudah sesuai?')};
      k.draf=out.dialog;m.d=out.dialog;m.no=no;m.latar=String(out.latar||'');
      k.log.push(m);k.minta='';
    }catch(e){galatAI=(e&&e.message)||'AI gagal, coba lagi.';}
    finally{SIBUK=false;simpan();if(terbuka()){gambar();geserDiskusi();}}
  }
  function pakaiCerita(){
    var k=S.dk, sambung=k.sambung, sebelumC=fotoCerita();
    var daftar=k.jadi.map(function(a){return a.filter(function(o){return cari(S.pemain,o.siapa);}).map(function(o){return {id:idBaru(),siapa:o.siapa,teks:o.teks};});}).filter(function(b){return b.length;});
    if(!daftar.length){galatAI='Pemain cerita sudah dihapus, mulai diskusi lagi.';delete S.dk;simpan();gambar();return;}
    var kartu=function(b,i){var akhir=i===daftar.length-1;return {id:idBaru(),tutup:!sambung&&akhir,sambung:sambung&&akhir,baris:b};};
    if(k.lanjut){
      S.tutup1=S.sambung1=false;S.lanjut=adeganIsi();S.lanjut.forEach(function(a){a.tutup=a.sambung=false;});
      var baru=daftar.map(kartu);S.lanjut=S.lanjut.concat(baru);S.buka=baru[0].id;
    }else{
      S.dialog=daftar[0];S.tutup1=!sambung&&daftar.length===1;S.sambung1=sambung&&daftar.length===1;
      S.lanjut=daftar.map(kartu).slice(1);S.jadi=false;tabAdegan={};S.rwAdegan={};S.buka=0;
    }
    catatRwUmum(rwCerita(true),sebelumC,ceritaIsi(sebelumC),fotoCerita());
    delete S.dk;S.arah='';aiBuka=false;simpan();gambar();
    var el=cariEl('[data-adegan="'+S.buka+'"]');if(el)geserKe(el);
    if(typeof showToast==='function')showToast('Cerita dipakai.');
  }
  function klikDiskusi(t){
    var a=t.getAttribute('data-aksi')||'', k=S.dk;
    if(a==='cast'){var id=+t.getAttribute('data-i'),c=pilihan(),i=c.indexOf(id);if(i<0)c.push(id);else c.splice(i,1);galatAI='';simpan();gambar();return true;}
    if(a==='ai-buka'&&S.dk){geserDiskusi();return true;}
    if(a==='dk-mulai'){mulaiDiskusi();return true;}
    if(a.indexOf('dk-')!==0)return false;
    if(!k||SIBUK)return true;
    if(a==='dk-batal'){tanya('Akhiri diskusi? Cerita yang belum dipakai akan hilang.','Ya, akhiri',function(){delete S.dk;galatAI='';simpan();gambar();});}
    else if(a==='dk-coba'){mintaDiskusi();}
    else if(a==='dk-bebas'&&k.tanya){k.tanya=false;k.log.push({u:'Terserah AI.'});k.tulis='';mintaDiskusi();}
    else if(a==='dk-pakai'){
      if(sibukRevisi!==null||sibukBaris!==null)return true;
      if(!k.lanjut&&S.dialog.concat(semuaLanjut()).some(function(d){return d.teks.trim();}))tanya('Dialog yang sudah ada akan diganti cerita ini.','Ya, pakai',pakaiCerita);else pakaiCerita();
    }else if(a==='dk-setuju'&&k.draf){
      k.log.push({u:'Sudah sesuai.'});
      if(k.oke)k.jadi.push(k.draf);else k.oke=true;
      k.draf=null;k.saran=[];k.minta='';galatAI='';
      if(k.jadi.length<k.jml)mintaDiskusi();else{simpan();gambar();geserDiskusi();}
    }else if(a==='dk-saran'||a==='dk-kirim'){
      var teks=a==='dk-saran'?k.saran[+t.getAttribute('data-i')]:String((cariEl('[data-dk]')||{}).value||'').trim();
      if(teks){k.log.push({u:teks});if(k.tanya){k.tanya=false;k.arah=teks;}else k.minta=teks;k.tulis='';mintaDiskusi();}
    }
    return true;
  }

  function htmlIsi(){
    return htmlAtas('Bikin Film Pendek','Kembali',true)
      +htmlBagianPemain()
      +'<div class="pb-fp-label">Lokasi</div>'+htmlLokasi()
      +'<div class="pb-fp-label">Dialog</div>'
      +htmlAdegan(1,S.dialog,'',null)
      +S.lanjut.map(function(a,i){return htmlAdegan(i+2,a.baris,'l-',a);}).join('')
      +htmlAksiBawah(true)
      +'<div class="pb-fp-bar"><div class="pb-fp-err" data-err role="alert"></div>'
      +'<button type="button" class="pb-fp-emas" data-aksi="buat">Buat prompt</button></div>';
  }

  // ── tampilan: hasil ─────────────────────────────────────────────
  function slot(n,url,ikon,label){
    return '<div class="pb-fp-slot"><div class="pb-fp-slot-gb">'+(url?'<img src="'+esc(url)+'" alt="">':ikon)+'<i>'+n+'</i></div><span>'+esc(label)+'</span></div>';
  }
  var TOMBOL_FLOW='<a class="pb-fp-btn pb-fp-flow" href="https://flow.google.com" target="_blank" rel="noopener"><span>Google Flow</span>'+IKON.luar+'</a>';
  // DIALOG DI ATAS PROMPT (permintaan user, 20 Des 2026): di tiap kartu hasil (storyboard maupun video), tepat di atas kotak prompt,
  // tampil dialog adegan itu dalam SATU kolom (tidak dipisah kotak per pemain): hanya nama pemain + ucapannya, TANPA detik dan tanpa kata "ke". Diambil dari dialog adegan (bukan dari
  // prompt yang diedit lewat pensil). Kotak prompt sendiri tertutup secara bawaan; dibuka dengan panah ke kanan (promptBuka).
  function htmlDialogHasil(daftar){
    if(!daftar||!daftar.length)return '';
    var sisi=sisiZigzag(daftar);
    return '<div class="pb-fp-dlg">'+daftar.map(function(d,i){
      return '<div class="pb-fp-dlg-b'+(sisi[i]?' kanan':'')+'" style="--pcr:'+warna(d.siapa)+'">'+htmlAvatar(d.siapa,'kecil')
        +'<div class="pb-fp-dlg-t"><b>'+esc(hurufBesar(nama(d.siapa)))+'</b><span>'+esc(d.teks.trim())+'</span></div></div>';
    }).join('')+'</div>';
  }
  function langkah(o){
    var lencana=o.lencana?'<span class="pb-fp-lencana">'+o.lencana+'</span>':'';
    var buka=!!promptBuka[o.idx], tunggu=sibukAlur&&!alurUntuk(o.idx);
    return '<section class="pb-fp-langkah" data-langkah="'+o.no+'"><div class="pb-fp-lk-atas">'
      +'<span class="pb-fp-no">'+o.no+'</span><span class="pb-fp-lk-judul">'+o.judul+'</span>'+lencana
      +'<span class="pb-fp-lk-ket">8 detik</span></div>'
      +'<div class="pb-fp-up-label">Upload foto</div><div class="pb-fp-up">'+o.slots+'</div>'
      +htmlDialogHasil(o.dlg)
      +((edit&&edit.idx===o.idx)?htmlEditor(o.idx)
        :tunggu?'<div class="pb-fp-aksi"><button type="button" class="pb-fp-emas" disabled><span>AI menulis alur...</span></button></div>'
        :'<div class="pb-fp-pre-bungkus'+(buka?' buka':'')+'" data-pre="'+o.idx+'">'
        +'<button type="button" class="pb-fp-lihat" data-lihat="'+o.idx+'" aria-expanded="'+(buka?'true':'false')+'"><span>Prompt</span>'+IKON.maju+'</button>'
        +'<div class="pb-fp-pre-isi"><pre>'+esc(prompts[o.idx])+'</pre></div></div>'
        +'<div class="pb-fp-aksi"><button type="button" class="pb-fp-emas" data-salin="'+o.idx+'">'+IKON.salin+'<span>Salin prompt</span></button>'+TOMBOL_FLOW+tombolPensil(o.idx)+'</div>')
      +'</section>';
  }
  function htmlHasil(){
    // kotak "Upload foto" harus cocok dengan prompt: 1 = lokasi, 2 dst = pemain yang bicara di adegan itu
    var h=htmlAtas('Prompt siap','Ubah isian',false), lanjut=adeganIsi();
    var perlu=semuaAdegan().some(function(_,i){return !alurUntuk(i);});
    if(perlu&&!sibukAlur)h+='<div class="pb-fp-err" role="alert">'+esc(galatAlur||'Alur cerita belum dibuat.')+'</div>'
      +'<div class="pb-fp-aksi"><button type="button" class="pb-fp-emas" data-aksi="alur">Buat alur cerita</button></div>';
    semuaAdegan().forEach(function(b,i){
      h+=langkah({no:i+1,idx:i,judul:'Adegan '+(i+1),lencana:i?lencanaAkhir(lanjut[i-1]):'',dlg:b,
        slots:slot(1,fotoLokasi,IKON.pin,'Lokasi')+pemainDipakai(b).map(function(p,n){return slot(n+2,foto[p.id],IKON.orang,nama(p.id));}).join('')});
    });
    return h+htmlAksiBawah(false);
  }

  // ── hitungan kata dan pemeriksaan ───────────────────────────────
  // Tiap adegan: hitungan kata + bar + pratinjau di kepala kartu (tetap terlihat waktu adegan tertutup) dan penanda baris yang melewati
  // batas MAKS_KATA. Kata TIDAK lagi ditampilkan satu per satu bernomor (permintaan user, 21 Des 2026).
  // PROMPT DI ISIAN: teks prompt tidak ditampilkan, hanya tombol salin; dirakit saat diketuk supaya selalu sesuai isian
  function dialogAdegan(k){var a=k?cari(S.lanjut,k):null;return terisi(k?(a?a.baris:[]):S.dialog);}
  function htmlSalinPrompt(k){
    var d=dialogAdegan(k), l=pemainDipakai(d), n=l.map(function(p){return nama(p.id);});
    return '<div class="pb-fp-pr-b"><div><b>Video</b><small>Foto: '+esc(['lokasi'].concat(n).map(function(x,i){return (i+1)+' '+x;}).join(', '))+'</small></div>'
      +'<button type="button" class="pb-fp-btn pb-fp-ikon" data-pr-salin="'+k+':video" aria-label="Salin prompt Video">'+IKON.salin+'</button></div>';
  }
  function segarPrompt(){
    [].forEach.call(halaman.querySelectorAll('[data-pr]'),function(box){
      var k=+box.getAttribute('data-pr'), ada=!!dialogAdegan(k).length, buka=ada&&promptPanel===k;
      var b=cariEl('[data-pr-buka="'+k+'"]');
      if(b){b.hidden=!ada;b.classList.toggle('on',buka);b.setAttribute('aria-expanded',buka?'true':'false');}
      box.hidden=!buka;box.innerHTML=buka?htmlSalinPrompt(k):'';
    });
  }
  function salinDariIsian(k,tombol){
    var d=dialogAdegan(k);if(!d.length)return;
    var kosongNama=pemainDipakai(d).some(function(p){return !p.nama.trim();}), n=hitungBaris(d);
    var pesan=kosongNama?'Isi nama pemain dulu.':(n>MAKS_KATA?'Dialog '+n+' kata. Maksimal '+MAKS_KATA+' kata.':'');
    if(pesan){if(typeof showToast==='function')showToast(pesan,'error');return;}
    var idx=k?adeganIsi().indexOf(cari(S.lanjut,k))+1:0;
    if(!barisTerisi().length||!alurUntuk(idx)){if(typeof showToast==='function')showToast('Tekan "Buat prompt" dulu supaya alur ceritanya dibuat.','error');return;}
    var teks=promptVideo(idx);
    var u=ubahan[idx];
    prompts[idx]=(u&&u.dasar===teks)?u.teks:teks; // editan pensil tetap dipakai
    salin(idx,tombol);
  }
  function hitung(){
    segarPrompt();
    var bar=cariEl('.pb-fp-bar');if(!bar)return;
    var semua=[{id:0,baris:S.dialog,no:1}].concat(S.lanjut.map(function(a,i){return {id:a.id,baris:a.baris,no:i+2};}));
    var lewat=null;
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
      if(over&&!lewat)lewat={no:ad.no,lebih:n-MAKS_KATA};
    });
    bar.classList.toggle('lewat',!!lewat);
    var tb=bar.querySelector('[data-aksi="buat"]');
    if(tb)tb.textContent=lewat?((S.lanjut.length?'Adegan '+lewat.no+' kelebihan ':'Kelebihan ')+lewat.lebih+' kata'):'Buat prompt';
    var er=cariEl('[data-err]');if(er)er.textContent='';
  }
  // baris tempat batas 24 kata terlewati
  function selLewat(daftar,aw){
    var n=0;
    for(var i=0;i<daftar.length;i++){n+=kata(daftar[i].teks).length;if(n>MAKS_KATA)return '[data-'+aw+'teks="'+daftar[i].id+'"]';}
    return '[data-'+aw+'teks="'+daftar[0].id+'"]';
  }
  // masalah pertama yang menghalangi "Buat prompt": pesan + kolom yang perlu diperbaiki
  function masalah(){
    var i,m,bt=barisTerisi();
    for(i=0;i<S.pemain.length;i++)if(!S.pemain[i].nama.trim())return {pesan:'Isi nama pemain '+(i+1)+' dulu.',sel:'[data-nama="'+S.pemain[i].id+'"]'};
    if(!bt.length)return {pesan:'Isi minimal 1 baris dialog.',sel:'[data-teks="'+S.dialog[0].id+'"]'};
    if(bt.length>MAKS_KATA)return {pesan:'Dialog '+bt.length+' baris. Maksimal '+MAKS_KATA+' baris.',sel:'[data-teks="'+bt[MAKS_KATA].id+'"]'};
    var n=jumlahKata();
    if(n>MAKS_KATA)return {pesan:'Dialog '+n+' kata. Maksimal '+MAKS_KATA+' kata untuk 8 detik.',sel:selLewat(S.dialog,'')};
    var ad=adeganIsi();
    for(i=0;i<ad.length;i++){
      m=hitungBaris(ad[i].baris);
      if(m>MAKS_KATA)return {pesan:'Dialog adegan '+(S.lanjut.indexOf(ad[i])+2)+' '+m+' kata. Maksimal '+MAKS_KATA+' kata.',sel:selLewat(ad[i].baris,'l-')};
    }
    return null;
  }
  function kurang(){var m=masalah();return m?m.pesan:'';}
  function gambar(){
    if(S.buka!=null&&S.buka!==0&&!cari(S.lanjut,S.buka))S.buka=0; // adegan yang terbuka harus masih ada
    pilihBuka=null; // daftar pembicara hanya ada selama dibuka, tidak ikut digambar ulang
    aiBarisBuka=null; // menu AI baris juga
    if(S.tahap==='hasil'&&kurang()){S.tahap='isi';S.jadi=false;}
    if(S.tahap!=='hasil')edit=null; // editor prompt hanya ada di halaman hasil
    if(S.tahap==='hasil'){
      prompts=semuaAdegan().map(function(_,i){return promptVideo(i);});
      terapkanUbahan();
      halaman.innerHTML=htmlHasil();
    }else{
      halaman.innerHTML=htmlIsi();
      hitung();
    }
    autoTinggiSemua();
  }

  // ── tombol Kembali HP/browser ───────────────────────────────────
  // Buka halaman = 1 entri riwayat, buka hasil = 1 entri lagi. ABAIKAN = popstate buatan kita sendiri.
  var LAPIS=0, ABAIKAN=0;
  function dorong(){try{history.pushState({pbFp:1},'');LAPIS++;}catch(e){}}
  function lepas(n){if(n<1)return;ABAIKAN++;try{history.go(-n);}catch(e){ABAIKAN--;}}
  function terbuka(){var h=document.getElementById('panduan');return !!(h&&h.classList.contains('pb-fp-on'));}
  function mundur(){ // satu tingkat: hasil -> isian -> tab Panduan
    if(S.tahap==='hasil'){S.tahap='isi';simpan();gambar();keAtas();}
    else{document.getElementById('panduan').classList.remove('pb-fp-on');keAtas();}
  }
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
    S=muat();pasangFotoTersimpan();ubahan=muatUbahan();sibukPemain={};revisiBuka=null;revisiTeks={};sibukRevisi=null;menuBuka=false;gkBuka=false;gkKetik='';gkPesan='';aiBuka=false;pemainBuka=false;pilihBuka=null;aiBarisBuka=null;sibukBaris=null;promptBuka={};tabAdegan={};galatAI='';edit=null;gambar();
    tab.classList.add('pb-fp-on');
    autoTinggiSemua(); // baru bisa diukur setelah halaman tampil
    LAPIS=0;dorong();
    if(S.tahap==='hasil')dorong();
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
    if(t.hasAttribute('data-dk')&&S.dk){S.dk.tulis=t.value;simpan();autoTinggi(t);}
    else if(t.hasAttribute('data-arah')){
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
      revisiTeks[t.getAttribute('data-rev')]=t.value;autoTinggi(t);
      er=cariEl('[data-err-rev="'+t.getAttribute('data-rev')+'"]');if(er)er.textContent='';
    }else if(t.hasAttribute('data-edit-ta')&&edit){
      edit.teks=t.value;autoTinggi(t);
      if(edit.galat)galatEdit('');
    }
  }
  function pasangFoto(input,url){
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
        var pl=kecilkanFoto(berkas).then(function(d){if(fotoLokasi===url)fotoLokasiData=d||'';},function(){})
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
      ['aleena','umur 25 tahun, memiliki sikap yang blak-blakan dan keras kepala, selalu bertindak semaunya. kepribadiannya adalah seorang yang sangat nyebelin.','perempuan dewasa, nada ketus dan tegas'],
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
    galatAI='';sibukPemain={};revisiBuka=null;revisiTeks={};sibukRevisi=null;menuBuka=false;gkBuka=false;gkKetik='';gkPesan='';aiBuka=false;pemainBuka=false;pilihBuka=null;aiBarisBuka=null;sibukBaris=null;promptBuka={};tabAdegan={};edit=null;ubahan={};simpanUbahan();
    if(jenis==='contoh')isiContoh();else{S=kosong();pasangFotoTersimpan();}
    delete S.dk;S.pilih=[]; // diskusi lama memakai pemain lama, jadi ikut dibersihkan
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
    S.lanjut=c.l.map(function(a){return {id:idBaru(),tutup:!!a.t,sambung:!!a.s,baris:terapBaris(a.b)};});
    S.rwAdegan={};S.jadi=false;tabAdegan={};revisiBuka=null;revisiTeks={};S.buka=0;simpan();
  }
  function geserAdegan(k,arah){
    var ad=k?cari(S.lanjut,k):null, daftar=k?(ad&&ad.baris):S.dialog;
    if(!daftar)return;
    var r=rwAdegan(k,true), cur=salinBaris(daftar);
    var n=pindahRw(r,barisIsi(cur)?cur:null,samaObj,arah);
    if(n<0){simpan();segarkanNav('a:'+k,r);return;}
    var baru=terapBaris(r.l[n]);
    if(k){ad.baris=baru;simpan();}else{S.dialog=baru;ubah();}
    gambar();
  }
  function geserCerita(arah){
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
      var sistem='Kamu penulis deskripsi karakter untuk film pendek berbahasa Indonesia sehari-hari. '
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
        if(!r||!r.resp||!r.resp.ok)throw new Error('AI gagal ('+((r&&r.resp&&r.resp.status)||'jaringan')+'), coba lagi.');
        try{
          var t=JSON.parse(r.rawText).candidates[0].content.parts[0].text, m=t.match(/\{[\s\S]*\}/);
          hasil=String(JSON.parse(m[0]).deskripsi||'');
        }catch(e){hasil='';}
        hasil=hasil.replace(/\s+/g,' ').trim().replace(/^["\u201C\u201D']+|["\u201C\u201D']+$/g,'').replace(/^deskripsi\s*:\s*/i,'').slice(0,600).trim();
      }
      if(!hasil)throw new Error('Jawaban AI tidak terbaca, coba lagi.');
      // 4) pasang ke kolom Deskripsi (user masih bisa mengubahnya)
      if(S!==sesi||S.tahap!=='isi'||!cari(S.pemain,id))return;
      catatRw(p,'d',deskripsi(p),hasil);
      p.deskripsi=hasil;ubah();
      segarkanRw(p,'d');
      var ta=terbuka()&&halaman&&cariEl('[data-desk="'+id+'"]');
      if(ta){ta.value=hasil;autoTinggi(ta);}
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
        +'Tulis SATU deskripsi suara untuk pemain bernama '+nm+': jenis kelamin dan perkiraan usia suaranya, nada, dan cara bicaranya (misalnya cepat, pelan, ketus, lembut, cempreng, berat). '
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
        if(!r||!r.resp||!r.resp.ok)throw new Error('AI gagal ('+((r&&r.resp&&r.resp.status)||'jaringan')+'), coba lagi.');
        try{
          var t=JSON.parse(r.rawText).candidates[0].content.parts[0].text, m=t.match(/\{[\s\S]*\}/);
          hasil=String(JSON.parse(m[0]).suara||'');
        }catch(e){hasil='';}
        hasil=hasil.replace(/\s+/g,' ').trim().replace(/^["\u201C\u201D']+|["\u201C\u201D']+$/g,'').replace(/^suara\s*:\s*/i,'').slice(0,MAKS_SUARA).trim();
      }
      if(!hasil)throw new Error('Jawaban AI tidak terbaca, coba lagi.');
      if(S!==sesi||S.tahap!=='isi'||!cari(S.pemain,id))return;
      catatRw(p,'s',suaraPemain(p),hasil);
      p.suara=hasil;simpan(); // suara tidak mengubah storyboard
      segarkanRw(p,'s');
      var kol=terbuka()&&halaman&&cariEl('[data-suara="'+id+'"]');
      if(kol)kol.value=hasil;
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
      tombol.classList.add('ok');tombol.innerHTML=IKON.centang+(tombol.hasAttribute('data-pr-salin')?'':'<span>Tersalin</span>');
      if(tombol.hasAttribute('data-pr-salin')&&typeof showToast==='function')showToast('Prompt tersalin.');
      clearTimeout(tombol._t);
      tombol._t=setTimeout(function(){tombol.classList.remove('ok');tombol.innerHTML=tombol.getAttribute('data-asli');},1800);
    }
    function gagal(){
      promptBuka[idx]=true; // dibuka penuh supaya bisa ditahan dan disalin manual
      var b=halaman.querySelector('[data-pre="'+idx+'"]');
      if(b){b.classList.add('buka');var lb=b.querySelector('.pb-fp-lihat');if(lb)lb.setAttribute('aria-expanded','true');}
      if(typeof showToast==='function')showToast(b?'Tidak bisa menyalin. Tahan tulisan prompt lalu salin.':'Tidak bisa menyalin. Salin lewat tombol Buat prompt.','error');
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
  function terapkanUbahan(){
    dasar=prompts.slice();
    var berubah=false;
    Object.keys(ubahan).forEach(function(k){
      var u=ubahan[k], i=+k;
      if(u&&typeof u.teks==='string'&&u.dasar===dasar[i]&&u.teks!==dasar[i])prompts[i]=u.teks;
      else{delete ubahan[k];berubah=true;}
    });
    if(berubah)simpanUbahan();
  }
  function tombolPensil(idx){
    var ada=!!ubahan[idx];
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
    if(ta){autoTinggi(ta);geserKe(ta.closest('.pb-fp-langkah'));}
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
    if(t===dasar[idx])delete ubahan[idx];else ubahan[idx]={dasar:dasar[idx],teks:t};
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
    var t=e.target.closest('button');if(!t||!halaman.contains(t))return;
    var a=t.getAttribute('data-aksi'),id;
    if(klikDiskusi(t))return;
    if(t.hasAttribute('data-pr-buka')){var pk=+t.getAttribute('data-pr-buka');promptPanel=promptPanel===pk?null:pk;segarPrompt();return;}
    if(t.hasAttribute('data-pr-salin')){var ps=t.getAttribute('data-pr-salin').split(':');salinDariIsian(+ps[0],t);return;}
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
        if(revisiBuka===id)revisiBuka=null;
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
      pemainBuka=!pemainBuka;gambar();
    }else if(a==='pemain-simpan'){
      simpanPemain();
    }else if(a==='tambah-pemain'){
      if(S.pemain.length>=MAKS_PEMAIN)return;
      var pm={id:idBaru(),nama:''};S.pemain.push(pm);ubah();gambar();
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
    }else if(a==='revisi-buka'){
      var kr=+t.getAttribute('data-rev-k');
      revisiBuka=revisiBuka===kr?null:kr;gambar();
      if(revisiBuka!==null){var tr=cariEl('[data-rev="'+kr+'"]');if(tr)tr.focus();}
    }else if(a==='revisi-jalan'){
      revisiAdegan(+t.getAttribute('data-rev-k'));
    }else if(a==='buat'){
      if(sibukRevisi!==null||sibukBaris!==null){cariEl('[data-err]').textContent='Tunggu AI selesai dulu.';return;} // revisi adegan / AI baris belum selesai
      if(Object.keys(sibukPemain).length){cariEl('[data-err]').textContent='Tunggu AI selesai dulu.';return;} // deskripsi pemain dari AI belum masuk
      var m=masalah();
      if(m){
        if(!pemainBuka&&m.sel.indexOf('[data-nama=')===0){pemainBuka=true;gambar();} // kolom nama tersembunyi: dibuka dulu
        cariEl('[data-err]').textContent=m.pesan;
        var el=cariEl(m.sel);
        if(el){
          var ka=el.closest('[data-adegan]');
          if(ka)bukaAdegan(+ka.getAttribute('data-adegan'),{paksa:true,tanpaFokus:true}); // adegan yang bermasalah dibuka, yang lain tertutup
          el.classList.add('salah');var br=el.closest('.pb-fp-dl');if(br)br.classList.add('salah');
          el.focus();
        }
        return;
      }
      if(sibukAlur){cariEl('[data-err]').textContent='Tunggu AI selesai dulu.';return;}
      if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
      S.tahap='hasil';galatAlur='';simpan();gambar();dorong();keAtas();
      var sesiBuat=S;Promise.all(fotoProses).then(function(){if(S===sesiBuat&&S.tahap==='hasil')buatAlur();});
    }else if(a==='alur'){
      buatAlur();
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
@@ .pb-fp-pr{display:grid;gap:8px;margin:8px 0;}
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
@@ .pb-fp-bar{position:sticky;bottom:max(0px,calc(var(--pb-dock-b,0px) - var(--space-7) - var(--safe-b) - 14px));z-index:20;margin-top:18px;padding:10px;background:var(--surface);border:1px solid var(--border-hi);border-radius:20px;box-shadow:0 -8px 24px rgba(0,0,0,.45);}
@@ .pb-fp-bar .pb-fp-err{margin-bottom:8px;}
@@ .pb-fp-bar.lewat .pb-fp-emas{background:rgba(248,113,113,.14);color:#FCA5A5;box-shadow:inset 0 0 0 1px rgba(248,113,113,.55);}
html.pb-kb-open @@ .pb-fp-bar{position:static;box-shadow:none;} /* saat mengetik, bar tidak menutupi kolom */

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
