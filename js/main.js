import { APPS } from "./apps-meta.js";
import { WindowManager } from "./window-manager.js";
import { buildDock } from "./dock.js";
import { mountDesktopWidgets } from "./widgets.js";
import { initShortcuts, registerShortcut } from "./shell/shortcuts.js";
import { initNotifications } from "./shell/notifications.js";
import { initSwitches } from "./shell/switch.js";
import { hydrateSymbols } from "./sf-symbol.js";
import { applySettings, getSettings, setSettings } from "./shell/settings.js";
import { listTrash, emptyTrash as vfsEmptyTrash } from "./vfs.js";

import { mountFinder } from "./apps/finder.js?v=2";
import { mountLaunchpad } from "./apps/launchpad.js";
import { openLaunchpad, closeLaunchpad, isLaunchpadOpen } from "./launchpad-overlay.js";
import { bindAppMenus } from "./shell/app-menus.js";
import { mountTrash } from "./apps/trash.js";
import { mountSafari } from "./apps/safari.js";
import { mountMail } from "./apps/mail.js";
import { mountMessages } from "./apps/messages.js";
import { mountFaceTime } from "./apps/facetime.js";
import { mountMaps } from "./apps/maps.js";
import { mountPhotos } from "./apps/photos.js";
import { mountContacts } from "./apps/contacts.js";
import { mountCalendar } from "./apps/calendar.js";
import { mountReminders } from "./apps/reminders.js";
import { mountNotes } from "./apps/notes.js";
import { mountFreeform } from "./apps/freeform.js";
import { mountKeynote } from "./apps/keynote.js";
import { mountNumbers } from "./apps/numbers.js";
import { mountPages } from "./apps/pages.js";
import { mountMusic } from "./apps/music.js";
import { mountPodcasts } from "./apps/podcasts.js";
import { mountTV } from "./apps/tv.js";
import { mountAppStore } from "./apps/appstore.js";
import { mountSettings } from "./apps/settings.js";
import { mountWeather } from "./apps/weather.js";
import { mountStocks } from "./apps/stocks.js";
import { mountCAD } from "./apps/cad.js";
import { mountTextEdit } from "./apps/textedit.js";
import { mountCalculator } from "./apps/calculator.js";
import { mountTerminal } from "./apps/terminal.js";
import { mountPreview } from "./apps/preview.js";
import { mountSiriApp } from "./apps.js";
import {
  mountActivity,
  mountClock,
} from "./apps/suite.js";
import { WinLiqGlass, WINLIQGLASS_SOURCE } from "./winliqglass.js?v=liq-glass-15";
import { initHeyCursor } from "./shell/hey-cursor.js?v=2";

console.info("[LiquidGlass]", WINLIQGLASS_SOURCE);

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const bootScreen = $("#boot-screen");
const loginScreen = $("#login-screen");
const desktop = $("#desktop");
const bootBar = $("#boot-bar");
const loginForm = $("#login-form");
const loginTime = $("#login-time");
const loginDate = $("#login-date");
const menubarClock = $("#menubar-clock");
const dock = $("#dock");
const windowsRoot = $("#windows-root");
const activeAppName = $("#active-app-name");
const menuItems = $("#menu-items");
const appleMenu = $("#apple-menu");
const wifiMenu = $("#wifi-menu");
const controlCenter = $("#control-center");
const spotlight = $("#spotlight");
const spotlightInput = $("#spotlight-input");
const spotlightResults = $("#spotlight-results");
const siriOrb = $("#siri-orb");
const toast = $("#toast");
const notifCenter = $("#notification-center");

/** @type {WinLiqGlass | null} */
let glass = null;
/** @type {{ render: Function } | null} */
let dockCtl = null;

