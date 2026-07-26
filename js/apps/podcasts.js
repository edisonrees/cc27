import { esc, loadJSON, saveJSON, showDesktopToast, ensureStyle, fetchJSON, proxied } from "./shared.js";

const STORE_KEY = "gg-podcasts-v1";
const ITUNES = "https://itunes.apple.com/search";

const NAV = [
  { id: "home", label: "Home", icon: "home", group: "top" },
  { id: "new", label: "New", icon: "new", group: "top" },
  { id: "recent", label: "Recently Updated", icon: "recent", group: "library" },
  { id: "shows", label: "Shows", icon: "shows", group: "library" },
  { id: "channels", label: "Channels", icon: "channels", group: "library" },
  { id: "categories", label: "Categories", icon: "categories", group: "library" },
  { id: "saved", label: "Saved", icon: "saved", group: "library" },
  { id: "downloads", label: "Downloaded", icon: "downloads", group: "library" },
  { id: "latest", label: "Latest Episodes", icon: "latest", group: "library" },
];

const CATEGORIES = [
  { id: "charts", label: "Top Charts", color: "#6b7c3a", icon: "charts", query: "top podcasts" },
  { id: "best", label: "Best So Far 2025", color: "#1c1c1e", icon: "best", query: "best podcasts 2025" },
  { id: "society", label: "Society & Culture", color: "#e85d04", icon: "society", query: "society culture podcast" },
  { id: "arts", label: "Arts", color: "#d62828", icon: "arts", query: "arts podcast" },
  { id: "books", label: "Books", color: "#c9184a", icon: "books", query: "books podcast" },
  { id: "science", label: "Science", color: "#2d6a4f", icon: "science", query: "science podcast" },
  { id: "social", label: "Social Sciences", color: "#40916c", icon: "social", query: "social science podcast" },
  { id: "courses", label: "Courses", color: "#0077b6", icon: "courses", query: "course podcast" },
  { id: "series", label: "Series", color: "#bc4749", icon: "series", query: "series podcast" },
  { id: "spanish", label: "Podcasts in Spanish", color: "#148f77", icon: "spanish", query: "podcast español" },
  { id: "summer", label: "Summer Listens", color: "#f4a261", icon: "summer", query: "summer podcast" },
  { id: "climate", label: "Climate", color: "#2a9d8f", icon: "climate", query: "climate podcast" },
  { id: "news", label: "News", color: "#0077b6", icon: "news", query: "news podcast" },
  { id: "sports", label: "Sports", color: "#588157", icon: "sports", query: "sports podcast" },
  { id: "comedy", label: "Comedy", color: "#e9c46a", icon: "comedy", query: "comedy podcast", dark: true },
  { id: "crime", label: "True Crime", color: "#023e8a", icon: "crime", query: "true crime podcast" },
  { id: "business", label: "Business", color: "#0077b6", icon: "business", query: "business podcast" },
  { id: "religion", label: "Religion & Spirituality", color: "#9b5de5", icon: "religion", query: "religion spirituality podcast" },
  { id: "health", label: "Health & Fitness", color: "#48cae4", icon: "health", query: "health fitness podcast", dark: true },
  { id: "education", label: "Education", color: "#00b4d8", icon: "education", query: "education podcast" },
  { id: "history", label: "History", color: "#e76f51", icon: "history", query: "history podcast" },
  { id: "tech", label: "Technology", color: "#4361ee", icon: "tech", query: "technology podcast" },
];

function navIcon(kind) {
  const common = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  const paths = {
    home: `<path ${common} d="M2.5 7.5 8 2.5l5.5 5V13a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V7.5z"/><path ${common} d="M6 14V9h4v5"/>`,
    new: `<rect ${common} x="2.5" y="2.5" width="4.2" height="4.2" rx=".8"/><rect ${common} x="9.3" y="2.5" width="4.2" height="4.2" rx=".8"/><rect ${common} x="2.5" y="9.3" width="4.2" height="4.2" rx=".8"/><rect ${common} x="9.3" y="9.3" width="4.2" height="4.2" rx=".8"/>`,
    recent: `<circle ${common} cx="8" cy="8" r="5.2"/><path ${common} d="m5.6 8.2 1.7 1.7 3.2-3.4"/>`,
    shows: `<path ${common} d="M4 5.5h8a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z"/><path ${common} d="M6 5.5V4.2a2 2 0 0 1 4 0v1.3"/>`,
    channels: `<circle ${common} cx="5" cy="6" r="1.6"/><circle ${common} cx="11" cy="6" r="1.6"/><circle ${common} cx="8" cy="11" r="1.6"/><path ${common} d="M6.4 6.8 7.2 9.6M9.6 6.8l-.8 2.8"/>`,
    categories: `<path ${common} d="M3 4.5h10M3 8h10M3 11.5h7"/>`,
    saved: `<path ${common} d="M4.5 2.8h7v10.4L8 11.2l-3.5 2z"/>`,
    downloads: `<circle ${common} cx="8" cy="8" r="5.2"/><path ${common} d="M8 5v5.2M5.8 8.2 8 10.4l2.2-2.2"/>`,
    latest: `<circle ${common} cx="8" cy="8" r="5.2"/><path ${common} d="M8 5v3.2l2.2 1.4"/>`,
    station: `<rect ${common} x="3.2" y="3.2" width="9.6" height="9.6" rx="1.5"/><path ${common} d="M8 5.5v5M5.5 8h5"/>`,
    search: `<circle ${common} cx="7" cy="7" r="3.6"/><path ${common} d="m9.6 9.6 2.6 2.6"/>`,
  };
  return `<svg class="gg-pd-ico" viewBox="0 0 16 16" aria-hidden="true">${paths[kind] || paths.categories}</svg>`;
}

