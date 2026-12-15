// Schickt ein Rezept in den Posteingang eines anderen Nutzers (Benutzername oder E-Mail).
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
    const me = u.user;
    const { to, recipe } = await req.json();
    const login = String(to || "").trim().toLowerCase();
    if (!login) return json({ error: "Bitte einen Benutzernamen eingeben." }, 400);
    const email = login.includes("@") ? login : `${login}@nutzer.kochbuch.app`;
    if (!recipe || typeof recipe !== "object" || JSON.stringify(recipe).length > 200_000) return json({ error: "Das Rezept ist zu groß." }, 400);
    let target: { id: string } | null = null;
    for (let page = 1; page <= 20 && !target; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw error;
      target = data.users.find((x) => (x.email || "").toLowerCase() === email) || null;
      if (data.users.length < 200) break;
    }
    if (!target) return json({ error: "Diesen Benutzer gibt es nicht. Prüfe die Schreibweise." }, 404);
    if (target.id === me.id) return json({ error: "Das bist du selbst." }, 400);
    const { count } = await admin.from("inbox").select("id", { count: "exact", head: true }).eq("to_user", target.id).eq("status", "zugestellt");
    if ((count || 0) >= 50) return json({ error: "Der Posteingang dieser Person ist voll." }, 429);
    const un = (me.email || "").endsWith("@nutzer.kochbuch.app") ? (me.email || "").split("@")[0] : me.email || "";
    const fromName = String(me.user_metadata?.name || un).slice(0, 60);
    const { error } = await admin.from("inbox").insert({ to_user: target.id, from_user: me.id, to_name: login.includes("@") ? login : login.slice(0, 60), from_name: fromName, data: recipe });
    if (error) throw error;
    return json({ ok: true });
  } catch (_e) {
    return json({ error: "Senden hat nicht geklappt." }, 500);
  }
});
