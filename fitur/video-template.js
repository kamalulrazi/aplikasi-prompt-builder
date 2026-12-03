/* ============================================================
   VIDEO · TEMPLATE (halaman baru, terpisah dari wizard Prompt Video)
   Pintu masuk: tab Panduan -> kartu "Template" (#pb-template-card di index.html)
   -> halaman #pb-tp-page (dibangun di sini).

   Alur: Galeri kartu video -> (ketuk "Pakai template ini") -> Satu halaman isian -> Hasil prompt.
   Saat ini baru satu template: RAW ASSET. Template lain nanti tinggal ditambah ke daftar TEMPLATES.

   Wizard Prompt Video yang lama TIDAK diubah dan tidak dipakai di sini. Yang dipakai ulang hanya
   mesin penyusun prompt, _vbBuildFlowText() (video-revisi-skrip.js), supaya hasilnya sama persis
   dengan Raw Asset di wizard. Pemanggilannya DIISOLASI: state wizard (VB dan peta per-kartu)
   diganti sementara dengan state bersih lalu dipulihkan, jadi progres wizard user tidak terganggu
   dan sisa pengaturan wizard tidak bocor ke prompt Template.

   Script Hook / Cerita / CTA di halaman ini ditulis sendiri oleh user (belum ada tombol "dibantu AI").
   Kolom isian sengaja TIDAK diberi atribut id (umum-draft-otomatis.js menyimpan field berdasarkan id).
   Semua kelas berawalan pb-tp-.
   ============================================================ */
