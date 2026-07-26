import { esc, loadJSON, saveJSON, uid, ensureStyle, showDesktopToast } from "./shared.js";

const KEYS = {
  bookmarks: "gg-safari-bookmarks",
  history: "gg-safari-history",
  reading: "gg-safari-reading-list",
};

const FAVORITES = [
  { id: "fav-1", title: "Apple", url: "https://www.apple.com", color: "#555555", glyph: "" },
  { id: "fav-2", title: "DuckDuckGo", url: "https://duckduckgo.com", color: "#de5833", glyph: "D" },
  { id: "fav-3", title: "Wikipedia", url: "https://www.wikipedia.org", color: "#636466", glyph: "W" },
  { id: "fav-4", title: "MDN", url: "https://developer.mozilla.org", color: "#0a84ff", glyph: "M" },
  { id: "fav-5", title: "OpenStreetMap", url: "https://www.openstreetmap.org", color: "#30d158", glyph: "O" },
  { id: "fav-6", title: "Archive.org", url: "https://archive.org", color: "#ff9f0a", glyph: "A" },
  { id: "fav-7", title: "Example", url: "https://example.com", color: "#5e5ce6", glyph: "E" },
  { id: "fav-8", title: "News", url: "https://news.ycombinator.com", color: "#ff6600", glyph: "Y" },
];

const ICO = {
  sidebar:
    '<svg width="15" height="13" viewBox="0 0 15 13" fill="none" aria-hidden="true"><rect x="0.75" y="0.75" width="13.5" height="11.5" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M5 1.2V11.8" stroke="currentColor" stroke-width="1.4"/></svg>',
  back: '<svg width="9" height="14" viewBox="0 0 9 14" fill="none" aria-hidden="true"><path d="M8 1L2 7l6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  forward:
    '<svg width="9" height="14" viewBox="0 0 9 14" fill="none" aria-hidden="true"><path d="M1 1l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  share:
    '<svg width="13" height="15" viewBox="0 0 13 15" fill="none" aria-hidden="true"><path d="M6.5 9.5V1.5M6.5 1.5L3.2 4.6M6.5 1.5l3.3 3.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.5 8.5v3.8a1.2 1.2 0 0 0 1.2 1.2h7.6a1.2 1.2 0 0 0 1.2-1.2V8.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  plus: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  overview:
    '<svg width="14" height="13" viewBox="0 0 14 13" fill="none" aria-hidden="true"><rect x="0.7" y="2.7" width="8.6" height="9.1" rx="1.4" stroke="currentColor" stroke-width="1.3"/><rect x="4.7" y="0.7" width="8.6" height="9.1" rx="1.4" stroke="currentColor" stroke-width="1.3" fill="rgba(246,246,248,.92)"/></svg>',
  reload:
    '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M10.2 6A4.2 4.2 0 1 1 8.4 2.3" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><path d="M8.1 1.1l1.1 2.1-2.2.3" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock: '<svg width="9" height="11" viewBox="0 0 9 11" fill="none" aria-hidden="true"><rect x="0.75" y="4.5" width="7.5" height="5.75" rx="1.4" stroke="currentColor" stroke-width="1.2"/><path d="M2.4 4.5V3.1a2.1 2.1 0 0 1 4.2 0v1.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
  search:
    '<svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true"><circle cx="4.6" cy="4.6" r="3.35" stroke="currentColor" stroke-width="1.25"/><path d="M7.2 7.2l2.5 2.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
  customize:
    '<svg width="14" height="12" viewBox="0 0 14 12" fill="none" aria-hidden="true"><path d="M1 2.5h8.5M1 6h12M1 9.5h6.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="11.2" cy="2.5" r="1.35" fill="currentColor"/><circle cx="8.2" cy="9.5" r="1.35" fill="currentColor"/></svg>',
};