function initGlass() {
  const canvas = $("#glass-canvas");
  if (!canvas) return;
  try {
    const s = getSettings();
    glass = new WinLiqGlass(canvas, { intensity: (s.glass ?? 10) / 100 });

    const img = $("#wallpaper-photo");
    let live = false;
    let dirty = true;
    let rafId = 0;
    let lastFrameAt = performance.now();
    let fpsStartedAt = lastFrameAt;
    let fpsFrames = 0;
    let glassFrames = 0;
    let lastIdleGlassFrame = 0;
    let layoutAnimationUntil = 0;
    let runFrame = () => {};
    let glassPointer = { x: -10000, y: -10000, amount: 0 };
    let glassTouchAmount = 0;
    const controlPop = new WeakMap();
    const markDirty = () => {
      dirty = true;
      if (live && !rafId) {
        rafId = requestAnimationFrame((now) => runFrame(now));
      }
    };

    const paintScene = () => {
      if (img?.complete && img.naturalWidth) {
        // Upload the original 6016×4147 source, not a browser-resampled
        // viewport copy. WinLiqGlass applies engine.py's cover-affine in the
        // shader, preserving the source renderer's sampling and mip chain.
        glass.setBackground(img);
      }
    };

    const armLive = () => {
      if (live) return;
      // Only punch chrome / hide DOM wallpaper after lens actually has a scene
      if (!img?.complete || !img.naturalWidth) return;
      paintScene();
      glass.resize(window.innerWidth, window.innerHeight);
      glass.render();
      document.documentElement.classList.add("gg-liq-live");
      live = true;
      markDirty();
      console.info(
        `[LiquidGlass] live · ${glass.isWebGL2 ? "WebGL2" : "WebGL1-unrolled"} · wallpaper ${img.naturalWidth}×${img.naturalHeight}`
      );
    };

    const applyBg = () => {
      paintScene();
      armLive();
    };
    if (img) {
      if (img.complete && img.naturalWidth) applyBg();
      img.addEventListener("load", applyBg);
      img.addEventListener("error", () => {
        console.warn("[LiquidGlass] wallpaper failed to load:", img.src);
        document.documentElement.classList.remove("gg-liq-live");
      });
    }
    window.addEventListener("gg:wallpaper-changed", () => {
      applyBg();
    });

    const sync = (frameNow = performance.now(), renderMaterial = true) => {
      if (!live) {
        // Keep trying until wallpaper is ready
        if (img?.complete && img.naturalWidth) armLive();
        return;
      }
      if (document.hidden) return;
      const dt = Math.max(1 / 240, Math.min(0.05, (frameNow - lastFrameAt) / 1000));
      lastFrameAt = frameNow;
      const popEase = 1 - Math.exp(-dt * 16);
      const touchEase = 1 - Math.exp(-dt * 14);
      glassTouchAmount += (glassPointer.amount - glassTouchAmount) * touchEase;
      glass.setTouch(glassPointer.x, glassPointer.y, glassTouchAmount);
      if (!dirty) {
        if (renderMaterial && !getSettings().reduceTransparency) glass.render();
        return;
      }
      let geometryAnimating = false;
      glass.resize(window.innerWidth, window.innerHeight);
      const contentChrome = [];
      const uiChrome = [];
      const winShapes = [];
      const pushEl = (list, el, opts = {}) => {
        if (!el || el.classList?.contains("hidden")) return;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) return;
        if (r.bottom < 4 || r.top > window.innerHeight - 2) return;
        list.push({
          x: r.left,
          y: r.top,
          w: r.width,
          h: r.height,
          rad: opts.rad ?? Math.min(18, Math.min(r.width, r.height) * 0.22),
          rim: opts.rim ?? 0,
          merge: opts.merge ?? 0,
          tint: opts.tint ?? [1, 1, 1, 0],
          kind: opts.kind ?? 1,
        });
      };
      // Pass 1 is the source renderer's content layer. Pass 2 samples it for
      // foreground panels, knobs, and toolbar controls.
      pushEl(uiChrome, $("#menubar"), { rad: 0, merge: 0 });
      pushEl(uiChrome, $("#dock"), { rad: 22, rim: -0.20, tint: [1, 1, 1, 0.16] });
      // Large panes live on the content plane so their nested foreground
      // controls keep independent SDF silhouettes in the UI pass.
      pushEl(contentChrome, $("#spotlight-panel"), { rad: 18, merge: 0 });
      pushEl(uiChrome, $("#spotlight-folder"), { rad: 18, rim: -0.16, tint: [1, 1, 1, 0.16] });
      $$(".spot-action").forEach((el) =>
        pushEl(uiChrome, el, { rad: 22, rim: -0.20, tint: [1, 1, 1, 0.16] })
      );
      pushEl(contentChrome, $("#control-center"), { rad: 25, merge: 0 });
      pushEl(uiChrome, $("#apple-menu"), { rad: 12, rim: -0.16, tint: [1, 1, 1, 0.16] });
      pushEl(uiChrome, $(".dropdown-menu:not(.hidden)"), { rad: 12, rim: -0.16, tint: [1, 1, 1, 0.16] });
      pushEl(uiChrome, $(".app-menu-panel"), { rad: 12, rim: -0.16, tint: [1, 1, 1, 0.16] });
      pushEl(uiChrome, $(".wifi-menu:not(.hidden)"), { rad: 12, rim: -0.16, tint: [1, 1, 1, 0.16] });
      $$(".gg-widget, .desktop-widget").forEach((el) =>
        pushEl(contentChrome, el, { rad: 18, merge: 0 })
      );
      $$(".gg-toast, .notif, #toast:not(.hidden)").forEach((el) => pushEl(uiChrome, el, { rad: 14, rim: -0.16, tint: [1, 1, 1, 0.16] }));
      pushEl(uiChrome, $(".siri-chip"), { rad: 22, rim: -0.20, tint: [1, 1, 1, 0.16] });
      pushEl(uiChrome, $("#siri-reply:not(.hidden)"), { rad: 16, rim: -0.16, tint: [1, 1, 1, 0.16] });

      const wins = $$(".window:not(.minimized)").sort(
        (a, b) => (parseInt(b.style.zIndex, 10) || 0) - (parseInt(a.style.zIndex, 10) || 0)
      );
      wins.forEach((win) => {
        const r = win.getBoundingClientRect();
        if (r.width < 40 || r.height < 40) return;
        const appId = win.dataset.appId || "";
        // Activity Monitor: flat opaque — never register a glass shape
        if (appId === "activity") return;
        const tinted = !win.hasAttribute("data-opaque-body");
        const radius = parseFloat(getComputedStyle(win).borderRadius) || 14;

        if (tinted) {
          winShapes.push({
            x: r.left,
            y: r.top,
            w: r.width,
            h: r.height,
            rad: Math.min(radius, 18),
            rim: 0,
            merge: 0,
            tint: [1, 1, 1, 0],
          });
        } else {
          // Titlebar-only glass (scenic / flat-opaque apps)
          winShapes.push({
            x: r.left,
            y: r.top,
            w: r.width,
            h: Math.min(52, r.height),
            rad: 14,
            rim: 0,
            merge: 0,
            tint: [1, 1, 1, 0],
          });
        }
      });

      // Controls are a second liquid-glass pass in the upstream renderer.
      // Register the active window's visible toolbar controls, switch knobs,
      // and slider knobs so they use the same SDF lens vocabulary.
      const controlContentShapes = [];
      const controlUiShapes = [];
      const controlTopShapes = [];
      const activeWindow = $(".window.active:not(.minimized)");
      // Control Centre is a separate foreground pass in winliqglass. When it
      // is open, give its modules priority over background app buttons.
      const controlRoot = !controlCenter?.classList.contains("hidden") ? controlCenter : (activeWindow || desktop);
      const controls = $$([
        ".gg-icon-btn", ".gg-btn", ".gg-tool-btn", ".gg-seg button",
        ".gg-segment button", "button[class*='-ico']", "button[class*='tool']",
        ".gg-toggle", ".gg-switch", ".gg-ss-toggle", ".toggle", "input[type='range']", ".cc-round", ".cc-connect", ".cc-square", ".cc-dnd", ".cc-output"
      ].join(","), controlRoot).filter((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return cs.display !== "none" && cs.visibility !== "hidden" && r.width >= 8 && r.height >= 4;
      });

      controls.slice(0, 40).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (el.matches("input[type='range']")) {
          const min = Number(el.min || 0);
          const max = Number(el.max || 100);
          const ratio = Math.max(0, Math.min(1, (Number(el.value) - min) / Math.max(1e-5, max - min)));
          const knobHalfW = 21;
          const knobHalfH = 14;
          const margin = knobHalfW + 4;
          const knobX = r.left + margin + ratio * Math.max(0, r.width - margin * 2);
          const pressTarget = el.matches(":active") ? 1 : 0;
          const previousPop = controlPop.get(el) ?? 0;
          const pressed = previousPop + (pressTarget - previousPop) * popEase;
          controlPop.set(el, pressed);
          if (Math.abs(pressTarget - pressed) > 0.002) geometryAnimating = true;
          const knobW = knobHalfW * 2 * (1 + 0.14 * pressed);
          const knobH = knobHalfH * 2 * (1 + 0.14 * pressed);
          const leftW = Math.max(4.5, (knobX + 4.5 - r.left) / 2);
          const rightW = Math.max(4.5, (r.right - knobX + 4.5) / 2);
          controlContentShapes.push({ x: r.left, y: r.top + r.height / 2 - 4.5, w: leftW * 2, h: 9, rad: 4.5, rim: 0, merge: 0, kind: 1, tint: [0.04, 0.48, 1, 0.95] });
          controlContentShapes.push({ x: r.right - rightW * 2, y: r.top + r.height / 2 - 4.5, w: rightW * 2, h: 9, rad: 4.5, rim: 0, merge: 0, kind: 1, tint: [0.55, 0.56, 0.60, 0.75] });
          controlTopShapes.push({
            x: knobX - knobW / 2,
            y: r.top + r.height / 2 - knobH / 2,
            w: knobW,
            h: knobH,
            rad: knobH / 2,
            rim: -0.4,
            merge: 0,
            kind: 1,
            tint: [1, 1, 1, 0.22 - 0.08 * pressed],
          });
          return;
        }
        // Switches are painted DOM (css/switch.css) so their capsule stays put
        // under the window matte — the lens must not draw a second knob.
        if (el.matches(".gg-toggle,.gg-switch,.gg-ss-toggle,.toggle")) return;
        const activeControl = el.classList.contains("active") && el.matches(".cc-connect,.cc-round");
        pushEl(controlUiShapes, el, {
          rad: Math.min(r.height / 2, parseFloat(getComputedStyle(el).borderRadius) || 8),
          rim: -0.16,
          tint: activeControl ? [0.04, 0.48, 1, 0.88] : [1, 1, 1, 0.16],
        });
      });

      const contentShapes = [...winShapes, ...contentChrome].slice(0, 48);
      const uiShapes = [...uiChrome, ...controlContentShapes, ...controlUiShapes].slice(0, 48);
      const topShapes = controlTopShapes.slice(0, 48);
      glass.setLayers(contentShapes, uiShapes, topShapes);
      const intensity = (getSettings().glass ?? 10) / 100;
      glass.setIntensity(intensity);

      dirty = geometryAnimating;
      if (renderMaterial && !getSettings().reduceTransparency) glass.render();
    };
    runFrame = (now) => {
      rafId = 0;
      if (!live || document.hidden) return;
      // The source renderer advances its travelling key/fill light every
      // display frame. Rendering on rAF preserves that motion and naturally
      // follows 60/120/144 Hz displays without a timer cap.
      if (now < layoutAnimationUntil) dirty = true;
      const touchAnimating = Math.abs(glassPointer.amount - glassTouchAmount) > 0.002;
      // Geometry and touch feedback render at the display rate. The only idle
      // change is a very slow travelling highlight, so sample that at 30 Hz
      // and leave the compositor free to run at the monitor's full refresh.
      const renderMaterial = dirty || touchAnimating || now - lastIdleGlassFrame >= 32;
      sync(now, renderMaterial);
      if (renderMaterial) {
        lastIdleGlassFrame = now;
        glassFrames += 1;
      }
      fpsFrames += 1;
      if (now - fpsStartedAt >= 1000) {
        canvas.dataset.compositorFps = String(Math.round((fpsFrames * 1000) / (now - fpsStartedAt)));
        canvas.dataset.glassFps = String(Math.round((glassFrames * 1000) / (now - fpsStartedAt)));
        fpsFrames = 0;
        glassFrames = 0;
        fpsStartedAt = now;
      }
      rafId = requestAnimationFrame((next) => runFrame(next));
    };
    window.addEventListener("resize", () => {
      if (!live) return;
      paintScene();
      dirty = true;
      sync();
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) markDirty();
    });
    // Dirty on interaction / layout — avoid continuous pointermove spam
    window.addEventListener("pointerdown", (event) => {
      glassPointer = { x: event.clientX, y: event.clientY, amount: 1 };
      markDirty();
    }, { passive: true });
    window.addEventListener("pointerup", (event) => {
      glassPointer = { x: event.clientX, y: event.clientY, amount: 0 };
      markDirty();
    }, { passive: true });
    ["keydown", "gg:wallpaper-changed", "gg:settings"].forEach((ev) => {
      window.addEventListener(ev, markDirty, { passive: true });
    });
    const trackLayoutAnimation = (event) => {
      if (!event.target?.closest?.(".window,#control-center,.spotlight-panel,.spotlight-folder,.gg-widget,.desktop-widget")) return;
      layoutAnimationUntil = Math.max(layoutAnimationUntil, performance.now() + 900);
      markDirty();
    };
    document.addEventListener("transitionrun", trackLayoutAnimation, true);
    document.addEventListener("animationstart", trackLayoutAnimation, true);
    document.addEventListener("transitionend", markDirty, true);
    document.addEventListener("animationend", markDirty, true);
    let dragTick = false;
    window.addEventListener(
      "pointermove",
      (event) => {
        glassPointer.x = event.clientX;
        glassPointer.y = event.clientY;
        if (!event.buttons) return;
        if (!dragTick) {
          dragTick = true;
          markDirty();
          requestAnimationFrame(() => {
            dragTick = false;
          });
        }
      },
      { passive: true }
    );
    const mo = new MutationObserver(markDirty);
    if (desktop) mo.observe(desktop, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class", "aria-hidden"] });
    markDirty();
  } catch (err) {
    document.documentElement.classList.remove("gg-liq-live");
    glass = null;
    console.warn("WinLiqGlass unavailable, CSS glass only:", err);
  }
}

