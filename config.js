// Öffentliche Supabase-Daten (der "publishable"/anon-Schlüssel darf im Browser stehen – die Daten schützt Row Level Security).
window.KB_CONFIG = {
  url: "SUPABASE_URL",
  key: "SUPABASE_ANON_KEY",
  invite: true // Registrierung nur mit Einladungscode
};
