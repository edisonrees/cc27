/**
 * One place that decides what a file or folder looks like.
 *
 * Finder, the desktop, Spotlight and the Open panel all resolve artwork
 * through here, so a `.txt` is the same document everywhere it appears.
 */

const SYSTEM = "assets/icons/system";

export const FOLDER_ICON = `${SYSTEM}/folder.png`;

/* Folders macOS gives their own artwork. */
const NAMED_FOLDERS = {
  Applications: "assets/icons/launchpad.png",
  Desktop: `${SYSTEM}/folder.png`,
  Documents: `${SYSTEM}/folder.png`,
  Downloads: "assets/icons/downloads.svg",
  Pictures: `${SYSTEM}/folder.png`,
  Music: `${SYSTEM}/folder.png`,
  Movies: `${SYSTEM}/folder.png`,
};

const BY_EXTENSION = {
  txt: "doc-text", md: "doc-text", rtf: "doc-rtf", log: "doc-text",
  pages: "doc-text", doc: "doc-text", docx: "doc-text",
  js: "doc-code", mjs: "doc-code", ts: "doc-code", jsx: "doc-code", tsx: "doc-code",
  json: "doc-code", html: "doc-code", css: "doc-code", py: "doc-code", sh: "doc-code",
  c: "doc-code", h: "doc-code", cpp: "doc-code", rs: "doc-code", swift: "doc-code",
  png: "doc-image", jpg: "doc-image", jpeg: "doc-image", gif: "doc-image",
  webp: "doc-image", svg: "doc-image", heic: "doc-image", tiff: "doc-image",
  mp3: "doc-audio", m4a: "doc-audio", wav: "doc-audio", aac: "doc-audio", flac: "doc-audio",
  mp4: "doc-video", mov: "doc-video", m4v: "doc-video", avi: "doc-video", webm: "doc-video",
  pdf: "doc-pdf",
  zip: "doc-zip", gz: "doc-zip", tar: "doc-zip", dmg: "doc-zip", f3d: "doc-zip",
  app: "doc-app",
};

const BY_MIME = [
  ["image/", "doc-image"],
  ["audio/", "doc-audio"],
  ["video/", "doc-video"],
  ["application/pdf", "doc-pdf"],
  ["application/zip", "doc-zip"],
  ["text/html", "doc-code"],
  ["text/css", "doc-code"],
  ["text/javascript", "doc-code"],
  ["application/json", "doc-code"],
  ["text/", "doc-text"],
];

export function extensionOf(name = "") {
  const dot = String(name).lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

/**
 * @param {{ type?: string, name?: string, mime?: string, icon?: string }} node
 * @returns {string} URL of the artwork to draw
 */
export function iconUrlFor(node) {
  if (!node) return `${SYSTEM}/doc.svg`;
  if (node.type === "app" && node.icon) return node.icon;
  if (node.type === "folder") return NAMED_FOLDERS[node.name] || FOLDER_ICON;

  const byExt = BY_EXTENSION[extensionOf(node.name)];
  if (byExt) return `${SYSTEM}/${byExt}.svg`;

  const mime = node.mime || "";
  for (const [prefix, icon] of BY_MIME) {
    if (mime.startsWith(prefix)) return `${SYSTEM}/${icon}.svg`;
  }
  return `${SYSTEM}/doc.svg`;
}

/** Ready-made <img> for a file or folder. */
export function fileIconHtml(node, { className = "", size = 0 } = {}) {
  const cls = ["gg-file-icon", node?.type === "folder" ? "is-folder" : "is-doc", className]
    .filter(Boolean)
    .join(" ");
  const dims = size ? ` width="${size}" height="${size}"` : "";
  return `<img class="${cls}" src="${iconUrlFor(node)}" alt="" draggable="false"${dims}>`;
}
