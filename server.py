"""Static server for Golden Gate OS.

Serves the desktop, relays the Terminal's Bash runner, and proxies third-party
endpoints the apps read from. The /api/fetch proxy exists because Yahoo
Finance, the iTunes Search API and the sample audio hosts send no
Access-Control-Allow-Origin header, so the browser refuses the response even
though the request succeeds. Safari additionally uses /api/browse as an
internal page relay.

Runs locally on 127.0.0.1:8080 and on a platform such as Railway via $PORT.
"""

import base64
import json
import os
import re
import shutil
import socket
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import ip_address
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, quote, urljoin, urlparse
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
MAX_BROWSE_HTML_BYTES = 4 * 1024 * 1024
HOP_BY_HOP_HEADERS = {
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailer",
    "transfer-encoding",
    "upgrade",
}
BLOCKED_BROWSE_HOSTNAMES = {
    "localhost",
    "127.0.0.1",
    "::1",
    "0.0.0.0",
    "host.docker.internal",
    "metadata.google.internal",
}
BLOCKED_BROWSE_SUFFIXES = (".local", ".internal")


def _is_private_or_blocked_host(hostname):
    if not hostname:
        return True
    host = hostname.strip(".").lower()
    if host in BLOCKED_BROWSE_HOSTNAMES or host.endswith(BLOCKED_BROWSE_SUFFIXES):
        return True
    try:
        ip = ip_address(host)
        return ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast or ip.is_unspecified
    except ValueError:
        return False


def _browse_url(url):
    return f"/api/browse?url={quote(url, safe='')}"


def _absolutize_url(value, base):
    return urljoin(base, value)


def _rewrite_browser_html(html, target):
    relay_script = f"""
<script>
(() => {{
  const BASE_URL = {json.dumps(target)};
  const RELAY_PREFIX = "/api/browse?url=";
  const DIRECT = /^(data:|blob:|javascript:|mailto:|tel:|#)/i;
  function toRelay(raw) {{
    if (!raw) return raw;
    const value = String(raw).trim();
    if (value.startsWith(RELAY_PREFIX)) return value;
    if (!value || DIRECT.test(value)) return value;
    let resolved;
    try {{
      resolved = new URL(value, BASE_URL).href;
    }} catch {{
      return value;
    }}
    if (!/^https?:/i.test(resolved)) return value;
    if (resolved.startsWith(location.origin + RELAY_PREFIX)) return resolved.slice(location.origin.length);
    return RELAY_PREFIX + encodeURIComponent(resolved);
  }}

  function rewriteAttr(el, attr) {{
    const raw = el.getAttribute(attr);
    if (!raw) return;
    const relayed = toRelay(raw);
    if (relayed && relayed !== raw) el.setAttribute(attr, relayed);
  }}

  function rewriteNode(el) {{
    if (!(el instanceof Element)) return;
    ["src", "href", "action", "poster"].forEach((attr) => rewriteAttr(el, attr));
    if (el.hasAttribute("srcset")) {{
      const next = el
        .getAttribute("srcset")
        .split(",")
        .map((part) => {{
          const p = part.trim();
          if (!p) return p;
          const pieces = p.split(/\\s+/);
          pieces[0] = toRelay(pieces[0]);
          return pieces.join(" ");
        }})
        .join(", ");
      el.setAttribute("srcset", next);
    }}
  }}

  function rewriteTree(root) {{
    if (!root) return;
    if (root instanceof Element) rewriteNode(root);
    root.querySelectorAll?.("*").forEach(rewriteNode);
  }}

  const oldFetch = window.fetch;
  window.fetch = function(input, init) {{
    if (typeof input === "string") return oldFetch.call(this, toRelay(input), init);
    if (input instanceof Request) return oldFetch.call(this, new Request(toRelay(input.url), input), init);
    if (input && typeof input.url === "string") return oldFetch.call(this, toRelay(input.url), init);
    return oldFetch.call(this, input, init);
  }};

  const oldOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {{
    return oldOpen.call(this, method, toRelay(url), ...rest);
  }};

  document.addEventListener("click", (event) => {{
    const link = event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    const relayed = toRelay(href);
    if (!relayed || relayed === href) return;
    event.preventDefault();
    if (link.target === "_blank") window.open(relayed, "_blank", "noopener");
    else window.location.href = relayed;
  }});

  document.addEventListener("submit", (event) => {{
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const action = form.getAttribute("action") || BASE_URL;
    const relayed = toRelay(action);
    if (relayed) form.setAttribute("action", relayed);
  }});

  rewriteTree(document.documentElement);
  const mo = new MutationObserver((entries) => {{
    for (const entry of entries) {{
      if (entry.type === "attributes") rewriteNode(entry.target);
      for (const node of entry.addedNodes) rewriteTree(node);
    }}
  }});
  mo.observe(document.documentElement, {{
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["src", "href", "action", "poster", "srcset"],
  }});
}})();
</script>
"""
    def relay_attr(match):
        attr = match.group(1)
        quote_char = match.group(2)
        raw = match.group(3).strip()
        if not raw:
            return match.group(0)
        if raw.startswith("/api/browse?url="):
            return match.group(0)
        if re.match(r"^(data:|blob:|javascript:|mailto:|tel:|#)", raw, re.IGNORECASE):
            return match.group(0)
        try:
            resolved = urljoin(target, raw)
        except ValueError:
            return match.group(0)
        if not resolved.lower().startswith(("http://", "https://")):
            return match.group(0)
        return f'{attr}={quote_char}{_browse_url(resolved)}{quote_char}'

    html = re.sub(r"""(href|src|action|poster)\s*=\s*(["'])(.*?)\2""", relay_attr, html, flags=re.IGNORECASE | re.DOTALL)

    def relay_srcset(match):
        quote_char = match.group(1)
        raw = match.group(2)
        parts = [segment.strip() for segment in raw.split(",")]
        rewritten = []
        for part in parts:
            if not part:
                continue
            bits = re.split(r"\s+", part, maxsplit=1)
            url_part = bits[0]
            descriptor = bits[1] if len(bits) > 1 else ""
            if re.match(r"^(data:|blob:|javascript:|mailto:|tel:|#)", url_part, re.IGNORECASE):
                next_url = url_part
            else:
                resolved = urljoin(target, url_part)
                next_url = _browse_url(resolved) if resolved.lower().startswith(("http://", "https://")) else url_part
            rewritten.append(f"{next_url} {descriptor}".strip())
        return f'srcset={quote_char}{", ".join(rewritten)}{quote_char}'

    html = re.sub(r"""srcset\s*=\s*(["'])(.*?)\1""", relay_srcset, html, flags=re.IGNORECASE | re.DOTALL)

    lower = html.lower()
    head_open = lower.find("<head")
    if head_open >= 0:
        head_end = html.find(">", head_open)
        if head_end >= 0:
            return f"{html[:head_end + 1]}{relay_script}{html[head_end + 1:]}"
    return f"<head>{relay_script}</head>{html}"


