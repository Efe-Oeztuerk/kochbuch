# Mein Kochbuch

Persönliches Kochbuch im Browser: Rezepte als Links (TikTok, Instagram, YouTube, Websites), Fotos, Videos oder selbst geschrieben – mit eigenen Kategorien, sechs Designs (Standard: Rezeptheft), Kochmodus und KI-Erkennung der Zutaten. Jeder Account sieht nur seine eigenen Rezepte.

## Aufbau
- `index.html` – die komplette App (statisch, kein Build nötig), gehostet auf Vercel
- `config.js` – Supabase-URL und öffentlicher Schlüssel
- `supabase/migrations/` – Tabellen `recipes` und `settings` mit Row Level Security, Storage-Bucket `media`
- `supabase/functions/`
  - `signup` – Registrierung mit Einladungscode (Secret `INVITE_CODE`), ohne Bestätigungs-Mail
  - `link-info` – holt Beschreibung + Vorschaubild (TikTok/YouTube oEmbed) und Rezepte aus Websites (JSON-LD)
  - `delete-account` – löscht das Konto samt Dateien, Rezepten und Login (Knopf „Konto löschen“ im Menü)
  - `extract` – KI-Erkennung: Google Gemini im kostenlosen Tarif (Secret `GEMINI_API_KEY`, optional `GEMINI_MODEL`) liest Beschreibung, Bilder, Website-Text, YouTube-Videos und hochgeladene Videos inkl. Ton; alternativ Claude (`ANTHROPIC_API_KEY`)
- `manifest.webmanifest` + `sw.js` – installierbar als App; auf Android erscheint das Kochbuch im Teilen-Menü

## Secrets in Supabase (Edge Functions → Secrets)
- `INVITE_CODE` (optional) – nur setzen, wenn die Registrierung einen Code verlangen soll; dann in `config.js` `invite: true`
- `GEMINI_API_KEY` – kostenloser Schlüssel von aistudio.google.com für die KI-Erkennung (ohne Schlüssel funktioniert alles außer „Rezept erkennen“)

## Icons

Die Symbole in `icons/` stammen aus [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) von Microsoft (3D-Variante, MIT-Lizenz).

## Öffentlicher Betrieb
- `impressum.html`: Betreiber Efe Öztürk; Anschrift und E-Mail (gelb markiert) eintragen, Entwurfs-Kasten löschen. Eine Datenschutzerklärung gibt es bewusst (noch) nicht. Kein Ersatz für Rechtsberatung.
- `supabase/migrations/002_oeffentlich.sql` ausführen (Tageslimits für KI-Funktionen: Rezept erkennen 40/Tag, Übersetzen 60, Portionen 60, Einordnen 150, Link lesen 150, jeweils pro Konto; zusätzlich Gesamtgrenze pro Tag). Ohne die Migration laufen die Funktionen weiter, aber ohne Limit.
- Edge Functions neu deployen: `delete-account` (neu), `extract`, `link-info`, `translate`, `scale-steps`, `process`.
- Schriften (`fonts/`, SIL OFL) und `vendor/supabase.js` liegen lokal – es wird nichts von Google oder jsDelivr geladen.
