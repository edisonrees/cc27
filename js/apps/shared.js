/** Shared helpers for Golden Gate OS apps */

export function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode / quota */
  }
}

export function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Ask the desktop shell to open an app (optionally with payload). */
export function openDesktopApp(appId, detail = {}) {
  window.dispatchEvent(new CustomEvent("gg:open-app", { detail: { appId, ...detail } }));
}

export function showDesktopToast(message) {
  window.dispatchEvent(new CustomEvent("gg:toast", { detail: { message } }));
}

export function fitCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.floor(rect.width * dpr));
  const h = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

export function ensureStyle(id, cssText) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("style");
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = cssText;
}

export function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

/*
 * Third-party endpoints the apps read from send no CORS headers, so the
 * browser discards perfectly good responses. server.py fetches those hosts
 * for us and serves them same-origin; anything not on its allow-list is
 * refused, so this is never an open relay.
 */
const PROXY_HOSTS = new Set([
  "query1.finance.yahoo.com",
  "query2.finance.yahoo.com",
  "stooq.com",
  "itunes.apple.com",
  "www.soundhelix.com",
  "commondatastorage.googleapis.com",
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
]);

/** Route a URL through the local proxy when its host needs one. */
export function proxied(url) {
  try {
    const parsed = new URL(url, location.href);
    if (parsed.origin === location.origin) return url;
    if (!PROXY_HOSTS.has(parsed.hostname)) return url;
    return `/api/fetch?url=${encodeURIComponent(parsed.href)}`;
  } catch {
    return url;
  }
}

export async function fetchJSON(url, opts = {}) {
  const res = await fetch(proxied(url), opts);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}
