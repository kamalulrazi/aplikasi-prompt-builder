// fitur/generate-layar-tunggu.js — Layar tunggu saat tombol Generate ditekan: animasi, kotak skrip real-time, pengaman generate.
// Bagian dari js/10-main-app.js lama (baris 6111–6951). Isi tidak diubah.
function _vbGuardGenerating(){
  if(!VAI._isGenerating)return false;
  if(VAI._lastGenTime && (Date.now()-VAI._lastGenTime)>_VB_GEN_STALE_MS){
    console.warn('[_vbGuardGenerating] proses generate sebelumnya macet >'+(_VB_GEN_STALE_MS/1000)+'dtk tanpa selesai — auto-reset flag _isGenerating.');
    VAI._isGenerating=false;
    try{_vbReleaseWakeLock();}catch(e){}
    return false;
  }
  return true;
}
// DETAK PROGRES (v11.67, 9 Okt 2026): _vbGuardGenerating() menganggap proses 'macet' kalau sudah lewat
// _VB_GEN_STALE_MS sejak VAI._lastGenTime. Dulu _lastGenTime hanya disegarkan per batch (lihat _vbRunBulkGenerate), jadi
// SATU panggilan panjang — mis. rantai fallback 3 model yang masing-masing mendekati batas mutlak per percobaan — bisa
// melewati 8 menit padahal prosesnya masih hidup dan datanya masih mengalir. Guard lalu me-reset _isGenerating, user bisa
// menekan Generate lagi, dan dua request jalan bersamaan (biaya token dobel). Fungsi ini dipanggil
// _vbStreamClaudeJSONWithRetryModel di awal tiap percobaan dan tiap chunk masuk, jadi guard benar-benar mengukur waktu
// TANPA PROGRES (proses mati/beku di background), bukan total lamanya generate.
function _vbHeartbeat(){try{if(VAI&&VAI._isGenerating)VAI._lastGenTime=Date.now();}catch(e){}}
// BATAS MUTLAK PER PERCOBAAN STREAM (v11.67, 9 Okt 2026): dulu tetap 180 dtk, jadi stream yang sehat tapi lambat (Sonnet +
// batch banyak produk, jaringan HP lemah) ikut diputus walau datanya terus mengalir — tokennya tetap ditagih, lalu generate
// diulang dari nol atau pindah model. Sekarang minimal 180 dtk dan naik untuk output besar: 25 ms per token max_tokens
// (~40 token/dtk, laju yang masih wajar), maksimal 6 menit. Stream yang MACET (tanpa data) tetap dipotong idle-timeout
// 45/60 dtk, jadi batas ini hanya jaring pengaman untuk aliran yang terus jalan tapi tak pernah selesai (mis. cuma ping).
function _vbHardCapMs(maxTok){var t=Number(maxTok)||0;return Math.min(360000,Math.max(180000,t*25));}
// FIX (Sept 2026, 1 Okt 2026, lalu 1 Jan 2027 — "skrip dibantu AI bisa lewat WiFi rumah tapi gagal lewat hotspot data
// seluler"): penyedia AI menolak panggilan berdasarkan LOKASI server perantara, bukan karena kuota, login, atau isi
// permintaan. Worker proxy jalan di data center Cloudflare tempat jaringan user masuk. Kalau jalur internet user (mis.
// data seluler di Indonesia) masuk lewat Hong Kong (HKG), panggilan keluar dari Worker terbaca berasal dari Hong Kong
// dan ditolak:
//   Claude : 403 "Request not allowed"
//   Gemini : 400 "User location is not supported for the API use."   (model utama user biasa)
//   Groq   : 403 "Access denied. Please check your network settings."
//   format OpenAI umumnya: 403 unsupported_country_region_territory
// PERBAIKAN PERMANENNYA DI WORKER (bukan di file ini): Placement region aws:us-east-1. Dicek 1 Jan 2027: setelan itu
// SUDAH AKTIF di Worker "promptbuilder", dan log 7 hari terakhir tidak berisi satu pun penolakan wilayah. Jadi kalau ada
// keluhan "gagal lewat data seluler" lagi, jangan langsung menyalahkan wilayah: tekan "Tes koneksi AI" (pbTesKoneksiAi)
// dan buka alamat Worker di jaringan itu. Kode di bawah adalah pengaman kalau setelan itu suatu saat hilang.
// Rute yang sama biasanya kena data center yang sama, jadi cukup dicoba ulang 1x.
var _VB_REGION_MAX_RETRY=1;
var _VB_REGION_SINGKAT='Server AI menolak lokasi jaringan ini (bukan soal kuota). Ganti jaringan (WiFi ↔ data seluler), lalu coba lagi.';
function _vbIsRegionBlock(status,rawText){
  var t=String(rawText||'');
  if(!(status>=400)||/quota_exceeded|login_required|invalid_token|model_not_allowed/i.test(t))return false;
  if(/user location is not supported|unsupported_country_region_territory/i.test(t))return true;
  return status===403&&/request not allowed|check your network settings/i.test(t);
}
// Pesan lengkap untuk user. aksi = yang dilakukan sesudah ganti jaringan (mis. 'tekan Lanjutkan').
async function _vbRegionBlockMsg(aksi){
  var colo=await _pbCfColo(4000);
  var m='Server AI menolak permintaan dari lokasi jaringan ini. Ini bukan karena kuota, foto, atau HP kamu.';
  if(colo==='HKG')m+=' Jaringan yang sedang dipakai masuk lewat server di Hong Kong, wilayah yang tidak dilayani penyedia AI.';
  else if(colo)m+=' (Kode lokasi server: '+colo+'.)';
  m+=' Ganti jaringan (WiFi ↔ data seluler) atau nyalakan-matikan mode pesawat, lalu '+(aksi||'coba lagi')+'.';
  if(pbIsAdmin())m+=' (Admin: cek Placement Worker "promptbuilder" masih aws:us-east-1.)';
  return m;
}
function vaiDoneCard(id,ansId,text){var c=document.getElementById(id);if(c)c.classList.add('done');var a=document.getElementById(ansId);if(a)a.innerHTML='<svg class="icon"><use href="#ic-check"></use></svg> '+esc(text);}

