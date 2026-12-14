// Seite „Quellen“: Liste in der gewählten Sprache
(function () {
  const ziel = document.getElementById("quellen");
  function zeige() {
    const s = window.SPRACHE || "de";
    ziel.innerHTML = window.QUELLEN.map(g => `
      <section class="quellen-gruppe" style="--farbe:${g.farbe}">
        <h2>${T(g.gruppe)}</h2>
        <ul>${g.liste.map(q => `
          <li class="quelle">
            <a href="${q.url}" target="_blank" rel="noopener">
              <span class="quelle-wer">${q.wer}</span>
              <span class="quelle-titel">${q.titel}</span>
              <span class="quelle-beleg"><b>${T("q.belegt")}:</b> ${(q[s] || q.de).replace(/(\d) %/g, "$1&nbsp;%")}</span>
              <span class="quelle-pfeil" aria-hidden="true">↗</span>
            </a>
          </li>`).join("")}
        </ul>
      </section>`).join("");
  }
  document.addEventListener("sprache", zeige);
})();
