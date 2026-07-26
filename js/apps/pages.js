import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle } from "./shared.js";

const STORE_KEY = "gg-pages-v1";
const STYLE_ID = "gg-pages-styles";
const ORANGE = "#ff9500";

const STYLES = {
  Title: { tag: "h1", fontSize: "36px", weight: "700", color: "#1d1d1f" },
  Heading: { tag: "h2", fontSize: "24px", weight: "650", color: "#1d1d1f" },
  Body: { tag: "p", fontSize: "16px", weight: "400", color: "#1d1d1f" },
};

const CATEGORIES = [
  { id: "all", label: "All Templates", icon: "grid" },
  { id: "basic", label: "Basic", icon: "doc" },
  { id: "premium", label: "Premium", icon: "star" },
  { id: "reports", label: "Reports", icon: "chart" },
  { id: "education", label: "Education", icon: "grad" },
  { id: "certificates", label: "Certificates", icon: "medal" },
  { id: "organizers", label: "Organizers", icon: "cal" },
  { id: "newsletters", label: "Newsletters", icon: "news" },
  { id: "brochures", label: "Brochures", icon: "fold" },
  { id: "business", label: "Business", icon: "case" },
  { id: "books", label: "Books", icon: "book" },
  { id: "cards", label: "Cards", icon: "card" },
  { id: "posters", label: "Posters & Flyers", icon: "poster" },
  { id: "letters", label: "Letters", icon: "mail" },
  { id: "resumes", label: "Resumes", icon: "resume" },
  { id: "stationery", label: "Stationery", icon: "pen" },
  { id: "misc", label: "Miscellaneous", icon: "dots" },
];

const TEMPLATES = [
  {
    id: "blank",
    name: "Blank",
    category: "basic",
    mode: "document",
    pageBg: "#ffffff",
    ink: "#1d1d1f",
    thumb: "blank",
    bodyHtml: `<h1>Untitled</h1><p></p>`,
  },
  {
    id: "blank-layout",
    name: "Blank Layout",
    category: "basic",
    mode: "layout",
    pageBg: "#ffffff",
    ink: "#1d1d1f",
    thumb: "layout",
    bodyHtml: "",
    boxes: [
      {
        id: "seed-t",
        type: "text",
        x: 72,
        y: 96,
        w: 420,
        h: 80,
        text: "Layout title",
        fontSize: 32,
        color: "#1d1d1f",
      },
    ],
  },
  {
    id: "blank-landscape",
    name: "Blank Landscape",
    category: "basic",
    mode: "document",
    landscape: true,
    pageBg: "#ffffff",
    ink: "#1d1d1f",
    thumb: "landscape",
    bodyHtml: `<h1>Untitled</h1><p></p>`,
  },
  {
    id: "blank-black",
    name: "Blank Black",
    category: "basic",
    mode: "document",
    pageBg: "#1c1c1e",
    ink: "#f5f5f7",
    thumb: "black",
    bodyHtml: `<h1>Untitled</h1><p></p>`,
  },
  {
    id: "note-taking",
    name: "Note Taking",
    category: "basic",
    mode: "document",
    pageBg: "#f4f7fb",
    ink: "#1d1d1f",
    thumb: "note",
    bodyHtml: `<h1>Notes</h1><p>Capture ideas, meetings, and sketches in a calm lined page.</p><h2>Today</h2><p>• </p>`,
  },
  {
    id: "meadow",
    name: "Meadow Pastel Resume",
    category: "premium",
    mode: "document",
    pageBg: "#f7f3ea",
    ink: "#3a4638",
    thumb: "meadow",
    premium: true,
    bodyHtml: `<h1>Alex Meadow</h1><p>Product designer · San Francisco</p><h2>Experience</h2><p>Led brand systems for coastal studios and shipping teams.</p>`,
  },
  {
    id: "family",
    name: "Family Colorful Resume",
    category: "premium",
    mode: "document",
    pageBg: "#fff8f0",
    ink: "#2c241c",
    thumb: "family",
    premium: true,
    bodyHtml: `<h1>Jordan Lee</h1><p>Creative director</p><h2>Highlights</h2><p>Campaigns that feel warm, bold, and human.</p>`,
  },
  {
    id: "crafts",
    name: "Orange Colorful Crafts",
    category: "premium",
    mode: "document",
    pageBg: "#fff4ea",
    ink: "#4a2a12",
    thumb: "crafts",
    premium: true,
    bodyHtml: `<h1>Craft Workshop</h1><p>A cheerful flyer for weekend makers.</p><h2>Saturday</h2><p>10am · Studio B · Bring scissors and curiosity.</p>`,
  },
  {
    id: "community",
    name: "Community Colorful Report",
    category: "reports",
    mode: "document",
    pageBg: "#ffffff",
    ink: "#1d1d1f",
    thumb: "report",
    premium: true,
    bodyHtml: `<h1>Community Report</h1><p>Quarterly highlights from the neighborhood desk.</p><h2>Summary</h2><p>Participation is up, parks are busier, and libraries are humming.</p>`,
  },
  {
    id: "photo-resume",
    name: "Photography Bold Resume",
    category: "resumes",
    mode: "document",
    pageBg: "#111111",
    ink: "#f5f5f7",
    thumb: "photo",
    premium: true,
    bodyHtml: `<h1>Sam Rivera</h1><p>Photographer</p><h2>Selected work</h2><p>Editorial, product, and live music.</p>`,
  },
];

