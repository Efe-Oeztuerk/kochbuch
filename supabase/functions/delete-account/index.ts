// Löscht das Konto der angemeldeten Person endgültig: Mediendateien, Rezepte, Einstellungen und den Login (DSGVO Art. 17).
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Nur POST" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const sb = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: "Bitte anmelden." }, 401);
  // deno-lint-ignore no-explicit-any
  let body: any = {};
  try { body = await req.json(); } catch (_) { /* */ }
  if (body.confirm !== true) return json({ error: "Bitte das Löschen bestätigen." }, 400);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    // 1) alle Dateien im eigenen Ordner media/<user-id>/
    for (let i = 0; i < 200; i++) {
      const { data, error } = await admin.storage.from("media").list(user.id, { limit: 100 });
      if (error) throw error;
      if (!data || !data.length) break;
      const { error: rm } = await admin.storage.from("media").remove(data.map((f) => `${user.id}/${f.name}`));
      if (rm) throw rm;
    }
    // 2) Zähler und 3) Login – Rezepte und Einstellungen werden durch „on delete cascade“ mitgelöscht
    await admin.from("ai_usage").delete().eq("user_id", user.id);
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    console.error("delete-account", String(e));
    return json({ error: "Löschen fehlgeschlagen – bitte nochmal versuchen oder melde dich beim Betreiber." }, 500);
  }
});
