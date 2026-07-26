import { esc, loadJSON, saveJSON, uid, showDesktopToast, fetchJSON, ensureStyle } from "./shared.js";

const STORE_KEY = "gg-maps-v3";
const LEAFLET_CSS_ID = "gg-leaflet-css";
const LEAFLET_SCRIPT_ID = "gg-leaflet-script";
const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_JS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
const GG = { name: "Golden Gate Bridge", lat: 37.8199, lon: -122.4783 };

const DEMO_STOPS = [
  { id: "stop-carousel", name: "Golden Gate Park Carousel", address: "Golden Gate Park, San Francisco, CA", lat: 37.7694, lon: -122.4663, tint: "#ff375f", glyph: "🎠" },
  { id: "stop-ocean", name: "Ocean Beach", address: "Ocean Beach, San Francisco, CA", lat: 37.7594, lon: -122.5107, tint: "#64d2ff", glyph: "⛱" },
  { id: "stop-lands", name: "Lands End", address: "Lands End, San Francisco, CA", lat: 37.7879, lon: -122.5058, tint: "#30d158", glyph: "🌳" },
  { id: "stop-eagle", name: "Eagle's Point", address: "Eagle's Point, San Francisco, CA", lat: 37.7886, lon: -122.4935, tint: "#248a3d", glyph: "🔭" },
  { id: "stop-gg", name: "Golden Gate Bridge", address: "Golden Gate Bridge, San Francisco, CA", lat: 37.8199, lon: -122.4783, tint: "#5e5ce6", glyph: "★" },
  { id: "stop-expo", name: "Exploratorium", address: "Pier 15, San Francisco, CA", lat: 37.8014, lon: -122.3975, tint: "#bf5af2", glyph: "🏛" },
];

const MODE_PROFILES = {
  drive: "driving",
  walk: "foot",
  transit: "driving",
  bike: "bike",
};