def _charset_from_content_type(content_type):
    if not content_type:
        return "utf-8"
    for part in content_type.split(";")[1:]:
        name, sep, value = part.strip().partition("=")
        if sep and name.lower() == "charset":
            charset = value.strip().strip("'\"")
            if charset:
                return charset
    return "utf-8"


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
        if self.path.startswith("/api/browse"):
            self._browse()
            return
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

    def _browse(self):
        target = (parse_qs(urlparse(self.path).query).get("url") or [""])[0]
        parsed = urlparse(target)
        if parsed.scheme not in ("http", "https") or not parsed.hostname:
            self._json(400, {"error": "A valid http(s) target URL is required"})
            return
        if _is_private_or_blocked_host(parsed.hostname):
            self._json(403, {"error": f"Blocked host: {parsed.hostname}"})
            return

        upstream_headers = {
            "User-Agent": self.headers.get("User-Agent", BROWSER_UA),
            "Accept": self.headers.get("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"),
            "Accept-Language": self.headers.get("Accept-Language", "en-US,en;q=0.7"),
            # Ask for identity so HTML can be rewritten without a decompression pass.
            "Accept-Encoding": "identity",
        }
        if self.headers.get("Range"):
            upstream_headers["Range"] = self.headers["Range"]

        upstream_request = Request(target, headers=upstream_headers)
        try:
            with urlopen(upstream_request, timeout=25) as upstream:
                status = upstream.status
                content_type = upstream.headers.get("Content-Type", "")
                is_html = "text/html" in content_type.lower()

                if is_html:
                    raw = upstream.read(MAX_BROWSE_HTML_BYTES + 1)
                    if len(raw) > MAX_BROWSE_HTML_BYTES:
                        self._json(502, {"error": "Upstream HTML response is too large"})
                        return
                    charset = _charset_from_content_type(content_type)
                    try:
                        decoded = raw.decode(charset, "replace")
                    except LookupError:
                        decoded = raw.decode("utf-8", "replace")
                    rewritten = _rewrite_browser_html(decoded, target).encode("utf-8")
                    self.send_response(status)
                    for name, value in upstream.headers.items():
                        lname = name.lower()
                        if lname in HOP_BY_HOP_HEADERS:
                            continue
                        if lname in {
                            "content-length",
                            "content-encoding",
                            "x-frame-options",
                            "frame-options",
                            "content-security-policy",
                            "content-security-policy-report-only",
                        }:
                            continue
                        if lname == "location":
                            value = _browse_url(_absolutize_url(value, target))
                        self.send_header(name, value)
                    self.send_header("X-Frame-Options", "SAMEORIGIN")
                    self.send_header("Referrer-Policy", "no-referrer")
                    self.send_header("Cache-Control", "no-store")
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(rewritten)))
                    super(SimpleHTTPRequestHandler, self).end_headers()
                    self.wfile.write(rewritten)
                    return

                self.send_response(status)
                for name, value in upstream.headers.items():
                    lname = name.lower()
                    if lname in HOP_BY_HOP_HEADERS:
                        continue
                    if lname in {
                        "x-frame-options",
                        "frame-options",
                        "content-security-policy",
                        "content-security-policy-report-only",
                    }:
                        continue
                    if lname == "location":
                        value = _browse_url(_absolutize_url(value, target))
                    self.send_header(name, value)
                self.send_header("X-Frame-Options", "SAMEORIGIN")
                self.send_header("Referrer-Policy", "no-referrer")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Access-Control-Allow-Origin", "*")
                super(SimpleHTTPRequestHandler, self).end_headers()
                shutil.copyfileobj(upstream, self.wfile)
        except HTTPError as error:
            self._json(error.code, {"error": f"Upstream {error.code} for {target}"})
        except (URLError, TimeoutError, OSError, socket.timeout) as error:
            self._json(502, {"error": f"Upstream unavailable: {error}"})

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
