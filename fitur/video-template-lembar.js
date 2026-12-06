/* ============================================================
   VIDEO · TEMPLATE · LEMBAR "PAKAI TEMPLATE INI" (Desain C, 6 Des 2026, permintaan user)
   Saat user mengetuk "Pakai template ini" di galeri (video-template.js), sebelum masuk ke halaman isian
   muncul lembar dari bawah: bagian yang sudah terisi (centang) dan yang perlu diisi, lalu satu tombol "Pakai Template".

   video-template.js TIDAK diubah. Berkas ini mencegat ketukan tombol [data-pakai] (fase capture), menampilkan lembar,
   dan baru meneruskan ketukan itu ke handler aslinya setelah user menekan "Pakai Template" di lembar.

   KONFIG = isi lembar per template (kunci = data-pakai). Template yang tidak ada di sini TIDAK dapat lembar
   (langsung ke halaman isian seperti biasa). Kalau nilai bawaan (TEMPLATES[].awal) di video-template.js berubah,
   ubah juga di sini. Semua kelas berawalan pb-tp-ls. Gaya ditanam di sini, app.css tidak diubah.
   ============================================================ */
(function(){
'use strict';

var KONFIG={
  start:{nama:'Start Frame',
    ada:[['Panjang video','16 detik'],['Gaya bicara','Suka bercanda'],['Aksen','Jakarta']],
    perlu:['Nama produk','Karakter','Skrip']},
  raw:{nama:'Raw Asset Cepat',
    ada:[['Panjang video','24 detik'],['Gaya bicara','Ramah'],['Aksen','Netral']],
    perlu:['Nama produk','Karakter','Lokasi dan cahaya','Skrip']}
};
var LS=null;

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function tutup(lanjut){
  if(!LS)return;
  document.removeEventListener('keydown',kunci,true);
  var el=LS.el,asal=LS.asal;LS=null;
  if(el.parentNode)el.parentNode.removeChild(el);
  if(!lanjut){try{if(asal&&document.contains(asal))asal.focus({preventScroll:true});}catch(e){}}
}
function kunci(e){
  if(!LS)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();tutup();return;}
  if(e.key!=='Tab')return;
  var f=LS.el.querySelectorAll('button'),a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}
  else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}
}
function buka(tombol,k){
  tutup();
  var n=k.ada.length+k.perlu.length,i,h;
  h='<div class="pb-tp-ls-scrim" data-tutup></div>'
    +'<section class="pb-tp-ls" role="dialog" aria-modal="true" aria-label="'+esc(k.nama)+'">'
    +'<div class="pb-tp-ls-grab"></div>'
    +'<div class="pb-tp-ls-atas"><h2>'+esc(k.nama)+'</h2><button type="button" class="pb-tp-ls-x" data-tutup aria-label="Tutup">\u2715</button></div>'
    +'<div class="pb-tp-ls-prog" aria-hidden="true">';
  for(i=0;i<n;i++)h+='<i'+(i<k.ada.length?' class="d"':'')+'></i>';
  h+='</div><p class="pb-tp-ls-cnt">'+k.ada.length+' dari '+n+' sudah terisi</p><ol class="pb-tp-ls-ol">';
  k.ada.forEach(function(r){h+='<li class="d"><span class="pb-tp-ls-nd" aria-hidden="true">\u2713</span><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></li>';});
  k.perlu.forEach(function(r){h+='<li class="n"><span class="pb-tp-ls-nd" aria-hidden="true"></span><span>'+esc(r)+'</span><b>Perlu diisi</b></li>';});
  h+='</ol><button type="button" class="btn pb-tp-ls-go" data-lanjut>Pakai Template</button></section>';
  var el=document.createElement('div');el.id='pb-tp-lembar';el.innerHTML=h;
  el.addEventListener('click',function(ev){
    if(!LS)return;
    if(ev.target.closest('[data-tutup]')){tutup();return;}
    if(ev.target.closest('[data-lanjut]')){var b=LS.asal;tutup(true);b.__lsOk=true;b.click();}
  });
  document.body.appendChild(el);
  LS={el:el,asal:tombol};
  document.addEventListener('keydown',kunci,true);
  try{el.querySelector('.pb-tp-ls-go').focus({preventScroll:true});}catch(e){}
}

/* fase capture: jalan lebih dulu dari handler video-template.js */
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-pakai]'):null;
  if(!b)return;
  if(b.__lsOk){b.__lsOk=false;return;}                 // ketukan yang diteruskan dari lembar: biarkan lewat
  var k=KONFIG[b.getAttribute('data-pakai')];
  if(!k)return;                                        // template tanpa konfigurasi: perilaku lama
  e.preventDefault();e.stopPropagation();
  buka(b,k);
},true);

