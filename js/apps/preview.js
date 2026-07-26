import { ensureStyle, esc } from "./shared.js";

const STYLE = `
.window[data-app-id="preview"] .window-toolbar {
  background: #ececec;
  border-bottom: 0.5px solid rgba(0,0,0,.12);
}
.window[data-app-id="preview"] .window-title { display: none; }
.window[data-app-id="preview"] .toolbar-slot {
  flex: 1; display: flex; align-items: center; gap: 6px; min-width: 0; padding-right: 8px;
}
.window[data-app-id="preview"] .window-body { background: #fff; }

.gg-pv { height: 100%; display: flex; flex-direction: column; min-height: 0; background: #fff; color: #1d1d1f;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif; font-size: 12px; }
.gg-pv-markup {
  display: none; align-items: center; gap: 2px; flex-wrap: wrap;
  min-height: 36px; padding: 4px 10px; border-bottom: 0.5px solid rgba(0,0,0,.1);
  background: #f6f6f6;
}
.gg-pv-markup.open { display: flex; }
.gg-pv-tool {
  width: 28px; height: 26px; border: 0; border-radius: 5px; background: transparent;
  display: grid; place-items: center; cursor: pointer; color: #3a3a3c; padding: 0;
}
.gg-pv-tool:hover, .gg-pv-tool.on { background: rgba(0,0,0,.08); }
.gg-pv-tool svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.gg-pv-swatch { width: 16px; height: 16px; border-radius: 3px; border: 2px solid #ff3b30; background: transparent; }
.gg-pv-swatch.fill { background: linear-gradient(135deg, transparent 46%, #ff3b30 46%, #ff3b30 54%, transparent 54%), #fff; border-color: #c7c7cc; }

.gg-pv-stage {
  flex: 1; min-height: 0; overflow: auto; background: #fff;
  display: grid; place-items: center; padding: 0; position: relative;
}
.gg-pv-stage img {
  display: block; max-width: none; transform-origin: center center;
  box-shadow: none;
}
.gg-pv-open {
  position: absolute; inset: 0; z-index: 30; display: none;
  background: rgba(0,0,0,.28); backdrop-filter: blur(6px);
  place-items: center; padding: 24px;
}
.gg-pv-open.show { display: grid; }
.gg-pv-dialog {
  width: min(720px, 100%); height: min(460px, 100%);
  background: #fff; border-radius: 12px; overflow: hidden;
  box-shadow: 0 28px 80px rgba(0,0,0,.35);
  display: flex; flex-direction: column;
  border: 0.5px solid rgba(0,0,0,.12);
}
.gg-pv-dialog-body { flex: 1; min-height: 0; display: flex; }
.gg-pv-side {
  width: 180px; flex: 0 0 180px; padding: 10px 8px; overflow: auto;
  background: #f6f6f6; border-right: 0.5px solid rgba(0,0,0,.08);
}
.gg-pv-side .sec { font-size: 11px; font-weight: 650; color: #6e6e73; padding: 8px 8px 4px; }
.gg-pv-side button {
  width: 100%; display: flex; align-items: center; gap: 8px;
  padding: 5px 8px; border: 0; border-radius: 6px; background: transparent;
  text-align: left; font-size: 12px; color: #1d1d1f; cursor: pointer;
}
.gg-pv-side button.active { background: rgba(0,122,255,.16); color: #007aff; }
.gg-pv-side .dot { width: 8px; height: 8px; border-radius: 50%; flex: 0 0 auto; }
.gg-pv-files { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.gg-pv-files-bar {
  display: flex; align-items: center; gap: 8px; padding: 8px 12px;
  border-bottom: 0.5px solid rgba(0,0,0,.08);
}
.gg-pv-files-bar .crumb { flex: 1; text-align: center; font-weight: 600; font-size: 13px; }
.gg-pv-search {
  width: 140px; height: 24px; border-radius: 6px; border: 0;
  background: rgba(0,0,0,.06); padding: 0 8px 0 26px; font-size: 12px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%236e6e73' stroke-width='1.6'%3E%3Ccircle cx='5.5' cy='5.5' r='3.5'/%3E%3Cpath d='M8.2 8.2 10.5 10.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: 8px center;
}
.gg-pv-grid {
  flex: 1; overflow: auto; padding: 16px 18px;
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px 12px;
  align-content: start;
}
.gg-pv-file {
  border: 0; background: transparent; cursor: pointer; padding: 0; text-align: center;
  display: flex; flex-direction: column; align-items: center; gap: 6px;
}
.gg-pv-file .thumb {
  width: 88px; height: 88px; border-radius: 6px; overflow: hidden;
  background: #f2f2f7; display: grid; place-items: center;
  box-shadow: 0 1px 3px rgba(0,0,0,.12); position: relative;
}
.gg-pv-file .thumb img { width: 100%; height: 100%; object-fit: cover; }
.gg-pv-file .thumb.pdf {
  background: #fff; border: 0.5px solid rgba(0,0,0,.1);
  font-size: 10px; color: #ff3b30; font-weight: 700; letter-spacing: .04em;
}
.gg-pv-file .name { font-size: 11px; line-height: 1.25; color: #1d1d1f; max-width: 110px; word-break: break-word; }
.gg-pv-file .name .tag { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #30d158; margin-right: 4px; vertical-align: middle; }
.gg-pv-file .dims { font-size: 10px; color: #007aff; }
.gg-pv-dialog-foot {
  display: flex; justify-content: flex-end; gap: 8px; padding: 12px 16px;
  border-top: 0.5px solid rgba(0,0,0,.08); background: #fafafa;
}
.gg-pv-dialog-foot button {
  min-width: 74px; height: 28px; border-radius: 6px; border: 0; font-size: 13px; cursor: pointer;
}
.gg-pv-dialog-foot .cancel { background: rgba(0,0,0,.06); }
.gg-pv-dialog-foot .open { background: #007aff; color: #fff; }

.gg-pv-tb-btn {
  width: 28px; height: 26px; border-radius: 6px; border: 0;
  background: transparent; color: #3a3a3c; display: grid; place-items: center; cursor: pointer; padding: 0;
}
.gg-pv-tb-btn:hover, .gg-pv-tb-btn.on { background: rgba(0,0,0,.08); }
.gg-pv-tb-btn svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 1.55; stroke-linecap: round; stroke-linejoin: round; }
.gg-pv-titleblock {
  display: flex; align-items: center; gap: 8px; min-width: 0; margin-left: 4px; flex: 1; justify-content: center;
}
.gg-pv-titleblock img {
  width: 22px; height: 22px; border-radius: 4px; object-fit: cover; box-shadow: 0 0 0 0.5px rgba(0,0,0,.15);
}
.gg-pv-titleblock span { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 240px; }
.gg-pv-search-tb {
  width: 148px; height: 24px; border-radius: 6px; border: 0;
  background: rgba(0,0,0,.06); padding: 0 8px 0 26px; font-size: 12px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%236e6e73' stroke-width='1.6'%3E%3Ccircle cx='5.5' cy='5.5' r='3.5'/%3E%3Cpath d='M8.2 8.2 10.5 10.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: 8px center;
}
`;

