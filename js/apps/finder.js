/**
 * Golden Gate OS — Finder
 * Production macOS-style file browser over the shared VFS.
 */
import { fileIconHtml, iconUrlFor } from "../file-icons.js";
import {
  esc,
  formatBytes,
  openDesktopApp,
  showDesktopToast,
  ensureStyle,
  loadJSON,
  saveJSON,
} from "./shared.js";
import { sf } from "../sf-symbol.js";
import {
  listDir,
  getNode,
  readFile,
  writeFile,
  mkdir,
  moveToTrash,
  renamePath,
  duplicatePath,
  searchVFS,
  setTags,
  addRecent,
  homePath,
  getRecents,
  joinPath,
  normalizePath,
} from "../vfs.js";
import { showContextMenu, bindContextMenu } from "../shell/context-menu.js";
import { pushUndo, undo, redo } from "../shell/undo.js";

const STYLE_ID = "gg-finder-launchpad-trash-css";
const STYLE_URL = "css/apps/finder.css";
const PREFS_KEY = "gg-finder-prefs-v1";
const CLIP_KEY = "gg-finder-clipboard";
const UNDO_SCOPE = "finder";

const TAG_COLORS = [
  { id: "red", label: "Urgent", color: "#ff453a" },
  { id: "orange", label: "Work", color: "#ff9f0a" },
  { id: "yellow", label: "Vacation", color: "#ffd60a" },
  { id: "green", label: "Green", color: "#30d158" },
  { id: "blue", label: "Blue", color: "#0a84ff" },
  { id: "purple", label: "Purple", color: "#bf5af2" },
  { id: "gray", label: "Gray", color: "#8e8e93" },
];

const SIDEBAR_TAGS = [
  { id: "red", label: "Urgent", color: "#ff453a" },
  { id: "orange", label: "Work", color: "#ff9f0a" },
  { id: "yellow", label: "Vacation", color: "#ffd60a" },
];

/** Top pins (no section header) — Recents / Shared */
const PINNED = [
  { id: "recents", label: "Recents", virtual: "recents", icon: "clock" },
  { id: "shared", label: "Shared", virtual: "shared", icon: "shared" },
];

/** Favorites — real paths */
const FAVORITES = [
  { id: "applications", label: "Applications", path: () => "/Applications", icon: "apps" },
  { id: "desktop", label: "Desktop", path: () => `${homePath()}/Desktop`, icon: "desktop" },
  { id: "documents", label: "Documents", path: () => `${homePath()}/Documents`, icon: "docs" },
  { id: "downloads", label: "Downloads", path: () => `${homePath()}/Downloads`, icon: "downloads" },
];

const LOCATIONS = [
  { id: "icloud", label: "iCloud Drive", virtual: "icloud", icon: "cloud" },
  { id: "home", label: "Home", path: () => homePath(), icon: "home", homeLabel: true },
  { id: "macintosh", label: "Macintosh HD", path: () => "/", icon: "disk" },
];

const ICONS = {
  clock: sf("clock", { size: 14 }),
  shared: sf("person.2", { size: 14 }),
  apps: sf("square.grid.2x2", { size: 14 }),
  desktop: sf("desktopcomputer", { size: 14 }),
  docs: sf("doc", { size: 14 }),
  downloads: sf("arrow.down.circle", { size: 14 }),
  cloud: sf("icloud", { size: 14 }),
  home: sf("house", { size: 14 }),
  disk: sf("desktopcomputer", { size: 14 }),
  back: sf("chevron.left", { size: 12 }),
  forward: sf("chevron.right", { size: 12 }),
  icons: sf("square.grid.2x2", { size: 13 }),
  list: sf("list.bullet", { size: 13 }),
  columns: sf("rectangle.grid.1x2", { size: 13 }),
  gallery: sf("rectangle.3.offgrid", { size: 13 }),
  group: sf("circle.grid.3x3", { size: 13 }),
  share: sf("square.and.arrow.up", { size: 13 }),
  tag: sf("tag", { size: 13 }),
  more: sf("ellipsis", { size: 13 }),
  search: sf("magnifyingglass", { size: 13 }),
  chevron: sf("chevron.down", { size: 8 }),
};

function sideIcon(key) {
  return ICONS[key] || "";
}

function installStyles() {
  ensureStyle(
    STYLE_ID,
    `@import url("${STYLE_URL}");
.gg-finder{display:flex;flex-direction:column;height:100%;min-height:0;outline:none}
.gg-finder-body{flex:1;min-height:0;display:flex;overflow:hidden}
.gg-finder-sidebar{width:184px;flex:0 0 184px;overflow:auto}
.gg-finder-sidebar.collapsed{width:0;flex-basis:0;padding:0;opacity:0;overflow:hidden;border:none;pointer-events:none}
.gg-finder-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden}
.gg-finder-content{flex:1;min-width:0;overflow:auto}
.gg-finder-icons{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;padding:16px}
.gg-finder-columns{display:flex;height:100%;overflow-x:auto}
.gg-finder-col{flex:0 0 200px;overflow-y:auto;border-right:1px solid var(--border);padding:4px}
.gg-finder-gallery{display:flex;height:100%}
.gg-finder-modal-backdrop{position:absolute;inset:0;z-index:40;background:rgba(0,0,0,.45);display:grid;place-items:center}
.gg-launchpad{display:flex;flex-direction:column;height:100%;outline:none}
.gg-trash{display:flex;flex-direction:column;height:100%;outline:none}`
  );
}

function parentOf(path) {
  const p = normalizePath(path);
  if (p === "/") return "/";
  return normalizePath(p.split("/").slice(0, -1).join("/") || "/");
}

function fileKind(node) {
  if (!node) return "Unknown";
  if (node.type === "folder") return "Folder";
  if (node.type === "app") return "Application";
  const mime = node.mime || "";
  if (mime.includes("pdf")) return "PDF Document";
  if (mime.includes("markdown")) return "Markdown";
  if (mime.includes("svg")) return "SVG Image";
  if (mime.startsWith("image/")) return "Image";
  if (mime.startsWith("audio/")) return "Audio";
  if (mime.startsWith("video/")) return "Movie";
  if (mime.startsWith("text/")) return "Plain Text";
  return "Document";
}

function byteSize(node) {
  if (!node) return 0;
  if (node.type === "folder") return (node.children || []).length;
  if (typeof node.content === "string") {
    try {
      return new Blob([node.content]).size;
    } catch {
      return node.content.length;
    }
  }
  return 0;
}

function formatSize(node) {
  if (!node) return "—";
  if (node.type === "folder") return `${(node.children || []).length} items`;
  if (node.type === "app") return "Application";
  if (typeof node.content === "string") return formatBytes(byteSize(node));
  if (node.contentUrl) return "Linked";
  return "—";
}

function formatDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function isProtected(path) {
  const home = homePath();
  return new Set([
    "/",
    "/Applications",
    "/Library",
    "/System",
    "/Users",
    home,
    `${home}/Desktop`,
    `${home}/Documents`,
    `${home}/Downloads`,
    `${home}/Pictures`,
    `${home}/Music`,
    `${home}/Movies`,
  ]).has(normalizePath(path));
}

function thumbHtml(node, { large = false } = {}) {
  void large;
  if (!node) return fileIconHtml(null);
  if (node.type === "folder") {
    return `<img class="gg-file-icon is-folder folder-thumb" src="${esc(iconUrlFor(node))}" alt="" draggable="false">`;
  }
  // An image file shows itself rather than a generic document.
  if (node.type === "file" && (node.mime || "").startsWith("image/")) {
    if (node.contentUrl) return `<img class="gg-file-icon is-preview" src="${esc(node.contentUrl)}" alt="" draggable="false">`;
    if ((node.mime || "").includes("svg") && typeof node.content === "string") {
      return `<img class="gg-file-icon is-preview" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(node.content)}" alt="" draggable="false">`;
    }
  }
  if (node.type === "app" && node.icon) {
    return `<img class="gg-file-icon is-app" src="${esc(node.icon)}" alt="" draggable="false">`;
  }
  return fileIconHtml(node);
}

function shareBannerHtml() {
  return `<div class="gg-finder-share-banner">Folder shared with File Sharing</div>`;
}

