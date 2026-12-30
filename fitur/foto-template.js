/* ============================================================
   FOTO · TEMPLATE (9 Des 2026, permintaan user)
   SEJAK 11 Des 2026: galeri TIDAK lagi dibuka lewat tombol "Template". Ketuk ikon Foto di nav bawah = galeri langsung tampil
   (dipasang ke #pb-ft-inline di #foto-tools lewat pasangInline()). Halaman layar penuh lama (pbFotoTemplateBuka) tetap ada tapi tidak dipakai.
   pbBukaFotoFitur('pfa'|'cs'|'os') di bawah = pintu Prompt Foto AI / Karakter Sheet / Outfit Studio dari tab Akun & Panduan.
   Tab Foto → tombol "Template" (#pb-ft-entry, di #foto-tools) → halaman galeri (HP: 2 foto per baris, layar lebar 700px ke atas: 4)
   → ketuk foto → lembar dari bawah "Apa yang mau diubah?" (pilihan dari prompt template) → "Buat prompt"
   → hasil JSON + tombol Salin. Teks pilihan Lokasi / Cahaya / Sudut / Mood / Pose disalin dari chip wizard Foto.
   LEMBAR "Edit dan gunakan" = PANEL GESER (17 Des 2026, permintaan user, opsi A dari preview-A-panel-geser.html): lembar tinggi tetap dengan dua pane (daftar | pilihan).
   Daftar: kepala (foto template kecil + judul), kotak Nama produk di atas (bersinar + tombol "Buat prompt" mati selama kosong; tidak ada lagi kunci/akordeon), lalu satu baris per bagian (ikon, nama bagian, isi saat ini, tanda "Diubah", panah).
   Ketuk baris = pilihannya geser masuk satu layar penuh (bukaPilih); isinya kolom tulis yang sudah terisi teks template + tombol Simpan (17 Des 2026: daftar opsi dan "Tulis sendiri" dihapus).
   Tombol Reset muncul kalau ada yang diubah. Tombol Kembali HP / Esc menutup pane pilihan dulu, baru lembar (HPK = entri riwayat pane pilihan).
   KELOMPOK FOTO REFERENSI (9 Des 2026): bagian paling atas galeri ada pilihan kelompok (REF). Kelompok: Karakter+Outfit+Produk (3 foto, paling atas), Karakter + Produk, Karakter+Outfit (2 foto). Tiap template punya field ref:'<key REF>' dan hanya tampil di kelompoknya.
   KELOMPOK Karakter+Outfit+Lokasi (13 Des 2026): 3 foto (karakter, outfit tanpa tas, lokasi), template p_1; Lokasi/Cahaya/Mood otomatis dari foto 3.
   PILIH BAHAN (16 Des 2026, permintaan user): "Model foto" diganti "Foto referensi"; 6 kartu kelompok diganti 4 tombol nyala/mati (opsi D di preview-model-foto.html): Foto Karakter (selalu ada), Foto Outfit, Foto Produk, Foto Lokasi. Bahan yang menyala = key REF aktif, jadi template yang tampil mengikuti bahan. Kombinasi yang tidak ada di REF ditolak dengan petunjuk. Label diawali kata "Foto".
   TAMBAH KELOMPOK BARU: tambah satu objek di REF (key, nama, jumlah, info), lalu beri ref itu di template-nya.
   FOTO REFERENSI KECIL (9 Des 2026): tiap template boleh punya foto:[{foto,nama,kecil,besar}, ...] — tampil sebagai foto kecil + tanda plus di atas gambar template; ketuk = diperbesar (ketuk lagi / Esc = tutup).
   NOMOR FOTO KECIL (9 Des 2026): tiap foto kecil diberi nomor urut kecil (1, 2, ...) di atasnya (kelas pb-ft-no), sesuai urutan foto referensi.
   TAMPILAN KARTU TEMPLATE (13 Des 2026, permintaan user): foto kecil (nomor + nama) sekarang DI DALAM gambar pratinjau (strip di bawah gambar: .pb-ft-ov > .pb-ft-refs), bukan di luar/atas lagi. Pojok kiri atas ada lencana "Template" (LENCANA) supaya kartu langsung terbaca sebagai template tanpa deskripsi; teks deskripsi kelompok (.pb-ft-ri, isi REF.info) tidak ditampilkan lagi (disembunyikan secara visual, tetap terbaca pembaca layar).
   KARTU OPSI B, 2 PER BARIS (17 Des 2026, permintaan user, opsi B dari preview-kotak-template.html): kartu dikecilkan jadi 2 per baris di HP. Susunan: gambar template kecil di kiri, di kanannya nama + lencana "Template" + panah, di bawahnya baris foto referensi bernomor dengan panah urutan (›), tanpa nama/ikon jenis foto. Kalimat "wajib sesuai urutan" ditaruh sekali di .pb-ft-res (bukan di tiap kartu karena kartunya sempit). Gaya: blok "KARTU OPSI B" di akhir RULES.
   EMOJI BAGIAN: peta IKON (kunci isian → emoji) di atas fungsi esc().
   TAMBAH TEMPLATE BARU: tambah satu objek di TEMPLATES (key, nama, gambar, isian, susun). Foto taruh di media/.
   BAGIAN TERKUNCI (9 Des 2026): bagian yang tak boleh diubah user (Pose di p_2) TIDAK dimasukkan ke isian dan nilainya ditanam tetap di susun().
   FOTO REFERENSI = TUMPUKAN FOTO (25 Des 2026, permintaan user, versi A): pilihan bahan tidak lagi tampil langsung dan semua nomor kecil dibuang.
   Di kanan judul ada tombol kecil berisi tumpukan foto bahan yang sedang dipakai (.pb-ft-trg); ketuk = lembar bawah "Foto referensi" (#pb-ft-bhn):
   4 foto besar (centang = dipakai, abu-abu + tanda plus = tidak), deretan "Urutan upload", tombol "Lihat N template". Foto contoh: media/ref-*.jpg (BHN).
   Kartu template sama bentuknya dengan kartu Prompt Video (2 per baris, 9:16, "Nano Banana", "Hasilnya", nama + jumlah foto).
   Menggantikan catatan di atas soal 4 tombol PILIH BAHAN, strip foto kecil di kartu, dan KARTU OPSI B.
   Tidak memakai jatah generate (hanya menyusun teks). Semua kelas berawalan pb-ft-; gaya ditanam di sini.
   ============================================================ */
(function(){
'use strict';
var POSE_OUTFIT=[["Berdiri menjelaskan outfit", "Berdiri sambil menjelaskan outfit ke kamera"], ["Duduk menjelaskan outfit", "Duduk sambil menjelaskan outfit ke kamera"], ["Selfie — pegang kamera", "sudut selfie close-up, ponsel tidak terlihat di dalam frame"], ["Mirror Selfie Berdiri", "selfie cermin sambil berdiri"]];
var OPSI={"tampil": [["Dipegang", "memperlihatkan produk ke kamera"], ["Dipakai langsung", "dipakai langsung oleh karakter"]], "lokasi": [["Kamar Mewah", "kamar mewah"], ["Kamar Aesthetic", "kamar tidur aesthetic"], ["Kamar Spanyol", "kamar tidur bergaya Spanyol"], ["Ruang Tamu Mewah", "ruang tamu mewah"], ["Teras Rumah Mewah", "teras rumah mewah"], ["Di Dalam Mobil Mewah", "di dalam mobil mewah"]], "pose": [["Berdiri menjelaskan", "Berdiri sambil menjelaskan produk ke kamera"], ["Duduk menjelaskan", "Duduk sambil menjelaskan produk ke kamera"], ["Selfie — pegang kamera", "sudut selfie close-up, ponsel tidak terlihat di dalam frame"], ["Mirror Selfie Berdiri", "selfie cermin sambil berdiri"]], "cahaya": [["Siang Cerah", "cahaya siang alami yang cerah — cahaya tajam dan bersih, warna alami yang hidup, tanpa filter"], ["Window Light Samping", "soft natural window light from the side — gentle indoor daylight, airy and bright, no filter"]], "sudut": [["Low Angle", "Low Angle"], ["High Angle", "High Angle"], ["Eye Level", "Eye Level"]], "mood": [["Natural Candid", "natural candid lifestyle — unposed and authentic, real-life moment, organic and relaxed, no studio feel"], ["Dark Moody", "dark moody cinematic — deep shadows, rich dark tones, dramatic and mysterious, cinematic quality, low-key lighting"], ["Luxury Premium", "luxury premium editorial — polished and refined, sophisticated elegance, premium quality feel, clean and elevated"]]};
/* pose TETAP untuk template p_2 (Karakter+Outfit): mirror selfie, wajah tertutup hp. Tidak bisa diubah user. */
var POSE_P2="miror selfie dengan wajahnya tertutup dengan hp, artinya wajahnya gak akan keliatan dan tertutup dengan hp";
/* emoji tiap bagian (kunci = k di isian). Bagian baru: tambah satu baris di sini. */
var IKON={produk:'🛍️',tampil:'🤲',lokasi:'📍',pose:'🧍',cahaya:'💡',sudut:'📷',mood:'🎭'};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function P(k,label,opsi,awal){var a=opsi.filter(function(o){return o[0]===awal;})[0];return {k:k,label:label,opsi:opsi,awal:a?a[1]:opsi[0][1]};}

var REF=[
  {key:'outfit',nama:'Outfit',jumlah:1,info:'Bikin foto POV selfie vlog memakai outfit dari foto 1.'},
  {key:'karakter-outfit-produk-lokasi',nama:'Karakter+Outfit+Produk+Lokasi',jumlah:4,info:'Bikin karakter foto 1 memakai outfit dari foto 2, menampilkan produk di foto 3, di lokasi foto 4.'},
  {key:'karakter-outfit-produk',nama:'Karakter+Outfit+Produk',jumlah:3,info:'Bikin karakter foto 1 memakai outfit dari foto 2 dan menampilkan produk di foto 3.'},
  {key:'karakter-outfit-lokasi',nama:'Karakter+Outfit+Lokasi',jumlah:3,info:'Bikin karakter foto 1 memakai outfit dari foto 2 (tanpa tas), di lokasi foto 3.'},
  {key:'karakter-produk-lokasi',nama:'Karakter+Produk+Lokasi',jumlah:3,info:'Bikin karakter foto 1 menampilkan produk di foto 2, di lokasi foto 3.'},
  {key:'karakter-produk',nama:'Karakter + Produk',jumlah:2,info:'Bikin karakter foto 1 menampilkan produk di foto 2.'},
  {key:'karakter-outfit',nama:'Karakter+Outfit',jumlah:2,info:'Bikin karakter foto 1 memakai outfit dari foto 2.'}
];

var TEMPLATES=[{
  key:'tas-travel',ref:'karakter-produk',nama:'p_1',gambar:'media/template-tas-travel-v2.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-tas-travel-foto1-kecil.jpg',besar:'media/template-tas-travel-foto1.jpg'},
    {foto:2,nama:'Produk',kecil:'media/template-tas-travel-foto2-kecil.jpg',besar:'media/template-tas-travel-foto2.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'tas travel'},
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang'),
    P('lokasi','Lokasi',OPSI.lokasi,'Kamar Aesthetic'),
    P('pose','Pose',OPSI.pose,'Berdiri menjelaskan'),
    P('cahaya','Pencahayaan',OPSI.cahaya,'Siang Cerah'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level'),
    P('mood','Mood & Tone',OPSI.mood,'Natural Candid')
  ],
  susun:function(v){
    var p=v.produk;
    return {
      prompt:'A photorealistic product image, shot in a candid and natural style. Hero product: '+p+', '+v.tampil+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+v.lokasi+'. Lighting: '+v.cahaya+'. Character pose: '+v.pose+'. Camera angle: '+v.sudut+'. Mood & tone: '+v.mood+'.',
      mood_and_tone:v.mood,
      critical_rule:'Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.',
      identity_rule:'FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).',
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil semua wajah serta outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).',detail:p}
      ],
      product:{name:p,placement:v.tampil,instruction:'This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point.'},
      scene:{location:v.lokasi,pose:v.pose,camera_angle:v.sudut,lighting:v.cahaya,mood_and_tone:v.mood},
      output_quality:{
        camera:'Shot on a modern smartphone camera with a natural handheld feel. Sharp enough on the main subject with a deep depth of field, so the background stays mostly in focus (no strong bokeh). Fine, subtle phone-camera grain in darker areas, with mild automatic smoothing typical of phone processing. Colors are natural and clean, not heavily filtered or over-saturated. Realistic dynamic range, highlights not blown out. Framing is casual and slightly imperfect, like an authentic social media photo. Not DSLR, not studio, not over-polished.',
        lighting:'Light looks natural and realistic for the selected lighting, as in an ordinary phone photo: the subject\'s face stays clearly and evenly lit without harsh contrast or blown-out highlights, and shadows fall gently rather than as deep dark patches. Avoid studio-controlled lighting and artificial glow. Overall light should feel calm, organic, and real.'
      }
    };
  }
}];


/* TEMPLATE p_2 · kelompok Karakter + Produk (24 Des 2026, permintaan user): susunan prompt sama seperti p_1 (tas travel), foto kecil memakai
   file yang sama. Bedanya nilai awal: nama produk Tas, lokasi teras rumah aesthetic, mood "natural candid lifestyle". Semua bagian bisa diubah.
   Gambar template: media/template-karakter-produk-p2.jpg */
(function(){
  var b=TEMPLATES.filter(function(t){return t.key==='tas-travel';})[0];
  var AWAL={produk:'Tas',lokasi:'Teras rumah aesthetic',mood:'natural candid lifestyle'};
  TEMPLATES.push({
    key:'karakter-produk-p2',ref:'karakter-produk',nama:'p_1',gambar:'media/template-karakter-produk-p2.jpg',
    foto:b.foto,
    isian:b.isian.map(function(f){return AWAL[f.k]?{k:f.k,label:f.label,opsi:f.opsi,awal:AWAL[f.k]}:f;}),
    susun:b.susun
  });
})();


/* TEMPLATE p_3 · kelompok Karakter + Produk (24 Des 2026, permintaan user): seperti p_2, tapi nilai awal pose = duduk menjelaskan produk,
   nama produk Tas travel, mood preset Natural Candid. Semua bagian bisa diubah. Gambar template: media/template-karakter-produk-p3.jpg */
(function(){
  var b=TEMPLATES.filter(function(t){return t.key==='karakter-produk-p2';})[0];
  var dasar=TEMPLATES.filter(function(t){return t.key==='tas-travel';})[0];
  var AWAL={produk:'Tas travel',pose:'Duduk sambil menjelaskan produk ke kamera',mood:dasar.isian.filter(function(f){return f.k==='mood';})[0].awal};
  TEMPLATES.push({
    key:'karakter-produk-p3',ref:'karakter-produk',nama:'p_2',gambar:'media/template-karakter-produk-p3.jpg',
    foto:b.foto,
    isian:b.isian.map(function(f){return AWAL[f.k]?{k:f.k,label:f.label,opsi:f.opsi,awal:AWAL[f.k]}:f;}),
    susun:b.susun
  });
})();


/* TEMPLATE p_4 · kelompok Karakter + Produk (24 Des 2026, permintaan user): seperti p_3, tapi produk = Gamis (di hanger dan dipegang)
   dengan foto produk sendiri. Semua bagian bisa diubah. Media: template-karakter-produk-p4*.jpg (foto 1 memakai file p_1). */
(function(){
  var b=TEMPLATES.filter(function(t){return t.key==='karakter-produk-p3';})[0];
  var AWAL={produk:'Gamis',tampil:'Di hanger dan dipegang'};
  TEMPLATES.push({
    key:'karakter-produk-p4',ref:'karakter-produk',nama:'p_3',gambar:'media/template-karakter-produk-p4.jpg',
    foto:[b.foto[0],{foto:2,nama:'Produk',kecil:'media/template-karakter-produk-p4-foto2-kecil.jpg',besar:'media/template-karakter-produk-p4-foto2.jpg'}],
    isian:b.isian.map(function(f){return AWAL[f.k]?{k:f.k,label:f.label,opsi:f.opsi,awal:AWAL[f.k]}:f;}),
    susun:b.susun
  });
})();


/* TEMPLATE p_5 · kelompok Karakter + Produk (24 Des 2026, permintaan user): seperti p_4 (foto referensi sama), pose = berdiri menjelaskan produk.
   Gambar template: media/template-karakter-produk-p5.jpg */
(function(){
  var b=TEMPLATES.filter(function(t){return t.key==='karakter-produk-p4';})[0];
  TEMPLATES.push({
    key:'karakter-produk-p5',ref:'karakter-produk',nama:'p_4',gambar:'media/template-karakter-produk-p5.jpg',
    foto:b.foto,
    isian:b.isian.map(function(f){return f.k==='pose'?{k:f.k,label:f.label,opsi:f.opsi,awal:'Berdiri sambil menjelaskan produk ke kamera'}:f;}),
    susun:b.susun
  });
})();


/* TEMPLATE p_5 (nama kartu) · kelompok Karakter + Produk (24 Des 2026, permintaan user): selfie sambil memegang tas. Foto referensi sama
   dengan p_2. Pose selfie membuat baris Output jadi "kamera smartphone". Gambar template: media/template-karakter-produk-p6.jpg */
(function(){
  var b=TEMPLATES.filter(function(t){return t.key==='karakter-produk-p3';})[0];
  var AWAL={
    tampil:'dipegang satu tangan dan diarahkan ke lensa, tangan satunya memegang HP untuk selfie; produk tetap menghadap lensa, tajam, dan terlihat utuh',
    lokasi:'Teras rumah estetik',
    pose:'sudut selfie close-up, ponsel tidak terlihat di dalam frame',
    sudut:'High Angle'
  };
  TEMPLATES.push({
    key:'karakter-produk-p6',ref:'karakter-produk',nama:'p_5',gambar:'media/template-karakter-produk-p6.jpg',
    foto:b.foto,
    isian:b.isian.map(function(f){return AWAL[f.k]?{k:f.k,label:f.label,opsi:f.opsi,awal:AWAL[f.k]}:f;}),
    susun:b.susun
  });
})();


/* TEMPLATE p_6 (nama kartu) · kelompok Karakter + Produk (24 Des 2026, permintaan user): duduk di karpet Aladin di atas awan. Foto referensi
   sama dengan p_2. Gambar template: media/template-karakter-produk-p7.jpg */
