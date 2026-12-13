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

const META = `- "meta": Einordnung zum Sortieren. NUR diese Werte verwenden:
  "methods": Liste aus ["kochen","backen","braten","frittieren","airfryer","grillen","ohne-kochen"]
  "devices": Liste von {"id": eins aus ["topf","pfanne","backofen","airfryer","fritteuse","toaster","mixer","kuechenmaschine","mikrowelle","grill","waffeleisen","sandwichmaker","wasserkocher","reiskocher","schnellkochtopf"], "n": Anzahl} – nur Geräte, die wirklich nötig sind; bei Töpfen/Pfannen die Anzahl, die gleichzeitig gebraucht wird
  "prepMin": aktive Arbeitszeit in Minuten, "totalMin": Gesamtzeit inkl. Marinieren/Gehen/Kühlen/Backen, "timeEst": true wenn du die Zeiten schätzt, false wenn sie in der Quelle stehen
  "difficulty": "einfach"|"mittel"|"schwer"
  "cuisine": eins aus ["deutsch","tuerkisch","italienisch","griechisch","orientalisch","asiatisch","indisch","mexikanisch","amerikanisch","franzoesisch","spanisch","international"]
  "main": eins aus ["haehnchen","rind","hack","lamm","schwein","fisch","meeresfruechte","ei","kaese","pasta","reis","kartoffel","gemuese","huelsenfruechte","brot-teig","suess"]
  "servings": Anzahl Portionen – aus der Quelle, sonst geschätzt
  "diet": Liste aus ["vegetarisch","vegan","ohne-schwein","glutenfrei","laktosefrei","low-carb"] – nur was eindeutig zutrifft
  Die Einordnung darfst du (anders als Zutaten) aus dem Gericht ableiten und schätzen.`;
