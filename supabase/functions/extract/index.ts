// Liest ein Rezept quellentreu aus Beschreibung, Bildern, Video (mit Ton), YouTube-Link oder Website-Text.
// KI: Google Gemini (kostenloser Tarif) über Secret GEMINI_API_KEY – alternativ Claude über ANTHROPIC_API_KEY.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const prompt = (o: { caption: string; page: string; title: string; frames: boolean; video: boolean; youtube: boolean }) => `Du extrahierst ein Kochrezept für ein privates Kochbuch. Arbeite streng quellentreu.
QUELLEN: ${[o.caption && "Beschreibung/Caption", o.page && "Text der Rezept-Website", o.frames && "Standbilder aus einem Kochvideo (zeitliche Reihenfolge)", !o.frames && "Bilder/Screenshots", o.video && "das Video mit Ton", o.youtube && "das YouTube-Video mit Ton"].filter(Boolean).join(", ")}.
REGELN:
- Verwende NUR Informationen aus diesen Quellen: geschriebener Text, Texteinblendungen, was im Video gesagt wird, deutlich sichtbare Zutaten.
- Erfinde NICHTS dazu: keine Zutaten, keine Mengen, keine Schritte, keine Gewürze „nach Geschmack“, die nicht vorkommen.
- Ist eine Menge nicht genannt, setze "amount": null und "unit": null.
- "source" ist: "caption" (Beschreibung oder Website-Text), "bild" (nur auf Bild/Einblendung sichtbar), "gesagt" (im Video gesprochen), "video" (im Video sichtbar).
- Gib bei jeder Zutat in "evidence" kurz an, wo sie vorkommt (max. 8 Wörter, z. B. wörtliches Zitat oder "Einblendung bei 0:23").
- Schritte nur, wenn sie beschrieben, gesagt oder klar im Video zu sehen sind; sonst leere Liste.
- Schreibe Zutatennamen und Schritte auf Deutsch; übersetze, falls nötig, aber ändere keine Mengen.
- Wenn in den Quellen gar kein Rezept vorkommt, setze "found": false.
Antworte NUR mit JSON in dieser Form:
{"found":true,"title":"…"|null,"portions":2|null,"ingredients":[{"amount":"200"|null,"unit":"g"|null,"name":"Spaghetti","source":"caption","evidence":"…"}],"steps":["…"],"missing":["was fehlt oder unklar ist, kurz"]}
${o.title ? `Titel laut Nutzer: ${o.title}\n` : ""}BESCHREIBUNG/CAPTION:
"""${o.caption || "(keine)"}"""
${o.page ? `TEXT DER WEBSITE:\n"""${o.page}"""` : ""}`;

const parseJson = (text: string) => {
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  return JSON.parse(text.slice(a, b + 1));
};
const b64 = (buf: Uint8Array) => {
  let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
};

async function pageText(url: string) {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "de-DE,de;q=0.9" } });
    if (!r.ok) return "";
    const html = await r.text();
    return html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<nav[\s\S]*?<\/nav>|<footer[\s\S]*?<\/footer>/gi, " ")
      .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 30000);
  } catch (_) { return ""; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const SB_URL = Deno.env.get("SUPABASE_URL")!;
  const sb = createClient(SB_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: "Bitte anmelden." }, 401);

  const gemini = Deno.env.get("GEMINI_API_KEY");
  const claude = Deno.env.get("ANTHROPIC_API_KEY");
  if (!gemini && !claude) return json({ error: "no_key" });

  // deno-lint-ignore no-explicit-any
  let body: any = {};
  try { body = await req.json(); } catch (_) { return json({ error: "Ungültige Anfrage" }, 400); }
  const images: string[] = (Array.isArray(body.images) ? body.images : []).filter((d: unknown) => typeof d === "string" && (d as string).length < 4_000_000).slice(0, 8);
  const caption = String(body.caption || "").slice(0, 12000);
  const url = typeof body.url === "string" && /^https:\/\//i.test(body.url) ? body.url : "";
  const youtube = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(url) ? url : "";
  const social = /tiktok\.com|instagram\.com|facebook\.com|fb\.watch|pinterest\.|pin\.it/i.test(url);
  const page = url && !youtube && !social ? await pageText(url) : "";

  // Hochgeladenes Video (nur eigener Ordner) für Gemini laden – mit Ton.
  let video: { mime: string; data: string } | null = null;
  const vp = typeof body.videoPath === "string" ? body.videoPath : "";
  if (gemini && vp && vp.startsWith(user.id + "/")) {
    const { data, error } = await sb.storage.from("media").download(vp);
    if (!error && data && data.size < 45_000_000) {
      video = { mime: data.type || "video/mp4", data: b64(new Uint8Array(await data.arrayBuffer())) };
    }
  }
  if (!caption && !images.length && !page && !youtube && !video) return json({ error: "Nichts zum Lesen" }, 400);

  const text = prompt({ caption, page, title: String(body.title || "").slice(0, 200), frames: !!body.frames, video: !!video, youtube: !!youtube });

  try {
    if (gemini) {
      // deno-lint-ignore no-explicit-any
      const parts: any[] = [];
      if (youtube) parts.push({ file_data: { file_uri: youtube } });
      if (video) parts.push({ inline_data: { mime_type: video.mime, data: video.data } });
      for (const d of images) parts.push({ inline_data: { mime_type: "image/jpeg", data: d } });
      parts.push({ text });
      const model = Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash";
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "x-goog-api-key": gemini, "content-type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.1, responseMimeType: "application/json" } }),
      });
      if (!r.ok) {
        console.error("Gemini", r.status, (await r.text()).slice(0, 500));
        return json({ error: r.status === 429 ? "Tageslimit der kostenlosen KI erreicht – morgen wieder" : "KI-Dienst nicht erreichbar" }, 502);
      }
      const d = await r.json();
      const out = (d.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || "").join("");
      return json({ result: parseJson(out), via: "gemini" });
    }
    const content = [
      ...images.map((data) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } })),
      { type: "text", text },
    ];
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": claude!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5", max_tokens: 4000, messages: [{ role: "user", content }] }),
    });
    if (!r.ok) { console.error("Anthropic", r.status, (await r.text()).slice(0, 500)); return json({ error: "KI-Dienst nicht erreichbar" }, 502); }
    const d = await r.json();
    const out = (d.content || []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("");
    return json({ result: parseJson(out), via: "claude" });
  } catch (e) {
    console.error(e);
    return json({ error: "Antwort unvollständig – bitte nochmal versuchen" }, 502);
  }
});
