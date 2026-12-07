/* Fame Style — portail artiste R3R Production.
   Bascule FR/EN (data-fr / data-en) + boutons de téléchargement.
   Le paiement PayPal n'est pas branché : aucun fichier n'est distribué. */
(function () {
  "use strict";

  var currentLang = "fr";

  function applyLang(lang) {
    currentLang = lang;
    document.documentElement.lang = lang === "fr" ? "fr" : "en";
    var els = document.querySelectorAll("[data-fr][data-en]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.textContent = lang === "fr" ? el.getAttribute("data-fr") : el.getAttribute("data-en");
    }
    var btnFr = document.getElementById("btn-fr");
    var btnEn = document.getElementById("btn-en");
    if (btnFr) btnFr.classList.toggle("active", lang === "fr");
    if (btnEn) btnEn.classList.toggle("active", lang === "en");
  }

  function showPaymentNote() {
    var msg = document.getElementById("payment-msg");
    if (!msg) return;
    msg.textContent = currentLang === "fr"
      ? "Paiement bientôt disponible — le paiement PayPal n\u2019est pas encore branch\u00e9."
      : "Payment coming soon \u2014 PayPal payment is not connected yet.";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var btnFr = document.getElementById("btn-fr");
    var btnEn = document.getElementById("btn-en");
    if (btnFr) btnFr.addEventListener("click", function () { applyLang("fr"); });
    if (btnEn) btnEn.addEventListener("click", function () { applyLang("en"); });
    var btns = document.querySelectorAll(".dl-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", showPaymentNote);
    }
    applyLang("fr");
  });
})();