const prompt = (o: { caption: string; page: string; title: string; frames: boolean; video: boolean; youtube: boolean }) => `Du extrahierst ein Kochrezept für ein privates Kochbuch. Arbeite streng quellentreu.
QUELLEN: ${[o.caption && "Beschreibung/Caption", o.page && "Text der Rezept-Website", o.frames && "Standbilder aus einem Kochvideo (zeitliche Reihenfolge)", !o.frames && "Bilder/Screenshots", o.video && "das Video mit Ton", o.youtube && "das YouTube-Video mit Ton"].filter(Boolean).join(", ")}.
REGELN:
- Verwende NUR Informationen aus diesen Quellen: geschriebener Text, Texteinblendungen, was im Video gesagt wird, deutlich sichtbare Zutaten.
- Erfinde NICHTS dazu: keine Zutaten, keine Mengen, keine Schritte, keine Gewürze „nach Geschmack“, die nicht vorkommen.
- Ist eine Menge nicht genannt, setze "amount": null und "unit": null.
- "source" ist: "caption" (Beschreibung oder Website-Text), "bild" (nur auf Bild/Einblendung sichtbar), "gesagt" (im Video gesprochen), "video" (im Video sichtbar).
- Gib bei jeder Zutat in "evidence" kurz an, wo sie vorkommt (max. 8 Wörter, z. B. wörtliches Zitat oder "Einblendung bei 0:23").
- ZUBEREITUNG: Schau dir das GANZE Video von Anfang bis Ende an und höre den Ton. Schreibe JEDEN Arbeitsschritt in der gezeigten Reihenfolge als eigenen Schritt: was wird womit gemacht (schneiden, mischen, rühren, in die Form geben, backen …), Temperaturen, Zeiten, Ofen-Einstellung, Topf/Pfanne/Form, Konsistenz („bis es goldbraun ist“). Sichtbare Handlungen im Video zählen als Quelle – beschreibe sie genau, auch wenn niemand spricht. Typisch sind 4–12 Schritte.
- Was in der Beschreibung steht UND im Video gezeigt wird, kombinieren: Mengen aus der Beschreibung, Ablauf aus dem Video.
- Erfinde keine Zeiten oder Temperaturen; wenn sie nicht genannt oder eingeblendet werden, lass sie weg und nenne das unter "missing".
- Schreibe Zutatennamen und Schritte in der Originalsprache der Quelle (nicht übersetzen – dafür gibt es einen eigenen Übersetzen-Knopf).
- Wenn in den Quellen gar kein Rezept vorkommt, setze "found": false.
- "photo": Index (ab 0, in der Reihenfolge der mitgeschickten Bilder/Standbilder) des Bildes, das am schönsten das FERTIGE Gericht als echtes Foto zeigt. Screenshots von Text, Zutatenlisten, Apps, Webseiten oder Bilder mit viel eingeblendetem Text zählen NICHT. Passt keins oder gibt es keine Bilder: -1.
${META}
- "dish": kurze englische Beschreibung, wie das fertige Gericht aussieht (max. 15 Wörter), z. B. "grilled chicken thighs with paprika crust, lemon wedges, on a plate".
Antworte NUR mit JSON in dieser Form:
{"found":true,"title":"…"|null,"portions":2|null,"ingredients":[{"amount":"200"|null,"unit":"g"|null,"name":"Spaghetti","source":"caption","evidence":"…"}],"steps":["…"],"missing":["was fehlt oder unklar ist, kurz"],"photo":0,"dish":"…","meta":{"methods":["backen"],"devices":[{"id":"backofen","n":1}],"prepMin":15,"totalMin":45,"timeEst":true,"difficulty":"einfach","cuisine":"tuerkisch","main":"haehnchen","servings":4,"diet":[]}}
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

async function get(url: string, ms = 9000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "de-DE,de;q=0.9,en;q=0.8" }, signal: ctl.signal, redirect: "follow" });
  } finally { clearTimeout(t); }
}
const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
// Kurzlinks (vm.tiktok.com, instagr.am …) auf die echte Adresse auflösen
async function resolve(url: string) {
  try { const r = await get(url, 8000); return r.url || url; } catch (_) { return url; }
}
// TikTok über tikwm.com (kostenlos, ohne Schlüssel)
async function tikwm(url: string) {
  try {
    const r = await get(`https://www.tikwm.com/api/?hd=0&url=${encodeURIComponent(url)}`, 10000);
    if (!r.ok) return null;
    const d = await r.json();
    if (d.code !== 0 || !d.data) return null;
    const abs = (u: string) => !u ? "" : u.startsWith("http") ? u : `https://www.tikwm.com${u}`;
    return { title: String(d.data.title || ""), author: String(d.data.author?.nickname || ""), cover: abs(d.data.origin_cover || d.data.cover), play: abs(d.data.play) };
  } catch (_) { return null; }
}
// Instagram: öffentliche Einbett-Seite enthält Beschreibung, Bild und oft die Video-Adresse
async function instagram(url: string) {
  try {
    const full = await resolve(url);
    const code = full.match(/instagram\.com\/(?:[^/]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/)?.[1];
    if (!code) return null;
    const r = await get(`https://www.instagram.com/p/${code}/embed/captioned/`, 10000);
    if (!r.ok) return null;
    const html = await r.text();
    let caption = "";
    const cm = html.match(/<div class="Caption"[^>]*>([\s\S]*?)<div class="CaptionComments"/);
    if (cm) caption = decode(cm[1].replace(/<br\s*\/?>/gi, "\n").replace(/<a[^>]*class="CaptionUsername"[^>]*>[\s\S]*?<\/a>/, "").replace(/<[^>]+>/g, "")).trim();
    const clean = (v: string) => decode(v.replace(/\\u0026/g, "&").replace(/\\\//g, "/").replace(/\\/g, ""));
    const vm = html.match(/video_url\\*":\\*"(https:.*?)\\*"/);
    const im = html.match(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/) || html.match(/display_url\\*":\\*"(https:.*?)\\*"/);
    let video = vm ? clean(vm[1]) : "";
    const image = im ? clean(im[1]) : "";
    if (video && !/^https:\/\//.test(video)) video = "";
    return { caption, image, video };
  } catch (_) { return null; }
}


// Eigener Cobalt-Server (github.com/imputnet/cobalt, kostenlos auf Render) – Ersatz, wenn Instagram den Server blockt.
async function cobalt(url: string) {
  const base = Deno.env.get("COBALT_URL");
  if (!base) return "";
  try {
    const key = Deno.env.get("COBALT_KEY");
    const r = await fetch(base, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json", ...(key ? { "Authorization": `Api-Key ${key}` } : {}) },
      body: JSON.stringify({ url, videoQuality: "360" }),
      signal: AbortSignal.timeout(70000), // Render-Gratisserver braucht nach Pause ~50 s zum Aufwachen
    });
    const d = await r.json();
    console.log("cobalt", d.status, d.error?.code || "");
    if (d.status === "tunnel" || d.status === "redirect") return String(d.url);
    if (d.status === "picker") return String(d.picker?.find((p: { type: string }) => p.type === "video")?.url || "");
  } catch (e) { console.error("cobalt", String(e)); }
  return "";
}

async function remoteVideo(url: string) {
  let src = "";
  if (/tiktok\.com/i.test(url)) src = (await tikwm(url))?.play || "";
  else if (/instagram\.com|instagr\.am/i.test(url)) src = (await instagram(url))?.video || await cobalt(url);
  if (!src) return null;
  try {
    const r = await get(src, 25000);
    if (!r.ok) return null;
    const len = Number(r.headers.get("content-length") || 0);
    if (len > 40_000_000) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.byteLength > 40_000_000 || buf.byteLength < 10_000) return null;
    return { mime: "video/mp4", data: b64(buf) };
  } catch (_) { return null; }
}

async function pageText(url: string) {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "de-DE,de;q=0.9" } });
    if (!r.ok) return "";
    const html = await r.text();
    return html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<nav[\s\S]*?<\/nav>|<footer[\s\S]*?<\/footer>/gi, " ")
      .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 30000);
  } catch (_) { return ""; }
}