const STYLE = `
.window[data-app-id="maps"]{--window-radius:14px;border-radius:14px}
.window[data-app-id="maps"] .window-toolbar{
  position:absolute;top:0;left:0;right:0;height:40px;z-index:20;
  padding:0 0 0 14px;background:transparent!important;
  backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
  border:none!important;box-shadow:none!important;pointer-events:none;
}
.window[data-app-id="maps"] .traffic-lights{pointer-events:auto;padding-right:0}
.window[data-app-id="maps"] .window-title,
.window[data-app-id="maps"] .toolbar-slot{display:none!important}
.window[data-app-id="maps"] .window-body{background:transparent;border-radius:0 0 13px 13px;position:relative}
/* 5px outer grab rim — drag window without grabbing the map */
.window[data-app-id="maps"] .gg-maps-grab{
  position:absolute;z-index:40;pointer-events:auto;background:transparent;
}
.window[data-app-id="maps"] .gg-maps-grab.t{top:0;left:0;right:0;height:5px;cursor:grab}
.window[data-app-id="maps"] .gg-maps-grab.b{bottom:0;left:0;right:0;height:5px;cursor:grab}
.window[data-app-id="maps"] .gg-maps-grab.l{top:0;bottom:0;left:0;width:5px;cursor:grab}
.window[data-app-id="maps"] .gg-maps-grab.r{top:0;bottom:0;right:0;width:5px;cursor:grab}
.window[data-app-id="maps"] .gg-maps-grab:active{cursor:grabbing}

.gg-maps-app{
  --maps-blue:#0088ff;--maps-ink:#1d1d1f;--maps-muted:rgba(60,60,67,.55);
  --maps-glass:rgba(236,248,252,.78);--maps-shadow:0 10px 40px rgba(0,0,0,.14),0 1px 3px rgba(0,0,0,.06);
  width:100%;height:100%;min-height:0;position:relative;overflow:hidden;
  color:var(--maps-ink);background:#dfe8f0;font-size:12px;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif;
}
.gg-maps-app *{box-sizing:border-box}
.gg-maps-app button,.gg-maps-app input{font:inherit;color:inherit}
.gg-maps-canvas{position:absolute;inset:0;z-index:0}
.gg-maps-canvas .leaflet-container{width:100%;height:100%;background:#dfe6ee;font:inherit}
.gg-maps-canvas .leaflet-control-attribution{
  background:rgba(255,255,255,.72)!important;border-radius:6px 0 0 0;margin:0!important;
  font-size:9px!important;color:rgba(60,60,67,.55)!important;backdrop-filter:blur(8px);
}

.gg-maps-side-toggle{
  position:absolute;z-index:30;top:10px;left:78px;width:28px;height:28px;padding:0;
  border:0;border-radius:8px;display:grid;place-items:center;cursor:pointer;
  background:rgba(255,255,255,.82);color:rgba(28,28,30,.78);
  box-shadow:0 1px 4px rgba(0,0,0,.12);backdrop-filter:blur(16px) saturate(160%);
  -webkit-backdrop-filter:blur(16px) saturate(160%);
}
.gg-maps-side-toggle:hover{background:#fff}
.gg-maps-side-toggle svg{width:14px;height:14px;display:block}

.gg-maps-side{
  position:absolute;z-index:25;top:46px;left:12px;bottom:14px;width:268px;
  display:flex;flex-direction:column;min-height:0;border-radius:22px;overflow:hidden;
  background:var(--maps-glass);border:0.5px solid rgba(255,255,255,.65);
  box-shadow:var(--maps-shadow);
  backdrop-filter:blur(36px) saturate(180%);-webkit-backdrop-filter:blur(36px) saturate(180%);
  transition:opacity .18s ease,transform .18s ease;
}
.gg-maps-side.hidden{opacity:0;pointer-events:none;transform:translateX(-12px)}
.gg-maps-side-head{
  padding:16px 14px 8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex:0 0 auto;
}
.gg-maps-side-head h2{
  margin:0;font-size:22px;font-weight:700;letter-spacing:-.03em;color:var(--maps-ink);
}
.gg-maps-close{
  width:24px;height:24px;border-radius:50%;border:0;padding:0;cursor:pointer;
  display:grid;place-items:center;background:rgba(0,0,0,.08);color:rgba(60,60,67,.72);font-size:13px;line-height:1;
}
.gg-maps-close:hover{background:rgba(0,0,0,.12)}

.gg-maps-modes{
  margin:0 14px 10px;padding:3px;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;
  border-radius:11px;background:rgba(0,0,0,.06);flex:0 0 auto;
}
.gg-maps-modes button{
  height:32px;border:0;border-radius:9px;background:transparent;cursor:pointer;
  display:grid;place-items:center;color:rgba(28,28,30,.72);transition:background .12s ease,color .12s ease;
}
.gg-maps-modes button:hover{background:rgba(255,255,255,.45)}
.gg-maps-modes button.active{background:#3a3a3c;color:#fff;box-shadow:0 1px 2px rgba(0,0,0,.18)}
.gg-maps-modes button svg{width:18px;height:18px;display:block}

.gg-maps-search{display:flex;gap:6px;padding:0 14px 10px;flex:0 0 auto}
.gg-maps-search input{
  flex:1;min-width:0;font-size:13px;height:34px;border-radius:10px;padding:0 12px 0 32px;border:0;
  background:rgba(255,255,255,.72);box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.08);color:var(--maps-ink);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='13' height='13' fill='none' stroke='%238e8e93' stroke-width='1.7'%3E%3Ccircle cx='5.5' cy='5.5' r='3.6'/%3E%3Cpath d='M8.4 8.4L11 11'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:11px 50%;outline:none;
}
.gg-maps-search input:focus{box-shadow:inset 0 0 0 1.5px rgba(0,136,255,.45)}
.gg-maps-search .gg-btn{
  height:34px;padding:0 12px;border-radius:10px;font-size:12px;font-weight:600;
  background:var(--maps-blue);color:#fff;border:0;cursor:pointer;
}

.gg-maps-body{flex:1;min-height:0;overflow:auto;padding:0 10px 8px;display:flex;flex-direction:column;gap:2px}
.gg-maps-body::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}
.gg-maps-body::-webkit-scrollbar-thumb{display:none!important}

.gg-maps-sec{font-size:11px;font-weight:650;color:rgba(60,60,67,.48);padding:8px 6px 4px;letter-spacing:.01em}
.gg-maps-row{
  width:100%;text-align:left;padding:8px 8px;border-radius:12px;background:transparent;border:0;
  display:flex;align-items:center;gap:10px;cursor:pointer;transition:background .12s ease;
}
.gg-maps-row:hover,.gg-maps-row.active{background:rgba(255,255,255,.55)}
.gg-maps-row .ico{
  width:28px;height:28px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;
  background:var(--maps-blue);color:#fff;font-size:12px;
}
.gg-maps-row .ico.work{background:#ac8e68}
.gg-maps-row .ico.recent{background:rgba(0,0,0,.08);color:rgba(28,28,30,.55)}
.gg-maps-row .txt{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}
.gg-maps-row strong{font-size:13px;font-weight:600;color:var(--maps-ink);letter-spacing:-.01em}
.gg-maps-row .sub{font-size:11px;color:var(--maps-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.gg-maps-stops{display:flex;flex-direction:column;position:relative;padding:2px 4px 4px 2px}
.gg-maps-stops::before{
  content:"";position:absolute;left:21px;top:22px;bottom:54px;width:0;
  border-left:1.5px dashed rgba(60,60,67,.28);pointer-events:none;
}
.gg-maps-stop{
  display:flex;align-items:center;gap:10px;padding:7px 4px;border-radius:10px;border:0;background:transparent;
  width:100%;text-align:left;cursor:grab;position:relative;z-index:1;
}
.gg-maps-stop:hover{background:rgba(255,255,255,.4)}
.gg-maps-stop .pin{
  width:26px;height:26px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;
  color:#fff;font-size:12px;box-shadow:0 1px 3px rgba(0,0,0,.18);border:2px solid rgba(255,255,255,.9);
}
.gg-maps-stop .name{flex:1;min-width:0;font-size:13px;font-weight:560;letter-spacing:-.01em;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-maps-stop .grab{color:rgba(60,60,67,.35);font-size:14px;letter-spacing:-1px;flex:0 0 auto;line-height:1}
.gg-maps-add-stop{
  display:flex;align-items:center;gap:10px;padding:8px 4px;border:0;background:transparent;
  color:var(--maps-blue);font-size:13px;font-weight:600;cursor:pointer;width:100%;text-align:left;border-radius:10px;
}
.gg-maps-add-stop:hover{background:rgba(0,136,255,.08)}
.gg-maps-add-stop .plus{
  width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:16px;font-weight:500;
  background:rgba(0,136,255,.12);color:var(--maps-blue);
}

.gg-maps-filters{display:flex;gap:8px;padding:4px 14px 10px;flex:0 0 auto}
.gg-maps-filters button{
  height:28px;padding:0 11px;border-radius:999px;border:0;cursor:pointer;
  background:rgba(255,255,255,.62);color:rgba(28,28,30,.72);font-size:12px;font-weight:560;
  box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.06);
}
.gg-maps-filters button:hover{background:rgba(255,255,255,.9)}

.gg-maps-route-card{
  margin:0 12px 12px;padding:14px 14px 12px;border-radius:16px;flex:0 0 auto;
  background:var(--maps-blue);color:#fff;position:relative;
  box-shadow:0 8px 24px rgba(0,136,255,.28);
}
.gg-maps-route-card .eta{font-size:28px;font-weight:700;letter-spacing:-.04em;line-height:1.05}
.gg-maps-route-card .meta{margin-top:3px;font-size:12px;font-weight:500;opacity:.92}
.gg-maps-route-card .stops-meta{margin-top:1px;font-size:12px;opacity:.88}
.gg-maps-route-card .alerts{margin-top:10px;display:flex;flex-direction:column;gap:6px}
.gg-maps-route-card .alert{display:flex;align-items:flex-start;gap:8px;font-size:11px;line-height:1.25;opacity:.95}
.gg-maps-route-card .badge{
  width:16px;height:16px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;
  font-size:10px;font-weight:700;margin-top:1px;
}
.gg-maps-route-card .badge.toll{background:#30d158;color:#fff}
.gg-maps-route-card .badge.warn{background:#ff9f0a;color:#fff}
.gg-maps-route-card .info{
  position:absolute;right:12px;top:14px;width:18px;height:18px;border-radius:50%;
  border:1.5px solid rgba(255,255,255,.75);display:grid;place-items:center;
  font-size:11px;font-weight:700;opacity:.9;background:transparent;color:#fff;cursor:pointer;padding:0;
}

.gg-maps-card{
  padding:12px;border-radius:14px;background:rgba(255,255,255,.72);
  border:0.5px solid rgba(0,0,0,.06);box-shadow:0 1px 3px rgba(0,0,0,.05);margin:4px 2px;
}
.gg-maps-card h3{margin:0 0 2px;font-size:15px;font-weight:700;letter-spacing:-.02em}
.gg-maps-card p{margin:0;color:var(--maps-muted);font-size:11px}
.gg-maps-coords{margin-top:8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:rgba(60,60,67,.45)}
.gg-maps-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.gg-maps-actions .gg-btn{
  height:30px;padding:0 12px;border-radius:8px;font-size:12px;font-weight:600;
  background:rgba(0,0,0,.06);color:var(--maps-ink);border:0;cursor:pointer;
}
.gg-maps-actions .gg-btn.primary{background:var(--maps-blue);color:#fff}
.gg-maps-route-fields{display:flex;flex-direction:column;gap:6px}
.gg-maps-route-fields label{font-size:11px;color:rgba(60,60,67,.48)}
.gg-maps-route-fields .gg-input{
  height:30px;border-radius:8px;padding:0 10px;background:rgba(255,255,255,.7);
  border:0.5px solid rgba(0,0,0,.1);color:var(--maps-ink);font-size:12px;outline:none;
}
.gg-maps-empty{padding:18px 10px;text-align:center;color:rgba(60,60,67,.45);font-size:12px}
.gg-maps-muted{color:rgba(60,60,67,.45);font-size:11px;padding:6px 6px 2px}
.gg-maps-eta-inline{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(0,136,255,.1);font-size:12px}

.gg-maps-avatar{
  position:absolute;z-index:30;top:10px;right:12px;width:34px;height:34px;border-radius:50%;
  border:2px solid rgba(255,255,255,.95);overflow:hidden;padding:0;cursor:pointer;
  box-shadow:0 2px 8px rgba(0,0,0,.16);background:linear-gradient(145deg,#f5d0fe,#c4b5fd);
}
.gg-maps-avatar span{
  display:grid;place-items:center;width:100%;height:100%;font-size:15px;font-weight:700;color:#4c1d95;
}

.gg-maps-scale{
  position:absolute;z-index:20;top:14px;left:50%;transform:translateX(-50%);
  display:flex;flex-direction:column;align-items:stretch;gap:2px;pointer-events:none;
  color:rgba(28,28,30,.7);font-size:10px;font-weight:560;min-width:72px;
}
.gg-maps-scale .labels{display:flex;justify-content:space-between;gap:8px}
.gg-maps-scale .bar{height:0;border-bottom:2px solid rgba(28,28,30,.55);position:relative}
.gg-maps-scale .bar::before,.gg-maps-scale .bar::after{
  content:"";position:absolute;bottom:-1px;width:2px;height:6px;background:rgba(28,28,30,.55);
}
.gg-maps-scale .bar::before{left:0}
.gg-maps-scale .bar::after{right:0}

.gg-maps-controls{
  position:absolute;z-index:30;top:52px;right:12px;display:flex;flex-direction:column;align-items:center;gap:10px;
}
.gg-maps-ctrl{
  width:40px;border:0;cursor:pointer;display:grid;place-items:center;
  background:rgba(255,255,255,.9);color:var(--maps-ink);
  box-shadow:0 2px 10px rgba(0,0,0,.12);backdrop-filter:blur(18px) saturate(160%);
  -webkit-backdrop-filter:blur(18px) saturate(160%);
}
.gg-maps-ctrl.pill{height:44px;border-radius:999px}
.gg-maps-ctrl.round{width:40px;height:40px;border-radius:50%}
.gg-maps-ctrl:hover{background:#fff}
.gg-maps-ctrl svg{width:18px;height:18px;display:block}
.gg-maps-zoom{
  display:flex;flex-direction:column;border-radius:999px;overflow:hidden;
  background:rgba(255,255,255,.9);box-shadow:0 2px 10px rgba(0,0,0,.12);
  backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
}
.gg-maps-zoom button{
  width:40px;height:40px;border:0;background:transparent;cursor:pointer;color:var(--maps-ink);
  font-size:20px;font-weight:400;line-height:1;display:grid;place-items:center;
}
.gg-maps-zoom button + button{border-top:0.5px solid rgba(0,0,0,.1)}
.gg-maps-zoom button:hover{background:rgba(0,0,0,.04)}
.gg-maps-compass{
  width:40px;height:40px;border-radius:50%;border:0;cursor:pointer;padding:0;
  background:rgba(255,255,255,.92);box-shadow:0 2px 10px rgba(0,0,0,.12);
  display:grid;place-items:center;position:relative;
}
.gg-maps-compass .needle{width:18px;height:18px;transition:transform .25s ease}
.gg-maps-compass .n{
  position:absolute;top:4px;left:50%;transform:translateX(-50%);
  font-size:8px;font-weight:800;color:#1d1d1f;letter-spacing:0;
}

.gg-maps-layers{
  position:absolute;z-index:30;right:58px;top:52px;display:none;gap:4px;padding:5px;
  border-radius:12px;flex-wrap:wrap;justify-content:flex-end;max-width:220px;
  background:rgba(255,255,255,.92);border:0.5px solid rgba(0,0,0,.08);
  box-shadow:0 4px 16px rgba(0,0,0,.12);backdrop-filter:blur(18px);
}
.gg-maps-layers.open{display:flex}
.gg-maps-layers button{
  min-width:34px;height:28px;padding:0 8px;border-radius:7px;background:transparent;
  border:0;color:rgba(28,28,30,.72);font-size:11px;font-weight:560;cursor:pointer;
}
.gg-maps-layers button:hover{background:rgba(0,0,0,.05)}
.gg-maps-layers button.active{background:var(--maps-blue);color:#fff}

.gg-maps-weather{
  position:absolute;z-index:30;right:12px;bottom:14px;min-width:78px;
  padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.9);
  box-shadow:0 2px 10px rgba(0,0,0,.12);backdrop-filter:blur(16px);
  -webkit-backdrop-filter:blur(16px);pointer-events:none;
}
.gg-maps-weather .temp{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px;font-weight:700;letter-spacing:-.02em}
.gg-maps-weather .sun{width:16px;height:16px;display:grid;place-items:center}
.gg-maps-weather .aqi{margin-top:2px;display:flex;align-items:center;gap:6px;font-size:11px;color:rgba(60,60,67,.55);font-weight:560}
.gg-maps-weather .dot{width:7px;height:7px;border-radius:50%;background:#30d158}

.gg-maps-route-bubble{
  position:absolute;z-index:40;padding:6px 10px;border-radius:999px;
  background:var(--maps-blue);color:#fff;font-size:12px;font-weight:650;
  box-shadow:0 4px 14px rgba(0,136,255,.35);display:none;align-items:center;gap:6px;
  pointer-events:none;white-space:nowrap;transform:translate(-50%,-120%);
}
.gg-maps-route-bubble.show{display:inline-flex}
.gg-maps-route-bubble .toll{
  width:14px;height:14px;border-radius:50%;background:#30d158;color:#fff;
  font-size:9px;font-weight:800;display:grid;place-items:center;
}

.gg-maps-pin-icon{background:transparent!important;border:0!important}
.gg-maps-pin-icon span{
  display:block;width:18px;height:18px;margin:8px auto 0;border-radius:50% 50% 50% 0;
  background:var(--maps-blue);transform:rotate(-45deg);box-shadow:0 4px 12px rgba(0,0,0,.28);border:2px solid #fff;
}
.gg-maps-stop-icon{background:transparent!important;border:0!important}
.gg-maps-stop-icon .mark{
  width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:12px;
  border:2.5px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.28);
}
.gg-maps-user-icon span{background:#30d158;width:14px;height:14px;border-radius:50%;transform:none;margin:7px auto;box-shadow:0 0 0 4px rgba(48,209,88,.28)}

@media (max-width:720px){
  .gg-maps-side{width:232px}
  .gg-maps-layers{max-width:180px;right:54px}
}
`;

