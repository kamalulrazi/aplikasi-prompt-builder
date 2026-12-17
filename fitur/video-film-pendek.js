// fitur/video-film-pendek.js — "Bikin Film Pendek" (tab Akun & Panduan).
// User mengisi pemain dan dialog sekali, lalu dapat dua prompt:
//   1) foto storyboard  2) video (storyboard jadi foto 1).
// Dialog boleh diketik sendiri atau dibuat AI (Gemini): 1 detik = 1 baris = 3 kata. Gambar/video dibuat user di Google Flow.
// S.dialog = adegan 1, S.lanjut = daftar adegan lanjutan [{id,tutup,baris:[]}].
//
// ATURAN DARI USER (jangan diubah tanpa diminta):
//  - Kalimat di promptFoto()/promptVideo() adalah kalimat milik user. JANGAN tambah
//    instruksi apa pun. Yang boleh berubah hanya nomor foto, nama, deskripsi, dan dialog.
//    Format "deskripsi:", "dialog:", dan "musik:" (musik hanya di prompt video) dari contoh user.
//  - Prompt foto lanjutan adegan (promptLanjut) juga kalimat milik user: "lanjutkan adegan story board dari foto N yang kukirim",
//    N = storyboard = foto setelah semua pemain. Dialognya sendiri (S.lanjut), terpisah dari dialog adegan pertama.
//  - Video 8 detik = dialog maksimal 24 kata, dan setiap kata dialog diberi nomor.
//    Tulisan dalam (kurung) tidak dihitung.
//
// Kolom isian SENGAJA tidak diberi atribut `id`: umum-draft-otomatis.js memotret semua
// field ber-id di dalam #app-shell. Draf disimpan sendiri di pb_film_draft_v1 (teks saja;
// foto hanya pratinjau di layar dan tidak disimpan/dikirim ke mana pun).
(function(){
  var KATA_PER_DETIK=3, MAKS_KATA=24, MAKS_BARIS=8, MAKS_PEMAIN=6, KUNCI='pb_film_draft_v1';
  var halaman=null, S=null, foto={}, fotoLokasi='', prompts=[], SIBUK=false, galatAI='';

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

  // ── data ────────────────────────────────────────────────────────
  function kosong(){return {urut:3,pemain:[{id:1,nama:''},{id:2,nama:''}],dialog:[{id:3,siapa:1,teks:''}],tahap:'isi',jadi:false,lanjut:[]};}
  function muat(){
    try{
      var d=JSON.parse(localStorage.getItem(KUNCI));
      if(d&&Array.isArray(d.pemain)&&Array.isArray(d.dialog)&&d.pemain.length&&d.dialog.length
        &&d.pemain.every(function(p){return p&&typeof p.nama==='string';})
        &&d.dialog.every(function(x){return x&&typeof x.teks==='string'&&d.pemain.some(function(p){return p.id===x.siapa;});})){
        var L=Array.isArray(d.lanjut)?d.lanjut:[];
        if(L[0]&&!L[0].baris)L=[{id:(d.urut=(d.urut||0)+1),baris:L}]; // draf lama: 1 adegan lanjutan
        d.lanjut=L.filter(function(a){return a&&Array.isArray(a.baris);});
        d.lanjut.forEach(function(a){a.baris=a.baris.filter(function(x){return x&&typeof x.teks==='string'&&d.pemain.some(function(p){return p.id===x.siapa;});});});
        return d;
      }
    }catch(e){}
    return kosong();
  }
  function simpan(){try{localStorage.setItem(KUNCI,JSON.stringify(S));}catch(e){}}
  function cari(daftar,id){for(var i=0;i<daftar.length;i++)if(daftar[i].id===id)return daftar[i];return null;}
  function idBaru(){S.urut=(S.urut||0)+1;return S.urut;}
  function nama(id){var p=cari(S.pemain,id);if(!p)return '';return p.nama.trim()||('pemain '+(S.pemain.indexOf(p)+1));}
  function adaIsian(){return !!(S.pemain.some(function(p){return p.nama.trim()||deskripsi(p);})||S.dialog.some(function(d){return d.teks.trim();})||semuaLanjut().some(function(d){return d.teks.trim();}));}
  function semuaLanjut(){return S.lanjut.reduce(function(r,a){return r.concat(a.baris);},[]);}
  function terisi(b){return b.filter(function(d){return d.teks.trim();});}
  function adeganIsi(){return S.lanjut.filter(function(a){return terisi(a.baris).length;});}
  function hitungBaris(b){return b.reduce(function(n,d){return n+kata(d.teks).length;},0);}

  // ── hitung kata ─────────────────────────────────────────────────
  function kata(t){
    return String(t||'').replace(/\([^)]*\)?/g,' ').match(/\p{N}+(?:[.,]\p{N}+)+|[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[];
  }
  function barisTerisi(){return S.dialog.filter(function(d){return d.teks.trim();});}
  function jumlahKata(){return hitungBaris(S.dialog);}

  // ── PROMPT (kalimat milik user) ─────────────────────────────────
  function hurufBesar(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function deskripsi(p){return String(p.deskripsi||'').trim().replace(/^deskripsi\s*:\s*/i,'');}
  function daftarFoto(mulai){return S.pemain.map(function(p,i){var d=deskripsi(p);return 'foto '+(i+mulai)+' namanya '+nama(p.id)+(i?'.':',')+(d?'\ndeskripsi: '+d:'');}).join('\n\n');}
  function dialog(daftar){return 'dialog:\n'+(daftar||barisTerisi()).map(function(d){return hurufBesar(nama(d.siapa).replace(/\s+/g,''))+': '+d.teks.trim();}).join('\n\n');}
  function dd(n){return (n<10?'0':'')+n;}
  // prompt foto: tabel Detik/Dialog, 1 baris dialog = 1 detik, "Nama ke nama:" kalau ada tujuannya
  function dialogFoto(daftar){
    return 'Detik\tDialog\n'+(daftar||barisTerisi()).map(function(d,i){
      var ke=d.kepada&&d.kepada!==d.siapa&&cari(S.pemain,d.kepada)?' ke '+nama(d.kepada):'';
      return '00:'+dd(i)+'\u201300:'+dd(i+1)+'\t'+hurufBesar(nama(d.siapa).replace(/\s+/g,''))+ke+': '+d.teks.trim();
    }).join('\n');
  }
  function nomorKarakter(){
    var n=S.pemain.map(function(_,i){return i+1;});
    return n.length>1?n.slice(0,-1).join(',')+' dan '+n[n.length-1]:'1';
  }
  function promptFoto(){
    return 'bikin foto storyboard yang dimana karakter '+nomorKarakter()+' berada dalam lokasi foto '+(S.pemain.length+1)+'.\n'
      +'\n\n'+daftarFoto(1)+'\n\n'+dialogFoto();
  }
  function promptVideo(daftar){
    return 'kita akan buat film pendek, adegan nya sudah aku berikan yaitu foto 1, itu adalah storyboard, jadi kerjakan dengan super serius supaya bisa menghasilkan adegan yang sesuai dengan storyboard.\n'
      +'\n'+daftarFoto(2)+'\n\n'+dialog(daftar)+'\n\nmusik: jangan berikan musik apapun.';
  }

  // prompt foto lanjutan adegan: storyboard adegan sebelumnya = foto setelah semua pemain
  function promptLanjut(daftar){
    return 'lanjutkan adegan story board dari foto '+(S.pemain.length+1)+' yang kukirim\n\n'
      +daftarFoto(1)+'\n\n'+dialogFoto(daftar);
  }

  // dialog konfirmasi milik aplikasi (bukan confirm() bawaan HP)
  function tanya(pesan,tombol,lanjut){
    if(typeof showConfirm==='function')showConfirm(pesan,lanjut,null,tombol);
    else if(confirm(pesan))lanjut();
  }

  // ── tampilan ────────────────────────────────────────────────────
  function cariEl(sel){return halaman.querySelector(sel);}
  function kotakFoto(url,kunci,label){
    return '<label class="pb-fp-foto" aria-label="'+esc(label)+'">'+(url?'<img src="'+url+'" alt="">':'+ foto')
      +'<input type="file" accept="image/*" data-foto="'+kunci+'"></label>';
  }
  function opsiPemain(pilih){
    return S.pemain.map(function(p){return '<option value="'+p.id+'"'+(p.id===pilih?' selected':'')+'>'+esc(nama(p.id))+'</option>';}).join('');
  }
  function htmlPemain(){
    return S.pemain.map(function(p,i){
      return '<div class="pb-fp-baris"><div class="pb-fp-row">'+kotakFoto(foto[p.id],p.id,'Foto pemain '+(i+1))
        +'<input type="text" class="pb-fp-in" data-nama="'+p.id+'" value="'+esc(p.nama)+'" maxlength="30" placeholder="Nama pemain '+(i+1)+'" aria-label="Nama pemain '+(i+1)+'" autocapitalize="none" autocomplete="off">'
        +(S.pemain.length>1?'<button type="button" class="pb-fp-x" data-hapus-pemain="'+p.id+'" aria-label="Hapus pemain '+(i+1)+'">✕</button>':'')
        +'</div><div class="pb-fp-jarak"><textarea class="pb-fp-in" data-desk="'+p.id+'" rows="3" placeholder="Umur, hubungan dengan pemain lain, sikap, kepribadian" aria-label="Deskripsi pemain '+(i+1)+'" autocapitalize="none">'+esc(p.deskripsi||'')+'</textarea></div></div>';
    }).join('');
  }
  function opsiKe(pilih){
    return '<option value="0">ke siapa? (kosong)</option>'+opsiPemain(pilih);
  }
  // daftar = S.dialog (adegan pertama, awalan '') atau S.lanjut (adegan lanjutan, awalan 'l-')
  function htmlDialog(daftar,aw){
    aw=aw||'';
    return daftar.map(function(d,i){
      return '<div class="pb-fp-baris"><small>Detik 00:'+dd(i)+'\u201300:'+dd(i+1)+'</small><div class="pb-fp-row">'
        +'<select class="pb-fp-in" data-'+aw+'siapa="'+d.id+'" aria-label="Siapa yang bicara di baris '+(i+1)+'">'+opsiPemain(d.siapa)+'</select>'
        +'<select class="pb-fp-in" data-'+aw+'kepada="'+d.id+'" aria-label="Bicara ke siapa di baris '+(i+1)+'">'+opsiKe(d.kepada||0)+'</select>'
        +((aw||daftar.length>1)?'<button type="button" class="pb-fp-x" data-'+aw+'hapus-baris="'+d.id+'" aria-label="Hapus baris '+(i+1)+'">✕</button>':'')
        +'</div><input type="text" class="pb-fp-in pb-fp-jarak" data-'+aw+'teks="'+d.id+'" value="'+esc(d.teks)+'" placeholder="Dia bilang apa?" aria-label="Dialog baris '+(i+1)+'" autocapitalize="none" autocomplete="off">'
        +'<div class="pb-fp-kata" data-'+aw+'kata="'+d.id+'"></div></div>';
    }).join('');
  }
  // ── AI Gemini ───────────────────────────────────────────────────
  function sudahTutup(){return !!(S.tutup1&&terisi(S.dialog).length)||S.lanjut.some(function(a){return a.tutup;});}
  function htmlAI(){
    var awal=!barisTerisi().length, h='<div class="pb-fp-kartu"><b>✨ Dialog dibuat AI (Gemini)</b>';
    if(sudahTutup())return h+'<small>Cerita sudah ditutup. Hapus adegan penutup kalau mau lanjut lagi.</small></div>';
    var mati=SIBUK?' disabled':'', opsi='';
    for(var i=1;i<=MAKS_BARIS;i++)opsi+='<option value="'+i+'"'+(i===(S.detik||8)?' selected':'')+'>'+i+' detik ('+i*KATA_PER_DETIK+' kata)</option>';
    return h+'<small>'+(awal?'AI menulis adegan pertama.':'Dialog semua adegan sebelumnya ikut dikirim ke AI.')+'</small>'
      +'<textarea class="pb-fp-in pb-fp-jarak" data-arah rows="3" maxlength="500" placeholder="Arah ceritanya ke mana? (wajib diisi)" aria-label="Arah cerita">'+esc(S.arah||'')+'</textarea>'
      +'<select class="pb-fp-in pb-fp-jarak" data-detik aria-label="Durasi adegan">'+opsi+'</select>'
      +'<div class="pb-fp-err pb-fp-jarak" data-err-ai role="alert">'+esc(galatAI)+'</div>'
      +'<div class="pb-fp-row pb-fp-jarak"><button type="button" class="pb-fp-emas" data-aksi="ai-lanjut"'+mati+'>'+(SIBUK?'AI sedang menulis...':(awal?'Buat dialog':'Lanjutkan adegan'))+'</button>'
      +'<button type="button" class="pb-fp-btn pb-fp-lebar" data-aksi="ai-tutup"'+mati+'>'+(awal?'Buat sekaligus tamat':'Buat penutup')+'</button></div></div>';
  }
  function teksAdegan(){
    var semua=[S.dialog].concat(S.lanjut.map(function(a){return a.baris;})).map(terisi).filter(function(b){return b.length;});
    return semua.map(function(b,i){return 'Adegan '+(i+1)+':\n'+b.map(function(d){return nama(d.siapa)+': '+d.teks.trim();}).join('\n');}).join('\n\n');
  }
  async function mintaAI(tutup){
    if(SIBUK)return;
    var arah=String(S.arah||'').trim(), detik=S.detik||8, sesi=S;
    galatAI=!arah?'Isi arah ceritanya dulu.':(S.pemain.some(function(p){return !p.nama.trim();})?'Isi semua nama pemain dulu.':'');
    if(galatAI){gambar();return;}
    var sebelum=teksAdegan();
    var sistem='Kamu penulis dialog film pendek berbahasa Indonesia sehari-hari. Balas HANYA JSON array, tanpa teks lain: [{"siapa":"nama","kepada":"nama atau kosong","teks":"ucapan"}]. '
      +'Isinya tepat '+detik+' objek, 1 objek = 1 detik. Setiap "teks" tepat '+KATA_PER_DETIK+' kata. Pakai hanya nama pemain yang diberikan.';
    var isi='Pemain:\n'+S.pemain.map(function(p){return '- '+p.nama.trim()+(deskripsi(p)?': '+deskripsi(p):'');}).join('\n')
      +(sebelum?'\n\nDialog sebelumnya:\n'+sebelum:'')+'\n\nArah cerita: '+arah+'\n\n'
      +(tutup?'Tulis adegan PENUTUP yang menyelesaikan cerita.':(sebelum?'Lanjutkan ke adegan berikutnya, jangan mengulang dialog dan jangan tamatkan cerita.':'Tulis adegan pembuka, jangan tamatkan cerita.'));
    SIBUK=true;gambar();
    try{
      var hasil=null, tambahan='';
      for(var coba=0;coba<2;coba++){
        var r=await _vbStreamClaudeJSONWithRetryModel(PB_AI_MODELS.gemini.id,[{text:isi+tambahan}],null,null,sistem,false,2048,45000);
        if(!r||!r.resp||!r.resp.ok)throw new Error('AI gagal ('+((r&&r.resp&&r.resp.status)||'jaringan')+'), coba lagi.');
        var t=JSON.parse(r.rawText).candidates[0].content.parts[0].text, m=t.match(/\[[\s\S]*\]/), arr=null;
        try{arr=JSON.parse(m[0]);}catch(e){}
        arr=(Array.isArray(arr)?arr:[]).filter(function(o){return o&&String(o.teks||'').trim();}).slice(0,detik);
        if(arr.length)hasil=arr;
        if(arr.length===detik&&arr.every(function(o){return kata(o.teks).length===KATA_PER_DETIK;}))break;
        tambahan='\n\nPENTING: harus tepat '+detik+' objek dan setiap teks tepat '+KATA_PER_DETIK+' kata.';
      }
      if(!hasil)throw new Error('Jawaban AI tidak terbaca, coba lagi.');
      if(S!==sesi)return;
      var idNama=function(n){var x=String(n||'').trim().toLowerCase();var p=S.pemain.filter(function(q){return q.nama.trim().toLowerCase()===x;})[0];return p?p.id:0;};
      var baris=hasil.map(function(o,i){return {id:idBaru(),siapa:idNama(o.siapa)||S.pemain[i%S.pemain.length].id,kepada:idNama(o.kepada),teks:String(o.teks).trim()};});
      if(!barisTerisi().length){S.dialog=baris;S.tutup1=tutup;S.jadi=false;}
      else{S.lanjut=adeganIsi();S.lanjut.push({id:idBaru(),tutup:tutup,baris:baris});}
      var meleset=baris.length!==detik||baris.some(function(d){return kata(d.teks).length!==KATA_PER_DETIK;});
      galatAI=meleset?'Sebagian baris belum pas 3 kata per detik, silakan rapikan.':'';
      S.arah='';simpan();
    }catch(e){galatAI=(e&&e.message)||'AI gagal, coba lagi.';}
    finally{SIBUK=false;if(terbuka())gambar();}
  }

  function htmlIsi(){
    return '<button type="button" class="pb-fp-kembali" data-aksi="kembali">‹ Kembali</button>'
      +'<div class="sec-title pb-fp-judul">Bikin Film Pendek</div>'
      +'<p class="sec-desc">Isi sekali, dapat prompt foto storyboard dan prompt videonya.</p>'
      +'<div class="pb-fp-peta">'
      +'<div class="on"><span class="pb-fp-tag sini">DI SINI</span><b>1. Isi pemain</b>Dapat prompt</div>'
      +'<div><span class="pb-fp-tag flow">GOOGLE FLOW</span><b>2. Bikin foto</b>Storyboard</div>'
      +'<div><span class="pb-fp-tag flow">GOOGLE FLOW</span><b>3. Bikin video</b>Film jadi</div></div>'
      +'<div class="pb-fp-row pb-fp-jarak"><button type="button" class="pb-fp-btn pb-fp-lebar" data-aksi="contoh">✨ Isi pakai contoh</button>'
      +'<button type="button" class="pb-fp-btn" data-aksi="baru">Mulai baru</button></div>'
      +'<div class="pb-fp-kartu"><b>Siapa pemainnya?</b><small>Foto boleh dipasang biar gampang lihat urutan upload. Foto tidak dikirim ke mana pun. Deskripsi boleh dikosongkan.</small>'
      +htmlPemain()+(S.pemain.length<MAKS_PEMAIN?'<button type="button" class="pb-fp-btn pb-fp-jarak" data-aksi="tambah-pemain">+ Pemain</button>':'')+'</div>'
      +'<div class="pb-fp-kartu"><b>Foto lokasi</b><div class="pb-fp-row pb-fp-jarak">'+kotakFoto(fotoLokasi,'lokasi','Foto lokasi')+'<small>Jadi foto terakhir di prompt storyboard.</small></div></div>'
      +'<div class="pb-fp-kartu"><b>Dialog</b><small>Video 8 detik = maksimal '+MAKS_KATA+' kata. Satu baris = 1 detik, maksimal '+MAKS_BARIS+' baris. Tulisan dalam (kurung) tidak dihitung.</small>'
      +htmlDialog(S.dialog)+(S.dialog.length<MAKS_BARIS?'<button type="button" class="pb-fp-btn pb-fp-jarak" data-aksi="tambah-baris">+ Baris dialog</button>':'')+'</div>'
      +S.lanjut.map(function(a,i){
        return '<div class="pb-fp-kartu"><b>Adegan '+(i+2)+(a.tutup?' · Penutup':'')+'</b>'+htmlDialog(a.baris,'l-')
          +'<div class="pb-fp-row pb-fp-jarak">'+(a.baris.length<MAKS_BARIS?'<button type="button" class="pb-fp-btn" data-aksi="tambah-baris-l" data-ad="'+a.id+'">+ Baris</button>':'')
          +'<button type="button" class="pb-fp-btn" data-hapus-adegan="'+a.id+'">Hapus adegan</button></div>'
          +'<div class="pb-fp-hitung pb-fp-jarak" data-hitung-ad="'+a.id+'"></div></div>';
      }).join('')
      +'<button type="button" class="pb-fp-btn pb-fp-penuh" data-aksi="adegan-manual">+ Adegan lanjutan (ketik sendiri)</button>'
      +htmlAI()
      +'<div class="pb-fp-bar"><div class="pb-fp-hitung" data-hitung aria-live="polite"></div><div class="pb-fp-err" data-err role="alert"></div>'
      +'<button type="button" class="pb-fp-emas" data-aksi="buat">Buat prompt</button></div>';
  }
  function slot(n,url,ikon,label){
    return '<div class="pb-fp-slot"><div>'+(url?'<img src="'+url+'" alt="">':ikon)+'<i>'+n+'</i></div>'+esc(label)+'</div>';
  }
  var TOMBOL_FLOW='<a class="pb-fp-btn pb-fp-flow" href="https://flow.google.com" target="_blank" rel="noopener">Buka Google Flow ↗</a>';
  function htmlHasil(){
    var n=S.pemain.length;
    var h='<button type="button" class="pb-fp-kembali" data-aksi="kembali">‹ Ubah isian</button>'
      +'<div class="sec-title pb-fp-judul">Tinggal '+(2+adeganIsi().length*2)+' langkah lagi</div>'
      +'<div class="pb-fp-kartu"><span class="pb-fp-tag flow">LANGKAH 1 · GOOGLE FLOW</span><b>Bikin foto storyboard</b><small>Upload foto sesuai nomor:</small>'
      +'<div class="pb-fp-up">'+S.pemain.map(function(p,i){return slot(i+1,foto[p.id],'👤',nama(p.id));}).join('')+slot(n+1,fotoLokasi,'📍','Lokasi')+'</div>'
      +'<pre>'+esc(prompts[0])+'</pre>'
      +'<button type="button" class="pb-fp-emas" data-salin="0">Salin prompt storyboard</button>'+TOMBOL_FLOW
      +'<button type="button" class="pb-fp-btn pb-fp-penuh'+(S.jadi?' selesai':'')+'" data-aksi="jadi">'+(S.jadi?'✓ Storyboard sudah jadi':'Storyboard-ku sudah jadi → lanjut')+'</button></div>';
    if(!S.jadi){
      h+='<div class="pb-fp-kartu kunci"><span class="pb-fp-tag flow">LANGKAH 2 · GOOGLE FLOW</span><b>Bikin videonya</b><small>Terbuka setelah storyboard jadi.</small></div>';
    }else{
      h+='<div class="pb-fp-kartu" data-video><span class="pb-fp-tag flow">LANGKAH 2 · GOOGLE FLOW</span><b>Bikin videonya · 8 detik</b><small>Storyboard jadi foto 1:</small>'
        +'<div class="pb-fp-up">'+slot(1,'','🖼️','Storyboard')+S.pemain.map(function(p,i){return slot(i+2,foto[p.id],'👤',nama(p.id));}).join('')+'</div>'
        +'<pre>'+esc(prompts[1])+'</pre>'
        +'<button type="button" class="pb-fp-emas" data-salin="1">Salin prompt video</button>'+TOMBOL_FLOW+'</div>';
    }
    adeganIsi().forEach(function(a,i){
      var judul='Adegan '+(i+2)+(a.tutup?' · Penutup':''), f=2+i*2;
      if(!S.jadi){h+='<div class="pb-fp-kartu kunci"><b>'+judul+'</b><small>Terbuka setelah storyboard jadi.</small></div>';return;}
      h+='<div class="pb-fp-kartu"><span class="pb-fp-tag flow">'+judul+' · FOTO</span><b>Foto lanjutan adegan</b><small>Storyboard adegan '+(i+1)+' jadi foto '+(n+1)+':</small>'
        +'<div class="pb-fp-up">'+S.pemain.map(function(p,j){return slot(j+1,foto[p.id],'👤',nama(p.id));}).join('')+slot(n+1,'','🖼️','Storyboard')+'</div>'
        +'<pre>'+esc(prompts[f])+'</pre><button type="button" class="pb-fp-emas" data-salin="'+f+'">Salin prompt lanjutan</button>'+TOMBOL_FLOW+'</div>'
        +'<div class="pb-fp-kartu"><span class="pb-fp-tag flow">'+judul+' · VIDEO</span><b>Bikin videonya</b><small>Storyboard adegan '+(i+2)+' jadi foto 1, lalu foto pemain.</small>'
        +'<pre>'+esc(prompts[f+1])+'</pre><button type="button" class="pb-fp-emas" data-salin="'+(f+1)+'">Salin prompt video</button>'+TOMBOL_FLOW+'</div>';
    });
    return h+htmlAI();
  }

  function chips(daftar,aw){
    var n=0;
    daftar.forEach(function(d){
      var w=cariEl('[data-'+aw+'kata="'+d.id+'"]');
      var h=kata(d.teks).map(function(k){n++;return '<span'+(n>MAKS_KATA?' class="lebih"':'')+'><i>'+n+'</i>'+esc(k)+'</span>';}).join('');
      if(w)w.innerHTML=h;
    });
    return n;
  }
  function infoHitung(n){
    return '<b>'+n+' / '+MAKS_KATA+' kata</b> <small>'+(n>MAKS_KATA?'Kelebihan '+(n-MAKS_KATA)+' kata, kurangi dulu.':'Sisa '+(MAKS_KATA-n)+' kata.')+'</small>'
      +'<div class="pb-fp-garis"><u style="width:'+Math.min(100,n/MAKS_KATA*100)+'%"></u></div>';
  }
  function hitung(){
    var el=cariEl('[data-hitung]');if(!el)return;
    var n=chips(S.dialog,''),lewat=n>MAKS_KATA;
    S.lanjut.forEach(function(a){
      var m=chips(a.baris,'l-'),w=cariEl('[data-hitung-ad="'+a.id+'"]');
      if(m>MAKS_KATA)lewat=true;if(w)w.innerHTML=infoHitung(m);
    });
    cariEl('.pb-fp-bar').classList.toggle('lewat',lewat);
    el.innerHTML=infoHitung(n);
    cariEl('[data-err]').textContent='';
  }
  function kurang(){
    var i;
    for(i=0;i<S.pemain.length;i++)if(!S.pemain[i].nama.trim())return 'Isi nama pemain '+(i+1)+' dulu.';
    if(!barisTerisi().length)return 'Isi minimal 1 baris dialog.';
    if(barisTerisi().length>MAKS_BARIS)return 'Dialog '+barisTerisi().length+' baris. Maksimal '+MAKS_BARIS+' baris (1 baris = 1 detik).';
    var n=jumlahKata();
    if(n>MAKS_KATA)return 'Dialog '+n+' kata. Maksimal '+MAKS_KATA+' kata untuk 8 detik.';
    var ad=adeganIsi();
    for(i=0;i<ad.length;i++){
      var m=hitungBaris(ad[i].baris);
      if(m>MAKS_KATA)return 'Dialog adegan '+(S.lanjut.indexOf(ad[i])+2)+' '+m+' kata. Maksimal '+MAKS_KATA+' kata.';
    }
    return '';
  }
  function gambar(){
    if(S.tahap==='hasil'&&kurang()){S.tahap='isi';S.jadi=false;}
    if(S.tahap==='hasil'){prompts=[promptFoto(),promptVideo()];adeganIsi().forEach(function(a){var b=terisi(a.baris);prompts.push(promptLanjut(b),promptVideo(b));});halaman.innerHTML=htmlHasil();}
    else{halaman.innerHTML=htmlIsi();hitung();}
  }
  function keAtas(){try{window.scrollTo(0,0);}catch(e){}}

  // ── tombol Kembali HP/browser ───────────────────────────────────
  // Buka halaman = 1 entri riwayat, buka hasil = 1 entri lagi. ABAIKAN = popstate buatan kita sendiri.
  var LAPIS=0, ABAIKAN=0;
  function dorong(){try{history.pushState({pbFp:1},'');LAPIS++;}catch(e){}}
  function lepas(n){if(n<1)return;ABAIKAN++;try{history.go(-n);}catch(e){ABAIKAN--;}}
  function terbuka(){var h=document.getElementById('panduan');return !!(h&&h.classList.contains('pb-fp-on'));}
  function mundur(){ // satu tingkat: hasil -> isian -> tab Panduan
    if(S.tahap==='hasil'){S.tahap='isi';simpan();gambar();keAtas();}
    else{document.getElementById('panduan').classList.remove('pb-fp-on');keAtas();}
  }
  window.addEventListener('popstate',function(){
    if(ABAIKAN>0){ABAIKAN--;return;}
    if(!LAPIS||!terbuka())return;
    LAPIS--;mundur();
  });

  window.pbFilmBuka=function(){
    var tab=document.getElementById('panduan'),wrap=tab&&tab.querySelector('.wrap');
    if(!wrap)return;
    if(!halaman){
      halaman=document.createElement('div');halaman.id='pb-fp-page';
      // Tombol tidak boleh merebut fokus dari kolom isian: kalau keyboard menutup saat jari mengetuk,
      // menu bawah muncul lagi, tombolnya bergeser, dan ketukan pertama hilang.
      halaman.addEventListener('mousedown',function(e){if(e.target.closest('button'))e.preventDefault();});
      halaman.addEventListener('click',klik);
      halaman.addEventListener('input',ketik);
      halaman.addEventListener('change',ganti);
      wrap.appendChild(halaman);
    }
    S=muat();gambar();
    tab.classList.add('pb-fp-on');
    LAPIS=0;dorong();
    if(S.tahap==='hasil')dorong();
    keAtas();
  };
  window.pbFilmTutup=function(){
    if(!terbuka())return;
    document.getElementById('panduan').classList.remove('pb-fp-on');
    var n=LAPIS;LAPIS=0;lepas(n);
  };

  // ── interaksi ───────────────────────────────────────────────────
  function ubah(){S.jadi=false;simpan();} // isian berubah -> storyboard lama tidak cocok lagi
  function ketik(e){
    var t=e.target,d;
    if(t.hasAttribute('data-arah')){S.arah=t.value;simpan();}
    else if(t.hasAttribute('data-nama')){
      d=cari(S.pemain,+t.getAttribute('data-nama'));d.nama=t.value;ubah();
      [['',S.dialog],['l-',semuaLanjut()]].forEach(function(x){
        [].forEach.call(halaman.querySelectorAll('select[data-'+x[0]+'siapa]'),function(s){
          s.innerHTML=opsiPemain(cari(x[1],+s.getAttribute('data-'+x[0]+'siapa')).siapa);
        });
        [].forEach.call(halaman.querySelectorAll('select[data-'+x[0]+'kepada]'),function(s){
          s.innerHTML=opsiKe(cari(x[1],+s.getAttribute('data-'+x[0]+'kepada')).kepada||0);
        });
      });
      cariEl('[data-err]').textContent='';
    }else if(t.hasAttribute('data-desk')){
      cari(S.pemain,+t.getAttribute('data-desk')).deskripsi=t.value.replace(/\n+/g,' ');ubah();
    }else if(t.hasAttribute('data-teks')){
      cari(S.dialog,+t.getAttribute('data-teks')).teks=t.value;ubah();hitung();
    }else if(t.hasAttribute('data-l-teks')){
      // dialog lanjutan tidak membatalkan "storyboard sudah jadi": storyboard adegan pertama tidak berubah
      cari(semuaLanjut(),+t.getAttribute('data-l-teks')).teks=t.value;simpan();hitung();
    }
  }
  function ganti(e){
    var t=e.target;
    if(t.hasAttribute('data-detik')){S.detik=+t.value;simpan();return;}
    if(t.hasAttribute('data-kepada')){cari(S.dialog,+t.getAttribute('data-kepada')).kepada=+t.value;ubah();return;}
    if(t.hasAttribute('data-siapa')){cari(S.dialog,+t.getAttribute('data-siapa')).siapa=+t.value;ubah();return;}
    if(t.hasAttribute('data-l-kepada')){cari(semuaLanjut(),+t.getAttribute('data-l-kepada')).kepada=+t.value;simpan();return;}
    if(t.hasAttribute('data-l-siapa')){cari(semuaLanjut(),+t.getAttribute('data-l-siapa')).siapa=+t.value;simpan();return;}
    if(t.hasAttribute('data-foto')&&t.files&&t.files[0]){
      var k=t.getAttribute('data-foto'),url=URL.createObjectURL(t.files[0]);
      if(k==='lokasi'){if(fotoLokasi)URL.revokeObjectURL(fotoLokasi);fotoLokasi=url;}
      else{if(foto[k])URL.revokeObjectURL(foto[k]);foto[k]=url;}
      t.parentNode.firstChild.nodeType===3?t.parentNode.firstChild.remove():t.parentNode.querySelector('img').remove();
      var img=document.createElement('img');img.src=url;img.alt='';t.parentNode.insertBefore(img,t);
    }
  }
  function isiContoh(){
    var urut=S.urut||0;
    var p=[
      ['aleena','umur 25 tahun, memiliki sikap yang blak-blakan dan keras kepala, selalu bertindak semaunya. kepribadiannya adalah seorang yang sangat nyebelin.'],
      ['rin','remaja yang berumur 15 tahun, adik kandungnya aleena, memiliki sikap yang manja, dan sangat membenci aleena karena sikapnya yang suka bertindak semaunya. kepribadiannya adalah sangat baik hati.'],
      ['revan','pemuda berumur 22 tahun dan adik kandung aleena serta abang kandung rin, memiliki sikap penyabar dan selalu orang yang suka mengalah, suka memberi nasehat, kepribadian: kadang suka ceroboh.']
    ].map(function(x){return {id:++urut,nama:x[0],deskripsi:x[1]};});
    var a=p[0].id,k=p[1].id,r=p[2].id;
    var baris=[[r,k,'rin, aduk kuahnya.'],[k,r,'Sudah, hampir matang.'],[a,0,'Aduh, lemas banget.'],[r,a,'Kak, bantu sebentar.'],
      [a,r,'Nggak kuat, Van.'],[k,a,'Kak, ambil piring.'],[a,k,'Jalannya jauh banget.'],[r,a,'Cuma dua langkah!']
    ].map(function(x){return {id:++urut,siapa:x[0],kepada:x[1],teks:x[2]};});
    // dialog adegan lanjutan (contoh dari user): Revan, Rin, Aleena rebutan makanan
    var lanjut=[[r,a,'Kak, tunggu dulu!'],[k,a,'Belum dibagi rata!'],[a,k,'Aku cuma lihat.'],[r,a,'Katanya lemas tadi?'],
      [a,r,'Sudah sembuh mendadak.'],[k,a,'Kok bisa begitu?'],[a,k,'Begitu lihat makanan!'],[r,a,'Pura-pura lemas, ya?!']
    ].map(function(x){return {id:++urut,siapa:x[0],kepada:x[1],teks:x[2]};});
    S={urut:urut,pemain:p,dialog:baris,tahap:'isi',jadi:false,lanjut:[{id:++urut,baris:lanjut}]};
  }
  function hapusPemain(id){
    S.pemain=S.pemain.filter(function(p){return p.id!==id;});
    S.dialog=S.dialog.filter(function(d){return d.siapa!==id;});
    S.lanjut.forEach(function(a){a.baris=a.baris.filter(function(d){return d.siapa!==id;});});
    S.dialog.concat(semuaLanjut()).forEach(function(d){if(d.kepada===id)d.kepada=0;});
    if(!S.dialog.length)S.dialog=[{id:idBaru(),siapa:S.pemain[0].id,teks:''}];
    if(foto[id]){URL.revokeObjectURL(foto[id]);delete foto[id];}
    ubah();gambar();
  }
  function gantiIsian(jenis){
    Object.keys(foto).forEach(function(k){URL.revokeObjectURL(foto[k]);});foto={};
    if(fotoLokasi){URL.revokeObjectURL(fotoLokasi);fotoLokasi='';}
    galatAI='';if(jenis==='contoh')isiContoh();else S=kosong();
    simpan();gambar();
  }
  function klik(e){
    var t=e.target.closest('button');if(!t)return;
    var a=t.getAttribute('data-aksi'),id;
    if(t.hasAttribute('data-salin')){
      // ketukan kedua saat masih "Tersalin!" diabaikan, kalau tidak labelnya macet di "Tersalin!"
      if(t.textContent.indexOf('Tersalin')<0)copyText(prompts[+t.getAttribute('data-salin')],t);
      return;
    }
    if(t.hasAttribute('data-hapus-pemain')){
      id=+t.getAttribute('data-hapus-pemain');
      var punya=S.dialog.concat(semuaLanjut()).some(function(d){return d.siapa===id&&d.teks.trim();});
      if(punya||deskripsi(cari(S.pemain,id)))tanya('Hapus '+nama(id)+' beserta isiannya?','Ya, hapus',function(){hapusPemain(id);});
      else hapusPemain(id);
      return;
    }
    if(t.hasAttribute('data-hapus-baris')){
      id=+t.getAttribute('data-hapus-baris');
      S.dialog=S.dialog.filter(function(d){return d.id!==id;});
      ubah();gambar();return;
    }
    if(t.hasAttribute('data-l-hapus-baris')){
      id=+t.getAttribute('data-l-hapus-baris');
      S.lanjut.forEach(function(a){a.baris=a.baris.filter(function(d){return d.id!==id;});});
      simpan();gambar();return;
    }
    if(t.hasAttribute('data-hapus-adegan')){
      id=+t.getAttribute('data-hapus-adegan');
      tanya('Hapus adegan ini?','Ya, hapus',function(){S.lanjut=S.lanjut.filter(function(x){return x.id!==id;});simpan();gambar();});
      return;
    }
    if(a==='kembali'){ if(LAPIS>0)history.back(); else mundur(); }
    else if(a==='tambah-pemain'){
      if(S.pemain.length>=MAKS_PEMAIN)return;
      S.pemain.push({id:idBaru(),nama:''});ubah();gambar();
    }else if(a==='tambah-baris'){
      if(S.dialog.length>=MAKS_BARIS)return;
      var akhir=S.dialog[S.dialog.length-1];
      var i=akhir?(S.pemain.indexOf(cari(S.pemain,akhir.siapa))+1)%S.pemain.length:0;
      var baru={id:idBaru(),siapa:S.pemain[i].id,teks:''};
      S.dialog.push(baru);ubah();gambar();
      var kolom=cariEl('[data-teks="'+baru.id+'"]');if(kolom)kolom.focus();
    }else if(a==='tambah-baris-l'){
      var ad=cari(S.lanjut,+t.getAttribute('data-ad'));
      if(!ad||ad.baris.length>=MAKS_BARIS)return;
      var baruL={id:idBaru(),siapa:S.pemain[ad.baris.length%S.pemain.length].id,teks:''};
      ad.baris.push(baruL);simpan();gambar();
      var kolomL=cariEl('[data-l-teks="'+baruL.id+'"]');if(kolomL)kolomL.focus();
    }else if(a==='adegan-manual'){
      S.lanjut.push({id:idBaru(),baris:[{id:idBaru(),siapa:S.pemain[0].id,teks:''}]});simpan();gambar();
    }else if(a==='ai-lanjut'||a==='ai-tutup'){
      mintaAI(a==='ai-tutup');
    }else if(a==='contoh'||a==='baru'){
      if(!adaIsian())gantiIsian(a);
      else if(a==='contoh')tanya('Isian kamu akan diganti dengan contoh.','Ya, ganti',function(){gantiIsian(a);});
      else tanya('Kosongkan semua isian?','Ya, kosongkan',function(){gantiIsian(a);});
    }else if(a==='buat'){
      var salah=kurang();
      if(salah){cariEl('[data-err]').textContent=salah;return;}
      if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
      S.tahap='hasil';simpan();gambar();dorong();keAtas();
    }else if(a==='jadi'){
      S.jadi=true;simpan();gambar();
      var v=cariEl('[data-video]');if(v)v.scrollIntoView({behavior:'smooth',block:'start'});
    }
  }

  // ── gaya ────────────────────────────────────────────────────────
  function css(){
    if(document.getElementById('pb-fp-css'))return;
    var st=document.createElement('style');st.id='pb-fp-css';
    var P='#pb-fp-page ';
    st.textContent=[
      '#pb-fp-page{display:none;}',
      '#panduan.pb-fp-on>.wrap>:not(#pb-fp-page){display:none!important;}',
      '#panduan.pb-fp-on #pb-fp-page{display:block;animation:pageIn .22s cubic-bezier(.22,1,.36,1) backwards;}',
      P+'button,'+P+'input,'+P+'select,'+P+'textarea{font-family:inherit;}',
      P+'b{display:block;font-weight:600;}',
      P+'small{display:block;font-size:var(--fs-xs2);color:var(--muted);line-height:1.6;}',
      P+'.pb-fp-kembali{min-height:40px;margin:0 0 14px;padding:0 16px 0 12px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font-size:var(--fs-sm);cursor:pointer;}',
      P+'.pb-fp-judul{font-size:var(--fs-xl);margin-bottom:6px;}',
      P+'.pb-fp-peta{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:14px;}',
      P+'.pb-fp-peta>div{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:9px 8px;font-size:var(--fs-2xs);color:var(--muted);line-height:1.4;}',
      P+'.pb-fp-peta>div.on{border-color:var(--accent);}',
      P+'.pb-fp-peta b{color:var(--text);}',
      P+'.pb-fp-tag{display:inline-block;font-size:9.5px;font-weight:700;border-radius:999px;padding:1px 7px;margin-bottom:5px;}',
      P+'.pb-fp-tag.sini{background:var(--accent-dim-bg);color:var(--accent-2);}',
      P+'.pb-fp-tag.flow{background:rgba(96,165,250,.16);color:#93C5FD;}',
      P+'.pb-fp-kartu{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:14px;margin-top:12px;}',
      P+'.pb-fp-kartu.kunci{opacity:.45;}',
      P+'.pb-fp-row{display:flex;gap:8px;align-items:center;}',
      P+'.pb-fp-jarak{margin-top:9px;}',
      P+'.pb-fp-in{flex:1;width:100%;min-width:0;box-sizing:border-box;margin:0;background:var(--surface3);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:10px 11px;font-size:16px;line-height:1.4;}',
      P+'textarea.pb-fp-in{resize:none;}',
      P+'.pb-fp-awalan{flex:none;font-size:var(--fs-sm);color:var(--muted);}',
      P+'.pb-fp-btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;box-sizing:border-box;padding:8px 13px;border-radius:10px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);font-size:var(--fs-sm);cursor:pointer;text-decoration:none;}',
      P+'.pb-fp-lebar{flex:1;}',
      P+'.pb-fp-penuh{width:100%;margin-top:12px;}',
      P+'.pb-fp-flow{display:flex;margin-top:8px;}',
      P+'.pb-fp-btn.selesai{background:rgba(52,211,153,.15);border-color:rgba(52,211,153,.4);color:var(--green);}',
      P+'.pb-fp-emas{width:100%;min-height:46px;border:0;border-radius:12px;font-size:var(--fs-base);font-weight:700;color:#17130a;cursor:pointer;background:linear-gradient(135deg,#F3E2B3,#D9B876 55%,#B8934F);}',
      P+'.pb-fp-x{flex:none;width:36px;height:40px;background:none;border:0;color:var(--muted);font-size:15px;cursor:pointer;}',
      P+'.pb-fp-foto{flex:none;width:52px;height:52px;border-radius:12px;border:1px dashed var(--border-hi);background:var(--surface3);display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:11px;color:var(--muted);cursor:pointer;}',
      P+'.pb-fp-foto img{width:100%;height:100%;object-fit:cover;}',
      P+'.pb-fp-foto input{display:none;}',
      P+'.pb-fp-baris{background:var(--surface2);border-radius:12px;padding:9px;margin-top:9px;}',
      P+'.pb-fp-kata{display:flex;flex-wrap:wrap;gap:6px 5px;margin-top:8px;}',
      P+'.pb-fp-kata:empty{display:none;}',
      P+'.pb-fp-kata span{max-width:100%;overflow-wrap:anywhere;display:inline-flex;gap:5px;align-items:center;background:var(--surface3);border-radius:7px;padding:2px 7px 2px 3px;font-size:var(--fs-sm);}',
      P+'.pb-fp-kata i{font-style:normal;font-size:11px;font-weight:700;line-height:18px;min-width:18px;text-align:center;border-radius:5px;background:var(--accent);color:#17130a;}',
      P+'.pb-fp-kata span.lebih{background:rgba(248,113,113,.18);color:#FCA5A5;}',
      P+'.pb-fp-kata span.lebih i{background:#F87171;}',
      // bar penghitung + tombol, menempel di atas menu bawah
      P+'.pb-fp-bar{position:sticky;bottom:max(0px,calc(var(--pb-dock-b,0px) - var(--space-7) - var(--safe-b) - 14px));z-index:20;margin-top:14px;background:var(--surface);border:1px solid var(--border-hi);border-radius:16px;padding:11px 12px;box-shadow:0 -6px 22px rgba(0,0,0,.45);}',
      P+'.pb-fp-bar.lewat{border-color:#F87171;}',
      P+'.pb-fp-hitung b,'+P+'.pb-fp-hitung small{display:inline;}',
      P+'.pb-fp-garis{height:6px;border-radius:6px;background:var(--surface3);margin:7px 0 9px;overflow:hidden;}',
      P+'.pb-fp-garis u{display:block;height:100%;background:var(--green);}',
      P+'.pb-fp-bar.lewat .pb-fp-garis u{background:#F87171;}',
      P+'.pb-fp-err{font-size:var(--fs-sm);color:#F59E0B;margin-bottom:8px;}',
      P+'.pb-fp-err:empty{display:none;}',
      P+'.pb-fp-up{display:flex;gap:8px;overflow-x:auto;margin:8px 0 12px;padding-bottom:2px;}',
      P+'.pb-fp-slot{flex:none;width:72px;text-align:center;font-size:var(--fs-2xs);line-height:1.3;overflow-wrap:anywhere;}',
      P+'.pb-fp-slot>div{position:relative;width:72px;height:72px;margin-bottom:4px;border-radius:12px;background:var(--surface3);border:1px solid var(--border-hi);display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:22px;}',
      P+'.pb-fp-slot img{width:100%;height:100%;object-fit:cover;}',
      P+'.pb-fp-slot i{position:absolute;left:4px;top:4px;width:20px;height:20px;border-radius:50%;background:var(--accent);color:#17130a;font-style:normal;font-size:12px;font-weight:700;line-height:20px;}',
      P+'pre{white-space:pre-wrap;word-break:break-word;background:var(--surface3);border-radius:10px;padding:11px;margin:0 0 10px;font-family:ui-monospace,Menlo,monospace;font-size:12px;line-height:1.55;user-select:text;-webkit-user-select:text;}'
    ].join('\n');
    (document.head||document.documentElement).appendChild(st);
  }

  function init(){
    try{css();}catch(e){}
    // Pindah tab (atau menekan tab Akun & Panduan lagi) menutup halaman film dan melepas entri riwayatnya,
    // supaya tombol Kembali HP di tab lain tidak "kosong". Isian tetap tersimpan.
    var sp=window.switchPage;
    if(typeof sp==='function'&&!sp.__pbFp){
      var w=function(){try{window.pbFilmTutup();}catch(e){}return sp.apply(this,arguments);};
      w.__pbFp=1;window.switchPage=w;
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
