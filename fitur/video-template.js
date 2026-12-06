/* ============================================================
   VIDEO · TEMPLATE (halaman baru, terpisah dari wizard Prompt Video)
   Pintu masuk: tab Panduan -> kartu "Template" (#pb-template-card di index.html)
   -> halaman #pb-tp-page (dibangun di sini).

   POSISI (permintaan user, 5 Des 2026: ditukar): ikon Video di menu bawah menampilkan layar pilihan berisi kartu
   isian cepat START FRAME (halaman yang sama, ditempel ke tab Video); user sendiri yang memutuskan masuk. Semua mode wizard Prompt Video lama dibuka lewat kartu mode
   di Template (Panduan), bersama template Raw Asset Cepat. Panggilan switchPage('video') dari kode lain
   (Riwayat, tur, dll.) tetap menampilkan wizard lama.

   Alur: Galeri kartu video -> (ketuk "Pakai template ini") -> Satu halaman isian -> Hasil prompt.
   Template: RAW ASSET (2 foto) dan START FRAME (1 Foto AI). Semua beda antar template (bahan, nilai
   bawaan, isian yang ditanya) diatur di daftar TEMPLATES; template baru tinggal ditambah ke sana.

   Susunan layar (permintaan user, 3 Des 2026: lebih mudah dimengerti, enak dipakai, to the point):
   - Galeri: video di kiri, keterangan + tombol di kanan, jadi tombol langsung kelihatan.
   - Isian: baris "bahan = Hasilnya", lalu 3 bagian bernomor (Produk, Karakter, Skrip). Nomor berubah
     jadi centang kalau bagiannya lengkap. Skrip punya penghitung kata. Bar "Buat prompt" menempel di
     bawah layar dan menyebut isian berikutnya yang masih kosong.
   - Hasil: satu kartu per klip. Yang sudah disalin ditandai, tombol Salin berikutnya disorot.
   Memilih opsi TIDAK menggambar ulang halaman (video tidak mengulang, layar tidak lompat); hanya
   elemen yang berubah diperbarui lewat segarIsian() / segarHasil().
   Layar hanya digulir otomatis saat user sendiri mengetuk "Buat prompt" (masih ada yang kosong),
   keterangan "Berikutnya", atau "Edit skrip". scrollIntoView() tidak dipakai karena dimatikan app.

   Wizard Prompt Video yang lama TIDAK diubah dan tidak dipakai di sini. Yang dipakai ulang hanya
   mesin penyusun prompt, _vbBuildFlowText() (video-revisi-skrip.js), supaya hasilnya sama persis
   dengan mode yang sama di wizard. Pemanggilannya DIISOLASI: state wizard (VB dan peta per-kartu)
   diganti sementara dengan state bersih lalu dipulihkan, jadi progres wizard user tidak terganggu
   dan sisa pengaturan wizard tidak bocor ke prompt Template.

   START FRAME (5 Des 2026, permintaan user): bawaan 16 detik, gaya bicara "Suka bercanda", aksen
   Jakarta (bisa diubah). Tanpa Lokasi & Cahaya karena ikut Foto AI. Skrip: pilih "Isi sendiri" atau
   "Dibantu AI". "Dibantu AI" memakai mesin yang SAMA dengan wizard (_vbCallBulkBatch),
   memotong 1 jatah generate harian (dlCheckBeforeCall / dlIncrement), dan skripnya dicatat ke Riwayat
   video. Selama menunggu balasan AI state VB dipinjam; window.PB_VB_DIPINJAM membuat
   umum-draft-otomatis.js tidak menyimpan draft wizard dengan state pinjaman itu.

   "DIBANTU AI" (6 Des 2026, permintaan user): Keunggulan produk bersifat opsional, jadi disembunyikan di
   dalam kotak lipat (tertutup bawaannya; otomatis terbuka kalau sudah ada isinya). Foto produk (opsional tapi
   terpenting) dinaikkan tepat di bawah Target penonton, dengan kotak unggah yang lebih besar.

   Kolom isian sengaja TIDAK diberi atribut id (umum-draft-otomatis.js menyimpan field berdasarkan id).
   Semua kelas berawalan pb-tp-.
   ============================================================ */
