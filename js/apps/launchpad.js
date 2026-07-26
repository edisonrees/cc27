/**
 * Golden Gate OS — Launchpad
 * Full-window blurred app grid with folders, search, pagination, keyboard nav.
 */
import { esc, openDesktopApp, ensureStyle } from "./shared.js";
import { APPS } from "../apps-meta.js";

function launch(api, id) {
  if (api?.openApp) api.openApp(id);
  else openDesktopApp(id);
}

const STYLE_ID = "gg-finder-launchpad-trash-css";
const STYLE_URL = "css/apps/finder.css";
const PER_PAGE = 35; // 7×5 Sonoma grid

const FOLDER_DEFS = [
  {
    id: "productivity",
    name: "Productivity",
    members: ["keynote", "numbers", "pages"],
  },
  {
    id: "creative",
    name: "Creative",
    members: ["photos", "freeform"],
  },
  {
    id: "communication",
    name: "Communication",
    members: ["mail", "messages", "facetime"],
  },
  {
    id: "utilities",
    name: "Utilities",
    members: ["calculator", "terminal", "activity", "preview", "clock"],
  },
];

function installStyles() {
  ensureStyle(
    STYLE_ID,
    `@import url("${STYLE_URL}");
.gg-launchpad{display:flex;flex-direction:column;height:100%;outline:none;position:relative;overflow:hidden}
.gg-launchpad-page{position:absolute;inset:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:6px 10px;padding:4px 56px 16px;opacity:0;transform:scale(.96);pointer-events:none;transition:opacity .32s cubic-bezier(.22,1,.36,1),transform .32s cubic-bezier(.22,1,.36,1)}
.gg-launchpad-page.active{opacity:1;transform:scale(1);pointer-events:auto}
.gg-launchpad-app{--gg-lp-icon-size:72px;display:flex;flex-direction:column;align-items:center;gap:0;width:calc(var(--gg-lp-icon-size) + 12px);min-width:calc(var(--gg-lp-icon-size) + 12px);max-width:calc(var(--gg-lp-icon-size) + 12px);height:calc(var(--gg-lp-icon-size) + 12px);min-height:calc(var(--gg-lp-icon-size) + 12px);padding:6px;border-radius:20px;overflow:visible;color:#fff;animation:gg-lp-pop .42s cubic-bezier(.34,1.56,.64,1) both}
.gg-launchpad-app .icon{width:72px;height:72px;border-radius:0;overflow:visible;box-shadow:none;background:transparent}
.gg-launchpad-app .icon img{width:72px;height:72px;border-radius:0;object-fit:contain;filter:none}
@keyframes gg-lp-pop{from{opacity:0;transform:scale(.72)}to{opacity:1;transform:scale(1)}}
@keyframes gg-lp-open{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}`
  );
}

function buildCatalog() {
  const folderMemberIds = new Set(FOLDER_DEFS.flatMap((f) => f.members));
  const apps = Object.values(APPS)
    .filter((a) => a && a.id !== "trash" && a.id !== "launchpad")
    .sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));

  const folders = FOLDER_DEFS.map((def) => {
    const members = def.members
      .map((id) => APPS[id])
      .filter(Boolean)
      .sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));
    return { ...def, type: "folder", members };
  }).filter((f) => f.members.length);

  const singles = apps.filter((a) => !folderMemberIds.has(a.id)).map((a) => ({ ...a, type: "app" }));

  return [...folders, ...singles].sort((a, b) => {
    const an = a.type === "folder" ? a.name : a.title;
    const bn = b.type === "folder" ? b.name : b.title;
    return an.localeCompare(bn, undefined, { sensitivity: "base" });
  });
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out.length ? out : [[]];
}

function appButton(app, stagger = 0) {
  return `
    <button type="button" class="gg-launchpad-app" data-app-id="${esc(app.id)}" style="animation-delay:${stagger}ms" title="${esc(app.title)}">
      <span class="icon"><img src="${esc(app.icon)}" alt="" draggable="false"></span>
      <span class="name">${esc(app.title)}</span>
    </button>`;
}

