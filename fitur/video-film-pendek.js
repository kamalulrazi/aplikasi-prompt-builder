// fitur/video-film-pendek.js — "Bikin Film Pendek" (tab Akun & Panduan).
// User mengisi pemain dan dialog sekali, lalu dapat dua prompt:
//   1) foto storyboard  2) video (storyboard jadi foto 1).
// Dialog boleh diketik sendiri atau dibuat AI (Gemini). Gambar/video dibuat user di Google Flow.
// S.dialog = adegan 1, S.lanjut = daftar adegan lanjutan [{id,tutup,baris:[]}].
//
// DETIK (20 Des 2026, permintaan user): "detik" SELALU dihitung otomatis dari jumlah kata
// (KATA_PER_DETIK kata = 1 detik), dihitung ulang realtime tiap user mengetik (lihat
// detikMulai()/tandaiDetik()), BUKAN dari urutan baris. 1 baris TIDAK SAMA DENGAN 1 detik:
// satu baris dialog boleh berisi kata berapa pun, dan tombol "Tambah baris" hanya menambah satu
// baris dialog kosong — jumlah baris dibatasi oleh MAKS_KATA (bukan MAKS_BARIS), sebab cuma
// jumlah kata yang membatasi durasi. BARIS_ADEGAN (8 baris x KATA_PER_DETIK kata = 24 kata = 8 detik) dipakai KHUSUS
// oleh AI: tiap adegan buatan AI dibuat pas segitu (lihat jalankanAI()). AI sekarang menulis SATU CERITA UTUH: user cukup memilih
// jumlah adegan (stepper "Adegan" di panel AI, maks MAKS_ADEGAN) dan semua adegan dibuat bersambung.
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
//  - Video 8 detik = dialog maksimal 24 kata, dan setiap kata dialog diberi nomor.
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
  var KATA_PER_DETIK=3, MAKS_KATA=24, MAKS_BARIS=8, BARIS_ADEGAN=8, MAKS_ADEGAN=8, MAKS_PEMAIN=6, MAKS_SUARA=120, MAKS_RIWAYAT=10, KUNCI='pb_film_draft_v1', KUNCI_PEMAIN='pb_film_pemain_v1', SISI_FOTO=360;
  var halaman=null, S=null, foto={}, fotoLokasi='', prompts=[], SIBUK=false, galatAI='', fotoProses=[]; // foto = {idPemain: data URL kecil}; fotoProses = foto yang sedang dikecilkan
  // keadaan tampilan saja (tidak disimpan di draf)
  var sibukPemain={}; // {idPemain:true} selama tombol "Dibantu AI" di kartu pemain itu sedang menulis deskripsi
  var revisiBuka=null, revisiTeks={}, sibukRevisi=null; // revisi adegan: kunci adegan yang panel revisinya terbuka (0 = adegan 1, selain itu id adegan lanjutan), teks permintaan per adegan, kunci adegan yang sedang direvisi AI
  var menuBuka=false, aiBuka=false, pemainBuka=false, promptBuka={}, geserSetelah=null, edit=null, dasar=[], ubahan={}, tabAdegan={}; // edit = {idx,teks,galat} selama editor prompt terbuka; dasar = prompt buatan aplikasi; ubahan = {idx:{dasar,teks}}; tabAdegan = {noAdegan-1: 'foto'|'video'} ikon yang sedang aktif di tiap kartu adegan (kosong = 'foto')
  // warna tiap pemain menurut urutannya: bulatan foto, nama pembicara, dan nomor kata
  var WARNA=['217,184,118','125,183,240','242,155,181','116,211,174','185,160,245','244,166,114'];

  // GERAKAN DALAM KURUNG (permintaan user, 20 Des 2026): isi dialog boleh memuat gerakan/ekspresi pemain dalam tanda kurung, mis.
  // "(aleena menatap jendela mendengarkan)". Pemain yang sedang mendengarkan boleh hanya berisi gerakan; kalau ia berbicara, ucapannya ikut ditulis
  // ("(menatap jendela) ucapan"). Tulisan dalam kurung tidak dihitung sebagai kata (kata()), jadi batas 24 kata tetap hanya untuk ucapan.
  // Dipakai AI cerita dan AI revisi: ucapan di luar kurung PALING BANYAK KATA_PER_DETIK kata per baris (0 = baris gerakan saja).
  var ATURAN_UCAPAN='Isi "teks" adalah ucapan, paling banyak '+KATA_PER_DETIK+' kata di luar kurung, dan kebanyakan baris sebaiknya tepat '+KATA_PER_DETIK+' kata. '
    +'Boleh menyelipkan gerakan atau ekspresi pemain dalam tanda kurung kalau pas dengan suasana, singkat saja, contoh: (aleena menatap jendela mendengarkan). '
    +'Pemain yang sedang mendengarkan atau diam boleh hanya berisi gerakan dalam kurung tanpa ucapan; kalau pemain itu sedang berbicara, tulis ucapannya juga, contoh: (menatap jendela) lalu ucapannya. '
    +'Tulisan dalam kurung tidak dihitung sebagai kata. ';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

  // ── ikon (garis tipis, warna ikut teks) ─────────────────────────
  function ik(isi,kelas){return '<svg class="pb-fp-i'+(kelas?' '+kelas:'')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+isi+'</svg>';}
  var IKON={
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
    putar:ik('<path d="M12 3a9 9 0 1 0 9 9"/>','pb-fp-spin')
  };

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
  function kosong(){
    var t=muatPemainTersimpan(), p=[], i;
    if(t.length){for(i=0;i<t.length;i++)p.push({id:i+1,nama:t[i].nama,deskripsi:t[i].deskripsi,suara:t[i].suara});}
    else p=[{id:1,nama:''},{id:2,nama:''}];
    return {urut:p.length+1,pemain:p,dialog:[{id:p.length+1,siapa:1,teks:''}],tahap:'isi',jadi:false,lanjut:[]};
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
  // detik mulai tiap baris, dihitung dari jumlah kata baris-baris SEBELUMNYA (realtime, bukan urutan baris).
  // mulai baris ini = akhir baris sebelumnya, supaya waktunya nyambung (tidak tumpang tindih/ada celah)
  function detikMulai(daftar){
    var r=[],w=0,akhir=0;
    daftar.forEach(function(d){r.push(akhir);w+=kata(d.teks).length;akhir=Math.ceil(w/KATA_PER_DETIK);});
    return r;
  }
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
  // bicara ATAU disebut "... ke ..." di dialog ADEGAN ITU, bukan semua pemain yang pernah diisi/disimpan. Supaya kalau
  // dialog sebuah adegan cuma melibatkan 2 dari 5 pemain, hanya 2 pemain itu yang ikut masuk prompt (nomor foto-nya tetap
  // urut rapi dari [mulai], tidak bolong). Urutan fallback ke semua pemain hanya kalau daftarnya kosong (tidak seharusnya
  // terjadi, sebab "Buat prompt" mewajibkan tiap adegan terisi dulu). Prompt FOTO (storyboard) tidak dipengaruhi — storyboard
  // tetap menampilkan semua pemain, sebab itu memang menetapkan siapa saja yang ada di lokasi itu.
  function pemainDipakai(daftar){
    var d=daftar||barisTerisi(), ids={};
    d.forEach(function(x){ids[x.siapa]=1;if(x.kepada)ids[x.kepada]=1;});
    var r=S.pemain.filter(function(p){return ids[p.id];});
    return r.length?r:S.pemain;
  }
  function dialog(daftar){return 'dialog:\n'+(daftar||barisTerisi()).map(function(d){return hurufBesar(nama(d.siapa).replace(/\s+/g,''))+': '+d.teks.trim();}).join('\n\n');}
  function dd(n){return (n<10?'0':'')+n;}
  // prompt foto: tabel Detik/Dialog, detik dihitung dari jumlah kata (KATA_PER_DETIK kata = 1 detik), "Nama ke nama:" kalau ada tujuannya
  function dialogFoto(daftar){
    var list=daftar||barisTerisi(), w=0, akhir=0;
    return 'Detik\tDialog\n'+list.map(function(d){
      var ke=d.kepada&&d.kepada!==d.siapa&&cari(S.pemain,d.kepada)?' ke '+nama(d.kepada):'';
      var mulai=akhir;
      w+=kata(d.teks).length;akhir=Math.max(mulai+1,Math.ceil(w/KATA_PER_DETIK));
      return '00:'+dd(mulai)+'\u201300:'+dd(akhir)+'\t'+hurufBesar(nama(d.siapa).replace(/\s+/g,''))+ke+': '+d.teks.trim();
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
    foto:'bikin foto storyboard yang dimana karakter [karakter] berada dalam lokasi foto [lokasi].\n\n\n[pemain]\n\n[dialog]',
    video:'kita akan buat film pendek, adegan nya sudah aku berikan yaitu foto 1, itu adalah storyboard, jadi kerjakan dengan super serius supaya bisa menghasilkan adegan yang sesuai dengan storyboard.\n\n[pemain]\n\n[dialog]\n\nmusik: jangan berikan musik apapun.',
    lanjut:'lanjutkan adegan story board dari foto [storyboard] yang kukirim\n\n[pemain]\n\n[dialog]'
  };
  var TOKEN_TPL={foto:['karakter','lokasi','pemain','dialog'],video:['pemain','dialog'],lanjut:['storyboard','pemain','dialog']};
  var RE_TOKEN=/\[(karakter|lokasi|storyboard|pemain|dialog)\]/g;
  // urutan kartu di halaman hasil: 0 foto, 1 video, lalu berpasangan: foto lanjutan (genap), video lanjutan (ganjil)
  function jenisPrompt(idx){return idx===0?'foto':(idx===1||idx%2===1)?'video':'lanjut';}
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
  // PROMPT FOTO STORYBOARD JUGA DIFILTER (permintaan user, 20 Des 2026): tadinya foto storyboard sengaja dibiarkan
  // menampilkan SEMUA pemain (alasannya: storyboard menetapkan siapa saja yang hadir di lokasi itu). User minta disamakan
  // dengan video: kalau dialog adegan itu cuma melibatkan 2 dari 5 pemain, foto storyboard-nya pun cuma memuat 2 itu.
  function promptFoto(){
    var l=pemainDipakai(barisTerisi());
    return rakit('foto',{karakter:nomorKarakter(l.length),lokasi:String(l.length+1),pemain:daftarFoto(1,false,l),dialog:dialogFoto()});
  }
  function promptVideo(daftar){
    return rakit('video',{pemain:daftarFoto(2,true,pemainDipakai(daftar)),dialog:dialog(daftar)});
  }

  // prompt foto lanjutan adegan: storyboard adegan sebelumnya = foto setelah pemain yang dipakai adegan ini
  function promptLanjut(daftar){
    var l=pemainDipakai(daftar);
    return rakit('lanjut',{storyboard:String(l.length+1),pemain:daftarFoto(1,false,l),dialog:dialogFoto(daftar)});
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
    var h=el.scrollHeight+2;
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
  function opsiPemain(pilih){
    return S.pemain.map(function(p){return '<option value="'+p.id+'"'+(p.id===pilih?' selected':'')+'>'+esc(nama(p.id))+'</option>';}).join('');
  }
  function opsiKe(pilih){
    return '<option value="0">—</option>'+opsiPemain(pilih);
  }
  function htmlAtas(judul,kembali,denganMenu){
    return '<div class="pb-fp-atas"><button type="button" class="pb-fp-kembali" data-aksi="kembali">'+IKON.kembali+'<span>'+kembali+'</span></button>'
      +(denganMenu?'<button type="button" class="pb-fp-menu'+(menuBuka?' on':'')+'" data-aksi="menu" aria-label="Menu" aria-expanded="'+(menuBuka?'true':'false')+'">'+IKON.titik+'</button>':'')
      +'</div>'
      +(denganMenu?'<div class="pb-fp-menu-isi"'+(menuBuka?'':' hidden')+'><button type="button" class="pb-fp-chip" data-aksi="contoh">Isi pakai contoh</button>'
        +'<button type="button" class="pb-fp-chip" data-aksi="baru">Mulai baru</button></div>':'')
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
    return '<label class="pb-fp-kartu pb-fp-lokasi" aria-label="Foto lokasi">'+tileFoto(fotoLokasi,IKON.pin,pemainDipakai(barisTerisi()).length+1,'lok')
      +'<span class="pb-fp-lok-teks">'+(fotoLokasi?'Ganti foto':'Tambah foto')+'</span>'
      +'<input type="file" accept="image/*" data-foto="lokasi"></label>';
  }
  // satu baris dialog. aw = '' (adegan pertama) atau 'l-' (adegan lanjutan). mulai = detik mulai baris ini (realtime)
  function htmlBaris(d,i,aw,bisaHapus,mulai){
    return '<div class="pb-fp-baris" style="--pcr:'+warna(d.siapa)+'"><div class="pb-fp-baris-atas">'
      +'<label class="pb-fp-pil pb-fp-siapa"><i class="pb-fp-titik"></i><select data-'+aw+'siapa="'+d.id+'" aria-label="Siapa yang bicara di baris '+(i+1)+'">'+opsiPemain(d.siapa)+'</select>'+IKON.bawah+'</label>'
      +'<span class="pb-fp-ke" aria-hidden="true">'+IKON.panah+'</span>'
      +'<label class="pb-fp-pil pb-fp-kepada"><select data-'+aw+'kepada="'+d.id+'" aria-label="Bicara ke siapa di baris '+(i+1)+'">'+opsiKe(d.kepada||0)+'</select>'+IKON.bawah+'</label>'
      +(bisaHapus?'<button type="button" class="pb-fp-x" data-'+aw+'hapus-baris="'+d.id+'" aria-label="Hapus baris '+(i+1)+'">'+IKON.silang+'</button>':'')
      +'</div><div class="pb-fp-teks-baris"><span class="pb-fp-detik" data-'+aw+'detik="'+d.id+'">00:'+dd(mulai)+'</span>'
      +'<input type="text" class="pb-fp-in pb-fp-teks" data-'+aw+'teks="'+d.id+'" value="'+esc(d.teks)+'" placeholder="Ketik dialog" aria-label="Dialog baris '+(i+1)+'" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="next"></div>'
      +'<div class="pb-fp-kata" data-'+aw+'kata="'+d.id+'"></div></div>';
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
  // satu adegan = satu kartu: judul, hitungan kata, baris dialog. a = adegan lanjutan (kosong untuk adegan pertama)
  function htmlAdegan(no,daftar,aw,a){
    var lc=lencanaAkhir(a);
    var mulai=detikMulai(daftar);
    return '<section class="pb-fp-kartu pb-fp-adegan" data-adegan="'+(a?a.id:0)+'"><div class="pb-fp-adegan-atas">'
      +'<span class="pb-fp-adegan-judul">Adegan '+no+'</span>'+(lc?'<span class="pb-fp-lencana">'+lc+'</span>':'')
      +'<span class="pb-fp-hitung" data-hitung></span>'
      +(a?'<button type="button" class="pb-fp-x" data-hapus-adegan="'+a.id+'" aria-label="Hapus adegan '+no+'">'+IKON.sampah+'</button>':'')
      +'</div><div class="pb-fp-garis"><u></u></div>'
      +daftar.map(function(d,i){return htmlBaris(d,i,aw,!!(aw||daftar.length>1),mulai[i]);}).join('')
      +(daftar.length<MAKS_KATA?'<button type="button" class="pb-fp-tambah" data-aksi="'+(a?'tambah-baris-l" data-ad="'+a.id:'tambah-baris')+'">'+IKON.plus+'<span>Tambah baris</span></button>':'')
      +htmlRevisi(a?a.id:0,no) // selalu ada: adegan yang baru diketik tidak digambar ulang, jadi tombolnya tidak boleh bergantung pada isi saat digambar
      +'</section>';
  }
  // ── REVISI ADEGAN (permintaan user, 20 Des 2026) ────────────────────────────
  // Tiap adegan yang sudah terisi (diketik sendiri atau buatan AI) punya tombol "Revisi". User menulis perubahan yang diinginkan, AI menulis ulang
  // HANYA adegan itu (dialognya diganti), dengan tetap nyambung ke adegan sebelum dan sesudahnya yang sudah ada. Adegan lain, tanda Penutup/Bersambung,
  // dan pemain tidak berubah. Lihat revisiAdegan(). Kunci adegan: 0 = adegan 1 (S.dialog), selain itu id adegan lanjutan.
  function htmlRevisi(k,no){
    var buka=revisiBuka===k, sb=sibukRevisi===k;
    return '<div class="pb-fp-ai-baris pb-fp-rev-baris"><button type="button" class="pb-fp-ai-pemain pb-fp-rev-btn'+(buka?' on':'')+'" data-aksi="revisi-buka" data-rev-k="'+k+'" aria-expanded="'+(buka?'true':'false')+'">'+IKON.ai+'<span>Revisi</span></button>'
      +'<span class="pb-fp-rw-w" data-rw-w="a:'+k+'">'+htmlNav('a:'+k,rwAdegan(k))+'</span></div>'
      +(buka?'<div class="pb-fp-rev"><textarea class="pb-fp-in" data-rev="'+k+'" rows="2" maxlength="400" placeholder="Perubahan" aria-label="Revisi adegan '+no+'" spellcheck="false"'+(sb?' disabled':'')+'>'+esc(revisiTeks[k]||'')+'</textarea>'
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
  // User hanya memilih jumlah adegan (S.jmlAdegan, 1..MAKS_ADEGAN) dan menulis arah cerita. AI menulis SELURUH cerita sekaligus:
  // tiap adegan 8 detik (BARIS_ADEGAN baris x KATA_PER_DETIK kata), adegan berikutnya melanjutkan tepat dari ujung adegan sebelumnya
  // (tempat, suasana, dan percakapan nyambung), adegan terakhir menamatkan cerita. Hasilnya MENGGANTI semua dialog yang ada
  // (adegan 1 = S.dialog, sisanya = S.lanjut). Tombol AI hanya ada di halaman isian.
  // AKHIR CERITA (permintaan user, 20 Des 2026): S.akhir = 'tutup' (default, cerita tamat, adegan terakhir bertanda Penutup) atau 'sambung'
  // (adegan terakhir sengaja menggantung dan bertanda Bersambung: tutup/sambung disimpan per adegan di a.tutup/a.sambung, adegan 1 di S.tutup1/S.sambung1).
  // Kalau adegan terakhir bertanda Bersambung, tombol AI berubah jadi "Lanjutkan cerita": AI membaca cerita sebelumnya dan MENAMBAH adegan baru
  // dari titik menggantung itu (adegan lama tidak diganti, arah cerita boleh kosong); selain itu AI membuat cerita baru yang mengganti semua dialog.
  function htmlAI(){
    if(!aiBuka&&!SIBUK)return '';
    var mati=SIBUK?' disabled':'', jml=S.jmlAdegan||3, akhir=S.akhir==='sambung'?'sambung':'tutup', lanjutCerita=bisaLanjutCerita();
    return '<div class="pb-fp-kartu pb-fp-ai">'
      +'<textarea class="pb-fp-in" data-arah rows="2" maxlength="500" placeholder="Arah cerita" aria-label="Arah cerita" spellcheck="false">'+esc(S.arah||'')+'</textarea>'
      +'<div class="pb-fp-durasi"><span class="pb-fp-lbl">Adegan</span><div class="pb-fp-step">'
      +'<button type="button" data-aksi="jml-kurang" aria-label="Kurangi adegan"'+(jml<=1||SIBUK?' disabled':'')+'>'+IKON.kurang+'</button>'
      +'<b data-jml-nilai>'+jml+' adegan</b>'
      +'<button type="button" data-aksi="jml-tambah" aria-label="Tambah adegan"'+(jml>=MAKS_ADEGAN||SIBUK?' disabled':'')+'>'+IKON.plus+'</button></div>'
      +'<span class="pb-fp-kecil" data-jml-detik>'+jml*BARIS_ADEGAN+' detik</span></div>'
      +'<div class="pb-fp-durasi"><span class="pb-fp-lbl">Akhir</span><div class="pb-fp-seg">'
      +'<button type="button" data-aksi="akhir-tutup" aria-pressed="'+(akhir==='tutup'?'true':'false')+'" class="'+(akhir==='tutup'?'on':'')+'"'+mati+'>Penutup</button>'
      +'<button type="button" data-aksi="akhir-sambung" aria-pressed="'+(akhir==='sambung'?'true':'false')+'" class="'+(akhir==='sambung'?'on':'')+'"'+mati+'>Bersambung</button></div></div>'
      +'<div class="pb-fp-err" data-err-ai role="alert">'+esc(galatAI)+'</div>'
      +'<button type="button" class="pb-fp-emas" data-aksi="ai-lanjut"'+mati+'>'+(SIBUK?IKON.putar+'<span>AI sedang menulis...</span>':'<span>'+(lanjutCerita?'Lanjutkan cerita':'Buat cerita')+'</span>')+'</button></div>';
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
    if(sibukRevisi!==null||SIBUK||Object.keys(sibukPemain).length)return;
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
        var ke=d.kepada&&d.kepada!==d.siapa&&cari(S.pemain,d.kepada)?' ke '+nama(d.kepada):'';
        return nama(d.siapa)+ke+': '+d.teks.trim();
      }).join('\n');
    }).filter(Boolean).join('\n\n');
    var tanda=semua[pos].tanda;
    var sistem='Kamu penulis dialog film pendek berbahasa Indonesia sehari-hari. Tugasmu merevisi SATU adegan sesuai permintaan user. '
      +'Tulis ulang HANYA adegan nomor '+(pos+1)+', adegan lain jangan diubah dan jangan ditulis ulang. '
      +'Adegan hasil revisi harus tetap nyambung dengan cerita yang sudah ada: awalnya melanjutkan tepat dari ujung adegan sebelumnya (kalau ada), '
      +'akhirnya mengarah mulus ke awal adegan sesudahnya (kalau ada), tanpa lompatan tempat atau suasana dan tanpa mengulang dialog adegan lain. '
      +(tanda==='tutup'?'Adegan ini penutup cerita, jadi akhirnya tetap menyelesaikan cerita. ':(tanda==='sambung'?'Adegan ini sengaja menggantung (bersambung), jadi akhirnya tetap menggantung. ':''))
      +'Ikuti permintaan user sejauh tidak merusak kesinambungan itu. Pakai hanya nama pemain yang diberikan. '
      +'Balas HANYA JSON array berisi satu adegan: [{"siapa":"nama","kepada":"nama atau kosong","teks":"ucapan"}]. '
      +'Tepat '+BARIS_ADEGAN+' objek, 1 objek = 1 detik. '+ATURAN_UCAPAN;
    var isi='Pemain:\n'+S.pemain.map(function(p){return '- '+p.nama.trim()+(deskripsi(p)?': '+deskripsi(p):'')+(suaraPemain(p)?' (suara: '+suaraPemain(p)+')':'');}).join('\n')
      +'\n\nCerita saat ini:\n'+cerita+'\n\nPermintaan revisi untuk adegan '+(pos+1)+': '+minta;
    var jumlah=function(sc){return sc.reduce(function(n,o){return n+kata(o.teks).length;},0);};
    var pas=function(sc){return sc.length===BARIS_ADEGAN&&sc.every(function(o){return kata(o.teks).length<=KATA_PER_DETIK;});};
    sibukRevisi=k;gambar();
    try{
      var hasil=null, tambahan='', lebih=false;
      for(var coba=0;coba<2;coba++){
        var r=await _vbStreamClaudeJSONWithRetryModel(PB_AI_MODELS.gemini.id,[{text:isi+tambahan}],null,null,sistem,false,2048,50000);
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
        tambahan='\n\nPENTING: balas satu adegan saja, tepat '+BARIS_ADEGAN+' objek, ucapan di luar kurung setiap teks paling banyak '+KATA_PER_DETIK+' kata (total maksimal '+MAKS_KATA+' kata).';
      }
      if(!hasil)throw new Error(lebih?'Hasil AI kelebihan kata, coba lagi.':'Jawaban AI tidak terbaca, coba lagi.');
      var adBaru=k?cari(S.lanjut,k):null;
      if(S!==sesi||S.tahap!=='isi'||(k&&!adBaru))return; // isian sudah berganti selama AI menulis
      var idNama=function(n){var x=String(n||'').trim().toLowerCase();var p=S.pemain.filter(function(q){return q.nama.trim().toLowerCase()===x;})[0];return p?p.id:0;};
      var baru=hasil.map(function(o,i){return {id:idBaru(),siapa:idNama(o.siapa)||S.pemain[i%S.pemain.length].id,kepada:idNama(o.kepada),teks:String(o.teks).trim()};});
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
  function mintaAI(){
    if(SIBUK||sibukRevisi!==null)return;
    var arah=String(S.arah||'').trim(), lanjutCerita=bisaLanjutCerita();
    var namaKosong=S.pemain.some(function(p){return !p.nama.trim();});
    galatAI=(!arah&&!lanjutCerita)?'Isi arah ceritanya dulu.':(namaKosong?'Isi semua nama pemain dulu.':'');
    if(galatAI){
      var kn=null;
      if((arah||lanjutCerita)&&namaKosong){pemainBuka=true;kn=S.pemain.filter(function(p){return !p.nama.trim();})[0];} // kolom nama tersembunyi: dibuka dulu
      gambar();
      if(kn){var en=cariEl('[data-nama="'+kn.id+'"]');if(en){en.classList.add('salah');geserKe(en);}}
      return;
    }
    var ada=S.dialog.concat(semuaLanjut()).some(function(d){return d.teks.trim();});
    if(ada&&!lanjutCerita)tanya('Dialog yang sudah ada akan diganti cerita baru.','Ya, buat cerita',jalankanAI);
    else jalankanAI();
  }
  async function jalankanAI(){
    if(SIBUK)return;
    var arah=String(S.arah||'').trim(), jml=S.jmlAdegan||3, sesi=S, sambung=S.akhir==='sambung', lanjutCerita=bisaLanjutCerita(), sebelum=lanjutCerita?teksAdegan():'';
    var sistem='Kamu penulis dialog film pendek berbahasa Indonesia sehari-hari. '
      +(lanjutCerita?'Lanjutkan cerita yang sudah ada dengan '+jml+' adegan baru yang bersambung: adegan pertama mulai tepat dari ujung dialog terakhir cerita sebelumnya, ':'Tulis SATU cerita utuh dalam '+jml+' adegan yang bersambung: adegan pertama membuka cerita, ')
      +'adegan berikutnya melanjutkan tepat dari ujung adegan sebelumnya (tempat, suasana, dan percakapan nyambung, tanpa lompatan dan tanpa mengulang dialog), '
      +(sambung?'adegan terakhir BERHENTI MENGGANTUNG di momen tegang atau pertanyaan yang belum terjawab, jangan menyelesaikan cerita, supaya bisa dilanjutkan nanti. ':'adegan terakhir menyelesaikan cerita. ')
      +'Balas HANYA JSON array berisi '+jml+' array adegan, tanpa teks lain: [[{"siapa":"nama","kepada":"nama atau kosong","teks":"ucapan"}]]. '
      +'Tiap adegan tepat '+BARIS_ADEGAN+' objek, 1 objek = 1 detik. '+ATURAN_UCAPAN+'Pakai hanya nama pemain yang diberikan.';
    var isi='Pemain:\n'+S.pemain.map(function(p){return '- '+p.nama.trim()+(deskripsi(p)?': '+deskripsi(p):'')+(suaraPemain(p)?' (suara: '+suaraPemain(p)+')':'');}).join('\n')
      +(sebelum?'\n\nCerita sebelumnya:\n'+sebelum:'')+(arah?'\n\nArah cerita: '+arah:'')+'\n\nJumlah adegan: '+jml;
    var pas=function(sc){return sc.length===BARIS_ADEGAN&&sc.every(function(o){return kata(o.teks).length<=KATA_PER_DETIK;});};
    SIBUK=true;gambar();
    try{
      var hasil=null, tambahan='';
      for(var coba=0;coba<2;coba++){
        var r=await _vbStreamClaudeJSONWithRetryModel(PB_AI_MODELS.gemini.id,[{text:isi+tambahan}],null,null,sistem,false,Math.min(8192,1024+jml*600),45000+jml*8000);
        if(!r||!r.resp||!r.resp.ok)throw new Error('AI gagal ('+((r&&r.resp&&r.resp.status)||'jaringan')+'), coba lagi.');
        var t=JSON.parse(r.rawText).candidates[0].content.parts[0].text, m=t.match(/\[[\s\S]*\]/), arr=null;
        try{arr=JSON.parse(m[0]);}catch(e){}
        var sc=(Array.isArray(arr)?arr:[]).filter(Array.isArray).map(function(a){
          return a.filter(function(o){return o&&String(o.teks||'').trim();}).slice(0,BARIS_ADEGAN);
        }).filter(function(a){return a.length;}).slice(0,jml);
        if(sc.length&&(!hasil||sc.length>=hasil.length))hasil=sc; // simpan percobaan terbaik
        if(sc.length===jml&&sc.every(pas))break;
        tambahan='\n\nPENTING: harus tepat '+jml+' adegan, tiap adegan tepat '+BARIS_ADEGAN+' objek, dan ucapan di luar kurung setiap teks paling banyak '+KATA_PER_DETIK+' kata.';
      }
      if(!hasil)throw new Error('Jawaban AI tidak terbaca, coba lagi.');
      if(S!==sesi)return;
      var idNama=function(n){var x=String(n||'').trim().toLowerCase();var p=S.pemain.filter(function(q){return q.nama.trim().toLowerCase()===x;})[0];return p?p.id:0;};
      var daftar=hasil.map(function(a){return a.map(function(o,i){return {id:idBaru(),siapa:idNama(o.siapa)||S.pemain[i%S.pemain.length].id,kepada:idNama(o.kepada),teks:String(o.teks).trim()};});});
      var akhirBaru=function(i,n){return i===n-1;}; // adegan paling akhir diberi tanda sesuai pilihan akhir
      var sebelumC=fotoCerita();
      if(lanjutCerita){
        // sambung dari cerita yang menggantung: adegan lama tetap, adegan baru ditambah di belakangnya
        S.tutup1=false;S.sambung1=false;S.lanjut=adeganIsi();
        S.lanjut.forEach(function(a){a.tutup=false;a.sambung=false;});
        var awalBaru=S.lanjut.length;
        daftar.forEach(function(b,i){S.lanjut.push({id:idBaru(),tutup:!sambung&&akhirBaru(i,daftar.length),sambung:sambung&&akhirBaru(i,daftar.length),baris:b});});
        geserSetelah='[data-adegan="'+S.lanjut[awalBaru].id+'"]';
      }else{
        S.dialog=daftar[0];S.tutup1=!sambung&&daftar.length===1;S.sambung1=sambung&&daftar.length===1;
        S.lanjut=daftar.slice(1).map(function(b,i,sisa){return {id:idBaru(),tutup:!sambung&&akhirBaru(i,sisa.length),sambung:sambung&&akhirBaru(i,sisa.length),baris:b};});
        S.jadi=false;tabAdegan={};S.rwAdegan={};geserSetelah='[data-adegan="0"]'; // adegan baru: riwayat revisi adegan lama tidak berlaku lagi
      }
      catatRwUmum(rwCerita(true),sebelumC,ceritaIsi(sebelumC),fotoCerita());
      var meleset=daftar.length!==jml||!hasil.every(pas);
      galatAI='';S.arah='';aiBuka=false;simpan();
      if(typeof showToast==='function')showToast(meleset?'Cerita dibuat. Sebagian baris belum pas, silakan rapikan.':(lanjutCerita?'Cerita dilanjutkan.':'Cerita dibuat.'));
    }catch(e){galatAI=(e&&e.message)||'AI gagal, coba lagi.';geserSetelah=null;}
    finally{
      SIBUK=false;
      if(terbuka()){
        gambar();
        if(geserSetelah){var el=cariEl(geserSetelah);if(el)geserKe(el);}
      }
      geserSetelah=null;
    }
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
  // ikon pemilih di kepala kartu adegan: ikon 1 = storyboard (prompt foto), ikon 2 = video. sc = nomor adegan - 1
  function tombolTab(sc,jenis,on,kunci){
    var judul=jenis==='foto'?'Storyboard':'Video';
    return '<button type="button" class="pb-fp-tab-b'+(on?' on':'')+(kunci?' kunci':'')+'" data-tab="'+sc+':'+jenis+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+judul+'" title="'+judul+'"'+(kunci?' aria-disabled="true"':'')+'>'
      +(jenis==='foto'?IKON.storyboard:IKON.video)+(kunci?IKON.gembokKecil:'')+'</button>';
  }
  // satu adegan = SATU kartu bernomor dengan dua ikon (storyboard, video); isi di bawah ikon mengikuti ikon yang aktif.
  // o: no, sc (= no - 1), judul, lencana, foto {slots, idx, tombolJadi}, video {slots, idx, ket}, kunciVideo, kunciSemua
  // DIALOG DI ATAS PROMPT (permintaan user, 20 Des 2026): di tiap kartu hasil (storyboard maupun video), tepat di atas kotak prompt,
  // tampil dialog adegan itu dalam SATU kolom (tidak dipisah kotak per pemain): hanya nama pemain + ucapannya, TANPA detik dan tanpa kata "ke". Diambil dari dialog adegan (bukan dari
  // prompt yang diedit lewat pensil). Kotak prompt sendiri tertutup secara bawaan; dibuka dengan panah ke kanan (promptBuka).
  function htmlDialogHasil(daftar){
    if(!daftar||!daftar.length)return '';
    return '<div class="pb-fp-dlg">'+daftar.map(function(d){
      return '<p class="pb-fp-dlg-b" style="--pcr:'+warna(d.siapa)+'"><b>'+esc(hurufBesar(nama(d.siapa)))+':</b><span>'+esc(d.teks.trim())+'</span></p>';
    }).join('')+'</div>';
  }
  function langkah(o){
    var lencana=o.lencana?'<span class="pb-fp-lencana">'+o.lencana+'</span>':'';
    if(o.kunciSemua)return '<div class="pb-fp-langkah kunci" aria-disabled="true"><div class="pb-fp-lk-atas"><span class="pb-fp-no">'+o.no+'</span>'
      +'<span class="pb-fp-lk-judul">'+o.judul+'</span>'+lencana+IKON.gembok+'</div></div>';
    var aktif=(tabAdegan[o.sc]==='video'&&!o.kunciVideo)?'video':'foto';
    var b=o[aktif], sudah=!!(o.foto.tombolJadi&&S.jadi), buka=!!promptBuka[b.idx];
    return '<section class="pb-fp-langkah'+(sudah?' sudah':'')+'" data-langkah="'+o.no+'"><div class="pb-fp-lk-atas">'
      +'<span class="pb-fp-no">'+(sudah?IKON.centang:o.no)+'</span><span class="pb-fp-lk-judul">'+o.judul+'</span>'+lencana
      +(b.ket?'<span class="pb-fp-lk-ket">'+b.ket+'</span>':'')
      +'<div class="pb-fp-tab">'+tombolTab(o.sc,'foto',aktif==='foto',false)+tombolTab(o.sc,'video',aktif==='video',!!o.kunciVideo)+'</div></div>'
      +'<div class="pb-fp-up-label">Upload foto</div><div class="pb-fp-up">'+b.slots+'</div>'
      +htmlDialogHasil(o.dlg)
      +((edit&&edit.idx===b.idx)?htmlEditor(b.idx)
        :'<div class="pb-fp-pre-bungkus'+(buka?' buka':'')+'" data-pre="'+b.idx+'">'
        +'<button type="button" class="pb-fp-lihat" data-lihat="'+b.idx+'" aria-expanded="'+(buka?'true':'false')+'"><span>Prompt</span>'+IKON.maju+'</button>'
        +'<div class="pb-fp-pre-isi"><pre>'+esc(prompts[b.idx])+'</pre></div></div>'
        +'<div class="pb-fp-aksi"><button type="button" class="pb-fp-emas" data-salin="'+b.idx+'">'+IKON.salin+'<span>Salin prompt</span></button>'+TOMBOL_FLOW+tombolPensil(b.idx)+'</div>')
      +(b.tombolJadi?'<button type="button" class="pb-fp-jadi'+(sudah?' sudah':'')+'" data-aksi="jadi" aria-pressed="'+(sudah?'true':'false')+'"'+(sudah?' disabled':'')+'>'+(sudah?IKON.centang:IKON.lingkaran)+'<span>Storyboard sudah jadi</span></button>':'')
      +'</section>';
  }
  function htmlHasil(){
    // pemainSlot(mulai,daftarPemain): daftarPemain WAJIB diisi sekarang dengan hasil pemainDipakai() yang sama persis
    // dengan yang dipakai teks promptnya (lihat promptFoto()/promptLanjut()/promptVideo()) — supaya kotak "Upload foto"
    // (jumlah dan nomornya) selalu cocok dengan pemain yang benar-benar disebut di prompt itu, baik tab storyboard
    // maupun tab video (permintaan user, 20 Des 2026).
    var pemainSlot=function(mulai,daftarPemain){return daftarPemain.map(function(p,i){return slot(i+mulai,foto[p.id],IKON.orang,nama(p.id));}).join('');};
    var h=htmlAtas('Prompt siap','Ubah isian',false);
    var l1=pemainDipakai(barisTerisi());
    h+=langkah({no:1,sc:0,judul:'Adegan 1',
      foto:{slots:pemainSlot(1,l1)+slot(l1.length+1,fotoLokasi,IKON.pin,'Lokasi'),idx:0,tombolJadi:true},
      video:{slots:slot(1,'',IKON.gambar,'Storyboard')+pemainSlot(2,l1),idx:1,ket:'8 detik'},
      dlg:barisTerisi(),kunciVideo:!S.jadi});
    adeganIsi().forEach(function(a,i){
      var f=2+i*2, len=lencanaAkhir(a), b=terisi(a.baris), lb=pemainDipakai(b);
      h+=langkah({no:i+2,sc:i+1,judul:'Adegan '+(i+2),lencana:len,
        foto:{slots:pemainSlot(1,lb)+slot(lb.length+1,'',IKON.gambar,'Storyboard'),idx:f},
        video:{slots:slot(1,'',IKON.gambar,'Storyboard')+pemainSlot(2,lb),idx:f+1},
        dlg:b,kunciSemua:!S.jadi});
    });
    return h+htmlAksiBawah(false);
  }

  // ── hitungan kata dan pemeriksaan ───────────────────────────────
  function chips(daftar,aw){
    var n=0;
    daftar.forEach(function(d){
      var w=cariEl('[data-'+aw+'kata="'+d.id+'"]');
      var h=kata(d.teks).map(function(k){n++;return '<span'+(n>MAKS_KATA?' class="lebih"':'')+'><i>'+n+'</i>'+esc(k)+'</span>';}).join('');
      if(w)w.innerHTML=h;
    });
    return n;
  }
  // tulis ulang badge "00:xx" tiap baris sesuai jumlah kata sungguhan (dipanggil tiap user mengetik)
  function tandaiDetik(daftar,aw){
    var w=0,akhir=0;
    daftar.forEach(function(d){
      var el=cariEl('[data-'+aw+'detik="'+d.id+'"]');
      if(el)el.textContent='00:'+dd(akhir);
      w+=kata(d.teks).length;akhir=Math.ceil(w/KATA_PER_DETIK);
    });
  }
  function hitung(){
    var bar=cariEl('.pb-fp-bar');if(!bar)return;
    var semua=[{id:0,baris:S.dialog,aw:'',no:1}].concat(S.lanjut.map(function(a,i){return {id:a.id,baris:a.baris,aw:'l-',no:i+2};}));
    var lewat=null;
    semua.forEach(function(ad){
      tandaiDetik(ad.baris,ad.aw);
      var n=chips(ad.baris,ad.aw), over=n>MAKS_KATA, kartu=cariEl('[data-adegan="'+ad.id+'"]');
      if(kartu){
        kartu.classList.toggle('lewat',over);
        var h=kartu.querySelector('[data-hitung]');if(h)h.innerHTML='<b>'+n+'</b>/'+MAKS_KATA+' kata';
        var g=kartu.querySelector('.pb-fp-garis u');if(g)g.style.width=Math.min(100,n/MAKS_KATA*100)+'%';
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
    if(S.tahap==='hasil'&&kurang()){S.tahap='isi';S.jadi=false;}
    if(S.tahap!=='hasil')edit=null; // editor prompt hanya ada di halaman hasil
    if(S.tahap==='hasil'){
      prompts=[promptFoto(),promptVideo()];
      adeganIsi().forEach(function(a){var b=terisi(a.baris);prompts.push(promptLanjut(b),promptVideo(b));});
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
      wrap.appendChild(halaman);
    }
    S=muat();pasangFotoTersimpan();ubahan=muatUbahan();sibukPemain={};revisiBuka=null;revisiTeks={};sibukRevisi=null;menuBuka=false;aiBuka=false;pemainBuka=false;promptBuka={};tabAdegan={};galatAI='';edit=null;gambar();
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
    if(t.hasAttribute('data-arah')){
      S.arah=t.value;simpan();autoTinggi(t);
      if(galatAI){galatAI='';er=cariEl('[data-err-ai]');if(er)er.textContent='';}
    }else if(t.hasAttribute('data-nama')){
      d=cari(S.pemain,+t.getAttribute('data-nama'));d.nama=t.value;ubah();
      [['',S.dialog],['l-',semuaLanjut()]].forEach(function(x){
        [].forEach.call(halaman.querySelectorAll('select[data-'+x[0]+'siapa]'),function(s){
          s.innerHTML=opsiPemain(cari(x[1],+s.getAttribute('data-'+x[0]+'siapa')).siapa);
        });
        [].forEach.call(halaman.querySelectorAll('select[data-'+x[0]+'kepada]'),function(s){
          s.innerHTML=opsiKe(cari(x[1],+s.getAttribute('data-'+x[0]+'kepada')).kepada||0);
        });
      });
      er=cariEl('[data-err]');if(er)er.textContent='';
      er=cariEl('[data-err-pemain]');if(er)er.textContent='';
    }else if(t.hasAttribute('data-desk')){
      cari(S.pemain,+t.getAttribute('data-desk')).deskripsi=t.value.replace(/\n+/g,' ');ubah();autoTinggi(t);
    }else if(t.hasAttribute('data-suara')){
      cari(S.pemain,+t.getAttribute('data-suara')).suara=t.value.replace(/\s+/g,' ').slice(0,MAKS_SUARA);simpan(); // suara tidak mengubah storyboard: "storyboard sudah jadi" tetap
    }else if(t.hasAttribute('data-teks')){
      cari(S.dialog,+t.getAttribute('data-teks')).teks=t.value;ubah();hitung();
    }else if(t.hasAttribute('data-l-teks')){
      // dialog lanjutan tidak membatalkan "storyboard sudah jadi": storyboard adegan pertama tidak berubah
      cari(semuaLanjut(),+t.getAttribute('data-l-teks')).teks=t.value;simpan();hitung();
    }else if(t.hasAttribute('data-rev')){
      revisiTeks[t.getAttribute('data-rev')]=t.value;autoTinggi(t);
      er=cariEl('[data-err-rev="'+t.getAttribute('data-rev')+'"]');if(er)er.textContent='';
    }else if(t.hasAttribute('data-edit-ta')&&edit){
      edit.teks=t.value;autoTinggi(t);
      if(edit.galat)galatEdit('');
    }
  }
  function warnai(sel){var br=sel.closest('.pb-fp-baris');if(br)br.style.setProperty('--pcr',warna(+sel.value));}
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
    if(t.hasAttribute('data-kepada')){cari(S.dialog,+t.getAttribute('data-kepada')).kepada=+t.value;ubah();return;}
    if(t.hasAttribute('data-siapa')){cari(S.dialog,+t.getAttribute('data-siapa')).siapa=+t.value;ubah();warnai(t);return;}
    if(t.hasAttribute('data-l-kepada')){cari(semuaLanjut(),+t.getAttribute('data-l-kepada')).kepada=+t.value;simpan();return;}
    if(t.hasAttribute('data-l-siapa')){cari(semuaLanjut(),+t.getAttribute('data-l-siapa')).siapa=+t.value;simpan();warnai(t);return;}
    if(t.hasAttribute('data-foto')&&t.files&&t.files[0]){
      var k=t.getAttribute('data-foto'),berkas=t.files[0];
      if(k==='lokasi'){
        var url=URL.createObjectURL(berkas);
        if(fotoLokasi)URL.revokeObjectURL(fotoLokasi);fotoLokasi=url;
        pasangFoto(t,url);
      }else{
        // foto pemain dikecilkan jadi data URL supaya bisa ikut Simpan dan tersinkron ke akun
        var pr=kecilkanFoto(berkas).then(function(du){
          if(!cari(S.pemain,+k))return;
          if(typeof foto[k]==='string'&&foto[k].indexOf('blob:')===0)URL.revokeObjectURL(foto[k]);
          foto[k]=du;
          var kolom=halaman&&cariEl('[data-foto="'+k+'"]');if(kolom)pasangFoto(kolom,du);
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
    if(e.key!=='Enter')return;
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
      e.preventDefault();
      var aw=t.hasAttribute('data-l-teks')?'l-':'', id=+t.getAttribute('data-'+aw+'teks'), daftar=S.dialog;
      if(aw){var ad=S.lanjut.filter(function(a){return cari(a.baris,id);})[0];daftar=ad?ad.baris:null;}
      if(!daftar)return;
      i=daftar.indexOf(cari(daftar,id));
      if(daftar[i+1]){kd=cariEl('[data-'+aw+'teks="'+daftar[i+1].id+'"]');if(kd)kd.focus();}
      else if(t.value.trim()&&daftar.length<MAKS_KATA)tambahBaris(daftar,aw);
      else t.blur();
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
    var baris=[[r,k,'rin, aduk kuahnya.'],[k,r,'Sudah, hampir matang.'],[a,0,'Aduh, lemas banget.'],[r,a,'Kak, bantu sebentar.'],
      [a,r,'Nggak kuat, Van.'],[k,a,'Kak, ambil piring.'],[a,k,'Jalannya jauh banget.'],[r,a,'Cuma dua langkah!']
    ].map(function(x){return {id:++urut,siapa:x[0],kepada:x[1],teks:x[2]};});
    // dialog adegan lanjutan (contoh dari user): Revan, Rin, Aleena rebutan makanan
    var lanjut=[[r,a,'Kak, tunggu dulu!'],[k,a,'Belum dibagi rata!'],[a,k,'Aku cuma lihat.'],[r,a,'Katanya lemas tadi?'],
      [a,r,'Sudah sembuh mendadak.'],[k,a,'Kok bisa begitu?'],[a,k,'Begitu lihat makanan!'],[r,a,'Pura-pura lemas, ya?!']
    ].map(function(x){return {id:++urut,siapa:x[0],kepada:x[1],teks:x[2]};});
    S={urut:urut,pemain:p,dialog:baris,tahap:'isi',jadi:false,lanjut:[{id:++urut,baris:lanjut}]};
  }
  function hapusPemain(id){
    S.pemain=S.pemain.filter(function(p){return p.id!==id;});
    S.dialog=S.dialog.filter(function(d){return d.siapa!==id;});
    S.lanjut.forEach(function(a){a.baris=a.baris.filter(function(d){return d.siapa!==id;});});
    S.dialog.concat(semuaLanjut()).forEach(function(d){if(d.kepada===id)d.kepada=0;});
    if(!S.dialog.length)S.dialog=[{id:idBaru(),siapa:S.pemain[0].id,teks:''}];
    if(foto[id]){URL.revokeObjectURL(foto[id]);delete foto[id];}
    ubah();gambar();
  }
  function gantiIsian(jenis){
    Object.keys(foto).forEach(function(k){URL.revokeObjectURL(foto[k]);});foto={};
    if(fotoLokasi){URL.revokeObjectURL(fotoLokasi);fotoLokasi='';}
    galatAI='';sibukPemain={};revisiBuka=null;revisiTeks={};sibukRevisi=null;menuBuka=false;aiBuka=false;pemainBuka=false;promptBuka={};tabAdegan={};edit=null;ubahan={};simpanUbahan();
    if(jenis==='contoh')isiContoh();else{S=kosong();pasangFotoTersimpan();}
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
  function salinBaris(b){return b.map(function(x){return {siapa:x.siapa,kepada:x.kepada||0,teks:x.teks};});}
  function barisIsi(sb){return sb.some(function(x){return String(x.teks||'').trim();});}
  function terapBaris(sb){
    var r=sb.filter(function(x){return cari(S.pemain,x.siapa);}).map(function(x){
      return {id:idBaru(),siapa:x.siapa,kepada:(x.kepada&&cari(S.pemain,x.kepada))?x.kepada:0,teks:String(x.teks||'')};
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
    S.rwAdegan={};S.jadi=false;tabAdegan={};revisiBuka=null;revisiTeks={};simpan();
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
          var ke=d.kepada&&d.kepada!==d.siapa&&cari(S.pemain,d.kepada)?' ke '+nama(d.kepada):'';
          // dialog "milik" pemain ini: dia yang bicara, dia yang dituju, atau namanya disebut
          if(d.siapa===id||d.kepada===id||kata(d.teks).some(function(k){return k.toLowerCase()===nm.toLowerCase();}))milik++;
          baris.push(nama(d.siapa)+ke+': '+d.teks.trim());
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
        var r=await _vbStreamClaudeJSONWithRetryModel(PB_AI_MODELS.gemini.id,bagian,null,null,sistem,false,2048,45000);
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
          var ke=d.kepada&&d.kepada!==d.siapa&&cari(S.pemain,d.kepada)?' ke '+nama(d.kepada):'';
          if(d.siapa===id||d.kepada===id||kata(d.teks).some(function(k){return k.toLowerCase()===nm.toLowerCase();}))milik++;
          baris.push(nama(d.siapa)+ke+': '+d.teks.trim());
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
        var r=await _vbStreamClaudeJSONWithRetryModel(PB_AI_MODELS.gemini.id,bagian,null,null,sistem,false,1024,40000);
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
  // tambah satu baris di ujung daftar (pembicaranya pemain setelah pembicara terakhir), lalu kolomnya dibuka untuk diketik
  function tambahBaris(daftar,aw){
    if(daftar.length>=MAKS_KATA)return;
    var akhir=daftar[daftar.length-1];
    var i=akhir?(S.pemain.indexOf(cari(S.pemain,akhir.siapa))+1)%S.pemain.length:0;
    var baru={id:idBaru(),siapa:S.pemain[i].id,teks:''};
    daftar.push(baru);
    if(aw)simpan();else ubah();
    gambar();
    var kolom=cariEl('[data-'+aw+'teks="'+baru.id+'"]');if(kolom)kolom.focus();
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
      if(typeof showToast==='function')showToast('Tidak bisa menyalin. Tahan tulisan prompt lalu salin.','error');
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
    if(t.hasAttribute('data-ai-pemain')){bantuDeskripsi(+t.getAttribute('data-ai-pemain'));return;}
    if(t.hasAttribute('data-ai-suara')){bantuSuara(+t.getAttribute('data-ai-suara'));return;}
    if(t.hasAttribute('data-rw')){var rw=t.getAttribute('data-rw').split(':');geserRw(rw[0],+rw[1],+rw[2]);return;}
    if(t.hasAttribute('data-salin')){salin(+t.getAttribute('data-salin'),t);return;}
    if(t.hasAttribute('data-lihat')){bukaTutupPrompt(+t.getAttribute('data-lihat'),t);return;}
    if(t.hasAttribute('data-tab')){ // ikon storyboard / video di kepala kartu adegan
      var kt=t.getAttribute('data-tab').split(':');
      if(t.classList.contains('kunci')||(tabAdegan[kt[0]]||'foto')===kt[1])return;
      tabAdegan[kt[0]]=kt[1];gambar();return;
    }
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
    if(t.hasAttribute('data-hapus-baris')){
      id=+t.getAttribute('data-hapus-baris');
      S.dialog=S.dialog.filter(function(d){return d.id!==id;});
      ubah();gambar();return;
    }
    if(t.hasAttribute('data-l-hapus-baris')){
      id=+t.getAttribute('data-l-hapus-baris');
      S.lanjut.forEach(function(a){a.baris=a.baris.filter(function(d){return d.id!==id;});});
      simpan();gambar();return;
    }
    if(t.hasAttribute('data-hapus-adegan')){
      id=+t.getAttribute('data-hapus-adegan');
      tanya('Hapus adegan ini?','Ya, hapus',function(){S.lanjut=S.lanjut.filter(function(x){return x.id!==id;});simpan();gambar();});
      return;
    }
    if(a==='kembali'){ if(LAPIS>0)history.back(); else mundur(); }
    else if(a==='menu'){
      menuBuka=!menuBuka;
      var mi=cariEl('.pb-fp-menu-isi');if(mi)mi.hidden=!menuBuka;
      t.classList.toggle('on',menuBuka);t.setAttribute('aria-expanded',menuBuka?'true':'false');
    }else if(a==='pemain-buka'){
      pemainBuka=!pemainBuka;gambar();
    }else if(a==='pemain-simpan'){
      simpanPemain();
    }else if(a==='tambah-pemain'){
      if(S.pemain.length>=MAKS_PEMAIN)return;
      var pm={id:idBaru(),nama:''};S.pemain.push(pm);ubah();gambar();
      var kn=cariEl('[data-nama="'+pm.id+'"]');if(kn)kn.focus();
    }else if(a==='tambah-baris'){
      tambahBaris(S.dialog,'');
    }else if(a==='tambah-baris-l'){
      var ad=cari(S.lanjut,+t.getAttribute('data-ad'));
      if(ad)tambahBaris(ad.baris,'l-');
    }else if(a==='adegan-manual'){
      var as={id:idBaru(),baris:[{id:idBaru(),siapa:S.pemain[0].id,teks:''}]};
      S.lanjut.push(as);simpan();gambar();
      var ks=cariEl('[data-l-teks="'+as.baris[0].id+'"]');if(ks)ks.focus();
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
    }else if(a==='ai-lanjut'){
      mintaAI();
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
      if(sibukRevisi!==null){cariEl('[data-err]').textContent='Tunggu AI selesai dulu.';return;} // revisi adegan belum selesai
      if(Object.keys(sibukPemain).length){cariEl('[data-err]').textContent='Tunggu AI selesai dulu.';return;} // deskripsi pemain dari AI belum masuk
      var m=masalah();
      if(m){
        if(!pemainBuka&&m.sel.indexOf('[data-nama=')===0){pemainBuka=true;gambar();} // kolom nama tersembunyi: dibuka dulu
        cariEl('[data-err]').textContent=m.pesan;
        var el=cariEl(m.sel);
        if(el){el.classList.add('salah');el.focus();}
        return;
      }
      if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
      S.tahap='hasil';simpan();gambar();dorong();keAtas();
    }else if(a==='jadi'){
      if(S.jadi)return;
      S.jadi=true;tabAdegan[0]='video';simpan();gambar(); // storyboard jadi: kartu adegan 1 langsung pindah ke ikon video
      var v=cariEl('[data-langkah="1"]');if(v)geserKe(v);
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
@@ .pb-fp-rw-w:empty{display:none;}
@@ .pb-fp-rw-suara{align-self:flex-end;}
@@ .pb-fp-rw-cerita:not(:empty){display:flex;justify-content:flex-end;margin-top:10px;}
@@ .pb-fp-rev-baris{margin-top:10px;}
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

/* adegan dan baris dialog */
@@ .pb-fp-adegan-atas{display:flex;align-items:center;gap:8px;min-height:36px;}
@@ .pb-fp-adegan-judul{font-size:var(--fs-md2);font-weight:600;}
@@ .pb-fp-hitung{margin-left:auto;font-size:var(--fs-sm);color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap;}
@@ .pb-fp-hitung b{color:var(--text);font-weight:700;}
@@ .pb-fp-adegan.lewat .pb-fp-hitung,@@ .pb-fp-adegan.lewat .pb-fp-hitung b{color:#FCA5A5;}
@@ .pb-fp-garis{height:4px;margin:6px 0 2px;border-radius:4px;background:var(--surface3);overflow:hidden;}
@@ .pb-fp-garis u{display:block;height:100%;width:0;border-radius:4px;background:var(--green);text-decoration:none;transition:width .2s;}
@@ .pb-fp-adegan.lewat .pb-fp-garis u{background:var(--red);}
@@ .pb-fp-baris{margin-top:10px;padding:10px;border-radius:14px;background:var(--surface2);border:1px solid var(--border);border-left:3px solid rgb(var(--pcr));}
@@ .pb-fp-baris-atas{display:flex;align-items:center;gap:4px;margin-bottom:8px;}
@@ .pb-fp-teks-baris{display:flex;align-items:center;gap:8px;}
@@ .pb-fp-pil{position:relative;flex:1 1 0;min-width:0;display:flex;align-items:center;height:40px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface3);}
@@ .pb-fp-siapa{background:rgba(var(--pcr),.14);border-color:rgba(var(--pcr),.5);}
@@ .pb-fp-titik{flex:none;width:8px;height:8px;margin-left:12px;border-radius:50%;background:rgb(var(--pcr));}
@@ .pb-fp-pil select{appearance:none;-webkit-appearance:none;width:100%;min-width:0;height:100%;margin:0;padding:0 22px 0 7px;background:transparent;border:0;outline:none;color:var(--text);font-size:16px;font-weight:500;text-overflow:ellipsis;cursor:pointer;}
@@ .pb-fp-kepada select{padding-left:13px;}
@@ .pb-fp-pil select option{background:var(--surface2);color:var(--text);}
@@ .pb-fp-pil:focus-within{border-color:var(--accent);}
@@ .pb-fp-pil .pb-fp-i{position:absolute;right:7px;top:50%;width:14px;height:14px;margin-top:-7px;color:var(--muted);pointer-events:none;}
@@ .pb-fp-ke{flex:none;display:grid;place-items:center;color:var(--muted);}
@@ .pb-fp-ke .pb-fp-i{width:14px;height:14px;}
@@ .pb-fp-detik{flex:none;width:38px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;letter-spacing:-.2px;color:var(--muted);}
@@ .pb-fp-teks-baris .pb-fp-teks{flex:1 1 auto;}
@@ .pb-fp-kata{display:flex;flex-wrap:wrap;gap:6px 5px;margin-top:8px;}
@@ .pb-fp-kata:empty{display:none;}
@@ .pb-fp-kata span{max-width:100%;display:inline-flex;align-items:center;gap:5px;padding:2px 8px 2px 3px;border-radius:8px;background:var(--surface3);font-size:13px;overflow-wrap:anywhere;}
@@ .pb-fp-kata i{min-width:19px;height:19px;border-radius:6px;background:rgb(var(--pcr));color:#17130a;font-style:normal;font-size:11px;font-weight:700;line-height:19px;text-align:center;}
@@ .pb-fp-kata span.lebih{background:rgba(248,113,113,.16);color:#FCA5A5;}
@@ .pb-fp-kata span.lebih i{background:var(--red);}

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
/* dialog di atas prompt (nama pemain + ucapan, tanpa detik) */
@@ .pb-fp-dlg{margin-top:14px;padding:10px 12px;border-radius:14px;background:var(--surface2);border:1px solid var(--border);}
@@ .pb-fp-dlg-b{margin:0;padding:0;font-size:var(--fs-md);line-height:1.5;overflow-wrap:anywhere;}
@@ .pb-fp-dlg-b+.pb-fp-dlg-b{margin-top:6px;}
@@ .pb-fp-dlg-b b{margin-right:6px;font-weight:700;color:rgb(var(--pcr));}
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
