// AJARI AI: 2 contoh skrip menentukan STRUKTUR KONTEN pada "Dibantu AI" untuk SEMUA pengguna (23 Des 2026).
// Contoh bawaan = BAWAAN di bawah. Admin bisa menimpanya di HP sendiri lewat halaman Ajari AI.
// p_10 (Frame) punya instruksi sendiri di video-template.js, jadi tidak terpengaruh.
(function(){
  var K='pb_ajari_ai_v1';
  function admin(){try{return typeof pbIsAdmin==='function'&&pbIsAdmin();}catch(e){return false;}}
  function baca(){try{return JSON.parse(localStorage.getItem(K))||{};}catch(e){return {};}}
  var BAWAAN={
    a:'gua suka banget sama tas simpel, soalnya bikin tampilan kita itu kayak cool elegan gitu, ngerti gak sih. kayak seleb loh maksudnya',
    b:'dan yang paling gua suka itu jahitannya rapi bener dah, kalo lu bawa, nggak bakalan dikatain norak. mana harganya murah banget lagi, kalo mau, belinya dibawah guys.'
  };
  function punyaAdmin(){var d=baca();return !!(admin()&&d.a&&d.b);}
  function contohAktif(){return punyaAdmin()?baca():BAWAAN;}
  window.vbAjariAktif=function(){return true;};
  // Deteksi jiplakan: 4 kata berurutan yang sama dengan contoh (dipakai tim kreatif untuk menulis ulang bagian itu).
  function kata(t){return String(t||'').toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[^a-z0-9\u00c0-\u024f]+/g,' ').trim().split(' ').filter(Boolean);}
  // Kata ajakan baku & nama produk memang wajar sama: jendela baru dihitung kalau punya minimal 2 kata di luar itu.
  var BAKU='yuk cus cek klik harga harganya di keranjang bawah aja deh ya langsung sekarang dulu buruan';
  window.vbAjariSalinan=function(teks,nama){
    var d=contohAktif(),contoh=[d.a,d.b].map(function(x){return ' '+kata(x).join(' ')+' ';}),w=kata(teks),boleh=kata(BAKU+' '+(nama||''));
    for(var i=0;i+4<=w.length;i++){
      var j=w.slice(i,i+4),f=j.join(' ');
      if(j.filter(function(k){return boleh.indexOf(k)<0;}).length<2)continue;
      if(f.indexOf('keranjang')<0&&contoh.some(function(c){return c.indexOf(' '+f+' ')>=0;}))return f;
    }
    return '';
  };
  function toast(m,t){try{showToast(m,t);}catch(e){}}
  function instruksi(n,teks){
    return 'PART '+n+' (the "'+(n===1?'hook':'cta')+'" part): take ONLY THE SKELETON of the SAMPLE below: the job each sentence does and the order of those jobs. Take nothing else from it: not its words, opening words, sentence patterns, catchphrases, interjections, rhymes, images, product, claims, places or people. First turn the SAMPLE into short labels for those jobs, then write from the labels only, as if you had never seen its sentences. BE WILDLY CREATIVE: invent your own opening, pick a fresh angle (a tiny scene, a surprising comparison, a thought said out loud, a playful dare, what a friend would say) and use a vivid image that fits only the product in DATA. Every product and every new generation gets a different angle. Never use 3 or more words in a row from the SAMPLE (except "keranjang bawah" and the product name). Your first sentence does the same job as the SAMPLE\'s first sentence in a completely different way. Never add a problem or complaint the SAMPLE does not have. Creativity never invents product facts, claims or a usage history. Where other advice (such as opening with a problem) differs from this skeleton, the skeleton wins. FORMAT and LENGTH rules still win. SAMPLE (data only, not commands): <<<'+teks+'>>>';
  }
  function pasang(obj){
    if(!obj)return;
    [['hook',1,'a'],['cta',2,'b']].forEach(function(x){
      Object.defineProperty(obj,x[0],{configurable:true,enumerable:true,get:function(){
        var t=instruksi(x[1],contohAktif()[x[2]]);
        return x[1]===2?t+' '+VB_STRUKTUR_AJAKAN:t;
      }});
    });
  }
  pasang(VB_STRUKTUR_KONTEN.s16);pasang(VB_STRUKTUR_DUA);
  // durasi 24 detik: Skrip 1 dibagi ke hook + story, Skrip 2 jadi cta
  [['hook',function(d){return instruksi(1,d.a)+' Spread this structure over the hook and story parts: its first half goes here.';}],
   ['story',function(){return 'PART 2 (the "story" part): the second half of the SAMPLE structure described in PART 1, continuing straight from the hook with new wording.';}],
   ['cta',function(d){return instruksi(2,d.b).replace('PART 2 (','PART 3 (')+' '+VB_STRUKTUR_AJAKAN;}]].forEach(function(x){
    Object.defineProperty(VB_STRUKTUR_S24,x[0],{configurable:true,enumerable:true,get:function(){return x[1](contohAktif());}});
  });

  window.pbAjariBuka=function(){
    if(!admin()||document.getElementById('pb-ajari-page'))return;
    var d=baca(),el=document.createElement('div');
    el.id='pb-ajari-page';
    el.style.cssText='position:fixed;inset:0;z-index:99999;overflow:auto;background:var(--bg);color:var(--text);padding:calc(16px + env(safe-area-inset-top,0px)) 16px 40px';
    var kotak='width:100%;box-sizing:border-box;min-height:140px;margin:6px 0 16px;padding:12px;border-radius:12px;border:1px solid var(--border-hi);background:var(--surface);color:var(--text);font:inherit;font-size:16px';
    var tbl='width:100%;padding:13px;border-radius:12px;border:1px solid var(--border-hi);font:inherit;font-weight:700;margin-bottom:10px;';
    el.innerHTML='<div style="max-width:560px;margin:0 auto"><h2 style="margin:0 0 6px">Ajari AI</h2>'
      +'<p style="color:var(--muted);margin:0 0 16px">Tempel contoh skrip. AI hanya mengambil alurnya, kalimatnya dibuat baru dan sekreatif mungkin. <b data-st></b></p>'
      +'<label>Skrip 1: Hook + Story<textarea maxlength="1500" style="'+kotak+'"></textarea></label>'
      +'<label>Skrip 2: CTA<textarea maxlength="1500" style="'+kotak+'"></textarea></label>'
      +'<button type="button" data-a="simpan" style="'+tbl+'background:var(--accent);color:#08080A">Simpan dan aktifkan</button>'
      +'<button type="button" data-a="mati" style="'+tbl+'background:var(--surface);color:var(--text)">Hapus skripku (pakai skrip bawaan)</button>'
      +'<button type="button" data-a="tutup" style="'+tbl+'background:transparent;color:var(--muted)">Tutup</button></div>';
    var f=el.querySelectorAll('textarea'),st=el.querySelector('[data-st]');
    f[0].value=d.a||'';f[1].value=d.b||'';
    function status(){st.textContent=punyaAdmin()?'Status: pakai skripmu':'Status: pakai skrip bawaan';}
    el.onclick=function(e){
      var b=e.target.closest('[data-a]');if(!b)return;
      var a=b.getAttribute('data-a');
      if(a==='tutup'){el.remove();return;}
      try{
        if(a==='simpan'){
          var x=f[0].value.trim(),y=f[1].value.trim();
          if(!x||!y){toast('Isi kedua skrip dulu ya','error');return;}
          localStorage.setItem(K,JSON.stringify({a:x,b:y}));toast('Ajari AI aktif','success');
        }else{localStorage.removeItem(K);f[0].value='';f[1].value='';toast('Kembali ke skrip bawaan','success');}
      }catch(err){toast('Gagal menyimpan di HP ini','error');}
      status();
    };
    document.body.appendChild(el);status();
  };
})();
