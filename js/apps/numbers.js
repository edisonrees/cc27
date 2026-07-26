import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle } from "./shared.js";

const STORE_KEY = "gg-numbers-v2";
const STYLE_ID = "gg-numbers-styles";
const ROWS = 30;
const COLS = 20;
const NUM_GREEN = "#00a551";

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
  { id: "basic-white", name: "Basic White", cat: "basic", bg: "#ffffff", fg: "#1d1d1f", accent: NUM_GREEN },
  { id: "basic-black", name: "Basic Black", cat: "basic", bg: "#1c1c1e", fg: "#f5f5f7", accent: "#30d158" },
  { id: "classic-white", name: "Classic White", cat: "basic", bg: "#fafafa", fg: "#222", accent: "#248a3d" },
  { id: "white", name: "White", cat: "basic", bg: "#ffffff", fg: "#111", accent: "#34c759" },
  { id: "travel", name: "Travel Colorful", cat: "premium", bg: "#e8f4ff", fg: "#0b3d5c", accent: "#007aff" },
  { id: "minimalist", name: "Standard Minimalist", cat: "premium", bg: "#f4f4f5", fg: "#333", accent: "#8e8e93" },
  { id: "scientific", name: "Scientific Muted", cat: "premium", bg: "#eef2ea", fg: "#2c3a2e", accent: "#6b8f71" },
  { id: "wedding", name: "Wedding Elegant", cat: "premium", bg: "#fff8f5", fg: "#5c3a3a", accent: "#c45a7a" },
  { id: "branding", name: "Branding Modern", cat: "business", bg: "#0b1420", fg: "#e8eef5", accent: "#64d2ff" },
  { id: "biz-modern", name: "Business Modern", cat: "business", bg: "#f0f4f8", fg: "#1a2a3a", accent: "#0071e3" },
  { id: "startup", name: "Startup Simple", cat: "business", bg: "#ffffff", fg: "#111", accent: "#30d158" },
  { id: "sales", name: "Sales Bold", cat: "business", bg: "#fff5eb", fg: "#3a2208", accent: "#ff9f0a" },
  { id: "class", name: "Classroom", cat: "education", bg: "#f7fbff", fg: "#1a3350", accent: "#5ac8fa" },
  { id: "lab", name: "Lab Notes", cat: "education", bg: "#f5fff5", fg: "#1e3a1e", accent: NUM_GREEN },
  { id: "sketch", name: "Sketchbook", cat: "creative", bg: "#fffaf0", fg: "#3a2a1a", accent: "#ff6b35" },
  { id: "budget", name: "Home Budget", cat: "personal", bg: "#f6fff8", fg: "#1a3322", accent: NUM_GREEN },
  { id: "pulse", name: "Pulse", cat: "dynamic", bg: "#101820", fg: "#e8f0f8", accent: "#30d158" },
  { id: "plain", name: "Plain", cat: "minimal", bg: "#ffffff", fg: "#444", accent: "#aeaeb2" },
  { id: "impact", name: "Impact", cat: "bold", bg: "#111", fg: "#fff", accent: "#ff375f" },
  { id: "gazette", name: "Gazette", cat: "editorial", bg: "#f7f2e8", fg: "#2c241c", accent: "#8b6914" },
  { id: "folio", name: "Folio", cat: "portfolio", bg: "#f8f8fa", fg: "#222", accent: "#5856d6" },
  { id: "handmade", name: "Handmade", cat: "craft", bg: "#faf6f0", fg: "#3a2e22", accent: "#c45a2c" },
  { id: "linen", name: "Linen", cat: "textured", bg: "#f3efe6", fg: "#2e2a22", accent: "#8a7a5a" },
];

const SIZES = ["Wide (16:9)", "Standard", "Tall"];

