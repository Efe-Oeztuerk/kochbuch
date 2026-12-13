// Übersetzt ein Rezept (Titel, Zutaten, Schritte, Notizen, Beschreibung) mit Gemini – Mengen bleiben unverändert.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const LANGS: Record<string, string> = { de: "Deutsch", tr: "Türkisch" };
const UNITS: Record<string, string> = {
  tr: "g, kg, ml, l, yemek kaşığı, tatlı kaşığı, çay kaşığı, su bardağı, çay bardağı, adet, diş, tutam, paket, kutu, demet, dilim, avuç",
  de: "g, kg, ml, l, EL, TL, Prise, Tasse, Stück, Zehe, Dose, Packung, Bund, Scheibe, Handvoll",
};

// Tageslimit pro Konto (und insgesamt) – schützt den KI-Schlüssel vor Missbrauch. Fehlt die Datenbank-Funktion, wird nicht blockiert.
async function quota(sb: ReturnType<typeof createClient>, kind: string, perUser: number, cap: number) {
  try {
    const { data, error } = await sb.rpc("use_quota", { p_kind: kind, p_per_user: perUser, p_global_cap: cap });
    if (error) { console.error("quota", error.message); return true; }
    return data !== false;
  } catch (_) { return true; }
}
const LIMIT_MSG = "Das Tageslimit ist erreicht – bitte morgen wieder versuchen.";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: "Bitte anmelden." }, 401);
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return json({ error: "no_key" });
  if (!await quota(sb, "translate", 60, 3000)) return json({ error: LIMIT_MSG }, 429);

  // deno-lint-ignore no-explicit-any
  let body: any = {};
  try { body = await req.json(); } catch (_) { return json({ error: "Ungültige Anfrage" }, 400); }
  const target = body.target === "tr" ? "tr" : "de";
  const r = body.recipe || {};
  const recipe = {
    title: String(r.title || "").slice(0, 300),
    caption: String(r.caption || "").slice(0, 6000),
    notes: String(r.notes || "").slice(0, 3000),
    ingredients: (Array.isArray(r.ingredients) ? r.ingredients : []).slice(0, 80).map((i: { amount?: unknown; unit?: unknown; name?: unknown }) => ({ amount: String(i?.amount ?? ""), unit: String(i?.unit ?? ""), name: String(i?.name ?? "") })),
    steps: (Array.isArray(r.steps) ? r.steps : []).slice(0, 60).map((s: unknown) => String(s ?? "")),
  };

  const prompt = `Übersetze dieses Kochrezept ins ${LANGS[target]}. Natürlich und alltagstauglich formulieren, wie man es in einem Kochbuch schreibt.
REGELN:
- Mengen ("amount") NIE ändern oder umrechnen – exakt übernehmen.
- Einheiten ("unit") in die übliche Einheit der Zielsprache übersetzen (z. B. ${UNITS[target]}); leere Einheit bleibt leer.
- Gleiche Anzahl und Reihenfolge bei "ingredients" und "steps" wie im Original.
- Nichts hinzufügen, nichts weglassen. Leere Felder bleiben leer. Emojis und Hashtags in der Beschreibung dürfen bleiben.
- "sourceLang": Sprache des Originals als ISO-Code (z. B. "de", "tr", "en").
Antworte NUR mit JSON in genau dieser Form:
{"sourceLang":"..","title":"..","caption":"..","notes":"..","ingredients":[{"amount":"..","unit":"..","name":".."}],"steps":[".."]}
ORIGINAL:
${JSON.stringify(recipe)}`;

  const models = [Deno.env.get("GEMINI_MODEL"), "gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"].filter((m, i, l) => m && l.indexOf(m) === i) as string[];
  let res: Response | null = null, last = 0;
  for (const model of models) {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json" } }),
    });
    if (res.ok) break;
    last = res.status;
    console.error("Gemini", model, res.status, (await res.text()).slice(0, 300));
    if (![429, 503, 500, 404].includes(last)) break;
  }
  if (!res || !res.ok) return json({ error: last === 429 ? "Tageslimit der kostenlosen KI erreicht – morgen wieder" : "Die KI ist gerade überlastet – bitte in einer Minute nochmal versuchen" }, 502);
  const d = await res.json();
  const text: string = (d.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || "").join("");
  try {
    const out = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    // Mengen sicherheitshalber immer aus dem Original übernehmen
    const ings = recipe.ingredients.map((orig: { amount: string; unit: string; name: string }, i: number) => ({
      amount: orig.amount,
      unit: String(out.ingredients?.[i]?.unit ?? orig.unit),
      name: String(out.ingredients?.[i]?.name ?? orig.name),
    }));
    const steps = recipe.steps.map((s: string, i: number) => String(out.steps?.[i] ?? s));
    return json({ result: { sourceLang: String(out.sourceLang || ""), title: String(out.title || recipe.title), caption: String(out.caption ?? ""), notes: String(out.notes ?? ""), ingredients: ings, steps } });
  } catch (_) {
    return json({ error: "Übersetzung fehlgeschlagen" }, 502);
  }
});