(function(){
  var b=TEMPLATES.filter(function(t){return t.key==='karakter-produk-p3';})[0];
  var AWAL={lokasi:'Di atas awan',pose:'Duduk di karpet Aladin sambil menjelaskan produk ke kamera'};
  TEMPLATES.push({
    key:'karakter-produk-p7',ref:'karakter-produk',nama:'p_6',gambar:'media/template-karakter-produk-p7.jpg',
    foto:b.foto,
    isian:b.isian.map(function(f){return AWAL[f.k]?{k:f.k,label:f.label,opsi:f.opsi,awal:AWAL[f.k]}:f;}),
    susun:b.susun
  });
})();


/* HAPUS p_1 LAMA (tas travel) dari galeri (24 Des 2026, permintaan user). Objeknya masih didefinisikan di atas karena jadi dasar susunan
   template Karakter + Produk. Nama kartu digeser: key karakter-produk-p2..p5 tampil sebagai p_1..p_4. */
TEMPLATES.splice(TEMPLATES.map(function(t){return t.key;}).indexOf('tas-travel'),1);


/* TEMPLATE p_1 · kelompok Karakter+Outfit (9 Des 2026): foto 1 = karakter (wajah saja), foto 2 = outfit (outfit saja, wajah diabaikan) */
TEMPLATES.push({
  key:'outfit-p1',ref:'karakter-outfit',nama:'p_1',gambar:'media/template-karakter-outfit-p1.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-outfit-p1-foto1-kecil.jpg',besar:'media/template-karakter-outfit-p1-foto1.jpg'},
    {foto:2,nama:'Outfit',kecil:'media/template-karakter-outfit-p1-foto2-kecil.jpg',besar:'media/template-karakter-outfit-p1-foto2.jpg'}
  ],
  isian:[
    P('lokasi','Lokasi',OPSI.lokasi,'Teras Rumah Mewah'),
    P('pose','Pose',POSE_OUTFIT,'Berdiri menjelaskan outfit'),
    P('cahaya','Pencahayaan',OPSI.cahaya,'Window Light Samping'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level'),
    P('mood','Mood & Tone',OPSI.mood,'Natural Candid')
  ],
  susun:function(v){
    return {
      prompt:'A photorealistic lifestyle fashion image, shot in a candid and natural style. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+v.lokasi+'. Lighting: '+v.cahaya+'. Character pose: '+v.pose+'. Camera angle: '+v.sudut+'. Mood & tone: '+v.mood+'.',
      mood_and_tone:v.mood,
      critical_rule:'Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.',
      identity_rule:'FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).',
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:FTYPE.wajah.extract,ignore_completely:FTYPE.wajah.ignore,identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Outfit Lengkap',extract_only:FTYPE.outfit.extract,ignore_completely:FTYPE.outfit.ignore,face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).'}
      ],
      scene:{location:v.lokasi,pose:v.pose,camera_angle:v.sudut,lighting:v.cahaya,mood_and_tone:v.mood},
      output_quality:{
        camera:'Shot on a modern smartphone camera with a natural handheld feel. Sharp enough on the main subject with a deep depth of field, so the background stays mostly in focus (no strong bokeh). Fine, subtle phone-camera grain in darker areas, with mild automatic smoothing typical of phone processing. Colors are natural and clean, not heavily filtered or over-saturated. Realistic dynamic range, highlights not blown out. Framing is casual and slightly imperfect, like an authentic social media photo. Not DSLR, not studio, not over-polished.',
        lighting:'Light looks natural and realistic for the selected lighting, as in an ordinary phone photo: the subject\'s face stays clearly and evenly lit without harsh contrast or blown-out highlights, and shadows fall gently rather than as deep dark patches. Avoid studio-controlled lighting and artificial glow. Overall light should feel calm, organic, and real.'
      }
    };
  }
});


/* TEMPLATE p_2 · kelompok Karakter+Outfit (9 Des 2026): sama seperti p_1, tapi POSE TERKUNCI = mirror selfie wajah tertutup hp.
   Pose tidak ada di isian (user tidak bisa mengubahnya), nilainya tetap POSE_P2. Foto kecil 1-2 memakai file p_1.
   Gambar template: media/template-karakter-outfit-p2.jpg */
TEMPLATES.push({
  key:'outfit-p2',ref:'karakter-outfit',nama:'p_2',gambar:'media/template-karakter-outfit-p2.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-outfit-p1-foto1-kecil.jpg',besar:'media/template-karakter-outfit-p1-foto1.jpg'},
    {foto:2,nama:'Outfit',kecil:'media/template-karakter-outfit-p1-foto2-kecil.jpg',besar:'media/template-karakter-outfit-p1-foto2.jpg'}
  ],
  isian:[
    P('lokasi','Lokasi',OPSI.lokasi,'Teras Rumah Mewah'),
    P('cahaya','Pencahayaan',OPSI.cahaya,'Siang Cerah'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level'),
    P('mood','Mood & Tone',OPSI.mood,'Natural Candid')
  ],
  susun:function(v){
    var pose=POSE_P2;
    return {
      prompt:'A photorealistic lifestyle fashion image, shot in a candid and natural style. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+v.lokasi+'. Lighting: '+v.cahaya+'. Character pose: '+pose+'. Camera angle: '+v.sudut+'. Mood & tone: '+v.mood+'.',
      mood_and_tone:v.mood,
      critical_rule:'Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.',
      identity_rule:'FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).',
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:FTYPE.wajah.extract,ignore_completely:FTYPE.wajah.ignore,identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Outfit Lengkap',extract_only:FTYPE.outfit.extract,ignore_completely:FTYPE.outfit.ignore,face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).'}
      ],
      scene:{location:v.lokasi,pose:pose,camera_angle:v.sudut,lighting:v.cahaya,mood_and_tone:v.mood},
      output_quality:{
        camera:'Shot on a modern smartphone camera with a natural handheld feel. Sharp enough on the main subject with a deep depth of field, so the background stays mostly in focus (no strong bokeh). Fine, subtle phone-camera grain in darker areas, with mild automatic smoothing typical of phone processing. Colors are natural and clean, not heavily filtered or over-saturated. Realistic dynamic range, highlights not blown out. Framing is casual and slightly imperfect, like an authentic social media photo. Not DSLR, not studio, not over-polished.',
        lighting:'Light looks natural and realistic for the selected lighting, as in an ordinary phone photo: the subject\'s face stays clearly and evenly lit without harsh contrast or blown-out highlights, and shadows fall gently rather than as deep dark patches. Avoid studio-controlled lighting and artificial glow. Overall light should feel calm, organic, and real.'
      }
    };
  }
});


/* TEMPLATE p_3 & p_4 · kelompok Karakter+Outfit (28 Des 2026, permintaan user): prompt SAMA dan tetap (tanpa isian), foto 1 = karakter, foto 2 = outfit. Beda pratinjau dan label model. */
var PROMPT_KARAKTER_OUTFIT_JALAN=`FOTO REFERENSI
Foto 1: gunakan hanya sebagai acuan KARAKTER (wajah, rambut, kacamata jika ada, warna kulit, bentuk badan, dan tinggi).
- Abaikan: pakaian, pose, latar, pencahayaan, dan tulisan di foto ini.

Foto 2: gunakan hanya sebagai acuan OUTFIT.
- Abaikan: karakter manusia di foto ini, pose, latar, pencahayaan, dan tulisan. Karakter HANYA dari foto 1.

KONSEP
Foto fashion candid seluruh badan, karakter sedang berjalan santai ke arah kamera di luar ruangan. Outfit terlihat utuh dari atas sampai sepatu.

SUBJEK
Satu perempuan dewasa sesuai karakter foto 1, mengenakan outfit dari foto 2.

POSE
- Berjalan ke arah kamera dengan langkah natural.
- Kaki kiri melangkah ke depan, ujung sepatu terangkat sehingga solnya sedikit terlihat.
- Tangan kanan terangkat ke dekat pelipis, menyentuh dahi dengan ringan.
- Lengan kiri berayun santai, sedikit menjauh dari badan.
- Kepala agak menunduk, mata melihat ke bawah, senyum tipis.

KAMERA DAN KOMPOSISI
- Difoto orang lain dari depan, kamera setinggi pinggang.
- Lensa 85mm, perspektif natural.
- Seluruh badan terlihat, berada di tengah, mengisi sekitar 80% tinggi foto.
- Ruang di atas kepala sekitar seperlima tinggi foto, sedikit aspal di bawah sepatu.
- Latar blur bokeh, subjek tajam.
- Format vertikal 9:16.

LOKASI
Jalan aspal abu-abu yang halus dan lebar. Di belakang ada tembok putih rendah dengan tepi atas bergelombang dan lubang-lubang kecil tegak, pohon hijau rimbun, serta sebagian bangunan beratap hijau.

PENCAHAYAAN
Cahaya pagi alami yang lembut dan merata, tanpa bayangan keras. Warna kulit dan outfit akurat.

GAYA
Fotorealistis seperti foto street fashion asli, tekstur kain tajam, warna natural, tanpa filter berlebihan.

HINDARI
Kaki terpotong, wajah berubah dari foto 1, perubahan desain outfit, teks, logo, dan watermark. jangan jadikan wajah foto 2 sebagai wajah karakter pada hasil foto yang kamu generate.`;
/* versi Inggris (user selain admin) — ubah bareng versi Indonesia di atas */
var PROMPT_KARAKTER_OUTFIT_JALAN_EN=`REFERENCE PHOTOS
Photo 1: use only as a reference for the CHARACTER (face, hair, glasses if any, skin tone, body shape, and height).
- Ignore: clothes, pose, background, lighting, and any text in this photo.

Photo 2: use only as a reference for the OUTFIT.
- Ignore: the human character in this photo, pose, background, lighting, and any text. The character comes ONLY from photo 1.

CONCEPT
A full-body candid fashion photo, with the character walking casually toward the camera outdoors. The outfit is fully visible from the top down to the shoes.

SUBJECT
One adult woman matching the character in photo 1, wearing the outfit from photo 2.

POSE
- Walking toward the camera with a natural stride.
- The left foot steps forward, with the tip of the shoe lifted so the sole is slightly visible.
- The right hand is raised near the temple, lightly touching the forehead.
- The left arm swings casually, slightly away from the body.
- Head slightly lowered, eyes looking down, a faint smile.

CAMERA AND COMPOSITION
- Photographed by another person from the front, camera at waist height.
- 85mm lens, natural perspective.
- The whole body is visible, centered, filling about 80% of the photo height.
- Space above the head of about one fifth of the photo height, a little asphalt below the shoes.
- Bokeh blurred background, sharp subject.
- Vertical 9:16 format.

LOCATION
A smooth, wide grey asphalt road. Behind it are a low white wall with a wavy top edge and small upright holes, lush green trees, and part of a building with a green roof.

LIGHTING
Soft, even natural morning light, without harsh shadows. Accurate skin and outfit colors.

STYLE
Photorealistic like a real street fashion photo, sharp fabric texture, natural colors, without excessive filters.

AVOID
Cut-off feet, a face that changes from photo 1, changes to the outfit design, text, logos, and watermarks. Do not use the face from photo 2 as the character's face in the photo you generate.`;
/* 29 Des 2026: dipakai juga tombol Siapkan foto di p_11 Frame (video-template.js), prompt yang sama dengan p_3 & p_4 */
window.pbPromptKarakterOutfit=function(){return adminPrompt()?PROMPT_KARAKTER_OUTFIT_JALAN:PROMPT_KARAKTER_OUTFIT_JALAN_EN;};
[['outfit-p3','p_3','media/template-karakter-outfit-p3.jpg','ChatGPT'],['outfit-p4','p_4','media/template-karakter-outfit-p4.jpg','Nano Banana']].forEach(function(d){
  TEMPLATES.push({
    key:d[0],ref:'karakter-outfit',nama:d[1],gambar:d[2],model:d[3],
    desk:'Prompt ini akan membuat karakter memakai outfit, sedang berjalan santai di luar ruangan.',
    foto:[
      {foto:1,nama:'Karakter',kecil:'media/template-karakter-outfit-p3-foto1-kecil.jpg',besar:'media/template-karakter-outfit-p3-foto1.jpg'},
      {foto:2,nama:'Outfit',kecil:'media/template-karakter-outfit-p3-foto2-kecil.jpg',besar:'media/template-karakter-outfit-p3-foto2.jpg'}
    ],
    isian:[],
    susun:function(){return adminPrompt()?PROMPT_KARAKTER_OUTFIT_JALAN:PROMPT_KARAKTER_OUTFIT_JALAN_EN;}
  });
});


/* TEMPLATE p_1 · kelompok Karakter+Outfit+Produk (9 Des 2026): foto 1 = karakter (wajah saja), foto 2 = outfit (outfit saja), foto 3 = produk.
   Foto kecil 1-3 (karakter, outfit, produk) sudah dipasang. */
TEMPLATES.push({
  key:'outfit-produk-p1',ref:'karakter-outfit-produk',nama:'p_1',gambar:'media/template-karakter-outfit-produk-p1.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-outfit-produk-p1-foto1-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto1.jpg'},
    {foto:2,nama:'Outfit',kecil:'media/template-karakter-outfit-produk-p1-foto2-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto2.jpg'},
    {foto:3,nama:'Produk',kecil:'media/template-karakter-outfit-produk-p1-foto3-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto3.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'tas travel'},
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang'),
    P('lokasi','Lokasi',OPSI.lokasi,'Teras Rumah Mewah'),
    P('pose','Pose',OPSI.pose,'Berdiri menjelaskan'),
    P('cahaya','Pencahayaan',OPSI.cahaya,'Siang Cerah'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level'),
    P('mood','Mood & Tone',OPSI.mood,'Natural Candid')
  ],
  susun:function(v){
    var p=v.produk;
    return {
      prompt:'A photorealistic product image, shot in a candid and natural style. Hero product: '+p+', '+v.tampil+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+v.lokasi+'. Lighting: '+v.cahaya+'. Character pose: '+v.pose+'. Camera angle: '+v.sudut+'. Mood & tone: '+v.mood+'.',
      mood_and_tone:v.mood,
      critical_rule:'Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.',
      identity_rule:'FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).',
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:FTYPE.wajah.extract,ignore_completely:FTYPE.wajah.ignore,identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Outfit Lengkap',extract_only:FTYPE.outfit.extract,ignore_completely:FTYPE.outfit.ignore,face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).'},
        {photo_number:3,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).',detail:p}
      ],
      product:{name:p,placement:v.tampil,instruction:'This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point.'},
      scene:{location:v.lokasi,pose:v.pose,camera_angle:v.sudut,lighting:v.cahaya,mood_and_tone:v.mood},
      output_quality:{
        camera:'Shot on a modern smartphone camera with a natural handheld feel. Sharp enough on the main subject with a deep depth of field, so the background stays mostly in focus (no strong bokeh). Fine, subtle phone-camera grain in darker areas, with mild automatic smoothing typical of phone processing. Colors are natural and clean, not heavily filtered or over-saturated. Realistic dynamic range, highlights not blown out. Framing is casual and slightly imperfect, like an authentic social media photo. Not DSLR, not studio, not over-polished.',
        lighting:'Light looks natural and realistic for the selected lighting, as in an ordinary phone photo: the subject\'s face stays clearly and evenly lit without harsh contrast or blown-out highlights, and shadows fall gently rather than as deep dark patches. Avoid studio-controlled lighting and artificial glow. Overall light should feel calm, organic, and real.'
      }
    };
  }
});

/* TEMPLATE p_2 · kelompok Karakter+Outfit+Produk (13 Des 2026, permintaan user): sama seperti p_1 (foto 1-3 memakai file p_1), tapi POSE TERKUNCI
   = duduk menjelaskan produk. */
TEMPLATES.push({
  key:'outfit-produk-p2',ref:'karakter-outfit-produk',nama:'p_2',gambar:'media/template-karakter-outfit-produk-p2.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-outfit-produk-p1-foto1-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto1.jpg'},
    {foto:2,nama:'Outfit',kecil:'media/template-karakter-outfit-produk-p1-foto2-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto2.jpg'},
    {foto:3,nama:'Produk',kecil:'media/template-karakter-outfit-produk-p1-foto3-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto3.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'tas travel'},
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang'),
    P('lokasi','Lokasi',OPSI.lokasi,'Teras Rumah Mewah'),
    P('cahaya','Pencahayaan',OPSI.cahaya,'Siang Cerah'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level'),
    P('mood','Mood & Tone',OPSI.mood,'Natural Candid')
  ],
  susun:function(v){
    var p=v.produk,POSE='duduk sambil menjelaskan produk ke kamera';
    return {
      prompt:'A photorealistic product image, shot in a candid and natural style. Hero product: '+p+', '+v.tampil+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+v.lokasi+'. Lighting: '+v.cahaya+'. Character pose: '+POSE+'. Camera angle: '+v.sudut+'. Mood & tone: '+v.mood+'.',
      mood_and_tone:v.mood,
      critical_rule:'Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.',
      identity_rule:'FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).',
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:FTYPE.wajah.extract,ignore_completely:FTYPE.wajah.ignore,identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Outfit Lengkap',extract_only:FTYPE.outfit.extract,ignore_completely:FTYPE.outfit.ignore,face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).'},
        {photo_number:3,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).',detail:p}
      ],
      product:{name:p,placement:v.tampil,instruction:'This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point.'},
      scene:{location:v.lokasi,pose:POSE,camera_angle:v.sudut,lighting:v.cahaya,mood_and_tone:v.mood},
      output_quality:{
        camera:'Shot on a modern smartphone camera with a natural handheld feel. Sharp enough on the main subject with a deep depth of field, so the background stays mostly in focus (no strong bokeh). Fine, subtle phone-camera grain in darker areas, with mild automatic smoothing typical of phone processing. Colors are natural and clean, not heavily filtered or over-saturated. Realistic dynamic range, highlights not blown out. Framing is casual and slightly imperfect, like an authentic social media photo. Not DSLR, not studio, not over-polished.',
        lighting:'Light looks natural and realistic for the selected lighting, as in an ordinary phone photo: the subject\'s face stays clearly and evenly lit without harsh contrast or blown-out highlights, and shadows fall gently rather than as deep dark patches. Avoid studio-controlled lighting and artificial glow. Overall light should feel calm, organic, and real.'
      }
    };
  }
});


/* TEMPLATE p_1 · kelompok Karakter+Outfit+Produk+Lokasi (9 Des 2026): foto 1 = karakter (wajah saja), foto 2 = outfit, foto 3 = produk, foto 4 = lokasi
   (tempat + SELURUH cahaya + mood dari foto 4, sudut kamera foto 4 diabaikan). Karena itu tidak ada pilihan Lokasi / Pencahayaan / Mood di lembar — hanya
   Nama produk, Cara tampil produk, Pose, Sudut kamera. Foto kecil 1-3 memakai file yang sama dengan template Karakter+Outfit+Produk (media/template-karakter-outfit-produk-p1-fotoN*), foto 4 (lokasi) file sendiri. */
