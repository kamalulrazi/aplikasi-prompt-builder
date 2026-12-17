/* ============================================================
   FOTO · HASIL PROMPT TEKS BAHASA INDONESIA (Des 2026, permintaan user)
   Hasil Prompt Foto AI dan Template tidak lagi ditampilkan sebagai JSON,
   tapi teks biasa berbahasa Indonesia. Penyusun JSON lama TIDAK diubah:
   file ini hanya mengubah objek hasilnya jadi teks (window.fotoTeks).
   Kalimat bahasa Inggris baru di penyusun prompt → tambahkan di KAMUS.
   ============================================================ */
(function(){
'use strict';

/* [Inggris, Indonesia] — frasa panjang didahulukan otomatis */
var KAMUS=[
/* lokasi, cahaya, pose berbasis foto */
['the exact location shown in reference photo','lokasi yang persis seperti di foto referensi'],
['same architecture, props, background elements, colors, and atmosphere','arsitektur, properti, benda latar, warna, dan suasananya sama'],
['(the place only — ignore the camera angle, viewpoint, and framing of that photo, and ignore any person in it)','(tempatnya saja, abaikan sudut kamera, sudut pandang, framing, dan orang di foto itu)'],
['the character looks naturally present in the space with correct scale and perspective','karakter terlihat menyatu secara alami di tempat itu dengan skala dan perspektif yang tepat'],
['the same location as in reference photo','lokasi yang sama seperti di foto referensi'],
['the location of reference photo','lokasi di foto referensi'],
['the same lighting as in reference photo','pencahayaan yang sama seperti di foto referensi'],
['the same mood and tone as reference photo','mood dan tone yang sama seperti foto referensi'],
['exactly the mood and tone of reference photo','persis seperti mood dan tone foto referensi'],
['the same atmosphere, color palette, color grading, and styling feel','suasana, palet warna, color grading, dan nuansa gayanya sama'],
['taken entirely from reference photo','sepenuhnya mengikuti foto referensi'],
['with the same light direction, color temperature, softness, contrast, and shadow behavior','dengan arah cahaya, suhu warna, kelembutan, kontras, dan bayangan yang sama'],
['copied onto the character and outfit','diterapkan pada karakter dan outfit'],
['copied onto all characters and their outfits','diterapkan pada semua karakter dan outfitnya'],
['all characters look naturally present in the space with correct scale and perspective','semua karakter terlihat menyatu secara alami di tempat itu dengan skala dan perspektif yang tepat'],
['copied onto the product','diterapkan pada produk'],
['the exact body pose shown in reference photo','pose tubuh persis seperti di foto referensi'],
['same head tilt, gaze direction, hand and finger positions, arm and leg positions, posture, body lean, and facing direction, applied to the character','kemiringan kepala, arah pandang, posisi tangan, jari, lengan dan kaki, postur, kemiringan badan, serta arah hadapnya sama, diterapkan pada karakter'],
['follow the exact camera angle of pose reference photo','ikuti persis sudut kamera foto pose nomor'],
['same camera height, shooting direction (front, side, or three-quarter), tilt (high, low, or eye level), distance, lens perspective, and framing of the character as in that photo; do not choose a different camera angle','tinggi kamera, arah pemotretan, kemiringan, jarak, perspektif lensa, dan framing-nya sama dengan foto itu; jangan pakai sudut kamera lain'],
['natural eye-level camera angle','Eye Level'],
/* sudut kamera, mood, cahaya preset */
['low angle shot — camera positioned below eye level looking upward, subject appears powerful, tall, and dominant, dramatic perspective','Low Angle'],
['high angle shot — camera positioned above eye level looking downward, subject appears smaller and more approachable, soft editorial feel','High Angle'],
['eye level shot — camera positioned exactly at subject eye level, natural and neutral perspective, direct connection with viewer','Eye Level'],
['POV style (first-person perspective), as if the viewer is holding the product','gaya POV (sudut pandang orang pertama), seolah penonton yang memegang produk'],
['POV style (first-person perspective)','gaya POV (sudut pandang orang pertama)'],
['natural candid lifestyle — unposed and authentic, real-life moment, organic and relaxed, no studio feel','natural candid: tidak berpose kaku, momen nyata yang santai, tanpa kesan studio'],
['dark moody cinematic — deep shadows, rich dark tones, dramatic and mysterious, cinematic quality, low-key lighting','dark moody sinematik: bayangan dalam, warna gelap pekat, dramatis dan misterius, pencahayaan low-key'],
['luxury premium editorial — polished and refined, sophisticated elegance, premium quality feel, clean and elevated','editorial mewah premium: rapi, elegan, berkelas, dan bersih'],
['soft natural window light from the side — gentle indoor daylight, airy and bright, no filter','cahaya jendela alami yang lembut dari samping: terang dan lapang, tanpa filter'],
['bright natural daylight — crisp, clean light with vivid natural colors, no filter','cahaya siang alami yang cerah: tajam dan bersih, warna hidup, tanpa filter'],
['soft rainy-day light — cool, diffused overcast daylight with gentle muted tones, no filter','cahaya hari hujan yang lembut: sejuk, mendung merata, warna kalem, tanpa filter'],
['lifestyle candid natural, authentic, relaxed, no studio feel','candid natural, asli dan santai, tanpa kesan studio'],
['dark moody cinematic, deep shadows, dramatic and mysterious','dark moody sinematik, bayangan dalam, dramatis dan misterius'],
['luxury premium editorial, polished, refined, elegant','editorial mewah premium, rapi dan elegan'],
/* lokasi preset mode POV */
['luxurious bedroom','kamar mewah'],['aesthetic bedroom','kamar aesthetic'],['Spanish-style bedroom','kamar bergaya Spanyol'],
['luxurious living room','ruang tamu mewah'],['luxurious house terrace','teras rumah mewah'],['inside a luxury car','di dalam mobil mewah'],
/* cara tampil produk */
['held in one hand only — a single hand visible holding the product from a first-person POV, as if the viewer is holding it themselves; no face, no second hand and no rest of the body in the frame, product sharp, fully visible and facing the camera','dipegang satu tangan saja dari sudut pandang orang pertama, seolah penonton sendiri yang memegang; tanpa wajah, tangan kedua, atau bagian tubuh lain; produk tajam, terlihat utuh, dan menghadap kamera'],
['held in one hand and directed toward the camera lens — the other hand is holding the phone for the selfie shot, product still faces the lens clearly, sharp and fully visible','dipegang satu tangan dan diarahkan ke lensa, tangan satunya memegang HP untuk selfie; produk tetap menghadap lensa, tajam, dan terlihat utuh'],
['held by a hand entering the frame — only the hand is visible, product sharp, fully visible and prominently framed toward camera','dipegang tangan yang masuk ke frame, hanya tangannya yang terlihat; produk tajam, utuh, dan menonjol ke arah kamera'],
['displayed clearly and prominently as the sole focus of the frame, no hands or person present, centered composition showing full product detail','ditampilkan jelas sebagai satu-satunya fokus di tengah frame, tanpa tangan atau orang, semua detail produk terlihat'],
['hanging on a hanger, fully visible and facing the camera','tergantung di hanger, terlihat utuh dan menghadap kamera'],
['displayed on a hanger presented by the character to the camera','dipajang di hanger yang diperlihatkan karakter ke kamera'],
['held or presented by the character toward the camera','dipegang atau diperlihatkan karakter ke arah kamera'],
['held or displayed by the character —','dipegang atau diperlihatkan karakter:'],
['worn as part of the outfit by the character','dipakai karakter sebagai bagian dari outfit'],
['no hands or person present','tanpa tangan atau orang'],
['product placed on a clean surface or held up close to camera, filling majority of frame, no person visible, product sharp and detailed','produk di permukaan bersih atau didekatkan ke kamera, memenuhi sebagian besar frame, tanpa orang, tajam dan detail'],
['product only, no person visible except a single hand holding the product (first-person POV)','hanya produk, tanpa orang kecuali satu tangan yang memegang produk (POV)'],
['product only, no person','hanya produk, tanpa orang'],
/* pose Inggris */
['Sitting and taking a mirror selfie, but the face is covered by the phone held by the character, with only one hand holding the phone','Duduk mirror selfie, wajah tertutup HP yang dipegang karakter dengan satu tangan'],
['Standing and taking a mirror selfie, but the face is covered by the phone held by the character, with only one hand holding the phone','Berdiri mirror selfie, wajah tertutup HP yang dipegang karakter dengan satu tangan'],
['Child standing naturally, product worn as part of outfit, playful candid smile, full body visible','Anak berdiri natural memakai produk sebagai bagian outfit, senyum ceria, seluruh badan terlihat'],
['Child sitting playfully, product clearly worn, cheerful natural expression, candid lifestyle feel','Anak duduk santai, produk jelas dipakai, ekspresi ceria dan alami'],
['Child standing, holding hanger toward camera, bright cheerful smile, product on hanger clearly visible','Anak berdiri memegang hanger ke arah kamera, senyum ceria, produk di hanger terlihat jelas'],
['Child sitting, holding hanger extended toward camera, playful expression, product fully visible','Anak duduk mengulurkan hanger ke kamera, ekspresi ceria, produk terlihat utuh'],
['Child standing, holding product with both hands directed toward camera, product faces lens clearly, bright cheerful smile','Anak berdiri memegang produk dengan dua tangan ke arah kamera, produk menghadap lensa, senyum ceria'],
['Child sitting, holding product extended toward camera, product sharp and visible, playful candid expression','Anak duduk mengulurkan produk ke kamera, produk tajam dan terlihat, ekspresi ceria'],
['Child standing naturally, product displayed as instructed, cheerful candid expression','Anak berdiri natural menampilkan produk sesuai instruksi, ekspresi ceria'],
['Child sitting playfully, product displayed as instructed, joyful unstaged feel','Anak duduk santai menampilkan produk sesuai instruksi, terasa spontan'],
['Child standing naturally, hands at sides, bright innocent smile, looking at camera','Anak berdiri natural, tangan di samping badan, senyum polos, menatap kamera'],
['Child sitting playfully on floor, big cheerful smile, candid natural feel','Anak duduk santai di lantai, senyum lebar, terasa alami'],
['for every character:','untuk semua karakter:'],
/* faceless */
['tight crop at chest height, about 1 meter from the subject; the top edge of the image sits at the collarbone, just below the chin, and the bottom edge cuts at the lower hem of the outfit, around the ankles; the subject fills almost the whole frame; smartphone main lens about 24mm equivalent; casual TikTok outfit check, not a mirror selfie, no phone visible','potongan rapat setinggi dada, jarak sekitar 1 meter; tepi atas gambar di tulang selangka tepat di bawah dagu, tepi bawah di ujung bawah outfit sekitar mata kaki; subjek mengisi hampir seluruh frame; lensa sekitar 24mm; gaya outfit check TikTok, bukan mirror selfie, tanpa HP terlihat'],
['faceless full-length outfit-check framing: the person stands CLOSE to the camera and fills about 90% of the frame height; the very top edge of the image cuts straight through the middle of the neck, so the shoulders and neck run off the top edge and there is NO empty wall or empty space above the shoulders; the head is outside the frame, exactly like a phone held at chest height with the person standing close; the shoes are fully visible with only a small strip of floor (about 5% of the frame height) below them; camera handheld at chest-to-waist height, about 1.5 meters from the subject, pointing straight ahead with a very slight upward tilt, smartphone main lens about 24mm equivalent, torso slightly larger and legs slightly foreshortened; casual TikTok outfit check, not a mirror selfie, no phone visible','framing outfit check tanpa wajah, seluruh badan: orang berdiri dekat kamera dan mengisi sekitar 90% tinggi frame; tepi atas gambar memotong di tengah leher, tanpa ruang kosong di atas bahu, kepala di luar frame; sepatu terlihat utuh dengan sedikit lantai (sekitar 5%) di bawahnya; kamera dipegang tangan setinggi dada sampai pinggang, jarak sekitar 1,5 meter, lurus agak mendongak, lensa sekitar 24mm; gaya outfit check TikTok, bukan mirror selfie, tanpa HP terlihat'],
/* aturan konflik */
['PRIORITY OVERRIDE: The product photo is the SINGLE authoritative source for','PRIORITAS UTAMA: foto produk adalah SATU-SATUNYA acuan untuk'],
['Any appearance of a similar item in other reference photos (especially the outfit photo) must be completely IGNORED and replaced by the product from the product reference photo.','Barang serupa di foto referensi lain (terutama foto outfit) harus DIABAIKAN total dan diganti dengan produk dari foto produk.'],
['The product photo takes absolute priority over all other photos for this specific item.','Untuk barang ini, foto produk selalu menang atas foto lain.'],
/* ukuran & catatan */
['Product physical size:','Ukuran asli produk:'],
['render the product accurately to this size ratio relative to the scene.','tampilkan produk dengan perbandingan ukuran yang tepat terhadap adegan.'],
['Location notes:','Catatan lokasi:'],['Pose notes:','Catatan pose:'],
['[product from reference photo]','produk dari foto referensi'],['product from reference photo','produk dari foto referensi'],
['in complete detail','secara detail lengkap'],
['reference photo','foto referensi']
];
KAMUS.sort(function(a,b){return b[0].length-a[0].length;});

/* pilihan framing kamera (chip) */
var FRAMING={
'close-up portrait from chest to head':'potret close-up dari dada sampai kepala',
'medium close-up from waist to head':'medium close-up dari pinggang sampai kepala',
'tight close-up from shoulders to head':'close-up rapat dari bahu sampai kepala',
'portrait with slight side angle':'potret agak menyamping 3/4',
'full body shot':'foto seluruh badan','full body low angle':'seluruh badan dengan low angle','full body candid':'seluruh badan candid',
'medium shot with product':'medium shot dengan produk menonjol di depan, wajah terlihat di belakang',
'candid handheld':'candid handheld jarak dekat, ada sedikit goyangan alami',
'tight close-up of child face':'close-up rapat wajah anak, senyum lebar, mata berbinar'
};
function tr(s){
  s=String(s==null?'':s);
  KAMUS.forEach(function(p){if(s.indexOf(p[0])!==-1)s=s.split(p[0]).join(p[1]);});
  Object.keys(FRAMING).some(function(k){if(s.indexOf(k)!==0)return false;s=FRAMING[k]+(/^(a|c|t|m|f|p)/.test(s)&&/child|anak/.test(s)&&!/anak/.test(FRAMING[k])?' (anak)':'');return true;});
  s=s.replace(/^the (.+?) secara detail lengkap/,'$1 secara detail lengkap').replace(/^location$/,'lokasinya saja').replace(/^face only: .*/,'wajah saja');
  return s.trim();
}
function titik(s){s=String(s||'').trim();return !s?'':(/[.!?]$/.test(s)?s:s+'.');}
function besar(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1);}
function kal(label,v){v=tr(v);return v?label+': '+titik(v):'';}
function blok(judul,baris){baris=baris.filter(Boolean);return baris.length?judul+'\n'+baris.join('\n'):'';}

var PRODUK_TETAP='Produk harus jelas, tajam, dan menonjol. Pertahankan bentuk, warna, ukuran, logo, dan semua detailnya persis. Jangan diubah, diganti ukurannya, atau ditutupi.';
var FACELESS='Gambar dimulai dari tulang selangka, jadi yang ada hanya badan dari tulang selangka ke bawah. Jangan sisakan ruang kosong atau latar di atas bahu, dan jangan membuat subjek kecil atau jauh. Kalau outfit punya selendang atau penutup kepala yang menjuntai di bawah dagu, pertahankan persis (warna, gaya lilit, bahan), tampilkan hanya bagian di bawah dagu.';

/* "Produknya adalah: celana." + cara tampil / pemakai kalau dipilih user */
function barisProduk(p){
  var ins=String(p.instruction||'');
  var t=/^\[product from reference photo\]$/.test(p.name)
    ?(p.placement?'Cara tampil produk: '+titik(tr(p.placement)):'')
    :'Produknya adalah: '+titik(tr(p.name)+(p.placement?', '+tr(p.placement):''));
  if(p.assigned_to)t+=' Produk hanya pada '+titik(p.assigned_to.replace('Character','Karakter'))+' Karakter lain tidak memegang atau memakainya.';
  if(ins&&!/^This product MUST be clearly visible/.test(ins))t+=' '+titik(tr(ins));
  return t.trim();
}

function fotoRef(r,charNos){
  var t='Foto '+r.photo_number+' ('+(r.type==='Product'?'Produk':r.type==='Wajah Karakter'?'Karakter':r.type)+')';
  if(r.role)t+=', '+r.role.replace('Character','Karakter');
  var b=[];
  if(r.extract_only)b.push('Ambil: '+titik(tr(r.extract_only).replace(/^ambil /i,'')));
  if(r.ignore_completely){
    /* kalimat framing faceless (ditambahkan penyusun dalam bahasa Inggris) */
    var ig=r.ignore_completely,i=ig.indexOf(' Also IGNORE this photo');
    if(i>=0)ig=titik(ig.slice(0,i))+' Abaikan juga framing, jarak, tinggi kamera, dan komposisi foto ini.';
    /* sebut nomor foto karakternya langsung */
    if(charNos.length)ig=ig.replace('karakter HANYA dari foto Karakter Sheet','karakter HANYA dari foto '+charNos.join(' dan '));
    /* kalimat foto outfit versi user (17 Des 2026); teks yang diubah sendiri di aplikasi tidak kena */
    ig=ig.replace(/karakter HANYA dari foto ([\d dan]+)\. Ambil HANYA outfitnya/,'karakter HANYA karakter dari foto $1. Di foto '+r.photo_number+' cukup ambil HANYA outfitnya');
    b.push('Abaikan: '+titik(tr(ig).replace(/^abaikan /i,'')));
  }
  if(r.worn_by)b.push('Dipakai oleh '+titik(tr(r.worn_by.replace('Character','Karakter'))));
  if(r.assigned_to)b.push('Untuk '+titik(tr(r.assigned_to.replace('Character','Karakter'))));
  if(r.detail){
    var d=String(r.detail),n;
    if(/^Use this photo ONLY as a guide for the body pose/.test(d)){
      b.push('Pakai foto ini hanya sebagai panduan pose tubuh dan sudut kamera karakter. Jangan bawa wajah, rambut, warna kulit, bentuk tubuh, pakaian, aksesori, latar, atau pencahayaannya.');
      n=d.indexOf('Pose notes:');if(n>=0)b.push(titik(tr(d.slice(n))));
    }else if(/^Use this photo ONLY for the place itself/.test(d)){
      b.push('Pakai foto ini hanya untuk tempat dan pencahayaannya; sudut kamera ditentukan di bagian Adegan.');
      if(/Add realistic contact shadows/.test(d))b.push('Pencahayaan pada '+(/Light the product/.test(d)?'produk':'karakter dan outfit')+' harus sama dengan lokasi, dengan bayangan kontak yang realistis.');
      n=d.indexOf('Location notes:');if(n>=0)b.push(titik(tr(d.slice(n))));
    }else b.push('Catatan: '+titik(tr(d)));
  }
  /* ada foto Pose: entri lokasi cuma "location", jadi larangan orangnya ditulis di sini */
  if(r.type==='Lokasi'&&!r.ignore_completely&&r.extract_only==='location')b.push('Abaikan: orang, sudut kamera, dan framing di foto ini.');
  return b.length?t+': '+b.join(' '):t+':';
}

/* mode Template Pose: foto pose = dasar, hanya wajah, outfit (dan lokasi) yang diganti */
function susunTemplatePose(fj){
  var refs=fj.reference_photos||[],P,C,L,O=[];
  refs.forEach(function(r){
    if(/templat dasar/.test(r.type))P=r.photo_number;
    else if(r.type==='Wajah Karakter')C=r.photo_number;
    else if(r.type==='Lokasi')L=r.photo_number;
    else O.push(r.photo_number);
  });
  var o=O.join(' dan ');
  return ['Buat ulang foto '+P+' persis sama, ganti HANYA: wajah dan identitas orangnya (dari foto '+C+'), pakaian dan aksesorinya (dari foto '+o+')'+(L?', serta lokasinya (dari foto '+L+')':'')+'.',
    blok('YANG HARUS SAMA DENGAN FOTO '+P,['Sudut kamera, framing, posisi dan ukuran orang di frame, pose tubuh (kepala, arah pandang, tangan, jari, lengan, kaki, postur, arah hadap), '+(L?'':'lokasi dan latar, ')+'pencahayaan dan bayangan, color grading, ketajaman, grain, serta mood dan tone.',
      'Topi, kacamata, atau benda yang dipegang di foto '+P+' tetap sama, kecuali foto '+o+' punya versinya sendiri. Bagian wajah yang tertutup tetap tertutup.']),
    blok('FOTO REFERENSI',['Foto '+C+' (Wajah): ambil wajah, warna kulit, dan rambutnya saja.','Foto '+P+' (Pose, foto dasar): jangan ambil wajah, kulit, identitas, pakaian asli, teks, atau tampilan aplikasinya.',
      'Foto '+o+' (Outfit): ambil semua pakaian dan aksesori dengan warna, motif, bahan, potongan, dan detail yang sama. Abaikan orang, pose, latar, dan pencahayaannya.',L?'Foto '+L+' (Lokasi): ambil lokasinya saja.':''].concat(
      refs.filter(function(r){return r.detail&&!/^Use this photo as the base template/.test(r.detail);}).map(function(r){return 'Catatan foto '+r.photo_number+': '+titik(tr(r.detail));}))),
    blok('PERUBAHAN DARI KAMU',refs.reduce(function(a,r){
      /* teks Ambil/Abaikan yang diubah user (mis. "kecuali tas") jangan sampai hilang */
      var x=String(r.extract_only||''),g=String(r.ignore_completely||''),m;
      if(x&&!/^(face only|EVERYTHING except|location$|all clothing and accessories)/.test(x))a.push('Foto '+r.photo_number+', ambil: '+titik(tr(x)));
      else if((m=x.match(/\bkecuali\b.*$/)))a.push('Foto '+r.photo_number+', ambil semuanya '+titik(m[0]));
      if(g&&!/^(the clothing and any head|the person|.*; also ignore the background)/.test(g))a.push('Foto '+r.photo_number+', abaikan: '+titik(tr(g)));
      else if((m=g.match(/\bdan abaikan\b.*$/)))a.push('Foto '+r.photo_number+': '+titik(m[0]));
      return a;
    },[])),
    blok('ATURAN',['Gambar akhir hanya berisi satu orang, yaitu karakter dari foto '+C+'. Wajah orang di foto lain tidak boleh memengaruhi hasil. Tas atau barang bawaan dari foto outfit dibawa secara alami tanpa menutupi badan atau mengubah pose.',
      'Hasil berupa satu foto saja, tanpa tampilan aplikasi, username, tombol, jumlah like, caption, bingkai hitam, teks, atau watermark. Natural dan realistis, tanpa bokeh atau lampu studio tambahan.'])
  ].filter(Boolean).join('\n\n');
}

function susun(fj){
  var sc=fj.scene||{},q=fj.output_quality||{},refs=fj.reference_photos||[];
  var faceless=!!fj.faceless_rule;
  if(/base template/i.test(String(fj.critical_rule||'')))return susunTemplatePose(fj);
  var charNos=refs.filter(function(r){return r.type==='Wajah Karakter';}).map(function(r){return r.photo_number;});
  var adaOrang=faceless||(!/^product only/i.test(String(fj.subject||''))&&(!!fj.subject||charNos.length>0||!!sc.pose||!!fj.identity_rule));
  var bag=[];

  /* 17 Des 2026: susunan ringkas mengikuti editan user. Mode tanpa wajah tetap susunan lama. */
  var buka=faceless?'Buat foto outfit check TikTok yang fotorealistis, vertikal 9:16, seperti dijepret pakai HP, dipotong rapat dari tulang selangka ke bawah.'
    :'Buat satu foto fotorealistis.';
  if(fj.subject&&/^(a woman|a man)$/.test(fj.subject))buka+=' Subjek: '+(fj.subject==='a man'?'seorang pria.':'seorang wanita.');
  else if(fj.subject&&!/^a person$/.test(fj.subject))buka+=' Subjek: '+titik(tr(fj.subject));
  bag.push(buka);

  /* nama produk menempel di baris foto produk; blok PRODUK terpisah hanya untuk mode tanpa wajah */
  var prod=!faceless&&fj.product?barisProduk(fj.product):'',prodNempel=false;
  if(refs.length)bag.push(blok('FOTO REFERENSI',
    [refs.length>1?'Ambil dari tiap foto HANYA bagian yang disebutkan, abaikan sisanya. Jangan mencampur elemen antar foto.':'']
    .concat(refs.map(function(r){
      var t=fotoRef(r,charNos);
      if(prod&&!prodNempel&&/^Produ(k|ct)/.test(r.type)){prodNempel=true;t+=' '+prod;}
      return t;
    }))));
  if(prod&&!prodNempel)bag.push(prod);

  if(Array.isArray(fj.generated_outfit))bag.push(blok('OUTFIT (TANPA FOTO REFERENSI)',fj.generated_outfit.map(function(g){
    return 'Buat outfit lengkap dari deskripsi ini (pakaian, warna, tekstur, aksesori, detail), terlihat alami dipakai: '+titik(tr(g.description));})));

  /* aturan wajah terpisah hanya untuk 2 karakter atau mode tanpa wajah; 1 karakter sudah diatur di baris tiap foto */
  if(fj.identity_rule&&(faceless||charNos.length>1)){
    var w=[];
    if(charNos.length>1){
      w.push('Ada tepat '+charNos.length+' orang di gambar akhir. '+charNos.map(function(n,i){return (i?'wajah':'Wajah')+', warna kulit, dan rambut Karakter '+(i+1)+' HANYA dari foto '+n;}).join('; ')+'. Jangan menukar atau mencampur karakter.');
    }else{
      var n=charNos[0]||1;
      w.push('Wajah dan identitas karakter (fitur wajah, warna kulit, rambut) HANYA dari foto '+n+'. Kalau ada konflik, foto '+n+' yang menang.');
      w.push('Gambar akhir hanya menampilkan satu orang, yaitu karakter dari foto '+n+'.');
    }
    w.push('Wajah dan orang di foto lain jangan disalin, dicampur, atau dimunculkan, termasuk orang di latar.');
    if(fj.outfit_assignment){
      var oa=String(fj.outfit_assignment).replace(/Character (\d+) \(reference photo (\d+)\) wears ONLY the outfit from reference photo (\d+)\./g,'Karakter $1 (foto $2) HANYA memakai outfit dari foto $3.').replace('Do not swap, mix, or share clothes between the characters.','Jangan menukar atau mencampur pakaian antar karakter.');
      w.push(oa);
    }
    bag.push(blok('WAJAH DAN ORANG',w));
  }

  /* tanpa foto Karakter Sheet, larangan meniru wajah/orang tetap harus ikut */
  if(!fj.identity_rule&&!charNos.length&&refs.some(function(r){return !!r.face_rule;}))
    bag.push(blok('WAJAH DAN ORANG',['Foto referensi mungkin memuat orang sungguhan. Abaikan total wajah, rambut, warna kulit, bentuk tubuh, dan identitasnya; jangan disalin, dicampur, atau dimunculkan di hasil, termasuk orang di latar.']));

  if(faceless&&fj.product){
    var p=fj.product,ins=String(p.instruction||'');
    bag.push(blok('PRODUK',[
      titik(besar(tr(p.name))+' adalah produk utama')+(p.placement?' '+titik(besar(tr(p.placement))):''),
      p.assigned_to?'Produk hanya pada '+titik(p.assigned_to.replace('Character','Karakter'))+' Karakter lain tidak memegang atau memakainya.':'',
      !ins||/^This product MUST be clearly visible/.test(ins)?PRODUK_TETAP:titik(tr(ins))
    ]));
  }
  if(fj.conflict_priority)bag.push(titik(tr(fj.conflict_priority)));

  /* ada foto Lokasi: tempatnya sudah dijelaskan di baris foto itu */
  var adaLokasi=refs.some(function(r){return r.type==='Lokasi'&&!!(r.extract_only||r.detail);})&&/reference photo|foto referensi/.test(String(sc.location||''));
  var cahaya=tr(sc.lighting);
  /* mode POV tidak punya scene.lighting: pilihan cahayanya ada di awal output_quality.lighting */
  if(!sc.lighting&&!faceless){
    var pc=String(q.lighting||'').match(/^([\s\S]*?)\. (?:Accurate product colors|Keep the lighting controlled)/);
    if(pc)cahaya=tr(pc[1].charAt(0).toLowerCase()+pc[1].slice(1));
  }
  if(!faceless&&/^taken entirely from reference photo/.test(String(sc.lighting||'')))cahaya=cahaya.replace(/(foto referensi \d+),[\s\S]*$/,'$1');
  var adegan=[
    adaLokasi&&!faceless?'':kal('Lokasi',sc.location),
    adaOrang||sc.pose?kal('Pose',sc.pose):'',
    kal('Framing',sc.camera_framing),
    kal('Sudut kamera',sc.camera_angle||sc.camera),
    cahaya?'Pencahayaan: '+titik(cahaya):'',
    kal('Mood & tone',sc.mood_and_tone||fj.mood_and_tone),
    fj.style_reference?kal('Referensi gaya',typeof fj.style_reference==='string'?fj.style_reference:JSON.stringify(fj.style_reference)):''
  ];
  if(faceless)bag.push(blok('ADEGAN',adegan));
  else bag=bag.concat(adegan.filter(Boolean));

  if(faceless)bag.push(blok('KOMPOSISI TANPA WAJAH',[
    'Format vertikal 9:16, potongan sangat rapat. Orang berdiri sekitar 1 meter dari kamera dan mengisi hampir seluruh frame, bahu menyentuh sisi kiri dan kanan. Tepi atas tepat di tulang selangka, tepi bawah di ujung bawah outfit sekitar mata kaki (sepatu tidak harus utuh). Jangan meniru framing, jarak, atau komposisi foto referensi.',
    FACELESS]));

  if(!faceless){
    /* pose selfie/mirror dipotret pakai HP, jadi tidak boleh ditulis DSLR */
    if(charNos.length>1)bag.push('Semua karakter harus terlihat utuh dan jelas di dalam frame.');
    bag.push('Output: kamera '+(/selfie|mirror|cermin|ponsel|\bphone|\bHP\b/i.test(tr(sc.pose)+' '+tr(sc.camera_framing))?'smartphone':'DSLR')+'.');
    /* judul "Adegan" sudah tidak ada di susunan ringkas */
    return bag.filter(Boolean).join('\n\n').replace('sudut kamera ditentukan di bagian Adegan.','sudut kamera ditentukan di bagian Sudut kamera.');
  }

  var c=String(q.camera||''),l=String(q.lighting||''),g=[],subjek=adaOrang?'wajah subjek':'produk';
  if(/^High-quality, sharp/.test(c))g.push('Foto berkualitas tinggi, tajam, exposure pas, warna akurat dan detail bersih sesuai pencahayaan dan mood; tetap realistis, tidak diproses berlebihan.');
  else if(c){
    g.push('Terlihat seperti foto kamera smartphone (bukan DSLR atau studio), dengan kesan dipegang tangan dan sedikit noise serta grain terutama di area gelap. Dynamic range realistis, tidak HDR berlebihan.');
    if(/deep depth of field/.test(c))g.push('Subjek utama tajam, latar sebagian besar tetap fokus (tanpa bokeh kuat). Warna natural, framing santai agak tidak sempurna seperti foto media sosial.');
    else if(/motion blur/.test(c))g.push('Boleh ada sedikit motion blur, fokus tidak merata, dan highlight sedikit clipping. Framing agak tidak pas di tengah, kesan lensa sedikit lebar.');
  }
  if(/must not look cut-out/.test(c))g.push((adaOrang?'Karakter':'Produk')+' jangan terlihat seperti tempelan.');
  if(/fully and clearly visible in the frame/.test(c))g.push('Semua karakter harus terlihat utuh dan jelas di dalam frame.');
  var fm=l.match(/^Follow the lighting of reference photo (\d+)/);
  if(fm)g.push('Ikuti pencahayaan foto '+fm[1]+' persis dan konsisten di seluruh frame; jangan menambah lampu studio atau cahaya yang tidak sesuai lokasi.');
  else if(/^Follow the selected lighting/.test(l)||/Keep the lighting controlled/.test(l))g.push('Pencahayaan terkontrol dan konsisten sesuai pilihan di atas, warna akurat, bayangan tidak menutupi detail.');
  else if(/^Light looks natural/.test(l))g.push('Cahaya terlihat alami seperti foto HP biasa; '+subjek+' terang merata tanpa kontras keras, bayangan lembut, tanpa cahaya studio.');
  else if(/^Lighting is natural and imperfect/.test(l))g.push('Cahaya alami dan tidak sempurna dari jendela atau lampu ruangan, sedikit tidak merata dengan bayangan lembut; jangan datar atau seperti studio.');
  else if(/Accurate product colors/.test(l))g.push('Warna produk akurat tanpa overexposure, bayangan tidak menutupi detail, terasa spontan.');
  else if(l)g.push(titik(tr(l)));
  bag.push(blok('GAYA FOTO',g));

  if(fj.negative_prompt)bag.push('HINDARI: ruang kosong di atas bahu, subjek kecil atau jauh, foto seluruh badan dari jauh, mirror selfie, HP di frame, pose katalog kaku, gambar kartun atau 3D, kulit plastik, jari berlebih, tangan atau badan cacat, warna atau desain outfit berubah, lokasi berbeda, teks, watermark, logo, kualitas rendah, flash keras, latar studio.');

  return bag.filter(Boolean).join('\n\n');
}

window.fotoTeks=function(fj){return susun(fj||{});};
})();
