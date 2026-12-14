// Seite „Von oben gesehen“: Runddiagramme der Länder und das Spiel „Was wäre, wenn …?“
(function () {
  const FARBEN = { acker: "#e3a21a", wald: "#3f7d45", rest: "#a3aba7" };
  const LAENDER = [
    { id: "de", acker: 50, wald: 30, rest: 20 },
    { id: "fr", acker: 52, wald: 32, rest: 16 },
    { id: "by", acker: 38, wald: 44, rest: 18 },
    { id: "lv", acker: 30, wald: 55, rest: 15 }
  ];

  function donut(werte, name) {
    const r = 62, U = 2 * Math.PI * r;
    let start = 0, teile = "", zahlen = "";
    ["acker", "wald", "rest"].forEach(k => {
      const laenge = U * werte[k] / 100;
      teile += `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${FARBEN[k]}" stroke-width="26"
        stroke-dasharray="${Math.max(0, laenge - 2.5)} ${U}" stroke-dashoffset="${-start}" transform="rotate(-90 80 80)"/>`;
      // Prozentzahl mitten auf das Stück des Rings schreiben
      const winkel = ((start + laenge / 2) / U) * 2 * Math.PI - Math.PI / 2;
      const x = 80 + r * Math.cos(winkel), y = 80 + r * Math.sin(winkel);
      zahlen += `<text x="${x.toFixed(1)}" y="${(y + 3.6).toFixed(1)}" text-anchor="middle" class="donut-zahl ${k}">${werte[k]}&nbsp;%</text>`;
      start += laenge;
    });
    return `<svg viewBox="0 0 160 160" aria-hidden="true">${teile}${zahlen}
      <text x="80" y="85" text-anchor="middle" class="donut-name">${name}</text></svg>`;
  }

  function zeigeLaender() {
    const ziel = document.getElementById("laender");
    ziel.innerHTML = LAENDER.map(l => `
      <figure class="land" role="img" aria-label="${T("land." + l.id)}: ${T("legende.acker")} ${l.acker} %, ${T("legende.wald")} ${l.wald} %, ${T("legende.rest")} ${l.rest} %">
        ${donut(l, T("land." + l.id))}
        <figcaption class="notiz">${T("land." + l.id + ".notiz").replace(/(\d) %/g, "$1&nbsp;%")}</figcaption>
      </figure>`).join("");
  }

  // --- Spiel: Fleischmenge → freie Äcker ---
  const HEUTE = 1020, FUTTER_ANTEIL = 60;
  const regler = document.getElementById("fleisch");
  const anzeige = document.getElementById("fleisch-wert");
  const feld = document.getElementById("aecker");
  const ergebnis = document.getElementById("spiel-ergebnis");

  // 100 Kästchen, in fester gemischter Reihenfolge, damit der Wald verstreut wächst
  let saat = 11;
  const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const reihenfolge = Array.from({ length: 100 }, (_, i) => i);
  for (let i = 99; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [reihenfolge[i], reihenfolge[j]] = [reihenfolge[j], reihenfolge[i]]; }
  const essenFelder = new Set(reihenfolge.slice(0, 100 - FUTTER_ANTEIL));
  const futterFelder = reihenfolge.filter(i => !essenFelder.has(i)); // 60 Stück, gemischt

  let kaestchen = "";
  for (let i = 0; i < 100; i++) {
    const x = (i % 10) * 30 + 2, y = Math.floor(i / 10) * 30 + 2;
    kaestchen += `<g class="acker" data-i="${i}">
      <rect x="${x}" y="${y}" width="26" height="26" rx="5"/>
      <g class="baumchen"><circle cx="${x + 9}" cy="${y + 15}" r="6"/><circle cx="${x + 17}" cy="${y + 11}" r="7"/></g>
    </g>`;
  }
  feld.innerHTML = `<svg viewBox="0 0 302 302" aria-hidden="true">${kaestchen}</svg>`;
  const gruppen = Array.from(feld.querySelectorAll(".acker"));

  function rechne() {
    const g = Number(regler.value);
    const futter = Math.round(FUTTER_ANTEIL * Math.min(g, HEUTE) / HEUTE);
    const frei = FUTTER_ANTEIL - futter;
    const sprache = window.SPRACHE || "de";
    anzeige.textContent = `${g.toLocaleString(sprache)} g`;
    gruppen.forEach((el, i) => {
      el.classList.remove("futter", "essen", "wald");
      if (essenFelder.has(i)) el.classList.add("essen");
    });
    futterFelder.forEach((i, n) => gruppen[i].classList.add(n < futter ? "futter" : "wald"));
    ergebnis.innerHTML = frei > 0 ? T("spiel.ergebnis").replace("{frei}", frei) : T("spiel.ergebnis0");
    regler.setAttribute("aria-valuetext", `${g} g`);
  }
  regler.addEventListener("input", rechne);

  document.addEventListener("sprache", () => { zeigeLaender(); rechne(); });
})();
