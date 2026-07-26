import { loadJSON, saveJSON } from "./apps/shared.js";

let zCounter = 40;
const RESTORE_KEY = "gg-window-restore-v1";

export class WindowManager {
  constructor({ root, onFocus, onClose, onMinimize }) {
    this.root = root;
    this.onFocus = onFocus;
    this.onClose = onClose;
    this.onMinimize = onMinimize;
    /** @type {Map<string, { el: HTMLElement, appId: string, minimized: boolean, bounds?: object }>} */
    this.windows = new Map();
    this.snapGuide = null;
    this.matteFrame = 0;
    this.#ensureSnapGuide();
    this.#bindMatte();
  }

  /* Coalesce matte recalculation to one pass per frame. */
  scheduleMatte() {
    if (this.matteFrame) return;
    this.matteFrame = requestAnimationFrame(() => {
      this.matteFrame = 0;
      this.syncAdaptiveMatte();
    });
  }

  #bindMatte() {
    const cutout = (event) => {
      const el = event.target?.closest?.(".window");
      if (el) requestAnimationFrame(() => this.syncMatteCutouts(el));
    };
    document.addEventListener("pointerdown", cutout, true);
    document.addEventListener("pointerup", cutout, true);
    document.addEventListener("pointercancel", cutout, true);
    document.addEventListener("click", cutout, true);
    window.addEventListener("resize", () => {
      this.scheduleMatte();
      this.windows.forEach((w) => this.syncMatteCutouts(w.el));
    });
  }

  #ensureSnapGuide() {
    this.snapGuide = document.createElement("div");
    this.snapGuide.className = "gg-snap-guide";
    document.body.appendChild(this.snapGuide);
  }

  open(app, contentBuilder, { forceNew = false, payload = null } = {}) {
    if (!forceNew) {
      const existing = [...this.windows.entries()].find(([, w]) => w.appId === app.id && !w.minimized);
      if (existing) {
        this.focus(existing[0]);
        if (payload) existing[1].el.dispatchEvent(new CustomEvent("gg:payload", { detail: payload }));
        return existing[0];
      }
      const minimized = [...this.windows.entries()].find(([, w]) => w.appId === app.id && w.minimized);
      if (minimized) {
        this.restore(minimized[0]);
        if (payload) minimized[1].el.dispatchEvent(new CustomEvent("gg:payload", { detail: payload }));
        return minimized[0];
      }
    }

    const id = `${app.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const el = document.createElement("div");
    el.className = "window active";
    el.dataset.windowId = id;
    el.dataset.appId = app.id;
    // Scenic / flat-opaque apps: titlebar glass only (no full-window lens)
    // Activity Monitor = NO liquid glass (fully opaque white UI)
    const opaqueBody = new Set([
      "cad",
      "preview",
      "maps",
      "launchpad",
      "activity",
    ]);
    if (opaqueBody.has(app.id)) el.dataset.opaqueBody = "1";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", app.title);

    const saved = this.#savedBounds(app.id);
    const w = saved?.w || app.width || 700;
    const h = saved?.h || app.height || 480;
    const surface = this.root.parentElement || this.root;
    const maxL = Math.max(40, surface.clientWidth - w - 40);
    const maxT = Math.max(40, surface.clientHeight - h - 100);
    const left = saved?.x ?? 60 + Math.random() * Math.min(180, maxL);
    const top = saved?.y ?? 36 + Math.random() * Math.min(100, maxT);

    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.style.zIndex = String(++zCounter);

    el.innerHTML = `
      <div class="window-toolbar" data-drag>
        <div class="traffic-lights">
          <button class="traffic close" data-action="close" aria-label="Close" title="Close"></button>
          <button class="traffic min" data-action="min" aria-label="Minimize" title="Minimize"></button>
          <button class="traffic max" data-action="max" aria-label="Zoom" title="Zoom"></button>
        </div>
        <div class="window-title">${app.title}</div>
        <div class="toolbar-slot" data-toolbar-slot></div>
      </div>
      <div class="window-body" data-body></div>
      <div class="resize-handle" data-resize></div>
    `;

    this.root.appendChild(el);
    const body = el.querySelector("[data-body]");
    const api = {
      id,
      appId: app.id,
      setTitle: (t) => {
        el.querySelector(".window-title").textContent = t;
      },
      toolbarSlot: el.querySelector("[data-toolbar-slot]"),
      focus: () => this.focus(id),
      close: () => this.close(id),
      payload,
    };
    contentBuilder(body, api);
    if (payload) queueMicrotask(() => el.dispatchEvent(new CustomEvent("gg:payload", { detail: payload })));

    this.windows.set(id, { el, appId: app.id, minimized: false });
    this.#bindWindow(id, el);
    this.focus(id);
    this.persistSession();
    this.scheduleMatte();
    return id;
  }

  #savedBounds(appId) {
    const all = loadJSON(RESTORE_KEY, {});
    return all[appId] || null;
  }

  #rememberBounds(appId, el) {
    if (el.classList.contains("maximized")) return;
    const all = loadJSON(RESTORE_KEY, {});
    all[appId] = {
      x: parseFloat(el.style.left) || el.offsetLeft,
      y: parseFloat(el.style.top) || el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
    };
    saveJSON(RESTORE_KEY, all);
  }

  persistSession() {
    const session = [...this.windows.values()]
      .filter((w) => !w.minimized)
      .map((w) => w.appId);
    saveJSON("gg-session-apps", [...new Set(session)]);
  }

  restoreSession(openAppFn) {
    const apps = loadJSON("gg-session-apps", []);
    apps.forEach((id) => openAppFn?.(id));
  }

  #bindWindow(id, el) {
    el.addEventListener("mousedown", () => this.focus(id));

    el.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const action = btn.getAttribute("data-action");
        if (action === "close") this.close(id);
        if (action === "min") this.minimize(id);
        if (action === "max") this.toggleMax(id);
      });
    });

    const dragHandles = [...el.querySelectorAll("[data-drag]")];
    void dragHandles;

    // Delegation so Maps grab rim (and other late [data-drag]) work
    el.addEventListener("pointerdown", (e) => {
      const handle = e.target.closest("[data-drag]");
      if (!handle || !el.contains(handle)) return;
      if (
        e.target.closest(".traffic") ||
        e.target.closest("input") ||
        e.target.closest("textarea") ||
        e.target.closest("select") ||
        e.target.closest("button") ||
        e.target.closest("a") ||
        e.target.closest("label") ||
        e.target.closest(".gg-seg") ||
        e.target.closest("[data-path]") ||
        e.target.closest(".gg-finder-icon") ||
        e.target.closest(".gg-list-item") ||
        e.target.closest("[data-pin]") ||
        e.target.closest("[data-fav]") ||
        e.target.closest("[data-loc]") ||
        e.target.closest("[data-view]") ||
        e.target.closest("[data-sidebar]") ||
        e.target.closest(".gg-finder-content") ||
        e.target.closest(".gg-finder-tabs")
      ) {
        return;
      }
      if (el.classList.contains("maximized")) return;

      let dragging = false;
      const ox = e.clientX - el.offsetLeft;
      const oy = e.clientY - el.offsetTop;
      const startX = e.clientX;
      const startY = e.clientY;
      const pointerId = e.pointerId;

      const onMove = (ev) => {
        if (ev.pointerId !== pointerId) return;
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging) {
          if (dist < 4) return;
          dragging = true;
          try {
            handle.setPointerCapture(pointerId);
          } catch {
            /* ignore */
          }
          this.focus(id);
        }
        let left = ev.clientX - ox;
        let top = ev.clientY - oy;
        const snap = this.#snapWhileDrag(el, left, top, ev.clientX, ev.clientY);
        left = snap.left;
        top = snap.top;
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
        this.scheduleMatte();
      };

      const onUp = (ev) => {
        if (ev.pointerId !== pointerId) return;
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onUp, true);
        window.removeEventListener("pointercancel", onUp, true);
        if (!dragging) return;
        this.snapGuide.classList.remove("show");
        this.#applyEdgeSnap(el, ev.clientX, ev.clientY);
        this.#rememberBounds(el.dataset.appId, el);
        this.persistSession();
        try {
          handle.releasePointerCapture(pointerId);
        } catch {
          /* ignore */
        }
      };

      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onUp, true);
      window.addEventListener("pointercancel", onUp, true);
    });

    const handle = el.querySelector("[data-resize]");
    let resizing = false;
    let sx = 0;
    let sy = 0;
    let sw = 0;
    let sh = 0;

    handle.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (el.classList.contains("maximized")) return;
      resizing = true;
      sx = e.clientX;
      sy = e.clientY;
      sw = el.offsetWidth;
      sh = el.offsetHeight;
      handle.setPointerCapture(e.pointerId);
      this.focus(id);
    });

    handle.addEventListener("pointermove", (e) => {
      if (!resizing) return;
      el.style.width = `${Math.max(320, sw + (e.clientX - sx))}px`;
      el.style.height = `${Math.max(220, sh + (e.clientY - sy))}px`;
      this.scheduleMatte();
    });

    handle.addEventListener("pointerup", () => {
      resizing = false;
      this.#rememberBounds(el.dataset.appId, el);
    });
  }

  #snapWhileDrag(el, left, top, cx, cy) {
    const edge = 18;
    const menubar = 28;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let show = false;
    const g = this.snapGuide;
    if (cx <= edge) {
      Object.assign(g.style, { left: "8px", top: `${menubar + 8}px`, width: `${vw / 2 - 12}px`, height: `${vh - menubar - 88}px` });
      show = true;
    } else if (cx >= vw - edge) {
      Object.assign(g.style, { left: `${vw / 2 + 4}px`, top: `${menubar + 8}px`, width: `${vw / 2 - 12}px`, height: `${vh - menubar - 88}px` });
      show = true;
    } else if (cy <= menubar + edge) {
      Object.assign(g.style, { left: "8px", top: `${menubar + 8}px`, width: `${vw - 16}px`, height: `${vh - menubar - 88}px` });
      show = true;
    }
    g.classList.toggle("show", show);
    return { left, top };
  }

  #applyEdgeSnap(el, cx, cy) {
    const edge = 18;
    const menubar = 28;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dock = 80;
    if (cx <= edge) {
      el.style.left = "8px";
      el.style.top = `${menubar + 8}px`;
      el.style.width = `${vw / 2 - 12}px`;
      el.style.height = `${vh - menubar - dock}px`;
      el.classList.remove("maximized");
    } else if (cx >= vw - edge) {
      el.style.left = `${vw / 2 + 4}px`;
      el.style.top = `${menubar + 8}px`;
      el.style.width = `${vw / 2 - 12}px`;
      el.style.height = `${vh - menubar - dock}px`;
      el.classList.remove("maximized");
    } else if (cy <= menubar + edge) {
      el.classList.add("maximized");
    }
  }

  focus(id) {
    const win = this.windows.get(id);
    if (!win) return;
    this.windows.forEach((w, wid) => {
      w.el.classList.toggle("active", wid === id);
    });
    win.el.style.zIndex = String(++zCounter);
    if (win.minimized) this.restore(id);
    this.onFocus?.(win.appId, id);
    this.scheduleMatte();
  }

  close(id) {
    const win = this.windows.get(id);
    if (!win) return;
    this.#rememberBounds(win.appId, win.el);
    win.el.style.transition = "opacity 0.18s, transform 0.18s";
    win.el.style.opacity = "0";
    win.el.style.transform = "scale(0.96)";
    setTimeout(() => {
      win.el.remove();
      this.windows.delete(id);
      this.onClose?.(win.appId, id);
      this.persistSession();
      this.scheduleMatte();
      const top = [...this.windows.values()].filter((w) => !w.minimized).sort((a, b) => +b.el.style.zIndex - +a.el.style.zIndex)[0];
      if (top) {
        const tid = [...this.windows.entries()].find(([, w]) => w === top)?.[0];
        if (tid) this.focus(tid);
      } else {
        this.onFocus?.("finder", null);
      }
    }, 180);
  }

  closeApp(appId) {
    [...this.windows.entries()].filter(([, w]) => w.appId === appId).forEach(([id]) => this.close(id));
  }

  minimize(id) {
    const win = this.windows.get(id);
    if (!win) return;
    win.minimized = true;
    win.el.classList.remove("active");
    win.el.classList.add("minimized");
    this.onMinimize?.(win.appId, id);
    this.persistSession();
    this.scheduleMatte();
  }

  restore(id) {
    const win = this.windows.get(id);
    if (!win) return;
    win.minimized = false;
    win.el.classList.remove("minimized");
    this.focus(id);
  }

  toggleMax(id) {
    const win = this.windows.get(id);
    if (!win) return;
    win.el.classList.toggle("maximized");
    this.scheduleMatte();
    requestAnimationFrame(() => this.syncMatteCutouts(win.el));
  }

  isOpen(appId) {
    return [...this.windows.values()].some((w) => w.appId === appId && !w.minimized);
  }

  hasInstance(appId) {
    return [...this.windows.values()].some((w) => w.appId === appId);
  }

  focusApp(appId) {
    const entry = [...this.windows.entries()].find(([, w]) => w.appId === appId);
    if (entry) this.focus(entry[0]);
  }

  instances(appId) {
    return [...this.windows.entries()].filter(([, w]) => w.appId === appId);
  }

  /*
   * Adaptive matte.
   *
   * Clear glass over clear glass is only pleasant while there is nothing but
   * wallpaper underneath. The moment a widget or another window sits behind a
   * pane, its text collides with the text on top. Each window therefore frosts
   * itself in proportion to how much readable content it actually covers:
   * alone on the desktop it stays at the default tint, buried under a stack it
   * climbs to the maximum.
   */
  syncAdaptiveMatte() {
    const live = [...this.windows.values()].filter(
      (w) => !w.minimized && w.el.isConnected && !w.el.classList.contains("hidden")
    );
    if (!live.length) return;

    const measured = live
      .map((w) => ({ el: w.el, rect: w.el.getBoundingClientRect(), z: Number(w.el.style.zIndex) || 0 }))
      .filter((w) => w.rect.width > 8 && w.rect.height > 8);

    // Desktop widgets and icons are always behind every window, and they are
    // the worst offenders for text-on-text.
    const surfaces = [...document.querySelectorAll(".gg-widget, .desktop-widget, .desk-icon")]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 8 && r.height > 8);

    const overlapRatio = (a, b) => {
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w <= 0 || h <= 0) return 0;
      return (w * h) / Math.max(1, a.width * a.height);
    };

    const root = getComputedStyle(document.documentElement);
    const min = parseFloat(root.getPropertyValue("--gg-matte-default")) || 0.3;
    const max = parseFloat(root.getPropertyValue("--gg-matte-max")) || 0.4;

    measured.forEach((win) => {
      let behind = 0;
      measured.forEach((other) => {
        if (other === win || other.z >= win.z) return;
        if (overlapRatio(win.rect, other.rect) > 0.06) behind += 1;
      });
      surfaces.forEach((r) => {
        if (overlapRatio(win.rect, r) > 0.03) behind += 1;
      });
      const crowding = Math.min(1, behind / 3);
      win.el.style.setProperty("--gg-matte-alpha", (min + (max - min) * crowding).toFixed(4));
    });
  }

  /*
   * A clicked control cuts a real hole in its window's matte so the raw lens
   * shows through completely clear. The path is the whole window with each
   * live control subtracted under the even-odd rule.
   */
  syncMatteCutouts(win) {
    const el = win instanceof HTMLElement ? win : win?.el;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) {
      el.style.removeProperty("--gg-matte-clip");
      return;
    }
    const holes = [...el.querySelectorAll(".window-toolbar button, .window-toolbar .gg-tool-btn, .window-toolbar .gg-icon-btn")]
      .filter((btn) => btn.matches(":active, .active, .on, [aria-pressed='true']") && !btn.closest(".traffic-lights"));

    if (!holes.length) {
      el.style.removeProperty("--gg-matte-clip");
      return;
    }

    const rounded = (x, y, w, h, r) => {
      const rad = Math.max(0, Math.min(r, w / 2, h / 2));
      return (
        `M${(x + rad).toFixed(2)},${y.toFixed(2)} ` +
        `H${(x + w - rad).toFixed(2)} A${rad},${rad} 0 0 1 ${(x + w).toFixed(2)},${(y + rad).toFixed(2)} ` +
        `V${(y + h - rad).toFixed(2)} A${rad},${rad} 0 0 1 ${(x + w - rad).toFixed(2)},${(y + h).toFixed(2)} ` +
        `H${(x + rad).toFixed(2)} A${rad},${rad} 0 0 1 ${x.toFixed(2)},${(y + h - rad).toFixed(2)} ` +
        `V${(y + rad).toFixed(2)} A${rad},${rad} 0 0 1 ${(x + rad).toFixed(2)},${y.toFixed(2)} Z`
      );
    };

    let path = `M0,0 H${rect.width.toFixed(2)} V${rect.height.toFixed(2)} H0 Z`;
    holes.forEach((btn) => {
      const b = btn.getBoundingClientRect();
      if (b.width < 6 || b.height < 6) return;
      const radius = parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 7;
      path += " " + rounded(b.left - rect.left, b.top - rect.top, b.width, b.height, radius);
    });
    el.style.setProperty("--gg-matte-clip", `path(evenodd, "${path}")`);
  }
}