function catGlyph(kind) {
  const w = 'fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"';
  const map = {
    charts: `<circle ${w} cx="18" cy="14" r="6"/><circle ${w} cx="28" cy="18" r="9" opacity=".55"/><circle ${w} cx="12" cy="22" r="4" opacity=".4"/>`,
    best: `<path ${w} d="M8 20c8-10 16-2 24-12M10 28c10-8 14 2 22-6" opacity=".9"/>`,
    society: `<circle ${w} cx="22" cy="16" r="8"/><path ${w} d="M14 16h16M22 8c3 3 3 13 0 16M22 8c-3 3-3 13 0 16"/><circle cx="16" cy="26" r="2.2" fill="currentColor"/><circle cx="28" cy="26" r="2.2" fill="currentColor"/>`,
    arts: `<circle ${w} cx="20" cy="18" r="7"/><circle cx="16" cy="15" r="1.6" fill="currentColor"/><circle cx="23" cy="14" r="1.6" fill="currentColor"/><circle cx="25" cy="20" r="1.6" fill="currentColor"/><circle cx="18" cy="22" r="1.6" fill="currentColor"/>`,
    books: `<path ${w} d="M12 10h6v20H12zM18 10h6v20h-6zM24 10h6v20h-6z"/>`,
    science: `<path ${w} d="M18 8v8l-6 12h16l-6-12V8M15 8h10"/><circle ${w} cx="22" cy="22" r="2"/>`,
    social: `<circle cx="16" cy="14" r="2.4" fill="currentColor"/><circle cx="26" cy="14" r="2.4" fill="currentColor"/><circle cx="21" cy="24" r="2.4" fill="currentColor"/><path ${w} d="M18 15.5 20 22M24 15.5 22 22"/>`,
    courses: `<path ${w} d="M10 12h20v4l-3 12H13l-3-12v-4zM14 12V9h12v3"/>`,
    series: `<rect ${w} x="10" y="10" width="12" height="12" rx="2"/><rect ${w} x="16" y="14" width="12" height="12" rx="2" opacity=".7"/><rect ${w} x="20" y="18" width="12" height="12" rx="2" opacity=".45"/>`,
    spanish: `<path ${w} d="M12 14h14a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4H18l-6 5v-5h0a4 4 0 0 1-4-4v-2a4 4 0 0 1 4-4z"/><text x="19" y="24" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700" font-family="system-ui">ñ</text>`,
    summer: `<circle ${w} cx="22" cy="18" r="5"/><path ${w} d="M22 8v3M22 25v3M10 18h3M31 18h3M13 9l2 2M29 25l2 2M29 9l-2 2M13 25l-2 2"/>`,
    climate: `<circle ${w} cx="22" cy="18" r="8"/><path ${w} d="M22 10c3 3 3 13 0 16M14 18h16"/><path ${w} d="M26 14c2 2 1 6-1 7" opacity=".8"/>`,
    news: `<rect ${w} x="10" y="10" width="20" height="16" rx="2"/><path ${w} d="M14 15h12M14 19h8M14 23h10"/>`,
    sports: `<rect ${w} x="10" y="10" width="20" height="16" rx="1"/><path ${w} d="M20 10v16M10 18h20M15 10c2 4 2 12 0 16M25 10c-2 4-2 12 0 16"/>`,
    comedy: `<circle ${w} cx="22" cy="18" r="9"/><path ${w} d="M16 16h.01M28 16h.01M16 22c2 3 10 3 12 0"/>`,
    crime: `<circle ${w} cx="20" cy="16" r="5"/><path ${w} d="m24 20 6 6M17 16h.01"/>`,
    business: `<rect ${w} x="12" y="14" width="16" height="12" rx="1.5"/><path ${w} d="M16 14V12a4 4 0 0 1 8 0v2"/>`,
    religion: `<path ${w} d="M22 10c4 0 7 3 7 7 0 6-7 11-7 11s-7-5-7-11c0-4 3-7 7-7z"/><path ${w} d="M19 17h6M22 14v6"/>`,
    health: `<path ${w} d="M16 26c2-6 4-10 6-14 2 4 3 8 4 14M14 18h4M26 20h4"/><circle cx="16" cy="12" r="2" fill="currentColor"/>`,
    education: `<path ${w} d="M8 16 22 10l14 6-14 6L8 16z"/><path ${w} d="M14 18.5V24c0 2 8 4 16 0v-5.5"/>`,
    history: `<path ${w} d="M12 12h16v16H12z"/><path ${w} d="M16 12V9h8v3M16 18h8M16 22h5"/>`,
    tech: `<rect ${w} x="12" y="10" width="16" height="12" rx="2"/><path ${w} d="M18 26h8M22 22v4"/>`,
  };
  return `<svg viewBox="0 0 40 36" aria-hidden="true">${map[kind] || map.charts}</svg>`;
}

