# Planet Plate – Hinweise für Claude

Ernährungs- und CO₂-App als PWA. Live: https://olialibio.github.io/planet-teller/
(GitHub Pages baut nach jedem Merge in `main` neu, nach etwa 1–2 Minuten ist es live).

## Aufbau
- Reines JavaScript, **kein Build-Schritt**.
- `index.html` – Oberfläche und das gesamte CSS
- `app.js` – App-Logik
- `foods.js` – Lebensmittel (`FOOD_ROWS`), Gruppen, essbarer Anteil
- `recipes.js` – Rezepte (`RECIPES`); der Name eines Rezepts muss auch als Zeile in `foods.js` stehen
- `sync.js` – Anmeldung und Abgleich über Supabase
- `sw.js` – Service Worker (Offline-Cache)
- `welt/` – Begleit-Website; `server.py` und `Dockerfile` – optionaler eigener Betrieb
- `supabase-einrichtung.sql` – einmalige Tabelle `planet_daten` mit Zeilen-Sicherheit

### Zeile in `foods.js`
`[Name, Gruppe, kcal/100 g, Protein/100 g, kg CO₂e/kg, "Portionen", Flags, Suchwörter, Alternativen]`
Flags: G Gluten, M Milch, E Ei, N Nüsse, P Erdnüsse, S Soja, F Fisch, K Krebstiere, X Sesam, l flüssig.

### Bei jeder Änderung an JS-Dateien
`?v=` der geänderten Datei in `index.html` **und** `sw.js` erhöhen und `CACHE_NAME` in `sw.js` hochzählen.
Sonst sieht die installierte App die Änderung nicht.

## Supabase
- Projekt **planet-teller**, Ref `nwtxanmcrodxdowjxben` (Region eu-central-1).
- Edge Functions in `supabase/functions/`: **foto-erkennung**, **planet-chat**, **rezept-vorschlag**
  (Deno, `npm:@anthropic-ai/sdk`, alle mit `verify_jwt: true` und eigener Anmeldeprüfung).
- Alle nutzen das Secret `ANTHROPIC_API_KEY`. Schlüssel und Geheimnisse gehören **nur** in Supabase Secrets –
  nie in den Code, den Chat oder Umgebungsvariablen.
- Wird eine Funktion im Repo geändert, muss sie nach dem Merge auch in Supabase neu bereitgestellt werden
  (Supabase-Connector `deploy_edge_function`, sonst Dashboard → Edge Functions → Code → Deploy).
  Danach kurz prüfen: Ein Aufruf ohne Anmeldung muss mit 401 „Bitte anmelden“ antworten.

## Arbeitsweise
- Antworten und Texte in der App auf **Deutsch**, einfache Sprache, wenig Text.
- CO₂ in der App immer in **Gramm** mit Tausenderpunkt („2.500 g“).
- Nährwerte selbst recherchieren und Quellen als Links nennen.
- Vor größeren Funktionen erst Plan oder Mockup zeigen.
- Gründlich im Browser testen (Playwright, iPhone-Größe), Screenshots zeigen.
- Arbeitsablauf: Branch → Commit → PR. Selbst mergen nur, wenn die Person es in diesem Chat erlaubt hat.
- Am Ende jeder Antwort: PR-Link, Quellen und
  „Nach dem Mergen die App einmal ganz wegwischen und neu öffnen“.