// Tageslimit pro Konto (und insgesamt) – schützt den KI-Schlüssel vor Missbrauch. Fehlt die Datenbank-Funktion, wird nicht blockiert.
async function quota(sb: ReturnType<typeof createClient>, kind: string, perUser: number, cap: number) {
  try {
    const { data, error } = await sb.rpc("use_quota", { p_kind: kind, p_per_user: perUser, p_global_cap: cap });
    if (error) { console.error("quota", error.message); return true; }
    return data !== false;
  } catch (_) { return true; }
}
const LIMIT_MSG = "Das Tageslimit ist erreicht – bitte morgen wieder versuchen.";

// Nur öffentliche Webadressen holen (kein localhost, keine Adressen im internen Netz).
function isPublicUrl(u: string) { try { return isPublicHost(new URL(u).hostname); } catch (_) { return false; } }
function isPublicHost(host: string) {
  const h = host.toLowerCase().replace(/\.$/, "");
  if (!h.includes(".") || h === "localhost" || /\.(local|internal|localhost|lan|home|corp)$/.test(h)) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h) || h.includes(":") || /^\[/.test(h)) return false; // nur Namen, keine IP-Adressen
  return true;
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
  // Nur einordnen (für schon gespeicherte Rezepte): kurzer Text-Aufruf, kein Video – spart Tokens
  if (body.classify && gemini) {
    if (!await quota(sb, "classify", 150, 6000)) return json({ error: LIMIT_MSG }, 429);
    const rc = body.recipe || {};
    const txt = `Ordne dieses Rezept ein. Antworte NUR mit JSON {"meta":{...}}.\n${META}\nREZEPT:\nTitel: ${String(rc.title || "").slice(0, 200)}\nZutaten:\n${(Array.isArray(rc.ingredients) ? rc.ingredients : []).slice(0, 60).map(String).join("\n")}\nSchritte:\n${(Array.isArray(rc.steps) ? rc.steps : []).slice(0, 40).map(String).join("\n").slice(0, 6000)}`;
    for (const model of [Deno.env.get("GEMINI_MODEL"), "gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash", "gemini-flash-latest"].filter((m, i, l) => m && l.indexOf(m) === i) as string[]) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST", headers: { "x-goog-api-key": gemini, "content-type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: txt }] }], generationConfig: { temperature: 0.1, responseMimeType: "application/json" } }),
      });
      if (!r.ok) { if ([429, 500, 503, 404].includes(r.status)) continue; break; }
      const d = await r.json();
      try { return json({ result: parseJson((d.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || "").join("")) }); } catch (_) { break; }
    }
    return json({ error: "Einordnen fehlgeschlagen" }, 502);
  }
  if (!await quota(sb, "extract", 40, 1500)) return json({ error: LIMIT_MSG }, 429);
  const images: string[] = (Array.isArray(body.images) ? body.images : []).filter((d: unknown) => typeof d === "string" && (d as string).length < 4_000_000).slice(0, 8);
  const caption = String(body.caption || "").slice(0, 12000);
  const url = typeof body.url === "string" && /^https:\/\//i.test(body.url) ? body.url : "";
  const youtube = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(url) ? url : "";
  const social = /tiktok\.com|instagram\.com|facebook\.com|fb\.watch|pinterest\.|pin\.it/i.test(url);
  const page = url && !youtube && !social && isPublicUrl(url) ? await pageText(url) : "";

  // Hochgeladenes Video (nur eigener Ordner) für Gemini laden – mit Ton.
  let video: { mime: string; data: string } | null = null;
  const vp = typeof body.videoPath === "string" ? body.videoPath : "";
  if (gemini && vp && vp.startsWith(user.id + "/")) {
    const { data, error } = await sb.storage.from("media").download(vp);
    if (!error && data && data.size < 45_000_000) {
      video = { mime: data.type || "video/mp4", data: b64(new Uint8Array(await data.arrayBuffer())) };
    }
  }
  if (gemini && !video && social) video = await remoteVideo(url);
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
      const models = [Deno.env.get("GEMINI_MODEL"), "gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"].filter((m, i, l) => m && l.indexOf(m) === i) as string[];
      console.log("extract", { video: video ? Math.round(video.data.length * 0.75 / 1024) + " KB" : null, youtube: !!youtube, images: images.length, caption: caption.length, page: page.length });
      let r: Response | null = null, last = 0;
      for (const model of models) {
        for (let attempt = 0; attempt < 2; attempt++) {
          r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
            method: "POST",
            headers: { "x-goog-api-key": gemini, "content-type": "application/json" },
            body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.1, responseMimeType: "application/json", mediaResolution: "MEDIA_RESOLUTION_LOW" } }),
          });
          if (r.ok) break;
          last = r.status;
          console.error("Gemini", model, r.status, (await r.text()).slice(0, 300));
          if (r.status !== 503 && r.status !== 500) break;
          await new Promise((ok) => setTimeout(ok, 1500));
        }
        if (r?.ok) break;
        if (![429, 503, 500, 404].includes(last)) break;
      }
      if (!r || !r.ok) {
        return json({ error: last === 429 ? "Tageslimit der kostenlosen KI erreicht – morgen wieder" : "Die KI ist gerade überlastet – bitte in einer Minute nochmal versuchen" }, 502);
      }
      const d = await r.json();
      const out = (d.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || "").join("");
      return json({ result: parseJson(out), via: "gemini", used: { video: !!video, youtube: !!youtube, page: !!page, images: images.length, caption: !!caption } });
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
