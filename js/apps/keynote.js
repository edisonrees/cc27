import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle } from "./shared.js";
import { zipSync, strToU8 } from "../../vendor/fflate/browser.js";

const STORE_KEY = "gg-keynote-v2";
const STYLE_ID = "gg-keynote-styles";
const SLIDE_W = 960;
const SLIDE_H = 540;
const KN_BLUE = "#007aff";

const THEME_CATS = [
  { id: "all", name: "All Themes", icon: "▦" },
  { id: "basic", name: "Basic", icon: "▭" },
  { id: "premium", name: "Premium", icon: "✦" },
  { id: "business", name: "Business", icon: "💼" },
  { id: "education", name: "Education", icon: "🎓" },
  { id: "creative", name: "Creative", icon: "💡" },
  { id: "personal", name: "Personal", icon: "👤" },
  { id: "dynamic", name: "Dynamic", icon: "☰" },
  { id: "minimal", name: "Minimal", icon: "▥" },
  { id: "bold", name: "Bold", icon: "!!!" },
  { id: "editorial", name: "Editorial", icon: "📖" },
  { id: "portfolio", name: "Portfolio", icon: "📁" },
  { id: "craft", name: "Craft", icon: "✂" },
  { id: "textured", name: "Textured", icon: "▦" },
];

const THEMES = [
  {
    id: "basic-white",
    name: "Basic White",
    cat: "basic",
    bg: "#ffffff",
    text: "#1d1d1f",
    accent: KN_BLUE,
    muted: "#8e8e93",
    shape: KN_BLUE,
    premium: false,
  },
  {
    id: "basic-black",
    name: "Basic Black",
    cat: "basic",
    bg: "#1c1c1e",
    text: "#f5f5f7",
    accent: "#64d2ff",
    muted: "rgba(245,245,247,.65)",
    shape: "#64d2ff",
    premium: false,
  },
  {
    id: "classic-white",
    name: "Classic White",
    cat: "basic",
    bg: "#fafafa",
    text: "#222222",
    accent: "#ff2d55",
    muted: "#8e8e93",
    shape: "#ff2d55",
    premium: false,
  },
  {
    id: "white",
    name: "White",
    cat: "basic",
    bg: "#ffffff",
    text: "#111111",
    accent: "#34c759",
    muted: "#8e8e93",
    shape: "#34c759",
    premium: false,
  },
  {
    id: "travel",
    name: "Travel Colorful",
    cat: "premium",
    bg: "linear-gradient(145deg,#1fa2a0 0%,#4ecdc4 45%,#ffe66d 100%)",
    bgSolid: "#1fa2a0",
    text: "#0b3d3a",
    accent: "#ff6b6b",
    muted: "rgba(11,61,58,.7)",
    shape: "#ff6b6b",
    premium: true,
  },
  {
    id: "minimalist",
    name: "Standard Minimalist",
    cat: "premium",
    bg: "#0e0e10",
    text: "#f5f5f7",
    accent: "#d4af37",
    muted: "rgba(245,245,247,.6)",
    shape: "#d4af37",
    premium: true,
  },
  {
    id: "scientific",
    name: "Scientific Muted",
    cat: "premium",
    bg: "#e8dfd0",
    text: "#3a2a1a",
    accent: "#6b4f3a",
    muted: "#7a6550",
    shape: "#6b4f3a",
    premium: true,
  },
  {
    id: "wedding",
    name: "Wedding Elegant",
    cat: "premium",
    bg: "linear-gradient(160deg,#f7f2ea 0%,#fff8f5 55%,#e8f4ff 100%)",
    bgSolid: "#fff8f5",
    text: "#5c3a3a",
    accent: "#c45a7a",
    muted: "#9a7a7a",
    shape: "#c45a7a",
    premium: true,
  },
  {
    id: "branding",
    name: "Branding Modern",
    cat: "business",
    bg: "#0b1420",
    text: "#e8eef5",
    accent: "#64d2ff",
    muted: "#9bb4c8",
    shape: "#64d2ff",
    premium: true,
  },
  {
    id: "biz-modern",
    name: "Business Modern",
    cat: "business",
    bg: "#f0f4f8",
    text: "#1a2a3a",
    accent: "#0071e3",
    muted: "#6e7f8f",
    shape: "#0071e3",
    premium: false,
  },
  {
    id: "startup",
    name: "Startup Simple",
    cat: "business",
    bg: "#ffffff",
    text: "#111111",
    accent: "#30d158",
    muted: "#8e8e93",
    shape: "#30d158",
    premium: false,
  },
  {
    id: "sales",
    name: "Sales Bold",
    cat: "business",
    bg: "#fff5eb",
    text: "#3a2208",
    accent: "#ff9f0a",
    muted: "#9a6a3a",
    shape: "#ff9f0a",
    premium: false,
  },
  {
    id: "class",
    name: "Classroom",
    cat: "education",
    bg: "#f7fbff",
    text: "#1a3350",
    accent: "#5ac8fa",
    muted: "#6a849e",
    shape: "#5ac8fa",
    premium: false,
  },
  {
    id: "lab",
    name: "Lab Notes",
    cat: "education",
    bg: "#f5fff5",
    text: "#1e3a1e",
    accent: "#30d158",
    muted: "#5a7a5a",
    shape: "#30d158",
    premium: false,
  },
  {
    id: "sketch",
    name: "Sketchbook",
    cat: "creative",
    bg: "#fffaf0",
    text: "#3a2a1a",
    accent: "#ff6b35",
    muted: "#8a6a4a",
    shape: "#ff6b35",
    premium: false,
  },
  {
    id: "budget",
    name: "Home Budget",
    cat: "personal",
    bg: "#f6fff8",
    text: "#1a3322",
    accent: "#30d158",
    muted: "#5a7a62",
    shape: "#30d158",
    premium: false,
  },
  {
    id: "pulse",
    name: "Pulse",
    cat: "dynamic",
    bg: "linear-gradient(145deg,#101820 0%,#1a3040 50%,#0b1420 100%)",
    bgSolid: "#101820",
    text: "#e8f0f8",
    accent: "#30d158",
    muted: "rgba(232,240,248,.65)",
    shape: "#30d158",
    premium: true,
  },
  {
    id: "plain",
    name: "Plain",
    cat: "minimal",
    bg: "#ffffff",
    text: "#444444",
    accent: "#aeaeb2",
    muted: "#8e8e93",
    shape: "#aeaeb2",
    premium: false,
  },
  {
    id: "impact",
    name: "Impact",
    cat: "bold",
    bg: "#111111",
    text: "#ffffff",
    accent: "#ff375f",
    muted: "rgba(255,255,255,.7)",
    shape: "#ff375f",
    premium: false,
  },
  {
    id: "gazette",
    name: "Gazette",
    cat: "editorial",
    bg: "#f7f2e8",
    text: "#2c241c",
    accent: "#8b6914",
    muted: "#7a6a4a",
    shape: "#8b6914",
    premium: false,
  },
  {
    id: "folio",
    name: "Folio",
    cat: "portfolio",
    bg: "#f8f8fa",
    text: "#222222",
    accent: "#5856d6",
    muted: "#8e8e93",
    shape: "#5856d6",
    premium: false,
  },
  {
    id: "handmade",
    name: "Handmade",
    cat: "craft",
    bg: "#faf6f0",
    text: "#3a2e22",
    accent: "#c45a2c",
    muted: "#8a6a4a",
    shape: "#c45a2c",
    premium: false,
  },
  {
    id: "linen",
    name: "Linen",
    cat: "textured",
    bg: "#f3efe6",
    text: "#2e2a22",
    accent: "#8a7a5a",
    muted: "#7a6a5a",
    shape: "#8a7a5a",
    premium: false,
  },
];

