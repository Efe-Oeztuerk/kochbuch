// Liest ein Rezept quellentreu aus Beschreibung + Bildern (Claude API). Braucht das Secret ANTHROPIC_API_KEY.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const prompt = (caption: string, title: string, video: boolean) => `Du extrahierst ein Kochrezept für ein privates Kochbuch. Arbeite streng quellentreu.
REGELN:
- Verwende NUR Informationen, die in der unten stehenden Beschreibung oder sichtbar auf den Bildern stehen (Texteinblendungen, Zutatenlisten, Verpackungen, deutlich erkennbare Zutaten).${video ? " Die Bilder sind Standbilder aus einem Kochvideo in zeitlicher Reihenfolge." : ""}
- Erfinde NICHTS dazu: keine Zutaten, keine Mengen, keine Schritte, keine Gewürze „nach Geschmack“, die nicht genannt sind.
- Ist eine Menge nicht genannt, setze "amount": null und "unit": null.
- Eine Zutat, die man nur auf einem Bild sieht, aber nirgends genannt wird, nimm mit "source":"bild" auf.
- Gib bei jeder Zutat in "evidence" kurz an, wo sie steht (max. 8 Wörter, wörtlich oder Bildbeschreibung).
- Schritte nur, wenn sie beschrieben oder klar im Ablauf der Bilder zu sehen sind; sonst leere Liste.
- Schreibe Zutatennamen und Schritte auf Deutsch; übersetze, falls nötig, aber ändere keine Mengen.
- Wenn in den Quellen gar kein Rezept steht, setze "found": false.
Antworte NUR mit JSON in dieser Form:
{"found":true,"title":"…"|null,"portions":2|null,"ingredients":[{"amount":"200"|null,"unit":"g"|null,"name":"Spaghetti","source":"caption"|"bild","evidence":"…"}],"steps":["…"],"missing":["was fehlt oder unklar ist, kurz"]}
${title ? `Titel laut Nutzer: ${title}\n` : ""}BESCHREIBUNG/CAPTION:
"""${caption || "(keine)"}"""`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: "Bitte anmelden." }, 401);

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "no_key" });

  let body: { caption?: string; title?: string; video?: boolean; images?: string[] } = {};
  try { body = await req.json(); } catch (_) { return json({ error: "Ungültige Anfrage" }, 400); }
  const images = (Array.isArray(body.images) ? body.images : []).filter((d) => typeof d === "string" && d.length < 4_000_000).slice(0, 8);
  const caption = String(body.caption || "").slice(0, 12000);
  if (!caption && !images.length) return json({ error: "Nichts zum Lesen" }, 400);

  const content = [
    ...images.map((data) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } })),
    { type: "text", text: prompt(caption, String(body.title || "").slice(0, 200), !!body.video) },
  ];
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5",
      max_tokens: 4000,
      messages: [{ role: "user", content }],
    }),
  });
  if (!r.ok) {
    const t = await r.text();
    console.error("Anthropic", r.status, t.slice(0, 500));
    return json({ error: r.status === 429 ? "Gerade zu viele Anfragen" : "KI-Dienst nicht erreichbar" }, 502);
  }
  const d = await r.json();
  const text: string = (d.content || []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("");
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  try {
    return json({ result: JSON.parse(text.slice(a, b + 1)) });
  } catch (_) {
    return json({ error: "Antwort unvollständig" }, 502);
  }
});
