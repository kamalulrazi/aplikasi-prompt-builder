// fitur/foto-kotak-prompt-sederhana.js — Kotak Prompt Sederhana (pengganti Panggung pratinjau) di Prompt Foto AI. Bagian pratinjau langsung chip (PST_PV, pstPreview) dan pbLokPose dipindah utuh dari foto-panggung-pratinjau.js.
(function(){
/* PRATINJAU LANGSUNG: nilai chip yang baru diklik (belum Konfirmasi & Lanjut) langsung tampil di panggung. Hanya berlaku selama bar konfirmasi step itu masih ada; setelah dikonfirmasi/dibatalkan, panggung kembali memakai FS. FS TIDAK diubah. */
window.PST_PV={};
function pvw(k){var p=window.PST_PV[k];if(!p||!document.getElementById(p.c+'-confirmbar'))return undefined;return p.v}
function pvo(k,d){var v=pvw(k);return v!==undefined?v:d}
window.pstPv=pvw;
window.pstPreview=function(c,k,v){window.PST_PV[k]={c:c,v:v};requestAnimationFrame(function(){if(window.pstSync)window.pstSync()})};
/* v14.4 (diperluas v16.8): pose apa pun yang berisi "Berdiri" -> opsi lokasi "Di dalam mobil mewah" disembunyikan (berdiri di dalam mobil tidak masuk akal). */
window.pbLokPose=function(){try{
 if(typeof FS==='undefined')return;
 var R=FS.refs||[],has=function(re){return R.some(function(r){return re.test(r.type||'')})};
 var ht=((FS.holdKey||'')+' '+(FS.hold||'')).toLowerCase(),dip=!/hanger|gantung/.test(ht)&&/pakai|wear/.test(ht);
 var pl=String(FS.poseLabel||FS.pose||'').toLowerCase();
 var cond=/berdiri/.test(pl);
 document.querySelectorAll('#f5 .chip').forEach(function(c){if(/di dalam mobil mewah/i.test(c.getAttribute('onclick')||'')){c.style.display=cond?'none':'';if(cond)c.classList.remove('sel')}});
 if(cond&&/mobil/i.test(String(FS.lokasiLabel||FS.lokasi||''))){FS.lokasi='';FS.lokasiLabel='';FS.lokasiDesc='';FS.kamera='';var ga=document.getElementById('f-gen-area');if(ga)ga.classList.add('hidden');if(typeof showCard==='function')showCard('f5')}
}catch(e){}};
/* ===== KOTAK PROMPT SEDERHANA (pengganti Panggung; 4 Des 2026, permintaan user: Opsi B) =====
   Satu kotak di atas layar Prompt Foto AI. HANYA tampilan: tidak mengubah FS, prompt hasil, draf, atau riwayat.
   - Tertutup (bawaan) = satu baris ala desain "C - Satu Baris": "Prompt kamu", jumlah bahan, bahan terakhir,
     tombol Lihat/Tutup, dan garis isian per jenis bahan.
   - Dibuka = kalimat berikon: bahan (Karakter, Outfit, Produk, Pose, dst.) HANYA ikon tanpa tulisan, kata sambung
     ("memakai", "di", "dengan", dst.) tetap tulisan. Nama bahan disimpan di aria-label/title.
   - Foto di bulatan = foto "gambaran" yang tampil di ikon chip Foto Referensi (dibaca dari DOM #ftb-<tipe> .mc-mini,
     jadi selalu sama dengan chip; fotonya dibuat foto-dua-karakter.js). Tanpa foto -> ikon.
   - Ikon Pose/Lokasi/Cahaya/Sudut/Mood = ikon bulat chip yang sedang terpilih (<use href="#lk-...">);
     isian sendiri (tanpa chip) -> ikon umum di IC.
   - Dipanggil lewat window.pstSync (nama lama dipertahankan, dipanggil refresh() di foto-ringkasan-dan-panel-live.js dan pstPreview).
   - Kotak menempel di #foto tepat sesudah #pfa-bar; tampil/sembunyi lewat CSS (.kps-* di app.css). */
var $=function(i){return document.getElementById(i)};
var IC={char:'i-char',outfit:'i-shirt',produk:'i-bag',pose:'i-pose',lokasi:'i-pin',cahaya:'i-light',angle:'i-cam',mood:'i-mood'};
var CH={pose:'#f4-chips',lokasi:'#f5',cahaya:'#f7',angle:'#f8-normal-panel',mood:'#f9-chips'};
/* garis isian di bawah baris: satu garis per jenis bahan (mode produk saja / POV tidak punya karakter, outfit, pose) */
var SLOT=['char','outfit','produk','pose','lokasi','cahaya','angle','mood'],SLOT_P=['produk','lokasi','cahaya','angle','mood'];
var DOK='<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M6 2h8.5L20 7.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 9v1.8h8V11zm0 4v1.8h8V15z"/></svg>';
var prev={},akhir='',buka=false;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fotos(t){
 var m=document.querySelector('#ftb-'+t+' .f1ic .mc-mini'),a=[];
 if(m)[].forEach.call(m.children,function(i){a.push(i.classList.contains('mc-e')?'':(i.style.backgroundImage||''))});
 return a;
}
function ico(k){var u=document.querySelector(CH[k]+' .chip.sel .pfa-ic use');return u?String(u.getAttribute('href')||'').replace(/^#/,''):''}
function txt(k,d){return String(pvo(k,d)||'').trim()}
function build(){
 var R=FS.refs||[],ty=function(re){return R.filter(function(r){return re.test(r.type||'')})},
 Wj=ty(/^wajah$/),Ou=ty(/outfit|atasan|bawahan/),Pr=ty(/produk|objek/),Lk=ty(/^lokasi$/),Ps=ty(/^pose$/),
 fW=fotos('wajah'),fO=fotos('outfit'),fP=fotos('produk'),fL=fotos('lokasi'),fS=fotos('pose'),
 sj=pvo('subjek',FS.subjek),sub=sj==='hijab'?'f':sj==='pria'?'m':sj==='produk'?'p':'',
 hkP=pvw('holdKey'),ht=String(hkP!==undefined?hkP:((FS.holdKey||'')+' '+(FS.hold||''))).toLowerCase(),
 hold=/hanger|gantung/.test(ht)?'hanger':/pakai|wear/.test(ht)?'dipakai':/tangan/.test(ht)?'tangan':'',
 pl=txt('pose',FS.poseLabel||FS.pose),lL=txt('lokasi',FS.lokasiLabel||FS.lokasi),cL=txt('cahaya',FS.cahayaLabel||FS.cahaya),
 aL=txt('angle',FS.angleLabel||FS.angle),mL=txt('mood',FS.moodLabel||FS.mood),
 pr=Pr.length>0||!!FS.hasProdukFoto,pov=!!FS.povProduk,s=[],
 T=function(k,l,p,i){s.push({k:k,l:l,p:p||'',i:i||''})},Wd=function(w){s.push({w:w})},
 vb=function(o){return hold==='dipakai'?(o?'dan memakai':'memakai'):hold==='hanger'?'sambil membawa':hold==='tangan'?'sambil memegang':'menampilkan'};
 if(sub==='p'||pov||(!Wj.length&&!Ou.length&&pr)){
  Wd('Foto');T('produk','Produk',fP[0]);if(pov)Wd('dipegang tangan (POV)');
 }else if(Wj.length>1){
  Wj.forEach(function(r,i){
   var n=r.mcN||i+1,o=Ou.filter(function(x){return x.wearer===n})[0],h=Pr.filter(function(x){return x.holder===n})[0];
   if(i)Wd('dan');T('char','Karakter '+n,fW[i]);
   if(o){var oi=Ou.indexOf(o);Wd('memakai');T('outfit','Outfit '+(o.mcN||oi+1),fO[oi])}
   if(h){Wd(vb(!!o));T('produk','Produk',fP[Pr.indexOf(h)])}
  });
  if(Pr.some(function(x){return !x.holder})){Wd('menampilkan');T('produk','Produk',fP[0])}
 }else{
  var c=Wj.length>0,o=Ou.length>0,rnd=o&&Ou[0].type==='outfit_random';
  if(c)T('char','Karakter',fW[0]);
  if(o){if(c)Wd('memakai');T('outfit',rnd?'Outfit AI':'Outfit',rnd?'':fO[0]);if(!c)Wd('tanpa wajah')}
  if(pr){if(c||o)Wd(vb(o));else Wd('Foto');T('produk','Produk',fP[0])}
 }
 if(Ps.length){Wd(Wj.length&&Ou.length?'mengikuti pose':'berpose');T('pose','Pose',fS[0])}
 else if(pl&&sub!=='p'&&!pov){Wd('berpose');T('pose',pl,'',ico('pose'))}
 if(lL||Lk.length){Wd('di');T('lokasi',lL||'Lokasi',fL[0],lL?ico('lokasi'):'')}
 if(cL){Wd('dengan');T('cahaya',cL,'',ico('cahaya'))}
 if(aL){Wd('dari sudut');T('angle',aL,'',ico('angle'))}
 if(mL){Wd('bernuansa');T('mood',mL,'',ico('mood'))}
 return s;
}
function kunci(x){return x.k+'|'+x.l+'|'+(x.p?1:0)}
/* satu bahan = ikon saja. Angka kecil dipakai saat Karakter/Outfit lebih dari satu, "AI" untuk Outfit AI. */
function bahan(x,j,cls){
 var m=(x.k==='char'||x.k==='outfit')&&String(x.l).match(/ (\d+|AI)$/);
 return'<b class="'+cls+(m?' kps-num':'')+'" data-j="'+j+'" role="img" aria-label="'+esc(x.l)+'" title="'+esc(x.l)+'"><span class="kps-ik"><svg viewBox="0 0 32 32"><use href="#'+esc(x.i||IC[x.k]||'i-spark')+'"/></svg></span>'+(m?'<i class="kps-no" aria-hidden="true">'+m[1]+'</i>':'')+'</b>';
}
function setBuka(on){
 var w=$('kps-w'),h=w&&w.querySelector('.kps-head'),b=$('kps-body');if(!h||!b)return;
 buka=!!on;b.hidden=!buka;h.setAttribute('aria-expanded',buka?'true':'false');
 w.querySelector('.kps-act').textContent=buka?'Tutup':'Lihat';
 if(!buka)[].forEach.call(b.querySelectorAll('.kps-new'),function(e){e.classList.remove('kps-new')});
}
function kerangka(w){
 w.innerHTML='<div class="kps-wrap"><button type="button" class="kps-head" aria-expanded="false" aria-controls="kps-body">'
  +'<span class="kps-sq" aria-hidden="true">'+DOK+'</span><span class="kps-tx"><span class="kps-ttl">Prompt kamu</span><span class="kps-sub"></span></span>'
  +'<span class="kps-act">Lihat</span><svg class="kps-chv" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>'
  +'<div class="kps-bar" aria-hidden="true"></div><div class="kps-box" id="kps-body" hidden></div></div>';
 w.querySelector('.kps-head').addEventListener('click',function(){setBuka(!buka)});
}
function render(){
 var w=$('kps-w');if(!w||typeof FS==='undefined')return;
 if(window.pbLokPose)window.pbLokPose();
 var a=build(),po=!!FS.povProduk||pvo('subjek',FS.subjek)==='produk',
 sig=(po?'p!':'')+a.map(function(x){return x.w||[x.k,x.l,x.i,x.p?x.p.length+x.p.slice(-16):''].join('|')}).join('~');
 if(w.dataset.sig===sig)return;w.dataset.sig=sig;
 if(!w.firstElementChild)kerangka(w);
 var now={},isi={},n=0,baru='',idx=-1,row=a.map(function(x,j){
  if(x.w)return' '+esc(x.w)+' ';
  var id=kunci(x);n++;isi[x.k]=1;now[id]=1;if(!prev[id])baru=id;
  return bahan(x,j,'kps-tk'+(buka&&!prev[id]?' kps-new':''));
 });
 prev=now;
 /* "terakhir" = bahan yang paling baru berubah; kalau bahan itu sudah dibatalkan, pakai bahan paling ujung kalimat */
 if(baru)akhir=baru;
 a.forEach(function(x,j){if(!x.w&&kunci(x)===akhir)idx=j});
 if(idx<0){a.forEach(function(x,j){if(!x.w)idx=j});akhir=idx<0?'':kunci(a[idx])}
 w.querySelector('.kps-sub').innerHTML=n?n+' bahan \u00b7 terakhir:'+bahan(a[idx],idx,'kps-last'+(baru?' kps-new':'')):'Belum ada bahan';
 w.querySelector('.kps-bar').innerHTML=(po?SLOT_P:SLOT).map(function(k){return'<i'+(isi[k]?' class="on"':'')+'></i>'}).join('');
 /* titik akhir dikunci ke bahan terakhir supaya tidak menggantung sendirian di baris baru */
 var ujung=a.length>0&&!a[a.length-1].w;
 if(ujung)row[row.length-1]='<span class="kps-nw">'+row[row.length-1]+'.</span>';
 $('kps-body').innerHTML=a.length?'<div class="kps-s">'+row.join('').replace(/\s+$/,'')+(ujung?'':'.')+'</div>':'<div class="kps-empty">Pilih bahan foto di bawah, gambaran promptmu muncul di sini.</div>';
 [].forEach.call(w.querySelectorAll('[data-j]'),function(e){var x=a[+e.dataset.j];if(x&&x.p){var c=e.firstChild;c.style.backgroundImage=x.p;c.textContent='';c.classList.add('ph')}});
}
window.pstSync=render;
var kf=$('foto'),kb=$('pfa-bar'),kw=$('kps-w');
if(kw&&kf)kf.insertBefore(kw,kb?kb.nextSibling:kf.firstChild);
render();
})();
