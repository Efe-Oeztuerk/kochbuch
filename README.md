# Mein Kochbuch

Persönliches Kochbuch im Browser: Rezepte als Links (TikTok, Instagram, YouTube, Websites), Fotos, Videos oder selbst geschrieben – mit eigenen Kategorien, vier Designs, Kochmodus und KI-Erkennung der Zutaten. Jeder Account sieht nur seine eigenen Rezepte.

## Aufbau
- `index.html` – die komplette App (statisch, kein Build nötig), gehostet auf Vercel
- `config.js` – Supabase-URL und öffentlicher Schlüssel
- `supabase/migrations/` – Tabellen `recipes` und `settings` mit Row Level Security, Storage-Bucket `media`
- `supabase/functions/`
  - `signup` – Registrierung mit Einladungscode (Secret `INVITE_CODE`), ohne Bestätigungs-Mail
  - `link-info` – holt Beschreibung + Vorschaubild (TikTok/YouTube oEmbed) und Rezepte aus Websites (JSON-LD)
  - `extract` – KI-Erkennung über die Claude API (Secret `ANTHROPIC_API_KEY`, optional `ANTHROPIC_MODEL`)
- `manifest.webmanifest` + `sw.js` – installierbar als App; auf Android erscheint das Kochbuch im Teilen-Menü

## Secrets in Supabase (Edge Functions → Secrets)
- `INVITE_CODE` – Code, den neue Nutzer bei der Registrierung brauchen
- `ANTHROPIC_API_KEY` – für die KI-Erkennung (ohne Schlüssel funktioniert alles außer „Rezept erkennen“)
