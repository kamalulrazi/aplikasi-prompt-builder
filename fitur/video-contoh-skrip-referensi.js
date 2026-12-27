// fitur/video-contoh-skrip-referensi.js — Video — daftar contoh skrip referensi dan cara memilihnya ke dalam prompt.
// (Nov 2026, permintaan user) SEMUA contoh bawaan lama (VB_REF_OPSI1..25 + VB_REFERENCE_OPTIONS_16 opsi 1-37) DIHAPUS.
// 21 Nov 2026: VB_REFERENCE_OPTIONS_16 diisi 12 skrip utama user (hook + cta). 26 Nov 2026: ditambah 21 skrip (Opsi 13-33), sebagian berkurung. Daftar 24 detik masih kosong. Kalau daftar kosong, blok REFERENCE tidak ditulis ke prompt (tidak error).
// Skrip utama boleh memuat isian dalam tanda kurung, mis. (kamera mendekat memperlihatkan ...); aturannya ada di baris CAMERA CUE system prompt
// (mode 1 produk + Bulk: video-prompt-sistem-dan-perbaikan-skrip.js; mode 2 suara: _vbBuildDuaSystemPrompt). AI menyalin bentuk kurung dari contoh persis (hanya produk/detailnya diganti).
// Cara menulis contoh berkurung: taruh kurung apa adanya di dalam teks hook/cta (juga di VB_REFERENCE_OPTIONS_DUA, di dalam salah satu dari 4 baris). Kurung tidak dihitung sebagai kata.
// Format satu opsi: {nama:'Opsi 1', def:'hook: ...\ncta: ...', combo:{}}  (combo opsional, kunci 'nadaKey|aksen' seperti sebelumnya).
// Skrip user sendiri ("Skrip Saya") tetap didahulukan lewat pbUserRefOpts() di _vbRefOpts().
// 23 Nov 2026 (permintaan user): mode "Campur dengan contoh bawaan". _vbRefOpts() kini memberi pbUserRefOpts() cara mengambil daftar bawaan (_vbRefBuiltin);
// saat mode campur, daftar yang dikembalikan = skrip user + contoh bawaan (satu array yang di-cache di pbUserRefOpts). Opsi milik user bertanda own:1.
// Tiap kali skrip diminta ke AI, SATU opsi dipilih acak tanpa pengulangan berurutan.
// 2 Des 2026 (permintaan user): VERSI MEDAN tiap contoh bawaan 16 detik ada di VB_REFERENCE_MEDAN_16 (kunci = nama opsi, mis. 'Opsi 1'; isi sama bentuknya dengan def). Dipakai OTOMATIS hanya kalau
// aksen yang dipilih = 'light Medan accent' (lewat _vbRefText); aksen lain tetap memakai def. Struktur, produk, dan tanda kurung kamera tiap opsi sama dengan versi aslinya; tiap bagian 23-28 kata. Opsi milik user (own:1) tidak disentuh.
// 11 Des 2026 (permintaan user): contoh skrip referensi TIDAK lagi dikirim ke AI. Instruksi skrip kini berbasis STRUKTUR KONTEN
// (VB_STRUKTUR_KONTEN di video-prompt-sistem-dan-perbaikan-skrip.js) dan hasilnya diperiksa AI "tim kreatif" (_vbTimKreatifStep).
// Daftar contoh di file ini TIDAK dihapus. true = contoh dikirim ke prompt lagi seperti dulu (blok REFERENCE, SAMPLE BOUNDARY, CAMERA CUE, cek contoh).
var VB_REFERENCE_IN_PROMPT=false;
var VB_REFERENCE_HEAD='REFERENCE (MAIN SCRIPT): the sample below is a finished script for a DIFFERENT product. Use it as your base and rewrite it yourself for the product in DATA: keep its structure (what hook and cta each do, in the same order), sentence rhythm, casual voice, slang level and the way it talks to the viewer, but change the situation, wording and details so everything truly fits DATA. Never keep its product, its scenario or its exact sentences, and never mention its product. Product, use, daily problem and benefits come ONLY from DATA (benefits only from its advantages), and the product is named following the PRODUCT NAME rule. Pronouns and address follow Greeting/REGISTER, not the sample. If the sample tone or accent differs from DATA, use it for structure only. If the sample is already written in the same regional accent as DATA, keep the same density of regional wording (a clear regional marker in every sentence) but never its sentences. If a rule below conflicts with the sample, the rule wins. If a REVISION note includes a CURRENT SCRIPT, keep its wording and change only what the note asks.\n';