function defaultStore() {
  return {
    favorites: [
      { id: "fav-gg", name: "Golden Gate Bridge", address: "Golden Gate Bridge, San Francisco, CA", lat: 37.8199, lon: -122.4783 },
      { id: "fav-ferry", name: "Ferry Building", address: "1 Ferry Building, San Francisco, CA", lat: 37.7955, lon: -122.3937 },
    ],
    recents: [],
  };
}

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!document.getElementById(LEAFLET_CSS_ID)) {
    const link = document.createElement("link");
    link.id = LEAFLET_CSS_ID;
    link.rel = "stylesheet";
    link.href = LEAFLET_CSS;
    document.head.appendChild(link);
  }
  if (!window.__ggLeafletPromise) {
    window.__ggLeafletPromise = new Promise((resolve, reject) => {
      const existing = document.getElementById(LEAFLET_SCRIPT_ID);
      if (existing) {
        existing.addEventListener("load", () => resolve(window.L), { once: true });
        existing.addEventListener("error", () => reject(new Error("Leaflet failed")), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.id = LEAFLET_SCRIPT_ID;
      script.src = LEAFLET_JS;
      script.async = true;
      script.onload = () => resolve(window.L);
      script.onerror = () => reject(new Error("Leaflet failed"));
      document.head.appendChild(script);
    });
  }
  return window.__ggLeafletPromise;
}

function makePlace(source = {}) {
  return {
    id: source.id || uid("place"),
    name: source.name || source.display_name?.split(",")[0] || "Dropped Pin",
    address: source.address || source.display_name || `${Number(source.lat).toFixed(5)}, ${Number(source.lon).toFixed(5)}`,
    lat: Number(source.lat),
    lon: Number(source.lon),
    tint: source.tint,
    glyph: source.glyph,
  };
}

function shortDistance(meters) {
  const miles = meters / 1609.344;
  return miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;
}

function shortDuration(seconds) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
}

