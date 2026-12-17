// Erkennt ein gespeichertes Rezept im Hintergrund: holt Beschreibung (link-info), liest Video/Bilder (extract)
// und schreibt Zutaten & Schritte direkt in die Datenbank – auch wenn das Handy die Seite längst geschlossen hat.
import { createClient } from "npm:@supabase/supabase-js@2";

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const SB_URL = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SRC: Record<string, string> = { caption: "caption", bild: "bild", gesagt: "gesagt", video: "video" };
const genUrl = (d: string) => "https://image.pollinations.ai/prompt/" + encodeURIComponent("appetizing homemade food photography, " + d + ", beautifully plated, natural daylight, shallow depth of field, no text, no people") + "?width=1024&height=1024&nologo=true&seed=" + Math.floor(Math.random() * 1e6);
// gleicher Hash wie in der App (srcHash) – erkennt, ob eine gespeicherte Übersetzung noch zum Rezept passt
// deno-lint-ignore no-explicit-any
const srcHash = (r: any) => { const s = JSON.stringify([r.title || "", r.caption || "", r.notes || "", (r.ingredients || []).map((i: any) => [i.unit || "", i.name || ""]), (r.steps || []).map((x: any) => x.text)]); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return String(h >>> 0); };
// grobe Spracherkennung ohne KI (spart Tokens): Rezept schon in der Zielsprache? Dann nicht übersetzen.
// deno-lint-ignore no-explicit-any
const guessLang = (r: any) => {
  const t = " " + [r.title, ...(r.ingredients || []).map((i: any) => `${i.unit} ${i.name}`), ...(r.steps || []).map((x: any) => x.text)].join(" ").toLowerCase() + " ";
  const n = (ws: string[]) => ws.reduce((a, w) => a + (t.split(w).length - 1), 0);
  const sc: Record<string, number> = {
    de: n([" und ", " mit ", " der ", " die ", " das ", " el ", " tl ", " zwiebel", " knoblauch", " minuten", " backen", " dazu"]),
    tr: n([" ve ", " bir ", " ile ", " için ", " kaşığı", " bardağı", " soğan", " sarımsak", " dakika", "ekleyin", "pişir"]),
    en: n([" and ", " with ", " the ", " tbsp", " tsp", " cup", " onion", " garlic", " minutes", " add ", " bake"]),
  };
  const best = Object.entries(sc).sort((a, b) => b[1] - a[1])[0];
  return best[1] >= 2 ? best[0] : "";
};
const b64 = (buf: Uint8Array) => { let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000)); return btoa(s); };

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const RETRIES = 3; // bei einem KI-Fehler bis zu 3-mal neu versuchen (insgesamt 4 Versuche)

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const auth = req.headers.get("Authorization") ?? "";
  const sb = createClient(SB_URL, ANON, { global: { headers: { Authorization: auth } } });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: "Bitte anmelden." }, 401);
  let id = "", task = "recognize", want = "";
  try { const b = await req.json(); id = String(b.id || ""); task = b.task === "translate" ? "translate" : "recognize"; want = b.lang === "tr" ? "tr" : b.lang === "de" ? "de" : ""; } catch (_) { /* */ }
  const { data: row } = await sb.from("recipes").select("data").eq("id", id).maybeSingle();
  if (!row) return json({ error: "Rezept nicht gefunden" }, 404);

  // deno-lint-ignore no-explicit-any
  const call = async (name: string, body: unknown): Promise<any> => {
    const r = await fetch(`${SB_URL}/functions/v1/${name}`, {
      method: "POST", headers: { Authorization: auth, apikey: ANON, "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(140000),
    });
    return await r.json().catch(() => ({ error: `${name}: ${r.status}` }));
  };
  // deno-lint-ignore no-explicit-any
  const save = async (patch: (cur: any) => any) => {
    const { data: now } = await sb.from("recipes").select("data").eq("id", id).maybeSingle();
    if (!now) return; // inzwischen gelöscht
    await sb.from("recipes").update({ data: patch(now.data), updated_at: new Date().toISOString() }).eq("id", id);
  };

  // Übersetzung in die Sprache des Nutzers im Hintergrund speichern (force = Knopf gedrückt)
  const translate = async (force: boolean) => {
    const { data: now } = await sb.from("recipes").select("data").eq("id", id).maybeSingle();
    if (!now) return;
    let L = want;
    if (!L) { const { data: st } = await sb.from("settings").select("data").maybeSingle(); L = st?.data?.lang === "tr" ? "tr" : "de"; }
    const r = now.data, h = srcHash(r);
    if (!(r.ingredients || []).length && !(r.steps || []).length) return;
    if (r.trans?.[L]?.h === h) { if (force) await save((cur) => ({ ...cur, trPending: null })); return; }
    if (!force && guessLang(r) === L) return; // schon in der richtigen Sprache
    const d = await call("translate", { target: L, recipe: { title: r.title, caption: r.caption, notes: r.notes, ingredients: (r.ingredients || []).map((i: { amount?: string; unit?: string; name: string }) => ({ amount: i.amount || "", unit: i.unit || "", name: i.name })), steps: (r.steps || []).map((x: { text: string }) => x.text) } });
    await save((cur) => ({ ...cur, trPending: null, ...(d?.result && srcHash(cur) === h ? { trans: { ...(cur.trans || {}), [L]: { ...d.result, h } } } : {}) }));
  };
  if (task === "translate") {
    EdgeRuntime.waitUntil(translate(true).catch(async (e) => { console.error("translate", String(e)); await save((cur) => ({ ...cur, trPending: null })); }));
    return json({ queued: true });
  }

  const work = async () => {
    const r = row.data;
    // Gratis-Server auf Render schon mal aufwecken (dauert sonst ~50 s), parallel zum Rest
    for (const u of [Deno.env.get("COBALT_URL"), Deno.env.get("CAPTION_URL") || "https://kochbuch-caption.onrender.com/"]) if (u) fetch(u).catch(() => {});
    try {
      let caption = String(r.caption || ""), thumb = r.thumb || null, title = String(r.title || "");
      const url = String(r.url || "");
      if (url && !caption) {
        const li = await call("link-info", { url });
        caption = String(li.caption || "");
        if (li.thumb && !thumb) thumb = li.thumb;
        if (li.title && (!title || /-Rezept$/.test(title))) title = String(li.title);
      }
      const images: string[] = [];
      for (const p of (r.images || []).slice(0, 8)) {
        if (typeof p !== "string" || !p.startsWith(user.id + "/")) continue;
        const { data } = await sb.storage.from("media").download(p);
        if (data && data.size < 3_000_000) images.push(b64(new Uint8Array(await data.arrayBuffer())));
      }
      const videoPath = typeof r.video === "string" && r.video.startsWith(user.id + "/") ? r.video : null;
      // deno-lint-ignore no-explicit-any
      let ex: any = null;
      for (let t = 0; t <= RETRIES; t++) {
        try { ex = await call("extract", { caption: caption.slice(0, 12000), title, url, videoPath, images }); } catch (e) { ex = { error: String(e) }; }
        // Ein Ergebnis (auch „kein Rezept“) ist eine Antwort der KI; nur echte Fehler werden wiederholt.
        if (ex?.result || ex?.error === "no_key" || !ex?.error) break;
        console.error("extract Versuch " + (t + 1), String(ex.error));
        if (t < RETRIES) await wait(4000 * (t + 1));
      }
      const res = ex?.result;
      if (!res || res.found === false || !Array.isArray(res.ingredients) || !res.ingredients.length) {
        await save((cur) => ({ ...cur, caption: cur.caption || caption, thumb: cur.thumb || thumb, cover: cur.cover || (cur.video ? null : thumb), ai: "error", aiSeen: false, aiFailAt: Date.now(), aiErr: ex?.error ? "Die KI hat es nach 4 Versuchen nicht geschafft (" + String(ex.error).slice(0, 120) + "). Bitte später nochmal versuchen." : "Kein Rezept gefunden – Screenshots der Zutaten hochladen oder selbst eintragen." }));
        return;
      }
      // deno-lint-ignore no-explicit-any
      const ings = res.ingredients.filter((i: any) => i && i.name).map((i: any) => {
        const amount = i.amount == null ? "" : String(i.amount), unit = i.unit == null ? "" : String(i.unit);
        return { amount, unit, name: String(i.name), src: SRC[i.source] || "caption", ev: String(i.evidence || "") };
      });
      const steps = (res.steps || []).map(String).filter(Boolean).map((text: string) => ({ text }));
      const U = ex.used || {};
      const from = [caption ? "Beschreibung" : "", U.youtube ? "YouTube-Video" : "", U.page ? "Website" : "", U.video ? "Video mit Ton" : "", images.length ? "Bildern" : ""].filter(Boolean).join(", ");
      const noAmt = ings.filter((i: { amount: string }) => !i.amount).length;
      const miss = (res.missing || []).map(String).filter(Boolean);
      const aiNote = `Von der KI erkannt aus ${from}: ${ings.length} Zutaten${noAmt ? `, davon ${noAmt} ohne Mengenangabe` : ""}.${miss.length ? " Unklar: " + miss.slice(0, 4).join("; ") + "." : ""} Bitte kurz mit dem Video vergleichen.`;
      await save((cur) => {
        const out = { ...cur, ai: null, aiErr: null, aiSeen: null, aiFailAt: null, caption: cur.caption || caption, thumb: cur.thumb || thumb, dish: res.dish ? String(res.dish).slice(0, 200) : cur.dish || "" };
        // Nur leere Felder füllen – was der Nutzer inzwischen selbst eingetragen hat, bleibt.
        if (!(cur.ingredients || []).length) { out.ingredients = ings; out.aiNote = aiNote; }
        if (!(cur.steps || []).length && steps.length) out.steps = steps;
        if ((!cur.title || /-Rezept$/.test(cur.title)) && (res.title || title)) out.title = String(res.title || title);
        if (!cur.portions && res.portions) out.portions = Number(res.portions) || "";
        if (!cur.meta && res.meta && typeof res.meta === "object") out.meta = res.meta;
        if (!cur.cover && !cur.video) {
          const ix = Number.isInteger(res.photo) ? res.photo : -1;
          out.cover = ix >= 0 && cur.images?.[ix] ? cur.images[ix] : out.thumb || (res.dish ? genUrl(String(res.dish)) : null);
        }
        return out;
      });
      await translate(false).catch((e) => console.error("translate", String(e)));
    } catch (e) {
      console.error("process", String(e));
      await save((cur) => ({ ...cur, ai: "error", aiSeen: false, aiFailAt: Date.now(), aiErr: "Das hat nicht geklappt – bitte nochmal versuchen." }));
    }
  };
  EdgeRuntime.waitUntil(work());
  return json({ queued: true });
});