// ── LOADER CINCIN (SVG) — pengganti loader karakter stick figure ──
// Mengekspor window.PBScene dengan API yang sama seperti engine lama, jadi seluruh alur di bawah (cek kata, revisi, ganti model,
// tutup berhasil/gagal, kotak skrip real-time) TIDAK berubah. Adegan: loop (menulis), chk (cek kata), rev (revisi), retry (ganti model), ok, err.
// Engine ini hanya mengirim waktu kejadian: onRow / onCount / onVerdict (cek kata) dan onFix (revisi) ke kotak skrip.
// Warna cincin dibaca dari token tema (--accent, --accent-2, --accent-glow, --red), jadi otomatis ikut Gratis / Standar / Premium.
(function(){
var RING='<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="52"/><circle class="ar a2" cx="60" cy="60" r="52" pathLength="100"/><circle class="ar a1" cx="60" cy="60" r="52" pathLength="100"/><circle class="dt" cx="60" cy="60" r="2.4"/></svg>'
 +'<svg class="mk" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="34" pathLength="1"/><path class="ck" d="M22 37l10 10 18-21" pathLength="1"/><path class="xx" d="M26 26l20 20M46 26L26 46" pathLength="1"/></svg>';
var CSS=[
'.pb-gs-in{display:flex;flex-direction:column;align-items:center;width:min(88vw,330px)}',
'.pb-gs .gen-scene{order:1;width:136px;height:136px;margin:0 auto;animation:none;-webkit-mask-image:none;mask-image:none}',
'.pb-gs .gen-logo-label{order:2;margin-top:10px}',
'.pb-gs .pbh{order:3;position:relative;left:auto;top:auto;width:100%;min-height:236px;margin-top:14px;padding:0;background:none;border:0;box-shadow:none;transform:translateY(6px)}',
'.pb-gs .pbh.on{transform:none}',
'.pb-gs .pbh-h{font-size:11px;margin:0 0 4px}',
'.pb-gs .pbh-rows{max-height:216px}',
'.pb-gs .pbh-r{padding:7px 0 8px;max-height:72px;border-top-color:rgba(255,255,255,.07)}',
'.pb-gs .pbh-r.out,.pb-gs .pbh-r.hid{max-height:0;opacity:0;padding-top:0;padding-bottom:0;border-top-color:transparent}',
'.pb-gs .pbh-r .t{font-size:12.5px;gap:7px}',
'.pb-gs .pbh-r .bd{font-size:10px;padding:1px 7px}',
'.pb-gs .pbh-r .c{font-size:12px}',
'.pb-gs .pbh-r p{font-size:11.5px;height:16px;margin-top:3px}',
'.pb-gs .pbh-r u{width:9px}',
'.pb-gs .pbh-r .bar{margin-top:5px}',
'.pb-gs .pbh-more{font-size:11px;padding:3px 0}',
'.gr{position:relative;width:136px;height:136px}',
'.gr svg.ring{width:100%;height:100%;overflow:visible;transition:opacity .45s}',
'.gr .tr{fill:none;stroke:rgba(255,255,255,.08);stroke-width:1.5}',
'.gr .ar{fill:none;stroke:var(--accent);stroke-linecap:round;transform-origin:60px 60px;transition:stroke-dasharray .8s}',
'.gr .a1{stroke-width:2;stroke-dasharray:26 74;animation:pbgrSp 2.4s cubic-bezier(.5,.12,.5,.88) infinite;filter:drop-shadow(0 0 5px var(--accent-glow))}',
'.gr .a2{stroke-width:1;opacity:.4;stroke-dasharray:10 90;animation:pbgrSp 3.6s linear infinite reverse}',
'.gr .dt{fill:var(--accent-2);transform-origin:60px 60px;animation:pbgrPu 2.4s ease-in-out infinite}',
'.gr[data-s=chk] .a1{animation-duration:3.4s}',
'.gr[data-s=rev] .a1{stroke-dasharray:38 62}',
'.gr[data-s=retry] .a1{animation-duration:1.1s}',
'.gr[data-s=ok] svg.ring,.gr[data-s=err] svg.ring{opacity:0}',
'.gr .mk{position:absolute;left:50%;top:50%;width:72px;height:72px;margin:-36px 0 0 -36px;fill:none;stroke:var(--accent);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}',
'.gr .mk *{stroke-dasharray:1;stroke-dashoffset:1}',
'.gr .mk .ck,.gr .mk .xx{stroke-width:2.2}',
'.gr:is([data-s=ok],[data-s=err]) .mk *{transition:stroke-dashoffset .8s cubic-bezier(.16,1,.3,1)}',
'.gr .mk .ck,.gr .mk .xx{transition-delay:.35s!important}',
'.gr[data-s=ok] :is(.mk circle,.mk .ck){stroke-dashoffset:0}',
'.gr[data-s=err] .mk{stroke:var(--red)}',
'.gr[data-s=err] :is(.mk circle,.mk .xx){stroke-dashoffset:0}',
'@keyframes pbgrSp{to{transform:rotate(360deg)}}',
'@keyframes pbgrPu{50%{transform:scale(1.7);opacity:.5}}',
'@media (prefers-reduced-motion:reduce){.gr .a1,.gr .a2,.gr .dt{animation:none}}'
].join('\n');
if(!document.getElementById('pb-gr-css')){var _s=document.createElement('style');_s.id='pb-gr-css';_s.textContent=CSS;document.head.appendChild(_s)}
function cl(v,a,b){return v<a?a:v>b?b:v}
function Ring(cv){
 var me=this,st='loop',sT=0,ts=1,hold=0,raf=0,last=0,ck=null,rv=null,
  red=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),
  w=document.createElement('div');
 w.className='gr';w.dataset.s='loop';w.innerHTML=RING;
 cv.parentNode.replaceChild(w,cv);
 // cek kata: tiap skrip = jeda G → hitung kata (n × wd detik) → jeda verdict V
 function mkCk(o){var wd=o.wd||.1,G=o.G||.45,V=o.V||.75,t=0,it=(o.items||[]).map(function(m){
   var n=Math.max(1,m.n),T=Math.max(.3,n*wd),r={n:n,ok:!!m.ok,s0:t,t0:t+G,T:T,r:0,c:0,v:0};t+=G+T+V;return r});
  return{it:it,tot:t,done:0}}
 function uChk(){var i,m,c;
  for(i=0;i<ck.it.length;i++){m=ck.it[i];
   if(sT>=m.s0&&!m.r){m.r=1;if(me.onRow)me.onRow(i)}
   if(sT>=m.t0&&!m.v){c=Math.min(m.n,Math.floor((sT-m.t0)/m.T*m.n)+1);
    if(c>m.c){m.c=c;if(me.onCount)me.onCount(i,c,m.n)}
    if(sT>=m.t0+m.T){if(m.c<m.n&&me.onCount)me.onCount(i,m.n,m.n);m.v=1;if(me.onVerdict)me.onVerdict(i,m.ok)}}}
  if(sT>=ck.tot&&!ck.done){ck.done=1;if(me.onEnd)me.onEnd('chk')}}
 // revisi: tiap teks ditulis ulang berurutan; onFix(baris, 0..1) mengisi kotak skrip, onFix(baris,1) = selesai
 function mkRv(o){var H=hold?.5:.25,t=H,it=(o.items||[]).map(function(m){
   var Wd=cl((m.k||1)*.22,.8,1.8),r={j:m.j,s:t,Wd:Wd,f:-1,d:0};t+=Wd+.45;return r});
  return{it:it,H:H,tot:t+.4}}
 function uRev(){rv.it.forEach(function(m){
  if(m.d||sT<m.s)return;var f=cl((sT-m.s)/m.Wd,0,1);
  if(f>=1){m.d=1;if(me.onFix)me.onFix(m.j,1)}else if(f!==m.f){m.f=f;if(me.onFix)me.onFix(m.j,f)}})}
 function frame(t){raf=requestAnimationFrame(frame);
  var dt=last?Math.min(.05,(t-last)/1000):0;last=t;sT+=dt*ts*(red?20:1);
  if(st==='chk'&&ck)uChk();else if(st==='rev'&&rv&&!hold)uRev()}
 this.set=function(s,o){o=o||{};st=s;sT=0;hold=o.hold?1:0;w.dataset.s=s;if(o.ts>0)ts=o.ts;
  if(s==='chk')ck=mkCk(o);else if(s==='rev')rv=mkRv(o)};
 this.state=function(){return st};
 this.speed=function(n){if(n>0)ts=n};
 // penutup ±1,6 dtk; time() diskalakan supaya syarat tunggu di stopGenLogoBtn (4,2 / 3,3 dtk) terpenuhi pas animasinya selesai
 this.time=function(){return st==='ok'?sT/1.6*4.2:(st==='err'?sT/1.6*3.3:sT)};
 this.busy=function(){if(st==='chk')return ck&&!ck.done?1:0;if(st==='rev'&&rv&&!hold)return sT<rv.tot?1:0;return 0};
 this.revLeft=function(){return(st==='rev'&&rv&&!hold)?Math.max(0,(rv.tot-sT)/ts):0};
 // revGo: balasan AI sudah datang → mulai menulis revisi (dulu: tangan berhenti menunggu, lalu lanjut menulis)
 this.revGo=function(){if(hold&&st==='rev'&&rv){hold=0;sT=rv.H}};
 this.go=function(){hold=0};
 this.hold=function(v){hold=v?1:0};
 this.stop=function(){cancelAnimationFrame(raf)};
 raf=requestAnimationFrame(frame)
}
window.PBScene=Ring;
})();


