import { esc, loadJSON, saveJSON, showDesktopToast, ensureStyle, openDesktopApp } from "./shared.js";
import { APPS } from "../apps-meta.js";
import { startJob, updateJob, finishJob } from "../shell/jobs.js";

const STORE_KEY = "gg-appstore-v1";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "productivity", label: "Productivity" },
  { id: "creativity", label: "Creativity" },
  { id: "entertainment", label: "Entertainment" },
  { id: "utilities", label: "Utilities" },
  { id: "system", label: "System" },
];

const CATEGORY_MAP = {
  finder: "system",
  launchpad: "system",
  safari: "utilities",
  mail: "productivity",
  facetime: "utilities",
  messages: "productivity",
  maps: "utilities",
  photos: "creativity",
  contacts: "productivity",
  calendar: "productivity",
  reminders: "productivity",
  notes: "productivity",
  freeform: "creativity",
  keynote: "creativity",
  numbers: "productivity",
  pages: "productivity",
  music: "entertainment",
  podcasts: "entertainment",
  tv: "entertainment",
  appstore: "system",
  settings: "system",
  preview: "utilities",
  calculator: "utilities",
  terminal: "utilities",
  weather: "utilities",
  clock: "utilities",
  stocks: "utilities",
  activity: "utilities",
  siri: "system",
  cad: "creativity",
  trash: "system",
  textedit: "productivity",
};

const TAGLINES = {
  music: "Listen. Discover. Replay.",
  tv: "Watch movies and shows on your Mac.",
  photos: "Your library, beautifully organized.",
  safari: "A browser built for the Mac.",
  mail: "Powerful email for everyday work.",
  messages: "iMessage on the desktop.",
  notes: "Capture ideas across devices.",
  cad: "Precision modeling for the web.",
  keynote: "Presentations that look cinematic.",
  numbers: "Spreadsheets with style.",
  pages: "Documents that read like print.",
  freeform: "A flexible canvas for brainstorming.",
  podcasts: "Shows worth listening to.",
  maps: "Explore the world around you.",
  calendar: "Your schedule at a glance.",
  reminders: "Never forget a thing.",
  settings: "Personalize Golden Gate OS.",
  finder: "Organize files and folders.",
  facetime: "Video calls that feel present.",
  contacts: "People you know, in one place.",
  weather: "Conditions across the bay.",
  stocks: "Markets, charts, and watchlists.",
  clock: "World Clock, Alarms, and Timers.",
  terminal: "Command line for power users.",
  preview: "View and mark up documents.",
  calculator: "Quick math on the desktop.",
  activity: "See what’s using your Mac.",
  siri: "Ask anything, right on the desktop.",
  textedit: "Simple rich-text writing.",
  appstore: "Discover apps for Golden Gate.",
};

const CHART_LABEL = {
  music: "Music",
  tv: "Entertainment",
  photos: "Photo & Video",
  safari: "Utilities",
  mail: "Productivity",
  messages: "Social Networking",
  notes: "Productivity",
  cad: "Graphics & Design",
  keynote: "Productivity",
  numbers: "Productivity",
  pages: "Productivity",
  freeform: "Productivity",
  podcasts: "Entertainment",
  maps: "Navigation",
  calendar: "Productivity",
  reminders: "Productivity",
  settings: "Utilities",
  finder: "Utilities",
  facetime: "Social Networking",
  contacts: "Productivity",
  weather: "Weather",
  stocks: "Finance",
  clock: "Utilities",
  terminal: "Developer Tools",
  preview: "Utilities",
  calculator: "Utilities",
  activity: "Utilities",
  siri: "Utilities",
  textedit: "Productivity",
  appstore: "Utilities",
};

const EDITORIAL = [
  {
    id: "glass",
    kicker: "GET STARTED",
    title: "Liquid Glass Apps",
    subtitle: "Music, TV, and System Settings — refined for Golden Gate.",
    app: "music",
    gradient: "linear-gradient(145deg,#1a1a2e 0%,#0a84ff 48%,#5e5ce6 100%)",
  },
  {
    id: "cad",
    kicker: "FEATURED APP",
    title: "GateCAD",
    subtitle: "Precision modeling for the web desktop.",
    app: "cad",
    gradient: "linear-gradient(145deg,#2c1810 0%,#ff9f0a 50%,#ff375f 100%)",
  },
  {
    id: "arcade",
    kicker: "COLLECTION",
    title: "Play Tonight",
    subtitle: "Movies and sample streams in Apple TV.",
    app: "tv",
    gradient: "linear-gradient(145deg,#06281a 0%,#30d158 45%,#64d2ff 100%)",
  },
  {
    id: "create",
    kicker: "HAPPENING NOW",
    title: "Make Something",
    subtitle: "Keynote, Freeform, Photos, and Pages.",
    app: "keynote",
    gradient: "linear-gradient(145deg,#1c1030 0%,#bf5af2 50%,#ff2d55 100%)",
  },
];