function setGlass(value) {
  const v = Math.max(0, Math.min(100, value));
  document.documentElement.style.setProperty("--glass-intensity", String(v / 100));
  glass?.setIntensity(v / 100);
  const cc = $("#glass-intensity");
  if (cc && Math.abs(+cc.value - v) > 0.5) cc.value = String(Math.round(v));
  document.querySelectorAll("[data-glass]").forEach((el) => {
    if (Math.abs(+el.value - v) > 0.5) el.value = String(Math.round(v));
  });
  // Avoid re-entry loops when Settings already called setSettings
  if (Math.abs((getSettings().glass ?? 10) - v) > 0.5) {
    setSettings({ glass: v });
  }
}

const mountMap = {
  finder: mountFinder,
  launchpad: mountLaunchpad,
  trash: mountTrash,
  safari: mountSafari,
  mail: mountMail,
  facetime: mountFaceTime,
  messages: mountMessages,
  maps: mountMaps,
  photos: mountPhotos,
  contacts: mountContacts,
  calendar: mountCalendar,
  reminders: mountReminders,
  notes: mountNotes,
  freeform: mountFreeform,
  keynote: mountKeynote,
  numbers: mountNumbers,
  pages: mountPages,
  music: mountMusic,
  podcasts: mountPodcasts,
  tv: mountTV,
  appstore: mountAppStore,
  settings: (root, api) => mountSettings(root, { ...api, onGlassChange: setGlass }),
  weather: mountWeather,
  stocks: mountStocks,
  calculator: mountCalculator,
  terminal: mountTerminal,
  siri: mountSiriApp,
  cad: mountCAD,
  preview: mountPreview,
  activity: mountActivity,
  clock: mountClock,
  textedit: mountTextEdit,
};

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.add("hidden"), 2400);
}

function notify(app, title, body) {
  const el = document.createElement("div");
  el.className = "notif liquid-glass";
  el.innerHTML = `<div class="notif-app">${app}</div><div class="notif-title">${title}</div><div class="notif-body">${body}</div>`;
  notifCenter.appendChild(el);
  window.dispatchEvent(new CustomEvent("gg:notify", { detail: { title: `${app}: ${title}`, body } }));
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(40px)";
    el.style.transition = "0.35s";
    setTimeout(() => el.remove(), 360);
  }, 5200);
}

function formatClock(d = new Date()) {
  const hour12 = !getSettings().hour24;
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12,
  });
}

