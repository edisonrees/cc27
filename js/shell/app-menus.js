/**
 * Per-app menubar menus that actually do work.
 */
import { APPS } from "../apps-meta.js";
import { showDesktopToast } from "../apps/shared.js";

let panel = null;

function hide() {
  panel?.remove();
  panel = null;
  document.querySelectorAll(".menu-items button").forEach((b) => b.classList.remove("active-menu"));
}

function item(label, shortcut, action) {
  return { label, shortcut, action };
}

function menusFor(appId, ctx) {
  const { openApp, wm, quitApp, activeWindowId } = ctx;
  const commonEdit = [
    item("Undo", "⌘Z", () => document.execCommand("undo")),
    item("Redo", "⇧⌘Z", () => document.execCommand("redo")),
    "-",
    item("Cut", "⌘X", () => document.execCommand("cut")),
    item("Copy", "⌘C", () => document.execCommand("copy")),
    item("Paste", "⌘V", () => document.execCommand("paste")),
    item("Select All", "⌘A", () => document.execCommand("selectAll")),
  ];
  const windowMenu = [
    item("Minimize", "⌘M", () => activeWindowId && wm.minimize(activeWindowId)),
    item("Zoom", null, () => activeWindowId && wm.toggleMax(activeWindowId)),
    "-",
    item("Close Window", "⌘W", () => activeWindowId && wm.close(activeWindowId)),
  ];
  const help = [item(`${APPS[appId]?.title || "App"} Help`, null, () => showDesktopToast("Help is available in this preview via Spotlight."))];

  const map = {
    File: [
      item("New Window", "⌘N", () => openApp(appId, { forceNew: true })),
      item("Close", "⌘W", () => activeWindowId && wm.close(activeWindowId)),
      "-",
      item("Quit", "⌘Q", () => quitApp(appId)),
    ],
    Edit: commonEdit,
    View: [
      item("Enter Full Screen", null, () => activeWindowId && wm.toggleMax(activeWindowId)),
      item("Show Toolbar", null, () => showDesktopToast("Toolbar visible")),
    ],
    Window: windowMenu,
    Help: help,
  };

  if (appId === "finder") {
    map.File = [
      item("New Finder Window", "⌘N", () => openApp("finder", { forceNew: true })),
      item("New Folder", "⇧⌘N", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "new-folder" } }))),
      item("New Tab", "⌘T", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "new-tab" } }))),
      "-",
      item("Close Window", "⌘W", () => activeWindowId && wm.close(activeWindowId)),
      "-",
      item("Move to Trash", "⌘⌫", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "trash" } }))),
    ];
    map.Edit = [
      ...commonEdit,
      "-",
      item("Show Clipboard", null, () => showDesktopToast("Clipboard")),
    ];
    map.Go = [
      item("Back", "⌘[", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "back" } }))),
      item("Forward", "⌘]", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "forward" } }))),
      "-",
      item("Home", "⇧⌘H", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "go", path: "/Users/golden-gate" } }))),
      item("Desktop", "⇧⌘D", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "go", path: "/Users/golden-gate/Desktop" } }))),
      item("Downloads", "⌥⌘L", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "go", path: "/Users/golden-gate/Downloads" } }))),
      item("Applications", "⇧⌘A", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "go", path: "/Applications" } }))),
      "-",
      item("Enclosing Folder", "⌘↑", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "up" } }))),
    ];
    map.View = [
      item("as Icons", "⌘1", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "view", mode: "icon" } }))),
      item("as List", "⌘2", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "view", mode: "list" } }))),
      item("as Columns", "⌘3", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "view", mode: "column" } }))),
      item("as Gallery", "⌘4", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "view", mode: "gallery" } }))),
      "-",
      item("Show Sidebar", null, () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "toggle-sidebar" } }))),
      item("Show Preview", null, () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "toggle-preview" } }))),
      item("Show Path Bar", null, () => showDesktopToast("Path Bar")),
      item("Show Status Bar", null, () => showDesktopToast("Status Bar")),
    ];
    map.Window = [
      ...windowMenu,
      "-",
      item("Show Previous Tab", "⇧⌘[", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "prev-tab" } }))),
      item("Show Next Tab", "⇧⌘]", () => window.dispatchEvent(new CustomEvent("gg:finder-cmd", { detail: { cmd: "next-tab" } }))),
    ];
  }

  if (appId === "safari") {
    map.History = [
      item("Back", "⌘[", () => window.dispatchEvent(new CustomEvent("gg:safari-cmd", { detail: { cmd: "back" } }))),
      item("Forward", "⌘]", () => window.dispatchEvent(new CustomEvent("gg:safari-cmd", { detail: { cmd: "forward" } }))),
      item("Reload", "⌘R", () => window.dispatchEvent(new CustomEvent("gg:safari-cmd", { detail: { cmd: "reload" } }))),
    ];
    map.Bookmarks = [
      item("Add Bookmark…", "⌘D", () => window.dispatchEvent(new CustomEvent("gg:safari-cmd", { detail: { cmd: "bookmark" } }))),
      item("Show Start Page", null, () => window.dispatchEvent(new CustomEvent("gg:safari-cmd", { detail: { cmd: "start" } }))),
    ];
    map.File = [
      item("New Window", "⌘N", () => openApp("safari", { forceNew: true })),
      item("New Tab", "⌘T", () => window.dispatchEvent(new CustomEvent("gg:safari-cmd", { detail: { cmd: "new-tab" } }))),
      item("Close Tab", "⌘W", () => window.dispatchEvent(new CustomEvent("gg:safari-cmd", { detail: { cmd: "close-tab" } }))),
      "-",
      item("Quit Safari", "⌘Q", () => quitApp("safari")),
    ];
  }

  if (appId === "mail") {
    map.Mailbox = [
      item("Get New Mail", "⇧⌘N", () => window.dispatchEvent(new CustomEvent("gg:mail-cmd", { detail: { cmd: "fetch" } }))),
      item("Go to Inbox", null, () => window.dispatchEvent(new CustomEvent("gg:mail-cmd", { detail: { cmd: "inbox" } }))),
    ];
    map.Message = [
      item("New Message", "⌘N", () => window.dispatchEvent(new CustomEvent("gg:mail-cmd", { detail: { cmd: "compose" } }))),
      item("Reply", "⌘R", () => window.dispatchEvent(new CustomEvent("gg:mail-cmd", { detail: { cmd: "reply" } }))),
      item("Archive", null, () => window.dispatchEvent(new CustomEvent("gg:mail-cmd", { detail: { cmd: "archive" } }))),
    ];
  }

  if (appId === "photos") {
    map.Image = [
      item("Rotate Clockwise", null, () => window.dispatchEvent(new CustomEvent("gg:photos-cmd", { detail: { cmd: "rotate" } }))),
      item("Favorite", null, () => window.dispatchEvent(new CustomEvent("gg:photos-cmd", { detail: { cmd: "favorite" } }))),
      item("Delete", "⌘⌫", () => window.dispatchEvent(new CustomEvent("gg:photos-cmd", { detail: { cmd: "delete" } }))),
    ];
  }

  if (appId === "settings") {
    map["System Settings"] = [
      item("Search", null, () => document.querySelector("[data-settings-search]")?.focus()),
      item("Quit System Settings", "⌘Q", () => quitApp("settings")),
    ];
  }

  // Use app.menus order when available
  const names = APPS[appId]?.menus || Object.keys(map);
  return names.map((name) => ({ name, items: map[name] || help }));
}

