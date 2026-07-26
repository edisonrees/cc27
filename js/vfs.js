/**
 * Shared virtual filesystem for Finder, Terminal, Preview, TextEdit.
 * Persisted in localStorage.
 */
import { loadJSON, saveJSON, uid } from "./apps/shared.js";

const KEY = "gg-vfs-v2";

const DEFAULT_TREE = {
  "/": {
    type: "folder",
    name: "Macintosh HD",
    children: ["Applications", "Users", "System", "Library"],
  },
  "/Applications": {
    type: "folder",
    name: "Applications",
    children: [
      "Safari.app","Mail.app","Messages.app","FaceTime.app","Maps.app","Photos.app",
      "Contacts.app","Calendar.app","Reminders.app","Notes.app","Freeform.app",
      "Keynote.app","Numbers.app","Pages.app","Music.app","Podcasts.app","TV.app",
      "App Store.app","System Settings.app","GateCAD.app","TextEdit.app","Preview.app",
      "Terminal.app","Calculator.app","Weather.app","Stocks.app","Clock.app","Activity Monitor.app"
    ],
  },
  "/Users": { type: "folder", name: "Users", children: ["golden-gate"] },
  "/Users/golden-gate": {
    type: "folder",
    name: "golden-gate",
    children: ["Desktop", "Documents", "Downloads", "Pictures", "Music", "Movies"],
  },
  "/Users/golden-gate/Desktop": {
    type: "folder",
    name: "Desktop",
    children: ["Golden Gate.pdf", "Liquid Glass", "readme.md"],
  },
  "/Users/golden-gate/Documents": {
    type: "folder",
    name: "Documents",
    children: ["WWDC26 Keynote", "Siri AI Notes", "Projects"],
  },
  "/Users/golden-gate/Downloads": {
    type: "folder",
    name: "Downloads",
    children: ["Bridge Sunset.heic", "sample.wav"],
  },
  "/Users/golden-gate/Pictures": {
    type: "folder",
    name: "Pictures",
    children: ["Screenshots", "Fog Study.svg"],
  },
  "/Users/golden-gate/Music": { type: "folder", name: "Music", children: [] },
  "/Users/golden-gate/Movies": { type: "folder", name: "Movies", children: [] },
  "/System": { type: "folder", name: "System", children: ["Library"] },
  "/System/Library": { type: "folder", name: "Library", children: [] },
  "/Library": { type: "folder", name: "Library", children: [] },
  "/Users/golden-gate/Desktop/Golden Gate.pdf": {
    type: "file",
    name: "Golden Gate.pdf",
    mime: "application/pdf",
    content:
      "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%% Golden Gate preview placeholder\n",
  },
  "/Users/golden-gate/Desktop/readme.md": {
    type: "file",
    name: "readme.md",
    mime: "text/markdown",
    content:
      "# Golden Gate\n\nWelcome to macOS 27 web preview.\n\nOpen apps from the Dock. Finder, Safari, Weather, Stocks, and more are wired to real data where possible.\n",
  },
  "/Users/golden-gate/Desktop/Liquid Glass": {
    type: "folder",
    name: "Liquid Glass",
    children: ["notes.txt"],
  },
  "/Users/golden-gate/Desktop/Liquid Glass/notes.txt": {
    type: "file",
    name: "notes.txt",
    mime: "text/plain",
    content: "Uniform refraction. Darkened edges. Brighter speculars.\n",
  },
  "/Users/golden-gate/Documents/WWDC26 Keynote": {
    type: "folder",
    name: "WWDC26 Keynote",
    children: [],
  },
  "/Users/golden-gate/Documents/Siri AI Notes": {
    type: "file",
    name: "Siri AI Notes",
    mime: "text/plain",
    content: "Ask about weather, stocks, time, and apps.\n",
  },
  "/Users/golden-gate/Documents/Projects": {
    type: "folder",
    name: "Projects",
    children: [],
  },
  "/Users/golden-gate/Downloads/Bridge Sunset.heic": {
    type: "file",
    name: "Bridge Sunset.heic",
    mime: "image/jpeg",
    contentUrl: "assets/wallpapers/gg-light.jpg",
  },
  "/Users/golden-gate/Downloads/sample.wav": {
    type: "file",
    name: "sample.wav",
    mime: "audio/wav",
    content: null,
  },
  "/Users/golden-gate/Pictures/Screenshots": {
    type: "folder",
    name: "Screenshots",
    children: [],
  },
  "/Users/golden-gate/Pictures/Fog Study.svg": {
    type: "file",
    name: "Fog Study.svg",
    mime: "image/svg+xml",
    content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8e8e93"/><stop offset=".5" stop-color="#64d2ff"/><stop offset="1" stop-color="#0a84ff"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><text x="40" y="60" fill="white" font-size="36" font-family="Helvetica">Fog Study</text></svg>`,
  },
  "/Applications/GateCAD.app": { type: "app", name: "GateCAD.app", appId: "cad" },
  "/Applications/Safari.app": { type: "app", name: "Safari.app", appId: "safari" },
  "/Applications/Music.app": { type: "app", name: "Music.app", appId: "music" },
  "/Applications/Photos.app": { type: "app", name: "Photos.app", appId: "photos" },
  "/Applications/Mail.app": { type: "app", name: "Mail.app", appId: "mail" },
  "/Applications/Messages.app": { type: "app", name: "Messages.app", appId: "messages" },
  "/Applications/FaceTime.app": { type: "app", name: "FaceTime.app", appId: "facetime" },
  "/Applications/Maps.app": { type: "app", name: "Maps.app", appId: "maps" },
  "/Applications/Contacts.app": { type: "app", name: "Contacts.app", appId: "contacts" },
  "/Applications/Calendar.app": { type: "app", name: "Calendar.app", appId: "calendar" },
  "/Applications/Reminders.app": { type: "app", name: "Reminders.app", appId: "reminders" },
  "/Applications/Notes.app": { type: "app", name: "Notes.app", appId: "notes" },
  "/Applications/Freeform.app": { type: "app", name: "Freeform.app", appId: "freeform" },
  "/Applications/Keynote.app": { type: "app", name: "Keynote.app", appId: "keynote" },
  "/Applications/Numbers.app": { type: "app", name: "Numbers.app", appId: "numbers" },
  "/Applications/Pages.app": { type: "app", name: "Pages.app", appId: "pages" },
  "/Applications/Podcasts.app": { type: "app", name: "Podcasts.app", appId: "podcasts" },
  "/Applications/TV.app": { type: "app", name: "TV.app", appId: "tv" },
  "/Applications/App Store.app": { type: "app", name: "App Store.app", appId: "appstore" },
  "/Applications/System Settings.app": { type: "app", name: "System Settings.app", appId: "settings" },
  "/Applications/TextEdit.app": { type: "app", name: "TextEdit.app", appId: "textedit" },
  "/Applications/Preview.app": { type: "app", name: "Preview.app", appId: "preview" },
  "/Applications/Terminal.app": { type: "app", name: "Terminal.app", appId: "terminal" },
  "/Applications/Calculator.app": { type: "app", name: "Calculator.app", appId: "calculator" },
  "/Applications/Weather.app": { type: "app", name: "Weather.app", appId: "weather" },
  "/Applications/Stocks.app": { type: "app", name: "Stocks.app", appId: "stocks" },
  "/Applications/Clock.app": { type: "app", name: "Clock.app", appId: "clock" },
  "/Applications/Activity Monitor.app": { type: "app", name: "Activity Monitor.app", appId: "activity" },

};

