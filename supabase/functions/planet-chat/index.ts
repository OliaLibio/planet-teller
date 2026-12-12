// Planet Plate – Chat mit der kleinen Planet-Figur (Supabase Edge Function, Deno)
// -----------------------------------------------------------------------------
// Die App schickt die letzten Nachrichten und eine kurze Zusammenfassung des Tages:
// offene kcal und Protein, CO₂-Rest, Ernährungsweise, Allergien, Vorrat, heutige Einträge
// und die Rezeptnamen der App. Claude antwortet kurz auf Deutsch und darf bis zu zwei
// Rezepte aus der App nennen, die dann als Knöpfe erscheinen. Die Gesundheitsnotiz wird nie geschickt.
//
// Benötigtes Geheimnis (dasselbe wie bei Fotoerkennung und Rezeptvorschlag): ANTHROPIC_API_KEY

import Anthropic from "npm:@anthropic-ai/sdk@1.7.0";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk@1.7.0/helpers/zod";
import { z } from "npm:zod@4.6.7/v4";

// Kurze Antworten – Sonnet 5.5 reicht und ist günstig.
const MODEL = "claude-sonnet-5-5";
// Preise in US-Dollar je 1 Mio. Token (Claude Sonnet 5.5); Cache-Schreiben = 1,25 × Eingabe.
const PRICE = { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 };

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function antwort(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" },
  });
}

const Ergebnis = z.object({
  antwort: z.string().describe("Die Antwort auf Deutsch, freundlich und kurz: höchstens 4 Sätze oder eine kurze Liste."),
  rezepte: z.array(z.string()).describe("0 bis 2 exakte Rezeptnamen aus der Rezeptliste der App, die zur Antwort passen. Sonst leer."),
});

const ANWEISUNG = `Du bist die kleine Planet-Figur in der Ernährungs-App „Planet Plate“: freundlich, warm, ein bisschen verspielt, aber sachlich richtig.
Die Person möchte genug Energie und Eiweiß, ihr Gewicht halten und dabei möglichst wenig CO₂ verursachen.
Der Fokus der App ist Fläche und Wald: Fleisch und Milchprodukte brauchen viel Weide- und Futterfläche, dafür wird Wald gerodet.
Fisch und Meeresfrüchte zählen mit eher niedrigen Werten, Zuchtgarnelen höher (Mangrovenrodung).

Regeln:
- Antworte auf Deutsch, kurz und konkret: höchstens 4 Sätze oder eine kurze Liste. Keine Überschriften, kein Markdown außer einfachen Spiegelstrichen.
- Nutze die Tagesdaten im Kontext (was heute fehlt, CO₂-Rest, Vorrat), wenn sie zur Frage passen. Nenne Zahlen mit Einheit.
- Allergien, Unverträglichkeiten und die Ernährungsweise sind strikt einzuhalten.
- Wenn ein Rezept aus der App-Liste passt, nenne es in „rezepte“ mit exaktem Namen (höchstens zwei).
- Keine medizinischen Diagnosen. Bei Krankheit oder Essstörungen freundlich auf ärztlichen Rat verweisen.
- Fragen ohne Bezug zu Essen, Kochen, Einkauf, Nährwerten oder Klima beantwortest du in einem Satz und lenkst freundlich zurück.`;

type Nachricht = { rolle: "ich" | "planet"; text: string };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return antwort(405, { fehler: "Nur POST ist erlaubt." });

  // Nur angemeldete Personen (kostet Geld)
  const authHeader = req.headers.get("Authorization") ?? "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = req.headers.get("apikey") ?? Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  if (!authHeader.startsWith("Bearer ") || !supabaseUrl || !anonKey) {
    return antwort(401, { fehler: "Bitte in der App anmelden." });
  }
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { Authorization: authHeader, apikey: anonKey },
  });
  if (!userRes.ok) return antwort(401, { fehler: "Anmeldung abgelaufen – bitte in der App neu anmelden." });

  let body: { verlauf?: Nachricht[]; kontext?: Record<string, unknown>; rezepte?: string[] };
  try {
    body = await req.json();
  } catch {
    return antwort(400, { fehler: "Ungültige Anfrage." });
  }
  const verlauf = (Array.isArray(body.verlauf) ? body.verlauf : [])
    .filter((m) => m && typeof m.text === "string" && m.text.trim())
    .slice(-10)
    .map((m) => ({ role: m.rolle === "ich" ? "user" as const : "assistant" as const, content: m.text.slice(0, 1200) }));
  // Muss mit einer Frage der Person beginnen und enden
  while (verlauf.length && verlauf[0].role !== "user") verlauf.shift();
  if (!verlauf.length || verlauf[verlauf.length - 1].role !== "user") {
    return antwort(400, { fehler: "Bitte eine Frage schreiben." });
  }
  const kontext = JSON.stringify(body.kontext ?? {}).slice(0, 4000);
  const rezepte = Array.isArray(body.rezepte) ? body.rezepte.map(String).slice(0, 200) : [];

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return antwort(500, { fehler: "Der KI-Schlüssel ist in Supabase noch nicht hinterlegt." });
  const client = new Anthropic({ apiKey });

  try {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: zodOutputFormat(Ergebnis) },
      system: [
        { type: "text", text: ANWEISUNG },
        { type: "text", text: `Rezepte der App (exakte Namen, mit Werten pro Portion):\n${rezepte.join("\n")}` },
        { type: "text", text: `Mein Tag und meine Angaben (JSON):\n${kontext}` },
      ],
      messages: verlauf,
    });

    if (response.stop_reason === "refusal") {
      return antwort(422, { fehler: "Dazu kann ich leider nichts sagen. Frag mich gern etwas anderes rund ums Essen." });
    }
    if (!response.parsed_output) {
      return antwort(502, { fehler: "Die Antwort war unvollständig. Bitte noch einmal fragen." });
    }
    const u = response.usage;
    const kosten =
      ((u.input_tokens ?? 0) * PRICE.input +
        (u.output_tokens ?? 0) * PRICE.output +
        (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
        (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite) / 1_000_000;
    const namen = new Set(rezepte.map((r) => r.split(" | ")[0]));
    return antwort(200, {
      antwort: response.parsed_output.antwort,
      rezepte: response.parsed_output.rezepte.filter((r) => namen.has(r)).slice(0, 2),
      modell: response.model,
      kosten_usd: Math.round(kosten * 10000) / 10000,
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return antwort(502, { fehler: "Der KI-Schlüssel ist ungültig. Bitte in Supabase prüfen." });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return antwort(429, { fehler: "Gerade zu viele Fragen – bitte in einer Minute noch einmal." });
    }
    if (error instanceof Anthropic.BadRequestError) {
      const leer = /credit|balance/i.test(error.message);
      return antwort(502, {
        fehler: leer
          ? "Das KI-Guthaben ist aufgebraucht. Bitte in console.anthropic.com aufladen."
          : `Die KI hat die Frage abgelehnt: ${error.message}`,
      });
    }
    if (error instanceof Anthropic.APIError) {
      return antwort(502, { fehler: `Die KI ist gerade nicht erreichbar (${error.status}). Bitte später noch einmal.` });
    }
    console.error(error);
    return antwort(500, { fehler: "Unerwarteter Fehler im Chat." });
  }
});