function installStyles() {
  ensureStyle(
    "gg-podcasts-app-css",
    `.gg-pd{--pd-purple:#af52de;--pd-text:#1d1d1f;--pd-muted:#6e6e73;--pd-line:rgba(0,0,0,.08);width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:var(--pd-text);font-size:12px;line-height:1.25;background:#fff;position:relative}
.gg-pd *{box-sizing:border-box}
.gg-pd button,.gg-pd input,.gg-pd select,.gg-pd textarea{font:inherit;color:inherit}
.gg-pd button{border:0;cursor:pointer;background:transparent}
.gg-pd-side{
  width:178px;flex:0 0 178px;padding:8px 8px 12px;overflow:auto;display:flex;flex-direction:column;gap:1px;
  background:rgba(246,246,246,.78);
  backdrop-filter:blur(40px) saturate(180%);-webkit-backdrop-filter:blur(40px) saturate(180%);
}
.gg-pd-search-btn{
  width:calc(100% - 4px);height:28px;margin:2px 2px 8px;padding:0 10px;border-radius:8px;
  display:flex;align-items:center;gap:7px;font-size:12px;font-weight:600;text-align:left;
  background:var(--pd-purple);color:#fff;
}
.gg-pd-search-btn .gg-pd-ico{width:13px;height:13px;color:#fff}
.gg-pd-search-field{
  display:none;height:28px;margin:2px 2px 8px;padding:0 8px 0 28px;border-radius:8px;font-size:12px;width:calc(100% - 4px);
  border:0;background:var(--pd-purple);color:#fff;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%23fff' stroke-width='1.6'%3E%3Ccircle cx='5' cy='5' r='3.5'/%3E%3Cpath d='M8 8l2.5 2.5' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:9px 50%;
}
.gg-pd-search-field::placeholder{color:rgba(255,255,255,.75)}
.gg-pd-search-field.on{display:block}
.gg-pd-search-btn.hide{display:none}
.gg-pd-sitem{width:100%;display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:7px;font-size:12px;text-align:left;margin-bottom:1px;color:var(--pd-text)}
.gg-pd-sitem:hover{background:rgba(0,0,0,.05)}
.gg-pd-sitem.active{background:var(--pd-purple);color:#fff}
.gg-pd-sitem.active .gg-pd-ico{color:#fff}
.gg-pd-sitem img{width:22px;height:22px;border-radius:5px;object-fit:cover;flex:0 0 auto;background:#ddd}
.gg-pd-ico{width:14px;height:14px;color:var(--pd-purple);flex:0 0 auto}
.gg-pd-slabel{margin:10px 8px 3px;font-size:11px;font-weight:600;color:var(--pd-muted);display:flex;align-items:center;gap:4px}
.gg-pd-slabel .chev{font-size:9px;opacity:.7}
.gg-pd-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff;position:relative}
.gg-pd-bar{
  height:44px;min-height:44px;display:grid;grid-template-columns:1fr minmax(200px,320px) 1fr;
  align-items:center;gap:8px;padding:0 14px;flex:0 0 auto;
  background:rgba(250,250,250,.88);border-bottom:1px solid var(--pd-line);
  backdrop-filter:blur(28px) saturate(160%);-webkit-backdrop-filter:blur(28px) saturate(160%);
}
.gg-pd-top-search{
  justify-self:center;width:100%;max-width:300px;height:28px;border-radius:8px;border:0;
  padding:0 10px 0 28px;background:rgba(0,0,0,.06);font-size:12px;color:var(--pd-text);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%236e6e73' stroke-width='1.6'%3E%3Ccircle cx='5' cy='5' r='3.5'/%3E%3Cpath d='M8 8l2.5 2.5' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:9px 50%;
}
.gg-pd-seg{
  justify-self:end;display:inline-flex;padding:2px;border-radius:8px;background:rgba(0,0,0,.06);gap:1px;
}
.gg-pd-seg button{height:24px;padding:0 10px;border-radius:6px;font-size:11px;font-weight:600;color:var(--pd-muted)}
.gg-pd-seg button.on{background:#fff;color:var(--pd-text);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.gg-pd-content{flex:1;min-height:0;overflow:auto;padding:14px 20px 88px;background:#fff}
.gg-pd-h1{margin:0 0 12px;font-size:22px;font-weight:700;letter-spacing:-.02em}
.gg-pd-cats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.gg-pd-cat{
  position:relative;aspect-ratio:1.55;border-radius:14px;padding:10px;overflow:hidden;text-align:left;color:#fff;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);
}
.gg-pd-cat.dark{color:#1d1d1f}
.gg-pd-cat span{position:relative;z-index:1;font-size:12px;font-weight:700;letter-spacing:-.01em;max-width:80%;line-height:1.2;display:block;margin-top:auto}
.gg-pd-cat{display:flex;flex-direction:column;justify-content:flex-end}
.gg-pd-cat .glyph{position:absolute;right:4px;top:2px;width:54%;height:70%;opacity:.88;color:inherit}
.gg-pd-cat .glyph svg{width:100%;height:100%}
.gg-pd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.gg-pd-show{display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:10px;background:#fafafa;border:1px solid var(--pd-line);text-align:left;color:inherit;width:100%}
.gg-pd-show:hover{background:#f3f3f5}
.gg-pd-show img{width:52px;height:52px;border-radius:10px;object-fit:cover;flex:0 0 auto;background:#ddd;box-shadow:0 2px 6px rgba(0,0,0,.1)}
.gg-pd-show strong{display:block;font-size:12px;font-weight:650}
.gg-pd-show .m{font-size:11px;color:var(--pd-muted)}
.gg-pd-hero{display:grid;grid-template-columns:160px 1fr;gap:18px;margin-bottom:18px;align-items:start}
.gg-pd-hero img{width:160px;height:160px;border-radius:12px;object-fit:cover;box-shadow:0 8px 24px rgba(0,0,0,.18);background:#ddd}
.gg-pd-hero h1{margin:0 0 4px;font-size:22px;font-weight:700;letter-spacing:-.02em}
.gg-pd-hero .host{color:var(--pd-purple);font-size:13px;font-weight:600;margin-bottom:6px}
.gg-pd-hero .meta{font-size:10px;letter-spacing:.04em;text-transform:uppercase;color:var(--pd-muted);margin-bottom:8px}
.gg-pd-hero .desc{font-size:12px;line-height:1.45;color:var(--pd-text);max-width:54ch}
.gg-pd-hero .desc a{color:var(--pd-purple);font-weight:650;text-decoration:none}
.gg-pd-actions{display:flex;align-items:center;gap:8px;margin-top:12px}
.gg-pd-actions .primary{height:28px;padding:0 14px;border-radius:999px;background:var(--pd-purple);color:#fff;font-size:12px;font-weight:650;display:inline-flex;align-items:center;gap:6px}
.gg-pd-actions .circle{width:28px;height:28px;border-radius:50%;border:1.5px solid var(--pd-purple);color:var(--pd-purple);display:grid;place-items:center;font-size:12px;font-weight:700}
.gg-pd-sec{display:flex;align-items:center;justify-content:space-between;margin:8px 0 6px}
.gg-pd-sec h2{margin:0;font-size:15px;font-weight:700}
.gg-pd-sec a{color:var(--pd-purple);font-size:12px;font-weight:600;text-decoration:none}
.gg-pd-ep{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:start;padding:12px 0;border-bottom:1px solid var(--pd-line)}
.gg-pd-ep.active{background:rgba(175,82,222,.06);margin:0 -8px;padding-left:8px;padding-right:8px;border-radius:8px}
.gg-pd-ep .date{font-size:10px;letter-spacing:.04em;text-transform:uppercase;color:var(--pd-muted);margin-bottom:2px}
.gg-pd-ep strong{display:block;font-size:13px;font-weight:650;margin-bottom:3px}
.gg-pd-ep .m{font-size:12px;color:var(--pd-muted);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.gg-pd-ep .dur{font-size:11px;color:var(--pd-muted);margin-top:6px;display:flex;align-items:center;gap:8px}
.gg-pd-ep .acts{display:flex;flex-direction:column;gap:4px;align-items:flex-end}
.gg-pd-ep .acts button{height:22px;padding:0 8px;font-size:11px;border-radius:6px;background:rgba(0,0,0,.05);color:var(--pd-text)}
.gg-pd-ep .play-mini{width:22px;height:22px;border-radius:50%;background:var(--pd-purple);color:#fff;display:grid;place-items:center;font-size:9px}
.gg-pd-empty{padding:28px;text-align:center;color:var(--pd-muted);font-size:12px}
.gg-pd-notes{width:100%;min-height:72px;padding:6px 8px;border-radius:6px;border:1px solid var(--pd-line);background:#fafafa;resize:vertical;font-size:12px;margin-top:6px}
.gg-pd-dock{
  position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:5;
  width:min(560px,calc(100% - 28px));height:54px;border-radius:999px;padding:0 12px;
  display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;
  background:rgba(245,245,247,.82);border:1px solid rgba(0,0,0,.08);
  box-shadow:0 10px 28px rgba(0,0,0,.14);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);
}
.gg-pd-transport{display:flex;align-items:center;gap:2px}
.gg-pd-transport button{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#3a3a3c;font-size:11px;font-weight:650}
.gg-pd-transport button:hover{background:rgba(0,0,0,.06)}
.gg-pd-transport [data-play]{width:34px;height:34px;font-size:14px}
.gg-pd-transport .spd{width:auto;padding:0 6px;font-size:11px;border-radius:6px}
.gg-pd-now{display:grid;grid-template-columns:36px 1fr;gap:8px;align-items:center;min-width:0;position:relative;padding:4px 0}
.gg-pd-now-art{width:36px;height:36px;border-radius:6px;overflow:hidden;background:linear-gradient(145deg,#ffe566,#f4a261);flex:0 0 auto}
.gg-pd-now-art img{width:100%;height:100%;object-fit:cover;display:block}
.gg-pd-now-t{font-size:12px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.15}
.gg-pd-now-a{font-size:11px;color:var(--pd-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.15}
.gg-pd-now-seek{position:absolute;left:0;right:0;bottom:0;height:2px;appearance:none;background:transparent;margin:0;padding:0;cursor:pointer}
.gg-pd-now-seek::-webkit-slider-runnable-track{height:2px;background:rgba(0,0,0,.12)}
.gg-pd-now-seek::-webkit-slider-thumb{-webkit-appearance:none;width:0;height:0}
.gg-pd-right{display:flex;align-items:center;gap:4px}
.gg-pd-right button{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:#3a3a3c}
.gg-pd-right button:hover{background:rgba(0,0,0,.06)}
.gg-pd-vol{display:flex;align-items:center;gap:2px;width:78px;color:var(--pd-muted)}
.gg-pd-vol input{flex:1;height:3px;accent-color:#8e8e93}
.gg-pd-hidden{position:absolute;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none}
@media(max-width:900px){.gg-pd-cats{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:820px){.gg-pd-side{width:150px;flex-basis:150px}.gg-pd-hero{grid-template-columns:1fr}.gg-pd-cats{grid-template-columns:repeat(2,minmax(0,1fr))}.gg-pd-bar{grid-template-columns:1fr;height:auto;padding:8px;gap:6px}}`
  );
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function defaultStore() {
  return {
    subscriptions: [],
    notes: {},
    downloaded: {},
    queue: [],
    progress: {},
    saved: [],
    speed: 1,
    lastQuery: "technology",
  };
}

function parseRssEpisodes(xmlText, show) {
  const doc = new DOMParser().parseFromString(xmlText, "text/xml");
  const items = [...doc.querySelectorAll("item")].slice(0, 40);
  return items
    .map((item, index) => {
      const enclosure = item.querySelector("enclosure");
      const title = item.querySelector("title")?.textContent?.trim() || `Episode ${index + 1}`;
      const url =
        enclosure?.getAttribute("url") ||
        item.querySelector("link")?.textContent?.trim() ||
        "";
      const guid = item.querySelector("guid")?.textContent?.trim() || url || `${show.collectionId}-${index}`;
      const desc =
        item.querySelector("description")?.textContent?.trim() ||
        item.querySelector("summary")?.textContent?.trim() ||
        "";
      const durationRaw = item.getElementsByTagName("itunes:duration")[0]?.textContent || "";
      let duration = 0;
      if (durationRaw.includes(":")) {
        const parts = durationRaw.split(":").map(Number);
        duration = parts.reduce((acc, n) => acc * 60 + (Number.isFinite(n) ? n : 0), 0);
      } else duration = Number(durationRaw) || 0;
      const pubDate = item.querySelector("pubDate")?.textContent || "";
      return {
        id: String(guid),
        title,
        url,
        description: desc.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 600),
        duration,
        pubDate,
        showId: String(show.collectionId),
        showTitle: show.collectionName,
        artwork: show.artworkUrl600 || show.artworkUrl100 || "",
      };
    })
    .filter((ep) => ep.url);
}