function catIcon(kind) {
  const stroke = "currentColor";
  const common = `fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
  const icons = {
    grid: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2" y="2" width="4" height="4" rx="0.8" ${common}/><rect x="10" y="2" width="4" height="4" rx="0.8" ${common}/><rect x="2" y="10" width="4" height="4" rx="0.8" ${common}/><rect x="10" y="10" width="4" height="4" rx="0.8" ${common}/></svg>`,
    doc: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2.5h5.5L12 5v8.5H4z" ${common}/><path d="M9.5 2.5V5H12" ${common}/></svg>`,
    star: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 2.2l1.5 3.2 3.5.4-2.6 2.4.7 3.4L8 9.9 4.9 11.6l.7-3.4L3 5.8l3.5-.4z" ${common}/></svg>`,
    chart: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 12.5h11" ${common}/><path d="M4 10l3-3 2.5 2.5 4-5" ${common}/></svg>`,
    grad: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 6.5l6-3 6 3-6 3z" ${common}/><path d="M4.2 8v3.2c1.2.8 2.5 1.2 3.8 1.2s2.6-.4 3.8-1.2V8" ${common}/></svg>`,
    medal: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="9.2" r="3.2" ${common}/><path d="M5.5 2.5l2.5 3 2.5-3" ${common}/></svg>`,
    cal: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2.5" y="3.5" width="11" height="10" rx="1.2" ${common}/><path d="M2.5 6.5h11M5.5 2.5v2M10.5 2.5v2" ${common}/></svg>`,
    news: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2.5" y="3" width="11" height="10" rx="1" ${common}/><path d="M5 6h6M5 8.5h6M5 11h3.5" ${common}/></svg>`,
    fold: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3.5h6l4 4v5H3z" ${common}/><path d="M9 3.5v4h4" ${common}/></svg>`,
    case: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2.5" y="5" width="11" height="8" rx="1.2" ${common}/><path d="M6 5V3.8A1.3 1.3 0 017.3 2.5h1.4A1.3 1.3 0 0110 3.8V5" ${common}/></svg>`,
    book: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3.5c1.4-.7 2.8-.7 4.2 0v9c-1.4-.7-2.8-.7-4.2 0zM13 3.5c-1.4-.7-2.8-.7-4.2 0v9c1.4-.7 2.8-.7 4.2 0z" ${common}/></svg>`,
    card: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2.5" y="4" width="11" height="8" rx="1.2" ${common}/><path d="M2.5 6.5h11" ${common}/></svg>`,
    poster: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="9" height="11" rx="1" ${common}/><path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3" ${common}/></svg>`,
    mail: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2.5" y="4" width="11" height="8" rx="1.2" ${common}/><path d="M3 4.8l5 3.4 5-3.4" ${common}/></svg>`,
    resume: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="9" height="11" rx="1" ${common}/><circle cx="8" cy="6" r="1.4" ${common}/><path d="M5.5 10.5c.7-1.2 1.5-1.8 2.5-1.8s1.8.6 2.5 1.8" ${common}/></svg>`,
    pen: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M10.5 2.8l2.7 2.7-7.4 7.4H3.1v-2.7z" ${common}/><path d="M9.2 4.2l2.6 2.6" ${common}/></svg>`,
    dots: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="4" cy="8" r="1.1" fill="currentColor"/><circle cx="8" cy="8" r="1.1" fill="currentColor"/><circle cx="12" cy="8" r="1.1" fill="currentColor"/></svg>`,
  };
  return icons[kind] || icons.dots;
}

function thumbMarkup(tpl) {
  const map = {
    blank: `<div class="gg-pg-thumb-page"></div>`,
    layout: `<div class="gg-pg-thumb-page"><span class="ln w60"></span><span class="box"></span><span class="ln w40"></span></div>`,
    landscape: `<div class="gg-pg-thumb-page landscape"></div>`,
    black: `<div class="gg-pg-thumb-page black"></div>`,
    note: `<div class="gg-pg-thumb-page note"><span class="ln"></span><span class="ln"></span><span class="ln w70"></span></div>`,
    meadow: `<div class="gg-pg-thumb-page meadow"><span class="hero"></span><span class="ln"></span><span class="ln w55"></span></div>`,
    family: `<div class="gg-pg-thumb-page family"><span class="band"></span><span class="ln"></span><span class="ln w70"></span></div>`,
    crafts: `<div class="gg-pg-thumb-page crafts"><span class="burst"></span><span class="ln"></span></div>`,
    report: `<div class="gg-pg-thumb-page report"><span class="ln w80"></span><span class="bars"><i></i><i></i><i></i></span></div>`,
    photo: `<div class="gg-pg-thumb-page photo"><span class="frame"></span><span class="ln"></span></div>`,
  };
  return map[tpl.thumb] || map.blank;
}

function downloadBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2500);
}

function defaultDoc() {
  return {
    title: "Untitled Document",
    mode: "document",
    header: "",
    footer: "1",
    pageBg: "#ffffff",
    ink: "#1d1d1f",
    landscape: false,
    bodyHtml: `<h1>Golden Gate</h1><p>Write with clarity. Pages on Golden Gate OS keeps document flow and freeform layout in one familiar workspace.</p><h2>Getting started</h2><p>Use the Format sidebar to apply Title, Heading, or Body styles. Insert tables, images, and shapes. Turn on Track Changes to mark insertions.</p>`,
    boxes: [
      {
        id: uid("box"),
        type: "text",
        x: 72,
        y: 96,
        w: 420,
        h: 80,
        text: "Layout title",
        fontSize: 32,
        color: "#1d1d1f",
      },
      {
        id: uid("box"),
        type: "shape",
        x: 520,
        y: 120,
        w: 140,
        h: 140,
        fill: ORANGE,
        shape: "round",
      },
    ],
    comments: [{ id: uid("c"), author: "You", text: "Tighten the opening paragraph.", resolved: false }],
    trackChanges: false,
    templateId: "blank",
  };
}

function docFromTemplate(tpl) {
  const base = defaultDoc();
  return {
    ...base,
    title: tpl.id.startsWith("blank") ? "Untitled Document" : tpl.name,
    mode: tpl.mode,
    pageBg: tpl.pageBg,
    ink: tpl.ink,
    landscape: !!tpl.landscape,
    bodyHtml: tpl.bodyHtml || base.bodyHtml,
    boxes: (tpl.boxes || []).map((b) => ({ ...b, id: uid("box") })),
    comments: [],
    templateId: tpl.id,
    header: "",
    footer: "1",
  };
}

function installStyles() {
  ensureStyle(
    STYLE_ID,
    `
.gg-pg{
  --pg-orange:${ORANGE};--pg-orange-soft:rgba(255,149,0,.18);--pg-line:rgba(0,0,0,.1);
  --pg-ink:#1d1d1f;--pg-muted:rgba(60,60,67,.55);--pg-panel:#f6f6f8;--pg-canvas:#e8e8ed;
  width:100%;height:100%;display:flex;flex-direction:column;min-height:0;background:#fff;color:var(--pg-ink);
  font-size:12px;line-height:1.25;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif;
}
.gg-pg *{box-sizing:border-box}
.gg-pg button,.gg-pg input,.gg-pg select,.gg-pg textarea{font:inherit;color:inherit}
.gg-pg button{border:0;cursor:pointer;background:transparent}
.gg-pg-chooser{flex:1;min-height:0;display:grid;grid-template-columns:188px 1fr;background:#fff}
.gg-pg-cats{
  padding:10px 8px 12px;overflow:auto;border-right:0.5px solid var(--pg-line);
  background:rgba(246,246,248,.92);backdrop-filter:blur(28px) saturate(180%);
  -webkit-backdrop-filter:blur(28px) saturate(180%);
}
.gg-pg-cat{
  width:100%;display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:6px;
  font-size:12px;text-align:left;color:var(--pg-ink);min-height:26px;margin-bottom:1px;
}
.gg-pg-cat:hover{background:rgba(0,0,0,.05)}
.gg-pg-cat.active{background:var(--pg-orange-soft);color:var(--pg-orange);font-weight:650}
.gg-pg-cat svg{flex:0 0 auto;opacity:.72}
.gg-pg-cat.active svg{opacity:1;color:var(--pg-orange)}
.gg-pg-chooser-main{display:flex;flex-direction:column;min-height:0;background:#fff}
.gg-pg-chooser-head{padding:18px 22px 8px;flex:0 0 auto}
.gg-pg-chooser-head h1{margin:0;font-size:22px;font-weight:700;letter-spacing:-.02em;color:#1d1d1f}
.gg-pg-chooser-scroll{flex:1;min-height:0;overflow:auto;padding:4px 22px 16px}
.gg-pg-sec{margin-bottom:18px}
.gg-pg-sec h2{margin:0 0 10px;font-size:13px;font-weight:700;color:#1d1d1f}
.gg-pg-tpl-grid{display:flex;flex-wrap:wrap;gap:18px 16px}
.gg-pg-tpl{width:108px;padding:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}
.gg-pg-tpl .frame{
  width:100px;height:128px;border-radius:4px;position:relative;background:#fff;
  box-shadow:0 1px 2px rgba(0,0,0,.08),0 6px 16px rgba(0,0,0,.08);
  border:2px solid transparent;overflow:hidden;
}
.gg-pg-tpl.landscape .frame{width:128px;height:90px}
.gg-pg-tpl.selected .frame{border-color:var(--pg-orange);box-shadow:0 0 0 1px var(--pg-orange),0 6px 16px rgba(255,149,0,.2)}
.gg-pg-tpl .name{font-size:11px;color:var(--pg-ink);line-height:1.2;max-width:108px}
.gg-pg-tpl.selected .name{
  display:inline-block;padding:2px 8px;border-radius:999px;background:var(--pg-orange);color:#fff;font-weight:650;
}
.gg-pg-tpl .star{
  position:absolute;top:5px;right:5px;width:16px;height:16px;border-radius:3px;background:#1c1c1e;
  display:grid;place-items:center;color:#bf5af2;font-size:10px;z-index:1;
}
.gg-pg-thumb-page{
  width:100%;height:100%;background:#fafafa;display:flex;flex-direction:column;gap:5px;padding:10px 8px;
}
.gg-pg-thumb-page.landscape{padding:8px}
.gg-pg-thumb-page.black{background:#1c1c1e}
.gg-pg-thumb-page.note{background:linear-gradient(#f4f7fb 95%,transparent),repeating-linear-gradient(#f4f7fb,#f4f7fb 11px,#d7e0ea 12px)}
.gg-pg-thumb-page.meadow{background:linear-gradient(160deg,#e8f0d8,#f7f3ea 55%,#f0e6d2)}
.gg-pg-thumb-page.family{background:#fff8f0}
.gg-pg-thumb-page.crafts{background:linear-gradient(145deg,#ffb340,#ff7a18 60%,#ffd60a)}
.gg-pg-thumb-page.report{background:#fff}
.gg-pg-thumb-page.photo{background:#111;color:#fff}
.gg-pg-thumb-page .ln{display:block;height:3px;border-radius:2px;background:rgba(0,0,0,.12);width:100%}
.gg-pg-thumb-page.black .ln,.gg-pg-thumb-page.photo .ln,.gg-pg-thumb-page.crafts .ln{background:rgba(255,255,255,.35)}
.gg-pg-thumb-page .ln.w60{width:60%}.gg-pg-thumb-page .ln.w40{width:40%}.gg-pg-thumb-page .ln.w70{width:70%}.gg-pg-thumb-page .ln.w80{width:80%}.gg-pg-thumb-page .ln.w55{width:55%}
.gg-pg-thumb-page .box{width:28px;height:28px;border-radius:4px;background:var(--pg-orange);margin-top:4px;align-self:flex-end}
.gg-pg-thumb-page .hero{height:28px;border-radius:3px;background:rgba(90,120,70,.35);margin-bottom:2px}
.gg-pg-thumb-page .band{height:18px;background:linear-gradient(90deg,#ff9f0a,#ff453a,#5e5ce6);border-radius:2px;margin-bottom:4px}
.gg-pg-thumb-page .burst{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.45);margin:8px auto 4px}
.gg-pg-thumb-page .bars{display:flex;align-items:flex-end;gap:4px;height:36px;margin-top:8px}
.gg-pg-thumb-page .bars i{display:block;width:10px;background:var(--pg-orange);border-radius:2px 2px 0 0}
.gg-pg-thumb-page .bars i:nth-child(1){height:40%}.gg-pg-thumb-page .bars i:nth-child(2){height:70%}.gg-pg-thumb-page .bars i:nth-child(3){height:55%}
.gg-pg-thumb-page .frame{flex:1;border-radius:3px;background:linear-gradient(135deg,#444,#222);margin-bottom:4px}
.gg-pg-chooser-foot{
  flex:0 0 auto;height:44px;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:0 16px;
  border-top:0.5px solid var(--pg-line);background:rgba(246,246,248,.85);
  backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
}
.gg-pg-chooser-foot .gg-btn{
  height:26px;min-height:26px;padding:0 14px;font-size:12px;border-radius:6px;
  background:rgba(0,0,0,.06);color:var(--pg-ink);
}
.gg-pg-chooser-foot .gg-btn.primary{background:var(--pg-orange);color:#fff;font-weight:650}
.gg-pg-chooser-foot .gg-btn.primary:hover{filter:brightness(1.05)}
.gg-pg-toolbar{
  height:38px;min-height:38px;display:flex;align-items:center;gap:5px;padding:0 10px;
  border-bottom:0.5px solid var(--pg-line);background:rgba(246,246,248,.88);
  backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);
  flex-wrap:nowrap;overflow:auto;flex:0 0 auto;
}
.gg-pg-brand{font-weight:700;color:var(--pg-orange);letter-spacing:-.02em;font-size:12px}
.gg-pg-toolbar .gg-btn,.gg-pg-toolbar .tool{
  height:24px;min-height:24px;padding:0 7px;font-size:11px;border-radius:5px;
  background:transparent;white-space:nowrap;color:rgba(28,28,30,.78);
}
.gg-pg-toolbar .gg-btn:hover,.gg-pg-toolbar .tool:hover{background:rgba(0,0,0,.06)}
.gg-pg-toolbar .gg-btn.on{background:var(--pg-orange-soft);color:var(--pg-orange);font-weight:650}
.gg-pg-toolbar input[data-title]{
  height:24px;width:160px;font-size:11px;border-radius:5px;border:0;padding:0 8px;
  background:rgba(0,0,0,.05);box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);
}
.gg-pg-toolbar .gg-seg{background:rgba(0,0,0,.06);border-radius:6px;padding:2px}
.gg-pg-toolbar .gg-seg button{height:20px;padding:0 8px;font-size:11px;border-radius:4px;color:rgba(28,28,30,.72)}
.gg-pg-toolbar .gg-seg button.active{background:#fff;color:#1d1d1f;font-weight:650;box-shadow:0 0.5px 1px rgba(0,0,0,.12)}
.gg-pg-body{flex:1;min-height:0;display:grid;grid-template-columns:1fr 260px}
.gg-pg-canvas-wrap{
  overflow:auto;padding:28px 24px 40px;display:flex;justify-content:center;align-items:flex-start;
  background:var(--pg-canvas);
  background-image:radial-gradient(circle at 50% 0%,rgba(255,255,255,.55),transparent 55%);
}
.gg-pg-page{
  width:min(100%,680px);min-height:880px;background:var(--page-bg,#fff);color:var(--page-ink,#1d1d1f);
  border-radius:2px;position:relative;display:flex;flex-direction:column;
  box-shadow:0 1px 2px rgba(0,0,0,.06),0 18px 40px rgba(0,0,0,.12),0 0 0 0.5px rgba(0,0,0,.06);
}
.gg-pg-page.landscape{width:min(100%,920px);min-height:620px}
.gg-pg-header,.gg-pg-footer{
  padding:10px 48px;font-size:11px;color:rgba(60,60,67,.45);min-height:32px;
}
.gg-pg-header{border-bottom:0.5px solid rgba(0,0,0,.06)}
.gg-pg-footer{border-top:0.5px solid rgba(0,0,0,.06);margin-top:auto;text-align:center}
.gg-pg-page.is-dark .gg-pg-header,.gg-pg-page.is-dark .gg-pg-footer{color:rgba(245,245,247,.45);border-color:rgba(255,255,255,.08)}
.gg-pg-doc{
  flex:1;padding:28px 48px 36px;outline:none;line-height:1.55;user-select:text;
  font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;font-size:14px;
}
.gg-pg-doc h1{font-size:32px;margin:0 0 12px;font-weight:700;letter-spacing:-.02em}
.gg-pg-doc h2{font-size:20px;margin:18px 0 8px;font-weight:650;letter-spacing:-.01em}
.gg-pg-doc p{margin:0 0 10px}
.gg-pg-doc table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12px}
.gg-pg-doc td,.gg-pg-doc th{border:1px solid rgba(0,0,0,.16);padding:4px 6px}
.gg-pg-page.is-dark .gg-pg-doc td,.gg-pg-page.is-dark .gg-pg-doc th{border-color:rgba(255,255,255,.2)}
.gg-pg-doc img,.gg-pg-doc .pg-shape{max-width:100%;border-radius:6px;margin:6px 0}
.gg-pg-doc ins.gg-track{background:rgba(48,209,88,.28);text-decoration:none;border-radius:2px}
.gg-pg-layout{flex:1;position:relative;min-height:760px;margin:8px 24px 24px;border-radius:2px}
.gg-pg-box{position:absolute;cursor:move;touch-action:none;user-select:none}
.gg-pg-box.selected{outline:2px solid var(--pg-orange);outline-offset:1px}
.gg-pg-box[data-type=text]{font-family:"Iowan Old Style",Palatino,Georgia,serif;line-height:1.3;padding:3px}
.gg-pg-format{
  border-left:0.5px solid var(--pg-line);background:rgba(246,246,248,.94);
  backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);
  display:flex;flex-direction:column;min-height:0;overflow:hidden;
}
.gg-pg-format-tabs{display:flex;gap:0;padding:0 8px;border-bottom:0.5px solid var(--pg-line);flex:0 0 auto;height:34px;align-items:flex-end}
.gg-pg-format-tabs button{
  flex:1;height:28px;font-size:11px;font-weight:650;color:var(--pg-muted);
  border-bottom:2px solid transparent;border-radius:0;
}
.gg-pg-format-tabs button.active{color:var(--pg-orange);border-bottom-color:var(--pg-orange)}
.gg-pg-format-body{flex:1;min-height:0;overflow:auto;padding:10px 12px 16px}
.gg-pg-format h3{margin:12px 0 6px;font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:var(--pg-muted);font-weight:700}
.gg-pg-format h3:first-child{margin-top:2px}
.gg-pg-format .gg-stack{margin-bottom:4px}
.gg-pg-format .gg-btn{
  height:26px;padding:0 8px;font-size:12px;border-radius:6px;background:rgba(0,0,0,.05);
  justify-content:flex-start;text-align:left;
}
.gg-pg-format .gg-btn:hover{background:rgba(0,0,0,.08)}
.gg-pg-format .gg-btn.on{background:var(--pg-orange-soft);color:var(--pg-orange);font-weight:650}
.gg-pg-format .gg-btn.danger{color:#ff3b30}
.gg-pg-format .gg-btn.style-title{font-size:16px;font-weight:700;height:34px}
.gg-pg-format .gg-btn.style-heading{font-size:14px;font-weight:650;height:30px}
.gg-pg-format .gg-btn.style-body{font-size:12px;font-weight:400}
.gg-pg-format .gg-input, .gg-pg-format input, .gg-pg-format select{
  height:26px;font-size:11px;border-radius:6px;border:0;padding:0 8px;width:100%;
  background:rgba(0,0,0,.05);box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);
}
.gg-pg-comment{padding:8px;border-radius:8px;background:var(--pg-orange-soft);border:0.5px solid rgba(255,149,0,.28);margin-bottom:6px}
.gg-pg-comment.resolved{opacity:.55}
.gg-pg-comment strong{display:block;margin-bottom:2px;font-size:11px;color:var(--pg-orange)}
.gg-pg-comment .gg-btn{height:22px;font-size:11px}
@media print{
  .gg-pg-toolbar,.gg-pg-format,.gg-pg-chooser{display:none!important}
  .gg-pg-body{display:block}
  .gg-pg-canvas-wrap{padding:0;background:#fff}
  .gg-pg-page{box-shadow:none;width:100%}
}
`
  );
}

function htmlToPlain(html) {
  const d = document.createElement("div");
  d.innerHTML = html;
  return d.innerText.replace(/\n{3,}/g, "\n\n").trim();
}

function htmlToMarkdown(html) {
  const d = document.createElement("div");
  d.innerHTML = html;
  const walk = (node) => {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeType !== 1) return "";
    const kids = [...node.childNodes].map(walk).join("");
    const tag = node.tagName.toLowerCase();
    if (tag === "h1") return `# ${kids.trim()}\n\n`;
    if (tag === "h2") return `## ${kids.trim()}\n\n`;
    if (tag === "h3") return `### ${kids.trim()}\n\n`;
    if (tag === "p") return `${kids.trim()}\n\n`;
    if (tag === "br") return "\n";
    if (tag === "strong" || tag === "b") return `**${kids}**`;
    if (tag === "em" || tag === "i") return `*${kids}*`;
    if (tag === "li") return `- ${kids.trim()}\n`;
    if (tag === "table") return `\n${kids}\n`;
    if (tag === "tr") return `${[...node.children].map((c) => c.textContent.trim()).join(" | ")}\n`;
    if (tag === "ins") return kids;
    return kids;
  };
  return walk(d).trim() + "\n";
}

function htmlToRtf(html, title, header, footer) {
  const plain = htmlToPlain(html)
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/\n/g, "\\par\n");
  const h = String(header || "").replace(/\\/g, "\\\\").replace(/\{/g, "\\{").replace(/\}/g, "\\}");
  const f = String(footer || "").replace(/\\/g, "\\\\").replace(/\{/g, "\\{").replace(/\}/g, "\\}");
  const t = String(title || "Document").replace(/\\/g, "\\\\").replace(/\{/g, "\\{").replace(/\}/g, "\\}");
  return `{\\rtf1\\ansi\\deff0
{\\fonttbl{\\f0 Georgia;}{\\f1 Helvetica;}}
{\\colortbl;\\red255\\green149\\blue0;\\red29\\green29\\blue31;}
{\\info{\\title ${t}}}
\\paperw12240\\paperh15840\\margl1440\\margr1440\\margt1440\\margb1440
{\\header\\pard\\f1\\fs18\\cf1 ${h}\\par}
{\\footer\\pard\\f1\\fs18\\cf1 ${f}\\par}
\\pard\\f0\\fs28\\cf2\\b ${t}\\b0\\par\\par
\\pard\\f0\\fs22\\cf0
${plain}
\\par
}`;
}

export function mountPages(root, api) {
  installStyles();
  let doc = loadJSON(STORE_KEY, defaultDoc());
  if (!doc) doc = defaultDoc();
  if (!Array.isArray(doc.boxes)) doc.boxes = [];
  if (!Array.isArray(doc.comments)) doc.comments = [];
  if (!doc.pageBg) doc.pageBg = "#ffffff";
  if (!doc.ink) doc.ink = "#1d1d1f";

  let view = "editor";
  let selectedId = null;
  let drag = null;
  let categoryId = "all";
  let selectedTemplateId = doc.templateId || "blank";
  let formatTab = "format";

  api?.setTitle?.(doc.title || "Pages");

  function persist() {
    saveJSON(STORE_KEY, doc);
    api?.setTitle?.(doc.title || "Pages");
  }

  function syncBodyFromDom() {
    const el = root.querySelector("[data-doc]");
    if (el) doc.bodyHtml = el.innerHTML;
  }

  function filteredTemplates() {
    if (categoryId === "all") return TEMPLATES;
    return TEMPLATES.filter((t) => t.category === categoryId);
  }

  function groupedTemplates() {
    const list = filteredTemplates();
    const order = ["basic", "premium", "reports", "education", "certificates", "organizers", "newsletters", "brochures", "business", "books", "cards", "posters", "letters", "resumes", "stationery", "misc"];
    const labels = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
    const groups = [];
    for (const id of order) {
      const items = list.filter((t) => t.category === id);
      if (items.length) groups.push({ id, label: labels[id] || id, items });
    }
    return groups;
  }

  function renderChooser() {
    const groups = groupedTemplates();
    root.innerHTML = `
      <div class="gg-pg">
        <div class="gg-pg-chooser">
          <aside class="gg-pg-cats" data-cats>
            ${CATEGORIES.map(
              (c) => `<button type="button" class="gg-pg-cat ${c.id === categoryId ? "active" : ""}" data-cat="${c.id}">
                ${catIcon(c.icon)}<span>${esc(c.label)}</span>
              </button>`
            ).join("")}
          </aside>
          <div class="gg-pg-chooser-main">
            <div class="gg-pg-chooser-head"><h1>Choose a Template</h1></div>
            <div class="gg-pg-chooser-scroll" data-tpls>
              ${
                groups.length
                  ? groups
                      .map(
                        (g) => `<section class="gg-pg-sec">
                  <h2>${esc(g.label)}</h2>
                  <div class="gg-pg-tpl-grid">
                    ${g.items
                      .map(
                        (t) => `<button type="button" class="gg-pg-tpl ${t.id === selectedTemplateId ? "selected" : ""} ${t.landscape ? "landscape" : ""}" data-tpl="${t.id}">
                        <div class="frame">${t.premium ? `<span class="star">★</span>` : ""}${thumbMarkup(t)}</div>
                        <span class="name">${esc(t.name)}</span>
                      </button>`
                      )
                      .join("")}
                  </div>
                </section>`
                      )
                      .join("")
                  : `<p class="gg-muted" style="padding:24px 0">No templates in this category.</p>`
              }
            </div>
            <div class="gg-pg-chooser-foot">
              <button type="button" class="gg-btn" data-cancel>Cancel</button>
              <button type="button" class="gg-btn primary" data-create>Create</button>
            </div>
          </div>
        </div>
      </div>`;

    root.querySelector("[data-cats]").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      categoryId = btn.dataset.cat;
      renderChooser();
    });

    root.querySelector("[data-tpls]").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tpl]");
      if (!btn) return;
      selectedTemplateId = btn.dataset.tpl;
      renderChooser();
    });

    root.querySelector("[data-cancel]").addEventListener("click", () => {
      view = "editor";
      renderEditor();
    });

    root.querySelector("[data-create]").addEventListener("click", () => {
      const tpl = TEMPLATES.find((t) => t.id === selectedTemplateId) || TEMPLATES[0];
      doc = docFromTemplate(tpl);
      selectedId = null;
      view = "editor";
      persist();
      renderEditor();
      showDesktopToast(`Created “${tpl.name}”`);
    });
  }

  function renderFormat() {
    const side = root.querySelector("[data-format]");
    if (!side) return;
    if (formatTab === "document") {
      side.innerHTML = `
        <div class="gg-pg-format-tabs" data-ftabs>
          <button type="button" data-ftab="format">Format</button>
          <button type="button" class="active" data-ftab="document">Document</button>
        </div>
        <div class="gg-pg-format-body">
          <h3>Header &amp; Footer</h3>
          <div class="gg-stack">
            <input class="gg-input" data-header value="${esc(doc.header || "")}" placeholder="Header" />
            <input class="gg-input" data-footer value="${esc(doc.footer || "")}" placeholder="Footer" />
          </div>
          <h3>Page</h3>
          <div class="gg-stack">
            <label class="gg-muted">Background</label>
            <input type="color" data-page-bg value="${esc(doc.pageBg || "#ffffff")}" />
            <label class="gg-muted">Text</label>
            <input type="color" data-page-ink value="${esc(doc.ink || "#1d1d1f")}" />
          </div>
          <h3>Orientation</h3>
          <div class="gg-stack">
            <button type="button" class="gg-btn ${doc.landscape ? "" : "on"}" data-orient="portrait">Portrait</button>
            <button type="button" class="gg-btn ${doc.landscape ? "on" : ""}" data-orient="landscape">Landscape</button>
          </div>
        </div>`;
    } else {
      side.innerHTML = `
        <div class="gg-pg-format-tabs" data-ftabs>
          <button type="button" class="active" data-ftab="format">Format</button>
          <button type="button" data-ftab="document">Document</button>
        </div>
        <div class="gg-pg-format-body">
          <h3>Styles</h3>
          <div class="gg-stack">
            <button class="gg-btn style-title" data-style="Title">Title</button>
            <button class="gg-btn style-heading" data-style="Heading">Heading</button>
            <button class="gg-btn style-body" data-style="Body">Body</button>
          </div>
          <h3>Insert</h3>
          <div class="gg-stack">
            <button class="gg-btn" data-ins="table">Table</button>
            <button class="gg-btn" data-ins="image">Image</button>
            <button class="gg-btn" data-ins="shape">Shape</button>
            <button class="gg-btn" data-ins="comment">Comment</button>
          </div>
          ${
            doc.mode === "layout" && selectedId
              ? `<h3>Box</h3><div class="gg-stack"><button class="gg-btn danger" data-del-box>Delete box</button></div>`
              : ""
          }
          <h3>Comments</h3>
          ${
            doc.comments.length
              ? doc.comments
                  .map(
                    (c) => `<div class="gg-pg-comment ${c.resolved ? "resolved" : ""}" data-cid="${c.id}">
                <strong>${esc(c.author || "You")}</strong>
                <div>${esc(c.text)}</div>
                <div class="gg-row" style="margin-top:6px">
                  <button class="gg-btn" data-resolve="${c.id}">${c.resolved ? "Reopen" : "Resolve"}</button>
                  <button class="gg-btn danger" data-delc="${c.id}">Delete</button>
                </div>
              </div>`
                  )
                  .join("")
              : `<p class="gg-muted">No comments yet.</p>`
          }
        </div>`;
    }
  }

  function renderPage() {
    const wrap = root.querySelector("[data-wrap]");
    if (!wrap) return;
    const bg = String(doc.pageBg || "#ffffff").replace("#", "");
    const hex = bg.length === 3 ? bg.split("").map((c) => c + c).join("") : bg.padEnd(6, "0").slice(0, 6);
    const lum = (parseInt(hex.slice(0, 2), 16) * 299 + parseInt(hex.slice(2, 4), 16) * 587 + parseInt(hex.slice(4, 6), 16) * 114) / 1000;
    const dark = Number.isFinite(lum) && lum < 128;
    const pageClass = `gg-pg-page${doc.landscape ? " landscape" : ""}${dark ? " is-dark" : ""}`;
    const pageStyle = `--page-bg:${doc.pageBg || "#fff"};--page-ink:${doc.ink || "#1d1d1f"}`;

    if (doc.mode === "document") {
      wrap.innerHTML = `
        <div class="${pageClass}" style="${pageStyle}">
          <div class="gg-pg-header" contenteditable="true" data-hdr>${esc(doc.header || "")}</div>
          <div class="gg-pg-doc" contenteditable="true" data-doc style="color:var(--page-ink)">${doc.bodyHtml || ""}</div>
          <div class="gg-pg-footer" contenteditable="true" data-ftr>${esc(doc.footer || "")}</div>
        </div>`;
      const docEl = wrap.querySelector("[data-doc]");
      docEl.addEventListener("input", () => {
        doc.bodyHtml = docEl.innerHTML;
        persist();
      });
      docEl.addEventListener("beforeinput", (e) => {
        if (!doc.trackChanges) return;
        if (e.inputType === "insertText" && e.data) {
          e.preventDefault();
          const ins = document.createElement("ins");
          ins.className = "gg-track";
          ins.textContent = e.data;
          const sel = window.getSelection();
          if (!sel || !sel.rangeCount) return;
          const range = sel.getRangeAt(0);
          range.deleteContents();
          range.insertNode(ins);
          range.setStartAfter(ins);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
          doc.bodyHtml = docEl.innerHTML;
          persist();
        }
      });
      wrap.querySelector("[data-hdr]").addEventListener("input", (e) => {
        doc.header = e.target.textContent;
        persist();
      });
      wrap.querySelector("[data-ftr]").addEventListener("input", (e) => {
        doc.footer = e.target.textContent;
        persist();
      });
    } else {
      wrap.innerHTML = `
        <div class="${pageClass}" style="${pageStyle};padding:0">
          <div class="gg-pg-header">${esc(doc.header || "")}</div>
          <div class="gg-pg-layout" data-layout></div>
          <div class="gg-pg-footer">${esc(doc.footer || "")}</div>
        </div>`;
      const layout = wrap.querySelector("[data-layout]");
      doc.boxes.forEach((box) => {
        const el = document.createElement("div");
        el.className = "gg-pg-box" + (box.id === selectedId ? " selected" : "");
        el.dataset.id = box.id;
        el.dataset.type = box.type;
        el.style.left = `${box.x}px`;
        el.style.top = `${box.y}px`;
        el.style.width = `${box.w}px`;
        el.style.height = `${box.h}px`;
        if (box.type === "text") {
          el.style.fontSize = `${box.fontSize || 18}px`;
          el.style.color = box.color || doc.ink || "#1d1d1f";
          el.textContent = box.text || "";
        } else if (box.type === "image") {
          const img = document.createElement("img");
          img.src = box.src || placeholderImg();
          img.style.width = "100%";
          img.style.height = "100%";
          img.style.objectFit = "cover";
          img.style.borderRadius = "8px";
          img.draggable = false;
          el.appendChild(img);
        } else if (box.type === "shape") {
          const s = document.createElement("div");
          s.style.width = "100%";
          s.style.height = "100%";
          s.style.background = box.fill || ORANGE;
          s.style.borderRadius = box.shape === "circle" ? "50%" : "16px";
          el.appendChild(s);
        } else if (box.type === "table") {
          el.innerHTML = `<table style="width:100%;height:100%;border-collapse:collapse;font-size:12px;background:#fff;color:#1d1d1f">
            <tr><th style="border:1px solid #ccc;padding:4px">A</th><th style="border:1px solid #ccc;padding:4px">B</th></tr>
            <tr><td style="border:1px solid #ccc;padding:4px">1</td><td style="border:1px solid #ccc;padding:4px">2</td></tr>
            <tr><td style="border:1px solid #ccc;padding:4px">3</td><td style="border:1px solid #ccc;padding:4px">4</td></tr>
          </table>`;
        }
        layout.appendChild(el);
      });
    }
  }

  function placeholderImg() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="${ORANGE}"/><stop offset="1" stop-color="#ff375f"/>
      </linearGradient></defs>
      <rect width="480" height="280" fill="url(#g)"/>
      <text x="28" y="150" fill="white" font-size="32" font-family="Helvetica" font-weight="700">Image</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function bindEditorChrome() {
    root.querySelector("[data-title]").addEventListener("change", (e) => {
      doc.title = e.target.value || "Untitled Document";
      persist();
    });

    root.querySelector("[data-mode]").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-m]");
      if (!btn) return;
      if (doc.mode === "document") syncBodyFromDom();
      doc.mode = btn.dataset.m;
      selectedId = null;
      persist();
      renderEditor();
    });

    root.querySelector("[data-track]").addEventListener("click", () => {
      doc.trackChanges = !doc.trackChanges;
      showDesktopToast(doc.trackChanges ? "Track Changes on — insertions marked in green" : "Track Changes off");
      persist();
      renderEditor();
    });

    root.querySelector("[data-new]").addEventListener("click", () => {
      if (doc.mode === "document") syncBodyFromDom();
      persist();
      view = "chooser";
      renderChooser();
    });

    root.querySelector("[data-format]").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-ftab]");
      if (tab) {
        formatTab = tab.dataset.ftab;
        renderFormat();
        return;
      }
      const styleBtn = e.target.closest("[data-style]");
      if (styleBtn && doc.mode === "document") {
        const name = styleBtn.dataset.style;
        const meta = STYLES[name];
        document.execCommand("formatBlock", false, meta.tag);
        const sel = window.getSelection();
        const node = sel?.anchorNode?.parentElement;
        const wrap = root.querySelector("[data-wrap]");
        if (node && wrap?.contains(node)) {
          const block = node.closest("h1,h2,h3,p,div") || node;
          block.style.fontSize = meta.fontSize;
          block.style.fontWeight = meta.weight;
          block.style.color = doc.ink || meta.color;
        }
        syncBodyFromDom();
        persist();
        return;
      }
      if (e.target.closest("[data-del-box]") && selectedId) {
        doc.boxes = doc.boxes.filter((b) => b.id !== selectedId);
        selectedId = null;
        renderEditor();
        return;
      }
      const orient = e.target.closest("[data-orient]");
      if (orient) {
        doc.landscape = orient.dataset.orient === "landscape";
        persist();
        renderEditor();
        return;
      }
      const resolve = e.target.closest("[data-resolve]");
      if (resolve) {
        const c = doc.comments.find((x) => x.id === resolve.dataset.resolve);
        if (c) c.resolved = !c.resolved;
        persist();
        renderFormat();
        return;
      }
      const del = e.target.closest("[data-delc]");
      if (del) {
        doc.comments = doc.comments.filter((x) => x.id !== del.dataset.delc);
        persist();
        renderFormat();
        return;
      }
      const ins = e.target.closest("[data-ins]");
      if (!ins) return;
      const kind = ins.dataset.ins;
      if (kind === "comment") {
        const text = prompt("Comment");
        if (text) {
          doc.comments.push({ id: uid("c"), author: "You", text, resolved: false });
          persist();
          renderFormat();
        }
        return;
      }
      if (doc.mode === "document") {
        const docEl = root.querySelector("[data-doc]");
        if (!docEl) return;
        docEl.focus();
        if (kind === "table") {
          document.execCommand(
            "insertHTML",
            false,
            `<table><tr><th>Item</th><th>Notes</th></tr><tr><td>One</td><td></td></tr><tr><td>Two</td><td></td></tr></table><p></p>`
          );
        } else if (kind === "image") {
          pickImage((src) => {
            document.execCommand("insertHTML", false, `<img src="${src}" alt="" style="max-width:100%;border-radius:8px" /><p></p>`);
            syncBodyFromDom();
            persist();
          });
          return;
        } else if (kind === "shape") {
          document.execCommand(
            "insertHTML",
            false,
            `<div class="pg-shape" style="width:120px;height:80px;background:${ORANGE};border-radius:16px;display:inline-block"></div><p></p>`
          );
        }
        syncBodyFromDom();
        persist();
      } else {
        if (kind === "image") {
          pickImage((src) => {
            const box = { id: uid("box"), type: "image", x: 80, y: 100, w: 280, h: 180, src };
            doc.boxes.push(box);
            selectedId = box.id;
            renderEditor();
          });
          return;
        }
        const box = {
          id: uid("box"),
          type: kind === "table" ? "table" : kind === "shape" ? "shape" : "text",
          x: 90 + Math.random() * 40,
          y: 110 + Math.random() * 40,
          w: kind === "table" ? 280 : kind === "shape" ? 140 : 300,
          h: kind === "table" ? 120 : kind === "shape" ? 140 : 70,
          text: "Text box",
          fontSize: 22,
          color: doc.ink || "#1d1d1f",
          fill: ORANGE,
          shape: "round",
        };
        doc.boxes.push(box);
        selectedId = box.id;
        renderEditor();
      }
    });

    root.querySelector("[data-format]").addEventListener("change", (e) => {
      if (e.target.matches("[data-header]")) {
        doc.header = e.target.value;
        const hdr = root.querySelector("[data-hdr], .gg-pg-header");
        if (hdr) hdr.textContent = doc.header;
        persist();
      }
      if (e.target.matches("[data-footer]")) {
        doc.footer = e.target.value;
        const ftr = root.querySelector("[data-ftr], .gg-pg-footer");
        if (ftr) ftr.textContent = doc.footer;
        persist();
      }
      if (e.target.matches("[data-page-bg]")) {
        doc.pageBg = e.target.value;
        persist();
        renderEditor();
      }
      if (e.target.matches("[data-page-ink]")) {
        doc.ink = e.target.value;
        persist();
        renderEditor();
      }
    });

    const wrap = root.querySelector("[data-wrap]");
    wrap.addEventListener("pointerdown", (e) => {
      if (doc.mode !== "layout") return;
      const boxEl = e.target.closest(".gg-pg-box");
      if (!boxEl) {
        selectedId = null;
        renderFormat();
        wrap.querySelectorAll(".gg-pg-box").forEach((el) => el.classList.remove("selected"));
        return;
      }
      selectedId = boxEl.dataset.id;
      const box = doc.boxes.find((b) => b.id === selectedId);
      if (!box) return;
      drag = { id: box.id, ox: e.clientX, oy: e.clientY, bx: box.x, by: box.y };
      boxEl.setPointerCapture(e.pointerId);
      renderFormat();
      wrap.querySelectorAll(".gg-pg-box").forEach((el) => el.classList.toggle("selected", el.dataset.id === selectedId));
    });

    wrap.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const box = doc.boxes.find((b) => b.id === drag.id);
      if (!box) return;
      box.x = Math.round(drag.bx + (e.clientX - drag.ox));
      box.y = Math.round(drag.by + (e.clientY - drag.oy));
      const el = wrap.querySelector(`[data-id="${box.id}"]`);
      if (el) {
        el.style.left = `${box.x}px`;
        el.style.top = `${box.y}px`;
      }
    });

    wrap.addEventListener("pointerup", () => {
      if (drag) {
        drag = null;
        persist();
      }
    });

    wrap.addEventListener("dblclick", (e) => {
      const boxEl = e.target.closest('.gg-pg-box[data-type="text"]');
      if (!boxEl) return;
      boxEl.contentEditable = "true";
      boxEl.focus();
      const finish = () => {
        const box = doc.boxes.find((b) => b.id === boxEl.dataset.id);
        if (box) box.text = boxEl.textContent;
        boxEl.contentEditable = "false";
        persist();
        boxEl.removeEventListener("blur", finish);
      };
      boxEl.addEventListener("blur", finish);
    });

    root.querySelector("[data-export]").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ex]");
      if (!btn) return;
      if (doc.mode === "document") syncBodyFromDom();
      const name = String(doc.title || "document")
        .replace(/[^\w\-]+/g, "_")
        .slice(0, 40);
      const kind = btn.dataset.ex;
      if (kind === "html") {
        downloadBlob(new Blob([exportHtmlDocument()], { type: "text/html" }), `${name}.html`);
        showDesktopToast("Downloaded HTML");
      } else if (kind === "txt") {
        downloadBlob(new Blob([htmlToPlain(doc.bodyHtml || "")], { type: "text/plain" }), `${name}.txt`);
        showDesktopToast("Downloaded plain text");
      } else if (kind === "md") {
        downloadBlob(new Blob([htmlToMarkdown(doc.bodyHtml || "")], { type: "text/markdown" }), `${name}.md`);
        showDesktopToast("Downloaded Markdown");
      } else if (kind === "rtf") {
        downloadBlob(
          new Blob([htmlToRtf(doc.bodyHtml || "", doc.title, doc.header, doc.footer)], { type: "application/rtf" }),
          `${name}.rtf`
        );
        showDesktopToast("Downloaded RTF (Word-compatible plain RTF)");
      } else if (kind === "pdf") {
        window.print();
      }
    });
  }

  function pickImage(cb) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => cb(reader.result);
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function exportHtmlDocument() {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${esc(doc.title)}</title>
<style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;color:${esc(doc.ink || "#1d1d1f")};line-height:1.55;background:${esc(doc.pageBg || "#fff")}
header,footer{color:rgba(60,60,67,.55);font-size:12px;margin-bottom:24px}footer{margin-top:40px}
h1,h2{letter-spacing:-.02em}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px}
ins.gg-track{background:#c6f6d5;text-decoration:none}</style></head>
<body><header>${esc(doc.header || "")}</header>${doc.bodyHtml || ""}<footer>${esc(doc.footer || "")}</footer></body></html>`;
  }

  function renderEditor() {
    root.innerHTML = `
      <div class="gg-pg">
        <div class="gg-pg-toolbar">
          <span class="gg-pg-brand">Pages</span>
          <button type="button" class="gg-btn" data-new title="New from template">New</button>
          <input class="gg-input" data-title value="${esc(doc.title)}" />
          <div class="gg-seg" data-mode>
            <button type="button" data-m="document" class="${doc.mode === "document" ? "active" : ""}">Document</button>
            <button type="button" data-m="layout" class="${doc.mode === "layout" ? "active" : ""}">Page Layout</button>
          </div>
          <button type="button" class="gg-btn ${doc.trackChanges ? "on" : ""}" data-track>${doc.trackChanges ? "Tracking On" : "Track Changes"}</button>
          <span style="flex:1"></span>
          <div class="gg-seg" data-export>
            <button type="button" data-ex="html" title="HTML">HTML</button>
            <button type="button" data-ex="txt" title="Plain text">Text</button>
            <button type="button" data-ex="md" title="Markdown">MD</button>
            <button type="button" data-ex="rtf" title="Rich Text Format">RTF</button>
            <button type="button" data-ex="pdf" title="Print to PDF">PDF</button>
          </div>
        </div>
        <div class="gg-pg-body">
          <div class="gg-pg-canvas-wrap" data-wrap></div>
          <aside class="gg-pg-format" data-format></aside>
        </div>
      </div>`;
    renderPage();
    renderFormat();
    bindEditorChrome();
  }

  renderEditor();
}
