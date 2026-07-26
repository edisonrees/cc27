import { esc, ensureStyle } from "./shared.js";
import { getSettings, setSettings, applySettings, notify, CUSTOM_WALLPAPER } from "../shell/settings.js";
import { saveCustomWallpaper, clearCustomWallpaper, loadCustomWallpaper } from "../shell/wallpaper-store.js";
import { sf, sfAbsoluteUrl, isDrawn } from "../sf-symbol.js";

const ACCENTS = [
  { id: "multi", value: "multicolor", css: "conic-gradient(#ff375f,#ff9f0a,#ffd60a,#30d158,#0a84ff,#bf5af2,#ff375f)", label: "Multicolor" },
  { id: "blue", value: "#0a84ff", css: "#0a84ff" },
  { id: "purple", value: "#bf5af2", css: "#bf5af2" },
  { id: "pink", value: "#ff375f", css: "#ff375f" },
  { id: "red", value: "#ff453a", css: "#ff453a" },
  { id: "orange", value: "#ff9f0a", css: "#ff9f0a" },
  { id: "yellow", value: "#ffd60a", css: "#ffd60a" },
  { id: "green", value: "#30d158", css: "#30d158" },
  { id: "graphite", value: "#8e8e93", css: "#8e8e93" },
];

const WALLPAPERS = [
  { id: "gg-light", src: "assets/wallpapers/gg-light.jpg", label: "Golden Gate Light" },
  { id: "gg-photo", src: "assets/wallpapers/gg-photo.jpg", label: "Bay Photo" },
  { id: "bridge", src: "assets/wallpapers/bridge.svg", label: "Bridge Mark" },
  { id: "gg-png", src: "assets/wallpapers/gg-light.png", label: "Golden Gate HQ" },
];

const ICON_STYLES = [
  { id: "default", label: "Default", bg: "#0a84ff" },
  { id: "dark", label: "Dark", bg: "#3a3a3c" },
  { id: "clear", label: "Clear", bg: "rgba(120,120,128,.22)" },
  { id: "tinted", label: "Tinted", bg: "#64d2ff" },
];

/** Sidebar groups matching System Settings screenshots */
const SIDEBAR_GROUPS = [
  {
    items: [
      { id: "wifi", label: "Wi-Fi", glyph: "wifi", color: "#0a84ff" },
      { id: "bluetooth", label: "Bluetooth", glyph: "bt", color: "#0a84ff" },
      { id: "network", label: "Network", glyph: "net", color: "#0a84ff" },
      { id: "vpn", label: "VPN", glyph: "vpn", color: "#0a84ff" },
    ],
  },
  {
    items: [
      { id: "notifications", label: "Notifications", glyph: "bell", color: "#ff453a" },
      { id: "sound", label: "Sound", glyph: "spk", color: "#ff375f" },
      { id: "focus", label: "Focus", glyph: "moon", color: "#5e5ce6" },
      { id: "screentime", label: "Screen Time", glyph: "hour", color: "#5e5ce6" },
    ],
  },
  {
    items: [
      { id: "general", label: "General", glyph: "gear", color: "#8e8e93" },
      { id: "appearance", label: "Appearance", glyph: "appear", color: "#1c1c1e" },
      { id: "accessibility", label: "Accessibility", glyph: "access", color: "#0a84ff" },
      { id: "controlcenter", label: "Control Center", glyph: "cc", color: "#8e8e93" },
      { id: "siri", label: "Siri & Spotlight", glyph: "siri", color: "#1c1c1e" },
      { id: "privacy", label: "Privacy & Security", glyph: "hand", color: "#0a84ff" },
    ],
  },
  {
    items: [
      { id: "desktop", label: "Desktop & Dock", glyph: "dock", color: "#1c1c1e" },
      { id: "displays", label: "Displays", glyph: "disp", color: "#0a84ff" },
      { id: "wallpaper", label: "Wallpaper", glyph: "wall", color: "#64d2ff" },
      { id: "menubar", label: "Menu Bar", glyph: "menubar", color: "#8e8e93" },
    ],
  },
  {
    items: [
      { id: "keyboard", label: "Keyboard", glyph: "kb", color: "#8e8e93" },
      { id: "mouse", label: "Mouse", glyph: "mouse", color: "#8e8e93" },
      { id: "trackpad", label: "Trackpad", glyph: "pad", color: "#8e8e93" },
      { id: "users", label: "Users & Groups", glyph: "user", color: "#0a84ff" },
      { id: "power", label: "Battery", glyph: "bat", color: "#30d158" },
      { id: "developer", label: "Developer", glyph: "dev", color: "#ff9f0a" },
    ],
  },
];

const CATEGORIES = SIDEBAR_GROUPS.flatMap((g) => g.items);

const GENERAL_LINKS = [
  {
    rows: [
      { id: "about", label: "About", glyph: "laptop", color: "#8e8e93" },
      { id: "updates", label: "Software Update", glyph: "upd", color: "#8e8e93" },
      { id: "storage", label: "Storage", glyph: "disk", color: "#8e8e93" },
      { id: "airdrop", label: "AirDrop & Handoff", glyph: "airdrop", color: "#0a84ff" },
      { id: "loginitems", label: "Login Items", glyph: "list", color: "#8e8e93" },
    ],
  },
  {
    rows: [
      { id: "language", label: "Language & Region", glyph: "globe", color: "#0a84ff" },
      { id: "datetime", label: "Date & Time", glyph: "cal", color: "#0a84ff" },
    ],
  },
  {
    rows: [
      { id: "sharing", label: "Sharing", glyph: "share", color: "#8e8e93" },
      { id: "timemachine", label: "Time Machine", glyph: "tm", color: "#30d158" },
      { id: "transfer", label: "Transfer or Reset", glyph: "reset", color: "#8e8e93" },
      { id: "startup", label: "Startup Disk", glyph: "disk", color: "#8e8e93" },
    ],
  },
];

/*
 * The mark each System Settings row actually uses. SF Symbols first; the
 * handful macOS draws itself (Bluetooth, AirDrop, Control Centre, the pointing
 * devices, Touch ID, the accessibility figure) come from the drawn set in
 * js/sf-symbol.js rather than a lookalike borrowed from another glyph.
 */