function mediaPreview(node) {
  if (!node || node.type !== "file") return null;
  const mime = node.mime || "";
  if (mime.startsWith("image/") || mime.includes("svg")) {
    if (node.contentUrl) return `<img src="${esc(node.contentUrl)}" alt="">`;
    if (typeof node.content === "string" && mime.includes("svg")) {
      return `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(node.content)}" alt="">`;
    }
  }
  return null;
}

function fakePermissions(node) {
  if (!node) return "—";
  if (node.type === "folder") return "drwxr-xr-x";
  if (node.type === "app") return "-rwxr-xr-x";
  return "-rw-r--r--";
}

function loadPrefs() {
  return {
    view: "icon",
    sort: "name",
    sortDir: 1,
    sidebar: true,
    preview: false,
    ...loadJSON(PREFS_KEY, {}),
  };
}

function statusDotColor(item) {
  const tags = item?.tags || [];
  if (tags.length) {
    const t = TAG_COLORS.find((x) => x.id === tags[0]);
    if (t) return t.color;
  }
  // Soft sync-status dots to match Sonoma Finder density
  let h = 0;
  const s = String(item?.name || item?.path || "");
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 3 === 0 ? "#30d158" : "#c7c7cc";
}

function icloudItems() {
  const home = homePath();
  const wallpaper = "assets/wallpapers/gg-photo.jpg";
  const light = "assets/wallpapers/gg-light.jpg";
  return [
    { path: `${home}/Desktop`, name: "Desktop", type: "folder", children: [] },
    { path: `${home}/Documents`, name: "Documents", type: "folder", children: [] },
    {
      path: "__icloud__/Receipts",
      name: "Receipts",
      type: "folder",
      virtual: true,
      tags: ["blue"],
      children: [],
    },
    {
      path: "__icloud__/BeverlyHills.jpeg",
      name: "BeverlyHills.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: wallpaper,
      virtual: true,
    },
    {
      path: "__icloud__/Brunch.jpeg",
      name: "Brunch.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: light,
      virtual: true,
    },
    {
      path: "__icloud__/Isolate.jpeg",
      name: "Isolate.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: wallpaper,
      virtual: true,
    },
    {
      path: "__icloud__/JuneLake.jpeg",
      name: "JuneLake.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: light,
      virtual: true,
    },
    {
      path: "__icloud__/KidsLondon.jpeg",
      name: "KidsLondon.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: wallpaper,
      virtual: true,
    },
    {
      path: "__icloud__/LosAngeles.jpeg",
      name: "LosAngeles.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: light,
      virtual: true,
    },
    {
      path: "__icloud__/Malibu.jpeg",
      name: "Malibu.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: wallpaper,
      virtual: true,
    },
    {
      path: "__icloud__/Mammoth.jpeg",
      name: "Mammoth.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: light,
      virtual: true,
    },
    {
      path: "__icloud__/Pipeline-Mammoth.jpeg",
      name: "Pipeline-Mammoth.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: wallpaper,
      virtual: true,
    },
    {
      path: "__icloud__/Purple.jpeg",
      name: "Purple.jpeg",
      type: "file",
      mime: "image/jpeg",
      contentUrl: light,
      virtual: true,
    },
  ];
}

function savePrefs(p) {
  saveJSON(PREFS_KEY, p);
}

function getClipboard() {
  return loadJSON(CLIP_KEY, null);
}

function setClipboard(clip) {
  saveJSON(CLIP_KEY, clip);
}

function uniqueName(folder, base) {
  let name = base;
  let i = 2;
  while (getNode(joinPath(folder, name))) name = `${base} ${i++}`;
  return name;
}

function ensureVolumes() {
  try {
    if (!getNode("/Volumes")) mkdir("/Volumes");
  } catch {
    /* ok */
  }
}

function resolvePayloadPath(payload) {
  if (!payload?.path) return null;
  try {
    const node = getNode(payload.path);
    if (node?.type === "folder") return { folder: payload.path, select: null };
    if (node) return { folder: parentOf(payload.path), select: payload.path };
  } catch {
    /* ignore */
  }
  return null;
}

function defaultPathFromPayload(root, api) {
  const fromApi = resolvePayloadPath(api?.payload);
  if (fromApi) return fromApi;
  try {
    const payload = root.dataset.ggPayload ? JSON.parse(root.dataset.ggPayload) : null;
    const fromDs = resolvePayloadPath(payload);
    if (fromDs) return fromDs;
  } catch {
    /* ignore */
  }
  return { folder: `${homePath()}/Documents`, select: null };
}

function deepCopy(srcPath, destFolder) {
  const node = getNode(srcPath);
  if (!node) return null;
  if (parentOf(srcPath) === normalizePath(destFolder)) return duplicatePath(srcPath);

  const name = uniqueName(destFolder, node.name);
  const dest = joinPath(destFolder, name);

  if (node.type === "folder") {
    mkdir(dest);
    for (const child of node.children || []) deepCopy(joinPath(srcPath, child), dest);
    return dest;
  }

  if (node.type === "app") {
    return duplicatePath(srcPath);
  }

  writeFile(dest, {
    name,
    mime: node.mime || "application/octet-stream",
    content: node.content ?? null,
    contentUrl: node.contentUrl,
  });
  if (node.tags) setTags(dest, [...node.tags]);
  return dest;
}

function emptyStateHtml({ icon, title, body }) {
  return `
    <div class="gg-finder-empty">
      <div class="gg-finder-empty-icon" aria-hidden="true">${esc(icon)}</div>
      <h2>${esc(title)}</h2>
      <p>${esc(body)}</p>
    </div>`;
}

