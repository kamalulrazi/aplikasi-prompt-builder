/* ============================================================
   FOTO · TEMPLATE (9 Des 2026, permintaan user)
   SEJAK 11 Des 2026: galeri TIDAK lagi dibuka lewat tombol "Template". Ketuk ikon Foto di nav bawah = galeri langsung tampil
   (dipasang ke #pb-ft-inline di #foto-tools lewat pasangInline()). Halaman layar penuh lama (pbFotoTemplateBuka) tetap ada tapi tidak dipakai.
   pbBukaFotoFitur('pfa'|'cs'|'os') di bawah = pintu Prompt Foto AI / Karakter Sheet / Outfit Studio dari tab Akun & Panduan.
   Tab Foto → tombol "Template" (#pb-ft-entry, di #foto-tools) → halaman galeri (HP: 2 foto per baris, layar lebar 700px ke atas: 4)
   → ketuk foto → lembar dari bawah "Apa yang mau diubah?" (pilihan dari prompt template) → "Buat prompt"
   → hasil JSON + tombol Salin. Teks pilihan Lokasi / Cahaya / Sudut / Mood / Pose disalin dari chip wizard Foto.
   LEMBAR "Apa yang mau diubah?" (9 Des 2026): semua bagian TERTUTUP saat dibuka (akordeon), (tidak ada yang otomatis terbuka); KUNCI: kalau ada isian tanpa pilihan (Nama produk), bagian lain + tombol "Buat prompt" terkunci sampai nama produk diketik; isian tanpa pilihan ("Nama produk") diberi SOROTAN berdenyut + lencana "Isi di sini" sampai diketuk; tiap baris menampilkan
   nama bagian + isi saat ini. Ketuk baris = buka bagian itu saja (bagian lain otomatis tertutup), pilih salah satu opsi = bagian itu menutup sendiri, ketuk lagi = tutup.
   KELOMPOK FOTO REFERENSI (9 Des 2026): bagian paling atas galeri ada pilihan kelompok (REF). Kelompok: Karakter+Outfit+Produk (3 foto, paling atas), Karakter + Produk, Karakter+Outfit (2 foto). Tiap template punya field ref:'<key REF>' dan hanya tampil di kelompoknya.
   KELOMPOK Karakter+Outfit+Lokasi (13 Des 2026): 3 foto (karakter, outfit tanpa tas, lokasi), template p_1; Lokasi/Cahaya/Mood otomatis dari foto 3.
   PILIH BAHAN (16 Des 2026, permintaan user): "Model foto" diganti "Foto referensi"; 6 kartu kelompok diganti 4 tombol nyala/mati (opsi D di preview-model-foto.html): Foto Karakter (selalu ada), Foto Outfit, Foto Produk, Foto Lokasi. Bahan yang menyala = key REF aktif, jadi template yang tampil mengikuti bahan. Kombinasi yang tidak ada di REF ditolak dengan petunjuk. Label diawali kata "Foto".
   TAMBAH KELOMPOK BARU: tambah satu objek di REF (key, nama, jumlah, info), lalu beri ref itu di template-nya.
   FOTO REFERENSI KECIL (9 Des 2026): tiap template boleh punya foto:[{foto,nama,kecil,besar}, ...] — tampil sebagai foto kecil + tanda plus di atas gambar template; ketuk = diperbesar (ketuk lagi / Esc = tutup).
   NOMOR FOTO KECIL (9 Des 2026): tiap foto kecil diberi nomor urut kecil (1, 2, ...) di atasnya (kelas pb-ft-no), sesuai urutan foto referensi.
   TAMPILAN KARTU TEMPLATE (13 Des 2026, permintaan user): foto kecil (nomor + nama) sekarang DI DALAM gambar pratinjau (strip di bawah gambar: .pb-ft-ov > .pb-ft-refs), bukan di luar/atas lagi. Pojok kiri atas ada lencana "Template" (LENCANA) supaya kartu langsung terbaca sebagai template tanpa deskripsi; teks deskripsi kelompok (.pb-ft-ri, isi REF.info) tidak ditampilkan lagi (disembunyikan secara visual, tetap terbaca pembaca layar).
   EMOJI BAGIAN: peta IKON (kunci isian → emoji) di atas fungsi esc().
   TAMBAH TEMPLATE BARU: tambah satu objek di TEMPLATES (key, nama, gambar, isian, susun). Foto taruh di media/.
   BAGIAN TERKUNCI (9 Des 2026): bagian yang tak boleh diubah user (Pose di p_2) TIDAK dimasukkan ke isian dan nilainya ditanam tetap di susun().
   Tidak memakai jatah generate (hanya menyusun teks). Semua kelas berawalan pb-ft-; gaya ditanam di sini.
   ============================================================ */