function tickClocks() {
  const now = new Date();
  const hour12 = !getSettings().hour24;
  if (loginDate) {
    loginDate.textContent = now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }
  if (loginTime) {
    const raw = now.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hour12,
    });
    loginTime.textContent = hour12 ? raw.replace(/\s*[AP]M$/i, "").trim() : raw;
  }
  if (menubarClock) menubarClock.textContent = formatClock(now);
}

const wm = new WindowManager({
  root: windowsRoot,
  onFocus: (appId) => {
    const app = APPS[appId];
    activeAppName.textContent = app?.title || "Finder";
    if (app?.menus) {
      menuItems.innerHTML = app.menus.map((m) => `<button>${m}</button>`).join("");
    }
    dockCtl?.refreshRunning?.();
  },
  onClose: () => dockCtl?.refreshRunning?.(),
  onMinimize: () => dockCtl?.refreshRunning?.(),
});

function openApp(appId, opts = {}) {
  const forceNew = !!opts.forceNew;
  const payload = opts.payload ?? (opts.path || opts.to || opts.openWith ? opts : null);

  if (appId === "launchpad") {
    closeOverlays();
    if (isLaunchpadOpen()) closeLaunchpad();
    else openLaunchpad({ openApp: (id, o) => openApp(id, o || {}) });
    dockCtl?.refreshRunning?.();
    return;
  }

  const app = APPS[appId];
  if (!app) {
    showToast(`Unknown app: ${appId}`);
    return;
  }
  const mounter = mountMap[appId];
  if (!mounter) {
    showToast(`${app.title} isn’t available yet`);
    return;
  }
  closeOverlays();
  closeLaunchpad();
  wm.open(
    app,
    (body, winApi) => {
      const api = {
        ...winApi,
        appId,
        payload,
        toast: showToast,
        openApp: (id, p) => openApp(id, typeof p === "object" && p && !p.forceNew ? { payload: p } : p || {}),
        notify: (title, bodyText) => notify(app.title, title, bodyText),
        emit(type, detail) {
          window.dispatchEvent(new CustomEvent(`gg:${type}`, { detail }));
        },
      };
      mounter(body, api);
    },
    { forceNew, payload }
  );
  dockCtl?.refreshRunning?.();
}

function quitApp(appId) {
  wm.closeApp(appId);
  dockCtl?.refreshRunning?.();
}

window.addEventListener("gg:open-app", (e) => {
  const detail = e.detail || {};
  const { appId, forceNew, ...rest } = detail;
  if (!appId) return;
  openApp(appId, { forceNew, payload: Object.keys(rest).length ? rest : null });
});
window.addEventListener("gg:toast", (e) => {
  if (e.detail?.message) showToast(e.detail.message);
});
window.addEventListener("gg:settings", (e) => {
  const s = e.detail || getSettings();
  applySettings(s);
  syncControlCenter(s);
  if (typeof s.glass === "number") {
    glass?.setIntensity(s.glass / 100);
  }
  // Clock format, dock chrome, and lens follow settings live
  tickClocks();
  dockCtl?.render?.();
});

function closeOverlays() {
  appleMenu.classList.add("hidden");
  wifiMenu?.classList.add("hidden");
  controlCenter.classList.add("hidden");
  controlCenter.setAttribute("aria-hidden", "true");
  closeSpotlightFolder();
  spotlight.classList.add("hidden");
  spotlight.classList.remove("folder-open");
  spotlight.setAttribute("aria-hidden", "true");
  siriOrb.classList.add("hidden");
  siriOrb.setAttribute("aria-hidden", "true");
  closeLaunchpad();
}

function closeSpotlightFolder() {
  const folder = $("#spotlight-folder");
  if (!folder) return;
  folder.classList.add("hidden");
  folder.setAttribute("aria-hidden", "true");
  spotlight?.classList.remove("folder-open");
}

function openSpotlightFolder(title = "Applications", apps = null) {
  const folder = $("#spotlight-folder");
  const grid = $("#spotlight-folder-grid");
  const titleEl = $("#spotlight-folder-title");
  if (!folder || !grid) return;
  const list = apps || Object.values(APPS).filter((a) => a.id !== "trash" && !a.overlay);
  if (titleEl) titleEl.textContent = title;
  grid.innerHTML = list
    .map(
      (a) => `
    <button type="button" data-app="${a.id}">
      <img src="${a.icon}" alt="" />
      <span>${a.title}</span>
    </button>`
    )
    .join("");
  $$("button[data-app]", grid).forEach((btn) => {
    btn.addEventListener("click", () => {
      closeOverlays();
      openApp(btn.dataset.app);
    });
  });
  spotlight.classList.add("folder-open");
  folder.classList.remove("hidden");
  folder.setAttribute("aria-hidden", "false");
}

function openSpotlight() {
  closeOverlays();
  spotlight.classList.remove("hidden");
  spotlight.setAttribute("aria-hidden", "false");
  if (spotlightInput) spotlightInput.value = "";
  renderSpotlight("");
  spotlightInput?.focus();
}

function renderSpotlight(q) {
  const query = q.trim().toLowerCase();
  const folderHits = [];
  if (!query || "applications".includes(query) || "folder".includes(query)) {
    folderHits.push({
      id: "__applications",
      title: "Applications",
      kind: "Folder",
      icon: "assets/icons/spotlight/spot-folder.png",
      folder: true,
    });
  }
  if (!query || "documents".includes(query) || "files".includes(query)) {
    folderHits.push({
      id: "__documents",
      title: "Documents",
      kind: "Folder",
      icon: "assets/icons/spotlight/spot-files.png",
      folder: true,
      docs: true,
    });
  }
  const items = Object.values(APPS).filter(
    (a) => a.id !== "trash" && (!query || a.title.toLowerCase().includes(query) || a.id.includes(query))
  );
  const rows = [
    ...folderHits.map((f, i) => ({ ...f, active: i === 0 && !query })),
    ...items.map((a, i) => ({
      id: a.id,
      title: a.title,
      kind: "Application",
      icon: a.icon,
      folder: false,
      active: folderHits.length === 0 && i === 0,
    })),
  ];
  spotlightResults.innerHTML = rows
    .map(
      (a) => `
    <button class="spot-row ${a.active ? "active" : ""}" data-app="${a.id}" data-folder="${a.folder ? "1" : "0"}" data-docs="${a.docs ? "1" : "0"}">
      <img src="${a.icon}" alt="" />
      <span>${a.title}</span>
      <span class="spot-kind">${a.kind || ""}</span>
    </button>`
    )
    .join("");
  $$(".spot-row", spotlightResults).forEach((row) => {
    row.addEventListener("click", () => {
      if (row.dataset.folder === "1") {
        if (row.dataset.docs === "1") {
          openSpotlightFolder("Documents", [
            { id: "textedit", title: "TextEdit", icon: APPS.textedit.icon },
            { id: "preview", title: "Preview", icon: APPS.preview.icon },
            { id: "pages", title: "Pages", icon: APPS.pages.icon },
            { id: "numbers", title: "Numbers", icon: APPS.numbers.icon },
            { id: "keynote", title: "Keynote", icon: APPS.keynote.icon },
            { id: "notes", title: "Notes", icon: APPS.notes.icon },
          ]);
        } else {
          openSpotlightFolder("Applications");
        }
        return;
      }
      closeOverlays();
      openApp(row.dataset.app);
    });
  });
}

