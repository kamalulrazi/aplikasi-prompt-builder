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
/* ===== KOTAK "PROMPT KAMU" — tampilan "Satu baris" (10 Des 2026, permintaan user: opsi 2 dari preview 3 opsi; sebelumnya 4 Des 2026 gaya kalimat berikon) =====
   Satu kotak di atas layar Prompt Foto AI. HANYA tampilan: tidak mengubah FS, prompt hasil, draf, atau riwayat.
   Satu-satunya "aksi" = tombol "Tukar outfit" dan ketuk bulatan outfit, yang memanggil window.__mc.rotateWearers / swapWearers (foto-dua-karakter.js).
   - Tertutup (bawaan) = satu baris: tumpukan bulatan (karakter + bulatan kecil outfit yang dipakainya + lencana produk), "Prompt kamu",
     ringkasan ("2 karakter, 2 outfit, produk, 5 pengaturan"), dan panah.
   - Dibuka = daftar: tiap karakter "Karakter 1 - memakai - Outfit 1" (ketuk bulatan outfit = tukar dengan karakter berikutnya), tombol "Tukar outfit"
     (hanya 2+ karakter), chip pengaturan (pose, lokasi, cahaya, sudut, mood), dan catatan urutan upload foto di Flow (urutannya dibaca dari
     fSortRefsForOrder, jadi sama dengan nomor foto di prompt).
   - Garis tipis di bawah kartu = kelengkapan: 1 garis per jenis bahan (8; 5 di mode Produk Saja / POV).
   - Foto di bulatan = foto "gambaran" yang tampil di ikon chip Foto Referensi (dibaca dari DOM #ftb-<tipe> .mc-mini, jadi selalu sama dengan chip;
     fotonya dibuat foto-dua-karakter.js). Tanpa foto -> ikon.
   - Ikon chip Pose/Lokasi/Cahaya/Sudut/Mood = ikon bulat chip yang sedang terpilih (<use href="#lk-...">); isian sendiri (tanpa chip) -> ikon umum di IC.
   - Pasangan outfit -> karakter dibaca dari r.wearer (diisi otomatis urut oleh autoFill di foto-dua-karakter.js). pasang() di bawah memakai aturan yang
     SAMA supaya yang tampil di kotak = yang masuk prompt (mcTransform).
   - Dipanggil lewat window.pstSync (nama lama dipertahankan, dipanggil refresh() di foto-ringkasan-dan-panel-live.js, pstPreview, dan foto-dua-karakter.js).
   - Kotak menempel di #foto tepat sesudah #pfa-bar; tampil/sembunyi lewat CSS (.kps-* di app.css). */
