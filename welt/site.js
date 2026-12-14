// Gemeinsamer Rahmen aller Seiten: Kopf mit Menü, Sprachwahl, Fuß und Figuren.
(function () {
  const SPRACHEN = ["de", "en", "ru"];
  const SEITEN = [
    ["start", "index.html"],
    ["oben", "von-oben.html"],
    ["wieviel", "wie-viel.html"],
    ["teller", "bunte-teller.html"],
    ["app", "app.html"],
    ["quellen", "quellen.html"]
  ];
  const seite = document.body.dataset.seite || "start";

  function startSprache() {
    const gemerkt = localStorage.getItem("pt-welt-sprache");
    if (SPRACHEN.includes(gemerkt)) return gemerkt;
    const browser = (navigator.language || "de").slice(0, 2).toLowerCase();
    if (browser === "ru" || browser === "be" || browser === "uk") return "ru";
    if (browser === "de") return "de";
    return "en";
  }

  function baueKopf() {
    const kopf = document.createElement("header");
    kopf.className = "kopf";
    const links = SEITEN.map(([key, href]) =>
      `<a href="${href}" data-t="nav.${key}"${key === seite || (key === "app" && seite === "zugang") ? ' aria-current="page"' : ""}></a>`
    ).join("");
    kopf.innerHTML = `
      <div class="kopf-innen">
        <a class="marke" href="index.html">${window.FIGUREN.mini()}<span>My Planet Plate</span></a>
        <button class="menue-knopf" type="button" aria-expanded="false" aria-controls="hauptmenue">
          <span class="striche" aria-hidden="true"></span><span class="sr" data-t="nav.menue"></span>
        </button>
        <nav id="hauptmenue" class="menue">${links}</nav>
        <div class="sprachen" role="group" aria-label="Sprache / Language / Язык">
          ${SPRACHEN.map(s => `<button type="button" data-sprache="${s}" lang="${s}">${s.toUpperCase()}</button>`).join("")}
        </div>
      </div>`;
    document.body.prepend(kopf);

    const knopf = kopf.querySelector(".menue-knopf");
    knopf.addEventListener("click", () => {
      const offen = kopf.classList.toggle("offen");
      knopf.setAttribute("aria-expanded", String(offen));
    });
    kopf.querySelectorAll("[data-sprache]").forEach(b =>
      b.addEventListener("click", () => {
        // Nur eine bewusste Wahl wird im Browser gemerkt
        localStorage.setItem("pt-welt-sprache", b.dataset.sprache);
        setzeSprache(b.dataset.sprache);
      })
    );
  }

  function baueFuss() {
    const fuss = document.createElement("footer");
    fuss.className = "fuss";
    fuss.innerHTML = `
      <div class="fuss-innen">
        ${window.FIGUREN.mini()}
        <p data-t="fuss.text"></p>
        <p class="fuss-links"><a href="quellen.html" data-t="nav.quellen"></a> · <a href="kontakt.html" data-t="nav.kontakt"></a> · <a href="zugang.html" data-t="nav.zurapp"></a></p>
        <p class="fuss-links klein-links"><a href="impressum.html" data-t="nav.impressum"></a> · <a href="datenschutz.html" data-t="nav.datenschutz"></a> · <a href="nutzung.html" data-t="nav.nutzung"></a> · <button type="button" class="cookie-oeffnen" data-t="nav.cookies"></button></p>
      </div>`;
    document.body.append(fuss);
    document.querySelectorAll(".cookie-oeffnen, .cookie-oeffnen-gross").forEach(k => k.addEventListener("click", () => zeigeEinwilligung(true)));
  }

  // Cookie-Hinweis: Notwendiges ist immer an, Statistik nur mit Zustimmung.
  // Ein Statistik-Dienst wird erst geladen, wenn window.STATISTIK_STARTEN existiert UND zugestimmt wurde.
  const EINW_KEY = "pt-welt-einwilligung";
  function leseEinwilligung() {
    try { return JSON.parse(localStorage.getItem(EINW_KEY)); } catch (e) { return null; }
  }
  function setzeEinwilligung(statistik) {
    const wahl = { statistik: !!statistik, zeit: new Date().toISOString(), version: 1 };
    localStorage.setItem(EINW_KEY, JSON.stringify(wahl));
    window.EINWILLIGUNG = wahl;
    document.querySelector(".cookie")?.remove();
    if (wahl.statistik && typeof window.STATISTIK_STARTEN === "function") window.STATISTIK_STARTEN();
    document.dispatchEvent(new CustomEvent("einwilligung", { detail: wahl }));
  }
  function zeigeEinwilligung(mitAuswahl) {
    document.querySelector(".cookie")?.remove();
    const alt = leseEinwilligung();
    const box = document.createElement("div");
    box.className = "cookie";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-labelledby", "cookie-titel");
    box.innerHTML = `
      <h2 id="cookie-titel" data-t="cookie.titel"></h2>
      <p data-t="cookie.text"></p>
      <div class="cookie-auswahl"${mitAuswahl ? "" : " hidden"}>
        <label><input type="checkbox" checked disabled> <span><b data-t="cookie.notwendig"></b><small data-t="cookie.notwendig.text"></small></span></label>
        <label><input type="checkbox" name="statistik"${alt && alt.statistik ? " checked" : ""}> <span><b data-t="cookie.statistik"></b><small data-t="cookie.statistik.text"></small></span></label>
      </div>
      <div class="cookie-knoepfe">
        <button type="button" class="knopf voll" data-wahl="ja" data-t="cookie.ja"></button>
        <button type="button" class="knopf voll" data-wahl="nein" data-t="cookie.nein"></button>
        <button type="button" class="knopf rand" data-wahl="auswahl" data-t="${mitAuswahl ? "cookie.speichern" : "cookie.auswahl"}"></button>
      </div>`;
    document.body.append(box);
    box.addEventListener("click", e => {
      const wahl = e.target.closest("[data-wahl]")?.dataset.wahl;
      if (wahl === "ja") setzeEinwilligung(true);
      if (wahl === "nein") setzeEinwilligung(false);
      if (wahl === "auswahl") {
        const bereich = box.querySelector(".cookie-auswahl");
        if (bereich.hidden) {
          bereich.hidden = false;
          e.target.dataset.t = "cookie.speichern";
          e.target.innerHTML = T("cookie.speichern");
        } else setzeEinwilligung(box.querySelector("[name=statistik]").checked);
      }
    });
    if (window.SPRACHE) setzeSprache(window.SPRACHE);
  }

  function setzeSprache(sprache) {
    const texte = window.TEXTE[sprache] || window.TEXTE.de;
    document.documentElement.lang = sprache;
    document.querySelectorAll("[data-t]").forEach(el => {
      const text = texte[el.dataset.t];
      if (text !== undefined) el.innerHTML = String(text).replace(/(\d) %/g, "$1&nbsp;%");
    });
    document.querySelectorAll("[data-t-label]").forEach(el => {
      const text = texte[el.dataset.tLabel];
      if (text !== undefined) el.setAttribute("aria-label", text);
    });
    if (texte["titel." + seite]) document.title = texte["titel." + seite];
    document.querySelectorAll("[data-sprache]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.sprache === sprache))
    );
    window.SPRACHE = sprache;
    document.dispatchEvent(new CustomEvent("sprache", { detail: sprache }));
  }

  // Figuren einsetzen: <div data-figur="kuh"></div>
  document.querySelectorAll("[data-figur]").forEach(el => {
    const zeichne = window.FIGUREN[el.dataset.figur];
    if (zeichne) el.innerHTML = zeichne();
  });

  // Seiten-Skripte können eigene Inhalte vor dem ersten Übersetzen einsetzen
  window.T = key => (window.TEXTE[window.SPRACHE || "de"] || {})[key] || window.TEXTE.de[key] || key;
  baueKopf();
  baueFuss();
  window.SPRACHE = startSprache();
  window.EINWILLIGUNG = leseEinwilligung();
  if (!window.EINWILLIGUNG) zeigeEinwilligung(false);
  else if (window.EINWILLIGUNG.statistik && typeof window.STATISTIK_STARTEN === "function") window.STATISTIK_STARTEN();
  document.addEventListener("DOMContentLoaded", () => setzeSprache(window.SPRACHE));
  if (document.readyState !== "loading") setzeSprache(window.SPRACHE);
})();
