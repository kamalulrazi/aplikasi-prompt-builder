// KUNCI TEMPLATE untuk semua pengguna kecuali admin. Tombol "Pakai" yang terkunci diketuk tidak terjadi apa-apa.
// 1) Kunci sementara (27 Des 2026): p_10 Frame, Asset p_10 & p_8. Tombol berisi hitung mundur, terbuka sendiri setelah BUKA (WIB).
// 2) Asset p_15 (asset_p16) & p_16 (asset_p17), 30 Des 2026: sama, terbuka sendiri setelah BUKA_BARU (WIB).
// 3) Asset Duet (asset_p19) & Eclipse (asset_p20), 31 Des 2026: sama, terbuka sendiri setelah BUKA_DUET (WIB).
// 4) Eclipse (asset_p20) dikunci lagi (1 Jan 2027): terbuka sendiri setelah BUKA_ECLIPSE (WIB).
// 5) Asset Reveal (asset_p21), Switch (asset_p22) & Bloom (asset_p23), 2 Jan 2027: terbuka sendiri setelah BUKA_REVEAL (WIB).
// 6) Stroll (asset_p8) dikunci lagi (2 Jan 2027): terbuka sendiri setelah BUKA_STROLL (WIB).
(function(){
  var BUKA=new Date('2026-12-29T07:30:00+07:00').getTime();
  var BUKA_BARU=new Date('2026-12-31T07:30:00+07:00').getTime();
  var BUKA_DUET=new Date('2027-01-01T07:28:00+07:00').getTime();
  var BUKA_ECLIPSE=new Date('2027-01-02T07:28:00+07:00').getTime();
  var BUKA_REVEAL=new Date('2027-01-03T07:28:00+07:00').getTime();
  var BUKA_STROLL=new Date('2027-01-05T07:28:00+07:00').getTime();
  var SEMENTARA='[data-pakai="frame_p10"],[data-pakai="asset_p10"]';
  var STROLL='[data-pakai="asset_p8"]';
  var BARU='[data-pakai="asset_p16"],[data-pakai="asset_p17"]';
  var DUET='[data-pakai="asset_p19"]';
  var ECLIPSE='[data-pakai="asset_p20"]';
  var REVEAL='[data-pakai="asset_p21"],[data-pakai="asset_p22"],[data-pakai="asset_p23"]';
  var PILIH=SEMENTARA+','+BARU+','+DUET+','+ECLIPSE+','+REVEAL+','+STROLL;
  function admin(){try{return typeof pbIsAdmin==='function'&&pbIsAdmin();}catch(e){return false;}}
  function waktu(b){return b.matches(STROLL)?BUKA_STROLL:b.matches(REVEAL)?BUKA_REVEAL:b.matches(ECLIPSE)?BUKA_ECLIPSE:b.matches(DUET)?BUKA_DUET:b.matches(BARU)?BUKA_BARU:BUKA;}
  function terkunci(b){return !admin()&&Date.now()<waktu(b);}
  function dua(n){return (n<10?'0':'')+n;}
  function segarkan(){
    Array.prototype.forEach.call(document.querySelectorAll(PILIH),function(b){
      if(terkunci(b)){
        var s=Math.max(0,Math.ceil((waktu(b)-Date.now())/1000));
        var teks=dua(Math.floor(s/3600))+':'+dua(Math.floor(s/60)%60)+':'+dua(s%60);
        if(b.textContent!==teks)b.textContent=teks;
        b.setAttribute('data-kunci-p10','1');b.setAttribute('aria-disabled','true');b.style.opacity='.6';b.style.fontVariantNumeric='tabular-nums';
      }else if(b.hasAttribute('data-kunci-p10')){
        b.textContent='Pakai promptnya';
        b.removeAttribute('data-kunci-p10');b.removeAttribute('aria-disabled');b.style.opacity='';
      }
    });
  }
  // fase tangkap di window: ketukan berhenti sebelum sampai ke pembuka lembar
  window.addEventListener('click',function(e){
    var b=e.target&&e.target.closest&&e.target.closest(PILIH);
    if(b&&terkunci(b)){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  new MutationObserver(segarkan).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(segarkan,1000);
  segarkan();
})();