(function(){
'use strict';

var VIDEO='media/vbkp-video.mp4',FOTO1='media/vbkp-foto1.jpg',FOTO2='media/vbkp-foto2.jpg';

/* ── daftar template (baru Raw Asset) ── */
var TEMPLATES=[
  {key:'raw',nama:'Raw Asset',video:VIDEO,
   desk:'Cara tercepat: tidak perlu bikin foto AI. Karakter dan produknya langsung diambil dari foto bahan.',
   bahan:'2 foto bahan: Karakter Sheet + Produk',
   catatan:'Kurang cocok untuk produk fashion dan aksesori kecil dengan detail rumit.'}
];

/* ── pilihan (nilainya sama dengan chip di wizard, jadi mesin prompt mengenalinya) ── */
var LOKASI=[['ruang tamu mewah','Ruang tamu mewah'],['kamar tidur estetik','Kamar tidur estetik'],['dapur minimalis modern','Dapur minimalis'],['taman outdoor rumah','Taman outdoor'],['cafe estetik','Cafe estetik']];
var LIGHTING=[['cahaya ruangan natural','Cahaya ruangan natural'],['golden hour sore hari','Golden hour'],['cahaya lampu hangat malam hari','Lampu hangat malam'],['cahaya jendela pagi hari','Cahaya jendela pagi']];
var GENDER=[['male','Laki-laki'],['female','Perempuan']];
var USIA=[['child, approximately 5-10 years old','Anak-anak'],['teenager, approximately 15-20 years old','Remaja'],['young adult, approximately 20-30 years old','Dewasa Muda'],['adult, approximately 30-45 years old','Dewasa'],['middle-aged adult, approximately 45-60 years old','Paruh Baya']];
var GAYA=[['ramah','Ramah'],['bercanda','Suka bercanda'],['gaul','Gaul'],['toxic','Toxic']];
var AKSEN=[['neutral standard accent','Netral'],['casual Jakarta accent','Jakarta'],['light Sundanese accent','Sunda'],['light Medan accent','Medan'],['light Malaysian accent','Malaysia']];
var DEFAULT_GAYA='ramah',DEFAULT_AKSEN='neutral standard accent';

var S=baru();
function baru(){return {tpl:'raw',produk:'',dur:24,gender:'',age:'',lokasi:'',lighting:'',pitch:DEFAULT_GAYA,accent:DEFAULT_AKSEN,hook:'',story:'',cta:''};}

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function toast(m,t){try{if(typeof showToast==='function')showToast(m,t||'info');}catch(e){}}
function $page(sel){var p=document.getElementById('pb-tp-page');return p?(sel?p.querySelector(sel):p):null;}

/* ───────── isolasi pemanggilan mesin prompt ───────── */
function isolasi(fn){
  var sVB=VB,sC=VB_CHAR_OVR,sH=VB_HOOK_OVERLAY,sT=VB_CARD_TAMPIL,sL=VB_CARD_LOKASI,sF=VB_PRODUCT_FOTOCOUNT;
  try{
    VB={age:S.age,ageLabel:'',gender:S.gender,genderLabel:'',pitch:S.pitch,pitchLabel:'',motion:'',
        accent:S.accent,accentLabel:'',accentStyle:'',accentStyleLabel:'',accentStyleFor:'',script:'',
        refMode:'kp',mode3Produk:S.produk,mode3Lokasi:S.lokasi,mode3LokasiLabel:'',
        mode3Lighting:S.lighting,mode3LightingLabel:'',bulkTargetAudience:'',
        produkFotoBase64:'',produkFotoMime:'',produkFotoExtra:[],hookType:'',hookTypeLabel:'',durasi:S.dur};
    VB_CHAR_OVR={};VB_HOOK_OVERLAY={};VB_CARD_TAMPIL={};VB_CARD_LOKASI={};VB_PRODUCT_FOTOCOUNT={};
    return fn();
  }finally{
    VB=sVB;VB_CHAR_OVR=sC;VB_HOOK_OVERLAY=sH;VB_CARD_TAMPIL=sT;VB_CARD_LOKASI=sL;VB_PRODUCT_FOTOCOUNT=sF;
  }
}
function susunKartu(){
  // 24 detik = Hook, Cerita, CTA (indeks 0,1,2). 16 detik = Hook dan CTA saja (Cerita tidak dipakai), sama seperti wizard.
  var daftar=S.dur===16?[['Hook',0,S.hook],['CTA',2,S.cta]]:[['Hook',0,S.hook],['Cerita',1,S.story],['CTA',2,S.cta]];
  return isolasi(function(){
    return daftar.map(function(d){
      return {label:d[0],text:_vbBuildFlowText(d[2].trim(),S.produk.trim(),'','',1,d[1])};
    });
  });
}

/* ───────── tampilan ───────── */
function chips(grup,daftar,nilai){
  return '<div class="chips">'+daftar.map(function(o){
    return '<div class="chip pb-tp-chip'+(nilai===o[0]?' sel':'')+'" role="button" tabindex="0" data-set="'+grup+'" data-v="'+esc(o[0])+'">'+esc(o[1])+'</div>';
  }).join('')+'</div>';
}
function adaDi(daftar,nilai){return daftar.some(function(o){return o[0]===nilai;});}
function bagian(judul,wajib,isi,ket){
  return '<div class="pb-tp-bag"><div class="inplabel">'+esc(judul)+(wajib?' <span class="pb-tp-wajib">wajib</span>':'')+'</div>'+(ket?'<div class="pb-tp-ket">'+esc(ket)+'</div>':'')+isi+'</div>';
}
function kolomScript(kunci,judul,ph){
  return '<div class="pb-tp-bag"><div class="inplabel">'+esc(judul)+' <span class="pb-tp-wajib">wajib</span></div>'
    +'<textarea class="inp pb-tp-ta" rows="3" data-f="'+kunci+'" placeholder="'+esc(ph)+'">'+esc(S[kunci])+'</textarea></div>';
}
function tampilGaleri(){
  return '<div class="pb-tp-galeri">'+TEMPLATES.map(function(t){
    return '<div class="pb-tp-kartu">'
      +'<div class="pb-tp-vid" data-sound="0"><video muted loop playsinline preload="none" data-src="'+esc(t.video)+'"></video>'
      +'<span class="pb-tp-snd" aria-hidden="true">Ketuk untuk bunyi</span></div>'
      +'<div class="pb-tp-kartu-isi"><div class="pb-tp-nama">'+esc(t.nama)+'</div>'
      +'<div class="pb-tp-desk">'+esc(t.desk)+'</div>'
      +'<div class="pb-tp-bahan"><b>Bahan:</b> '+esc(t.bahan)+'</div>'
      +'<div class="pb-tp-cat">'+esc(t.catatan)+'</div>'
      +'<button type="button" class="btn pb-tp-pakai" data-pakai="'+t.key+'">Pakai template ini</button></div></div>';
  }).join('')+'<div class="pb-tp-segera">Template lain menyusul.</div></div>';
}
function tampilForm(){
  var lokCustom=!!S.lokasi&&!adaDi(LOKASI,S.lokasi),litCustom=!!S.lighting&&!adaDi(LIGHTING,S.lighting);
  var h='<div class="pb-tp-head"><div class="pb-tp-vid pb-tp-vid-kecil" data-sound="0"><video muted loop playsinline preload="none" data-src="'+VIDEO+'"></video></div>'
    +'<div><div class="pb-tp-nama">Raw Asset</div><div class="pb-tp-bahan"><b>Siapkan 2 foto:</b> Foto 1 Karakter Sheet, Foto 2 Produk</div>'
    +'<div class="pb-tp-minis"><img src="'+FOTO1+'" alt="Foto 1 Karakter Sheet" loading="lazy"><img src="'+FOTO2+'" alt="Foto 2 Produk" loading="lazy"></div></div></div>';
  h+=bagian('Nama produk',true,'<input class="inp pb-tp-in" data-f="produk" maxlength="80" placeholder="Contoh: Daster batik adem" value="'+esc(S.produk)+'">');
  h+=bagian('Durasi',true,'<div class="chips">'
      +[16,24].map(function(d){return '<div class="chip pb-tp-chip'+(S.dur===d?' sel':'')+'" role="button" tabindex="0" data-set="dur" data-v="'+d+'">'+d+' detik</div>';}).join('')+'</div>',
      S.dur===16?'Hook dan CTA':'Hook, Cerita, dan CTA');
  h+=bagian('Jenis kelamin karakter',true,chips('gender',GENDER,S.gender));
  h+=bagian('Usia karakter',true,chips('age',USIA,S.age));
  h+=bagian('Lokasi',true,chips('lokasi',LOKASI,S.lokasi)+'<input class="inp pb-tp-in pb-tp-sendiri" data-f="lokasi" maxlength="120" placeholder="Atau isi sendiri, contoh: balkon apartemen sore hari" value="'+esc(lokCustom?S.lokasi:'')+'">');
  h+=bagian('Lighting',true,chips('lighting',LIGHTING,S.lighting)+'<input class="inp pb-tp-in pb-tp-sendiri" data-f="lighting" maxlength="120" placeholder="Atau isi sendiri, contoh: cahaya redup dari lampu meja" value="'+esc(litCustom?S.lighting:'')+'">');
  h+=kolomScript('hook','Script Hook','Kalimat pembuka yang bikin orang berhenti scroll');
  if(S.dur!==16)h+=kolomScript('story','Script Cerita','Isi cerita / manfaat produknya');
  h+=kolomScript('cta','Script CTA','Ajakan akhir, misalnya klik keranjang kuning');
  h+='<details class="pb-tp-lanjut"><summary>Atur lebih detail <small>(sudah ada nilai bawaan)</small></summary>'
    +bagian('Gaya bicara',false,chips('pitch',GAYA,S.pitch))
    +bagian('Aksen',false,chips('accent',AKSEN,S.accent))+'</details>';
  h+='<button type="button" class="btn pb-tp-buat" data-aksi="buat">Buat Prompt</button>';
  return h;
}
function tampilHasil(kartu){
  var h='<div class="pb-tp-petunjuk">Di Google Flow, unggah <b>Foto 1 (Karakter Sheet)</b> lalu <b>Foto 2 (Produk)</b>, kemudian tempel prompt di bawah satu per satu sesuai urutan.</div>';
  h+=kartu.map(function(k,i){
    return '<div class="out-card pb-tp-out"><div class="out-head"><div class="out-label">'+esc((i+1)+'. '+k.label)+'</div>'
      +'<button type="button" class="copy-btn" data-salin="'+i+'">Salin</button></div>'
      +'<div class="out-body"><pre class="pb-tp-pre" data-i="'+i+'"></pre></div></div>';
  }).join('');
  h+='<button type="button" class="btn pb-tp-semua" data-aksi="salin-semua">Salin semua</button>'
    +'<button type="button" class="reset-btn" data-aksi="ubah">Ubah isian</button>';
  return h;
}

var HASIL=[];
function gambar(){
  var pg=$page();if(!pg)return;
  var v=pg.getAttribute('data-view')||'galeri';
  var isi=pg.querySelector('.pb-tp-isi');if(!isi)return;
  var judul=pg.querySelector('.pb-tp-judul'),desk=pg.querySelector('.pb-tp-desk-atas');
  if(v==='galeri'){judul.textContent='Template Video';desk.textContent='Pilih gaya video yang kamu suka lewat contoh videonya. Kalau cocok, kamu cukup isi yang diperlukan saja.';isi.innerHTML=tampilGaleri();}
  else if(v==='form'){judul.textContent='Raw Asset';desk.textContent='Isi semuanya di satu halaman, lalu tekan Buat Prompt.';isi.innerHTML=tampilForm();}
  else{judul.textContent='Prompt Raw Asset';desk.textContent='Salin tiap prompt dan pakai berurutan.';isi.innerHTML=tampilHasil(HASIL);
    isi.querySelectorAll('.pb-tp-pre').forEach(function(p){p.textContent=HASIL[+p.getAttribute('data-i')].text;});}
  siapVideo();
}
function ke(v){var pg=$page();if(!pg)return;pg.setAttribute('data-view',v);gambar();gulirKe(0);}

/* ── video: baru dimuat & diputar saat terlihat; berhenti saat tidak terlihat (hemat baterai & data) ── */
var io=null;
function siapVideo(){
  var pg=$page();if(!pg)return;
  if(!io&&'IntersectionObserver' in window){
    io=new IntersectionObserver(function(es){es.forEach(function(e){
      var v=e.target;
      if(e.isIntersecting){
        if(!v.getAttribute('src')&&v.getAttribute('data-src'))v.src=v.getAttribute('data-src');
        var p=v.play();if(p&&p.catch)p.catch(function(){});
      }else{try{v.pause();}catch(x){}}
    });},{threshold:.25});
  }
  pg.querySelectorAll('video').forEach(function(v){
    if(io)io.observe(v);
    else{if(!v.getAttribute('src'))v.src=v.getAttribute('data-src');var p=v.play();if(p&&p.catch)p.catch(function(){});}
  });
}
function bungkamSemuaVideo(){var pg=$page();if(!pg)return;pg.querySelectorAll('video').forEach(function(v){try{v.pause();}catch(e){}});}

/* ───────── aksi ───────── */
function salin(teks,btn){
  function ok(){if(btn){var l=btn.textContent;btn.textContent='Tersalin!';setTimeout(function(){btn.textContent=l;},1600);}}
  function cadangan(){
    var ta=document.createElement('textarea');ta.value=teks;ta.style.cssText='position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);ta.focus();ta.select();
    try{if(document.execCommand('copy'))ok();else toast('Gagal salin, coba tahan teksnya lalu Copy','error');}catch(e){toast('Gagal salin, coba tahan teksnya lalu Copy','error');}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(teks).then(ok).catch(cadangan);else cadangan();
}
function cekIsian(){
  if(!S.produk.trim())return 'Isi nama produknya dulu ya';
  if(!S.gender)return 'Pilih jenis kelamin karakter';
  if(!S.age.trim())return 'Pilih usia karakter';
  if(!S.lokasi.trim())return 'Pilih atau isi lokasinya';
  if(!S.lighting.trim())return 'Pilih atau isi lighting-nya';
  if(!S.hook.trim())return 'Script Hook belum diisi';
  if(S.dur!==16&&!S.story.trim())return 'Script Cerita belum diisi';
  if(!S.cta.trim())return 'Script CTA belum diisi';
  return '';
}
function buat(){
  var err=cekIsian();if(err){toast(err,'error');return;}
  if(typeof _vbBuildFlowText!=='function'||typeof VB==='undefined'){toast('Mesin prompt belum siap, muat ulang halaman','error');return;}
  try{HASIL=susunKartu();}catch(e){toast('Gagal membuat prompt: '+(e&&e.message?e.message:'coba lagi'),'error');return;}
  ke('hasil');
}
function setPilihan(grup,v){
  if(grup==='dur'){S.dur=+v;return true;}
  var peta={gender:'gender',age:'age',lokasi:'lokasi',lighting:'lighting',pitch:'pitch',accent:'accent'};
  if(!peta[grup])return false;S[peta[grup]]=v;return true;
}
function pasangEvent(pg){
  pg.addEventListener('click',function(e){
    var t=e.target;
    var vid=t.closest('.pb-tp-vid');
    if(vid){var v=vid.querySelector('video');if(v){v.muted=!v.muted;vid.setAttribute('data-sound',v.muted?'0':'1');}return;}
    var b=t.closest('button,.pb-tp-chip');if(!b||!pg.contains(b))return;
    if(b.classList.contains('pb-tp-kembali')){
      var cur=pg.getAttribute('data-view');
      if(cur==='hasil')ke('form');else if(cur==='form')ke('galeri');else window.pbTemplateTutup();
    }
    else if(b.hasAttribute('data-pakai'))ke('form');
    else if(b.classList.contains('pb-tp-chip')){
      var g=b.getAttribute('data-set'),val=b.getAttribute('data-v');
      if(setPilihan(g,val)){
        keepScroll(function(){gambar();});
      }
    }
    else if(b.getAttribute('data-aksi')==='buat')buat();
    else if(b.getAttribute('data-aksi')==='ubah')ke('form');
    else if(b.getAttribute('data-aksi')==='salin-semua')salin(HASIL.map(function(k,i){return (i+1)+'. '+k.label+'\n'+k.text;}).join('\n\n'),b);
    else if(b.hasAttribute('data-salin'))salin(HASIL[+b.getAttribute('data-salin')].text,b);
  });
  pg.addEventListener('keydown',function(e){
    if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('pb-tp-chip')){e.preventDefault();e.target.click();}
  });
  pg.addEventListener('input',function(e){
    var el=e.target,f=el.getAttribute&&el.getAttribute('data-f');if(!f)return;
    if(f==='produk'||f==='hook'||f==='story'||f==='cta'){S[f]=el.value;return;}
    if(f==='lokasi'||f==='lighting'){
      S[f]=el.value.trim();
      // mengetik sendiri menggantikan pilihan chip: lepas tanda terpilih tanpa menggambar ulang (supaya kursor tidak lompat)
      el.closest('.pb-tp-bag').querySelectorAll('.pb-tp-chip').forEach(function(c){c.classList.remove('sel');});
    }
  });
}
// menggambar ulang form saat pilih chip akan melompatkan posisi layar; simpan & pulihkan posisinya
function keepScroll(fn){
  var y=posisiGulir(),d=$page('.pb-tp-lanjut'),buka=!!(d&&d.open);
  fn();
  var d2=$page('.pb-tp-lanjut');if(d2&&buka)d2.open=true; // "Atur lebih detail" tidak menutup sendiri saat memilih chip
  gulirKe(y);
}

/* ───────── buka / tutup halaman ───────── */
function gulirKe(y){var s=document.getElementById('app-shell')||document.scrollingElement;if(!s)return;var l=s.style.scrollBehavior;s.style.scrollBehavior='auto';s.scrollTop=y;s.style.scrollBehavior=l;}
function posisiGulir(){var s=document.getElementById('app-shell')||document.scrollingElement;return s?s.scrollTop:0;}
var _posisi=0;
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
window.pbTemplateBuka=function(){
  var p=document.getElementById('panduan'),pg=halaman();if(!p||!pg)return;
  _posisi=posisiGulir();
  pg.setAttribute('data-view','galeri');
  p.classList.add('pb-tp-on');
  gambar();gulirKe(0);
};
window.pbTemplateTutup=function(){
  var p=document.getElementById('panduan');if(!p||!p.classList.contains('pb-tp-on'))return;
  bungkamSemuaVideo();
  p.classList.remove('pb-tp-on');
  gulirKe(_posisi);
};

/* ───────── gaya (ditanam di sini supaya app.css tidak diubah) ───────── */
function css(){
  if(document.getElementById('pb-tp-css'))return;
  var st=document.createElement('style');st.id='pb-tp-css';
  st.textContent=[
    '.pb-tp-entry{display:flex;align-items:center;gap:13px;width:100%;margin:0 0 18px;padding:16px 14px 16px 16px;text-align:left;font:inherit;color:var(--text);cursor:pointer;background:var(--surface2);border:1px solid rgba(var(--pulse-rgb),.34);border-radius:var(--radius);-webkit-tap-highlight-color:transparent;}',
    '.pb-tp-entry:active{transform:scale(.985);}',
    '.pb-tp-entry-ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:20px;background:var(--accent-dim-bg);color:var(--accent-2);border:1px solid rgba(var(--pulse-rgb),.35);}',
    '.pb-tp-entry-tx{flex:1;min-width:0;display:block;}',
    '.pb-tp-entry-tx b{display:block;font-size:var(--fs-md2);font-weight:600;letter-spacing:-.2px;}',
    '.pb-tp-entry-tx small{display:block;margin-top:4px;font-size:var(--fs-sm);color:var(--muted);line-height:1.6;}',
    '.pb-tp-entry-go{flex:none;width:18px;height:18px;fill:none;stroke:var(--accent);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    '#pb-tp-page{display:none;}',
    '#panduan.pb-tp-on>.wrap>:not(#pb-tp-page){display:none!important;}',
    '#panduan.pb-tp-on #pb-tp-page{display:block;animation:pageIn .22s cubic-bezier(.22,1,.36,1) backwards;}',
    '.pb-tp-kembali{display:inline-flex;align-items:center;gap:4px;min-height:40px;margin:0 0 14px;padding:0 16px 0 10px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font:inherit;font-size:var(--fs-sm);cursor:pointer;}',
    '.pb-tp-kembali svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    '.pb-tp-judul{font-size:var(--fs-xl);margin-bottom:6px;}',
    '.pb-tp-desk-atas{margin-bottom:16px;}',
    '.pb-tp-galeri{display:flex;flex-direction:column;gap:14px;}',
    '.pb-tp-kartu{background:var(--surface2);border:1px solid var(--border-hi);border-radius:var(--radius);overflow:hidden;}',
    '.pb-tp-vid{position:relative;background:#000;cursor:pointer;aspect-ratio:9/16;max-height:62vh;width:100%;}',
    '.pb-tp-vid video{display:block;width:100%;height:100%;object-fit:cover;}',
    '.pb-tp-snd{position:absolute;left:10px;bottom:10px;padding:4px 10px;font-size:var(--fs-2xs);color:#fff;background:rgba(0,0,0,.55);border-radius:999px;pointer-events:none;}',
    '.pb-tp-vid[data-sound="1"] .pb-tp-snd{display:none;}',
    '.pb-tp-kartu-isi{padding:14px 16px 16px;}',
    '.pb-tp-nama{font-size:var(--fs-md2);font-weight:600;letter-spacing:-.2px;}',
    '.pb-tp-desk{margin-top:6px;font-size:var(--fs-sm);color:var(--muted);line-height:1.6;}',
    '.pb-tp-bahan{margin-top:8px;font-size:var(--fs-sm);color:var(--text);line-height:1.5;}',
    '.pb-tp-cat{margin-top:6px;font-size:var(--fs-2xs);color:var(--muted2);line-height:1.55;}',
    '.pb-tp-pakai{margin-top:14px;width:100%;}',
    '.pb-tp-segera{text-align:center;font-size:var(--fs-sm);color:var(--muted);padding:6px 0;}',
    '.pb-tp-head{display:flex;gap:12px;align-items:flex-start;margin-bottom:6px;}',
    '.pb-tp-vid-kecil{flex:none;width:92px;aspect-ratio:9/16;max-height:none;border-radius:12px;overflow:hidden;}',
    '.pb-tp-minis{display:flex;gap:8px;margin-top:8px;}',
    '.pb-tp-minis img{width:52px;height:52px;object-fit:cover;border-radius:10px;border:1px solid var(--border-hi);}',
    '.pb-tp-bag{margin-top:18px;}',
    '.pb-tp-bag .inplabel{margin-bottom:8px;}',
    '.pb-tp-wajib{font-size:var(--fs-2xs);color:var(--red);font-weight:500;margin-left:4px;}',
    '.pb-tp-ket{margin:-2px 0 8px;font-size:var(--fs-2xs);color:var(--muted);}',
    '.pb-tp-sendiri{margin-top:10px;}',
    '.pb-tp-ta{width:100%;resize:vertical;min-height:84px;line-height:1.55;}',
    '.pb-tp-lanjut{margin-top:20px;border:1px solid var(--border-hi);border-radius:var(--radius-sm);padding:12px 14px;background:var(--surface2);}',
    '.pb-tp-lanjut summary{cursor:pointer;font-size:var(--fs-sm);font-weight:500;}',
    '.pb-tp-lanjut summary small{color:var(--muted);font-weight:400;}',
    '.pb-tp-buat{margin-top:22px;width:100%;}',
    '.pb-tp-petunjuk{padding:12px 14px;margin-bottom:14px;font-size:var(--fs-sm);color:var(--muted);line-height:1.6;background:var(--surface2);border:1px dashed var(--border-hi);border-radius:var(--radius-sm);}',
    '.pb-tp-petunjuk b{color:var(--text);font-weight:600;}',
    '.pb-tp-out{margin-bottom:12px;}',
    '.pb-tp-out .out-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
    '.pb-tp-semua{margin-top:6px;width:100%;}'
  ].join('\n');
  document.head.appendChild(st);
}
css();
})();
