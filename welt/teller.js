// Seite „Bunte Teller“: Rezeptkarten in der gewählten Sprache
(function () {
  const ziel = document.getElementById("rezepte");

  // Eine Schüssel mit Essen in den Farben des Rezepts
  function schale(farben, nr) {
    const [a, b, c] = farben;
    let saat = 3 + nr * 7;
    const z = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
    let stuecke = "";
    for (let i = 0; i < 16; i++) {
      const x = 40 + z() * 120, y = 52 + z() * 26, r = 7 + z() * 7;
      stuecke += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${[a, b, c][i % 3]}"/>`;
    }
    return `<svg viewBox="0 0 200 140" aria-hidden="true">
      <ellipse cx="100" cy="128" rx="70" ry="7" fill="#22302b" opacity=".08"/>
      <ellipse cx="100" cy="66" rx="78" ry="22" fill="${a}" opacity=".55"/>
      ${stuecke}
      <path d="M20 66 Q24 126 100 126 Q176 126 180 66 Z" fill="#fffdf7" stroke="#2b3a33" stroke-width="3" stroke-linejoin="round"/>
      <path d="M38 90 Q100 104 162 90" fill="none" stroke="${b}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <path d="M90 28 q-6 -10 0 -18 M106 30 q-6 -10 0 -18" fill="none" stroke="#b9c4bb" stroke-width="3" stroke-linecap="round" class="luft"/>
    </svg>`;
  }

  function zeige() {
    const s = window.SPRACHE || "de";
    ziel.innerHTML = window.REZEPTE.map((r, i) => {
      const t = r[s] || r.de;
      return `<article class="rezept">
        <div class="rezept-bild" style="background:${r.farben[0]}22">${schale(r.farben, i)}</div>
        <div class="rezept-text">
          <h3>${t.name}</h3>
          <p class="rezept-meta">⏱ ${r.zeit} ${T("rez.min")} · 🍽 ${T("rez.portionen")}</p>
          <details>
            <summary>${T("rez.oeffnen")}</summary>
            <h4>${T("rez.zutaten")}</h4>
            <ul>${t.zutaten.map(x => `<li>${x}</li>`).join("")}</ul>
            <h4>${T("rez.schritte")}</h4>
            <ol>${t.schritte.map(x => `<li>${x}</li>`).join("")}</ol>
            ${t.tipp ? `<p class="rezept-tipp"><b>${T("rez.tipp")}:</b> ${t.tipp}</p>` : ""}
          </details>
        </div>
      </article>`;
    }).join("");
  }

  document.addEventListener("sprache", zeige);
})();