async function fetchShowEpisodes(show) {
  if (show.feedUrl) {
    try {
      const res = await fetch(show.feedUrl);
      if (res.ok) {
        const text = await res.text();
        const episodes = parseRssEpisodes(text, show);
        if (episodes.length) return episodes;
      }
    } catch {
      /* CORS or network — fall through */
    }
  }
  const data = await fetchJSON(
    `${ITUNES}?term=${encodeURIComponent(show.collectionName)}&media=podcast&entity=podcastEpisode&limit=25`
  );
  return (data.results || [])
    .filter((row) => row.wrapperType === "podcastEpisode" || row.kind === "podcast-episode")
    .map((row) => ({
      id: String(row.trackId || row.episodeGuid || row.previewUrl),
      title: row.trackName || row.collectionName || "Episode",
      url: row.episodeUrl || row.previewUrl || "",
      description: (row.description || "").replace(/<[^>]+>/g, " ").trim().slice(0, 600),
      duration: Number(row.trackTimeMillis) ? row.trackTimeMillis / 1000 : 0,
      pubDate: row.releaseDate || "",
      showId: String(show.collectionId),
      showTitle: show.collectionName,
      artwork: row.artworkUrl600 || show.artworkUrl600 || show.artworkUrl100 || "",
    }))
    .filter((ep) => ep.url);
}

