#!/usr/bin/env python3
"""NeuraVox: tiny local server.  Standard library only, no installs.

    python3 backend/server.py    (Windows: python backend\\server.py, or double-click start.bat)

Then open http://localhost:8000 . Using localhost (not double-clicking index.html)
lets the browser allow the microphone.

Optional: use the real Wispr Flow API for transcription.
    set WISPR_API_KEY=your_key      (Windows)
    export WISPR_API_KEY=your_key   (Mac/Linux)
If no key is set, the app uses the browser's own speech recognition (Chrome) and
the type/dictate box, which works with the Wispr Flow desktop or phone app.
"""
import http.server, json, os, socketserver, sys, threading, urllib.error, urllib.request, webbrowser

PORT = int(os.environ.get("PORT", "8000"))
KEY = os.environ.get("WISPR_API_KEY", "").strip()
URL = "https://platform-api.wisprflow.ai/api/v1/dash/api"
HERE = os.path.dirname(os.path.abspath(__file__))
# optional: read WISPR_API_KEY from ../.env (never commit that file)
try:
    for line in open(os.path.join(HERE, "..", ".env")):
        k, _, v = line.strip().partition("=")
        if k == "WISPR_API_KEY" and v and not KEY:
            KEY = v.strip().strip('"').strip("'")
except OSError:
    pass
os.chdir(os.path.join(HERE, "..", "frontend"))


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, obj, code=200):
        data = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path.split("?")[0] == "/api/health":
            imgs = []
            try:
                imgs = [f[:-4] for f in os.listdir("assets/img") if f.lower().endswith(".jpg")]
            except Exception:
                pass
            return self._json({"ok": True, "wispr": bool(KEY), "images": imgs})
        return super().do_GET()

    def do_POST(self):
        if self.path != "/api/transcribe":
            return self._json({"error": "not found"}, 404)
        if not KEY:
            return self._json({"error": "WISPR_API_KEY is not set"}, 400)
        try:
            n = int(self.headers.get("Content-Length", "0"))
            body = json.loads(self.rfile.read(n) or b"{}")
        except Exception:
            return self._json({"error": "bad request"}, 400)
        payload = {"audio": body.get("audio", ""), "language": body.get("language") or ["en"]}
        req = urllib.request.Request(
            URL, data=json.dumps(payload).encode(),
            headers={"Authorization": "Bearer " + KEY, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return self._json(json.loads(r.read()))
        except urllib.error.HTTPError as e:
            return self._json({"error": e.read().decode(errors="ignore")[:300]}, e.code)
        except Exception as e:
            return self._json({"error": str(e)}, 502)


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    srv = None
    for port in range(PORT, PORT + 20):
        try:
            srv = Server(("0.0.0.0", port), Handler)
            break
        except OSError:
            print("Port %d is busy (maybe an old copy is still running). Trying the next one..." % port)
    if srv is None:
        print("No free port found. Close old windows and try again.")
        sys.exit(1)
    url = "http://localhost:%d" % port
    print()
    print("=== NeuraVox is running. Open this exact address:", url, "===")
    print("Wispr Flow API:", "ON" if KEY else "off (browser speech + dictation box)")
    print("Press Ctrl+C to stop.")
    if os.environ.get("DOCKER") != "1":
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
