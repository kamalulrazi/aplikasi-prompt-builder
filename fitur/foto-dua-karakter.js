// fitur/foto-dua-karakter.js — Prompt Foto AI: 2 sampai 4 karakter dengan outfit berbeda, upload foto (gambaran saja), subjek otomatis.
/* v18.53 (29 Nov 2026, permintaan user) — FITUR BARU, file ini dimuat PALING AKHIR (setelah foto-pov-tangan-lewati-sudut-kamera.js)
   sehingga jadi pembungkus terluar. Tidak ada file lama yang diubah isinya, kecuali satu baris <script> di index.html.

   1) JUMLAH KARAKTER 1-4. Chip "Karakter" (Step Foto Referensi): setelah dipilih, di bawah ikonnya muncul panah kecil. Ketuk panah ->
      panah menghadap ke bawah dan muncul angka 1-4 (bawaan 1). Angka 2+ = mode multi karakter (FS.mcN). Tiap karakter = satu foto "wajah"
      (r.mcN = nomor karakternya).
   2) OUTFIT MENGIKUTI JUMLAH KARAKTER. Chip "Outfit" dipilih -> jumlah foto outfit otomatis = jumlah karakter. Pasangan outfit -> karakter (r.wearer)
      terisi OTOMATIS urut (Outfit 1 -> Karakter 1, dst.; 10 Des 2026), jadi tidak ada langkah wajib lagi. Mau ditukar: tombol "Tukar outfit" atau
      ketuk bulatan outfit di kotak "Prompt kamu" (swapWearers / rotateWearers di bawah), atau pilih manual di "Detail tiap foto".
   3) PRODUK opsional: boleh dipasangkan ke karakter tertentu (r.holder) atau dilewati.
   4) UPLOAD FOTO (gambaran saja): ketuk chip = pilih foto; fotonya tampil KECIL di dalam ikon (tidak memenuhi lingkaran). Foto TIDAK ikut ke prompt
      dan tidak disimpan di FS / riwayat (hanya di memori halaman, MC.photos). Tombol ikon di pojok kanan atas (di atas "N dipilih"): ketuk -> muncul
      keterangan + saklar untuk mematikan upload. Pilihan saklar diingat (localStorage pb_mc_upload_off).
   5) SUBJEK FOTO DIHAPUS: step "Subjek Foto" (f0) disembunyikan dan terisi otomatis; nomor step dihitung tanpa f0. Prompt tidak lagi menulis "Subject:" / field
      "subject" (kecuali mode Produk Saja), AI menebak orangnya dari foto referensi.
   6) PROMPT MULTI KARAKTER: _fBuildPromptJSON dibungkus; susunan asli tetap dipakai lalu diubah (intro, identity_rule, outfit_assignment, role/worn_by,
      face_rule per foto). Foto Pose, Objek, dan Outfit AI belum bisa dipakai di mode 2+ karakter.
   Tambah/ubah teks prompt multi karakter: fungsi mcTransform() di bawah. Perbarui PETA-FITUR.md bila fitur ini berkembang. */
