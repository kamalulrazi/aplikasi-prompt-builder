// KUNCI SEMENTARA p_10 Frame & Asset dan p_8 Asset (25 Des 2026): semua pengguna kecuali admin.
// Tombol "Generate prompt" berisi hitung mundur; diketuk tidak terjadi apa-apa. Terbuka sendiri setelah waktunya lewat.
// Ubah BUKA untuk memperpanjang / mempercepat (waktu WIB).
(function(){
  var BUKA=new Date('2026-12-26T18:00:00+07:00').getTime();
  var PILIH='[data-pakai="frame_p10"],[data-pakai="asset_p10"],[data-pakai="asset_p8"]';
  function admin(){try{return typeof pbIsAdmin==='function'&&pbIsAdmin();}catch(e){return false;}}
  function terkunci(){return Date.now()<BUKA&&!admin();}
  function dua(n){return (n<10?'0':'')+n;}
  function segarkan(){
    var kunci=terkunci(),s=Math.max(0,Math.ceil((BUKA-Date.now())/1000));
    var teks=dua(Math.floor(s/3600))+':'+dua(Math.floor(s/60)%60)+':'+dua(s%60);
    Array.prototype.forEach.call(document.querySelectorAll(PILIH),function(b){
      if(kunci){
        if(b.textContent!==teks)b.textContent=teks;
        b.setAttribute('data-kunci-p10','1');b.setAttribute('aria-disabled','true');b.style.opacity='.6';b.style.fontVariantNumeric='tabular-nums';
      }else if(b.hasAttribute('data-kunci-p10')){
        b.textContent='Generate prompt';
        b.removeAttribute('data-kunci-p10');b.removeAttribute('aria-disabled');b.style.opacity='';
      }
    });
  }
  // fase tangkap di window: ketukan berhenti sebelum sampai ke pembuka lembar
  window.addEventListener('click',function(e){
    if(e.target&&e.target.closest&&e.target.closest(PILIH)&&terkunci()){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  new MutationObserver(segarkan).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(segarkan,1000);
  segarkan();
})();
