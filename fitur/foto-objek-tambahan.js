// fitur/foto-objek-tambahan.js — Foto objek tambahan di Prompt Foto AI.
// Daftarnya terpisah dari FS.refs (tidak kena batas F_MAX_REFS / aturan 1 per tipe),
// nomornya selalu sesudah foto referensi utama, dan di prompt hanya jadi "Foto 6 adalah mobil."
(function(){
  var IMG={}; // id -> thumbnail; hanya pratinjau, tidak ikut draf
  function list(){ if(!Array.isArray(FS.objekTambahan)) FS.objekTambahan=[]; return FS.objekTambahan; }
  function dasar(){ return FS.refs.filter(function(r){return r.type!=='outfit_random';}).length; }
  function nama(o){ return String(o.nama||'').replace(/\s+/g,' ').trim().replace(/\.+$/,''); }

  var css=document.createElement('style');
  css.textContent='#fob{margin:14px 0 6px;padding-top:12px;border-top:1px solid var(--border)}'
    +'#fob h4{margin:0 0 8px;font-size:var(--fs-sm);font-weight:600;color:var(--text)}'
    +'.fob-row{display:flex;align-items:center;gap:10px;margin-bottom:8px}'
    +'.fob-th{position:relative;flex:0 0 52px;height:52px;border-radius:var(--radius-md);overflow:hidden;background:var(--surface);border:1px solid var(--border)}'
    +'.fob-th img{width:100%;height:100%;object-fit:cover;display:block}'
    +'.fob-th b{position:absolute;left:0;bottom:0;padding:1px 5px;font-size:11px;background:rgba(0,0,0,.72);color:#fff}'
    +'.fob-row input{flex:1;min-width:0;font-size:16px}'
    +'.fob-row input.kosong{border-color:var(--red)}'
    +'.fob-x{flex:0 0 40px;height:40px;background:none;border:0;color:var(--muted);font-size:22px;cursor:pointer}'
    +'.fob-add{display:block;text-align:center;padding:12px;border:1px dashed var(--border);border-radius:var(--radius-md);color:var(--text);font-size:var(--fs-sm);cursor:pointer}'
    +'.fob-add:focus-within{outline:2px solid var(--text)}'
    +'.fob-add input{position:absolute;opacity:0;width:1px;height:1px}';
  document.head.appendChild(css);

  var panel=document.getElementById('f1-normal-panel');
  if(!panel)return;
  var box=document.createElement('div'); box.id='fob';
  box.innerHTML='<h4>Foto objek lain</h4><div class="fob-rows"></div>'
    +'<label class="fob-add">+ Tambah foto objek<input type="file" accept="image/*" multiple></label>';
  panel.appendChild(box);
  var rows=box.querySelector('.fob-rows');

  function render(){
    var n=dasar();
    rows.textContent='';
    list().forEach(function(o,i){
      var row=document.createElement('div'); row.className='fob-row'; row.dataset.id=o.id;
      row.innerHTML='<span class="fob-th"><img alt="" hidden><b></b></span>'
        +'<input class="inp" maxlength="60" placeholder="Nama objek *wajib, cth: mobil" enterkeyhint="next">'
        +'<button type="button" class="fob-x" aria-label="Hapus foto objek">×</button>';
      row.querySelector('b').textContent='F'+(n+i+1);
      row.querySelector('input').value=o.nama||'';
      if(IMG[o.id]){ var im=row.querySelector('img'); im.src=IMG[o.id]; im.hidden=false; }
      rows.appendChild(row);
    });
  }

  // Tulis baris objek ke prompt yang sudah jadi + kotak urutan upload
  function pasang(){
    var el=document.getElementById('f-prompt-full');
    if(!el||!el.textContent)return;
    var t=el.textContent, n=dasar();
    if(FS.objekBlok) t=t.replace('\n\n'+FS.objekBlok,'');
    var blok=list().map(function(o,i){ return nama(o)?'Foto '+(n+i+1)+' adalah '+nama(o)+'.':''; }).filter(Boolean).join('\n');
    if(blok){
      var h=t.indexOf('\n\nHINDARI:'); if(h<0)h=t.length;
      t=t.slice(0,h)+'\n\n'+blok+t.slice(h);
    }
    FS.objekBlok=blok;
    el.textContent=t;
    var flow=document.querySelector('#f-out-label .fo-flow');
    if(!flow)return;
    flow.querySelectorAll('.fo-obj').forEach(function(x){x.remove();});
    list().forEach(function(o,i){
      var s=document.createElement('div'); s.className='fo-step fo-obj';
      s.innerHTML='<span class="fo-num"></span><svg class="icon fo-ic"><use href="#ic-search"></use></svg><span class="fo-lbl"></span>';
      s.querySelector('.fo-num').textContent=n+i+1;
      s.querySelector('.fo-lbl').textContent=nama(o)||'Objek';
      flow.appendChild(s);
    });
  }

  function kecilkan(file,id){
    var url=URL.createObjectURL(file), im=new Image();
    im.onload=function(){
      var c=document.createElement('canvas'), s=Math.min(im.width,im.height);
      c.width=c.height=112;
      c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,112,112);
      IMG[id]=c.toDataURL('image/jpeg',0.7);
      URL.revokeObjectURL(url);
      var th=rows.querySelector('[data-id="'+id+'"] img'); if(th){th.src=IMG[id];th.hidden=false;}
    };
    im.onerror=function(){URL.revokeObjectURL(url);};
    im.src=url;
  }

  box.addEventListener('change',function(e){
    if(e.target.type!=='file')return;
    Array.prototype.forEach.call(e.target.files,function(f,i){
      var id='ob'+Date.now().toString(36)+i;
      list().push({id:id,nama:''});
      kecilkan(f,id);
    });
    e.target.value='';
    render(); pasang();
    var kosong=Array.prototype.filter.call(rows.querySelectorAll('input'),function(x){return !x.value;})[0];
    if(kosong)kosong.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  rows.addEventListener('input',function(e){
    var id=e.target.closest('.fob-row').dataset.id;
    list().forEach(function(o){ if(o.id===id)o.nama=e.target.value; });
    e.target.classList.remove('kosong');
    pasang();
  });
  // cegah pintasan keyboard global (Enter / C) ikut jalan saat mengetik nama
  rows.addEventListener('keydown',function(e){
    if(e.target.tagName!=='INPUT')return;
    e.stopPropagation();
    if(e.key!=='Enter')return;
    e.preventDefault();
    var all=rows.querySelectorAll('input'), i=Array.prototype.indexOf.call(all,e.target);
    if(all[i+1])all[i+1].focus(); else e.target.blur();
  });
  rows.addEventListener('click',function(e){
    if(!e.target.closest('.fob-x'))return;
    var id=e.target.closest('.fob-row').dataset.id;
    FS.objekTambahan=list().filter(function(o){return o.id!==id;});
    render(); pasang();
  });

  // Nama wajib: tahan "Lanjut" dan "Generate" selama masih ada yang kosong
  function lengkap(){
    var i=list().findIndex(function(o){return !nama(o);});
    if(i<0)return true;
    showToast('Isi nama objek untuk foto '+(dasar()+i+1)+' di Foto Referensi','error');
    var inp=rows.querySelectorAll('input')[i];
    if(inp){ inp.classList.add('kosong'); inp.focus(); }
    return false;
  }
  function bungkus(fn,sebelum,sesudah){
    var asli=window[fn]; if(typeof asli!=='function')return;
    window[fn]=function(){
      if(sebelum && sebelum()===false)return;
      var r=asli.apply(this,arguments);
      if(sesudah)sesudah();
      return r;
    };
  }
  bungkus('fKonfirmRef',lengkap);
  bungkus('fGenerate',lengkap);
  bungkus('_fDoGenerate',null,function(){ FS.objekBlok=''; pasang(); });
  bungkus('fRenderList',null,render);
  bungkus('pfaOpen',null,render);
  bungkus('fResetNow',null,function(){ FS.objekTambahan=[]; FS.objekBlok=''; IMG={}; render(); });
  setTimeout(render,1500); // sesudah draf tersimpan dipulihkan
})();
