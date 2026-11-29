# PETA FITUR — mau ubah apa → file mana

> **Untuk AI:** baca bagian 1–3 dulu. Jangan menebak file dari namanya, karena beberapa nama menyesatkan (lihat bagian 3). Kalau perubahan menyentuh fitur baru atau file baru, **perbarui peta ini** (bagian 7).
> **Untuk user:** cari fiturmu di bagian 1, lalu kirim file yang disebut. Kalau ragu, kirim file ini dan sebutkan fiturnya. Atau kirim seluruh repo (GitHub → Code → Download ZIP).

Terakhir diperbarui: 29 Nov 2026 · Jumlah file di `fitur/`: 68 (67 dimuat `index.html`, 1 tidak dimuat).

---

## 1. Mau ubah apa → kirim file mana

Satu fitur sering menyentuh beberapa file: logika di `fitur/`, tampilan (tombol, teks, susunan layar) di `index.html`, gaya (warna, ukuran) di `app.css`.

| Mau ubah | File utama | Cek juga |
|---|---|---|
| **Teks yang masuk ke prompt Video per kartu** (Hook / Cerita / CTA) | `video-revisi-skrip.js` (`_vbBuildFlowText`) | `video-edit-karakter.js` (teks pilihannya), `video-builder-inti.js` |
| **Tombol "Tulisan Estetik"** dan kalimatnya | `video-edit-karakter.js` (`VB_AESTHETIC_TEXT`, `VB_AESTHETIC_TEXT_SHORT`, `VB_AESTHETIC_ID`) | `video-revisi-skrip.js` (yang memilih kalimat per kartu) |
| **Tombol "Sound Effect" dan "Visual Emoticon"** di panel pensil (satu klik nyala/mati, sama seperti Tulisan Estetik) dan kalimatnya (ditempel di akhir prompt semua kartu) | `video-edit-karakter.js` (`VB_SFX_TEXT`, `VB_VISUAL_TEXT`, `vbCharToggleKey`, `VBC_TOGGLES`) | `video-revisi-skrip.js` (bagian akhir `_vbBuildFlowText`, yang menempelkan kalimatnya, dan kalimat larangan ikon di kartu CTA yang dilonggarkan untuk emoticon), `riwayat-tab.js` (`_scriptRe` mengenali awal kalimat `sound efek:` dan `visual :`) |
| **Pilihan kamera, hook, teks overlay Hook** | `video-builder-inti.js` (`VB_CAM_*`, `VB_HOOK_OVERLAY`) | `video-gerak-kamera-dan-visual-hook.js` (hanya tab) |
| **Wizard Prompt Video** (langkah, dialog, 2 suara, kecepatan bicara) | `video-builder-inti.js` (±240 KB) | `index.html` |
| **Fashion Editorial durasi 10 detik** (4 bingkai, 2 versi: Mirror Selfie `VB_FE10_*` dan Faceless `VB_FE10_FL_*`, ganti lewat `vbFe10PickVer`; Mirror Selfie 3 opsi per bingkai + Set 4 khusus Satu Set (opsi bertanda `so:1` tidak tampil di pilihan per bingkai), Faceless 1; tiap opsi punya `s` = id set, tombol kecil **Satu Set** di kanan atas baris versi mengisi 4 bingkai sekaligus lewat `vbFe10SetOpen`; nama opsi = `l` di `VB_FE10_SLOT` / `VB_FE10_FL_SLOT`) | `video-builder-inti.js` (`vbFe10*`) | `index.html` (`vb-fe10-*`, `vb-fe10-set-btn`), `app.css` (`.vb-fe-strip4`, `.vb-fe10-verrow`, `.vb-fe-rowtx`) |
| **Teks Hook Fashion Editorial** (tombol "Isi Teks Hook", tulisan estetik detik 1-3 di dalam tanda kutip; preset atau isi sendiri; berlaku di 8 detik dan 10 detik Mirror Selfie & Faceless, mati secara bawaan, ditempel paling akhir prompt) | `video-builder-inti.js` (`VB_FE_HOOK_LEAD`, `VB_FE_HOOK_PRESETS`, `vbFeHookSentence`, `vbFeHookOpen`) | `index.html` (`vb-fe-hook-btn`, `vb-fe10-hook-btn`), `app.css` (`.vb-fe-hookbtn`) |
| **Prompt sistem untuk AI penulis skrip** (mode 1 produk) | `video-prompt-sistem-dan-perbaikan-skrip.js` | `video-sapaan-dan-perapian-teks.js` |
| **Prompt sistem mode 2 suara** | `video-builder-inti.js` (`_vbBuildDuaSystemPrompt`) | — |
| **Contoh skrip referensi bawaan** | `video-contoh-skrip-referensi.js` (kecil, ±10 KB) | — |
| **Skrip referensi milik user** ("Simpan skrip") | `video-skrip-referensi-milik-user.js` | `index.html` bila tombol berubah |
| **Kurung `( )` di kolom skrip** (disembunyikan di kolom, tetap terbaca prompt) | `video-isian-kurung.js` | `video-sapaan-dan-perapian-teks.js` (hitungan kata), `video-builder-inti.js` (baris dialog mode 2 suara) |
| **Kurung `( )` di balasan AI** (baris CAMERA CUE) | `video-prompt-sistem-dan-perbaikan-skrip.js` (mode 1 produk + Bulk) | `video-builder-inti.js` (`_vbBuildDuaSystemPrompt`, mode 2 suara) |
| **Mode Bulk** (banyak produk) | `video-bulk-ai.js` + `video-bulk-hasil-akordeon.js` + `video-atur-mode-produk.js` | — |
| **Revisi skrip** Video | `video-revisi-skrip.js` | — |
| **Kirim ke AI, streaming, cadangan model** | `video-streaming-ai.js` | `ai-model-dan-koneksi.js` |
| **Layar tunggu saat Generate** | `generate-layar-tunggu.js` | `video-efek-ketik.js` |
| **Langkah/pilihan Prompt Foto AI** | `foto-wizard-langkah.js` + `foto-susun-prompt.js` | `index.html` bila ada chip/kartu baru |
| **Isi hasil prompt Foto (JSON)** | `foto-susun-prompt.js` | — |
| **Mode Faceless** (Foto Referensi cuma Outfit / Outfit + Lokasi): pilihan pose (kini cuma 2: Badan Miring 45° dan Pegang Ujung Outfit, teks pose pendek tanpa detail), framing (potongan rapat dari tulang selangka ke ujung abaya), aturan tanpa wajah | `foto-wizard-langkah.js` (`F_POSES_OUTFIT_ONLY`, `fIsOutfitOnly`, `fSyncPoseOutfitOnly`) + `foto-susun-prompt.js` (`_F_FACELESS_ANGLE_DESC`, `_fFacelessRuleText`) | `foto-pov-tangan-lewati-sudut-kamera.js` (kunci Sudut Kamera) |
| **Mode Template Pose** (Foto Referensi = Karakter Sheet + Outfit + Pose, boleh + Lokasi; tanpa Produk/Objek/Outfit Random: foto pose jadi templat dasar, hasil persis foto pose — sudut kamera, framing, pose, cahaya, mood, topi/kacamata di foto pose — dan HANYA wajah + outfit yang diganti; kalau ada foto Lokasi, tempat diganti dari foto itu dan di prompt entri foto lokasi cukup `"extract_only": "location"`, tanpa ignore/detail/face_rule; step Pose, Lokasi, Pencahayaan, Sudut Kamera, Mood & Tone otomatis dan langsung ke Generate) | `foto-pov-tangan-lewati-sudut-kamera.js` (`tplOn` = `fIsPoseTemplate`, `tplSet`, `tplFinish`, `tplRelease`) + `foto-susun-prompt.js` (`_fBuildPoseTemplateJSON`, `_F_TPL_LBL`, hook di `_fBuildPromptJSON`) | `foto-wizard-langkah.js` (`fOpenStepJump`: f5/f7/f9 disembunyikan dari daftar Lompat ke step) |
| **Mood & Tone ikut foto Lokasi** (ada foto Lokasi TAPI TIDAK ADA foto Pose, di semua mode selain impor: step Mood & Tone otomatis "Ikut foto lokasi (otomatis)" dan `mood_and_tone` prompt = "exactly the mood and tone of reference photo N: ..."; detail lain — sudut kamera, cahaya, dst. — tidak berubah) | `foto-pov-tangan-lewati-sudut-kamera.js` (`lokOn` = `fIsLokasiMood`, `lokSet`, `lokFinish`, `lokRelease`) + `foto-susun-prompt.js` (`_F_LOKMOOD_LBL`, override `effMood` di `_fBuildPromptJSON`) | `foto-wizard-langkah.js` (`fOpenStepJump`: f9 disembunyikan) |
| **Aturan Satu Orang** (hanya foto Karakter Sheet yang boleh jadi manusia di hasil: orang di foto Pose, orang yang memakai Outfit, dan siapa pun di foto Lokasi atau latarnya diabaikan total — wajah/rambut/kulit/bentuk tubuh tidak ditiru DAN orangnya tidak muncul; dari foto itu hanya pose / pakaian / tempat; berlaku di semua susunan prompt yang punya foto Karakter + foto lain, termasuk impor) | `foto-susun-prompt.js` (`_fSinglePersonRule`, `_fIdentityRuleText`, `_fIdentityIntro`, `_fApplyFaceRule`, template di `_fBuildPoseTemplateJSON`) | — |
| **Karakter Sheet** | `karakter-sheet.js` | — |
| **Tampilan Riwayat** | `riwayat-tab.js` | `riwayat-halaman-tersimpan.js` |
| **Harga, paket, kuota, pembayaran** | `akun-paket-kuota-bayar.js` | — |
| **Pilihan model AI** | `ai-model-dan-koneksi.js` | — |
| **Login** | `akun-login-firebase.js` atau `akun-login-google.js` | — |
| **Outfit Studio** | `outfit-studio.html` (±900 KB) | `outfit-studio-pembuka.js` |
| **Tombol di foto Album Outfit Studio** (Unduh, Panah & harga, Inspirasi, Ganti model) | `outfit-studio.html` (`album()` untuk tombol, `ACT2.pnh`, `ACT2.pinsp`, dan `ACT2.ptpl` untuk aksinya (`ptpl` memanggil `KL.templat` → `zload` di modul `KL`); item otomatis dari link koleksi: `inspCari`, `inspLink`, dan `inspItems` di modul `KL`) | — |
| **Album Outfit Studio tidak sinkron antar perangkat (Google Drive)** | `outfit-studio-album-drive.js` (Client ID kini dicari otomatis dari `akun-login-google.js`; kalau gagal, isi `CLIENT_ID_MANUAL` di baris atas) | `outfit-studio.html` (blok `v18.40`, pesan status), `akun-login-google.js` (sumber Client ID) |
| **Hapus latar foto model di Template teks** (hasil rusak / model ikut terpotong) | `outfit-studio.html` (modul `KL`: `zcutoutRun` = urutan mesin AI → potong warna → MediaPipe (`zcutout` hanya pembungkus layar tunggu), `zisnet`, `zkeep`, `zrefine`, `zbuild`, kuas `zedit`) | — |
| **Gaya tulisan estetik & default tersimpan di Template teks & ganti model** (pilihan font/warna/contoh teks; ukuran model, Rapatkan tepi, posisi model, dan centang Hapus latar diingat untuk pembukaan berikutnya) | `outfit-studio.html` (modul `KL`: `ZS`, `zsty`, `zfl`, `zsv`, `zpos`, `fillZ`, `drawZ`; kunci simpan `pb_kol_z_v1`) | — |
| **Loading / layar tunggu saat hapus latar model** (layar penuh yang mengunci semua klik; berlaku di Template teks & ganti model, dari Kolase maupun dari tombol "Ganti model" di Album) | `outfit-studio.html` (CSS `#zbz` di blok `<style>`; modul `KL`: `zbOn`, `zbOff`, `zbMsg`, `zbShow`, `zbEl`, `zbArm`, `zbForce`; dipakai oleh `zcutout`, `zload`, dan `ACT2.ptpl` lewat `KL.busyOn` / `KL.busyOff`) | — |
| **Tur panduan pertama kali** | `panduan-tur-pertama-kali.js` | — |
| **Warna, ukuran, gaya** | `app.css` | `index.html` |
| **Teks atau tombol di layar** | `index.html` | file fiturnya bila tombol harus melakukan hal baru |

