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

/* 13 Des 2026 (permintaan user): kelompok referensi tampil sebagai ikon + ikon (mudah dipahami audiens), nama foto kecil jadi keterangan di bawah fotonya. Ikon dari key kelompok (karakter-outfit-lokasi -> 3 ikon). */
var IKON_F={karakter:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',outfit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3L3 6.5 5.5 10 8 9v11h8V9l2.5 1L21 6.5 16 3c-.6 1.6-2.2 2.5-4 2.5S8.6 4.6 8 3z"/></svg>',produk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',lokasi:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'};
/* 13 Des 2026 (permintaan user): lencana "Template" di pojok kiri atas gambar pratinjau (ikon tata letak + kata Template). */
var LENCANA='<span class="pb-ft-bj" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="9" height="7" rx="1.5"/><rect x="16" y="14" width="5" height="7" rx="1.5"/></svg>Template</span>';
var INL=null,V=null,T=null,PG=null,LS=null,ZM=null,TILE=null,SEDANG_TUTUP=false,CUR=null,HPK=false,AKTIF=REF[0].key;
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
function tutupHalaman(){tutupZoom();hapusLembar();if(PG&&PG.parentNode)PG.parentNode.removeChild(PG);PG=null;document.removeEventListener('keydown',kunci,true);}
function kunci(e){if(e.key!=='Escape')return;e.preventDefault();e.stopPropagation();if(ZM)tutupZoom();else if(LS&&HPK)tutupPick();else if(LS)tutupLembar();else tutupHalaman();}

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
function tampilHasil(){
  kepala('Prompt siap',(T.foto&&T.foto.length)?'Urutan foto:\n'+urutFoto(T):'Template '+T.nama); // 17 Des 2026 (permintaan user): ganti "Template p_1" dengan urutan foto
  LS.querySelector('.pb-ft-isi').innerHTML='<div class="pb-ft-kode"><pre class="pb-ft-pre" id="pb-ft-pre">'+esc(window.fotoTeks(T.susun(V)))+'</pre><button type="button" class="pb-ft-salin" data-salin aria-label="Salin prompt"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/></svg></button></div>';
  LS.querySelector('.pb-ft-aksi').innerHTML='<button type="button" class="btn ghost pb-ft-go" data-ubah>Ubah lagi</button>';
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
    +'<div class="pb-ftp-kartu"><div class="pb-ftp-utama"><img src="'+esc(t.gambar)+'" alt=""></div>'
    +'<div class="pb-ftp-isi"><div class="pb-ftp-teks">'
    +'<p class="pb-ftp-desk">'+esc(deskripsiPop(t))+'</p>'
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
/* PILIH BAHAN (16 Des 2026, permintaan user, opsi D preview-model-foto.html): bagian "Foto referensi" bukan lagi 6 kartu kelompok,
   tapi 4 tombol nyala/mati: Foto Karakter (selalu nyala), Foto Outfit, Foto Produk, Foto Lokasi. Kombinasi bahan yang menyala = key REF aktif
   (AKTIF), jadi galeri template di bawahnya otomatis hanya menampilkan template untuk kombinasi itu. Kombinasi yang tidak ada di REF
   (Karakter+Lokasi saja) tidak ditolak: kalau Outfit/Produk terakhir dimatikan, yang satunya otomatis dinyalakan. Tambah kombinasi baru = tambah objek di REF (urutan bahan: karakter, outfit, produk, lokasi). */
var BHN=[{k:'karakter',n:'Foto Karakter'},{k:'outfit',n:'Foto Outfit'},{k:'produk',n:'Foto Produk'},{k:'lokasi',n:'Foto Lokasi'}];
function bahanAktif(){var s={};String(AKTIF).split('-').forEach(function(k){s[k]=true;});return s;}
function kunciBahan(s){var c=BHN.filter(function(b){return s[b.k];}).map(function(b){return b.k;}).join('-');return REF.some(function(r){return r.key===c;})?c:null;}
/* Ketuk Outfit/Produk tidak boleh buntu (16 Des 2026, laporan user): kalau yang dimatikan itu satu-satunya dari keduanya,
   yang satunya otomatis dinyalakan (misal Karakter+Produk+Lokasi, ketuk Produk -> Karakter+Outfit+Lokasi). */
var TUKAR={outfit:'produk',produk:'outfit'};
function gantiBahan(k){var s=bahanAktif(),tukar=null;if(s[k])delete s[k];else s[k]=true;if(TUKAR[k]&&!s.outfit&&!s.produk){tukar=TUKAR[k];s[tukar]=true;}return {key:kunciBahan(s),tukar:tukar};}
function isiGaleri(){[PG,INL].forEach(function(R){if(R)isiGaleriDi(R);});}
function isiGaleriDi(R){
  var r=refAktif(),s=bahanAktif(),af=document.activeElement,kf=af&&af.getAttribute&&R.contains(af)?af.getAttribute('data-b'):null;
  R.querySelector('.pb-ft-rf').innerHTML=BHN.map(function(b){
    var lk=b.k==='karakter',has=!!s[b.k];
    return '<button type="button" class="pb-ft-bh'+(has?' on':'')+(lk?' lock':'')+'" data-b="'+b.k+'" aria-pressed="'+has+'"'+(lk?' aria-disabled="true"':'')+'><span class="pb-ft-bb"><span class="pb-ft-bt">'+(IKON_F[b.k]||'')+'</span><span class="pb-ft-sw" aria-hidden="true"></span></span><em class="pb-ft-urut" aria-hidden="true">'+(has?BHN.filter(function(x){return s[x.k];}).indexOf(b)+1:'+')+'</em><span class="pb-ft-bx"><b><span class="pb-ft-pre">Foto </span>'+b.n.replace('Foto ','')+'</b><small>'+(lk?'Selalu ada':has?'Dipakai':'Tambah')+'</small></span></button>';
  }).join('');
  var list=TEMPLATES.filter(function(t){return t.ref===r.key;});
  /* FOTO REFERENSI DI BAWAH KETERANGAN (24 Des 2026, permintaan user): tidak lagi di tiap kartu. Contohnya diambil dari template pertama
     di kelompok itu; foto milik tiap template tetap tampil di popup-nya. */
  var contoh=((list[0]&&list[0].foto)||[]).map(function(f){return '<figure class="pb-ft-tw"><span class="pb-ft-no" aria-hidden="true">'+f.foto+'</span><span class="pb-ft-th" role="img" aria-label="Foto '+f.foto+' ('+esc(f.nama)+')"><img src="'+esc(f.kecil)+'" alt=""></span><figcaption>'+esc(f.nama)+'</figcaption></figure>';}).join('<span class="pb-ft-pn" aria-hidden="true">+</span>');
  R.querySelector('.pb-ft-res').innerHTML='<span>Kamu akan menggunakan <b>'+r.jumlah+' foto referensi</b> untuk template prompt di bawah. Foto wajib diurutkan sesuai nomor.</span>'+(contoh?'<div class="pb-ft-contoh" role="group" aria-label="Foto referensi, berurutan">'+contoh+'</div>':'');
  R.querySelector('.pb-ft-hint').textContent='';
  if(kf){var e=R.querySelector('[data-b="'+kf+'"]');if(e)e.focus();}
  R.querySelector('.pb-ft-ri').textContent=r.info;
  R.querySelector('.pb-ft-tiles').innerHTML=list.length?list.map(function(t){
    return '<div class="pb-ft-cell"><div class="pb-ft-card"><button type="button" class="pb-ft-tile" data-t="'+esc(t.key)+'" aria-label="Template '+esc(t.nama)+'"><span class="pb-ft-img"><img src="'+esc(t.gambar)+'" alt=""><span class="pb-ft-nb"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l-2 5 5 11M15 4l2 5-5 11"/></svg><b>Nano Banana</b></span><span class="pb-ft-hsl">Hasilnya</span></span></button><div class="pb-ft-hd"><span class="pb-ft-nama">'+esc(t.nama)+'</span><span class="pb-ft-ch" aria-hidden="true">\u203a</span></div>'+'</div></div>';
  }).join(''):'<p class="pb-ft-kosong">Belum ada template di kelompok ini.</p>';
}
window.pbFotoTemplateBuka=function(){
  if(PG)return;
  PG=document.createElement('div');PG.id='pb-ft-page';PG.setAttribute('role','dialog');PG.setAttribute('aria-modal','true');PG.setAttribute('aria-label','Template foto');
  PG.innerHTML='<div class="pb-ft-bar"><button type="button" class="pb-ft-back" data-x aria-label="Kembali">‹</button><h2>Prompt Foto</h2></div><p class="pb-ft-rl"><b>Foto referensi</b></p><div class="pb-ft-rf" role="group" aria-label="Foto referensi"></div><p class="pb-ft-res"></p><p class="pb-ft-hint" role="status"></p><p class="pb-ft-ri"></p><div class="pb-ft-tiles"></div>';
  isiGaleri();
  PG.addEventListener('click',function(e){
    if(e.target.closest('[data-x]')){tutupHalaman();return;}
    klikGaleri(e);
  });
  document.body.appendChild(PG);document.addEventListener('keydown',kunci,true);
};
function klikGaleri(e){
    var bh=e.target.closest('.pb-ft-bh');
    if(bh){
      var kb=bh.getAttribute('data-b');if(kb==='karakter')return;
      var g=gantiBahan(kb),kotak=bh.closest('#pb-ft-page,#pb-ft-inline');
      if(g.key)AKTIF=g.key;
      isiGaleri();
      return;
    }
    var b=e.target.closest('.pb-ft-tile');if(!b){var kartu=e.target.closest('.pb-ft-card');b=kartu&&kartu.querySelector('.pb-ft-tile');}if(!b)return;
    if(SEDANG_TUTUP)return;
    var k=b.getAttribute('data-t'),ti=TEMPLATES.filter(function(t){return t.key===k;})[0];if(ti)bukaPop(ti,b);
}
/* GALERI LANGSUNG DI TAB FOTO (11 Des 2026): isi sama dengan halaman lama, tanpa tombol kembali. Esc di galeri ini hanya
   menutup lembar / foto besar (lewat kunciInline), bukan menutup tab. */
function kunciInline(e){if(e.key!=='Escape'||PG)return;if(ZM){e.preventDefault();tutupZoom();}else if(LS&&HPK){e.preventDefault();tutupPick();}else if(LS){e.preventDefault();tutupLembar();}}
function pasangInline(){
  var box=document.getElementById('pb-ft-inline');if(!box||INL)return;
  INL=box;INL.setAttribute('aria-label','Template foto');
  INL.innerHTML='<div class="pb-ft-bar"><h2>Prompt Foto</h2></div><p class="pb-ft-rl"><b>Foto referensi</b></p><div class="pb-ft-rf" role="group" aria-label="Foto referensi"></div><p class="pb-ft-res"></p><p class="pb-ft-hint" role="status"></p><p class="pb-ft-ri"></p><div class="pb-ft-tiles"></div>';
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
    '#pb-ft-page .pb-ft-desc{margin:6px 0 0;font-size:var(--fs-sm,13px);color:var(--muted,#8b96b3);}',
    '#pb-ft-page .pb-ft-rf{display:flex;gap:8px;margin-top:14px;overflow-x:auto;padding-bottom:2px;-webkit-overflow-scrolling:touch;}',
    '#pb-ft-page .pb-ft-ri{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;}',
    '#pb-ft-page .pb-ft-kosong{grid-column:1/-1;margin:0;font-size:var(--fs-sm,13px);color:var(--muted,#8b96b3);}',
    '#pb-ft-page .pb-ft-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 12px;margin-top:16px;}',
    '#pb-ft-page .pb-ft-cell{display:flex;flex-direction:column;gap:8px;min-width:0;}',
    '#pb-ft-page .pb-ft-card{position:relative;display:flex;flex-direction:column;min-width:0;}',
    '#pb-ft-page .pb-ft-ov{position:absolute;left:0;right:0;top:0;aspect-ratio:3/4;z-index:2;overflow:hidden;border-radius:12px;pointer-events:none;transition:opacity .2s ease;}',
    '#pb-ft-page .pb-ft-tile.on~.pb-ft-ov{opacity:0;}',
    '#pb-ft-page .pb-ft-bj{position:absolute;left:6px;top:6px;display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 8px 0 6px;border-radius:999px;background:rgba(8,10,16,.68);border:1px solid rgba(255,255,255,.22);color:#fff;font-size:10px;font-weight:700;letter-spacing:.3px;line-height:1;}',
    '#pb-ft-page .pb-ft-bj svg{display:block;width:11px;height:11px;flex:none;}',
    '#pb-ft-page .pb-ft-cap{position:absolute;left:-5px;right:-5px;top:100%;margin-top:3px;text-align:center;font-size:9px;font-weight:500;line-height:1.2;color:rgba(255,255,255,.92);text-shadow:0 1px 2px rgba(0,0,0,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;}',
    '#pb-ft-page .pb-ft-tile{display:flex;flex-direction:column;gap:6px;min-width:0;padding:0;border:0;background:none;box-shadow:none;color:var(--muted,#8b96b3);text-align:center;}',
    '#pb-ft-page .pb-ft-img{display:block;width:100%;aspect-ratio:3/4;border-radius:12px;overflow:hidden;border:1px solid var(--border-hi,#252d45);background:var(--surface2,#1c2335);}',
    '#pb-ft-page .pb-ft-img img{display:block;width:100%;height:100%;object-fit:cover;}',
    '#pb-ft-page .pb-ft-img{position:relative;}',
    '#pb-ft-page .pb-ft-tile.on .pb-ft-img{border-color:var(--accent,#7c8cff);}',
    '#pb-ft-page .pb-ft-pakai{position:absolute;inset:0;z-index:1;display:grid;place-items:center;padding:4px;background:rgba(0,0,0,.58);color:var(--accent-2,#aab4ff);font-size:13px;font-weight:700;line-height:1.3;text-align:center;}',
    '#pb-ft-page .pb-ft-nama{font-size:13px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '#pb-ft-pop{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px;color:var(--text,#e9edf7);}',
    '#pb-ft-pop .pb-ftp-gelap{position:absolute;inset:0;background:rgba(0,0,0,.72);touch-action:none;animation:pbFtFade .2s ease both;}',
    '#pb-ft-pop .pb-ftp-kotak{position:relative;width:100%;max-width:380px;outline:none;animation:pbFtPopMuncul .26s cubic-bezier(.2,.8,.2,1) both;}',
    '#pb-ft-pop .pb-ftp-kartu{display:grid;grid-template-columns:42% minmax(0,1fr);grid-template-rows:minmax(0,1fr);height:344px;height:min(344px,calc(100dvh - 128px));overflow:hidden;background:var(--surface,#121215);border:1px solid var(--border-hi,rgba(255,255,255,.14));border-radius:18px;}',
    '#pb-ft-pop .pb-ftp-utama{position:relative;min-width:0;background:#000;}',
    '#pb-ft-pop .pb-ftp-utama img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;}',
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
    /* TAMPILAN OPSI C "Daftar Bahan" (16 Des 2026, permintaan user): kelompok foto = kartu 2 kolom berisi penjelasan; template = baris dengan gambar di kiri, nama + lencana, dan foto referensi kecil (nomor + ikon). */
    '#pb-ft-page .pb-ft-rf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow:visible;margin-top:14px;}',
    '#pb-ft-page .pb-ft-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:18px;}',
    '#pb-ft-page .pb-ft-card{display:grid;grid-template-columns:60px minmax(0,1fr);grid-template-areas:"img hd" "refs refs";gap:8px;align-items:center;min-width:0;padding:6px;background:linear-gradient(180deg,var(--surface2,#18181C),var(--surface,#121215));border:1px solid var(--border-hi,rgba(255,255,255,.14));border-radius:16px;box-shadow:inset 0 1px 0 rgba(255,255,255,.04);cursor:pointer;}',
    '#pb-ft-page .pb-ft-card:has(.pb-ft-tile.on){border-color:var(--accent,#D9B876);background:var(--accent-dim-bg,rgba(217,184,118,.12));}',
    '#pb-ft-page .pb-ft-hd{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;align-content:center;gap:6px 4px;min-width:0;}',
    '#pb-ft-page .pb-ft-hd .pb-ft-nama{flex:none;font-size:15px;font-weight:600;color:var(--text,#F2F0EC);}',
    '#pb-ft-page .pb-ft-hd .pb-ft-bj{grid-column:1/-1;justify-self:start;position:static;height:auto;padding:3px 7px;border-radius:8px;border:1px solid rgba(217,184,118,.32);background:linear-gradient(135deg,rgba(217,184,118,.16),rgba(217,184,118,.05)),rgba(0,0,0,.58);color:var(--accent-2,#F0D9A0);font-weight:600;letter-spacing:0;}',
    '#pb-ft-page .pb-ft-ch{color:var(--accent,#D9B876);font-size:20px;line-height:1;}',
    '#pb-ft-page .pb-ft-cap{position:static;margin:0;min-width:0;text-align:left;font-size:11px;font-weight:500;color:var(--text,#F2F0EC);text-shadow:none;}',
    '@media (prefers-reduced-motion:reduce){#pb-ft-lembar .pb-ft-ls,#pb-ft-lembar .pb-ft-scrim,#pb-ft-lembar .pb-ft-cv,#pb-ft-lembar .pb-ft-f.sorot{animation:none;transition:none;}}',
    '#pb-ft-page .pb-ft-rl{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:20px 2px 0;}',
    '#pb-ft-page .pb-ft-rl b{font-size:15px;font-weight:600;color:var(--text,#F2F0EC);}',
    '#pb-ft-page .pb-ft-rl span{font-size:12px;color:var(--muted,#8B8892);}',
    '#pb-ft-page .pb-ft-rf{margin-top:10px;}',
    '#pb-ft-page .pb-ft-bh{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:10px;width:100%;min-width:0;min-height:0;padding:12px;border-radius:16px;border:1px solid var(--border-hi,rgba(255,255,255,.14));background:var(--surface,#121215);box-shadow:none;color:var(--text,#F2F0EC);text-align:left;cursor:pointer;transition:border-color .15s,background .15s,transform .12s;-webkit-tap-highlight-color:transparent;}',
    '#pb-ft-page .pb-ft-bh:active{transform:scale(.98);}',
    '#pb-ft-page .pb-ft-bh:focus-visible{outline:2px solid var(--accent,#D9B876);outline-offset:2px;}',
    '#pb-ft-page .pb-ft-bh.on{border-color:var(--accent,#D9B876);background:linear-gradient(135deg,var(--accent-dim-bg,rgba(217,184,118,.12)),transparent),var(--surface,#121215);}',
    '#pb-ft-page .pb-ft-bb{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
    '#pb-ft-page .pb-ft-bt{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:rgba(255,255,255,.05);color:var(--muted,#8B8892);transition:background .15s,color .15s;}',
    '#pb-ft-page .pb-ft-bt svg{width:19px;height:19px;}',
    '#pb-ft-page .pb-ft-bh.on .pb-ft-bt{background:var(--accent-dim-bg,rgba(217,184,118,.12));color:var(--accent-2,#F0D9A0);}',
    '#pb-ft-page .pb-ft-bx{display:grid;gap:1px;min-width:0;line-height:1.3;}',
    '#pb-ft-page .pb-ft-bx b{font-size:13.5px;font-weight:600;color:var(--text,#F2F0EC);}',
    '#pb-ft-page .pb-ft-bx small{font-size:11px;color:var(--muted,#8B8892);}',
    '#pb-ft-page .pb-ft-sw{flex:none;position:relative;width:30px;height:18px;border-radius:99px;background:rgba(255,255,255,.12);transition:background .15s;}',
    '#pb-ft-page .pb-ft-sw::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#cfcdd4;transition:left .15s,background .15s;}',
    '#pb-ft-page .pb-ft-bh.on .pb-ft-sw{background:var(--accent,#D9B876);}',
    '#pb-ft-page .pb-ft-bh.on .pb-ft-sw::after{left:14px;background:#1A1407;}',
    '#pb-ft-page .pb-ft-bh.lock{pointer-events:none;}',
    '#pb-ft-page .pb-ft-bh.lock .pb-ft-sw{opacity:.45;}',
    '#pb-ft-page .pb-ft-res{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;margin:12px 0 0;padding:12px 14px;border-radius:14px;background:var(--surface,#121215);border:1px solid var(--border,rgba(255,255,255,.07));}',
    '#pb-ft-page .pb-ft-res b{font-size:15px;font-weight:600;color:var(--text,#F2F0EC);}',
    '#pb-ft-page .pb-ft-res span{font-size:13.5px;color:var(--muted,#8B8892);}',
    '#pb-ft-page .pb-ft-res span b{font-size:inherit;}',
    '#pb-ft-page .pb-ft-hint{min-height:18px;margin:8px 2px 0;font-size:12px;color:var(--accent-2,#F0D9A0);}',
    '@media (prefers-reduced-motion:reduce){#pb-ft-page .pb-ft-bh,#pb-ft-page .pb-ft-bt,#pb-ft-page .pb-ft-sw,#pb-ft-page .pb-ft-sw::after{transition:none;}}',
    /* Foto kecil "Foto referensi" di kartu template. Semua gayanya cukup diatur di sini (satu tempat). */
    '#pb-ft-page .pb-ft-refs{display:flex;min-width:0;flex-wrap:nowrap;align-items:center;justify-content:flex-start;gap:3px;padding:2px 2px 0;}',
    '#pb-ft-page .pb-ft-tw{display:block;position:relative;flex:1 1 0;max-width:32px;min-width:0;}',
    '#pb-ft-page .pb-ft-th{display:block;width:100%;height:auto;min-width:0;min-height:0;aspect-ratio:1/1;padding:0;border:1px solid rgba(255,255,255,.22);border-radius:8px;overflow:hidden;background:var(--surface2,#1c2335);box-shadow:0 1px 3px rgba(0,0,0,.45);pointer-events:auto;}',
    '#pb-ft-page .pb-ft-th img{display:block;width:100%;height:100%;object-fit:cover;}',
    '#pb-ft-page .pb-ft-no{position:absolute;left:-4px;top:-4px;z-index:1;width:12px;height:12px;border-radius:50%;background:var(--accent,#D9B876);color:#1A1407;text-align:center;font-size:8px;font-weight:800;line-height:12px;pointer-events:none;}',
    /* KARTU OPSI B, 2 PER BARIS (17 Des 2026): gambar kecil di kiri, nama + lencana + panah di kanannya, lalu baris foto referensi bernomor dengan panah urutan di bawahnya. */
    '#pb-ft-page .pb-ft-card .pb-ft-tile{grid-area:img;}',
    '#pb-ft-page .pb-ft-card .pb-ft-img{border-radius:10px;}',
    '#pb-ft-page .pb-ft-card .pb-ft-pakai{font-size:10px;}',
    '#pb-ft-page .pb-ft-hd{grid-area:hd;}',
    '#pb-ft-page .pb-ft-refs{grid-area:refs;}',
    '#pb-ft-page .pb-ft-pn{flex:none;font-size:14px;line-height:1;color:var(--accent,#D9B876);pointer-events:none;user-select:none;}',
    '#pb-ft-page .pb-ft-hd .pb-ft-bj svg{display:none;}'
  ];
/* TAMPILAN RINGKAS (17 Des 2026): 4 bahan jadi satu baris bernomor, kartu template mendatar dengan foto besar. */
[
 '.pb-ft-rf{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;}',
 '.pb-ft-bh{align-items:center;gap:8px;padding:12px 2px 10px;text-align:center;}',
 '.pb-ft-bh:not(.on){border-style:dashed;}',
 '.pb-ft-bb{justify-content:center;}',
 '.pb-ft-bt{width:40px;height:40px;border-radius:13px;}',
 '.pb-ft-pre{display:block;font-weight:inherit;}',
 '.pb-ft-sw,.pb-ft-bx small{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);}',
 '.pb-ft-bx{display:block;text-align:center;}',
 '.pb-ft-bx b{font-size:12px;}',
 '.pb-ft-urut{position:absolute;top:5px;right:5px;width:18px;height:18px;border-radius:50%;font-size:11px;font-weight:800;line-height:18px;font-style:normal;text-align:center;background:var(--accent,#D9B876);color:#1A1407;}',
 '.pb-ft-bh:not(.on) .pb-ft-urut{background:none;color:var(--muted,#8B8892);font-size:15px;}',
 '.pb-ft-tiles{grid-template-columns:minmax(0,1fr);gap:12px;}',
 '.pb-ft-card{grid-template-columns:38% minmax(0,1fr);grid-template-rows:1fr auto;grid-template-areas:"img hd" "img refs";gap:10px 14px;padding:8px;border-radius:20px;}',
 '.pb-ft-card .pb-ft-img{border-radius:14px;}',
 '.pb-ft-hd{align-self:start;padding-top:4px;}',
 '.pb-ft-hd .pb-ft-nama{font-size:15px;}',
 '.pb-ft-rw{grid-area:refs;min-width:0;}',
 '.pb-ft-card .pb-ft-img{position:relative;}',
 /* gaya sama dengan label "Omni 1.2 Flash" di video (app.css) */
 '.pb-ft-card .pb-ft-hsl{position:absolute;top:6px;right:6px;z-index:3;padding:3px 6px;border-radius:999px;background:rgba(0,0,0,0.65);color:#fff;font-size:9px;font-weight:600;line-height:1.3;white-space:nowrap;pointer-events:none;}',
 /* gaya sama dengan lencana "Cocok semua produk" (.pb-tp-lencana di video-template.js) */
 '.pb-ft-card .pb-ft-nb{position:absolute;left:6px;bottom:6px;z-index:2;pointer-events:none;display:inline-flex;align-items:center;gap:4px;padding:3px 8px 3px 6px;border-radius:8px;border:1px solid rgba(217,184,118,0.32);background:linear-gradient(135deg,rgba(217,184,118,0.16),rgba(217,184,118,0.05)),rgba(0,0,0,0.58);box-shadow:inset 0 1px 0 rgba(255,255,255,0.05);color:var(--accent,#D9B876);font-size:9px;line-height:1.25;white-space:nowrap;}',
 '.pb-ft-card .pb-ft-nb svg{flex:none;}',
 '.pb-ft-card .pb-ft-nb b{font-weight:600;color:var(--accent-2,#E8CD94);}',
 '.pb-ft-rjdl{display:block;margin:0 0 8px 2px;font-size:11px;color:var(--muted,#8B8892);}',
 '.pb-ft-card .pb-ft-tw{max-width:42px;}',
 '.pb-ft-card>:last-child{align-self:end;padding-bottom:6px;}',
 '.pb-ft-card{grid-template-rows:auto;grid-template-areas:"img hd";}',
 '.pb-ft-card>.pb-ft-hd:last-child{align-self:center;padding-bottom:0;}',
 '.pb-ft-contoh{display:flex;justify-content:center;align-items:flex-start;gap:12px;width:100%;margin-top:6px;}',
 '.pb-ft-contoh .pb-ft-tw{flex:0 1 60px;max-width:60px;margin:0;}',
 '.pb-ft-contoh .pb-ft-no{width:17px;height:17px;font-size:10px;line-height:17px;left:-6px;top:-6px;color:#1A1407;}',
 '.pb-ft-contoh figcaption{margin-top:5px;text-align:center;font-size:11px;color:var(--muted,#8B8892);}',
 '.pb-ft-contoh .pb-ft-pn{align-self:center;margin-bottom:18px;color:var(--accent,#D9B876);}'
].forEach(function(r){RULES.push('#pb-ft-page#pb-ft-page '+r.split(',.').join(',#pb-ft-page#pb-ft-page .'),'#pb-ft-inline#pb-ft-inline '+r.split(',.').join(',#pb-ft-inline#pb-ft-inline .'));});
RULES.push('@media (min-width:600px){#pb-ft-page#pb-ft-page .pb-ft-tiles,#pb-ft-inline#pb-ft-inline .pb-ft-tiles{grid-template-columns:repeat(2,minmax(0,1fr));}}');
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
  ext.push('#pb-ft-inline .pb-ft-bar{min-height:0;}');
  ext.push('#pb-ft-inline h2{font-size:var(--fs-2xl);font-weight:600;letter-spacing:-.4px;}'); /* samakan dengan judul "Prompt Video" */
  /* layar lebar (tablet/laptop) tetap 4 per baris; ditaruh paling akhir supaya tidak tertimpa aturan HP */
  ext.push('@media (min-width:700px){#pb-ft-page .pb-ft-tiles,#pb-ft-inline .pb-ft-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));}}');
  st.textContent=RULES.concat(ext).join('\n');
  document.head.appendChild(st);
})();
})();
