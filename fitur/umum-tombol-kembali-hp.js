// fitur/umum-tombol-kembali-hp.js
// Tombol Kembali HP = mundur satu lapisan di dalam aplikasi, bukan langsung keluar.
// Lapisan yang sudah mengurus riwayat sendiri (template foto, popup template video,
// film pendek) tetap jalan: popstate yang mendarat di entri "penjaga" diabaikan.
(function(){
  var siapKeluar=false, timer=null;

  function pasangPenjaga(){
    try{
      var s=history.state;
      // jangan menumpuk di atas penjaga atau entri milik fitur lain
      if(s&&(s.pbBack||s.pbFt||s.pbTpPop||s.pbFp))return;
      history.pushState({pbBack:1},'');
    }catch(e){}
  }

  function $(q){return document.querySelector(q);}
  function tampak(el){
    if(!el||!el.getClientRects().length)return false;
    var c=getComputedStyle(el);
    return c.visibility!=='hidden'&&c.opacity!=='0';
  }
  function klik(q){
    var a=[].filter.call(document.querySelectorAll(q),tampak);
    if(!a.length)return false;
    a[a.length-1].click();
    return true;
  }

  // jalankan fungsi tutup kalau lapisannya sedang tampil
  function tutupJika(q,fn){
    if(!tampak($(q))||typeof window[fn]!=='function')return false;
    window[fn]();return true;
  }

  // true = ada yang ditutup / dimundurkan; false = tidak boleh pindah layar (tawarkan keluar)
  function mundur(){
    // 0. layar yang tidak boleh ditembus: login, tur, dan proses generate
    if(tampak($('#login-gate'))||document.body.classList.contains('pb-tour-active'))return false;
    if(typeof VAI!=='undefined'&&VAI&&VAI._isGenerating)return false;

    // dialog pilihan: Batal kalau ada, selain itu tahan (user harus memilih sendiri)
    if(klik('.pb-ms-ask-x'))return true;
    if([].some.call(document.querySelectorAll('.confirm-overlay'),tampak))return true;

    if(tutupJika('#step-jump-overlay','fCloseStepJump')||
       tutupJika('#apikey-modal-overlay','closeApiKeyModal')||
       tutupJika('#outfit-random-modal','fCloseOutfitRandom')||
       tutupJika('#vb-hookcopied-overlay','vbCloseHookCopiedNotif')||
       tutupJika('#vb-fe-sheet','vbFeCloseSheet')||
       tutupJika('#vb-ui-sheet','vbUiCloseSheet'))return true;
    if(tampak($('#vb-videoguide-overlay'))){klik('#vb-videoguide-back-btn');return true;}

    // 1. popup & lembar, dari yang paling atas
    var tutup=['#pb-ajari-page [data-a=tutup]','#pb-vz.show,#pb-vz.open','#pb-flow-sublightbox','#pb-flow-lightbox','#pb-shot-lightbox',
      '#vb-foto-zoom-overlay','.vbc-sheet .vbc-x','#pb-saved-overlay-close',
      '[onclick="pbCloseUpgradeModal()"]','.pbi-x','.pb-tp-ls-x'];
    for(var i=0;i<tutup.length;i++) if(klik(tutup[i]))return true;

    var os=$('#os-overlay.show');
    if(os&&typeof osClose==='function'){osClose();return true;}

    // 2. Karakter Sheet
    if(tampak($('#cs-modal'))){
      if(!klik('#cs-back-btn')&&typeof csCloseModal==='function')csCloseModal();
      return true;
    }

    // 3. Prompt Foto AI: mundur per step, di step pertama baru keluar
    var foto=$('#foto.page.active.pfa-open');
    if(foto){
      if(foto.classList.contains('pfa-v-prompt')&&typeof pfaView==='function'){pfaView('pilih');return true;}
      // step 2 dst: jalankan "Kembali" milik kartu yang sedang tampil.
      // f1 = step pertama di layar (f2 tidak dipakai), dari situ langsung keluar.
      for(var n=3;n<=9;n++){
        var k=document.getElementById('f'+n);
        if(!k||/\b(done|hidden|pending)\b/.test(k.className)||!tampak(k))continue;
        var b=k.querySelector('.wback:not(.hidden)');
        if(b){b.click();return true;}
      }
      var gen=$('#f-gen-area');
      if(tampak(gen)&&typeof fSummaryEdit==='function'){
        for(var m=9;m>=1;m--){
          var d=document.getElementById('f'+m);
          if(d&&d.classList.contains('done')){fSummaryEdit(m);return true;}
        }
      }
      if(typeof pfaClose==='function'){klik('.pfa-back')||pfaClose();return true;}
    }

    // 4. tombol Kembali yang sedang tampil di halaman aktif
    // .pb-ms-kembali = halaman "Bikin Skrip Mu Sendiri" di dalam tab Akun & Panduan: Kembali menutupnya dulu
    // (balik ke isi tab Akun), bukan langsung loncat ke tab Foto dan meninggalkan halaman skrip terbuka.
    if(klik('.page.active .pb-tp-kembali,.page.active .pbw-bk,.page.active .pb-bk-ic,.page.active .pb-ms-kembali,'+
      '.page.active .wback,.page.active [onclick$="Kembali()"],.page.active [onclick="vbUiKembaliSkrip()"]'))return true;

    // 5. tab lain -> balik ke tab Foto (beranda)
    var aktif=$('.page.active'), beranda=$('.nav .ntab');
    if(aktif&&aktif.id!=='foto'&&beranda){beranda.click();return true;}

    return false;
  }

  window.addEventListener('popstate',function(e){
    // mendarat di penjaga / entri fitur lain = lapisan di atasnya yang baru ditutup
    if(e.state&&(e.state.pbBack||e.state.pbFt||e.state.pbTpPop||e.state.pbFp))return;
    if(siapKeluar)return;
    if(mundur()){pasangPenjaga();return;}
    // di beranda: minta tekan sekali lagi
    siapKeluar=true;
    if(typeof showToast==='function')showToast('Tekan Kembali sekali lagi untuk keluar','info');
    clearTimeout(timer);
    timer=setTimeout(function(){siapKeluar=false;pasangPenjaga();},2000);
  });

  // dipasang saat user menyentuh layar (Chrome mengabaikan riwayat yang dibuat tanpa sentuhan)
  document.addEventListener('click',function(e){
    if(!e.isTrusted)return; // klik buatan skrip tidak dihitung sentuhan
    siapKeluar=false;clearTimeout(timer);
    pasangPenjaga();
  },true);
})();
