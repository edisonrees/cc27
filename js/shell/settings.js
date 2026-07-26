import { loadJSON, saveJSON, uid } from "../apps/shared.js";
import { loadCustomWallpaper } from "./wallpaper-store.js";

const KEY = "gg-settings-v1";

/** Sentinel meaning "the picture the user chose", held in the image store. */
export const CUSTOM_WALLPAPER = "custom:";

const DEFAULTS = {
  theme: "light",
  accent: "#0a84ff",
  accentColor: "multicolor",
  glass: 10,
  glassEngineVersion: 2,
  reducedMotion: false,
  highContrast: false,
  reduceTransparency: false,
  wallpaperTint: false,
  dockMagnification: true,
  dockMagLevel: 6,
  dockSize: 5,
  dockPosition: "Bottom",
  dockAutohide: false,
  dockAnimate: true,
  showRecentInDock: true,
  showDesktopItems: true,
  menuBarAutohide: false,
  ccAutohide: false,
  ccHiddenWidgets: [],
  wallpaper: "assets/wallpapers/gg-light.png",
  notifications: true,
  sound: true,
  scrollbars: "auto",
  hour24: false,
  autoDateTime: true,
  wifi: true,
  bluetooth: true,
  brightness: 92,
  sidebarIconSize: "Medium",
  highlightColor: "Automatic",
  folderColor: "Automatic",
  iconWidgetStyle: "default",
};

export function getSettings() {
  const saved = loadJSON(KEY, {});
  // The old one-pass renderer used 42 as an arbitrary tint strength. The
  // exact source model's Glass default is 0.10, and it uses the full PNG.
  if (saved.glassEngineVersion !== DEFAULTS.glassEngineVersion) {
    saved.glass = DEFAULTS.glass;
    saved.glassEngineVersion = DEFAULTS.glassEngineVersion;
    if (!saved.wallpaper || saved.wallpaper === "assets/wallpapers/gg-light.jpg") {
      saved.wallpaper = DEFAULTS.wallpaper;
    }
  }
  return { ...DEFAULTS, ...saved };
}

export function setSettings(patch) {
  const next = { ...getSettings(), ...patch };
  saveJSON(KEY, next);
  applySettings(next);
  window.dispatchEvent(new CustomEvent("gg:settings", { detail: { ...next } }));
  return next;
}