(function(){
'use strict';
if(typeof FS==='undefined'||typeof FTYPE==='undefined')return;

var MAXN=4;
var MC={photos:{},pending:null,uploadOff:false,attempted:false};
try{MC.uploadOff=(localStorage.getItem('pb_mc_upload_off')==='1');}catch(e){}

function $(id){return document.getElementById(id);}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function toast(m,k){try{showToast(m,k||'info');}catch(e){}}
function refsOf(t){return (FS.refs||[]).filter(function(r){return r.type===t;});}
function call(n){try{if(typeof window[n]==='function')return window[n].apply(window,[].slice.call(arguments,1));}catch(e){}}

/* ───────── jumlah karakter ───────── */
function getN(){
  var w=refsOf('wajah').length;
  if(!w){FS.mcN=1;return 1;}
  var n=parseInt(FS.mcN,10);
  if(!n||n<1)n=w; /* state lama / dipulihkan tanpa angka: ikut jumlah foto karakter */
  return Math.max(1,Math.min(MAXN,n));
}
function mcOn(){try{return !!(FS&&!FS.importActive&&getN()>=2&&refsOf('wajah').length>=1);}catch(e){return false;}}
window.fIsMultiChar=mcOn;

function reindex(){
  ['wajah','outfit'].forEach(function(t){refsOf(t).forEach(function(r,i){r.mcN=i+1;});});
}
function newRef(type){
  FS.refCounter++;
  var def=FTYPE[type];
  var r={id:'fr'+FS.refCounter,type:type,focus:'',extractCustom:def.extract,ignoreCustom:def.ignore,ukuran:'',autoSyncOutfit:true};
  FS.refs.push(r);
  return r;
}
function dropRefs(fn){
  FS.refs=FS.refs.filter(function(r){return !fn(r);});
}
function wearerOk(){
  var o=refsOf('outfit');
  if(!o.length||!mcOn())return true;
  autoFill(); /* pasangan yang masih kosong diisi otomatis dulu, jadi tidak pernah menahan tombol Konfirmasi */
  var seen={};
  for(var i=0;i<o.length;i++){
    var w=o[i].wearer;
    if(!w||seen[w])return false;
    seen[w]=1;
  }
  return true;
}
/* pasangan outfit -> karakter terisi otomatis (10 Des 2026): pilihan yang sah dan tidak kembar dipertahankan, sisanya diisi urut dengan nomor
   karakter yang masih kosong (Outfit 1 -> Karakter 1, dst.). Aturan yang sama dipakai pasang() di foto-kotak-prompt-sederhana.js. */
function autoFill(){
  var n=getN();
  var o=refsOf('outfit');
  if(n<2||!o.length)return;
  var used={};
  o.forEach(function(r){
    if(r.wearer>n||used[r.wearer])r.wearer=0;
    if(r.wearer)used[r.wearer]=1;
  });
  var free=[];
  for(var k=1;k<=n;k++)if(!used[k])free.push(k);
  o.forEach(function(r){if(!r.wearer&&free.length)r.wearer=free.shift();});
}
/* samakan jumlah slot foto Karakter dan Outfit dengan angka karakter */
function syncSlots(){
  var n=getN();
  FS.mcN=n;
  if(n>=2){
    var had=FS.refs.some(function(r){return r.type==='pose'||r.type==='outfit_random'||r.type==='objek';});
    if(had){
      dropRefs(function(r){return r.type==='pose'||r.type==='outfit_random'||r.type==='objek';});
      toast('Foto Pose, Objek, dan Outfit AI belum bisa dipakai untuk 2+ karakter — dilepas.','info');
    }
  }
  ['wajah','outfit'].forEach(function(t){
    var list=refsOf(t);
    if(!list.length)return;
    while(list.length<n)list.push(newRef(t));
    while(list.length>n){var x=list.pop();dropRefs(function(r){return r===x;});}
  });
  reindex();
  if(n<2){refsOf('outfit').forEach(function(r){r.wearer=0;});refsOf('produk').forEach(function(r){r.holder=0;});}
  else{refsOf('produk').forEach(function(r){if(r.holder>n)r.holder=0;});autoFill();}
}
function f1Done(){var f1=$('f1');return !!(f1&&f1.classList.contains('done'));}
function reopenF1(){
  var f1=$('f1');
  if(f1)f1.classList.remove('done','hidden');
  var a=$('fa1');if(a)a.textContent='';
  call('fResetFrom',2);
}
/* terapkan perubahan struktur foto referensi (dengan konfirmasi reset kalau Foto Referensi sudah selesai) */
function structChange(apply,msg,toastMsg){
  if(f1Done()&&typeof showConfirm==='function'){
    showConfirm(msg||'Mengubah foto akan mereset semua pilihan setelah Foto Referensi. Lanjutkan?',function(){
      apply();reopenF1();if(toastMsg)toast(toastMsg,'error');
    });
    return;
  }
  apply();
}
function refreshAll(){
  try{fSyncWajahOutfitDefault();}catch(e){}
  try{fUpdateCounters();}catch(e){}
  try{fRenderList();}catch(e){}
  try{fRenderPreview();}catch(e){}
  renderAll();
  call('pstSync'); /* kotak "Prompt kamu" ikut diperbarui */
}
function setN(n){
  n=Math.max(1,Math.min(MAXN,n|0));
  if(!refsOf('wajah').length||n===getN()){renderCtl();return;}
  structChange(function(){
    FS.mcN=n;
    syncSlots();
    refreshAll();
  },'Mengubah jumlah karakter akan mereset semua pilihan setelah Foto Referensi. Lanjutkan?','Jumlah karakter diubah \u2014 ulangi dari Step berikutnya ya');
  renderCtl();
}

/* ───────── foto upload (gambaran saja) ───────── */
function thumb(file){
  return new Promise(function(res){
    var url;
    try{url=URL.createObjectURL(file);}catch(e){res('');return;}
    var im=new Image();
    im.onload=function(){
      var out='';
      try{
        var s=Math.min(1,240/Math.max(im.width||1,im.height||1));
        var c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        out=c.toDataURL('image/jpeg',0.82);
      }catch(e){out='';}
      try{URL.revokeObjectURL(url);}catch(e){}
      res(out);
    };
    im.onerror=function(){try{URL.revokeObjectURL(url);}catch(e){}res('');};
    im.src=url;
  });
}
function fileInput(){
  var inp=$('mc-file');
  if(inp)return inp;
  inp=document.createElement('input');
  inp.type='file';inp.accept='image/*';inp.id='mc-file';inp.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;';
  inp.addEventListener('change',function(){
    var ids=MC.pending||[];MC.pending=null;
    var files=[].slice.call(inp.files||[],0,ids.length);
    inp.value='';
    if(!files.length)return;
    (function next(i){
      if(i>=files.length){renderAll();return;}
      thumb(files[i]).then(function(d){if(d)MC.photos[ids[i]]=d;next(i+1);});
    })(0);
  });
  document.body.appendChild(inp);
  return inp;
}
function pick(ids){
  if(MC.uploadOff||!ids||!ids.length)return;
  MC.pending=ids.slice();
  var inp=fileInput();
  inp.multiple=ids.length>1;
  try{inp.value='';}catch(e){}
  inp.click();
}
function emptySlots(type){
  return refsOf(type).filter(function(r){return !MC.photos[r.id];}).map(function(r){return r.id;});
}
function cleanPhotos(){
  var ok={};(FS.refs||[]).forEach(function(r){ok[r.id]=1;});
  Object.keys(MC.photos).forEach(function(k){if(!ok[k])delete MC.photos[k];});
}

/* ───────── tampilan: chip ───────── */
var CSS='\
body:not(.pb-tour-active) #f0{display:none!important;}\
#f1 .f1-grp-lab{position:relative;margin-top:34px;}\
.mc-ctl{display:none;}\
#f1-type-chips .f1chip.has .mc-ctl{display:flex;flex-direction:column;align-items:center;gap:5px;margin-top:-3px;}\
.mc-arr{display:grid;place-items:center;width:26px;height:18px;border-radius:9px;border:1px solid rgba(217,184,118,.45);background:rgba(217,184,118,.10);color:var(--accent-2,#F0D9A0);cursor:pointer;}\
.mc-arr svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .18s;}\
.mc-ctl.open .mc-arr svg{transform:rotate(180deg);}\
.mc-nums{display:none;gap:3px;}\
.mc-ctl.open .mc-nums{display:flex;}\
.mc-nums i{font-style:normal;display:grid;place-items:center;width:19px;height:21px;border-radius:6px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--muted);font-size:11.5px;font-weight:600;cursor:pointer;}\
.mc-nums i.on{background:#D9B876;border-color:#D9B876;color:#1A1408;}\
#f1-type-chips .f1ic.mc-has>svg{display:none;}\
#f1-type-chips .f1ic{position:relative;}\
.mc-mini{display:grid;gap:2px;width:38px;height:38px;border-radius:11px;overflow:hidden;}\
.mc-mini i{display:block;background-size:cover;background-position:center;background-color:rgba(255,255,255,.06);min-width:0;min-height:0;}\
.mc-mini i.mc-e{background-image:none;box-shadow:inset 0 0 0 1px rgba(217,184,118,.35);}\
.mc-mini.mc-c1{grid-template-columns:1fr;}\
.mc-mini.mc-c2{grid-template-columns:1fr 1fr;}\
.mc-mini.mc-c3,.mc-mini.mc-c4{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;}\
.mc-mini.mc-c3 i:first-child{grid-row:1/3;}\
.mc-upbtn{position:absolute;right:0;top:-32px;z-index:6;display:flex;align-items:flex-start;gap:8px;max-width:30px;min-height:28px;padding:5px 6px;border-radius:14px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--muted);font:inherit;text-align:left;cursor:pointer;overflow:hidden;transition:max-width .2s;}\
.mc-upbtn svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;}\
.mc-upbtn.off{color:var(--accent-2,#F0D9A0);border-color:rgba(217,184,118,.5);}\
.mc-upbtn .mc-uptxt{display:none;font-size:11.5px;line-height:1.45;font-weight:400;color:var(--text);}\
.mc-upbtn .mc-upsw{display:none;margin-top:6px;align-items:center;gap:7px;font-size:11.5px;font-weight:600;color:var(--text);}\
.mc-upbtn .mc-upsw b{display:inline-block;position:relative;width:34px;height:19px;border-radius:10px;background:#D9B876;transition:background .15s;}\
.mc-upbtn .mc-upsw b:after{content:"";position:absolute;top:2px;left:17px;width:15px;height:15px;border-radius:50%;background:#1A1408;transition:left .15s;}\
.mc-upbtn.off .mc-upsw b{background:var(--surface3);}\
.mc-upbtn.off .mc-upsw b:after{left:2px;background:var(--muted);}\
.mc-upbtn.open{max-width:256px;}\
.mc-upbtn.open .mc-uptxt,.mc-upbtn.open .mc-upsw{display:flex;}\
.mc-upbtn.open .mc-uptxt{display:block;}\
.mc-upbtn .mc-upbody{display:none;flex-direction:column;}\
.mc-upbtn.open .mc-upbody{display:flex;}\
html body #f1 #foto-ref-list.mc-on .f1-ref-row[data-type]{display:grid!important;}\
.mc-ext{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:6px;}\
.mc-ph{display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;border:1px dashed var(--border-hi);background:var(--surface2) center/cover no-repeat;color:var(--muted);cursor:pointer;padding:0;}\
.mc-ph.has{border-style:solid;border-color:rgba(217,184,118,.5);}\
.mc-ph svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;}\
.mc-ph.has svg{display:none;}\
.mc-tag{font-size:11.5px;font-weight:600;color:var(--accent-2,#F0D9A0);}\
.mc-pick{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px;}\
.mc-pick>span{font-size:11.5px;color:var(--muted);margin-right:2px;}\
.mc-pick button{font:inherit;font-size:11.5px;font-weight:500;padding:5px 10px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface2);color:var(--text);cursor:pointer;}\
.mc-pick button.on{background:#D9B876;border-color:#D9B876;color:#1A1408;font-weight:600;}\
.mc-pick.need{padding:6px 8px;border-radius:10px;border:1px solid var(--red,#F87171);background:rgba(248,113,113,.08);}\
.mc-pick.need>span{color:var(--red,#F87171);font-weight:600;}';
function injectCss(){
  if($('mc-style'))return;
  var s=document.createElement('style');s.id='mc-style';s.textContent=CSS;
  (document.head||document.documentElement).appendChild(s);
}

function ensureCtl(){
  var b=$('ftb-wajah');
  if(!b||b.querySelector('.mc-ctl'))return;
  var d=document.createElement('span');
  d.className='mc-ctl';
  d.innerHTML='<span class="mc-arr" role="button" tabindex="0" aria-expanded="false" aria-label="Atur jumlah karakter"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></span>'
    +'<span class="mc-nums" role="group" aria-label="Jumlah karakter"></span>';
  b.appendChild(d);
  b.addEventListener('click',function(e){
    var ctl=e.target&&e.target.closest?e.target.closest('.mc-ctl'):null;
    if(!ctl)return;
    e.stopPropagation();e.preventDefault();
    var num=e.target.closest('[data-n]');
    if(num){setN(parseInt(num.getAttribute('data-n'),10));return;}
    if(e.target.closest('.mc-arr')){
      var open=!ctl.classList.contains('open');
      ctl.classList.toggle('open',open);
      var a=ctl.querySelector('.mc-arr');if(a)a.setAttribute('aria-expanded',open?'true':'false');
    }
  },true);
  b.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ')return;
    var t=e.target;
    if(t&&t.closest&&t.closest('.mc-ctl')){e.preventDefault();e.stopPropagation();t.click();}
  },true);
}
function renderCtl(){
  ensureCtl();
  var ctl=document.querySelector('#ftb-wajah .mc-ctl');
  if(!ctl)return;
  var n=getN(),h='';
  for(var i=1;i<=MAXN;i++)h+='<i data-n="'+i+'" role="button" tabindex="0" aria-label="'+i+' karakter" class="'+(i===n?'on':'')+'">'+i+'</i>';
  var box=ctl.querySelector('.mc-nums');
  if(box&&box.innerHTML!==h)box.innerHTML=h;
}
function renderChips(){
  ['wajah','outfit','produk','lokasi','pose','objek'].forEach(function(t){
    var btn=$('ftb-'+t);if(!btn)return;
    var ic=btn.querySelector('.f1ic');if(!ic)return;
    var old=ic.querySelector('.mc-mini');if(old)old.remove();
    var list=refsOf(t);
    var any=list.some(function(r){return MC.photos[r.id];});
    ic.classList.toggle('mc-has',any);
    if(!any)return;
    var tiles=(mcOn()&&(t==='wajah'||t==='outfit'))?list:list.slice(0,1);
    var h='<span class="mc-mini mc-c'+Math.min(4,tiles.length)+'">'+tiles.map(function(r){
      return MC.photos[r.id]?'<i style="background-image:url(&quot;'+MC.photos[r.id]+'&quot;)"></i>':'<i class="mc-e"></i>';
    }).join('')+'</span>';
    ic.insertAdjacentHTML('beforeend',h);
  });
  /* angka di lencana chip: jumlah foto kalau lebih dari 1 */
  ['wajah','outfit'].forEach(function(t){
    var c=refsOf(t).length,b=$('ftc-'+t);
    if(b&&c>1)b.textContent=String(c);
  });
}