// ── GEN LOGO LOADING (VIDEO) — pakai animasi brand yang sama persis dengan
// loading generate prompt foto (logo "P" dua layer gold yang menyatu), biar
// jeda generate prompt video terasa konsisten sebagai bagian dari aplikasi,
// bukan cuma spinner ikon generik. id gradient dibuat unik per pemanggilan
// (_genLogoSeq) supaya aman kalau ada lebih dari satu tombol loading sekaligus. ──
var _genLogoSeq=0;
// FIX (permintaan user): label DIRENDER LAGI — tapi kecil & di BAWAH logo
// P, bukan di samping seperti versi lama. Sebelumnya span label ini
// sengaja dihilangkan supaya loading cuma nampilin logo P, tapi itu bikin
// status "⏳ nunggu limit Google reset / server sibuk / koneksi sempat
// putus, mencoba lagi..." (dari updateGenLogoLabel, lihat _vbWaitReasonLabel)
// jadi TIDAK KELIHATAN sama sekali di UI walau nilainya sudah kehitung
// benar di JS — user cuma lihat logo diam berputar tanpa keterangan kenapa
// lama. Teks di-escape via esc() karena disisipkan sebagai HTML string.
function _buildGenLogoHTML(label){
  _genLogoSeq++;
  var wid='gen-logo-wrap-'+_genLogoSeq;
  var gid='genPGradV'+_genLogoSeq;
  var html='<div class="gen-logo-wrap" id="'+wid+'">'
    +'<div class="gen-logo-box">'
      +'<svg class="gen-logo-svg" viewBox="0 0 642 635" xmlns="http://www.w3.org/2000/svg">'
        +'<defs>'
          +'<linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1">'
            +'<stop offset="0%" stop-color="#F0D9A0"/>'
            +'<stop offset="100%" stop-color="#B8965F"/>'
          +'</linearGradient>'
        +'</defs>'
        +'<path class="p-layer p-layer-back" pathLength="1" fill="url(#'+gid+')" d="M146,92 L162,109 L179,119 L194,124 L206,126 L346,127 L373,134 L395,146 L386,133 L365,114 L343,102 L318,94 L306,92 Z M349,92 L361,96 L383,109 L401,126 L407,134 L417,154 L420,168 L431,184 L439,201 L444,219 L445,231 L481,231 L479,213 L470,183 L460,163 L443,140 L426,124 L402,108 L381,99 Z M253,195 L267,188 L293,183 L335,183 L345,185 L362,193 L375,205 L382,216 L387,229 L396,208 L399,184 L398,177 L379,162 L355,152 L331,149 L312,153 L285,166 L271,176 Z M291,150 L271,154 L251,161 L237,168 L216,182 L192,207 L182,223 L174,243 L169,271 L169,553 L203,534 L203,268 L208,239 L217,216 L233,192 L261,166 L277,156 Z M481,253 L445,253 L441,277 L435,293 L419,317 L403,333 L387,344 L370,352 L345,358 L279,359 L279,394 L325,394 L364,390 L391,381 L419,365 L447,339 L465,312 L477,281 Z"/>'
        +'<path class="p-layer p-layer-front" pathLength="1" fill="url(#'+gid+')" d="M415,201 L407,228 L397,245 L386,256 L383,267 L377,277 L360,293 L339,301 L259,302 L258,210 L243,224 L236,234 L227,254 L224,271 L224,519 L233,513 L249,497 L258,485 L258,337 L345,335 L364,330 L378,323 L393,312 L402,303 L413,287 L418,276 L423,257 L423,227 Z"/>'
      +'</svg>'
    +'</div>'
    +'<span class="gen-logo-label">'+esc(label||'')+'</span>'
  +'</div>';
  return{id:wid,html:html};
}
// Ganti isi tombol jadi animasi logo loading — LOOP TERUS-MENERUS via CSS
// @keyframes murni (class "looping", lihat definisi pLoopBack/pLoopFront di
// CSS): pecah(A) -> nyatu -> pecah(B, arah kebalikan) -> nyatu -> ulang,
// jalan terus sampai stopGenLogoBtn() dipanggil (skrip selesai/gagal).
// TIDAK pakai setInterval JS lagi (versi sebelumnya) — timer JS gampang kena
// jitter dari main-thread yang lagi sibuk, bikin animasinya kerasa "patah"
// pas transisi kepotong sebelum tuntas. Animasi CSS native jauh lebih presisi
// & mulus karena dijalankan browser sendiri, bukan diatur manual dari JS.
// ── LOADER SKRIP (stick figure) — menggantikan logo P KHUSUS di tombol Generate bulk ──
// Ceritanya mengikuti proses nyata di _vbRunBulkGenerate:
//   • loop   : menulis Hook → Story → CTA, selesai lalu pindah ke tumpukan  (selama batch berjalan)
//   • retry  : kaget, menyobek kertas, ambil kertas baru   (dipicu genLogoEvent('retry') di _vbGenerateWithFallback = ganti model)
//   • rev    : mencoret & mengganti kata                   (dipicu genLogoEvent('rev-start'/'rev-end') di _vbApplyShortFix = revisi jumlah kata)
//   • ok/err : tanda centang + "Prompt berhasil!" / coretan merah + wajah sedih (dipicu stopGenLogoBtn(btn,state,outcome))
// Kalau canvas / PBScene tidak tersedia, otomatis jatuh ke logo P lama.
var _GL_RT_MS=4800; // lama adegan "ganti model" (sama dengan file preview)
var _glActive=null; // loader yang sedang tampil (dipakai genLogoEvent)
function _glReduce(){try{return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
function _glSceneOK(){try{return typeof window.PBScene==='function'&&!!document.createElement('canvas').getContext;}catch(e){return false;}}
// tinggi tombol berubah halus saat isi berganti (tombol jadi lebih tinggi karena ada kanvas)
function _glMorph(btn,change){
  var h0=btn.getBoundingClientRect().height;
  btn.style.transition='none';btn.style.height=h0+'px';
  change();
  btn.style.height='auto';var h1=btn.getBoundingClientRect().height;
  btn.style.height=h0+'px';void btn.offsetHeight;
  btn.style.transition='height .55s cubic-bezier(.16,1,.3,1)';btn.style.height=h1+'px';
  setTimeout(function(){btn.style.height='';btn.style.transition='';},600);
}
function _buildGenSceneHTML(label){
  _genLogoSeq++;
  var wid='gen-logo-wrap-'+_genLogoSeq;
  return{id:wid,html:'<div class="gen-logo-wrap is-scene" id="'+wid+'">'
    +'<div class="gen-scene"><canvas class="gen-canvas" aria-hidden="true"></canvas></div>'
    +'<span class="gen-logo-label">'+esc(label||'')+'</span></div>'};
}
// ganti teks label (dengan fade halus di mode stick figure); aman kalau elemennya sudah dibuang
function _glSetLabel(st,t){
  var el=document.getElementById(st.wrapId),l=el&&el.querySelector('.gen-logo-label');
  if(!l)return;
  if(st.mode!=='scene'){l.textContent=t;return;}
  var k=st.lt=(st.lt||0)+1;
  l.style.opacity='0';
  setTimeout(function(){if(st.lt!==k||!l.isConnected)return;l.textContent=t;l.style.opacity='1';},180);
}
// kembali ke adegan menulis + label batch terakhir (setelah adegan ganti model / revisi selesai)
// ═════ TAMPILAN PENUH ANIMASI + KOTAK SKRIP REAL-TIME ═════
// (Nov 2026, permintaan user) Saat user klik Generate: stage menutup SELURUH layar (tampilan lain disembunyikan + dikunci dari fokus keyboard)
// dan baru dibuka lagi setelah adegan penutup (centang / gagal) benar-benar selesai. Isi kotak kiri-atas = data NYATA dari alur generate:
//   'check'      : semua skrip draf AI + jumlah katanya (dihitung dari teks aslinya) → yang kurang/lebih ditandai
//   'rev-call'   : daftar teks yang SEDANG dikirim ke AI untuk diperbaiki (teks + jumlah kata saat itu)
//   'rev-result' : balasan AI: teks baru, jumlah kata baru, dan kata yang disisipkan (muncul saat karakter menulis)
var _GS_ID='pb-gen-stage';
function _glBuildStage(label){
  var old=document.getElementById(_GS_ID);if(old&&old.parentNode)old.parentNode.removeChild(old);
  _genLogoSeq++;
  var el=document.createElement('div');el.id=_GS_ID;el.className='pb-gs';el.setAttribute('role','status');
  el.innerHTML='<div class="pb-gs-in"><div class="pbh" aria-hidden="true"></div><div class="gen-scene"><canvas class="gen-canvas" aria-hidden="true"></canvas></div><span class="gen-logo-label">'+esc(label||'')+'</span></div>';
  document.body.appendChild(el);
  var lock=[];
  Array.prototype.forEach.call(document.body.children,function(c){
    if(c===el||c.id==='toast'||/^(SCRIPT|STYLE|LINK)$/.test(c.tagName)||c.inert)return;
    // dialog/overlay fixed (mis. modal peringatan yang bisa muncul saat generate) jangan dikunci supaya tetap bisa diklik; nav tetap dikunci
    var isNav=c.tagName==='NAV'||/(^|\s)nav(\s|$)/.test(c.className||'');
    try{if(!isNav&&getComputedStyle(c).position==='fixed')return;}catch(e){}
    c.inert=true;lock.push(c);
  });
  el._lock=lock;
  document.documentElement.classList.add('pb-gen-focus');
  void el.offsetWidth;el.classList.add('on');
  return el;
}
function _glCloseStage(immediate){
  var el=document.getElementById(_GS_ID);
  document.documentElement.classList.remove('pb-gen-focus');
  if(!el)return;
  (el._lock||[]).forEach(function(c){try{c.inert=false;}catch(e){}});el._lock=[];
  el.removeAttribute('id');
  if(immediate){if(el.parentNode)el.parentNode.removeChild(el);return;}
  el.classList.remove('on');
  setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},560);
}
// ── kotak skrip (HUD) ──
var _GH_L={hook:'Hook',story:'Story',cta:'CTA'};
function _ghW(t){return String(t==null?'':t).trim().split(/\s+/).filter(Boolean);}
function _ghBl(k){var h='',i;k=Math.min(Math.max(k|0,0),8);for(i=0;i<k;i++)h+='<u></u>';return h;}
function _ghTw(s){return '<span class="tw">'+esc(s)+'</span>';}
function _ghDiff(o,n){var ins=[],i=0,j;for(j=0;j<n.length;j++){if(i<o.length&&n[j]===o[i])i++;else ins.push(n[j]);}return ins;}
function _ghDir(h,n){return n<h.rg.min?1:((h.incLong&&n>h.rg.max)?-1:0);}
function _ghTally(h){if(h&&h.tEl)h.tEl.textContent=h.checked+'/'+h.rows.length;}
function _ghStart(st,info){
  var h=st.hud=st.hud||{},el=st.stage&&st.stage.querySelector('.pbh');
  if(!el||!info||!Array.isArray(info.arr))return false;
  var rg=info.range||{min:24,max:27},tg=rg.target||Math.round((rg.min+rg.max)/2);
  h.el=el;h.rg=rg;h.tg=tg;h.incLong=!!info.incLong;h.rows=[];h.by={};h.checked=0;h.live=true;
  h.multi=info.arr.filter(Boolean).length>1;
  info.arr.forEach(function(prod,pi){
    if(!prod)return;
    ['hook','story','cta'].forEach(function(k){
      var t=prod[k];if(!t)return;
      var w=_ghW(t),n=w.length,dir=_ghDir(h,n),r={id:pi+'-'+k,j:h.rows.length,k:k,w:w,n:n,dir:dir,ok:dir===0,lbl:_GH_L[k]||k,st:'idle',act:0,
        pi:pi,name:(info.batch&&info.batch[pi]&&info.batch[pi].nama)||prod.produk||('Produk '+(pi+1))};
      r.miss=Math.abs(tg-n);h.rows.push(r);h.by[r.id]=r;
    });
  });
  if(!h.rows.length)return false;
  el.innerHTML='<div class="pbh-h"><b>Cek jumlah kata</b><span class="pbh-t"></span></div><div class="pbh-rows"></div><div class="pbh-more"></div>';
  h.rowsEl=el.querySelector('.pbh-rows');h.tEl=el.querySelector('.pbh-t');h.mEl=el.querySelector('.pbh-more');
  _ghTally(h);_ghLay(h);return true;
}
function _ghEl(h,r){
  if(r.e)return r.e;
  var e=document.createElement('div');e.className='pbh-r';e.dataset.s='check';
  e.innerHTML='<div class="t"><b></b><span class="bd"></span><span class="c"></span></div><p></p><span class="bar"><s></s></span>';
  r.e=e;r.eb=e.querySelector('b');r.bd=e.querySelector('.bd');r.c=e.querySelector('.c');r.p=e.querySelector('p');r.bs=e.querySelector('s');
  r.eb.textContent=(h.multi?'P'+(r.pi+1)+' · ':'')+r.lbl;r.eb.title=r.name+' · '+r.lbl;
  h.rowsEl.appendChild(e);return e;
}
function _ghSet(h,r,s,bd,n,html){
  if(!r.e)return;
  r.e.dataset.s=s;r.bd.textContent=bd||'';r.c.textContent=n+'/'+h.tg;r.bs.style.width=Math.min(100,n/h.tg*100)+'%';
  if(html!=null)r.p.innerHTML=html;
}
function _ghSnip(h,r){return r.dir>=0?_ghTw('…'+r.w.slice(-3).join(' '))+'<span class="bk">'+_ghBl(r.miss)+'</span>':_ghTw('…'+r.w.slice(-4).join(' '));}
function _ghShow(h,r){r.st=r.dir>0?'short':'long';_ghSet(h,r,r.st,(r.dir>0?'kurang ':'lebih ')+r.miss,r.n,_ghSnip(h,r));}
function _ghLay(h){
  // kotak tidak boleh melebar sampai menutupi karakter: maksimal 3 baris tampil (prioritas: sedang dicek > menunggu/menulis > kurang/lebih > pas); sisanya diringkas
  if(!h||!h.rowsEl)return;
  var live=h.rows.filter(function(r){return r.e&&!r.gone;});
  var pr=function(r){return r.act?4:((r.st==='write'||r.st==='wait')?3:((r.st==='short'||r.st==='long')?2:1));};
  var keep=live.slice().sort(function(a,b){return pr(b)-pr(a)||b.j-a.j;}).slice(0,3),hidFl=0;
  live.forEach(function(r){
    var hide=keep.indexOf(r)<0;
    r.e.classList.toggle('hid',hide);
    if(hide&&pr(r)>=2)hidFl++;
  });
  h.mEl.textContent=hidFl?('+'+hidFl+' skrip lain'):'';
  h.el.classList.toggle('on',!!(h.live||live.length));
}
function _ghGone(h,r){
  if(!r.e||r.gone)return;
  r.e.classList.add('out');r.gone=1;
  setTimeout(function(){if(r.e&&r.e.parentNode)r.e.parentNode.removeChild(r.e);_ghLay(h);},560);
}
function _ghHide(st){var h=st.hud;if(h&&h.el){h.live=false;h.el.classList.remove('on');}}
// dipanggil oleh adegan cek kata (tiap skrip/tiap kata/hasil)
function _ghRow(st,j){var h=st.hud,r=h&&h.rows&&h.rows[j];if(!r)return;r.act=1;_ghEl(h,r);r.st='check';_ghSet(h,r,'check','',0,_ghTw(''));_ghLay(h);}
function _ghCount(st,j,w){var h=st.hud,r=h&&h.rows&&h.rows[j];if(!r||!r.e)return;_ghSet(h,r,'check','',w,_ghTw(r.w.slice(Math.max(0,w-5),w).join(' ')));}
function _ghVerdict(st,j){
  var h=st.hud,r=h&&h.rows&&h.rows[j];if(!r)return;
  r.act=0;h.checked++;_ghEl(h,r);
  if(r.ok){r.st='ok';_ghSet(h,r,'ok','✓ pas',r.n,_ghTw('…'+r.w.slice(-5).join(' ')));setTimeout(function(){_ghGone(h,r);},900);}
  else _ghShow(h,r);
  _ghTally(h);_ghLay(h);
}
// data nyata dari _vbRepairOutOfRange
function _ghRevCall(st,info){
  var h=st.hud;if(!h||!h.rows)return;
  (info.items||[]).forEach(function(it){
    var r=h.by[it.id];if(!r)return;
    r.w=_ghW(it.text);r.n=r.w.length;r.old=r.w.slice();r.dir=_ghDir(h,r.n)||1;r.ok=false;r.miss=Math.max(1,Math.abs(h.tg-r.n));r.pend=1;r.res=0;r.anim=0;
    _ghEl(h,r);_ghShow(h,r);
  });
  _ghLay(h);
}
function _ghWait(st){
  var h=st.hud;if(!h||!h.rows)return;
  h.rows.forEach(function(r){if(r.pend&&!r.res&&r.e){r.st='wait';_ghSet(h,r,'wait','menunggu',r.n,null);}});
  _ghLay(h);
}
function _ghFinal(h,r){
  r.pend=0;r.res=0;r.anim=0;
  if(r.w2){r.w=r.w2;r.n=r.n2;}
  r.dir=_ghDir(h,r.n);r.ok=r.dir===0;r.miss=Math.abs(h.tg-r.n);
  _ghEl(h,r);
  if(r.ok){r.st='fix';_ghSet(h,r,'fix','✓ pas',r.n,_ghTw('…'+r.w.slice(-5).join(' ')));setTimeout(function(){_ghGone(h,r);},1400);}
  else{if(!r.dir)r.dir=1;_ghShow(h,r);}
  _ghLay(h);
}
function _ghRevResult(st,info,instant){
  var h=st.hud;if(!h||!h.rows)return;
  (info.res||[]).forEach(function(x){
    var r=h.by[x.id];if(!r)return;
    r.w2=_ghW(x.text);r.n2=r.w2.length;r.ins=_ghDiff(r.old||r.w,r.w2);r.res=1;
  });
  h.rows.forEach(function(r){if(r.res&&(!r.anim||instant))_ghFinal(h,r);});
}
function _ghFix(st,line,f){
  var h=st.hud;if(!h||!h.rows)return;
  h.rows.forEach(function(r){
    if(!r.anim||r.line!==line||!r.res)return;
    if(f>=1){_ghFinal(h,r);return;}
    var m=r.ins.length,k=Math.min(m,Math.floor(f*m+1e-6)),v=Math.round(r.n+(r.n2-r.n)*f),o=r.old||r.w;
    r.st='write';
    _ghSet(h,r,'write',r.dir>0?'menulis…':'merapikan…',v,
      r.dir>0?'<span class="tw">'+esc('…'+o.slice(-3).join(' ')+' ')+'<i>'+esc(r.ins.slice(0,k).join(' '))+'</i></span><span class="bk">'+_ghBl(Math.max(0,r.miss-k))+'</span>'
             :_ghTw('…'+o.slice(-4).join(' ')));
  });
}
function _ghRevEnd(st){
  var h=st.hud;if(!h||!h.rows)return;
  h.rows.forEach(function(r){if(r.pend&&!r.res){r.pend=0;r.anim=0;if(r.e)_ghShow(h,r);}});
  _ghLay(h);
}
// ── alur adegan ──
function _glCheck(st,info){
  if(st.mode!=='scene'||!st.scene)return;
  if(st.phase==='retrying'){st.pchk=info;return;}
  if(!_ghStart(st,info))return;
  var h=st.hud,R=h.rows.length;
  if(_glReduce()){h.rows.forEach(function(r,i){_ghRow(st,i);_ghCount(st,i,r.n);_ghVerdict(st,i);});h.live=false;_ghLay(h);return;}
  st.phase='checking';st.chkDone=false;clearTimeout(st.chkT);
  var Tc=Math.min(8,Math.max(3.5,R*2.2)),per=Tc/R,G=Math.min(.45,per*.18),V=Math.min(.75,per*.3),W=0;
  h.rows.forEach(function(r){W+=r.n;});
  var wd=Math.max(.004,(Tc-R*(G+V))/Math.max(1,W));
  _glSetLabel(st,'Mengecek jumlah kata ('+R+' skrip)...');
  try{
    st.scene.set('chk',{ts:st.ts||1,wd:wd,G:G,V:V,items:h.rows.map(function(r){return{n:r.n,k:r.miss,dir:r.dir||1,ok:r.ok,lens:r.w.map(function(x){return x.length;})};})});
  }catch(eChk){
    // adegan cek kata gagal dimulai → jangan macet di status 'checking' (event revisi tertahan di antrean & penutup menunggu): lanjut seperti biasa
    console.warn('[genLogo] adegan cek kata gagal dimulai:',eChk);
    st.chkDone=true;h.live=false;_ghLay(h);
    if(st.phase==='checking')_glResume(st);
    return;
  }
  // pengawas: kalau adegan tidak pernah melapor selesai (mis. tab lama disembunyikan / error di tengah jalan), alur tetap dilanjutkan
  clearTimeout(st.chkW);
  st.chkW=setTimeout(function(){if(!st.closed&&st.phase==='checking'&&!st.chkDone)_glChkEnd(st);},Math.ceil(Tc*2000/Math.max(1,st.ts||1))+4000);
}
function _glChkEnd(st){
  if(st.closed||st.phase!=='checking')return;
  st.chkDone=true;clearTimeout(st.chkW);var h=st.hud;if(h){h.live=false;_ghLay(h);}
  if(st.evq&&st.evq.length){_glReplay(st);return;}
  var flagged=h&&h.rows&&h.rows.some(function(r){return !r.ok;});
  // ada yang perlu diperbaiki: tunggu permintaan perbaikan ke AI (rev-call); kalau tidak datang, kembali menulis
  st.chkT=setTimeout(function(){if(st.phase==='checking')_glResume(st);},flagged?2500:900);
}
// event perbaikan yang datang saat adegan cek kata / ganti model masih tampil ditahan, lalu diputar ulang BERURUTAN (data tidak pernah tertimpa)
function _glReplay(st){var q=st.evq||[];st.evq=[];q.forEach(function(x){if(st.closed||st.phase==='done')return;try{genLogoEvent(x[0],x[1]);}catch(eRp){console.warn('[genLogo] putar ulang event gagal:',eRp);}});}
function _glStartRev(st,info){
  if(st.closed||st.phase==='done'||!st.scene)return;
  clearTimeout(st.chkT);clearTimeout(st.waitT);
  var h=st.hud,anim=[],R=(h&&h.rows)?h.rows.length:0,first=Math.max(0,R-3),fresh=false;
  if(R){
    h.rows.forEach(function(r){r.anim=0;if(r.pend&&r.j>=first&&anim.length<3)anim.push(r);});
    if(!anim.length){fresh=true;h.rows.filter(function(r){return r.pend;}).slice(0,3).forEach(function(r){anim.push(r);});}
    anim.forEach(function(r,i){r.anim=1;r.line=fresh?i:(r.j%3);});
  }
  _ghRevCall(st,info); // simpan teks & jumlah kata yang SEDANG dikirim ke AI (data nyata)
  var qs=st.revRes||[];st.revRes=null;
  st.phase='revising';
  var got=qs.length>0;st.revGot=got;
  var mn=_glModelName(info.model);
  _glSetLabel(st,'Merevisi '+(info.n||'')+' teks'+(info.total>1?' (percobaan '+info.step+'/'+info.total+(mn?', '+mn:'')+')':(mn?' ('+mn+')':''))+'. Menunggu AI...');
  var items=anim.length?anim.map(function(r){return{j:r.line,k:Math.max(1,r.miss),dir:r.dir||1};}):(info.items||[]).slice(0,3).map(function(it,i){return{j:i,k:3,dir:1};});
  try{st.scene.set('rev',{ts:st.ts||1,hold:got?0:1,fresh:fresh,all:[],items:items});}
  catch(eRv){console.warn('[genLogo] adegan revisi gagal dimulai:',eRv);st.phase='loading';st.revGot=false;_glResume(st);return;}
  if(got){
    qs.forEach(function(ri){_ghRevResult(st,ri,_glReduce());});
    if(st.rev===0){var left=0;try{left=st.scene.revLeft();}catch(e){}st.revT=setTimeout(function(){if(st.phase==='revising'&&st.rev===0)_glResume(st);},Math.min(6000,left*1000+400));}
  }else if(R){
    st.waitT=setTimeout(function(){if(st.phase==='revising'&&!st.revGot)_ghWait(st);},((.6+.95*Math.max(1,items.length)+.15)*1000)/(st.ts||1));
  }
}
// kembali ke adegan menulis + label batch terakhir (setelah adegan ganti model / cek kata / revisi selesai)
function _glResume(st){
  if(st.closed||st.phase==='done')return;
  clearTimeout(st.chkT);
  if(st.pchk){var c=st.pchk;st.pchk=null;_glCheck(st,c);return;}
  st.phase='loading';st.revGot=false;
  if(st.revQ){var q=st.revQ;st.revQ=null;_glStartRev(st,q);_glReplay(st);return;}
  if(st.scene){try{if(st.scene.state()!=='loop')st.scene.set('loop',{ts:st.ts||1});}catch(e){}}
  var t=st.pending||st.last;st.pending=null;
  if(t)_glSetLabel(st,t);
  var h=st.hud;if(h&&h.el){h.live=false;_ghLay(h);}
  _glReplay(st);
}
function startGenLogoBtn(btn,label){
  if(!btn)return null;
  // adegan penutup (centang/gagal) run sebelumnya masih tampil → rapikan dulu, supaya origHTML yang disimpan bukan HTML loader
  if(btn._glState)_glRestore(btn._glState,true,false);
  var useScene=_glSceneOK(),stage=null;
  if(useScene){try{stage=_glBuildStage(label);}catch(eStage){console.warn('[startGenLogoBtn] stage gagal:',eStage);stage=null;useScene=false;}}
  var built=useScene?{id:_GS_ID}:_buildGenLogoHTML(label);
  var st={origHTML:btn.innerHTML,wrapId:built.id,btn:btn,mode:useScene?'scene':'logo',stage:stage,scene:null,
          phase:'loading',last:label||'',pending:null,rev:0,revT:0,rt:0,fin:0,closed:false,lt:0,
          t0:Date.now(),beats:[],ts:1,spT:0,revGot:false,hud:{},revQ:null,revRes:null,evq:[],pchk:null,chkDone:false,chkT:0,waitT:0,safe:0};
  btn.disabled=true;btn.classList.add('btn-loading');btn.setAttribute('aria-busy','true');
  if(!useScene)btn.innerHTML=built.html;
  void btn.offsetWidth;
  var w=document.getElementById(built.id);
  if(useScene){
    try{
      st.scene=new window.PBScene(stage.querySelector('canvas.gen-canvas'));
      st.scene.onRow=function(j){_ghRow(st,j);};
      st.scene.onCount=function(j,n){_ghCount(st,j,n);};
      st.scene.onVerdict=function(j){_ghVerdict(st,j);};
      st.scene.onFix=function(l,f){_ghFix(st,l,f);};
      st.scene.onEnd=function(nm){if(nm==='chk')_glChkEnd(st);};
      st.scene.set('loop');
    }catch(eScene){
      // gagal membuat kanvas → pakai logo P lama (seperti sebelumnya)
      console.warn('[startGenLogoBtn] loader stick figure gagal, pakai logo P:',eScene);
      _glCloseStage(true);st.stage=null;
      var b2=_buildGenLogoHTML(label);
      btn.innerHTML=b2.html;
      st.mode='logo';st.scene=null;st.wrapId=b2.id;
      var w2=document.getElementById(b2.id);if(w2)w2.classList.add('looping');
    }
  }else if(w){
    w.classList.add('looping');
  }
  // pengaman terakhir: stage tidak boleh menutup layar selamanya
  st.safe=setTimeout(function(){if(st.closed)return;_glRestore(st,true,true);try{_vbRevealScriptBox(null,true);}catch(_eSv){document.documentElement.classList.remove('vb-gen-wait');}},15*60*1000);
  btn._glState=st;_glActive=st;
  return st;
}
// Update teks label kecil di bawah animasi saat proses masih berjalan (mis. progress "Batch 2/4..."
// atau status "⏳ ..."). Selama adegan ganti-model / revisi sedang tampil, label-nya DITAHAN
// supaya tulisan adegan itu tidak langsung tertimpa; label terbaru dipasang begitu adegan selesai.
function updateGenLogoLabel(state,label){
  if(!state||state.closed)return;
  if(state.phase==='done')return;
  if(state.phase==='retrying'||state.phase==='revising'||state.phase==='checking'){state.pending=label;return;}
  state.last=label;
  _glSetLabel(state,label);
}
// Dipanggil dari alur generate: 'retry' = ganti model, 'draft' = skrip pertama dari AI sudah masuk,
// 'rev-start'/'rev-end' = pembungkus perbaikan kata, 'rev-call' = SATU permintaan perbaikan ke AI baru dikirim,
// 'rev-result' = balasan perbaikan sudah diproses (info: {n,step,total,model} / {left,total}).
// Tidak melakukan apa pun bila tidak ada loader yang sedang tampil (mis. generate 1 produk).
// (26 Okt 2026, permintaan user) Perbaikan kata & permintaan ulang ke AI sekarang tampil REAL-TIME: adegan "revisi"
// langsung muncul begitu permintaan dikirim (tanpa jeda 600ms), karakter menunggu balasan AI, lalu langsung menulis
// perbaikan begitu balasan datang. Kecepatan adegan menyesuaikan irama kejadian (_glBeat) supaya stick man tetap
// mengimbangi kalau semuanya berlangsung sangat cepat.
function _glModelName(k){try{return (k&&typeof PB_AI_MODELS!=='undefined'&&PB_AI_MODELS[k]&&PB_AI_MODELS[k].label)||'';}catch(e){return '';}}
// irama kejadian: makin rapat kejadiannya dalam 5 detik terakhir, makin cepat adegannya (kembali normal 2,6 dtk setelah sepi)
function _glBeat(st){
  if(!st||st.closed||!st.scene)return;
  var now=Date.now();
  st.beats=(st.beats||[]).filter(function(x){return now-x<5000;});st.beats.push(now);
  var n=st.beats.length,sp=n>=5?2.4:(n>=4?2:(n>=3?1.6:(n>=2?1.25:1)));
  st.ts=sp;
  try{st.scene.speed(sp);}catch(e){}
  clearTimeout(st.spT);
  st.spT=setTimeout(function(){if(st.closed||st.phase==='done')return;st.ts=1;try{st.scene.speed(1);}catch(e){}},2600);
}
// (31 Okt 2026, permintaan user) AI membalas cepat -> stick man juga cepat (adegan menulis langsung dipercepat saat draft pertama masuk,
// penutupnya ikut cepat lewat st.fastTs di stopGenLogoBtn). AI lambat -> kecepatan normal.
function _glFastAI(st){
  if(!st||st.closed||!st.scene||st.fastAI)return;
  st.fastAI=true;
  var el=Date.now()-(st.t0||Date.now());
  var f=el<4000?2.4:(el<8000?1.9:(el<14000?1.4:1));
  if(f<=1)return;
  st.fastTs=f;st.ts=Math.max(st.ts||1,f);
  try{st.scene.speed(st.ts);}catch(e){}
  clearTimeout(st.spT);
  st.spT=setTimeout(function(){if(st.closed||st.phase==='done')return;st.ts=1;try{st.scene.speed(1);}catch(e){}},4000);
}
function genLogoEvent(kind,info){
  var st=_glActive;
  if(!st||st.closed||st.phase==='done')return;
  info=info||{};
  if(kind==='retry'){
    if(st.phase!=='loading'&&st.phase!=='revising'&&st.phase!=='checking')return;
    clearTimeout(st.rt);clearTimeout(st.revT);clearTimeout(st.chkT);clearTimeout(st.waitT);
    _glBeat(st);
    st.phase='retrying';
    _glSetLabel(st,info.to?('Model error. Pindah ke '+info.to+'...'):'Model error. Pindah ke model lain...');
    st.rt=setTimeout(function(){if(st.phase==='retrying')_glResume(st);},st.scene?(_glReduce()?350:Math.max(1500,_GL_RT_MS/(st.ts||1))):1800);
    try{if(st.scene)st.scene.set('retry',{ts:st.ts||1});}catch(eRt){console.warn('[genLogo] adegan ganti model gagal dimulai:',eRt);}
  }else if(kind==='draft'){
    _glBeat(st);
    _glFastAI(st);
    updateGenLogoLabel(st,'Skrip dari AI sudah masuk. Mengecek jumlah kata...');
  }else if(kind==='check'){
    // data nyata: seluruh skrip draf AI + rentang kata → adegan cek kata + kotak skrip
    // putaran cek lain / revisi / ganti model masih tampil → tahan, putar ulang berurutan (HUD tidak tertimpa)
    if((st.evq&&st.evq.length)||st.phase==='retrying'||st.phase==='revising'||(st.phase==='checking'&&!st.chkDone)){if(kind==='check'){st.evq=st.evq.filter(function(x){return x[0]!=='check';});} /* satu putaran cek menunggu cukup: yang terbaru saja */
      st.evq.push([kind,info]);return;}
    _glBeat(st);
    _glCheck(st,info);
  }else if(kind==='rev-start'){
    st.rev++; // adegan revisi hanya dimulai kalau benar-benar ada permintaan ke AI (rev-call)
  }else if(kind==='rev-call'||kind==='rev-result'||kind==='rev-end'){
    // adegan lain (cek kata / ganti model) masih tampil → tahan event ini, putar ulang berurutan setelah adegannya selesai
    if((st.evq&&st.evq.length)||st.phase==='retrying'||(st.phase==='checking'&&!st.chkDone)){st.evq.push([kind,info]);return;}
    if(kind==='rev-call'){
      clearTimeout(st.revT);
      _glBeat(st);
      var left=0;
      try{left=(st.scene&&st.phase==='revising')?st.scene.revLeft():0;}catch(e){left=0;}
      if(left>0.05){ // tulisan perbaikan sebelumnya belum selesai → tunggu dulu (maks 8 dtk) supaya tidak terpotong
        st.revQ=info;
        st.revT=setTimeout(function(){var q=st.revQ;st.revQ=null;if(q&&st.phase==='revising')_glStartRev(st,q);},Math.min(8000,left*1000+120));
        return;
      }
      _glStartRev(st,info);
    }else if(kind==='rev-result'){
      _glBeat(st);
      var msg=info.left>0?('Revisi diterima. Masih '+info.left+' teks di luar rentang, mencoba lagi...'):'Revisi diterima. Semua teks sudah pas.';
      if(st.phase==='revising'&&!st.revQ){
        st.revGot=true;clearTimeout(st.waitT);
        _glSetLabel(st,msg);
        _ghRevResult(st,info,_glReduce()); // teks baru + jumlah kata baru dari balasan AI
        if(st.scene)st.scene.revGo();
      }else{
        (st.revRes=st.revRes||[]).push(info); // adegan revisi berikutnya belum mulai → hasil ditahan sampai siap
      }
    }else{
      st.rev=Math.max(0,st.rev-1);
      if(st.rev===0){
        if(!st.revQ)clearTimeout(st.revT); // timer itu = jadwal mulai putaran revisi berikutnya, jangan dibatalkan
        clearTimeout(st.waitT);
        _ghRevEnd(st);
        if(st.phase==='checking'&&st.chkDone){_glResume(st);}
        else if(st.phase==='revising'&&!st.revQ){
          var wait=0;
          if(st.scene){try{wait=st.revGot?st.scene.revLeft():0;}catch(e){wait=0;}}
          // biarkan tulisan perbaikan selesai dulu (maks 6 dtk) supaya adegannya tidak terpotong; kalau tidak ada balasan, langsung lanjut
          if(wait>0.05)st.revT=setTimeout(function(){if(st.phase==='revising'&&st.rev===0)_glResume(st);},Math.min(6000,wait*1000+400));
          else _glResume(st);
        }
      }
    }
  }
}
// Lepas loader & kembalikan tombol. Stage ditutup (fade) dan semua tampilan lain dibuka lagi.
function _glRestore(st,immediate,sync){
  if(!st||st.closed)return;
  st.closed=true;
  clearTimeout(st.rt);clearTimeout(st.revT);clearTimeout(st.fin);clearTimeout(st.spT);clearTimeout(st.chkT);clearTimeout(st.chkW);clearTimeout(st.waitT);clearTimeout(st.safe);
  try{if(st.scene)st.scene.stop();}catch(e){}
  var btn=st.btn;
  var apply=function(){
    btn.disabled=false;
    btn.removeAttribute('aria-busy');
    btn.classList.remove('btn-loading');
    if(!st.stage){btn.classList.remove('gen-has-scene');btn.innerHTML=st.origHTML;}
  };
  if(st.stage){_glCloseStage(immediate);apply();try{if(!immediate&&btn.isConnected)setTimeout(function(){if(document.activeElement===document.body||!document.activeElement)try{btn.focus({preventScroll:true});}catch(e){}},60);}catch(e){}}
  else if(immediate||st.mode!=='scene')apply();else _glMorph(btn,apply);
  if(btn._glState===st)btn._glState=null;
  if(_glActive===st)_glActive=null;
  // (31 Okt 2026) adegan penutup sudah selesai → baru sekarang kotak skrip dibuka (kecuali loader ini cuma diganti loader baru: immediate)
  if(st.revealBox&&!immediate){var _doRv=function(){try{_vbRevealScriptBox(null,true);}catch(_eRv2){document.documentElement.classList.remove('vb-gen-wait');}};try{requestAnimationFrame(function(){requestAnimationFrame(_doRv);});}catch(_eRaf){_doRv();}}
  // _vbSyncBulkMainButton() di akhir _vbRunBulkGenerate sempat tertolak karena tombol masih loading → jalankan lagi sekarang
  if(sync){try{if(typeof _vbSyncBulkMainButton==='function')_vbSyncBulkMainButton();}catch(e){}}
}
// Kembalikan tombol ke tampilan asli setelah proses selesai/gagal.
// outcome (opsional): 'ok' | 'partial' | 'err' → adegan penutup (centang / gagal) diputar dulu ±3 detik
// selagi tombol tetap terkunci, baru tombol dikembalikan. Tanpa outcome = langsung dikembalikan seperti dulu.
function stopGenLogoBtn(btn,state,outcome){
  if(!btn)return;
  var st=state||btn._glState;
  if(!st){btn.disabled=false;btn.classList.remove('btn-loading');return;}
  if(st.closed)return;
  if(outcome&&st.scene&&st.phase!=='done'){
    // (8 Nov 2026, permintaan user) loader tampil MINIMAL 5 detik sejak mulai (hanya untuk hasil berhasil/sebagian; gagal langsung ditutup)
    var _minWait=(outcome==='err'||st.minWaited)?0:Math.max(0,5000-(Date.now()-(st.t0||Date.now())));
    if(_minWait>0){st.minWaited=true;clearTimeout(st.fin);st.fin=setTimeout(function(){stopGenLogoBtn(btn,st,outcome);},_minWait);return;}
    if(outcome!=='err'&&st.scene&&!st.busyDone){var _bzy=false;
      /* pemulihan: status 'checking'/'revising' tanpa adegan yang benar-benar berjalan (mis. adegan gagal dimulai) tidak boleh membuat penutup menunggu */
      try{var _sst=st.scene.state();if(st.phase==='checking'&&_sst!=='chk'){st.chkDone=true;st.phase='loading';}if(st.phase==='revising'&&_sst!=='rev'&&!st.revQ){st.phase='loading';}if(st.phase==='loading'&&st.evq&&st.evq.length)_glReplay(st);}catch(_eR){}
      try{_bzy=!!st.scene.busy();}catch(_eB){}if(st.revQ||(st.evq&&st.evq.length))_bzy=true;if(_bzy){if(!st.busyT0){st.busyT0=Date.now();try{st.scene.speed(3);}catch(_eS){} /* percepat sisa animasi cek/revisi saja; adegan penutup tetap normal */}if(Date.now()-st.busyT0<25000){clearTimeout(st.fin);st.fin=setTimeout(function(){stopGenLogoBtn(btn,st,outcome);},120);return;}}st.busyDone=true;}
    clearTimeout(st.rt);clearTimeout(st.revT);clearTimeout(st.chkT);clearTimeout(st.chkW);clearTimeout(st.waitT);
    st.phase='done';
    try{_ghHide(st);}catch(_eH){}
    btn.setAttribute('aria-busy','false');
    var ok=(outcome==='ok');
    // (26 Okt 2026) adegan penutup ikut dipercepat kalau seluruh proses memang cepat / kejadian beruntun rapat — stick man mengimbangi
    var _el=Date.now()-(st.t0||Date.now());
    var _ets=ok?1:1.15; /* adegan penutup (kertas diperlihatkan) jalan normal agar gerakannya halus */
    clearTimeout(st.spT);
    st.scene.set(ok?'ok':'err',{ts:_ets});
    _glSetLabel(st,ok?'Selesai. Skrip siap dipakai.':(outcome==='partial'?'Sebagian skrip belum selesai.':'Gagal membuat prompt. Coba lagi ya.'));
    // FIX (laporan user: animasi belum selesai tapi layar sudah kosong lalu skrip baru muncul):
    // dulu penutupnya pakai timer jam-dinding (±1,3 dtk saat AI cepat), padahal waktu adegan dibatasi per-frame (dt maks 33ms) —
    // saat halaman berat (render kartu skrip) FPS turun, adegan baru jalan separuh lalu dipotong. Sekarang tombol baru dilepas
    // setelah WAKTU ADEGAN benar-benar sampai ujung (centang/ekspresi gagal tampil penuh) DAN ketikan skrip di kartu sudah tuntas,
    // lalu ditahan sebentar. Batas aman 6,5 dtk supaya tidak pernah macet.
    if(_glReduce()){st.fin=setTimeout(function(){_glRestore(st,false,true);},1400);return;}
    var _need=ok?4.2:3.3,_t0=Date.now();
    var _poll=function(){
      if(st.closed)return;
      var sc=_need;try{sc=st.scene.time();}catch(_e){}
      var typing=false;try{typing=!!(typeof _vbTypewriter!=='undefined'&&_vbTypewriter.timer);}catch(_e2){}
      var real=Date.now()-_t0;
      if(real>6500||(sc>=_need&&!typing)){st.fin=setTimeout(function(){_glRestore(st,false,true);},450);return;}
      st.fin=setTimeout(_poll,60);
    };
    _poll();
    return;
  }
  _glRestore(st,false,false);
}