function openSiriOrb() {
  closeOverlays();
  siriOrb.classList.remove("hidden");
  siriOrb.setAttribute("aria-hidden", "false");
  const input = $("#siri-input");
  const reply = $("#siri-reply");
  reply.classList.add("hidden");
  input.value = "";
  input.focus();
}

function siriAnswer(q) {
  const lower = q.toLowerCase();
  if (lower.includes("glass"))
    return "Dial Liquid Glass in Control Center or System Settings → Appearance.";
  if (lower.includes("time")) return `It's ${new Date().toLocaleTimeString()}.`;
  if (lower.includes("trash")) {
    const n = listTrash().length;
    return n ? `Trash has ${n} item${n === 1 ? "" : "s"}.` : "Trash is empty.";
  }
  if (lower.includes("open") || lower.includes("launch")) {
    const hit = Object.values(APPS).find((a) => lower.includes(a.id) || lower.includes(a.title.toLowerCase()));
    if (hit) {
      openApp(hit.id);
      return `Opening ${hit.title}.`;
    }
  }
  return `Golden Gate can open apps, tweak Liquid Glass, and run Finder, Safari, Maps, Music, and more. Try “open Weather”.`;
}

async function runBoot() {
  tickClocks();
  const steps = [8, 18, 32, 48, 61, 74, 86, 94, 100];
  for (const p of steps) {
    bootBar.style.width = `${p}%`;
    bootBar.parentElement.setAttribute("aria-valuenow", String(p));
    await wait(160 + Math.random() * 120);
  }
  await wait(220);
  bootScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");
  loginScreen.inert = false;
  loginScreen.setAttribute("aria-hidden", "false");
  $("#login-password")?.focus();
}

function enterDesktop() {
  // Do not hide a focused login control from assistive technology. Blur first,
  // then make the inactive surface inert so it cannot receive focus again.
  if (document.activeElement instanceof HTMLElement && loginScreen.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  loginScreen.classList.add("hidden");
  loginScreen.inert = true;
  loginScreen.setAttribute("aria-hidden", "true");
  desktop.classList.remove("hidden");
  desktop.inert = false;
  desktop.setAttribute("aria-hidden", "false");

  applySettings(getSettings());
  dockCtl = buildDock(dock, {
    openApp: (id, opts) => openApp(id, opts || {}),
    wm,
    quitApp,
    isRunning: (id) => wm.hasInstance(id),
  });
  setupDockAutoHide();
  const widgetsHost = $("#desktop-widgets");
  if (widgetsHost) mountDesktopWidgets(widgetsHost);
  // Icons can only be measured now that the desktop is actually laid out.
  requestAnimationFrame(enableDesktopIconDragging);
  // Use one low-resolution GPU lens pass for the desktop. This replaces the
  // many independent CSS backdrop filters that otherwise re-composite every
  // glass surface and can collapse frame rate on dense app layouts. CSS stays
  // in place only as the graceful fallback when WebGL cannot start.
  document.documentElement.classList.add("gg-liq-css");
  const gpuGlassRequested = new URLSearchParams(window.location.search).get("gpuGlass") !== "0";
  if (gpuGlassRequested) {
    const startGpuGlass = () => initGlass();
    if ("requestIdleCallback" in window) requestIdleCallback(startGpuGlass, { timeout: 1800 });
    else setTimeout(startGpuGlass, 600);
  }
  setGlass(getSettings().glass ?? 42);

  const wall = $("#wallpaper-photo");
  if (wall && getSettings().wallpaper) wall.src = getSettings().wallpaper;

  // Always-on “Hey Cursor” wake word (prompts for mic once)
  initHeyCursor({
    openApp: (id, opts) => openApp(id, opts || {}),
    quitApp,
    setSettings,
    getSettings,
    setGlass,
    toast: showToast,
    notify: (title, body = "") => notify("Hey Cursor", title, body),
    openSpotlight: () => openSpotlight(),
    closeOverlays: () => closeOverlays(),
    openControlCenter: () => {
      closeOverlays();
      controlCenter.classList.remove("hidden");
      controlCenter.setAttribute("aria-hidden", "false");
    },
    openAppleMenu: () => {
      closeOverlays();
      appleMenu.classList.remove("hidden");
    },
    openWifiMenu: () => {
      closeOverlays();
      wifiMenu?.classList.remove("hidden");
    },
    openSiri: () => openSiriOrb(),
    closeActive: () => {
      const active = $(".window.active");
      if (active?.dataset.windowId) wm.close(active.dataset.windowId);
    },
    minimizeActive: () => {
      const active = $(".window.active");
      if (active?.dataset.windowId) wm.minimize(active.dataset.windowId);
    },
    maximizeActive: () => {
      const active = $(".window.active");
      if (active?.dataset.windowId) wm.toggleMax(active.dataset.windowId);
    },
    newWindow: () => {
      const active = $(".window.active");
      if (active?.dataset.appId) openApp(active.dataset.appId, { forceNew: true });
    },
    focusNext: () => {
      const wins = [...$$(".window:not(.minimized)")];
      if (wins.length < 2) return;
      const i = wins.findIndex((w) => w.classList.contains("active"));
      const next = wins[(i + 1) % wins.length];
      if (next?.dataset.windowId) wm.focus(next.dataset.windowId);
    },
    closeAll: () => {
      [...wm.windows.keys()].forEach((id) => wm.close(id));
    },
    showDesktop: () => {
      [...wm.windows.keys()].forEach((id) => wm.minimize(id));
    },
    emptyTrash: () => {
      vfsEmptyTrash();
      dockCtl?.render?.();
      showToast("Trash emptied");
    },
    lock: () => {
      desktop.classList.add("hidden");
      desktop.inert = true;
      loginScreen.classList.remove("hidden");
      loginScreen.inert = false;
      loginScreen.setAttribute("aria-hidden", "false");
      $("#login-password")?.focus();
    },
    logout: () => location.reload(),
    restart: () => location.reload(),
    shutdown: () => location.reload(),
    reload: () => location.reload(),
    resetSettings: () => {
      setSettings({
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
      setGlass(10);
    },
  });

  setTimeout(() => {
    openApp("finder");
  }, 420);
  setTimeout(() => {
    const session = JSON.parse(localStorage.getItem("gg-session-apps") || "[]");
    session.filter((id) => id !== "finder").slice(0, 4).forEach((id) => {
      if (APPS[id] && mountMap[id]) openApp(id);
    });
  }, 900);
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/* Event wiring */
loginForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  enterDesktop();
});

$("#apple-menu-btn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  controlCenter.classList.add("hidden");
  wifiMenu?.classList.add("hidden");
  appleMenu.classList.toggle("hidden");
});

$("#wifi-btn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  appleMenu.classList.add("hidden");
  controlCenter.classList.add("hidden");
  wifiMenu?.classList.toggle("hidden");
});