TEMPLATES.push({
  key:'outfit-produk-lokasi-p1',ref:'karakter-outfit-produk-lokasi',nama:'p_1',gambar:'media/template-karakter-outfit-produk-lokasi-p1.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-outfit-produk-p1-foto1-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto1.jpg'},
    {foto:2,nama:'Outfit',kecil:'media/template-karakter-outfit-produk-p1-foto2-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto2.jpg'},
    {foto:3,nama:'Produk',kecil:'media/template-karakter-outfit-produk-p1-foto3-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto3.jpg'},
    {foto:4,nama:'Lokasi',kecil:'media/template-karakter-outfit-produk-lokasi-p1-foto4-kecil.jpg',besar:'media/template-karakter-outfit-produk-lokasi-p1-foto4.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'tas travel'},
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang'),
    P('pose','Pose',OPSI.pose,'Berdiri menjelaskan'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')
  ],
  susun:function(v){
    var p=v.produk;
    var LOK="the exact location shown in reference photo 4 — same architecture, props, background elements, colors, and atmosphere (the place only — ignore the camera angle, viewpoint, and framing of that photo, and ignore any person in it); the character looks naturally present in the space with correct scale and perspective",LHT="taken entirely from reference photo 4, with the same light direction, color temperature, softness, contrast, and shadow behavior, copied onto the character and outfit",MD="exactly the mood and tone of reference photo 4: the same atmosphere, color palette, color grading, and styling feel";
    return {
      prompt:'A photorealistic product image. Hero product: '+p+', '+v.tampil+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+LOK+'. Lighting: '+LHT+'. Character pose: '+v.pose+'. Camera angle: '+v.sudut+'. Mood & tone: '+MD+'.',
      mood_and_tone:MD,
      critical_rule:"Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.",
      identity_rule:"FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).",
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:FTYPE.wajah.extract,ignore_completely:FTYPE.wajah.ignore,identity_priority:"This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image."},
        {photo_number:2,type:'Outfit Lengkap',extract_only:FTYPE.outfit.extract,ignore_completely:FTYPE.outfit.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet)."},
        {photo_number:3,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:4,type:'Lokasi',extract_only:FTYPE.lokasi.extract,ignore_completely:FTYPE.lokasi.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
      ],
      product:{name:p,placement:v.tampil,instruction:"This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point."},
      scene:{location:LOK,pose:v.pose,camera_angle:v.sudut,lighting:LHT,mood_and_tone:MD},
      output_quality:{
        camera:"Shot using a smartphone camera (not DSLR), with natural handheld feel. The image includes subtle digital noise and grain typical of a phone camera, especially in shadows and low-light areas. Slight imperfections such as minor motion blur, soft focus inconsistencies, and natural exposure shifts are present. The dynamic range is realistic (not overly HDR), with slightly clipped highlights and soft shadow details. The framing is slightly imperfect, not perfectly centered, with a subtle wide lens feel and natural perspective distortion. Overall look resembles an authentic phone photo, not a polished or studio-quality image. The character must not look cut-out or pasted into the scene.",
        lighting:"Follow the lighting of reference photo 4 exactly and keep it consistent across the whole frame, on the character, the outfit, and the background; do not add studio lighting or any light that contradicts the location."
      }
    };
  }
});

/* TEMPLATE p_2 · kelompok Karakter+Outfit+Produk+Lokasi (13 Des 2026, permintaan user): sama seperti p_1 (foto 1-4 memakai file p_1), tapi POSE TERKUNCI
   = duduk menjelaskan produk. */
TEMPLATES.push({
  key:'outfit-produk-lokasi-p2',ref:'karakter-outfit-produk-lokasi',nama:'p_2',gambar:'media/template-karakter-outfit-produk-lokasi-p2.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-outfit-produk-p1-foto1-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto1.jpg'},
    {foto:2,nama:'Outfit',kecil:'media/template-karakter-outfit-produk-p1-foto2-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto2.jpg'},
    {foto:3,nama:'Produk',kecil:'media/template-karakter-outfit-produk-p1-foto3-kecil.jpg',besar:'media/template-karakter-outfit-produk-p1-foto3.jpg'},
    {foto:4,nama:'Lokasi',kecil:'media/template-karakter-outfit-produk-lokasi-p1-foto4-kecil.jpg',besar:'media/template-karakter-outfit-produk-lokasi-p1-foto4.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'tas travel'},
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')
  ],
  susun:function(v){
    var p=v.produk,POSE='duduk sambil menjelaskan produk ke kamera';
    var LOK="the exact location shown in reference photo 4 — same architecture, props, background elements, colors, and atmosphere (the place only — ignore the camera angle, viewpoint, and framing of that photo, and ignore any person in it); the character looks naturally present in the space with correct scale and perspective",LHT="taken entirely from reference photo 4, with the same light direction, color temperature, softness, contrast, and shadow behavior, copied onto the character and outfit",MD="exactly the mood and tone of reference photo 4: the same atmosphere, color palette, color grading, and styling feel";
    return {
      prompt:'A photorealistic product image. Hero product: '+p+', '+v.tampil+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+LOK+'. Lighting: '+LHT+'. Character pose: '+POSE+'. Camera angle: '+v.sudut+'. Mood & tone: '+MD+'.',
      mood_and_tone:MD,
      critical_rule:"Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.",
      identity_rule:"FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).",
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:FTYPE.wajah.extract,ignore_completely:FTYPE.wajah.ignore,identity_priority:"This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image."},
        {photo_number:2,type:'Outfit Lengkap',extract_only:FTYPE.outfit.extract,ignore_completely:FTYPE.outfit.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet)."},
        {photo_number:3,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:4,type:'Lokasi',extract_only:FTYPE.lokasi.extract,ignore_completely:FTYPE.lokasi.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
      ],
      product:{name:p,placement:v.tampil,instruction:"This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point."},
      scene:{location:LOK,pose:POSE,camera_angle:v.sudut,lighting:LHT,mood_and_tone:MD},
      output_quality:{
        camera:"Shot using a smartphone camera (not DSLR), with natural handheld feel. The image includes subtle digital noise and grain typical of a phone camera, especially in shadows and low-light areas. Slight imperfections such as minor motion blur, soft focus inconsistencies, and natural exposure shifts are present. The dynamic range is realistic (not overly HDR), with slightly clipped highlights and soft shadow details. The framing is slightly imperfect, not perfectly centered, with a subtle wide lens feel and natural perspective distortion. Overall look resembles an authentic phone photo, not a polished or studio-quality image. The character must not look cut-out or pasted into the scene.",
        lighting:"Follow the lighting of reference photo 4 exactly and keep it consistent across the whole frame, on the character, the outfit, and the background; do not add studio lighting or any light that contradicts the location."
      }
    };
  }
});

/* TEMPLATE p_1 · kelompok Karakter+Produk+Lokasi (13 Des 2026, permintaan user): foto 1 = karakter (wajah + outfit yang dipakai), foto 2 = produk, foto 3 = lokasi
   (tempat + SELURUH cahaya + mood dari foto 3, sudut kamera foto 3 diabaikan). Karena itu tidak ada pilihan Lokasi / Pencahayaan / Mood di lembar. */
TEMPLATES.push({
  key:'produk-lokasi-p1',ref:'karakter-produk-lokasi',nama:'p_1',gambar:'media/template-karakter-produk-lokasi-p1.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-produk-lokasi-p1-foto1-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto1.jpg'},
    {foto:2,nama:'Produk',kecil:'media/template-karakter-produk-lokasi-p1-foto2-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto2.jpg'},
    {foto:3,nama:'Lokasi',kecil:'media/template-karakter-produk-lokasi-p1-foto3-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto3.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'tas'},
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang'),
    P('pose','Pose',OPSI.pose,'Duduk menjelaskan'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')
  ],
  susun:function(v){
    var p=v.produk;
    var LOK="the exact location shown in reference photo 3 — same architecture, props, background elements, colors, and atmosphere (the place only — ignore the camera angle, viewpoint, and framing of that photo, and ignore any person in it); the character looks naturally present in the space with correct scale and perspective",LHT="taken entirely from reference photo 3, with the same light direction, color temperature, softness, contrast, and shadow behavior, copied onto the character and outfit",MD="exactly the mood and tone of reference photo 3: the same atmosphere, color palette, color grading, and styling feel";
    return {
      prompt:'A photorealistic product image. Hero product: '+p+', '+v.tampil+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+LOK+'. Lighting: '+LHT+'. Character pose: '+v.pose+'. Camera angle: '+v.sudut+'. Mood & tone: '+MD+'.',
      mood_and_tone:MD,
      critical_rule:"Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.",
      identity_rule:"FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).",
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil semua wajah serta outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:3,type:'Lokasi',extract_only:FTYPE.lokasi.extract,ignore_completely:FTYPE.lokasi.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
      ],
      product:{name:p,placement:v.tampil,instruction:"This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point."},
      scene:{location:LOK,pose:v.pose,camera_angle:v.sudut,lighting:LHT,mood_and_tone:MD},
      output_quality:{
        camera:"Shot using a smartphone camera (not DSLR), with natural handheld feel. The image includes subtle digital noise and grain typical of a phone camera, especially in shadows and low-light areas. Slight imperfections such as minor motion blur, soft focus inconsistencies, and natural exposure shifts are present. The dynamic range is realistic (not overly HDR), with slightly clipped highlights and soft shadow details. The framing is slightly imperfect, not perfectly centered, with a subtle wide lens feel and natural perspective distortion. Overall look resembles an authentic phone photo, not a polished or studio-quality image. The character must not look cut-out or pasted into the scene.",
        lighting:"Follow the lighting of reference photo 3 exactly and keep it consistent across the whole frame, on the character, the outfit, and the background; do not add studio lighting or any light that contradicts the location."
      }
    };
  }
});

/* TEMPLATE p_2 · kelompok Karakter+Produk+Lokasi (13 Des 2026, permintaan user): sama seperti p_1 (foto 1 dan 3 memakai file p_1), tapi CARA TAMPIL
   PRODUK TERKUNCI = sudah terpasang pada hanger (tidak ada di isian). */
TEMPLATES.push({
  key:'produk-lokasi-p2',ref:'karakter-produk-lokasi',nama:'p_2',gambar:'media/template-karakter-produk-lokasi-p2.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-produk-lokasi-p1-foto1-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto1.jpg'},
    {foto:2,nama:'Produk',kecil:'media/template-karakter-produk-lokasi-p2-foto2-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p2-foto2.jpg'},
    {foto:3,nama:'Lokasi',kecil:'media/template-karakter-produk-lokasi-p1-foto3-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto3.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'gamis'},
    P('pose','Pose',OPSI.pose,'Duduk menjelaskan'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')
  ],
  susun:function(v){
    var p=v.produk,TAMPIL='sudah terpasang pada hanger';
    var LOK="the exact location shown in reference photo 3 — same architecture, props, background elements, colors, and atmosphere (the place only — ignore the camera angle, viewpoint, and framing of that photo, and ignore any person in it); the character looks naturally present in the space with correct scale and perspective",LHT="taken entirely from reference photo 3, with the same light direction, color temperature, softness, contrast, and shadow behavior, copied onto the character and outfit",MD="exactly the mood and tone of reference photo 3: the same atmosphere, color palette, color grading, and styling feel";
    return {
      prompt:'A photorealistic product image. Hero product: '+p+', '+TAMPIL+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+LOK+'. Lighting: '+LHT+'. Character pose: '+v.pose+'. Camera angle: '+v.sudut+'. Mood & tone: '+MD+'.',
      mood_and_tone:MD,
      critical_rule:"Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.",
      identity_rule:"FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).",
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil semua wajah serta outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:3,type:'Lokasi',extract_only:FTYPE.lokasi.extract,ignore_completely:FTYPE.lokasi.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
      ],
      product:{name:p,placement:TAMPIL,instruction:"This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point."},
      scene:{location:LOK,pose:v.pose,camera_angle:v.sudut,lighting:LHT,mood_and_tone:MD},
      output_quality:{
        camera:"Shot using a smartphone camera (not DSLR), with natural handheld feel. The image includes subtle digital noise and grain typical of a phone camera, especially in shadows and low-light areas. Slight imperfections such as minor motion blur, soft focus inconsistencies, and natural exposure shifts are present. The dynamic range is realistic (not overly HDR), with slightly clipped highlights and soft shadow details. The framing is slightly imperfect, not perfectly centered, with a subtle wide lens feel and natural perspective distortion. Overall look resembles an authentic phone photo, not a polished or studio-quality image. The character must not look cut-out or pasted into the scene.",
        lighting:"Follow the lighting of reference photo 3 exactly and keep it consistent across the whole frame, on the character, the outfit, and the background; do not add studio lighting or any light that contradicts the location."
      }
    };
  }
});

/* TEMPLATE p_3 · kelompok Karakter+Produk+Lokasi (13 Des 2026, permintaan user): sama seperti p_2 (foto 1-3 memakai file p_1/p_2), tapi POSE TERKUNCI
   = berdiri menjelaskan produk. Cara tampil (hanger) juga tetap terkunci. */
TEMPLATES.push({
  key:'produk-lokasi-p3',ref:'karakter-produk-lokasi',nama:'p_3',gambar:'media/template-karakter-produk-lokasi-p3.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-produk-lokasi-p1-foto1-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto1.jpg'},
    {foto:2,nama:'Produk',kecil:'media/template-karakter-produk-lokasi-p2-foto2-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p2-foto2.jpg'},
    {foto:3,nama:'Lokasi',kecil:'media/template-karakter-produk-lokasi-p1-foto3-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto3.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'gamis'},
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')
  ],
  susun:function(v){
    var p=v.produk,TAMPIL='sudah terpasang pada hanger',POSE='Berdiri sambil menjelaskan produk ke kamera';
    var LOK="the exact location shown in reference photo 3 — same architecture, props, background elements, colors, and atmosphere (the place only — ignore the camera angle, viewpoint, and framing of that photo, and ignore any person in it); the character looks naturally present in the space with correct scale and perspective",LHT="taken entirely from reference photo 3, with the same light direction, color temperature, softness, contrast, and shadow behavior, copied onto the character and outfit",MD="exactly the mood and tone of reference photo 3: the same atmosphere, color palette, color grading, and styling feel";
    return {
      prompt:'A photorealistic product image. Hero product: '+p+', '+TAMPIL+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+LOK+'. Lighting: '+LHT+'. Character pose: '+POSE+'. Camera angle: '+v.sudut+'. Mood & tone: '+MD+'.',
      mood_and_tone:MD,
      critical_rule:"Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.",
      identity_rule:"FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).",
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil semua wajah serta outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:3,type:'Lokasi',extract_only:FTYPE.lokasi.extract,ignore_completely:FTYPE.lokasi.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
      ],
      product:{name:p,placement:TAMPIL,instruction:"This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point."},
      scene:{location:LOK,pose:POSE,camera_angle:v.sudut,lighting:LHT,mood_and_tone:MD},
      output_quality:{
        camera:"Shot using a smartphone camera (not DSLR), with natural handheld feel. The image includes subtle digital noise and grain typical of a phone camera, especially in shadows and low-light areas. Slight imperfections such as minor motion blur, soft focus inconsistencies, and natural exposure shifts are present. The dynamic range is realistic (not overly HDR), with slightly clipped highlights and soft shadow details. The framing is slightly imperfect, not perfectly centered, with a subtle wide lens feel and natural perspective distortion. Overall look resembles an authentic phone photo, not a polished or studio-quality image. The character must not look cut-out or pasted into the scene.",
        lighting:"Follow the lighting of reference photo 3 exactly and keep it consistent across the whole frame, on the character, the outfit, and the background; do not add studio lighting or any light that contradicts the location."
      }
    };
  }
});

/* TEMPLATE p_4 · kelompok Karakter+Produk+Lokasi (13 Des 2026, permintaan user): sama seperti p_1 (foto 1-3 memakai file p_1), tapi POSE TERKUNCI
   = berdiri menjelaskan produk. */
TEMPLATES.push({
  key:'produk-lokasi-p4',ref:'karakter-produk-lokasi',nama:'p_4',gambar:'media/template-karakter-produk-lokasi-p4.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-produk-lokasi-p1-foto1-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto1.jpg'},
    {foto:2,nama:'Produk',kecil:'media/template-karakter-produk-lokasi-p1-foto2-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto2.jpg'},
    {foto:3,nama:'Lokasi',kecil:'media/template-karakter-produk-lokasi-p1-foto3-kecil.jpg',besar:'media/template-karakter-produk-lokasi-p1-foto3.jpg'}
  ],
  isian:[
    {k:'produk',label:'Nama produk',opsi:null,awal:'tas'},
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')
  ],
  susun:function(v){
    var p=v.produk,POSE='Berdiri sambil menjelaskan produk ke kamera';
    var LOK="the exact location shown in reference photo 3 — same architecture, props, background elements, colors, and atmosphere (the place only — ignore the camera angle, viewpoint, and framing of that photo, and ignore any person in it); the character looks naturally present in the space with correct scale and perspective",LHT="taken entirely from reference photo 3, with the same light direction, color temperature, softness, contrast, and shadow behavior, copied onto the character and outfit",MD="exactly the mood and tone of reference photo 3: the same atmosphere, color palette, color grading, and styling feel";
    return {
      prompt:'A photorealistic product image. Hero product: '+p+', '+v.tampil+'. This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+LOK+'. Lighting: '+LHT+'. Character pose: '+POSE+'. Camera angle: '+v.sudut+'. Mood & tone: '+MD+'.',
      mood_and_tone:MD,
      critical_rule:"Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.",
      identity_rule:"FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).",
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil semua wajah serta outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Produk',extract_only:FTYPE.produk.extract,ignore_completely:FTYPE.produk.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:3,type:'Lokasi',extract_only:FTYPE.lokasi.extract,ignore_completely:FTYPE.lokasi.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
      ],
      product:{name:p,placement:v.tampil,instruction:"This product MUST be clearly visible, sharp, and prominently displayed. Preserve its exact shape, color, size, logo, and all visual details. Do NOT alter, resize, or obscure the product at any point."},
      scene:{location:LOK,pose:POSE,camera_angle:v.sudut,lighting:LHT,mood_and_tone:MD},
      output_quality:{
        camera:"Shot using a smartphone camera (not DSLR), with natural handheld feel. The image includes subtle digital noise and grain typical of a phone camera, especially in shadows and low-light areas. Slight imperfections such as minor motion blur, soft focus inconsistencies, and natural exposure shifts are present. The dynamic range is realistic (not overly HDR), with slightly clipped highlights and soft shadow details. The framing is slightly imperfect, not perfectly centered, with a subtle wide lens feel and natural perspective distortion. Overall look resembles an authentic phone photo, not a polished or studio-quality image. The character must not look cut-out or pasted into the scene.",
        lighting:"Follow the lighting of reference photo 3 exactly and keep it consistent across the whole frame, on the character, the outfit, and the background; do not add studio lighting or any light that contradicts the location."
      }
    };
  }
});