/* ───────── tampilan: tombol upload (pojok kanan atas) ───────── */
function ensureUpBtn(){
  var lab=document.querySelector('#f1 .f1-grp-lab');
  if(!lab||$('mc-upbtn'))return;
  var b=document.createElement('button');
  b.type='button';b.id='mc-upbtn';b.className='mc-upbtn';
  b.setAttribute('aria-label','Pengaturan upload foto');b.setAttribute('aria-expanded','false');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.1-1.6A1.5 1.5 0 0 1 10 3.8h4a1.5 1.5 0 0 1 1.2.6L16.3 6h1.2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.2"/><path class="mc-slash" d="M3 3l18 18"/></svg>'
    +'<span class="mc-upbody"><span class="mc-uptxt">Upload foto hanyalah untuk gambaran saja supaya tidak membingungkan, mematikan ini tidak mempengaruhi apapun.</span>'
    +'<span class="mc-upsw" role="switch" aria-checked="true"><b></b><em style="font-style:normal"></em></span></span>';
  lab.appendChild(b);
  b.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('.mc-upsw')){
      e.stopPropagation();
      MC.uploadOff=!MC.uploadOff;
      try{localStorage.setItem('pb_mc_upload_off',MC.uploadOff?'1':'0');}catch(_){}
      renderUpBtn();renderList();
      return;
    }
    var open=!b.classList.contains('open');
    b.classList.toggle('open',open);
    b.setAttribute('aria-expanded',open?'true':'false');
  });
  /* ketuk di mana saja di luar pemberitahuan -> pemberitahuan menutup (cukup dipasang sekali).
     Fase capture supaya tetap jalan walau elemen lain menahan klik; ketukannya tidak diblok, jadi tombol yang diketuk tetap bekerja. */
  if(!window.__mcUpTutup){
    window.__mcUpTutup=1;
    var tutupUp=function(e){
      var t=$('mc-upbtn');
      if(!t||!t.classList.contains('open'))return;
      if(e.type==='keydown'){if(e.key!=='Escape')return;}
      else if(t.contains(e.target))return;
      t.classList.remove('open');t.setAttribute('aria-expanded','false');
    };
    document.addEventListener('click',tutupUp,true);
    document.addEventListener('keydown',tutupUp,true);
  }
  renderUpBtn();
}
function renderUpBtn(){
  var b=$('mc-upbtn');if(!b)return;
  b.classList.toggle('off',MC.uploadOff);
  var sl=b.querySelector('.mc-slash');if(sl)sl.style.display=MC.uploadOff?'':'none';
  var sw=b.querySelector('.mc-upsw');
  if(sw){sw.setAttribute('aria-checked',MC.uploadOff?'false':'true');var em=sw.querySelector('em');if(em)em.textContent=MC.uploadOff?'Upload foto mati':'Upload foto nyala';}
}