function toggleControlCenter() {
  appleMenu.classList.add("hidden");
  wifiMenu?.classList.add("hidden");
  controlCenter.classList.toggle("hidden");
  controlCenter.setAttribute(
    "aria-hidden",
    controlCenter.classList.contains("hidden") ? "true" : "false"
  );
  requestAnimationFrame(() => wm.syncAdaptiveMatte?.());
}

$("#control-center-btn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleControlCenter();
});

$("#wifi-toggle")?.addEventListener("click", (e) => {
  e.stopPropagation();
  const t = e.currentTarget;
  const on = !t.classList.contains("on");
  t.classList.toggle("on", on);
  t.setAttribute("aria-pressed", on ? "true" : "false");
  setSettings({ wifi: on });
});

wifiMenu?.addEventListener("click", (e) => {
  const ssid = e.target.closest(".wifi-ssid");
  if (ssid && !wifiMenu.classList.contains("wifi-off")) {
    $$(".wifi-ssid", wifiMenu).forEach((b) => {
      b.classList.remove("active");
      const meta = b.querySelector(".wifi-ssid-meta");
      if (meta) meta.remove();
    });
    ssid.classList.add("active");
    if (!ssid.querySelector(".wifi-ssid-meta")) {
      const meta = document.createElement("span");
      meta.className = "wifi-ssid-meta";
      meta.textContent = "Connected";
      ssid.appendChild(meta);
    }
    showToast(`Connected to ${ssid.dataset.ssid}`);
    return;
  }
  if (e.target.closest("[data-wifi-action='settings']")) {
    wifiMenu.classList.add("hidden");
    openApp("settings");
  }
});

appleMenu?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  appleMenu.classList.add("hidden");
  if (action === "settings" || action === "about") openApp("settings");
  if (action === "appstore") openApp("appstore");
  if (action === "recents") {
    openApp("finder", { payload: { path: "/Users/golden-gate" } });
    showToast("Recent Items");
  }
  if (action === "force-quit") {
    showToast("Force Quit Applications");
  }
  if (action === "lock") {
    desktop.classList.add("hidden");
    desktop.inert = true;
    desktop.setAttribute("aria-hidden", "true");
    loginScreen.classList.remove("hidden");
    loginScreen.inert = false;
    loginScreen.setAttribute("aria-hidden", "false");
    $("#login-password")?.focus();
    showToast("Screen locked");
  }
  if (action === "sleep") {
    desktop.style.filter = "brightness(0.15)";
    showToast("Sleeping — click to wake");
    const wake = () => {
      desktop.style.filter = "";
      desktop.removeEventListener("click", wake);
    };
    setTimeout(() => desktop.addEventListener("click", wake), 100);
  }
  if (action === "restart" || action === "shutdown" || action === "logout") {
    location.reload();
  }
});

$("#spotlight-btn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  appleMenu.classList.add("hidden");
  controlCenter.classList.add("hidden");
  wifiMenu?.classList.add("hidden");
  openSpotlight();
});

$("#glass-intensity")?.addEventListener("input", (e) => setGlass(+e.target.value));
$("#brightness")?.addEventListener("input", (e) => {
  setSettings({ brightness: +e.target.value });
});
$("#volume")?.addEventListener("input", (e) => setSettings({ ccVolume: +e.target.value }));

function syncControlCenter(settings = getSettings()) {
  const hidden = new Set(Array.isArray(settings.ccHiddenWidgets) ? settings.ccHiddenWidgets : []);
  $$('[data-cc-widget]', controlCenter).forEach((widget) => {
    widget.classList.toggle("cc-hidden", hidden.has(widget.dataset.ccWidget));
  });
  const bright = $("#brightness");
  if (bright && settings.brightness != null && document.activeElement !== bright) bright.value = String(settings.brightness);
  const volume = $("#volume");
  if (volume && settings.ccVolume != null && document.activeElement !== volume) volume.value = String(settings.ccVolume);
  const glassInput = $("#glass-intensity");
  if (glassInput && settings.glass != null && document.activeElement !== glassInput) glassInput.value = String(settings.glass);

  const states = {
    wifi: settings.wifi !== false,
    bt: settings.bluetooth !== false,
    airdrop: settings.airdrop !== false,
    focus: settings.dnd === true,
  };
  Object.entries(states).forEach(([name, on]) => {
    $$(`[data-toggle="${name}"]`, controlCenter).forEach((button) => {
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
  });
  const stateText = {
    wifi: states.wifi ? "GoldenGate-5G" : "Off",
    bt: states.bt ? "On" : "Off",
    airdrop: states.airdrop ? "Contacts Only" : "Off",
    focus: states.focus ? "On" : "Off",
  };
  Object.entries(stateText).forEach(([name, value]) => {
    $$(`[data-cc-state="${name}"]`, controlCenter).forEach((label) => { label.textContent = value; });
  });
  const stageOn = settings.stageManager === true;
  const stage = $('[data-toggle="stage"]', controlCenter);
  if (stage) {
    stage.classList.toggle("on", stageOn);
    stage.setAttribute("aria-pressed", stageOn ? "true" : "false");
    stage.setAttribute("aria-label", `Stage Manager ${stageOn ? "On" : "Off"}`);
  }
  $('[data-cc-state="stage"]', controlCenter)?.replaceChildren(stageOn ? "On" : "Off");
  $('[data-cc-action="dark"]', controlCenter)?.classList.toggle("active", settings.theme === "dark");
  $('[data-cc-action="record"]', controlCenter)?.classList.toggle("active", settings.screenRecording === true);

  // Sliders paint their own filled portion so the track reads like macOS.
  $$('input[type="range"]', controlCenter).forEach(paintRangeFill);
}

/** Colour the travelled part of a Control Centre slider. */
function paintRangeFill(input) {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const pct = ((Number(input.value) - min) / Math.max(1e-5, max - min)) * 100;
  input.style.setProperty("--cc-fill-pct", `${pct.toFixed(1)}%`);
}

controlCenter?.addEventListener("input", (event) => {
  if (event.target.matches('input[type="range"]')) paintRangeFill(event.target);
});

controlCenter?.addEventListener("click", (event) => {
  const edit = event.target.closest("[data-cc-edit]");
  if (edit) {
    controlCenter.classList.toggle("cc-editing");
    edit.textContent = controlCenter.classList.contains("cc-editing") ? "Done" : "Edit Controls";
    return;
  }
  const widget = event.target.closest("[data-cc-widget]");
  if (widget && controlCenter.classList.contains("cc-editing")) {
    const hidden = new Set(Array.isArray(getSettings().ccHiddenWidgets) ? getSettings().ccHiddenWidgets : []);
    const id = widget.dataset.ccWidget;
    if (hidden.has(id)) hidden.delete(id); else hidden.add(id);
    setSettings({ ccHiddenWidgets: [...hidden] });
    return;
  }
  const toggle = event.target.closest("[data-toggle]");
  if (toggle) {
    const isSwitch = toggle.matches(".gg-toggle,.gg-switch,.gg-ss-toggle,.toggle");
    const on = isSwitch
      ? toggle.getAttribute("aria-pressed") !== "true"
      : !toggle.classList.contains("active");
    const setting = { wifi: "wifi", bt: "bluetooth", focus: "dnd", airdrop: "airdrop", stage: "stageManager" }[toggle.dataset.toggle];
    if (setting) setSettings({ [setting]: on });
    return;
  }
  const open = event.target.closest("[data-cc-open]");
  if (open) { closeOverlays(); openApp(open.dataset.ccOpen); return; }
  const media = event.target.closest("[data-cc-media]");
  if (media) {
    window.dispatchEvent(new CustomEvent("gg:media-transport", { detail: { action: media.dataset.ccMedia } }));
    return;
  }
  const action = event.target.closest("[data-cc-action]");
  if (action?.dataset.ccAction === "output") { showToast("Sound output — MacBook Pro Speakers"); return; }
  if (action?.dataset.ccAction === "dark") {
    const next = getSettings().theme === "dark" ? "light" : "dark";
    setSettings({ theme: next });
  } else if (action?.dataset.ccAction === "record") {
    const recording = getSettings().screenRecording !== true;
    setSettings({ screenRecording: recording });
    showToast(recording ? "Screen Recording started" : "Screen Recording stopped");
  } else if (action) {
    showToast(action.dataset.ccAction === "screen" ? "Screen Mirroring" : "Control Center");
  }
});

controlCenter?.addEventListener("pointerleave", () => {
  if (!getSettings().ccAutohide || controlCenter.classList.contains("hidden")) return;
  window.setTimeout(() => {
    if (getSettings().ccAutohide && !controlCenter.matches(":hover")) {
      controlCenter.classList.add("hidden");
      controlCenter.setAttribute("aria-hidden", "true");
    }
  }, 650);
});

syncControlCenter();

hydrateSymbols(document);
initSwitches();

$$(".desk-icon").forEach((icon) => {
  const openDesktopItem = () => {
    if (icon.dataset.justDragged === "true") return;
    const appId = icon.dataset.app;
    const path = icon.dataset.path;
    if (appId === "textedit") {
      openApp("textedit", {
        payload: {
          path: path || "/Users/golden-gate/Desktop/Welcome.txt",
          title: "Welcome.txt",
          content:
            "<h1>Welcome to Golden Gate</h1><p>Double-click desktop icons, open apps from the Dock, and dial Liquid Glass in Control Center.</p>",
        },
      });
      return;
    }
    openApp(appId, path ? { payload: { path } } : {});
  };
  icon.addEventListener("dblclick", openDesktopItem);
  icon.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDesktopItem();
    }
  });
  icon.addEventListener("click", () => {
    $$(".desk-icon").forEach((x) => x.classList.remove("selected"));
    icon.classList.add("selected");
  });
});