const STYLE = `
/* Unified Sonoma chrome — traffic lights sit in the Safari toolbar row */
.window[data-app-id="safari"] {
  --window-radius: 12px;
  border-radius: 12px;
  overflow: hidden;
}
.window[data-app-id="safari"] .window-toolbar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 40px;
  z-index: 6;
  padding: 0 0 0 12px;
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: none !important;
  box-shadow: none !important;
  pointer-events: none;
}
.window[data-app-id="safari"] .traffic-lights {
  pointer-events: auto;
  padding-right: 0;
}
.window[data-app-id="safari"] .window-title,
.window[data-app-id="safari"] .toolbar-slot {
  display: none !important;
}
.window[data-app-id="safari"] .window-body {
  background: transparent;
  border-radius: 0 0 11px 11px;
  overflow: hidden;
}

.gg-safari-root {
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  color: #1d1d1f;
  font-size: 12px;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif;
  -webkit-font-smoothing: antialiased;
}
.gg-safari-root * { box-sizing: border-box; }
.gg-safari-root button,
.gg-safari-root input { font: inherit; color: inherit; }
.gg-safari-root button {
  border: 0;
  background: transparent;
  cursor: default;
  padding: 0;
}

/* ~40px glass toolbar */
.gg-safari-root .gg-safari-chrome {
  flex: 0 0 40px;
  height: 40px;
  min-height: 40px;
  max-height: 40px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 10px 0 78px;
  background: rgba(232, 232, 237, 0.78);
  backdrop-filter: blur(28px) saturate(180%);
  -webkit-backdrop-filter: blur(28px) saturate(180%);
  border-bottom: none;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
  position: relative;
  z-index: 2;
}
.gg-safari-root .gg-safari-nav {
  display: inline-flex;
  align-items: center;
  gap: 0;
  flex: 0 0 auto;
}
.gg-safari-root .gg-safari-chrome .gg-icon-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  color: #3a3a3c;
  display: grid;
  place-items: center;
  background: transparent;
  border: 0;
  line-height: 1;
}
.gg-safari-root .gg-safari-chrome .gg-icon-btn:hover:not(:disabled) {
  background: rgba(0, 0, 0, 0.06);
}
.gg-safari-root .gg-safari-chrome .gg-icon-btn:disabled {
  opacity: 0.32;
}
.gg-safari-root .gg-safari-chrome .gg-icon-btn.on {
  background: rgba(0, 0, 0, 0.08);
}
.gg-safari-root .gg-safari-chrome .gg-icon-btn svg {
  display: block;
}

/* Pill URL / search field */
.gg-safari-root .gg-safari-url-wrap {
  flex: 1;
  min-width: 120px;
  max-width: 480px;
  margin: 0 auto;
  position: relative;
  display: flex;
  align-items: center;
  height: 28px;
}
.gg-safari-root .gg-safari-url {
  width: 100%;
  height: 28px;
  margin: 0;
  padding: 0 30px 0 28px;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.12);
  text-align: center;
  font-size: 12px;
  letter-spacing: -0.01em;
  color: #1d1d1f;
  outline: none;
}
.gg-safari-root .gg-safari-url:focus {
  background: #fff;
  text-align: left;
  box-shadow: inset 0 0 0 1px rgba(0, 122, 255, 0.55), 0 0 0 3px rgba(0, 122, 255, 0.18);
}
.gg-safari-root .gg-safari-url::placeholder { color: #8e8e93; }
.gg-safari-root .gg-safari-lock {
  position: absolute;
  left: 9px;
  top: 50%;
  translate: 0 -50%;
  width: 14px;
  height: 14px;
  display: grid;
  place-items: center;
  color: #8e8e93;
  pointer-events: none;
  line-height: 1;
}
.gg-safari-root .gg-safari-lock svg { display: block; }
.gg-safari-root .gg-safari-reload {
  position: absolute;
  right: 3px;
  top: 50%;
  translate: 0 -50%;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  color: #636366;
  display: grid;
  place-items: center;
}
.gg-safari-root .gg-safari-reload:hover {
  background: rgba(0, 0, 0, 0.06);
  color: #1d1d1f;
}
.gg-safari-root .gg-safari-actions {
  display: inline-flex;
  align-items: center;
  gap: 0;
  flex: 0 0 auto;
  margin-left: auto;
}

/* Tab strip — inactive glass; active merges into opaque content */
.gg-safari-root .gg-safari-tabs {
  display: flex;
  align-items: stretch;
  gap: 0;
  min-height: 28px;
  height: 28px;
  padding: 0 8px;
  overflow-x: auto;
  overflow-y: hidden;
  background: rgba(232, 232, 237, 0.78);
  backdrop-filter: blur(24px) saturate(170%);
  -webkit-backdrop-filter: blur(24px) saturate(170%);
  border-bottom: none;
  position: relative;
  z-index: 1;
  scrollbar-width: none;
}
.gg-safari-root .gg-safari-tabs::-webkit-scrollbar { display: none; }
.gg-safari-root .gg-safari-tabs.hidden { display: none; }
.gg-safari-root .gg-safari-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 200px;
  min-width: 100px;
  flex: 1 1 140px;
  height: 100%;
  padding: 0 8px 0 10px;
  border: 0;
  border-right: 0.5px solid rgba(0, 0, 0, 0.08);
  border-radius: 0;
  background: transparent;
  color: #3a3a3c;
  font-size: 11px;
  letter-spacing: -0.01em;
  cursor: default;
  position: relative;
}
.gg-safari-root .gg-safari-tab:last-child { border-right: 0; }
.gg-safari-root .gg-safari-tab:hover { background: rgba(255, 255, 255, 0.28); }
.gg-safari-root .gg-safari-tab.active {
  background: #fff;
  color: #1d1d1f;
  border-right-color: transparent;
  border-radius: 8px 8px 0 0;
  box-shadow:
    -0.5px 0 0 rgba(0, 0, 0, 0.06),
    0.5px 0 0 rgba(0, 0, 0, 0.06);
  z-index: 2;
  /* merge into opaque content — kill bottom edge */
  margin-bottom: -1px;
  padding-bottom: 1px;
}
.gg-safari-root .gg-safari-tab.active + .gg-safari-tab {
  border-left: 0;
}
.gg-safari-root .gg-safari-tab-fav {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  flex: 0 0 auto;
  object-fit: cover;
  background: #c7c7cc;
}
.gg-safari-root .gg-safari-tab-fav.glyph {
  display: grid;
  place-items: center;
  font-size: 8px;
  font-weight: 700;
  color: #fff;
}
.gg-safari-root .gg-safari-tab-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  font-size: 11px;
  font-weight: 400;
}
.gg-safari-root .gg-safari-tab-x {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  opacity: 0;
  font-size: 11px;
  line-height: 1;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  color: #636366;
}
.gg-safari-root .gg-safari-tab:hover .gg-safari-tab-x,
.gg-safari-root .gg-safari-tab.active .gg-safari-tab-x { opacity: 0.65; }
.gg-safari-root .gg-safari-tab-x:hover {
  opacity: 1 !important;
  background: rgba(0, 0, 0, 0.08);
}

/* Opaque content body */
.gg-safari-root .gg-safari-body {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
  background: #fff;
  position: relative;
  z-index: 0;
}
.gg-safari-root .gg-safari-side {
  width: 200px;
  flex: 0 0 200px;
  border-right: 0.5px solid rgba(0, 0, 0, 0.1);
  background: rgba(242, 242, 246, 0.88);
  backdrop-filter: blur(28px) saturate(160%);
  -webkit-backdrop-filter: blur(28px) saturate(160%);
  display: flex;
  flex-direction: column;
  min-height: 0;
  font-size: 12px;
  color: #1d1d1f;
}
.gg-safari-root .gg-safari-side.hidden { display: none; }
.gg-safari-root .gg-safari-side-nav {
  flex: 1;
  overflow: auto;
  padding: 8px 8px 10px;
}
.gg-safari-root .gg-safari-side-foot {
  padding: 6px 8px 12px;
  border-top: 0.5px solid rgba(0, 0, 0, 0.08);
}
.gg-safari-root .gg-safari-side-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  text-align: left;
  color: #1d1d1f;
  font-size: 12px;
  line-height: 1.25;
  cursor: default;
  min-height: 26px;
}
.gg-safari-root .gg-safari-side-item:hover { background: rgba(0, 0, 0, 0.05); }
.gg-safari-root .gg-safari-side-item.active {
  background: rgba(0, 0, 0, 0.08);
  font-weight: 500;
}
.gg-safari-root .gg-safari-side-item .ico {
  width: 16px;
  text-align: center;
  font-size: 13px;
  color: #007aff;
  flex: 0 0 auto;
}
.gg-safari-root .gg-safari-pane {
  flex: 1;
  min-width: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  background: #fff;
}
.gg-safari-root .gg-safari-frame {
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
  display: block;
}

/* Start page */
.gg-safari-root .gg-safari-start {
  flex: 1;
  overflow: auto;
  padding: 28px 36px 56px;
  background: #f5f5f7;
  position: relative;
}
.gg-safari-root .gg-safari-start h2 {
  margin: 0 0 14px;
  font-size: 17px;
  font-weight: 700;
  color: #1d1d1f;
  letter-spacing: -0.02em;
}
.gg-safari-root .gg-safari-favs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
  gap: 18px 14px;
  max-width: 560px;
  margin: 0 0 28px;
}
.gg-safari-root .gg-safari-fav {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 4px;
  border: 0;
  background: transparent;
  color: #1d1d1f;
  cursor: default;
}
.gg-safari-root .gg-safari-fav:hover .gg-safari-fav-icon { transform: scale(1.04); }
.gg-safari-root .gg-safari-fav-icon {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 22px;
  color: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1), inset 0 0 0 0.5px rgba(0, 0, 0, 0.06);
  transition: transform 0.12s ease;
  overflow: hidden;
  background-size: cover;
  background-position: center;
}
.gg-safari-root .gg-safari-fav-icon img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}
.gg-safari-root .gg-safari-fav-label {
  font-size: 11px;
  text-align: center;
  line-height: 1.2;
  max-width: 84px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #1d1d1f;
}
.gg-safari-root .gg-safari-privacy {
  max-width: 400px;
  padding: 12px 14px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06), 0 0 0 0.5px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  gap: 12px;
}
.gg-safari-root .gg-safari-privacy .shield {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(145deg, #34c759, #248a3d);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 700;
  flex: 0 0 auto;
  letter-spacing: -0.02em;
}
.gg-safari-root .gg-safari-privacy .meta { min-width: 0; }
.gg-safari-root .gg-safari-privacy .meta strong {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #1d1d1f;
}
.gg-safari-root .gg-safari-privacy .meta span {
  display: block;
  font-size: 12px;
  color: #636366;
  margin-top: 2px;
  line-height: 1.35;
}
.gg-safari-root .gg-safari-customize {
  position: absolute;
  right: 14px;
  bottom: 14px;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  color: #8e8e93;
  display: grid;
  place-items: center;
}
.gg-safari-root .gg-safari-customize:hover {
  background: rgba(0, 0, 0, 0.06);
  color: #1d1d1f;
}

/* Tab overview */
.gg-safari-root .gg-safari-overview {
  flex: 1;
  overflow: auto;
  padding: 16px 24px 28px;
  background: #f0f0f2;
}
.gg-safari-root .gg-safari-overview-search {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}
.gg-safari-root .gg-safari-overview-search input {
  width: 168px;
  height: 24px;
  padding: 0 10px 0 28px;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 11 11'%3E%3Ccircle cx='4.6' cy='4.6' r='3.35' stroke='%238e8e93' stroke-width='1.25' fill='none'/%3E%3Cpath d='M7.2 7.2l2.5 2.5' stroke='%238e8e93' stroke-width='1.25' stroke-linecap='round'/%3E%3C/svg%3E")
    9px center / 11px no-repeat;
  box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.1);
  font-size: 11px;
  outline: none;
}
.gg-safari-root .gg-safari-overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
  gap: 16px;
  max-width: 780px;
}
.gg-safari-root .gg-safari-overview-card {
  border: 0;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  box-shadow: none;
  outline: 0.5px solid rgba(0, 0, 0, 0.1);
  text-align: left;
  cursor: default;
  padding: 0;
  display: block;
  width: 100%;
}
.gg-safari-root .gg-safari-overview-card:hover { outline-color: rgba(0, 0, 0, 0.18); }
.gg-safari-root .gg-safari-overview-head {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 8px;
  background: #fff;
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.06);
  font-size: 11px;
  color: #1d1d1f;
}
.gg-safari-root .gg-safari-overview-head .x {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  display: grid;
  place-items: center;
  font-size: 11px;
  color: #8e8e93;
  flex: 0 0 auto;
}
.gg-safari-root .gg-safari-overview-head .x:hover {
  background: rgba(0, 0, 0, 0.08);
  color: #1d1d1f;
}
.gg-safari-root .gg-safari-overview-thumb {
  height: 104px;
  background: linear-gradient(180deg, #fafafa, #e8e8ed);
  display: grid;
  place-items: center;
  font-size: 11px;
  color: #8e8e93;
}
.gg-safari-root .gg-safari-overview-new {
  height: 138px;
  display: grid;
  place-items: center;
  background: #d8d8dc;
  color: #636366;
  font-size: 36px;
  font-weight: 200;
  border-radius: 10px;
  border: 0;
  width: 100%;
}
.gg-safari-root .gg-safari-overview-new:hover { background: #ceced3; }

.gg-safari-root .gg-safari-fallback {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #f5f5f7;
  color: #1d1d1f;
}
.gg-safari-root .gg-safari-fallback-card {
  max-width: 360px;
  text-align: center;
}
.gg-safari-root .gg-safari-fallback-card h2 {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 600;
}
.gg-safari-root .gg-safari-fallback-card p {
  margin: 0 0 12px;
  font-size: 12px;
  color: #636366;
  line-height: 1.4;
}
.gg-safari-root .gg-safari-fallback-card .gg-row {
  justify-content: center;
  gap: 8px;
  display: flex;
  flex-wrap: wrap;
}
.gg-safari-root .gg-safari-fallback-card .gg-btn {
  font-size: 12px;
  height: 26px;
  padding: 0 10px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  background: rgba(0, 0, 0, 0.06);
  color: #1d1d1f;
}
.gg-safari-root .gg-safari-fallback-card .gg-btn.primary {
  background: #007aff;
  color: #fff;
}
`;