const SKY = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6eb6e8"/>
        <stop offset="45%" stop-color="#9ec9e8"/>
        <stop offset="100%" stop-color="#c5d9e8"/>
      </linearGradient>
    </defs>
    <rect width="1600" height="1000" fill="url(#sky)"/>
    <ellipse cx="420" cy="280" rx="220" ry="70" fill="#fff" opacity=".92"/>
    <ellipse cx="520" cy="300" rx="160" ry="55" fill="#eef3f7" opacity=".95"/>
    <ellipse cx="980" cy="220" rx="280" ry="90" fill="#fff" opacity=".88"/>
    <ellipse cx="1100" cy="250" rx="200" ry="60" fill="#dfe8f0" opacity=".9"/>
    <ellipse cx="760" cy="360" rx="180" ry="50" fill="#fff" opacity=".75"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
})();

const FILES = [
  { name: "Agreement for Services.pdf", kind: "pdf", tag: true },
  { name: "At the Vineyard.jpeg", kind: "img", dims: "5,712 × 4,284", src: "assets/wallpapers/gg-photo.jpg" },
  { name: "Azolla Journal Submission.pdf", kind: "pdf", tag: true },
  { name: "Earth Emblem.pdf", kind: "pdf" },
  { name: "For Sale.jpeg", kind: "img", dims: "3,024 × 4,032", src: "assets/wallpapers/gg-light.jpg" },
  { name: "Mexican Textile Catalog.pdf", kind: "pdf", tag: true },
  { name: "Shadows.jpeg", kind: "img", dims: "4,032 × 3,024", src: "assets/wallpapers/gg-light.png" },
  { name: "Waterfront View.heic", kind: "img", dims: "8,064 × 6,048", src: "assets/wallpapers/gg-photo.jpg" },
  { name: "macbook-pro-retina.jpg", kind: "img", dims: "5,120 × 2,880", src: SKY, openDefault: true },
];

/**
 * @param {HTMLElement} root
 * @param {{ setTitle?: Function, toolbarSlot?: HTMLElement, payload?: object }} api
 */