function colLetter(i) {
  let n = i;
  let s = "";
  while (n >= 0) {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

function parseRef(ref) {
  const m = String(ref).trim().toUpperCase().match(/^([A-Z]+)(\d+)$/);
  if (!m) return null;
  let col = 0;
  for (const ch of m[1]) col = col * 26 + (ch.charCodeAt(0) - 64);
  return { r: Number(m[2]) - 1, c: col - 1 };
}

function cellKey(r, c) {
  return `${r}:${c}`;
}

function emptySheet(name) {
  return {
    id: uid("sheet"),
    name: name || "Sheet 1",
    cells: {},
    styles: {},
    filter: "",
    sortCol: null,
    sortAsc: true,
    background: "#ffffff",
    conditional: { enabled: true, op: "gt", value: 100, color: "#ff453a" },
  };
}

function seedBudgetSheet(name, accent) {
  const sheet = emptySheet(name || "Budget");
  const seed = [
    ["Category", "Jan", "Feb", "Mar", "Total"],
    ["Design", 120, 140, 110, "=SUM(B2:D2)"],
    ["Engineering", 220, 210, 240, "=SUM(B3:D3)"],
    ["Marketing", 80, 95, 100, "=SUM(B4:D4)"],
    ["Ops", 60, 55, 70, "=SUM(B5:D5)"],
    ["Total", "=SUM(B2:B5)", "=SUM(C2:C5)", "=SUM(D2:D5)", "=SUM(E2:E5)"],
  ];
  seed.forEach((row, r) => {
    row.forEach((val, c) => {
      sheet.cells[cellKey(r, c)] = { raw: String(val) };
    });
  });
  const fill = accent || NUM_GREEN;
  for (let c = 0; c < 5; c++) sheet.styles[cellKey(0, c)] = { bold: true, fill, align: "center", color: "#ffffff" };
  for (let c = 0; c < 5; c++) sheet.styles[cellKey(5, c)] = { bold: true };
  return sheet;
}

function defaultWorkbook() {
  const sheet = seedBudgetSheet("Budget", NUM_GREEN);
  return {
    title: "Untitled Spreadsheet",
    themeId: "basic-white",
    size: SIZES[0],
    themeChosen: false,
    sheets: [sheet, emptySheet("Sheet 2")],
    activeSheetId: sheet.id,
    zoom: 100,
    formatOpen: true,
    sideMode: "sheet",
  };
}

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

function installStyles() {
  ensureStyle(
    STYLE_ID,
    `
.gg-num{--num-green:${NUM_GREEN};--num-tab:${NUM_GREEN};--num-chrome:#e8e8ed;--num-line:rgba(0,0,0,.1);--num-muted:#6e6e73;width:100%;height:100%;display:flex;flex-direction:column;min-height:0;background:#f5f5f7;color:#1d1d1f;font-size:12px;line-height:1.25;position:relative;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif}
.gg-num *{box-sizing:border-box}
.gg-num button,.gg-num input,.gg-num select{font:inherit;color:inherit}
.gg-num button{border:0;cursor:pointer;background:transparent}
.gg-num-toolbar{height:54px;min-height:54px;display:flex;align-items:flex-end;justify-content:space-between;gap:4px;padding:4px 10px 6px;border-bottom:1px solid var(--num-line);background:linear-gradient(180deg,#fafafa,#ececf0);flex:0 0 auto;overflow:auto}
.gg-num-tool-group{display:flex;align-items:flex-end;gap:2px;flex:0 0 auto}
.gg-num-tool{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;min-width:44px;padding:2px 6px;border-radius:6px;color:#1d1d1f}
.gg-num-tool:hover{background:rgba(0,0,0,.06)}
.gg-num-tool.active{background:rgba(0,0,0,.1)}
.gg-num-tool .ico{width:22px;height:18px;display:grid;place-items:center;font-size:14px;line-height:1;color:#3a3a3c}
.gg-num-tool .lbl{font-size:10px;letter-spacing:-.01em;color:#3a3a3c;white-space:nowrap}
.gg-num-tool.disabled{opacity:.38;pointer-events:none}
.gg-num-zoom{height:22px;border-radius:5px;border:1px solid rgba(0,0,0,.12);background:#fff;padding:0 4px;font-size:11px;min-width:58px}
.gg-num-tabs{display:flex;align-items:center;gap:0;padding:5px 8px;border-bottom:1px solid var(--num-line);background:#f0f0f3;flex:0 0 auto;min-height:34px}
.gg-num-tab-add{width:22px;height:22px;border-radius:5px;display:grid;place-items:center;font-size:16px;line-height:1;color:#3a3a3c;margin-right:6px;flex:0 0 auto}
.gg-num-tab-add:hover{background:rgba(0,0,0,.08)}
.gg-num-tab-scroller{flex:1;min-width:0;display:flex;align-items:center;gap:0;overflow:auto;scrollbar-width:none}
.gg-num-tab-scroller::-webkit-scrollbar{display:none}
.gg-num-tab{padding:4px 12px;border-radius:5px;font-size:11px;color:#1d1d1f;white-space:nowrap;border:0;background:transparent;position:relative}
.gg-num-tab:not(.active):not(:last-child)::after{content:"";position:absolute;right:0;top:6px;bottom:6px;width:1px;background:rgba(0,0,0,.14)}
.gg-num-tab:hover:not(.active){background:rgba(0,0,0,.05)}
.gg-num-tab.active{background:var(--num-tab);color:#fff;font-weight:600;z-index:1}
.gg-num-tab.active::after{display:none}
.gg-num-tab-nav{display:flex;gap:2px;margin-left:6px;flex:0 0 auto}
.gg-num-tab-nav button{width:20px;height:20px;border-radius:4px;color:#3a3a3c;font-size:11px}
.gg-num-tab-nav button:hover{background:rgba(0,0,0,.08)}
.gg-num-formula{height:30px;min-height:30px;display:flex;align-items:center;gap:6px;padding:0 8px;border-bottom:1px solid var(--num-line);background:#fafafa;flex:0 0 auto}
.gg-num-formula .ref{min-width:48px;height:22px;padding:0 6px;border-radius:4px;border:1px solid rgba(0,0,0,.14);background:#fff;font-weight:600;font-size:11px;display:grid;place-items:center;color:#1d1d1f}
.gg-num-formula .fx{width:22px;height:22px;border-radius:4px;display:grid;place-items:center;font-weight:700;font-style:italic;font-family:Georgia,serif;font-size:13px;color:var(--num-green);background:rgba(0,165,81,.1)}
.gg-num-formula input{flex:1;height:22px;font-size:12px;border-radius:4px;border:1px solid rgba(0,0,0,.14);background:#fff;padding:0 8px;outline:none}
.gg-num-formula input:focus{border-color:rgba(0,165,81,.55);box-shadow:0 0 0 2px rgba(0,165,81,.18)}
.gg-num-body{flex:1;min-height:0;display:grid;grid-template-columns:1fr 220px}
.gg-num-body.no-side{grid-template-columns:1fr}
.gg-num-grid-wrap{overflow:auto;position:relative;background:#fff}
.gg-num-table{border-collapse:collapse;table-layout:fixed;min-width:100%}
.gg-num-table th,.gg-num-table td{border:1px solid #d8d8dc;min-width:76px;height:24px;padding:0;position:relative}
.gg-num-table th{background:#f0f0f3;color:#6e6e73;font-weight:600;font-size:10px;text-align:center;position:sticky;top:0;z-index:2}
.gg-num-table th.rowh{left:0;z-index:3;min-width:36px;width:36px;background:#e8e8ed}
.gg-num-table td.rowh{position:sticky;left:0;z-index:1;background:#f0f0f3;text-align:center;color:#6e6e73;font-size:10px;min-width:36px;width:36px}
.gg-num-table td.selected{outline:2px solid var(--num-green);outline-offset:-2px;z-index:1}
.gg-num-table td.in-sel{background:rgba(0,165,81,.12)}
.gg-num-table input.cell{width:100%;height:100%;border:0;background:transparent;padding:1px 4px;outline:none;color:inherit;text-align:inherit;font:inherit;font-weight:inherit;font-size:12px}
.gg-num-side{border-left:1px solid var(--num-line);padding:12px 12px 16px;overflow:auto;background:#f5f5f7;font-size:12px;color:#1d1d1f}
.gg-num-side.hidden{display:none}
.gg-num-side h3{margin:0 0 10px;font-size:15px;font-weight:700;letter-spacing:-.02em;color:#1d1d1f;text-transform:none}
.gg-num-side .sec{margin:0 0 6px;font-size:11px;font-weight:600;color:#1d1d1f}
.gg-num-side .gg-stack{margin-bottom:14px}
.gg-num-side .gg-btn,.gg-num-side-btn{height:28px;padding:0 10px;font-size:12px;border-radius:6px;background:#fff;border:1px solid rgba(0,0,0,.12);width:100%;text-align:center;color:#1d1d1f}
.gg-num-side .gg-btn:hover,.gg-num-side-btn:hover{background:#f0f0f3}
.gg-num-side input[type=text],.gg-num-side input[type=number],.gg-num-side select{height:26px;font-size:12px;border-radius:6px;border:1px solid rgba(0,0,0,.14);background:#fff;padding:0 8px;width:100%}
.gg-num-side .bg-row{display:flex;align-items:center;gap:8px}
.gg-num-side .bg-swatch{width:22px;height:22px;border-radius:4px;border:1px solid rgba(0,0,0,.15);padding:0;overflow:hidden}
.gg-num-side .bg-swatch input{opacity:0;width:100%;height:100%;cursor:pointer}
.gg-num-rainbow{width:18px;height:18px;border-radius:50%;background:conic-gradient(red,yellow,lime,aqua,blue,magenta,red);border:1px solid rgba(0,0,0,.2);flex:0 0 auto}
.gg-num-chart{width:100%;height:120px;border-radius:6px;background:#fff;border:1px solid rgba(0,0,0,.08);display:block}
.gg-num-chooser{position:absolute;inset:0;z-index:20;display:flex;background:rgba(20,24,32,.18);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.gg-num-chooser.hidden{display:none}
.gg-num-chooser-card{margin:auto;width:min(920px,calc(100% - 28px));height:min(560px,calc(100% - 28px));background:rgba(255,255,255,.92);backdrop-filter:blur(28px) saturate(160%);-webkit-backdrop-filter:blur(28px) saturate(160%);border-radius:12px;box-shadow:0 24px 80px rgba(0,0,0,.35);display:grid;grid-template-columns:168px 1fr;grid-template-rows:1fr auto;overflow:hidden;border:1px solid rgba(0,0,0,.08);color:#1d1d1f}
.gg-num-chooser-side{grid-row:1 / span 1;padding:44px 10px 12px;background:rgba(246,246,248,.85);border-right:1px solid rgba(0,0,0,.08);overflow:auto}
.gg-num-chooser-cat{width:100%;display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:7px;text-align:left;font-size:12px;color:#3a3a3c;margin-bottom:1px}
.gg-num-chooser-cat .ci{width:16px;text-align:center;font-size:11px;opacity:.85}
.gg-num-chooser-cat.active{background:rgba(0,122,255,.16);color:#007aff;font-weight:600}
.gg-num-chooser-main{padding:18px 20px 8px;overflow:auto;background:#fff}
.gg-num-chooser-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.gg-num-chooser-head h2{margin:0;font-size:22px;font-weight:700;letter-spacing:-.03em}
.gg-num-chooser-size{color:#007aff;font-size:12px;font-weight:600;background:transparent;display:inline-flex;align-items:center;gap:4px}
.gg-num-chooser-size select{border:0;background:transparent;color:#007aff;font-weight:600;font-size:12px;outline:none;cursor:pointer}
.gg-num-theme-sec{margin:0 0 6px;font-size:13px;font-weight:700}
.gg-num-theme-row{display:flex;gap:14px;overflow:auto;padding:4px 2px 18px;scrollbar-width:thin}
.gg-num-theme{flex:0 0 148px;cursor:pointer;border:0;background:transparent;padding:0;text-align:left}
.gg-num-theme .thumb{height:92px;border-radius:6px;border:2px solid transparent;box-shadow:0 1px 3px rgba(0,0,0,.12);display:flex;align-items:flex-end;padding:10px;font-size:13px;font-weight:700;letter-spacing:-.02em;position:relative;overflow:hidden}
.gg-num-theme.selected .thumb{border-color:#007aff;box-shadow:0 0 0 1px #007aff}
.gg-num-theme .tname{margin-top:6px;font-size:11px;color:#3a3a3c;text-align:center;width:100%}
.gg-num-chooser-foot{grid-column:1 / -1;display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid rgba(0,0,0,.08);background:rgba(248,248,250,.95)}
.gg-num-chooser-foot .gg-btn{height:28px;padding:0 14px;border-radius:6px;background:rgba(0,0,0,.06);font-size:12px}
.gg-num-chooser-foot .gg-btn.primary{background:#007aff;color:#fff}
.gg-num-chooser-foot .gen{display:inline-flex;align-items:center;gap:5px}
.gg-num-chooser-foot .gen .spark{color:#bf5af2;font-size:13px}
@media print{
  .gg-num-toolbar,.gg-num-formula,.gg-num-side,.gg-num-tabs,.gg-num-chooser{display:none!important}
  .gg-num-body{display:block}
}
`
  );
}

export function mountNumbers(root, api) {
  installStyles();
  let book = loadJSON(STORE_KEY, defaultWorkbook());
  if (!book?.sheets?.length) book = defaultWorkbook();
  if (book.themeChosen == null) book.themeChosen = true;
  if (!book.themeId) book.themeId = "basic-white";
  if (!book.size) book.size = SIZES[0];
  if (book.formatOpen == null) book.formatOpen = true;
  if (!book.sideMode) book.sideMode = "sheet";
  if (book.zoom == null) book.zoom = 100;
  book.sheets.forEach((s) => {
    if (!s.background) s.background = "#ffffff";
    if (!s.conditional) s.conditional = { enabled: true, op: "gt", value: 100, color: "#ff453a" };
  });

  let activeId = book.activeSheetId || book.sheets[0].id;
  let sel = { r: 0, c: 0, r2: 0, c2: 0 };
  let editing = false;
  let anchor = null;
  let chooserCat = "all";
  let chooserTheme = book.themeId || "basic-white";
  let chartType = "bar";

  api?.setTitle?.(book.title || "Numbers");

  root.innerHTML = `
    <div class="gg-num">
      <div class="gg-num-chooser ${book.themeChosen ? "hidden" : ""}" data-chooser>
        <div class="gg-num-chooser-card">
          <aside class="gg-num-chooser-side" data-cats></aside>
          <div class="gg-num-chooser-main">
            <div class="gg-num-chooser-head">
              <h2>Choose a Theme</h2>
              <label class="gg-num-chooser-size">
                <select data-size>${SIZES.map((s) => `<option value="${esc(s)}" ${s === book.size ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
                <span aria-hidden="true">⇅</span>
              </label>
            </div>
            <div data-themes></div>
          </div>
          <div class="gg-num-chooser-foot">
            <button type="button" class="gg-btn" data-cancel>Cancel</button>
            <button type="button" class="gg-btn gen" data-generate><span class="spark">✦</span> Generate</button>
            <button type="button" class="gg-btn primary" data-create>Create</button>
          </div>
        </div>
      </div>
      <div class="gg-num-toolbar" data-toolbar>
        <div class="gg-num-tool-group">
          <button type="button" class="gg-num-tool" data-act="view" title="View"><span class="ico">▥</span><span class="lbl">View</span></button>
          <label class="gg-num-tool" title="Zoom"><span class="ico"><select class="gg-num-zoom" data-zoom>
            ${[50, 75, 100, 125, 150, 200].map((z) => `<option value="${z}" ${z === Number(book.zoom) ? "selected" : ""}>${z}%</option>`).join("")}
          </select></span><span class="lbl">Zoom</span></label>
          <button type="button" class="gg-num-tool disabled" data-act="category" title="Add Category"><span class="ico">☰+</span><span class="lbl">Add Category</span></button>
          <button type="button" class="gg-num-tool" data-act="pivot" title="Pivot Table"><span class="ico">▦</span><span class="lbl">Pivot Table</span></button>
        </div>
        <div class="gg-num-tool-group">
          <button type="button" class="gg-num-tool" data-act="table" title="Table"><span class="ico">▦</span><span class="lbl">Table</span></button>
          <button type="button" class="gg-num-tool" data-act="chart" title="Chart"><span class="ico">▮</span><span class="lbl">Chart</span></button>
          <button type="button" class="gg-num-tool" data-act="text" title="Text"><span class="ico">T</span><span class="lbl">Text</span></button>
          <button type="button" class="gg-num-tool" data-act="shape" title="Shape"><span class="ico">⬡</span><span class="lbl">Shape</span></button>
          <button type="button" class="gg-num-tool" data-act="media" title="Media"><span class="ico">🖼</span><span class="lbl">Media</span></button>
          <button type="button" class="gg-num-tool" data-act="comment" title="Comment"><span class="ico">💬</span><span class="lbl">Comment</span></button>
        </div>
        <div class="gg-num-tool-group">
          <button type="button" class="gg-num-tool" data-act="collab" title="Collaborate"><span class="ico">👤+</span><span class="lbl">Collaborate</span></button>
          <button type="button" class="gg-num-tool ${book.formatOpen ? "active" : ""}" data-act="format" title="Format"><span class="ico">🖌</span><span class="lbl">Format</span></button>
          <button type="button" class="gg-num-tool" data-act="organize" title="Organize"><span class="ico">⚡</span><span class="lbl">Organize</span></button>
        </div>
      </div>
      <div class="gg-num-tabs" data-tabs>
        <button type="button" class="gg-num-tab-add" data-add-sheet title="Add sheet">+</button>
        <div class="gg-num-tab-scroller" data-tab-scroll></div>
        <div class="gg-num-tab-nav">
          <button type="button" data-tab-dir="-1" title="Previous">‹</button>
          <button type="button" data-tab-dir="1" title="Next">›</button>
        </div>
      </div>
      <div class="gg-num-formula">
        <span class="ref" data-ref>A1</span>
        <span class="fx" title="Formula">ƒx</span>
        <input data-fx placeholder="Enter value or =SUM(A1:A3)" />
      </div>
      <div class="gg-num-body ${book.formatOpen ? "" : "no-side"}" data-body>
        <div class="gg-num-grid-wrap" data-grid-wrap><table class="gg-num-table" data-grid></table></div>
        <aside class="gg-num-side ${book.formatOpen ? "" : "hidden"}" data-side></aside>
      </div>
    </div>
  `;

  const grid = root.querySelector("[data-grid]");
  const gridWrap = root.querySelector("[data-grid-wrap]");
  const fx = root.querySelector("[data-fx]");
  const refEl = root.querySelector("[data-ref]");
  const side = root.querySelector("[data-side]");
  const body = root.querySelector("[data-body]");
  const tabScroll = root.querySelector("[data-tab-scroll]");
  const chooser = root.querySelector("[data-chooser]");
  const catsEl = root.querySelector("[data-cats]");
  const themesEl = root.querySelector("[data-themes]");
  const formatBtn = root.querySelector('[data-act="format"]');

  function sheet() {
    return book.sheets.find((s) => s.id === activeId) || book.sheets[0];
  }

  function persist() {
    book.activeSheetId = activeId;
    saveJSON(STORE_KEY, book);
    api?.setTitle?.(book.title || "Numbers");
  }

  function getRaw(r, c, sh = sheet()) {
    return sh.cells[cellKey(r, c)]?.raw ?? "";
  }

  function setRaw(r, c, raw) {
    const sh = sheet();
    if (raw === "" || raw == null) {
      delete sh.cells[cellKey(r, c)];
    } else {
      sh.cells[cellKey(r, c)] = { raw: String(raw) };
    }
  }

  function getStyle(r, c, sh = sheet()) {
    return sh.styles[cellKey(r, c)] || {};
  }

  function setStyle(r, c, patch) {
    const sh = sheet();
    const key = cellKey(r, c);
    sh.styles[key] = { ...getStyle(r, c), ...patch };
  }

  function eachSelection(fn) {
    const r1 = Math.min(sel.r, sel.r2);
    const r2 = Math.max(sel.r, sel.r2);
    const c1 = Math.min(sel.c, sel.c2);
    const c2 = Math.max(sel.c, sel.c2);
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) fn(r, c);
  }

  function evalCell(r, c, sh, visiting = new Set()) {
    const raw = getRaw(r, c, sh);
    if (raw === "") return "";
    if (!String(raw).startsWith("=")) {
      const n = Number(raw);
      return Number.isFinite(n) && String(raw).trim() !== "" && !Number.isNaN(n) && /^-?\d/.test(String(raw).trim())
        ? n
        : raw;
    }
    const key = cellKey(r, c);
    if (visiting.has(key)) return "#CYCLE!";
    visiting.add(key);
    try {
      return evalFormula(String(raw).slice(1), sh, visiting);
    } catch {
      return "#ERR!";
    } finally {
      visiting.delete(key);
    }
  }

  function evalFormula(expr, sh, visiting) {
    let e = expr.trim();

    e = e.replace(/\bSUM\s*\(\s*([A-Z]+\d+)\s*:\s*([A-Z]+\d+)\s*\)/gi, (_, a, b) => String(reduceRange(a, b, sh, visiting, (vals) => vals.reduce((s, v) => s + v, 0))));
    e = e.replace(/\bAVG\s*\(\s*([A-Z]+\d+)\s*:\s*([A-Z]+\d+)\s*\)/gi, (_, a, b) => {
      const vals = collectRange(a, b, sh, visiting);
      return String(vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0);
    });
    e = e.replace(/\bAVERAGE\s*\(\s*([A-Z]+\d+)\s*:\s*([A-Z]+\d+)\s*\)/gi, (_, a, b) => {
      const vals = collectRange(a, b, sh, visiting);
      return String(vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0);
    });
    e = e.replace(/\bMIN\s*\(\s*([A-Z]+\d+)\s*:\s*([A-Z]+\d+)\s*\)/gi, (_, a, b) => {
      const vals = collectRange(a, b, sh, visiting);
      return String(vals.length ? Math.min(...vals) : 0);
    });
    e = e.replace(/\bMAX\s*\(\s*([A-Z]+\d+)\s*:\s*([A-Z]+\d+)\s*\)/gi, (_, a, b) => {
      const vals = collectRange(a, b, sh, visiting);
      return String(vals.length ? Math.max(...vals) : 0);
    });
    e = e.replace(/\bIF\s*\(\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)/gi, (_, cond, t, f) => {
      const cv = evalSimple(cond, sh, visiting);
      return String(cv ? evalSimple(t, sh, visiting) : evalSimple(f, sh, visiting));
    });

    e = e.replace(/([A-Z]+\d+)/gi, (ref) => {
      const p = parseRef(ref);
      if (!p || p.r < 0 || p.c < 0) return "0";
      const v = evalCell(p.r, p.c, sh, visiting);
      if (typeof v === "number" && Number.isFinite(v)) return String(v);
      const n = Number(v);
      if (v !== "" && Number.isFinite(n) && /^-?\d/.test(String(v).trim())) return String(n);
      return "0";
    });

    if (!/^[\d\s.+\-*/()%]+$/.test(e)) throw new Error("bad");
    const result = Function(`"use strict"; return (${e});`)();
    return typeof result === "number" && Number.isFinite(result) ? roundNum(result) : result;
  }

  function evalSimple(token, sh, visiting) {
    const t = String(token).trim().replace(/^["']|["']$/g, "");
    if (/^[A-Z]+\d+$/i.test(t)) {
      const p = parseRef(t);
      return evalCell(p.r, p.c, sh, visiting);
    }
    if (/^[\d.+\-*/() ]+$/.test(t)) {
      return Function(`"use strict"; return (${t});`)();
    }
    return t;
  }

  function collectRange(a, b, sh, visiting) {
    const A = parseRef(a);
    const B = parseRef(b);
    if (!A || !B) return [];
    const vals = [];
    for (let r = Math.min(A.r, B.r); r <= Math.max(A.r, B.r); r++) {
      for (let c = Math.min(A.c, B.c); c <= Math.max(A.c, B.c); c++) {
        const v = evalCell(r, c, sh, visiting);
        const n = Number(v);
        if (typeof v === "number" || (Number.isFinite(n) && String(v).trim() !== "")) vals.push(Number(v));
      }
    }
    return vals;
  }

  function reduceRange(a, b, sh, visiting, fn) {
    return fn(collectRange(a, b, sh, visiting));
  }

  function roundNum(n) {
    return Math.round(n * 1e8) / 1e8;
  }

  function displayValue(r, c) {
    const sh = sheet();
    const raw = getRaw(r, c, sh);
    if (!raw) return "";
    if (String(raw).startsWith("=")) {
      const v = evalCell(r, c, sh);
      return v == null ? "" : String(v);
    }
    return raw;
  }

  function rowVisible(r) {
    const sh = sheet();
    const q = (sh.filter || "").trim().toLowerCase();
    if (!q) return true;
    for (let c = 0; c < COLS; c++) {
      if (displayValue(r, c).toLowerCase().includes(q)) return true;
    }
    return false;
  }

  function rowOrder() {
    const sh = sheet();
    const rows = [];
    for (let r = 0; r < ROWS; r++) if (rowVisible(r)) rows.push(r);
    if (sh.sortCol == null) return rows;
    const col = sh.sortCol;
    const header = rows[0];
    const bodyRows = rows.slice(1);
    bodyRows.sort((a, b) => {
      const va = displayValue(a, col);
      const vb = displayValue(b, col);
      const na = Number(va);
      const nb = Number(vb);
      let cmp;
      if (Number.isFinite(na) && Number.isFinite(nb) && va !== "" && vb !== "") cmp = na - nb;
      else cmp = String(va).localeCompare(String(vb));
      return sh.sortAsc ? cmp : -cmp;
    });
    return header != null ? [header, ...bodyRows] : bodyRows;
  }

  function inSel(r, c) {
    return r >= Math.min(sel.r, sel.r2) && r <= Math.max(sel.r, sel.r2) && c >= Math.min(sel.c, sel.c2) && c <= Math.max(sel.c, sel.c2);
  }

  function applyZoom() {
    const z = Number(book.zoom) || 100;
    grid.style.zoom = String(z / 100);
  }

  function renderGrid() {
    const sh = sheet();
    gridWrap.style.background = sh.background || "#ffffff";
    const order = rowOrder();
    let html = "<thead><tr><th class='rowh'></th>";
    for (let c = 0; c < COLS; c++) html += `<th>${colLetter(c)}</th>`;
    html += "</tr></thead><tbody>";
    order.forEach((r) => {
      html += `<tr data-r="${r}"><td class="rowh">${r + 1}</td>`;
      for (let c = 0; c < COLS; c++) {
        const st = getStyle(r, c, sh);
        const val = displayValue(r, c);
        const raw = getRaw(r, c, sh);
        let color = st.color || "";
        if (sh.conditional?.enabled) {
          const n = Number(val);
          if (Number.isFinite(n) && sh.conditional.op === "gt" && n > Number(sh.conditional.value)) {
            color = sh.conditional.color || "#ff453a";
          }
        }
        const classes = [
          sel.r === r && sel.c === c && sel.r === sel.r2 && sel.c === sel.c2 ? "selected" : "",
          inSel(r, c) ? "in-sel" : "",
        ]
          .filter(Boolean)
          .join(" ");
        html += `<td class="${classes}" data-r="${r}" data-c="${c}" style="background:${st.fill || "transparent"};text-align:${st.align || "left"};font-weight:${st.bold ? 700 : 400};color:${color || "inherit"}" title="${esc(raw)}">${esc(val)}</td>`;
      }
      html += "</tr>";
    });
    html += "</tbody>";
    grid.innerHTML = html;
    refEl.textContent = `${colLetter(sel.c)}${sel.r + 1}`;
    if (!editing) fx.value = getRaw(sel.r, sel.c);
    applyZoom();
  }

  function renderTabs() {
    tabScroll.innerHTML = book.sheets
      .map(
        (s) =>
          `<button type="button" class="gg-num-tab ${s.id === activeId ? "active" : ""}" data-sheet="${s.id}">${esc(s.name)}</button>`
      )
      .join("");
  }

  function selectionStats() {
    const vals = [];
    eachSelection((r, c) => {
      const v = Number(displayValue(r, c));
      if (Number.isFinite(v) && displayValue(r, c) !== "") vals.push(v);
    });
    const sum = vals.reduce((a, b) => a + b, 0);
    return {
      count: vals.length,
      sum,
      avg: vals.length ? sum / vals.length : 0,
      min: vals.length ? Math.min(...vals) : 0,
      max: vals.length ? Math.max(...vals) : 0,
      vals,
    };
  }

  function drawChart(type) {
    const canvas = side.querySelector("[data-chart]");
    if (!canvas) return;
    const { vals } = selectionStats();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 196;
    const h = 120;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    if (!vals.length) {
      ctx.fillStyle = "#8e8e93";
      ctx.font = "11px sans-serif";
      ctx.fillText("Select numeric cells", 12, 64);
      return;
    }
    const max = Math.max(...vals, 1);
    const pad = 14;
    const palette = ["#5ac8fa", NUM_GREEN, "#8e8e93", "#ff9f0a", "#ff453a"];
    if (type === "line") {
      ctx.strokeStyle = NUM_GREEN;
      ctx.lineWidth = 2;
      ctx.beginPath();
      vals.forEach((v, i) => {
        const x = pad + (i / Math.max(vals.length - 1, 1)) * (w - pad * 2);
        const y = h - pad - (v / max) * (h - pad * 2);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      ctx.stroke();
    } else {
      const gap = 4;
      const bw = (w - pad * 2 - gap * (vals.length - 1)) / vals.length;
      vals.forEach((v, i) => {
        const bh = (v / max) * (h - pad * 2);
        ctx.fillStyle = palette[i % palette.length];
        ctx.fillRect(pad + i * (bw + gap), h - pad - bh, bw, bh);
      });
    }
  }

  function pivotSummary() {
    const groups = new Map();
    for (let r = 1; r < ROWS; r++) {
      const label = displayValue(r, 0);
      if (!label) continue;
      let num = Number(displayValue(r, 1));
      if (!Number.isFinite(num)) {
        for (let c = 1; c < COLS; c++) {
          const n = Number(displayValue(r, c));
          if (Number.isFinite(n) && displayValue(r, c) !== "") {
            num = n;
            break;
          }
        }
      }
      if (!Number.isFinite(num)) continue;
      groups.set(label, (groups.get(label) || 0) + num);
    }
    if (!groups.size) return `<p class="gg-muted" style="color:#6e6e73">Add labels in column A and numbers to the right.</p>`;
    return `<div class="gg-stack">${[...groups.entries()]
      .map(
        ([k, v]) =>
          `<div class="gg-row spread"><span>${esc(k)}</span><strong>${esc(String(roundNum(v)))}</strong></div>`
      )
      .join("")}</div>`;
  }

  function renderSide() {
    const sh = sheet();
    const st = selectionStats();
    const mode = book.sideMode || "sheet";
    if (mode === "sheet") {
      side.innerHTML = `
        <h3>Sheet</h3>
        <div class="sec">Sheet Name</div>
        <div class="gg-stack">
          <input type="text" data-sheet-name value="${esc(sh.name)}" />
        </div>
        <div class="sec">Background</div>
        <div class="gg-stack">
          <div class="bg-row">
            <label class="bg-swatch" style="background:${esc(sh.background || "#ffffff")}"><input type="color" data-sheet-bg value="${esc(sh.background || "#ffffff")}" /></label>
            <span class="gg-num-rainbow" title="Colors"></span>
          </div>
        </div>
        <div class="gg-stack" style="margin-top:18px">
          <button type="button" class="gg-num-side-btn" data-dup-sheet>Duplicate Sheet</button>
          <button type="button" class="gg-num-side-btn" data-del-sheet>Delete Sheet</button>
        </div>
      `;
      return;
    }
    side.innerHTML = `
      <h3>Cell</h3>
      <div class="gg-stack">
        <div class="gg-row spread"><span style="color:#6e6e73">Sum</span><strong>${roundNum(st.sum)}</strong></div>
        <div class="gg-row spread"><span style="color:#6e6e73">Average</span><strong>${roundNum(st.avg)}</strong></div>
        <div class="gg-row spread"><span style="color:#6e6e73">Min / Max</span><strong>${roundNum(st.min)} / ${roundNum(st.max)}</strong></div>
      </div>
      <div class="sec">Style</div>
      <div class="gg-stack">
        <div class="gg-row">
          <button type="button" class="gg-num-side-btn" data-bold style="width:auto;padding:0 10px"><b>B</b></button>
          <input type="color" data-fill value="#00a551" title="Fill" style="width:36px;height:26px;border:1px solid rgba(0,0,0,.12);border-radius:5px;background:#fff" />
          <button type="button" class="gg-num-side-btn" data-a="left" style="width:auto">L</button>
          <button type="button" class="gg-num-side-btn" data-a="center" style="width:auto">C</button>
          <button type="button" class="gg-num-side-btn" data-a="right" style="width:auto">R</button>
        </div>
      </div>
      <div class="sec">Chart</div>
      <div class="gg-stack">
        <canvas class="gg-num-chart" data-chart></canvas>
        <div class="gg-row">
          <button type="button" class="gg-num-side-btn" data-chart-bar style="width:auto">Bar</button>
          <button type="button" class="gg-num-side-btn" data-chart-line style="width:auto">Line</button>
        </div>
      </div>
      <div class="sec">Conditional</div>
      <div class="gg-stack">
        <label class="gg-row"><input type="checkbox" data-cf-on ${sh.conditional?.enabled ? "checked" : ""}/> Highlight if &gt;</label>
        <input type="number" data-cf-val value="${sh.conditional?.value ?? 100}" />
        <input type="color" data-cf-color value="${sh.conditional?.color || "#ff453a"}" />
      </div>
      <div class="sec">Organize</div>
      <div class="gg-stack">
        <button type="button" class="gg-num-side-btn" data-sort>Sort by column</button>
        <input type="text" data-filter placeholder="Filter contains…" value="${esc(sh.filter || "")}" />
        <button type="button" class="gg-num-side-btn" data-filter-apply>Apply Filter</button>
        <button type="button" class="gg-num-side-btn" data-ex="csv">Export CSV</button>
        <button type="button" class="gg-num-side-btn" data-ex="json">Export JSON</button>
        <button type="button" class="gg-num-side-btn" data-ex="print">Print</button>
      </div>
      <div class="sec">Pivot</div>
      <div class="gg-stack" data-pivot>${pivotSummary()}</div>
    `;
    drawChart(chartType);
  }

  function renderChooser() {
    catsEl.innerHTML = THEME_CATS.map(
      (c) =>
        `<button type="button" class="gg-num-chooser-cat ${chooserCat === c.id ? "active" : ""}" data-cat="${c.id}"><span class="ci">${c.icon}</span>${esc(c.name)}</button>`
    ).join("");

    const groups = {};
    THEMES.forEach((t) => {
      if (chooserCat !== "all" && t.cat !== chooserCat) return;
      (groups[t.cat] || (groups[t.cat] = [])).push(t);
    });
    themesEl.innerHTML = Object.entries(groups)
      .map(([cat, list]) => {
        const label = THEME_CATS.find((c) => c.id === cat)?.name || cat;
        return `<div class="gg-num-theme-sec">${esc(label)}</div>
          <div class="gg-num-theme-row">${list
            .map(
              (t) => `<button type="button" class="gg-num-theme ${chooserTheme === t.id ? "selected" : ""}" data-theme="${t.id}">
                <div class="thumb" style="background:${esc(t.bg)};color:${esc(t.fg)}">
                  <span style="border-left:3px solid ${esc(t.accent)};padding-left:6px">My Spreadsheet</span>
                </div>
                <div class="tname">${esc(t.name)}</div>
              </button>`
            )
            .join("")}</div>`;
      })
      .join("");
  }

  function setFormatOpen(open) {
    book.formatOpen = open;
    formatBtn.classList.toggle("active", open);
    body.classList.toggle("no-side", !open);
    side.classList.toggle("hidden", !open);
    persist();
  }

  function render() {
    renderTabs();
    renderGrid();
    renderSide();
    persist();
  }

  function commitFx() {
    setRaw(sel.r, sel.c, fx.value);
    editing = false;
    book.sideMode = "cell";
    render();
  }

  function applyThemeToBook(themeId) {
    const th = themeById(themeId);
    book.themeId = th.id;
    const sh = sheet();
    sh.background = th.bg.startsWith("#") ? th.bg : "#ffffff";
    for (let c = 0; c < 5; c++) {
      const st = getStyle(0, c, sh);
      if (st.fill) setStyle(0, c, { fill: th.accent, color: "#ffffff", bold: true });
    }
  }

  function showChooser(show) {
    chooser.classList.toggle("hidden", !show);
    if (show) renderChooser();
  }

  fx.addEventListener("focus", () => {
    editing = true;
  });
  fx.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitFx();
    }
  });
  fx.addEventListener("blur", () => {
    if (editing) commitFx();
  });

  grid.addEventListener("mousedown", (e) => {
    const td = e.target.closest("td[data-r]");
    if (!td) return;
    const r = Number(td.dataset.r);
    const c = Number(td.dataset.c);
    if (e.shiftKey) {
      sel = { ...sel, r2: r, c2: c };
    } else {
      sel = { r, c, r2: r, c2: c };
      anchor = { r, c };
    }
    editing = false;
    book.sideMode = "cell";
    render();
  });

  grid.addEventListener("mouseover", (e) => {
    if (e.buttons !== 1 || !anchor) return;
    const td = e.target.closest("td[data-r]");
    if (!td) return;
    sel = { r: anchor.r, c: anchor.c, r2: Number(td.dataset.r), c2: Number(td.dataset.c) };
    renderGrid();
    if (book.sideMode === "cell") renderSide();
  });

  grid.addEventListener("dblclick", (e) => {
    const td = e.target.closest("td[data-r]");
    if (!td) return;
    sel = { r: Number(td.dataset.r), c: Number(td.dataset.c), r2: Number(td.dataset.r), c2: Number(td.dataset.c) };
    editing = true;
    fx.focus();
    fx.select();
    renderGrid();
  });

  root.querySelector("[data-toolbar]").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === "format") {
      setFormatOpen(!book.formatOpen);
      if (book.formatOpen) {
        book.sideMode = "sheet";
        renderSide();
      }
      return;
    }
    if (act === "view") {
      showChooser(true);
      return;
    }
    if (act === "organize") {
      setFormatOpen(true);
      book.sideMode = "cell";
      renderSide();
      showDesktopToast("Organize: sort, filter, and export");
      return;
    }
    if (act === "pivot") {
      setFormatOpen(true);
      book.sideMode = "cell";
      renderSide();
      showDesktopToast("Pivot summary updated");
      return;
    }
    if (act === "chart") {
      chartType = chartType === "bar" ? "line" : "bar";
      setFormatOpen(true);
      book.sideMode = "cell";
      renderSide();
      showDesktopToast(chartType === "bar" ? "Bar chart" : "Line chart");
      return;
    }
    if (act === "table") {
      showDesktopToast("Table selected");
      return;
    }
    if (act === "text") {
      setRaw(sel.r, sel.c, getRaw(sel.r, sel.c) || "Text");
      render();
      return;
    }
    if (act === "shape") {
      setStyle(sel.r, sel.c, { fill: "#5ac8fa" });
      render();
      return;
    }
    if (act === "media") {
      showDesktopToast("Media placeholder inserted");
      setRaw(sel.r, sel.c, "[Media]");
      render();
      return;
    }
    if (act === "comment") {
      showDesktopToast("Comment added");
      return;
    }
    if (act === "collab") {
      showDesktopToast("Collaboration invite sent");
    }
  });

  root.querySelector("[data-zoom]").addEventListener("change", (e) => {
    book.zoom = Number(e.target.value) || 100;
    applyZoom();
    persist();
  });

  side.addEventListener("click", (e) => {
    if (e.target.closest("[data-bold]")) {
      eachSelection((r, c) => setStyle(r, c, { bold: !getStyle(r, c).bold }));
      render();
      return;
    }
    const align = e.target.closest("[data-a]");
    if (align) {
      eachSelection((r, c) => setStyle(r, c, { align: align.dataset.a }));
      render();
      return;
    }
    if (e.target.closest("[data-chart-bar]")) {
      chartType = "bar";
      drawChart("bar");
      return;
    }
    if (e.target.closest("[data-chart-line]")) {
      chartType = "line";
      drawChart("line");
      return;
    }
    if (e.target.closest("[data-sort]")) {
      const sh = sheet();
      if (sh.sortCol === sel.c) sh.sortAsc = !sh.sortAsc;
      else {
        sh.sortCol = sel.c;
        sh.sortAsc = true;
      }
      render();
      showDesktopToast(`Sorted by ${colLetter(sel.c)} (${sh.sortAsc ? "A→Z" : "Z→A"})`);
      return;
    }
    if (e.target.closest("[data-filter-apply]")) {
      const input = side.querySelector("[data-filter]");
      sheet().filter = input?.value || "";
      render();
      return;
    }
    if (e.target.closest("[data-dup-sheet]")) {
      const src = sheet();
      const copy = {
        ...structuredClone(src),
        id: uid("sheet"),
        name: `${src.name} copy`,
      };
      const idx = book.sheets.findIndex((s) => s.id === activeId);
      book.sheets.splice(idx + 1, 0, copy);
      activeId = copy.id;
      book.sideMode = "sheet";
      render();
      return;
    }
    if (e.target.closest("[data-del-sheet]")) {
      if (book.sheets.length <= 1) {
        showDesktopToast("Can't delete the only sheet");
        return;
      }
      const idx = book.sheets.findIndex((s) => s.id === activeId);
      book.sheets.splice(idx, 1);
      activeId = book.sheets[Math.max(0, idx - 1)].id;
      book.sideMode = "sheet";
      render();
      return;
    }
    const ex = e.target.closest("[data-ex]");
    if (ex) {
      const kind = ex.dataset.ex;
      const name = String(book.title || "workbook").replace(/[^\w\-]+/g, "_").slice(0, 40);
      if (kind === "csv") {
        downloadBlob(new Blob([sheetToCSV(sheet())], { type: "text/csv" }), `${name}.csv`);
        showDesktopToast("Downloaded CSV");
      } else if (kind === "json") {
        downloadBlob(new Blob([JSON.stringify(book, null, 2)], { type: "application/json" }), `${name}.numbers.json`);
        showDesktopToast("Downloaded JSON workbook");
      } else if (kind === "print") {
        window.print();
      }
    }
  });

  side.addEventListener("change", (e) => {
    const sh = sheet();
    if (e.target.matches("[data-sheet-name]")) {
      sh.name = e.target.value || "Sheet";
      renderTabs();
      persist();
      return;
    }
    if (e.target.matches("[data-sheet-bg]")) {
      sh.background = e.target.value;
      renderGrid();
      renderSide();
      persist();
      return;
    }
    if (e.target.matches("[data-fill]")) {
      eachSelection((r, c) => setStyle(r, c, { fill: e.target.value }));
      render();
      return;
    }
    if (e.target.matches("[data-cf-on]")) sh.conditional.enabled = e.target.checked;
    if (e.target.matches("[data-cf-val]")) sh.conditional.value = Number(e.target.value);
    if (e.target.matches("[data-cf-color]")) sh.conditional.color = e.target.value;
    if (e.target.matches("[data-cf-on], [data-cf-val], [data-cf-color]")) render();
  });

  side.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("[data-filter]")) {
      sheet().filter = e.target.value;
      render();
    }
  });

  root.querySelector("[data-tabs]").addEventListener("click", (e) => {
    if (e.target.closest("[data-add-sheet]")) {
      const s = emptySheet(`Sheet ${book.sheets.length + 1}`);
      book.sheets.push(s);
      activeId = s.id;
      book.sideMode = "sheet";
      render();
      return;
    }
    const dirBtn = e.target.closest("[data-tab-dir]");
    if (dirBtn) {
      tabScroll.scrollBy({ left: Number(dirBtn.dataset.tabDir) * 120, behavior: "smooth" });
      return;
    }
    const tab = e.target.closest("[data-sheet]");
    if (tab) {
      activeId = tab.dataset.sheet;
      sel = { r: 0, c: 0, r2: 0, c2: 0 };
      book.sideMode = "sheet";
      render();
    }
  });

  root.querySelector("[data-tabs]").addEventListener("dblclick", (e) => {
    const tab = e.target.closest("[data-sheet]");
    if (!tab) return;
    const s = book.sheets.find((x) => x.id === tab.dataset.sheet);
    if (!s) return;
    const name = prompt("Sheet name", s.name);
    if (name) {
      s.name = name;
      render();
    }
  });

  function sheetToCSV(sh) {
    const lines = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        let v = getRaw(r, c, sh);
        if (v.includes(",") || v.includes('"') || v.includes("\n")) v = `"${v.replace(/"/g, '""')}"`;
        row.push(v);
      }
      lines.push(row.join(","));
    }
    return lines.join("\n");
  }

  catsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    chooserCat = btn.dataset.cat;
    renderChooser();
  });

  themesEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme]");
    if (!btn) return;
    chooserTheme = btn.dataset.theme;
    renderChooser();
  });

  root.querySelector("[data-size]").addEventListener("change", (e) => {
    book.size = e.target.value;
  });

  root.querySelector("[data-cancel]").addEventListener("click", () => {
    if (!book.themeChosen) {
      book.themeChosen = true;
      persist();
    }
    showChooser(false);
  });

  root.querySelector("[data-generate]").addEventListener("click", () => {
    chooserTheme = "budget";
    book.title = "Generated Budget";
    const th = themeById(chooserTheme);
    const s = seedBudgetSheet("Budget", th.accent);
    s.background = th.bg;
    book.sheets = [s, emptySheet("Sheet 2")];
    activeId = s.id;
    book.themeId = th.id;
    book.themeChosen = true;
    api?.setTitle?.(book.title);
    showChooser(false);
    book.sideMode = "sheet";
    render();
    showDesktopToast("Generated a budget spreadsheet");
  });

  root.querySelector("[data-create]").addEventListener("click", () => {
    book.themeChosen = true;
    book.themeId = chooserTheme;
    applyThemeToBook(chooserTheme);
    const th = themeById(chooserTheme);
    book.title = book.title || th.name;
    api?.setTitle?.(book.title);
    showChooser(false);
    book.sideMode = "sheet";
    render();
  });

  root.addEventListener("keydown", (e) => {
    if (e.target.matches("input,textarea,select")) return;
    if (e.key === "Enter") {
      fx.focus();
      return;
    }
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      setRaw(sel.r, sel.c, e.key);
      fx.value = e.key;
      editing = true;
      fx.focus();
      renderGrid();
    }
    if (e.key === "ArrowDown") {
      sel = { r: Math.min(ROWS - 1, sel.r + 1), c: sel.c, r2: Math.min(ROWS - 1, sel.r + 1), c2: sel.c };
      render();
    }
    if (e.key === "ArrowUp") {
      sel = { r: Math.max(0, sel.r - 1), c: sel.c, r2: Math.max(0, sel.r - 1), c2: sel.c };
      render();
    }
    if (e.key === "ArrowRight") {
      sel = { r: sel.r, c: Math.min(COLS - 1, sel.c + 1), r2: sel.r, c2: Math.min(COLS - 1, sel.c + 1) };
      render();
    }
    if (e.key === "ArrowLeft") {
      sel = { r: sel.r, c: Math.max(0, sel.c - 1), r2: sel.r, c2: Math.max(0, sel.c - 1) };
      render();
    }
    if (e.key === "Backspace" || e.key === "Delete") {
      eachSelection((r, c) => setRaw(r, c, ""));
      render();
    }
  });

  if (!book.themeChosen) renderChooser();
  render();
}