/** Resolve appearance: light | dark (auto follows OS). */
export function resolveTheme(s = getSettings()) {
  if (s.theme === "light") return "light";
  if (s.theme === "dark") return "dark";
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function folderCss(name) {
  const map = {
    Blue: "#0a84ff",
    Red: "#ff453a",
    Orange: "#ff9f0a",
    Green: "#30d158",
    Automatic: "#0a84ff",
  };
  return map[name] || map.Automatic;
}

function highlightCss(name, accent) {
  if (name === "Graphite") return "rgba(142,142,147,0.45)";
  if (name === "Blue") return "rgba(10,132,255,0.35)";
  if (name === "Accent Color") return hexToRgba(accent, 0.35);
  return hexToRgba(accent, 0.28);
}

/**
 * Apply settings to the live desktop. This is the only place that mutates the shell.
 */
export function applySettings(s = getSettings()) {
  const theme = resolveTheme(s);
  const root = document.documentElement;

  root.dataset.theme = theme;
  root.dataset.appearance = s.theme || "dark";
  root.dataset.iconStyle = s.iconWidgetStyle || "default";
  root.dataset.dockPos = String(s.dockPosition || "Bottom").toLowerCase();

  root.classList.toggle("reduced-motion", !!s.reducedMotion);
  root.classList.toggle("high-contrast", !!s.highContrast);
  root.classList.toggle("gg-reduce-transparency", !!s.reduceTransparency);
  root.classList.toggle("gg-wallpaper-tint", !!s.wallpaperTint);
  root.classList.toggle("dock-autohide", !!s.dockAutohide);
  root.classList.toggle("gg-menubar-autohide", !!s.menuBarAutohide);
  root.classList.toggle("gg-notifications-off", s.notifications === false);
  root.classList.toggle("gg-sound-off", s.sound === false);
  root.classList.toggle("gg-scrollbars-always", s.scrollbars === "always");
  root.classList.toggle("gg-hour24", !!s.hour24);
  root.classList.toggle("gg-wifi-off", s.wifi === false);
  root.classList.toggle("gg-bt-off", s.bluetooth === false);
  root.classList.toggle("gg-hide-desktop-items", s.showDesktopItems === false);
  root.classList.toggle("gg-dock-no-recent", s.showRecentInDock === false);
  root.classList.toggle("gg-dock-left", String(s.dockPosition).toLowerCase() === "left");
  root.classList.toggle("gg-dock-right", String(s.dockPosition).toLowerCase() === "right");

  const accent = s.accent && s.accent !== "multicolor" ? s.accent : "#0a84ff";
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--accent-soft", hexToRgba(accent, 0.22));
  root.style.setProperty("--glass-intensity", String((s.glass ?? 10) / 100));
  root.style.setProperty("--folder-color", folderCss(s.folderColor));
  root.style.setProperty("--selection-fill", highlightCss(s.highlightColor, accent));

  const size = String(s.sidebarIconSize || "Medium").toLowerCase();
  root.dataset.sidebarIconSize = size;
  root.style.setProperty(
    "--sidebar-icon-scale",
    size === "small" ? "0.85" : size === "large" ? "1.2" : "1"
  );

  const dockSize = Math.max(1, Math.min(10, Number(s.dockSize ?? 5)));
  const iconPx = 32 + dockSize * 3.2;
  root.style.setProperty("--dock-icon", `${iconPx}px`);
  root.style.setProperty("--dock-pad", `${6 + dockSize * 0.4}px`);

  const magLevel = Math.max(0, Math.min(10, Number(s.dockMagLevel ?? 6)));
  root.style.setProperty("--dock-mag", String(1 + (magLevel / 10) * 0.3));

  // Wallpaper. A custom picture is kept as "custom:" in settings and resolved
  // from the image store, since object URLs do not survive a reload.
  const wall = document.getElementById("wallpaper-photo");
  if (wall && s.wallpaper) {
    if (s.wallpaper === CUSTOM_WALLPAPER) {
      loadCustomWallpaper().then((src) => {
        if (!src) return;
        if (wall.getAttribute("src") !== src) wall.src = src;
        window.dispatchEvent(new CustomEvent("gg:wallpaper-changed", { detail: { src } }));
      });
    } else {
      const next = s.wallpaper;
      if (wall.getAttribute("src") !== next) wall.src = next;
      window.dispatchEvent(new CustomEvent("gg:wallpaper-changed", { detail: { src: next } }));
    }
  }

  // Dock magnification class
  const dock = document.getElementById("dock");
  if (dock) {
    const mag = s.dockMagnification !== false && magLevel > 0;
    dock.classList.toggle("magnify-on", mag);
    dock.classList.toggle("gg-dock-magnify-off", !mag);
    dock.classList.toggle("gg-dock-magnify-on", mag);
  }

  // Dock wrap: only hide when autohide is on
  const wrap = document.getElementById("dock-wrap");
  if (wrap) {
    wrap.classList.toggle("dock-pos-left", String(s.dockPosition).toLowerCase() === "left");
    wrap.classList.toggle("dock-pos-right", String(s.dockPosition).toLowerCase() === "right");
    wrap.classList.toggle("dock-pos-bottom", String(s.dockPosition || "Bottom").toLowerCase() === "bottom");
    if (s.dockAutohide) {
      wrap.classList.add("autohide-enabled");
      if (!wrap.matches(":hover") && !wrap.matches(":focus-within")) {
        wrap.classList.remove("revealed");
      }
    } else {
      wrap.classList.remove("autohide-enabled");
      wrap.classList.add("revealed");
    }
  }

  // Brightness (Displays)
  const desktop = document.getElementById("desktop");
  if (desktop && s.brightness != null) {
    const b = Math.max(20, Math.min(100, Number(s.brightness)));
    desktop.style.filter = `brightness(${b / 92})`;
  }

  // Wi-Fi menubar + menu
  const wifiBtn = document.getElementById("wifi-btn");
  wifiBtn?.classList.toggle("off", s.wifi === false);
  wifiBtn?.setAttribute("aria-pressed", s.wifi === false ? "false" : "true");
  const wifiMenu = document.getElementById("wifi-menu");
  wifiMenu?.classList.toggle("wifi-off", s.wifi === false);
  const wifiToggle = document.getElementById("wifi-toggle");
  if (wifiToggle) wifiToggle.classList.toggle("on", s.wifi !== false);

  // Control Center glass slider sync
  document.querySelectorAll("[data-glass], #glass-intensity").forEach((el) => {
    if (el && Math.abs(Number(el.value) - (s.glass ?? 10)) > 0.5) {
      el.value = String(Math.round(s.glass ?? 10));
    }
  });

  // Displays brightness slider sync
  const bright = document.getElementById("brightness");
  if (bright && s.brightness != null && Math.abs(Number(bright.value) - Number(s.brightness)) > 0.5) {
    bright.value = String(Math.round(Number(s.brightness)));
  }

  // Reduce transparency: hide WebGL lens so opaque chrome CSS can take over
  const glassCanvas = document.getElementById("glass-canvas");
  if (glassCanvas) {
    glassCanvas.style.visibility = s.reduceTransparency ? "hidden" : "";
    glassCanvas.style.opacity = s.reduceTransparency ? "0" : "";
  }
}

function hexToRgba(hex, a) {
  const h = String(hex || "#0a84ff").replace("#", "");
  if (h.length !== 6) return `rgba(10,132,255,${a})`;
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${a})`;
}

export function notify(title, body = "", opts = {}) {
  if (getSettings().notifications === false && !opts.force) return;
  window.dispatchEvent(
    new CustomEvent("gg:notify", {
      detail: { id: uid("n"), title, body, ...opts, at: Date.now() },
    })
  );
}