(function(){
'use strict';

var VIDEO='media/vbkp-video.mp4',FOTO1='media/vbkp-foto1.jpg',FOTO2='media/vbkp-foto2.jpg',FOTO_AI='media/vbref-foto.jpg';

/* ── daftar template ──
   mode       = VB.refMode yang dipakai mesin prompt.
   video      = contoh video. '' = belum ada (tampil kotak kosong); kalau videonya sudah jadi, isi alamat filenya di sini.
   bahan      = foto yang disiapkan user: contoh gambar, label kecil di galeri, judul + keterangan di halaman isian.
   awal       = nilai bawaan saat template pertama dibuka.
   suasana    = tanya Lokasi & Cahaya.  pilihSkrip = ada pilihan "Isi sendiri / Dibantu AI". */
var TEMPLATES=[
  {key:'raw',nama:'Raw Asset Cepat',mode:'kp',video:VIDEO,
   desk:'Cara tercepat, tidak perlu bikin foto AI dulu.',
   bahan:[{src:FOTO1,mini:'Karakter',judul:'Foto 1',ket:'Karakter Sheet',kelas:'pb-tp-sheet'},
          {src:FOTO2,mini:'Produk',judul:'Foto 2',ket:'Produk',kelas:''}],
   catatan:'Kurang cocok untuk produk fashion dan aksesori kecil dengan detail rumit.',
   unggah:'Di Google Flow, unggah <b>Foto 1 (Karakter Sheet)</b> lalu <b>Foto 2 (Produk)</b>. Setelah itu salin dan tempel prompt satu per satu, mulai dari nomor 1.',
   awal:{dur:24,pitch:'ramah',accent:'neutral standard accent'},
   suasana:true,pilihSkrip:false},
  {key:'start',nama:'Start Frame',rumah:true,mode:'satu',video:'',
   desk:'Video yang dihasilkan nanti bakalan mulai dari foto bahan, pastikan produk yang ingin kamu promosikan ada dalam foto tersebut.',
   bahan:[{src:FOTO_AI,mini:'Foto AI',judul:'Foto AI',ket:'Karakter + produk',kelas:''}],
   catatan:'Foto AI harus sudah jadi dulu: karakter bersama produknya, di tempat yang kamu mau.',
   unggah:'Di Google Flow, upload <b>Foto AI</b>, tahan fotonya, pilih <b>Tambahkan ke perintah</b>, lalu tempel prompt. Pakai Foto AI yang sama untuk tiap nomor (Video, 9:16, 8 detik).',
   awal:{dur:16,pitch:'bercanda',accent:'casual Jakarta accent'},
   suasana:false,pilihSkrip:true}
];

/* ── pilihan: [nilai, label, keterangan]. Nilai sama dengan chip di wizard, jadi mesin prompt mengenalinya ── */
var DURASI=[['16','16 detik','2 klip: hook, CTA'],['24','24 detik','3 klip: hook, cerita, CTA']];
var GENDER=[['male','Laki-laki'],['female','Perempuan']];
var USIA=[['child, approximately 5-10 years old','Anak-anak','5–10 th'],['teenager, approximately 15-20 years old','Remaja','15–20 th'],['young adult, approximately 20-30 years old','Dewasa muda','20–30 th'],['adult, approximately 30-45 years old','Dewasa','30–45 th'],['middle-aged adult, approximately 45-60 years old','Paruh baya','45–60 th']];
var LOKASI=[['ruang tamu mewah','Ruang tamu mewah'],['kamar tidur estetik','Kamar tidur estetik'],['dapur minimalis modern','Dapur minimalis'],['taman outdoor rumah','Taman outdoor'],['cafe estetik','Cafe estetik']];
var LIGHTING=[['cahaya ruangan natural','Ruangan natural'],['golden hour sore hari','Golden hour sore'],['cahaya lampu hangat malam hari','Lampu hangat malam'],['cahaya jendela pagi hari','Jendela pagi']];
var GAYA=[['ramah','Ramah'],['bercanda','Suka bercanda'],['gaul','Gaul'],['toxic','Toxic']];
var AKSEN=[['neutral standard accent','Netral'],['casual Jakarta accent','Jakarta'],['light Sundanese accent','Sunda'],['light Medan accent','Medan'],['light Malaysian accent','Malaysia']];
var CARA=[['manual','Isi sendiri','Kamu tulis ucapannya'],['ai','Dibantu AI','AI yang isi']];
// penonton untuk "Dibantu AI": nilainya sama dengan preset Target Audience di wizard
var TARGET=[['Gen Z women','Gen Z perempuan'],['bunda','Bunda-bunda']];
var SENDIRI='__sendiri';

/* ── isian wajib: nama pendek (di bar bawah), pesan kalau kosong, dan pembagian per bagian ── */
var NAMA={produk:'Nama produk',gender:'Jenis kelamin',age:'Usia',lokasi:'Lokasi',lighting:'Cahaya',cara:'Cara isi skrip',target:'Target penonton',hook:'Skrip hook',story:'Skrip cerita',cta:'Skrip CTA'};
var PESAN={produk:'Isi nama produknya dulu ya',gender:'Pilih jenis kelamin karakter',age:'Pilih usia karakter',lokasi:'Pilih lokasi, atau tulis sendiri',lighting:'Pilih cahaya, atau tulis sendiri',cara:'Pilih dulu: isi sendiri atau dibantu AI',target:'Pilih target penonton, atau tulis sendiri',hook:'Skrip hook belum diisi',story:'Skrip cerita belum diisi',cta:'Skrip CTA belum diisi'};
var BAGIAN={1:['produk'],2:['gender','age','lokasi','lighting'],3:['cara','target','hook','story','cta']};

/* ── state: tiap template punya isian sendiri, jadi pindah template tidak saling menimpa ── */
var SIMPAN={},SIBUK=false; // SIBUK = "Dibantu AI" sedang berjalan
function dataTemplate(key){for(var i=0;i<TEMPLATES.length;i++)if(TEMPLATES[i].key===key)return TEMPLATES[i];return TEMPLATES[0];}
function baru(t){return {tpl:t.key,produk:'',dur:t.awal.dur,gender:'',age:'',lokasi:'',lighting:'',pitch:t.awal.pitch,accent:t.awal.accent,hook:'',story:'',cta:'',
  sendiri:{lokasi:false,lighting:false,target:false},teks:{lokasi:'',lighting:'',target:''},
  cara:'',target:'',keunggulan:'',foto:null,fotoKe:0,ai:null,idRiwayat:'',namaRiwayat:'',
  hasil:[],sudah:[],dariAI:false};}
function isianUntuk(key){
  var t=dataTemplate(key),d=SIMPAN[key]||(SIMPAN[key]=baru(t));
  if(t.rumah){d.pitch=t.awal.pitch;d.accent=t.awal.accent;} // gaya bicara & aksen terkunci di template rumah
  return d;
}
var S=isianUntuk(TEMPLATES[0].key);
function T(){return dataTemplate(S.tpl);}

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function toast(m,t){try{if(typeof showToast==='function')showToast(m,t||'info');}catch(e){}}

/* ───────── isolasi pemanggilan mesin prompt & mesin skrip ───────── */
// ganti state wizard dengan state bersih milik template; nilai baliknya = fungsi untuk memulihkan
function pinjamState(){
  var sVB=VB,sC=VB_CHAR_OVR,sH=VB_HOOK_OVERLAY,sT=VB_CARD_TAMPIL,sL=VB_CARD_LOKASI,sF=VB_PRODUCT_FOTOCOUNT,t=T();
  VB={age:S.age,ageLabel:'',gender:S.gender,genderLabel:'',pitch:S.pitch,pitchLabel:'',motion:'',
      accent:S.accent,accentLabel:'',accentStyle:'',accentStyleLabel:'',accentStyleFor:'',script:'',
      refMode:t.mode,mode3Produk:S.produk,mode3Lokasi:t.suasana?S.lokasi:'',mode3LokasiLabel:'',
      mode3Lighting:t.suasana?S.lighting:'',mode3LightingLabel:'',bulkTargetAudience:'',
      produkFotoBase64:'',produkFotoMime:'',produkFotoExtra:[],hookType:'',hookTypeLabel:'',durasi:S.dur};
  VB_CHAR_OVR={};VB_HOOK_OVERLAY={};VB_CARD_TAMPIL={};VB_CARD_LOKASI={};VB_PRODUCT_FOTOCOUNT={};
  return function(){VB=sVB;VB_CHAR_OVR=sC;VB_HOOK_OVERLAY=sH;VB_CARD_TAMPIL=sT;VB_CARD_LOKASI=sL;VB_PRODUCT_FOTOCOUNT=sF;};
}
function isolasi(fn){
  var pulih=pinjamState();
  try{return fn();}finally{pulih();}
}
/* Panggilan AI butuh waktu (async), jadi state pinjaman bertahan sampai balasan datang. Selama itu draft wizard tidak
   disimpan (PB_VB_DIPINJAM), sapaan wizard dikosongkan, dan kartu skrip wizard tidak ikut ditulisi (_vbLive*). */
async function isolasiAI(target,fn){
  var sSapa=VB_SAPAAN,sLI=_vbLiveItems,sLA=_vbLiveArr,sLX=_vbLiveIdx,pulih=pinjamState();
  window.PB_VB_DIPINJAM=true;
  try{
    VB.bulkTargetAudience=target;
    VB_SAPAAN='';_vbLiveItems=null;_vbLiveArr=null;_vbLiveIdx=null;
    return await fn();
  }finally{
    pulih();VB_SAPAAN=sSapa;_vbLiveItems=sLI;_vbLiveArr=sLA;_vbLiveIdx=sLX;
    window.PB_VB_DIPINJAM=false;
  }
}
function susunKartu(skrip){
  // 24 detik = Hook, Cerita, CTA (indeks 0,1,2). 16 detik = Hook dan CTA saja (Cerita tidak dipakai), sama seperti wizard.
  var daftar=S.dur===16?[['Hook',0,'hook'],['CTA',2,'cta']]:[['Hook',0,'hook'],['Cerita',1,'story'],['CTA',2,'cta']];
  return isolasi(function(){
    return daftar.map(function(d){
      var i=infoSkrip(d[2]),ucapan=String(skrip[d[2]]||'').trim();
      return {label:d[0],judul:i.judul,waktu:i.waktu,ucapan:ucapan,text:_vbBuildFlowText(ucapan,S.produk.trim(),'','',1,d[1])};
    });
  });
}

/* ───────── aturan isian ───────── */
function kolomSkrip(){return S.dur===16?['hook','cta']:['hook','story','cta'];}
function skripManual(){return !T().pilihSkrip||S.cara==='manual';}
function skripAI(){return T().pilihSkrip&&S.cara==='ai';}
function daftarWajib(){
  var t=T(),d=['produk','gender','age'];
  if(t.suasana)d.push('lokasi','lighting');
  if(t.pilihSkrip)d.push('cara');
  if(skripManual())d=d.concat(kolomSkrip());
  else if(skripAI())d.push('target');
  return d;
}
function kosong(k){return !String(S[k]||'').trim();}
function labelDari(daftar,v){for(var i=0;i<daftar.length;i++)if(daftar[i][0]===v)return daftar[i][1];return '';}
// penanda isian yang memengaruhi skrip AI: selama sama, skrip yang sudah jadi ditampilkan lagi tanpa memotong jatah
function tandaAI(){return JSON.stringify([S.dur,S.produk.trim(),S.gender,S.age,S.pitch,S.accent,S.target.trim(),S.keunggulan.trim(),S.foto?S.fotoKe:0]);}
function adaSkripAI(){return !!(S.ai&&S.ai.tanda===tandaAI());}
// rentang kata sama dengan kartu skrip di wizard (VB_FIXED_WORD_RANGE); isi dalam kurung tidak dihitung
function rentang(){try{if(VB_FIXED_WORD_RANGE&&VB_FIXED_WORD_RANGE.min)return VB_FIXED_WORD_RANGE;}catch(e){}return {min:24,max:27};}
function infoKata(t){
  var n=typeof _vbWcNoParen==='function'?_vbWcNoParen(t):String(t||'').replace(/\([^()]*\)/g,' ').trim().split(/\s+/).filter(Boolean).length;
  var r=rentang();
  if(!n)return {teks:'0 kata',nada:''};
  if(n<r.min)return {teks:n+' kata, tambah '+(r.min-n),nada:''};
  if(n>r.max)return {teks:n+' kata, kurangi '+(n-r.max),nada:'lebih'};
  return {teks:n+' kata, pas',nada:'pas'};
}
function infoSkrip(k){
  var d16=S.dur===16;
  if(k==='hook')return d16
    ?{judul:'Hook dan cerita',waktu:'detik 0–8',ph:'Pembuka plus manfaat produk. Contoh: Atas kulkas sering berdebu ya, untung ada cover ini jadi dapur kelihatan rapi'}
    :{judul:'Hook (pembuka)',waktu:'detik 0–8',ph:'Kalimat yang bikin orang berhenti scroll. Contoh: Atas kulkas kamu masih sering berdebu ya'};
  if(k==='story')return {judul:'Cerita (manfaat)',waktu:'detik 8–16',ph:'Manfaat produknya. Contoh: Pakai cover ini debunya ketahan dan ada kantong buat barang kecil'};
  return {judul:'CTA (ajakan)',waktu:d16?'detik 8–16':'detik 16–24',ph:'Ajakan beli. Contoh: Yuk cek keranjang bawah sekarang dan pilih motif favorit kamu'};
}

/* ───────── tampilan ───────── */
var IKON_BISU='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
var IKON_VIDEO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="12.5" height="12" rx="2.5"/><path d="M15.5 10.5L21 7.5v9l-5.5-3"/></svg>';
var KOTAK_GALAT='<div class="pb-tp-galat" role="alert" hidden></div>';
function kotakVideo(src){
  if(!src)return '<div class="pb-tp-vid pb-tp-kosong"><span class="pb-tp-kosong-isi">'+IKON_VIDEO+'<span>Video contoh menyusul</span></span></div>';
  return '<div class="pb-tp-vid" data-sound="0" role="button" tabindex="0" aria-label="Contoh video, ketuk untuk bunyi">'
    +'<video muted loop playsinline preload="none" data-src="'+esc(src)+'"></video>'
    +'<span class="pb-tp-snd" aria-hidden="true">'+IKON_BISU+'<span>Ketuk untuk bunyi</span></span></div>';
}
// kelas vbfoto-img = ketuk untuk memperbesar (ditangani video-builder-inti.js)
function foto(src,judul,ket,kelas){
  return '<figure><img class="vbfoto-img'+(kelas?' '+kelas:'')+'" src="'+esc(src)+'" alt="'+esc(ket?judul+': '+ket:judul)+'" loading="lazy">'
    +'<figcaption>'+(ket?'<b>'+esc(judul)+'</b>'+esc(ket):esc(judul))+'</figcaption></figure>';
}
function tombolPil(grup,o,kelas){
  return '<button type="button" class="pb-tp-pil'+(kelas?' '+kelas:'')+'" data-set="'+grup+'" data-v="'+esc(o[0])+'" aria-pressed="false">'
    +'<span>'+esc(o[1])+'</span>'+(o[2]?'<small>'+esc(o[2])+'</small>':'')+'</button>';
}
function pilihan(grup,daftar,kolom,akhir){
  return '<div class="pb-tp-grid pb-tp-g'+kolom+'" role="group" aria-label="'+esc(NAMA[grup]||grup)+'">'
    +daftar.map(function(o){return tombolPil(grup,o);}).join('')+(akhir||'')+'</div>';
}
function pilihanSendiri(k,daftar,ph){
  return pilihan(k,daftar,2,tombolPil(k,[SENDIRI,'Tulis sendiri'],'pb-tp-pil-sendiri'))
    +'<input class="inp pb-tp-in pb-tp-sendiri" data-f="'+k+'" maxlength="120" aria-label="'+esc(NAMA[k])+' (tulis sendiri)" placeholder="'+esc(ph)+'" value="'+esc(S.teks[k])+'" hidden>';
}
function pesan(k){return '<div class="pb-tp-err" role="alert">'+esc(PESAN[k])+'</div>';}
function bidang(k,label,isi){
  return '<div class="pb-tp-bid" data-bid="'+k+'"><div class="pb-tp-lbl">'+esc(label)+'</div>'+isi+(PESAN[k]?pesan(k):'')+'</div>';
}
function bidangSkrip(k){
  return '<div class="pb-tp-bid" data-bid="'+k+'">'
    +'<label class="pb-tp-skrip"><span class="pb-tp-lbl"><b data-judul></b><small data-waktu></small></span>'
    +'<textarea class="inp pb-tp-ta" rows="3" data-f="'+k+'">'+esc(S[k])+'</textarea></label>'
    +'<div class="pb-tp-bawah">'+pesan(k)+'<span class="pb-tp-kata" data-kata></span></div></div>';
}
// polos = tanpa judul bernomor (Start Frame)
function bagian(no,judul,isi,polos){
  return '<section class="pb-tp-sek">'+(polos?'':'<h3 class="pb-tp-h"><span class="pb-tp-no" data-no="'+no+'">'+no+'</span>'+esc(judul)+'</h3>')+isi+'</section>';
}
/* mode wizard lama: kartunya mengikuti chip yang ada di wizard (chip disembunyikan = kartunya ikut tidak ada) */
var MODE=[
  ['satu','Start Frame','PB_IMG_VBREF_VIDEO','Satu Foto AI jadi frame awal. Wizard lengkap, bisa banyak produk.'],
  ['kp','Raw Asset','PB_IMG_VBKP_VIDEO','Karakter Sheet dan foto produk, tanpa perlu bikin Foto AI.'],
  ['uiui','POV Produk','PB_IMG_VBUI_PAKAI','Video unboxing gaya rekaman HP, dengan atau tanpa skrip.'],
  ['dua','Percakapan 2 Suara','PB_IMG_VBDUA_VIDEO','Satu karakter di layar, satu suara lagi dari luar layar.'],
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
function kartuTemplate(rumah){
  return TEMPLATES.filter(function(t){return !!t.rumah===rumah;}).map(function(t){
    return '<article class="pb-tp-kartu">'+kotakVideo(t.video)
      +'<div class="pb-tp-kartu-isi">'+(rumah?'':'<h3 class="pb-tp-nama">'+esc(t.nama)+'</h3>')
      +'<p class="pb-tp-desk">'+esc(t.desk)+'</p>'
      +'<div class="pb-tp-bahan">Siapkan '+t.bahan.length+' foto</div>'
      +'<div class="pb-tp-minis">'+t.bahan.map(function(b){return foto(b.src,b.mini,'',b.kelas);}).join('')+'</div>'
      +'<button type="button" class="btn pb-tp-pakai" data-pakai="'+esc(t.key)+'">Pakai template ini</button></div>'
      +(rumah?'':'<p class="pb-tp-cat">'+esc(t.catatan)+'</p>')+'</article>';
  }).join('');
}
function tampilGaleri(){
  return '<div class="pb-tp-galeri">'+kartuMode()+'<h3 class="pb-tp-kelompok">Isian cepat satu halaman</h3>'+kartuTemplate(false)+'</div>';
}
/* layar pertama ikon Video: belum masuk ke isian mana pun, user yang memilih */
function tampilPilihan(){return '<div class="pb-tp-galeri">'+kartuTemplate(true)+tampilPintu()+'</div>';}
// baris "Foto 1 + Foto 2 = Hasilnya" (jumlah fotonya mengikuti template)
function tampilAlur(){
  var t=T();
  function tanda(x){return '<span class="pb-tp-tanda" aria-hidden="true">'+x+'</span>';}
  return '<div class="pb-tp-alur'+(t.bahan.length<2?' pb-tp-alur-1':'')+'">'
    +t.bahan.map(function(b){return foto(b.src,b.judul,b.ket,b.kelas);}).join(tanda('+'))
    +tanda('=')+'<figure>'+kotakVideo(t.video)+'<figcaption><b>Hasilnya</b>Video promosi</figcaption></figure></div>';
}
function isianSkripSendiri(){
  var r=rentang();
  return '<p class="pb-tp-ket">Tulis ucapan karakternya. Tiap kolom jadi satu klip 8 detik, paling pas '+r.min+'–'+r.max+' kata.</p>'
    +bidangSkrip('hook')+bidangSkrip('story')+bidangSkrip('cta');
}
/* "Dibantu AI": Target penonton (wajib) -> Foto produk (opsional, tapi terpenting, jadi langsung kelihatan di bawah target)
   -> Keunggulan produk (opsional, disembunyikan dalam kotak lipat; terbuka sendiri kalau sudah ada isinya) */
function isianBantuIsi(){
  return bidang('target','Target penonton',pilihanSendiri('target',TARGET,'Contoh: perempuan 20-30 tahun yang suka belanja online'))
    +bidang('foto','Foto produk (opsional, tapi sangat membantu)',
      '<p class="pb-tp-ket pb-tp-ket-foto">Dengan foto, AI tahu bentuk dan warna produkmu, jadi skripnya lebih pas.</p>'
      +'<div class="pb-tp-up"><img class="pb-tp-up-img" alt="Foto produk yang dipilih" hidden>'
      +'<label class="pb-tp-up-pilih"><span data-up>Pilih foto</span><input type="file" accept="image/*" data-file="foto"></label>'
      +'<button type="button" class="pb-tp-up-hapus" data-aksi="hapus-foto" hidden>Hapus</button></div>')
    +'<details class="pb-tp-lanjut pb-tp-opsi"'+(S.keunggulan.trim()?' open':'')+'><summary><span>Keunggulan produk<small data-ringkas-k></small></span><em></em></summary>'
    +'<div class="pb-tp-bid" data-bid="keunggulan"><textarea class="inp pb-tp-ta pb-tp-ta-pendek" rows="2" maxlength="400" data-f="keunggulan" aria-label="Keunggulan produk" placeholder="Contoh: bahannya tebal, ada kantong samping, gampang dipasang">'+esc(S.keunggulan)+'</textarea></div></details>';
}
/* Start Frame: jenis kelamin berupa bulatan lambang dan usia berupa skala titik, sama seperti wizard (gaya .pcs-* di app.css) */
function pilihanBulat(){
  return '<div class="pb-tp-bulat" role="group" aria-label="'+esc(NAMA.gender)+'">'
    +GENDER.map(function(o){return '<button type="button" data-set="gender" data-v="'+o[0]+'" aria-pressed="false"><i aria-hidden="true">'+(o[0]==='male'?'\u2642\uFE0E':'\u2640\uFE0E')+'</i>'+esc(o[1])+'</button>';}).join('')+'</div>';
}
function skalaUsia(){
  return '<div class="pb-tp-usia"><div class="pcs-rd" aria-live="polite"><div class="pcs-nm" data-usia-nama></div><div class="pcs-rg" data-usia-rentang></div></div>'
    +'<div class="pcs-sc" role="group" aria-label="'+esc(NAMA.age)+'"><u></u><s></s>'
    +USIA.map(function(o){return '<button type="button" data-set="age" data-v="'+esc(o[0])+'" aria-label="'+esc(o[1]+' '+o[2])+'" aria-pressed="false"></button>';}).join('')+'</div>'
    +'<div class="pcs-n" aria-hidden="true">'+USIA.map(function(o){return '<span>'+esc(o[2].split('\u2013')[0])+'</span>';}).join('')+'</div></div>';
}
function segarBulat(pg){
  [].forEach.call(pg.querySelectorAll('.pb-tp-bulat button'),function(b){b.setAttribute('aria-pressed',S.gender===b.getAttribute('data-v')?'true':'false');});
  var w=pg.querySelector('.pb-tp-usia');if(!w)return;
  var i=-1;USIA.forEach(function(o,j){if(o[0]===S.age)i=j;});
  [].forEach.call(w.querySelectorAll('button'),function(b,j){b.className=i<0?'':j===i?'on':j<i?'pa':'';b.setAttribute('aria-pressed',j===i?'true':'false');});
  w.querySelector('.pcs-sc s').style.width=i<0?'0':i*100/(USIA.length-1)+'%';
  w.querySelector('[data-usia-nama]').textContent=i<0?'Pilih usia':USIA[i][1];
  w.querySelector('[data-usia-rentang]').textContent=i<0?'ketuk salah satu titik':USIA[i][2];
}
function tampilForm(){
  var t=T();
  var h=tampilAlur();
  h+=bagian(1,'Produk',
     bidang('produk','Nama produk','<input class="inp pb-tp-in" data-f="produk" maxlength="80" aria-label="Nama produk" placeholder="Contoh: Cover kulkas anti debu" value="'+esc(S.produk)+'">')
    +bidang('dur','Panjang video',t.rumah?pilihan('dur',DURASI.slice(0,1),1):pilihan('dur',DURASI,2)),t.rumah);
  h+=bagian(2,t.suasana?'Karakter dan suasana':'Karakter',
     (t.suasana||t.rumah?'':'<p class="pb-tp-ket">Tempat, baju, dan cahaya mengikuti Foto AI kamu.</p>')
    +(t.rumah
      ?bidang('gender','Jenis Kelamin',pilihanBulat())+bidang('age','Usia Karakter',skalaUsia())
      :bidang('gender','Jenis kelamin karakter',pilihan('gender',GENDER,2))+bidang('age','Usia karakter',pilihan('age',USIA,3)))
    +(t.suasana
      ?bidang('lokasi','Lokasi',pilihanSendiri('lokasi',LOKASI,'Contoh: balkon apartemen sore hari'))
       +bidang('lighting','Cahaya',pilihanSendiri('lighting',LIGHTING,'Contoh: cahaya redup dari lampu meja'))
      :'')
    +(t.rumah?'' // Start Frame: gaya bicara & aksen dikunci ke nilai bawaan (t.awal), tidak bisa diubah user
      :'<details class="pb-tp-lanjut"><summary><span>Gaya bicara dan aksen<small data-ringkas></small></span><em></em></summary>'
       +bidang('pitch','Gaya bicara',pilihan('pitch',GAYA,2))
       +bidang('accent','Aksen',pilihan('accent',AKSEN,3))+'</details>'),t.rumah);
  h+=bagian(3,'Skrip',t.pilihSkrip
    ?bidang('cara','Ucapannya?',pilihan('cara',CARA,2))
     +'<div data-area="manual">'+isianSkripSendiri()+'</div><div data-area="ai">'+isianBantuIsi()+'</div>'
    :isianSkripSendiri(),t.rumah);
  h+=KOTAK_GALAT;
  h+='<div class="pb-tp-bar"><div class="pb-tp-prog" aria-hidden="true"><i></i></div><div class="pb-tp-bar-isi">'
    +'<button type="button" class="pb-tp-sisa" data-aksi="lompat"><b></b><small></small></button>'
    +'<button type="button" class="btn pb-tp-buat" data-aksi="buat">Buat prompt</button></div></div>';
  return h;
}
function tampilHasil(){
  var t=T();
  var h='<div class="pb-tp-petunjuk"><div class="pb-tp-minis">'+t.bahan.map(function(b){return foto(b.src,b.judul,'',b.kelas);}).join('')+'</div>'
    +'<p>'+t.unggah+'</p></div>';
  h+=S.hasil.map(function(k,i){
    return '<article class="pb-tp-out" data-i="'+i+'">'
      +'<div class="pb-tp-out-atas"><span class="pb-tp-no">'+(i+1)+'</span><h3>'+esc(k.judul)+'<small>'+esc(k.waktu)+'</small></h3></div>'
      +'<p class="pb-tp-ucap"></p>'
      +'<button type="button" class="btn pb-tp-salin" data-salin="'+i+'"></button>'
      +'<details class="pb-tp-isiprompt"><summary>Lihat isi prompt</summary><pre class="pb-tp-pre"></pre></details></article>';
  }).join('');
  h+=KOTAK_GALAT;
  h+='<div class="pb-tp-aksi"><button type="button" class="btn ghost" data-aksi="salin-semua">Salin semua</button>'
    +'<button type="button" class="btn ghost" data-aksi="ubah">Ubah isian</button>'
    +(S.dariAI?'<button type="button" class="btn ghost" data-aksi="edit-skrip">Edit skrip</button>'
      +'<button type="button" class="btn ghost" data-aksi="skrip-baru">Buat skrip baru</button>':'')
    +'</div>';
  if(S.dariAI)h+='<p class="pb-tp-segera pb-tp-info">Skrip ini tersimpan di Riwayat.</p>';
  return h;
}

/* ───────── perbarui isian tanpa menggambar ulang ───────── */
function segarFoto(pg){
  var img=pg.querySelector('.pb-tp-up-img');if(!img)return;
  var src=S.foto?'data:'+S.foto.mime+';base64,'+S.foto.base64:'';
  img.hidden=!src;
  if(src&&img.getAttribute('src')!==src)img.src=src;
  pg.querySelector('[data-up]').textContent=src?'Ganti foto':'Pilih foto';
  pg.querySelector('.pb-tp-up-hapus').hidden=!src;
}
function segarIsian(){
  var pg=$page();if(!pg||pg.getAttribute('data-view')!=='form')return;
  [].forEach.call(pg.querySelectorAll('.pb-tp-pil'),function(b){
    var g=b.getAttribute('data-set'),v=b.getAttribute('data-v'),on;
    if(S.sendiri.hasOwnProperty(g))on=S.sendiri[g]?v===SENDIRI:S[g]===v;
    else on=String(S[g])===v;
    b.setAttribute('aria-pressed',on?'true':'false');
  });
  Object.keys(S.sendiri).forEach(function(k){var i=pg.querySelector('input[data-f="'+k+'"]');if(i)i.hidden=!S.sendiri[k];});
  segarBulat(pg);
  // template dengan pilihan skrip: kolom mengikuti pilihan "Isi sendiri / Dibantu AI"
  var am=pg.querySelector('[data-area="manual"]'),aa=pg.querySelector('[data-area="ai"]');
  if(am)am.hidden=!skripManual();
  if(aa){aa.hidden=!skripAI();segarFoto(pg);}
  // kolom skrip mengikuti durasi (16 detik: kolom Cerita disembunyikan, isinya tetap tersimpan)
  ['hook','story','cta'].forEach(function(k){
    var b=pg.querySelector('[data-bid="'+k+'"]');if(!b)return;
    var i=infoSkrip(k),ta=b.querySelector('textarea'),w=b.querySelector('[data-kata]'),n=infoKata(S[k]);
    b.hidden=k==='story'&&S.dur===16;
    b.querySelector('[data-judul]').textContent=i.judul;
    b.querySelector('[data-waktu]').textContent=i.waktu;
    ta.placeholder=i.ph;
    w.textContent=n.teks;w.setAttribute('data-nada',n.nada);
  });
  [].forEach.call(pg.querySelectorAll('.pb-tp-salah'),function(b){if(!kosong(b.getAttribute('data-bid')))b.classList.remove('pb-tp-salah');});
  var wajib=daftarWajib(),sisa=wajib.filter(kosong),terisi=wajib.length-sisa.length;
  Object.keys(BAGIAN).forEach(function(no){
    var el=pg.querySelector('[data-no="'+no+'"]');if(!el)return;
    el.classList.toggle('pb-tp-beres',!BAGIAN[no].some(function(k){return sisa.indexOf(k)>-1;}));
  });
  pg.querySelector('.pb-tp-prog i').style.width=Math.round(terisi/wajib.length*100)+'%';
  var s=pg.querySelector('.pb-tp-sisa'),sudahJadi=!sisa.length&&skripAI()&&adaSkripAI();
  s.querySelector('b').textContent=sisa.length?terisi+' dari '+wajib.length+' terisi':'Sudah lengkap';
  s.querySelector('small').textContent=sisa.length?'Berikutnya: '+NAMA[sisa[0]]:(!skripAI()?'Siap dibuat':(sudahJadi?'Skripnya sudah jadi':'Siap dibuat'));
  if(!SIBUK)pg.querySelector('.pb-tp-buat').textContent=sudahJadi?'Lihat hasil':'Buat prompt';
  var rk=pg.querySelector('[data-ringkas]');if(rk)rk.textContent=labelDari(GAYA,S.pitch)+', aksen '+labelDari(AKSEN,S.accent);
  var rkk=pg.querySelector('[data-ringkas-k]');if(rkk)rkk.textContent=S.keunggulan.trim()?'Sudah diisi':'Boleh dikosongkan';
}
function segarHasil(){
  var pg=$page();if(!pg||pg.getAttribute('data-view')!=='hasil')return;
  var berikut=-1;for(var i=0;i<S.hasil.length;i++){if(!S.sudah[i]){berikut=i;break;}}
  [].forEach.call(pg.querySelectorAll('.pb-tp-out'),function(a){
    var n=+a.getAttribute('data-i'),b=a.querySelector('.pb-tp-salin'),ok=!!S.sudah[n];
    a.classList.toggle('pb-tp-sudah',ok);
    a.querySelector('.pb-tp-no').classList.toggle('pb-tp-beres',ok);
    b.classList.toggle('ghost',n!==berikut); // hanya tombol yang harus ditekan berikutnya yang disorot
    b.textContent=ok?'Tersalin, salin lagi':'Salin prompt '+(n+1);
  });
}

function gambar(){
  var pg=$page();if(!pg)return;
  var v=pg.getAttribute('data-view')||'galeri';
  var isi=pg.querySelector('.pb-tp-isi');if(!isi)return;
  var judul=pg.querySelector('.pb-tp-judul'),desk=pg.querySelector('.pb-tp-desk-atas');
  var p=pg.closest('.page'),rumah=DI==='video';if(p)p.setAttribute('data-pb-tp',v);
  pg.querySelector('.pb-tp-kembali').hidden=rumah&&v==='galeri';
  judul.hidden=desk.hidden=v==='form'&&!!T().rumah; // isian Start Frame: tanpa judul & deskripsi
  if(v==='galeri'&&rumah){judul.textContent='Prompt Video';desk.textContent='Mau bikin video yang mana? Pilih dulu.';isi.innerHTML=tampilPilihan();}
  else if(v==='galeri'){judul.textContent='Template video';desk.textContent='Pilih mode video. Tonton contohnya dulu.';isi.innerHTML=tampilGaleri();}
  else if(v==='form'){judul.textContent=T().nama;desk.textContent='Siapkan '+T().bahan.length+' foto, isi 3 bagian, lalu salin prompt-nya.';isi.innerHTML=tampilForm();segarIsian();}
  else{
    judul.textContent='Prompt siap dipakai';desk.textContent=S.hasil.length+' prompt untuk video '+S.dur+' detik.';isi.innerHTML=tampilHasil();
    [].forEach.call(isi.querySelectorAll('.pb-tp-out'),function(a){
      var k=S.hasil[+a.getAttribute('data-i')],u=a.querySelector('.pb-tp-ucap');
      u.textContent=k.ucapan;
      if(S.dariAI)u.classList.add('pb-tp-penuh'); // skrip dari AI belum pernah dibaca user: tampilkan utuh
      a.querySelector('.pb-tp-pre').textContent=k.text;
    });
    segarHasil();
  }
  siapVideo();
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
function ke(v){var pg=$page();if(!pg)return;pg.setAttribute('data-view',v);gambar();gulirKe(0);}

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
  [].forEach.call(pg.querySelectorAll('video'),function(v){
    if(io)io.observe(v);
    else{if(!v.getAttribute('src'))v.src=v.getAttribute('data-src');putar(v);}
  });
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
  function gagal(){toast('Gagal salin. Buka "Lihat isi prompt", tahan teksnya, lalu pilih Salin','error');}
  function cadangan(){
    var ta=document.createElement('textarea');ta.value=teks;ta.style.cssText='position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);ta.focus();ta.select();
    try{if(document.execCommand('copy'))ok();else gagal();}catch(e){gagal();}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(teks).then(ok).catch(cadangan);else cadangan();
}
// gulir ke isian yang kosong (hanya dipanggil dari ketukan user)
function tunjuk(k){
  var b=$page('[data-bid="'+k+'"]');if(!b)return;
  var f=b.querySelector('textarea,input:not([hidden])')||b.querySelector('[data-set]');
  if(f){try{f.focus({preventScroll:true});}catch(e){}}
  var s=document.getElementById('app-shell')||document.scrollingElement;
  if(s)s.scrollTop+=b.getBoundingClientRect().top-Math.round(window.innerHeight*.2);
}
function tampilGalat(teks){
  var g=$page('.pb-tp-galat');if(!g)return;
  g.textContent=teks||'';g.hidden=!teks;
}
function tampilkanHasil(skrip,dariAI){
  S.hasil=susunKartu(skrip);
  S.sudah=dariAI?S.ai.sudah:[]; // tanda "tersalin" skrip AI diingat selama skripnya sama
  S.dariAI=!!dariAI;
  ke('hasil');
}
function buat(tombol){
  var sisa=daftarWajib().filter(kosong);
  if(sisa.length){
    sisa.forEach(function(k){var b=$page('[data-bid="'+k+'"]');if(b)b.classList.add('pb-tp-salah');});
    tunjuk(sisa[0]);return;
  }
  if(typeof _vbBuildFlowText!=='function'||typeof VB==='undefined'){toast('Mesin prompt belum siap, muat ulang halaman','error');return;}
  if(skripAI()&&!adaSkripAI()){buatSkripAI(tombol);return;}
  try{tampilkanHasil(skripAI()?S.ai.skrip:S,skripAI());}
  catch(e){toast('Gagal membuat prompt: '+(e&&e.message?e.message:'coba lagi'),'error');}
}

/* ───────── "Dibantu AI": skrip ditulis mesin yang sama dengan wizard, 1 produk = 1 jatah generate ───────── */
function mesinSkripSiap(){
  return typeof _vbCallBulkBatch==='function'&&typeof dlCheckBeforeCall==='function'&&typeof dlIncrement==='function'
    &&typeof _vbGuardGenerating==='function'&&typeof startGenLogoBtn==='function'&&typeof VAI!=='undefined';
}
async function buatSkripAI(tombol){
  if(SIBUK)return;
  if(!mesinSkripSiap()){toast('Mesin skrip belum siap, muat ulang halaman','error');return;}
  var antre='Tunggu proses sebelumnya selesai dulu ya';
  if(_vbGuardGenerating()){toast(antre,'error');return;}
  SIBUK=true;tampilGalat('');
  try{
    // punya skrip di Album Skripku: tanya dulu mau pakai yang mana, sama seperti wizard (false = Batal)
    if(typeof window.pbPilihSumberSkrip==='function'&&!(await window.pbPilihSumberSkrip([String(S.dur)])))return;
    if(_vbGuardGenerating()){toast(antre,'error');return;}
    var jatah=dlCheckBeforeCall(1);
    if(!jatah.ok){tampilGalat(jatah.message);toast(jatah.message,'error');return;}
    await mintaSkrip(tombol);
  }finally{
    SIBUK=false;segarIsian();
  }
}
async function mintaSkrip(tombol){
  var tanda=tandaAI(),target=S.target.trim(),hookLama=S.ai?[S.ai.skrip.hook]:[];
  var produk={nama:S.produk.trim(),keunggulan:S.keunggulan.trim(),topik:'',hookType:'',hookCustom:'',pitch:'',accent:'',
    fotoBase64:S.foto?S.foto.base64:'',fotoMime:S.foto?S.foto.mime:''};
  var layar=null,beres=false;
  VAI._isGenerating=true;VAI._lastGenTime=Date.now();
  try{
    if(typeof _vbAcquireWakeLock==='function')_vbAcquireWakeLock();
    layar=startGenLogoBtn(tombol,'Menulis skrip...');
    var arr=await isolasiAI(target,function(){
      if(typeof _vbStartUsageSession==='function')_vbStartUsageSession('Template '+T().nama+' — 1 produk',1);
      return _vbCallBulkBatch([produk],target,undefined,function(tungguMs,percobaan,status){
        var alasan=typeof _vbWaitReasonLabel==='function'?_vbWaitReasonLabel(status):'Menunggu server';
        updateGenLogoLabel(layar,status==='thinking'?'🤔 '+alasan+'...':'⏳ '+alasan+' (~'+Math.ceil(tungguMs/1000)+'dtk)...');
      },undefined,hookLama,false,1,true);
    });
    dlIncrement(Math.max(1,arr.length)); // jatah dipotong setelah skripnya benar-benar jadi
    beres=pakaiSkrip(arr[0],tanda);
    if(!beres)throw new Error('Skrip belum berhasil dibuat, coba lagi.');
  }catch(e){
    console.error('[template] gagal membuat skrip:',e);
    // hasil yang sudah terlanjur jadi sebelum error tetap dipakai (dan dihitung jatahnya), sama seperti wizard
    if(e&&Array.isArray(e.partialResults)&&e.partialResults.length){
      try{dlIncrement(e.partialResults.length);beres=pakaiSkrip(e.partialResults[0],tanda);}catch(x){console.warn('[template] hasil sebagian tidak terpakai:',x);}
    }
    if(!beres){
      var m='Gagal membuat skrip: '+((e&&(e.toastMsg||e.message))||'coba lagi');
      tampilGalat(m);toast(m,'error');
    }
  }finally{
    stopGenLogoBtn(tombol,layar,beres?'ok':'err');
    VAI._isGenerating=false;
    try{_vbReleaseWakeLock();}catch(x){}
  }
}
// true = skripnya terpakai (layar sudah diperbarui)
function pakaiSkrip(balasan,tanda){
  if(!balasan)return false;
  function rapi(t){return String(t||'').replace(/\s+/g,' ').trim();}
  var d16=S.dur===16,sk={hook:rapi(balasan.hook),story:d16?'':rapi(balasan.story),cta:rapi(balasan.cta)};
  if(sk.hook&&sk.cta&&(d16||sk.story)){
    S.ai={tanda:tanda,skrip:sk,sudah:[]};
    catatRiwayat();
    tampilkanHasil(sk,true);
    return true;
  }
  if(!(sk.hook||sk.story||sk.cta))return false;
  // baru sebagian: taruh di kolom "Isi sendiri" supaya bagian yang sudah jadi tidak terbuang
  S.hook=sk.hook;if(!d16)S.story=sk.story;S.cta=sk.cta;S.cara='manual';ke('form');
  toast('Skripnya belum lengkap. Yang sudah jadi kami taruh di kolom, tinggal dilengkapi.','error');
  return true;
}
// skrip dari AI dicatat ke Riwayat video (sama seperti wizard), jadi tidak hilang kalau aplikasi ditutup
function catatRiwayat(){
  try{
    if(typeof _pbAutoUpsertMany!=='function')return;
    var nama=S.produk.trim().slice(0,80),sk=S.ai.skrip;
    if(!S.idRiwayat||S.namaRiwayat!==nama.toLowerCase()){S.idRiwayat=_pbAutoNewId();S.namaRiwayat=nama.toLowerCase();}
    var items=[{nama:nama,cards:kolomSkrip().map(function(k){return {k:k.toUpperCase(),t:sk[k]};})}];
    _pbAutoUpsertMany(PB_AUTO_VIDEO_KEY,PB_AUTO_VIDEO_MAX,[{id:_pbAutoNewId(),sid:S.idRiwayat,sig:'',h:_pbAutoHash('sid\u0001'+S.idRiwayat),
      name:nama,ts:Date.now(),meta:T().nama+' · 1 produk · '+S.dur+' dtk',n:1,items:items,text:_pbAutoVideoText(items),vs:''}]);
    pbAutoRender();
  }catch(e){console.warn('[template] catat riwayat dilewati:',e);}
}

function pilih(g,v){
  if(g==='dur')S.dur=+v;
  else if(S.sendiri.hasOwnProperty(g)){S.sendiri[g]=v===SENDIRI;S[g]=S.sendiri[g]?S.teks[g].trim():v;}
  else if(g==='gender'||g==='age'||g==='pitch'||g==='accent'||g==='cara')S[g]=v;
  else return;
  tampilGalat('');
  segarIsian();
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
    var b=t.closest('button');if(!b||!pg.contains(b)||SIBUK)return;
    var aksi=b.getAttribute('data-aksi');
    if(b.classList.contains('pb-tp-kembali')){
      var cur=pg.getAttribute('data-view');
      if(cur==='hasil')ke('form');else if(cur==='form')ke('galeri');else window.pbTemplateTutup();
    }
    else if(b.hasAttribute('data-mode'))bukaMode(b.getAttribute('data-mode'));
    else if(aksi==='ke-wizard'){var n2=document.getElementById('ntab-video');if(n2)switchPage('video',n2);}
    else if(b.hasAttribute('data-pakai')){S=isianUntuk(b.getAttribute('data-pakai'));ke('form');}
    else if(b.hasAttribute('data-set'))pilih(b.getAttribute('data-set'),b.getAttribute('data-v'));
    else if(aksi==='buat')buat(b);
    else if(aksi==='lompat'){var k=daftarWajib().filter(kosong)[0];if(k)tunjuk(k);else buat($page('.pb-tp-buat'));}
    else if(aksi==='hapus-foto'){S.foto=null;segarIsian();}
    else if(aksi==='ubah')ke('form');
    else if(aksi==='edit-skrip'){
      var sk=S.ai.skrip;S.hook=sk.hook;if(S.dur!==16)S.story=sk.story;S.cta=sk.cta;S.cara='manual';
      ke('form');tunjuk('hook');
    }
    else if(aksi==='skrip-baru')buatSkripAI(b);
    else if(aksi==='salin-semua')salin(S.hasil.map(function(k,i){return (i+1)+'. '+k.label+'\n'+k.text;}).join('\n\n'),function(){
      S.hasil.forEach(function(k,i){S.sudah[i]=true;});segarHasil();
      b.textContent='Semua tersalin';setTimeout(function(){b.textContent='Salin semua';},1600);
    });
    else if(b.hasAttribute('data-salin')){var n=+b.getAttribute('data-salin');salin(S.hasil[n].text,function(){S.sudah[n]=true;segarHasil();});}
  });
  pg.addEventListener('keydown',function(e){
    /* Enter di kolom isian cuma menutup keyboard. Tanpa ini pintasan global (umum-alat-bantu.js) ikut mengklik "Buat prompt" dan jatah generate terpakai */
    if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='file'){e.preventDefault();e.stopPropagation();e.target.blur();return;}
    if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('pb-tp-vid')){e.preventDefault();bunyikan(e.target);}
  });
  pg.addEventListener('input',function(e){
    var el=e.target,f=el.getAttribute&&el.getAttribute('data-f');if(!f)return;
    if(S.sendiri.hasOwnProperty(f)){S.teks[f]=el.value;S[f]=el.value.trim();}
    else if(f==='produk'||f==='hook'||f==='story'||f==='cta'||f==='keunggulan')S[f]=el.value;
    segarIsian();
  });
  pg.addEventListener('change',function(e){
    var el=e.target;if(!el.getAttribute||el.getAttribute('data-file')!=='foto')return;
    var file=el.files&&el.files[0],isian=S;if(!file)return;
    el.value='';
    if(typeof _vbCompressImageFile!=='function'){toast('Foto belum bisa dibaca, muat ulang halaman','error');return;}
    _vbCompressImageFile(file).then(function(r){isian.foto=r;isian.fotoKe++;segarIsian();})
      .catch(function(err){toast(err&&err.message?err.message:'Gagal memuat foto','error');});
  });
}