function normalize(path) {
  if (!path || path === "/") return "/";
  const parts = path.split("/").filter(Boolean);
  const out = [];
  for (const p of parts) {
    if (p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return "/" + out.join("/");
}

function join(base, name) {
  if (base === "/") return `/${name}`;
  return `${base}/${name}`;
}

export function getVFS() {
  return loadJSON(KEY, DEFAULT_TREE);
}

function persist(tree) {
  saveJSON(KEY, tree);
}

export function listDir(path) {
  const tree = getVFS();
  const p = normalize(path);
  const node = tree[p];
  if (!node || node.type !== "folder") return [];
  return (node.children || [])
    .map((name) => {
      const childPath = join(p, name);
      const child = tree[childPath];
      if (!child) return null;
      return { path: childPath, ...child };
    })
    .filter(Boolean);
}

export function getNode(path) {
  const tree = getVFS();
  return tree[normalize(path)] || null;
}

export function readFile(path) {
  const node = getNode(path);
  if (!node || (node.type !== "file" && node.type !== "app")) return null;
  return node;
}

export function writeFile(path, { name, mime, content, contentUrl }) {
  const tree = getVFS();
  const p = normalize(path);
  const parent = normalize(p.split("/").slice(0, -1).join("/") || "/");
  const fileName = name || p.split("/").pop();
  if (!tree[parent] || tree[parent].type !== "folder") throw new Error("Parent missing");
  if (!tree[parent].children.includes(fileName)) tree[parent].children.push(fileName);
  tree[p] = { type: "file", name: fileName, mime: mime || "text/plain", content, contentUrl };
  persist(tree);
  return tree[p];
}

export function mkdir(path) {
  const tree = getVFS();
  const p = normalize(path);
  if (tree[p]) return tree[p];
  const parts = p.split("/").filter(Boolean);
  let cur = "/";
  for (const part of parts) {
    const next = join(cur, part);
    if (!tree[next]) {
      if (!tree[cur].children.includes(part)) tree[cur].children.push(part);
      tree[next] = { type: "folder", name: part, children: [] };
    }
    cur = next;
  }
  persist(tree);
  return tree[p];
}

export function removePath(path) {
  const tree = getVFS();
  const p = normalize(path);
  if (p === "/" || p === "/Users/golden-gate") return false;
  const node = tree[p];
  if (!node) return false;
  if (node.type === "folder") {
    for (const child of [...(node.children || [])]) removePath(join(p, child));
  }
  const parent = normalize(p.split("/").slice(0, -1).join("/") || "/");
  const name = p.split("/").pop();
  if (tree[parent]?.children) {
    tree[parent].children = tree[parent].children.filter((c) => c !== name);
  }
  delete tree[p];
  persist(tree);
  return true;
}

export function homePath() {
  return "/Users/golden-gate";
}

export function iconFor(node) {
  if (!node) return "📄";
  if (node.type === "folder") return "📁";
  if (node.type === "app") return "🧩";
  const mime = node.mime || "";
  if (mime.startsWith("image/")) return "🖼";
  if (mime.startsWith("audio/")) return "🎵";
  if (mime.includes("pdf")) return "📄";
  if (mime.includes("markdown") || (node.name || "").endsWith(".md")) return "📝";
  return "📄";
}

export function newUntitled(folder, name = `Untitled-${uid("doc").slice(-5)}.txt`) {
  const path = join(normalize(folder), name);
  writeFile(path, { name, mime: "text/plain", content: "" });
  return path;
}

const TRASH_KEY = "gg-trash-v1";

export function listTrash() {
  return loadJSON(TRASH_KEY, []);
}

function saveTrash(items) {
  saveJSON(TRASH_KEY, items);
  try {
    window.dispatchEvent(new CustomEvent("gg:trash-changed", { detail: { count: items.length } }));
  } catch {}
}

/** Soft-delete into Trash with restore metadata. */
export function moveToTrash(path) {
  const tree = getVFS();
  const p = normalize(path);
  const node = tree[p];
  if (!node) return false;
  const snapshot = collectSubtree(tree, p);
  const items = listTrash();
  items.unshift({
    id: uid("trash"),
    path: p,
    name: node.name,
    deletedAt: Date.now(),
    snapshot,
  });
  saveTrash(items);
  removePath(p);
  return true;
}

function collectSubtree(tree, path) {
  const node = tree[path];
  if (!node) return {};
  const out = { [path]: structuredClone(node) };
  if (node.type === "folder") {
    for (const child of node.children || []) {
      Object.assign(out, collectSubtree(tree, join(path, child)));
    }
  }
  return out;
}

export function restoreFromTrash(id) {
  const items = listTrash();
  const item = items.find((x) => x.id === id);
  if (!item) return false;
  const tree = getVFS();
  Object.entries(item.snapshot).forEach(([p, node]) => {
    tree[p] = node;
  });
  const parent = normalize(item.path.split("/").slice(0, -1).join("/") || "/");
  const name = item.path.split("/").pop();
  if (tree[parent]?.type === "folder" && !tree[parent].children.includes(name)) {
    tree[parent].children.push(name);
  }
  persist(tree);
  saveTrash(items.filter((x) => x.id !== id));
  return true;
}

export function emptyTrash() {
  saveTrash([]);
  return true;
}

export function permanentlyDeleteTrashItem(id) {
  saveTrash(listTrash().filter((x) => x.id !== id));
}

export function renamePath(path, newName) {
  const tree = getVFS();
  const p = normalize(path);
  const node = tree[p];
  if (!node) return null;
  const parent = normalize(p.split("/").slice(0, -1).join("/") || "/");
  const dest = join(parent, newName);
  if (tree[dest]) throw new Error("Name already exists");
  const snapshot = collectSubtree(tree, p);
  Object.keys(snapshot).forEach((oldPath) => delete tree[oldPath]);
  Object.entries(snapshot).forEach(([oldPath, n]) => {
    const nextPath = oldPath === p ? dest : join(dest, oldPath.slice(p.length + 1));
    if (oldPath === p) n.name = newName;
    tree[nextPath] = n;
  });
  if (tree[parent]?.children) {
    tree[parent].children = tree[parent].children.map((c) => (c === node.name ? newName : c));
  }
  persist(tree);
  return dest;
}

export function duplicatePath(path) {
  const tree = getVFS();
  const p = normalize(path);
  const node = tree[p];
  if (!node) return null;
  const parent = normalize(p.split("/").slice(0, -1).join("/") || "/");
  let base = `${node.name} copy`;
  let dest = join(parent, base);
  let i = 2;
  while (tree[dest]) {
    base = `${node.name} copy ${i++}`;
    dest = join(parent, base);
  }
  const snapshot = collectSubtree(tree, p);
  Object.entries(snapshot).forEach(([oldPath, n]) => {
    const nextPath = oldPath === p ? dest : join(dest, oldPath.slice(p.length + 1));
    const copy = structuredClone(n);
    if (oldPath === p) copy.name = base;
    tree[nextPath] = copy;
  });
  if (!tree[parent].children.includes(base)) tree[parent].children.push(base);
  persist(tree);
  return dest;
}

export function searchVFS(query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];
  const tree = getVFS();
  const hits = [];
  for (const [path, node] of Object.entries(tree)) {
    const hay = [
      node.name,
      path,
      node.mime,
      node.type,
      ...(node.tags || []),
      typeof node.content === "string" ? node.content.slice(0, 2000) : "",
    ]
      .join(" ")
      .toLowerCase();
    if (hay.includes(q)) hits.push({ path, ...node });
  }
  return hits.slice(0, 200);
}

export function setTags(path, tags) {
  const tree = getVFS();
  const p = normalize(path);
  if (!tree[p]) return false;
  tree[p].tags = tags;
  persist(tree);
  return true;
}

export function addRecent(path) {
  const key = "gg-recents";
  const list = loadJSON(key, []).filter((p) => p !== path);
  list.unshift(path);
  saveJSON(key, list.slice(0, 30));
}

export function getRecents() {
  return loadJSON("gg-recents", []);
}

export { normalize as normalizePath, join as joinPath };