(function css(){
  if(document.getElementById('pb-tp-ls-css'))return;
  var st=document.createElement('style');st.id='pb-tp-ls-css';
  st.textContent=[
    '#pb-tp-lembar{position:fixed;inset:0;z-index:9000;color:var(--text,#e9edf7);}',
    '#pb-tp-lembar .pb-tp-ls-scrim{position:absolute;inset:0;background:rgba(0,0,0,.58);touch-action:none;animation:pbTpLsFade .2s ease both;}',
    '#pb-tp-lembar .pb-tp-ls{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:480px;max-height:90vh;max-height:90dvh;overflow:auto;overscroll-behavior:contain;padding:10px 20px calc(16px + var(--safe-b,0px));background:var(--surface,#151b2b);border:1px solid var(--border-hi,#252d45);border-bottom:0;border-radius:28px 28px 0 0;animation:pbTpLsUp .35s cubic-bezier(.2,.8,.2,1) both;}',
    '#pb-tp-lembar .pb-tp-ls-grab{width:40px;height:4px;margin:0 auto 12px;border-radius:9px;background:var(--border-hi,#252d45);}',
    '#pb-tp-lembar .pb-tp-ls-atas{display:flex;align-items:center;justify-content:space-between;gap:10px;}',
    '#pb-tp-lembar h2{margin:0;font-size:var(--fs-lg,19px);font-weight:600;letter-spacing:-.3px;text-transform:none;color:var(--text,#e9edf7);}',
    '#pb-tp-lembar .pb-tp-ls-x{flex:none;display:grid;place-items:center;width:40px;height:40px;margin:0;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;color:var(--muted,#8b96b3);font:inherit;font-size:16px;letter-spacing:0;text-transform:none;cursor:pointer;}',
    '#pb-tp-lembar .pb-tp-ls-prog{display:flex;gap:4px;margin:12px 0 8px;}',
    '#pb-tp-lembar .pb-tp-ls-prog i{flex:1;height:4px;border-radius:9px;background:var(--surface3,#252d45);}',
    '#pb-tp-lembar .pb-tp-ls-prog i.d{background:var(--green,#34d399);}',
    '#pb-tp-lembar .pb-tp-ls-cnt{margin:0;font-size:var(--fs-sm,13px);color:var(--muted,#8b96b3);}',
    '#pb-tp-lembar .pb-tp-ls-ol{list-style:none;position:relative;margin:12px 0 18px;padding:0;}',
    '#pb-tp-lembar .pb-tp-ls-ol::before{content:"";position:absolute;left:10px;top:24px;bottom:24px;width:2px;background:var(--border-hi,#252d45);}',
    '#pb-tp-lembar .pb-tp-ls-ol li{display:flex;align-items:center;gap:14px;margin:0;padding:12px 0;}',
    '#pb-tp-lembar .pb-tp-ls-ol li span:nth-child(2){flex:1;min-width:0;color:var(--muted,#8b96b3);}',
    '#pb-tp-lembar .pb-tp-ls-ol li b{font-weight:550;text-align:right;}',
    '#pb-tp-lembar .pb-tp-ls-nd{position:relative;z-index:1;flex:none;display:grid;place-items:center;box-sizing:border-box;width:22px;height:22px;border-radius:50%;background:var(--surface,#151b2b);font-size:12px;font-weight:700;}',
    '#pb-tp-lembar li.d .pb-tp-ls-nd{background:var(--green,#34d399);color:#06130D;}',
    '#pb-tp-lembar li.n .pb-tp-ls-nd{border:2px solid var(--warning,#ffb86b);}',
    '#pb-tp-lembar li.n b{color:var(--warning,#ffb86b);}',
    '#pb-tp-lembar .btn.pb-tp-ls-go{display:block;width:100%;min-height:52px;margin:0;padding:12px 16px;font-size:var(--fs-md,16px);font-weight:600;}',
    '@keyframes pbTpLsUp{from{transform:translateY(48px);opacity:0;}}',
    '@keyframes pbTpLsFade{from{opacity:0;}}',
    '@media (prefers-reduced-motion:reduce){#pb-tp-lembar .pb-tp-ls,#pb-tp-lembar .pb-tp-ls-scrim{animation:none;}}'
  ].join('\n');
  document.head.appendChild(st);
})();
})();
