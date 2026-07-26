"""Static server for Golden Gate OS.

Serves the desktop, relays the Terminal's Bash runner, and proxies the handful
of third-party endpoints the apps read from. The proxy exists because Yahoo
Finance, the iTunes Search API and the sample audio hosts send no
Access-Control-Allow-Origin header, so the browser refuses the response even
though the request succeeds.

Runs locally on 127.0.0.1:8080 and on a platform such as Railway via $PORT.
"""

import base64
import json
import os
import shutil
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlparse
from urllib.request import Request, urlopen

PORT = int(os.environ.get("PORT", "8080"))
HOST = os.environ.get("HOST", "0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")

RUNNER_URL = "https://us-central1-coddy-15505.cloudfunctions.net/run_code"
LOCAL_ORIGINS = {
    "http://127.0.0.1:8080",
    "http://localhost:8080",
    f"http://127.0.0.1:{PORT}",
    f"http://localhost:{PORT}",
}

# Only these hosts may be fetched through /api/fetch. Anything else is refused,
# so the endpoint can never be used as an open relay.
PROXY_HOSTS = {
    "query1.finance.yahoo.com",
    "query2.finance.yahoo.com",
    "stooq.com",
    "itunes.apple.com",
    "www.soundhelix.com",
    "commondatastorage.googleapis.com",
    "api.open-meteo.com",
    "geocoding-api.open-meteo.com",
    "nominatim.openstreetmap.org",
    "router.project-osrm.org",
    "upload.wikimedia.org",
    "images.unsplash.com",
    "picsum.photos",
    "fastly.picsum.photos",
    "is1-ssl.mzstatic.com",
    "is2-ssl.mzstatic.com",
    "is3-ssl.mzstatic.com",
    "is4-ssl.mzstatic.com",
    "is5-ssl.mzstatic.com",
}

BROWSER_UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 "
    "(KHTML, like Gecko) Version/17.4 Safari/605.1.15"
)

MAX_COMMAND_BYTES = 16384


class AppHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    # ----------------------------------------------------------------- static

    def end_headers(self):
        origin = self.headers.get("Origin")
        if origin in LOCAL_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        # ES modules cache aggressively; one stale module in the graph fails the
        # whole boot with a confusing "does not provide an export" error.
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def log_message(self, fmt, *args):  # quieter console
        if "/api/" in str(args[0] if args else ""):
            super().log_message(fmt, *args)

    # ------------------------------------------------------------------ verbs

    def do_GET(self):
        if self.path.startswith("/api/fetch"):
            self._proxy()
            return
        if self.path in ("/healthz", "/api/health"):
            self._json(200, {"ok": True})
            return
        super().do_GET()

    def do_OPTIONS(self):
        if self.headers.get("Origin") not in LOCAL_ORIGINS:
            self.send_error(403)
            return
        self.send_response(204)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Range")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self):
        if self.path != "/api/run-bash":
            self.send_error(404)
            return
        if self.headers.get("Origin") not in LOCAL_ORIGINS:
            self._json(403, {"error": "Remote Bash is available only from this computer's localhost origin."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 2 <= length <= 32768:
                raise ValueError("Invalid request size")
            request_body = json.loads(self.rfile.read(length))
            token = str(request_body.get("token", "")).strip()
            command = str(request_body.get("command", ""))
            if not token or len(token) > 8192 or not command or len(command) > MAX_COMMAND_BYTES:
                raise ValueError("A session token and a Bash command are required")
        except (ValueError, json.JSONDecodeError) as error:
            self._json(400, {"error": str(error)})
            return

        payload = {
            "language": "terminal",
            "files": [{
                "main": True,
                "path": "script.sh",
                "payload": [base64.b64encode(command.encode("utf-8")).decode("ascii")],
            }],
        }
        runner_request = Request(
            RUNNER_URL,
            data=json.dumps(payload).encode("utf-8"),
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Accept": "application/json",
                "User-Agent": "Mozilla/5.0 (Golden Gate OS local terminal)",
                "Origin": "https://coddy.tech",
                "Referer": "https://coddy.tech/",
                "x-firebase-appcheck": token,
            },
        )
        try:
            with urlopen(runner_request, timeout=30) as response:
                raw = response.read().decode("utf-8")
                self._json(response.status, json.loads(raw))
        except HTTPError as error:
            self._json(error.code, {"error": error.read().decode("utf-8", "replace")})
        except (URLError, TimeoutError) as error:
            self._json(502, {"error": f"Remote runner unavailable: {error}"})

    # ------------------------------------------------------------------ proxy

    def _proxy(self):
        target = (parse_qs(urlparse(self.path).query).get("url") or [""])[0]
        parsed = urlparse(target)
        if parsed.scheme not in ("http", "https") or parsed.hostname not in PROXY_HOSTS:
            self._json(403, {"error": f"Host not allowed: {parsed.hostname or target}"})
            return

        headers = {"User-Agent": BROWSER_UA, "Accept": "*/*"}
        # Pass the range through so audio and video can still seek.
        if self.headers.get("Range"):
            headers["Range"] = self.headers["Range"]

        try:
            with urlopen(Request(target, headers=headers), timeout=25) as upstream:
                self.send_response(upstream.status)
                for name in ("Content-Type", "Content-Length", "Content-Range", "Accept-Ranges", "Last-Modified"):
                    value = upstream.headers.get(name)
                    if value:
                        self.send_header(name, value)
                if not upstream.headers.get("Accept-Ranges"):
                    self.send_header("Accept-Ranges", "bytes")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Cache-Control", "public, max-age=300")
                super(SimpleHTTPRequestHandler, self).end_headers()
                shutil.copyfileobj(upstream, self.wfile)
        except HTTPError as error:
            self._json(error.code, {"error": f"Upstream {error.code} for {target}"})
        except (URLError, TimeoutError, OSError) as error:
            self._json(502, {"error": f"Upstream unavailable: {error}"})

    # ------------------------------------------------------------------ utils

    def _json(self, status, payload):
        encoded = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(encoded)


class GoldenGateServer(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128
    allow_reuse_address = True


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    print(f"Golden Gate OS is available at http://{HOST}:{PORT}")
    GoldenGateServer((HOST, PORT), AppHandler).serve_forever()