function etaClock(seconds) {
  const d = new Date(Date.now() + seconds * 1000);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function placeKey(place) {
  return `${place.name.toLowerCase()}|${Number(place.lat).toFixed(4)}|${Number(place.lon).toFixed(4)}`;
}

const ICO = {
  sidebar: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.5" y="2.5" width="13" height="11" rx="2"/><path d="M5.5 2.5v11"/><circle cx="3.5" cy="5.5" r=".7" fill="currentColor" stroke="none"/><circle cx="3.5" cy="8" r=".7" fill="currentColor" stroke="none"/><circle cx="3.5" cy="10.5" r=".7" fill="currentColor" stroke="none"/></svg>`,
  car: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.5 16a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm13 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM5.2 11l1.3-3.4A2 2 0 0 1 8.4 6h7.2a2 2 0 0 1 1.9 1.6L18.8 11H5.2ZM4 12h16l-.5 1.2A3.5 3.5 0 0 1 18.5 17h-13a3.5 3.5 0 0 1-1-3.8L4 12Z"/></svg>`,
  walk: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="13.5" cy="4.5" r="2"/><path d="M10.2 22l1.2-5.2 1.8 1.6V22h2v-5.2l-2.3-2 1-4.4 2.2 2.1 1.4-1.5-3.2-3c-.6-.6-1.4-.9-2.3-.8l-3.2.4 1 1.9 2-.3-.9 4.1-2.6 1.6.9 1.8 2.8-1.7L9.3 22h.9Z"/></svg>`,
  transit: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4h10a3 3 0 0 1 3 3v8a3 3 0 0 1-2 2.8V20h-2v-2H8v2H6v-2.2A3 3 0 0 1 4 15V7a3 3 0 0 1 3-3Zm0 2a1 1 0 0 0-1 1v3h12V7a1 1 0 0 0-1-1H7Zm-1 7v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2H6Zm2.5 1.8a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Zm7 0a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Z"/></svg>`,
  bike: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6.5" cy="16.5" r="3"/><circle cx="17.5" cy="16.5" r="3"/><path d="M13 7h3l2.5 5H14l-1.2-2.4L11 14H8.2l2.4-5.2A2 2 0 0 1 12.4 7H13Z"/></svg>`,
  locate: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2 20 19.5l-7.2-2.4L10.4 21 8.5 15.2 3 13.5 12 3.2Z"/></svg>`,
  needle: `<svg class="needle" viewBox="0 0 24 24"><path d="M12 3l3.2 9.5H8.8L12 3Z" fill="#ff3b30"/><path d="M12 21l-3.2-9.5h6.4L12 21Z" fill="#d1d1d6"/></svg>`,
};

export function mountMaps(root, api) {
  ensureStyle("gg-maps-app-css", STYLE);

  // 5px outer grab rim on the window chrome (not the map canvas)
  const win = root.closest(".window");
  if (win && !win.querySelector(".gg-maps-grab")) {
    ["t", "b", "l", "r"].forEach((side) => {
      const strip = document.createElement("div");
      strip.className = `gg-maps-grab ${side}`;
      strip.dataset.drag = "";
      strip.setAttribute("aria-hidden", "true");
      win.appendChild(strip);
    });
  }

  let store = loadJSON(STORE_KEY, defaultStore());
  if (!Array.isArray(store.favorites)) store.favorites = defaultStore().favorites;
  if (!Array.isArray(store.recents)) store.recents = [];

  let tab = "directions";
  let travelMode = "drive";
  let sideOpen = true;
  let layersOpen = false;
  let L = null;
  let map = null;
  let baseLayers = {};
  let activeBase = "standard";
  let trafficLayer = null;
  let transitLayer = null;
  let showTraffic = false;
  let showTransit = false;
  let markersLayer = null;
  let routeLayer = null;
  let userMarker = null;
  let selected = makePlace(GG);
  let startPlace = makePlace(DEMO_STOPS[0]);
  let endPlace = makePlace(DEMO_STOPS[DEMO_STOPS.length - 1]);
  let stops = DEMO_STOPS.map((s) => makePlace(s));
  let results = [];
  let searchAbort = null;
  let debounceId = 0;
  let status = "Loading map…";
  let routeSummary = "";
  let routeStats = { duration: 0, distance: 0, waypoints: 0 };
  let mapBearing = 0;
  let avoidTolls = false;

  root.innerHTML = `
    <div class="gg-maps-app gg-app">
      <div class="gg-maps-canvas" data-map></div>
      <button class="gg-maps-side-toggle" type="button" data-side-toggle title="Toggle Sidebar" aria-label="Toggle Sidebar">${ICO.sidebar}</button>
      <aside class="gg-maps-side" data-side>
        <div class="gg-maps-side-head">
          <h2 data-side-title>Directions</h2>
          <button class="gg-maps-close" type="button" data-side-close title="Close" aria-label="Close">✕</button>
        </div>
        <div class="gg-maps-modes" data-modes>
          <button type="button" data-mode="drive" class="active" title="Drive">${ICO.car}</button>
          <button type="button" data-mode="walk" title="Walk">${ICO.walk}</button>
          <button type="button" data-mode="transit" title="Transit">${ICO.transit}</button>
          <button type="button" data-mode="bike" title="Bike">${ICO.bike}</button>
        </div>
        <form class="gg-maps-search" data-search-form>
          <input class="gg-input" data-search type="search" placeholder="Search Maps" autocomplete="off" aria-label="Search Maps" />
          <button class="gg-btn primary" type="submit">Go</button>
        </form>
        <div class="gg-maps-body" data-panel></div>
        <div class="gg-maps-filters" data-filters>
          <button type="button" data-when>Now ⌵</button>
          <button type="button" data-avoid>Avoid ⌵</button>
        </div>
        <div class="gg-maps-route-card" data-route-card>
          <button class="info" type="button" title="Route details" data-route-info>i</button>
          <div class="eta" data-route-eta>—</div>
          <div class="meta" data-route-meta>Planning route…</div>
          <div class="stops-meta" data-route-stops></div>
          <div class="alerts">
            <div class="alert"><span class="badge toll">$</span><span>Tolls required</span></div>
            <div class="alert"><span class="badge warn">!</span><span>Walking required to reach destination.</span></div>
          </div>
        </div>
      </aside>
      <button class="gg-maps-avatar" type="button" title="Account" data-avatar aria-label="Account"><span>G</span></button>
      <div class="gg-maps-scale" data-scale>
        <div class="labels"><span>0</span><span data-scale-label>1 mi</span></div>
        <div class="bar"></div>
      </div>
      <div class="gg-maps-layers" data-layers>
        <button data-base="standard" class="active">Map</button>
        <button data-base="satellite">Satellite</button>
        <button data-base="terrain">Terrain</button>
        <button data-overlay="traffic">Traffic</button>
        <button data-overlay="transit">Transit</button>
      </div>
      <div class="gg-maps-controls">
        <button class="gg-maps-ctrl pill" type="button" data-mode-menu title="Travel mode">${ICO.car}</button>
        <button class="gg-maps-ctrl round" type="button" data-locate title="My Location">${ICO.locate}</button>
        <div class="gg-maps-zoom">
          <button type="button" data-zoom="in" title="Zoom in">+</button>
          <button type="button" data-zoom="out" title="Zoom out">−</button>
        </div>
        <button class="gg-maps-compass" type="button" data-rotate title="Compass">
          <span class="n">N</span>
          ${ICO.needle}
        </button>
      </div>
      <div class="gg-maps-weather" aria-hidden="true">
        <div class="temp"><span class="sun" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="3.2" fill="#ffd60a"/><path stroke="#ffd60a" stroke-width="1.4" stroke-linecap="round" d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/><circle cx="11.2" cy="5.2" r="2.4" fill="#fff" fill-opacity=".85"/><path d="M9.6 5.6c0-1.2.8-2.2 1.9-2.5a2.6 2.6 0 1 1 .2 5.1H9.8a1.8 1.8 0 0 1-.2-3.6Z" fill="#e8eef5"/></svg></span><span>66°</span></div>
        <div class="aqi"><span>AQI 38</span><span class="dot"></span></div>
      </div>
      <div class="gg-maps-route-bubble" data-route-bubble></div>
    </div>
  `;

  const panel = root.querySelector("[data-panel]");
  const searchInput = root.querySelector("[data-search]");
  const mapEl = root.querySelector("[data-map]");
  const sideEl = root.querySelector("[data-side]");
  const routeCard = root.querySelector("[data-route-card]");
  const routeBubble = root.querySelector("[data-route-bubble]");
  const layersEl = root.querySelector("[data-layers]");
  const sideTitle = root.querySelector("[data-side-title]");
  const filtersEl = root.querySelector("[data-filters]");
  const modeMenuBtn = root.querySelector("[data-mode-menu]");
  const compassNeedle = root.querySelector(".gg-maps-compass .needle");
  const scaleLabel = root.querySelector("[data-scale-label]");

  function persist() {
    saveJSON(STORE_KEY, store);
  }

  function setStatus(message) {
    status = message;
  }

  function pushRecent(place) {
    const key = placeKey(place);
    store.recents = [place, ...store.recents.filter((item) => placeKey(item) !== key)].slice(0, 12);
    persist();
  }

  function isFavorite(place) {
    return store.favorites.some((item) => placeKey(item) === placeKey(place));
  }

  function toggleFavorite(place) {
    const key = placeKey(place);
    if (isFavorite(place)) {
      store.favorites = store.favorites.filter((item) => placeKey(item) !== key);
      showDesktopToast("Removed from Favorites");
    } else {
      store.favorites = [{ ...place, id: place.id || uid("fav") }, ...store.favorites].slice(0, 40);
      showDesktopToast("Added to Favorites");
    }
    persist();
    renderPanel();
  }

  function syncSideChrome() {
    sideEl.classList.toggle("hidden", !sideOpen);
    const titles = { search: "Search", favorites: "Favorites", recents: "Recents", directions: "Directions" };
    sideTitle.textContent = titles[tab] || "Maps";
    const showRouteChrome = tab === "directions";
    routeCard.style.display = showRouteChrome ? "" : "none";
    filtersEl.style.display = showRouteChrome ? "" : "none";
    root.querySelector("[data-modes]").style.display = showRouteChrome || tab === "search" ? "" : "none";
  }

  function syncModeButtons() {
    root.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === travelMode);
    });
    modeMenuBtn.innerHTML = ICO[travelMode === "walk" ? "walk" : travelMode === "transit" ? "transit" : travelMode === "bike" ? "bike" : "car"];
  }

  function updateRouteCard() {
    const etaEl = root.querySelector("[data-route-eta]");
    const metaEl = root.querySelector("[data-route-meta]");
    const stopsEl = root.querySelector("[data-route-stops]");
    if (!routeStats.duration) {
      etaEl.textContent = "—";
      metaEl.textContent = routeSummary || "ETA and distance appear after routing.";
      stopsEl.textContent = "";
      routeBubble.classList.remove("show");
      return;
    }
    const dur = shortDuration(routeStats.duration);
    const dist = shortDistance(routeStats.distance);
    const eta = etaClock(routeStats.duration);
    const via = Math.max(0, (routeStats.waypoints || stops.length) - 2);
    etaEl.textContent = dur;
    metaEl.textContent = `${eta} ETA · ${dist}`;
    stopsEl.textContent = via > 0 ? `${via} stop${via === 1 ? "" : "s"}` : "";
    routeBubble.innerHTML = `<span>${dur}${via ? ` / ${via} stop${via === 1 ? "" : "s"}` : ""}</span><span class="toll">$</span>`;
    routeBubble.classList.add("show");
  }

  function updateScale() {
    if (!map || !scaleLabel) return;
    const y = map.getSize().y / 2;
    const left = map.containerPointToLatLng([0, y]);
    const right = map.containerPointToLatLng([100, y]);
    const meters = map.distance(left, right);
    const miles = meters / 1609.344;
    scaleLabel.textContent = miles >= 1 ? `${miles < 10 ? miles.toFixed(2).replace(/0+$/, "").replace(/\.$/, "") : Math.round(miles)} mi` : `${Math.max(1, Math.round(miles * 5280))} ft`;
  }

  function selectPlace(place, { recent = true, fly = true } = {}) {
    selected = makePlace(place);
    if (recent) pushRecent(selected);
    renderMarkers();
    renderPanel();
    if (map && fly) map.flyTo([selected.lat, selected.lon], Math.max(map.getZoom(), 14), { duration: 0.7 });
  }

  function renderMarkers() {
    if (!L || !markersLayer) return;
    markersLayer.clearLayers();
    const places = tab === "directions" ? stops : [selected, startPlace, endPlace].filter(Boolean);
    const seen = new Set();
    places.forEach((place, index) => {
      const key = placeKey(place);
      if (seen.has(key)) return;
      seen.add(key);
      const tint = place.tint || "#0088ff";
      const glyph = place.glyph || "•";
      const marker = L.marker([place.lat, place.lon], {
        icon: L.divIcon({
          className: "gg-maps-stop-icon",
          html: `<div class="mark" style="background:${tint}">${glyph}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
        zIndexOffset: 100 + index,
      });
      marker.on("click", () => selectPlace(place, { recent: false, fly: false }));
      marker.bindPopup(`<strong>${esc(place.name)}</strong><br>${esc(place.address)}`);
      marker.addTo(markersLayer);
    });
  }

  function positionBubble() {
    if (!map || !routeLayer || !routeStats.duration) {
      routeBubble.classList.remove("show");
      return;
    }
    try {
      const bounds = routeLayer.getBounds();
      const mid = bounds.getCenter();
      const pt = map.latLngToContainerPoint(mid);
      routeBubble.style.left = `${pt.x}px`;
      routeBubble.style.top = `${pt.y}px`;
    } catch {
      /* ignore */
    }
  }

  function renderPanel() {
    syncSideChrome();
    if (tab === "search") {
      panel.innerHTML = `
        <div class="gg-maps-sec">Favorites</div>
        ${store.favorites.slice(0, 2).map((place, i) => `
          <button class="gg-maps-row" data-favorite="${i}">
            <span class="ico ${i === 1 ? "work" : ""}">${i === 0 ? "⌂" : "💼"}</span>
            <span class="txt"><strong>${esc(place.name)}</strong><span class="sub">${esc(place.address)}</span></span>
          </button>
        `).join("")}
        <div class="gg-maps-sec">Recents</div>
        ${results.length
          ? results.map((place, i) => rowHtml(place, i, "result")).join("")
          : store.recents.length
            ? store.recents.slice(0, 6).map((place, i) => rowHtml(place, i, "recent")).join("")
            : `<div class="gg-maps-empty">Search addresses, landmarks, or cities.</div>`}
        ${selectedCard()}
        <div class="gg-maps-muted">${esc(status)}</div>
      `;
      return;
    }
    if (tab === "favorites") {
      panel.innerHTML = `
        <div class="gg-maps-sec">Favorites</div>
        ${store.favorites.length
          ? store.favorites.map((place, i) => rowHtml(place, i, "favorite")).join("")
          : `<div class="gg-maps-empty">Save places with the heart button.</div>`}
      `;
      return;
    }
    if (tab === "recents") {
      panel.innerHTML = `
        <div class="gg-maps-sec">Recents</div>
        ${store.recents.length
          ? store.recents.map((place, i) => rowHtml(place, i, "recent")).join("")
          : `<div class="gg-maps-empty">Recent searches will appear here.</div>`}
      `;
      return;
    }
    panel.innerHTML = `
      <div class="gg-maps-stops" data-stops>
        ${stops.map((place, i) => `
          <button class="gg-maps-stop" type="button" data-stop="${i}" draggable="true">
            <span class="pin" style="background:${place.tint || "#0088ff"}">${place.glyph || "•"}</span>
            <span class="name">${esc(place.name)}</span>
            <span class="grab">☰</span>
          </button>
        `).join("")}
        <button class="gg-maps-add-stop" type="button" data-add-stop>
          <span class="plus">+</span>
          <span>Add Stop</span>
        </button>
      </div>
      <div class="gg-maps-card" style="margin-top:8px">
        <div class="gg-maps-route-fields">
          <label>Start</label>
          <input class="gg-input" data-dir-start placeholder="Address or place" value="${esc(startPlace?.name || "")}" />
          <label>End</label>
          <input class="gg-input" data-dir-end placeholder="Address or place" value="${esc(endPlace?.name || "")}" />
        </div>
        <div class="gg-maps-actions">
          <button class="gg-btn" type="button" data-use-selected="start">Use Selected as Start</button>
          <button class="gg-btn" type="button" data-use-selected="end">Use Selected as End</button>
          <button class="gg-btn primary" type="button" data-route>Get Directions</button>
          <button class="gg-btn" type="button" data-swap>Swap</button>
        </div>
        <div class="gg-maps-eta-inline" data-route-summary>${esc(routeSummary || "ETA and distance appear after routing.")}</div>
      </div>
      ${selectedCard()}
    `;
    updateRouteCard();
  }

  function selectedCard() {
    return `
      <div class="gg-maps-card">
        <h3>${esc(selected.name)}</h3>
        <p>${esc(selected.address)}</p>
        <div class="gg-maps-coords">${selected.lat.toFixed(5)}, ${selected.lon.toFixed(5)}</div>
        <div class="gg-maps-actions">
          <button class="gg-btn primary" type="button" data-use-selected="end">Directions</button>
          <button class="gg-btn" type="button" data-fav-toggle>${isFavorite(selected) ? "★ Favorited" : "☆ Favorite"}</button>
          <button class="gg-btn" type="button" data-tab-jump="search">Search</button>
          <button class="gg-btn" type="button" data-tab-jump="favorites">Favorites</button>
        </div>
      </div>
    `;
  }

  function rowHtml(place, index, kind) {
    const ico = kind === "favorite" ? "★" : "🔍";
    return `
      <button class="gg-maps-row" data-${kind}="${index}">
        <span class="ico ${kind === "recent" || kind === "result" ? "recent" : ""}">${ico}</span>
        <span class="txt">
          <strong>${esc(place.name)}</strong>
          <span class="sub">${esc(place.address || `${place.lat}, ${place.lon}`)}</span>
        </span>
      </button>
    `;
  }

  async function geocode(query) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(query)}`;
    const items = await fetchJSON(url, {
      headers: { Accept: "application/json", "Accept-Language": navigator.language || "en" },
    });
    if (!items?.[0]) throw new Error("Place not found");
    return makePlace({
      ...items[0],
      name: items[0].display_name.split(",")[0],
      address: items[0].display_name,
    });
  }

  async function searchPlaces(query) {
    const q = query.trim();
    if (q.length < 2) {
      results = [];
      setStatus("Search for addresses, landmarks, or cities.");
      renderPanel();
      return;
    }
    searchAbort?.abort();
    searchAbort = new AbortController();
    setStatus("Searching…");
    renderPanel();
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=8&q=${encodeURIComponent(q)}`;
      const items = await fetchJSON(url, {
        signal: searchAbort.signal,
        headers: { Accept: "application/json", "Accept-Language": navigator.language || "en" },
      });
      results = items.map((item) => makePlace({
        ...item,
        name: item.display_name.split(",")[0],
        address: item.display_name,
      }));
      setStatus(results.length ? `${results.length} result${results.length === 1 ? "" : "s"}` : "No matches");
      renderPanel();
    } catch (error) {
      if (error.name === "AbortError") return;
      setStatus("Search unavailable");
      results = [];
      renderPanel();
    }
  }

  async function routePins() {
    const points = tab === "directions" && stops.length >= 2
      ? stops
      : [startPlace, endPlace].filter(Boolean);
    if (points.length < 2) {
      routeSummary = "Set both start and end to plan a route.";
      routeStats = { duration: 0, distance: 0, waypoints: 0 };
      updateRouteCard();
      renderPanel();
      return;
    }
    if (!L || !map) return;
    routeLayer?.remove();
    routeSummary = "Routing with OSRM…";
    routeStats = { duration: 0, distance: 0, waypoints: 0 };
    updateRouteCard();
    const summaryEl = panel.querySelector("[data-route-summary]");
    if (summaryEl) summaryEl.textContent = routeSummary;

    const profile = MODE_PROFILES[travelMode] || "driving";
    const path = points.map((p) => `${p.lon},${p.lat}`).join(";");
    const url = `https://router.project-osrm.org/route/v1/${profile}/${path}?overview=full&geometries=geojson`;
    try {
      const data = await fetchJSON(url);
      const route = data.routes?.[0];
      if (!route) throw new Error("No route");
      routeLayer = L.geoJSON(route.geometry, {
        style: { color: "#0088ff", weight: 6, opacity: 0.92, lineCap: "round", lineJoin: "round" },
      }).addTo(map);
      map.fitBounds(routeLayer.getBounds().pad(0.18));
      routeStats = {
        duration: route.duration,
        distance: route.distance,
        waypoints: points.length,
      };
      routeSummary = `${shortDistance(route.distance)} · ${shortDuration(route.duration)} ${travelMode === "walk" ? "walking" : travelMode === "bike" ? "cycling" : "driving"}`;
      startPlace = points[0];
      endPlace = points[points.length - 1];
      renderMarkers();
      updateRouteCard();
      positionBubble();
      const inline = panel.querySelector("[data-route-summary]");
      if (inline) inline.textContent = routeSummary;
    } catch (error) {
      console.warn(error);
      routeSummary = "Driving estimate unavailable right now.";
      routeStats = { duration: 0, distance: 0, waypoints: 0 };
      updateRouteCard();
      const inline = panel.querySelector("[data-route-summary]");
      if (inline) inline.textContent = routeSummary;
    }
  }

  function setBaseLayer(id) {
    if (!map || !baseLayers[id]) return;
    Object.values(baseLayers).forEach((layer) => {
      if (map.hasLayer(layer)) map.removeLayer(layer);
    });
    baseLayers[id].addTo(map);
    activeBase = id;
    root.querySelectorAll("[data-base]").forEach((btn) => btn.classList.toggle("active", btn.dataset.base === id));
  }

  function buildOverlays() {
    if (!L || !map) return;
    trafficLayer = L.layerGroup();
    const trafficLines = [
      [[37.8199, -122.4783], [37.8078, -122.475], [37.7955, -122.45], [37.7879, -122.4075]],
      [[37.808, -122.475], [37.802, -122.44], [37.79, -122.405]],
      [[37.83, -122.48], [37.825, -122.45], [37.81, -122.42]],
    ];
    trafficLines.forEach((latlngs, i) => {
      L.polyline(latlngs, {
        color: i === 1 ? "#ff453a" : i === 2 ? "#ffd60a" : "#30d158",
        weight: 4,
        opacity: 0.45,
        dashArray: "10 8",
      }).addTo(trafficLayer);
    });

    transitLayer = L.layerGroup();
    const transit = [
      { name: "BART Embarcadero", lat: 37.793, lon: -122.397 },
      { name: "Muni Van Ness", lat: 37.787, lon: -122.421 },
      { name: "Cable Car Hyde", lat: 37.7947, lon: -122.411 },
    ];
    transit.forEach((stop) => {
      L.circleMarker([stop.lat, stop.lon], {
        radius: 6,
        color: "#bf5af2",
        fillColor: "#bf5af2",
        fillOpacity: 0.85,
        weight: 2,
      }).bindTooltip(stop.name).addTo(transitLayer);
    });
    L.polyline([[37.8199, -122.4783], [37.806, -122.43], [37.793, -122.397]], {
      color: "#bf5af2",
      weight: 3,
      opacity: 0.55,
      dashArray: "2 8",
    }).addTo(transitLayer);
  }

  function syncOverlays() {
    if (!map) return;
    if (showTraffic) trafficLayer?.addTo(map);
    else trafficLayer && map.hasLayer(trafficLayer) && map.removeLayer(trafficLayer);
    if (showTransit) transitLayer?.addTo(map);
    else transitLayer && map.hasLayer(transitLayer) && map.removeLayer(transitLayer);
    root.querySelectorAll("[data-overlay]").forEach((btn) => {
      const on = btn.dataset.overlay === "traffic" ? showTraffic : showTransit;
      btn.classList.toggle("active", on);
    });
  }

  function locateUser() {
    const fallback = () => {
      const place = makePlace({ ...GG, address: "Golden Gate Bridge, San Francisco, CA" });
      placeUserMarker(place.lat, place.lon);
      selectPlace(place, { recent: false });
      setStatus("Showing Golden Gate Bridge");
      renderPanel();
    };
    if (!navigator.geolocation) {
      fallback();
      return;
    }
    setStatus("Locating…");
    renderPanel();
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const place = makePlace({
          name: "Current Location",
          address: "Browser geolocation",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
        placeUserMarker(place.lat, place.lon);
        selectPlace(place, { recent: false });
        setStatus("Centered on current location");
        renderPanel();
      },
      () => fallback(),
      { enableHighAccuracy: true, timeout: 7000, maximumAge: 60000 },
    );
  }

  function placeUserMarker(lat, lon) {
    if (!L || !map) return;
    if (userMarker) userMarker.remove();
    userMarker = L.marker([lat, lon], {
      icon: L.divIcon({
        className: "gg-maps-pin-icon gg-maps-user-icon",
        html: "<span></span>",
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      }),
      zIndexOffset: 1000,
    }).addTo(map);
  }

  function setSideOpen(open) {
    sideOpen = open;
    sideEl.classList.toggle("hidden", !sideOpen);
    window.setTimeout(() => map?.invalidateSize(), 80);
  }

  function setTab(next) {
    tab = next;
    syncSideChrome();
    renderPanel();
    renderMarkers();
  }

  root.querySelector("[data-side-toggle]")?.addEventListener("click", () => setSideOpen(!sideOpen));
  root.querySelector("[data-side-close]")?.addEventListener("click", () => setSideOpen(false));

  root.querySelector("[data-modes]")?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-mode]");
    if (!btn) return;
    travelMode = btn.dataset.mode;
    syncModeButtons();
    if (tab === "directions") routePins();
  });

  modeMenuBtn?.addEventListener("click", () => {
    layersOpen = !layersOpen;
    layersEl.classList.toggle("open", layersOpen);
  });

  root.querySelector("[data-avoid]")?.addEventListener("click", () => {
    avoidTolls = !avoidTolls;
    showDesktopToast(avoidTolls ? "Avoiding tolls when possible" : "Tolls allowed");
    root.querySelector("[data-avoid]").textContent = avoidTolls ? "Avoid Tolls ⌵" : "Avoid ⌵";
  });

  root.querySelector("[data-when]")?.addEventListener("click", () => {
    showDesktopToast("Departing now");
  });

  root.querySelector("[data-route-info]")?.addEventListener("click", () => {
    showDesktopToast(routeSummary || "No route yet");
  });

  root.querySelector("[data-search-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    setTab("search");
    clearTimeout(debounceId);
    searchPlaces(searchInput.value);
  });

  searchInput.addEventListener("input", () => {
    clearTimeout(debounceId);
    debounceId = window.setTimeout(() => {
      if (tab !== "search") setTab("search");
      searchPlaces(searchInput.value);
    }, 400);
  });

  searchInput.addEventListener("focus", () => {
    if (tab !== "search" && searchInput.value.trim()) setTab("search");
  });

  let dragFrom = null;
  panel.addEventListener("dragstart", (event) => {
    const row = event.target.closest("[data-stop]");
    if (!row) return;
    dragFrom = Number(row.dataset.stop);
    event.dataTransfer.effectAllowed = "move";
  });
  panel.addEventListener("dragover", (event) => {
    if (event.target.closest("[data-stop]")) event.preventDefault();
  });
  panel.addEventListener("drop", (event) => {
    const row = event.target.closest("[data-stop]");
    if (!row || dragFrom == null) return;
    event.preventDefault();
    const to = Number(row.dataset.stop);
    if (to === dragFrom) return;
    const next = [...stops];
    const [item] = next.splice(dragFrom, 1);
    next.splice(to, 0, item);
    stops = next;
    dragFrom = null;
    renderPanel();
    renderMarkers();
    routePins();
  });

  panel.addEventListener("click", async (event) => {
    const jump = event.target.closest("[data-tab-jump]");
    if (jump) {
      setTab(jump.dataset.tabJump);
      return;
    }
    const stopBtn = event.target.closest("[data-stop]");
    if (stopBtn) {
      selectPlace(stops[Number(stopBtn.dataset.stop)], { recent: false });
      return;
    }
    if (event.target.closest("[data-add-stop]")) {
      const place = makePlace(selected);
      place.tint = place.tint || "#0088ff";
      place.glyph = place.glyph || "●";
      stops = [...stops, place];
      endPlace = place;
      renderPanel();
      renderMarkers();
      routePins();
      showDesktopToast("Stop added");
      return;
    }
    const result = event.target.closest("[data-result]");
    if (result) {
      selectPlace(results[Number(result.dataset.result)]);
      return;
    }
    const favorite = event.target.closest("[data-favorite]");
    if (favorite) {
      selectPlace(store.favorites[Number(favorite.dataset.favorite)], { recent: false });
      return;
    }
    const recent = event.target.closest("[data-recent]");
    if (recent) {
      selectPlace(store.recents[Number(recent.dataset.recent)], { recent: false });
      return;
    }
    if (event.target.closest("[data-fav-toggle]")) {
      toggleFavorite(selected);
      return;
    }
    const use = event.target.closest("[data-use-selected]");
    if (use) {
      if (use.dataset.useSelected === "start") {
        startPlace = selected;
        stops = [selected, ...stops.slice(1)];
      } else {
        endPlace = selected;
        if (stops.length) stops = [...stops.slice(0, -1), selected];
        else stops = [startPlace || selected, selected];
      }
      setTab("directions");
      setSideOpen(true);
      renderMarkers();
      renderPanel();
      routePins();
      return;
    }
    if (event.target.closest("[data-swap]")) {
      const tmp = startPlace;
      startPlace = endPlace;
      endPlace = tmp;
      stops = [...stops].reverse();
      renderMarkers();
      renderPanel();
      routePins();
      return;
    }
    if (event.target.closest("[data-route]")) {
      const startInput = panel.querySelector("[data-dir-start]");
      const endInput = panel.querySelector("[data-dir-end]");
      try {
        if (startInput?.value.trim()) startPlace = await geocode(startInput.value.trim());
        if (endInput?.value.trim()) endPlace = await geocode(endInput.value.trim());
        if (startPlace) pushRecent(startPlace);
        if (endPlace) pushRecent(endPlace);
        stops = [startPlace, ...stops.slice(1, -1), endPlace].filter(Boolean);
        renderMarkers();
        await routePins();
      } catch (error) {
        routeSummary = error.message || "Could not resolve places.";
        renderPanel();
      }
    }
  });

  root.addEventListener("click", (event) => {
    const zoom = event.target.closest("[data-zoom]");
    if (zoom && map) {
      zoom.dataset.zoom === "in" ? map.zoomIn() : map.zoomOut();
    }
    if (event.target.closest("[data-locate]")) locateUser();
    if (event.target.closest("[data-rotate]")) {
      mapBearing = mapBearing === 0 ? -18 : mapBearing === -18 ? 12 : 0;
      if (compassNeedle) compassNeedle.style.transform = `rotate(${mapBearing}deg)`;
    }
    if (event.target.closest("[data-avatar]")) {
      showDesktopToast("Signed in · Golden Gate");
    }
    const base = event.target.closest("[data-base]");
    if (base) setBaseLayer(base.dataset.base);
    const overlay = event.target.closest("[data-overlay]");
    if (overlay) {
      if (overlay.dataset.overlay === "traffic") showTraffic = !showTraffic;
      else showTransit = !showTransit;
      syncOverlays();
    }
  });

  if (api?.setTitle) api.setTitle("Maps");

  syncModeButtons();
  renderPanel();

  loadLeaflet().then((leaflet) => {
    if (!root.isConnected) return;
    L = leaflet;
    map = L.map(mapEl, { zoomControl: false, attributionControl: true }).setView([37.78, -122.45], 12);

    baseLayers = {
      standard: L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap",
      }),
      satellite: L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19, attribution: "Tiles &copy; Esri" },
      ),
      terrain: L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
        maxZoom: 17,
        attribution: "&copy; OpenTopoMap",
      }),
    };
    baseLayers.standard.addTo(map);
    markersLayer = L.layerGroup().addTo(map);
    buildOverlays();
    renderMarkers();
    placeUserMarker(GG.lat, GG.lon);
    setStatus("Search for addresses, landmarks, or cities.");
    renderPanel();
    updateScale();
    map.on("zoom move", () => {
      updateScale();
      positionBubble();
    });
    window.setTimeout(() => {
      map?.invalidateSize();
      routePins();
    }, 80);

    const cleanup = window.setInterval(() => {
      if (!root.isConnected) {
        window.clearInterval(cleanup);
        map?.remove();
      }
    }, 2000);
  }).catch((error) => {
    console.error(error);
    setStatus("Map engine failed to load");
    renderPanel();
    showDesktopToast("Maps could not load Leaflet");
  });
}
