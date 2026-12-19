// fitur/video-skrip-referensi-milik-user.js — (dulu js/43-pb-refscript.js) dipindah dari <script id="pb-refscript-js"> di index.html lama (baris 41551).
// SKRIP BUATAN USER: halaman "Bikin Skrip Mu Sendiri", "Album Skripku", dan dialog pilihan sumber skrip saat Generate Prompt.
// (30 Nov 2026, permintaan user)
//  - Pintu masuk: tab Akun & Panduan -> kartu "Bikin Skrip Mu Sendiri" (#pb-refscript-card di index.html) -> halaman #pb-ms-page (dibangun di sini).
//  - 2 versi: "1 Suara" (Start Frame, Raw Asset, POV Produk Pakai Skrip; durasi 16 / 24 detik) dan "Percakapan 2 Suara" (2 karakter, 4 dialog per kolom).
//  - Kolom skrip meniru kartu "Tulis Manual Sendiri" (kelas rsC-* di app.css, penghitung kata, 4 baris dialog lewat _vbDuaAttachRows).
//  - Skrip tersimpan di "Album Skripku": hanya skrip buatan user, tanpa contoh bawaan, tanpa tombol salin.
//  - (1 Des 2026, permintaan user) Simpan ke Album Skripku dari kolom skrip = IKON kecil di kartu CTA, semua jalur (hasil AI, multi-mode, Tulis Manual).
//    Ikonnya sprite #ic-album-skrip di index.html, sama dengan ikon judul "Album Skripku" (lihat _vbBuildEditableCard di video-revisi-skrip.js).
//  - (1 Des 2026, perbaikan bug) Skrip buatan user hanya DIPAKAI di Start Frame, Raw Asset, POV Produk Pakai Skrip, dan 2 Suara (modeBoleh).
//    Percobaan juga membuat skrip, tapi tetap pakai bawaan aplikasi dan tanpa dialog.
//  - Pilihan sumber contoh tidak lagi diatur di tab Akun. Setelah klik Generate Prompt muncul dialog 3 pilihan: pbPilihSumberSkrip(),
//    dipanggil vbGenerateBulkAI() di video-bulk-ai.js (antrean "Atur Mode Produk": dipanggil sekali di awal oleh video-atur-mode-produk.js).
// Data (format tidak berubah, jadi simpanan lama tetap terbaca & sinkron cloud):
//  - pb_user_scripts_v1 = [{id,mode:'16'|'24'|'dua',produk,text:'hook: ..\nstory: ..\ncta: ..',ts}]  (2 suara: 4 dialog dipisah ' || ')
//  - pb_ref_source_v1 = 'builtin' | 'own', pb_ref_mix_v1 = '1' | '0'  (ditulis dialog Generate). Mode efektif: 'builtin' | 'own' | 'mix'.
//  - pb_myscript_draft_v1 = isian halaman yang belum disimpan (hanya di HP ini).
// Aksen/nada: skrip user dipakai apa adanya (combo kosong), belum dibedakan per aksen.
// CATATAN: jangan beri atribut id ke kolom isian halaman ini; umum-draft-otomatis.js memotret semua field ber-id di dalam #app-shell.
(function(){
  var K='pb_user_scripts_v1',S='pb_ref_source_v1',X='pb_ref_mix_v1',D='pb_myscript_draft_v1',MAX=30,_c=null,_ck='',_m=null,_mk='',_mb=null;
  var DESKRIPSI='Isi skrip dialognya, nanti kami akan pelajari strukturnya supaya skrip yang dihasilkan bakalan sesuai dengan yang kamu mau.';
  var NM={'16':'16 detik','24':'24 detik','dua':'Percakapan 2 Suara'}; // dipakai di kalimat
  var TAG={'16':'1 suara · 16 dtk','24':'1 suara · 24 dtk','dua':'2 suara'}; // label kecil di album
  // Susunan kolom per jenis skrip: sama dengan kartu Tulis Manual Sendiri. ph = nomor contoh di VB_MANUAL_PLACEHOLDERS.
  var KOLOM={
    '16':[{k:'hook',j:'Hook + Story',s:'masalah + solusi',ph:0},{k:'cta',j:'CTA Keranjang',s:'ajakan',ph:2}],
    '24':[{k:'hook',j:'Hook',s:'stop scroll + masalah',ph:0},{k:'story',j:'Cerita Produk',s:'jadi solusi',ph:1},{k:'cta',j:'CTA Keranjang',s:'ajakan',ph:2}],
    'dua':[{k:'hook',j:'Hook + Story',s:'masalah + solusi'},{k:'cta',j:'CTA Keranjang',s:'ajakan'}]
  };

  // ───────── Penyimpanan ─────────
  function load(){try{var a=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(a)?a.filter(function(x){return x&&typeof x.text==='string'&&x.text&&x.id;}):[];}catch(e){return [];}}
  function put(a){localStorage.setItem(K,JSON.stringify(a));if(typeof pbCloudQueue==='function')pbCloudQueue(K);}
  function src(){try{return localStorage.getItem(S)==='own'?'own':'builtin';}catch(e){return 'builtin';}}
  function mix(){try{return localStorage.getItem(X)==='1';}catch(e){return false;}}
  function eff(){return src()!=='own'?'builtin':(mix()?'mix':'own');} // mode efektif
  function mode(){try{return _vbIsDua()?'dua':(_vb16()?'16':'24');}catch(e){return '24';}}
  function modeBoleh(){try{return /^(satu|kp|aset|dua)$/.test(VB.refMode);}catch(e){return false;}} // mode yang boleh MEMAKAI skrip user
  function punyaMode(a,m){return a.filter(function(x){return x.mode===m;});}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function flat(t,dua){t=String(t||'').replace(/\r/g,'').trim();return dua?t.split('\n').map(function(l){return l.trim();}).filter(Boolean).join(' || '):t.replace(/\s+/g,' ');}
  function toast(t,k){try{showToast(t,k);}catch(e){}}
  // 2 suara: 4 baris dialog dengan posisi terjaga (baris kosong di tengah tidak menggeser penutur).
  function barisDua(t){
    if(typeof _vbDuaLinesPos==='function')return _vbDuaLinesPos(t);
    return String(t||'').split(/\s*\|\|\s*|\r?\n/).map(function(l){return l.trim();});
  }
  // Kolom dianggap lengkap: 1 suara = ada isinya; 2 suara = keempat dialog terisi.
  function lengkap(m,v){
    if(m!=='dua')return !!String(v||'').trim();
    var L=barisDua(v);return L.length===4&&L.every(function(l){return !!l;});
  }
  // P = [['hook',teks],['story',teks],['cta',teks]] yang sudah dirapikan. Hasil: {ok,item} atau {ok:false,sebab:'dobel'|'penuh'}.
  function tambah(m,nama,P){
    var text=P.map(function(p){return p[0]+': '+p[1];}).join('\n'),a=load();
    if(a.some(function(x){return x.mode===m&&x.text===text;}))return {ok:false,sebab:'dobel'};
    if(punyaMode(a,m).length>=MAX)return {ok:false,sebab:'penuh'};
    var it={id:'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),mode:m,produk:String(nama||'').trim().slice(0,80),text:text,ts:Date.now()};
    a.push(it);put(a);
    return {ok:true,item:it};
  }
  function pesanGagal(m,sebab){
    return sebab==='dobel'?'Skrip ini sudah ada di Album Skripku':'Album Skripku untuk '+NM[m]+' sudah penuh (maksimal '+MAX+'). Hapus yang lama dulu';
  }

  // ───────── Dipakai prompt AI (_vbRefOpts di video-contoh-skrip-referensi.js) ─────────
  // Contoh milik user untuk durasi aktif (null = pakai bawaan). Array di-cache supaya identitasnya stabil (bag pengacak tidak ke-reset).
  // ambilBawaan = fungsi (atau array) yang memberi daftar bawaan untuk durasi aktif; hanya dipanggil saat mode 'mix'.
  window.pbUserRefOpts=function(ambilBawaan){
    var e=eff();
    if(e==='builtin'||!modeBoleh())return null;
    var m=mode(),a=punyaMode(load(),m);
    if(!a.length)return null;
    var k=m+'|'+a.map(function(x){return x.id;}).join(',');
    if(!_c||_ck!==k){_ck=k;_c=a.map(function(x,i){return {nama:'Skrip Saya '+(i+1),def:x.text,combo:{},own:1};});_m=null;}
    if(e==='own')return _c;
    var bl=[];try{bl=(typeof ambilBawaan==='function'?ambilBawaan():ambilBawaan)||[];}catch(er){bl=[];}
    if(!bl.length)return _c; // durasi ini belum punya contoh bawaan: cuma skrip user
    if(!_m||_mk!==k||_mb!==bl){_mk=k;_mb=bl;_m=_c.concat(bl);}
    return _m;
  };
  window.pbUserRefActive=function(){return !!window.pbUserRefOpts();};
  // Awalan kunci memo _vbRefMemoKey(): beda untuk 'own' dan 'mix' supaya nomor opsi yang diingat tidak tertukar.
  window.pbUserRefTag=function(){
    if(eff()==='builtin'||!modeBoleh())return '';
    if(!punyaMode(load(),mode()).length)return '';
    return eff()==='mix'?'mix|':'own|';
  };

  // ───────── Tombol ikon "simpan ke Album Skripku" di kartu CTA ─────────
  function ikon(id){return '<svg class="icon" aria-hidden="true"><use href="#'+id+'"></use></svg>';}
  function tandaiTersimpan(b){
    b.classList.add('pb-ms-ok');b.innerHTML=ikon('ic-check');clearTimeout(b._t);
    b._t=setTimeout(function(){b.classList.remove('pb-ms-ok');b.innerHTML=ikon('ic-album-skrip');},1500);
  }
  window.pbSaveScriptFromCard=function(idx){
    try{
      var base=Math.floor(idx/3)*3,N=['hook','story','cta'],P=[];
      // Jenis skrip dibaca dari stempel kartu (dipasang saat kartu dibuat), bukan dari pengaturan sekarang: sesudah antrean
      // "Atur Mode Produk" selesai, pengaturan kembali ke mode awal padahal kartu di layar masih milik mode grup terakhir.
      var _w0=document.getElementById('vb-ta-wrap-'+(base+2)),_cm=_w0&&_w0.dataset?_w0.dataset.refMode:'';
      var m=KOLOM.hasOwnProperty(_cm)?_cm:mode();
      var dua=m==='dua';
      for(var j=0;j<3;j++){
        if(N[j]==='story'&&m!=='24'){ // 16 detik & 2 suara: slot Story harus kosong
          var s=document.getElementById('vb-bulk-script-'+(base+j));
          if(s&&String(s.value||'').trim()){toast('Isi kartu ini sudah tidak cocok dengan durasinya. Buat ulang skripnya dulu, baru simpan','error');return;}
          continue;
        }
        var w=document.getElementById('vb-ta-wrap-'+(base+j)),ta=document.getElementById('vb-bulk-script-'+(base+j));
        if(w&&w.classList.contains('vb-ta-loading')){toast('Tunggu skrip selesai ditulis dulu ya','info');return;}
        var mentah=ta?ta.value:'';
        if(!lengkap(m,mentah)){toast(dua?'Isi dulu keempat dialog di kartu Hook + Story dan CTA sebelum menyimpan':(m==='24'?'Isi dulu Hook, Story, dan CTA sebelum menyimpan':'Isi dulu Hook dan CTA sebelum menyimpan'),'error');return;}
        P.push([N[j],dua?barisDua(mentah).join(' || '):flat(mentah,false)]);
      }
      var it=(typeof VB_BULK_ITEMS!=='undefined'&&VB_BULK_ITEMS[base])||{},nm=String(it.produk||'').trim();
      if(!nm){var mi=document.getElementById('vb-manual-nama-'+Math.floor(base/3));nm=mi?String(mi.value||'').trim():'';}
      var r=tambah(m,nm,P);
      if(!r.ok){toast(pesanGagal(m,r.sebab),r.sebab==='dobel'?'info':'error');return;}
      var btn=document.getElementById('vb-save-script-'+idx);
      if(btn)tandaiTersimpan(btn);
      toast('Skrip tersimpan di Album Skripku','success');
    }catch(e){toast('Skrip belum bisa disimpan, coba lagi','error');}
  };

  // ───────── Dialog pilihan sumber skrip setelah klik Generate Prompt ─────────
  // Jenis skrip yang akan dibuat sekarang. Antrean "Atur Mode Produk" bisa berisi beberapa mode sekaligus.
  function jenisAkanDibuat(){
    var out=[],pm=window.PB_PM;
    function isi(m){if(out.indexOf(m)<0)out.push(m);}
    isi(mode()); // grup yang sedang dijalankan (VB sudah dipindah ke mode grup ini)
    if(pm&&pm.queue&&pm.queue.length>1){
      var dur=(pm.snap&&pm.snap.fz&&pm.snap.fz.dur)||(typeof VB!=='undefined'&&VB.durasi);
      pm.queue.slice(1).forEach(function(g){isi(g==='dua'?'dua':(dur===16?'16':'24'));});
    }
    return out;
  }
  function lewatiDialog(){
    // Antrean "Atur Mode Produk": sudah ditanya di awal antrean (sudahPilih), dan grup ke-2 dst. jalan otomatis memakai pilihan yang sama.
    try{var pm=window.PB_PM;if(pm&&(pm.sudahPilih||(pm.queue&&pm.total&&pm.queue.length<pm.total)))return true;}catch(e){}
    // Selama tur panduan pemula jangan ada dialog tambahan.
    try{if(typeof pbTourVideoScriptActive!=='undefined'&&pbTourVideoScriptActive)return true;}catch(e){}
    return !!(document.body&&document.body.classList.contains('pb-tour-active'));
  }
  function simpanPilihan(p){
    try{
      var s=p==='builtin'?'builtin':'own',berubah=localStorage.getItem(S)!==s;
      localStorage.setItem(S,s);
      localStorage.setItem(X,p==='mix'?'1':'0');
      if(berubah&&typeof pbCloudQueue==='function')pbCloudQueue(S);
    }catch(e){}
  }
  function tampilDialog(ada,kosong,semua){
    return new Promise(function(selesai){
      var jumlah=ada.map(function(m){return punyaMode(semua,m).length+' skrip untuk '+NM[m];}).join(' dan ');
      var catatan=[];
      if(kosong.length)catatan.push('Belum ada skripmu untuk '+kosong.map(function(m){return NM[m];}).join(' dan ')+', jadi bagian itu tetap pakai bawaan aplikasi.');
      var bawaan24Kosong=false;try{bawaan24Kosong=!VB_REFERENCE_OPTIONS.length;}catch(e){}
      if(bawaan24Kosong&&ada.indexOf('24')>-1)catatan.push('Untuk 24 detik, aplikasi belum punya contoh bawaan. Pilihan 2 berarti AI menulis tanpa contoh, dan pilihan 3 hasilnya sama dengan pilihan 1.');
      function opsi(no,nilai,judul,ket){return '<button type="button" class="pb-ms-opt" data-pilih="'+nilai+'"><i aria-hidden="true">'+no+'</i><span><b>'+judul+'</b><small>'+ket+'</small></span></button>';}
      var ov=document.createElement('div');ov.className='confirm-overlay pb-ms-ask';
      ov.innerHTML='<div class="confirm-box pb-ms-ask-box" role="dialog" aria-modal="true" aria-labelledby="pb-ms-ask-judul" tabindex="-1">'
        +'<h4 id="pb-ms-ask-judul">Mau pakai skrip yang mana?</h4>'
        +'<p>Di Album Skripku ada '+esc(jumlah)+'.</p>'
        +opsi(1,'own','Pakai skrip buatan kamu','AI mempelajari struktur skripmu')
        +opsi(2,'builtin','Skrip bawaan aplikasi','AI memakai contoh dari aplikasi')
        +opsi(3,'mix','Campur bawaan dan buatanmu','Diacak dari skripmu dan contoh aplikasi')
        +(catatan.length?'<div class="pb-ms-ask-note">'+catatan.map(esc).join('<br>')+'</div>':'')
        +'<button type="button" class="pb-ms-ask-x" data-pilih="">Batal</button></div>';
      var beres=false;
      function tutup(v){if(beres)return;beres=true;document.removeEventListener('keydown',tombol,true);ov.remove();selesai(v);}
      function tombol(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();tutup('');}}
      ov.addEventListener('click',function(e){
        if(e.target===ov){tutup('');return;}
        var b=e.target.closest('[data-pilih]');if(b)tutup(b.getAttribute('data-pilih'));
      });
      document.addEventListener('keydown',tombol,true);
      document.body.appendChild(ov);
      try{ov.firstChild.focus({preventScroll:true});}catch(e){}
    });
  }
  var _dialogTerbuka=false;
  // Dipanggil vbGenerateBulkAI(), dan pembungkusnya di video-atur-mode-produk.js saat antrean beda mode dimulai (diminta = daftar jenis antreannya).
  // Hasil: true (langsung lanjut, tanpa dialog) atau Promise<boolean> (false = user menekan Batal).
  window.pbPilihSumberSkrip=function(diminta){
    try{
      if(typeof VB_REFERENCE_IN_PROMPT!=='undefined'&&!VB_REFERENCE_IN_PROMPT)return true; // 11 Des 2026: contoh tidak dikirim ke AI, jadi tidak ada pilihan sumber skrip
      if(lewatiDialog())return true;
      if(!(diminta&&diminta.length)&&!modeBoleh())return true; // Percobaan: langsung pakai bawaan, tanpa dialog
      var a=load();
      if(!a.length)return true;
      var jenis=diminta&&diminta.length?diminta.filter(function(m,i){return diminta.indexOf(m)===i;}):jenisAkanDibuat(),ada=[],kosong=[];
      jenis.forEach(function(m){(punyaMode(a,m).length?ada:kosong).push(m);});
      if(!ada.length){
        toast('Album Skripku belum punya skrip untuk '+jenis.map(function(m){return NM[m];}).join(' dan ')+', jadi dipakai bawaan aplikasi','info');
        return true;
      }
      if(_dialogTerbuka)return Promise.resolve(false); // tombol Generate tertekan 2x
      _dialogTerbuka=true;
      return tampilDialog(ada,kosong,a).then(function(p){
        _dialogTerbuka=false;
        if(!p)return false;
        simpanPilihan(p);
        return true;
      });
    }catch(e){console.warn('[pbPilihSumberSkrip]',e);return true;} // dialog tidak boleh sampai menghalangi generate
  };

  // ───────── Halaman "Bikin Skrip Mu Sendiri" ─────────
  var DR=null,_posisi=0;
  function drafKosong(){return {v:'satu',d:'16',satu:{nama:'',hook:'',story:'',cta:''},dua:{nama:'',hook:'',cta:''}};}
  function drafMuat(){
    var d=drafKosong();
    try{
      var o=JSON.parse(localStorage.getItem(D)||'null');
      if(o&&typeof o==='object'){
        if(o.v==='dua')d.v='dua';
        if(o.d==='24')d.d='24';
        ['satu','dua'].forEach(function(g){var s=o[g]||{};Object.keys(d[g]).forEach(function(k){if(typeof s[k]==='string')d[g][k]=s[k];});});
      }
    }catch(e){}
    return d;
  }
  function drafSimpan(){try{localStorage.setItem(D,JSON.stringify(DR));}catch(e){}}
  function jenisForm(){return DR.v==='dua'?'dua':DR.d;}
  function rentangKata(m){
    try{var r=m==='dua'?VB_DUA_WORD_RANGE:VB_FIXED_WORD_RANGE;if(r&&r.min)return r;}catch(e){}
    return m==='dua'?{min:23,max:25}:{min:24,max:27};
  }
  function hitungKata(t){
    if(typeof _vbWcNoParen==='function')return _vbWcNoParen(t);
    return String(t||'').replace(/\([^()]*\)/g,' ').trim().split(/\s+/).filter(Boolean).length;
  }
  function buat(tag,kelas){var e=document.createElement(tag);if(kelas)e.className=kelas;return e;}
  function $page(sel){var p=document.getElementById('pb-ms-page');return p?(sel?p.querySelector(sel):p):null;}

  function perbaruiKolom(kartu,ta,m){
    var r=rentangKata(m),n=hitungKata(ta.value),wc=kartu.querySelector('.pb-ms-wc');
    wc.textContent=n+'/'+r.min+'-'+r.max+' kata';
    wc.style.color=(n>=r.min&&n<=r.max)?'var(--green)':'var(--muted2)';
    kartu.classList.toggle('pb-ms-terisi',lengkap(m,ta.value));
  }
  function gambarForm(){
    var box=$page('.pb-ms-form');if(!box)return;
    var ver=DR.v,m=jenisForm(),isiDraf=DR[ver];
    [].forEach.call($page().querySelectorAll('[data-ver]'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-ver')===ver));});
    [].forEach.call($page().querySelectorAll('[data-dur]'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-dur')===DR.d));});
    $page('.pb-ms-dur').style.display=ver==='dua'?'none':'';
    box.innerHTML='';
    var grup=buat('div','rsC pb-ms-grup'),kepala=buat('div','rsC-head'),nama=buat('input','inp pb-ms-nama'),daftar=buat('div','rsC-cards');
    nama.type='text';nama.maxLength=80;nama.placeholder='Nama skrip (opsional), contoh: Skrip tas';
    nama.setAttribute('aria-label','Nama skrip (opsional)');nama.autocomplete='off';
    nama.value=isiDraf.nama;
    nama.oninput=function(){isiDraf.nama=nama.value;drafSimpan();};
    kepala.appendChild(nama);grup.appendChild(kepala);grup.appendChild(daftar);box.appendChild(grup);
    KOLOM[m].forEach(function(kol,i){
      var kartu=buat('div','rsC-card pb-ms-kartu'),atas=buat('div','rsC-top'),dalam=buat('div','rsC-in'),bungkus=buat('div','vb-ta-wrap'),meta=buat('div','rsC-meta'),wc=buat('div','pb-ms-wc');
      atas.innerHTML='<span class="rsC-mk"><b>'+(i+1)+'</b><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5L6.5 11.5L12.5 4.5"/></svg></span><div>'+esc(kol.j)+' <span>'+esc(kol.s)+'</span></div>';
      var ta=buat('textarea','inp pb-ms-input');
      if(m!=='dua'){
        ta.classList.add('pb-ms-ta'); // kurung ( ) ditangani video-isian-kurung.js lewat kelas ini
        ta.rows=4;ta.setAttribute('aria-label','Skrip '+kol.j);
        try{ta.placeholder=VB_MANUAL_PLACEHOLDERS[kol.ph]||'';}catch(e){}
      }
      bungkus.appendChild(ta);meta.appendChild(wc);dalam.appendChild(bungkus);dalam.appendChild(meta);
      kartu.appendChild(atas);kartu.appendChild(dalam);daftar.appendChild(kartu);
      if(m==='dua'){try{_vbDuaAttachRows(ta,bungkus,'pbms-'+kol.k);}catch(e){console.warn('[Bikin Skrip] baris dialog 2 suara gagal dipasang:',e);}}
      ta.value=isiDraf[kol.k]||'';
      ta.oninput=function(){isiDraf[kol.k]=ta.value;drafSimpan();perbaruiKolom(kartu,ta,m);};
      perbaruiKolom(kartu,ta,m);
    });
  }
  function arahkanKe(kartu,m,v){
    var t=null;
    if(m==='dua'){
      var L=barisDua(v),baris=kartu.querySelectorAll('textarea.vb-dua-line');
      for(var i=0;i<baris.length;i++){if(!L[i]){t=baris[i];break;}}
    }
    t=t||kartu.querySelector('textarea.vb-dua-line')||kartu.querySelector('textarea');
    try{t.focus({preventScroll:true});}catch(e){}
    try{t.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}
  }
  function simpanDariHalaman(){
    try{
      var ver=DR.v,m=jenisForm(),isiDraf=DR[ver],kartu=$page().querySelectorAll('.pb-ms-kartu'),P=[];
      for(var i=0;i<KOLOM[m].length;i++){
        var kol=KOLOM[m][i],v=kartu[i].querySelector('textarea.pb-ms-input').value;
        if(!lengkap(m,v)){
          toast(m==='dua'?'Isi dulu keempat dialog di kolom '+kol.j:'Isi dulu kolom '+kol.j,'error');
          arahkanKe(kartu[i],m,v);return;
        }
        P.push([kol.k,m==='dua'?barisDua(v).join(' || '):flat(v,false)]);
      }
      var r=tambah(m,isiDraf.nama,P);
      if(!r.ok){toast(pesanGagal(m,r.sebab),r.sebab==='dobel'?'info':'error');return;}
      isiDraf.nama='';KOLOM[m].forEach(function(kol){isiDraf[kol.k]='';});
      drafSimpan();
      try{if(document.activeElement)document.activeElement.blur();}catch(e){}
      gambarForm();gambarAlbum(r.item.id);
      toast('Skrip tersimpan di Album Skripku','success');
      var baru=$page('.pb-ms-baru');
      if(baru)setTimeout(function(){try{baru.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}},60);
    }catch(e){console.warn('[Bikin Skrip] gagal simpan:',e);toast('Skrip belum bisa disimpan, coba lagi','error');}
  }
  // Tombol 2x tekan: tekanan pertama minta konfirmasi (3 detik), tekanan kedua baru dijalankan.
  function yakin(b,teksYakin){
    if(b.getAttribute('data-siap')==='1'){clearTimeout(b._t);b.removeAttribute('data-siap');b.textContent=b.getAttribute('data-teks');return true;}
    b.setAttribute('data-siap','1');b.setAttribute('data-teks',b.textContent);b.textContent=teksYakin;
    b._t=setTimeout(function(){b.removeAttribute('data-siap');b.textContent=b.getAttribute('data-teks');},3000);
    return false;
  }
  function kosongkan(b){
    var m=jenisForm(),isiDraf=DR[DR.v];
    if(!isiDraf.nama&&!KOLOM[m].some(function(kol){return !!isiDraf[kol.k];}))return;
    if(!yakin(b,'Yakin kosongkan?'))return;
    isiDraf.nama='';KOLOM[m].forEach(function(kol){isiDraf[kol.k]='';});
    drafSimpan();gambarForm();
  }

  // ───────── Album Skripku (hanya skrip buatan user) ─────────
  // Pecah teks simpanan ('hook: ...\ncta: ...') jadi bagian-bagian.
  function parts(t){
    var out=[];
    String(t||'').split('\n').forEach(function(l){
      var m=/^\s*(hook|story|cta)\s*:\s*([\s\S]*)$/i.exec(l);
      if(m){out.push({k:m[1].toLowerCase(),v:m[2].trim()});}
      else if(l.trim()){if(out.length)out[out.length-1].v+=' '+l.trim();else out.push({k:'',v:l.trim()});}
    });
    return out;
  }
  function judulBagian(m,k){
    var l=KOLOM[m]||KOLOM['24'];
    for(var i=0;i<l.length;i++){if(l[i].k===k)return l[i].j;}
    return 'Skrip';
  }
  function dialogHtml(v){
    return barisDua(v).map(function(l,i){
      var luar=(typeof _vbDuaRole==='function'?_vbDuaRole(i,_vbDuaStart(v))==='off':i%2===0); // penutur bergantian; siapa duluan mengikuti tag #utama (tanpa tag = luar layar duluan)
      return '<div class="pb-ms-dialog '+(luar?'off':'on')+'"><span>'+(luar?'Luar layar':'Karakter utama')+'</span>'+esc(l)+'</div>';
    }).join('');
  }
  function gambarAlbum(idBaru){
    var box=$page('.pb-ms-album');if(!box)return;
    var a=load().sort(function(x,y){return (y.ts||0)-(x.ts||0);});
    $page('.pb-ms-jumlah').textContent=a.length+' skrip';
    // Ingat skrip yang sedang dibuka supaya tidak menutup sendiri setelah simpan/hapus.
    var buka={};[].forEach.call(box.querySelectorAll('details[open]'),function(d){buka[d.getAttribute('data-id')]=1;});
    if(!a.length){box.innerHTML='<div class="pb-ms-hampa">Album masih kosong. Skrip yang kamu simpan akan muncul di sini.<br>Dari kartu skrip, tekan ikon '+ikon('ic-album-skrip')+' di bagian CTA.</div>';return;}
    box.innerHTML=a.map(function(x){
      var ps=parts(x.text),id=esc(x.id);
      var isi=ps.map(function(p){
        return '<div class="pb-ms-bagian"><div class="pb-ms-bagian-j">'+esc(judulBagian(x.mode,p.k))+'</div>'
          +(x.mode==='dua'?dialogHtml(p.v):'<div class="pb-ms-bagian-t">'+esc(p.v)+'</div>')+'</div>';
      }).join('');
      var ringkas=x.text.replace(/^(hook|story|cta):\s*/gim,'').replace(/\s*\|\|\s*/g,' ').replace(/\s*\n\s*/g,' ');
      return '<div class="pb-ms-item'+(x.id===idBaru?' pb-ms-baru':'')+'">'
        +'<div class="pb-ms-item-atas"><div class="pb-ms-item-nama">'+esc(x.produk||'Tanpa nama')+'</div><span class="pb-ms-tag">'+esc(TAG[x.mode]||x.mode)+'</span></div>'
        +'<details data-id="'+id+'"'+(buka[x.id]?' open':'')+'><summary><span class="pb-ms-ringkas">'+esc(ringkas)+'</span><span class="pb-ms-lihat"></span></summary>'+isi+'</details>'
        +'<div class="pb-ms-item-bawah"><button type="button" class="pb-ms-hapus" data-hapus="'+id+'">Hapus</button></div></div>';
    }).join('');
  }

  function halaman(){
    var pg=$page();if(pg)return pg;
    var wrap=document.querySelector('#panduan > .wrap');if(!wrap)return null;
    pg=buat('div');pg.id='pb-ms-page';
    pg.innerHTML='<button type="button" class="pb-ms-kembali"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 6 9 12 15 18"/></svg>Kembali</button>'
      +'<div class="sec-title pb-ms-judul" role="heading" aria-level="2">Bikin Skrip Mu Sendiri</div>'
      +'<p class="sec-desc pb-ms-desk">'+esc(DESKRIPSI)+'</p>'
      +'<div class="pb-ms-versi" role="group" aria-label="Versi skrip">'
        +'<button type="button" data-ver="satu"><b>1 Suara</b><small>Start Frame · Raw Asset · POV Produk (Pakai Skrip)</small></button>'
        +'<button type="button" data-ver="dua"><b>Percakapan 2 Suara</b><small>2 karakter: yang tampil di layar dan suara dari luar layar</small></button>'
      +'</div>'
      +'<div class="pb-ms-dur" role="group" aria-label="Dipakai untuk video"><span>Dipakai untuk video</span>'
        +'<button type="button" data-dur="16">16 detik</button><button type="button" data-dur="24">24 detik</button></div>'
      +'<div class="pb-ms-form"></div>'
      +'<button type="button" class="btn pb-ms-simpan">Simpan ke Album Skripku</button>'
      +'<button type="button" class="reset-btn pb-ms-kosong">Kosongkan kolom</button>'
      +'<div class="rule"></div>'
      +'<div class="pb-ms-album-atas"><div class="sec-title pb-ms-album-judul" role="heading" aria-level="3">'+ikon('ic-album-skrip')+'Album Skripku</div><span class="pb-ms-jumlah"></span></div>'
      +'<div class="pb-ms-album"></div>';
    wrap.appendChild(pg);
    pg.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b||!pg.contains(b))return;
      if(b.classList.contains('pb-ms-kembali'))window.pbMySkripTutup();
      else if(b.hasAttribute('data-ver')){DR.v=b.getAttribute('data-ver');drafSimpan();gambarForm();}
      else if(b.hasAttribute('data-dur')){DR.d=b.getAttribute('data-dur');drafSimpan();gambarForm();}
      else if(b.classList.contains('pb-ms-simpan'))simpanDariHalaman();
      else if(b.classList.contains('pb-ms-kosong'))kosongkan(b);
      else if(b.hasAttribute('data-hapus')){
        if(!yakin(b,'Yakin hapus?'))return;
        try{var id=b.getAttribute('data-hapus');put(load().filter(function(x){return x.id!==id;}));toast('Skrip dihapus','info');}catch(er){toast('Belum bisa menghapus, coba lagi','error');}
        gambarAlbum();
      }
    });
    return pg;
  }
  // Yang digulir di app ini adalah .app-shell (bukan body). Pindah tanpa animasi.
  function gulirKe(y){
    var s=document.getElementById('app-shell')||document.scrollingElement;if(!s)return;
    var lama=s.style.scrollBehavior;s.style.scrollBehavior='auto';s.scrollTop=y;s.style.scrollBehavior=lama;
  }
  function posisiGulir(){var s=document.getElementById('app-shell')||document.scrollingElement;return s?s.scrollTop:0;}
  window.pbMySkripBuka=function(){
    var p=document.getElementById('panduan'),pg=halaman();if(!p||!pg)return;
    _posisi=posisiGulir();
    DR=drafMuat();
    p.classList.add('pb-ms-on');
    gambarForm();gambarAlbum();
    gulirKe(0);
  };
  window.pbMySkripTutup=function(){
    var p=document.getElementById('panduan');if(!p||!p.classList.contains('pb-ms-on'))return;
    p.classList.remove('pb-ms-on');
    gulirKe(_posisi);
  };

  // ───────── Gaya (ditanam dari sini supaya app.css tidak perlu diubah; semua kelas berawalan pb-ms-) ─────────
  function css(){
    if(document.getElementById('pb-ms-css'))return;
    var st=document.createElement('style');st.id='pb-ms-css';
    st.textContent=[
      // kartu pintu masuk di tab Akun & Panduan
      '.pb-ms-entry{display:flex;align-items:center;gap:13px;width:100%;margin:0 0 18px;padding:16px 14px 16px 16px;text-align:left;font:inherit;color:var(--text);cursor:pointer;background:var(--surface2);border:1px solid rgba(var(--pulse-rgb),.34);border-radius:var(--radius);-webkit-tap-highlight-color:transparent;}',
      '.pb-ms-entry:active{transform:scale(.985);}',
      '.pb-ms-entry-ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:20px;background:var(--accent-dim-bg);color:var(--accent-2);border:1px solid rgba(var(--pulse-rgb),.35);}',
      '.pb-ms-entry-tx{flex:1;min-width:0;display:block;}',
      '.pb-ms-entry-tx b{display:block;font-size:var(--fs-md2);font-weight:600;letter-spacing:-.2px;}',
      '.pb-ms-entry-tx small{display:block;margin-top:4px;font-size:var(--fs-sm);color:var(--muted);line-height:1.6;}',
      '.pb-ms-entry-go{flex:none;width:18px;height:18px;fill:none;stroke:var(--accent);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
      // pindah halaman di dalam tab
      '#pb-ms-page{display:none;}',
      '#panduan.pb-ms-on>.wrap>:not(#pb-ms-page){display:none!important;}',
      '#panduan.pb-ms-on #pb-ms-page{display:block;animation:pageIn .22s cubic-bezier(.22,1,.36,1) backwards;}',
      '.pb-ms-kembali{display:inline-flex;align-items:center;gap:4px;min-height:40px;margin:0 0 14px;padding:0 16px 0 10px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font:inherit;font-size:var(--fs-sm);cursor:pointer;}',
      '.pb-ms-kembali svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
      '.pb-ms-judul{font-size:var(--fs-xl);margin-bottom:6px;}',
      '.pb-ms-desk{margin-bottom:16px;}',
      // pilihan versi & durasi
      '.pb-ms-versi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;}',
      '.pb-ms-versi button{display:flex;flex-direction:column;justify-content:flex-start;gap:4px;min-width:0;padding:12px;text-align:left;font:inherit;color:var(--text);cursor:pointer;background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius);}',
      '.pb-ms-versi b{font-size:var(--fs-base);font-weight:600;line-height:1.35;}',
      '.pb-ms-versi small{font-size:var(--fs-2xs);color:var(--muted);line-height:1.5;}',
      '.pb-ms-versi button[aria-pressed="true"],.pb-ms-dur button[aria-pressed="true"]{background:var(--accent-dim-bg);border-color:rgba(var(--pulse-rgb),.5);box-shadow:0 0 0 1px rgba(var(--pulse-rgb),.14);}',
      '.pb-ms-versi button[aria-pressed="true"] b,.pb-ms-dur button[aria-pressed="true"]{color:var(--accent-2);}',
      '.pb-ms-dur{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px;}',
      '.pb-ms-dur span{font-size:var(--fs-sm);color:var(--muted);margin-right:2px;}',
      '.pb-ms-dur button{min-height:40px;padding:0 16px;font:inherit;font-size:var(--fs-sm);color:var(--text);cursor:pointer;background:var(--surface2);border:1px solid var(--border);border-radius:999px;}',
      // kolom skrip (rupa kartu mengikuti .rsC di app.css)
      '.pb-ms-grup>.rsC-head{display:flex;align-items:center;}',
      '.pb-ms-grup .pb-ms-nama{flex:1;min-width:0;}',
      '.pb-ms-grup>.rsC-cards{display:flex;flex-direction:column;}',
      '.pb-ms-wc{display:inline-flex;align-items:center;gap:7px;font:450 12.5px/1.3 \'Hanken Grotesk\',system-ui,sans-serif;color:var(--muted2);}',
      '.pb-ms-wc::before{content:"";width:6px;height:6px;transform:rotate(45deg);background:currentColor;flex:none;}',
      '.pb-ms-terisi .rsC-mk::before{border-color:var(--rsC-bd);background:var(--rsC-bg);box-shadow:0 0 14px rgba(var(--pulse-rgb),.55);transform:rotate(45deg) scale(1.05);}',
      '.pb-ms-terisi .rsC-mk b{opacity:0;}',
      '.pb-ms-terisi .rsC-mk svg{opacity:1;transform:none;}',
      '.pb-ms-simpan{margin-top:16px;}',
      // album
      '.pb-ms-album-atas{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;}',
      '.pb-ms-jumlah{flex:none;font-size:var(--fs-2xs);color:var(--accent);border:1px solid var(--accent-dim);border-radius:999px;padding:2px 10px;}',
      '.pb-ms-hampa{padding:20px 16px;text-align:center;font-size:var(--fs-sm);color:var(--muted);line-height:1.65;border:1px dashed var(--border-hi);border-radius:var(--radius);}',
      '.pb-ms-hampa .icon{width:16px;height:16px;color:var(--accent);vertical-align:-0.2em;}',
      '.pb-ms-album-judul{display:flex;align-items:center;gap:8px;margin:0;}',
      '.pb-ms-album-judul .icon{width:20px;height:20px;color:var(--accent);}',
      // ikon simpan di kolom skrip (kartu CTA)
      'body .copy-btn.pb-ms-savebtn{flex:none;justify-content:center;width:36px;height:36px;padding:0;border-radius:50%;color:var(--accent-2);background:transparent;border:1px solid var(--border-hi);-webkit-tap-highlight-color:transparent;}',
      'body .copy-btn.pb-ms-savebtn .icon{width:18px;height:18px;}',
      'body .copy-btn.pb-ms-savebtn:hover{color:var(--accent-2);background:transparent;border-color:rgba(var(--pulse-rgb),.65);box-shadow:none;text-shadow:none;}',
      'body .copy-btn.pb-ms-savebtn:hover::before{content:none;}',
      'body .copy-btn.pb-ms-savebtn:active{transform:scale(.92);background:var(--accent-dim-bg);}',
      'body .copy-btn.pb-ms-savebtn.pb-ms-ok{color:var(--green);background:var(--green-dim);border-color:rgba(52,211,153,.5);}',
      '.pb-ms-item{margin-bottom:10px;padding:13px 14px 10px;background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius);}',
      '.pb-ms-item.pb-ms-baru{border-color:rgba(var(--pulse-rgb),.65);box-shadow:0 0 0 3px rgba(var(--pulse-rgb),.13);}',
      '.pb-ms-item-atas{display:flex;align-items:center;gap:8px;}',
      '.pb-ms-item-nama{flex:1;min-width:0;font-size:var(--fs-base);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.pb-ms-tag{flex:none;font-size:var(--fs-2xs);color:var(--accent);border:1px solid var(--accent-dim);border-radius:999px;padding:1px 9px;}',
      '.pb-ms-item summary{display:block;margin-top:7px;cursor:pointer;list-style:none;-webkit-tap-highlight-color:transparent;}',
      '.pb-ms-item summary::-webkit-details-marker{display:none;}',
      '.pb-ms-ringkas{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:var(--fs-sm);color:var(--muted);line-height:1.6;overflow-wrap:anywhere;}',
      '.pb-ms-item details[open] .pb-ms-ringkas{display:none;}',
      '.pb-ms-lihat{display:inline-block;margin-top:4px;font-size:var(--fs-xs2);color:var(--accent);}',
      '.pb-ms-lihat::after{content:"Lihat lengkap";}',
      '.pb-ms-item details[open] .pb-ms-lihat::after{content:"Tutup";}',
      '.pb-ms-bagian{margin-top:8px;padding:10px 11px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-sm);}',
      '.pb-ms-bagian-j{margin-bottom:5px;font-size:var(--fs-2xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);}',
      '.pb-ms-bagian-t{font-size:var(--fs-sm);line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;}',
      '.pb-ms-dialog{margin-top:7px;padding-left:9px;border-left:3px solid var(--blue);font-size:var(--fs-sm);line-height:1.6;overflow-wrap:anywhere;}',
      '.pb-ms-dialog.on{border-left-color:var(--accent);}',
      '.pb-ms-dialog span{display:block;font-size:var(--fs-2xs);font-weight:600;color:var(--blue);}',
      '.pb-ms-dialog.on span{color:var(--accent);}',
      '.pb-ms-item-bawah{display:flex;justify-content:flex-end;margin-top:6px;}',
      '.pb-ms-hapus{min-height:36px;padding:0 14px;font:inherit;font-size:var(--fs-xs2);color:var(--muted);cursor:pointer;background:none;border:1px solid var(--border);border-radius:999px;}',
      '.pb-ms-hapus[data-siap="1"]{color:var(--red);border-color:var(--red);}',
      // dialog setelah Generate Prompt
      '.confirm-overlay.pb-ms-ask{z-index:10060;padding:18px;}',
      '.confirm-box.pb-ms-ask-box{max-width:360px;max-height:calc(100vh - 36px);overflow-y:auto;padding:20px 16px 6px;outline:none;}',
      '.pb-ms-ask-box p{margin-bottom:14px;}',
      '.pb-ms-opt{display:flex;align-items:center;gap:12px;width:100%;margin-bottom:8px;padding:12px 13px;text-align:left;font:inherit;color:var(--text);cursor:pointer;background:var(--surface2);border:1px solid var(--border-hi);border-radius:var(--radius);-webkit-tap-highlight-color:transparent;}',
      '.pb-ms-opt:hover,.pb-ms-opt:focus-visible{border-color:rgba(var(--pulse-rgb),.65);}',
      '.pb-ms-opt:active{transform:scale(.98);background:var(--accent-dim-bg);}',
      '.pb-ms-opt i{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:var(--fs-xs2);font-weight:700;color:var(--accent-2);background:var(--accent-dim-bg);border:1px solid rgba(var(--pulse-rgb),.4);}',
      '.pb-ms-opt span{display:block;min-width:0;}',
      '.pb-ms-opt b{display:block;font-size:var(--fs-base);font-weight:600;line-height:1.35;}',
      '.pb-ms-opt small{display:block;margin-top:2px;font-size:var(--fs-2xs);color:var(--muted);line-height:1.45;}',
      '.pb-ms-ask-note{margin:4px 2px 2px;text-align:left;font-size:var(--fs-2xs);color:var(--muted);line-height:1.6;}',
      '.pb-ms-ask-x{display:block;width:100%;min-height:44px;font:inherit;font-size:var(--fs-sm);color:var(--muted);cursor:pointer;background:none;border:0;}'
    ].join('\n');
    (document.head||document.documentElement).appendChild(st);
  }

  function init(){
    try{css();}catch(e){}
    // Menekan tab Akun & Panduan selalu kembali ke halaman utama tab itu.
    var sp=window.switchPage;
    if(typeof sp==='function'&&!sp.__pbMs){
      var w=function(id){var r=sp.apply(this,arguments);if(id==='panduan'){try{window.pbMySkripTutup();}catch(e){}}return r;};
      w.__pbMs=1;window.switchPage=w;
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