/* ───────── tampilan: baris "Detail tiap foto" ───────── */
var CAMERA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.1-1.6A1.5 1.5 0 0 1 10 3.8h4a1.5 1.5 0 0 1 1.2.6L16.3 6h1.2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.2"/></svg>';
function chipsHtml(kind,r,n,cur,optional){
  var h='<div class="mc-pick'+((kind==='wear'&&MC.attempted&&!cur)?' need':'')+'" data-mc-id="'+r.id+'"><span>'+(kind==='wear'?'Dipakai oleh':'Ditaruh pada (opsional)')+'</span>';
  if(optional)h+='<button type="button" data-mc-'+kind+'="0" class="'+(!cur?'on':'')+'">Tidak diatur</button>';
  for(var k=1;k<=n;k++)h+='<button type="button" data-mc-'+kind+'="'+k+'" class="'+(cur===k?'on':'')+'">Karakter '+k+'</button>';
  return h+'</div>';
}
function decorateList(){
  var list=$('foto-ref-list');
  if(!list)return;
  list.classList.toggle('mc-on',mcOn());
  var n=getN(),multi=mcOn();
  [].forEach.call(list.querySelectorAll('.f1-ref-row'),function(row){
    var id=(row.id||'').replace(/^pc-/,'');
    var r=(FS.refs||[]).filter(function(x){return x.id===id;})[0];
    if(!r||row.querySelector('.mc-ext'))return;
    var ph=MC.photos[r.id];
    var h='';
    if(!MC.uploadOff||ph){
      h+='<button type="button" class="mc-ph'+(ph?' has':'')+'" data-mc-up="'+r.id+'" aria-label="'+(ph?'Ganti foto':'Pilih foto')+'"'+(ph?' style="background-image:url(&quot;'+ph+'&quot;)"':'')+(MC.uploadOff?' disabled':'')+'>'+CAMERA+'</button>';
    }
    if(multi&&(r.type==='wajah'||r.type==='outfit'))h+='<span class="mc-tag">'+(r.type==='wajah'?'Karakter ':'Outfit ')+(r.mcN||1)+'</span>';
    if(multi&&r.type==='outfit')h+=chipsHtml('wear',r,n,r.wearer||0,false);
    if(multi&&r.type==='produk')h+=chipsHtml('hold',r,n,r.holder||0,true);
    if(!h)return;
    var d=document.createElement('div');d.className='mc-ext';d.innerHTML=h;
    row.appendChild(d);
  });
}
function renderList(){try{fRenderList();}catch(e){}renderAll();call('pstSync');}
/* ───────── tukar pasangan outfit (dipanggil dari kotak "Prompt kamu"; aturan konfirmasi sama dengan pilihan "Dipakai oleh") ───────── */
var MSG_TUKAR='Mengubah siapa yang memakai outfit akan mereset semua pilihan setelah Foto Referensi. Lanjutkan?';
var TOAST_TUKAR='Pasangan outfit diubah — ulangi dari Step berikutnya ya';
function outfitDariKarakter(k){return refsOf('outfit').filter(function(r){return r.wearer===k;})[0];}
/* tukar outfit antara karakter nomor a dan b */
function swapWearers(a,b){
  if(!mcOn()||!a||!b||a===b)return;
  autoFill();
  var ra=outfitDariKarakter(a),rb=outfitDariKarakter(b);
  if(!ra&&!rb)return;
  structChange(function(){
    if(ra)ra.wearer=b;
    if(rb)rb.wearer=a;
    autoFill();
    renderList();
  },MSG_TUKAR,TOAST_TUKAR);
}
/* geser semua outfit satu karakter ke depan (2 karakter = saling tukar; 3-4 karakter = berputar) */
function rotateWearers(){
  if(!mcOn())return;
  autoFill();
  var o=refsOf('outfit'),n=getN();
  if(o.length<2)return;
  structChange(function(){
    o.forEach(function(r){r.wearer=(r.wearer%n)+1;});
    autoFill();
    renderList();
  },MSG_TUKAR,TOAST_TUKAR);
}
function renderAll(){
  cleanPhotos();
  renderCtl();
  ensureUpBtn();renderUpBtn();
  renderChips();
  decorateList();
}
function wireList(){
  var list=$('foto-ref-list');
  if(!list||list.getAttribute('data-mc-wired'))return;
  list.setAttribute('data-mc-wired','1');
  list.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    var up=t.closest('[data-mc-up]');
    if(up){e.stopPropagation();pick([up.getAttribute('data-mc-up')]);return;}
    var w=t.closest('[data-mc-wear]');
    if(w){
      e.stopPropagation();
      var box=w.closest('[data-mc-id]');var r=(FS.refs||[]).filter(function(x){return x.id===box.getAttribute('data-mc-id');})[0];
      if(!r)return;
      var k=parseInt(w.getAttribute('data-mc-wear'),10),old=r.wearer||0;
      var other=refsOf('outfit').filter(function(x){return x!==r&&x.wearer===k;})[0];
      structChange(function(){
        r.wearer=k;if(other)other.wearer=old||0;
        autoFill();
        renderList();
      },'Mengubah siapa yang memakai outfit akan mereset semua pilihan setelah Foto Referensi. Lanjutkan?','Pasangan outfit diubah — ulangi dari Step berikutnya ya');
      return;
    }
    var hd=t.closest('[data-mc-hold]');
    if(hd){
      e.stopPropagation();
      var box2=hd.closest('[data-mc-id]');var r2=(FS.refs||[]).filter(function(x){return x.id===box2.getAttribute('data-mc-id');})[0];
      if(!r2)return;
      r2.holder=parseInt(hd.getAttribute('data-mc-hold'),10)||0;
      renderList();
    }
  },true);
}

