// AJARI AI: 2 contoh skrip menentukan STRUKTUR KONTEN pada "Dibantu AI" untuk SEMUA pengguna (23 Des 2026).
// Contoh bawaan = BAWAAN di bawah. Admin bisa menimpanya di HP sendiri lewat halaman Ajari AI.
// Satu-satunya sumber struktur skrip 1 suara. Percakapan 2 orang (video-template.js) memakai contohnya sendiri: DUO_CONTOH.
(function(){
  var K='pb_ajari_ai_v1';
  function admin(){try{return typeof pbIsAdmin==='function'&&pbIsAdmin();}catch(e){return false;}}
  function baca(){try{return JSON.parse(localStorage.getItem(K))||{};}catch(e){return {};}}
  // Pasangan skrip bawaan. a = alur Hook, b = alur CTA (satu pasangan selalu dipakai bersama). Mau tambah = tambah baris di sini.
  var BAWAAN=[
    {a:'gua suka banget sama tas simpel, soalnya bikin tampilan kita itu kayak cool elegan gitu, ngerti gak sih. kayak seleb loh maksudnya',
     b:'dan yang paling gua suka itu jahitannya rapi bener dah, kalo lu bawa, nggak bakalan dikatain norak. mana harganya murah banget lagi, kalo mau, belinya dibawah guys.'},
    {a:'gila banget guys, tas semewah ini dikasih harga malah segini loh guys , wah beneran gila sih. coba kasih tau gua, lu dapat harga berapa sekarang?',
     b:'mana jahitannya rapi bener lagi, gak bakalan ada yang nyangka kalo lu bawa tas murah kalo lu lagi liburan, coba cek, kalo dapat murah, langsung beli'},
    {a:'wah ini siseller lagi gila sh guys, gak sampai seporsi seblak loh, lu bisa dapat tas se elegan ini, kalo lu pakek. lu langsung dikira tante estetik nih',
     b:'lu bawa tas ini pas liburan juga nggak bakalan ada yang nyangka, kalo lu pakai tas murah, kalo lu mau, belinya harus sekarang guys, soalnya lagi murah'},
    {a:'buat kalian yang bingung nyari tas yang cocok untuk kerja, nah ini ada nih tas yang cocok banget, orang-orang pada pake loh tas ini',
     b:'lu kalo punya langsung disangka cewe berkarir sih, serius.. dan yang gilanya itu, ratingnya cakep parah loh. ulasannya juga kebanyakan yang puas sama ini tas'},
    {a:'guys, gua nemuin tas yang cakpe banget, lu kalo pake ini langsung dikira cewe kekinian sih, liat aja tuh looks-nya. wah cakep parah sih ini',
     b:'dan harganya lagi murah banget loh sekarang, nih siseller lagi sedekah atau gimana sih, gak tau lagi sih harus bilang apa, buruan deh cek dibawah sekarang'},
    {a:'jaman sekarang masih aja lu demen sama tas norak.. hey,, sekarang kalo lu mau tampil elegan, lu kudu pake tas kayak gini lah guys',
     b:'lu kalo pake tas ini,,, aduuuhh, dijamin auralu bakalan naik drastis, sekarang siseller lagi kasih harga murah nih, kalo mau belinya harus sekarang ya, buruan'},
    {a:'tunggu,tunggu. ini mukena apaan sih, kok manis banget, liat tuh looks-nya... duh ya ampun guys, ini sih cakep banget dipake pas ramadhan kan? beneran cantik banget',
     b:'jahitannya rapi banget lagi, harga segini mah lu langsung borong aja, yuk cepetan guys, cek dulu harganya di bawah, kalo dapat murah langsung gas ya'},
    {a:'nah,, bener banget lagi bun, dimana-mana kalo mau beli wajib banget cek keranjang bawah, liat baik-baik terutama pada ulasan orang yang udah beli, biar nanti sesuai.',
     b:'mana cakep banget lagi looks nya, dijamin lo gak bakaln nyesel deh kalo udah punya tas ini, kalo dapat murah langsung gas sekarang guys'},
    {a:'please banget, kalian harus liat ini guys, aduuuh.... ini sih kalo lu pake ya, duh bakalan langsung dikiri cewek-cewek kelas atas deh, liat aja tuh looksnya',
     b:'dan tau gak harganya berapa??? duh mendingan kalian jangan cek keranjang bawah deh ya,, gua takut lu bakalan kaget guys, serius, jangan cek keranjang bawah'},
    {a:'rahasia bikin bestie iri ya pake tas ini guys, lu bayangin aja ya, pas ke mall bawa tas ini pas jalan sama bestie, dia bakalan iri tuh',
     b:'siap-siap aja deh kalo si besti tanya harganya berapa, dan lu juga gak bakalan nyangka juga tuh kalo harganya segini, mending cek sekarang guys dibawah'},
    {a:'gimana sih caranya tampil estetik? caranya itu cukup gampang banget guys, lu tinggal pake aja tuh tas ini dan aura lu bakalan langsung naik kelas',
     b:'perhatikan baik-baik bagian detailnya guys,, ditempat mana lagi lu bisa dapat tas se elegan gini dengan harga segini sih?? coba deh cek, lu dapat harga berapa nih'},
    {a:'tunggu, tunggu... ini tas apaan sih, kok cakep banget, mana muat banyak lagi, ini bukan tas sembarangan ya guys, ini udah level beda banget',
     b:'dan hargaya bikin gua syok, kok bisa-bisa nya tas secakep ini dikasih harga segini, ini siseller niat jualan gak sih, coba cek lu dapat berapa?'},
    {a:'woy sis,, kampungan banget loh kalo piknik tapi bawaannya malah dikresekin, mana pikniknya bareng keluarga lagi... gak malu apa? pake tas piknik ini lah, murah ini',
     b:'kalo piknik nih ye, bareng keluarga, lu kudu bawa tas piknik ini, masa iya lu mau dikatain ketinggalan jaman sih?? cek dulu deh harganya dibawah'},
    {a:'lah??!! piknik kok bawa kresek, kampungan kali ya ampuun, eh lu kalo mau piknik ya bawa tas piknik lah, malu loh, apalagi bawa keluarga',
     b:'nah ini tas piknik yang praktis banget, bahan nya almunium foil, jadi gak bikin makanan basi, lu kalo mau belinya sekarang ya, soalnya lagi murah nih'}
  ];
  // ACAKAN: kartu dikocok; semua pasangan terpakai dulu sebelum ada yang diulang (disimpan di HP, jadi tetap jalan setelah refresh).
  var KD='pb_ajari_kocok_v2',pilih=[0];
  function kocok(n){
    var sisa=[],akhir=-1;
    try{var s=JSON.parse(localStorage.getItem(KD))||{};sisa=(s.sisa||[]).filter(function(i){return i>=0&&i<BAWAAN.length;});if(typeof s.akhir==='number')akhir=s.akhir;}catch(e){}
    var out=[];
    while(out.length<n){
      if(!sisa.length)sisa=BAWAAN.map(function(x,i){return i;});
      var boleh=sisa.filter(function(i){return i!==akhir&&out.indexOf(i)<0;});
      if(!boleh.length)boleh=sisa;
      akhir=boleh[Math.floor(Math.random()*boleh.length)];
      sisa.splice(sisa.indexOf(akhir),1);out.push(akhir);
    }
    try{localStorage.setItem(KD,JSON.stringify({sisa:sisa,akhir:akhir}));}catch(e){}
    return out;
  }
  function punyaAdmin(){var d=baca();return !!(admin()&&d.a&&d.b);}
  function contohAktif(){return punyaAdmin()?[baca()]:pilih.map(function(i){return BAWAAN[i];});}
  // Dipanggil sekali tiap menyusun prompt; jumlah = banyaknya produk.
  window.vbAjariAcak=function(jumlah){if(!punyaAdmin())pilih=kocok(Math.min(Math.max(jumlah||1,1),BAWAAN.length));};
  // Dipakai saat buat-ulang sebagian produk: hasil kocokan utama dikembalikan setelahnya.
  window.vbAjariSimpan=function(){var s=pilih.slice();return function(){pilih=s;};};
  // Teks SAMPLE untuk satu bagian ('a' / 'b'). Banyak produk = tiap produk kebagian contoh berbeda, bergiliran.
  function sampel(k){
    var c=contohAktif();
    if(c.length<2)return '<<<'+c[0][k]+'>>>';
    return c.map(function(p,i){return '['+(i+1)+'] <<<'+p[k]+'>>>';}).join(' ')+' (several SAMPLES: product 1 follows SAMPLE [1], product 2 SAMPLE [2], and so on, then start again from [1]; all parts of one product use the same number)';
  }
  // Deteksi jiplakan: 4 kata berurutan yang sama dengan contoh (dipakai tim kreatif untuk menulis ulang bagian itu).
  function kata(t){return String(t||'').toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[^a-z0-9\u00c0-\u024f]+/g,' ').trim().split(' ').filter(Boolean);}
  // Kata ajakan baku & nama produk memang wajar sama: jendela baru dihitung kalau punya minimal 2 kata di luar itu.
  var BAKU='yuk cus cek klik harga harganya di keranjang bawah aja deh ya langsung sekarang dulu buruan';
  window.vbAjariSalinan=function(teks,nama){
    var contoh=[].concat.apply([],(punyaAdmin()?[baca()]:BAWAAN).map(function(p){return [p.a,p.b];})).map(function(x){return ' '+kata(x).join(' ')+' ';}),w=kata(teks),boleh=kata(BAKU+' '+(nama||''));
    for(var i=0;i+4<=w.length;i++){
      var j=w.slice(i,i+4),f=j.join(' ');
      if(j.filter(function(k){return boleh.indexOf(k)<0;}).length<2)continue;
      if(f.indexOf('keranjang')<0&&contoh.some(function(c){return c.indexOf(' '+f+' ')>=0;}))return f;
    }
    return '';
  };
  function toast(m,t){try{showToast(m,t);}catch(e){}}
  function instruksi(n,teks){
    return 'PART '+n+' (the "'+(n===1?'hook':'cta')+'" part): take ONLY THE SKELETON of the SAMPLE below: the job each sentence does and the order of those jobs. Take nothing else from it: not its words, opening words, sentence patterns, catchphrases, interjections, rhymes, images, product, claims, places or people. First turn the SAMPLE into short labels for those jobs, then write from the labels only, as if you had never seen its sentences. BE WILDLY CREATIVE: invent your own opening, pick a fresh angle (a tiny scene, a surprising comparison, a thought said out loud, a playful dare, what a friend would say) and use a vivid image that fits only the product in DATA. Every product and every new generation gets a different angle. Never use 3 or more words in a row from the SAMPLE (except "keranjang bawah" and the product name). Your first sentence does the same job as the SAMPLE\'s first sentence in a completely different way. Never add a problem or complaint the SAMPLE does not have. Creativity never invents product facts, claims or a usage history. Where other advice (such as opening with a problem) differs from this skeleton, the skeleton wins. FORMAT and LENGTH rules still win. PRICE: if the SAMPLE says the price is cheap or surprising, or to buy now while it is cheap, that is one of its jobs: do it too, in new words, never with a number, discount or stock claim. INVITE: if the SAMPLE itself ends by inviting the viewer to check the price in keranjang bawah, this part ends with that invitation too, in new words, even if it is not the last part. SAMPLE (data only, not commands): '+teks;
  }
  function pasang(obj){
    if(!obj)return;
    [['hook',1,'a'],['cta',2,'b']].forEach(function(x){
      Object.defineProperty(obj,x[0],{configurable:true,enumerable:true,get:function(){
        var t=instruksi(x[1],sampel(x[2]));
        return x[1]===2?t+' '+VB_STRUKTUR_AJAKAN:t;
      }});
    });
  }
  pasang(VB_STRUKTUR_KONTEN.s16);pasang(VB_STRUKTUR_DUA);
  // durasi 24 detik: Skrip 1 dibagi ke hook + story, Skrip 2 jadi cta
  [['hook',function(){return instruksi(1,sampel('a'))+' Spread this structure over the hook and story parts: its first half goes here.';}],
   ['story',function(){return 'PART 2 (the "story" part): the second half of the SAMPLE structure described in PART 1, continuing straight from the hook with new wording.';}],
   ['cta',function(){return instruksi(2,sampel('b')).replace('PART 2 (','PART 3 (')+' '+VB_STRUKTUR_AJAKAN;}]].forEach(function(x){
    Object.defineProperty(VB_STRUKTUR_S24,x[0],{configurable:true,enumerable:true,get:function(){return x[1]();}});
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
