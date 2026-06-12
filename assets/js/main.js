/* Türk İstatistik Derneği — site etkileşimleri */
(function () {
  "use strict";

  // Mobil menü aç/kapa
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    // menüden bir bağlantıya tıklayınca kapat (mobil)
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Aktif sayfa vurgusu — body[data-page] ile eşleşen nav linki
  var page = document.body.getAttribute("data-page");
  if (page) {
    var active = document.querySelector('.nav-links a[data-nav="' + page + '"]');
    if (active) active.classList.add("active");
  }

  // Footer yılı
  var y = document.getElementById("yil");
  if (y) y.textContent = new Date().getFullYear();
})();
