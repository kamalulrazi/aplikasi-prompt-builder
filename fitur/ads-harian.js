/* ADS SEKALI SEHARI (Des 2026)
   Dipasang di tombol "Generate Prompt" tab Foto & Video.
   Setiap hari, klik PERTAMA ke salah satu tombol tsb akan membuka
   1 link affiliate (acak dari 5 link) di tab baru (background),
   lalu aksi tombol aslinya tetap langsung jalan seperti biasa.
   Klik berikutnya di hari yang sama tidak membuka ads lagi. */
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

  window.pbMaybeShowAd = function () {
    try {
      var today = pbAdsToday();
      if (localStorage.getItem(PB_ADS_KEY) === today) return;
      localStorage.setItem(PB_ADS_KEY, today);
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
