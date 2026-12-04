// Registrierung ohne Bestätigungs-Mail, geschützt durch einen Einladungscode (Secret INVITE_CODE).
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
    const body = await req.json();
    const { password, name, code } = body;
    // Anmeldung mit Benutzername: intern als Pseudo-Adresse gespeichert, es wird nie eine Mail verschickt.
    let email = String(body.email || "").trim().toLowerCase();
    const user = String(body.username || "").trim().toLowerCase();
    if (!email && user) {
      if (!/^[a-z0-9._-]{3,30}$/.test(user)) return json({ error: "Benutzername: 3–30 Zeichen, nur Buchstaben, Zahlen, Punkt, Strich." }, 400);
      email = `${user}@nutzer.kochbuch.app`;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "Bitte einen Benutzernamen eingeben." }, 400);
    if (typeof password !== "string" || password.length < 6) return json({ error: "Das Passwort braucht mindestens 6 Zeichen." }, 400);
    const invite = Deno.env.get("INVITE_CODE");
    if (invite && String(code || "").trim().toLowerCase() !== invite.trim().toLowerCase()) {
      return json({ error: "Der Einladungscode stimmt nicht." }, 403);
    }
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name: String(name || "").slice(0, 60) },
    });
    if (error) {
      const taken = /already|registered|exists/i.test(error.message);
      return json({ error: taken ? "Dieser Name ist schon vergeben – bitte anmelden oder einen anderen wählen." : error.message }, 400);
    }
    return json({ ok: true });
  } catch (_e) {
    return json({ error: "Registrierung fehlgeschlagen." }, 500);
  }
});