/* ───────── pembungkus fungsi aplikasi ───────── */
var _add=window.fAddRef;
if(typeof _add==='function')window.fAddRef=function(typeKey){
  var multi=mcOn();
  if(multi&&(typeKey==='pose'||typeKey==='objek')&&!refsOf(typeKey).length){
    toast('Foto '+(typeKey==='pose'?'Pose':'Objek')+' belum bisa dipakai untuk 2+ karakter.','error');
    return;
  }
  var exist=refsOf(typeKey)[0];
  /* ketuk lagi chip yang sudah dipilih = lepas (semua foto tipe itu bila multi karakter) */
  if(exist){
    if(multi&&(typeKey==='wajah'||typeKey==='outfit'))return removeGroup(typeKey);
    return _add.apply(this,arguments);
  }
  if(typeKey==='wajah')FS.mcN=1;
  /* multi karakter + Foto Referensi sudah selesai: tambah semua slot outfit dalam satu konfirmasi */
  if(multi&&typeKey==='outfit'&&f1Done()){
    structChange(function(){newRef('outfit');syncSlots();refreshAll();},'Menambah foto akan mereset semua pilihan setelah Foto Referensi. Lanjutkan?','Foto ditambah \u2014 ulangi dari Step 2 ya');
    return;
  }
  /* batas 8 foto tidak berlaku untuk Produk/Lokasi saat multi karakter (4 karakter + 4 outfit sudah 8) */
  if(multi&&(typeKey==='produk'||typeKey==='lokasi')&&FS.refs.length>=F_MAX_REFS)return addOther(typeKey);
  var before=FS.refs.length;
  var r=_add.apply(this,arguments);
  if(FS.refs.length>before){
    if(typeKey==='outfit'&&getN()>=2){syncSlots();refreshAll();}
    renderAll();
    if(!f1Done())pick(emptySlots(typeKey));
  }
  return r;
};
function addOther(typeKey){
  FS.refCounter++;
  var id='fr'+FS.refCounter,def=FTYPE[typeKey];
  FS.refs.push({id:id,type:typeKey,focus:'',extractCustom:def.extract,ignoreCustom:def.ignore,ukuran:'',autoSyncOutfit:true});
  if(typeKey==='produk')FS.hasProdukFoto=true;
  refreshAll();
  if(f1Done()&&typeof showConfirm==='function'){
    showConfirm('Menambah foto akan mereset semua pilihan setelah Foto Referensi. Lanjutkan?',function(){
      reopenF1();toast('Foto ditambah — ulangi dari Step 2 ya','error');
    },function(){
      FS.refs=FS.refs.filter(function(r){return r.id!==id;});
      FS.hasProdukFoto=FS.refs.some(function(r){return r.type==='produk';});
      refreshAll();
    });
    return;
  }
  pick(emptySlots(typeKey));
}
function removeGroup(type){
  structChange(function(){
    dropRefs(function(r){return r.type===type;});
    if(type==='wajah'){FS.mcN=1;dropRefs(function(r){return r.type==='pose';});}
    FS.hasProdukFoto=FS.refs.some(function(r){return r.type==='produk';});
    syncSlots();
    refreshAll();
  },'Menghapus foto akan mereset semua pilihan setelah Foto Referensi. Lanjutkan?','Foto dihapus — ulangi dari Step 2 ya');
}
var _rm=window.fRemoveRef;
if(typeof _rm==='function')window.fRemoveRef=function(id){
  var r=(FS.refs||[]).filter(function(x){return x.id===id;})[0];
  if(r&&mcOn()&&(r.type==='wajah'||r.type==='outfit'))return removeGroup(r.type);
  var res=_rm.apply(this,arguments);
  /* hapus karakter terakhir (mode 1 karakter): angka kembali 1 */
  if(!refsOf('wajah').length)FS.mcN=1;
  setTimeout(renderAll,0);
  return res;
};
var _uc=window.fUpdateCounters;
if(typeof _uc==='function')window.fUpdateCounters=function(){
  var r=_uc.apply(this,arguments);
  try{renderAll();}catch(e){}
  return r;
};
var _rl=window.fRenderList;
if(typeof _rl==='function')window.fRenderList=function(){
  var r=_rl.apply(this,arguments);
  try{decorateList();}catch(e){}
  return r;
};
var _oor=window.fOpenOutfitRandom;
if(typeof _oor==='function')window.fOpenOutfitRandom=function(){
  if(mcOn()){toast('Isi Outfit Karakter belum bisa dipakai untuk 2+ karakter. Pakai foto Outfit.','error');return;}
  return _oor.apply(this,arguments);
};

