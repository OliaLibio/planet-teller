// Kontaktformular: Thema wählen, Anfrage an Supabase schicken (Tabelle kontakt_anfragen)
(function () {
  const form = document.getElementById("kontakt-form");
  const status = document.getElementById("kontakt-status");
  const bello = document.getElementById("bello");
  const blase = bello.querySelector(".sprechblase");
  const knopf = form.querySelector("button[type=submit]");
  const nachricht = form.elements.nachricht;
  const F = window.FORMULAR || {};
  let letzterStatus = null;
  let geschickt = false;

  // Thema aus der Adresse übernehmen: kontakt.html?thema=app
  if (new URLSearchParams(location.search).get("thema") === "app") form.elements.thema.value = "app";

  const istApp = () => form.elements.thema.value === "app";
  const setzeText = (el, key) => { el.dataset.t = key; el.innerHTML = T(key); };

  // Alles, was vom Thema abhängt: Hinweis, Bellos Satz, Beschriftungen, Platzhalter, Knopf
  function passeAn() {
    const app = istApp();
    form.classList.toggle("ist-app", app);
    nachricht.required = !app;
    setzeText(form.querySelector("[data-nachricht-label]"), app ? "k.nachricht.app" : "k.nachricht");
    if (!geschickt) setzeText(blase, app ? "k.bello.app" : "k.bello");
    if (!knopf.disabled || !F.bereit) setzeText(knopf, app ? "k.senden.app" : "k.senden");
    form.elements.name.placeholder = T("k.ph.name");
    form.elements.email.placeholder = T("k.ph.email");
    nachricht.placeholder = T(app ? "k.ph.app" : "k.ph.nachricht");
  }
  form.addEventListener("change", e => { if (e.target.name === "thema") passeAn(); });
  document.addEventListener("sprache", () => { passeAn(); if (letzterStatus) zeige(letzterStatus); });

  function zeige(art) {
    letzterStatus = art;
    status.hidden = false;
    status.className = "kontakt-status " + art;
    if (art === "danke") {
      const k = istApp() ? "k.danke.app" : "k.danke";
      status.innerHTML = `<h3>${T(k + ".titel")}</h3><p>${T(k + ".text")}</p>`;
    } else {
      status.innerHTML = `<p>${T(art === "bald" ? "k.bald" : "k.fehler")} <span data-firma="mail"></span></p>`;
    }
    document.dispatchEvent(new CustomEvent("firma-neu"));
  }

  // Geschafft: Bello freut sich und hüpft
  function freuDich() {
    geschickt = true;
    setzeText(blase, "k.bello.danke");
    bello.classList.add("freude");
    bello.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  if (!F.bereit) {
    form.classList.add("gesperrt");
    knopf.disabled = true;
    letzterStatus = "bald";
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!F.bereit) return zeige("bald");
    if (form.elements.webseite.value) { form.hidden = true; freuDich(); return zeige("danke"); } // Falle für Spam-Programme
    knopf.disabled = true;
    setzeText(knopf, "k.sendet");
    try {
      const antwort = await fetch(`${F.url}/rest/v1/kontakt_anfragen`, {
        method: "POST",
        headers: { apikey: F.key, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({
          thema: form.elements.thema.value,
          name: form.elements.name.value.trim(),
          email: form.elements.email.value.trim(),
          nachricht: nachricht.value.trim(),
          sprache: window.SPRACHE || "de"
        })
      });
      if (!antwort.ok) throw new Error(antwort.status);
      form.hidden = true;
      freuDich();
      zeige("danke");
    } catch (fehler) {
      zeige("fehler");
      knopf.disabled = false;
      setzeText(knopf, istApp() ? "k.senden.app" : "k.senden");
    }
  });
})();