/** @param {HTMLElement} root @param {object} [_api] */
export function mountPodcasts(root, _api = {}) {
  installStyles();

  const store = { ...defaultStore(), ...loadJSON(STORE_KEY, {}) };
  if (!Array.isArray(store.saved)) store.saved = [];
  let tab = "categories";
  let scope = "catalog";
  let query = store.lastQuery || "technology";
  let results = [];
  let loading = false;
  let error = "";
  let activeShow = null;
  let episodes = [];
  let latestEpisodes = [];
  let current = null;
  let queue = Array.isArray(store.queue) ? store.queue : [];
  let speed = Number(store.speed) || 1;
  let sleepMinutes = 0;
  let sleepDeadline = 0;
  let sleepTimer = null;
  let notesDraft = "";
  let sideSearchOpen = false;
  let categoryTitle = "Browse Categories";

  const audio = new Audio();
  audio.preload = "metadata";
  audio.crossOrigin = "anonymous";
  const blobCache = new Map();

  const demoEpisode = {
    id: "demo-malthusian-swerve",
    title: "Malthusian Swerve",
    showTitle: "Hard Fork",
    artwork: "",
    url: "",
    description: "",
    duration: 0,
    pubDate: "2024-03-28",
  };

  root.innerHTML = `
    <div class="gg-pd">
      <aside class="gg-pd-side">
        <button class="gg-pd-search-btn" data-open-side-search type="button">${navIcon("search")}<span>Search</span></button>
        <input class="gg-pd-search-field" data-side-search type="search" placeholder="Search" value="${esc(query)}" />
        <div data-nav></div>
        <div class="gg-pd-slabel">Stations <span class="chev">▾</span></div>
        <button class="gg-pd-sitem" data-new-station type="button">${navIcon("station")}<span>New Station</span></button>
        <div data-subs style="margin-top:6px"></div>
      </aside>
      <main class="gg-pd-main">
        <div class="gg-pd-bar">
          <div></div>
          <input class="gg-pd-top-search" data-top-search type="search" placeholder="Apple Podcasts" />
          <div class="gg-pd-seg" data-scope>
            <button type="button" data-scope-btn="catalog" class="on">Apple Podcasts</button>
            <button type="button" data-scope-btn="library">Library</button>
          </div>
        </div>
        <div class="gg-pd-content" data-content></div>
        <div class="gg-pd-dock">
          <div class="gg-pd-transport">
            <button class="spd" data-cycle-speed type="button" title="Playback speed">${speed}x</button>
            <button data-back15 type="button" title="-15s">↺15</button>
            <button data-play type="button">▶</button>
            <button data-fwd30 type="button" title="+30s">30↻</button>
            <button data-sleep-toggle type="button" title="Sleep timer">☾</button>
          </div>
          <div class="gg-pd-now">
            <div class="gg-pd-now-art" data-player-art></div>
            <div style="min-width:0">
              <div class="gg-pd-now-t" data-now-title>Malthusian Swerve</div>
              <div class="gg-pd-now-a" data-now-show>March 28</div>
            </div>
            <input class="gg-pd-now-seek" data-seek type="range" min="0" max="100" value="0" step="0.1" aria-label="Seek" />
          </div>
          <div class="gg-pd-right">
            <button type="button" data-transcript title="Transcript" aria-label="Transcript">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4h10v7H8l-3 2.5V11H3V4z"/></svg>
            </button>
            <button type="button" data-tab-jump="latest" title="Up Next" aria-label="Up Next">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4.5h10M3 8h10M3 11.5h7"/></svg>
            </button>
            <button type="button" title="AirPlay" aria-label="AirPlay">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 3.5h10v7H3z"/><path d="m5.5 13.5 2.5-3 2.5 3"/></svg>
            </button>
            <div class="gg-pd-vol">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2.5 6.5h2.2L8 3.8v8.4L4.7 9.5H2.5z"/><path d="M10 6.2a3 3 0 0 1 0 3.6"/></svg>
              <input data-vol-ui type="range" min="0" max="1" value="0.8" step="0.01" aria-label="Volume" />
            </div>
          </div>
        </div>
        <div class="gg-pd-hidden">
          <span data-cur></span><span data-dur></span><span data-status></span>
          <select data-sleep>
            <option value="0">Sleep</option>
            <option value="5">5m</option>
            <option value="15">15m</option>
            <option value="30">30m</option>
            <option value="60">60m</option>
          </select>
        </div>
      </main>
    </div>
  `;

  const content = root.querySelector("[data-content]");
  const seek = root.querySelector("[data-seek]");

  function persist() {
    store.queue = queue;
    store.speed = speed;
    store.lastQuery = query;
    saveJSON(STORE_KEY, store);
  }

  function isSubscribed(id) {
    return store.subscriptions.some((s) => String(s.collectionId) === String(id));
  }

  function setStatus(msg) {
    root.querySelector("[data-status]").textContent = msg || "";
  }

  function renderNav() {
    const top = NAV.filter((n) => n.group === "top")
      .map(
        (n) =>
          `<button class="gg-pd-sitem ${tab === n.id ? "active" : ""}" data-tab="${n.id}" type="button">${navIcon(n.icon)}<span>${esc(n.label)}</span></button>`
      )
      .join("");
    const lib = NAV.filter((n) => n.group === "library")
      .map(
        (n) =>
          `<button class="gg-pd-sitem ${tab === n.id || (tab === "show" && n.id === "shows") ? "active" : ""}" data-tab="${n.id}" type="button">${navIcon(n.icon)}<span>${esc(n.label)}</span></button>`
      )
      .join("");
    root.querySelector("[data-nav]").innerHTML = `${top}<div class="gg-pd-slabel">Library <span class="chev">▾</span></div>${lib}`;
    root.querySelector("[data-open-side-search]").classList.toggle("hide", sideSearchOpen);
    root.querySelector("[data-side-search]").classList.toggle("on", sideSearchOpen);
  }

  function renderSubs() {
    root.querySelector("[data-subs]").innerHTML = store.subscriptions
      .slice(0, 8)
      .map(
        (s) => `
      <button class="gg-pd-sitem ${activeShow?.collectionId === s.collectionId ? "active" : ""}" type="button" data-open-sub="${esc(String(s.collectionId))}">
        <img src="${esc(s.artworkUrl100 || "")}" alt="" />
        <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.collectionName)}</span>
      </button>`
      )
      .join("");
  }

  async function searchPodcasts(term = query) {
    query = term.trim() || "podcast";
    loading = true;
    error = "";
    tab = "search";
    setStatus("Searching…");
    render();
    try {
      const data = await fetchJSON(`${ITUNES}?term=${encodeURIComponent(query)}&media=podcast&entity=podcast&limit=24`);
      results = (data.results || []).filter((r) => r.collectionId);
      setStatus(`${results.length} shows`);
    } catch (err) {
      error = err.message || "Search failed";
      results = [];
      setStatus(error);
    } finally {
      loading = false;
      persist();
      render();
    }
  }

  async function openCategory(cat) {
    categoryTitle = cat.label;
    query = cat.query;
    loading = true;
    error = "";
    tab = "search";
    setStatus("Loading…");
    render();
    try {
      const data = await fetchJSON(`${ITUNES}?term=${encodeURIComponent(cat.query)}&media=podcast&entity=podcast&limit=24`);
      results = (data.results || []).filter((r) => r.collectionId);
    } catch (err) {
      error = err.message || "Could not load category";
      results = [];
    } finally {
      loading = false;
      render();
    }
  }

  async function openShow(show) {
    activeShow = show;
    tab = "show";
    episodes = [];
    loading = true;
    setStatus("Loading episodes…");
    render();
    try {
      episodes = await fetchShowEpisodes(show);
      setStatus(`${episodes.length} episodes`);
    } catch (err) {
      error = err.message || "Could not load episodes";
      setStatus(error);
      showDesktopToast(error);
    } finally {
      loading = false;
      render();
    }
  }

  async function loadLatest() {
    latestEpisodes = [];
    if (!store.subscriptions.length) return;
    loading = true;
    render();
    try {
      const bags = await Promise.all(
        store.subscriptions.slice(0, 6).map(async (show) => {
          try {
            return (await fetchShowEpisodes(show)).slice(0, 3);
          } catch {
            return [];
          }
        })
      );
      latestEpisodes = bags.flat().sort((a, b) => new Date(b.pubDate || 0) - new Date(a.pubDate || 0));
    } finally {
      loading = false;
      render();
    }
  }

  function episodeSource(ep) {
    if (blobCache.has(ep.id)) return blobCache.get(ep.id);
    if (store.downloaded[ep.id]?.objectUrl) return store.downloaded[ep.id].objectUrl;
    return ep.url;
  }

  async function playEpisode(ep, { enqueue = true } = {}) {
    if (!ep?.url) {
      showDesktopToast("No playable audio for this episode");
      return;
    }
    current = ep;
    notesDraft = store.notes[ep.id] || "";
    if (enqueue && !queue.some((q) => q.id === ep.id)) queue = [...queue, ep];
    const savedProgress = store.progress[ep.id] || 0;
    audio.playbackRate = speed;
    try {
      audio.src = proxied(episodeSource(ep));
      audio.load();
      if (savedProgress > 5) audio.currentTime = savedProgress;
      await audio.play();
      setStatus(`Playing · ${speed}×`);
    } catch (err) {
      showDesktopToast(err.message || "Playback blocked");
    }
    persist();
    renderPlayer();
    render();
  }

  async function markDownloaded(ep) {
    if (store.downloaded[ep.id]) {
      showDesktopToast("Already marked downloaded");
      return;
    }
    setStatus("Caching episode…");
    try {
      const res = await fetch(ep.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      blobCache.set(ep.id, objectUrl);
      store.downloaded[ep.id] = {
        id: ep.id,
        title: ep.title,
        showTitle: ep.showTitle,
        artwork: ep.artwork,
        size: blob.size,
        objectUrl,
        cachedAt: Date.now(),
        url: ep.url,
      };
      persist();
      showDesktopToast("Episode cached");
      setStatus("Downloaded");
    } catch {
      store.downloaded[ep.id] = {
        id: ep.id,
        title: ep.title,
        showTitle: ep.showTitle,
        artwork: ep.artwork,
        size: 0,
        cachedAt: Date.now(),
        url: ep.url,
        stub: true,
      };
      persist();
      showDesktopToast("Marked downloaded (stream URL — blob cache blocked by CORS)");
    }
    render();
  }

  function clearSleep() {
    if (sleepTimer) clearInterval(sleepTimer);
    sleepTimer = null;
    sleepDeadline = 0;
  }

  function armSleep(minutes) {
    clearSleep();
    sleepMinutes = minutes;
    if (!minutes) return;
    sleepDeadline = Date.now() + minutes * 60_000;
    sleepTimer = setInterval(() => {
      if (!root.isConnected) {
        clearSleep();
        return;
      }
      if (Date.now() >= sleepDeadline) {
        audio.pause();
        clearSleep();
        showDesktopToast("Sleep timer ended");
        renderPlayer();
      } else {
        renderPlayer();
      }
    }, 1000);
  }

  function showCard(show) {
    const sub = isSubscribed(show.collectionId);
    return `
      <button class="gg-pd-show" type="button" data-open-show='${esc(
        JSON.stringify({
          collectionId: show.collectionId,
          collectionName: show.collectionName,
          artistName: show.artistName,
          artworkUrl100: show.artworkUrl100,
          artworkUrl600: show.artworkUrl600,
          feedUrl: show.feedUrl,
        })
      )}'>
        <img src="${esc(show.artworkUrl600 || show.artworkUrl100 || "")}" alt="" />
        <div style="min-width:0">
          <strong>${esc(show.collectionName)}</strong>
          <div class="m">${esc(show.artistName || "")}${sub ? " · Subscribed" : ""}</div>
        </div>
      </button>`;
  }

  function episodeRow(ep) {
    const dl = !!store.downloaded[ep.id];
    const active = current?.id === ep.id;
    const date = ep.pubDate ? new Date(ep.pubDate) : null;
    const dateLabel =
      date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString(undefined, { month: "short", day: "numeric" }).toUpperCase()
        : "EPISODE";
    const saved = store.saved.some((s) => s.id === ep.id);
    return `
      <div class="gg-pd-ep ${active ? "active" : ""}">
        <div style="min-width:0">
          <div class="date">${esc(dateLabel)}</div>
          <strong>${esc(ep.title)}</strong>
          <div class="m">${esc((ep.description || ep.showTitle || "").slice(0, 160))}</div>
          <div class="dur">
            <button class="play-mini" data-play-ep='${esc(JSON.stringify(ep))}' type="button">▶</button>
            ${formatTime(ep.duration || 0)}
            ${dl ? " · Downloaded" : ""}
            ${saved ? " · Saved" : ""}
          </div>
        </div>
        <div class="acts">
          <button data-queue-ep='${esc(JSON.stringify(ep))}' type="button">Queue</button>
          <button data-save-ep='${esc(JSON.stringify(ep))}' type="button">${saved ? "Saved" : "Save"}</button>
          <button data-dl-ep='${esc(JSON.stringify(ep))}' type="button">${dl ? "Cached" : "Get"}</button>
        </div>
      </div>`;
  }

  function categoriesView() {
    return `
      <h1 class="gg-pd-h1">Browse Categories</h1>
      <div class="gg-pd-cats">
        ${CATEGORIES.map(
          (c) => `
          <button class="gg-pd-cat ${c.dark ? "dark" : ""}" type="button" data-cat="${esc(c.id)}" style="background:${esc(c.color)}">
            <div class="glyph">${catGlyph(c.icon)}</div>
            <span>${esc(c.label)}</span>
          </button>`
        ).join("")}
      </div>`;
  }

  function render() {
    renderNav();
    renderSubs();
    root.querySelectorAll("[data-scope-btn]").forEach((btn) => {
      btn.classList.toggle("on", btn.dataset.scopeBtn === scope);
    });

    if (loading && tab === "show" && !episodes.length) {
      content.innerHTML = `<div class="gg-pd-empty">Loading episodes…</div>`;
      renderPlayer();
      return;
    }

    if (tab === "categories") {
      content.innerHTML = categoriesView();
    } else if (tab === "home" || tab === "new") {
      const heading = tab === "home" ? "Home" : "New & Noteworthy";
      content.innerHTML = `
        <h1 class="gg-pd-h1">${heading}</h1>
        <div class="gg-pd-grid">${results.map(showCard).join("") || `<div class="gg-pd-empty">${loading ? "Loading…" : error || "Searching Apple Podcasts…"}</div>`}</div>`;
      if (!results.length && !loading) searchPodcasts(tab === "home" ? "popular podcasts" : "new podcasts");
    } else if (tab === "search") {
      content.innerHTML = `
        <h1 class="gg-pd-h1">${esc(categoryTitle === "Browse Categories" ? `Results for “${query}”` : categoryTitle)}</h1>
        <div class="gg-pd-grid">${results.map(showCard).join("") || `<div class="gg-pd-empty">${loading ? "Loading…" : error || "No shows found."}</div>`}</div>`;
    } else if (tab === "shows" || (tab === "recent" && scope === "library")) {
      const list = store.subscriptions;
      content.innerHTML = `
        <h1 class="gg-pd-h1">${tab === "recent" ? "Recently Updated" : "Shows"}</h1>
        <div class="gg-pd-grid">${list.map(showCard).join("") || `<div class="gg-pd-empty">Subscribe to shows from Categories or Search.</div>`}</div>`;
    } else if (tab === "channels") {
      content.innerHTML = `
        <h1 class="gg-pd-h1">Channels</h1>
        <div class="gg-pd-empty">Follow shows to build your channels shelf.</div>`;
    } else if (tab === "saved") {
      content.innerHTML = `
        <h1 class="gg-pd-h1">Saved</h1>
        <div>${store.saved.map(episodeRow).join("") || `<div class="gg-pd-empty">Save episodes from a show page.</div>`}</div>`;
    } else if (tab === "downloads") {
      const list = Object.values(store.downloaded).map((d) => ({
        id: d.id,
        title: d.title,
        url: d.objectUrl || d.url,
        description: d.stub ? "Marked downloaded (no blob)" : `Cached ${Math.round((d.size || 0) / 1024)} KB`,
        duration: 0,
        showTitle: d.showTitle,
        artwork: d.artwork,
      }));
      content.innerHTML = `<h1 class="gg-pd-h1">Downloaded</h1><div>${list.map(episodeRow).join("") || `<div class="gg-pd-empty">No downloads yet.</div>`}</div>`;
    } else if (tab === "latest") {
      content.innerHTML = `
        <h1 class="gg-pd-h1">Latest Episodes</h1>
        <div>${(latestEpisodes.length ? latestEpisodes : queue).map(episodeRow).join("") || `<div class="gg-pd-empty">${loading ? "Loading…" : "Subscribe to shows to see latest episodes."}</div>`}</div>`;
    } else if (tab === "show" && activeShow) {
      const sub = isSubscribed(activeShow.collectionId);
      const latest = episodes[0];
      content.innerHTML = `
        <div class="gg-pd-hero">
          <img src="${esc(activeShow.artworkUrl600 || activeShow.artworkUrl100 || "")}" alt="" />
          <div>
            <h1>${esc(activeShow.collectionName)}</h1>
            <div class="host">${esc(activeShow.artistName || "Podcast")}</div>
            <div class="meta">Podcast · Updated regularly</div>
            <div class="desc">${esc((episodes[0]?.description || "Episodes from Apple Podcasts search and open RSS feeds.").slice(0, 220))} <a href="#" data-more>MORE</a></div>
            <div class="gg-pd-actions">
              <button class="primary" type="button" data-play-latest ${latest ? "" : "disabled"}>▶ Latest Episode</button>
              <button class="circle" type="button" data-toggle-sub title="${sub ? "Unsubscribe" : "Subscribe"}">${sub ? "✓" : "+"}</button>
              <button class="circle" type="button" data-tab="categories" title="Back">···</button>
            </div>
          </div>
        </div>
        <div class="gg-pd-sec"><h2>Episodes</h2><a href="#" data-see-all>See All</a></div>
        <div>${episodes.map(episodeRow).join("") || `<div class="gg-pd-empty">No episodes found.</div>`}</div>
        ${
          current
            ? `<div style="margin-top:14px;padding:10px;border-radius:10px;background:#fafafa;border:1px solid var(--pd-line)">
                <div style="font-size:11px;color:var(--pd-muted)">Episode notes</div>
                <textarea class="gg-pd-notes" data-notes placeholder="Private notes">${esc(notesDraft)}</textarea>
                <button type="button" data-save-notes style="height:24px;padding:0 10px;font-size:11px;border-radius:6px;background:var(--pd-purple);color:#fff;margin-top:6px">Save</button>
              </div>`
            : ""
        }`;
    } else {
      content.innerHTML = categoriesView();
    }
    renderPlayer();
  }

  function renderPlayer() {
    const art = root.querySelector("[data-player-art]");
    const ep = current || demoEpisode;
    if (ep?.artwork) {
      art.innerHTML = `<img src="${esc(ep.artwork)}" alt="" />`;
    } else {
      art.innerHTML = "";
    }
    const date = ep?.pubDate ? new Date(ep.pubDate) : null;
    const dateLabel =
      date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString(undefined, { month: "long", day: "numeric" })
        : ep?.showTitle || "Apple Podcasts";
    root.querySelector("[data-now-title]").textContent = ep?.title || "Select an episode";
    root.querySelector("[data-now-show]").textContent = sleepDeadline
      ? `Sleep ${formatTime(Math.max(0, (sleepDeadline - Date.now()) / 1000))}`
      : dateLabel;
    root.querySelector("[data-play]").textContent = audio.paused ? "▶" : "❚❚";
    root.querySelector("[data-cycle-speed]").textContent = `${speed}x`;
    const duration = Number.isFinite(audio.duration) ? audio.duration : current?.duration || 0;
    const cur = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    seek.max = String(duration || 100);
    seek.value = String(duration ? cur : 0);
    root.querySelector("[data-cur]").textContent = formatTime(cur);
    root.querySelector("[data-dur]").textContent = formatTime(duration);
  }

  function parseJsonAttr(el, name) {
    try {
      return JSON.parse(el.getAttribute(name));
    } catch {
      return null;
    }
  }

  root.addEventListener("click", async (event) => {
    if (event.target.closest("[data-open-side-search]")) {
      sideSearchOpen = true;
      renderNav();
      root.querySelector("[data-side-search]").focus();
      return;
    }
    const tabBtn = event.target.closest("[data-tab]");
    if (tabBtn?.dataset.tab) {
      tab = tabBtn.dataset.tab;
      categoryTitle = "Browse Categories";
      if (tab === "home" || tab === "new") {
        results = [];
        searchPodcasts(tab === "home" ? "popular podcasts" : "new podcasts");
      } else if (tab === "latest") {
        loadLatest();
      } else if (tab === "categories") {
        render();
      } else {
        render();
      }
      return;
    }
    if (event.target.closest("[data-tab-jump]")) {
      tab = event.target.closest("[data-tab-jump]").dataset.tabJump;
      if (tab === "latest") loadLatest();
      else render();
      return;
    }
    const scopeBtn = event.target.closest("[data-scope-btn]");
    if (scopeBtn) {
      scope = scopeBtn.dataset.scopeBtn;
      if (scope === "library") tab = "shows";
      else tab = "categories";
      render();
      return;
    }
    const catBtn = event.target.closest("[data-cat]");
    if (catBtn) {
      const cat = CATEGORIES.find((c) => c.id === catBtn.dataset.cat);
      if (cat) openCategory(cat);
      return;
    }
    if (event.target.closest("[data-new-station]")) {
      showDesktopToast("Create a station from shows you follow");
      return;
    }
    const openShowBtn = event.target.closest("[data-open-show]");
    if (openShowBtn) {
      const show = parseJsonAttr(openShowBtn, "data-open-show");
      if (show) openShow(show);
      return;
    }
    const openSub = event.target.closest("[data-open-sub]");
    if (openSub) {
      const show = store.subscriptions.find((s) => String(s.collectionId) === openSub.dataset.openSub);
      if (show) openShow(show);
      return;
    }
    if (event.target.closest("[data-toggle-sub]") && activeShow) {
      if (isSubscribed(activeShow.collectionId)) {
        store.subscriptions = store.subscriptions.filter((s) => String(s.collectionId) !== String(activeShow.collectionId));
        showDesktopToast("Unsubscribed");
      } else {
        store.subscriptions = [...store.subscriptions, activeShow];
        showDesktopToast("Subscribed");
      }
      persist();
      render();
      return;
    }
    const playEp = event.target.closest("[data-play-ep]");
    if (playEp) {
      const ep = parseJsonAttr(playEp, "data-play-ep");
      if (ep) playEpisode(ep);
      return;
    }
    const queueEp = event.target.closest("[data-queue-ep]");
    if (queueEp) {
      const ep = parseJsonAttr(queueEp, "data-queue-ep");
      if (ep && !queue.some((q) => q.id === ep.id)) {
        queue = [...queue, ep];
        persist();
        showDesktopToast("Added to queue");
        render();
      }
      return;
    }
    const saveEp = event.target.closest("[data-save-ep]");
    if (saveEp) {
      const ep = parseJsonAttr(saveEp, "data-save-ep");
      if (ep) {
        if (store.saved.some((s) => s.id === ep.id)) store.saved = store.saved.filter((s) => s.id !== ep.id);
        else store.saved = [...store.saved, ep];
        persist();
        render();
      }
      return;
    }
    const dlEp = event.target.closest("[data-dl-ep]");
    if (dlEp) {
      const ep = parseJsonAttr(dlEp, "data-dl-ep");
      if (ep) markDownloaded(ep);
      return;
    }
    if (event.target.closest("[data-play-latest]") && episodes[0]) {
      playEpisode(episodes[0]);
      return;
    }
    if (event.target.closest("[data-play]")) {
      if (!current) {
        if (queue[0]) playEpisode(queue[0]);
        else showDesktopToast("Pick an episode to play");
        return;
      }
      if (audio.paused) audio.play().catch((err) => showDesktopToast(err.message));
      else audio.pause();
      renderPlayer();
      return;
    }
    if (event.target.closest("[data-back15]")) {
      audio.currentTime = Math.max(0, audio.currentTime - 15);
      return;
    }
    if (event.target.closest("[data-fwd30]")) {
      audio.currentTime = Math.min(audio.duration || audio.currentTime + 30, audio.currentTime + 30);
      return;
    }
    if (event.target.closest("[data-cycle-speed]")) {
      const speeds = [0.75, 1, 1.25, 1.5, 2];
      const idx = speeds.indexOf(speed);
      speed = speeds[(idx + 1) % speeds.length];
      audio.playbackRate = speed;
      persist();
      renderPlayer();
      return;
    }
    if (event.target.closest("[data-sleep-toggle]")) {
      const next = sleepMinutes ? 0 : 15;
      root.querySelector("[data-sleep]").value = String(next);
      armSleep(next);
      showDesktopToast(next ? `Sleep in ${next}m` : "Sleep timer off");
      renderPlayer();
      return;
    }
    if (event.target.closest("[data-transcript]")) {
      showDesktopToast(current ? `Transcript · ${current.title}` : "Transcript unavailable");
      return;
    }
    if (event.target.closest("[data-save-notes]") && current) {
      store.notes[current.id] = root.querySelector("[data-notes]")?.value || "";
      notesDraft = store.notes[current.id];
      persist();
      showDesktopToast("Notes saved");
    }
  });

  root.querySelector("[data-side-search]").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      categoryTitle = "Browse Categories";
      searchPodcasts(event.target.value);
    }
    if (event.key === "Escape") {
      sideSearchOpen = false;
      renderNav();
    }
  });
  root.querySelector("[data-top-search]").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      categoryTitle = "Browse Categories";
      searchPodcasts(event.target.value);
    }
  });
  root.querySelector("[data-sleep]").addEventListener("change", (event) => {
    armSleep(Number(event.target.value) || 0);
  });
  root.querySelector("[data-vol-ui]")?.addEventListener("input", (event) => {
    audio.volume = Number(event.target.value);
  });
  seek.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value);
  });
  content.addEventListener("input", (event) => {
    if (event.target.matches("[data-notes]")) notesDraft = event.target.value;
  });

  audio.addEventListener("timeupdate", () => {
    if (current) {
      store.progress[current.id] = audio.currentTime;
      if (Math.floor(audio.currentTime) % 5 === 0) persist();
    }
    renderPlayer();
  });
  audio.addEventListener("play", renderPlayer);
  audio.addEventListener("pause", renderPlayer);
  audio.addEventListener("ended", () => {
    const idx = queue.findIndex((q) => q.id === current?.id);
    const next = queue[idx + 1];
    if (next) playEpisode(next, { enqueue: false });
    else renderPlayer();
  });

  render();
}