/* ───────── buka / tutup halaman ───────── */
function gulirKe(y){var s=document.getElementById('app-shell')||document.scrollingElement;if(!s)return;var l=s.style.scrollBehavior;s.style.scrollBehavior='auto';s.scrollTop=y;s.style.scrollBehavior=l;}
function posisiGulir(){var s=document.getElementById('app-shell')||document.scrollingElement;return s?s.scrollTop:0;}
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
/* satu halaman, bisa ditempel di tab Panduan (galeri Template) atau tab Video (isian cepat) */
function lepas(){
  var pg=$page(),p=pg&&pg.closest('.page');if(!p||!p.classList.contains('pb-tp-on'))return false;
  bungkamSemuaVideo();
  p.classList.remove('pb-tp-on');p.removeAttribute('data-pb-tp');
  return true;
}
function tempel(di,view){
  var pg=halaman(),p=document.getElementById(di),wrap=p&&p.querySelector(':scope > .wrap');if(!pg||!wrap)return false;
  lepas();DI=di;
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
  window.addEventListener('load',function(){if(tadi!=='wizard')bukaRumah();});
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
    '#pb-tp-page .pb-tp-pintu button{flex:1;min-width:140px;min-height:44px;margin:0;padding:0 14px;border-radius:999px;border:1px solid rgba(var(--pulse-rgb),.4);background:var(--surface2);color:var(--accent-2);font:inherit;font-size:var(--fs-sm);letter-spacing:0;text-transform:none;cursor:pointer;}',
    '.pb-tp-kartu .btn.pb-tp-pakai.pb-tp-pakai-bawah{margin-top:auto;}',
    '.pb-tp-kelompok{margin-top:10px;font-size:var(--fs-md2);font-weight:600;}',
    '.page.pb-tp-on>.wrap>:not(#pb-tp-page){display:none!important;}',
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
    '.pb-tp-snd{position:absolute;left:8px;bottom:8px;display:flex;align-items:center;gap:5px;height:26px;white-space:nowrap;padding:0 9px 0 7px;font-size:var(--fs-2xs);color:#fff;background:rgba(0,0,0,.64);border-radius:999px;pointer-events:none;}',
    '.pb-tp-snd svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    '.pb-tp-vid[data-sound="1"] .pb-tp-snd{display:none;}',
    '#pb-tp-page img.pb-tp-sheet{object-fit:contain;background:#fff;}',
    '.pb-tp-minis{display:flex;gap:8px;}',
    '.pb-tp-minis figure{flex:1;min-width:0;max-width:62px;text-align:center;}',
    '.pb-tp-minis img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;border:1px solid var(--border-hi);}',
    '.pb-tp-minis figcaption{margin-top:4px;font-size:var(--fs-2xs);color:var(--muted);}',
    /* galeri */
    '.pb-tp-galeri{display:flex;flex-direction:column;gap:14px;}',
    '.pb-tp-kartu{display:grid;grid-template-columns:min(46%,220px) minmax(0,1fr);background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;overflow:hidden;}',
    /* video di galeri minimal 9:16, dan ikut memanjang kalau kolom keterangan lebih tinggi (tidak ada celah di bawahnya) */
    '.pb-tp-kartu>.pb-tp-vid{aspect-ratio:auto;align-self:stretch;}',
    '.pb-tp-kartu>.pb-tp-vid::before{content:"";display:block;padding-top:177.78%;}',
    '.pb-tp-kartu>.pb-tp-vid video{position:absolute;inset:0;}',
    '.pb-tp-kartu-isi{display:flex;flex-direction:column;min-width:0;padding:14px 12px 12px;}',
    '.pb-tp-nama{font-size:var(--fs-lg);font-weight:600;letter-spacing:-.3px;}',
    '.pb-tp-desk{margin-top:6px;font-size:var(--fs-sm);color:var(--muted);line-height:1.55;}',
    '.pb-tp-bahan{margin:auto 0 8px;padding-top:12px;font-size:var(--fs-sm);font-weight:500;}',
    '.pb-tp-kartu .btn.pb-tp-pakai{width:100%;min-height:46px;margin-top:12px;padding:10px 6px;font-weight:600;}',
    '.pb-tp-cat{grid-column:1/-1;padding:11px 14px;border-top:1px solid var(--border);font-size:var(--fs-2xs);color:var(--muted2);line-height:1.55;}',
    '.pb-tp-segera{text-align:center;font-size:var(--fs-sm);color:var(--muted2);}',
    /* Foto 1 + Foto 2 = Hasilnya */
    '.pb-tp-alur{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr) 16px minmax(0,1fr);column-gap:4px;padding:12px 12px 11px;background:var(--surface);border:1px solid var(--border-hi);border-radius:18px;}',
    '.pb-tp-alur figure{min-width:0;text-align:center;}',
    '.pb-tp-alur img,.pb-tp-alur .pb-tp-vid{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;}',
    '.pb-tp-alur figcaption{margin-top:7px;font-size:var(--fs-2xs);line-height:1.4;color:var(--muted);}',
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
    '.pb-tp-salah .pb-tp-err{display:block;}',
    '#pb-tp-page .pb-tp-salah .inp{border-color:var(--red);}',
    '.pb-tp-salah .pb-tp-pil{border-color:rgba(248,113,113,.6);}',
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
    '.pb-tp-aksi{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;}',
    '.pb-tp-aksi .btn{min-height:48px;margin:0;}',
    '.pb-tp-out .pb-tp-ucap.pb-tp-penuh{display:block;-webkit-line-clamp:unset;color:var(--text);}',
    '.pb-tp-info{margin-top:12px;line-height:1.6;}',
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
    '@media (prefers-reduced-motion:reduce){.page.pb-tp-on #pb-tp-page{animation:none;}.pb-tp-prog i{transition:none;}}'
  ].join('\n');
  document.head.appendChild(st);
}
css();
})();