function glyphSvg(kind) {
  const map = {
    wifi: "wifi",
    bt: "bluetooth",
    net: "globe",
    vpn: "shield.lefthalf.fill",
    bell: "bell.fill",
    spk: "speaker.3.fill",
    moon: "moon.fill",
    hour: "hourglass",
    appear: "circle.lefthalf.fill",
    access: "accessibility",
    cc: "control.center",
    siri: "sparkles",
    hand: "hand.raised.fill",
    dock: "dock.rectangle",
    disp: "desktopcomputer",
    wall: "photo.fill",
    menubar: "menubar",
    gear: "gear",
    kb: "keyboard",
    mouse: "mouse",
    pad: "trackpad",
    disk: "desktopcomputer",
    user: "person.2.fill",
    lock: "lock.fill",
    touchid: "touchid",
    bat: "battery.100",
    upd: "arrow.clockwise",
    dev: "chevron.left.slash.chevron.right",
    laptop: "desktopcomputer",
    airdrop: "airdrop",
    list: "list.bullet",
    globe: "globe",
    cal: "calendar",
    share: "square.and.arrow.up",
    tm: "clock.fill",
    reset: "arrow.counterclockwise",
    game: "gamecontroller.fill",
    printer: "printer.fill",
    at: "at",
  };
  const name = map[kind] || "gear";
  if (isDrawn(name)) return sf(name, { size: 15, className: "gg-ss-glyph" });
  // Tint the monochrome symbol with a mask rather than an <img> plus filter,
  // so the tile's colour drives the glyph and no stray opacity rule can hide it.
  return `<span class="gg-ss-glyph gg-sf-mask" style="--sf:url('${sfAbsoluteUrl(name)}')" aria-hidden="true"></span>`;
}