export function mountPreview(root, api = {}) {
  ensureStyle("gg-preview-app-style", STYLE);

  let zoom = 100;
  let markup = true;
  let activeTool = "select";
  let current = FILES.find((f) => f.openDefault) || FILES[0];
  let pickerSel = current.name;

  const payload = api.payload || {};
  if (payload.src || payload.path) {
    current = {
      name: payload.title || payload.path?.split("/").pop() || "Untitled",
      kind: "img",
      src: payload.src || SKY,
      dims: payload.dims || "",
    };
  }

  if (api.toolbarSlot) {
    api.toolbarSlot.innerHTML = `
      <button type="button" class="gg-pv-tb-btn" data-sidebar title="Sidebar" aria-label="Sidebar">
        <svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M9 5v14"/></svg>
      </button>
      <button type="button" class="gg-pv-tb-btn" data-zoom-out title="Zoom Out" aria-label="Zoom out">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4M8 11h6"/></svg>
      </button>
      <button type="button" class="gg-pv-tb-btn" data-zoom-in title="Zoom In" aria-label="Zoom in">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4M8 11h6M11 8v6"/></svg>
      </button>
      <button type="button" class="gg-pv-tb-btn" data-share title="Share" aria-label="Share">
        <svg viewBox="0 0 24 24"><path d="M12 4v10M8 8l4-4 4 4"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>
      </button>
      <div class="gg-pv-titleblock">
        <img data-tb-thumb alt="" />
        <span data-tb-title></span>
      </div>
      <button type="button" class="gg-pv-tb-btn on" data-markup-toggle title="Markup" aria-label="Show Markup Toolbar">
        <svg viewBox="0 0 24 24"><path d="M8 16 18 6l2 2L10 18H8v-2z"/><path d="M15.5 8.5l2 2"/></svg>
      </button>
      <input class="gg-pv-search-tb" type="search" placeholder="Search" data-search aria-label="Search" />
      <button type="button" class="gg-pv-tb-btn" data-open-file title="Open…" aria-label="Open">
        <svg viewBox="0 0 24 24"><path d="M4 20h16V8H4v12z"/><path d="M4 8V6a2 2 0 0 1 2-2h4l2 2h8v2"/></svg>
      </button>`;
  }

  root.innerHTML = `
    <div class="gg-pv">
      <div class="gg-pv-markup open" data-markup role="toolbar" aria-label="Markup">
        <button type="button" class="gg-pv-tool on" data-tool="select" title="Rectangular Selection"><svg viewBox="0 0 24 24"><rect x="5" y="6" width="14" height="12" stroke-dasharray="2 2"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="alpha" title="Instant Alpha"><svg viewBox="0 0 24 24"><path d="M6 16c4-8 8-8 12 0"/><path d="M12 4v3"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="sketch" title="Sketch"><svg viewBox="0 0 24 24"><path d="M4 16c3-6 5 2 8-2s5 4 8-2"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="draw" title="Draw"><svg viewBox="0 0 24 24"><path d="M5 19 16 5l3 3L8 22H5v-3z"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="shapes" title="Shapes"><svg viewBox="0 0 24 24"><rect x="5" y="8" width="9" height="9" rx="1"/><circle cx="15" cy="10" r="4"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="text" title="Text"><svg viewBox="0 0 24 24"><path d="M6 6h12M12 6v12"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="sign" title="Signature"><svg viewBox="0 0 24 24"><path d="M4 16c2-4 3 2 5-1s3 3 5 0 3 2 6-1"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="color" title="Adjust Color"><svg viewBox="0 0 24 24"><path d="M12 4 7 14h10L12 4z"/><path d="m8 14 2 6h4l2-6"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="size" title="Adjust Size"><svg viewBox="0 0 24 24"><path d="M8 8H5v3M16 8h3v3M8 16H5v-3M16 16h3v-3"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="stroke" title="Line Style"><svg viewBox="0 0 24 24"><path d="M5 8h14M5 12h14M5 16h14" stroke-width="1"/><path d="M5 12h14" stroke-width="2.4"/></svg></button>
        <button type="button" class="gg-pv-tool" data-tool="border" title="Border Color"><span class="gg-pv-swatch"></span></button>
        <button type="button" class="gg-pv-tool" data-tool="fill" title="Fill Color"><span class="gg-pv-swatch fill"></span></button>
        <button type="button" class="gg-pv-tool" data-tool="font" title="Text Style"><svg viewBox="0 0 24 24"><path d="M7 18V7h4.5a3 3 0 0 1 0 6H7"/><path d="M14 18l3-11 3 11M15.2 14h3.6"/></svg></button>
      </div>
      <div class="gg-pv-stage" data-stage>
        <img data-img alt="" draggable="false" />
      </div>
      <div class="gg-pv-open" data-picker>
        <div class="gg-pv-dialog" role="dialog" aria-label="Open">
          <div class="gg-pv-dialog-body">
            <aside class="gg-pv-side">
              <div class="sec">Favorites</div>
              <button type="button">Desktop</button>
              <button type="button">Documents</button>
              <button type="button" class="active">Downloads</button>
              <button type="button">Applications</button>
              <div class="sec">Locations</div>
              <button type="button">iCloud Drive</button>
              <button type="button">dannyrico</button>
              <div class="sec">Tags</div>
              <button type="button"><span class="dot" style="background:#30d158"></span>Important</button>
              <button type="button"><span class="dot" style="background:#ffd60a"></span>Vacation</button>
            </aside>
            <div class="gg-pv-files">
              <div class="gg-pv-files-bar">
                <span class="crumb">⬇ Downloads</span>
                <input class="gg-pv-search" type="search" placeholder="Search" />
              </div>
              <div class="gg-pv-grid" data-grid></div>
            </div>
          </div>
          <div class="gg-pv-dialog-foot">
            <button type="button" class="cancel" data-cancel>Cancel</button>
            <button type="button" class="open" data-confirm>Open</button>
          </div>
        </div>
      </div>
    </div>`;

  const img = root.querySelector("[data-img]");
  const stage = root.querySelector("[data-stage]");
  const markupBar = root.querySelector("[data-markup]");
  const picker = root.querySelector("[data-picker]");
  const grid = root.querySelector("[data-grid]");

  function syncTitle() {
    api.setTitle?.(current.name);
    const thumb = api.toolbarSlot?.querySelector("[data-tb-thumb]");
    const title = api.toolbarSlot?.querySelector("[data-tb-title]");
    if (thumb) thumb.src = current.src || SKY;
    if (title) title.textContent = current.name;
  }

  function paintImage() {
    img.src = current.src || SKY;
    img.style.width = `${zoom * 5.2}px`;
    syncTitle();
  }

  function renderGrid() {
    grid.innerHTML = FILES.filter((f) => f.kind).map((f) => {
      const sel = f.name === pickerSel ? "outline:2px solid #007aff;outline-offset:2px" : "";
      const thumb = f.kind === "pdf"
        ? `<div class="thumb pdf" style="${sel}">PDF</div>`
        : `<div class="thumb" style="${sel}"><img src="${esc(f.src || SKY)}" alt="" /></div>`;
      return `<button type="button" class="gg-pv-file" data-pick="${esc(f.name)}">
        ${thumb}
        <div class="name">${f.tag ? '<span class="tag"></span>' : ""}${esc(f.name)}</div>
        ${f.dims ? `<div class="dims">${esc(f.dims)}</div>` : ""}
      </button>`;
    }).join("");
  }

  function setPicker(show) {
    picker.classList.toggle("show", show);
    if (show) renderGrid();
  }

  root.querySelector("[data-markup]").addEventListener("click", (e) => {
    const tool = e.target.closest("[data-tool]");
    if (!tool) return;
    activeTool = tool.dataset.tool;
    root.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("on", b === tool));
  });

  api.toolbarSlot?.addEventListener("click", (e) => {
    if (e.target.closest("[data-zoom-in]")) { zoom = Math.min(220, zoom + 15); paintImage(); }
    if (e.target.closest("[data-zoom-out]")) { zoom = Math.max(35, zoom - 15); paintImage(); }
    if (e.target.closest("[data-markup-toggle]")) {
      markup = !markup;
      markupBar.classList.toggle("open", markup);
      e.target.closest("[data-markup-toggle]").classList.toggle("on", markup);
    }
    if (e.target.closest("[data-open-file]") || e.target.closest("[data-sidebar]")) setPicker(true);
    if (e.target.closest("[data-share]")) {
      /* no-op visual affordance */
    }
  });

  root.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-pick]");
    if (pick) {
      pickerSel = pick.dataset.pick;
      renderGrid();
    }
    if (e.target.closest("[data-cancel]")) setPicker(false);
    if (e.target.closest("[data-confirm]")) {
      const file = FILES.find((f) => f.name === pickerSel);
      if (file) {
        current = file.src ? file : { ...file, src: SKY };
        zoom = 100;
        paintImage();
      }
      setPicker(false);
    }
  });

  stage.addEventListener("wheel", (e) => {
    if (!e.metaKey && !e.ctrlKey) return;
    e.preventDefault();
    zoom = Math.max(35, Math.min(220, zoom + (e.deltaY < 0 ? 10 : -10)));
    paintImage();
  }, { passive: false });

  root.addEventListener("gg:payload", (e) => {
    const p = e.detail || {};
    if (p.src || p.path) {
      current = {
        name: p.title || p.path?.split("/").pop() || current.name,
        kind: "img",
        src: p.src || current.src || SKY,
        dims: p.dims || "",
      };
      paintImage();
    }
  }, true);

  paintImage();
}