/*
 * Free-positioned desktop icons.
 *
 * Must run after the desktop is on screen: while #desktop is display:none
 * every rect measures zero and the whole grid collapses into the top-left.
 */
const ICON_POSITIONS_KEY = "gg-desktop-icon-positions-v1";
const ICON_MARGIN = 8;
const ICON_BOTTOM_INSET = 82;

function enableDesktopIconDragging() {
  const layer = $("#desktop-icons");
  const surface = $("#desktop-surface");
  if (!layer || !surface || layer.dataset.freeLayout === "1") return;
  if (!surface.clientWidth || !surface.clientHeight) return;

  const icons = $$(".desk-icon", layer);
  if (!icons.length) return;

  // Capture where the flow layout put them before switching to absolute.
  const surfaceRect = surface.getBoundingClientRect();
  const defaults = new Map(icons.map((icon) => {
    const rect = icon.getBoundingClientRect();
    return [icon, { x: rect.left - surfaceRect.left, y: rect.top - surfaceRect.top }];
  }));

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(ICON_POSITIONS_KEY) || "{}"); } catch { saved = {}; }

  layer.classList.add("free-layout");
  layer.dataset.freeLayout = "1";

  const keyOf = (icon, index) => icon.dataset.path || icon.title || String(index);
  const clampX = (icon, x) => Math.max(ICON_MARGIN, Math.min(surface.clientWidth - icon.offsetWidth - ICON_MARGIN, x));
  const clampY = (icon, y) => Math.max(ICON_MARGIN, Math.min(surface.clientHeight - icon.offsetHeight - ICON_BOTTOM_INSET, y));

  const place = (icon, x, y) => {
    icon.style.left = `${clampX(icon, x)}px`;
    icon.style.top = `${clampY(icon, y)}px`;
  };

  const persist = () => {
    const positions = {};
    icons.forEach((icon, index) => {
      positions[keyOf(icon, index)] = { x: parseFloat(icon.style.left) || 0, y: parseFloat(icon.style.top) || 0 };
    });
    localStorage.setItem(ICON_POSITIONS_KEY, JSON.stringify(positions));
  };

  icons.forEach((icon, index) => {
    const fallback = defaults.get(icon) || { x: surface.clientWidth - 110, y: 70 + index * 104 };
    const pos = saved[keyOf(icon, index)] || fallback;
    place(icon, pos.x, pos.y);

    icon.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      const pointerId = event.pointerId;
      const startX = event.clientX;
      const startY = event.clientY;
      const originX = parseFloat(icon.style.left) || 0;
      const originY = parseFloat(icon.style.top) || 0;
      let moved = false;

      const onMove = (moveEvent) => {
        if (moveEvent.pointerId !== pointerId) return;
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (!moved) {
          if (Math.hypot(dx, dy) < 4) return;
          moved = true;
          icon.classList.add("dragging", "selected");
          // Capture only once the gesture is really a drag, so a plain click
          // still reaches the button.
          try { icon.setPointerCapture(pointerId); } catch { /* capture is optional */ }
        }
        moveEvent.preventDefault();
        place(icon, originX + dx, originY + dy);
      };

      const onEnd = (endEvent) => {
        if (endEvent.pointerId !== pointerId) return;
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onEnd, true);
        window.removeEventListener("pointercancel", onEnd, true);
        icon.classList.remove("dragging");
        if (!moved) return;
        // Suppress the click that follows the release.
        icon.dataset.justDragged = "true";
        window.setTimeout(() => { delete icon.dataset.justDragged; }, 350);
        persist();
      };

      window.addEventListener("pointermove", onMove, { capture: true, passive: false });
      window.addEventListener("pointerup", onEnd, true);
      window.addEventListener("pointercancel", onEnd, true);
    });
  });

  window.addEventListener("resize", () => {
    icons.forEach((icon) => place(icon, parseFloat(icon.style.left) || 0, parseFloat(icon.style.top) || 0));
  });
}

