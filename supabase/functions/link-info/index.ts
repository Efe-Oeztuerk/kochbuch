// Holt zu einem Link: Beschreibung (Caption), Titel, Vorschaubild und – bei Rezept-Websites – das strukturierte Rezept (JSON-LD).
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

async function get(url: string, ms = 9000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "de-DE,de;q=0.9,en;q=0.8" }, signal: ctl.signal, redirect: "follow" });
  } finally { clearTimeout(t); }
}
const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const meta = (html: string, prop: string) => {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, "i");
  const m = html.match(re);
  return m ? decode(m[1] ?? m[2] ?? "") : "";
};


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

// deno-lint-ignore no-explicit-any
function findRecipe(node: any): any {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) { for (const n of node) { const r = findRecipe(n); if (r) return r; } return null; }
  const t = node["@type"];
  if (t === "Recipe" || (Array.isArray(t) && t.includes("Recipe"))) return node;
  if (node["@graph"]) return findRecipe(node["@graph"]);
  return null;
}
// deno-lint-ignore no-explicit-any
function steps(ins: any): string[] {
  if (!ins) return [];
  if (typeof ins === "string") return ins.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (Array.isArray(ins)) return ins.flatMap(steps);
  if (ins.itemListElement) return steps(ins.itemListElement);
  if (ins.text) return [decode(String(ins.text)).replace(/<[^>]+>/g, "").trim()];
  return [];
}
function recipeFrom(html: string) {
  const blocks = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const b of blocks) {
    try {
      const r = findRecipe(JSON.parse(b[1].trim()));
      if (r) {
        const y = Array.isArray(r.recipeYield) ? r.recipeYield[0] : r.recipeYield;
        const portions = parseInt(String(y ?? "").match(/\d+/)?.[0] ?? "") || null;
        return {
          title: r.name ? decode(String(r.name)) : null,
          portions,
          ingredients: (r.recipeIngredient || r.ingredients || []).map((x: unknown) => decode(String(x)).replace(/<[^>]+>/g, "").trim()).filter(Boolean),
          steps: steps(r.recipeInstructions),
          image: Array.isArray(r.image) ? (typeof r.image[0] === "string" ? r.image[0] : r.image[0]?.url) : (typeof r.image === "string" ? r.image : r.image?.url),
        };
      }
    } catch (_) { /* ungültiges JSON-LD überspringen */ }
  }
  return null;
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
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: "Bitte anmelden." }, 401);

  let url = "";
  try { url = String((await req.json()).url || "").trim(); } catch (_) { /* */ }
  let u: URL;
  try { u = new URL(url); } catch (_) { return json({ error: "Ungültiger Link" }, 400); }
  if (u.protocol !== "https:") return json({ error: "Nur https-Links" }, 400);
  const host = u.hostname.toLowerCase();
  if (!isPublicHost(host)) return json({ error: "Ungültiger Link" }, 400);
  if (!await quota(sb, "link", 150, 6000)) return json({ error: LIMIT_MSG }, 429);

  const out: Record<string, unknown> = {};
  let thumbUrl = "";
  try {
    if (/(^|\.)tiktok\.com$/.test(host)) {
      // 1) kostenloser TikTok-Dienst (tikwm): Beschreibung, Cover, Video – klappt auch mit vm.tiktok.com-Kurzlinks
      const tw = await tikwm(url);
      if (tw) { out.caption = tw.title; out.author = tw.author; thumbUrl = tw.cover; out.video = !!tw.play; }
      // 2) Fallback: offizielles oEmbed (braucht die lange URL)
      if (!out.caption) {
        const full = await resolve(url);
        const r = await get(`https://www.tiktok.com/oembed?url=${encodeURIComponent(full)}`);
        if (r.ok) { const d = await r.json(); out.caption = d.title || ""; out.author = d.author_name || ""; thumbUrl = thumbUrl || d.thumbnail_url || ""; }
      }
      if (!out.caption && !thumbUrl) out.blocked = true;
    } else if (/(^|\.)instagram\.com$/.test(host) || host === "instagr.am") {
      const ig = await instagram(url);
      if (ig) { out.caption = ig.caption; thumbUrl = ig.image; out.video = !!ig.video; }
      if (!out.caption) {
        // Ersatz: eigener Gratis-Dienst mit yt-dlp auf Render (Ordner caption-service/)
        try {
          const base = Deno.env.get("CAPTION_URL") || "https://kochbuch-caption.onrender.com/";
          const r = await fetch(`${base}?url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(75000) });
          if (r.ok) { const d = await r.json(); out.caption = d.caption || ""; thumbUrl = thumbUrl || d.thumb || ""; out.author = out.author || d.author || ""; if (d.caption) out.video = true; }
          else console.error("caption", r.status, (await r.text()).slice(0, 200));
        } catch (e) { console.error("caption", String(e)); }
      }
      if (!out.caption) out.blocked = true;
    } else if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) {
      const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`);
      if (r.ok) { const d = await r.json(); out.title = d.title || ""; out.author = d.author_name || ""; thumbUrl = d.thumbnail_url || ""; }
      const p = await get(url);
      if (p.ok) {
        const html = await p.text();
        const m = html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
        if (m) { try { out.caption = JSON.parse(`"${m[1]}"`); } catch (_) { /* */ } }
      }
      out.video = true;
    } else {
      const r = await get(url);
      if (!r.ok) out.blocked = true;
      else {
        const html = (await r.text()).slice(0, 3_000_000);
        const rc = recipeFrom(html);
        if (rc) { out.recipe = rc; out.title = rc.title; if (rc.image) thumbUrl = rc.image; }
        out.title = out.title || meta(html, "og:title") || (html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? "").trim();
        const desc = meta(html, "og:description") || meta(html, "description");
        if (desc) out.caption = desc;
        thumbUrl = thumbUrl || meta(html, "og:image");
      }
    }
  } catch (_e) { out.blocked = true; }

  // Vorschaubild in den eigenen Storage-Ordner kopieren (Links von TikTok & Co. laufen sonst ab).
  if (thumbUrl && /^https:\/\//i.test(thumbUrl) && isPublicUrl(thumbUrl)) {
    try {
      const r = await get(thumbUrl, 8000);
      const type = (r.headers.get("content-type") || "").split(";")[0];
      if (r.ok && /^image\/(jpeg|png|webp|gif)$/.test(type)) {
        const buf = new Uint8Array(await r.arrayBuffer());
        if (buf.byteLength < 6_000_000) {
          const ext = type.split("/")[1].replace("jpeg", "jpg");
          const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
          const { error } = await sb.storage.from("media").upload(path, buf, { contentType: type });
          if (!error) out.thumb = path;
        }
      }
    } catch (_) { /* Vorschaubild ist optional */ }
  }
  if (typeof out.caption === "string") out.caption = (out.caption as string).slice(0, 12000);
  return json(out);
});
