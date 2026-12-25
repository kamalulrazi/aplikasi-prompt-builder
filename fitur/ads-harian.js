/* ADS SEKALI SEHARI (Des 2026)
   Dipasang di tombol "Generate Prompt" tab Foto & Video.
   Setiap hari, klik PERTAMA ke salah satu tombol tsb akan membuka
   1 link affiliate (acak dari 5 link) di tab baru (background),
   lalu aksi tombol aslinya tetap langsung jalan seperti biasa.
   Klik berikutnya di hari yang sama tidak membuka ads lagi.
   PER AKUN GMAIL (25 Des 2026): tanggal disimpan di users/{uid}.pb_ads_date, jadi Gmail yang sama di
   perangkat lain ikut terhitung. Catatan di perangkat juga dipisah per akun. */
(function () {
  var PB_ADS_LINKS = [
    "https://s.shopee.co.id/9fNRp55fcW",
    "https://s.shopee.co.id/5LESf8YxiZ",
    "https://s.shopee.co.id/9V41cp63Um",
    "https://s.shopee.co.id/2BHQtMSYBn",
    "https://s.shopee.co.id/7Ag6qYwfXI"
  ];
  var PB_ADS_KEY = "pb_ads_last_shown_date";

  function pbAdsToday() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function uid() {
    try { return window.pbCloudUid || localStorage.getItem("pb_last_cloud_uid") || ""; } catch (e) { return ""; }
  }
  function kunci() { var u = uid(); return u ? PB_ADS_KEY + ":" + u : PB_ADS_KEY; }

  // Cocokkan catatan perangkat dengan akun. Hanya setelah sinkron awal selesai (pbCloudReady), supaya tidak
  // membuat dokumen user setengah jadi sebelum data akunnya ditarik.
  var siap = false, uidDicek = "";
  function sinkron() {
    var u = window.pbCloudUid;
    if (!siap || !u || !window.firebase) return;
    uidDicek = u;
    try {
      var ref = firebase.firestore().collection("users").doc(u);
      ref.get().then(function (snap) {
        if (window.pbCloudUid !== u) return; // akun sudah berganti
        var today = pbAdsToday();
        if (snap.exists && snap.data().pb_ads_date === today) localStorage.setItem(kunci(), today);
        else if (localStorage.getItem(kunci()) === today) return ref.set({ pb_ads_date: today }, { merge: true });
      }).then(segar).catch(function (e) { console.warn("Sinkron ads gagal:", e); });
    } catch (e) { console.warn("Sinkron ads gagal:", e); }
  }

  // Selama iklan hari ini belum dibuka, tulisan tombol generate = "Ads sekali sehari"
  var TOMBOL = "#f-gen-btn,#vb-fe-generate-btn,#vb-fe10-generate-btn,#vb-ui-generate-btn,#vb-bulk-btn,.pb-ft-go[data-buat],.pb-tp-buat,.pbi-go";
  var st = document.createElement("style");
  var A = "html.pb-ads-belum :is(" + TOMBOL + ")";
  st.textContent = ".pb-ads-teks{display:none}" + A + "{font-size:0!important;gap:0!important}" + A + ">*{display:none!important}" +
    A + ">.pb-ads-teks{display:inline!important;font-size:15px}" +
    "#pb-ft-adsnote,.pb-tp-adsnote,.pbi-adsnote{display:none!important}";
  document.head.appendChild(st);
  // hilangkan catatan lama yang permanen di bawah tombol
  [].forEach.call(document.querySelectorAll("div"), function (d) {
    if (!d.children.length && d.textContent.trim() === "Ads sehari sekali") d.style.display = "none";
  });
  function tempel() {
    [].forEach.call(document.querySelectorAll(TOMBOL), function (b) {
      if (b.querySelector(".pb-ads-teks")) return;
      var t = document.createElement("span");
      t.className = "pb-ads-teks";
      t.textContent = "Ads sekali sehari";
      b.appendChild(t);
    });
  }
  function segar() {
    var belum = false;
    try { belum = localStorage.getItem(kunci()) !== pbAdsToday(); } catch (e) {}
    document.documentElement.classList.toggle("pb-ads-belum", belum);
  }
  tempel();
  segar();
  new MutationObserver(tempel).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("visibilitychange", function () { segar(); if (!document.hidden) sinkron(); });
  if (window.pbCloudReady) window.pbCloudReady.then(function () { siap = true; sinkron(); });
  // login atau ganti akun setelah aplikasi terbuka
  setInterval(function () { if (window.pbCloudUid && window.pbCloudUid !== uidDicek) { segar(); sinkron(); } }, 2000);
  setInterval(segar, 60000); // ganti hari saat aplikasi masih terbuka

  window.pbMaybeShowAd = function () {
    try {
      var today = pbAdsToday();
      if (localStorage.getItem(kunci()) === today) return;
      localStorage.setItem(kunci(), today);
      segar();
      sinkron();
      var link = PB_ADS_LINKS[Math.floor(Math.random() * PB_ADS_LINKS.length)];
      // matikan dialog "keluar dari laman" sebentar, supaya link langsung terbuka
      window._pbSkipUnloadWarn = true;
      setTimeout(function () { window._pbSkipUnloadWarn = false; }, 1500);
      window.open(link, "_blank", "noopener");
    } catch (e) {
      /* localStorage tidak tersedia (mis. mode privat) — lewati ads, jangan ganggu aksi utama */
    }
  };
})();