export function bindAppMenus({ menuItemsEl, getContext }) {
  menuItemsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !menuItemsEl.contains(btn)) return;
    e.stopPropagation();
    const label = btn.textContent.trim();
    const ctx = getContext();
    const appId = ctx.appId || "finder";
    const menus = menusFor(appId, ctx);
    const menu = menus.find((m) => m.name === label);
    if (!menu) return;

    hide();
    btn.classList.add("active-menu");
    panel = document.createElement("div");
    panel.className = "app-menu-panel";
    const rect = btn.getBoundingClientRect();
    panel.style.left = `${Math.max(8, rect.left)}px`;
    panel.innerHTML = (menu.items || [])
      .map((it) => {
        if (it === "-" || it?.sep) return `<div class="sep"></div>`;
        const k = it.shortcut ? `<span class="gg-kbd">${it.shortcut}</span>` : "";
        return `<button type="button" data-act="${encodeURIComponent(it.label)}"><span>${it.label}</span>${k}</button>`;
      })
      .join("");
    document.body.appendChild(panel);
    panel.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-act]");
      if (!b) return;
      const label2 = decodeURIComponent(b.dataset.act);
      const it = menu.items.find((x) => x && x.label === label2);
      hide();
      it?.action?.();
    });
    setTimeout(() => {
      window.addEventListener("pointerdown", (ev) => {
        if (!panel?.contains(ev.target) && !menuItemsEl.contains(ev.target)) hide();
      }, { once: true });
    }, 0);
  });

  window.addEventListener("blur", hide);
  return { hide };
}