var VB_REFERENCE_OPTIONS=[];     // durasi 24 detik (3 bagian: hook, story, cta) — kosong
var VB_REFERENCE_OPTIONS_16=[]; // contoh lama dihapus (27 Des 2026); contoh aktif ada di video-ajari-ai.js
// VERSI MEDAN (2 Des 2026): bahasa anak Medan (kau, kalen, kali, lah, pulak, tengok, cemana, kek, dah, alah), TANPA kata bah (dilarang di aturan logat), tanpa kata Batak/daerah.
// 'pala bapak kau' hanya di Opsi 15 (maks sekali per skrip). Opsi 20 versi Medan punya CTA sendiri (di versi aslinya CTA = hook yang sama).
var VB_REFERENCE_MEDAN_16={}; // contoh lama dihapus (27 Des 2026); contoh aktif ada di video-ajari-ai.js
// VERSI SUNDA (2 Des 2026, permintaan user): bahasa Indonesia beraksen Sunda ringan (teh, mah, atuh, pisan, meni, teu, aya, naon, kumaha, nu, hayu, ieu, heula, wae), pasangan aku/kamu, nada lincah (tidak lembut/manis).
// Dipakai OTOMATIS hanya kalau aksen = 'light Sundanese accent' DAN durasi 16 detik (lewat _vbRefText). Aturannya: maks 2 kata Sunda berurutan, tanpa kata Medan/Jawa/Jakarta (kau, kali, lah, bah, wis, banget, sih, nih, dong, deh, gue, lo), tanpa kata maneh. Tiap bagian 23-28 kata.
var VB_REFERENCE_SUNDA_16={}; // contoh lama dihapus (27 Des 2026); contoh aktif ada di video-ajari-ai.js
function _vbRefBuiltin(){return _vbIsDua()?VB_REFERENCE_OPTIONS_DUA:(_vb16()?VB_REFERENCE_OPTIONS_16:VB_REFERENCE_OPTIONS);}
function _vbRefOpts(){if(!VB_REFERENCE_IN_PROMPT)return [];var _u=(typeof pbUserRefOpts==='function')?pbUserRefOpts(_vbRefBuiltin):null;if(_u)return _u;return _vbRefBuiltin();}
// 25 Okt 2026: contoh referensi diacak TANPA ulangan: semua opsi dikocok dulu, dipakai satu per satu (tiap panggilan AI = 1 opsi baru),
// baru dikocok lagi kalau habis; opsi pertama putaran baru dijamin beda dari opsi terakhir putaran sebelumnya.
var _vbRefBag=[],_vbRefLast=-1;
var _vbRefBagList=null;
// 13 Nov 2026 (audit): opsi contoh yang dipakai per produk disimpan (kunci = durasi|nama); saat REVISI (ada CURRENT SCRIPT) opsi yang sama dipakai lagi.
var _vbRefMemo={};
function _vbRefMemoKey(nama){return (typeof pbUserRefTag==='function'?pbUserRefTag():(typeof pbUserRefActive==='function'&&pbUserRefActive()?'own|':''))+(_vbIsDua()?'dua|':(_vb16()?'16|':'24|'))+String(nama||'').replace(/\s+/g,' ').trim().toLowerCase();}
function _vbPickReferenceIdx(){_vbPickReferenceOption();return _vbRefLast;}
function _vbPickReferenceOption(){
  var L=_vbRefOpts();
  if(!L||!L.length){_vbRefLast=-1;return null;} // daftar kosong: tidak ada contoh
  if(_vbRefBagList!==L){_vbRefBagList=L;_vbRefBag=[];_vbRefLast=-1;} // ganti durasi = daftar contoh beda, kocok ulang
  if(!_vbRefBag.length){
    var idx=[];for(var i=0;i<L.length;i++)idx.push(i);
    for(var a=idx.length-1;a>0;a--){var b=Math.floor(Math.random()*(a+1));var t=idx[a];idx[a]=idx[b];idx[b]=t;}
    if(idx.length>1&&idx[idx.length-1]===_vbRefLast){var t2=idx[idx.length-1];idx[idx.length-1]=idx[0];idx[0]=t2;}
    _vbRefBag=idx;
  }
  _vbRefLast=_vbRefBag.pop();
  return L[_vbRefLast]||L[0];
}
// v13.4 (16 Okt 2026, permintaan user): generate banyak produk sekaligus -> contoh referensi DIACAK PER PRODUK (semua opsi dibagi rata,
// tidak berulang berurutan lewat _vbDeal). Opsi yang terpakai ditulis SEKALI di system prompt (hemat token), tiap baris produk
// di DATA diberi tanda 'REF: Opsi N'. Produk tunggal tetap memakai satu opsi acak seperti sebelumnya.
function _vbRefKey(pitch,accent){
  var p=String(pitch==null?'':pitch).trim(),a=String(accent==null?'':accent).trim();
  var pk=(p==='toxic'||p==='snarky')?'toxic':(p==='bercanda'||p==='joking')?'joking':(p==='gaul'||p==='casual slang')?'gaul':p;
  return pk+'|'+a;
}
function _vbRefText(opt,k){
  if(!opt)return '';
  // Mode campur: opsi milik user (own:1) dan opsi bawaan masing-masing memakai opsi PERTAMA dari kelompoknya sebagai dasar combo,
  // jadi skrip user tidak pernah tertimpa combo bawaan (dan sebaliknya). Tanpa campuran, perilakunya sama dengan sebelumnya.
  var L0=_vbRefOpts()||[],base=L0[0]||{},bc;
  for(var bi=0;bi<L0.length;bi++){if(!!L0[bi].own===!!opt.own){base=L0[bi];break;}}
  bc=base.combo||{};
  var hit=(opt.combo&&opt.combo[k])||bc[k];
  if(!hit&&_vb16()&&!_vbIsDua()&&!opt.own&&/\|light Medan accent$/.test(String(k))&&VB_REFERENCE_MEDAN_16[opt.nama])hit=VB_REFERENCE_MEDAN_16[opt.nama]; // 2 Des 2026: aksen Medan -> contoh versi Medan (combo eksplisit tetap menang)
  if(!hit&&_vb16()&&!_vbIsDua()&&!opt.own&&/\|light Sundanese accent$/.test(String(k))&&VB_REFERENCE_SUNDA_16[opt.nama])hit=VB_REFERENCE_SUNDA_16[opt.nama]; // 2 Des 2026: aksen Sunda (16 detik saja) -> contoh versi Sunda
  if(!hit&&_vb16()){var pk0=String(k).split('|')[0];hit=(opt.combo&&opt.combo[pk0+'|neutral standard accent'])||bc[pk0+'|neutral standard accent'];} // 16 detik: aksen tanpa contoh -> pakai contoh nada yang sama versi netral
  return hit||opt.def||base.def||'';
}
function _vbPlanReferences(n){
  if(!_vbRefOpts().length)return []; // daftar kosong: _vbDeal tidak boleh dipanggil (loop tak berujung)
  var idx=[];for(var i=0;i<_vbRefOpts().length;i++)idx.push(i);
  return _vbDeal(idx,n);
}
function _vbReferenceBlockMulti(pitch,accent,plan){
  var k=_vbRefKey(pitch,accent),used=[];
  plan.forEach(function(i){if(used.indexOf(i)<0)used.push(i);});
  used.sort();
  used=used.filter(function(i){return _vbRefOpts()[i];});
  if(!used.length)return '';
  return VB_REFERENCE_HEAD.replace(/\n$/,' Each product in DATA is tagged with one sample (SAMPLE: Opsi N); use only that sample for that product and never mix samples.\n')
    +used.map(function(i){var o=_vbRefOpts()[i];return '['+o.nama+']\n'+_vbRefText(o,k);}).join('\n\n');
}
function _vbReferenceBlock(pitch,accent,forceIdx){
  var p=String(pitch==null?'':pitch).trim(),a=String(accent==null?'':accent).trim();
  var pk=(p==='toxic'||p==='snarky')?'toxic':(p==='bercanda'||p==='joking')?'joking':(p==='gaul'||p==='casual slang')?'gaul':p;
  var opt=(forceIdx!=null&&_vbRefOpts()[forceIdx])||_vbPickReferenceOption(),k=pk+'|'+a;
  if(!opt)return '';
  return VB_REFERENCE_HEAD+_vbRefText(opt,k);
}