## 2. Cari lewat nama fungsi atau konstanta

Sudah diperiksa lokasinya. Pakai ini kalau kamu tahu nama kodenya tapi tidak tahu filenya.

| Nama | Ada di |
|---|---|
| `_vbBuildFlowText` | `video-revisi-skrip.js` |
| `VB_AESTHETIC_TEXT`, `VB_AESTHETIC_TEXT_SHORT`, `VB_AESTHETIC_ID` | didefinisikan di `video-edit-karakter.js`, dipakai di `video-revisi-skrip.js`. Hook = panjang + ID, Cerita = pendek, CTA = pendek + ID |
| `VB_SFX_TEXT`, `VB_VISUAL_TEXT`, `vbCharToggleKey`, `VBC_TOGGLES` | didefinisikan di `video-edit-karakter.js`, ditempel di `video-revisi-skrip.js` (bagian paling akhir `_vbBuildFlowText`, setelah ambient dan kalimat POV Produk; semua kartu, kecuali mode 2 suara) |
| `_vbBuildDuaJson`, `_vbBuildDuaSystemPrompt`, `_vbOverlaySentence`, `_vbHookOverlayText` | `video-builder-inti.js` |
| `VB_CAM_MOVES`, `VB_CAM_HOOKS`, `VB_HOOK_OVERLAY`, `VB_REF_MODE_TEXT`, `vbCamConfirm` | `video-builder-inti.js` |
| `VB_FE10_SLOT`, `VB_FE10_FL_SLOT`, `VB_FE10_SIT_HEAD`, `vbFe10Head`, `vbFe10SetOpen`, `vbFe10PickSet`, `vbFe10SetIds`, `vbFe10BuildPrompt` | `video-builder-inti.js` |
| `VB_FE_HOOK`, `VB_FE_HOOK_LEAD`, `VB_FE_HOOK_PRESETS`, `vbFeHookSentence`, `vbFeHookSync`, `vbFeHookOpen`, `vbFeHookOwnSubmit` | `video-builder-inti.js` (blok sebelum `VB_FE_PROMPT_HEAD`; dipakai `vbFeBuildPrompt` dan `vbFe10BuildPrompt`) |
| `_vbBuildSingleModeSystemPrompt`, `_vbDeal`, `VB_SHORTFIX_SYSTEM` | `video-prompt-sistem-dan-perbaikan-skrip.js` |
| `_vbRefOpts`, `_vbPickReferenceOption`, `VB_REFERENCE_OPTIONS_16` | `video-contoh-skrip-referensi.js` |
| `pbUserRefOpts` | `video-skrip-referensi-milik-user.js` |
| `_vbCharVal`, `vbCharSet` | `video-edit-karakter.js` |
| `_vbGenerateWithFallback` | `video-streaming-ai.js` |
| `_vbCallBulkBatch`, `vbGenerateBulkAI` | `video-bulk-ai.js` (`vbGenerateBulkAI` juga ditimpa di `video-atur-mode-produk.js`) |
| `vbReset` | `video-mirror-selfie.js` |
| `vbResetNow` | asal `video-mirror-selfie.js`, **versi yang menang `video-atur-mode-produk.js`** (sebelumnya juga ditimpa `video-builder-alur-percabangan.js`) |
| `vbPickRefMode` | asal `video-builder-inti.js`, **versi yang menang `video-atur-mode-produk.js`** |
| `F_POSES_OUTFIT_ONLY` (2 pose), `F_POSE_OUTFIT_ONLY` (alias pose pertama), `fIsOutfitOnly`, `fIsOutfitPoseDesc`, `fSyncPoseOutfitOnly` | `foto-wizard-langkah.js` |
| `_F_FACELESS_ANGLE_LBL`, `_F_FACELESS_ANGLE_DESC`, `_fFacelessRuleText`, `_fFacelessComposition` | `foto-susun-prompt.js` (dipakai juga oleh `foto-pov-tangan-lewati-sudut-kamera.js`; label dibandingkan lewat variabel, tapi `isAuto()` di sana juga mengenali label lama `Faceless · Full-length (otomatis)`) |
| `showCard`, `fResetFrom` | `foto-wizard-langkah.js` (`showCard` ditimpa di `foto-pov-tangan-lewati-sudut-kamera.js`) |
| `fRenderSummary` | `foto-ringkasan.js` (ditimpa di `foto-pov-tangan-lewati-sudut-kamera.js`) |
| `fIsPoseTemplate` (= `tplOn`), `tplSet`, `tplFinish`, `tplRelease`, `TPL_CARDS`, `fIsLokasiMood` (= `lokOn`), `lokSet`, `lokFinish`, `lokRelease`, `showGen` | `foto-pov-tangan-lewati-sudut-kamera.js` (mode Template Pose; `fIsPoseTemplate` dipakai juga oleh `foto-susun-prompt.js` dan `foto-wizard-langkah.js`) |
| `_fBuildPoseTemplateJSON`, `_F_TPL_LBL`, `_F_LOKMOOD_LBL`, `_fJoinNos`, `_fSinglePersonRule` | `foto-susun-prompt.js` (blok tepat sebelum `_fBuildPromptJSON`; dipanggil dari `_fBuildPromptJSON` setelah `fSortRefsForOrder`) |
| `csOpenModal` | `karakter-sheet.js` |
| `historyAdd` | `riwayat-halaman-tersimpan.js` |
| `pbSaveCurrentPage` | asal `riwayat-halaman-tersimpan.js`, **versi yang menang `video-atur-mode-produk.js`** |
| `_scriptRe` | `riwayat-tab.js` |
| `pbOpenSavedPage` | asal `riwayat-tab.js`, **versi yang menang `video-atur-mode-produk.js`** |
| `pbGetTier`, `pbGetQuota` | `akun-paket-kuota-bayar.js` |
| `PB_AI_MODELS` | `ai-model-dan-koneksi.js` |
| `osOpen` | `outfit-studio-pembuka.js` |
| `fvTampil`, `fvLukis`, `fvAsli`, `fvGambar`, `fvAda`, `fvIsi` (penampil foto album yang diperbesar, di layar Album dan laci Album; `fvIsi` menolak gambar yang ter-decode hitam/seragam supaya cadangan berikutnya dipakai) | `outfit-studio.html` |
| `pinsp` (tombol "Inspirasi" di tiap foto album: foto masuk sisi kanan, sisi kiri kosong, Nomor link bio = angka di nama album; memuat foto lewat `fvAsli` + `fvLukis` dengan cadangan thumbnail, jadi ikut berubah kalau keduanya diubah) | `outfit-studio.html` (`ACT2`) |
| `inspCari`, `inspLink`, `ACT2.ikgo` (kolom Link koleksi + tombol "Cari item" di tab Item & Prompt Inspirasi; dijalankan otomatis oleh `pinsp`), `inspItems` (diekspor sebagai `window.osInspCari`), `inCocok` + `inAllTx` (pencocok nomor toleran di dalam `inspItems`: diawali nomor → penanda no/bio/# → nomor persis dengan nol di depan di mana pun; teks yang dicek = keterangan + nama di itemCard), `INCAT`, `inNm`, `inCat` (mencari produk bernomor album lewat `srFind`, nama produk jadi jenis item, sisanya dikenali AI dari foto) | `outfit-studio.html` (`inspCari`/`inspLink` di skrip utama sebelum `ACT2`, `inspItems` di dalam modul `KL`) |
| `ptpl` (tombol "Ganti model" di tiap foto album: foto masuk ke Template teks & ganti model sebagai foto model, Hapus latar dipaksa aktif; layar tunggu menyala sejak tombol ditekan lewat `KL.busyOn` / `KL.busyOff`), `templat` (diekspor `KL.templat`), `zload` (menerima cadangan thumbnail bila foto gagal dibuka; menahan layar tunggu selama foto dibuka), `zcutout` | `outfit-studio.html` (`ACT2` untuk `ptpl`, modul `KL` untuk `templat`/`zload`/`zcutout`) |
| `zcutout` (pembungkus: menyalakan dan memadamkan layar tunggu), `zcutoutRun` (urutan mesin hapus latar), `zok`, `zisnet` (AI ISNet), `zcol` (potong warna), `zcutoutMP` (MediaPipe), `zkeep`, `zrefine`, `zbuild`, `zedit` (kuas Rapikan latar) | `outfit-studio.html` (modul `KL`) |
| `zbOn`, `zbOff`, `zbMsg`, `zbShow`, `zbEl`, `zbArm`, `zbForce`, `#zbz` (layar tunggu hapus latar, diekspor sebagai `KL.busyOn` / `KL.busyOff`), `zst` (teks langkah; kini juga disalin ke layar tunggu) | `outfit-studio.html` (modul `KL`, CSS `#zbz` di `<style>`) |
| `ZS` (daftar gaya tulisan estetik), `zsty`, `zfl`, `zcp`, `z.sp`, `z.mc` / `z.mn` (posisi model tersimpan untuk mode potong / tanpa potong) | `outfit-studio.html` (modul `KL`, di bawah `ZK` / `zdef`) |
| `osCloud` (`uid/ready/list/put/get/del/connect`), `CLIENT_ID_MANUAL`, `detectCid` | `outfit-studio-album-drive.js` (dipanggil `outfit-studio.html` lewat `parent.osCloud`) |
| `switchPage` | `umum-alat-bantu.js` (juga ditimpa di 3 file lain) |
| `pbReplayTour` | `panduan-tur-pertama-kali.js` |

Kalau namanya tidak ada di sini, cari teksnya di seluruh `fitur/` (di GitHub: tekan `/`).

## 3. Jebakan yang pernah bikin salah file

- **Nama file menyesatkan.** `video-mirror-selfie.js` kini hanya berisi reset wizard Video (mode Mirror Selfie sudah dihapus). `video-gerak-kamera-dan-visual-hook.js` hanya mengatur perpindahan tab, bukan isi pilihannya. `video-contoh-skrip-referensi.js` sudah kecil, karena contoh bawaan lama dihapus.
- **Teks prompt Video tidak ada di `video-builder-inti.js`.** Penempelan teks ke prompt tiap kartu ada di `video-revisi-skrip.js`, walau namanya "revisi".
- **Fungsi yang ditimpa file lain.** Kalau satu fungsi ada di dua file, yang menang adalah yang dimuat belakangan (urutan `<script>` di `index.html`). Pasangan yang diketahui: `showCard`, `fRenderSummary`, `fSummaryEdit`, `fGenerate`, `fBack9`, `fActiveSteps`, `fKonfirmRef` (Foto: asal di `foto-wizard-langkah.js`/`foto-ringkasan.js`, ditimpa `foto-pov-tangan-lewati-sudut-kamera.js` dan `foto-timeline-lipat-ringkasan.js`); `vbPickRefMode`, `vbGenerateBulkAI`, `_vbRunBulkGenerate`, `vbBulkResumeAI`, `vbResetNow`, `_vbCharSnap`, `pbOpenSavedPage`, `pbSaveCurrentPage` (Video/Riwayat: ditimpa `video-atur-mode-produk.js`); `vbResetNow`, `vbUpdateProgress`, `vbSyncStep6Mode3` (ditimpa `video-builder-alur-percabangan.js`). **Kalau mengubah fungsi di daftar ini, ubah versi yang menang, atau kirim kedua file.**
- **Urutan `<script>` jangan diubah.** Urutan baris di `index.html` = urutan jalan. `umum-mulai-app.js` sengaja paling akhir, `umum-boot-reload.js` paling awal. Urutan di `app.css` juga menentukan gaya mana yang menang.
- **`outfit-studio-album-drive.js` butuh Client ID dan setup Google Cloud.** Login Google di app hanya membuktikan identitas; menyimpan ke Drive butuh izin terpisah (`drive.appdata`) yang diminta lewat Client ID. Client ID dicari berurutan: `CLIENT_ID_MANUAL`, `window.OS_DRIVE_CLIENT_ID` / `GOOGLE_CLIENT_ID` / `PB_GOOGLE_CLIENT_ID`, `#g_id_onload`, `<meta name="google-signin-client_id">`, lalu (`detectCid`) isi `fitur/akun-login-google.js` yang dibaca sendiri. Langkah terakhir itu perlu karena `const GOOGLE_CLIENT_ID` di file login **tidak** menjadi `window.GOOGLE_CLIENT_ID`; tanpanya album tidak pernah sinkron dan muncul pesan "Client ID Google belum diisi" (dulu "OS_DRIVE_CLIENT_ID belum diisi") walau user sudah login. Kalau file login memuat beberapa Client ID tanpa tanda `client_id` (mis. Web + Android), deteksi sengaja tidak menebak: isi `CLIENT_ID_MANUAL`. Di Google Cloud Console: Drive API harus di-Enable, scope `drive.appdata` ditambahkan (Google Auth Platform → Data Access), Audience berstatus Testing butuh Gmail di Test users, dan alamat app ada di Authorized JavaScript origins (Clients); langkah lengkap di komentar atas file. Izin Drive berlaku ±1 jam di web, diperbarui pada ketukan berikutnya (hanya saat Outfit Studio terbuka dan perangkat sudah pernah menekan Hubungkan). Di aplikasi Android, token diminta ke plugin native `DriveAuth`; kalau plugin itu tidak terpasang di APK, muncul "Aplikasi Android ini belum punya plugin DriveAuth" (`plugMissing`) dan HP baru bisa sinkron lewat Chrome. **Jangan ganti Client ID setelah dipakai** dan pilih Gmail yang sama di popup: kalau Drive yang tersambung berbeda dari sebelumnya, sinkron sengaja ditolak ("Akun Google yang dipilih berbeda") supaya album lokal tidak ikut terhapus.
- **Hapus latar Template teks: urutan mesin = AI ISNet (2x coba) → potong warna (hanya bila AI gagal) → MediaPipe.** Urutan itu ada di `zcutoutRun` (`zcutout` hanya pembungkus layar tunggu). Jangan balikkan urutannya: potong warna duluan pernah memakan baju/hijab yang warnanya mirip latar. `zkeep` menyimpan gumpalan kecil dekat badan; `zok` menolak hasil AI yang tidak wajar.
- **Layar tunggu hapus latar (`#zbz`) mengunci seluruh app, jadi harus selalu dilepas.** `zbOn()` mengembalikan tiket, `zbOff(tiket)` melepasnya; setiap `zbOn` wajib punya `zbOff` di `finally` (contoh: `zcutout`, `zload`, `ACT2.ptpl`). Panggil proses hapus latar lewat `zcutout`, jangan `zcutoutRun` langsung, supaya layar tunggunya ikut menyala. Kalau ada yang lupa melepas, `zbForce` melepas paksa setelah 8 menit tanpa kabar dari mesin. Teks dan bar persen di layar tunggu datang dari `zst()`: pesan yang memuat angka persen (mis. "Mengunduh model 37%") mengisi bar, pesan lain membuat bar bergerak bebas.
- **`outfit-studio-album-awan.js` tidak dimuat dan jangan dipasang lagi.** Ia menulis ke `users/{uid}/panahAlbum`, yang ditolak Firestore Rules (Rules hanya mengizinkan `users/{uid}` dan `users/{uid}/blobs`).
- **Mode Faceless tersebar di 3 file.** Daftar pose dan deteksi mode ada di `foto-wizard-langkah.js`; teks framing (potongan rapat: tepi atas di tulang selangka, tepi bawah di ujung outfit sekitar mata kaki, orang ±1 m dari kamera) dan `faceless_rule` di `foto-susun-prompt.js`; penguncian + penyembunyian step Sudut Kamera di `foto-pov-tangan-lewati-sudut-kamera.js` (prioritas kunci: POV > foto pose > faceless). Teks pose faceless tidak boleh menyebut wajah/kepala/ekspresi, dan sengaja ditulis pendek tanpa detail tambahan (user tidak mau detail kaki/tangan/bahu). **Jebakan:** jalur impor prompt (`_fBuildImportedPromptJSON`, variabel `_impFaceless`) mengenali prompt faceless lewat AWALAN teks `_F_FACELESS_ANGLE_DESC` (teks baru) dan `'faceless full-length outfit-check framing'` (teks lama sebelum 28 Nov 2026). Kalau teks framing faceless diganti lagi, perbarui deteksi itu, kalau tidak prompt yang diimpor ulang kehilangan `faceless_rule`. Menambah foto Karakter Sheet otomatis mematikan mode ini.
- **Mode Template Pose tersebar di 3 file dan numpang di file bernama "POV".** Deteksi mode + alur wizard (lewati step, langsung ke Generate, lepas lagi saat foto pose dihapus atau foto Lokasi/Produk ditambah) ada di `foto-pov-tangan-lewati-sudut-kamera.js`; teks prompt di `foto-susun-prompt.js` (`_fBuildPoseTemplateJSON`); filter menu Lompat ke step di `foto-wizard-langkah.js`. Syarat aktif (`tplOn`): ada foto Karakter + minimal satu Outfit/Atasan/Bawahan + Pose, dan TIDAK ada Produk/Objek/Outfit Random (Aksesori dan Lokasi boleh menyertai); mode impor dan subjek Produk Saja tidak kena. Dengan foto Lokasi: label Lokasi "Dari foto lokasi", cahaya/mood/sudut tetap ikut foto pose, prompt memakai "three substitutions" dan entri foto lokasi hanya `extract_only: location`. Teks sengaja generik (tidak menyebut isi foto) dan lokasi hanya "the same location as in reference photo N". **Jebakan:** (1) prompt hasil IMPOR ulang belum mengenali mode ini, jadi dibangun dengan susunan lama; (2) multi-shot dengan override per-variasi (`poseOverride`, `lokasiOverride`, dst.) sengaja memakai susunan normal, bukan template; (3) topi/kacamata/benda yang dipegang di foto pose SENGAJA ikut terbawa (permintaan user: persis 100%), kecuali foto Outfit punya versinya sendiri; (4) di alur lama (Pose + Lokasi tanpa Outfit, atau + Produk) entri foto lokasi di `reference_photos` juga dibuat minimal (`location`), tapi `scene.location`/`scene.lighting` tetap memakai teks lama yang menyebut foto lokasi; (5) **Aturan Satu Orang** sengaja ditaruh di `identity_rule` tingkat atas + intro prompt + `face_rule` per foto, BUKAN di entri foto lokasi, karena entri foto lokasi saat ada foto Pose dibuat minimal (`location`, tanpa `face_rule`); jangan memindahkan aturannya ke entri foto lokasi. Teksnya satu tempat (`_fSinglePersonRule`), jadi jalur normal, template, dan impor otomatis sama; mode tanpa foto Karakter (Outfit saja / Faceless, Produk Saja) tidak kena; (6) **Mood ikut foto Lokasi** (`lokOn`) aktif di SEMUA mode (Faceless, Produk + Lokasi, Produk Saja + Lokasi, dst.) selama ada foto Lokasi dan tidak ada foto Pose; teks mood dibuat di `_fBuildPromptJSON` dari nomor foto lokasi saat generate (bukan dari `FS.mood`), dan `moodOverride` multi-shot tetap menang; jalur impor tidak kena.
- **Kurung `( )` tersebar di 3 tempat.** Menyembunyikan kurung di kolom: `video-isian-kurung.js` (textarea penyimpan data mode 2 suara dilewati lewat `__duaBacked`, yang disembunyikan 4 baris `.vb-dua-line`). Aturan AI menyalin kurung dari contoh (CAMERA CUE): `video-prompt-sistem-dan-perbaikan-skrip.js` (mode 1 produk + Bulk) dan `_vbBuildDuaSystemPrompt` di `video-builder-inti.js` (mode 2 suara). Isi kurung tidak dihitung sebagai kata (`_vbWcNoParen`, `_vbDuaWordCount`). Contoh referensi berkurung ditulis apa adanya di `video-contoh-skrip-referensi.js`.
- File yang baris pertamanya memuat "dulu js/NN-…" adalah tambalan lama yang menimpa kode di file lain. Kalau fitur yang diubah menyentuhnya, kirim sekalian.

## 4. Daftar lengkap per fitur

Ukuran perkiraan, dihitung saat peta ini ditulis. File besar (≥100 KB): `foto-wizard-langkah.js`, `video-builder-inti.js`, `panduan-tur-pertama-kali.js`, `video-revisi-skrip.js`, `riwayat-tab.js`. Kirim satu per satu, jangan semua sekaligus.

### Prompt Foto AI (menu Foto)

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/foto-ikon-bulat-lanjutan.js` | Ikon bulat pada pilihan chip | `labelOf`, `apply` | 2 KB |
| `fitur/foto-konflik-dan-cahaya.js` | Pendeteksi konflik AI (dinonaktifkan), urutan/hint Cahaya sesuai lokasi | `fRunAIConflictCheck`, `fApplyCahayaContext` | 6 KB |
| `fitur/foto-mode-produk-saja-pov.js` | Mode "Produk saja · POV" | `POV_CAMERA`, `isOnlyProduk` | 21 KB |
| `fitur/foto-panggung-pratinjau.js` | Panggung pratinjau (backdrop, cahaya) | `pvw`, `pvo` | 19 KB |
| `fitur/foto-pov-tangan-lewati-sudut-kamera.js` | "Dipegang tangan (POV)", foto pose, dan mode Faceless mengunci/melewati Sudut Kamera; **juga mode Template Pose** (Karakter + Outfit + Pose, boleh + Lokasi: Pose/Lokasi/Cahaya/Sudut/Mood otomatis, langsung ke Generate) **dan Mood ikut foto Lokasi** (ada Lokasi tanpa Pose) (tambalan, menimpa `showCard` dkk) | `povOn`, `poseOn`, `facelessOn`, `mode`, `fActiveSteps`, `fBack9`, `tplOn`, `fIsPoseTemplate`, `tplSet`, `tplFinish`, `tplRelease`, `lokOn`, `fIsLokasiMood`, `lokSet`, `lokFinish`, `lokRelease` | 16 KB |
| `fitur/foto-dua-karakter.js` | **Prompt Foto 2 sampai 4 karakter** (panah jumlah di chip Karakter, outfit otomatis sejumlah karakter + wajib dipasangkan ke karakter, produk opsional dipasangkan), upload foto gambaran saja di dalam ikon chip + tombol matikan upload, Subjek Foto (f0) disembunyikan/otomatis dan prompt tanpa `Subject:`, susunan JSON multi karakter (`mcTransform`) | `mcOn`, `getN`, `setN`, `syncSlots`, `mcTransform`, `fIsMultiChar`, `FS.mcN`, `r.wearer`, `r.holder`, `MC.photos` | 20 KB |
| `fitur/foto-preload-pratinjau.js` | Unduh foto pratinjau di latar belakang | `run`, `start` | 2 KB |
| `fitur/foto-refresh-penghitung-referensi.js` | Menyegarkan penghitung foto referensi | — | <1 KB |
| `fitur/foto-ringkasan-dan-panel-live.js` | Strip langkah, ringkasan, dan panel Prompt live (tambalan) | `_fDoGenerate`, `fResetNow` | 18 KB |
| `fitur/foto-ringkasan.js` | Ringkasan Visual sebelum Generate | `fRenderSummary`, `fSummaryEdit`, `fRestoreStepUI` | 31 KB |
| `fitur/foto-susun-prompt.js` | Menyusun hasil prompt Foto (JSON), impor prompt lama, penyesuaian kualitas output, susunan prompt mode Template Pose | `_fIdentityRuleText`, `_fPoseAngleDesc`, `_fAdaptQuality`, `_F_POSE_DETAIL`, `_F_FACELESS_ANGLE_DESC`, `_fFacelessRuleText`, `_fBuildPoseTemplateJSON`, `_F_TPL_LBL`, `_F_LOKMOOD_LBL`, `_fSinglePersonRule` | 101 KB |
| `fitur/foto-thumbnail-ilustrasi.js` | Ilustrasi thumbnail pilihan chip | `setTh`, `LOCICO`, `HLDICO`, `LITICO` | 21 KB |
| `fitur/foto-timeline-lipat-ringkasan.js` | Lipat alur step jadi ringkasan setelah Generate (menimpa `fGenerate`) | `info`, `set`, `sync` | 2 KB |
| `fitur/foto-timeline-step.js` | Garis waktu step (centang, opsional) | `act`, `sync` | 2 KB |
| `fitur/foto-tunggu-generate.js` | Tampilan menunggu saat step dibuka/generate | `stepOpen`, `init` | 1 KB |
| `fitur/foto-wizard-langkah.js` | Wizard Prompt Foto: kartu langkah f1–f9, buka/tutup/reset step, `showCard` | `showCard`, `fResetFrom`, `FTYPE`, `F_MAX_REFS`, `STEP_PAUSE_STACK`, `F_POSES_OUTFIT_ONLY`, `fIsOutfitOnly`, `fSyncPoseOutfitOnly` | 187 KB |

### Prompt Video AI (menu Video)

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/video-atur-mode-produk.js` | Sheet Atur Mode Produk: mode per produk, antrean grup (tambalan besar, menimpa 8 fungsi) | `vbGenerateBulkAI`, `vbPickRefMode`, `_vbRunBulkGenerate`, `vbBulkResumeAI` | 43 KB |
| `fitur/video-builder-alur-percabangan.js` | Alur bercabang Mode Referensi → Jenis Kelamin & Usia → Cara Bikin Skrip (tambalan) | `forkDone`, `vbUpdateProgress` | 8 KB |
| `fitur/video-builder-inti.js` | Wizard Prompt Video: referensi + dialog, mode 2 suara, kecepatan bicara, Bulk, teks pilihan kamera/hook, overlay Hook | `_vbBuildDuaJson`, `_vbBuildDuaSystemPrompt`, `_vbOverlaySentence`, `_vbHookOverlayText`, `VB_REF_MODE_TEXT`, `VB_CAM_MOVES`, `VB_CAM_HOOKS`, `VB_CAM_OPTS`, `VB_HOOK_OVERLAY`, `vbPickRefMode`, `vbCamConfirm`, `vbManualRenderGroups` | 241 KB |
| `fitur/video-builder-progres-dan-tombol-bawah.js` | Progres bertahap, chip ringkasan, tombol aksi menempel di bawah | `navH`, `sync` | 6 KB |
| `fitur/video-bulk-ai.js` | Mode Bulk AI: generate banyak produk sekaligus | `_vbCallBulkBatch`, `_vbHardEnforceCta`, `VB_MAX_PRODUK_PER_CALL` | 80 KB |
| `fitur/video-bulk-hasil-akordeon.js` | Tampilan hasil Bulk (akordeon per produk) | `vbAccToggle`, `VB_ACC_OPEN` | 21 KB |
| `fitur/video-contoh-skrip-referensi.js` | Daftar contoh skrip referensi bawaan (kini 33 skrip 16 detik) + cara memilihnya ke prompt | `VB_REFERENCE_OPTIONS_16`, `VB_REFERENCE_HEAD`, `_vbRefOpts`, `_vbPickReferenceOption` | 11 KB |
| `fitur/video-edit-karakter.js` | Edit karakter di prompt (ikon pensil): panel opsi per produk, tombol Tulisan Estetik, Sound Effect, dan Visual Emoticon | `_vbCharVal`, `vbCharSet`, `vbCharToggleAesthetic`, `vbCharToggleKey`, `VB_AESTHETIC_TEXT`, `VB_AESTHETIC_TEXT_SHORT`, `VB_AESTHETIC_ID`, `VB_SFX_TEXT`, `VB_VISUAL_TEXT`, `VBC_TOGGLES`, `VBC_META` | 64 KB |
| `fitur/video-efek-ketik.js` | Efek mengetik (typewriter) pada kotak skrip | `_vbRevealScriptBox`, `_vbTypeBoostFor` | 29 KB |
| `fitur/video-gerak-kamera-dan-visual-hook.js` | Tab Pergerakan Kamera dan Visual Hook (hanya perpindahan tab) | `vbCamTab`, `vbCamDots` | 5 KB |
| `fitur/video-info-produk-dan-penonton.js` | Tab Info Produk dan Penonton | `vbInfoTab`, `vbInfoNext` | 6 KB |
| `fitur/video-isian-kurung.js` | Teks dalam tanda kurung di kolom skrip disembunyikan tapi tetap dibaca prompt. Berlaku di kolom `vb-bulk-script-N` dan 4 baris dialog mode 2 suara (`.vb-dua-line`) | `textarea vb-bulk-script-N`, `vb-dua-line`, `el.__cues`, `__duaBacked` | 5 KB |
| `fitur/video-mirror-selfie.js` | **Kini hanya** reset wizard Video (`vbReset`, `vbResetNow`). Mode Mirror Selfie sudah dihapus, nama file dipertahankan | `vbReset`, `vbResetNow` | 12 KB |
| `fitur/video-pemakaian-ai.js` | Catatan pemakaian dan biaya AI Video (token, harian/bulanan) | `PB_USAGE_KEY`, `_vbSaveUsageLog` | 59 KB |
| `fitur/video-prompt-sistem-dan-perbaikan-skrip.js` | Prompt sistem mode 1 produk, perbaikan dan cek otomatis skrip (kata kurang/lebih) | `_vbBuildSingleModeSystemPrompt`, `_vbDeal`, `_vbWcNoParen`, `VB_SHORTFIX_SYSTEM`, `VB_TARGETED_FIX_*` | 53 KB |
| `fitur/video-revisi-skrip.js` | **Penyusun teks prompt video per kartu (Hook/Cerita/CTA)** + Revisi Skrip mode 1 produk | `_vbBuildFlowText`, `vbRevisiSingleAI`, `vbUndoSingleRevisi` | 118 KB |
| `fitur/video-sapaan-dan-perapian-teks.js` | Hitung biaya model, sapaan, pembersih teks, batas jumlah kata | `_vbCalcUsd`, `_VB_FORBIDDEN_PATTERNS`, `VB_FIX_WORDS_BY_LOGAT`, `USD_TO_IDR` | 29 KB |
| `fitur/video-skrip-referensi-milik-user.js` | Skrip referensi milik user: tombol "Simpan skrip" di kartu CTA, tab Akun, mode campur bawaan | `pbUserRefOpts`, `pb_user_scripts_v1`, `pb_ref_source_v1` | 15 KB |
| `fitur/video-streaming-ai.js` | Kirim ke AI dengan streaming real-time, ulang otomatis, cadangan model | `_vbGenerateWithFallback`, `_vbStreamClaudeJSONWithRetry`, `VB_GEN_FALLBACK_*` | 40 KB |
| `fitur/video-tombol-konfirmasi-menempel.js` | Tombol konfirmasi menempel di kartu | `run`, `sch` | 2 KB |
| `fitur/video-usia-geser-angka.js` | Pilihan usia: geser trek ⇄ isi angka | `v2RangePaint` | 1 KB |
| `fitur/video-usia-skala.js` | Pilihan usia berbentuk skala | `build`, `sync` | 2 KB |

### Riwayat dan Halaman Tersimpan

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/riwayat-halaman-tersimpan.js` | Riwayat prompt terakhir (45 terbaru) dan Halaman Tersimpan | `historyAdd`, `HISTORY_KEY`, `PB_SAVED_KEY`, `pbSaveCurrentPage` | 34 KB |
| `fitur/riwayat-tab.js` | Tab Riwayat: tampilan, riwayat otomatis Foto & Video, Lihat Ringkasan, perbaikan riwayat Video | `_scriptRe`, `pbRwCard`, `PB_AUTO_FOTO_KEY`, `pbOpenSavedPage` | 106 KB |

### Karakter Sheet

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/karakter-sheet.js` | Popup Karakter Sheet (dipakai Foto dan Video) | `csOpenModal`, `csCloseModal`, `CS_TOTAL_PAGES` | 35 KB |

### Panduan dan tur

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/panduan-tur-pertama-kali.js` | Tur panduan pengguna pertama kali (Prompt Foto dan Video) | `pbReplayTour`, `pbHideOverlay`, `PB_IMG_G1…` | 159 KB |
| `fitur/panduan-video-tur-besar.js` | Video tur di jendela lebih besar | `pbVzOpen`, `pbVzClose` | 4 KB |

### Outfit Studio

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/outfit-studio-album-awan.js` | Album Outfit Studio versi Firestore lama (koleksi `panahAlbum`, ditolak Rules). **Tidak dimuat `index.html`, jangan dipasang** | `osCloud`, `panahAlbum` | 2 KB |
| `fitur/outfit-studio-album-drive.js` | Album Outfit Studio disimpan di Google Drive akun login (appDataFolder, kuota 15 GB milik user). Client ID dibaca lazy dan dicari otomatis dari skrip login (`detectCid`); perlu setup Google Cloud sekali. Punya pengaman akun (brankas `os_drive_vault_v1`), popup Google hanya saat Outfit Studio terbuka, dan pesan jelas bila Client ID atau plugin Android `DriveAuth` tidak ada | `osCloud`, `CLIENT_ID_MANUAL`, `cid`, `detectCid`, `getToken`, `plugMissing`, `ensureMark`, `os_drive_vault_v1`, `os_drive_linked_v1` | 19 KB |
| `fitur/outfit-studio-jembatan-foto.js` | Jembatan Outfit Studio ⇄ Prompt Foto AI | `ensureStrip`, `modeLabel` | 3 KB |
| `fitur/outfit-studio-pembuka.js` | Membuka/menutup Outfit Studio (memuat `outfit-studio.html`) | `osOpen`, `osClose`, `osAiVision` | 3 KB |

### Akun, paket, kuota, login

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/akun-avatar-cepat.js` | Nama dan foto profil cepat tampil | — | <1 KB |
| `fitur/akun-gerbang-login-dan-dialog.js` | Dialog konfirmasi bermerek dan gerbang login | `showConfirm` | 3 KB |
| `fitur/akun-login-firebase.js` | Login dan akun (Firebase), sinkron cloud | `_docRef`, `_setSyncStatus`, `_blobColl` | 69 KB |
| `fitur/akun-login-google.js` | Login dengan Google | `pbDecodeJwt`, `pbShowApp`, `_pbDoLogout` | 13 KB |
| `fitur/akun-paket-kuota-bayar.js` | Paket (tier), kuota harian, upgrade dan pembayaran, enkripsi API key | `pbGetTier`, `pbGetQuota`, `pbTodayStr` | 27 KB |
| `fitur/akun-statistik-admin.js` | Statistik biaya dan cache (hanya admin) | `_check` | <1 KB |

### Model AI dan layar tunggu Generate

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/ai-model-dan-koneksi.js` | Pilihan model AI dan koneksi ke server AI (token, admin) | `PB_AI_MODELS`, `PB_OAI_PROVIDERS`, `PB_DEFAULT_USER_MODEL`, `PB_ADMIN_EMAILS` | 24 KB |
| `fitur/generate-layar-tunggu.js` | Layar tunggu saat Generate: animasi, kotak skrip real-time, pengaman generate | `_vbGuardGenerating`, `_vbHeartbeat`, `vaiDoneCard` | 65 KB |

### Umum (dipakai semua fitur)

| File | Isi | Kata kunci (nama fungsi / konstanta) | Ukuran |
|---|---|---|---|
| `fitur/umum-aksesibilitas-keyboard.js` | Chip dan kartu bisa difokus dan ditekan lewat keyboard | `patchAll` | 2 KB |
| `fitur/umum-alat-bantu.js` | Pintasan keyboard, urungkan chip, klik cepat chip, simpan teks "isi sendiri", `switchPage` | `switchPage`, `fJumpStep`, `CHIP_UNDO_STACK`, `openApiKeyModal` | 24 KB |
| `fitur/umum-boot-reload.js` | Deteksi refresh sungguhan (paling awal) | — | 3 KB |
| `fitur/umum-dock-bawah.js` | Posisi dock tombol di bawah layar | `sync` | 1 KB |
| `fitur/umum-draft-otomatis.js` | Simpan draf isian otomatis dan urungkan | `captureVars`, `restoreVars`, `captureDom` | 44 KB |
| `fitur/umum-keyboard-dan-viewport.js` | Sesuaikan tampilan saat keyboard HP muncul | `setOpen`, `isTextField` | 2 KB |
| `fitur/umum-kunci-zoom.js` | Kunci zoom layar | — | 3 KB |
| `fitur/umum-mulai-app.js` | Pengaturan awal saat app selesai dimuat (**sengaja jalan paling akhir**) | — | 2 KB |
| `fitur/umum-pemulihan-tampilan-terakhir.js` | Pulihkan tampilan terakhir setelah app dimatikan Android | `snap`, `restore`, `saveAll` | 7 KB |
| `fitur/umum-scroll-dan-service-worker.js` | Matikan auto-scroll tertentu dan daftarkan service worker `sw.js` | — | 3 KB |
| `fitur/umum-splash-logo.js` | Layar pembuka (splash) dan logo | — | 5 KB |
| `fitur/umum-tarik-untuk-refresh.js` | Tarik layar ke bawah untuk refresh | `triggerRefresh`, `renderPull` | 16 KB |
| `fitur/umum-tema-dan-paket-awal.js` | Tema warna dan paket diterapkan dini supaya tidak berkedip | `apply` | 3 KB |
| `fitur/umum-tombol-lanjut-kecil.js` | Gaya tombol "Lanjut" lebih kecil | `run`, `sched` | 2 KB |

## 5. File di luar `fitur/`

| File | Isi |
|---|---|
| `index.html` | Kerangka halaman: semua tombol, teks, susunan layar, plus daftar `<script>`. **Urutan baris `<script>` = urutan jalan, jangan diurutkan ulang.** |
| `app.css` | Seluruh gaya tampilan. Urutan di dalamnya menentukan mana yang menang, jangan diurutkan ulang. |
| `outfit-studio.html` | Isi Outfit Studio (±900 KB), dimuat lewat `fetch()` lalu dipasang ke iframe. |
| `sw.js`, `manifest.json`, ikon | Service worker (hanya cache foto pratinjau `media/chN.webp`), pengaturan PWA, ikon. |
| `media/` | Foto dan video pratinjau/tur. Isi `media/index.html` adalah salinan lama, **bukan** file yang dipakai app. |
| `admin.html` | Halaman admin. |
| `beranda.html`, `faq.html`, `kontak.html`, `privacy.html`, `refund-policy.html`, `syarat-ketentuan.html`, `hapus-akun.html` | Halaman statis (landing, FAQ, kebijakan). |
| `README.md` | Ringkasan struktur dan riwayat pemecahan file. |

## 6. Catatan

- Bagian besar (mis. `video-builder-inti.js`) akan dipecah lebih halus kalau nanti terasa terlalu besar untuk dikirim.
- Antrean peleburan tambalan ada di `README.md`.

## 7. Cara memperbarui peta ini (WAJIB bagi AI yang mengubah repo)

Perbarui peta **di jawaban yang sama** dengan perubahan kodenya. Jangan ditunda.

1. **Fitur atau file baru:** tambah satu baris di tabel bagian 4 (kolom: file, isi, kata kunci, ukuran). Kalau fiturnya sering diminta, tambah juga di bagian 1. Kalau file baru dimuat `index.html`, tambahkan `<script>` di posisi yang benar dan sebut posisi itu di kolom Isi bila penting.
2. **File diganti nama, dipecah, atau dihapus:** ubah atau hapus barisnya di bagian 1, 2, 3, dan 4. Cari nama lama di seluruh peta supaya tidak ada sisa.
3. **Fungsi pindah file atau ditimpa file lain:** perbarui bagian 2 dan 3.
4. **Isi file berubah jauh** (mis. data besar dihapus, fitur dibuang, nama sudah tidak cocok): perbaiki kolom Isi dan Ukuran, lalu tulis di bagian 3 kalau namanya jadi menyesatkan.
5. **Kata kunci:** tulis nama fungsi atau konstanta yang benar-benar ada di file. Cek dengan pencarian, jangan dari ingatan.
6. **Cek akhir:** semua file di `fitur/` harus muncul tepat satu kali di bagian 4, dan tidak ada nama file di peta yang tidak ada di folder.
7. Ganti tanggal "Terakhir diperbarui" dan jumlah file di atas, lalu tambah satu baris di bagian 8.
8. Kalau ukuran peta jadi terlalu panjang, ringkas kolom Isi, jangan hapus fiturnya.

Kalau user bilang "peta belum diperbarui", kerjakan langkah di atas lebih dulu sebelum menjawab hal lain.

## 8. Riwayat perubahan peta

- **24 Nov 2026** — Ditulis ulang: tambah kolom kata kunci, tabel cari-lewat-nama-fungsi, bagian jebakan dan fungsi yang ditimpa, serta aturan pembaruan. Tambah 3 file yang belum tercatat (`video-isian-kurung.js`, `outfit-studio-album-drive.js`, `outfit-studio-album-awan.js`). Koreksi deskripsi `video-mirror-selfie.js` (kini hanya reset), `video-contoh-skrip-referensi.js` (kini ±10 KB) dan ukuran file lain.
- **25 Nov 2026** — Tambah konstanta `VB_AESTHETIC_ID` (Tulisan Estetik: kalimat "dalam bahasa Indonesia" hanya di kartu Hook dan CTA) di bagian 1, 2, dan 4.
- **25 Nov 2026** — Bagian 2: tandai versi yang menang untuk `vbResetNow`, `vbPickRefMode`, `pbSaveCurrentPage`, `pbOpenSavedPage` (ditimpa `video-atur-mode-produk.js`, file yang dimuat paling akhir di antara pasangannya).
- **25 Nov 2026 (sore)** — Album Outfit Studio: `outfit-studio-album-drive.js` diperbaiki (Client ID dibaca lazy + `CLIENT_ID_MANUAL`, cek scope dicentang, upload ulang saat file Drive hilang, migrasi Firestore lama dibuang, token terikat uid, hapus semua salinan ganda, pengaman akun/brankas Drive, popup hanya saat Outfit Studio terbuka). Perbarui bagian 1, 2, 3, 4; tandai `outfit-studio-album-awan.js` jangan dipasang.
- **25 Nov 2026 (malam)** — Mode Faceless (Foto Referensi cuma Outfit / Outfit + Lokasi) diperluas: step Pose kini punya 6 pilihan pose aman-faceless + kolom "isi sendiri" (`F_POSES_OUTFIT_ONLY`), framing full-length dengan kepala keluar dari tepi atas frame dan `faceless_rule` otomatis di JSON, step Sudut Kamera dikunci/disembunyikan saat mode aktif. Perbarui bagian 1, 2, 3, 4.
- **25 Nov 2026 (malam)** — Album Outfit Studio: `outfit-studio-album-drive.js` kini mencari Client ID sendiri dari `fitur/akun-login-google.js` (`detectCid`, karena `const GOOGLE_CLIENT_ID` tidak terbaca lewat `window`), memberi pesan jelas bila Client ID atau plugin Android `DriveAuth` tidak ada, dan mengenali galat "Drive API belum di-Enable" dengan benar (dulu salah terbaca "izin Drive tidak cukup"). Perbarui bagian 1, 2, 3, 4.
- **25 Nov 2026 (malam)** — Mode Fashion Editorial: durasi 10 detik dibuka (4 bingkai 0–2,5 / 2,5–5 / 5–7,5 / 7,5–10 dtk, tanpa video pratinjau, 1 opsi per bingkai). Kode di `video-builder-inti.js` (`VB_FE10_HEAD`, `VB_FE10_TAIL`, `VB_FE10_SLOT`, `vbFe10*`), area `vb-fe10-*` di `index.html`, `.vb-fe-strip4` di `app.css`. Versi app naik ke v18.31.
- **26 Nov 2026** — Kurung `( )` berlaku di semua mode: AI menyalin bentuk kurung dari contoh referensi (mode 1 produk, Bulk, dan mode 2 suara), kurung disembunyikan juga di 4 baris dialog mode 2 suara, isinya tidak dihitung kata/detik, prompt perbaikan terarah tidak menyentuh isi kurung. Perbarui bagian 1, 3, 4.
- **26 Nov 2026 (siang)** — Tambah 21 contoh skrip referensi 16 detik (Opsi 13-33, 5 di antaranya berkurung) di `video-contoh-skrip-referensi.js`. Kata khas produk baru (storage box, bad cover, piyama, jam tangan, rotan, ransel) ditambahkan ke `VB_FOREIGN_SAMPLE_WORDS_16` di `video-prompt-sistem-dan-perbaikan-skrip.js`. CAMERA CUE: kurung yang tidak menyebut produk (mis. gerakan tangan) disalin apa adanya.
- **26 Nov 2026 (sore)** — Panduan logat Medan (`VB_LOGAT_SCRIPT_GUIDE` di `video-builder-inti.js`) ditambah: `alah`, `pala bapak kau` (maks sekali per skrip), `cemana pulak` (= bagaimana), `kalen` dipertegas; tiap kalimat wajib punya minimal satu penanda Medan. Petunjuk nada toxic x Medan (`VB_NADA_AKSEN_HINT`) ikut diperbarui, dan `VB_FIX_WORDS_BY_LOGAT` (Medan, `video-sapaan-dan-perapian-teks.js`) ditambah `alah` dan `cemana pulak` (daftar ini hanya dipakai untuk batch campuran aksen; batch biasa hanya memakai bagian NEVER-nya lewat `_vbFixSystemFor`).
- **26 Nov 2026** — Outfit Studio v18.41: perbaikan foto album yang hitam saat diperbesar. Layar Album dan laci Album kini menggambar ke canvas (thumbnail dulu, lalu foto asli yang dibaca ulang dan diperkecil maks. 2048 px); kalau foto asli gagal, thumbnail tetap tampil + kode penyebab. Perbarui bagian 2.
- **26 Nov 2026** — Outfit Studio v18.42: tombol "Inspirasi" di tiap foto Album (`pinsp` di `ACT2`, tombol di `album()`). Foto album masuk ke sisi kanan layar Inspirasi, sisi kiri kosong, Nomor link bio terisi angka dari nama album (kalau nama album tanpa angka, nama dipakai apa adanya). Tidak tampil di Album Panah. Perbarui bagian 1 dan 2.
- **26 Nov 2026 (malam)** — Outfit Studio v18.43: Inspirasi dari Album kini mencari item otomatis. Kolom "Link koleksi" + tombol "Cari item" di tab Item & Prompt (link memakai simpanan yang sama dengan Panah & harga). Nomor album dicari lewat `srFind` (ribuan produk tetap terbaca), nama tiap produk jadi Item outfit (Tas, Hijab, dst; jenis yang belum terbaca dikenali AI dari foto), prompt ikut terisi. Perbarui bagian 1 dan 2.
- **26 Nov 2026 (malam)** — Outfit Studio v18.44: tombol "Ganti model" di tiap foto Album (`ptpl` di `ACT2`, tombol di `album()`, `KL.templat`). Foto album masuk ke Template teks & ganti model (Kolase > Foto) sebagai foto model, dan latar dihapus otomatis (`z.cut` dipaksa aktif). Foto dibaca lewat `fvAsli`, cadangan thumbnail via `zload(f,bad)`. Tidak tampil di Album Panah. Perbarui bagian 1 dan 2.
- **26 Nov 2026 (malam)** — Outfit Studio v18.45: hapus latar model di Template teks diperbaiki. AI ISNet kini selalu mesin utama (dicoba 2x), potong warna hanya cadangan, hasil AI tidak wajar ditolak (`zok`), gumpalan kecil dekat badan tidak dibuang lagi (`zkeep`), tepi lebih halus (`zrefine`), "Rapatkan tepi" bawaan 40 → 34, peringatan jelas bila MediaPipe cadangan dipakai. Perbarui bagian 1, 2, 3.
- **26 Nov 2026** — Outfit Studio v18.46: layar tunggu hapus latar model. Selama latar foto model dihapus (Template teks & ganti model), muncul layar penuh `#zbz` (pemutar, keterangan langkah, bar persen unduh model) dan semua klik/ketikan di belakangnya dikunci sampai selesai. Berlaku dari Kolase (pilih foto, centang Hapus latar, tombol Potong ulang) maupun dari tombol "Ganti model" di Album (`ACT2.ptpl` memakai `KL.busyOn` / `KL.busyOff`, menyala sejak tombol ditekan). `zcutout` kini pembungkus yang menyalakan dan memadamkan layar tunggu; urutan mesin pindah ke `zcutoutRun`. Pengaman `zbForce` melepas kunci bila mesin macet 8 menit. Hasil potongan tidak berubah. Perbarui bagian 1, 2, 3.
- **26 Nov 2026** — Outfit Studio v18.47: Template teks & ganti model dapat 8 gaya tulisan estetik (`ZS`: Klasik, Elegan, Lembut, Script, Santai, Tulisan tangan, Editorial, Vintage; font sudah dimuat di `<head>`, tidak ada font baru). Gaya terpilih, Ukuran model, Rapatkan tepi, posisi model (`mc`/`mn`) dan centang Hapus latar kini ikut disimpan di `pb_kol_z_v1` dan jadi default saat fitur dibuka lagi (`zsv`, `zpos`). Tombol Reset mengembalikan semuanya ke bawaan. Perbarui bagian 1 dan 2.
- **26 Nov 2026 (malam)** — Outfit Studio v18.52: perbaiki bug foto Album yang gagal dibuka dengan kode `gagal-digambar` walau foto aslinya terbukti bisa didekode & tidak hitam (lolos `fvAda`/`fvIsi`). Penyebabnya: hasil `drawImage` ke kanvas ukuran penuh langsung diperiksa tanpa jeda (bisa belum "mengendap" di WebView ber-GPU lambat), dan tidak ada jalur mundur kalau kanvas sebesar itu gagal dialokasikan di HP bermemori terbatas. `fvGambar` kini async: beri jeda 2 frame (`fvSettle`, `requestAnimationFrame` ganda) sebelum memeriksa hasil, lalu kalau masih kosong coba ulang dengan kanvas yang makin kecil (2048/1280→1400→1000→700→480) sebelum menyerah. Ketiga pemanggil di `fvLukis` diberi `await`. Foto asli ("Unduh asli") tidak berubah. Perbarui bagian 2.
- **26 Nov 2026 (malam)** — Fashion Editorial 10 detik kini punya 2 versi lewat chip "Pilih Versi" di atas storyboard: **Mirror Selfie** (bawaan, teks tidak berubah) dan **Faceless** (framing dari bawah dagu sampai sekitar paha, tanpa hp/cermin, kamera diam). Kode di `video-builder-inti.js` (`VB_FE10_FL_HEAD/TAIL/SLOT`, `VB_FE10_VER`, `vbFe10Slot/Head/Tail`, `vbFe10PickVer`, `vbFe10SyncVerChips`); chip `vb-fe10-ver-*` di `index.html`. Ganti versi mengosongkan pilihan bingkai; `vbFe10Reset` mengembalikan ke Mirror Selfie. Tambah opsi baru: tambah `{k,l,text}` di `o` bingkai terkait pada SLOT versi itu. Perbarui bagian 1.
- **26 Nov 2026 (malam)** — Mode Faceless Foto Referensi (Outfit / Outfit + Lokasi) di `foto-susun-prompt.js` diperkuat supaya hasil seperti foto outfit check TikTok (leher terpotong tepi atas, orang dekat kamera): kalimat pembuka prompt = komposisi, blok JSON `important` + `composition` + `negative_prompt` khusus faceless, foto Outfit/Lokasi diberi perintah abaikan framing, dan kalimat "framing tidak rapi / wide lens" di `output_quality.camera` diganti. Konstanta/fungsi baru: `_F_FACELESS_INTRO`, `_F_FACELESS_IMPORTANT`, `_F_FACELESS_REF_FRAMING`, `_F_FACELESS_NEGATIVE`, `_fFacelessComposition`, `_fFacelessCompositionText`. Jalur impor prompt lama belum diubah.
- **28 Nov 2026** — Mode Faceless: dari 8 hasil Nano Banana di Flow hanya 4 yang sesuai (sisanya subjek mengecil dengan ruang kosong di atas bahu, atau kepala hijab ikut masuk frame). Penyebab: "sepatu terlihat penuh + sisa lantai 5%" bertabrakan dengan "dekat kamera", `negative_prompt` berisi kata face/head (Nano Banana tidak punya parameter negative, kata itu malah jadi bahan gambar), dan pose 45° ditulis "torso still faces the camera". Perbaikan di `foto-susun-prompt.js`: framing diganti potongan rapat (`_F_FACELESS_ANGLE_DESC`, `_fFacelessComposition`: tepi atas di tulang selangka tepat di bawah dagu, orang ±1 m, tepi bawah di ujung outfit/mata kaki, sepatu tidak wajib terlihat), `_F_FACELESS_INTRO`, `_F_FACELESS_IMPORTANT`, `_F_FACELESS_REF_FRAMING`, `_fFacelessRuleText` ditulis ulang, `_F_FACELESS_NEGATIVE` hanya berisi cacat framing (tanpa kata face/head), titik yang hilang sebelum `_F_FACELESS_REF_FRAMING` diperbaiki, dan kalimat "Framing is casual and slightly imperfect" di `output_quality.camera` diganti "follows the composition section" untuk mode ini. Di `foto-wizard-langkah.js`, `F_POSES_OUTFIT_ONLY` dikurangi jadi 2 pose saja: `body turned 45 degrees` (Badan Miring 45°) dan `holding the hem of the outfit` (Pegang Ujung Outfit); pose lain (Santai Tangan Menggantung, Satu/Dua Tangan di Saku, Jalan Santai) dihapus. Kolom "isi sendiri" tidak diubah. Label Sudut Kamera faceless diganti dari "Full-length" jadi "Faceless · Potongan rapat (otomatis)" (`_F_FACELESS_ANGLE_LBL`; tampil di Ringkasan dan panel Prompt live); `foto-pov-tangan-lewati-sudut-kamera.js` kini mengenali label lama lewat `LBL_FACELESS_OLD` supaya state tersimpan lama tetap bisa dilepas kuncinya, dan teks cadangan `facelessDesc()` disamakan dengan teks baru. Setelah pengecekan ditemukan satu bug turunan: deteksi `_impFaceless` di jalur impor masih memakai awalan teks lama, jadi prompt faceless baru yang diimpor ulang tidak membawa `faceless_rule`; kini mengenali teks baru dan lama. Perbarui bagian 1, 2, 3, 4.
- **28 Nov 2026 (sore)** — Panel pensil dapat 2 tombol satu-klik baru di grup Visual, berpola sama dengan Tulisan Estetik: **Sound Effect** (kunci `sfx`, kalimat `VB_SFX_TEXT` = "sound efek: muncul sound effect ketika tulisan estetik muncul") dan **Visual Emoticon** (kunci `vis`, kalimat `VB_VISUAL_TEXT` = "visual : muncul beberapa emoticon lucu pada momen_momen tertentu"). Keduanya mati secara bawaan; kalau dinyalakan, kalimatnya ditempel PALING AKHIR prompt (setelah ambient dan kalimat POV Produk) di semua kartu Hook/Cerita/CTA produk itu, urutan sound dulu baru visual. Tidak berlaku di mode 2 suara. Kode di `video-edit-karakter.js` (field `sfx`/`vis`, `VBC_TOGGLES`, `vbCharToggleKey`, dua ikon baru `sound`/`emoji`) dan bagian akhir `_vbBuildFlowText` di `video-revisi-skrip.js`. Perbarui bagian 1, 2, 4.
- **28 Nov 2026 (malam)** — Lanjutan Sound Effect / Visual Emoticon: bila Visual Emoticon nyala, kalimat larangan ikon di kartu CTA (mode Raw Asset, Start Frame, Frame Asset, Percobaan) berubah jadi "Make sure no icon appears during the CTA, except the cute emoticons described at the end of this prompt" (awalan "Make sure no icon" tetap, larangan keranjang/ikon belanja tidak berubah). `_scriptRe` di `riwayat-tab.js` ditambah penanda `sound efek:` dan `visual :` supaya tombol Salin di Riwayat tidak salah memotong skrip. Perbarui bagian 1.
- **28 Nov 2026 (malam, 2)** — Sound Effect kini ikut nyala saat Tulisan Estetik dinyalakan dan ikut mati saat Tulisan Estetik dimatikan (`vbCharToggleAesthetic` di `video-edit-karakter.js`; `vbCharToggleKey` untuk kunci `aesthetic` memanggilnya). Setelah itu tile Sound Effect tetap bisa diubah sendiri. Typo kalimat dibenahi: `VB_SFX_TEXT` = "sound effect: muncul sound effect ketika tulisan estetik muncul", `VB_VISUAL_TEXT` = "visual: muncul beberapa emoticon lucu pada momen-momen tertentu" (menggantikan teks lama "sound efek:", "visual :", "momen_momen"). `_scriptRe` di `riwayat-tab.js` mengenali penanda baru dan lama. Perbarui bagian 1.
- **28 Nov 2026 (malam, 3)** — Fashion Editorial: (1) **Satu Set**: tiap opsi di `VB_FE10_SLOT` / `VB_FE10_FL_SLOT` kini punya `s` (id set); tombol kecil "Satu Set" di kanan atas baris Pilih Versi mengisi 4 bingkai sekaligus, berlaku di Mirror Selfie dan Faceless (kalau versi hanya punya 1 set, langsung terpakai; kalau lebih, muncul bottom sheet pilih set). Pilih per bingkai tetap seperti sebelumnya. (2) Mirror Selfie dapat **Set 2** (prompt Mirror Selfie baru, dipecah jadi 4 bingkai: `a2`/`b2`/`c2`/`d2`; HEAD dan TAIL tidak berubah karena sama dengan yang lama), jadi tiap bingkai Mirror Selfie punya 2 opsi; Faceless tetap 1 opsi per bingkai. (3) Nama opsi diganti dari Pembukaan / Pose / Samping / Penutup jadi nama gerakan: Mirror Set 1 = Rapikan bahu, Sentuh pinggang, Bersandar, Ayun tangan; Mirror Set 2 = Mundur dulu, Kaki terbuka, Melangkah, Dekati cermin; Faceless = Goyang pelan, Sentuh bahu, Putar samping, Berbalik. Kunci opsi lama (`a1`…`fd1`) tidak berubah. Label bingkai 10 detik kini boleh turun ke 2 baris (`app.css`: `.vb-fe-strip4 .vb-fe-fr b`, tinggi dibuat seragam supaya ikon sejajar); batasnya tiap kata ±9 huruf, bukan total huruf. (4) **Teks Hook**: tombol "Isi Teks Hook" di semua storyboard Fashion Editorial (8 detik, 10 detik Mirror Selfie & Faceless). Bawaan mati; kalau dinyalakan, kalimat `pada detik 1-3 muncul tulisan yang estetik ala fashion style, tulisan yang muncul: "…"` ditempel paling akhir prompt, teksnya di dalam tanda kutip. Pilihan: preset `rekomendasi one set kondangan.` (`VB_FE_HOOK_PRESETS`, tambah preset baru di sini) atau Isi sendiri (wajib diisi, tanda kutip/baris baru dibersihkan). Kembali mati saat Ubah mode (`vbFeResetFlow`). Mode "uiui" (3 bingkai 8 detik gaya Fashion Editorial) belum memakai Teks Hook. Perbarui bagian 1, 2.
- **28 Nov 2026 (malam, 4)** — **Mode Template Pose** (uji Nano Banana 2.1: foto pose dijadikan templat dasar, hanya wajah + outfit yang diganti, hasil persis foto pose). Aktif otomatis bila Foto Referensi = Karakter Sheet + Outfit (atau Atasan/Bawahan, boleh + Aksesori) + Pose tanpa Lokasi/Produk/Objek/Outfit Random. Step Pose, Lokasi, Pencahayaan, Sudut Kamera, Mood & Tone otomatis "Ikut foto pose (template)" dan disembunyikan; setelah Foto Referensi dikonfirmasi alur langsung ke Generate; foto pose dilepas atau foto Lokasi/Produk ditambah -> mode mati dan step dikembalikan (`tplRelease`). Teks prompt generik: lokasi hanya "the same location as in reference photo N" (tanpa detail), mood/cahaya/sudut kamera "identical to photo N", topi/kacamata/benda di foto pose ikut terbawa kecuali foto Outfit punya versinya. Kode: `foto-susun-prompt.js` (`_fBuildPoseTemplateJSON`, hook di `_fBuildPromptJSON`), `foto-pov-tangan-lewati-sudut-kamera.js` (`tplOn`/`tplSet`/`tplFinish`/`tplRelease`, bungkus `showCard`, `fActiveSteps`, `fSummaryEdit`, `fRenderSummary`, `fGenerate`, `fUpdateCounters`), `foto-wizard-langkah.js` (filter `fOpenStepJump`). Belum: impor ulang prompt template. Perbarui bagian 1, 2, 3, 4.
- **28 Nov 2026 (malam, 5)** — (1) **Mode Template Pose menerima foto Lokasi**: Karakter + Outfit + Pose + Lokasi -> tempat dari foto lokasi, entri foto lokasi di prompt cukup `location` (tanpa ignore/detail/face_rule), pose/sudut/cahaya/mood tetap ikut foto pose; prompt "three things / three substitutions". Di alur lama, Pose + Lokasi juga membuat entri foto lokasi minimal. (2) **Mood & Tone ikut foto Lokasi** bila ada foto Lokasi tanpa foto Pose (semua mode kecuali impor): step Mood & Tone otomatis "Ikut foto lokasi (otomatis)" dan disembunyikan, `mood_and_tone` = "exactly the mood and tone of reference photo N: the same atmosphere, color palette, color grading, and styling feel"; hanya mood yang berubah. Foto lokasi dihapus atau foto pose ditambah -> step Mood dikembalikan (`lokRelease`). Kode: `foto-susun-prompt.js`, `foto-pov-tangan-lewati-sudut-kamera.js` (`lokOn`/`lokSet`/`lokFinish`/`lokRelease` + bungkus `showCard`, `fActiveSteps`, `fSummaryEdit`, `fRenderSummary`, `fGenerate`, `fUpdateCounters`), `foto-wizard-langkah.js` (filter `fOpenStepJump` untuk f9). Perbarui bagian 1, 2, 3, 4.
- **28 Nov 2026 (malam, 6)** — **Aturan Satu Orang** (uji karakter): karakter utama HANYA dari foto Karakter Sheet; manusia di foto Pose / Outfit / Lokasi (termasuk orang di latar lokasi) diabaikan total, orangnya juga tidak boleh muncul di hasil. Dari foto lain hanya diambil pose / pakaian / tempat. Teks di `_fSinglePersonRule` (`foto-susun-prompt.js`), disuntik ke `identity_rule` (tingkat atas), intro prompt (`_fIdentityIntro`), `face_rule` per foto (`_fApplyFaceRule`, kini juga "body shape" dan orang di latar), `identity_priority` foto karakter, dan prompt/ignore foto pose di mode Template Pose. Entri foto lokasi minimal (`location`) sengaja TIDAK diubah. Perbarui bagian 1, 2, 3, 4.
- **29 Nov 2026** — Fashion Editorial 10 detik Mirror Selfie dapat **Set 3** (prompt baru, dipecah 4 bingkai: `a3`/`b3`/`c3`/`d3`, `s:'3'`; HEAD dan TAIL sama dengan yang lama, tidak diubah). Nama opsi: Langkah pelan, Miring tunduk, Mundur pelan, Full badan. Kini tiap bingkai Mirror Selfie punya 3 opsi dan tombol Satu Set menampilkan 3 set; Faceless tidak berubah (1 set). Kode di `video-builder-inti.js` (`VB_FE10_SLOT`). Versi app naik ke v18.32. Perbarui bagian 1.
- **29 Nov 2026 (2)** — Mirror Selfie 10 detik dapat **Set 4 (duduk)**: `a4`/`b4`/`c4`/`d4`, `s:'4'`; nama: Rapikan lengan, Sentuh dada, Rentang tangan, Sentuh perut. Paragraf pembuka set ini beda ("Karakter duduk" + "Karakter tetap duduk sepanjang video"), disimpan di `VB_FE10_SIT_HEAD`; `vbFe10Head()` memakainya hanya bila ke-4 bingkai terpilih dari set 4, selain itu `VB_FE10_HEAD` biasa. Bagian kamera/tanpa musik sama (`VB_FE10_TAIL`). Versi app v18.33. Perbarui bagian 1, 2.
- **29 Nov 2026 (3)** — Set 4 (duduk) kini HANYA muncul lewat tombol Satu Set: opsi `a4`…`d4` diberi `so:1` (set-only) dan disaring dari daftar pilihan per bingkai di `vbFe10OpenSheet`; tiap bingkai kembali 3 opsi. Setelah Set 4 dipilih lewat Satu Set, label bingkai tetap tampil normal. Tambah set-only baru: beri `so:1` pada opsinya. Versi app v18.34. Perbarui bagian 1.
- **29 Nov 2026 (4)** — Fitur **Prompt Foto 2-4 karakter** (`foto-dua-karakter.js`, file baru, dimuat setelah `foto-pov-tangan-lewati-sudut-kamera.js`, jadi pembungkus terluar untuk `fAddRef`, `fRemoveRef`, `fRenderList`, `fUpdateCounters`, `fKonfirmRef`, `fRenderSummary`, `fActiveSteps`, `fResetFrom`, `_fBuildPromptJSON`). Step Subjek Foto (f0) disembunyikan dan terisi otomatis "hijab" (tidak ditulis ke prompt; `Subject:` dan field `subject` dibuang kecuali mode Produk Saja). Mode 2+ karakter menolak foto Pose, Objek, Outfit AI. Tambah/ubah teks prompt multi karakter di `mcTransform()`.
- **29 Nov 2026 (5)** — Teks prompt dibuat **netral gender** di `foto-susun-prompt.js`: mode Template Pose (`_fBuildPoseTemplateJSON`) kini memakai "person / their / them", `head covering`, dan `facial features, skin tone, and hair` (tanpa woman/man/hijab, tanpa field `subject`); kalimat scarf di `_fFacelessRuleText` tidak lagi bergantung subjek dan tidak menyebut hijab; `subjekDesc` di `_fBuildPromptJSON` jadi `a person` (dibuang oleh `foto-dua-karakter.js` kecuali mode Produk Saja).
