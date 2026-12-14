// Flugzeugfenster der Startseite: Beim Scrollen werden Felder nach und nach zu Wald.
(function () {
  const ziel = document.getElementById("fenster");
  const buehne = document.getElementById("geschichte");
  if (!ziel || !buehne) return;

  // Fester Zufall, damit die Landschaft bei jedem Besuch gleich aussieht
  let saat = 7;
  const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;

  const FELDFARBEN = ["#e9c46a", "#d9b65c", "#a7c957", "#bcd370", "#c8a165", "#f2d544", "#97bf6a", "#dcc27a", "#cdb57a"];
  const SPALTEN = 12, ZEILEN = 14, B = 54, H = 44, LUECKE = 4, X0 = -150, Y0 = -110;
  const DORF = new Set(["6,7", "7,7", "6,8"]);

  let felder = "", waelder = "";
  for (let z = 0; z < ZEILEN; z++) {
    for (let s = 0; s < SPALTEN; s++) {
      const x = X0 + s * (B + LUECKE), y = Y0 + z * (H + LUECKE);
      const dorf = DORF.has(`${s},${z}`);
      const farbe = dorf ? "#dcd8cc" : FELDFARBEN[Math.floor(zufall() * FELDFARBEN.length)];
      felder += `<rect x="${x}" y="${y}" width="${B}" height="${H}" rx="3" fill="${farbe}"/>`;
      if (!dorf && zufall() < 0.55) felder += `<rect x="${x}" y="${y}" width="${B}" height="${H}" rx="3" fill="url(#furchen)"/>`;
      if (dorf) continue;
      let baeume = "";
      for (let i = 0; i < 6; i++) {
        const bx = x + 8 + zufall() * (B - 16), by = y + 8 + zufall() * (H - 16), r = 7 + zufall() * 5;
        baeume += `<circle cx="${bx.toFixed(1)}" cy="${(by + 2).toFixed(1)}" r="${r.toFixed(1)}" fill="#2f5f35"/><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${r.toFixed(1)}" fill="${zufall() < 0.5 ? "#4f9a56" : "#5aa65e"}"/>`;
      }
      waelder += `<g class="feld-wald"><rect x="${x - 1}" y="${y - 1}" width="${B + 2}" height="${H + 2}" rx="4" fill="#3f7d45"/>${baeume}</g>`;
    }
  }

  const haeuser = [[-0.5, 2], [14, -2], [28, 4], [44, 0], [6, 18], [24, 22], [40, 20], [60, 14]]
    .map(([dx, dy]) => {
      const x = X0 + 6 * (B + LUECKE) + 10 + dx, y = Y0 + 7 * (H + LUECKE) + 12 + dy;
      return `<rect x="${x}" y="${y}" width="11" height="9" fill="#fffdf7" stroke="#8b8478" stroke-width="1"/><path d="M${x - 1.5} ${y} l7 -6 l7 6 z" fill="#c26448"/>`;
    }).join("");

  ziel.innerHTML = `
    <svg viewBox="0 0 360 460" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="glas"><rect x="48" y="48" width="264" height="364" rx="116"/></clipPath>
        <pattern id="furchen" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 3.5 H7" stroke="#6b5a2e" stroke-width="1" opacity=".18"/>
        </pattern>
      </defs>
      <rect x="10" y="10" width="340" height="440" rx="150" fill="#f3f1ea" stroke="#cfd9d0" stroke-width="3"/>
      <rect x="32" y="32" width="296" height="396" rx="132" fill="#dcd8cc" stroke="#c7c2b4" stroke-width="2"/>
      <g clip-path="url(#glas)">
        <rect x="40" y="40" width="280" height="380" fill="#7f9e5f"/>
        <g transform="rotate(-14 180 230)">
          ${felder}
          <g id="waelder">${waelder}</g>
          <path d="M-160 330 L520 250" stroke="#b9b3a5" stroke-width="5"/>
          ${haeuser}
          <path d="M60 -140 C 120 40, 20 160, 140 300 S 220 520, 300 640" fill="none" stroke="#5f8dbd" stroke-width="14" stroke-linecap="round"/>
          <path d="M60 -140 C 120 40, 20 160, 140 300 S 220 520, 300 640" fill="none" stroke="#8fbbe0" stroke-width="5" stroke-linecap="round"/>
        </g>
        <g class="wolke" opacity=".92">
          <ellipse cx="60" cy="150" rx="46" ry="16" fill="#fff"/><ellipse cx="84" cy="140" rx="30" ry="16" fill="#fff"/><ellipse cx="44" cy="142" rx="22" ry="12" fill="#fff"/>
        </g>
        <g class="wolke b" opacity=".85">
          <ellipse cx="30" cy="330" rx="40" ry="13" fill="#fff"/><ellipse cx="52" cy="322" rx="24" ry="13" fill="#fff"/>
        </g>
        <rect x="48" y="48" width="264" height="52" fill="#ece9df"/>
        <path d="M150 92 h60" stroke="#c7c2b4" stroke-width="4" stroke-linecap="round"/>
        <path d="M70 420 L250 40 L300 40 L120 420 Z" fill="#fff" opacity=".1"/>
      </g>
      <rect x="48" y="48" width="264" height="364" rx="116" fill="none" stroke="#bdb7a8" stroke-width="3"/>
    </svg>`;

  // Reihenfolge, in der Felder zu Wald werden (gemischt), dazu ein paar Wälder von Anfang an
  const wald = Array.from(ziel.querySelectorAll(".feld-wald"));
  for (let i = wald.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [wald[i], wald[j]] = [wald[j], wald[i]];
  }
  const ANFANG = 0.06, ENDE = 0.45;

  const schritte = Array.from(buehne.querySelectorAll(".schritt"));
  const punkte = Array.from(buehne.querySelectorAll(".punkte span"));
  const karte = buehne.querySelector(".schritte");
  let letzterSchritt = -1, letzteMenge = -1, geplant = false;

  function zeige() {
    geplant = false;
    const rect = buehne.getBoundingClientRect();
    const weg = buehne.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, weg)));

    const schritt = Math.min(schritte.length - 1, Math.floor(p * schritte.length));
    if (schritt !== letzterSchritt) {
      schritte.forEach((el, i) => el.classList.toggle("aktiv", i === schritt));
      punkte.forEach((el, i) => el.classList.toggle("aktiv", i === schritt));
      if (letzterSchritt !== -1) {
        karte.classList.remove("neu");
        void karte.offsetWidth; // Animation neu starten
        karte.classList.add("neu");
      }
      karte.dataset.schritt = String(schritt);
      letzterSchritt = schritt;
    }

    const wachstum = Math.min(1, Math.max(0, (p - 0.58) / 0.36));
    const menge = Math.round(wald.length * (ANFANG + (ENDE - ANFANG) * wachstum));
    if (menge !== letzteMenge) {
      wald.forEach((el, i) => el.classList.toggle("da", i < menge));
      letzteMenge = menge;
    }
  }

  window.addEventListener("scroll", () => {
    if (!geplant) { geplant = true; requestAnimationFrame(zeige); }
  }, { passive: true });
  window.addEventListener("resize", zeige);
  zeige();
})();