var $=function(i){return document.getElementById(i)};
var IC={char:'i-char',outfit:'i-shirt',produk:'i-bag',pose:'i-pose',lokasi:'i-pin',cahaya:'i-light',angle:'i-cam',mood:'i-mood'};
var CH={pose:'#f4-chips',lokasi:'#f5',cahaya:'#f7',angle:'#f8-normal-panel',mood:'#f9-chips'};
/* garis kelengkapan di bawah kartu: satu garis per jenis bahan (mode produk saja / POV tidak punya karakter, outfit, pose) */
var SLOT=['char','outfit','produk','pose','lokasi','cahaya','angle','mood'],SLOT_P=['produk','lokasi','cahaya','angle','mood'];
var NAMA={wajah:'Karakter',outfit:'Outfit',atasan:'Atasan',bawahan:'Bawahan',aksesori:'Aksesori',pose:'Pose',produk:'Produk',objek:'Objek',lokasi:'Lokasi'};
var SWAP='<svg class="kps-g" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h14M15 4.5L18.5 8 15 11.5M20 16H6M9 12.5L5.5 16 9 19.5"/></svg>';
var CHEV='<svg class="kps-g" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
var prev=null,buka=false,PHT={},PHN=0;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fotos(t){
 var m=document.querySelector('#ftb-'+t+' .f1ic .mc-mini'),a=[];
 if(m)[].forEach.call(m.children,function(i){a.push(i.classList.contains('mc-e')?'':(i.style.backgroundImage||''))});
 return a;
}
function ico(k){var u=document.querySelector(CH[k]+' .chip.sel .pfa-ic use');return u?String(u.getAttribute('href')||'').replace(/^#/,''):''}
function txt(k,d){return String(pvo(k,d)||'').trim()}
/* foto di model cukup berupa token kecil (nomor urut + panjang + ekor teksnya) supaya JSON penanda perubahan tetap ringan; foto utuhnya disimpan di PHT.
   Nomor urut membuat tiap bulatan punya token sendiri, jadi dua foto yang kebetulan sama panjang/ekornya tidak tertukar. */
function pk(p){if(!p)return'';PHN++;var k=PHN+':'+p.length+':'+p.slice(-16);PHT[k]=p;return k}
/* pasangan outfit -> nomor karakter. Aturan SAMA dengan autoFill() di foto-dua-karakter.js: pilihan yang sah dan tidak kembar dipakai,
   sisanya diisi urut dengan nomor karakter yang masih kosong. */
function pasang(Wj,Ou){
 var nos=Wj.map(function(r,i){return r.mcN||i+1}),used={},
 res=Ou.map(function(r){var w=r.wearer;if(w&&nos.indexOf(w)>-1&&!used[w]){used[w]=1;return w}return 0}),
 free=nos.filter(function(k){return!used[k]});
 return res.map(function(w){return w||free.shift()||0});
}
/* urutan foto yang diupload ke Flow = urutan nomor foto di prompt (fSortRefsForOrder; Outfit AI tidak punya foto) */
function urutan(multi){
 var L=[];
 try{
  var R=(FS.refs||[]).filter(function(r){return r.type!=='outfit_random'}),cnt={},no={};
  if(typeof fSortRefsForOrder==='function')R=fSortRefsForOrder(R);
  R.forEach(function(r){cnt[r.type]=(cnt[r.type]||0)+1});
  R.forEach(function(r){
   var n=NAMA[r.type]||(typeof FTYPE!=='undefined'&&FTYPE[r.type]&&FTYPE[r.type].label)||r.type;
   no[r.type]=(no[r.type]||0)+1;
   L.push(cnt[r.type]>1?n+' '+((multi&&r.mcN)||no[r.type]):n);
  });
 }catch(e){}
 return L;
}
/* Model kotak: orang (karakter + outfit-nya + produk yang dibawa), chip pengaturan, kelengkapan, urutan upload. Hanya MEMBACA FS dan DOM chip. */
function model(){
 var R=FS.refs||[],ty=function(re){return R.filter(function(r){return re.test(r.type||'')})},
 Wj=ty(/^wajah$/),Ou=ty(/outfit|atasan|bawahan/),Pr=ty(/produk|objek/),Lk=ty(/^lokasi$/),Ps=ty(/^pose$/),
 fW=fotos('wajah'),fO=fotos('outfit'),fP=fotos('produk'),
 sj=pvo('subjek',FS.subjek),sub=sj==='hijab'?'f':sj==='pria'?'m':sj==='produk'?'p':'',
 hkP=pvw('holdKey'),ht=String(hkP!==undefined?hkP:((FS.holdKey||'')+' '+(FS.hold||''))).toLowerCase(),
 hold=/hanger|gantung/.test(ht)?'hanger':/pakai|wear/.test(ht)?'dipakai':/tangan/.test(ht)?'tangan':'',
 pl=txt('pose',FS.poseLabel||FS.pose),lL=txt('lokasi',FS.lokasiLabel||FS.lokasi),cL=txt('cahaya',FS.cahayaLabel||FS.cahaya),
 aL=txt('angle',FS.angleLabel||FS.angle),mL=txt('mood',FS.moodLabel||FS.mood),
 pr=Pr.length>0||!!FS.hasProdukFoto,pov=!!FS.povProduk,po=pov||sub==='p',
 mode=(po||(!Wj.length&&!Ou.length&&pr))?'p':Wj.length>1?'m':'s',
 M={mode:mode,pov:pov,people:[],chips:[],loose:false,nC:0,nO:0,ai:false,prod:pr,slotP:po,isi:{},order:[],lead:'i-spark',hasRef:false,
  verb:hold==='dipakai'?'pakai produk':hold==='hanger'?'bawa produk':hold==='tangan'?'pegang produk':'bersama produk'},
 chip=function(i,l,t){M.chips.push({i:i,l:l,t:t})};
 if(mode==='p'){
  M.people.push({t:'p',name:'Foto produk',c:pk(fP[0])});
 }else if(mode==='m'){
  var wr=pasang(Wj,Ou);
  Wj.forEach(function(r,i){
   var n=r.mcN||i+1,oi=wr.indexOf(n),o=oi>-1?Ou[oi]:null,h=Pr.filter(function(x){return x.holder===n})[0];
   M.people.push({t:'c',n:n,name:'Karakter '+n,c:pk(fW[i]),o:o?{n:'Outfit '+(o.mcN||oi+1),p:pk(fO[oi])}:null,b:h?(pk(fP[Pr.indexOf(h)])||'1'):''});
  });
  M.loose=Pr.some(function(x){return!x.holder});
  M.nC=Wj.length;M.nO=Ou.length;
 }else{
  var c=Wj.length>0,o2=Ou.length>0,rnd=o2&&Ou[0].type==='outfit_random';
  M.nC=c?1:0;M.nO=Ou.length;M.ai=rnd;
  if(c||o2)M.people.push({t:c?'c':'f',name:c?'Karakter':'Tanpa wajah',c:c?pk(fW[0]):'',o:o2?{n:rnd?'Outfit AI':'Outfit',p:rnd?'':pk(fO[0])}:null,b:pr?(pk(fP[0])||'1'):''});
 }
 if(Ps.length)chip('i-pose','Pose dari foto','Pose');
 else if(pl&&sub!=='p'&&!pov)chip(ico('pose')||IC.pose,pl,'Pose');
 if(lL)chip(ico('lokasi')||IC.lokasi,lL,'Lokasi');else if(Lk.length)chip(IC.lokasi,'Lokasi dari foto','Lokasi');
 if(cL)chip(ico('cahaya')||IC.cahaya,cL,'Pencahayaan');
 if(aL)chip(ico('angle')||IC.angle,aL.split(' — ')[0],'Sudut kamera');
 if(mL)chip(ico('mood')||IC.mood,mL,'Mood');
 M.isi={char:mode!=='p'&&Wj.length>0,outfit:mode!=='p'&&Ou.length>0,produk:mode==='p'||pr,pose:!!(Ps.length||(pl&&sub!=='p'&&!pov)),lokasi:!!(lL||Lk.length),cahaya:!!cL,angle:!!aL,mood:!!mL};
 M.order=urutan(mode==='m');
 M.lead=Lk.length?'i-pin':Ps.length?'i-pose':'i-spark';
 M.hasRef=M.people.length>0||Lk.length>0||Ps.length>0||M.chips.length>0;
 return M;
}
/* satu bulatan: ikon, atau foto gambaran kalau ada (fotonya dipasang lewat style setelah innerHTML karena berisi tanda kutip) */
function av(ic,k,ph,cls,lab){
 return'<span class="kps-av'+(ph?' ph':'')+(cls?' '+cls:'')+'" data-k="'+k+'"'+(ph?' data-ph="'+esc(ph)+'"':'')+(lab?' role="img" aria-label="'+esc(lab)+'"':'')
  +'><svg class="kps-g" viewBox="0 0 32 32" aria-hidden="true"><use href="#'+ic+'"/></svg></span>';
}
/* karakter (bulat besar) + outfit (bulat kecil menempel di kanan bawah) + produk (lencana di kiri bawah) */
function duo(m,i,sp){
 var k=sp+i,h='<span class="kps-duo'+(m.t==='p'||(m.t==='f'&&!m.b)?' solo':'')+'">',bp=m.b&&m.b!=='1'?m.b:'';
 if(m.t==='p')return h+av('i-bag',k+'p',m.c,'c')+'</span>';
 h+=m.t==='f'?av('i-shirt',k+'f',m.o&&m.o.p,'c'):av('i-char',k+'c',m.c,'c');
 if(m.t==='c')h+='<span class="o">'+(m.o?av('i-shirt',k+'o',m.o.p):av('i-shirt',k+'e','','empty'))+'</span>';
 if(m.b)h+='<span class="p">'+av('i-bag',k+'b',bp)+'</span>';
 return h+'</span>';
}
/* satu baris daftar (kotak terbuka) */
function baris(M,m,i){
 var L=M.people.length,nx=M.people[(i+1)%L],k='b'+i,left,
 h,ex=m.b?'<small>'+esc(M.verb)+'</small>':'';
 left=m.t==='p'?av('i-bag',k+'p',m.c,''):m.t==='f'?av('i-shirt',k+'f',m.o&&m.o.p,''):av('i-char',k+'c',m.c,'',m.name);
 h='<div class="kps-row">'+left+'<span class="kps-who"><b>'+esc(m.name)+'</b>'+ex+'</span>';
 if(m.t==='p')return h+(M.pov?'<span class="kps-link">dipegang tangan (POV)</span>':'')+'</div>';
 if(m.t==='f')return h+'<span class="kps-link">'+(m.o&&m.o.n==='Outfit AI'?'outfit AI':'cuma outfit')+'</span></div>';
 if(!m.o)return h+'<span class="kps-link"></span><b class="no">Belum ada outfit</b>'+av('i-shirt',k+'e','','empty')+'</div>';
 h+='<span class="kps-link">memakai</span><b>'+esc(m.o.n)+'</b>';
 var oa=av('i-shirt',k+'o',m.o.p,'',m.o.n);
 if(M.mode==='m'&&L>1&&nx&&nx!==m)return h+'<button type="button" class="o" data-kps="swapone" data-a="'+m.n+'" data-b="'+nx.n+'" aria-label="Tukar '+esc(m.o.n)+' dengan karakter lain">'+oa+'</button></div>';
 return h+'<span class="o">'+oa+'</span></div>';
}
function isiKotak(M){
 var h='',a=M.chips.slice();
 if(M.people.length){
  h+='<div class="kps-cast">'+M.people.map(function(m,i){return baris(M,m,i)}).join('')+'</div>';
  if(M.mode==='m'&&M.people.filter(function(m){return m.o}).length>1)h+='<div class="kps-swaprow"><button type="button" class="kps-swap" data-kps="swap">'+SWAP+'Tukar outfit</button></div>';
 }
 if(M.loose)a.unshift({i:'i-bag',l:'Produk',t:'Produk'});
 if(a.length)h+='<ul class="kps-scene">'+a.map(function(x){
  return'<li title="'+esc(x.t)+'" aria-label="'+esc(x.t+': '+x.l)+'"><svg class="kps-g" viewBox="0 0 32 32" aria-hidden="true"><use href="#'+esc(x.i)+'"/></svg><span>'+esc(x.l)+'</span></li>';
 }).join('')+'</ul>';
 if(M.order.length>1)h+='<p class="kps-order">Urutan upload foto di Flow: '+esc(M.order.join(', '))+'.</p>';
 return h||'<p class="kps-order kps-hint">Pilih bahan foto di bawah. Daftarnya muncul di sini.</p>';
}
/* ringkasan satu baris; spasi di dalam tiap butir dikunci (nbsp) supaya kalimat tidak terpotong di tengah saat layar sempit */
function ringkas(M){
 if(!M.hasRef)return'Belum ada bahan';
 var a=[],n=M.chips.length;
 if(M.mode==='p')a.push(M.pov?'Foto produk (POV)':'Foto produk');
 else if(M.nC){a.push(M.nC+' karakter');a.push(M.nO?(M.ai?'outfit AI':M.nO+' outfit'):'belum ada outfit')}
 else if(M.nO)a.push(M.ai?'Outfit AI tanpa wajah':'Outfit tanpa wajah');
 if(M.mode!=='p'&&M.prod&&(M.nC||M.nO))a.push('produk');
 if(n)a.push(n===1?M.chips[0].l:n+' pengaturan');
 return a.map(function(s){return String(s).replace(/ /g,' ')}).join(', ');
}
function setBuka(on){
 var w=$('kps-w'),c=w&&w.querySelector('.kps-card'),h=c&&c.querySelector('.kps-head');if(!h)return;
 buka=!!on;c.classList.toggle('open',buka);h.setAttribute('aria-expanded',buka?'true':'false');
}
function klik(e){
 var t=e.target&&e.target.closest?e.target.closest('[data-kps]'):null;if(!t)return;
 var a=t.getAttribute('data-kps'),mc=window.__mc;
 if(a==='toggle'){setBuka(!buka);return}
 if(!mc)return;
 if(a==='swap'&&mc.rotateWearers)mc.rotateWearers();
 else if(a==='swapone'&&mc.swapWearers)mc.swapWearers(+t.getAttribute('data-a'),+t.getAttribute('data-b'));
}
function kerangka(w){
 w.innerHTML='<div class="kps-wrap"><section class="kps-card" aria-label="Prompt kamu">'
  +'<button type="button" class="kps-head" data-kps="toggle" aria-expanded="false" aria-controls="kps-body"><span class="kps-stack" aria-hidden="true"></span>'
  +'<span class="kps-tx"><b class="kps-ttl">Prompt kamu</b><small class="kps-sub"></small></span><span class="kps-chv" aria-hidden="true">'+CHEV+'</span></button>'
  +'<div class="kps-fold"><div><div class="kps-in" id="kps-body"></div></div></div></section>'
  +'<div class="kps-bar" aria-hidden="true"></div></div>';
 w.addEventListener('click',klik);
 setBuka(buka);
}
function render(){
 var w=$('kps-w');if(!w||typeof FS==='undefined')return;
 if(window.pbLokPose)window.pbLokPose();
 PHT={};PHN=0;
 var M=model(),sig=JSON.stringify(M);
 if(w.dataset.sig===sig)return;w.dataset.sig=sig;
 if(!w.firstElementChild)kerangka(w);
 var st=w.querySelector('.kps-stack');
 st.className='kps-stack'+(M.people.length>2?' many':'');
 st.innerHTML=M.people.length?M.people.map(function(m,i){return duo(m,i,'s')}).join(''):'<span class="kps-duo solo">'+av(M.lead,'s0','','empty c')+'</span>';
 w.querySelector('.kps-sub').textContent=ringkas(M);
 $('kps-body').innerHTML=isiKotak(M);
 w.querySelector('.kps-bar').innerHTML=(M.slotP?SLOT_P:SLOT).map(function(k){return'<i'+(M.isi[k]?' class="on"':'')+'></i>'}).join('');
 [].forEach.call(w.querySelectorAll('[data-ph]'),function(e){var p=PHT[e.getAttribute('data-ph')];if(p)e.style.backgroundImage=p});
 /* bulatan yang baru muncul "melompat" sebentar (yang sudah ada sebelumnya diam) */
 var now={};
 [].forEach.call(w.querySelectorAll('[data-k]'),function(e){var k=e.getAttribute('data-k');now[k]=1;if(prev&&!prev[k])e.classList.add('kps-pop')});
 prev=now;
}
window.pstSync=render;
var kf=$('foto'),kb=$('pfa-bar'),kw=$('kps-w');
if(kw&&kf)kf.insertBefore(kw,kb?kb.nextSibling:kf.firstChild);
render();
})();