function describeRefs(){
  var n=getN(),parts=[];
  parts.push(n+' karakter');
  var o=refsOf('outfit');
  if(o.length){
    var m=o.map(function(r){return 'Outfit '+(r.mcN||1)+' → Karakter '+(r.wearer||'?');}).join(', ');
    parts.push(m);
  }
  var p=refsOf('produk')[0];
  if(p)parts.push('Produk'+(p.holder?' → Karakter '+p.holder:''));
  if(refsOf('lokasi').length)parts.push('Lokasi');
  return parts.join(' · ');
}
var _kr=window.fKonfirmRef;
if(typeof _kr==='function')window.fKonfirmRef=function(){
  if(mcOn()&&!wearerOk()){
    MC.attempted=true;
    try{fToggleF1Details(true);}catch(e){}
    renderList();
    toast('Pilih dulu siapa yang memakai tiap outfit (Detail tiap foto).','error');
    setTimeout(function(){var el=document.querySelector('#foto-ref-list .mc-pick.need');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});},120);
    return;
  }
  var r=_kr.apply(this,arguments);
  try{if(mcOn()&&f1Done()){var a=$('fa1');if(a)a.textContent=describeRefs();}}catch(e){}
  return r;
};
var _rs=window.fRenderSummary;
if(typeof _rs==='function')window.fRenderSummary=function(){
  var r=_rs.apply(this,arguments);
  try{
    var box=$('summary-rows');
    if(box){
      [].forEach.call(box.querySelectorAll('.summary-row'),function(row){
        var k=row.querySelector('.summary-row-key');
        var key=k?k.textContent.trim():'';
        if(key==='Subjek'){row.remove();return;}
        if(key==='Foto Ref'&&mcOn()){var v=row.querySelector('.summary-row-val');if(v){v.classList.remove('empty');v.textContent=describeRefs();}}
      });
    }
  }catch(e){}
  return r;
};
/* nomor step: Subjek Foto (f0) tidak dihitung lagi */
var _fas=window.fActiveSteps;
if(typeof _fas==='function')window.fActiveSteps=function(){
  var b=_fas.apply(this,arguments);
  return b.filter(function(id){return id!=='f0';});
};

