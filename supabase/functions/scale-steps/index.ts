// Passt Mengenangaben im Zubereitungstext an eine andere Portionszahl an (Gemini). Original und neue Menge bleiben sichtbar: {{alt|neu}}.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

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
  if (!await quota(sb, "scale", 60, 3000)) return json({ error: LIMIT_MSG }, 429);

  // deno-lint-ignore no-explicit-any
  let body: any = {};
  try { body = await req.json(); } catch (_) { return json({ error: "Ungültige Anfrage" }, 400); }
  const from = Number(body.from) || 0, to = Number(body.to) || 0;
  if (!from || !to) return json({ error: "Portionen fehlen" }, 400);
  const ingredients = (Array.isArray(body.ingredients) ? body.ingredients : []).slice(0, 80).map((i: Record<string, unknown>) => ({
    amount: String(i?.amount ?? ""), unit: String(i?.unit ?? ""), name: String(i?.name ?? ""), now: String(i?.now ?? ""),
  }));
  const steps = (Array.isArray(body.steps) ? body.steps : []).slice(0, 60).map((s: unknown) => String(s ?? "").slice(0, 2000));

  const prompt = `Ein Kochrezept ist für ${from} Portionen geschrieben und wird jetzt für ${to} Portionen gekocht (Faktor ${to / from}).
Passe NUR die Mengenangaben im Zubereitungstext an, die von der Portionszahl abhängen (Gewicht, Volumen, EL/TL, Stückzahlen, „die Hälfte“, „eine Tasse“ usw.).
Schreibe jede angepasste Menge als {{ORIGINAL|NEU}}, z. B. "{{200 g Mehl|100 g Mehl}}" oder "{{die Hälfte|ein Viertel}}". ORIGINAL steht exakt wie im Text, NEU ist die umgerechnete Menge.
REGELN:
- Temperaturen, Zeiten, Pfannen-/Formgrößen und Schrittnummern NICHT ändern.
- Nutze die Zutatenliste (Spalte "now" = bereits umgerechnete Menge) als Referenz, damit Text und Liste übereinstimmen.
- Sinnvoll runden (z. B. ½ Ei → "ein halbes Ei" bleibt erlaubt).
- Sonst den Text Wort für Wort unverändert lassen. Gleiche Anzahl und Reihenfolge der Schritte.
Antworte NUR mit JSON: {"steps":["..",".."]}
ZUTATEN: ${JSON.stringify(ingredients)}
SCHRITTE: ${JSON.stringify(steps)}`;

  const models = [Deno.env.get("GEMINI_MODEL"), "gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"].filter((m, i, l) => m && l.indexOf(m) === i) as string[];
  let res: Response | null = null, last = 0;
  for (const model of models) {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.1, responseMimeType: "application/json" } }),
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
    const res2 = steps.map((s: string, i: number) => String(out.steps?.[i] ?? s));
    return json({ result: { steps: res2 } });
  } catch (_) {
    return json({ error: "Anpassung fehlgeschlagen" }, 502);
  }
});
