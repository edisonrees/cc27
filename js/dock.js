import { APPS, DOCK_ORDER } from "./apps-meta.js";
import { loadJSON, saveJSON } from "./apps/shared.js";
import { showContextMenu } from "./shell/context-menu.js";
import { getSettings } from "./shell/settings.js";
import { getRecents, listTrash } from "./vfs.js";

const DOCK_KEY = "gg-dock-order-v1";
const DOWNLOADS_PATH = "/Users/golden-gate/Downloads";

/** @type {Record<string, number>} */
const dockBadges = {
  messages: 2,
  mail: 4,
  reminders: 3,
  appstore: 4,
};

/** Set a red pill badge on a dock icon (0 / falsy clears). */
export function setDockBadge(appId, n) {
  const count = Number(n) || 0;
  if (count <= 0) delete dockBadges[appId];
  else dockBadges[appId] = Math.min(99, Math.floor(count));
  window.dispatchEvent(new CustomEvent("gg:dock-badge", { detail: { appId, n: dockBadges[appId] || 0 } }));
}

export function getDockBadge(appId) {
  return dockBadges[appId] || 0;
}

export function getDockOrder() {
  const saved = loadJSON(DOCK_KEY, null);
  if (!Array.isArray(saved) || !saved.includes("finder") || !saved.includes("trash")) {
    return [...DOCK_ORDER];
  }
  // Enforce Finder left, Trash right
  const mid = saved.filter((id) => id !== "finder" && id !== "trash" && id !== "|");
  return ["finder", ...mid, "|", "trash"];
}

export function setDockOrder(order) {
  const mid = order.filter((id) => id !== "finder" && id !== "trash" && id !== "|");
  const next = ["finder", ...mid, "|", "trash"];
  saveJSON(DOCK_KEY, next);
  return next;
}

function badgeHtml(appId) {
  const n = dockBadges[appId];
  if (!n) return "";
  return `<span class="dock-badge" aria-label="${n} notifications">${n > 99 ? "99+" : n}</span>`;
}