/* ───────── subjek otomatis ───────── */
function ensureSubject(){
  try{
    if(FS.subjek||FS.importActive)return;
    if(document.body&&document.body.classList.contains('pb-tour-active'))return; /* tur panduan masih memakai langkah Subjek */
    if(!$('f0')||!$('f1')||typeof _fSubjekAdvance!=='function')return;
    _fSubjekAdvance('hijab'); /* pilihan ini tidak ditulis ke prompt; AI menebak orangnya dari foto referensi */
  }catch(e){}
}
function wrapAfter(name,fn){
  var o=window[name];
  if(typeof o!=='function')return;
  window[name]=function(){var r=o.apply(this,arguments);try{fn();}catch(e){}return r;};
}
wrapAfter('pfaOpen',function(){ensureSubject();renderAll();});
['fResetNow','fReset','fBack1'].forEach(function(n){
  wrapAfter(n,function(){
    if(n!=='fBack1'){FS.mcN=1;MC.photos={};MC.attempted=false;}
    setTimeout(function(){ensureSubject();renderAll();},0);
  });
});

var _rf=window.fResetFrom;
if(typeof _rf==='function')window.fResetFrom=function(from){
  var r=_rf.apply(this,arguments);
  try{if(Number(from)<=1){FS.mcN=1;MC.attempted=false;}setTimeout(renderAll,0);}catch(e){}
  return r;
};