/* TEMPLATE p_1 · kelompok Karakter+Outfit+Lokasi (13 Des 2026): foto 1 = karakter (wajah saja), foto 2 = outfit (outfit saja, TAS DIABAIKAN), foto 3 = lokasi
   (tempat + SELURUH cahaya + mood dari foto 3, sudut kamera foto 3 diabaikan). Karena itu tidak ada pilihan Lokasi / Pencahayaan / Mood di lembar — hanya Pose dan Sudut kamera.
   Gambar template = media/template-karakter-outfit-lokasi-p1.jpg; foto kecil 1-3 = media/template-karakter-outfit-lokasi-p1-fotoN(-kecil).jpg */
TEMPLATES.push({
  key:'outfit-lokasi-p1',ref:'karakter-outfit-lokasi',nama:'p_1',gambar:'media/template-karakter-outfit-lokasi-p1.jpg',
  foto:[
    {foto:1,nama:'Karakter',kecil:'media/template-karakter-outfit-lokasi-p1-foto1-kecil.jpg',besar:'media/template-karakter-outfit-lokasi-p1-foto1.jpg'},
    {foto:2,nama:'Outfit',kecil:'media/template-karakter-outfit-lokasi-p1-foto2-kecil.jpg',besar:'media/template-karakter-outfit-lokasi-p1-foto2.jpg'},
    {foto:3,nama:'Lokasi',kecil:'media/template-karakter-outfit-lokasi-p1-foto3-kecil.jpg',besar:'media/template-karakter-outfit-lokasi-p1-foto3.jpg'}
  ],
  isian:[
    P('pose','Pose',POSE_OUTFIT,'Berdiri menjelaskan outfit'),
    P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')
  ],
  susun:function(v){
    var LOK="the exact location shown in reference photo 3 — same architecture, props, background elements, colors, and atmosphere (the place only — ignore the camera angle, viewpoint, and framing of that photo, and ignore any person in it); the character looks naturally present in the space with correct scale and perspective",LHT="taken entirely from reference photo 3, with the same light direction, color temperature, softness, contrast, and shadow behavior, copied onto the character and outfit",MD="exactly the mood and tone of reference photo 3: the same atmosphere, color palette, color grading, and styling feel";
    return {
      prompt:'A photorealistic lifestyle fashion image. The character’s face comes ONLY from reference photo 1; ignore every face in all other reference photos. The final image shows only this one person: no other person from any reference photo appears in it. Scene: '+LOK+'. Lighting: '+LHT+'. Character pose: '+v.pose+'. Camera angle: '+v.sudut+'. Mood & tone: '+MD+'.',
      mood_and_tone:MD,
      critical_rule:"Read each reference photo SELECTIVELY. Extract ONLY the specified elements from each photo and ignore everything else. Every extract_only and ignore_completely directive is ABSOLUTE — do NOT blend elements across photos unless explicitly stated.",
      identity_rule:"FACE & IDENTITY LOCK: The face, facial features, skin tone, and hair of the person in the final image come ONLY from reference photo 1 (character sheet). Any human face visible in any other reference photo (outfit, location, product, pose, accessories) must be completely ignored — never copy, blend, average, or let it influence the character’s face in any way. If there is any conflict, photo 1 always wins for the face. SINGLE PERSON RULE: the final image shows exactly ONE person, the character from reference photo 1. Every other human in any other reference photo (the person in the pose photo, the person wearing the outfit, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the pose, the clothes, the place).",
      reference_photos:[
        {photo_number:1,type:'Wajah Karakter',extract_only:FTYPE.wajah.extract,ignore_completely:FTYPE.wajah.ignore,identity_priority:"This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image."},
        {photo_number:2,type:'Outfit Lengkap',extract_only:FTYPE.outfit.extract+' kecuali tas',ignore_completely:FTYPE.outfit.ignore+'. dan abaikan tas',face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet)."},
        {photo_number:3,type:'Lokasi',extract_only:FTYPE.lokasi.extract,ignore_completely:FTYPE.lokasi.ignore,face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
      ],
      scene:{location:LOK,pose:v.pose,camera_angle:v.sudut,lighting:LHT,mood_and_tone:MD},
      output_quality:{
        camera:"Shot using a smartphone camera (not DSLR), with natural handheld feel. The image includes subtle digital noise and grain typical of a phone camera, especially in shadows and low-light areas. Slight imperfections such as minor motion blur, soft focus inconsistencies, and natural exposure shifts are present. The dynamic range is realistic (not overly HDR), with slightly clipped highlights and soft shadow details. The framing is slightly imperfect, not perfectly centered, with a subtle wide lens feel and natural perspective distortion. Overall look resembles an authentic phone photo, not a polished or studio-quality image. The character must not look cut-out or pasted into the scene.",
        lighting:"Follow the lighting of reference photo 3 exactly and keep it consistent across the whole frame, on the character, the outfit, and the background; do not add studio lighting or any light that contradicts the location."
      }
    };
  }
});

/* TEMPLATE p_2 · kelompok Karakter+Outfit+Lokasi (13 Des 2026): sama seperti p_1 (foto 1-3 sama, pakai file foto p_1), tapi POSE TERKUNCI = selfie close-up, ponsel tidak terlihat.
   Pose tidak ada di isian (user tidak bisa mengubahnya); hanya Sudut kamera yang bisa diubah. Gambar template: media/template-karakter-outfit-lokasi-p2.jpg */
TEMPLATES.push((function(){
  var b=TEMPLATES[TEMPLATES.length-1],POSE_SELFIE="sudut selfie close-up, ponsel tidak terlihat di dalam frame";
  return {
    key:'outfit-lokasi-p2',ref:b.ref,nama:'p_2',gambar:'media/template-karakter-outfit-lokasi-p2.jpg',
    foto:b.foto,
    isian:[P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')],
    susun:function(v){return b.susun({pose:POSE_SELFIE,sudut:v.sudut});}
  };
})());

/* TEMPLATE p_3 · kelompok Karakter+Outfit+Lokasi (13 Des 2026): sama seperti p_1/p_2 (foto 1-3 pakai file foto p_1), tapi POSE TERKUNCI = selfie cermin sambil berdiri.
   Hanya Sudut kamera yang bisa diubah. Gambar template: media/template-karakter-outfit-lokasi-p3.jpg */
TEMPLATES.push((function(){
  var b=TEMPLATES.filter(function(t){return t.key==='outfit-lokasi-p1';})[0],POSE_MIRROR="selfie cermin sambil berdiri";
  return {
    key:'outfit-lokasi-p3',ref:b.ref,nama:'p_3',gambar:'media/template-karakter-outfit-lokasi-p3.jpg',
    foto:b.foto,
    isian:[P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')],
    susun:function(v){return b.susun({pose:POSE_MIRROR,sudut:v.sudut});}
  };
})());

/* TEMPLATE p_4 · kelompok Karakter+Outfit+Lokasi (13 Des 2026): sama seperti p_1-p_3 (foto 1-3 pakai file foto p_1), tapi POSE TERKUNCI = duduk mirror selfie, wajah tertutup hp, satu tangan memegang hp.
   Hanya Sudut kamera yang bisa diubah. Gambar template: media/template-karakter-outfit-lokasi-p4.jpg */
TEMPLATES.push((function(){
  var b=TEMPLATES.filter(function(t){return t.key==='outfit-lokasi-p1';})[0],POSE_DUDUK="Sitting and taking a mirror selfie, but the face is covered by the phone held by the character, with only one hand holding the phone";
  return {
    key:'outfit-lokasi-p4',ref:b.ref,nama:'p_4',gambar:'media/template-karakter-outfit-lokasi-p4.jpg',
    foto:b.foto,
    isian:[P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')],
    susun:function(v){return b.susun({pose:POSE_DUDUK,sudut:v.sudut});}
  };
})());

/* TEMPLATE p_5 · kelompok Karakter+Outfit+Lokasi (13 Des 2026): sama seperti p_1-p_4 (foto 1-3 pakai file foto p_1), tapi POSE TERKUNCI = berdiri mirror selfie, wajah tertutup hp, satu tangan memegang hp.
   Hanya Sudut kamera yang bisa diubah. Gambar template: media/template-karakter-outfit-lokasi-p5.jpg */
TEMPLATES.push((function(){
  var b=TEMPLATES.filter(function(t){return t.key==='outfit-lokasi-p1';})[0],POSE_BERDIRI="Standing and taking a mirror selfie, but the face is covered by the phone held by the character, with only one hand holding the phone";
  return {
    key:'outfit-lokasi-p5',ref:b.ref,nama:'p_5',gambar:'media/template-karakter-outfit-lokasi-p5.jpg',
    foto:b.foto,
    isian:[P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')],
    susun:function(v){return b.susun({pose:POSE_BERDIRI,sudut:v.sudut});}
  };
})());

/* TEMPLATE p_6 · kelompok Karakter+Outfit+Lokasi (13 Des 2026): sama seperti p_1-p_5 (foto 1-3 pakai file foto p_1), tapi POSE TERKUNCI = berdiri di depan cermin,
   satu tangan memegang HP di bagian perut, tangan lainnya menarik ujung baju, full body vertikal dari bawah dagu sampai ujung sepatu (wajah tidak terlihat).
   Teks pose dari user apa adanya (bahasa Indonesia). Hanya Sudut kamera yang bisa diubah. Gambar template: media/template-karakter-outfit-lokasi-p6.jpg */
TEMPLATES.push((function(){
  var b=TEMPLATES.filter(function(t){return t.key==='outfit-lokasi-p1';})[0],POSE_P6="Berdiri di depan cermin sambil memegang HP dengan satu tangan yang posisinya di bagian perut dan tangan lainnya menarik ujung baju , dengan framing full body vertikal dari bawah dagu sampai ujung sepatu sehingga wajah tidak terlihat dan fokus penuh ke outfit.";
  return {
    key:'outfit-lokasi-p6',ref:b.ref,nama:'p_6',gambar:'media/template-karakter-outfit-lokasi-p6.jpg',
    foto:b.foto,
    isian:[P('sudut','Sudut kamera',OPSI.sudut,'Eye Level')],
    susun:function(v){return b.susun({pose:POSE_P6,sudut:v.sudut});}
  };
})());

/* TEMPLATE p_1 & p_2 · kelompok Outfit saja (28 Des 2026, permintaan user): prompt SAMA dan tetap (tanpa isian), beda gambar pratinjau dan label model. */
var PROMPT_OUTFIT_SAJA=`FOTO REFERENSI
Gunakan foto yang diunggah hanya sebagai acuan OUTFIT.
- Abaikan: wajah, pose, latar, pencahayaan, dan tulisan di foto referensi.

KONSEP
Foto realistis bergaya POV selfie vlog saat berjalan santai. Outfit menjadi fokus utama dan terlihat utuh dari leher sampai sepatu.

SUBJEK
Satu perempuan dewasa dengan proporsi tubuh natural, mengenakan outfit dari foto referensi.

POSE
- Sedang berjalan ke arah depan, satu kaki melangkah lebih maju.
- Satu lengan terulur ke arah kamera seperti memegang ponsel sendiri, lengannya keluar di tepi kanan atas foto.
- Lengan satunya menjuntai santai di samping badan.
- Ponsel tidak terlihat.

KAMERA DAN KOMPOSISI
- Kamera depan ponsel, dipegang sendiri sejauh satu lengan.
- Posisi kamera sedikit di atas dada, menunduk ke arah kaki.
- Lensa wide ringan, perspektif natural: badan bagian atas tampak sedikit lebih besar daripada kaki.
- Tepi atas foto memotong tepat di area dagu, mata dan hidung tidak terlihat.
- Subjek dekat dengan kamera, berada di tengah, mengisi sekitar 90% tinggi foto.
- Sepatu terlihat penuh, dengan sedikit lantai di bawahnya.
- Format vertikal 9:16.

LOKASI
Trotoar luar ruangan berlantai batu abu-abu berpola kotak, bersih dan sederhana. Latar hanya lantai.

PENCAHAYAAN
Cahaya siang alami yang lembut, merata, tanpa bayangan keras. Warna outfit akurat sesuai referensi.

GAYA
Seperti cuplikan asli dari video ponsel: candid, tekstur kain tajam, warna natural, tanpa filter berlebihan.

HINDARI
Wajah penuh, ponsel atau tongsis terlihat, pantulan cermin, sudut kamera dari orang lain, kaki terpotong, perubahan desain outfit, teks, logo, dan watermark.`;
/* versi Inggris (user selain admin) — ubah bareng versi Indonesia di atas */
var PROMPT_OUTFIT_SAJA_EN=`REFERENCE PHOTO
Use the uploaded photo only as a reference for the OUTFIT.
- Ignore: the face, pose, background, lighting, and any text in the reference photo.

CONCEPT
A realistic photo in POV selfie vlog style while walking casually. The outfit is the main focus and is fully visible from the neck down to the shoes.

SUBJECT
One adult woman with natural body proportions, wearing the outfit from the reference photo.

POSE
- Walking forward, with one foot stepping further ahead.
- One arm reaches toward the camera as if holding her own phone, the arm leaving the frame at the top right edge of the photo.
- The other arm hangs loosely at her side.
- The phone is not visible.

CAMERA AND COMPOSITION
- Phone front camera, held by herself at arm's length.
- Camera positioned slightly above chest level, tilted down toward the feet.
- Slightly wide lens, natural perspective: the upper body looks a little larger than the legs.
- The top edge of the photo cuts off right at the chin area; the eyes and nose are not visible.
- The subject is close to the camera, centered, filling about 90% of the photo height.
- The shoes are fully visible, with a little floor below them.
- Vertical 9:16 format.

LOCATION
An outdoor sidewalk of grey stone tiles in a square pattern, clean and simple. The background is only the floor.

LIGHTING
Soft, even natural daylight, without harsh shadows. Outfit colors accurate to the reference.

STYLE
Like a real still from a phone video: candid, sharp fabric texture, natural colors, without excessive filters.

AVOID
A full face, a visible phone or selfie stick, mirror reflections, a camera angle from another person, cut-off feet, changes to the outfit design, text, logos, and watermarks.`;
/* 28 Des 2026: dipakai juga tombol Siapkan foto di p_12 Frame (video-template.js) */
window.pbPromptOutfitSaja=function(){return adminPrompt()?PROMPT_OUTFIT_SAJA:PROMPT_OUTFIT_SAJA_EN;};
[['outfit-saja-p1','p_1','media/template-outfit-p1.jpg','ChatGPT'],['outfit-saja-p2','p_2','media/template-outfit-p2-v2.jpg','Nano Banana']].forEach(function(d){
  TEMPLATES.push({
    key:d[0],ref:'outfit',nama:d[1],gambar:d[2],model:d[3],
    desk:'Prompt ini akan membuat foto selfie vlog sambil berjalan, memakai outfit dari foto referensi.',
    foto:[{foto:1,nama:'Outfit',kecil:'media/template-outfit-foto1-v2-kecil.jpg',besar:'media/template-outfit-foto1-v2.jpg'}],
    isian:[],
    susun:function(){return adminPrompt()?PROMPT_OUTFIT_SAJA:PROMPT_OUTFIT_SAJA_EN;}
  });
});

/* 13 Des 2026 (permintaan user): kelompok referensi tampil sebagai ikon + ikon (mudah dipahami audiens), nama foto kecil jadi keterangan di bawah fotonya. Ikon dari key kelompok (karakter-outfit-lokasi -> 3 ikon). */
var LENCANA='<span class="pb-ft-bj" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="9" height="7" rx="1.5"/><rect x="16" y="14" width="5" height="7" rx="1.5"/></svg>Template</span>';
var INL=null,V=null,T=null,PG=null,LS=null,ZM=null,TILE=null,SEDANG_TUTUP=false,CUR=null,HPK=false,AKTIF='karakter-produk';
function cari(k){return T.isian.filter(function(f){return f.k===k;})[0];}
/* PANEL GESER (17 Des 2026, permintaan user, opsi A dari preview-A-panel-geser.html): lembar "Edit dan gunakan" = satu daftar baris
   (ikon, nama bagian, isi saat ini, tanda "Diubah", panah). Ketuk baris = pilihannya muncul satu layar penuh menggeser dari kanan,
   isinya kolom tulis (terisi teks template) + tombol Simpan. Nama produk = kotak di atas daftar;
   selama kosong kotaknya bersinar dan tombol "Buat prompt" mati. Bagian yang tidak punya pilihan (nama produk) = f.opsi null. */
function namaOk(){return T.isian.every(function(f){return f.opsi||String(V[f.k]||'').trim()!=='';});}
function adaUbah(){return T.isian.some(function(f){return f.opsi&&V[f.k]!==f.awal;});}
/* 11 Des 2026 (permintaan user, disamakan dengan Prompt Video): foto yang diketuk diberi tanda "Sedang dipakai"; lembar muncul tumbuh dari foto itu,
   dan saat ditutup menyusut masuk lagi ke fotonya. hapusLembar = tutup langsung tanpa animasi (dipakai saat ganti lembar / tutup halaman). */
function tandaiTile(tile,on){
  if(!tile)return;
  tile.classList.toggle('on',!!on);tile.setAttribute('aria-pressed',on?'true':'false');
  var g=tile.querySelector('.pb-ft-img'),m=g&&g.querySelector('.pb-ft-pakai');
  if(on&&g&&!m){m=document.createElement('span');m.className='pb-ft-pakai';m.textContent='Sedang dipakai';g.appendChild(m);}
  else if(!on&&m)m.parentNode.removeChild(m);
}
function gerakKurang(){try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches);}catch(e){return false;}}
/* TOMBOL KEMBALI HP (11 Des 2026): lembar & zoom foto mendorong satu entri riwayat saat dibuka. Tombol Kembali HP/browser = menutup
   lapisan paling atas (zoom dulu, baru lembar), bukan keluar aplikasi. Kalau ditutup lewat ✕ / area gelap / Esc, entri itu dilepas lagi
   (history.back) supaya riwayat tidak menumpuk. ABAIKAN = jumlah popstate buatan kita sendiri yang tidak boleh diproses ulang. */
var HLS=false,HZM=false,ABAIKAN=0,DARI_POP=false;
function dorong(){try{history.pushState({pbFt:1},'');return true;}catch(e){return false;}}
function lepas(){ABAIKAN++;try{history.back();}catch(e){ABAIKAN--;}}
function balik(){
  if(ABAIKAN>0){ABAIKAN--;return;}
  DARI_POP=true;
  try{
    if(ZM&&HZM){HZM=false;tutupZoom();}
    else if(BB&&HBB){HBB=false;tutupBahan();}
    else if(LS&&HPK){tutupPick();}
    else if(LS&&HLS){HLS=false;tutupLembar();}
  }finally{DARI_POP=false;}
}
window.addEventListener('popstate',balik);
function hapusLembar(){
  var tl=TILE;TILE=null;SEDANG_TUTUP=false;tandaiTile(tl,false);
  if(LS){if(LS.parentNode)LS.parentNode.removeChild(LS);LS=null;}
  if(HPK){var hp=(HPK===true);HPK=false;CUR=null;if(hp&&!DARI_POP)lepas();}
  if(HLS){HLS=false;if(!DARI_POP)lepas();}
}
function geserDariTile(ls,tile){ // kotak foto -> posisi lembar: {dx,dy,sk} untuk transform (titik tengah ke titik tengah, skala lebar)
  var g=tile&&tile.isConnected?tile.querySelector('.pb-ft-img'):null;if(!g||!ls)return null;
  var a=g.getBoundingClientRect(),c=ls.getBoundingClientRect();
  if(!a.width||!c.width)return null;
  return {sk:a.width/c.width,dx:(a.left+a.width/2)-(c.left+c.width/2),dy:(a.top+a.height/2)-(c.top+c.height/2)};
}
function munculDariFoto(){
  if(!LS||!TILE||gerakKurang())return;
  var ls=LS.querySelector('.pb-ft-ls');if(!ls||!ls.animate)return;
  ls.style.animation='none'; // gantikan animasi naik dari bawah
  var g=geserDariTile(ls,TILE);if(!g)return;
  ls.style.transformOrigin='50% 50%';
  ls.animate([
    {transform:'translate('+g.dx+'px,'+g.dy+'px) scale('+g.sk+')',opacity:0},
    {opacity:1,offset:.3},
    {transform:'none',opacity:1}
  ],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
}
function tutupLembar(){
  if(!LS||SEDANG_TUTUP)return;
  var ref=LS,ls=LS.querySelector('.pb-ft-ls'),sc=LS.querySelector('.pb-ft-scrim');
  var g=(ls&&ls.animate&&!gerakKurang())?geserDariTile(ls,TILE):null;
  function beres(){if(LS===ref)hapusLembar();}
  if(!g){beres();return;}
  SEDANG_TUTUP=true;
  ls.style.animation='none';ls.style.transformOrigin='50% 50%';
  var an=ls.animate([
    {transform:'none',opacity:1},
    {opacity:1,offset:.6},
    {transform:'translate('+g.dx+'px,'+g.dy+'px) scale('+g.sk+')',opacity:0}
  ],{duration:320,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  if(sc&&sc.animate){sc.style.animation='none';sc.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease',fill:'forwards'});}
  an.onfinish=beres;an.oncancel=beres;
  setTimeout(beres,700); // jaga-jaga kalau animasi tidak selesai
}
function tutupZoom(){if(ZM&&ZM.parentNode)ZM.parentNode.removeChild(ZM);ZM=null;if(HZM){HZM=false;if(!DARI_POP)lepas();}}
function tutupHalaman(){tutupBahan(true);tutupZoom();hapusLembar();if(PG&&PG.parentNode)PG.parentNode.removeChild(PG);PG=null;document.removeEventListener('keydown',kunci,true);}
function kunci(e){if(e.key!=='Escape')return;e.preventDefault();e.stopPropagation();if(BB)tutupBahan();else if(ZM)tutupZoom();else if(LS&&HPK)tutupPick();else if(LS)tutupLembar();else tutupHalaman();}

/* teks ringkas isi saat ini untuk baris: nama pilihan kalau cocok, kalau tidak teks tulisan sendiri */
function ringkas(f){
  var o=f.opsi&&f.opsi.filter(function(x){return x[1]===V[f.k];})[0];
  return o?o[0]:V[f.k];
}
var SVG=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';};
var IKON_B={
  produk:SVG('<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/>'),
  tampil:SVG('<path d="M8 12V5.5a1.5 1.5 0 013 0V11m0-.5V4.5a1.5 1.5 0 013 0V11m0-4.5a1.5 1.5 0 013 0V14a6 6 0 01-6 6h-1a6 6 0 01-5-2.7L4.5 14a1.5 1.5 0 012.3-1.9L8 13"/>'),
  lokasi:SVG('<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  pose:SVG('<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4.4 3.1-7 7-7s7 2.6 7 7"/>'),
  cahaya:SVG('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'),
  sudut:SVG('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  mood:SVG('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7L19 21.4l-.7-2-2-.7 2-.7z"/>')
};
var CHEV=SVG('<path d="M9 6l6 6-6 6"/>').replace('<svg','<svg class="pb-ft-chev"');
var ICO_X=SVG('<path d="M6 6l12 12M18 6L6 18"/>');
var ICO_BACK=SVG('<path d="M15 6l-6 6 6 6"/>');
function barisHtml(f){
  var ubah=V[f.k]!==f.awal;
  return '<button type="button" class="pb-ft-row'+(ubah?' chg':'')+'" data-buka="'+f.k+'"><span class="pb-ft-ico">'+(IKON_B[f.k]||'')+'</span><span class="pb-ft-tx"><small>'+esc(f.label)+'</small><b>'+esc(ringkas(f))+'</b></span>'+(ubah?'<span class="pb-ft-tag">Diubah</span>':'')+CHEV+'</button>';
}
function isiUtama(){
  var h='',nm=T.isian.filter(function(f){return !f.opsi;})[0];
  if(nm)h+='<div class="pb-ft-namebox'+(String(V[nm.k]).trim()?'':' need')+'"><label for="pb-ft-nm">'+esc(nm.label)+'</label><input type="text" id="pb-ft-nm" class="pb-ft-in" data-f="'+nm.k+'" placeholder="Contoh: '+esc(nm.awal)+'" maxlength="150" enterkeyhint="done" autocomplete="off" value="'+esc(V[nm.k])+'"></div>';
  h+='<div class="pb-ft-rows">'+T.isian.filter(function(f){return f.opsi;}).map(barisHtml).join('')+'</div>';
  return h;
}
function aksiUtama(){
  return (adaUbah()?'<button type="button" class="btn ghost pb-ft-go pb-ft-rsa" data-resetsemua>Reset</button>':'')
    +'<button type="button" class="btn pb-ft-go pb-gen" data-buat'+(namaOk()?'':' disabled')+'>Generate prompt</button>';
}
function kepala(judul,sub){
  LS.querySelector('h2').textContent=judul;
  LS.querySelector('.pb-ft-st').textContent=sub;
}
function tampilForm(){
  kepala('Edit dan gunakan','Template '+T.nama+' siap dipakai');
  LS.querySelector('.pb-ft-isi').innerHTML=isiUtama();
  LS.querySelector('.pb-ft-aksi').innerHTML=aksiUtama();
  var an=LS.querySelector('#pb-ft-adsnote');if(an)an.style.display='';
}
/* hanya isi daftar + tombol yang digambar ulang (nama produk tidak, supaya kursor/keyboard tidak lepas) */
function segarUtama(){
  var r=LS.querySelector('.pb-ft-rows');if(r)r.innerHTML=T.isian.filter(function(f){return f.opsi;}).map(barisHtml).join('');
  LS.querySelector('.pb-ft-aksi').innerHTML=aksiUtama();
}
function resetSemua(){
  T.isian.forEach(function(f){if(f.opsi){V[f.k]=f.awal;}});
  segarUtama();
}
/* PANE KOLOM ISI: satu kolom tulis yang sudah terisi teks bawaan template + tombol Simpan. Tulisan langsung tersimpan saat diketik;
   kalau dikosongkan, yang dipakai teks template. */
function isiPilih(k){
  var f=cari(k),panel=LS.querySelector('.pb-ft-pick');CUR=k;
  panel.innerHTML='<div class="pb-ft-phead"><button type="button" class="pb-ft-bk" data-bk aria-label="Kembali">'+ICO_BACK+'</button><div><small>Ubah</small><h3>'+esc(f.label)+'</h3></div></div>'
    +'<div class="pb-ft-body"><textarea id="pb-ft-ct" class="pb-ft-ta" rows="5" maxlength="800" aria-label="'+esc(f.label)+'" placeholder="'+esc(f.awal)+'">'+esc(V[k])+'</textarea>'
    +'<button type="button" class="pb-ft-awal" data-awal'+(V[k]===f.awal?' hidden':'')+'>Kembalikan teks template</button></div>'
    +'<div class="pb-ft-foot"><button type="button" class="btn pb-ft-go" data-simpan>Simpan</button></div>';
}
function tulis(txt){
  var f=cari(CUR);
  V[CUR]=String(txt).replace(/\s+/g,' ').trim()||f.awal;
  LS.querySelector('[data-awal]').hidden=V[CUR]===f.awal;
}
function keAwal(){
  var a=LS.querySelector('#pb-ft-ct');a.value=cari(CUR).awal;tulis(a.value);
}
function bukaPilih(k){
  if(!LS||HPK)return;
  isiPilih(k);
  LS.querySelector('.pb-ft-track').classList.add('pick');
  LS.querySelector('.pb-ft-pick').setAttribute('aria-hidden','false');
  LS.querySelector('.pb-ft-main').setAttribute('aria-hidden','true');
  HPK=dorong();
  if(!HPK)HPK='tanpa'; // riwayat tidak bisa didorong: tetap tandai terbuka
  var bk=LS.querySelector('.pb-ft-bk');if(bk){try{bk.focus({preventScroll:true});}catch(e){bk.focus();}} // fokus ikut pindah ke pane yang tampil
}
function tutupPick(){
  if(!LS||!HPK)return;
  var k=CUR;
  var lepasRiwayat=(HPK===true);HPK=false;
  if(lepasRiwayat&&!DARI_POP)lepas();
  LS.querySelector('.pb-ft-track').classList.remove('pick');
  LS.querySelector('.pb-ft-pick').setAttribute('aria-hidden','true');
  LS.querySelector('.pb-ft-main').setAttribute('aria-hidden','false');
  segarUtama();
  var br=k&&LS.querySelector('[data-buka="'+k+'"]');if(br){try{br.focus({preventScroll:true});}catch(e){br.focus();}}
}
/* 13 Des 2026 (permintaan user): ketuk "Buat prompt" = loading 2 detik dulu, baru hasilnya tampil. Selama loading isian terkunci (inert);
   kalau lembarnya ditutup sebelum 2 detik, hasil tidak ditampilkan (dicek lewat lembar === LS). */
var LAMA_BUAT=2000;
function buatDenganLoading(tombol){
  if(tombol.getAttribute('aria-busy')==='true')return;
  if(typeof window.pbMaybeShowAd==='function')window.pbMaybeShowAd(); // ads sekali sehari, cuma saat beneran berhasil Buat prompt
  var lembar=LS,isi=lembar.querySelector('.pb-ft-isi');
  [].forEach.call(lembar.querySelectorAll('.pb-ft-aksi button'),function(x){x.disabled=true;}); // Reset dkk ikut terkunci, supaya hasil sesuai pilihan saat tombol ditekan
  tombol.setAttribute('aria-busy','true');tombol.disabled=true;
  tombol.innerHTML='<span class="pb-ft-putar" aria-hidden="true"></span>Membuat prompt…';
  isi.setAttribute('inert','');isi.classList.add('pb-ft-sibuk');
  setTimeout(function(){
    if(LS!==lembar)return;
    isi.removeAttribute('inert');isi.classList.remove('pb-ft-sibuk');
    tampilHasil();
  },LAMA_BUAT);
}
/* ───────── BAHASA HASIL PROMPT TEMPLATE FOTO (27 Des 2026, permintaan user) ─────────
   Admin (pbIsAdmin) = bahasa Indonesia (window.fotoTeks, foto-teks-indonesia.js). User lain = bahasa Inggris
   (susunInggris di bawah, susunannya sama dengan versi Indonesia).
   Pilihan/bawaan template yang berbahasa Indonesia diterjemahkan lewat kamusInggris(); tulisan user sendiri dibiarkan apa adanya.
   Template, pilihan, atau teks FTYPE baru/berubah -> perbarui juga kamusInggris(). */
function kamusInggris(){
  var K={
    'kamar mewah':'luxurious bedroom','kamar tidur aesthetic':'aesthetic bedroom','kamar tidur bergaya Spanyol':'Spanish-style bedroom',
    'ruang tamu mewah':'luxurious living room','teras rumah mewah':'luxurious house terrace','di dalam mobil mewah':'inside a luxury car',
    'Teras rumah aesthetic':'aesthetic house terrace','Teras rumah estetik':'aesthetic house terrace','Di atas awan':'above the clouds',
    'Berdiri sambil menjelaskan produk ke kamera':'Standing while explaining the product to the camera',
    'Duduk sambil menjelaskan produk ke kamera':'Sitting while explaining the product to the camera',
    'duduk sambil menjelaskan produk ke kamera':'Sitting while explaining the product to the camera',
    'Berdiri sambil menjelaskan outfit ke kamera':'Standing while explaining the outfit to the camera',
    'Duduk sambil menjelaskan outfit ke kamera':'Sitting while explaining the outfit to the camera',
    'Duduk di karpet Aladin sambil menjelaskan produk ke kamera':'Sitting on an Aladdin-style flying carpet while explaining the product to the camera',
    'sudut selfie close-up, ponsel tidak terlihat di dalam frame':'close-up selfie angle, the phone is not visible in the frame',
    'selfie cermin sambil berdiri':'standing mirror selfie',
    'miror selfie dengan wajahnya tertutup dengan hp, artinya wajahnya gak akan keliatan dan tertutup dengan hp':'mirror selfie with the face covered by the phone, so the face is hidden behind the phone and never visible',
    'Berdiri di depan cermin sambil memegang HP dengan satu tangan yang posisinya di bagian perut dan tangan lainnya menarik ujung baju , dengan framing full body vertikal dari bawah dagu sampai ujung sepatu sehingga wajah tidak terlihat dan fokus penuh ke outfit.':'Standing in front of a mirror, holding the phone with one hand positioned at the stomach while the other hand pulls the hem of the top, with vertical full-body framing from below the chin to the tips of the shoes, so the face is not visible and the focus is fully on the outfit.',
    'cahaya siang alami yang cerah — cahaya tajam dan bersih, warna alami yang hidup, tanpa filter':'bright natural daylight — crisp, clean light with vivid natural colors, no filter',
    'memperlihatkan produk ke kamera':'showing the product to the camera','dipakai langsung oleh karakter':'worn directly by the character',
    'Di hanger dan dipegang':'on a hanger and held','sudah terpasang pada hanger':'already on a hanger',
    'dipegang satu tangan dan diarahkan ke lensa, tangan satunya memegang HP untuk selfie; produk tetap menghadap lensa, tajam, dan terlihat utuh':'held in one hand and pointed at the lens while the other hand holds the phone for the selfie; the product still faces the lens, sharp and fully visible',
    'tas travel':'travel bag','Tas travel':'travel bag','Tas':'bag','tas':'bag','Gamis':'gamis (long modest dress)','gamis':'gamis (long modest dress)',
    'ambil semua wajah serta outfit yang dipakai':'the whole face and the outfit being worn'
  };
  var F=FTYPE;
  K[F.wajah.extract]='the CHARACTER, including body shape, height, and everything else';
  K[F.wajah.ignore]='the entire outfit being worn';
  K[F.outfit.extract]='the entire outfit being worn';
  K[F.outfit.extract+' kecuali tas']='the entire outfit being worn, except the bag';
  K[F.produk.extract]='the main product in complete detail — shape, color, size, texture, packaging, and all visual features. Include logos and text ONLY if they are really printed or attached directly on the product. This is the HERO product';
  K[F.produk.ignore]='the background, surrounding objects, and any FACE or person in this photo (do not copy their face) — focus ONLY on the main product. Ignore any logo, text, watermark, or writing that is NOT directly on the product (e.g. a brand logo in the background, text on other packaging, a photo watermark)';
  K[F.lokasi.extract]='the location only — architecture, props, background objects, colors, atmosphere, and ALL of the lighting (light direction, color temperature, softness, contrast, shadow behavior)';
  K[F.lokasi.ignore]='any person or character in this photo (including their FACE, hair, skin, and clothes), as well as the CAMERA ANGLE, camera height, viewpoint, and framing of this photo — take ONLY the place and its light';
  return K;
}
function susunInggris(fj){
  var K=kamusInggris(),F=FTYPE,sc=fj.scene||{},refs=fj.reference_photos||[];
  var TIPE={'Wajah Karakter':'Character','Produk':'Product','Outfit Lengkap':'Full Outfit','Lokasi':'Location'};
  function en(v){v=String(v==null?'':v);return Object.prototype.hasOwnProperty.call(K,v)?K[v]:v;}
  function titik(v){v=String(v||'').trim();return !v?'':(/[.!?]$/.test(v)?v:v+'.');}
  function kal(label,v){v=en(v);return v?label+': '+titik(v):'';}
  var charNos=refs.filter(function(r){return r.type==='Wajah Karakter';}).map(function(r){return r.photo_number;});
  function abaikan(r){
    var v=String(r.ignore_completely||''),tas=v===F.outfit.ignore+'. dan abaikan tas';
    if(v===F.outfit.ignore||tas)return 'the HUMAN CHARACTER in this photo (face, hair, skin tone, body shape, everything) — the character comes ONLY from photo '+charNos.join(' and ')+'. From photo '+r.photo_number+', take ONLY the outfit.'+(tas?' Also ignore the bag':'');
    return en(v);
  }
  var p=fj.product,prod=p?'The product is: '+titik(en(p.name)+(p.placement?', '+en(p.placement):'')):'',prodNempel=false;
  var bag=['Create one photorealistic photo.'];
  if(refs.length)bag.push(['REFERENCE PHOTOS',refs.length>1?'From each photo, take ONLY the parts listed and ignore the rest. Do not mix elements between photos.':''].concat(refs.map(function(r){
    var t='Photo '+r.photo_number+' ('+(TIPE[r.type]||r.type)+')',b=[],d=String(r.detail||'');
    if(r.extract_only)b.push('Take: '+titik(en(r.extract_only)));
    if(r.ignore_completely)b.push('Ignore: '+titik(abaikan(r)));
    if(/^Use this photo ONLY for the place itself/.test(d)){
      b.push('Use this photo only for the place and its lighting; the camera angle is set under Camera angle.');
      if(/Add realistic contact shadows/.test(d))b.push('The lighting on the character and outfit must match the location, with realistic contact shadows.');
    }else if(d)b.push('Note: '+titik(en(d)));
    t+=b.length?': '+b.join(' '):':';
    if(prod&&!prodNempel&&r.type==='Produk'){prodNempel=true;t+=' '+prod;}
    return t;
  })).filter(Boolean).join('\n'));
  if(prod&&!prodNempel)bag.push(prod);
  var adaLokasi=refs.some(function(r){return r.type==='Lokasi';})&&/reference photo/.test(String(sc.location||''));
  var cahaya=en(sc.lighting);
  if(/^taken entirely from reference photo/.test(cahaya))cahaya=cahaya.replace(/(reference photo \d+),[\s\S]*$/,'$1');
  bag=bag.concat([adaLokasi?'':kal('Location',sc.location),kal('Pose',sc.pose),kal('Camera angle',sc.camera_angle),
    cahaya?'Lighting: '+titik(cahaya):'',kal('Mood & tone',sc.mood_and_tone||fj.mood_and_tone)].filter(Boolean));
  if(charNos.length>1)bag.push('All characters must be fully and clearly visible in the frame.');
  bag.push('Output: '+(/selfie|mirror|cermin|ponsel|\bphone|\bHP\b/i.test(String(sc.pose))?'smartphone':'DSLR')+' camera.');
  return bag.filter(Boolean).join('\n\n');
}
function adminPrompt(){try{return typeof pbIsAdmin==='function'&&pbIsAdmin();}catch(e){return false;}}
function teksPrompt(fj){
  if(!adminPrompt())return susunInggris(fj);
  return window.fotoTeks(fj).replace('Mood & tone: natural candid lifestyle.','Mood & tone: natural candid, gaya hidup sehari-hari.');
}
function teksHasil(h){return typeof h==='string'?h:teksPrompt(h);}
/* 30 Des 2026: tombol Siapkan foto di p_5, p_6, p_7 Frame (video-template.js), prompt yang sama dengan p_5 Karakter+Outfit+Lokasi */
window.pbPromptOutfitLokasiBerdiri=function(){var t=TEMPLATES.filter(function(x){return x.key==='outfit-lokasi-p5';})[0];return t?teksHasil(t.susun({sudut:'Eye Level'})):'';};
function tampilHasil(){
  kepala('Prompt siap',(T.foto&&T.foto.length)?'Urutan foto:\n'+urutFoto(T):'Template '+T.nama); // 17 Des 2026 (permintaan user): ganti "Template p_1" dengan urutan foto
  LS.querySelector('.pb-ft-isi').innerHTML='<div class="pb-ft-kode"><pre class="pb-ft-pre" id="pb-ft-pre">'+esc(teksHasil(T.susun(V)))+'</pre><button type="button" class="pb-ft-salin" data-salin aria-label="Salin prompt"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/></svg></button></div>';
  LS.querySelector('.pb-ft-aksi').innerHTML=T.isian.length?'<button type="button" class="btn ghost pb-ft-go" data-ubah>Ubah lagi</button>':'';
  var anH=LS.querySelector('#pb-ft-adsnote');if(anH)anH.style.display='none';
  LS.querySelector('.pb-ft-isi').scrollTop=0;
}
function salin(){
  var s=document.getElementById('pb-ft-pre').textContent;
  function ok(){try{showToast('Prompt disalin');}catch(e){}}
  function cad(){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0;';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(e){}document.body.removeChild(a);}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,cad);else cad();
}
function klik(e){
  var t=e.target;
  if(t.closest('[data-x]')){tutupLembar();return;}
  var bk=t.closest('[data-buka]');
  if(bk){bukaPilih(bk.getAttribute('data-buka'));return;}
  if(t.closest('[data-bk]')||t.closest('[data-simpan]')){tutupPick();return;}
  if(t.closest('[data-awal]')){keAwal();return;}
  if(t.closest('[data-resetsemua]')){resetSemua();return;}
  if(t.closest('[data-buat]'))buatDenganLoading(t.closest('[data-buat]'));
  else if(t.closest('[data-ubah]'))tampilForm();
  else if(t.closest('[data-salin]'))salin();
}
function enterNama(e){
  if(e.key!=='Enter')return;var i=e.target;
  if(i&&i.classList&&i.classList.contains('pb-ft-in')){e.preventDefault();i.blur();}
}
function ketik(e){
  var i=e.target;
  if(i.id==='pb-ft-ct'){tulis(i.value);return;}
  if(!i.classList||!i.classList.contains('pb-ft-in'))return;
  var k=i.getAttribute('data-f');V[k]=i.value.trim(); // dirapikan seperti dulu: spasi ujung tidak ikut ke prompt
  var nb=LS.querySelector('.pb-ft-namebox');if(nb)nb.classList.toggle('need',!i.value.trim());
  var go=LS.querySelector('[data-buat]');if(go)go.disabled=!namaOk();
}
function bukaLembar(t,tile,warisRiwayat){
  hapusLembar();T=t;TILE=tile||null;tandaiTile(TILE,true);V={};CUR=null;t.isian.forEach(function(f){V[f.k]=f.opsi?f.awal:'';});
  LS=document.createElement('div');LS.id='pb-ft-lembar';
  LS.innerHTML='<div class="pb-ft-scrim" data-x></div><section class="pb-ft-ls" role="dialog" aria-modal="true" aria-label="Edit dan gunakan"><div class="pb-ft-grab"></div><div class="pb-ft-track"><div class="pb-ft-pane pb-ft-main" aria-hidden="false"><div class="pb-ft-atas"><span class="pb-ft-thumb"><img src="'+esc(t.gambar)+'" alt=""><i>'+esc(t.nama)+'</i></span><div class="pb-ft-t"><h2></h2><p class="pb-ft-st"></p></div><button type="button" class="pb-ft-x" data-x aria-label="Tutup">'+ICO_X+'</button></div><div class="pb-ft-isi"></div><div class="pb-ft-aksi"></div><div id="pb-ft-adsnote" style="text-align:center;padding:0 20px 10px;margin-top:-6px;font-size:11px;color:var(--muted2,#858190);">Ads sehari sekali</div></div><div class="pb-ft-pane pb-ft-pick" aria-hidden="true"></div></div></section>';
  LS.addEventListener('click',klik);LS.addEventListener('input',ketik);LS.addEventListener('keydown',enterNama);
  document.body.appendChild(LS);tampilForm();munculDariFoto();HLS=warisRiwayat?true:dorong();
  if(!t.isian.length)buatDenganLoading(LS.querySelector('[data-buat]')); // tidak ada isian: langsung buat prompt
}
function bukaZoom(f){
  tutupZoom();HZM=dorong();
  ZM=document.createElement('div');ZM.id='pb-ft-zoom';ZM.setAttribute('role','dialog');ZM.setAttribute('aria-modal','true');ZM.setAttribute('aria-label','Foto '+f.foto+' · '+f.nama);
  ZM.innerHTML='<img src="'+esc(f.besar)+'" alt=""><p class="pb-ft-zc">Foto '+f.foto+' · '+esc(f.nama)+'</p><button type="button" class="pb-ft-zx" aria-label="Tutup">✕</button>';
  ZM.addEventListener('click',tutupZoom);
  document.body.appendChild(ZM);
}
/* POPUP TEMPLATE (17 Des 2026, permintaan user): ketuk template mana pun di galeri = popup besar dulu (ukuran sama dengan popup Prompt Video),
   belum masuk ke pengisian. Kiri: foto utama template. Kanan: deskripsi, "Siapkan N foto", foto referensi kecil, kotak "Urutan foto wajib" dan tombol "Pakai prompt ini"
   (deskripsi disusun deskripsiPop). Memakai lapisan ZM yang sama (Esc, tombol Kembali HP, ketuk gelap = tutup). Saat tombol dipakai, entri riwayat popup
   diwariskan ke lembar isian supaya tombol Kembali HP tidak menumpuk. */
/* Deskripsi popup (17 Des 2026, permintaan user): disusun dari bahan yang dipakai template. Karakter selalu ada; "memakai outfit" hanya kalau ada foto outfit;
   "menampilkan produk" hanya kalau ada foto produk; "berada di lokasi" kalau ada foto lokasi ATAU template punya pilihan lokasi. Tanpa tulisan dalam kurung (permintaan user, 17 Des 2026). */
function urutFoto(t){ // "Foto karakter + foto outfit + foto produk + foto lokasi" (sesuai foto referensi template)
  var u=(t.foto||[]).map(function(f){return 'foto '+String(f.nama).toLowerCase();}).join(' + ');
  return u.charAt(0).toUpperCase()+u.slice(1);
}
function deskripsiPop(t){
  var ada={};(t.foto||[]).forEach(function(f){ada[String(f.nama).toLowerCase()]=true;});
  var punyaLokasi=t.isian.some(function(f){return f.k==='lokasi';});
  var bagian=[];
  if(ada.outfit)bagian.push('memakai outfit');
  if(ada.produk)bagian.push('menampilkan produk');
  if(ada.lokasi||punyaLokasi)bagian.push('berada di lokasi');
  var h='Prompt ini akan membuat karakter';
  if(bagian.length===1)h+=' '+bagian[0];
  else if(bagian.length>1)h+=' '+bagian.slice(0,-1).join(', ')+' dan '+bagian[bagian.length-1];
  return h+'.';
}
function bukaPop(t,tile){
  tutupZoom();HZM=dorong();
  ZM=document.createElement('div');ZM.id='pb-ft-pop';
  var fs=t.foto||[];
  var mini=fs.map(function(f){return '<figure role="img" aria-label="Foto '+f.foto+' ('+esc(f.nama)+')"><img src="'+esc(f.kecil)+'" alt=""><figcaption>'+esc(f.nama)+'</figcaption></figure>';}).join('');
  var urut=urutFoto(t);
  ZM.innerHTML='<div class="pb-ftp-gelap" data-x-pop></div>'
    +'<div class="pb-ftp-kotak" tabindex="-1" role="dialog" aria-modal="true" aria-label="Template '+esc(t.nama)+'">'
    +'<button type="button" class="pb-ftp-x" data-x-pop aria-label="Tutup">\u2715</button>'
    +'<div class="pb-ftp-kartu"><div class="pb-ftp-utama"><img src="'+esc(t.gambar)+'" alt=""><span class="pb-ftp-lbl">'+esc(t.model||'Nano Banana')+'</span></div>'
    +'<div class="pb-ftp-isi"><div class="pb-ftp-teks">'
    +'<p class="pb-ftp-desk">'+esc(t.desk||deskripsiPop(t))+'</p>'
    +(fs.length?'<div class="pb-ftp-bahan">Siapkan '+fs.length+' foto</div><div class="pb-ftp-minis">'+mini+'</div>'
      +'<div class="pb-ftp-urut"><p class="pb-ftp-urut-j">Urutan foto wajib</p><p class="pb-ftp-urut-i">'+esc(urut)+'</p></div>':'')
    +'</div>'
    +'<button type="button" class="btn pb-ftp-pakai pb-gen" data-pakai-pop>Generate prompt</button></div></div></div>';
  var el=ZM,waktuBuka=Date.now();
  el.addEventListener('click',function(e){
    var xp=e.target.closest('[data-x-pop]');
    // ketukan ganda cepat pada template: ketukan kedua jatuh di area gelap popup, jangan langsung menutupnya
    if(xp&&xp.classList.contains('pb-ftp-gelap')&&Date.now()-waktuBuka<400)return;
    if(xp){tutupZoom();return;}
    if(e.target.closest('[data-pakai-pop]')){
      if(ZM!==el)return;
      var w=HZM;HZM=false; // entri riwayat popup dipindah ke lembar
      if(el.parentNode)el.parentNode.removeChild(el);ZM=null;
      bukaLembar(t,tile,w);
    }
  });
  document.body.appendChild(el);
  try{el.querySelector('.pb-ftp-kotak').focus({preventScroll:true});}catch(x){}
}
function refAktif(){return REF.filter(function(r){return r.key===AKTIF;})[0]||REF[0];}
/* PILIH BAHAN (16 Des 2026; tampilan dirombak 25 Des 2026, permintaan user): 4 bahan nyala/mati: Karakter (selalu nyala), Outfit, Produk, Lokasi.
   Dipilih di lembar "Foto referensi" (bukaBahan). Kombinasi bahan yang menyala = key REF aktif (AKTIF), jadi galeri hanya menampilkan template
   untuk kombinasi itu. Karakter+Lokasi saja tidak ada: kalau Outfit/Produk terakhir dimatikan, yang satunya otomatis dinyalakan.
   Tambah kombinasi baru = tambah objek di REF (urutan bahan: karakter, outfit, produk, lokasi). foto = gambar contoh bahan di tombol. */
var BHN=[{k:'karakter',n:'Karakter',foto:'media/ref-karakter.jpg'},{k:'outfit',n:'Outfit',foto:'media/ref-outfit.jpg'},{k:'produk',n:'Produk',foto:'media/ref-produk.jpg'},{k:'lokasi',n:'Lokasi',foto:'media/ref-lokasi.jpg'}];
function bahanAktif(){var s={};String(AKTIF).split('-').forEach(function(k){s[k]=true;});return s;}
function kunciBahan(s){var c=BHN.filter(function(b){return s[b.k];}).map(function(b){return b.k;}).join('-');return REF.some(function(r){return r.key===c;})?c:null;}
/* Ketuk Outfit/Produk tidak boleh buntu (16 Des 2026, laporan user): kalau yang dimatikan itu satu-satunya dari keduanya,
   yang satunya otomatis dinyalakan (misal Karakter+Produk+Lokasi, ketuk Produk -> Karakter+Outfit+Lokasi). */
var TUKAR={outfit:'produk',produk:'outfit'};
function gantiBahan(k){var s=bahanAktif(),tukar=null;
  if(k==='karakter'&&s.karakter)return {key:'outfit',tukar:null}; // tanpa karakter hanya ada Outfit saja
  if(AKTIF==='outfit'){s.karakter=true;if(k==='outfit'){delete s.outfit;s.produk=true;}else s[k]=true;return {key:kunciBahan(s),tukar:k==='karakter'?null:'karakter'};}
  if(s[k])delete s[k];else s[k]=true;if(TUKAR[k]&&!s.outfit&&!s.produk){tukar=TUKAR[k];s[tukar]=true;}return {key:kunciBahan(s),tukar:tukar};}
function isiGaleri(){[PG,INL].forEach(function(R){if(R)isiGaleriDi(R);});}
function bahanDipakai(){var s=bahanAktif();return BHN.filter(function(b){return s[b.k];});}
var ICO_CEK=SVG('<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.8"/>');
var ICO_TAMBAH=SVG('<path d="M12 5v14M5 12h14" stroke-width="2.4"/>');
var ICO_BAWAH=SVG('<path d="M6 9l6 6 6-6"/>');
var ICO_LANJUT=SVG('<path d="M9 6l6 6-6 6"/>');
var ICO_JML=SVG('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10.5" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>');
function rangkaGaleri(kembali){
  return '<div class="pb-ft-bar">'+(kembali?'<button type="button" class="pb-ft-back" data-x aria-label="Kembali">‹</button>':'')
    +'<h2>Prompt Foto</h2><button type="button" class="pb-ft-trg" aria-haspopup="dialog"></button></div><p class="pb-ft-ri"></p><div class="pb-ft-tiles"></div>';
}
function isiGaleriDi(R){
  var r=refAktif(),pakai=bahanDipakai(),trg=R.querySelector('.pb-ft-trg');
  trg.innerHTML='<span class="pb-ft-tumpuk" aria-hidden="true">'+pakai.map(function(b){return '<img src="'+b.foto+'" alt="">';}).join('')+'</span>'+ICO_BAWAH;
  trg.setAttribute('aria-label','Ganti foto referensi. Dipakai: '+pakai.map(function(b){return b.n;}).join(', '));
  R.querySelector('.pb-ft-ri').textContent=r.info;
  var list=TEMPLATES.filter(function(t){return t.ref===r.key;});
  R.querySelector('.pb-ft-tiles').innerHTML=list.length?list.map(function(t){
    var n=(t.foto||[]).length;
    return '<button type="button" class="pb-ft-tile" data-t="'+esc(t.key)+'" aria-label="Template '+esc(t.nama)+', '+n+' foto"><span class="pb-ft-img"><img src="'+esc(t.gambar)+'" alt=""><span class="pb-ft-nb">'+esc(t.model||'Nano Banana')+'</span><span class="pb-ft-hsl">Hasilnya</span></span><span class="pb-ft-kaki"><span class="pb-ft-nama">'+esc(t.nama)+'</span><span class="pb-ft-jml">'+ICO_JML+n+'</span></span></button>';
  }).join(''):'<p class="pb-ft-kosong">Belum ada template di kelompok ini.</p>';
}
/* LEMBAR "FOTO REFERENSI" (25 Des 2026): dibuka dari tombol tumpukan foto. Perubahan langsung terlihat di galeri di belakangnya.
   Tombol Kembali HP, Esc, ✕, area gelap, dan "Lihat N template" sama-sama hanya menutup lembar ini. */
var BB=null,HBB=false,BB_ASAL=null,BB_TUNGGU=0;
function bukaBahan(asal){
  if(BB)return;
  var waktuBuka=Date.now();
  BB_ASAL=asal||null;
  BB=document.createElement('div');BB.id='pb-ft-bhn';
  BB.innerHTML='<div class="pb-ftb-gelap" data-tutup></div>'
    +'<section class="pb-ftb-lembar" role="dialog" aria-modal="true" aria-labelledby="pb-ftb-judul" tabindex="-1">'
    +'<div class="pb-ftb-grab" aria-hidden="true"></div>'
    +'<div class="pb-ftb-kepala"><h2 id="pb-ftb-judul">Foto referensi</h2><button type="button" class="pb-ftb-x" data-tutup aria-label="Tutup">'+ICO_X+'</button></div>'
    +'<div class="pb-ftb-isi"><div class="pb-ftb-grid" role="group" aria-labelledby="pb-ftb-judul">'
    +BHN.map(function(b){return '<button type="button" class="pb-ftb-foto" data-b="'+b.k+'"'+'><img src="'+b.foto+'" alt=""><span class="pb-ftb-nama">'+b.n+'</span><span class="pb-ftb-tanda" aria-hidden="true"></span></button>';}).join('')
    +'</div><div class="pb-ftb-urut"><div class="pb-ftb-urut-j"><p>Urutan upload</p><p class="pb-ftb-info" role="status"></p></div><div class="pb-ftb-deret"></div></div></div>'
    +'<div class="pb-ftb-kaki"><button type="button" class="btn pb-ftb-lihat" data-tutup></button></div></section>';
  BB.addEventListener('click',function(e){
    var x=e.target.closest('[data-tutup]');
    if(x){
      // ketukan ganda cepat pada tombol pembuka: ketukan kedua jatuh di area gelap, jangan langsung menutup
      if(x.classList.contains('pb-ftb-gelap')&&Date.now()-waktuBuka<400)return;
      tutupBahan();return;
    }
    var b=e.target.closest('.pb-ftb-foto');if(b)pilihBahan(b.getAttribute('data-b'));
  });
  document.body.appendChild(BB);isiBahan();HBB=dorong();
  try{BB.querySelector('.pb-ftb-lembar').focus({preventScroll:true});}catch(x){}
}
function pilihBahan(k){
  var g=gantiBahan(k);if(!g.key)return;
  AKTIF=g.key;isiGaleri();isiBahan();
  beritahuBahan(g.tukar?BHN.filter(function(b){return b.k===g.tukar;})[0].n+' otomatis dinyalakan':'');
}
function beritahuBahan(teks){
  if(!BB)return;
  var el=BB.querySelector('.pb-ftb-info');
  clearTimeout(BB_TUNGGU);el.textContent=teks;
  if(teks)BB_TUNGGU=setTimeout(function(){el.textContent='';},2600);
}
function isiBahan(){
  if(!BB)return;
  var s=bahanAktif(),n=TEMPLATES.filter(function(t){return t.ref===AKTIF;}).length;
  [].forEach.call(BB.querySelectorAll('.pb-ftb-foto'),function(x){
    var on=!!s[x.getAttribute('data-b')];
    x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false');
    x.querySelector('.pb-ftb-tanda').innerHTML=on?ICO_CEK:ICO_TAMBAH;
  });
  BB.querySelector('.pb-ftb-deret').innerHTML=bahanDipakai().map(function(b){return '<img src="'+b.foto+'" alt="'+b.n+'">';}).join(ICO_LANJUT);
  BB.querySelector('.pb-ftb-lihat').textContent='Lihat '+n+' template';
}
function tutupBahan(langsung){
  if(!BB)return;
  var el=BB,asal=BB_ASAL;BB=null;BB_ASAL=null;clearTimeout(BB_TUNGGU);
  if(HBB){HBB=false;if(!DARI_POP)lepas();}
  function buang(){if(el.parentNode)el.parentNode.removeChild(el);}
  if(langsung||gerakKurang())buang();
  else{el.classList.add('keluar');setTimeout(buang,260);}
  if(asal&&asal.isConnected){try{asal.focus({preventScroll:true});}catch(e){}}
}
window.pbFotoTemplateBuka=function(){
  if(PG)return;
  PG=document.createElement('div');PG.id='pb-ft-page';PG.setAttribute('role','dialog');PG.setAttribute('aria-modal','true');PG.setAttribute('aria-label','Template foto');
  PG.innerHTML=rangkaGaleri(true);
  isiGaleri();
  PG.addEventListener('click',function(e){
    if(e.target.closest('[data-x]')){tutupHalaman();return;}
    klikGaleri(e);
  });
  document.body.appendChild(PG);document.addEventListener('keydown',kunci,true);
};
function klikGaleri(e){
    var tg=e.target.closest('.pb-ft-trg');if(tg){bukaBahan(tg);return;}
    var b=e.target.closest('.pb-ft-tile');if(!b)return;
    if(SEDANG_TUTUP)return;
    var k=b.getAttribute('data-t'),ti=TEMPLATES.filter(function(t){return t.key===k;})[0];if(ti)bukaPop(ti,b);
}
/* GALERI LANGSUNG DI TAB FOTO (11 Des 2026): isi sama dengan halaman lama, tanpa tombol kembali. Esc di galeri ini hanya
   menutup lembar / foto besar (lewat kunciInline), bukan menutup tab. */
function kunciInline(e){if(e.key!=='Escape'||PG)return;if(BB){e.preventDefault();tutupBahan();}else if(ZM){e.preventDefault();tutupZoom();}else if(LS&&HPK){e.preventDefault();tutupPick();}else if(LS){e.preventDefault();tutupLembar();}}
function pasangInline(){
  var box=document.getElementById('pb-ft-inline');if(!box||INL)return;
  INL=box;INL.setAttribute('aria-label','Template foto');
  INL.innerHTML=rangkaGaleri(false);
  isiGaleriDi(INL);
  INL.addEventListener('click',klikGaleri);
  document.addEventListener('keydown',kunciInline);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pasangInline);else pasangInline();
/* PINTU DARI TAB AKUN & PANDUAN (11 Des 2026): Prompt Foto AI dan Karakter Sheet hidup di tab Foto, jadi tab Foto dinyalakan dulu.
   Outfit Studio overlay sendiri (di luar tab), jadi langsung dibuka. */
/* KEMBALI KE PANDUAN (11 Des 2026, audit): kalau Prompt Foto AI / Karakter Sheet dibuka dari tab Akun & Panduan, tombol kembali (‹ di
   Prompt Foto AI) dan "Tutup" / selesai salin di Karakter Sheet membawa user balik ke tab Akun & Panduan, bukan ke galeri Template.
   Penanda DARI dihapus begitu user pindah tab sendiri lewat nav bawah. Kalau Prompt Foto AI dibuka dari Outfit Studio (__osPfa),
   aturan Outfit Studio yang dipakai. */
var DARI='';
function balikPanduan(){
  DARI='';
  var fo=document.getElementById('foto');if(fo&&!fo.classList.contains('active'))return;
  var nb=document.getElementById('ntab-panduan');
  if(nb){try{window.switchPage('panduan',nb);}catch(e){}}
}
document.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  if(t.closest('.ntab')){DARI='';return;}
  if(DARI==='pfa'&&t.closest('.pfa-back')&&!window.__osPfa)setTimeout(balikPanduan,0);
});
(function(){
  var asli=window.csCloseModal;
  if(typeof asli!=='function')return;
  window.csCloseModal=function(){
    var r=asli.apply(this,arguments);
    if(DARI==='cs')setTimeout(balikPanduan,0);
    return r;
  };
})();
/* Outfit Studio dibuka dari Panduan: kalau di dalamnya user sempat ke Prompt Foto AI (tab Foto jadi aktif), saat Outfit Studio
   ditutup user dikembalikan ke Panduan. osClose dibungkus saat pertama dipakai karena filenya dimuat sesudah file ini. */
function bungkusOsClose(){
  var asli=window.osClose;
  if(typeof asli!=='function'||asli.__pbBalik)return;
  var w=function(){var r=asli.apply(this,arguments);if(DARI==='os')setTimeout(balikPanduan,0);return r;};
  w.__pbBalik=true;window.osClose=w;
}
window.pbBukaFotoFitur=function(k){
  if(k==='os'){DARI='os';bungkusOsClose();if(typeof window.osOpen==='function')window.osOpen();return;}
  DARI=k;
  var fo=document.getElementById('foto');
  if(fo&&!fo.classList.contains('active')){
    var nav=document.querySelector('.ntab[onclick*="\'foto\'"]')||document.querySelector('.ntab');
    try{window.switchPage('foto',nav);}catch(e){}
  }
  setTimeout(function(){
    try{
      if(k==='pfa'&&typeof window.pfaOpen==='function')window.pfaOpen();
      else if(k==='cs'&&typeof window.csOpenModal==='function')window.csOpenModal();
    }catch(e){}
  },0);
};

(function css(){
  if(document.getElementById('pb-ft-css'))return;
  var st=document.createElement('style');st.id='pb-ft-css';
  var RULES=[
    '#pb-ft-page,#pb-ft-lembar,#pb-ft-zoom{color:var(--text,#e9edf7);}',
    '#pb-ft-page button,#pb-ft-lembar button{margin:0;letter-spacing:0;text-transform:none;font:inherit;cursor:pointer;touch-action:manipulation;}',
    '#pb-ft-page{position:fixed;inset:0;z-index:8800;overflow:auto;overscroll-behavior:contain;padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px));background:var(--bg,#0b0f19);}',
    '#pb-ft-page .pb-ft-bar{display:flex;align-items:center;gap:6px;}',
    '#pb-ft-page .pb-ft-back{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;color:var(--text,#e9edf7);font-size:30px;line-height:1;}',
    '#pb-ft-page h2,#pb-ft-lembar h2{margin:0;font-size:var(--fs-lg,19px);font-weight:600;letter-spacing:-.3px;text-transform:none;color:var(--text,#e9edf7);}',
    '#pb-ft-page .pb-ft-ri{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;}',
    '#pb-ft-page .pb-ft-kosong{grid-column:1/-1;margin:0;font-size:var(--fs-sm,13px);color:var(--muted,#8b96b3);}',
    /* Tombol kecil tumpukan foto di kanan judul. Margin negatif: tinggi baris judul tetap sama dengan "Prompt Video". */
    '#pb-ft-page .pb-ft-trg{display:flex;flex:none;align-items:center;gap:6px;width:auto;height:42px;min-height:0;margin:-7px 0 -7px auto;padding:0 10px 0 4px;border-radius:999px;background:var(--surface2,#18181C);border:1px solid var(--border-hi,rgba(255,255,255,.14));box-shadow:inset 0 1px 0 rgba(255,255,255,.05);color:var(--muted,#8B8892);transition:transform .12s;-webkit-tap-highlight-color:transparent;}',
    '#pb-ft-page .pb-ft-trg:active{transform:scale(.97);}',
    '#pb-ft-page .pb-ft-trg:focus-visible{outline:2px solid var(--accent,#D9B876);outline-offset:2px;}',
    '#pb-ft-page .pb-ft-trg svg{display:block;width:17px;height:17px;}',
    '#pb-ft-page .pb-ft-tumpuk{display:flex;}',
    '#pb-ft-page .pb-ft-tumpuk img{display:block;width:34px;height:34px;border-radius:50%;object-fit:cover;border:2px solid var(--surface2,#18181C);background:#fff;}',
    '#pb-ft-page .pb-ft-tumpuk img+img{margin-left:-11px;}',
    /* Kartu template: ukuran dan susunan sama dengan .pb-tp-tile di Prompt Video (video-template.js). */
    '#pb-ft-page .pb-ft-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start;margin-top:15px;}',
    '#pb-ft-page .pb-ft-tile{position:relative;display:flex;flex-direction:column;width:100%;min-width:0;min-height:0;padding:4px;background:var(--surface,#121215);border:1px solid var(--border-hi,rgba(255,255,255,.14));border-radius:16px;box-shadow:none;color:var(--text,#F2F0EC);text-align:left;transition:transform .18s ease,border-color .18s ease,background .18s ease;-webkit-tap-highlight-color:transparent;}',
    '#pb-ft-page .pb-ft-tile:active{transform:scale(.97);}',
    '#pb-ft-page .pb-ft-tile:focus-visible{outline:2px solid var(--accent,#D9B876);outline-offset:2px;}',
    '#pb-ft-page .pb-ft-tile.on{border-color:var(--accent,#D9B876);background:var(--accent-dim-bg,rgba(217,184,118,.12));}',
    '#pb-ft-page .pb-ft-img{position:relative;display:block;width:100%;aspect-ratio:9/16;border-radius:12px;overflow:hidden;background:var(--surface2,#18181C);}',
    '#pb-ft-page .pb-ft-img img{display:block;width:100%;height:100%;object-fit:cover;}',
    '#pb-ft-page .pb-ft-img::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 55%,rgba(0,0,0,.7));}',
    '#pb-ft-page .pb-ft-nb{position:absolute;top:6px;right:6px;z-index:3;padding:3px 6px;border-radius:999px;background:rgba(0,0,0,.65);color:#fff;font-size:9px;font-weight:600;line-height:1.3;white-space:nowrap;pointer-events:none;}',
    '#pb-ft-page .pb-ft-hsl{position:absolute;left:6px;bottom:6px;z-index:2;padding:3px 7px;border-radius:999px;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.18);color:var(--accent-2,#F0D9A0);font-size:10px;font-weight:600;line-height:1.2;white-space:nowrap;}',
    '#pb-ft-page .pb-ft-pakai{position:absolute;inset:0;z-index:2;display:grid;place-items:center;padding:4px;background:rgba(0,0,0,.58);color:var(--accent-2,#F0D9A0);font-size:11px;font-weight:700;line-height:1.3;text-align:center;}',
    '#pb-ft-page .pb-ft-tile.on .pb-ft-hsl{display:none;}',
    '#pb-ft-page .pb-ft-kaki{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;padding:7px 4px 3px;}',
    '#pb-ft-page .pb-ft-nama{min-width:0;font-size:13px;font-weight:700;letter-spacing:.2px;line-height:1.2;color:var(--text,#F2F0EC);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '#pb-ft-page .pb-ft-tile.on .pb-ft-nama{color:var(--accent-2,#F0D9A0);}',
    '#pb-ft-page .pb-ft-jml{flex:none;display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:var(--muted,#8B8892);}',
    '#pb-ft-page .pb-ft-jml svg{width:12px;height:12px;stroke-width:1.8;}',
    '@media (hover:hover){#pb-ft-page .pb-ft-tile:hover,#pb-ft-inline .pb-ft-tile:hover{border-color:var(--accent-dim,#B8965F);transform:translateY(-2px);}}',
    '#pb-ft-pop{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px;color:var(--text,#e9edf7);}',
    '#pb-ft-pop .pb-ftp-gelap{position:absolute;inset:0;background:rgba(0,0,0,.72);touch-action:none;animation:pbFtFade .2s ease both;}',
    '#pb-ft-pop .pb-ftp-kotak{position:relative;width:100%;max-width:380px;outline:none;animation:pbFtPopMuncul .26s cubic-bezier(.2,.8,.2,1) both;}',
    '#pb-ft-pop .pb-ftp-kartu{display:grid;grid-template-columns:42% minmax(0,1fr);grid-template-rows:minmax(0,1fr);height:344px;height:min(344px,calc(100dvh - 128px));overflow:hidden;background:var(--surface,#121215);border:1px solid var(--border-hi,rgba(255,255,255,.14));border-radius:18px;}',
    '#pb-ft-pop .pb-ftp-utama{position:relative;min-width:0;background:#000;}',
    '#pb-ft-pop .pb-ftp-utama img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;}',
    '#pb-ft-pop .pb-ftp-lbl{position:absolute;top:6px;right:6px;z-index:2;padding:3px 6px;border-radius:999px;background:rgba(0,0,0,.65);color:#fff;font-size:9px;font-weight:600;line-height:1.3;white-space:nowrap;pointer-events:none;}',
    '#pb-ft-pop .pb-ftp-isi{display:flex;flex-direction:column;min-width:0;min-height:0;padding:10px;}',
    '#pb-ft-pop .pb-ftp-teks{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;}',
    '#pb-ft-pop .pb-ftp-desk{margin:0;font-size:11.5px;line-height:1.45;color:var(--muted,#8b96b3);}',
    '#pb-ft-pop .pb-ftp-bahan{margin:8px 0 5px;font-size:11.5px;font-weight:700;color:var(--text,#e9edf7);}',
    '#pb-ft-pop .pb-ftp-minis{display:flex;gap:6px;}',
    '#pb-ft-pop .pb-ftp-minis figure{flex:1;min-width:0;max-width:46px;margin:0;text-align:center;}',
    '#pb-ft-pop .pb-ftp-minis img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;border:1px solid var(--border-hi,rgba(255,255,255,.14));}',
    '#pb-ft-pop .pb-ftp-minis figcaption{margin-top:2px;font-size:9.5px;line-height:1.2;color:var(--muted,#8b96b3);}',
    '#pb-ft-pop .pb-ftp-urut{margin-top:8px;padding:7px 8px;border-radius:10px;border:1px solid var(--border-hi,rgba(255,255,255,.14));background:rgba(255,255,255,.03);}',
    '#pb-ft-pop .pb-ftp-urut-j{margin:0;font-size:10.5px;color:var(--muted,#8b96b3);}',
    '#pb-ft-pop .pb-ftp-urut-i{margin:4px 0 0;font-size:11px;font-weight:700;line-height:1.4;color:var(--text,#e9edf7);}',
    '#pb-ft-pop .btn.pb-ftp-pakai{flex:none;width:100%;min-height:42px;margin:8px 0 0;padding:10px 6px;font-size:13px;font-weight:600;}',
    '#pb-ft-pop .pb-ftp-x{position:absolute;top:-48px;right:0;z-index:3;width:40px;height:40px;margin:0;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.6);color:#fff;font:inherit;font-size:16px;cursor:pointer;}',
    '@keyframes pbFtPopMuncul{from{opacity:0;transform:scale(.94);}}',
    '@media (max-width:380px){#pb-ft-pop .pb-ftp-kartu{grid-template-columns:39% minmax(0,1fr);}}',
    '@media (prefers-reduced-motion:reduce){#pb-ft-pop .pb-ftp-gelap,#pb-ft-pop .pb-ftp-kotak{animation:none;}}',
    /* LEMBAR "FOTO REFERENSI" (25 Des 2026) */
    '#pb-ft-bhn{position:fixed;inset:0;z-index:9200;color:var(--text,#F2F0EC);}',
    '#pb-ft-bhn button{margin:0;letter-spacing:0;text-transform:none;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;}',
    '#pb-ft-bhn button:focus-visible{outline:2px solid var(--accent,#D9B876);outline-offset:2px;}',
    '#pb-ft-bhn .pb-ftb-gelap{position:absolute;inset:0;background:rgba(0,0,0,.68);touch-action:none;animation:pbFtFade .22s ease both;}',
    '#pb-ft-bhn .pb-ftb-lembar{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:480px;max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;outline:none;background:var(--surface,#121215);border:1px solid var(--border-hi,rgba(255,255,255,.14));border-bottom:0;border-radius:28px 28px 0 0;box-shadow:0 -20px 50px rgba(0,0,0,.45);animation:pbFtNaik .42s cubic-bezier(.2,.8,.2,1) backwards;}',
    '@keyframes pbFtNaik{from{transform:translateY(100%);}}',
    '#pb-ft-bhn.keluar{pointer-events:none;}',
    '#pb-ft-bhn.keluar .pb-ftb-gelap{animation:none;opacity:0;transition:opacity .22s;}',
    '#pb-ft-bhn.keluar .pb-ftb-lembar{animation:none;transform:translateY(100%);transition:transform .24s ease-in;}',
    '#pb-ft-bhn .pb-ftb-grab{flex:none;width:40px;height:4px;margin:10px auto 4px;border-radius:9px;background:var(--border-hi,rgba(255,255,255,.14));}',
    '#pb-ft-bhn .pb-ftb-kepala{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 14px 14px 20px;}',
    '#pb-ft-bhn h2{margin:0;font:500 26px/1.15 \'Newsreader\',Georgia,serif;letter-spacing:-.3px;text-transform:none;color:var(--text,#F2F0EC);}',
    '#pb-ft-bhn .pb-ftb-x{flex:none;display:grid;place-items:center;width:40px;height:40px;min-height:0;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.05);box-shadow:none;color:var(--muted,#8B8892);}',
    '#pb-ft-bhn .pb-ftb-x svg{width:18px;height:18px;}',
    '#pb-ft-bhn .pb-ftb-isi{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 20px 4px;}',
    '#pb-ft-bhn .pb-ftb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}',
    '#pb-ft-bhn .pb-ftb-foto{position:relative;display:block;width:100%;min-height:0;aspect-ratio:1/1;padding:0;overflow:hidden;border-radius:18px;background:var(--surface2,#18181C);border:2px solid var(--accent,#D9B876);box-shadow:none;transition:border-color .2s,transform .12s;}',
    '#pb-ft-bhn .pb-ftb-foto:active{transform:scale(.97);}',
    '#pb-ft-bhn .pb-ftb-foto img{display:block;width:100%;height:100%;object-fit:cover;transition:filter .25s;}',
    '#pb-ft-bhn .pb-ftb-foto::after{content:"";position:absolute;inset:52% 0 0;background:linear-gradient(transparent,rgba(0,0,0,.8));}',
    '#pb-ft-bhn .pb-ftb-nama{position:absolute;left:12px;bottom:10px;z-index:1;font-size:15.5px;font-weight:700;color:#fff;}',
    '#pb-ft-bhn .pb-ftb-tanda{position:absolute;right:9px;top:9px;z-index:1;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--accent,#D9B876);color:#14120C;border:1px solid rgba(0,0,0,.12);box-shadow:0 2px 8px rgba(0,0,0,.35);}',
    '#pb-ft-bhn .pb-ftb-tanda svg{width:16px;height:16px;}',
    '#pb-ft-bhn .pb-ftb-foto:not(.on){border:2px dashed var(--border-hi,rgba(255,255,255,.14));}',
    '#pb-ft-bhn .pb-ftb-foto:not(.on) img{filter:grayscale(1) brightness(.4);}',
    '#pb-ft-bhn .pb-ftb-foto:not(.on) .pb-ftb-tanda{background:rgba(0,0,0,.6);color:#fff;border-color:rgba(255,255,255,.45);}',
    '#pb-ft-bhn .pb-ftb-urut{margin-top:14px;padding:11px 14px;border-radius:16px;background:var(--surface2,#18181C);border:1px solid var(--border,rgba(255,255,255,.07));}',
    '#pb-ft-bhn .pb-ftb-urut-j{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:8px;}',
    '#pb-ft-bhn .pb-ftb-urut p{margin:0;font-size:12px;line-height:1.35;color:var(--muted,#8B8892);}',
    '#pb-ft-bhn .pb-ftb-urut .pb-ftb-info{text-align:right;font-weight:600;color:var(--accent-2,#F0D9A0);}',
    '#pb-ft-bhn .pb-ftb-deret{display:flex;align-items:center;gap:8px;}',
    '#pb-ft-bhn .pb-ftb-deret img{display:block;width:40px;height:40px;border-radius:11px;object-fit:cover;background:#fff;}',
    '#pb-ft-bhn .pb-ftb-deret svg{width:15px;height:15px;color:var(--accent-dim,#B8965F);}',
    '#pb-ft-bhn .pb-ftb-kaki{flex:none;padding:14px 20px calc(18px + env(safe-area-inset-bottom,0px));}',
    '#pb-ft-bhn .btn.pb-ftb-lihat{width:100%;min-height:52px;margin:0;padding:12px 16px;font-size:var(--fs-md,16px);font-weight:600;}',
    '@media (max-height:760px){#pb-ft-bhn .pb-ftb-foto{aspect-ratio:5/4;}}',
    '@media (prefers-reduced-motion:reduce){#pb-ft-bhn .pb-ftb-gelap,#pb-ft-bhn .pb-ftb-lembar{animation:none;}#pb-ft-bhn .pb-ftb-foto,#pb-ft-bhn .pb-ftb-foto img{transition:none;}}',
    '#pb-ft-zoom{position:fixed;inset:0;z-index:9500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(56px + env(safe-area-inset-top,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px));background:rgba(0,0,0,.9);animation:pbFtFade .2s ease both;}',
    '#pb-ft-zoom img{display:block;max-width:100%;max-height:78vh;max-height:78dvh;object-fit:contain;border-radius:14px;}',
    '#pb-ft-zoom.sedang img{max-width:min(100%,320px);max-height:55vh;max-height:55dvh;}',
    '#pb-ft-zoom .pb-ft-zc{margin:0;font-size:var(--fs-sm,13px);color:var(--muted,#8b96b3);}',
    '#pb-ft-zoom .pb-ft-zx{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:12px;display:grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;color:var(--text,#e9edf7);font:inherit;font-size:18px;cursor:pointer;}',
    '#pb-ft-lembar{position:fixed;inset:0;z-index:9000;}',
    '#pb-ft-lembar .pb-ft-scrim{position:absolute;inset:0;background:rgba(0,0,0,.58);touch-action:none;animation:pbFtFade .2s ease both;}',
    '#pb-ft-lembar .pb-ft-go[disabled]{opacity:.45;cursor:not-allowed;}',
    '#pb-ft-lembar .pb-ft-go[aria-busy="true"]{opacity:1;cursor:progress;display:flex;align-items:center;justify-content:center;gap:10px;}',
    '#pb-ft-lembar .pb-ft-putar{width:18px;height:18px;flex:none;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:pb-ft-putar .7s linear infinite;}',
    '@keyframes pb-ft-putar{to{transform:rotate(360deg);}}',
    '#pb-ft-lembar .pb-ft-sibuk{opacity:.5;pointer-events:none;}',
    '#pb-ft-lembar .pb-ft-pre{margin:12px 0 0;padding:12px;max-height:55vh;overflow:auto;border-radius:10px;background:var(--bg,#0b0f19);border:1px solid var(--border,#252d45);font-family:\'JetBrains Mono\',ui-monospace,monospace;font-size:var(--fs-xs,12px);line-height:1.65;color:var(--muted,#8b96b3);white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text;}',
    /* 22 Des 2026 (permintaan user): salin = ikon bulat di kanan atas kotak prompt, sama seperti template video. */
    '#pb-ft-lembar .pb-ft-kode{position:relative;}',
    '#pb-ft-lembar .pb-ft-kode .pb-ft-pre{padding-top:62px;}',
    '#pb-ft-lembar button.pb-ft-salin{position:absolute;top:10px;right:10px;display:grid;place-items:center;width:44px;height:44px;min-height:0;margin:0;padding:0;border-radius:50%;border:1px solid var(--accent,#D9B876);background:var(--surface,#121215);color:var(--accent-2,#F0D9A0);cursor:pointer;}',
    '#pb-ft-lembar .pb-ft-salin svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}',
    '#pb-ft-lembar .btn.pb-ft-go{flex:1;min-height:52px;padding:12px 16px;font-size:var(--fs-md,16px);font-weight:600;}',
    '@keyframes pbFtUp{from{transform:translateY(60px);opacity:0;}}',
    /* PANEL GESER (17 Des 2026, opsi A dari preview-A-panel-geser.html): lembar tinggi tetap, dua pane berdampingan (daftar | pilihan) digeser lewat .pick */
    '#pb-ft-lembar .pb-ft-ls{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:480px;height:min(90vh,760px);height:min(90dvh,760px);display:flex;flex-direction:column;overflow:hidden;padding:0;background:var(--surface,#121215);border:1px solid var(--border-hi,rgba(255,255,255,.14));border-bottom:0;border-radius:28px 28px 0 0;animation:pbFtUp .5s cubic-bezier(.2,.8,.2,1) both;}',
    '#pb-ft-lembar .pb-ft-grab{flex:none;width:40px;height:4px;margin:10px auto 6px;border-radius:9px;background:var(--border-hi,rgba(255,255,255,.14));}',
    '#pb-ft-lembar .pb-ft-track{flex:1;min-height:0;display:flex;width:200%;transition:transform .38s cubic-bezier(.2,.8,.2,1);}',
    '#pb-ft-lembar .pb-ft-track.pick{transform:translateX(-50%);}',
    '#pb-ft-lembar .pb-ft-pane{width:50%;display:flex;flex-direction:column;min-height:0;}',
    '#pb-ft-lembar .pb-ft-pane[aria-hidden="true"]{visibility:hidden;transition:visibility 0s .38s;}',
    '#pb-ft-lembar .pb-ft-pane[aria-hidden="false"]{visibility:visible;}',
    '#pb-ft-lembar .pb-ft-atas{flex:none;display:flex;align-items:center;gap:14px;padding:8px 20px 14px;}',
    '#pb-ft-lembar .pb-ft-thumb{position:relative;flex:none;display:block;width:44px;height:56px;border-radius:12px;overflow:hidden;border:1px solid rgba(217,184,118,.4);background:linear-gradient(160deg,#3a3326,#15130f 70%);}',
    '#pb-ft-lembar .pb-ft-thumb img{display:block;width:100%;height:100%;object-fit:cover;}',
    '#pb-ft-lembar .pb-ft-thumb i{position:absolute;left:0;right:0;bottom:0;padding:8px 0 3px;text-align:center;font-style:normal;font-size:11px;font-weight:700;line-height:1;color:var(--accent-2,#F0D9A0);background:linear-gradient(transparent,rgba(0,0,0,.78));}',
    '#pb-ft-lembar .pb-ft-t{flex:1;min-width:0;}',
    '#pb-ft-lembar .pb-ft-t h2{font:500 26px/1.1 \'Newsreader\',Georgia,serif;letter-spacing:-.3px;}',
    '#pb-ft-lembar .pb-ft-st{margin:3px 0 0;font-size:13px;color:var(--muted,#8B8892);white-space:pre-line;}',
    '#pb-ft-lembar .pb-ft-x{flex:none;display:grid;place-items:center;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.05);box-shadow:none;color:var(--muted,#8B8892);}',
    '#pb-ft-lembar .pb-ft-x svg,#pb-ft-lembar .pb-ft-bk svg{width:18px;height:18px;}',
    '#pb-ft-lembar .pb-ft-isi,#pb-ft-lembar .pb-ft-body{flex:1;min-height:0;overflow:auto;padding:4px 20px 14px;overscroll-behavior:contain;}',
    '#pb-ft-lembar .pb-ft-aksi,#pb-ft-lembar .pb-ft-foot{flex:none;display:flex;gap:10px;align-items:center;padding:12px 20px calc(18px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--border,rgba(255,255,255,.08));background:var(--surface,#121215);}',
    '#pb-ft-lembar .pb-ft-rsa{flex:none;min-height:54px;padding:0 18px;}',
    '#pb-ft-lembar .pb-ft-namebox{margin:2px 0 14px;padding:14px 16px;border-radius:18px;background:var(--surface2,#18181C);border:1px solid var(--border-hi,rgba(255,255,255,.14));transition:border-color .2s,box-shadow .2s;}',
    '#pb-ft-lembar .pb-ft-namebox.need{border-color:rgba(217,184,118,.55);box-shadow:0 0 0 3px var(--accent-dim-bg,rgba(217,184,118,.12));}',
    '#pb-ft-lembar .pb-ft-namebox:focus-within{border-color:var(--accent,#D9B876);}',
    '#pb-ft-lembar .pb-ft-namebox label{display:block;margin:0 0 4px;font-size:12.5px;color:var(--muted,#8B8892);}',
    '#pb-ft-lembar .pb-ft-namebox input{display:block;width:100%;min-height:0;margin:0;padding:2px 0;border:0;border-radius:0;outline:0;box-shadow:none;background:none;color:var(--text,#F2F0EC);font-size:19px;font-weight:600;}',
    '#pb-ft-lembar .pb-ft-namebox input::placeholder{color:#5d5a63;font-weight:500;}',
    '#pb-ft-lembar .pb-ft-rows{display:grid;gap:8px;}',
    '#pb-ft-lembar .pb-ft-ico{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.05);color:var(--muted,#8B8892);transition:background .2s,color .2s;}',
    '#pb-ft-lembar .pb-ft-ico svg{width:20px;height:20px;}',
    '#pb-ft-lembar .pb-ft-chev{flex:none;width:18px;height:18px;color:var(--muted,#8B8892);}',
    '#pb-ft-lembar .pb-ft-row{display:flex;align-items:center;gap:14px;width:100%;min-height:0;margin:0;border-radius:18px;background:var(--surface2,#18181C);border:1px solid var(--border,rgba(255,255,255,.08));box-shadow:none;color:var(--text,#F2F0EC);text-align:left;}',
    '#pb-ft-lembar .pb-ft-row{padding:12px 14px;}',
    '#pb-ft-lembar .pb-ft-tx{flex:1;min-width:0;}',
    '#pb-ft-lembar .pb-ft-tx small{display:block;font-size:12px;color:var(--muted,#8B8892);}',
    '#pb-ft-lembar .pb-ft-tx b{display:block;margin-top:1px;font-size:15.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '#pb-ft-lembar .pb-ft-row.chg{border-color:rgba(217,184,118,.3);}',
    '#pb-ft-lembar .pb-ft-row.chg .pb-ft-ico{background:var(--accent-dim-bg,rgba(217,184,118,.12));color:var(--accent-2,#F0D9A0);}',
    '#pb-ft-lembar .pb-ft-row.chg .pb-ft-tx b{color:var(--accent-2,#F0D9A0);}',
    '#pb-ft-lembar .pb-ft-tag{flex:none;font-size:11.5px;font-weight:600;line-height:1.5;color:var(--accent-2,#F0D9A0);background:var(--accent-dim-bg,rgba(217,184,118,.12));border:1px solid rgba(217,184,118,.28);border-radius:999px;padding:2px 9px;}',
    '#pb-ft-lembar .pb-ft-phead{flex:none;display:flex;align-items:center;gap:6px;padding:6px 20px 14px 12px;}',
    '#pb-ft-lembar .pb-ft-bk{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;color:var(--text,#F2F0EC);}',
    '#pb-ft-lembar .pb-ft-phead small{display:block;font-size:12.5px;color:var(--muted,#8B8892);}',
    '#pb-ft-lembar .pb-ft-phead h3{margin:0;font:500 24px/1.15 \'Newsreader\',Georgia,serif;letter-spacing:-.2px;color:var(--text,#F2F0EC);}',
    '#pb-ft-lembar .pb-ft-ta{display:block;width:100%;min-height:84px;margin:0;padding:14px 16px;box-sizing:border-box;resize:none;border-radius:16px;background:var(--bg,#08080A);border:1px solid var(--accent,#D9B876);box-shadow:none;outline:0;color:var(--text,#F2F0EC);font-size:16px;line-height:1.5;}',
    '#pb-ft-lembar .pb-ft-awal{display:block;min-height:44px;padding:0 4px;border:0;background:none;box-shadow:none;color:var(--accent-2,#F0D9A0);font-size:13px;font-weight:600;}',
    '#pb-ft-lembar .pb-ft-awal[hidden]{display:none;}',
    '#pb-ft-lembar .pb-ft-ta::placeholder{color:#5d5a63;}',
    '#pb-ft-lembar button:focus-visible,#pb-ft-lembar input:focus-visible,#pb-ft-lembar textarea:focus-visible{outline:2px solid var(--accent,#D9B876);outline-offset:2px;}',
    '#pb-ft-lembar .pb-ft-namebox input:focus-visible{outline:0;}',
    '@media (prefers-reduced-motion:reduce){#pb-ft-lembar .pb-ft-track,#pb-ft-lembar .pb-ft-pane,#pb-ft-lembar .pb-ft-namebox{transition:none;}}',
    '@keyframes pbFtFade{from{opacity:0;}}',
    '@media (prefers-reduced-motion:reduce){#pb-ft-lembar .pb-ft-ls,#pb-ft-lembar .pb-ft-scrim,#pb-ft-lembar .pb-ft-cv,#pb-ft-lembar .pb-ft-f.sorot{animation:none;transition:none;}}',
    '@media (prefers-reduced-motion:reduce){#pb-ft-page .pb-ft-trg,#pb-ft-page .pb-ft-tile,#pb-ft-inline .pb-ft-trg,#pb-ft-inline .pb-ft-tile{transition:none;}}',
  ];
  /* Galeri di tab Foto (#pb-ft-inline) memakai gaya yang sama dengan halaman #pb-ft-page, kecuali aturan layar penuhnya. */
  var ext=[];
  RULES.forEach(function(r){
    if(r.charAt(0)==='@')return;
    var i=r.indexOf('{'),sel=r.slice(0,i),bd=r.slice(i);
    var add=sel.split(',').filter(function(x){x=x.trim();return x.indexOf('#pb-ft-page')===0&&!(x==='#pb-ft-page'&&bd.indexOf('position:fixed')>-1);}).map(function(x){return x.trim().replace('#pb-ft-page','#pb-ft-inline');});
    if(add.length)ext.push(add.join(',')+bd);
  });
  ext.push('#pb-ft-inline{display:block;padding:0 0 8px;}');
  /* judul "Prompt Foto" sejajar dengan "Prompt Video": tab Video punya padding atas 8px, tab Foto clamp(12px,2.5vh,20px) — selisihnya ditiadakan */
  ext.push('#foto-tools{margin-top:calc(8px - clamp(12px,2.5vh,20px));}');
  /* app.css mengunci margin #foto-tools (!important), jadi sejajarnya diatur lewat padding .wrap: tab Foto 16px → 8px seperti tab Video */
  ext.push('#foto:not(.pfa-open) .wrap:has(#pb-ft-inline){padding-top:8px!important;}');
  ext.push('#pb-ft-inline .pb-ft-bar{min-height:0;}');
  ext.push('#pb-ft-inline h2{font-size:var(--fs-2xl);font-weight:600;letter-spacing:-.4px;}'); /* samakan dengan judul "Prompt Video" */
  st.textContent=RULES.concat(ext).join('\n');
  document.head.appendChild(st);
})();
})();