export function mountFinder(root, api = {}) {
  installStyles();
  ensureVolumes();

  const prefs = loadPrefs();
  const initial = defaultPathFromPayload(root, api);
  let currentPath = initial.folder;
  let virtualLoc = null; // recents | airdrop | icloud | network | tag:<id>
  let activeTag = null;
  let history = [{ path: currentPath, virtual: null, tag: null }];
  let historyIndex = 0;
  let selected = new Set(initial.select ? [initial.select] : []);
  let lastItemClickPath = "";
  let lastItemClickAt = 0;
  let query = "";
  let viewMode = prefs.view || "icon";
  let sortKey = prefs.sort || "name";
  let sortDir = prefs.sortDir || 1;
  let sidebarOpen = prefs.sidebar !== false;
  let previewOpen = prefs.preview === true;
  let searchOpen = false;
  let columnPaths = [];
  let renaming = null;
  const home = homePath();
  const homeName = home.split("/").filter(Boolean).pop() || "Home";
  let tabs = [
    { id: "home-a", label: `${homeName}_`, path: home },
    { id: "home-b", label: `${homeName}_`, path: home },
    { id: "home", label: homeName, path: home },
    { id: "documents", label: "Documents", path: `${home}/Documents` },
  ];
  let activeTabId = "documents";

  root.tabIndex = 0;
  root.innerHTML = `
    <div class="gg-app gg-finder" data-finder>
      <div class="gg-finder-body">
        <aside class="gg-finder-sidebar ${sidebarOpen ? "" : "collapsed"}" data-sidebar></aside>
        <div class="gg-finder-main">
          <div class="gg-toolbar gg-finder-chrome">
            <div class="gg-finder-nav-pill" role="group" aria-label="History">
              <button type="button" class="gg-finder-tool-btn" data-back title="Back" aria-label="Back">${ICONS.back}</button>
              <span class="gg-finder-nav-sep" aria-hidden="true"></span>
              <button type="button" class="gg-finder-tool-btn" data-forward title="Forward" aria-label="Forward">${ICONS.forward}</button>
            </div>
            <span class="gg-finder-title" data-title data-drag></span>
            <span class="gg-finder-spacer" data-drag></span>
            <div class="gg-seg gg-finder-view-seg" data-views aria-label="View mode">
              <button type="button" data-view="icon" title="Icons" aria-label="Icons">${ICONS.icons}</button>
              <button type="button" data-view="list" title="List" aria-label="List">${ICONS.list}</button>
              <button type="button" data-view="column" title="Columns" aria-label="Columns">${ICONS.columns}</button>
              <button type="button" data-view="gallery" title="Gallery" aria-label="Gallery">${ICONS.gallery}</button>
            </div>
            <button type="button" class="gg-finder-tool-btn gg-finder-tool-solo" data-sort title="Group" aria-label="Group">${ICONS.group}<span class="gg-finder-mini-chev">${ICONS.chevron}</span></button>
            <div class="gg-finder-action-pill" role="group" aria-label="Actions">
              <button type="button" class="gg-finder-tool-btn" data-share title="Share" aria-label="Share">${ICONS.share}</button>
              <button type="button" class="gg-finder-tool-btn" data-tag-btn title="Tags" aria-label="Tags">${ICONS.tag}</button>
              <button type="button" class="gg-finder-tool-btn" data-more title="More" aria-label="More">${ICONS.more}</button>
            </div>
            <button type="button" class="gg-finder-tool-btn gg-finder-search-btn" data-search-toggle title="Search" aria-label="Search">${ICONS.search}</button>
            <label class="gg-finder-search hidden" data-search-wrap>
              <span class="gg-finder-search-icon" aria-hidden="true">${ICONS.search}</span>
              <input class="gg-input" data-search type="search" placeholder="Search" autocomplete="off" spellcheck="false">
            </label>
          </div>
          <div class="gg-finder-tabs" data-tabs></div>
          <div class="gg-finder-stage">
            <div class="gg-finder-content" data-content tabindex="0"></div>
            <aside class="gg-finder-preview ${previewOpen ? "" : "hidden"}" data-preview></aside>
          </div>
          <div class="gg-finder-status gg-status-bar">
            <span data-status></span>
            <span data-selection-status></span>
          </div>
        </div>
      </div>
      <div data-modal-host></div>
    </div>
  `;

  const shell = root.querySelector("[data-finder]");
  const sidebarEl = root.querySelector("[data-sidebar]");
  const tabsEl = root.querySelector("[data-tabs]");
  const contentEl = root.querySelector("[data-content]");
  const previewEl = root.querySelector("[data-preview]");
  const titleEl = root.querySelector("[data-title]");
  const statusEl = root.querySelector("[data-status]");
  const selStatusEl = root.querySelector("[data-selection-status]");
  const searchEl = root.querySelector("[data-search]");
  const modalHost = root.querySelector("[data-modal-host]");

  function persistPrefs() {
    savePrefs({ view: viewMode, sort: sortKey, sortDir, sidebar: sidebarOpen, preview: previewOpen });
  }

  function buildColumnChain(path) {
    const parts = normalizePath(path).split("/").filter(Boolean);
    const chain = ["/"];
    let acc = "";
    for (const part of parts) {
      acc = joinPath(acc || "/", part);
      chain.push(acc);
    }
    return chain;
  }

  columnPaths = buildColumnChain(currentPath);

  function locationTitle() {
    if (activeTag) {
      const t = TAG_COLORS.find((x) => x.id === activeTag);
      return t ? t.label : "Tags";
    }
    if (virtualLoc === "recents") return "Recents";
    if (virtualLoc === "shared") return "Shared";
    if (virtualLoc === "airdrop") return "AirDrop";
    if (virtualLoc === "icloud") return "iCloud Drive";
    if (virtualLoc === "timemachine") return "Time Machine";
    if (virtualLoc === "network") return "Network";
    if (query.trim()) return "Search";
    const node = getNode(currentPath);
    if (currentPath === "/") return "Macintosh HD";
    if (normalizePath(currentPath) === normalizePath(home)) return homeName;
    return node?.name || "Finder";
  }

  function setTitle() {
    api.setTitle?.(locationTitle());
  }

  function pushHistory(path, virtual = null, tag = null) {
    const cur = history[historyIndex];
    if (cur && cur.path === path && cur.virtual === virtual && cur.tag === tag) return;
    history = history.slice(0, historyIndex + 1);
    history.push({ path, virtual, tag });
    historyIndex = history.length - 1;
  }

  function navigate(path, { push = true, virtual = null, tag = null } = {}) {
    virtualLoc = virtual;
    activeTag = tag;
    query = "";
    if (searchEl && searchEl.value) searchEl.value = "";

    if (virtual || tag) {
      currentPath = path || homePath();
      selected.clear();
      if (push) pushHistory(currentPath, virtual, tag);
      columnPaths = buildColumnChain(currentPath);
      render();
      return;
    }

    if (path === "/Volumes" && !getNode(path)) mkdir("/Volumes");
    const folder = getNode(path);
    if (!folder) {
      showDesktopToast("Location unavailable");
      return;
    }
    if (folder.type !== "folder") {
      openItem(path);
      return;
    }
    currentPath = normalizePath(path);
    selected.clear();
    if (push) pushHistory(currentPath, null, null);
    columnPaths = buildColumnChain(currentPath);
    render();
  }

  function applyPayload(payload) {
    const resolved = resolvePayloadPath(payload);
    if (!resolved) return;
    virtualLoc = null;
    activeTag = null;
    query = "";
    if (searchEl) searchEl.value = "";
    currentPath = normalizePath(resolved.folder);
    selected.clear();
    if (resolved.select) selected.add(resolved.select);
    pushHistory(currentPath, null, null);
    columnPaths = buildColumnChain(currentPath);
    render();
  }

  function sortItems(items) {
    items.sort((a, b) => {
      if (a.type === "folder" && b.type !== "folder") return -1;
      if (a.type !== "folder" && b.type === "folder") return 1;
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      else if (sortKey === "kind") cmp = fileKind(a).localeCompare(fileKind(b));
      else if (sortKey === "size") cmp = byteSize(a) - byteSize(b);
      else if (sortKey === "date") cmp = (a.mtime || 0) - (b.mtime || 0);
      return cmp * sortDir;
    });
    return items;
  }

  function itemsByTag(tagId) {
    return sortItems(searchVFS(tagId).filter((n) => (n.tags || []).includes(tagId)));
  }

  function recentItems() {
    const items = getRecents()
      .map((p) => {
        const node = getNode(p);
        return node ? { path: p, ...node } : null;
      })
      .filter(Boolean);
    return sortItems(items);
  }

  function currentItems() {
    if (activeTag) return itemsByTag(activeTag);
    if (virtualLoc === "recents") return recentItems();
    if (virtualLoc === "shared") return [];
    if (virtualLoc === "airdrop") return [];
    if (virtualLoc === "icloud") return sortItems(icloudItems().map((n) => ({ ...n })));
    if (virtualLoc === "timemachine") return [];
    if (virtualLoc === "network") return [];

    let items = query.trim() ? searchVFS(query).map((n) => ({ ...n })) : listDir(currentPath);
    return sortItems(items);
  }

  function isVirtualBrowse() {
    return !!(virtualLoc || activeTag);
  }

  function canMutate() {
    return !isVirtualBrowse();
  }

  function primarySelected() {
    const paths = [...selected];
    return paths.length ? paths[paths.length - 1] : null;
  }

  function selectOnly(path, { additive = false } = {}) {
    if (!additive) selected.clear();
    if (path) {
      if (additive && selected.has(path)) selected.delete(path);
      else selected.add(path);
    }
  }

  function openItem(path) {
    if (String(path).startsWith("__icloud__/")) {
      if (path.includes("Receipts")) {
        showDesktopToast("Receipts — empty folder");
        return;
      }
      openDesktopApp("preview", { path });
      return;
    }
    if (String(path).startsWith("__cloud__") || String(path).startsWith("__airdrop__")) {
      showDesktopToast("Waiting for nearby devices…");
      return;
    }
    const node = getNode(path);
    if (!node) return;
    addRecent(path);
    if (node.type === "folder") {
      navigate(path);
      return;
    }
    if (node.type === "app") {
      if (node.appId) openDesktopApp(node.appId);
      return;
    }
    const file = readFile(path);
    const name = file?.name || "";
    const mime = file?.mime || "";
    if (mime.startsWith("text/") || mime.includes("markdown") || /\.(txt|md|json|csv|log)$/i.test(name)) {
      openDesktopApp("textedit", { path, content: file.content || "" });
      return;
    }
    if (mime.startsWith("image/") || mime.includes("pdf") || /\.(png|jpe?g|gif|webp|svg|pdf|heic)$/i.test(name)) {
      openDesktopApp("preview", { path });
      return;
    }
    if (mime.startsWith("audio/") || /\.(mp3|wav|aac|m4a)$/i.test(name)) {
      openDesktopApp("music", { path });
      return;
    }
    // Every file should be openable from Finder. TextEdit provides a safe,
    // inspectable fallback for unknown extensions instead of making a double
    // click appear to do nothing.
    openDesktopApp("textedit", {
      path,
      title: name || "Untitled",
      content: file?.content || `This file has no native preview yet.\n\nName: ${name || path}\nType: ${mime || "Unknown"}`,
    });
  }

  function openWithMenu(path) {
    const node = getNode(path);
    if (!node) return;
    const apps = [
      { id: "preview", label: "Preview" },
      { id: "textedit", label: "TextEdit" },
      { id: "notes", label: "Notes" },
      { id: "safari", label: "Safari" },
    ];
    showContextMenu(240, 180, apps.map((a) => ({
      id: a.id,
      label: a.label,
      action: () => {
        addRecent(path);
        openDesktopApp(a.id, { path, content: node.content || "" });
      },
    })));
  }

  function newFolder() {
    if (!canMutate()) {
      showDesktopToast("Can't create folders here");
      return;
    }
    const name = uniqueName(currentPath, "Untitled Folder");
    const path = joinPath(currentPath, name);
    mkdir(path);
    pushUndo(UNDO_SCOPE, {
      undo: () => { moveToTrash(path); render(); },
      redo: () => { mkdir(path); render(); },
    });
    selected.clear();
    selected.add(path);
    renaming = path;
    showDesktopToast(`Created “${name}”`);
    render();
  }

  function trashSelected() {
    const paths = [...selected].filter((p) => !isProtected(p) && getNode(p));
    if (!paths.length) {
      showDesktopToast("Nothing to move to Trash");
      return;
    }
    for (const p of paths) moveToTrash(p);
    pushUndo(UNDO_SCOPE, {
      undo: () => showDesktopToast("Restore items from the Trash app"),
      redo: () => {},
    });
    selected.clear();
    showDesktopToast(paths.length === 1 ? "Moved to Trash" : `Moved ${paths.length} items to Trash`);
    render();
  }

  function duplicateSelected() {
    const paths = [...selected];
    const created = [];
    for (const p of paths) {
      const dest = duplicatePath(p);
      if (dest) created.push(dest);
    }
    if (!created.length) return;
    selected.clear();
    created.forEach((p) => selected.add(p));
    pushUndo(UNDO_SCOPE, {
      undo: () => { created.forEach((p) => moveToTrash(p)); render(); },
      redo: () => { paths.forEach((p) => duplicatePath(p)); render(); },
    });
    showDesktopToast(created.length === 1 ? "Duplicated" : `Duplicated ${created.length} items`);
    render();
  }

  function copySelected(cut = false) {
    const paths = [...selected];
    if (!paths.length) return;
    setClipboard({ mode: cut ? "cut" : "copy", paths });
    showDesktopToast(cut ? "Ready to move" : "Copied");
  }

  function pasteClipboard() {
    const clip = getClipboard();
    if (!clip?.paths?.length || !canMutate()) return;
    const created = [];
    for (const src of clip.paths) {
      const dest = deepCopy(src, currentPath);
      if (dest) {
        created.push(dest);
        if (clip.mode === "cut" && !isProtected(src) && getNode(src)) moveToTrash(src);
      }
    }
    if (clip.mode === "cut") setClipboard(null);
    selected.clear();
    created.forEach((p) => selected.add(p));
    showDesktopToast(clip.mode === "cut" ? "Moved" : `Pasted ${created.length} item${created.length === 1 ? "" : "s"}`);
    render();
  }

  function applyTags(paths, tagId) {
    for (const p of paths) {
      const node = getNode(p);
      if (!node) continue;
      const tags = new Set(node.tags || []);
      if (tags.has(tagId)) tags.delete(tagId);
      else tags.add(tagId);
      setTags(p, [...tags]);
    }
    render();
  }

  function startInlineRename(path) {
    const target = root.querySelector(`[data-rename="${CSS.escape(path)}"]`);
    if (!target) return;
    const original = getNode(path)?.name || target.textContent;
    target.contentEditable = "true";
    target.focus();
    const range = document.createRange();
    range.selectNodeContents(target);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    const finish = (commit) => {
      target.contentEditable = "false";
      target.removeEventListener("keydown", onKey);
      target.removeEventListener("blur", onBlur);
      renaming = null;
      if (!commit) {
        target.textContent = original;
        return;
      }
      const next = target.textContent.trim().replace(/[/:]/g, "-");
      const node = getNode(path);
      if (!next || !node || next === node.name) {
        render();
        return;
      }
      try {
        const dest = renamePath(path, next);
        selected.clear();
        if (dest) selected.add(dest);
        pushUndo(UNDO_SCOPE, {
          undo: () => { try { renamePath(dest, node.name); render(); } catch {} },
          redo: () => { try { renamePath(joinPath(parentOf(dest), node.name), next); render(); } catch {} },
        });
        showDesktopToast(`Renamed to “${next}”`);
      } catch (err) {
        showDesktopToast(err.message || "Rename failed");
      }
      render();
    };

    const onKey = (e) => {
      e.stopPropagation();
      if (e.key === "Enter") { e.preventDefault(); finish(true); }
      else if (e.key === "Escape") { e.preventDefault(); finish(false); }
    };
    const onBlur = () => finish(true);
    target.addEventListener("keydown", onKey);
    target.addEventListener("blur", onBlur);
  }

  function closeModal() {
    modalHost.innerHTML = "";
  }

  function showQuickLook() {
    const path = primarySelected();
    if (!path) return;
    const node = resolveBrowseNode(path);
    if (!node) return;
    const media = mediaPreview(node);
    let body;
    if (media) body = media;
    else if (node.type === "file" && typeof node.content === "string") body = `<pre>${esc(node.content.slice(0, 8000))}</pre>`;
    else body = `<div class="gg-finder-bigicon">${fileIconHtml(node)}</div>`;

    modalHost.innerHTML = `
      <div class="gg-finder-modal-backdrop" data-backdrop>
        <div class="gg-finder-modal" role="dialog" aria-label="Quick Look">
          <h2>${esc(node.name)}</h2>
          <div class="gg-muted">${esc(fileKind(node))} · ${esc(formatSize(node))}</div>
          <div class="ql-body">${body}</div>
          <div class="actions">
            <button type="button" class="gg-btn" data-ql-close>Close</button>
            <button type="button" class="gg-btn primary" data-ql-open>Open</button>
          </div>
        </div>
      </div>`;
    modalHost.querySelector("[data-backdrop]").addEventListener("click", (e) => {
      if (e.target.hasAttribute("data-backdrop")) closeModal();
    });
    modalHost.querySelector("[data-ql-close]").addEventListener("click", closeModal);
    modalHost.querySelector("[data-ql-open]").addEventListener("click", () => {
      closeModal();
      openItem(path);
    });
  }

  function showBatchRename() {
    const paths = [...selected].filter((p) => getNode(p));
    if (paths.length < 2) {
      showDesktopToast("Select multiple items to batch rename");
      return;
    }
    modalHost.innerHTML = `
      <div class="gg-finder-modal-backdrop" data-backdrop>
        <div class="gg-finder-modal" role="dialog">
          <h2>Batch Rename</h2>
          <p class="gg-muted">Apply a prefix, suffix, or replace text across ${paths.length} items.</p>
          <div class="gg-stack" style="margin-top:12px">
            <select class="gg-select" data-br-mode>
              <option value="replace">Replace text</option>
              <option value="prefix">Add prefix</option>
              <option value="suffix">Add suffix</option>
              <option value="format">Format (name-##)</option>
            </select>
            <input class="gg-input" data-br-a placeholder="Find / Prefix / Base name" />
            <input class="gg-input" data-br-b placeholder="Replace with / Suffix" />
          </div>
          <div class="gg-finder-batch-list" data-br-preview></div>
          <div class="actions">
            <button type="button" class="gg-btn" data-br-cancel>Cancel</button>
            <button type="button" class="gg-btn primary" data-br-apply>Rename</button>
          </div>
        </div>
      </div>`;

    const modeEl = modalHost.querySelector("[data-br-mode]");
    const aEl = modalHost.querySelector("[data-br-a]");
    const bEl = modalHost.querySelector("[data-br-b]");
    const prevEl = modalHost.querySelector("[data-br-preview]");

    function computeNames() {
      const mode = modeEl.value;
      const a = aEl.value;
      const b = bEl.value;
      return paths.map((p, i) => {
        const node = getNode(p);
        let next = node.name;
        if (mode === "replace" && a) next = node.name.split(a).join(b);
        else if (mode === "prefix") next = `${a}${node.name}`;
        else if (mode === "suffix") {
          const dot = node.name.lastIndexOf(".");
          if (dot > 0 && node.type === "file") next = `${node.name.slice(0, dot)}${b}${node.name.slice(dot)}`;
          else next = `${node.name}${b}`;
        } else if (mode === "format") {
          const base = a || "Item";
          const n = String(i + 1).padStart(2, "0");
          const ext = node.type === "file" && node.name.includes(".") ? node.name.slice(node.name.lastIndexOf(".")) : "";
          next = `${base}-${n}${ext}`;
        }
        next = next.replace(/[/:]/g, "-").trim() || node.name;
        return { path: p, from: node.name, to: next };
      });
    }

    function refreshPreview() {
      prevEl.innerHTML = computeNames()
        .map((r) => `<div class="row"><span class="old">${esc(r.from)}</span><span>→ ${esc(r.to)}</span></div>`)
        .join("");
    }

    modeEl.addEventListener("change", refreshPreview);
    aEl.addEventListener("input", refreshPreview);
    bEl.addEventListener("input", refreshPreview);
    refreshPreview();

    modalHost.querySelector("[data-backdrop]").addEventListener("click", (e) => {
      if (e.target.hasAttribute("data-backdrop")) closeModal();
    });
    modalHost.querySelector("[data-br-cancel]").addEventListener("click", closeModal);
    modalHost.querySelector("[data-br-apply]").addEventListener("click", () => {
      const rows = computeNames();
      const done = [];
      for (const r of rows) {
        if (r.from === r.to) continue;
        try {
          const dest = renamePath(r.path, r.to);
          done.push(dest);
        } catch (err) {
          showDesktopToast(err.message || "Rename failed");
        }
      }
      selected.clear();
      done.forEach((p) => selected.add(p));
      closeModal();
      showDesktopToast(`Renamed ${done.length} items`);
      render();
    });
  }

  function sidebarRow(item, { active, attrs }) {
    const isTag = !!item.tagColor;
    const label = item.homeLabel ? homeName : item.label;
    return `
      <button type="button" class="gg-list-item ${active ? "active" : ""}" ${attrs}>
        ${
          isTag
            ? `<span class="si tag-dot" style="background:${item.tagColor}"></span>`
            : `<span class="si line-icon">${sideIcon(item.icon)}</span>`
        }
        <span class="label">${esc(label)}</span>
      </button>`;
  }

  function renderSidebar() {
    const pinActive = (pin) => !activeTag && virtualLoc === pin.virtual;
    const favActive = (fav) => {
      if (activeTag || virtualLoc) return false;
      return normalizePath(fav.path()) === normalizePath(currentPath);
    };
    const locActive = (loc) => {
      if (activeTag) return false;
      if (loc.virtual) return virtualLoc === loc.virtual;
      return !virtualLoc && normalizePath(loc.path()) === normalizePath(currentPath);
    };

    sidebarEl.innerHTML = `
      <div class="gg-finder-side-section">
        ${PINNED.map((pin) =>
          sidebarRow(pin, {
            active: pinActive(pin),
            attrs: `data-pin="${esc(pin.id)}"`,
          })
        ).join("")}
      </div>
      <div class="gg-sidebar-label">Favorites</div>
      ${FAVORITES.map((fav) =>
        sidebarRow(fav, {
          active: favActive(fav),
          attrs: `data-fav="${esc(fav.id)}"`,
        })
      ).join("")}
      <div class="gg-sidebar-label">Locations</div>
      ${LOCATIONS.map((loc) =>
        sidebarRow(loc, {
          active: locActive(loc),
          attrs: `data-loc="${esc(loc.id)}"`,
        })
      ).join("")}
      <div class="gg-sidebar-label">Tags</div>
      ${SIDEBAR_TAGS.map((t) =>
        sidebarRow(
          { label: t.label, tagColor: t.color },
          {
            active: activeTag === t.id,
            attrs: `data-side-tag="${esc(t.id)}"`,
          }
        )
      ).join("")}
    `;
  }

  function syncActiveTab() {
    const match = tabs.find((t) => {
      if (t.virtual) return virtualLoc === t.virtual && !activeTag;
      if (activeTag || virtualLoc) return false;
      return normalizePath(t.path) === normalizePath(currentPath);
    });
    if (match) activeTabId = match.id;
  }

  function renderTabs() {
    syncActiveTab();
    tabsEl.innerHTML = `
      ${tabs
        .map(
          (t) =>
            `<button type="button" class="gg-finder-tab ${t.id === activeTabId ? "active" : ""}" data-tab="${esc(t.id)}"><span class="tab-label">${esc(t.label)}</span></button>`
        )
        .join("")}
      <button type="button" class="gg-finder-tab-new" data-new-tab title="New Tab" aria-label="New Tab">+</button>`;
  }

  function renderTitle() {
    titleEl.textContent = locationTitle() || homeName;
  }

  function renderVirtualEmpty() {
    if (virtualLoc === "shared") {
      return emptyStateHtml({
        icon: "📁",
        title: "No Shared Items",
        body: "Shared folders and files from iCloud and people you collaborate with will appear here.",
      });
    }
    if (virtualLoc === "airdrop") {
      return emptyStateHtml({
        icon: "↗",
        title: "No AirDrop devices",
        body: "Make sure Wi‑Fi and Bluetooth are on. Nearby Macs and iPhones will appear here when AirDrop is set to Everyone or Contacts Only.",
      });
    }
    if (virtualLoc === "network") {
      return emptyStateHtml({
        icon: "◎",
        title: "No network volumes",
        body: "Connected servers and shared computers will appear here. Choose Go → Connect to Server to browse a location.",
      });
    }
    if (virtualLoc === "timemachine") {
      return emptyStateHtml({
        icon: "⏱",
        title: "No Time Machine backups",
        body: "Connect a backup disk or network volume to use Time Machine.",
      });
    }
    if (virtualLoc === "recents") {
      return emptyStateHtml({
        icon: "◷",
        title: "No Recent Items",
        body: "Files and folders you open will show up here for quick access.",
      });
    }
    if (activeTag) {
      const t = TAG_COLORS.find((x) => x.id === activeTag);
      return emptyStateHtml({
        icon: "●",
        title: `No ${t?.label || ""} items`,
        body: "Tag files from the preview pane or contextual menu, then find them here.",
      });
    }
    return emptyStateHtml({
      icon: "📁",
      title: "Folder is empty",
      body: "Drop files here or create a new folder to get started.",
    });
  }

  function renderIcons(items) {
    if (!items.length) {
      contentEl.innerHTML = query
        ? emptyStateHtml({
            icon: "⌕",
            title: "No results",
            body: `Nothing matched “${query}”. Try a different name, kind, or tag.`,
          })
        : renderVirtualEmpty();
      return;
    }
    contentEl.innerHTML = `
      <div class="gg-finder-icons">
        ${items
          .map((item) => {
            const selectedOn = selected.has(item.path);
            const dot = statusDotColor(item);
            return `
            <button type="button" class="gg-finder-icon ${selectedOn ? "selected" : ""}"
              data-path="${esc(item.path)}" draggable="${item.virtual ? "false" : "true"}">
              <span class="thumb">${thumbHtml(item)}</span>
              <span class="label">
                <i class="status-dot" style="background:${dot}" aria-hidden="true"></i>
                <span class="name-text" data-rename="${esc(item.path)}">${esc(item.name)}</span>
              </span>
            </button>`;
          })
          .join("")}
      </div>`;
  }

  function renderList(items) {
    if (!items.length) {
      contentEl.innerHTML = query
        ? emptyStateHtml({
            icon: "⌕",
            title: "No results",
            body: `Nothing matched “${query}”.`,
          })
        : renderVirtualEmpty();
      return;
    }
    const cols = [
      { key: "name", label: "Name" },
      { key: "date", label: "Date Modified" },
      { key: "size", label: "Size" },
      { key: "kind", label: "Kind" },
    ];
    contentEl.innerHTML = `
      <table class="gg-finder-list">
        <thead><tr>
          ${cols
            .map(
              (c) =>
                `<th data-sort-col="${c.key}" class="${sortKey === c.key ? "sorted" : ""}">${esc(c.label)}${
                  sortKey === c.key ? (sortDir > 0 ? " ▲" : " ▼") : ""
                }</th>`
            )
            .join("")}
        </tr></thead>
        <tbody>
          ${items
            .map(
              (item) => `
              <tr data-path="${esc(item.path)}" class="${selected.has(item.path) ? "selected" : ""}" draggable="${item.virtual ? "false" : "true"}">
                <td>
                  <span class="name-cell">
                    ${fileIconHtml(item)}
                    <span class="label" data-rename="${esc(item.path)}">${esc(item.name)}</span>
                    ${(item.tags || []).length ? `<span class="tag-row">${(item.tags || []).map((tid) => {
                      const t = TAG_COLORS.find((x) => x.id === tid);
                      return t ? `<i class="mini-tag" style="background:${t.color}"></i>` : "";
                    }).join("")}</span>` : ""}
                  </span>
                </td>
                <td>${esc(formatDate(item.mtime || Date.now() - 86400000))}</td>
                <td>${esc(formatSize(item))}</td>
                <td>${esc(fileKind(item))}</td>
              </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
  }

  function renderColumns() {
    if (isVirtualBrowse()) {
      const items = currentItems();
      if (!items.length) {
        contentEl.innerHTML = renderVirtualEmpty();
        return;
      }
      contentEl.innerHTML = `
        <div class="gg-finder-columns">
          <div class="gg-finder-col" data-col="virtual">
            ${items
              .map((item) => {
                const active = selected.has(item.path);
                return `
                  <button type="button" class="gg-list-item ${active ? "active" : ""}"
                    data-path="${esc(item.path)}">
                    ${fileIconHtml(item)}
                    <span style="flex:1;overflow:hidden;text-overflow:ellipsis">${esc(item.name)}</span>
                    ${item.type === "folder" ? '<span class="chev">›</span>' : ""}
                  </button>`;
              })
              .join("")}
          </div>
        </div>`;
      return;
    }
    const chain = columnPaths.length ? columnPaths : buildColumnChain(currentPath);
    contentEl.innerHTML = `
      <div class="gg-finder-columns">
        ${chain
          .map((colPath, colIndex) => {
            const items = listDir(colPath);
            const next = chain[colIndex + 1];
            return `
              <div class="gg-finder-col" data-col="${esc(colPath)}">
                ${
                  items.length
                    ? items
                        .map((item) => {
                          const active = selected.has(item.path) || next === item.path;
                          return `
                            <button type="button" class="gg-list-item ${active ? "active" : ""}"
                              data-path="${esc(item.path)}" data-col-index="${colIndex}" draggable="true">
                              ${fileIconHtml(item)}
                              <span style="flex:1;overflow:hidden;text-overflow:ellipsis">${esc(item.name)}</span>
                              ${item.type === "folder" ? '<span class="chev">›</span>' : ""}
                            </button>`;
                        })
                        .join("")
                    : `<div class="gg-finder-col-empty">Empty</div>`
                }
              </div>`;
          })
          .join("")}
      </div>`;
  }

  function renderGallery(items) {
    if (!items.length) {
      contentEl.innerHTML = renderVirtualEmpty();
      return;
    }
    const focus = primarySelected() || items[0].path;
    if (!selected.size) selected.add(focus);
    const node = resolveBrowseNode(focus) || items.find((i) => i.path === focus);
    const media = mediaPreview(node);
    contentEl.innerHTML = `
      <div class="gg-finder-gallery">
        <div class="gg-finder-gallery-stage">
          <div class="big">${media || thumbHtml(node, { large: true })}</div>
        </div>
        <div class="gg-finder-gallery-strip" role="listbox" aria-label="Gallery items">
          ${items
            .map(
              (item) => `
              <button type="button" class="gg-finder-gallery-thumb ${selected.has(item.path) ? "active" : ""}"
                data-path="${esc(item.path)}" role="option" aria-selected="${selected.has(item.path)}" title="${esc(item.name)}">
                <span class="strip-thumb">${mediaPreview(item) || thumbHtml(item)}</span>
              </button>`
            )
            .join("")}
        </div>
      </div>`;
  }

  function resolveBrowseNode(path) {
    if (!path) return null;
    if (String(path).startsWith("__icloud__/")) {
      return icloudItems().find((n) => n.path === path) || null;
    }
    return getNode(path);
  }

  function renderPreview() {
    if (!previewOpen) {
      previewEl.innerHTML = "";
      return;
    }
    const path = primarySelected();
    if (!path || String(path).startsWith("__airdrop__")) {
      previewEl.innerHTML = `
        <div class="gg-finder-preview-empty">
          <div class="pv-placeholder" aria-hidden="true">ⓘ</div>
          <p>Select a file or folder to preview</p>
        </div>`;
      return;
    }
    const node = resolveBrowseNode(path);
    if (!node) {
      previewEl.innerHTML = `
        <div class="gg-finder-preview-empty">
          <p>No selection</p>
        </div>`;
      return;
    }
    const media = mediaPreview(node);
    const tags = node.tags || [];
    const kindLine = `${fileKind(node)}${node.type === "file" ? ` — ${formatSize(node)}` : ""}`;
    previewEl.innerHTML = `
      <div class="pv-header">
        <div class="${media ? "pv-media pv-media-sm" : "pv-icon pv-icon-sm"}">${media || thumbHtml(node)}</div>
        <div class="pv-header-text">
          <h3>${esc(node.name)}</h3>
          <div class="pv-kind">${esc(kindLine)}</div>
        </div>
      </div>
      <div class="pv-section-label">Information</div>
      <div class="pv-meta">
        <div><span>Created</span><strong>${esc(formatDate(node.ctime || Date.now() - 7 * 86400000))}</strong></div>
        <div><span>Modified</span><strong>${esc(formatDate(node.mtime || Date.now() - 86400000))}</strong></div>
        <div><span>Last opened</span><strong>${esc(formatDate(node.atime || node.mtime || Date.now() - 3600000))}</strong></div>
        <div><span>Where</span><strong>${esc(virtualLoc === "icloud" ? "iCloud Drive" : parentOf(path))}</strong></div>
      </div>
      <button type="button" class="pv-show-more" data-show-more>Show More</button>
      <div class="pv-section-label">Tags</div>
      <div class="pv-tags">
        <button type="button" class="gg-chip pv-add-tag" data-add-tags>Add Tags…</button>
        ${TAG_COLORS.map((t) => {
          const on = tags.includes(t.id);
          return `<button type="button" class="gg-chip ${on ? "on" : ""}" data-tag="${t.id}" style="${
            on ? `background:${t.color};color:#111;border-color:transparent` : ""
          }" title="${esc(t.label)}">${esc(t.label)}</button>`;
        }).join("")}
      </div>
      <div class="pv-quick-actions">
        <button type="button" class="pv-qa" data-qa="rotate" title="Rotate Left"><span class="pv-qa-icon">↺</span><span>Rotate Left</span></button>
        <button type="button" class="pv-qa" data-qa="markup" title="Markup"><span class="pv-qa-icon">✎</span><span>Markup</span></button>
        <button type="button" class="pv-qa" data-qa="more" title="More"><span class="pv-qa-icon">⋯</span><span>More…</span></button>
      </div>
      ${
        node.type === "file" && typeof node.content === "string" && !(node.mime || "").startsWith("image/")
          ? `<div class="pv-text">${esc(node.content.slice(0, 1200))}</div>`
          : ""
      }
    `;
  }

  function updateChrome() {
    root.querySelector("[data-back]").disabled = historyIndex <= 0;
    root.querySelector("[data-forward]").disabled = historyIndex >= history.length - 1;
    root.querySelectorAll("[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewMode);
    });
    const items = currentItems();
    const label = locationTitle();
    statusEl.textContent = `${items.length} item${items.length === 1 ? "" : "s"}${label && isVirtualBrowse() ? ` · ${label}` : ""}`;
    selStatusEl.textContent = selected.size ? `${selected.size} selected` : "";
    setTitle();
  }

  function syncSelectionUI() {
    contentEl.querySelectorAll("[data-path]").forEach((row) => {
      const on = selected.has(row.dataset.path);
      row.classList.toggle("selected", on);
      row.classList.toggle("active", on);
      if (row.hasAttribute("role")) row.setAttribute("aria-selected", on ? "true" : "false");
    });
    renderPreview();
    updateChrome();
  }

  function render() {
    sidebarEl.classList.toggle("collapsed", !sidebarOpen);
    previewEl.classList.toggle("hidden", !previewOpen);
    renderSidebar();
    renderTabs();
    renderTitle();
    const items = currentItems();
    if (viewMode === "list") renderList(items);
    else if (viewMode === "column") renderColumns();
    else if (viewMode === "gallery") renderGallery(items);
    else renderIcons(items);
    renderPreview();
    updateChrome();
    if (renaming) {
      const path = renaming;
      renaming = null;
      queueMicrotask(() => startInlineRename(path));
    }
  }

  root.querySelector("[data-more]").addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    showContextMenu(rect.left, rect.bottom + 4, [
      { id: "sidebar", label: sidebarOpen ? "Hide Sidebar" : "Show Sidebar", action: () => { sidebarOpen = !sidebarOpen; persistPrefs(); render(); } },
      { id: "preview", label: previewOpen ? "Hide Preview" : "Show Preview", action: () => { previewOpen = !previewOpen; persistPrefs(); render(); } },
      { id: "newfolder", label: "New Folder", action: newFolder, disabled: !canMutate() },
      "-",
      { id: "info", label: "Get Info", action: () => showDesktopToast("Get Info") },
    ]);
  });
  root.querySelector("[data-search-toggle]")?.addEventListener("click", () => {
    searchOpen = !searchOpen;
    const wrap = root.querySelector("[data-search-wrap]");
    const btn = root.querySelector("[data-search-toggle]");
    wrap?.classList.toggle("hidden", !searchOpen);
    btn?.classList.toggle("active", searchOpen);
    if (searchOpen) searchEl?.focus();
    else {
      query = "";
      if (searchEl) searchEl.value = "";
      render();
    }
  });
  root.querySelector("[data-tag-btn]").addEventListener("click", () => {
    const path = primarySelected();
    if (!path) { showDesktopToast("Select an item to tag"); return; }
    const node = getNode(path);
    const rect = root.querySelector("[data-tag-btn]").getBoundingClientRect();
    showContextMenu(rect.left, rect.bottom + 4, TAG_COLORS.map((t) => ({
      id: t.id,
      label: t.label,
      action: () => { setTags(path, [t.id]); render(); },
    })));
  });
  root.querySelector("[data-back]").addEventListener("click", () => {
    if (historyIndex <= 0) return;
    historyIndex -= 1;
    const e = history[historyIndex];
    currentPath = e.path;
    virtualLoc = e.virtual;
    activeTag = e.tag || null;
    selected.clear();
    columnPaths = buildColumnChain(currentPath);
    render();
  });
  root.querySelector("[data-forward]").addEventListener("click", () => {
    if (historyIndex >= history.length - 1) return;
    historyIndex += 1;
    const e = history[historyIndex];
    currentPath = e.path;
    virtualLoc = e.virtual;
    activeTag = e.tag || null;
    selected.clear();
    columnPaths = buildColumnChain(currentPath);
    render();
  });
  root.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      viewMode = btn.dataset.view;
      persistPrefs();
      render();
    });
  });
  tabsEl.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn) {
      const tab = tabs.find((t) => t.id === tabBtn.dataset.tab);
      if (!tab) return;
      activeTabId = tab.id;
      if (tab.virtual) navigate(home, { virtual: tab.virtual });
      else navigate(tab.path);
      return;
    }
    if (e.target.closest("[data-new-tab]")) {
      const id = `tab-${Date.now()}`;
      tabs.push({ id, label: locationTitle() || "Folder", path: currentPath, virtual: virtualLoc });
      activeTabId = id;
      renderTabs();
    }
  });
  root.querySelector("[data-share]").addEventListener("click", () => {
    const path = primarySelected() || currentPath;
    const node = getNode(path);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(path).then(() => showDesktopToast(`Copied path for “${node?.name || path}”`));
    } else showDesktopToast(`Share: ${path}`);
  });
  root.querySelector("[data-sort]").addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    showContextMenu(rect.left, rect.bottom + 4, [
      { id: "name", label: "Name", action: () => { sortKey = "name"; persistPrefs(); render(); } },
      { id: "date", label: "Date Modified", action: () => { sortKey = "date"; persistPrefs(); render(); } },
      { id: "size", label: "Size", action: () => { sortKey = "size"; persistPrefs(); render(); } },
      { id: "kind", label: "Kind", action: () => { sortKey = "kind"; persistPrefs(); render(); } },
      "-",
      { id: "dir", label: sortDir > 0 ? "Descending" : "Ascending", action: () => { sortDir *= -1; persistPrefs(); render(); } },
    ]);
  });
  searchEl.addEventListener("input", () => {
    query = searchEl.value;
    if (query.trim()) {
      virtualLoc = null;
      activeTag = null;
    }
    selected.clear();
    render();
  });

  root.addEventListener("click", (e) => {
    const pin = e.target.closest("[data-pin]");
    if (pin) {
      const item = PINNED.find((f) => f.id === pin.dataset.pin);
      if (!item) return;
      navigate(homePath(), { virtual: item.virtual });
      return;
    }
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const item = FAVORITES.find((f) => f.id === fav.dataset.fav);
      if (!item) return;
      if (item.virtual) navigate(homePath(), { virtual: item.virtual });
      else navigate(item.path());
      return;
    }
    const loc = e.target.closest("[data-loc]");
    if (loc) {
      const item = LOCATIONS.find((f) => f.id === loc.dataset.loc);
      if (!item) return;
      if (item.virtual) navigate(homePath(), { virtual: item.virtual });
      else navigate(item.path());
      return;
    }
    const sideTag = e.target.closest("[data-side-tag]");
    if (sideTag) {
      navigate(homePath(), { virtual: null, tag: sideTag.dataset.sideTag });
      return;
    }
    if (e.target.closest("[data-all-tags]")) {
      showDesktopToast("All Tags — colored dots in the sidebar filter by tag");
      return;
    }
    if (e.target.closest("[data-show-more]")) {
      showDesktopToast("Additional metadata");
      return;
    }
    if (e.target.closest("[data-add-tags]")) {
      root.querySelector("[data-tag-btn]")?.click();
      return;
    }
    const qa = e.target.closest("[data-qa]");
    if (qa) {
      const act = qa.dataset.qa;
      if (act === "rotate") showDesktopToast("Rotate Left");
      else if (act === "markup") showDesktopToast("Markup");
      else showDesktopToast("Quick Actions");
      return;
    }
    const crumb = e.target.closest("[data-crumb]");
    if (crumb) {
      navigate(crumb.dataset.crumb);
      return;
    }
    const tag = e.target.closest("[data-tag]");
    if (tag) {
      const path = primarySelected();
      if (path) applyTags([path], tag.dataset.tag);
      return;
    }
    const sortCol = e.target.closest("[data-sort-col]");
    if (sortCol) {
      const key = sortCol.dataset.sortCol;
      if (sortKey === key) sortDir *= -1;
      else { sortKey = key; sortDir = 1; }
      persistPrefs();
      render();
      return;
    }
    const row = e.target.closest("[data-path]");
    if (row && !row.closest("[data-sidebar]")) {
      const path = row.dataset.path;
      const clickAt = performance.now();
      const repeatedClick = path === lastItemClickPath && clickAt - lastItemClickAt <= 550;
      lastItemClickPath = path;
      lastItemClickAt = clickAt;
      if (e.detail >= 2 || repeatedClick) {
        e.preventDefault();
        lastItemClickPath = "";
        lastItemClickAt = 0;
        openItem(path);
        return;
      }
      const colIndex = row.dataset.colIndex;
      if (colIndex != null && viewMode === "column") {
        const idx = Number(colIndex);
        const node = getNode(path);
        columnPaths = columnPaths.slice(0, idx + 1);
        if (node?.type === "folder") {
          columnPaths.push(path);
          currentPath = path;
          virtualLoc = null;
          activeTag = null;
          pushHistory(path);
        }
        selectOnly(path, { additive: e.metaKey || e.ctrlKey });
        render();
        return;
      }
      selectOnly(path, { additive: e.metaKey || e.ctrlKey || e.shiftKey });
      // Preserve the clicked node between click #1 and click #2. Rebuilding
      // contentEl here changed the event target and prevented `dblclick` from
      // ever reaching the delegated opener.
      syncSelectionUI();
    }
  });

  root.addEventListener("dblclick", (e) => {
    const row = e.target.closest("[data-path]");
    if (row && !row.closest("[data-sidebar]")) openItem(row.dataset.path);
  });

  root.addEventListener("dragstart", (e) => {
    const row = e.target.closest("[data-path]");
    if (!row) return;
    const path = row.dataset.path;
    if (String(path).startsWith("__")) { e.preventDefault(); return; }
    if (!selected.has(path)) selectOnly(path);
    e.dataTransfer.setData("text/gg-path", [...selected].join("\n"));
    e.dataTransfer.setData("text/plain", path);
    e.dataTransfer.effectAllowed = "copyMove";
    row.classList.add("dragging");
  });
  root.addEventListener("dragend", (e) => {
    e.target.closest("[data-path]")?.classList.remove("dragging");
    contentEl.classList.remove("drop-target");
  });
  contentEl.addEventListener("dragover", (e) => {
    if (![...e.dataTransfer.types].includes("text/gg-path") && ![...e.dataTransfer.types].includes("text/plain")) return;
    e.preventDefault();
    contentEl.classList.add("drop-target");
    e.dataTransfer.dropEffect = e.altKey ? "copy" : "move";
  });
  contentEl.addEventListener("dragleave", () => contentEl.classList.remove("drop-target"));
  contentEl.addEventListener("drop", (e) => {
    e.preventDefault();
    contentEl.classList.remove("drop-target");
    if (!canMutate()) return;
    const raw = e.dataTransfer.getData("text/gg-path") || e.dataTransfer.getData("text/plain");
    const paths = raw.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!paths.length) return;
    const folderTarget = e.target.closest("[data-path]");
    let destFolder = currentPath;
    if (folderTarget) {
      const p = folderTarget.dataset.path;
      const n = getNode(p);
      if (n?.type === "folder") destFolder = p;
    }
    const created = [];
    for (const src of paths) {
      if (normalizePath(src) === normalizePath(destFolder) || (parentOf(src) === normalizePath(destFolder) && !e.altKey)) {
        if (!e.altKey) continue;
      }
      const dest = deepCopy(src, destFolder);
      if (dest) {
        created.push(dest);
        if (!e.altKey && !isProtected(src) && getNode(src)) moveToTrash(src);
      }
    }
    selected.clear();
    created.forEach((p) => selected.add(p));
    showDesktopToast(e.altKey ? "Copied" : "Moved");
    render();
  });

  bindContextMenu(contentEl, (e) => {
    const row = e.target.closest("[data-path]");
    if (row) {
      const path = row.dataset.path;
      if (!selected.has(path)) selectOnly(path);
    }
    const paths = [...selected];
    const hasSel = paths.length > 0;
    return [
      { id: "open", label: "Open", shortcut: "⌘O", disabled: !hasSel, action: () => paths.forEach(openItem) },
      { id: "open-with", label: "Open With…", disabled: !hasSel, action: () => openWithMenu(primarySelected()) },
      { id: "ql", label: "Quick Look", shortcut: "␣", disabled: !hasSel, action: showQuickLook },
      "-",
      { id: "copy", label: "Copy", shortcut: "⌘C", disabled: !hasSel, action: () => copySelected(false) },
      { id: "cut", label: "Cut", shortcut: "⌘X", disabled: !hasSel, action: () => copySelected(true) },
      { id: "paste", label: "Paste", shortcut: "⌘V", disabled: !canMutate(), action: pasteClipboard },
      { id: "dup", label: "Duplicate", shortcut: "⌘D", disabled: !hasSel, action: duplicateSelected },
      { id: "rename", label: "Rename", disabled: !hasSel || paths.length !== 1, action: () => startInlineRename(primarySelected()) },
      { id: "batch", label: "Batch Rename…", disabled: paths.length < 2, action: showBatchRename },
      "-",
      ...TAG_COLORS.map((t) => ({
        id: `tag-${t.id}`,
        label: `Tag · ${t.label}`,
        disabled: !hasSel,
        action: () => applyTags(paths, t.id),
      })),
      "-",
      { id: "new", label: "New Folder", shortcut: "⌘N", disabled: !canMutate(), action: newFolder },
      { id: "trash", label: "Move to Trash", shortcut: "⌘⌫", disabled: !hasSel, action: trashSelected },
    ];
  });

  shell.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, [contenteditable='true']")) return;
    const meta = e.metaKey || e.ctrlKey;
    const items = currentItems();

    if (meta && e.key.toLowerCase() === "n") { e.preventDefault(); newFolder(); return; }
    if (meta && (e.key === "Backspace" || e.key === "Delete")) { e.preventDefault(); trashSelected(); return; }
    if (meta && e.key.toLowerCase() === "c") { e.preventDefault(); copySelected(false); return; }
    if (meta && e.key.toLowerCase() === "x") { e.preventDefault(); copySelected(true); return; }
    if (meta && e.key.toLowerCase() === "v") { e.preventDefault(); pasteClipboard(); return; }
    if (meta && e.key.toLowerCase() === "d") { e.preventDefault(); duplicateSelected(); return; }
    if (meta && e.key.toLowerCase() === "a") {
      e.preventDefault();
      selected = new Set(items.map((i) => i.path));
      render();
      return;
    }
    if (meta && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo(UNDO_SCOPE);
      else undo(UNDO_SCOPE);
      render();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const p = primarySelected();
      if (p) openItem(p);
      return;
    }
    if (e.key === " " && !meta) { e.preventDefault(); showQuickLook(); return; }
    if (e.key === "F2") {
      const p = primarySelected();
      if (p) startInlineRename(p);
      return;
    }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      if (!items.length) return;
      const paths = items.map((i) => i.path);
      let idx = paths.indexOf(primarySelected());
      if (idx < 0) idx = 0;
      else {
        const cols = viewMode === "icon" ? Math.max(1, Math.floor(contentEl.clientWidth / 100)) : 1;
        if (e.key === "ArrowRight" && viewMode !== "list") idx = Math.min(paths.length - 1, idx + 1);
        if (e.key === "ArrowLeft" && viewMode !== "list") idx = Math.max(0, idx - 1);
        if (e.key === "ArrowDown") idx = Math.min(paths.length - 1, idx + (viewMode === "icon" ? cols : 1));
        if (e.key === "ArrowUp") idx = Math.max(0, idx - (viewMode === "icon" ? cols : 1));
      }
      selectOnly(paths[idx], { additive: e.shiftKey });
      render();
    }
  });

  const winEl = root.closest(".window") || root;
  winEl.addEventListener("gg:payload", (e) => applyPayload(e.detail));

  const onFinderCmd = (e) => {
    if (!root.isConnected) {
      window.removeEventListener("gg:finder-cmd", onFinderCmd);
      return;
    }
    const { cmd, path, mode } = e.detail || {};
    if (cmd === "new-folder") newFolder();
    if (cmd === "trash") trashSelected();
    if (cmd === "go" && path) navigate(path);
    if (cmd === "up") {
      const parent = normalizePath(currentPath.split("/").slice(0, -1).join("/") || "/");
      navigate(parent);
    }
    if (cmd === "view" && mode) {
      viewMode = mode;
      persistPrefs();
      render();
    }
    if (cmd === "toggle-preview") {
      previewOpen = !previewOpen;
      persistPrefs();
      render();
    }
    if (cmd === "toggle-sidebar") {
      sidebarOpen = !sidebarOpen;
      persistPrefs();
      render();
    }
    if (cmd === "new-tab") {
      const id = `tab-${Date.now()}`;
      tabs.push({ id, label: locationTitle() || "Folder", path: currentPath, virtual: virtualLoc });
      activeTabId = id;
      renderTabs();
    }
    if (cmd === "back") {
      root.querySelector("[data-back]")?.click();
    }
    if (cmd === "forward") {
      root.querySelector("[data-forward]")?.click();
    }
    if (cmd === "prev-tab" || cmd === "next-tab") {
      const idx = tabs.findIndex((t) => t.id === activeTabId);
      if (idx < 0) return;
      const next = cmd === "next-tab"
        ? tabs[(idx + 1) % tabs.length]
        : tabs[(idx - 1 + tabs.length) % tabs.length];
      activeTabId = next.id;
      if (next.virtual) navigate(home, { virtual: next.virtual });
      else navigate(next.path);
    }
  };
  window.addEventListener("gg:finder-cmd", onFinderCmd);

  queueMicrotask(() => shell.focus());
  render();
}
