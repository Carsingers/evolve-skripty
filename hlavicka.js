/* EVOLVE · hlavička webu (registrovaný skript v <head>).
   Webflow u tohoto tarifu nedovolí vlastní kód v Head, proto tohle dělá skript:
   1. Ikony webu místo výchozích ikon Webflow. Až budou nahrané v Site settings › General
      (soubory webflow/seo/favicon-32.png a webclip-256.png), blok nic nedělá a může zmizet.
   2. Google Tag Manager hned při uloženém souhlasu. Musí sedět s cookies.js
      (verze textu, kontejner, blokované značky, klíč, platnost 365 dní). */
(function () {
  "use strict";
  if (/(^|\.)webflow\.com$/.test(location.hostname)) return; /* Designer: viz cookies.js */
  var D = document, CDN = "https://cdn.prod.website-files.com/6afac6ed2026f8f6c14df738/";
  function ikony() {
    var vychozi = D.querySelectorAll('link[href*="/img/favicon.ico"],link[href*="/img/webclip.png"]');
    if (!vychozi.length) return;
    [].forEach.call(vychozi, function (l) { l.remove(); });
    [["icon", "6b2c26a635c57d54b792a859_evolve-favicon-32.png", "32x32"],
     ["icon", "6b2c26a6ca60447045ba3f7c_evolve-favicon-256.png", "256x256"],
     ["apple-touch-icon", "6b2c26a6a9d4520e314d010a_evolve-webclip-256.png", "256x256"]].forEach(function (i) {
      var l = D.createElement("link");
      l.rel = i[0]; l.type = "image/png"; l.setAttribute("sizes", i[2]); l.href = CDN + i[1];
      D.head.appendChild(l);
    });
  }
  ikony();
  /* výchozí odkazy můžou být v HTML až za tímto skriptem */
  D.addEventListener("DOMContentLoaded", ikony);

  try {
    var ostra = /(^|\.)evolvedevpack\.cz$/.test(location.hostname);
    if (!ostra && !/[?&]cookies-ga=test\b/.test(location.search)) return;
    var s = JSON.parse(localStorage.getItem("ev-souhlas") || "null"), stari;
    if (!s || s.v !== "2026-12-23" || s.analytika !== true) return;
    stari = Date.now() - Date.parse(s.ts);
    if (!(stari >= 0 && stari <= 31536e6)) return;
    window.__ofsGa = 1;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    window.dataLayer.push({ "gtm.blocklist": ["sandboxedScripts", "awct", "gclidw", "sp"] });
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var e = D.createElement("script");
    e.async = true;
    e.src = "https://www.googletagmanager.com/gtm.js?id=GTM-PPJH29V6";
    D.head.appendChild(e);
  } catch (x) { /* měření nesmí rozbít stránku */ }
})();