const ICO = {
  discover: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M8 1.6l1.85 3.75 4.15.6-3 2.92.71 4.13L8 11.45l-3.71 1.95.71-4.13-3-2.92 4.15-.6L8 1.6z"/></svg>`,
  arcade: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><rect x="3.2" y="2.2" width="3.2" height="7.2" rx="1.2"/><path d="M4.8 9.4v3.2M3.4 12.6h2.8"/><circle cx="11.2" cy="5.2" r="2.4"/><path d="M11.2 7.6v4.2M9.6 11.8h3.2"/></svg>`,
  create: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 12.8l1.1-3.9L11.6 1.6l2.8 2.8-7.3 7.3-3.9 1.1z"/><path d="M10.2 3l2.8 2.8"/></svg>`,
  work: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2.2L6.8 8.2l-.4 4.2 3.6-1.8L14 2.2z"/><path d="M6.8 8.2l7.2-6"/><path d="M6.4 12.4L3.6 13.6l1-2.6"/></svg>`,
  play: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8.2 2.2l4.4 4.2-2.2.6.8 4.8-3.2-2.4-3.2 2.4.8-4.8-2.2-.6L8.2 2.2z"/><path d="M8 13.4v.8"/></svg>`,
  develop: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.6 2.4l1.2 1.2-5.8 5.8-1.6.4.4-1.6 5.8-5.8z"/><path d="M10.4 3.6l2 2"/><path d="M3.2 12.2l2.2-2.2"/><path d="M11.6 2.8a1.6 1.6 0 012.2 2.2"/></svg>`,
  categories: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.2" y="2.2" width="5" height="5" rx="1.1"/><rect x="8.8" y="2.2" width="5" height="5" rx="1.1"/><rect x="2.2" y="8.8" width="5" height="5" rx="1.1"/><rect x="8.8" y="8.8" width="5" height="5" rx="1.1"/></svg>`,
  updates: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 9.2V12a1.2 1.2 0 001.2 1.2h7.2A1.2 1.2 0 0012.8 12V9.2"/><path d="M8 2.6v7"/><path d="M5.4 7.2L8 9.8l2.6-2.6"/></svg>`,
  back: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5L5.5 8 10 12.5"/></svg>`,
  share: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2v7.2"/><path d="M5.4 4.6L8 2.2l2.6 2.4"/><path d="M3.2 8.4v4.2A1.2 1.2 0 004.4 13.8h7.2a1.2 1.2 0 001.2-1.2V8.4"/></svg>`,
  mac: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><rect x="2.2" y="3.2" width="11.6" height="7.6" rx="1.2"/><path d="M1.6 12.8h12.8"/><path d="M6.4 10.8h3.2"/></svg>`,
};

const STYLE = `
.gg-as{--as-blue:#007aff;--as-text:#1d1d1f;--as-muted:#6e6e73;--as-line:rgba(0,0,0,.08);--as-soft:#f5f5f7;width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:var(--as-text);font-size:12px;line-height:1.25;background:#fff}
.gg-as *{box-sizing:border-box}
.gg-as button,.gg-as input{font:inherit;color:inherit}
.gg-as button{border:0;cursor:pointer;background:transparent}
.gg-as-side{
  width:176px;flex:0 0 176px;padding:8px 10px 12px;overflow:auto;display:flex;flex-direction:column;gap:1px;
  background:rgba(246,246,246,.78);
  backdrop-filter:blur(40px) saturate(180%);-webkit-backdrop-filter:blur(40px) saturate(180%);
  border-right:1px solid rgba(0,0,0,.06);
}
.gg-as-search{
  height:28px;margin:2px 0 10px;padding:0 8px 0 28px;border-radius:7px;font-size:12px;width:100%;
  border:0;background:rgba(0,0,0,.06);outline:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%236e6e73' stroke-width='1.6'%3E%3Ccircle cx='5' cy='5' r='3.5'/%3E%3Cpath d='M8 8l2.5 2.5' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:9px 50%;
}
.gg-as-sitem{
  width:100%;display:flex;align-items:center;gap:9px;padding:6px 9px;border-radius:8px;
  font-size:12.5px;font-weight:500;text-align:left;color:var(--as-text);
}
.gg-as-sitem:hover{background:rgba(0,0,0,.05)}
.gg-as-sitem.active{background:rgba(0,0,0,.08)}
.gg-as-sitem .ico{width:15px;height:15px;flex:0 0 auto;color:#1d1d1f;display:grid;place-items:center}
.gg-as-sitem .ico svg{width:15px;height:15px;display:block}
.gg-as-profile{
  margin-top:auto;padding:12px 6px 2px;display:flex;align-items:center;gap:10px;
  border-top:1px solid var(--as-line);
}
.gg-as-avatar{
  width:34px;height:34px;border-radius:50%;flex:0 0 auto;overflow:hidden;
  background:
    radial-gradient(circle at 50% 28%,#5c4033 0 18%,transparent 19%),
    radial-gradient(circle at 50% 72%,#2b1d4e 0 42%,transparent 43%),
    linear-gradient(160deg,#c4b5fd,#7c3aed 55%,#4c1d95);
  box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.12);
}
.gg-as-avatar::after{
  content:"";display:block;width:100%;height:100%;
  background:
    radial-gradient(ellipse 42% 36% at 50% 38%,#f6c7a8 0 70%,transparent 71%),
    radial-gradient(ellipse 70% 40% at 50% 8%,#1a120c 0 55%,transparent 56%);
}
.gg-as-pname{font-size:12.5px;font-weight:650;letter-spacing:-.01em;line-height:1.15}
.gg-as-pbal{font-size:11px;color:var(--as-muted);margin-top:1px}
.gg-as-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff}
.gg-as-bar{
  height:42px;min-height:42px;display:flex;align-items:center;gap:8px;padding:0 14px;flex:0 0 auto;
  background:rgba(250,250,250,.72);border-bottom:1px solid transparent;
}
.gg-as-bar.bordered{border-bottom-color:var(--as-line)}
.gg-as-bar .spacer{flex:1}
.gg-as-bar .cnt{font-size:11px;color:var(--as-muted)}
.gg-as-tool{
  width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#3a3a3c;
  background:rgba(0,0,0,.06);
}
.gg-as-tool:hover{background:rgba(0,0,0,.1)}
.gg-as-tool svg{width:14px;height:14px;display:block}
.gg-as-content{flex:1;min-height:0;overflow:auto;padding:10px 22px 28px;background:#fff}
.gg-as-date{font-size:11px;font-weight:650;letter-spacing:.08em;color:var(--as-muted);margin:2px 0 4px}
.gg-as-head{margin:0 0 14px;font-size:28px;font-weight:750;letter-spacing:-.035em}
.gg-as-hero{
  width:100%;min-height:220px;border-radius:16px;padding:22px 24px;margin-bottom:14px;color:#fff;text-align:left;
  position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;
  box-shadow:0 10px 28px rgba(0,0,0,.14);
}
.gg-as-hero::after{
  content:"";position:absolute;inset:0;
  background:linear-gradient(180deg,transparent 20%,rgba(0,0,0,.45) 100%);
  pointer-events:none;
}
.gg-as-hero > *{position:relative;z-index:1}
.gg-as-hero .k{font-size:11px;font-weight:700;letter-spacing:.08em;opacity:.9;margin-bottom:6px}
.gg-as-hero h3{margin:0;font-size:30px;font-weight:750;letter-spacing:-.03em;max-width:16ch;line-height:1.05}
.gg-as-hero p{margin:8px 0 14px;font-size:13px;opacity:.92;max-width:38ch;line-height:1.35}
.gg-as-hero .pill{
  align-self:flex-start;display:inline-flex;align-items:center;gap:8px;padding:5px 10px 5px 5px;
  border-radius:999px;background:rgba(255,255,255,.18);backdrop-filter:blur(12px);font-size:11px;font-weight:600;
}
.gg-as-hero .pill img{width:22px;height:22px;border-radius:6px;object-fit:cover}
.gg-as-mid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:22px}
.gg-as-midcard{
  min-height:168px;border-radius:16px;padding:16px;text-align:left;color:#fff;
  display:flex;flex-direction:column;justify-content:flex-end;position:relative;overflow:hidden;
  box-shadow:0 8px 22px rgba(0,0,0,.12);
}
.gg-as-midcard::after{
  content:"";position:absolute;inset:0;
  background:linear-gradient(180deg,transparent 30%,rgba(0,0,0,.42));
  pointer-events:none;
}
.gg-as-midcard > *{position:relative;z-index:1}
.gg-as-midcard .k{font-size:10px;font-weight:700;letter-spacing:.07em;opacity:.88;margin-bottom:4px}
.gg-as-midcard h3{margin:0;font-size:20px;font-weight:700;letter-spacing:-.02em}
.gg-as-midcard p{margin:6px 0 0;font-size:12px;opacity:.92;line-height:1.35;max-width:28ch}
.gg-as-h{margin:0 0 6px;font-size:20px;font-weight:700;letter-spacing:-.02em;display:flex;align-items:baseline;justify-content:space-between}
.gg-as-h a{font-size:13px;font-weight:600;color:var(--as-blue);text-decoration:none}
.gg-as-list{display:flex;flex-direction:column}
.gg-as-row{
  display:grid;grid-template-columns:58px 1fr auto;gap:12px;align-items:center;
  padding:10px 0;border-bottom:1px solid var(--as-line);text-align:left;color:inherit;cursor:pointer;
}
.gg-as-row:last-child{border-bottom:0}
.gg-as-icon{width:58px;height:58px;border-radius:13px;object-fit:cover;background:#eee;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.gg-as-row strong{display:block;font-size:13px;font-weight:650;letter-spacing:-.01em}
.gg-as-row .m{font-size:11.5px;color:var(--as-muted);margin-top:1px}
.gg-as-get{
  min-width:62px;height:26px;padding:0 14px;border-radius:13px;font-size:12px;font-weight:700;
  background:rgba(0,122,255,.12);color:var(--as-blue);
}
.gg-as-get.primary{background:var(--as-blue);color:#fff}
.gg-as-get:disabled{opacity:.55}
.gg-as-get.lg{min-width:72px;height:28px;padding:0 18px;border-radius:14px;font-size:13px}
.gg-as-progress{height:3px;border-radius:99px;background:rgba(0,0,0,.08);overflow:hidden;margin-top:5px}
.gg-as-progress>span{display:block;height:100%;background:var(--as-blue);width:0}
.gg-as-tabs{display:flex;gap:4px;margin-bottom:12px;flex-wrap:wrap}
.gg-as-tab{height:26px;padding:0 11px;border-radius:7px;font-size:11px;background:rgba(0,0,0,.05)}
.gg-as-tab.on{background:rgba(0,122,255,.14);color:var(--as-blue);font-weight:600}
.gg-as-detail{max-width:920px}
.gg-as-dhead{display:flex;gap:18px;align-items:flex-start;padding:4px 0 16px}
.gg-as-dicon{
  width:108px;height:108px;border-radius:24px;object-fit:cover;flex:0 0 auto;background:#eee;
  box-shadow:0 6px 18px rgba(0,0,0,.16), inset 0 0 0 0.5px rgba(0,0,0,.08);
}
.gg-as-dmeta{min-width:0;flex:1;padding-top:4px}
.gg-as-dmeta h1{margin:0;font-size:28px;font-weight:750;letter-spacing:-.03em;line-height:1.1}
.gg-as-dmeta .sub{margin:5px 0 12px;font-size:14px;color:var(--as-muted);font-weight:500}
.gg-as-ribbon{
  display:grid;grid-template-columns:repeat(6,minmax(0,1fr));
  border-top:1px solid var(--as-line);border-bottom:1px solid var(--as-line);
  padding:12px 0;margin:0 0 18px;gap:0;
}
.gg-as-ri{
  text-align:center;padding:0 8px;min-width:0;
  border-right:1px solid var(--as-line);
}
.gg-as-ri:last-child{border-right:0}
.gg-as-ri .lab{font-size:9px;font-weight:650;letter-spacing:.06em;color:var(--as-muted);text-transform:uppercase;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gg-as-ri .val{font-size:20px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:#3a3a3c}
.gg-as-ri .foot{font-size:11px;color:var(--as-muted);margin-top:3px;line-height:1.2}
.gg-as-ri .stars{color:#8e8e93;font-size:9px;letter-spacing:0.5px;margin-top:2px}
.gg-as-shots{display:flex;gap:12px;margin:0 0 18px;overflow-x:auto;padding-bottom:4px}
.gg-as-shot{
  flex:0 0 auto;width:min(420px,48%);height:240px;border-radius:14px;
  box-shadow:0 8px 24px rgba(0,0,0,.14);position:relative;overflow:hidden;background:#1c1c1e;
}
.gg-as-shot .ui{position:absolute;inset:10px;border-radius:8px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);padding:8px;display:grid;grid-template-rows:18px 1fr 52px;gap:8px}
.gg-as-shot .bar{display:flex;gap:4px;align-items:center}
.gg-as-shot .dot{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.25)}
.gg-as-shot .tracks{display:grid;gap:5px;align-content:start}
.gg-as-shot .tr{height:14px;border-radius:4px;opacity:.85}
.gg-as-shot .panel{border-radius:6px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.07)}
.gg-as-mac{display:inline-flex;align-items:center;gap:6px;color:var(--as-muted);font-size:12px;font-weight:500}
.gg-as-mac svg{width:14px;height:14px}
.gg-as-desc{margin:0 0 16px;font-size:13px;color:var(--as-muted);line-height:1.5;max-width:62ch}
@media(max-width:860px){
  .gg-as-mid,.gg-as-ribbon{grid-template-columns:1fr 1fr 1fr}
  .gg-as-ri:nth-child(3){border-right:0}
  .gg-as-ri:nth-child(n+4){margin-top:10px;padding-top:10px;border-top:1px solid var(--as-line)}
  .gg-as-shot{width:78%;height:190px}
  .gg-as-side{width:148px;flex-basis:148px}
  .gg-as-dicon{width:84px;height:84px;border-radius:18px}
  .gg-as-dmeta h1{font-size:22px}
}
@media(max-width:640px){
  .gg-as-ribbon{grid-template-columns:1fr 1fr}
  .gg-as-mid{grid-template-columns:1fr}
  .gg-as-dhead{flex-direction:column;align-items:flex-start}
}
`;

function stars(n) {
  const filled = Math.max(0, Math.min(5, Math.round(n)));
  return "★★★★★".slice(0, filled) + "☆☆☆☆☆".slice(filled);
}

function ratingFor(id) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 50;
  return (3.5 + (h % 15) / 10).toFixed(1);
}

function ratingsCount(id) {
  let h = 0;
  for (const ch of id) h = (h * 17 + ch.charCodeAt(0)) % 9000;
  const n = 400 + h;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

function sizeFor(id) {
  let h = 0;
  for (const ch of id) h += ch.charCodeAt(0);
  const gb = ((h % 28) + 4) / 10;
  return gb.toFixed(1);
}

function chartRank(id) {
  let h = 0;
  for (const ch of id) h = (h * 13 + ch.charCodeAt(0)) % 20;
  return h + 1;
}

function langExtra(id) {
  let h = 0;
  for (const ch of id) h += ch.charCodeAt(0);
  return 12 + (h % 28);
}

function shotPalette(id) {
  const palettes = [
    ["#0a84ff", "#5e5ce6", "#64d2ff"],
    ["#ff9f0a", "#ff375f", "#ffd60a"],
    ["#30d158", "#64d2ff", "#34c759"],
    ["#bf5af2", "#ff2d55", "#a78bfa"],
  ];
  let h = 0;
  for (const ch of id) h += ch.charCodeAt(0);
  return palettes[h % palettes.length];
}

function shotHtml(id, index) {
  const [a, b, c] = shotPalette(id);
  const tracks = [
    [a, "62%"],
    [b, "78%"],
    [c, "44%"],
    [a, "70%"],
    [b, "52%"],
  ];
  return `
    <div class="gg-as-shot" style="background:linear-gradient(160deg,#141416 0%,#1c1c1e 55%,#0e0e10 100%)">
      <div class="ui">
        <div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span>
          <span style="margin-left:auto;font-size:9px;color:rgba(255,255,255,.35)">${index === 0 ? "Library" : "Editor"}</span>
        </div>
        <div class="tracks">
          ${tracks
            .map(
              (t, i) =>
                `<div class="tr" style="width:${t[1]};background:${t[0]};opacity:${0.55 + ((i + index) % 3) * 0.12}"></div>`
            )
            .join("")}
        </div>
        <div class="panel" style="background:linear-gradient(90deg,${a}33,${b}22)"></div>
      </div>
    </div>`;
}

function catalogApps() {
  return Object.values(APPS).filter((app) => app.id !== "trash" && app.id !== "launchpad");
}

function tagline(app) {
  return TAGLINES[app.id] || `${app.title} for Golden Gate OS.`;
}

function categoryLabel(id) {
  const c = CATEGORY_MAP[id] || "app";
  return c.charAt(0).toUpperCase() + c.slice(1);
}

/** @param {HTMLElement} root @param {object} [_api] */
export function mountAppStore(root, _api = {}) {
  ensureStyle("gg-appstore-app-css", STYLE);

  const saved = loadJSON(STORE_KEY, { installed: {} });
  const installed = { ...(saved.installed || {}) };
  ["finder", "settings", "appstore", "safari"].forEach((id) => {
    if (installed[id] === undefined) installed[id] = true;
  });

  let section = "today";
  let category = "all";
  let query = "";
  let detailId = null;
  const progress = new Map();

  root.innerHTML = `
    <div class="gg-as">
      <aside class="gg-as-side">
        <input class="gg-as-search" data-search type="search" placeholder="Search" />
        <button class="gg-as-sitem active" data-section="today" type="button"><span class="ico">${ICO.discover}</span><span>Discover</span></button>
        <button class="gg-as-sitem" data-section="arcade" type="button"><span class="ico">${ICO.arcade}</span><span>Arcade</span></button>
        <button class="gg-as-sitem" data-section="apps" data-cat-force="creativity" type="button"><span class="ico">${ICO.create}</span><span>Create</span></button>
        <button class="gg-as-sitem" data-section="apps" data-cat-force="productivity" type="button"><span class="ico">${ICO.work}</span><span>Work</span></button>
        <button class="gg-as-sitem" data-section="games" type="button"><span class="ico">${ICO.play}</span><span>Play</span></button>
        <button class="gg-as-sitem" data-section="apps" data-cat-force="utilities" type="button"><span class="ico">${ICO.develop}</span><span>Develop</span></button>
        <button class="gg-as-sitem" data-section="apps" type="button"><span class="ico">${ICO.categories}</span><span>Categories</span></button>
        <button class="gg-as-sitem" data-section="updates" type="button"><span class="ico">${ICO.updates}</span><span>Updates</span></button>
        <div class="gg-as-profile">
          <div class="gg-as-avatar" aria-hidden="true"></div>
          <div>
            <div class="gg-as-pname">Danny Rico</div>
            <div class="gg-as-pbal">$30.96</div>
          </div>
        </div>
      </aside>
      <main class="gg-as-main">
        <div class="gg-as-bar" data-bar>
          <span class="spacer"></span>
          <span class="cnt" data-count></span>
        </div>
        <div class="gg-as-content" data-content></div>
      </main>
    </div>
  `;

  const content = root.querySelector("[data-content]");
  const bar = root.querySelector("[data-bar]");

  function persist() {
    saveJSON(STORE_KEY, { installed });
  }

  function filtered() {
    const needle = query.trim().toLowerCase();
    return catalogApps().filter((app) => {
      if (category !== "all" && CATEGORY_MAP[app.id] !== category) return false;
      if (!needle) return true;
      return `${app.title} ${app.id} ${tagline(app)}`.toLowerCase().includes(needle);
    });
  }

  function installApp(id) {
    if (installed[id] || progress.has(id)) return;
    progress.set(id, 0);
    let jobId = null;
    try {
      jobId = startJob(`Installing ${APPS[id]?.title || id}`, { total: 100 });
    } catch {
      jobId = null;
    }
    render();
    const started = Date.now();
    const tick = () => {
      if (!root.isConnected) return;
      const pct = Math.min(100, Math.round(((Date.now() - started) / 1600) * 100));
      progress.set(id, pct);
      if (jobId) updateJob(jobId, pct, pct >= 100 ? "done" : "running");
      render();
      if (pct >= 100) {
        progress.delete(id);
        installed[id] = true;
        if (jobId) finishJob(jobId, "done");
        persist();
        showDesktopToast(`${APPS[id]?.title || id} installed`);
        render();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function getButton(app, large = false) {
    const isOn = !!installed[app.id];
    const pct = progress.get(app.id);
    const installing = pct !== undefined;
    const cls = `gg-as-get${large ? " lg" : ""}${isOn ? "" : " primary"}`;
    if (isOn) return `<button class="${cls}" data-open-app="${esc(app.id)}" type="button">Open</button>`;
    return `<button class="${cls}" data-get="${esc(app.id)}" type="button" ${installing ? "disabled" : ""}>${installing ? `${pct}%` : "Get"}</button>`;
  }

  function appCard(app) {
    const pct = progress.get(app.id);
    return `
      <article class="gg-as-row" data-detail="${esc(app.id)}">
        <img class="gg-as-icon" src="${esc(app.icon)}" alt="" />
        <div style="min-width:0">
          <strong>${esc(app.title)}</strong>
          <div class="m">${esc(tagline(app))}</div>
          ${pct !== undefined ? `<div class="gg-as-progress"><span style="width:${pct}%"></span></div>` : ""}
        </div>
        <div>${getButton(app)}</div>
      </article>`;
  }

  function renderBar() {
    if (detailId) {
      bar.classList.remove("bordered");
      bar.innerHTML = `
        <button class="gg-as-tool" data-back type="button" aria-label="Back">${ICO.back}</button>
        <span class="spacer"></span>
        <button class="gg-as-tool" data-share type="button" aria-label="Share">${ICO.share}</button>`;
      return;
    }
    bar.classList.add("bordered");
    const titles = {
      today: "Discover",
      arcade: "Arcade",
      games: "Play",
      apps: "Apps",
      search: "Search",
      updates: "Updates",
    };
    bar.innerHTML = `
      <span style="font-size:13px;font-weight:650;letter-spacing:-.01em">${esc(titles[section] || "App Store")}</span>
      <span class="spacer"></span>
      <span class="cnt" data-count>${Object.values(installed).filter(Boolean).length} Installed</span>`;
  }

  function renderDetail(id) {
    const app = APPS[id];
    if (!app) return;
    const rating = Number(ratingFor(id));
    const chart = CHART_LABEL[id] || categoryLabel(id);
    content.innerHTML = `
      <div class="gg-as-detail">
        <div class="gg-as-dhead">
          <img class="gg-as-dicon" src="${esc(app.icon)}" alt="" />
          <div class="gg-as-dmeta">
            <h1>${esc(app.title)}</h1>
            <div class="sub">${esc(tagline(app))}</div>
            ${getButton(app, true)}
          </div>
        </div>
        <div class="gg-as-ribbon">
          <div class="gg-as-ri">
            <div class="lab">${esc(ratingsCount(id))} Ratings</div>
            <div class="val">${esc(ratingFor(id))}</div>
            <div class="stars">${stars(Math.round(rating))}</div>
          </div>
          <div class="gg-as-ri">
            <div class="lab">Ages</div>
            <div class="val">4+</div>
            <div class="foot">Years</div>
          </div>
          <div class="gg-as-ri">
            <div class="lab">Chart</div>
            <div class="val">#${chartRank(id)}</div>
            <div class="foot">${esc(chart)}</div>
          </div>
          <div class="gg-as-ri">
            <div class="lab">Developer</div>
            <div class="val" style="font-size:16px">◎</div>
            <div class="foot">Golden Gate</div>
          </div>
          <div class="gg-as-ri">
            <div class="lab">Language</div>
            <div class="val">EN</div>
            <div class="foot">+ ${langExtra(id)} More</div>
          </div>
          <div class="gg-as-ri">
            <div class="lab">Size</div>
            <div class="val">${esc(sizeFor(id))}</div>
            <div class="foot">GB</div>
          </div>
        </div>
        <div class="gg-as-shots">
          ${shotHtml(id, 0)}
          ${shotHtml(id, 1)}
        </div>
        <p class="gg-as-desc">
          ${esc(app.title)} is part of Golden Gate OS — Dock integration, window management, and Liquid Glass chrome.
          ${esc(tagline(app))}
        </p>
        <div class="gg-as-mac">${ICO.mac}<span>Mac</span></div>
      </div>`;
  }

  function renderDiscover() {
    const hero = EDITORIAL[0];
    const mid = EDITORIAL.slice(1, 3);
    const heroApp = APPS[hero.app];
    const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
    content.innerHTML = `
      <div class="gg-as-date">${esc(today)}</div>
      <h2 class="gg-as-head">Discover</h2>
      <button class="gg-as-hero" style="background:${hero.gradient}" data-ed="${esc(hero.app)}" type="button">
        <div class="k">${esc(hero.kicker)}</div>
        <h3>${esc(hero.title)}</h3>
        <p>${esc(hero.subtitle)}</p>
        ${
          heroApp
            ? `<span class="pill"><img src="${esc(heroApp.icon)}" alt="" />${esc(heroApp.title)}</span>`
            : ""
        }
      </button>
      <div class="gg-as-mid">
        ${mid
          .map(
            (b) => `<button class="gg-as-midcard" style="background:${b.gradient}" data-ed="${esc(b.app)}" type="button">
            <div class="k">${esc(b.kicker)}</div>
            <h3>${esc(b.title)}</h3>
            <p>${esc(b.subtitle)}</p>
          </button>`
          )
          .join("")}
      </div>
      <div class="gg-as-h">Best New Apps <a href="#" data-section="apps">See All</a></div>
      <div class="gg-as-list">${filtered().slice(0, 8).map(appCard).join("")}</div>
      <div class="gg-as-h" style="margin-top:22px">From the Editors <a href="#" data-ed="${esc(EDITORIAL[3].app)}">See All</a></div>
      <button class="gg-as-hero" style="background:${EDITORIAL[3].gradient};min-height:160px;margin-bottom:8px" data-ed="${esc(EDITORIAL[3].app)}" type="button">
        <div class="k">${esc(EDITORIAL[3].kicker)}</div>
        <h3>${esc(EDITORIAL[3].title)}</h3>
        <p>${esc(EDITORIAL[3].subtitle)}</p>
      </button>`;
  }

  function render() {
    root.querySelectorAll("[data-section]").forEach((btn) => {
      let on = false;
      if (detailId) {
        on = false;
      } else if (section === "apps") {
        if (btn.dataset.section !== "apps") on = false;
        else if (btn.dataset.catForce) on = category === btn.dataset.catForce;
        else on = category === "all";
      } else {
        on = btn.dataset.section === section;
      }
      btn.classList.toggle("active", on);
    });

    renderBar();

    if (detailId) {
      renderDetail(detailId);
      return;
    }

    if (section === "today") {
      renderDiscover();
    } else if (section === "games" || section === "arcade") {
      const list = catalogApps().filter((a) => CATEGORY_MAP[a.id] === "entertainment" || a.id === "cad");
      content.innerHTML = `
        <h2 class="gg-as-head">${section === "arcade" ? "Arcade" : "Play"}</h2>
        <div class="gg-as-list">${list.map(appCard).join("")}</div>`;
    } else if (section === "apps") {
      const heading =
        category === "all"
          ? "Categories"
          : CATEGORIES.find((c) => c.id === category)?.label || "Apps";
      content.innerHTML = `
        <h2 class="gg-as-head">${esc(heading)}</h2>
        <div class="gg-as-tabs">
          ${CATEGORIES.map((c) => `<button class="gg-as-tab ${category === c.id ? "on" : ""}" data-cat="${esc(c.id)}" type="button">${esc(c.label)}</button>`).join("")}
        </div>
        <div class="gg-as-list">${filtered().map(appCard).join("")}</div>`;
    } else if (section === "search") {
      content.innerHTML = `
        <h2 class="gg-as-head">Search</h2>
        <div class="gg-as-list">${filtered().map(appCard).join("") || `<div style="color:var(--as-muted);padding:16px">No apps match “${esc(query)}”.</div>`}</div>`;
    } else if (section === "updates") {
      const updatable = catalogApps().filter((app) => installed[app.id]);
      content.innerHTML = `
        <h2 class="gg-as-head">Updates</h2>
        <div class="gg-as-list">${updatable
          .map(
            (app) => `<article class="gg-as-row">
              <img class="gg-as-icon" src="${esc(app.icon)}" alt="" />
              <div><strong>${esc(app.title)}</strong><div class="m">Version 27.0 · Up to date</div></div>
              <button class="gg-as-get" disabled type="button">Updated</button>
            </article>`
          )
          .join("")}</div>`;
    }
  }

  root.addEventListener("click", (event) => {
    const share = event.target.closest("[data-share]");
    if (share) {
      showDesktopToast(detailId && APPS[detailId] ? `Shared ${APPS[detailId].title}` : "Shared");
      return;
    }
    const sec = event.target.closest("[data-section]");
    if (sec) {
      event.preventDefault();
      section = sec.dataset.section;
      detailId = null;
      if (sec.dataset.catForce) category = sec.dataset.catForce;
      else if (section === "apps" && !sec.dataset.catForce) category = "all";
      if (section === "search") root.querySelector("[data-search]").focus();
      render();
      return;
    }
    if (event.target.closest("[data-back]")) {
      detailId = null;
      render();
      return;
    }
    const cat = event.target.closest("[data-cat]");
    if (cat) {
      category = cat.dataset.cat;
      render();
      return;
    }
    const get = event.target.closest("[data-get]");
    if (get) {
      event.stopPropagation();
      installApp(get.dataset.get);
      return;
    }
    const open = event.target.closest("[data-open-app]");
    if (open) {
      event.stopPropagation();
      openDesktopApp(open.dataset.openApp);
      return;
    }
    const ed = event.target.closest("[data-ed]");
    if (ed) {
      event.preventDefault();
      detailId = ed.dataset.ed;
      render();
      return;
    }
    const detail = event.target.closest("[data-detail]");
    if (detail) {
      detailId = detail.dataset.detail;
      render();
    }
  });

  root.querySelector("[data-search]").addEventListener("input", (event) => {
    query = event.target.value;
    if (query.trim()) section = "search";
    detailId = null;
    render();
  });
  root.querySelector("[data-search]").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      section = "search";
      detailId = null;
      render();
    }
  });

  persist();
  render();
}