function normalizeUrl(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed || /^about:(start|blank)$/i.test(trimmed) || /^start$/i.test(trimmed)) return "about:start";
  if (/^https?:\/\//i.test(trimmed)) return trimmed.replace(/^http:\/\//i, "https://");
  if (/^[\w.-]+\.[a-z]{2,}([/:?#].*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return `https://duckduckgo.com/?q=${encodeURIComponent(trimmed)}`;
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function titleOf(url) {
  if (url === "about:start") return "Start Page";
  return hostOf(url) || url;
}

function faviconUrl(url) {
  const host = hostOf(url);
  if (!host) return "";
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
}

function emptyTab() {
  return {
    id: uid("tab"),
    title: "Start Page",
    url: "about:start",
    history: ["about:start"],
    index: 0,
    loadToken: uid("load"),
  };
}

export function mountSafari(root, api) {
  ensureStyle("gg-safari-app-style", STYLE);

  let bookmarks = loadJSON(KEYS.bookmarks, FAVORITES);
  if (!Array.isArray(bookmarks) || !bookmarks.length) bookmarks = structuredClone(FAVORITES);
  let hist = loadJSON(KEYS.history, []);
  let readingList = loadJSON(KEYS.reading, []);

  let tabs = [emptyTab()];
  let activeId = tabs[0].id;
  let sidebarOpen = false;
  let tabOverview = false;

  const initialUrl = api?.payload?.url || (() => {
    try {
      const payload = root.dataset.ggPayload ? JSON.parse(root.dataset.ggPayload) : null;
      return payload?.url || null;
    } catch {
      return null;
    }
  })();

  if (initialUrl) {
    const url = normalizeUrl(initialUrl);
    tabs[0].url = url;
    tabs[0].history = [url];
    tabs[0].title = titleOf(url);
  }

  root.innerHTML = `
    <div class="gg-app gg-safari-root" data-root>
      <div class="gg-safari-chrome" data-chrome data-drag>
        <div class="gg-safari-nav">
          <button class="gg-icon-btn" data-sidebar-toggle title="Show Sidebar" type="button" aria-label="Sidebar">${ICO.sidebar}</button>
          <button class="gg-icon-btn" data-back title="Back" type="button" aria-label="Back">${ICO.back}</button>
          <button class="gg-icon-btn" data-forward title="Forward" type="button" aria-label="Forward">${ICO.forward}</button>
        </div>
        <div class="gg-safari-url-wrap">
          <span class="gg-safari-lock" data-lock aria-hidden="true">${ICO.search}</span>
          <input class="gg-safari-url" data-address autocomplete="off" spellcheck="false" placeholder="Search or enter website name" aria-label="Address and Search">
          <button class="gg-icon-btn gg-safari-reload" data-reload title="Reload" type="button" aria-label="Reload">${ICO.reload}</button>
        </div>
        <div class="gg-safari-actions">
          <button class="gg-icon-btn" data-share title="Share" type="button" aria-label="Share">${ICO.share}</button>
          <button class="gg-icon-btn" data-new-tab title="New Tab" type="button" aria-label="New Tab">${ICO.plus}</button>
          <button class="gg-icon-btn" data-tab-overview title="Tab Overview" type="button" aria-label="Tab Overview">${ICO.overview}</button>
        </div>
      </div>
      <div class="gg-safari-tabs" data-tabs data-drag></div>
      <div class="gg-safari-body">
        <aside class="gg-safari-side hidden" data-sidebar>
          <div class="gg-safari-side-nav" data-side-nav></div>
          <div class="gg-safari-side-foot" data-side-foot></div>
        </aside>
        <div class="gg-safari-pane" data-content-pane>
          <div data-content style="flex:1;display:flex;flex-direction:column;min-height:0;position:relative;background:#fff"></div>
        </div>
      </div>
    </div>
  `;

  const tabStrip = root.querySelector("[data-tabs]");
  const content = root.querySelector("[data-content]");
  const address = root.querySelector("[data-address]");
  const sideNav = root.querySelector("[data-side-nav]");
  const sideFoot = root.querySelector("[data-side-foot]");
  const sidebar = root.querySelector("[data-sidebar]");
  const lockEl = root.querySelector("[data-lock]");

  function activeTab() {
    return tabs.find((t) => t.id === activeId) || tabs[0];
  }

  function persistAll() {
    saveJSON(KEYS.bookmarks, bookmarks);
    saveJSON(KEYS.history, hist.slice(0, 200));
    saveJSON(KEYS.reading, readingList.slice(0, 100));
  }

  function pushHistoryEntry(url, title) {
    if (url === "about:start") return;
    hist = [{ id: uid("hist"), url, title: title || titleOf(url), at: Date.now() }, ...hist.filter((h) => h.url !== url)].slice(0, 200);
    persistAll();
  }

  function tabFavMarkup(tab) {
    if (tab.url === "about:start") {
      return `<span class="gg-safari-tab-fav glyph" style="background:#0a84ff">S</span>`;
    }
    const src = faviconUrl(tab.url);
    if (src) return `<img class="gg-safari-tab-fav" src="${esc(src)}" alt="" width="12" height="12" loading="lazy">`;
    return `<span class="gg-safari-tab-fav glyph" style="background:#8e8e93">${esc((tab.title || "?").slice(0, 1))}</span>`;
  }

  function updateChrome() {
    const tab = activeTab();
    tabStrip.classList.toggle("hidden", tabOverview);
    tabStrip.innerHTML = tabs
      .map(
        (t) => `
      <button class="gg-safari-tab ${t.id === activeId ? "active" : ""}" data-tab="${esc(t.id)}" title="${esc(t.title)}" type="button">
        ${tabFavMarkup(t)}
        <span class="gg-safari-tab-title">${esc(t.title)}</span>
        <span class="gg-safari-tab-x" data-close-tab="${esc(t.id)}" title="Close">×</span>
      </button>`
      )
      .join("");

    const isStart = tab.url === "about:start";
    const isHttps = /^https:\/\//i.test(tab.url);
    address.value = isStart || tabOverview ? "" : isHttps ? hostOf(tab.url) : tab.url;
    lockEl.innerHTML = isHttps ? ICO.lock : ICO.search;
    root.querySelector("[data-back]").disabled = tabOverview || tab.index <= 0;
    root.querySelector("[data-forward]").disabled = tabOverview || tab.index >= tab.history.length - 1;
    sidebar.classList.toggle("hidden", !sidebarOpen);
    root.querySelector("[data-sidebar-toggle]").title = sidebarOpen ? "Hide Sidebar" : "Show Sidebar";
    root.querySelector("[data-sidebar-toggle]").classList.toggle("on", sidebarOpen);
    root.querySelector("[data-tab-overview]").classList.toggle("on", tabOverview);
    renderSidebar();
    if (api?.setTitle) api.setTitle(tabOverview ? "Tab Overview" : tab.title);
  }

  function renderSidebar() {
    const tab = activeTab();
    const onStart = tab.url === "about:start" && !tabOverview;
    sideNav.innerHTML = `
      <button class="gg-safari-side-item ${onStart ? "active" : ""}" data-nav="about:start" type="button">
        <span class="ico">⌂</span><span class="label">Start Page</span>
      </button>`;
    sideFoot.innerHTML = `
      <button class="gg-safari-side-item" data-side-pane="bookmarks" type="button"><span class="ico">☆</span><span class="label">Bookmarks</span></button>
      <button class="gg-safari-side-item" data-side-pane="reading" type="button"><span class="ico">☰</span><span class="label">Reading List</span></button>
      <button class="gg-safari-side-item" data-side-pane="shared" type="button"><span class="ico">☺</span><span class="label">Shared with You</span></button>
      <button class="gg-safari-side-item" data-side-pane="icloud" type="button"><span class="ico">☁</span><span class="label">iCloud Tabs</span></button>`;
  }

  function renderStart() {
    const prevented = Math.max(7, hist.length * 2 + 3);
    content.innerHTML = `
      <div class="gg-safari-start">
        <h2>Favorites</h2>
        <div class="gg-safari-favs">
          ${bookmarks
            .map((f) => {
              const glyph = f.glyph || (f.title || "?").slice(0, 1);
              return `
            <button class="gg-safari-fav" data-nav="${esc(f.url)}" type="button" title="${esc(f.url)}">
              <span class="gg-safari-fav-icon" style="background:${esc(f.color || "#0a84ff")}" data-fav-host="${esc(hostOf(f.url))}">${esc(glyph)}</span>
              <span class="gg-safari-fav-label">${esc(f.title)}</span>
            </button>`;
            })
            .join("")}
        </div>
        <h2>Privacy Report</h2>
        <div class="gg-safari-privacy">
          <div class="shield">${prevented}</div>
          <div class="meta">
            <strong>Privacy Report</strong>
            <span>In the last seven days, Safari has prevented ${prevented} trackers from profiling you.</span>
          </div>
        </div>
        <button class="gg-icon-btn gg-safari-customize" type="button" title="Customize Start Page" aria-label="Customize">${ICO.customize}</button>
      </div>`;
    content.querySelectorAll("[data-fav-host]").forEach((el) => {
      const host = el.getAttribute("data-fav-host");
      if (!host) return;
      const img = new Image();
      img.width = 28;
      img.height = 28;
      img.alt = "";
      img.loading = "lazy";
      img.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
      img.onload = () => {
        el.textContent = "";
        el.appendChild(img);
      };
    });
  }

  function renderTabOverview() {
    content.innerHTML = `
      <div class="gg-safari-overview">
        <div class="gg-safari-overview-search">
          <input type="search" placeholder="Search Tabs" aria-label="Search Tabs">
        </div>
        <div class="gg-safari-overview-grid">
          ${tabs
            .map(
              (t) => `
            <button class="gg-safari-overview-card" data-tab="${esc(t.id)}" type="button">
              <div class="gg-safari-overview-head">
                <span class="x" data-close-tab="${esc(t.id)}" title="Close">×</span>
                ${tabFavMarkup(t)}
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">${esc(t.title)}</span>
              </div>
              <div class="gg-safari-overview-thumb">${t.url === "about:start" ? "Start Page" : esc(hostOf(t.url) || "Page")}</div>
            </button>`
            )
            .join("")}
          <button class="gg-safari-overview-new" data-new-tab type="button" title="New Tab">+</button>
        </div>
      </div>`;
  }

  function renderFallback(url, reason) {
    content.innerHTML = `
      <div class="gg-safari-fallback">
        <div class="gg-safari-fallback-card">
          <h2>${esc(hostOf(url) || "This page")} can’t be displayed</h2>
          <p>${esc(reason)}</p>
          <div class="gg-row">
            <a class="gg-btn primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open Externally</a>
            <button class="gg-btn" data-add-reading="${esc(url)}" type="button">Add to Reading List</button>
          </div>
        </div>
      </div>`;
  }

  function renderFrame(tab) {
    const token = tab.loadToken;
    // A normal iframe is rejected by most sites through X-Frame-Options or
    // CSP. Load through the same CORS-safe relay used by Stocks: it gives the
    // frame a relay origin, preserves browsing isolation, and lets ordinary
    // public pages render instead of immediately falling into the dead-end
    // "can’t be displayed" card.
    const frameUrl = `https://corsproxy.io/?${encodeURIComponent(tab.url)}`;
    content.innerHTML = `<iframe class="gg-safari-frame" data-frame sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" src="${esc(frameUrl)}"></iframe>`;
    const frame = content.querySelector("[data-frame]");
    let settled = false;
    const fail = (msg) => {
      if (activeTab().loadToken !== token || settled) return;
      settled = true;
      renderFallback(tab.url, msg);
    };
    const timer = setTimeout(() => fail("The relay did not return this page in time. You can still open it externally."), 12000);
    frame.addEventListener("load", () => {
      if (activeTab().loadToken !== token) return;
      clearTimeout(timer);
      settled = true;
      try {
        const docTitle = frame.contentDocument?.title;
        if (docTitle) {
          tab.title = docTitle.slice(0, 60);
          updateChrome();
        }
      } catch {
        /* cross-origin */
      }
    });
    frame.addEventListener("error", () => {
      clearTimeout(timer);
      fail("The page failed to load.");
    });
  }

  function render() {
    const tab = activeTab();
    if (tab.url === "about:start") tab.title = "Start Page";
    else if (!tab.title || tab.title === "Start Page") tab.title = titleOf(tab.url);
    updateChrome();
    if (tabOverview) renderTabOverview();
    else if (tab.url === "about:start") renderStart();
    else renderFrame(tab);
  }

  function navigate(raw, { push = true } = {}) {
    tabOverview = false;
    const tab = activeTab();
    const url = normalizeUrl(raw);
    if (push && tab.history[tab.index] !== url) {
      tab.history = tab.history.slice(0, tab.index + 1);
      tab.history.push(url);
      tab.index = tab.history.length - 1;
    }
    tab.url = url;
    tab.title = titleOf(url);
    tab.loadToken = uid("load");
    pushHistoryEntry(url, tab.title);
    render();
  }

  function goBack() {
    const tab = activeTab();
    if (tab.index <= 0) return;
    tab.index -= 1;
    tab.url = tab.history[tab.index];
    tab.title = titleOf(tab.url);
    tab.loadToken = uid("load");
    render();
  }

  function goForward() {
    const tab = activeTab();
    if (tab.index >= tab.history.length - 1) return;
    tab.index += 1;
    tab.url = tab.history[tab.index];
    tab.title = titleOf(tab.url);
    tab.loadToken = uid("load");
    render();
  }

  function reload() {
    const tab = activeTab();
    tab.loadToken = uid("load");
    render();
  }

  function newTab() {
    const tab = emptyTab();
    tabs.push(tab);
    activeId = tab.id;
    tabOverview = false;
    render();
    address.focus();
  }

  function closeTab(id = activeId) {
    if (tabs.length === 1) {
      tabs[0] = emptyTab();
      activeId = tabs[0].id;
    } else {
      const idx = tabs.findIndex((t) => t.id === id);
      if (idx < 0) return;
      tabs = tabs.filter((t) => t.id !== id);
      if (activeId === id) activeId = tabs[Math.max(0, idx - 1)].id;
    }
    render();
  }

  function toggleBookmark() {
    const tab = activeTab();
    if (tab.url === "about:start") return;
    const idx = bookmarks.findIndex((b) => b.url === tab.url);
    if (idx >= 0) {
      const [removed] = bookmarks.splice(idx, 1);
      showDesktopToast(`Removed “${removed.title}”`);
    } else {
      bookmarks.push({
        id: uid("bm"),
        title: tab.title || titleOf(tab.url),
        url: tab.url,
        color: "#0a84ff",
        glyph: (tab.title || titleOf(tab.url)).slice(0, 1).toUpperCase(),
      });
      showDesktopToast("Bookmark added");
    }
    persistAll();
    updateChrome();
    if (tab.url === "about:start") renderStart();
  }

  function sharePage() {
    const tab = activeTab();
    if (tab.url === "about:start") {
      showDesktopToast("Nothing to share");
      return;
    }
    const text = tab.url;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showDesktopToast("Link copied"),
        () => showDesktopToast(text)
      );
    } else {
      showDesktopToast(text);
    }
  }

  root.addEventListener("click", (event) => {
    const close = event.target.closest("[data-close-tab]");
    if (close) {
      event.stopPropagation();
      closeTab(close.dataset.closeTab);
      return;
    }

    const tabBtn = event.target.closest("[data-tab]");
    if (tabBtn) {
      activeId = tabBtn.dataset.tab;
      tabOverview = false;
      render();
      return;
    }

    if (event.target.closest("[data-new-tab-strip]") || event.target.closest("[data-new-tab]")) {
      tabOverview = false;
      newTab();
      return;
    }

    if (event.target.closest("[data-tab-overview]")) {
      tabOverview = !tabOverview;
      render();
      return;
    }

    const sidePane = event.target.closest("[data-side-pane]");
    if (sidePane) {
      const labels = { bookmarks: "Bookmarks", reading: "Reading List", shared: "Shared with You", icloud: "iCloud Tabs" };
      showDesktopToast(labels[sidePane.dataset.sidePane] || "Sidebar");
      return;
    }

    const nav = event.target.closest("[data-nav]");
    if (nav) {
      navigate(nav.dataset.nav);
      return;
    }

    const addReading = event.target.closest("[data-add-reading]");
    if (addReading) {
      const url = addReading.dataset.addReading;
      readingList = [{ id: uid("read"), url, title: titleOf(url), at: Date.now() }, ...readingList.filter((r) => r.url !== url)];
      persistAll();
      showDesktopToast("Added to Reading List");
      updateChrome();
    }
  });

  root.querySelector("[data-back]").addEventListener("click", goBack);
  root.querySelector("[data-forward]").addEventListener("click", goForward);
  root.querySelector("[data-sidebar-toggle]").addEventListener("click", () => {
    sidebarOpen = !sidebarOpen;
    updateChrome();
  });
  root.querySelector("[data-reload]").addEventListener("click", reload);
  root.querySelector("[data-share]").addEventListener("click", sharePage);

  address.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      navigate(address.value);
      address.blur();
    }
  });

  address.addEventListener("focus", () => {
    address.select();
  });

  const onSafariCmd = (e) => {
    if (!root.isConnected) {
      window.removeEventListener("gg:safari-cmd", onSafariCmd);
      return;
    }
    const cmd = e.detail?.cmd;
    if (cmd === "back") goBack();
    else if (cmd === "forward") goForward();
    else if (cmd === "reload") reload();
    else if (cmd === "bookmark") toggleBookmark();
    else if (cmd === "start") navigate("about:start");
    else if (cmd === "new-tab") newTab();
    else if (cmd === "close-tab") closeTab();
  };
  window.addEventListener("gg:safari-cmd", onSafariCmd);

  root.closest(".window")?.addEventListener("gg:payload", (e) => {
    const url = e.detail?.url;
    if (url) navigate(url);
  });

  render();
}