const SIZES = ["Wide (16:9)", "Standard (4:3)", "Tall"];

function downloadBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2500);
}

function themeById(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

function emptyBox(type, theme) {
  const base = {
    id: uid("box"),
    type,
    x: 120 + Math.random() * 80,
    y: 100 + Math.random() * 60,
    w: type === "shape" ? 160 : 320,
    h: type === "shape" ? 120 : type === "chart" ? 220 : type === "table" ? 180 : 80,
    rotation: 0,
    build: "appear",
    buildOrder: 0,
  };
  if (type === "text") {
    return {
      ...base,
      text: "Double-click to edit",
      fontSize: 32,
      color: theme.text,
      align: "left",
      bold: false,
    };
  }
  if (type === "image") {
    return {
      ...base,
      w: 280,
      h: 180,
      src: placeholderImage(theme),
      fit: "cover",
    };
  }
  if (type === "shape") {
    return {
      ...base,
      shape: "rect",
      fill: theme.shape,
      stroke: "transparent",
      radius: 16,
    };
  }
  if (type === "table") {
    return {
      ...base,
      w: 420,
      h: 180,
      rows: [
        [" ", "A", "B", "C"],
        ["1", "12", "18", "9"],
        ["2", "15", "11", "14"],
      ],
      color: theme.accent,
    };
  }
  return {
    ...base,
    chartType: "bar",
    data: [4, 7, 5, 9, 6],
    labels: ["A", "B", "C", "D", "E"],
    color: theme.accent,
  };
}

function placeholderImage(theme) {
  const c = theme.bgSolid || (theme.bg.startsWith("#") ? theme.bg : KN_BLUE);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="360">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="${c}"/><stop offset="1" stop-color="#1c1c1e" stop-opacity=".35"/>
    </linearGradient></defs>
    <rect width="560" height="360" fill="url(#g)"/>
    <circle cx="420" cy="90" r="54" fill="white" opacity=".28"/>
    <text x="36" y="190" fill="white" font-family="Helvetica,Arial" font-size="36" font-weight="700">Image</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function titleSlide(theme) {
  return {
    id: uid("slide"),
    background: "",
    notes: "Welcome the audience. Mention Golden Gate OS.",
    boxes: [
      {
        id: uid("box"),
        type: "text",
        x: 80,
        y: 180,
        w: 800,
        h: 100,
        text: "Golden Gate",
        fontSize: 64,
        color: theme.text,
        align: "center",
        bold: true,
        build: "appear",
        buildOrder: 0,
      },
      {
        id: uid("box"),
        type: "text",
        x: 140,
        y: 300,
        w: 680,
        h: 60,
        text: "Design that feels like the Bay",
        fontSize: 28,
        color: theme.muted,
        align: "center",
        bold: false,
        build: "appear",
        buildOrder: 1,
      },
    ],
  };
}

function chartSlide(theme) {
  return {
    id: uid("slide"),
    background: "",
    notes: "Walk through chart trends. Pause for questions.",
    boxes: [
      {
        id: uid("box"),
        type: "text",
        x: 60,
        y: 40,
        w: 500,
        h: 56,
        text: "Quarterly Momentum",
        fontSize: 36,
        color: theme.text,
        align: "left",
        bold: true,
        build: "appear",
        buildOrder: 0,
      },
      {
        id: uid("box"),
        type: "chart",
        x: 80,
        y: 120,
        w: 520,
        h: 320,
        chartType: "bar",
        data: [12, 18, 15, 24, 28],
        labels: ["Q1", "Q2", "Q3", "Q4", "Q5"],
        color: theme.accent,
        build: "appear",
        buildOrder: 1,
      },
      {
        id: uid("box"),
        type: "shape",
        x: 660,
        y: 160,
        w: 220,
        h: 220,
        shape: "circle",
        fill: theme.shape,
        stroke: "transparent",
        radius: 999,
        build: "appear",
        buildOrder: 2,
      },
    ],
  };
}

function defaultDeck() {
  const theme = THEMES[0];
  return {
    title: "Untitled Presentation",
    themeId: theme.id,
    size: SIZES[0],
    transition: "fade",
    themeChosen: false,
    formatOpen: true,
    zoom: 100,
    slides: [titleSlide(theme), chartSlide(theme)],
  };
}

function deckFromTheme(themeId, size) {
  const theme = themeById(themeId);
  return {
    title: "Untitled Presentation",
    themeId: theme.id,
    size: size || SIZES[0],
    transition: "fade",
    themeChosen: true,
    formatOpen: true,
    zoom: 100,
    slides: [titleSlide(theme), chartSlide(theme)],
  };
}

function installStyles() {
  ensureStyle(
    STYLE_ID,
    `
.gg-kn{--kn-blue:${KN_BLUE};--kn-line:rgba(0,0,0,.1);--kn-muted:#6e6e73;--kn-chrome:#e8e8ed;width:100%;height:100%;display:flex;flex-direction:column;min-height:0;background:#f5f5f7;color:#1d1d1f;font-size:12px;line-height:1.25;position:relative;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif}
.gg-kn *{box-sizing:border-box}
.gg-kn button,.gg-kn input,.gg-kn select,.gg-kn textarea{font:inherit;color:inherit}
.gg-kn button{border:0;cursor:pointer;background:transparent}
.gg-kn-chooser{position:absolute;inset:0;z-index:20;display:flex;background:rgba(20,24,32,.18);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.gg-kn-chooser.hidden{display:none}
.gg-kn-chooser-card{margin:auto;width:min(920px,calc(100% - 28px));height:min(560px,calc(100% - 28px));background:rgba(255,255,255,.92);backdrop-filter:blur(28px) saturate(160%);-webkit-backdrop-filter:blur(28px) saturate(160%);border-radius:12px;box-shadow:0 24px 80px rgba(0,0,0,.35);display:grid;grid-template-columns:168px 1fr;grid-template-rows:1fr auto;overflow:hidden;border:1px solid rgba(0,0,0,.08);color:#1d1d1f}
.gg-kn-chooser-side{grid-row:1 / span 1;padding:44px 10px 12px;background:rgba(246,246,248,.85);border-right:1px solid rgba(0,0,0,.08);overflow:auto}
.gg-kn-chooser-cat{width:100%;display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:7px;text-align:left;font-size:12px;color:#3a3a3c;margin-bottom:1px}
.gg-kn-chooser-cat .ci{width:16px;text-align:center;font-size:11px;opacity:.85}
.gg-kn-chooser-cat.active{background:rgba(0,122,255,.16);color:${KN_BLUE};font-weight:600}
.gg-kn-chooser-main{padding:18px 20px 8px;overflow:auto;background:#fff}
.gg-kn-chooser-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.gg-kn-chooser-head h2{margin:0;font-size:22px;font-weight:700;letter-spacing:-.03em}
.gg-kn-chooser-size{color:${KN_BLUE};font-size:12px;font-weight:600;background:transparent;display:inline-flex;align-items:center;gap:4px}
.gg-kn-chooser-size select{border:0;background:transparent;color:${KN_BLUE};font-weight:600;font-size:12px;outline:none;cursor:pointer}
.gg-kn-theme-sec{margin:0 0 6px;font-size:13px;font-weight:700}
.gg-kn-theme-row{display:flex;gap:14px;overflow:auto;padding:4px 2px 18px;scrollbar-width:thin}
.gg-kn-theme{flex:0 0 148px;cursor:pointer;border:0;background:transparent;padding:0;text-align:left}
.gg-kn-theme .thumb{height:92px;border-radius:6px;border:2px solid transparent;box-shadow:0 1px 3px rgba(0,0,0,.12);display:flex;flex-direction:column;justify-content:center;padding:14px 12px;font-size:13px;font-weight:700;letter-spacing:-.02em;position:relative;overflow:hidden}
.gg-kn-theme .thumb .sub{font-size:10px;font-weight:500;margin-top:6px;opacity:.72}
.gg-kn-theme .star{position:absolute;top:6px;right:6px;width:16px;height:16px;border-radius:3px;background:#5e5ce6;display:grid;place-items:center;color:#fff;font-size:9px;z-index:1}
.gg-kn-theme.selected .thumb{border-color:${KN_BLUE};box-shadow:0 0 0 1px ${KN_BLUE}}
.gg-kn-theme .tname{margin-top:6px;font-size:11px;color:#3a3a3c;text-align:center;width:100%}
.gg-kn-theme.selected .tname{display:inline-block;padding:2px 8px;border-radius:999px;background:${KN_BLUE};color:#fff;font-weight:650;width:auto;margin-left:50%;transform:translateX(-50%)}
.gg-kn-chooser-foot{grid-column:1 / -1;display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid rgba(0,0,0,.08);background:rgba(248,248,250,.95)}
.gg-kn-chooser-foot .gg-btn{height:28px;padding:0 14px;border-radius:6px;background:rgba(0,0,0,.06);font-size:12px}
.gg-kn-chooser-foot .gg-btn.primary{background:${KN_BLUE};color:#fff}
.gg-kn-chooser-foot .gen{display:inline-flex;align-items:center;gap:5px}
.gg-kn-chooser-foot .gen .spark{color:#bf5af2;font-size:13px}
.gg-kn-toolbar{height:54px;min-height:54px;display:flex;align-items:flex-end;justify-content:space-between;gap:4px;padding:4px 10px 6px;border-bottom:1px solid var(--kn-line);background:linear-gradient(180deg,#fafafa,#ececf0);flex:0 0 auto;overflow:auto}
.gg-kn-tool-group{display:flex;align-items:flex-end;gap:2px;flex:0 0 auto}
.gg-kn-tool{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;min-width:44px;padding:2px 6px;border-radius:6px;color:#1d1d1f}
.gg-kn-tool:hover{background:rgba(0,0,0,.06)}
.gg-kn-tool.active{background:rgba(0,0,0,.1)}
.gg-kn-tool .ico{width:22px;height:18px;display:grid;place-items:center;font-size:14px;line-height:1;color:#3a3a3c}
.gg-kn-tool .ico.play{color:${KN_BLUE};font-size:16px}
.gg-kn-tool .lbl{font-size:10px;letter-spacing:-.01em;color:#3a3a3c;white-space:nowrap}
.gg-kn-zoom{height:22px;border-radius:5px;border:1px solid rgba(0,0,0,.12);background:#fff;padding:0 4px;font-size:11px;min-width:58px}
.gg-kn-body{flex:1;min-height:0;display:grid;grid-template-columns:148px 1fr 240px;grid-template-rows:1fr auto}
.gg-kn-body.no-side{grid-template-columns:148px 1fr}
.gg-kn-nav{overflow:auto;padding:10px 8px;border-right:1px solid var(--kn-line);background:#f0f0f3;display:flex;flex-direction:column;gap:8px}
.gg-kn-thumb{width:100%;aspect-ratio:16/9;border-radius:5px;border:2px solid transparent;cursor:pointer;overflow:hidden;position:relative;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.1);padding:0;flex:0 0 auto}
.gg-kn-thumb.active{border-color:${KN_BLUE};box-shadow:0 0 0 1px ${KN_BLUE}}
.gg-kn-thumb .num{position:absolute;left:4px;bottom:3px;font-size:10px;font-weight:700;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.55);z-index:1}
.gg-kn-thumb .mini{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.gg-kn-thumb .mini .mt{position:absolute;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;line-height:1.1}
.gg-kn-stage-wrap{display:flex;align-items:center;justify-content:center;overflow:auto;padding:18px;background:#c8c8ce;background-image:radial-gradient(circle at 50% 40%,rgba(255,255,255,.35),transparent 60%)}
.gg-kn-stage{position:relative;width:min(100%,960px);aspect-ratio:16/9;border-radius:2px;box-shadow:0 1px 2px rgba(0,0,0,.08),0 18px 48px rgba(0,0,0,.22);overflow:hidden;transform-origin:center center;background:#fff}
.gg-kn-stage.trans-fade{animation:gg-kn-fade .45s ease-out}
.gg-kn-stage.trans-slide{animation:gg-kn-slide .45s ease-out}
@keyframes gg-kn-fade{from{opacity:0}to{opacity:1}}
@keyframes gg-kn-slide{from{opacity:.35;transform:translateX(28px)}to{opacity:1;transform:none}}
.gg-kn-box{position:absolute;cursor:move;user-select:none;touch-action:none}
.gg-kn-box.selected{outline:2px solid ${KN_BLUE};outline-offset:1px;z-index:3}
.gg-kn-box.building{animation:gg-kn-appear .4s cubic-bezier(.2,.8,.2,1.1) both}
@keyframes gg-kn-appear{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
.gg-kn-box[data-type=text]{padding:3px 5px;line-height:1.25;white-space:pre-wrap;word-break:break-word}
.gg-kn-box[data-type=text][contenteditable=true]{cursor:text;outline:2px solid ${KN_BLUE}}
.gg-kn-box img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;border-radius:4px}
.gg-kn-box canvas{width:100%;height:100%;display:block}
.gg-kn-box table{width:100%;height:100%;border-collapse:collapse;font-size:12px;background:rgba(255,255,255,.9)}
.gg-kn-box table td{border:1px solid rgba(0,0,0,.18);padding:4px 6px;text-align:center}
.gg-kn-inspector{border-left:1px solid var(--kn-line);padding:12px;overflow:auto;background:#f5f5f7;font-size:12px}
.gg-kn-inspector.hidden{display:none}
.gg-kn-inspector h3{margin:0 0 10px;font-size:15px;font-weight:700;letter-spacing:-.02em;color:#1d1d1f;text-transform:none}
.gg-kn-inspector .sec{margin:0 0 6px;font-size:11px;font-weight:600;color:#1d1d1f}
.gg-kn-inspector .gg-stack{margin-bottom:14px;gap:6px;display:flex;flex-direction:column}
.gg-kn-inspector label{font-size:11px;color:var(--kn-muted)}
.gg-kn-inspector input,.gg-kn-inspector select{height:26px;font-size:12px;border-radius:6px;border:1px solid rgba(0,0,0,.14);background:#fff;padding:0 8px;width:100%}
.gg-kn-inspector .gg-btn{height:28px;padding:0 10px;font-size:12px;border-radius:6px;background:#fff;border:1px solid rgba(0,0,0,.12);width:100%;text-align:center}
.gg-kn-inspector .gg-btn:hover{background:#f0f0f3}
.gg-kn-inspector .gg-btn.danger{color:#ff3b30}
.gg-kn-swatch{width:22px;height:22px;border-radius:5px;border:1.5px solid rgba(0,0,0,.2);padding:0}
.gg-kn-swatch.active{outline:2px solid ${KN_BLUE};outline-offset:1px}
.gg-kn-notes{grid-column:1/-1;border-top:1px solid var(--kn-line);padding:8px 12px;display:flex;gap:10px;align-items:flex-start;background:#f0f0f3;min-height:64px}
.gg-kn-notes .label{min-width:96px;padding-top:8px;font-size:11px;font-weight:600;color:var(--kn-muted)}
.gg-kn-notes textarea{flex:1;min-height:44px;resize:vertical;font-size:12px;border-radius:6px;border:1px solid rgba(0,0,0,.12);background:#fff;padding:6px 8px}
.gg-kn-present{position:fixed;inset:0;z-index:20000;background:#000;display:flex;flex-direction:column;color:#fff}
.gg-kn-present.hidden{display:none}
.gg-kn-present-stage{flex:1;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
.gg-kn-present-slide{width:min(92vw,1280px);aspect-ratio:16/9;border-radius:6px;position:relative;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.55)}
.gg-kn-present-ui{display:flex;gap:8px;align-items:center;padding:6px 12px;background:rgba(20,20,24,.9);border-top:1px solid rgba(255,255,255,.12);height:38px}
.gg-kn-present-notes{flex:1;font-size:11px;color:rgba(255,255,255,.75);max-height:48px;overflow:auto}
.gg-kn-present-ui .gg-btn{height:24px;padding:0 10px;border-radius:5px;background:rgba(255,255,255,.12);color:#fff;font-size:11px}
.gg-kn-print{display:none}
@media print{
  body *{visibility:hidden!important}
  .gg-kn-print,.gg-kn-print *{visibility:visible!important}
  .gg-kn-print{display:block!important;position:absolute;left:0;top:0;width:100%}
  .gg-kn-print-page{page-break-after:always;width:100%;aspect-ratio:16/9;position:relative;overflow:hidden}
}`
  );
}

function bgCss(theme, slideBg) {
  if (slideBg) return slideBg;
  return theme.bg;
}

function solidBg(theme, slideBg) {
  if (slideBg && slideBg.startsWith("#")) return slideBg;
  return theme.bgSolid || (theme.bg.startsWith("#") ? theme.bg : "#1c1c1e");
}

export function mountKeynote(root, api) {
  installStyles();
  let deck = loadJSON(STORE_KEY, defaultDeck());
  if (!deck?.slides?.length) deck = defaultDeck();
  if (deck.themeChosen == null) deck.themeChosen = true;
  if (!deck.themeId) deck.themeId = "basic-white";
  if (!deck.size) deck.size = SIZES[0];
  if (deck.formatOpen == null) deck.formatOpen = true;
  if (deck.zoom == null) deck.zoom = 100;
  if (!themeById(deck.themeId)) deck.themeId = "basic-white";

  let slideIndex = 0;
  let selectedId = null;
  let drag = null;
  let presentBuild = 0;
  let recording = null;
  let chooserCat = "all";
  let chooserTheme = deck.themeId || "basic-white";

  api?.setTitle?.(deck.title || "Keynote");

  root.innerHTML = `
    <div class="gg-kn">
      <div class="gg-kn-chooser ${deck.themeChosen ? "hidden" : ""}" data-chooser>
        <div class="gg-kn-chooser-card">
          <aside class="gg-kn-chooser-side" data-cats></aside>
          <div class="gg-kn-chooser-main">
            <div class="gg-kn-chooser-head">
              <h2>Choose a Theme</h2>
              <label class="gg-kn-chooser-size">
                <select data-size>${SIZES.map((s) => `<option value="${esc(s)}" ${s === deck.size ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
                <span aria-hidden="true">⇅</span>
              </label>
            </div>
            <div data-themes></div>
          </div>
          <div class="gg-kn-chooser-foot">
            <button type="button" class="gg-btn" data-cancel>Cancel</button>
            <button type="button" class="gg-btn gen" data-generate><span class="spark">✦</span> Generate</button>
            <button type="button" class="gg-btn primary" data-create>Create</button>
          </div>
        </div>
      </div>
      <div class="gg-kn-toolbar" data-toolbar>
        <div class="gg-kn-tool-group">
          <button type="button" class="gg-kn-tool" data-act="view" title="View"><span class="ico">▥</span><span class="lbl">View</span></button>
          <label class="gg-kn-tool" title="Zoom"><span class="ico"><select class="gg-kn-zoom" data-zoom>
            ${[50, 75, 100, 125, 150, 200].map((z) => `<option value="${z}" ${z === Number(deck.zoom) ? "selected" : ""}>${z}%</option>`).join("")}
          </select></span><span class="lbl">Zoom</span></label>
          <button type="button" class="gg-kn-tool" data-act="add-slide" title="Add Slide"><span class="ico">＋</span><span class="lbl">Add Slide</span></button>
          <button type="button" class="gg-kn-tool" data-act="present" title="Play"><span class="ico play">▶</span><span class="lbl">Play</span></button>
        </div>
        <div class="gg-kn-tool-group">
          <button type="button" class="gg-kn-tool" data-act="table" title="Table"><span class="ico">▦</span><span class="lbl">Table</span></button>
          <button type="button" class="gg-kn-tool" data-act="chart" title="Chart"><span class="ico">▮</span><span class="lbl">Chart</span></button>
          <button type="button" class="gg-kn-tool" data-act="text" title="Text"><span class="ico">T</span><span class="lbl">Text</span></button>
          <button type="button" class="gg-kn-tool" data-act="shape" title="Shape"><span class="ico">⬡</span><span class="lbl">Shape</span></button>
          <button type="button" class="gg-kn-tool" data-act="media" title="Media"><span class="ico">🖼</span><span class="lbl">Media</span></button>
          <button type="button" class="gg-kn-tool" data-act="comment" title="Comment"><span class="ico">💬</span><span class="lbl">Comment</span></button>
        </div>
        <div class="gg-kn-tool-group">
          <button type="button" class="gg-kn-tool" data-act="collab" title="Collaborate"><span class="ico">👤+</span><span class="lbl">Collaborate</span></button>
          <button type="button" class="gg-kn-tool ${deck.formatOpen ? "active" : ""}" data-act="format" title="Format"><span class="ico">🖌</span><span class="lbl">Format</span></button>
          <button type="button" class="gg-kn-tool" data-act="animate" title="Animate"><span class="ico">✦</span><span class="lbl">Animate</span></button>
        </div>
      </div>
      <div class="gg-kn-body ${deck.formatOpen ? "" : "no-side"}" data-body>
        <aside class="gg-kn-nav" data-nav></aside>
        <div class="gg-kn-stage-wrap"><div class="gg-kn-stage" data-stage></div></div>
        <aside class="gg-kn-inspector ${deck.formatOpen ? "" : "hidden"}" data-inspector></aside>
        <div class="gg-kn-notes">
          <span class="label">Speaker Notes</span>
          <textarea data-notes placeholder="Notes for this slide…"></textarea>
        </div>
      </div>
      <div class="gg-kn-present hidden" data-present-overlay>
        <div class="gg-kn-present-stage"><div class="gg-kn-present-slide" data-present-slide></div></div>
        <div class="gg-kn-present-ui">
          <button class="gg-btn" data-p-prev>←</button>
          <button class="gg-btn" data-p-next>→</button>
          <span class="gg-kn-present-notes" data-p-notes></span>
          <button class="gg-btn" data-p-exit>Esc</button>
        </div>
      </div>
      <div class="gg-kn-print" data-print></div>
    </div>
  `;

  const nav = root.querySelector("[data-nav]");
  const stage = root.querySelector("[data-stage]");
  const inspector = root.querySelector("[data-inspector]");
  const notesEl = root.querySelector("[data-notes]");
  const presentOverlay = root.querySelector("[data-present-overlay]");
  const presentSlide = root.querySelector("[data-present-slide]");
  const chooser = root.querySelector("[data-chooser]");
  const catsEl = root.querySelector("[data-cats]");
  const themesEl = root.querySelector("[data-themes]");
  const body = root.querySelector("[data-body]");
  const formatBtn = root.querySelector('[data-act="format"]');

  function persist() {
    saveJSON(STORE_KEY, deck);
    api?.setTitle?.(deck.title || "Keynote");
  }

  function slide() {
    return deck.slides[slideIndex];
  }

  function theme() {
    return themeById(deck.themeId);
  }

  function scaleFactor() {
    const rect = stage.getBoundingClientRect();
    return rect.width / SLIDE_W || 1;
  }

  function applyZoom() {
    const z = Number(deck.zoom) || 100;
    stage.style.width = `min(100%, ${(960 * z) / 100}px)`;
  }

  function drawChart(canvas, box) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, box.w);
    const h = Math.max(1, box.h);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const data = box.data || [1, 2, 3];
    const max = Math.max(...data, 1);
    const pad = 24;
    const chartW = w - pad * 2;
    const chartH = h - pad * 2;
    ctx.fillStyle = "rgba(128,128,128,.12)";
    ctx.fillRect(0, 0, w, h);
    if (box.chartType === "line") {
      ctx.strokeStyle = box.color || KN_BLUE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      data.forEach((v, i) => {
        const x = pad + (i / Math.max(data.length - 1, 1)) * chartW;
        const y = pad + chartH - (v / max) * chartH;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      ctx.stroke();
      ctx.fillStyle = box.color || KN_BLUE;
      data.forEach((v, i) => {
        const x = pad + (i / Math.max(data.length - 1, 1)) * chartW;
        const y = pad + chartH - (v / max) * chartH;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      const gap = 8;
      const bw = (chartW - gap * (data.length - 1)) / data.length;
      data.forEach((v, i) => {
        const bh = (v / max) * chartH;
        const x = pad + i * (bw + gap);
        const y = pad + chartH - bh;
        ctx.fillStyle = box.color || KN_BLUE;
        ctx.fillRect(x, y, bw, bh);
      });
    }
  }

  function renderBoxEl(box, animate) {
    const el = document.createElement("div");
    el.className = "gg-kn-box" + (box.id === selectedId ? " selected" : "") + (animate ? " building" : "");
    el.dataset.id = box.id;
    el.dataset.type = box.type;
    el.style.left = `${box.x}px`;
    el.style.top = `${box.y}px`;
    el.style.width = `${box.w}px`;
    el.style.height = `${box.h}px`;
    if (box.type === "text") {
      el.style.fontSize = `${box.fontSize || 28}px`;
      el.style.color = box.color || theme().text;
      el.style.textAlign = box.align || "left";
      el.style.fontWeight = box.bold ? "700" : "400";
      el.textContent = box.text || "";
    } else if (box.type === "image") {
      const img = document.createElement("img");
      img.src = box.src || placeholderImage(theme());
      img.alt = "";
      el.appendChild(img);
    } else if (box.type === "shape") {
      const inner = document.createElement("div");
      inner.style.width = "100%";
      inner.style.height = "100%";
      inner.style.background = box.fill || theme().shape;
      if (box.shape === "circle") inner.style.borderRadius = "50%";
      else if (box.shape === "round") inner.style.borderRadius = `${box.radius || 16}px`;
      else inner.style.borderRadius = `${box.radius || 8}px`;
      el.appendChild(inner);
    } else if (box.type === "table") {
      const table = document.createElement("table");
      (box.rows || []).forEach((row, ri) => {
        const tr = document.createElement("tr");
        row.forEach((cell) => {
          const td = document.createElement("td");
          td.textContent = cell;
          if (ri === 0) {
            td.style.background = box.color || theme().accent;
            td.style.color = "#fff";
            td.style.fontWeight = "650";
          }
          tr.appendChild(td);
        });
        table.appendChild(tr);
      });
      el.appendChild(table);
    } else if (box.type === "chart") {
      const canvas = document.createElement("canvas");
      el.appendChild(canvas);
      requestAnimationFrame(() => drawChart(canvas, box));
    }
    return el;
  }

  function paintStage(target, s, opts = {}) {
    const th = theme();
    target.style.background = bgCss(th, s.background);
    target.innerHTML = "";
    const boxes = [...(s.boxes || [])].sort((a, b) => (a.buildOrder || 0) - (b.buildOrder || 0));
    const maxBuild = opts.buildLimit == null ? Infinity : opts.buildLimit;
    boxes.forEach((box) => {
      if ((box.buildOrder || 0) > maxBuild) return;
      const animate = opts.animateBuilds && box.build === "appear";
      target.appendChild(renderBoxEl(box, animate));
    });
  }

  function renderNav() {
    const th = theme();
    nav.innerHTML = deck.slides
      .map((s, i) => {
        const bg = solidBg(th, s.background);
        const title = (s.boxes || []).find((b) => b.type === "text");
        const titleColor = title?.color || th.text;
        return `<button type="button" class="gg-kn-thumb ${i === slideIndex ? "active" : ""}" data-i="${i}" style="background:${bg}">
          <div class="mini">${title ? `<span class="mt" style="left:8%;top:38%;width:84%;font-size:9px;color:${esc(titleColor)}">${esc((title.text || "").slice(0, 28))}</span>` : ""}</div>
          <span class="num">${i + 1}</span>
        </button>`;
      })
      .join("");
  }

  function renderInspector() {
    const th = theme();
    const s = slide();
    const box = s.boxes.find((b) => b.id === selectedId);
    inspector.innerHTML = `
      <h3>Format</h3>
      <div class="sec">Theme</div>
      <div class="gg-stack">
        <div class="gg-row" style="display:flex;flex-wrap:wrap;gap:6px">
          ${THEMES.slice(0, 8)
            .map(
              (t) =>
                `<button type="button" class="gg-kn-swatch ${t.id === deck.themeId ? "active" : ""}" data-theme="${t.id}" title="${esc(t.name)}" style="background:${t.bgSolid || (t.bg.startsWith("#") ? t.bg : "#ff375f")}"></button>`
            )
            .join("")}
        </div>
        <button type="button" class="gg-btn" data-rechoose>Choose Theme…</button>
        <label>Transition
          <select data-transition>
            <option value="fade" ${deck.transition === "fade" ? "selected" : ""}>Fade</option>
            <option value="slide" ${deck.transition === "slide" ? "selected" : ""}>Slide</option>
          </select>
        </label>
        <label>Slide background
          <input type="color" data-slide-bg value="${(s.background && s.background.startsWith("#") ? s.background : solidBg(th, "")).slice(0, 7)}" />
        </label>
        <button type="button" class="gg-btn" data-clear-bg>Use theme background</button>
        <label>Title
          <input type="text" data-title value="${esc(deck.title)}" />
        </label>
      </div>
      <div class="sec">Selection</div>
      <div class="gg-stack" data-sel>
        ${box ? boxInspector(box) : `<p style="color:var(--kn-muted);margin:0">Select an object on the slide to edit.</p>`}
      </div>
      <div class="sec">Export</div>
      <div class="gg-stack">
        <button type="button" class="gg-btn" data-ex="json">Export JSON</button>
        <button type="button" class="gg-btn" data-ex="pdf">Print / PDF</button>
        <button type="button" class="gg-btn" data-ex="png">Export PNGs</button>
        <button type="button" class="gg-btn" data-ex="video">Export Video</button>
        <button type="button" class="gg-btn danger" data-del-slide>Delete Slide</button>
      </div>
    `;
  }

  function boxInspector(box) {
    if (box.type === "text") {
      return `
        <label>Font size <input type="number" min="12" max="120" data-prop="fontSize" value="${box.fontSize || 28}" /></label>
        <label>Color <input type="color" data-prop="color" value="${toHex(box.color || theme().text)}" /></label>
        <label>Align
          <select data-prop="align">
            <option value="left" ${box.align === "left" ? "selected" : ""}>Left</option>
            <option value="center" ${box.align === "center" ? "selected" : ""}>Center</option>
            <option value="right" ${box.align === "right" ? "selected" : ""}>Right</option>
          </select>
        </label>
        <label style="display:flex;align-items:center;gap:6px"><input type="checkbox" data-prop="bold" ${box.bold ? "checked" : ""}/> Bold</label>
        ${buildFields(box)}
      `;
    }
    if (box.type === "shape") {
      return `
        <label>Fill <input type="color" data-prop="fill" value="${toHex(box.fill || theme().shape)}" /></label>
        <label>Shape
          <select data-prop="shape">
            <option value="rect" ${box.shape === "rect" ? "selected" : ""}>Rectangle</option>
            <option value="round" ${box.shape === "round" ? "selected" : ""}>Rounded</option>
            <option value="circle" ${box.shape === "circle" ? "selected" : ""}>Circle</option>
          </select>
        </label>
        ${buildFields(box)}
      `;
    }
    if (box.type === "chart") {
      return `
        <label>Type
          <select data-prop="chartType">
            <option value="bar" ${box.chartType === "bar" ? "selected" : ""}>Bar</option>
            <option value="line" ${box.chartType === "line" ? "selected" : ""}>Line</option>
          </select>
        </label>
        <label>Color <input type="color" data-prop="color" value="${toHex(box.color || theme().accent)}" /></label>
        <label>Data (comma) <input data-chart-data value="${(box.data || []).join(",")}" /></label>
        ${buildFields(box)}
      `;
    }
    if (box.type === "table") {
      return `
        <label>Header color <input type="color" data-prop="color" value="${toHex(box.color || theme().accent)}" /></label>
        ${buildFields(box)}
      `;
    }
    return `
      <button type="button" class="gg-btn" data-replace-image>Replace image…</button>
      ${buildFields(box)}
    `;
  }

  function buildFields(box) {
    return `
      <label>Build
        <select data-prop="build">
          <option value="appear" ${box.build === "appear" ? "selected" : ""}>Appear</option>
          <option value="none" ${box.build === "none" ? "selected" : ""}>None</option>
        </select>
      </label>
      <label>Build order <input type="number" min="0" max="20" data-prop="buildOrder" value="${box.buildOrder || 0}" /></label>
      <button type="button" class="gg-btn danger" data-del-box>Delete</button>
    `;
  }

  function toHex(c) {
    if (!c) return "#ffffff";
    if (c.startsWith("#") && c.length === 7) return c;
    return KN_BLUE;
  }

  function renderChooser() {
    catsEl.innerHTML = THEME_CATS.map(
      (c) =>
        `<button type="button" class="gg-kn-chooser-cat ${chooserCat === c.id ? "active" : ""}" data-cat="${c.id}"><span class="ci">${c.icon}</span>${esc(c.name)}</button>`
    ).join("");

    const groups = {};
    THEMES.forEach((t) => {
      if (chooserCat !== "all" && t.cat !== chooserCat) return;
      (groups[t.cat] || (groups[t.cat] = [])).push(t);
    });
    themesEl.innerHTML = Object.entries(groups)
      .map(([cat, list]) => {
        const label = THEME_CATS.find((c) => c.id === cat)?.name || cat;
        return `<div class="gg-kn-theme-sec">${esc(label)}</div>
          <div class="gg-kn-theme-row">${list
            .map(
              (t) => `<button type="button" class="gg-kn-theme ${chooserTheme === t.id ? "selected" : ""}" data-theme-pick="${t.id}">
                <div class="thumb" style="background:${esc(t.bgSolid || t.bg)};color:${esc(t.text)}">
                  ${t.premium ? `<span class="star">★</span>` : ""}
                  <span>Presentation</span>
                  <span class="sub" style="color:${esc(t.muted)}">Subtitle</span>
                </div>
                <div class="tname">${esc(t.name)}</div>
              </button>`
            )
            .join("")}</div>`;
      })
      .join("");
  }

  function showChooser(show) {
    chooser.classList.toggle("hidden", !show);
    if (show) renderChooser();
  }

  function setFormatOpen(open) {
    deck.formatOpen = open;
    formatBtn.classList.toggle("active", open);
    body.classList.toggle("no-side", !open);
    inspector.classList.toggle("hidden", !open);
    persist();
  }

  function render(opts = {}) {
    const s = slide();
    stage.classList.remove("trans-fade", "trans-slide");
    if (opts.transition) {
      void stage.offsetWidth;
      stage.classList.add(deck.transition === "slide" ? "trans-slide" : "trans-fade");
    }
    paintStage(stage, s, opts);
    notesEl.value = s.notes || "";
    applyZoom();
    renderNav();
    renderInspector();
    persist();
  }

  function selectBox(id) {
    selectedId = id;
    render();
  }

  function addBox(type) {
    const box = emptyBox(type, theme());
    box.buildOrder = slide().boxes.length;
    slide().boxes.push(box);
    selectedId = box.id;
    render();
  }

  function addSlide() {
    const th = theme();
    deck.slides.splice(slideIndex + 1, 0, {
      id: uid("slide"),
      background: "",
      notes: "",
      boxes: [
        {
          id: uid("box"),
          type: "text",
          x: 100,
          y: 200,
          w: 760,
          h: 80,
          text: "New Slide",
          fontSize: 44,
          color: th.text,
          align: "center",
          bold: true,
          build: "appear",
          buildOrder: 0,
        },
      ],
    });
    slideIndex += 1;
    selectedId = null;
    render({ transition: true });
  }

  function applyTheme(themeId) {
    deck.themeId = themeId;
    const th = theme();
    deck.slides.forEach((s) => {
      s.boxes.forEach((b) => {
        if (b.type === "text") {
          if (!b.color || THEMES.some((x) => x.text === b.color || x.muted === b.color)) {
            b.color = b.bold || (b.fontSize || 0) > 40 ? th.text : th.muted;
          }
        }
        if (b.type === "shape") b.fill = th.shape;
        if (b.type === "chart" || b.type === "table") b.color = th.accent;
      });
    });
  }

  root.querySelector("[data-toolbar]").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === "view") {
      showDesktopToast("Navigator + canvas view");
    } else if (act === "add-slide") {
      addSlide();
    } else if (act === "present") {
      openPresenter();
    } else if (act === "table") {
      addBox("table");
    } else if (act === "chart") {
      addBox("chart");
    } else if (act === "text") {
      addBox("text");
    } else if (act === "shape") {
      addBox("shape");
    } else if (act === "media") {
      addBox("image");
    } else if (act === "comment") {
      slide().notes = (slide().notes || "") + (slide().notes ? "\n" : "") + "Comment: ";
      notesEl.value = slide().notes;
      notesEl.focus();
      persist();
      showDesktopToast("Comment added to speaker notes");
    } else if (act === "collab") {
      showDesktopToast("Collaboration invite ready");
    } else if (act === "format") {
      setFormatOpen(!deck.formatOpen);
    } else if (act === "animate") {
      render({ animateBuilds: true });
      showDesktopToast("Build animations previewed");
    }
  });

  root.querySelector("[data-zoom]").addEventListener("change", (e) => {
    deck.zoom = Number(e.target.value) || 100;
    applyZoom();
    persist();
  });

  nav.addEventListener("click", (e) => {
    const thumb = e.target.closest("[data-i]");
    if (!thumb) return;
    slideIndex = Number(thumb.dataset.i);
    selectedId = null;
    render({ transition: true });
  });

  notesEl.addEventListener("input", () => {
    slide().notes = notesEl.value;
    persist();
  });

  stage.addEventListener("pointerdown", (e) => {
    const boxEl = e.target.closest(".gg-kn-box");
    if (!boxEl) {
      selectedId = null;
      render();
      return;
    }
    if (boxEl.isContentEditable) return;
    const id = boxEl.dataset.id;
    selectBox(id);
    const box = slide().boxes.find((b) => b.id === id);
    if (!box) return;
    const scale = scaleFactor();
    drag = {
      id,
      ox: e.clientX,
      oy: e.clientY,
      bx: box.x,
      by: box.y,
      scale,
    };
    boxEl.setPointerCapture(e.pointerId);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const box = slide().boxes.find((b) => b.id === drag.id);
    if (!box) return;
    box.x = Math.round(drag.bx + (e.clientX - drag.ox) / drag.scale);
    box.y = Math.round(drag.by + (e.clientY - drag.oy) / drag.scale);
    const el = stage.querySelector(`[data-id="${box.id}"]`);
    if (el) {
      el.style.left = `${box.x}px`;
      el.style.top = `${box.y}px`;
    }
  });

  stage.addEventListener("pointerup", () => {
    if (drag) {
      drag = null;
      persist();
    }
  });

  stage.addEventListener("dblclick", (e) => {
    const boxEl = e.target.closest('.gg-kn-box[data-type="text"]');
    if (!boxEl) return;
    boxEl.contentEditable = "true";
    boxEl.focus();
    const range = document.createRange();
    range.selectNodeContents(boxEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    const finish = () => {
      const box = slide().boxes.find((b) => b.id === boxEl.dataset.id);
      if (box) box.text = boxEl.textContent;
      boxEl.contentEditable = "false";
      persist();
      boxEl.removeEventListener("blur", finish);
    };
    boxEl.addEventListener("blur", finish);
  });

  inspector.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("[data-transition]")) {
      deck.transition = t.value;
      persist();
      return;
    }
    if (t.matches("[data-slide-bg]")) {
      slide().background = t.value;
      render();
      return;
    }
    if (t.matches("[data-title]")) {
      deck.title = t.value || "Untitled Presentation";
      persist();
      return;
    }
    const box = slide().boxes.find((b) => b.id === selectedId);
    if (!box) return;
    if (t.matches("[data-chart-data]")) {
      box.data = t.value
        .split(",")
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n));
      render();
      return;
    }
    if (t.matches("[data-prop]")) {
      const prop = t.dataset.prop;
      let val = t.type === "checkbox" ? t.checked : t.value;
      if (prop === "fontSize" || prop === "buildOrder") val = Number(val);
      box[prop] = val;
      render();
    }
  });

  inspector.addEventListener("click", (e) => {
    const themeBtn = e.target.closest("[data-theme]");
    if (themeBtn) {
      applyTheme(themeBtn.dataset.theme);
      render();
      return;
    }
    if (e.target.closest("[data-rechoose]")) {
      chooserTheme = deck.themeId;
      showChooser(true);
      return;
    }
    if (e.target.closest("[data-clear-bg]")) {
      slide().background = "";
      render();
      return;
    }
    if (e.target.closest("[data-del-box]") && selectedId) {
      slide().boxes = slide().boxes.filter((b) => b.id !== selectedId);
      selectedId = null;
      render();
      return;
    }
    if (e.target.closest("[data-del-slide]")) {
      if (deck.slides.length <= 1) {
        showDesktopToast("Keep at least one slide");
        return;
      }
      deck.slides.splice(slideIndex, 1);
      slideIndex = Math.min(slideIndex, deck.slides.length - 1);
      selectedId = null;
      render({ transition: true });
      return;
    }
    if (e.target.closest("[data-replace-image]")) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const box = slide().boxes.find((b) => b.id === selectedId);
          if (box) {
            box.src = reader.result;
            render();
          }
        };
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }
    const ex = e.target.closest("[data-ex]");
    if (ex) handleExport(ex.dataset.ex);
  });

  catsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    chooserCat = btn.dataset.cat;
    renderChooser();
  });

  themesEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-pick]");
    if (!btn) return;
    chooserTheme = btn.dataset.themePick;
    renderChooser();
  });

  root.querySelector("[data-size]").addEventListener("change", (e) => {
    deck.size = e.target.value;
    persist();
  });

  root.querySelector("[data-cancel]").addEventListener("click", () => {
    if (!deck.themeChosen) {
      deck.themeChosen = true;
      persist();
    }
    showChooser(false);
  });

  root.querySelector("[data-generate]").addEventListener("click", () => {
    const premium = THEMES.filter((t) => t.premium);
    chooserTheme = (premium[Math.floor(Math.random() * premium.length)] || THEMES[0]).id;
    renderChooser();
    showDesktopToast("Generated a theme suggestion");
  });

  root.querySelector("[data-create]").addEventListener("click", () => {
    const size = root.querySelector("[data-size]").value;
    if (!deck.themeChosen) {
      deck = deckFromTheme(chooserTheme, size);
    } else {
      applyTheme(chooserTheme);
      deck.size = size;
      deck.themeChosen = true;
    }
    slideIndex = 0;
    selectedId = null;
    chooserTheme = deck.themeId;
    showChooser(false);
    render();
  });

  function maxBuildOrder(s) {
    return Math.max(0, ...(s.boxes || []).map((b) => b.buildOrder || 0));
  }

  function openPresenter() {
    presentBuild = 0;
    presentOverlay.classList.remove("hidden");
    paintPresenter();
  }

  function paintPresenter() {
    const s = slide();
    presentSlide.style.background = bgCss(theme(), s.background);
    paintStage(presentSlide, s, { buildLimit: presentBuild, animateBuilds: true });
    presentSlide.classList.remove("trans-fade", "trans-slide");
    void presentSlide.offsetWidth;
    presentSlide.classList.add(deck.transition === "slide" ? "trans-slide" : "trans-fade");
    root.querySelector("[data-p-notes]").textContent = s.notes || "No speaker notes";
  }

  function presentNext() {
    const s = slide();
    if (presentBuild < maxBuildOrder(s)) {
      presentBuild += 1;
      paintPresenter();
      return;
    }
    if (slideIndex < deck.slides.length - 1) {
      slideIndex += 1;
      presentBuild = 0;
      selectedId = null;
      renderNav();
      paintPresenter();
    }
  }

  function presentPrev() {
    if (presentBuild > 0) {
      presentBuild -= 1;
      paintPresenter();
      return;
    }
    if (slideIndex > 0) {
      slideIndex -= 1;
      presentBuild = maxBuildOrder(slide());
      selectedId = null;
      renderNav();
      paintPresenter();
    }
  }

  function closePresenter() {
    presentOverlay.classList.add("hidden");
    render();
  }

  root.querySelector("[data-p-next]").addEventListener("click", presentNext);
  root.querySelector("[data-p-prev]").addEventListener("click", presentPrev);
  root.querySelector("[data-p-exit]").addEventListener("click", closePresenter);

  function onKey(e) {
    if (presentOverlay.classList.contains("hidden")) return;
    if (e.key === "Escape") closePresenter();
    if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
      e.preventDefault();
      presentNext();
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      presentPrev();
    }
  }
  window.addEventListener("keydown", onKey);

  async function renderSlideToCanvas(s) {
    const canvas = document.createElement("canvas");
    canvas.width = SLIDE_W;
    canvas.height = SLIDE_H;
    const ctx = canvas.getContext("2d");
    const th = theme();
    ctx.fillStyle = solidBg(th, s.background);
    ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);
    for (const box of s.boxes || []) {
      if (box.type === "shape") {
        ctx.fillStyle = box.fill || th.shape;
        if (box.shape === "circle") {
          ctx.beginPath();
          ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const r = box.shape === "round" ? box.radius || 16 : 8;
          roundRect(ctx, box.x, box.y, box.w, box.h, r);
          ctx.fill();
        }
      } else if (box.type === "text") {
        ctx.fillStyle = box.color || th.text;
        ctx.font = `${box.bold ? "700" : "400"} ${box.fontSize || 28}px ${getComputedStyle(document.body).fontFamily}`;
        ctx.textAlign = box.align || "left";
        const lines = String(box.text || "").split("\n");
        let x = box.x;
        if (box.align === "center") x = box.x + box.w / 2;
        if (box.align === "right") x = box.x + box.w;
        lines.forEach((line, i) => ctx.fillText(line, x, box.y + (box.fontSize || 28) + i * ((box.fontSize || 28) * 1.25)));
      } else if (box.type === "chart") {
        const tmp = document.createElement("canvas");
        tmp.width = box.w;
        tmp.height = box.h;
        drawChart(tmp, box);
        ctx.drawImage(tmp, box.x, box.y, box.w, box.h);
      } else if (box.type === "table") {
        ctx.fillStyle = "rgba(255,255,255,.9)";
        ctx.fillRect(box.x, box.y, box.w, box.h);
        const rows = box.rows || [];
        const rh = box.h / Math.max(rows.length, 1);
        const cw = box.w / Math.max(rows[0]?.length || 1, 1);
        rows.forEach((row, ri) => {
          row.forEach((cell, ci) => {
            if (ri === 0) {
              ctx.fillStyle = box.color || th.accent;
              ctx.fillRect(box.x + ci * cw, box.y + ri * rh, cw, rh);
              ctx.fillStyle = "#fff";
            } else {
              ctx.fillStyle = th.text;
            }
            ctx.font = "12px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(String(cell), box.x + ci * cw + cw / 2, box.y + ri * rh + rh / 2 + 4);
          });
        });
      } else if (box.type === "image" && box.src) {
        await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, box.x, box.y, box.w, box.h);
            resolve();
          };
          img.onerror = resolve;
          img.src = box.src;
        });
      }
    }
    return canvas;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  async function exportPngZip() {
    const files = {};
    for (let i = 0; i < deck.slides.length; i++) {
      const canvas = await renderSlideToCanvas(deck.slides[i]);
      const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
      const buf = new Uint8Array(await blob.arrayBuffer());
      files[`slide-${String(i + 1).padStart(2, "0")}.png`] = buf;
    }
    files["presentation.json"] = strToU8(JSON.stringify(deck, null, 2));
    const zipped = zipSync(files);
    downloadBlob(new Blob([zipped], { type: "application/zip" }), `${safeName(deck.title)}.keynote-pngs.zip`);
    showDesktopToast("Exported PNG sequence + JSON");
  }

  function exportPdfPrint() {
    const printRoot = root.querySelector("[data-print]");
    const th = theme();
    printRoot.innerHTML = deck.slides
      .map((s) => {
        const boxes = (s.boxes || [])
          .map((b) => {
            if (b.type === "text") {
              return `<div style="position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;font-size:${b.fontSize}px;color:${b.color};text-align:${b.align};font-weight:${b.bold ? 700 : 400}">${esc(b.text)}</div>`;
            }
            if (b.type === "shape") {
              const rad = b.shape === "circle" ? "50%" : `${b.radius || 8}px`;
              return `<div style="position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;background:${b.fill};border-radius:${rad}"></div>`;
            }
            return "";
          })
          .join("");
        return `<div class="gg-kn-print-page" style="background:${bgCss(th, s.background)}">${boxes}</div>`;
      })
      .join("");
    window.print();
  }

  async function exportVideo() {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = SLIDE_W;
      canvas.height = SLIDE_H;
      const stream = canvas.captureStream(30);
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      const done = new Promise((resolve) => {
        recorder.onstop = () => resolve();
      });
      recorder.start();
      recording = recorder;
      const ctx = canvas.getContext("2d");
      for (let i = 0; i < deck.slides.length; i++) {
        const frame = await renderSlideToCanvas(deck.slides[i]);
        ctx.clearRect(0, 0, SLIDE_W, SLIDE_H);
        ctx.drawImage(frame, 0, 0);
        await wait(900);
      }
      recorder.stop();
      recording = null;
      await done;
      downloadBlob(new Blob(chunks, { type: "video/webm" }), `${safeName(deck.title)}.webm`);
      showDesktopToast("Recorded slide video (WebM)");
    } catch {
      showDesktopToast("Video capture unavailable — exporting PNG sequence instead");
      await exportPngZip();
    }
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function safeName(name) {
    return String(name || "presentation").replace(/[^\w\-]+/g, "_").slice(0, 48);
  }

  async function handleExport(kind) {
    if (kind === "json") {
      downloadBlob(new Blob([JSON.stringify(deck, null, 2)], { type: "application/json" }), `${safeName(deck.title)}.key.json`);
      showDesktopToast("Downloaded presentation JSON");
    } else if (kind === "pdf") {
      exportPdfPrint();
    } else if (kind === "png") {
      await exportPngZip();
    } else if (kind === "video") {
      await exportVideo();
    }
  }

  if (!deck.themeChosen) renderChooser();
  render();

  return () => {
    window.removeEventListener("keydown", onKey);
    if (recording && recording.state !== "inactive") recording.stop();
  };
}
