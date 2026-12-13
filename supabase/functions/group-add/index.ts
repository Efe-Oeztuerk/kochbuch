// Fügt einen Benutzer (Benutzername oder E-Mail) zu einer Gruppe hinzu. Nur der Gruppenbesitzer darf das.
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
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u, error: ue } = await admin.auth.getUser(token);
    if (ue || !u?.user) return json({ error: "Bitte neu anmelden." }, 401);
    const { group_id, to } = await req.json();
    const { data: g } = await admin.from("groups").select("id,owner").eq("id", String(group_id || "")).maybeSingle();
    if (!g || g.owner !== u.user.id) return json({ error: "Nur der Ersteller der Gruppe kann Leute hinzufügen." }, 403);
    const login = String(to || "").trim().toLowerCase();
    if (!login) return json({ error: "Bitte einen Benutzernamen eingeben." }, 400);
    const email = login.includes("@") ? login : `${login}@nutzer.kochbuch.app`;
    const { count } = await admin.from("group_members").select("user_id", { count: "exact", head: true }).eq("group_id", g.id);
    if ((count || 0) >= 30) return json({ error: "Die Gruppe ist voll (30 Personen)." }, 400);
    let target: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null = null;
    for (let page = 1; page <= 20 && !target; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw error;
      target = data.users.find((x) => (x.email || "").toLowerCase() === email) || null;
      if (data.users.length < 200) break;
    }
    if (!target) return json({ error: "Diesen Benutzer gibt es nicht. Prüfe die Schreibweise." }, 404);
    const em = target.email || "";
    const name = String(target.user_metadata?.name || (em.endsWith("@nutzer.kochbuch.app") ? em.split("@")[0] : em)).slice(0, 60);
    const { error } = await admin.from("group_members").insert({ group_id: g.id, user_id: target.id, display_name: name });
    if (error) return json({ error: /duplicate/i.test(error.message) ? "Diese Person ist schon in der Gruppe." : "Hinzufügen hat nicht geklappt." }, 400);
    return json({ ok: true });
  } catch (_e) {
    return json({ error: "Hinzufügen hat nicht geklappt." }, 500);
  }
});
