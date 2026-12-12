# Holt Beschreibung (Caption), Titel und Vorschaubild öffentlicher Reels/Posts mit yt-dlp.
# GET /?url=https://www.instagram.com/reel/...  ->  {"caption": "...", "title": "...", "thumb": "..."}
import json, os, subprocess
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

ALLOWED = ("instagram.com", "instagr.am", "tiktok.com", "facebook.com", "fb.watch", "pinterest.", "pin.it")

class H(BaseHTTPRequestHandler):
    def send(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        q = parse_qs(urlparse(self.path).query)
        url = (q.get("url") or [""])[0]
        if not url:
            return self.send(200, {"ok": True})
        host = urlparse(url).hostname or ""
        if not url.startswith("https://") or not any(a in host for a in ALLOWED):
            return self.send(400, {"error": "bad url"})
        try:
            p = subprocess.run(["yt-dlp", "--dump-json", "--skip-download", "--no-warnings", "--no-playlist", url],
                               capture_output=True, text=True, timeout=45)
            if p.returncode != 0:
                return self.send(502, {"error": p.stderr.strip()[-300:]})
            d = json.loads(p.stdout.splitlines()[0])
            self.send(200, {"caption": d.get("description") or "", "title": d.get("title") or "",
                            "thumb": d.get("thumbnail") or "", "author": d.get("uploader") or ""})
        except Exception as e:
            self.send(502, {"error": str(e)[:300]})

    def log_message(self, *a):
        pass

ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("PORT", "10000"))), H).serve_forever()
