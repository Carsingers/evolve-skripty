/* EVOLVE · cookie lišta a Google Tag Manager až po souhlasu (šablona ofs-cookies, úprava pro GTM 23. 12. 2026).
   Kontejner je převzatý ze starého webu: GA4 G-1PHFZ89ST7, Microsoft Clarity, Leady.
   Zablokované přes gtm.blocklist: Cookiebot (ukázal by druhou lištu) a reklamní značky (lišta nemá marketingovou kategorii).
   Základní režim Consent Mode: dokud návštěvník nepřijme měření, od Googlu se nenačte nic (ani gtm.js).
   Reklamní úložiště je vždy odmítnuté (lišta nemá marketingovou kategorii).

   Markup (Webflow komponenta, texty upravitelné v Designeru; šablona cookies-lista.html):
     [data-cookies-lista]                 kořen lišty, role="dialog"; bez třídy is-open je skrytý (cookies.css)
     [data-cookies-volba="prijmout"]      tlačítko Přijmout vše
     [data-cookies-volba="odmitnout"]     tlačítko Jen nezbytné (stejně velké a stejné barvy)
     [data-cookies-stav]                  řádek se stavem volby, vyplní skript při otevření z odkazu (jinak skrytý)
     [data-cookies-otevrit]               odkaz kdekoli (patička „Nastavení cookies“, /cookies), otevře lištu znovu
   Volitelně na kořeni data-cookies-evidence="URL Apps Scriptu" přebije KONFIG.evidence.

   Volba je v localStorage pod KONFIG.klic: {v, id, ts, analytika}. Souhlas platí 12 měsíců, odmítnutí 6 měsíců,
   jiná verze textu lišty (KONFIG.verze) = zeptat se znovu. Do evidence (Google tabulka klienta přes Apps Script) jde
   sendBeacon s id, časem, volbou, verzí a cestou stránky; bez IP a bez údajů o prohlížeči. Dokud není URL, neposílá se nic.

   Ostrá doména: dokud není KONFIG.ostre true, skript tam nedělá nic (lišta skrytá, GA se nenačte), takže jde nasadit
   a publikovat dřív, než klient schválí texty. Na testu (*.webflow.io, localhost) běží lišta celá, GA se místo načtení
   jen vypíše do konzole, ať testy nekazí data; ?cookies-ga=test načte GA i na testu (debug_mode, audit cookies).
   Skript hlavicka.js v <head> načte GA hned při uloženém souhlasu; tady se pak nic nenačítá podruhé.
   KONFIG.verze, KONFIG.gtm, KONFIG.blokovat, KONFIG.klic a platnost souhlasu musí sedět s hlavicka.js. */