function folderButton(folder, stagger = 0) {
  const previews = folder.members.slice(0, 9);
  while (previews.length < 9) previews.push(null);
  return `
    <button type="button" class="gg-launchpad-app gg-launchpad-folder" data-folder-id="${esc(folder.id)}" style="animation-delay:${stagger}ms" title="${esc(folder.name)}">
      <span class="icon">
        ${previews
          .map((m) => (m ? `<img src="${esc(m.icon)}" alt="" draggable="false">` : "<span></span>"))
          .join("")}
      </span>
      <span class="name">${esc(folder.name)}</span>
    </button>`;
}

export function mountLaunchpad(root, api = {}) {
  installStyles();
  api.setTitle?.("Launchpad");

  const catalog = buildCatalog();
  let query = "";
  let pageIndex = 0;
  let openFolder = null;
  let focusIndex = 0;

  root.tabIndex = 0;
  root.innerHTML = `
    <div class="gg-app gg-launchpad" data-launchpad>
      <div class="gg-launchpad-search-wrap">
        <label class="gg-lp-search-pill" data-search-pill>
          <span class="gg-lp-search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="10.5" cy="10.5" r="6.5"/>
              <path d="M16 16l4.5 4.5"/>
            </svg>
          </span>
          <input class="gg-input" data-search type="search" placeholder="Search" autocomplete="off" spellcheck="false" aria-label="Search">
        </label>
      </div>
      <div class="gg-launchpad-pages" data-pages></div>
      <div class="gg-launchpad-dots" data-dots role="tablist" aria-label="Pages"></div>
      <div data-folder-host></div>
    </div>
  `;

  const shell = root.querySelector("[data-launchpad]");
  const searchPill = root.querySelector("[data-search-pill]");
  const searchEl = root.querySelector("[data-search]");
  const pagesEl = root.querySelector("[data-pages]");
  const dotsEl = root.querySelector("[data-dots]");
  const folderHost = root.querySelector("[data-folder-host]");

  function visibleItems() {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;

    const hits = [];
    for (const item of catalog) {
      if (item.type === "folder") {
        const memberHits = item.members.filter(
          (m) => m.title.toLowerCase().includes(q) || m.id.includes(q)
        );
        if (item.name.toLowerCase().includes(q)) hits.push(item);
        else memberHits.forEach((m) => hits.push({ ...m, type: "app" }));
      } else if (item.title.toLowerCase().includes(q) || item.id.includes(q)) {
        hits.push(item);
      }
    }
    const seen = new Set();
    return hits.filter((h) => {
      const key = h.type === "folder" ? `f:${h.id}` : `a:${h.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function flatFocusable() {
    if (openFolder) {
      const folder = catalog.find((c) => c.type === "folder" && c.id === openFolder);
      return folder ? folder.members.map((m) => ({ kind: "app", id: m.id })) : [];
    }
    const pageItems = chunk(visibleItems(), PER_PAGE)[pageIndex] || [];
    return pageItems.map((item) =>
      item.type === "folder" ? { kind: "folder", id: item.id } : { kind: "app", id: item.id }
    );
  }

  function renderFolderOverlay() {
    if (!openFolder) {
      folderHost.innerHTML = "";
      return;
    }
    const folder = catalog.find((c) => c.type === "folder" && c.id === openFolder);
    if (!folder) {
      folderHost.innerHTML = "";
      openFolder = null;
      return;
    }
    const members = folder.members.slice(0, 9);
    // Genie origin = desktop center (originX = W/2, originY = H/2)
    folderHost.innerHTML = `
      <div class="gg-launchpad-folder-overlay" data-folder-overlay>
        <div class="gg-launchpad-folder-sheet" data-folder-sheet style="--gg-genie-ox:50%;--gg-genie-oy:50%">
          <h2>${esc(folder.name)}</h2>
          <div class="gg-launchpad-folder-grid">
            ${members.map((m, i) => appButton(m, i * 30)).join("")}
          </div>
        </div>
      </div>`;
    const overlay = folderHost.querySelector("[data-folder-overlay]");
    overlay.addEventListener("click", (e) => {
      if (e.target.closest("[data-folder-sheet]") && !e.target.closest("[data-app-id]")) return;
      if (e.target.closest("[data-app-id]")) return;
      if (!e.target.closest("[data-folder-sheet]")) {
        closeFolderOverlay();
      }
    });
    folderHost.querySelectorAll("[data-app-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        launch(api, btn.dataset.appId);
      });
    });
  }

  function closeFolderOverlay() {
    const overlay = folderHost.querySelector("[data-folder-overlay]");
    if (!overlay) {
      openFolder = null;
      folderHost.innerHTML = "";
      return;
    }
    overlay.classList.add("is-closing");
    setTimeout(() => {
      openFolder = null;
      folderHost.innerHTML = "";
      highlightFocus();
    }, 230);
  }

  function render() {
    const items = visibleItems();
    const pages = chunk(items, PER_PAGE);
    if (pageIndex >= pages.length) pageIndex = pages.length - 1;
    if (pageIndex < 0) pageIndex = 0;

    if (items.length === 0) {
      pagesEl.innerHTML = `
        <div class="gg-launchpad-empty">
          <div style="font-size:40px;opacity:.5;margin-bottom:4px" aria-hidden="true">⌕</div>
          <h2>No Results</h2>
          <p>No apps match “${esc(query)}”. Try another name.</p>
        </div>`;
      dotsEl.innerHTML = "";
      renderFolderOverlay();
      return;
    }

    pagesEl.innerHTML = pages
      .map((page, pi) => {
        const cls = pi === pageIndex ? "active" : "";
        return `
          <div class="gg-launchpad-page ${cls}" data-page="${pi}">
            ${page
              .map((item, i) =>
                item.type === "folder" ? folderButton(item, i * 28) : appButton(item, i * 28)
              )
              .join("")}
          </div>`;
      })
      .join("");

    dotsEl.innerHTML =
      pages.length > 1
        ? pages
            .map(
              (_, i) =>
                `<button type="button" class="${i === pageIndex ? "active" : ""}" data-dot="${i}" aria-label="Page ${i + 1}" role="tab" aria-selected="${i === pageIndex}"></button>`
            )
            .join("")
        : "";

    renderFolderOverlay();
    highlightFocus();
  }

  function activateFocused() {
    const list = flatFocusable();
    if (!list.length) return;
    focusIndex = Math.max(0, Math.min(focusIndex, list.length - 1));
    const item = list[focusIndex];
    if (item.kind === "folder") {
      openFolder = item.id;
      focusIndex = 0;
      renderFolderOverlay();
      highlightFocus();
    } else {
      launch(api, item.id);
    }
  }

  function highlightFocus() {
    const list = flatFocusable();
    root.querySelectorAll("[data-app-id], [data-folder-id]").forEach((el) => {
      el.classList.remove("is-focused");
    });
    if (!list.length) return;
    focusIndex = Math.max(0, Math.min(focusIndex, list.length - 1));
    const item = list[focusIndex];
    const scope = openFolder ? folderHost : pagesEl.querySelector(".gg-launchpad-page.active") || pagesEl;
    const el =
      item.kind === "folder"
        ? scope.querySelector(`[data-folder-id="${CSS.escape(item.id)}"]`)
        : [...scope.querySelectorAll(`[data-app-id="${CSS.escape(item.id)}"]`)].pop();
    if (el) {
      el.classList.add("is-focused");
      el.scrollIntoView({ block: "nearest" });
    }
  }

  searchEl.addEventListener("input", () => {
    query = searchEl.value;
    searchPill?.classList.toggle("is-typing", query.length > 0);
    pageIndex = 0;
    openFolder = null;
    focusIndex = 0;
    render();
  });

  root.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-dot]");
    if (dot) {
      pageIndex = Number(dot.dataset.dot);
      focusIndex = 0;
      render();
      return;
    }
    const folderBtn = e.target.closest("[data-folder-id]");
    if (folderBtn && !folderBtn.closest("[data-folder-overlay]")) {
      openFolder = folderBtn.dataset.folderId;
      focusIndex = 0;
      renderFolderOverlay();
      highlightFocus();
      return;
    }
    const appBtn = e.target.closest("[data-app-id]");
    if (appBtn) {
      launch(api, appBtn.dataset.appId);
    }
  });

  shell.addEventListener("keydown", (e) => {
    if (e.target === searchEl && !["Escape", "ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;

    if (e.key === "Escape") {
      if (openFolder) {
        closeFolderOverlay();
        shell.focus();
        e.preventDefault();
        return;
      }
      if (query) {
        query = "";
        searchEl.value = "";
        searchPill?.classList.remove("is-typing");
        focusIndex = 0;
        render();
        e.preventDefault();
      }
      return;
    }

    const pages = chunk(visibleItems(), PER_PAGE);
    const cols = window.matchMedia("(max-width: 720px)").matches ? 4 : 7; // Sonoma 7-col grid

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (openFolder) {
        focusIndex = Math.max(0, focusIndex - 1);
        highlightFocus();
        return;
      }
      if (focusIndex > 0) {
        focusIndex -= 1;
        highlightFocus();
      } else if (pageIndex > 0) {
        pageIndex -= 1;
        const prevLen = (chunk(visibleItems(), PER_PAGE)[pageIndex] || []).length;
        focusIndex = Math.max(0, prevLen - 1);
        render();
      }
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (openFolder) {
        focusIndex = Math.min(flatFocusable().length - 1, focusIndex + 1);
        highlightFocus();
        return;
      }
      const len = flatFocusable().length;
      if (focusIndex < len - 1) {
        focusIndex += 1;
        highlightFocus();
      } else if (pageIndex < pages.length - 1) {
        pageIndex += 1;
        focusIndex = 0;
        render();
      }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (e.target === searchEl && e.key === "ArrowDown") {
        searchEl.blur();
        shell.focus();
        focusIndex = 0;
        highlightFocus();
        return;
      }
      focusIndex =
        e.key === "ArrowDown"
          ? Math.min(flatFocusable().length - 1, focusIndex + cols)
          : Math.max(0, focusIndex - cols);
      highlightFocus();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      activateFocused();
    }
  });

  pagesEl.addEventListener(
    "wheel",
    (e) => {
      if (openFolder) return;
      const dx = e.deltaX;
      const dy = e.deltaY;
      if (Math.abs(dx) < 24 && Math.abs(dy) < 40) return;
      const pages = chunk(visibleItems(), PER_PAGE);
      if (dx > 30 || dy > 40) {
        if (pageIndex < pages.length - 1) {
          pageIndex += 1;
          focusIndex = 0;
          render();
        }
      } else if (dx < -30 || dy < -40) {
        if (pageIndex > 0) {
          pageIndex -= 1;
          focusIndex = 0;
          render();
        }
      }
    },
    { passive: true }
  );

  // Type-to-search when focused on shell (not already in the search field)
  shell.addEventListener("keypress", (e) => {
    if (e.target === searchEl) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length === 1 && /[\w\s.-]/.test(e.key)) {
      searchEl.focus();
      if (!query) {
        query = e.key;
        searchEl.value = query;
        searchPill?.classList.add("is-typing");
        pageIndex = 0;
        openFolder = null;
        focusIndex = 0;
        render();
        e.preventDefault();
      }
    }
  });

  render();
  queueMicrotask(() => {
    shell.focus();
    searchEl.focus();
  });
}