spotlightInput?.addEventListener("input", () => renderSpotlight(spotlightInput.value));
spotlightInput?.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (spotlight.classList.contains("folder-open")) {
      closeSpotlightFolder();
      e.stopPropagation();
      return;
    }
  }
  if (e.key === "Enter") {
    if (spotlight.classList.contains("folder-open")) return;
    const active = $(".spot-row.active", spotlightResults) || $(".spot-row", spotlightResults);
    active?.click();
  }
});

$("#spotlight-folder-back")?.addEventListener("click", () => closeSpotlightFolder());

$$("[data-spot-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const act = btn.dataset.spotAction;
    if (act === "appstore") {
      closeOverlays();
      openApp("appstore");
      return;
    }
    if (act === "folder") {
      openSpotlightFolder("Applications");
      return;
    }
    if (act === "shortcuts") {
      openSpotlightFolder("Shortcuts", [
        { id: "settings", title: "System Settings", icon: APPS.settings.icon },
        { id: "terminal", title: "Terminal", icon: APPS.terminal.icon },
        { id: "activity", title: "Activity Monitor", icon: APPS.activity.icon },
        { id: "calculator", title: "Calculator", icon: APPS.calculator.icon },
        { id: "siri", title: "Siri", icon: APPS.siri.icon },
      ]);
      return;
    }
    if (act === "files") {
      openSpotlightFolder("Documents", [
        { id: "textedit", title: "TextEdit", icon: APPS.textedit.icon },
        { id: "preview", title: "Preview", icon: APPS.preview.icon },
        { id: "pages", title: "Pages", icon: APPS.pages.icon },
        { id: "numbers", title: "Numbers", icon: APPS.numbers.icon },
        { id: "keynote", title: "Keynote", icon: APPS.keynote.icon },
        { id: "notes", title: "Notes", icon: APPS.notes.icon },
      ]);
    }
  });
});

function setupDockAutoHide() {
  const wrap = $("#dock-wrap");
  if (!wrap) return;
  let hot = $("#dock-hotzone");
  if (!hot) {
    hot = document.createElement("div");
    hot.id = "dock-hotzone";
    hot.className = "dock-hotzone";
    hot.setAttribute("aria-hidden", "true");
    desktop.appendChild(hot);
  }
  let hideTimer = null;
  const reveal = () => {
    clearTimeout(hideTimer);
    wrap.classList.add("revealed");
  };
  const scheduleHide = () => {
    clearTimeout(hideTimer);
    if (!getSettings().dockAutohide) {
      wrap.classList.add("revealed");
      wrap.classList.remove("autohide-enabled");
      return;
    }
    wrap.classList.add("autohide-enabled");
    hideTimer = setTimeout(() => {
      if (!getSettings().dockAutohide) return;
      if (!wrap.matches(":hover") && !wrap.matches(":focus-within")) {
        wrap.classList.remove("revealed");
      }
    }, 700);
  };
  hot.addEventListener("pointerenter", () => {
    if (getSettings().dockAutohide) reveal();
  });
  wrap.addEventListener("pointerenter", reveal);
  wrap.addEventListener("pointerleave", scheduleHide);
  // Initial state from settings
  applySettings(getSettings());
  if (!getSettings().dockAutohide) {
    wrap.classList.add("revealed");
    wrap.classList.remove("autohide-enabled");
  } else {
    reveal();
    setTimeout(scheduleHide, 2400);
  }
}

$("#ask-siri-btn")?.addEventListener("click", () => {
  openSiriOrb();
});

$("#siri-send")?.addEventListener("click", () => {
  const q = $("#siri-input").value.trim();
  if (!q) return;
  const reply = $("#siri-reply");
  reply.textContent = siriAnswer(q);
  reply.classList.remove("hidden");
});

$("#siri-input")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("#siri-send").click();
  if (e.key === "Escape") closeOverlays();
});

document.addEventListener("click", (e) => {
  // Delegated fallback keeps the shell actionable if a toolbar element is
  // re-mounted by an app or receives a click through a nested icon.
  if (e.target.closest("#control-center-btn")) {
    toggleControlCenter();
    return;
  }
  if (!e.target.closest("#apple-menu") && !e.target.closest("#apple-menu-btn")) {
    appleMenu.classList.add("hidden");
  }
  if (!e.target.closest("#wifi-menu") && !e.target.closest("#wifi-btn")) {
    wifiMenu?.classList.add("hidden");
  }
  if (!e.target.closest("#control-center") && !e.target.closest("#control-center-btn")) {
    controlCenter.classList.add("hidden");
  }
  if (e.target === spotlight) closeOverlays();
  if (e.target === siriOrb) closeOverlays();
});

initShortcuts();
initNotifications();
bindAppMenus({
  menuItemsEl: menuItems,
  getContext: () => {
    const active = $(".window.active");
    return {
      appId: active?.dataset.appId || "finder",
      activeWindowId: active?.dataset.windowId || null,
      openApp,
      wm,
      quitApp,
    };
  },
});
registerShortcut("mod+ ", () => {
  if (desktop.classList.contains("hidden")) return false;
  if (!spotlight.classList.contains("hidden")) closeOverlays();
  else openSpotlight();
});
registerShortcut("mod+shift+s", () => openSiriOrb());
registerShortcut("mod+q", () => {
  const active = $(".window.active");
  if (active?.dataset.windowId) wm.close(active.dataset.windowId);
});
registerShortcut("mod+n", () => {
  const active = $(".window.active");
  if (active?.dataset.appId) openApp(active.dataset.appId, { forceNew: true });
});
registerShortcut("mod+w", () => {
  const active = $(".window.active");
  if (active?.dataset.windowId) wm.close(active.dataset.windowId);
});
registerShortcut("mod+,", () => openApp("settings"));
registerShortcut("Escape", () => {
  closeOverlays();
  return false;
}, { allowInInputs: true });

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeOverlays();
});

menubarClock?.addEventListener("click", openSpotlight);

setInterval(tickClocks, 1000);
tickClocks();
applySettings(getSettings());
const previewParams = new URLSearchParams(window.location.search);
if (previewParams.has("preview")) {
  bootScreen.classList.add("hidden");
  loginScreen.classList.add("hidden");
  enterDesktop();
  const previewApp = previewParams.get("app");
  if (previewApp && APPS[previewApp] && mountMap[previewApp]) {
    // Finder auto-opens on a timer; raise the requested app after it so the
    // preview actually shows what was asked for.
    setTimeout(() => openApp(previewApp), 600);
  }
  const previewPanel = previewParams.get("panel");
  if (previewPanel) {
    setTimeout(() => {
      if (previewPanel === "cc") toggleControlCenter();
      if (previewPanel === "spotlight") openSpotlight();
      if (previewPanel === "siri") openSiriOrb();
      if (previewPanel === "apple") appleMenu.classList.remove("hidden");
      if (previewPanel === "wifi") wifiMenu?.classList.remove("hidden");
    }, 800);
  }
} else {
  runBoot();
}
