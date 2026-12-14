// Impressum und Datenschutz: Angaben aus firma.js einsetzen (fehlende gelb markiert)
(function () {
  const F = window.FIRMA || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fehlt = feld => `<mark class="fehlt">[${T("f." + feld)} – ${T("fehlt")}]</mark>`;
  const wert = feld => (F[feld] === null || F[feld] === undefined) ? fehlt(feld) : esc(F[feld]);

  function block() {
    return `${wert("name")}<br>${wert("strasse")}<br>${wert("ort")}<br>${T("f.land")}`;
  }
  function mail() {
    if (!F.email) return fehlt("email");
    const a = esc(F.email);
    return `<a href="mailto:${a}">${a}</a>`;
  }
  function fuelle() {
    document.querySelectorAll("[data-firma]").forEach(el => {
      const art = el.dataset.firma;
      if (art === "block") el.innerHTML = block();
      else if (art === "mail") el.innerHTML = mail();
      else el.innerHTML = wert(art);
    });
    // Zeilen für freiwillige oder nicht vorhandene Angaben ausblenden ("" = gibt es nicht)
    document.querySelectorAll("[data-wenn]").forEach(el => { el.hidden = F[el.dataset.wenn] === ""; });
  }
  document.addEventListener("sprache", fuelle);
  document.addEventListener("firma-neu", fuelle);
})();