/* ───────── susunan prompt ───────── */
var NUMW={2:'TWO',3:'THREE',4:'FOUR'};
var SING=[
  ['the character looks naturally present','all characters look naturally present'],
  ['copied onto the character and outfit','copied onto all characters and their outfits'],
  ['Light the character and outfit exactly','Light all characters and outfits exactly'],
  ['on the character, the outfit, and the background','on all characters, their outfits, and the background'],
  ['The character must not look cut-out','The characters must not look cut-out']
];
function deepRepl(v){
  if(typeof v==='string'){SING.forEach(function(p){v=v.split(p[0]).join(p[1]);});return v;}
  if(Array.isArray(v))return v.map(deepRepl);
  if(v&&typeof v==='object'){Object.keys(v).forEach(function(k){v[k]=deepRepl(v[k]);});return v;}
  return v;
}
function stripSubject(fj){
  /* subjek tidak ditulis: AI menebak orangnya dari foto referensi (kecuali mode produk saja) */
  if(!fj)return;
  if(typeof fj.subject==='string'&&/^(a woman|a man|a person)$/.test(fj.subject))delete fj.subject;
  if(typeof fj.prompt==='string')fj.prompt=fj.prompt.replace(/ Subject: (a woman|a man|a person)\.(?= |$)/,'');
}
function mcTransform(built){
  var fj=built.fullJson,refs=built.realRefs||[];
  var chars=[],outs=[],prod=null;
  refs.forEach(function(r,i){
    var no=i+1;
    if(r.type==='wajah')chars.push({r:r,no:no,k:chars.length+1});
    else if(r.type==='outfit')outs.push({r:r,no:no});
    else if(r.type==='produk'&&!prod)prod={r:r,no:no};
  });
  var n=chars.length;
  if(n<2)return built;
  var noOfChar=function(k){return chars[k-1]?chars[k-1].no:k;};
  var nos=chars.map(function(c){return c.no;});
  var numList=nos.join(', ').replace(/, (\d+)$/,' and $1');
  var wearOf={};
  outs.forEach(function(o,i){wearOf[o.no]=o.r.wearer||(i+1);});
  var scene=fj.scene||{};
  var style=(typeof _fIntroStyle==='function')?_fIntroStyle(fj.mood_and_tone):((!String(fj.mood_and_tone||'').trim()||/candid/i.test(fj.mood_and_tone))?', shot in a candid and natural style':'');

  /* intro */
  var p=[];
  p.push((fj.product?'A photorealistic product image':'A photorealistic lifestyle fashion image')+style+'.');
  p.push('The image shows exactly '+(NUMW[n]||n)+' people: the characters from reference photos '+numList+', in that order as Character 1 to Character '+n+'. Work out each person\u2019s type (for example a woman, a woman wearing a hijab, or a man) from that character\u2019s own reference photo.');
  if(outs.length){
    p.push(chars.map(function(c){
      var o=outs.filter(function(x){return wearOf[x.no]===c.k;})[0];
      return o?('Character '+c.k+' wears the outfit from reference photo '+o.no+'.'):'';
    }).filter(Boolean).join(' '));
  }
  p.push('Each character\u2019s face comes ONLY from their own character reference photo; ignore every face in all other reference photos. The final image shows only these '+(NUMW[n]||n).toLowerCase()+' people.');
  if(fj.product&&prod){
    var hk=prod.r.holder;
    p.push('Hero product: '+fj.product.name+(fj.product.placement?', '+fj.product.placement+'. ':'. ')+(hk?'The product is with Character '+hk+' only; the other characters do not hold or wear it. ':'')+fj.product.instruction);
  }
  p.push('Scene: '+scene.location+'.');
  p.push('Lighting: '+scene.lighting+'.');
  if(scene.pose)p.push('Character pose, for every character: '+scene.pose+'.');
  if(scene.camera_framing)p.push('Camera framing: '+scene.camera_framing+'.');
  p.push('Camera angle: '+scene.camera_angle+'.');
  p.push('Mood & tone: '+scene.mood_and_tone+'.');
  var intro=p.join(' ');

  /* aturan */
  var identity='FACE & IDENTITY LOCK: There are exactly '+(NUMW[n]||n).toLowerCase()+' characters. '+chars.map(function(c,i){return (i?'the':'The')+' face, facial features, skin tone, and hair of Character '+c.k+' come ONLY from reference photo '+c.no;}).join('; ')+'. Any human face visible in any other reference photo (outfit, location, product) must be completely ignored \u2014 never copy, blend, average, or let it influence any character\u2019s face. Never mix the characters: do not swap, merge, or average their faces, hair, skin tones, or body shapes. '
    +(NUMW[n]||n)+' PEOPLE RULE: the final image shows exactly '+(NUMW[n]||n).toLowerCase()+' people, the characters from reference photos '+numList+'. Every other human in any other reference photo (the people wearing the outfits, and any person or bystander in the location photo or its background) must be completely ignored: do not copy their face, hair, skin tone, body shape, or identity, and do not place them anywhere in the scene. From those photos use only the element assigned to each (the clothes, the place).';
  var assign='';
  if(outs.length){
    assign=chars.map(function(c){
      var o=outs.filter(function(x){return wearOf[x.no]===c.k;})[0];
      return o?('Character '+c.k+' (reference photo '+c.no+') wears ONLY the outfit from reference photo '+o.no+'.'):'';
    }).filter(Boolean).join(' ')+' Do not swap, mix, or share clothes between the characters.';
  }
  var faceRule='This photo may contain real people. Completely ignore every person\u2019s face, hair, skin tone, body shape, and identity in it \u2014 never copy or blend them into the result, and do not include any person visible in this photo (including people in the background) in the result. The faces in the final image come ONLY from the character reference photos ('+numList+').';

  /* foto referensi */
  var rp=(fj.reference_photos||[]).map(function(o){
    var no=o.photo_number,ref=refs[no-1];
    if(!ref)return o;
    var c=chars.filter(function(x){return x.no===no;})[0];
    var out={};
    Object.keys(o).forEach(function(k){
      out[k]=o[k];
      if(k==='type'){
        if(c)out.role='Character '+c.k;
        if(ref.type==='outfit')out.worn_by='Character '+wearOf[no]+' (reference photo '+noOfChar(wearOf[no])+')';
        if(ref.type==='produk'&&ref.holder)out.assigned_to='Character '+ref.holder+' (reference photo '+noOfChar(ref.holder)+')';
      }
    });
    if(c&&out.identity_priority)out.identity_priority='This photo is the ONLY source of Character '+c.k+'\u2019s face and identity (facial features, skin tone, hair). No other reference photo may influence it. This is Character '+c.k+', one of exactly '+(NUMW[n]||n).toLowerCase()+' people in the final image.';
    if(out.face_rule)out.face_rule=faceRule;
    return out;
  });

  /* susun ulang JSON dengan urutan kunci yang rapi */
  var res={};
  Object.keys(fj).forEach(function(k){
    if(k==='subject')return;
    if(k==='prompt'){res.prompt=intro;return;}
    if(k==='identity_rule'){res.identity_rule=identity;if(assign)res.outfit_assignment=assign;return;}
    if(k==='reference_photos'){res.reference_photos=rp;return;}
    res[k]=fj[k];
  });
  if(!res.identity_rule){res.identity_rule=identity;if(assign)res.outfit_assignment=assign;}
  if(res.scene&&res.scene.pose)res.scene.pose='for every character: '+res.scene.pose;
  if(fj.product&&prod&&prod.r.holder&&res.product)res.product.assigned_to='Character '+prod.r.holder;
  if(res.output_quality&&typeof res.output_quality.camera==='string'&&!/must be fully and clearly visible/.test(res.output_quality.camera))
    res.output_quality.camera=res.output_quality.camera+(n===2?' Both characters':' All '+(NUMW[n]||n).toLowerCase()+' characters')+' must be fully and clearly visible in the frame.';
  deepRepl(res);
  /* deepRepl menyentuh intro juga; intro sudah memakai bentuk jamak, jadi tidak ada yang berubah di sana */
  built.fullJson=res;
  return built;
}
var _bp=window._fBuildPromptJSON;
if(typeof _bp==='function')window._fBuildPromptJSON=function(ov){
  var built=_bp.apply(this,arguments);
  try{
    if(!built||!built.fullJson)return built;
    /* prompt hasil impor: kalau JSON aslinya memang tanpa subjek, jangan menambahkan "Subject: a person" lagi */
    if(FS.importActive){if(!String(FS.importSubject||'').trim())stripSubject(built.fullJson);return built;}
    if(ov&&ov.forceProdukSaja)return built;
    if(mcOn())return mcTransform(built);
    if(FS.subjek!=='produk'&&!(typeof fIsNoChar==='function'&&fIsNoChar()))stripSubject(built.fullJson);
  }catch(e){try{console.warn('foto-dua-karakter: gagal menyesuaikan prompt',e);}catch(_){}}
  return built;
};

/* ───────── mulai ───────── */
function boot(){
  injectCss();
  wireList();
  renderAll();
  ensureSubject();
  var f0=$('f0');
  if(f0&&window.MutationObserver){
    var t=0;
    new MutationObserver(function(){
      try{
        var tour=document.body&&document.body.classList.contains('pb-tour-active');
        var tl=f0.getAttribute('data-tl');
        if(!tour&&tl&&tl!=='off')f0.setAttribute('data-tl','off'); /* garis waktu tidak menghitung Subjek lagi */
      }catch(e){}
      if(t)return;
      t=setTimeout(function(){t=0;ensureSubject();},60);
    }).observe(f0,{attributes:true,attributeFilter:['class','data-tl']});
  }
}
/* untuk uji: akses internal */
window.__mc={MC:MC,getN:getN,mcOn:mcOn,syncSlots:syncSlots,setN:setN,wearerOk:wearerOk,mcTransform:mcTransform,renderAll:renderAll,autoFill:autoFill,swapWearers:swapWearers,rotateWearers:rotateWearers};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();