(function () {
  "use strict";
  /* Ve Webflow (Designer i náhled se zapnutým vlastním kódem) se lišta nespouští: přesouvá se do body a to
     Reactu, který tam stránku drží, rozbije překreslení = bílá stránka. Na *.webflow.io a ostré doméně běží. */
  if (/(^|\.)webflow\.com$/.test(location.hostname)) return;
  var KONFIG = {
    verze: "2026-12-24",              /* datum textu lišty (RRRR-MM-DD), text sám je ve Webflow v komponentě Footer; změna textu = nová verze = všichni se zeptají znovu */
    gtm: "GTM-PPJH29V6",                   /* kontejner klienta; prázdné = lišta jen eviduje volbu */
    blokovat: ["sandboxedScripts", "awct", "gclidw", "sp"], /* šablona Cookiebotu, konverze Ads, Conversion Linker, remarketing */
    evidence: "",                          /* URL /exec Apps Scriptu klienta; doplní se, až ho klient nasadí */
    ostre: true,                           /* na ostré doméně lišta běží; vypnout = false (skript tam pak nedělá nic) */
    ostraDomena: /(^|\.)evolvedevpack\.cz$/, /* např. minimedica\.cz */
    klic: "ev-souhlas",
    dnyAno: 365,                           /* platnost souhlasu */
    dnyNe: 182                             /* po odmítnutí se znovu neptat dřív než za 6 měsíců (ÚOOÚ) */
  };

  var DEN = 864e5;
  var host = location.hostname;
  var ostraDomena = KONFIG.ostraDomena.test(host);
  if (ostraDomena && !KONFIG.ostre) return;
  var gaTest = !ostraDomena && /[?&]cookies-ga=test\b/.test(location.search);

  var lista = document.querySelector("[data-cookies-lista]");
  /* Ve Webflow žije lišta v komponentě patičky (je tak na každé stránce). Patička bývá sticky s vlastní vrstvou
     a fixní lišta by zůstala pod obsahem, proto ji přesuneme přímo do body. */
  if (lista && lista.parentNode !== document.body) document.body.appendChild(lista);

  function nacti() {
    try {
      var s = JSON.parse(localStorage.getItem(KONFIG.klic) || "null");
      if (!s || s.v !== KONFIG.verze || typeof s.analytika !== "boolean" || !s.id || !s.ts) return null;
      var stari = Date.now() - Date.parse(s.ts);
      if (!(stari >= 0) || stari > (s.analytika ? KONFIG.dnyAno : KONFIG.dnyNe) * DEN) return null;
      return s;
    } catch (e) { return null; }
  }

  function noveId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(b);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  /* GTM až po souhlasu. Stejná logika je v hlavicka.js (window.__ofsGa hlídá dvojí načtení). */
  function spustGa() {
    if (window.__ofsGa || !KONFIG.gtm) return;
    window.__ofsGa = 1;
    if (!ostraDomena && !gaTest) { console.info("[cookies] test: " + KONFIG.gtm + " by se teď načetl (souhlas). Na testu se nenačítá, ?cookies-ga=test ho načte."); return; }
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    window.dataLayer.push({ "gtm.blocklist": KONFIG.blokovat });
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + KONFIG.gtm;
    document.head.appendChild(s);
  }

  /* Měřicí cookies leží na nejvyšší doméně, kterou prohlížeč dovolí; mažeme na všech úrovních hostu.
     K tomu úložiště, která si zakládají vlastní skripty v kontejneru (čas na webu, počet stránek). */
  function smazMereni() {
    var domeny = ["", host, "." + host];
    var casti = host.split(".");
    for (var i = 1; i < casti.length - 1; i++) domeny.push("." + casti.slice(i).join("."));
    document.cookie.split(";").forEach(function (c) {
      var j = c.split("=")[0].trim();
      if (!/^(_ga|_gid|_gat|_gcl|_clck|_clsk|leady)/i.test(j)) return;
      domeny.forEach(function (d) {
        document.cookie = j + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
      });
    });
    try {
      ["firstVisitTime", "timeSpentOnSite"].forEach(function (k) { localStorage.removeItem(k); });
      sessionStorage.removeItem("pageViewCount");
    } catch (e) {}
  }

  function zapisEvidenci(s, akce) {
    var url = (lista && lista.getAttribute("data-cookies-evidence")) || KONFIG.evidence;
    if (!url || !navigator.sendBeacon) { if (!ostraDomena) console.info("[cookies] evidence: " + (url ? "bez sendBeacon" : "URL zatím není, nic se neposílá"), s, akce); return; }
    try {
      var data = JSON.stringify({ id: s.id, cas: s.ts, analytika: s.analytika, verze: s.v, akce: akce, stranka: location.pathname, test: ostraDomena ? 0 : 1 });
      navigator.sendBeacon(url, new Blob([data], { type: "text/plain;charset=utf-8" }));
    } catch (e) { /* evidence nesmí rozbít stránku */ }
  }

  function formatDatum(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.getDate() + ". " + (d.getMonth() + 1) + ". " + d.getFullYear();
  }

  var predchoziFokus = null;

  function otevri(rucne) {
    if (!lista) return;
    var s = nacti(), stav = lista.querySelector("[data-cookies-stav]");
    if (stav) {
      if (s && rucne) {
        stav.textContent = (s.analytika ? "Teď: měření návštěvnosti povoleno" : "Teď: měření návštěvnosti odmítnuto") + " od " + formatDatum(s.ts) + ". Kód vaší volby: " + s.id.slice(0, 8) + ".";
        stav.hidden = false;
      } else stav.hidden = true;
    }
    lista.querySelectorAll("[data-cookies-volba]").forEach(function (b) {
      if (!b.hasAttribute("type") && b.tagName === "BUTTON") b.setAttribute("type", "button"); /* Webflow type přes atribut nedovolí */
      b.setAttribute("aria-pressed", s && rucne ? String((b.getAttribute("data-cookies-volba") === "prijmout") === s.analytika) : "false");
    });
    lista.hidden = false;
    lista.classList.add("is-open");
    /* Na <html> nikdy název s „cookie“ nebo „consent“: blokátory lišt (EasyList Cookie: .cookies-open) by skryly celou stránku. */
    document.documentElement.classList.add("ev-lista");
    vyska();
    if (rucne) {
      predchoziFokus = document.activeElement;
      lista.setAttribute("tabindex", "-1");
      lista.focus({ preventScroll: true });
    }
  }

  function zavri() {
    if (!lista) return;
    lista.classList.remove("is-open");
    lista.hidden = true;
    document.documentElement.classList.remove("ev-lista");
    document.documentElement.style.removeProperty("--cookies-h");
    if (predchoziFokus && predchoziFokus.focus) { try { predchoziFokus.focus({ preventScroll: true }); } catch (e) {} }
    predchoziFokus = null;
  }

  /* Výška lišty do CSS proměnné: na mobilu dostane patička dole stejně místa, ať lišta nezakryje konec obsahu. */
  function vyska() {
    if (lista && lista.classList.contains("is-open")) document.documentElement.style.setProperty("--cookies-h", lista.offsetHeight + "px");
  }

  function zvol(analytika) {
    var puvodni = nacti();
    var s = { v: KONFIG.verze, id: (puvodni && puvodni.id) || noveId(), ts: new Date().toISOString(), analytika: analytika };
    try { localStorage.setItem(KONFIG.klic, JSON.stringify(s)); } catch (e) {}
    zapisEvidenci(s, puvodni ? (puvodni.analytika === analytika ? "potvrzeni" : "zmena") : "prvni");
    zavri();
    if (analytika) spustGa();
    else {
      smazMereni();
      /* GA už na stránce běží (souhlas byl dřív): odvolání platí až po novém načtení bez gtm.js */
      if (window.__ofsGa && (ostraDomena || gaTest)) location.reload();
      else window.__ofsGa = 0;
    }
  }

  window.ofsCookies = { otevri: function () { otevri(true); }, stav: nacti, verze: KONFIG.verze };

  var s = nacti();
  if (s && s.analytika) spustGa();
  if (!s) { smazMereni(); otevri(false); }

  if (lista) {
    lista.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cookies-volba]");
      if (!b) return;
      e.preventDefault();
      zvol(b.getAttribute("data-cookies-volba") === "prijmout");
    });
    /* Escape zavře jen lištu otevřenou znovu z odkazu (volba už existuje); při první návštěvě je potřeba vybrat. */
    lista.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nacti()) { e.preventDefault(); zavri(); }
    });
    window.addEventListener("resize", vyska);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-cookies-otevrit]");
    if (!a) return;
    e.preventDefault();
    otevri(true);
  });
})();
