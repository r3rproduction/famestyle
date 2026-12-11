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
    /* Boutons .dl-btn : gérés par le module promo ci-dessous (même fichier). */
    applyLang("fr");
  });
})();

/* Corrections bêta phase 2 (2026-12-11) — Écouter le MP3 + téléchargement promo.
   Même mécanisme que le portail Chikas : validation côté serveur uniquement
   (POST /api/promo/validate), aucune valeur de code en clair ici ;
   localStorage ne stocke QUE {"expires_at": "<ISO 8601>"} — jamais le code.
   Sans code valide : « Paiement bientôt disponible », aucun fichier distribué.
   Titre sans MP3 réel : message honnête, aucun téléchargement, même avec promo. */
(function () {
  'use strict';
  var PROMO_API = 'https://fame-server.thastevefame.workers.dev/api/promo/validate';
  var PROMO_KEY = 'famestyle_promo';
  var promoExpiresAt = null, promoUnlocked = false;
  function isEn() { return (document.documentElement.lang || '').indexOf('en') === 0; }
  function txt(fr, en) { return isEn() ? en : fr; }
  function fmtDate(iso) { if (!iso) return ''; try { var d = new Date(iso); if (isNaN(d.getTime())) return iso; return d.toLocaleDateString(isEn() ? 'en-CA' : 'fr-CA', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return iso; } }
  function okText() { var b = txt('Code accepté \u2014 téléchargements gratuits et illimités', 'Code accepted \u2014 free unlimited downloads'); var d = fmtDate(promoExpiresAt); return d ? b + txt(' (valide jusqu\'au ' + d + ')', ' (valid until ' + d + ')') : b; }
  function readStored() { try { var raw = localStorage.getItem(PROMO_KEY); if (!raw) return false; var d = JSON.parse(raw); if (!d || !d.expires_at) return false; var t = Date.parse(d.expires_at); if (isNaN(t) || t <= Date.now()) return false; promoExpiresAt = d.expires_at; return true; } catch (e) { return false; } }
  function clearStored() { try { localStorage.removeItem(PROMO_KEY); } catch (e) {} promoExpiresAt = null; }
  promoUnlocked = readStored(); if (!promoUnlocked) clearStored();
  function msgFor(btn) {
    var host = btn.closest('li') || btn.closest('.carte-single') || btn.parentNode;
    var m = host ? host.querySelector('.dl-msg') : null;
    if (!m && host) { m = document.createElement('span'); m.className = 'dl-msg'; m.setAttribute('role', 'status'); m.setAttribute('aria-live', 'polite'); host.appendChild(m); }
    return m;
  }
  function refreshLabels() {
    document.querySelectorAll('.dl-btn').forEach(function (btn) {
      if (promoUnlocked && btn.getAttribute('data-mp3')) { btn.textContent = txt('Télécharger \u2014 gratuit', 'Download \u2014 free'); return; }
      var lab = btn.getAttribute(isEn() ? 'data-en' : 'data-fr'); if (lab) btn.textContent = lab;
    });
    var m = document.getElementById('promo-msg');
    if (m && promoUnlocked) m.textContent = okText();
  }
  function init() {
    document.querySelectorAll('.dl-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var msg = msgFor(btn), item = btn.getAttribute('data-item') || '', url = btn.getAttribute('data-mp3');
        if (!url) { if (msg) msg.textContent = txt('MP3 pas encore disponible pour ce titre \u2014 aucun fichier à télécharger pour l\'instant.', 'MP3 not available yet for this track \u2014 no file to download yet.'); return; }
        if (promoUnlocked) {
          var a = document.createElement('a'); a.href = url;
          var base = url.split('?')[0].split('/').pop(); if (base) a.download = base;
          document.body.appendChild(a); a.click(); a.remove();
          if (msg) msg.textContent = txt('Téléchargement lancé \u2014 ', 'Download started \u2014 ') + item;
          return;
        }
        if (msg) msg.textContent = txt('Paiement bientôt disponible \u2014 ', 'Payment coming soon \u2014 ') + item;
        var pm = document.getElementById('payment-msg');
        if (pm && pm !== msg) pm.textContent = txt('Paiement bientôt disponible \u2014 le paiement PayPal n\'est pas encore branché.', 'Payment coming soon \u2014 PayPal payment is not connected yet.');
      });
    });
    document.querySelectorAll('.listen-mp3-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-playlist-index'), 10), tries = 0;
        var sec = document.getElementById('lecteur');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        (function attempt() {
          if (window.Lecteur45Tours && window.Lecteur45Tours.jouerTitreParIndexPlaylist(idx)) return;
          if (++tries < 50) setTimeout(attempt, 200);
        })();
      });
    });
    document.querySelectorAll('.lecteur-piste.jouable').forEach(function (ligne) {
      ligne.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ligne.click(); }
      });
    });
    var apply = document.getElementById('promo-apply');
    if (apply) apply.addEventListener('click', function () {
      var inp = document.getElementById('promo-code'), v = inp ? inp.value.trim() : '', m = document.getElementById('promo-msg');
      if (!v) { if (m) m.textContent = txt('Code invalide', 'Invalid code'); return; }
      if (m) m.textContent = txt('Vérification\u2026', 'Checking\u2026');
      apply.disabled = true;
      fetch(PROMO_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: v }) })
        .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d || {} }; }); })
        .then(function (res) {
          apply.disabled = false; var d = res.data;
          if (res.status === 200 && d.valid) {
            promoUnlocked = true; promoExpiresAt = d.expires_at || null;
            try { localStorage.setItem(PROMO_KEY, JSON.stringify({ expires_at: d.expires_at })); } catch (e) {}
            if (inp) inp.value = '';
            if (m) m.textContent = okText(); refreshLabels();
          } else if (res.status === 200 && d.reason === 'expired') {
            promoUnlocked = false; clearStored(); refreshLabels();
            var dd = fmtDate(d.expires_at);
            if (m) m.textContent = dd ? txt('Code expiré le ' + dd, 'Code expired on ' + dd) : txt('Code expiré', 'Code expired');
          } else if (res.status === 429) {
            var s = d.retry_after_seconds || 60;
            if (m) m.textContent = txt('Trop de tentatives \u2014 réessayez dans ' + s + ' secondes.', 'Too many attempts \u2014 try again in ' + s + ' seconds.');
          } else if (res.status === 200) {
            if (m) m.textContent = txt('Code invalide', 'Invalid code');
          } else if (m) m.textContent = txt('Vérification impossible \u2014 vérifiez la connexion puis réessayez.', 'Could not verify \u2014 check your connection and try again.');
        }).catch(function () {
          apply.disabled = false;
          if (m) m.textContent = txt('Vérification impossible \u2014 vérifiez la connexion puis réessayez.', 'Could not verify \u2014 check your connection and try again.');
        });
    });
    ['btn-fr', 'btn-en'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { setTimeout(refreshLabels, 0); });
    });
    document.querySelectorAll('.lang button[data-set-lang]').forEach(function (b) {
      b.addEventListener('click', function () { setTimeout(refreshLabels, 0); });
    });
    refreshLabels();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