(function(){
'use strict';
var POSE_OUTFIT=[["Berdiri menjelaskan outfit", "Berdiri sambil menjelaskan outfit ke kamera"], ["Duduk menjelaskan outfit", "Duduk sambil menjelaskan outfit ke kamera"], ["Selfie — pegang kamera", "sudut selfie close-up, ponsel tidak terlihat di dalam frame"], ["Mirror Selfie Berdiri", "selfie cermin sambil berdiri"]];
var OPSI={"tampil": [["Dipegang — ke kamera", "memperlihatkan produk ke kamera"], ["Dipakai langsung", "dipakai langsung oleh karakter"]], "lokasi": [["Kamar Mewah", "kamar mewah"], ["Kamar Aesthetic", "kamar tidur aesthetic"], ["Kamar Spanyol", "kamar tidur bergaya Spanyol"], ["Ruang Tamu Mewah", "ruang tamu mewah"], ["Teras Rumah Mewah", "teras rumah mewah"], ["Di Dalam Mobil Mewah", "di dalam mobil mewah"]], "pose": [["Berdiri menjelaskan", "Berdiri sambil menjelaskan produk ke kamera"], ["Duduk menjelaskan", "Duduk sambil menjelaskan produk ke kamera"], ["Selfie — pegang kamera", "sudut selfie close-up, ponsel tidak terlihat di dalam frame"], ["Mirror Selfie Berdiri", "selfie cermin sambil berdiri"]], "cahaya": [["Siang Cerah", "cahaya siang alami yang cerah — cahaya tajam dan bersih, warna alami yang hidup, tanpa filter"], ["Window Light Samping", "soft natural window light from the side — gentle indoor daylight, airy and bright, no filter"]], "sudut": [["Low Angle — Dramatis", "low angle shot — camera positioned below eye level looking upward, subject appears powerful, tall, and dominant, dramatic perspective"], ["High Angle — Soft Editorial", "high angle shot — camera positioned above eye level looking downward, subject appears smaller and more approachable, soft editorial feel"], ["Eye Level", "eye level shot — camera positioned exactly at subject eye level, natural and neutral perspective, direct connection with viewer"]], "mood": [["Natural Candid", "natural candid lifestyle — unposed and authentic, real-life moment, organic and relaxed, no studio feel"], ["Dark Moody", "dark moody cinematic — deep shadows, rich dark tones, dramatic and mysterious, cinematic quality, low-key lighting"], ["Luxury Premium", "luxury premium editorial — polished and refined, sophisticated elegance, premium quality feel, clean and elevated"]]};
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
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang — ke kamera'),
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
        {photo_number:2,type:'Produk',extract_only:'produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.',ignore_completely:'background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)',face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).',detail:p}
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
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil wajah aja',ignore_completely:'abaikan seluruh outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Outfit Lengkap',extract_only:'ambil seluruh outfit yang dipakai',ignore_completely:'abaikan WAJAH orang di foto ini (wajah, rambut, warna kulit, bentuk tubuh) — wajah karakter HANYA dari foto Karakter Sheet. Ambil HANYA outfitnya',face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).'}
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
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil wajah aja',ignore_completely:'abaikan seluruh outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Outfit Lengkap',extract_only:'ambil seluruh outfit yang dipakai',ignore_completely:'abaikan WAJAH orang di foto ini (wajah, rambut, warna kulit, bentuk tubuh) — wajah karakter HANYA dari foto Karakter Sheet. Ambil HANYA outfitnya',face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).'}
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
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang — ke kamera'),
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
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil wajah aja',ignore_completely:'abaikan seluruh outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Outfit Lengkap',extract_only:'ambil seluruh outfit yang dipakai',ignore_completely:'abaikan WAJAH orang di foto ini (wajah, rambut, warna kulit, bentuk tubuh) — wajah karakter HANYA dari foto Karakter Sheet. Ambil HANYA outfitnya',face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).'},
        {photo_number:3,type:'Produk',extract_only:'produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.',ignore_completely:'background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)',face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).',detail:p}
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
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang — ke kamera'),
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
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil wajah aja',ignore_completely:'abaikan seluruh outfit yang dipakai',identity_priority:'This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image.'},
        {photo_number:2,type:'Outfit Lengkap',extract_only:'ambil seluruh outfit yang dipakai',ignore_completely:'abaikan WAJAH orang di foto ini (wajah, rambut, warna kulit, bentuk tubuh) — wajah karakter HANYA dari foto Karakter Sheet. Ambil HANYA outfitnya',face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).'},
        {photo_number:3,type:'Produk',extract_only:'produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.',ignore_completely:'background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)',face_rule:'This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).',detail:p}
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
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang — ke kamera'),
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
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil wajah aja',ignore_completely:'abaikan seluruh outfit yang dipakai',identity_priority:"This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image."},
        {photo_number:2,type:'Outfit Lengkap',extract_only:'ambil seluruh outfit yang dipakai',ignore_completely:"abaikan WAJAH orang di foto ini (wajah, rambut, warna kulit, bentuk tubuh) — wajah karakter HANYA dari foto Karakter Sheet. Ambil HANYA outfitnya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet)."},
        {photo_number:3,type:'Produk',extract_only:"produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.",ignore_completely:"background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:4,type:'Lokasi',extract_only:"lokasi saja — arsitektur, properti, benda latar, warna, suasana, dan SELURUH pencahayaan (arah cahaya, suhu warna, kelembutan, kontras, perilaku bayangan)",ignore_completely:"orang atau karakter apa pun di foto ini (termasuk WAJAH, rambut, kulit, dan pakaiannya) serta SUDUT KAMERA, ketinggian kamera, sudut pandang, dan framing foto ini — ambil HANYA tempat dan cahayanya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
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
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang — ke kamera'),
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
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil wajah aja',ignore_completely:'abaikan seluruh outfit yang dipakai',identity_priority:"This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image."},
        {photo_number:2,type:'Outfit Lengkap',extract_only:'ambil seluruh outfit yang dipakai',ignore_completely:"abaikan WAJAH orang di foto ini (wajah, rambut, warna kulit, bentuk tubuh) — wajah karakter HANYA dari foto Karakter Sheet. Ambil HANYA outfitnya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet)."},
        {photo_number:3,type:'Produk',extract_only:"produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.",ignore_completely:"background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:4,type:'Lokasi',extract_only:"lokasi saja — arsitektur, properti, benda latar, warna, suasana, dan SELURUH pencahayaan (arah cahaya, suhu warna, kelembutan, kontras, perilaku bayangan)",ignore_completely:"orang atau karakter apa pun di foto ini (termasuk WAJAH, rambut, kulit, dan pakaiannya) serta SUDUT KAMERA, ketinggian kamera, sudut pandang, dan framing foto ini — ambil HANYA tempat dan cahayanya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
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
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang — ke kamera'),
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
        {photo_number:2,type:'Produk',extract_only:"produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.",ignore_completely:"background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:3,type:'Lokasi',extract_only:"lokasi saja — arsitektur, properti, benda latar, warna, suasana, dan SELURUH pencahayaan (arah cahaya, suhu warna, kelembutan, kontras, perilaku bayangan)",ignore_completely:"orang atau karakter apa pun di foto ini (termasuk WAJAH, rambut, kulit, dan pakaiannya) serta SUDUT KAMERA, ketinggian kamera, sudut pandang, dan framing foto ini — ambil HANYA tempat dan cahayanya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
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
        {photo_number:2,type:'Produk',extract_only:"produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.",ignore_completely:"background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:3,type:'Lokasi',extract_only:"lokasi saja — arsitektur, properti, benda latar, warna, suasana, dan SELURUH pencahayaan (arah cahaya, suhu warna, kelembutan, kontras, perilaku bayangan)",ignore_completely:"orang atau karakter apa pun di foto ini (termasuk WAJAH, rambut, kulit, dan pakaiannya) serta SUDUT KAMERA, ketinggian kamera, sudut pandang, dan framing foto ini — ambil HANYA tempat dan cahayanya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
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
        {photo_number:2,type:'Produk',extract_only:"produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.",ignore_completely:"background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:3,type:'Lokasi',extract_only:"lokasi saja — arsitektur, properti, benda latar, warna, suasana, dan SELURUH pencahayaan (arah cahaya, suhu warna, kelembutan, kontras, perilaku bayangan)",ignore_completely:"orang atau karakter apa pun di foto ini (termasuk WAJAH, rambut, kulit, dan pakaiannya) serta SUDUT KAMERA, ketinggian kamera, sudut pandang, dan framing foto ini — ambil HANYA tempat dan cahayanya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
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
    P('tampil','Cara tampil produk',OPSI.tampil,'Dipegang — ke kamera'),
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
        {photo_number:2,type:'Produk',extract_only:"produk utama secara detail lengkap — bentuk, warna, ukuran, tekstur, kemasan, semua fitur visual. Logo dan tulisan HANYA jika memang tercetak/tertempel langsung di produknya. Ini adalah produk HERO.",ignore_completely:"background, benda-benda di sekitar, dan WAJAH atau orang apa pun di foto ini (jangan tiru wajahnya) — fokus HANYA pada produk utama saja. Abaikan logo, tulisan, watermark, atau teks apapun yang TIDAK berada langsung di/pada produk (misal: logo brand di latar, tulisan di kemasan lain, watermark foto)",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:p},
        {photo_number:3,type:'Lokasi',extract_only:"lokasi saja — arsitektur, properti, benda latar, warna, suasana, dan SELURUH pencahayaan (arah cahaya, suhu warna, kelembutan, kontras, perilaku bayangan)",ignore_completely:"orang atau karakter apa pun di foto ini (termasuk WAJAH, rambut, kulit, dan pakaiannya) serta SUDUT KAMERA, ketinggian kamera, sudut pandang, dan framing foto ini — ambil HANYA tempat dan cahayanya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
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
        {photo_number:1,type:'Wajah Karakter',extract_only:'ambil wajah aja',ignore_completely:'abaikan seluruh outfit yang dipakai',identity_priority:"This photo is the ONLY source of the character’s face and identity (facial features, skin tone, hair). No other reference photo may influence the face. Any face that appears in other reference photos must NOT appear in the result. This is the only person in the final image."},
        {photo_number:2,type:'Outfit Lengkap',extract_only:'ambil seluruh outfit yang dipakai kecuali tas',ignore_completely:"abaikan WAJAH orang di foto ini (wajah, rambut, warna kulit, bentuk tubuh) — wajah karakter HANYA dari foto Karakter Sheet. Ambil HANYA outfitnya. dan abaikan tas",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet)."},
        {photo_number:3,type:'Lokasi',extract_only:"lokasi saja — arsitektur, properti, benda latar, warna, suasana, dan SELURUH pencahayaan (arah cahaya, suhu warna, kelembutan, kontras, perilaku bayangan)",ignore_completely:"orang atau karakter apa pun di foto ini (termasuk WAJAH, rambut, kulit, dan pakaiannya) serta SUDUT KAMERA, ketinggian kamera, sudut pandang, dan framing foto ini — ambil HANYA tempat dan cahayanya",face_rule:"This photo may contain a real person. Completely ignore that person’s face, hair, skin tone, body shape, and identity — never copy or blend them into the result, and do not include that person or any other person visible in this photo (including people in the background) in the result. The face in the final image comes ONLY from reference photo 1 (character sheet).",detail:"Use this photo ONLY for the place itself and its lighting. IGNORE its camera angle, camera height, viewpoint, lens perspective, and framing completely — the camera angle is defined separately in the scene settings. Light the character and outfit exactly the same way the location is lit, so the shadows, highlights, and color cast on skin and clothes match the environment. Add realistic contact shadows on the ground."}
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
var INL=null,V=null,T=null,PG=null,LS=null,ZM=null,TILE=null,SEDANG_TUTUP=false,OPEN={},SOROT={},NAMA_OK=false,AKTIF=REF[0].key;
function cari(k){return T.isian.filter(function(f){return f.k===k;})[0];}
/* KUNCI SEBELUM NAMA PRODUK (9 Des 2026): kalau template punya isian tanpa pilihan (Nama produk), semua bagian lain + tombol
   "Buat prompt" terkunci sampai user mengetik nama produk. Kosongkan lagi = terkunci lagi. Template tanpa nama produk tidak terkunci. */
function adaNama(){return T.isian.some(function(f){return !f.opsi;});}
function kunciBaris(f){return !!f.opsi&&adaNama()&&!NAMA_OK;}
function teksSub(){return (adaNama()&&!NAMA_OK)?'Isi nama produk dulu. Bagian lainnya terbuka setelah kamu mengetik.':'Ketuk bagian yang mau diganti. Sisanya tetap seperti template.';}
function perbaruiKunci(){
  [].forEach.call(LS.querySelectorAll('.pb-ft-f'),function(w){
    var kn=kunciBaris(cari(w.getAttribute('data-k')));
    w.classList.toggle('kunci',kn);
    w.querySelector('.pb-ft-fh').setAttribute('aria-disabled',kn?'true':'false');
  });
  var s=LS.querySelector('.pb-ft-sub');if(s)s.textContent=teksSub();
  var b=LS.querySelector('[data-buat]');if(b)b.disabled=adaNama()&&!NAMA_OK;
}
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
    else if(LS&&HLS){HLS=false;tutupLembar();}
  }finally{DARI_POP=false;}
}
window.addEventListener('popstate',balik);
function hapusLembar(){
  var tl=TILE;TILE=null;SEDANG_TUTUP=false;tandaiTile(tl,false);
  if(LS){if(LS.parentNode)LS.parentNode.removeChild(LS);LS=null;}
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
function kunci(e){if(e.key!=='Escape')return;e.preventDefault();e.stopPropagation();if(ZM)tutupZoom();else if(LS)tutupLembar();else tutupHalaman();}

/* teks ringkas isi saat ini untuk baris yang tertutup: nama chip kalau cocok, kalau tidak teks tulisan sendiri */
function ringkas(f){
  var o=f.opsi&&f.opsi.filter(function(x){return x[1]===V[f.k];})[0];
  return o?o[0]:V[f.k];
}
function tekTag(f,tpl){return tpl?esc(f.label)+' dari template':'Sudah kamu ubah';}
function formHtml(){
  var h='<p class="pb-ft-sub">'+teksSub()+'</p>';
  T.isian.forEach(function(f){
    var ada=f.opsi&&f.opsi.some(function(o){return o[1]===V[f.k];});
    var buka=!!OPEN[f.k],kn=kunciBaris(f);
    h+='<div class="pb-ft-f'+(buka?' buka':'')+(V[f.k]!==f.awal?' beda':'')+(f.opsi&&V[f.k]===f.awal?' tpl':'')+(SOROT[f.k]?' sorot':'')+(kn?' kunci':'')+'" data-k="'+f.k+'">'
      +'<button type="button" class="pb-ft-fh" data-tog="'+f.k+'" aria-expanded="'+buka+'"'+(kn?' aria-disabled="true"':'')+'>'+(IKON[f.k]?'<span class="pb-ft-ic" aria-hidden="true">'+IKON[f.k]+'</span>':'')+'<span class="pb-ft-fl">'+esc(f.label)+'</span>'+(f.opsi?'':'<span class="pb-ft-bd">Isi di sini</span>')+'<span class="pb-ft-rg" data-rg="'+f.k+'">'+esc(ringkas(f))+'</span><span class="pb-ft-kc" aria-hidden="true">🔒</span><span class="pb-ft-cv" aria-hidden="true">›</span></button>'
      +'<div class="pb-ft-fb">';
    if(f.opsi){
      /* TANPA CHIP (11 Des 2026): isi template langsung tertulis di kolom; berwarna emas selama masih isi template, netral kalau diubah user */
      var tpl=V[f.k]===f.awal;
      h+='<div class="pb-ft-tg'+(tpl?'':' ubah')+'" data-tg="'+f.k+'"><span class="pb-ft-dot" aria-hidden="true"></span><span class="pb-ft-tgt">'+tekTag(f,tpl)+'</span><button type="button" class="pb-ft-rs" data-reset="'+f.k+'"'+(tpl?' hidden':'')+'>Kembalikan</button></div>';
      h+='<textarea class="inp pb-ft-in'+(tpl?' dari-tpl':'')+'" data-f="'+f.k+'" rows="'+Math.max(2,Math.ceil(String(V[f.k]).length/36))+'" placeholder="Tulis sendiri">'+esc(V[f.k])+'</textarea>';
    }else{
      h+='<input type="text" class="inp pb-ft-in" data-f="'+f.k+'" placeholder="Nama produk" value="'+esc(V[f.k])+'">';
    }
    h+='</div></div>';
  });
  return h;
}
function segar(k){
  var f=cari(k);
  var r=LS.querySelector('.pb-ft-rg[data-rg="'+k+'"]');if(r)r.textContent=ringkas(f);
  var tpl=!!f.opsi&&V[k]===f.awal;
  var w=LS.querySelector('.pb-ft-f[data-k="'+k+'"]');if(w){w.classList.toggle('beda',V[k]!==f.awal);w.classList.toggle('tpl',tpl);}
  if(!f.opsi)return;
  var i=LS.querySelector('.pb-ft-in[data-f="'+k+'"]');if(i)i.classList.toggle('dari-tpl',tpl);
  var g=LS.querySelector('.pb-ft-tg[data-tg="'+k+'"]');
  if(g){g.classList.toggle('ubah',!tpl);g.querySelector('.pb-ft-tgt').innerHTML=tekTag(f,tpl);g.querySelector('.pb-ft-rs').hidden=tpl;}
}
function setBuka(k,b){
  var w=LS.querySelector('.pb-ft-f[data-k="'+k+'"]');if(!w)return;
  OPEN[k]=b;
  if(b){SOROT[k]=false;w.classList.remove('sorot');}
  w.classList.toggle('buka',b);
  w.querySelector('.pb-ft-fh').setAttribute('aria-expanded',b?'true':'false');
}
function tog(k){
  if(kunciBaris(cari(k))){try{showToast('Isi nama produk dulu');}catch(e){}return;}
  var b=!OPEN[k];
  if(b)Object.keys(OPEN).forEach(function(x){if(x!==k&&OPEN[x])setBuka(x,false);});
  setBuka(k,b);
}
function tampilForm(){
  LS.querySelector('h2').textContent='Apa yang mau diubah?';
  LS.querySelector('.pb-ft-isi').innerHTML=formHtml();
  LS.querySelector('.pb-ft-aksi').innerHTML='<button type="button" class="btn pb-ft-go" data-buat'+((adaNama()&&!NAMA_OK)?' disabled':'')+'>Buat prompt</button>';
}
/* 13 Des 2026 (permintaan user): ketuk "Buat prompt" = loading 2 detik dulu, baru hasilnya tampil. Selama loading isian terkunci (inert);
   kalau lembarnya ditutup sebelum 2 detik, hasil tidak ditampilkan (dicek lewat lembar === LS). */
var LAMA_BUAT=2000;
function buatDenganLoading(tombol){
  if(tombol.getAttribute('aria-busy')==='true')return;
  var lembar=LS,isi=lembar.querySelector('.pb-ft-isi');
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
  LS.querySelector('h2').textContent='Prompt siap';
  LS.querySelector('.pb-ft-isi').innerHTML='<pre class="pb-ft-pre" id="pb-ft-pre">'+esc(window.fotoTeks(T.susun(V)))+'</pre>';
  LS.querySelector('.pb-ft-aksi').innerHTML='<button type="button" class="btn pb-ft-go" data-salin>Salin prompt</button><button type="button" class="btn ghost pb-ft-go" data-ubah>Ubah lagi</button>';
  LS.querySelector('.pb-ft-ls').scrollTop=0;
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
  var g=t.closest('[data-tog]');
  if(g){tog(g.getAttribute('data-tog'));return;}
  var rs=t.closest('[data-reset]');
  if(rs){var k=rs.getAttribute('data-reset'),f=cari(k);V[k]=f.awal;var i=LS.querySelector('.pb-ft-in[data-f="'+k+'"]');if(i)i.value=f.awal;segar(k);return;}
  if(t.closest('[data-buat]'))buatDenganLoading(t.closest('[data-buat]'));
  else if(t.closest('[data-ubah]'))tampilForm();
  else if(t.closest('[data-salin]'))salin();
}
function pulih(e){
  var i=e.target.closest&&e.target.closest('.pb-ft-in');if(!i||i.tagName!=='TEXTAREA')return;
  var k=i.getAttribute('data-f');if(!i.value.trim()){i.value=cari(k).awal;V[k]=cari(k).awal;segar(k);}
}
function ketik(e){
  var i=e.target.closest('.pb-ft-in');if(!i)return;
  var k=i.getAttribute('data-f'),s=i.value.trim();
  V[k]=s||cari(k).awal;
  segar(k);
  if(!cari(k).opsi){NAMA_OK=s!=='';perbaruiKunci();}
}
function bukaLembar(t,tile){
  hapusLembar();T=t;TILE=tile||null;tandaiTile(TILE,true);V={};OPEN={};t.isian.forEach(function(f){V[f.k]=f.awal;});
  LS=document.createElement('div');LS.id='pb-ft-lembar';
  LS.innerHTML='<div class="pb-ft-scrim" data-x></div><section class="pb-ft-ls" role="dialog" aria-modal="true" aria-label="Apa yang mau diubah?"><div class="pb-ft-grab"></div><div class="pb-ft-atas"><h2></h2><button type="button" class="pb-ft-x" data-x aria-label="Tutup">✕</button></div><div class="pb-ft-isi"></div><div class="pb-ft-aksi"></div></section>';
  LS.addEventListener('click',klik);LS.addEventListener('input',ketik);LS.addEventListener('focusout',pulih);
  /* SOROTAN NAMA PRODUK (9 Des 2026): isian tanpa pilihan (Nama produk) diberi sorotan berdenyut + lencana "Isi di sini"
     supaya user tahu itu bagian utama yang perlu diisi. Tetap tertutup; sorotan hilang begitu barisnya diketuk. */
  NAMA_OK=false;SOROT={};t.isian.forEach(function(f){if(!f.opsi)SOROT[f.k]=true;});
  document.body.appendChild(LS);tampilForm();munculDariFoto();HLS=dorong();
}
function bukaZoom(f){
  tutupZoom();HZM=dorong();
  ZM=document.createElement('div');ZM.id='pb-ft-zoom';ZM.setAttribute('role','dialog');ZM.setAttribute('aria-modal','true');ZM.setAttribute('aria-label','Foto '+f.foto+' · '+f.nama);
  ZM.innerHTML='<img src="'+esc(f.besar)+'" alt=""><p class="pb-ft-zc">Foto '+f.foto+' · '+esc(f.nama)+'</p><button type="button" class="pb-ft-zx" aria-label="Tutup">✕</button>';
  ZM.addEventListener('click',tutupZoom);
  document.body.appendChild(ZM);
}
/* PRATINJAU FOTO BESAR (16 Des 2026, permintaan user): ketuk foto besar di kartu template = foto membesar ukuran SEDANG (kelas .sedang),
   bukan layar penuh. Template dibuka lewat bagian kartu lain (nama, panah, area info). Pakai lapisan zoom yang sama (Esc, tombol Kembali HP, ketuk gelap = tutup). */
function bukaPratinjau(t){
  tutupZoom();HZM=dorong();
  ZM=document.createElement('div');ZM.id='pb-ft-zoom';ZM.className='sedang';ZM.setAttribute('role','dialog');ZM.setAttribute('aria-modal','true');ZM.setAttribute('aria-label','Template '+t.nama);
  ZM.innerHTML='<img src="'+esc(t.gambar)+'" alt=""><p class="pb-ft-zc">Template '+esc(t.nama)+'</p><button type="button" class="pb-ft-zx" aria-label="Tutup">✕</button>';
  ZM.addEventListener('click',tutupZoom);
  document.body.appendChild(ZM);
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
    return '<button type="button" class="pb-ft-bh'+(has?' on':'')+(lk?' lock':'')+'" data-b="'+b.k+'" aria-pressed="'+has+'"'+(lk?' aria-disabled="true"':'')+'><span class="pb-ft-bb"><span class="pb-ft-bt">'+(IKON_F[b.k]||'')+'</span><span class="pb-ft-sw" aria-hidden="true"></span></span><span class="pb-ft-bx"><b>'+b.n+'</b><small>'+(lk?'Selalu ada':has?'Dipakai':'Tambah')+'</small></span></button>';
  }).join('');
  R.querySelector('.pb-ft-res').innerHTML='<span>Kamu akan menggunakan <b>'+r.jumlah+' foto referensi</b> untuk template prompt di bawah.</span>';
  R.querySelector('.pb-ft-hint').textContent='';
  if(kf){var e=R.querySelector('[data-b="'+kf+'"]');if(e)e.focus();}
  R.querySelector('.pb-ft-ri').textContent=r.info;
  var list=TEMPLATES.filter(function(t){return t.ref===r.key;});
  R.querySelector('.pb-ft-tiles').innerHTML=list.length?list.map(function(t){
    var fr=(t.foto||[]).map(function(f,i){return '<span class="pb-ft-tw"><span class="pb-ft-no" aria-hidden="true">'+f.foto+'</span><span class="pb-ft-th" role="img" aria-label="Foto '+f.foto+' ('+esc(f.nama)+')"><img src="'+esc(f.kecil)+'" alt=""></span><span class="pb-ft-tk" aria-hidden="true">'+(IKON_F[String(f.nama).toLowerCase()]||'')+'</span></span>';}).join('<span class="pb-ft-plus" aria-hidden="true">+</span>');
    return '<div class="pb-ft-cell"><div class="pb-ft-card"><button type="button" class="pb-ft-tile" data-t="'+esc(t.key)+'" aria-label="Template '+esc(t.nama)+'"><span class="pb-ft-img"><img src="'+esc(t.gambar)+'" alt=""></span></button><div class="pb-ft-info"><div class="pb-ft-hd"><span class="pb-ft-nama">'+esc(t.nama)+'</span>'+LENCANA+(fr?'<div class="pb-ft-refs" role="group" aria-label="Foto referensi, berurutan">'+fr+'</div>':'')+'<span class="pb-ft-ch" aria-hidden="true">\u203a</span></div></div></div></div>';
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
    var im=e.target.closest('.pb-ft-tile');
    if(im){var ti=TEMPLATES.filter(function(t){return t.key===im.getAttribute('data-t');})[0];if(ti){bukaPratinjau(ti);return;}}
    var b=e.target.closest('.pb-ft-tile');if(!b){var kartu=e.target.closest('.pb-ft-card');b=kartu&&kartu.querySelector('.pb-ft-tile');}if(!b)return;
    if(SEDANG_TUTUP)return;
    var k=b.getAttribute('data-t');bukaLembar(TEMPLATES.filter(function(t){return t.key===k;})[0],b);
}
/* GALERI LANGSUNG DI TAB FOTO (11 Des 2026): isi sama dengan halaman lama, tanpa tombol kembali. Esc di galeri ini hanya
   menutup lembar / foto besar (lewat kunciInline), bukan menutup tab. */
function kunciInline(e){if(e.key!=='Escape'||PG)return;if(ZM){e.preventDefault();tutupZoom();}else if(LS){e.preventDefault();tutupLembar();}}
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
    '#pb-ft-page .pb-ft-plus{flex:none;font-size:11px;font-weight:700;line-height:1;color:rgba(255,255,255,.85);text-shadow:0 1px 2px rgba(0,0,0,.6);}',
    '#pb-ft-page .pb-ft-tile{display:flex;flex-direction:column;gap:6px;min-width:0;padding:0;border:0;background:none;box-shadow:none;color:var(--muted,#8b96b3);text-align:center;}',
    '#pb-ft-page .pb-ft-img{display:block;width:100%;aspect-ratio:3/4;border-radius:12px;overflow:hidden;border:1px solid var(--border-hi,#252d45);background:var(--surface2,#1c2335);}',
    '#pb-ft-page .pb-ft-img img{display:block;width:100%;height:100%;object-fit:cover;}',
    '#pb-ft-page .pb-ft-img{position:relative;}',
    '#pb-ft-page .pb-ft-tile.on .pb-ft-img{border-color:var(--accent,#7c8cff);}',
    '#pb-ft-page .pb-ft-pakai{position:absolute;inset:0;z-index:1;display:grid;place-items:center;padding:4px;background:rgba(0,0,0,.58);color:var(--accent-2,#aab4ff);font-size:13px;font-weight:700;line-height:1.3;text-align:center;}',
    '#pb-ft-page .pb-ft-nama{font-size:13px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '#pb-ft-zoom{position:fixed;inset:0;z-index:9500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(56px + env(safe-area-inset-top,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px));background:rgba(0,0,0,.9);animation:pbFtFade .2s ease both;}',
    '#pb-ft-zoom img{display:block;max-width:100%;max-height:78vh;max-height:78dvh;object-fit:contain;border-radius:14px;}',
    '#pb-ft-zoom.sedang img{max-width:min(100%,320px);max-height:55vh;max-height:55dvh;}',
    '#pb-ft-zoom .pb-ft-zc{margin:0;font-size:var(--fs-sm,13px);color:var(--muted,#8b96b3);}',
    '#pb-ft-zoom .pb-ft-zx{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:12px;display:grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;color:var(--text,#e9edf7);font:inherit;font-size:18px;cursor:pointer;}',
    '#pb-ft-lembar{position:fixed;inset:0;z-index:9000;}',
    '#pb-ft-lembar .pb-ft-scrim{position:absolute;inset:0;background:rgba(0,0,0,.58);touch-action:none;animation:pbFtFade .2s ease both;}',
    '#pb-ft-lembar .pb-ft-ls{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:480px;max-height:90vh;max-height:90dvh;overflow:auto;overscroll-behavior:contain;padding:10px 20px calc(16px + env(safe-area-inset-bottom,0px));background:var(--surface,#151b2b);border:1px solid var(--border-hi,#252d45);border-bottom:0;border-radius:28px 28px 0 0;animation:pbFtUp .35s cubic-bezier(.2,.8,.2,1) both;}',
    '#pb-ft-lembar .pb-ft-grab{width:40px;height:4px;margin:0 auto 12px;border-radius:9px;background:var(--border-hi,#252d45);}',
    '#pb-ft-lembar .pb-ft-atas{display:flex;align-items:center;justify-content:space-between;gap:10px;}',
    '#pb-ft-lembar .pb-ft-x{flex:none;display:grid;place-items:center;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;color:var(--muted,#8b96b3);font-size:16px;}',
    '#pb-ft-lembar .pb-ft-sub{margin:10px 0 6px;font-size:var(--fs-sm,13px);color:var(--muted,#8b96b3);}',
    '#pb-ft-lembar .pb-ft-f{border-top:1px solid var(--border,#252d45);}',
    '#pb-ft-lembar .pb-ft-fh{display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:0;border:0;background:none;box-shadow:none;color:var(--text,#e9edf7);text-align:left;}',
    '#pb-ft-lembar .pb-ft-ic{flex:none;width:24px;margin-right:-4px;text-align:center;font-size:18px;line-height:1;}',
    '#pb-ft-lembar .pb-ft-fl{flex:none;margin:0;font-size:var(--fs-sm,13px);font-weight:600;}',
    '#pb-ft-lembar .pb-ft-rg{flex:1;min-width:0;text-align:right;font-size:var(--fs-sm,13px);color:var(--muted,#8b96b3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '#pb-ft-lembar .pb-ft-f.beda .pb-ft-rg{color:var(--accent-2,#aab4ff);font-weight:600;}',
    '#pb-ft-lembar .pb-ft-cv{flex:none;width:18px;text-align:center;font-size:20px;line-height:1;color:var(--muted,#8b96b3);transition:transform .2s ease;}',
    '#pb-ft-lembar .pb-ft-f.buka .pb-ft-cv{transform:rotate(90deg);}',
    '#pb-ft-lembar .pb-ft-bd{display:none;flex:none;padding:3px 9px;border-radius:999px;background:var(--accent,#D9B876);color:#1A1407;font-size:12px;font-weight:800;letter-spacing:.2px;line-height:1.3;text-shadow:none;}',
    '#pb-ft-lembar .pb-ft-f.sorot{margin:6px -10px;padding:0 10px;border-top:0;border-radius:14px;background:var(--accent-dim-bg,rgba(124,140,255,.12));box-shadow:0 0 0 1.5px var(--accent,#7c8cff);animation:pbFtGlow 1.6s ease-in-out infinite;}',
    '#pb-ft-lembar .pb-ft-f.sorot .pb-ft-bd{display:inline-block;}',
    '#pb-ft-lembar .pb-ft-kc{display:none;flex:none;width:18px;text-align:center;font-size:14px;line-height:1;}',
    '#pb-ft-lembar .pb-ft-f.kunci .pb-ft-fh{opacity:.5;cursor:not-allowed;}',
    '#pb-ft-lembar .pb-ft-f.kunci .pb-ft-kc{display:inline-block;}',
    '#pb-ft-lembar .pb-ft-f.kunci .pb-ft-cv{display:none;}',
    '#pb-ft-lembar .pb-ft-go[disabled]{opacity:.45;cursor:not-allowed;}',
    '#pb-ft-lembar .pb-ft-go[aria-busy="true"]{opacity:1;cursor:progress;display:flex;align-items:center;justify-content:center;gap:10px;}',
    '#pb-ft-lembar .pb-ft-putar{width:18px;height:18px;flex:none;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:pb-ft-putar .7s linear infinite;}',
    '@keyframes pb-ft-putar{to{transform:rotate(360deg);}}',
    '#pb-ft-lembar .pb-ft-sibuk{opacity:.5;pointer-events:none;}',
    '#pb-ft-lembar .pb-ft-f.sorot .pb-ft-cv{color:var(--accent-2,#aab4ff);}',
    '#pb-ft-lembar .pb-ft-fb{display:none;padding:0 0 16px;}',
    '#pb-ft-lembar .pb-ft-f.buka .pb-ft-fb{display:block;}',
    '#pb-ft-lembar .pb-ft-ch{display:flex;flex-wrap:wrap;gap:8px;}',
    '#pb-ft-lembar .pb-ft-c{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--border-hi,#252d45);background:var(--surface2,#1c2335);box-shadow:none;color:var(--muted,#8b96b3);font-size:var(--fs-sm,13px);}',
    '#pb-ft-lembar .pb-ft-c.on{border-color:var(--accent,#7c8cff);background:var(--accent-dim-bg,rgba(124,140,255,.12));color:var(--accent-2,#aab4ff);font-weight:600;}',
    '#pb-ft-lembar .pb-ft-in{display:block;width:100%;box-sizing:border-box;margin:8px 0 0;}',
    '#pb-ft-lembar textarea.pb-ft-in{resize:none;line-height:1.45;padding-top:10px;padding-bottom:10px;}',
    '#pb-ft-lembar .pb-ft-in.dari-tpl{border-color:var(--accent,#D9B876);background:var(--accent-dim-bg,rgba(217,184,118,.12));color:var(--accent-text-on-dark,#E6CD97);font-weight:600;}',
    '#pb-ft-lembar .pb-ft-tg{display:flex;align-items:center;gap:8px;margin:0 0 2px;font-size:12px;font-weight:700;color:var(--accent-text-on-dark,#E6CD97);}',
    '#pb-ft-lembar .pb-ft-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--accent,#D9B876);}',
    '#pb-ft-lembar .pb-ft-tg.ubah{color:var(--muted,#8b96b3);}',
    '#pb-ft-lembar .pb-ft-tg.ubah .pb-ft-dot{background:var(--muted,#8b96b3);}',
    '#pb-ft-lembar .pb-ft-tgt{flex:1;min-width:0;}',
    '#pb-ft-lembar .pb-ft-rs{flex:none;min-height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--accent,#D9B876);background:transparent;box-shadow:none;color:var(--accent-text-on-dark,#E6CD97);font-size:12px;font-weight:700;}',
    '#pb-ft-lembar .pb-ft-rs[hidden]{display:none;}',
    '#pb-ft-lembar .pb-ft-f.tpl .pb-ft-rg{color:var(--accent-text-on-dark,#E6CD97);font-weight:600;}',
    '#pb-ft-lembar .pb-ft-pre{margin:12px 0 0;padding:12px;max-height:55vh;overflow:auto;border-radius:10px;background:var(--bg,#0b0f19);border:1px solid var(--border,#252d45);font-family:\'JetBrains Mono\',ui-monospace,monospace;font-size:var(--fs-xs,12px);line-height:1.65;color:var(--muted,#8b96b3);white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text;}',
    '#pb-ft-lembar .pb-ft-aksi{position:sticky;bottom:0;display:flex;gap:10px;padding-top:12px;background:var(--surface,#151b2b);}',
    '#pb-ft-lembar .btn.pb-ft-go{flex:1;min-height:52px;padding:12px 16px;font-size:var(--fs-md,16px);font-weight:600;}',
    '@keyframes pbFtUp{from{transform:translateY(48px);opacity:0;}}',
    '@keyframes pbFtFade{from{opacity:0;}}',
    '@keyframes pbFtGlow{0%,100%{box-shadow:0 0 0 1.5px var(--accent,#7c8cff),0 0 0 0 rgba(124,140,255,.45);}50%{box-shadow:0 0 0 1.5px var(--accent,#7c8cff),0 0 0 7px rgba(124,140,255,0);}}',
    /* TAMPILAN OPSI C "Daftar Bahan" (16 Des 2026, permintaan user): kelompok foto = kartu 2 kolom berisi penjelasan; template = baris dengan gambar di kiri, nama + lencana, dan foto referensi kecil (nomor + ikon). */
    '#pb-ft-page .pb-ft-rf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow:visible;margin-top:14px;}',
    '#pb-ft-page .pb-ft-tiles{display:flex;flex-direction:column;gap:10px;margin-top:18px;}',
    '#pb-ft-page .pb-ft-card{display:grid;grid-template-columns:88px minmax(0,1fr);gap:12px;align-items:center;padding:4px 12px 4px 4px;background:linear-gradient(180deg,var(--surface2,#18181C),var(--surface,#121215));border:1px solid var(--border-hi,rgba(255,255,255,.14));border-radius:16px;box-shadow:inset 0 1px 0 rgba(255,255,255,.04);cursor:pointer;}',
    '#pb-ft-page .pb-ft-card:has(.pb-ft-tile.on){border-color:var(--accent,#D9B876);background:var(--accent-dim-bg,rgba(217,184,118,.12));}',
    '#pb-ft-page .pb-ft-info{min-width:0;container-type:inline-size;}',
    '#pb-ft-page .pb-ft-hd{display:flex;align-items:center;gap:8px;}',
    '#pb-ft-page .pb-ft-hd .pb-ft-nama{flex:none;font-size:15px;font-weight:600;color:var(--text,#F2F0EC);}',
    '#pb-ft-page .pb-ft-hd .pb-ft-bj{flex:none;position:static;height:auto;padding:3px 8px 3px 6px;border-radius:8px;border:1px solid rgba(217,184,118,.32);background:linear-gradient(135deg,rgba(217,184,118,.16),rgba(217,184,118,.05)),rgba(0,0,0,.58);color:var(--accent-2,#F0D9A0);font-weight:600;letter-spacing:0;}',
    '#pb-ft-page .pb-ft-ch{flex:none;margin-left:auto;color:var(--accent,#D9B876);font-size:22px;line-height:1;}',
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
    '#pb-ft-page .pb-ft-refs{display:flex;flex:1 1 0;min-width:0;flex-wrap:nowrap;align-items:center;justify-content:flex-end;gap:6px;padding:4px 0;}',
    '#pb-ft-page .pb-ft-plus{flex:none;display:block;font-size:14px;font-weight:300;line-height:1;color:rgba(255,255,255,.34);pointer-events:none;user-select:none;}',
    '#pb-ft-page .pb-ft-tw{display:block;position:relative;flex:0 1 30px;min-width:0;}',
    '#pb-ft-page .pb-ft-th{display:block;width:100%;height:auto;min-width:0;min-height:0;aspect-ratio:1/1;padding:0;border:1px solid rgba(255,255,255,.22);border-radius:8px;overflow:hidden;background:var(--surface2,#1c2335);box-shadow:0 1px 3px rgba(0,0,0,.45);pointer-events:auto;}',
    '#pb-ft-page .pb-ft-th img{display:block;width:100%;height:100%;object-fit:cover;}',
    '#pb-ft-page .pb-ft-no{position:absolute;left:-4px;top:-4px;z-index:1;width:12px;height:12px;border-radius:50%;background:var(--accent,#D9B876);color:#1A1407;text-align:center;font-size:8px;font-weight:800;line-height:12px;pointer-events:none;}',
    '#pb-ft-page .pb-ft-tk{position:absolute;right:-3px;bottom:-3px;z-index:1;display:grid;place-items:center;width:12px;height:12px;border-radius:50%;background:var(--surface,#121215);border:1px solid var(--border-hi,rgba(255,255,255,.2));color:var(--accent-2,#F0D9A0);pointer-events:none;}',
    '#pb-ft-page .pb-ft-tk svg{width:7px;height:7px;}'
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
  ext.push('#pb-ft-inline .pb-ft-bar{min-height:0;}');
  ext.push('#pb-ft-inline h2{font-size:var(--fs-2xl);font-weight:600;letter-spacing:-.4px;}'); /* samakan dengan judul "Prompt Video" */
  /* layar lebar (tablet/laptop) tetap 4 per baris; ditaruh paling akhir supaya tidak tertimpa aturan HP */
  ext.push('@media (min-width:700px){#pb-ft-page .pb-ft-tiles,#pb-ft-inline .pb-ft-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));}}');
  /* kartu sempit (HP): "+", panah, ikon lencana & ikon jenis foto disembunyikan supaya 4 foto tetap sebaris dengan "Template" */
  ext.push('@container (max-width:320px){:is(#pb-ft-page,#pb-ft-inline) .pb-ft-plus,:is(#pb-ft-page,#pb-ft-inline) .pb-ft-ch,:is(#pb-ft-page,#pb-ft-inline) .pb-ft-tk,:is(#pb-ft-page,#pb-ft-inline) .pb-ft-bj svg{display:none;}:is(#pb-ft-page,#pb-ft-inline) .pb-ft-hd{gap:6px;}}');
  st.textContent=RULES.concat(ext).join('\n');
  document.head.appendChild(st);
})();
})();