export function buildDock(dockEl, { openApp, wm, quitApp, isRunning }) {
  let order = getDockOrder();
  let dragFrom = null;

  function render() {
    const settings = getSettings();
    const magOn = settings.dockMagnification !== false && Number(settings.dockMagLevel ?? 6) > 0;
    order = getDockOrder();
    dockEl.innerHTML = "";
    dockEl.classList.toggle("magnify-on", magOn);
    dockEl.classList.toggle("gg-dock-magnify-on", magOn);
    dockEl.classList.toggle("gg-dock-magnify-off", !magOn);

    order.forEach((id) => {
      if (id === "|") {
        const sep = document.createElement("div");
        sep.className = "dock-sep";
        dockEl.appendChild(sep);

        // Recent / Downloads stack — after separator, before Trash
        if (settings.showRecentInDock !== false) {
          const dl = document.createElement("button");
          dl.className = "dock-item dock-downloads dock-recent";
          dl.dataset.app = "downloads";
          dl.setAttribute("aria-label", "Downloads");
          dl.innerHTML = `
            <span class="tooltip">Downloads</span>
            <img src="assets/icons/downloads.svg" alt="" draggable="false" />
            <span class="dot" aria-hidden="true"></span>`;
          dl.addEventListener("click", () =>
            openApp("finder", { payload: { path: DOWNLOADS_PATH } })
          );
          dl.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            showContextMenu(e.clientX, e.clientY, [
              {
                id: "open-dl",
                label: "Open Downloads",
                action: () => openApp("finder", { payload: { path: DOWNLOADS_PATH } }),
              },
            ]);
          });
          dockEl.appendChild(dl);
        }
        return;
      }
      const meta = id === "trash" ? APPS.trash : APPS[id];
      if (!meta) return;
      const btn = document.createElement("button");
      btn.className = "dock-item";
      btn.dataset.app = id;
      btn.draggable = id !== "finder" && id !== "trash";
      btn.setAttribute("aria-label", meta.title);
      const trashIcon =
        id === "trash"
          ? listTrash().length > 0
            ? "assets/icons/trash-full.png"
            : "assets/icons/trash-empty.png"
          : meta.icon;
      btn.innerHTML = `
        <span class="tooltip">${meta.title}</span>
        <img src="${trashIcon}" alt="" draggable="false" />
        ${badgeHtml(id)}
        <span class="dot" aria-hidden="true"></span>`;
      if (isRunning?.(id) || wm?.hasInstance?.(id)) btn.classList.add("open");

      btn.addEventListener("click", () => openApp(id));
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        const recents = getRecents().slice(0, 5);
        const items = [
          { id: "new", label: "New Window", shortcut: "⌘N", action: () => openApp(id, { forceNew: true }) },
          { id: "open", label: "Open", action: () => openApp(id) },
          "-",
          ...recents.map((path, i) => ({
            id: `r${i}`,
            label: path.split("/").pop(),
            action: () => openApp(id, { payload: { path } }),
          })),
          recents.length ? "-" : null,
          id !== "finder" && id !== "trash"
            ? {
                id: "unpin",
                label: order.includes(id) ? "Remove from Dock" : "Keep in Dock",
                action: () => {
                  const mid = order.filter((x) => x !== id && x !== "finder" && x !== "trash" && x !== "|");
                  if (order.includes(id) && id !== "finder" && id !== "trash") {
                    setDockOrder(["finder", ...mid.filter((x) => x !== id), "|", "trash"]);
                  }
                  render();
                },
              }
            : null,
          wm?.hasInstance?.(id)
            ? { id: "quit", label: "Quit", shortcut: "⌘Q", action: () => quitApp?.(id) }
            : null,
        ].filter(Boolean);
        showContextMenu(e.clientX, e.clientY, items);
      });

      btn.addEventListener("dragstart", () => {
        if (btn.draggable) dragFrom = id;
      });
      btn.addEventListener("dragover", (e) => {
        e.preventDefault();
        btn.classList.add("drop-target");
      });
      btn.addEventListener("dragleave", () => btn.classList.remove("drop-target"));
      btn.addEventListener("drop", (e) => {
        e.preventDefault();
        btn.classList.remove("drop-target");
        const filePath = e.dataTransfer.getData("text/gg-path");
        if (filePath) {
          openApp(id, { payload: { path: filePath, openWith: true } });
          return;
        }
        if (!dragFrom || dragFrom === id || id === "finder" || id === "trash") return;
        const mid = order.filter((x) => x !== "finder" && x !== "trash" && x !== "|");
        const from = mid.indexOf(dragFrom);
        const to = mid.indexOf(id);
        if (from < 0 || to < 0) return;
        mid.splice(to, 0, mid.splice(from, 1)[0]);
        setDockOrder(["finder", ...mid, "|", "trash"]);
        dragFrom = null;
        render();
      });

      dockEl.appendChild(btn);
    });

    enableMagnification(dockEl);
  }

  // Keep existing icon/badge nodes in place while windows are focused. Rebuilding
  // the dock for every click restarted the badge entrance animation and looked
  // like notifications were being dismissed.
  function refreshRunning() {
    dockEl.querySelectorAll(".dock-item[data-app]").forEach((item) => {
      const id = item.dataset.app;
      item.classList.toggle("open", !!(isRunning?.(id) || wm?.hasInstance?.(id)));
    });
  }

  const onBadge = () => render();
  window.addEventListener("gg:dock-badge", onBadge);
  window.addEventListener("gg:trash-changed", onBadge);

  render();
  return { render, refreshRunning, setDockBadge };
}

function enableMagnification(dockEl) {
  const influence = 56;

  // Avoid stacking duplicate listeners if render() re-binds
  if (dockEl._ggMagBound) return;
  dockEl._ggMagBound = true;

  const onMove = (e) => {
    if (!dockEl.classList.contains("magnify-on")) return;
    const settings = getSettings();
    const level = Math.max(0, Math.min(10, Number(settings.dockMagLevel ?? 6)));
    const maxScale = 1 + (level / 10) * 0.28;
    const items = [...dockEl.querySelectorAll(".dock-item")];
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const dist = Math.abs(e.clientX - cx);
      const t = Math.max(0, 1 - dist / influence);
      const scale = 1 + (maxScale - 1) * (t * t);
      item.style.transform = `translateY(${(1 - scale) * 8}px) scale(${scale})`;
      item.style.zIndex = String(Math.round(scale * 10));
    });
  };
  const reset = () => {
    dockEl.querySelectorAll(".dock-item").forEach((item) => {
      item.style.transform = "";
      item.style.zIndex = "";
    });
  };
  dockEl.addEventListener("pointermove", onMove);
  dockEl.addEventListener("pointerleave", reset);
}