const CHEVRON = `<svg width="7" height="12" viewBox="0 0 7 12" fill="none" aria-hidden="true"><path d="M1 1.5 5.5 6 1 10.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const STYLE = `
.gg-ss{--ss-blue:#007aff;--ss-text:#1d1d1f;--ss-muted:#6e6e73;--ss-bg:#ececec;--ss-card:#fff;width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:var(--ss-text);font-size:13px;line-height:1.25;background:var(--ss-bg);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",sans-serif}
.gg-ss *{box-sizing:border-box}
.gg-ss button,.gg-ss input,.gg-ss select{font:inherit;color:inherit}
.gg-ss button{border:0;cursor:pointer;background:transparent}
.gg-ss-side{
  width:230px;flex:0 0 230px;padding:10px 10px 14px;overflow:auto;display:flex;flex-direction:column;gap:0;
  background:rgba(246,246,246,.92);
  backdrop-filter:blur(40px) saturate(180%);-webkit-backdrop-filter:blur(40px) saturate(180%);
  border-right:0.5px solid rgba(0,0,0,.08);
}
.gg-ss-search{
  height:28px;margin:0 0 8px;padding:0 8px 0 28px;border-radius:6px;font-size:13px;width:100%;
  border:0;background:rgba(0,0,0,.06);color:var(--ss-text);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%236e6e73' stroke-width='1.6'%3E%3Ccircle cx='5' cy='5' r='3.5'/%3E%3Cpath d='M8 8l2.5 2.5' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:9px 50%;
}
.gg-ss-update{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:8px 10px;margin:0 0 8px;border-radius:8px;background:rgba(0,0,0,.04);
  font-size:12px;font-weight:500;cursor:pointer;text-align:left;width:100%;
}
.gg-ss-update:hover{background:rgba(0,0,0,.07)}
.gg-ss-badge{
  min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ff3b30;color:#fff;
  font-size:11px;font-weight:700;display:inline-grid;place-items:center;flex:0 0 auto;
}
.gg-ss-profile{display:flex;align-items:center;gap:10px;padding:2px 6px 10px;width:100%;border-radius:8px;text-align:left}
.gg-ss-profile:hover{background:rgba(0,0,0,.04)}
.gg-ss-avatar{
  width:40px;height:40px;border-radius:50%;display:grid;place-items:center;overflow:hidden;
  background:linear-gradient(160deg,#ffd0a8 0%,#f2a6c8 45%,#c9b6ff 100%);color:#5a3a2a;font-size:13px;font-weight:700;flex:0 0 auto;
  box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.08);
}
.gg-ss-profile strong{display:block;font-size:13px;font-weight:600;letter-spacing:-.01em}
.gg-ss-profile .m{font-size:11px;color:var(--ss-muted);margin-top:1px}
.gg-ss-catgap{height:12px}
.gg-ss-item{
  width:100%;display:flex;align-items:center;gap:9px;padding:5px 8px;border-radius:7px;
  font-size:13px;text-align:left;color:var(--ss-text);
}
.gg-ss-item:hover{background:rgba(0,0,0,.05)}
.gg-ss-item.active{background:var(--ss-blue);color:#fff}
.gg-ss-item.active .gg-ss-ico{filter:brightness(1.08)}
.gg-ss-ico{
  width:23px;height:23px;border-radius:6px;flex:0 0 auto;display:grid;place-items:center;
  color:#fff;box-shadow:inset 0 0 0 0.5px rgba(255,255,255,.22);
}
.gg-ss-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:var(--ss-bg)}
.gg-ss-bar{
  height:42px;min-height:42px;display:flex;align-items:center;gap:10px;padding:0 14px;flex:0 0 auto;
  background:transparent;
}
.gg-ss-bar .nav{
  display:flex;align-items:center;height:24px;padding:0 2px;border-radius:6px;
  background:rgba(0,0,0,.06);color:var(--ss-muted);flex:0 0 auto;
}
.gg-ss-bar .nav button{width:24px;height:22px;display:grid;place-items:center;font-size:16px;line-height:1;opacity:.55}
.gg-ss-bar .nav button:hover{opacity:1}
.gg-ss-bar .nav button:disabled{opacity:.28;cursor:default}
.gg-ss-bar .ttl{flex:1;font-size:15px;font-weight:650;letter-spacing:-.02em}
.gg-ss-scroll{flex:1;min-height:0;overflow:auto;padding:4px 20px 32px}
.gg-ss-lead{margin:0 0 12px;font-size:12px;color:var(--ss-muted);max-width:52ch}
.gg-ss-group-label{margin:16px 0 6px 4px;font-size:12px;font-weight:600;color:var(--ss-text)}
.gg-ss-group-label:first-child{margin-top:0}
.gg-ss-card{
  max-width:560px;border-radius:10px;overflow:hidden;background:var(--ss-card);
  box-shadow:0 0 0 0.5px rgba(0,0,0,.06);margin-bottom:14px;
}
.gg-ss-row{
  display:flex;align-items:center;justify-content:space-between;gap:14px;
  padding:10px 14px;border-bottom:0.5px solid rgba(0,0,0,.08);min-height:38px;
}
.gg-ss-row:last-child{border-bottom:0}
.gg-ss-row.col{flex-direction:column;align-items:stretch}
.gg-ss-row.appear-head{align-items:flex-start;padding:14px}
.gg-ss-label{font-size:13px;font-weight:400}
.gg-ss-desc{font-size:11px;color:var(--ss-muted);margin-top:1px;line-height:1.35}
.gg-ss-muted{font-size:12px;color:var(--ss-muted)}
.gg-ss-toggle{
  width:38px;height:22px;border-radius:999px;background:rgba(120,120,128,.28);position:relative;flex:0 0 auto;
  transition:background 140ms ease;
}
.gg-ss-toggle::after{
  content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;
  box-shadow:0 1px 3px rgba(0,0,0,.22);transition:transform 140ms ease;
}
.gg-ss-toggle.on{background:var(--ss-blue)}
.gg-ss-toggle.on::after{transform:translateX(16px)}
.gg-ss-appear{display:flex;gap:16px;align-items:flex-start}
.gg-ss-appear-opt{text-align:center;padding:0;border-radius:8px}
.gg-ss-appear-opt .thumb{
  width:78px;height:58px;border-radius:8px;border:2.5px solid transparent;overflow:hidden;position:relative;
  background:#d8d8dc;box-shadow:0 1px 2px rgba(0,0,0,.08);
}
.gg-ss-appear-opt.active .thumb{border-color:var(--ss-blue)}
.gg-ss-appear-opt .thumb .win{
  position:absolute;inset:16% 12% 20%;border-radius:3px;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.12);
}
.gg-ss-appear-opt .thumb.dark{background:#2c2c2e}
.gg-ss-appear-opt .thumb.dark .win{background:#1c1c1e}
.gg-ss-appear-opt .thumb.auto{background:linear-gradient(90deg,#d8d8dc 50%,#2c2c2e 50%)}
.gg-ss-appear-opt .thumb.auto .win{background:linear-gradient(90deg,#fff 50%,#1c1c1e 50%)}
.gg-ss-appear-opt .cap{margin-top:6px;font-size:11px;color:var(--ss-muted)}
.gg-ss-appear-opt.active .cap{color:var(--ss-blue);font-weight:600}
.gg-ss-swatches{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}
.gg-ss-swatch-wrap{display:flex;flex-direction:column;align-items:center;gap:3px;width:28px}
.gg-ss-swatch{width:20px;height:20px;border-radius:50%;border:0;box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.15);padding:0}
.gg-ss-swatch.active{outline:2px solid var(--ss-blue);outline-offset:2px}
.gg-ss-swatch-lab{font-size:9px;color:var(--ss-muted);text-align:center;line-height:1.1;max-width:36px}
.gg-ss-styles{display:flex;gap:12px;align-items:flex-start}
.gg-ss-style-opt{text-align:center;padding:0}
.gg-ss-style-thumb{
  width:44px;height:44px;border-radius:10px;border:2.5px solid transparent;display:grid;place-items:center;
  box-shadow:0 1px 2px rgba(0,0,0,.1);color:#fff;font-size:18px;
}
.gg-ss-style-opt.active .gg-ss-style-thumb{border-color:var(--ss-blue)}
.gg-ss-style-opt .cap{margin-top:5px;font-size:11px;color:var(--ss-muted)}
.gg-ss-style-opt.active .cap{color:var(--ss-blue);font-weight:600}
.gg-ss-select{
  height:24px;min-width:110px;padding:0 8px;border-radius:6px;font-size:12px;
  border:0;background:rgba(0,0,0,.06);appearance:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='12' fill='%236e6e73'%3E%3Cpath d='M0 4l4-3 4 3M0 8l4 3 4-3'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 8px center;padding-right:22px;
}
.gg-ss-select.inline{display:inline-flex;align-items:center;gap:6px;background:transparent;padding-right:18px;min-width:0}
.gg-ss-dot-sw{width:14px;height:14px;border-radius:50%;display:inline-block;flex:0 0 auto;box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.12)}
.gg-ss-radio{display:flex;flex-direction:column;gap:10px;align-items:flex-start;padding:4px 0}
.gg-ss-radio label{display:flex;align-items:center;gap:10px;font-size:13px}
.gg-ss-radio input{accent-color:var(--ss-blue);width:15px;height:15px}
.gg-ss-wifi-head{display:flex;align-items:center;gap:10px;padding:12px 14px}
.gg-ss-wifi-ico{width:36px;height:36px;border-radius:8px;background:#0a84ff;color:#fff;display:grid;place-items:center}
.gg-ss-btn{height:26px;padding:0 11px;border-radius:6px;font-size:12px;background:rgba(0,0,0,.06)}
.gg-ss-btn.primary{background:var(--ss-blue);color:#fff}
.gg-ss-about{
  max-width:420px;padding:18px 14px;border-radius:10px;text-align:center;
  background:var(--ss-card);box-shadow:0 0 0 0.5px rgba(0,0,0,.06);margin-bottom:14px;
}
.gg-ss-about .logo{
  width:52px;height:52px;margin:0 auto 10px;border-radius:12px;
  background:linear-gradient(145deg,#8e8e93,#5a5a5e);display:grid;place-items:center;overflow:hidden;
}
.gg-ss-about .logo img{width:100%;height:100%;object-fit:cover}
.gg-ss-about h2{margin:0;font-size:15px;font-weight:650}
.gg-ss-wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;max-width:560px}
.gg-ss-wall button{
  text-align:left;padding:6px;border-radius:8px;background:var(--ss-card);box-shadow:0 0 0 0.5px rgba(0,0,0,.06);
}
.gg-ss-wall button.on{outline:2px solid var(--ss-blue)}
.gg-ss-wall img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:5px;display:block;background:#ddd}
.gg-ss-wall .cap{margin-top:4px;font-size:11px;font-weight:600}
.gg-ss-storage{height:14px;border-radius:4px;overflow:hidden;display:flex;background:rgba(0,0,0,.06);margin:6px 0}
.gg-ss-dot{width:8px;height:8px;border-radius:50%;background:#30d158;display:inline-block;margin-right:6px}
.gg-ss-netrow{display:flex;align-items:center;gap:8px;padding:8px 14px;border-bottom:0.5px solid rgba(0,0,0,.08)}
.gg-ss-netrow:last-child{border-bottom:0}
.gg-ss-link{
  width:100%;display:flex;align-items:center;gap:10px;padding:9px 14px;
  border-bottom:0.5px solid rgba(0,0,0,.08);text-align:left;color:var(--ss-text);
}
.gg-ss-link:last-child{border-bottom:0}
.gg-ss-link:hover{background:rgba(0,0,0,.03)}
.gg-ss-link .gg-ss-ico{width:26px;height:26px;border-radius:6px}
.gg-ss-link .lab{flex:1;font-size:13px}
.gg-ss-link .ch{color:rgba(0,0,0,.28);display:grid;place-items:center}
.gg-ss-range{width:140px;height:4px;accent-color:var(--ss-blue)}
.gg-ss-slider-row{display:flex;align-items:center;gap:8px}
.gg-ss-slider-row input{flex:1}
@media(max-width:760px){.gg-ss-side{width:190px;flex-basis:190px}.gg-ss-appear{flex-wrap:wrap}}
`;

function row(label, controlHtml, desc = "") {
  return `
    <div class="gg-ss-row">
      <div>
        <div class="gg-ss-label">${esc(label)}</div>
        ${desc ? `<div class="gg-ss-desc">${esc(desc)}</div>` : ""}
      </div>
      ${controlHtml}
    </div>`;
}

function toggle(key, on) {
  return `<button class="gg-ss-toggle ${on ? "on" : ""}" data-toggle="${esc(key)}" type="button" role="switch" aria-checked="${on}"></button>`;
}

function group(title, rowsHtml) {
  return `
    ${title ? `<div class="gg-ss-group-label">${esc(title)}</div>` : ""}
    <div class="gg-ss-card">${rowsHtml}</div>`;
}

function applyDesktopExtras(s) {
  // Shell apply is centralized — keep for call-sites, no duplicate logic
  applySettings(s);
}

/**
 * @param {HTMLElement} root
 * @param {{ onGlassChange?: (value: number) => void }} [api]
 */
export function mountSettings(root, { onGlassChange } = {}) {
  ensureStyle("gg-settings-app-css", STYLE);

  let settings = getSettings();
  applySettings(settings);
  applyDesktopExtras(settings);

  let pane = "general";
  let subPane = null;
  let filter = "";
  const history = ["general"];
  let histIndex = 0;

  root.innerHTML = `
    <div class="gg-ss">
      <aside class="gg-ss-side">
        <input class="gg-ss-search" data-filter type="search" placeholder="Search" />
        <button class="gg-ss-update" type="button" data-open-updates>
          <span>Software Update Available</span>
          <span class="gg-ss-badge">1</span>
        </button>
        <button class="gg-ss-profile" type="button" data-pane-id="users">
          <div class="gg-ss-avatar">GG</div>
          <div>
            <strong>Golden Gate</strong>
            <div class="m">Apple Account</div>
          </div>
        </button>
        <div data-cats></div>
      </aside>
      <div class="gg-ss-main">
        <div class="gg-ss-bar">
          <div class="nav">
            <button type="button" data-back title="Back" disabled>‹</button>
            <button type="button" data-fwd title="Forward" disabled>›</button>
          </div>
          <div class="ttl" data-title>General</div>
        </div>
        <div class="gg-ss-scroll" data-pane></div>
      </div>
    </div>
  `;

  const paneEl = root.querySelector("[data-pane]");
  const catsEl = root.querySelector("[data-cats]");
  const titleEl = root.querySelector("[data-title]");
  const backBtn = root.querySelector("[data-back]");
  const fwdBtn = root.querySelector("[data-fwd]");

  function patch(partial, { toast } = {}) {
    settings = setSettings(partial);
    if (partial.glass !== undefined && typeof onGlassChange === "function") {
      onGlassChange(settings.glass);
    }
    // macOS applies preference changes silently; the changed control and
    // desktop are the feedback. Keep `toast` accepted for older callers.
    renderPane();
    renderCats();
  }

  function updateNav() {
    backBtn.disabled = histIndex <= 0;
    fwdBtn.disabled = histIndex >= history.length - 1;
  }

  function renderCats() {
    const needle = filter.trim().toLowerCase();
    const parts = [];
    for (const g of SIDEBAR_GROUPS) {
      const list = g.items.filter((c) => !needle || c.label.toLowerCase().includes(needle));
      if (!list.length) continue;
      if (parts.length) parts.push(`<div class="gg-ss-catgap"></div>`);
      parts.push(
        list
          .map(
            (c) => `
        <button class="gg-ss-item ${c.id === pane ? "active" : ""}" data-pane-id="${esc(c.id)}" type="button">
          <span class="gg-ss-ico" style="background:${esc(c.color)}">${glyphSvg(c.glyph)}</span>
          <span>${esc(c.label)}</span>
        </button>`
          )
          .join("")
      );
    }
    catsEl.innerHTML = parts.join("") || `<div class="gg-ss-muted" style="padding:8px">No matches</div>`;
  }

  function appearanceTheme() {
    const theme = settings.theme === "light" ? "light" : settings.theme === "auto" ? "auto" : "dark";
    return `
      <div class="gg-ss-appear">
        ${["auto", "light", "dark"]
          .map(
            (t) => `
          <button type="button" class="gg-ss-appear-opt ${theme === t ? "active" : ""}" data-theme="${t}">
            <div class="thumb ${t === "dark" ? "dark" : t === "auto" ? "auto" : ""}">
              <div class="win"></div>
            </div>
            <div class="cap">${t[0].toUpperCase()}${t.slice(1)}</div>
          </button>`
          )
          .join("")}
      </div>`;
  }

  function linkRows(rows) {
    return rows
      .map(
        (r) => `
      <button class="gg-ss-link" type="button" data-sub="${esc(r.id)}">
        <span class="gg-ss-ico" style="background:${esc(r.color)}">${glyphSvg(r.glyph)}</span>
        <span class="lab">${esc(r.label)}</span>
        <span class="ch">${CHEVRON}</span>
      </button>`
      )
      .join("");
  }

  function renderGeneralHome() {
    return GENERAL_LINKS.map((g) => `<div class="gg-ss-card">${linkRows(g.rows)}</div>`).join("");
  }

  function renderSubPane(id) {
    const s = settings;
    if (id === "about") {
      return `
        <div class="gg-ss-about">
          <div class="logo"><img src="assets/icons/settings.png" alt="" /></div>
          <h2>macOS Golden Gate</h2>
          <div class="gg-ss-muted">Version 27.0 (Web Preview)</div>
        </div>
        ${group(
          "",
          row("Chip", `<span class="gg-ss-muted">Apple silicon (simulated)</span>`) +
            row("Memory", `<span class="gg-ss-muted">16 GB</span>`) +
            row("Startup Disk", `<span class="gg-ss-muted">Golden Gate OS</span>`) +
            row("Serial Number", `<span class="gg-ss-muted">GG-WEB-2026</span>`)
        )}`;
    }
    if (id === "updates") {
      return `
        <div class="gg-ss-about">
          <div class="logo" style="background:linear-gradient(145deg,#0a84ff,#5e5ce6);font-size:22px;color:#fff">↻</div>
          <h2>Golden Gate 27.0</h2>
          <div class="gg-ss-muted">An update is available.</div>
          <button class="gg-ss-btn primary" data-check-updates type="button" style="margin-top:10px">Update Now</button>
        </div>
        ${group(
          "",
          row("Automatic updates", toggle("autoUpdates", s.autoUpdates !== false)) +
            row("Download new updates when available", toggle("autoDownload", !!s.autoDownload))
        )}`;
    }
    if (id === "storage") {
      const used = 42;
      return group(
        "Golden Gate OS",
        `<div class="gg-ss-row col">
            <div class="gg-ss-label">${used} GB of 256 GB used</div>
            <div class="gg-ss-storage">
              <span style="width:28%;background:#0a84ff"></span>
              <span style="width:18%;background:#30d158"></span>
              <span style="width:12%;background:#ff9f0a"></span>
              <span style="width:8%;background:#ff375f"></span>
            </div>
            <div class="gg-ss-muted">Apps · Documents · System · Other</div>
          </div>` + row("Optimize Mac Storage", toggle("optimizeStorage", !!s.optimizeStorage))
      );
    }
    if (id === "airdrop") {
      return group(
        "",
        row("AirDrop", `<select class="gg-ss-select" data-select="airdrop"><option ${!s.airdrop || s.airdrop === "Contacts Only" ? "selected" : ""}>Contacts Only</option><option ${s.airdrop === "Everyone" ? "selected" : ""}>Everyone</option><option ${s.airdrop === "No One" ? "selected" : ""}>No One</option></select>`) +
          row("Allow Handoff between this Mac and your iCloud devices", toggle("handoff", s.handoff !== false))
      );
    }
    if (id === "loginitems") {
      return group("", row("Open at Login", `<span class="gg-ss-muted">Music, Messages</span>`) + row("Allow in the Background", `<span class="gg-ss-muted">3 items</span>`));
    }
    if (id === "language") {
      return group(
        "",
        row("Preferred language", `<span class="gg-ss-muted">English (US)</span>`) +
          row("Region", `<span class="gg-ss-muted">United States</span>`)
      );
    }
    if (id === "datetime") {
      return group(
        "",
        row("Set time and date automatically", toggle("autoDateTime", s.autoDateTime !== false)) +
          row("Time zone", `<span class="gg-ss-muted">America/Los_Angeles</span>`) +
          row("24-hour time", toggle("hour24", !!s.hour24))
      );
    }
    if (id === "sharing") {
      return group(
        "",
        row("File Sharing", toggle("fileSharing", !!s.fileSharing)) +
          row("Screen Sharing", toggle("screenSharing", !!s.screenSharing)) +
          row("Remote Login", toggle("remoteLogin", !!s.remoteLogin))
      );
    }
    if (id === "timemachine") {
      return group("", row("Back Up Automatically", toggle("timeMachine", !!s.timeMachine)) + row("Latest Backup", `<span class="gg-ss-muted">Never</span>`));
    }
    if (id === "transfer") {
      return group("", row("Erase All Content and Settings…", `<button class="gg-ss-btn" data-reset-settings type="button">Erase…</button>`));
    }
    if (id === "startup") {
      return group("", row("Startup Disk", `<span class="gg-ss-muted">Golden Gate OS</span>`));
    }
    return group("", row("Coming soon", `<span class="gg-ss-muted">—</span>`));
  }

  function subTitle(id) {
    for (const g of GENERAL_LINKS) {
      const hit = g.rows.find((r) => r.id === id);
      if (hit) return hit.label;
    }
    return "General";
  }

  function renderPane() {
    const s = settings;
    const cat = CATEGORIES.find((c) => c.id === pane);
    let html = "";

    if (pane === "general" && subPane) {
      titleEl.textContent = subTitle(subPane);
      html = renderSubPane(subPane);
    } else if (pane === "general") {
      titleEl.textContent = "General";
      html = renderGeneralHome();
    } else if (pane === "appearance") {
      titleEl.textContent = "Appearance";
      const accentVal = s.accentColor === "multicolor" || s.accent === "multicolor" ? "multicolor" : s.accent || "#0a84ff";
      const iconStyle = s.iconWidgetStyle || "default";
      html = `
        <div class="gg-ss-card">
          <div class="gg-ss-row appear-head">
            <div class="gg-ss-label" style="padding-top:18px">Appearance</div>
            ${appearanceTheme()}
          </div>
        </div>
        <div class="gg-ss-group-label">Theme</div>
        <div class="gg-ss-card">
          ${row(
            "Color",
            `<div class="gg-ss-swatches">
              ${ACCENTS.map((a) => {
                const active =
                  a.value === "multicolor"
                    ? accentVal === "multicolor"
                    : accentVal === a.value || (accentVal !== "multicolor" && !ACCENTS.some((x) => x.value === accentVal) && a.value === "#0a84ff");
                return `<div class="gg-ss-swatch-wrap">
                  <button type="button" class="gg-ss-swatch ${active ? "active" : ""}" data-accent="${esc(a.value)}" style="background:${esc(a.css)}" title="${esc(a.id)}"></button>
                  ${a.label && active ? `<span class="gg-ss-swatch-lab">${esc(a.label)}</span>` : `<span class="gg-ss-swatch-lab">&nbsp;</span>`}
                </div>`;
              }).join("")}
            </div>`
          )}
          ${row(
            "Text highlight color",
            `<select class="gg-ss-select" data-select="highlightColor">
              <option ${!s.highlightColor || s.highlightColor === "Automatic" ? "selected" : ""}>Automatic</option>
              <option ${s.highlightColor === "Accent Color" ? "selected" : ""}>Accent Color</option>
              <option ${s.highlightColor === "Blue" ? "selected" : ""}>Blue</option>
              <option ${s.highlightColor === "Graphite" ? "selected" : ""}>Graphite</option>
            </select>`
          )}
          <div class="gg-ss-row">
            <div class="gg-ss-label">Icon &amp; widget style</div>
            <div class="gg-ss-styles">
              ${ICON_STYLES.map(
                (st) => `
                <button type="button" class="gg-ss-style-opt ${iconStyle === st.id ? "active" : ""}" data-icon-style="${esc(st.id)}">
                  <div class="gg-ss-style-thumb" style="background:${esc(st.bg)}">☀</div>
                  <div class="cap">${esc(st.label)}</div>
                </button>`
              ).join("")}
            </div>
          </div>
          ${row(
            "Folder color",
            `<select class="gg-ss-select" data-select="folderColor">
              <option ${!s.folderColor || s.folderColor === "Automatic" ? "selected" : ""}>Automatic</option>
              <option ${s.folderColor === "Blue" ? "selected" : ""}>Blue</option>
              <option ${s.folderColor === "Red" ? "selected" : ""}>Red</option>
              <option ${s.folderColor === "Orange" ? "selected" : ""}>Orange</option>
              <option ${s.folderColor === "Green" ? "selected" : ""}>Green</option>
            </select>`
          )}
        </div>
        <div class="gg-ss-group-label">Windows</div>
        <div class="gg-ss-card">
          ${row(
            "Sidebar icon size",
            `<select class="gg-ss-select" data-select="sidebarIconSize">
              ${["Small", "Medium", "Large"]
                .map((v) => `<option ${(!s.sidebarIconSize && v === "Medium") || s.sidebarIconSize === v ? "selected" : ""}>${v}</option>`)
                .join("")}
            </select>`
          )}
          ${row("Tint window background with wallpaper color", toggle("wallpaperTint", !!s.wallpaperTint))}
        </div>
        <div class="gg-ss-group-label">Show scroll bars</div>
        <div class="gg-ss-card">
          <div class="gg-ss-row col">
            <div class="gg-ss-radio">
              <label><input type="radio" name="scrollbars" data-radio="scrollbars" value="auto" ${!s.scrollbars || s.scrollbars === "auto" ? "checked" : ""}/> Automatically based on mouse or trackpad</label>
              <label><input type="radio" name="scrollbars" data-radio="scrollbars" value="scroll" ${s.scrollbars === "scroll" ? "checked" : ""}/> When scrolling</label>
              <label><input type="radio" name="scrollbars" data-radio="scrollbars" value="always" ${s.scrollbars === "always" ? "checked" : ""}/> Always</label>
            </div>
          </div>
        </div>
        ${group(
          "Liquid Glass",
          `<div class="gg-ss-row col">
            <div>
              <div class="gg-ss-label">Glass intensity</div>
              <div class="gg-ss-desc">Clear refraction to tinted material</div>
            </div>
            <div class="gg-ss-slider-row">
              <span class="gg-ss-muted">Clear</span>
              <input class="gg-ss-range" data-glass type="range" min="0" max="100" value="${esc(String(s.glass ?? 42))}" />
              <span class="gg-ss-muted">Tinted</span>
            </div>
          </div>` + row("Reduce transparency", toggle("reduceTransparency", !!s.reduceTransparency))
        )}`;
    } else {
      titleEl.textContent = cat?.label || "Settings";
      if (pane === "wifi") {
        html = `
          <div class="gg-ss-card" style="margin-bottom:14px">
            <div class="gg-ss-wifi-head">
              <div class="gg-ss-wifi-ico">${glyphSvg("wifi")}</div>
              <div style="flex:1"><div class="gg-ss-label" style="font-size:14px;font-weight:650">Wi-Fi</div></div>
              ${toggle("wifi", s.wifi !== false)}
            </div>
            <div class="gg-ss-row">
              <div>
                <div class="gg-ss-label">GoldenGateNet</div>
                <div class="gg-ss-desc"><span class="gg-ss-dot"></span>Connected</div>
              </div>
              <button class="gg-ss-btn" type="button">Details…</button>
            </div>
          </div>
          ${group(
            "Known Networks",
            `<div class="gg-ss-netrow"><span style="color:var(--ss-blue)">✓</span><span style="flex:1">GoldenGateNet</span><span class="gg-ss-muted">••••</span><button class="gg-ss-btn" type="button">···</button></div>`
          )}
          ${group(
            "Other Networks",
            ["BayGuest", "CafeFog", "BridgeGuest"]
              .map((n) => `<div class="gg-ss-netrow"><span style="flex:1">${esc(n)}</span><span class="gg-ss-muted">•••</span></div>`)
              .join("")
          )}`;
      } else if (pane === "bluetooth") {
        html = group(
          "",
          row("Bluetooth", toggle("bluetooth", s.bluetooth !== false), "Allow this Mac to connect to Bluetooth devices") +
            row("AirPods Pro", `<span class="gg-ss-muted">Not Connected</span>`) +
            row("Magic Keyboard", `<span class="gg-ss-muted">Connected</span>`)
        );
      } else if (pane === "network") {
        html =
          group(
            "Status",
            row("Wi‑Fi", `<span class="gg-ss-muted">Connected · GoldenGateNet</span>`) +
              row("IP Address", `<span class="gg-ss-muted">10.0.0.42</span>`) +
              row("DNS", `<span class="gg-ss-muted">1.1.1.1</span>`)
          ) +
          group(
            "Options",
            row("Ask to join networks", toggle("askJoinNetworks", !!s.askJoinNetworks)) +
              row("Limit IP address tracking", toggle("limitIpTracking", s.limitIpTracking !== false))
          );
      } else if (pane === "vpn") {
        html = group("", row("VPN", toggle("vpn", !!s.vpn)) + row("Configuration", `<span class="gg-ss-muted">None</span>`));
      } else if (pane === "notifications") {
        html = group(
          "",
          row("Allow notifications", toggle("notifications", s.notifications !== false)) +
            row("Show previews", toggle("notifPreviews", s.notifPreviews !== false)) +
            row("Play sound for notifications", toggle("sound", s.sound !== false))
        );
      } else if (pane === "sound") {
        html = group(
          "Output",
          row("Sound effects", toggle("sound", s.sound !== false)) +
            row(
              "Alert volume",
              `<input class="gg-ss-range" data-num="alertVolume" type="range" min="0" max="100" value="${esc(String(s.alertVolume ?? 70))}" />`
            ) +
            row("Play feedback when volume is changed", toggle("volumeFeedback", !!s.volumeFeedback))
        );
      } else if (pane === "focus") {
        html = group("", row("Do Not Disturb", toggle("dnd", !!s.dnd)) + row("Share across devices", toggle("focusShare", s.focusShare !== false)));
      } else if (pane === "screentime") {
        html = group(
          "",
          row("Screen Time", toggle("screenTime", !!s.screenTime)) +
            row("Share across devices", toggle("screenTimeShare", s.screenTimeShare !== false)) +
            row("App & Website Activity", `<span class="gg-ss-muted">See All Activity</span>`)
        );
      } else if (pane === "accessibility") {
        html = group(
          "Display",
          row("Increase contrast", toggle("highContrast", !!s.highContrast)) +
            row("Reduce motion", toggle("reducedMotion", !!s.reducedMotion)) +
            row("Reduce transparency", toggle("reduceTransparency", !!s.reduceTransparency))
        );
      } else if (pane === "controlcenter") {
        html = group(
          "Control Center Modules",
          row("Wi-Fi", toggle("ccWifi", s.ccWifi !== false)) +
            row("Bluetooth", toggle("ccBluetooth", s.ccBluetooth !== false)) +
            row("Focus", toggle("ccFocus", s.ccFocus !== false)) +
            row("Sound", toggle("ccSound", s.ccSound !== false)) +
            row("Automatically hide Control Center", toggle("ccAutohide", !!s.ccAutohide), "Closes after the pointer leaves the panel.")
        );
      } else if (pane === "siri") {
        html = group(
          "",
          row("Ask Siri", toggle("siri", !!s.siri)) +
            row("Listen for “Hey Siri”", toggle("heySiri", !!s.heySiri)) +
            row("Siri Suggestions", toggle("siriSuggestions", s.siriSuggestions !== false))
        );
      } else if (pane === "privacy") {
        html = group(
          "Privacy",
          row("Location Services", toggle("location", !!s.location)) +
            row("Analytics & Improvements", toggle("analytics", s.analytics !== false)) +
            row("Apple Advertising", toggle("ads", !!s.ads)) +
            row("FileVault", toggle("fileVault", !!s.fileVault)) +
            row("Firewall", toggle("firewall", s.firewall !== false))
        );
      } else if (pane === "desktop") {
        html = `
          ${group(
            "Dock",
            `<div class="gg-ss-row col">
              <div class="gg-ss-label">Size</div>
              <div class="gg-ss-slider-row"><span class="gg-ss-muted">Small</span><input class="gg-ss-range" data-num="dockSize" type="range" min="1" max="10" value="${esc(String(s.dockSize ?? 5))}" /><span class="gg-ss-muted">Large</span></div>
            </div>
            <div class="gg-ss-row col">
              <div class="gg-ss-label">Magnification</div>
              <div class="gg-ss-slider-row"><span class="gg-ss-muted">Off</span><input class="gg-ss-range" data-num="dockMagLevel" type="range" min="0" max="10" value="${esc(String(s.dockMagLevel ?? (s.dockMagnification === false ? 0 : 6)))}" /><span class="gg-ss-muted">Large</span></div>
            </div>` +
              row(
                "Position on screen",
                `<select class="gg-ss-select" data-select="dockPosition">
                  ${["Bottom", "Left", "Right"].map((v) => `<option ${(!s.dockPosition && v === "Bottom") || s.dockPosition === v ? "selected" : ""}>${v}</option>`).join("")}
                </select>`
              ) +
              row("Automatically hide and show the Dock", toggle("dockAutohide", !!s.dockAutohide)) +
              row("Show recent applications in Dock", toggle("showRecentInDock", s.showRecentInDock !== false)) +
              row("Animate opening applications", toggle("dockAnimate", s.dockAnimate !== false))
          )}
          ${group(
            "Desktop & Stage Manager",
            row("Show Items", `<label style="display:flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" data-check="showDesktopItems" ${s.showDesktopItems !== false ? "checked" : ""} style="accent-color:var(--ss-blue)"/> On Desktop</label>`) +
              row(
                "Click wallpaper to reveal desktop",
                `<select class="gg-ss-select" data-select="wallpaperClick">
                  <option ${!s.wallpaperClick || s.wallpaperClick === "Only in Stage Manager" ? "selected" : ""}>Only in Stage Manager</option>
                  <option ${s.wallpaperClick === "Always" ? "selected" : ""}>Always</option>
                </select>`,
                "Click the wallpaper to move windows aside and reveal your desktop items."
              )
          )}`;
      } else if (pane === "displays") {
        html = group(
          "Built-in",
          row("Resolution", `<span class="gg-ss-muted">Default for display</span>`) +
            row(
              "Brightness",
              `<input class="gg-ss-range" data-num="brightness" type="range" min="20" max="100" value="${esc(String(s.brightness ?? 80))}" />`
            ) +
            row("True Tone", toggle("trueTone", s.trueTone !== false))
        );
      } else if (pane === "wallpaper") {
        const custom = s.wallpaper === CUSTOM_WALLPAPER;
        html = `
          <p class="gg-ss-lead">Choose a desktop picture.</p>
          <div class="gg-ss-wall">
            ${WALLPAPERS.map(
              (w) => `
              <button type="button" data-wallpaper="${esc(w.src)}" class="${s.wallpaper === w.src ? "on" : ""}">
                <img src="${esc(w.src)}" alt="" />
                <div class="cap">${esc(w.label)}</div>
              </button>`
            ).join("")}
            <button type="button" data-wallpaper-pick class="gg-ss-wall-add ${custom ? "on" : ""}">
              <span class="thumb" data-custom-thumb>${custom ? "" : "+"}</span>
              <div class="cap">Add Photo…</div>
            </button>
          </div>
          <input type="file" accept="image/*" data-wallpaper-file hidden />
          ${custom ? `<p class="gg-ss-hint">Your picture is stored in this browser and reloads with the desktop. <button type="button" class="gg-ss-linkbtn" data-wallpaper-clear>Remove it</button></p>` : ""}`;
      } else if (pane === "menubar") {
        html = group("", row("Automatically hide and show the menu bar", toggle("menuBarAutohide", !!s.menuBarAutohide)));
      } else if (pane === "keyboard") {
        html = group(
          "",
          row("Key repeat", `<span class="gg-ss-muted">Fast</span>`) +
            row("Delay until repeat", `<span class="gg-ss-muted">Short</span>`) +
            row("Use F1, F2, etc. keys as standard function keys", toggle("fnKeys", !!s.fnKeys)) +
            row("Keyboard navigation", toggle("keyboardNav", s.keyboardNav !== false))
        );
      } else if (pane === "mouse") {
        html = group(
          "",
          row(
            "Tracking speed",
            `<input class="gg-ss-range" data-num="mouseSpeed" type="range" min="1" max="10" value="${esc(String(s.mouseSpeed ?? 5))}" />`
          ) +
            row("Natural scrolling", toggle("naturalScroll", s.naturalScroll !== false)) +
            row("Secondary click", toggle("secondaryClick", s.secondaryClick !== false))
        );
      } else if (pane === "trackpad") {
        html =
          group(
            "Point & Click",
            row(
              "Tracking speed",
              `<input class="gg-ss-range" data-num="trackpadSpeed" type="range" min="1" max="10" value="${esc(String(s.trackpadSpeed ?? 5))}" />`
            ) +
              row("Tap to click", toggle("tapToClick", !!s.tapToClick)) +
              row("Force Click and haptic feedback", toggle("forceClick", s.forceClick !== false))
          ) +
          group(
            "Scroll & Zoom",
            row("Natural scrolling", toggle("naturalScroll", s.naturalScroll !== false)) +
              row("Zoom in or out", toggle("pinchZoom", s.pinchZoom !== false))
          );
      } else if (pane === "users") {
        html = group(
          "Current User",
          row("Golden Gate", `<span class="gg-ss-muted">Admin</span>`, "golden-gate") +
            row("Automatic login", toggle("autoLogin", !!s.autoLogin)) +
            row("Allow guest user", toggle("guestUser", !!s.guestUser))
        );
      } else if (pane === "power") {
        html = group(
          "Battery",
          row("Low Power Mode", toggle("lowPower", !!s.lowPower)) +
            row("Optimized battery charging", toggle("optimizedCharging", s.optimizedCharging !== false)) +
            row(
              "Turn display off after",
              `<select class="gg-ss-select" data-select="displaySleep">
                  ${["2 minutes", "5 minutes", "10 minutes", "Never"]
                    .map((v) => `<option ${s.displaySleep === v ? "selected" : ""}>${v}</option>`)
                    .join("")}
                </select>`
            )
        );
      } else if (pane === "developer") {
        html = `
          <p class="gg-ss-lead">Preview tools for Golden Gate OS.</p>
          ${group(
            "Tools",
            row("Show build watermark", toggle("devWatermark", !!s.devWatermark)) +
              row("Verbose console logging", toggle("devVerbose", !!s.devVerbose)) +
              row("Allow unsigned local apps", toggle("devUnsigned", s.devUnsigned !== false))
          )}
          <div style="margin-top:4px;max-width:560px">
            <button class="gg-ss-btn" data-reset-settings type="button">Reset All Settings…</button>
          </div>`;
      } else {
        html = group("", row(cat?.label || "Settings", `<span class="gg-ss-muted">No options</span>`));
      }
    }

    paneEl.innerHTML = html;
    // The stored picture lives in IndexedDB, so its thumbnail arrives async.
    const customThumb = paneEl.querySelector("[data-custom-thumb]");
    if (customThumb && settings.wallpaper === CUSTOM_WALLPAPER) {
      loadCustomWallpaper().then((src) => {
        if (src && customThumb.isConnected) {
          customThumb.innerHTML = `<img src="${esc(src)}" alt="">`;
        }
      });
    }
    updateNav();
  }

  function pushHistory(state) {
    history.splice(histIndex + 1);
    history.push(state);
    histIndex = history.length - 1;
  }

  function applyState(state) {
    if (typeof state === "string") {
      pane = state;
      subPane = null;
    } else {
      pane = state.pane;
      subPane = state.sub || null;
    }
  }

  function goPane(id) {
    if (id === pane && !subPane) return;
    pushHistory(id);
    pane = id;
    subPane = null;
    render();
  }

  function goSub(id) {
    pushHistory({ pane: "general", sub: id });
    pane = "general";
    subPane = id;
    render();
  }

  function render() {
    renderCats();
    renderPane();
  }

  root.addEventListener("click", (event) => {
    const openUpd = event.target.closest("[data-open-updates]");
    if (openUpd) {
      goSub("updates");
      return;
    }
    const cat = event.target.closest("[data-pane-id]");
    if (cat) {
      goPane(cat.dataset.paneId);
      return;
    }
    const sub = event.target.closest("[data-sub]");
    if (sub) {
      goSub(sub.dataset.sub);
      return;
    }
    if (event.target.closest("[data-back]")) {
      if (histIndex > 0) {
        histIndex -= 1;
        applyState(history[histIndex]);
        render();
      } else if (subPane) {
        subPane = null;
        render();
      }
      return;
    }
    if (event.target.closest("[data-fwd]")) {
      if (histIndex < history.length - 1) {
        histIndex += 1;
        applyState(history[histIndex]);
        render();
      }
      return;
    }
    const tog = event.target.closest("[data-toggle]");
    if (tog) {
      const key = tog.dataset.toggle;
      const defaultsOn = new Set([
        "dockMagnification",
        "notifications",
        "sound",
        "autoUpdates",
        "handoff",
        "autoDateTime",
        "wifi",
        "bluetooth",
      ]);
      const wasOn = defaultsOn.has(key) ? settings[key] !== false : !!settings[key];
      const nowOn = !wasOn;
      const labels = {
        reducedMotion: nowOn ? "Reduce Motion on" : "Reduce Motion off",
        highContrast: nowOn ? "Increase Contrast on" : "Increase Contrast off",
        reduceTransparency: nowOn ? "Reduce Transparency on" : "Reduce Transparency off",
        wallpaperTint: nowOn ? "Wallpaper tinting on" : "Wallpaper tinting off",
        dockMagnification: nowOn ? "Dock magnification on" : "Dock magnification off",
        dockAutohide: nowOn ? "Automatically hide and show the Dock" : "Dock always visible",
        menuBarAutohide: nowOn ? "Automatically hide menu bar" : "Menu bar always visible",
        showRecentInDock: nowOn ? "Show recent apps in Dock" : "Hide recent apps in Dock",
        notifications: nowOn ? "Notifications on" : "Notifications off",
        sound: nowOn ? "Sound effects on" : "Sound effects off",
        wifi: nowOn ? "Wi-Fi on" : "Wi-Fi off",
        bluetooth: nowOn ? "Bluetooth on" : "Bluetooth off",
        hour24: nowOn ? "24-hour time on" : "12-hour time on",
      };
      patch({ [key]: nowOn }, { toast: labels[key] || `${key}: ${nowOn ? "on" : "off"}` });
      return;
    }
    const theme = event.target.closest("[data-theme]");
    if (theme) {
      const t = theme.dataset.theme;
      const label = t === "auto" ? "Auto" : t === "light" ? "Light" : "Dark";
      patch({ theme: t });
      return;
    }
    const accent = event.target.closest("[data-accent]");
    if (accent) {
      const val = accent.dataset.accent;
      if (val === "multicolor") {
        patch({ accent: "#0a84ff", accentColor: "multicolor" }, { toast: "Accent color updated" });
      } else {
        patch({ accent: val, accentColor: val }, { toast: "Accent color updated" });
      }
      return;
    }
    const iconStyle = event.target.closest("[data-icon-style]");
    if (iconStyle) {
      patch({ iconWidgetStyle: iconStyle.dataset.iconStyle }, { toast: "Icon & widget style updated" });
      return;
    }
    const wall = event.target.closest("[data-wallpaper]");
    if (wall) {
      patch({ wallpaper: wall.dataset.wallpaper }, { toast: "Desktop picture updated" });
      return;
    }
    if (event.target.closest("[data-wallpaper-pick]")) {
      root.querySelector("[data-wallpaper-file]")?.click();
      return;
    }
    if (event.target.closest("[data-wallpaper-clear]")) {
      clearCustomWallpaper().then(() => {
        patch({ wallpaper: WALLPAPERS[0].src }, { toast: "Custom picture removed" });
      });
      return;
    }
    if (event.target.closest("[data-check-updates]")) {
      notify("Software Update", "Downloading Golden Gate 27.0…");
      return;
    }
    if (event.target.closest("[data-reset-settings]")) {
      if (!window.confirm("Reset all System Settings to defaults?")) return;
      settings = setSettings({
        theme: "dark",
        accent: "#0a84ff",
        accentColor: "multicolor",
        glass: 10,
        glassEngineVersion: 2,
        reducedMotion: false,
        highContrast: false,
        dockMagnification: true,
        dockAutohide: false,
        showRecentInDock: true,
        menuBarAutohide: false,
        wallpaper: "assets/wallpapers/gg-light.png",
        notifications: true,
        sound: true,
        reduceTransparency: false,
        wallpaperTint: false,
      });
      applyDesktopExtras(settings);
      if (typeof onGlassChange === "function") onGlassChange(settings.glass);
      notify("System Settings", "Settings reset to defaults");
      render();
    }
  });

  root.addEventListener("input", (event) => {
    if (event.target.matches("[data-filter]")) {
      filter = event.target.value;
      renderCats();
      return;
    }
    if (event.target.matches("[data-glass]")) {
      const glass = Number(event.target.value);
      settings = setSettings({ glass });
      if (typeof onGlassChange === "function") onGlassChange(glass);
      return;
    }
    if (event.target.matches("[data-num]")) {
      const key = event.target.dataset.num;
      const val = Number(event.target.value);
      if (key === "dockMagLevel") {
        patch({ dockMagLevel: val, dockMagnification: val > 0 });
        return;
      }
      patch({ [key]: val });
    }
  });

  root.addEventListener("change", (event) => {
    if (event.target.matches("[data-wallpaper-file]")) {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      saveCustomWallpaper(file)
        .then(() => patch({ wallpaper: CUSTOM_WALLPAPER }, { toast: "Desktop picture updated" }))
        .catch((err) => notify("Wallpaper", err.message || "Could not save that picture"));
      return;
    }
    if (event.target.matches("[data-select]")) {
      patch({ [event.target.dataset.select]: event.target.value });
      return;
    }
    if (event.target.matches("[data-radio]")) {
      patch({ [event.target.dataset.radio]: event.target.value });
      return;
    }
    if (event.target.matches("[data-check]")) {
      patch({ [event.target.dataset.check]: event.target.checked });
    }
  });

  window.addEventListener("gg:settings", (event) => {
    if (!root.isConnected) return;
    // Sync model only — never re-render here (would kill focused sliders).
    // Local patch() / change handlers already call renderPane.
    settings = { ...getSettings(), ...(event.detail || {}) };
  });

  render();
}
