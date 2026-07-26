/**
 * Golden Gate OS — Trash
 * Browse, restore, and empty soft-deleted VFS items.
 */
import { esc, showDesktopToast, ensureStyle, formatBytes } from "./shared.js";
import {
  listTrash,
  restoreFromTrash,
  emptyTrash,
  permanentlyDeleteTrashItem,
  iconFor,
} from "../vfs.js";

const STYLE_ID = "gg-finder-launchpad-trash-css";
const STYLE_URL = "css/apps/finder.css";

function installStyles() {
  ensureStyle(
    STYLE_ID,
    `@import url("${STYLE_URL}");
.gg-trash{display:flex;flex-direction:column;height:100%;outline:none}
.gg-trash-body{flex:1;min-height:0;display:flex;overflow:hidden}
.gg-trash-list{flex:1;min-width:0;overflow:auto;padding:8px}
.gg-trash-item{display:grid;grid-template-columns:22px 36px 1fr auto;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;width:100%;text-align:left}
.gg-trash-item.selected{background:var(--bg-active)}
.gg-trash-preview{width:240px;flex:0 0 240px;border-left:1px solid var(--border);padding:16px;overflow:auto}
.gg-trash-empty-state{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:var(--text-muted);text-align:center;padding:40px}`
  );
}

function formatDeleted(ts) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) {
    return `Today, ${d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
  }
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function itemKind(entry) {
  const root = entry.snapshot?.[entry.path];
  if (!root) return "Item";
  if (root.type === "folder") return "Folder";
  if (root.type === "app") return "Application";
  const mime = root.mime || "";
  if (mime.startsWith("image/")) return "Image";
  if (mime.startsWith("text/") || mime.includes("markdown")) return "Document";
  if (mime.startsWith("audio/")) return "Audio";
  return "File";
}

function itemIcon(entry) {
  const root = entry.snapshot?.[entry.path];
  return iconFor(root || { type: "file", name: entry.name });
}

function itemSize(entry) {
  const root = entry.snapshot?.[entry.path];
  if (!root) return "—";
  if (root.type === "folder") {
    const count = Object.keys(entry.snapshot || {}).length - 1;
    return `${Math.max(0, count)} items`;
  }
  if (typeof root.content === "string") {
    try {
      return formatBytes(new Blob([root.content]).size);
    } catch {
      return formatBytes(root.content.length);
    }
  }
  return root.contentUrl ? "Linked" : "—";
}

function canPreviewMedia(entry) {
  const root = entry.snapshot?.[entry.path];
  if (!root || root.type !== "file") return null;
  const mime = root.mime || "";
  if (mime.startsWith("image/") || mime.includes("svg")) {
    if (root.contentUrl) return `<img src="${esc(root.contentUrl)}" alt="" style="max-width:100%;max-height:100%;object-fit:contain">`;
    if (typeof root.content === "string" && mime.includes("svg")) {
      return `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(root.content)}" alt="" style="max-width:100%;max-height:100%;object-fit:contain">`;
    }
  }
  return null;
}

const CAN_SVG = `
<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path class="lid" d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M5 7h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M7 7l.8 12.2A1.5 1.5 0 0 0 9.3 20.5h5.4a1.5 1.5 0 0 0 1.5-1.3L17 7" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M10 11v5M14 11v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

export function mountTrash(root, api = {}) {
  installStyles();

  let selected = new Set();
  let query = "";
  let sortDir = -1; // newest first by default

  root.tabIndex = 0;
  root.innerHTML = `
    <div class="gg-app gg-trash" data-trash>
      <div class="gg-toolbar">
        <div class="gg-trash-lid" data-lid>
          <span class="can">${CAN_SVG}</span>
          <span data-title>Trash</span>
        </div>
        <span class="gg-spacer" style="flex:1"></span>
        <input class="gg-input" data-search type="search" placeholder="Search Trash" autocomplete="off" spellcheck="false" style="width:160px;flex:0 1 180px">
        <button type="button" class="gg-btn ghost" data-sort title="Sort by deletion date">Date ▾</button>
        <button type="button" class="gg-btn" data-restore disabled>Restore</button>
        <button type="button" class="gg-btn danger" data-empty>Empty Trash…</button>
      </div>
      <div class="gg-trash-body" data-body></div>
    </div>
  `;

  const shell = root.querySelector("[data-trash]");
  const bodyEl = root.querySelector("[data-body]");
  const searchEl = root.querySelector("[data-search]");
  const restoreBtn = root.querySelector("[data-restore]");
  const emptyBtn = root.querySelector("[data-empty]");
  const lidEl = root.querySelector("[data-lid]");
  const titleEl = root.querySelector("[data-title]");

  function items() {
    let list = listTrash().slice();
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (it) =>
          (it.name || "").toLowerCase().includes(q) ||
          (it.path || "").toLowerCase().includes(q) ||
          itemKind(it).toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => (a.deletedAt - b.deletedAt) * sortDir);
    return list;
  }

  function primarySelected() {
    const ids = [...selected];
    return ids.length ? ids[ids.length - 1] : null;
  }

  function setTitle(count) {
    const label = count ? `Trash (${count})` : "Trash";
    titleEl.textContent = label;
    api.setTitle?.(label);
  }

  function renderPreview(list) {
    const id = primarySelected();
    const entry = list.find((x) => x.id === id);
    if (!entry) {
      return `<aside class="gg-trash-preview"><div class="gg-empty" style="height:auto;padding:24px 8px">Select an item</div></aside>`;
    }
    const media = canPreviewMedia(entry);
    const rootNode = entry.snapshot?.[entry.path];
    return `
      <aside class="gg-trash-preview">
        <div class="pv-box">${media || esc(itemIcon(entry))}</div>
        <h3 style="margin:0 0 8px;font-size:var(--fs-lg);word-break:break-word">${esc(entry.name)}</h3>
        <div class="gg-stack" style="gap:6px;font-size:var(--fs-sm);color:var(--text-dim)">
          <div class="gg-row spread"><span>Kind</span><strong style="color:var(--text)">${esc(itemKind(entry))}</strong></div>
          <div class="gg-row spread"><span>Size</span><strong style="color:var(--text)">${esc(itemSize(entry))}</strong></div>
          <div class="gg-row spread"><span>Original</span><strong style="color:var(--text);text-align:right;max-width:60%;word-break:break-all">${esc(entry.path)}</strong></div>
          <div class="gg-row spread"><span>Deleted</span><strong style="color:var(--text)">${esc(formatDeleted(entry.deletedAt))}</strong></div>
          ${
            rootNode?.type === "file" && typeof rootNode.content === "string" && !(rootNode.mime || "").startsWith("image/")
              ? `<pre style="margin-top:8px;max-height:140px;overflow:auto;padding:8px;border-radius:8px;background:var(--fill-input);border:1px solid var(--border);font-family:var(--font-mono);font-size:11px;white-space:pre-wrap;user-select:text">${esc(rootNode.content.slice(0, 800))}</pre>`
              : ""
          }
        </div>
        <div class="gg-row" style="margin-top:14px;gap:8px">
          <button type="button" class="gg-btn primary" data-restore-one="${esc(entry.id)}">Restore</button>
          <button type="button" class="gg-btn danger" data-delete-one="${esc(entry.id)}">Delete Immediately</button>
        </div>
      </aside>`;
  }

  function render() {
    const list = items();
    const all = listTrash();
    lidEl.classList.toggle("empty", all.length === 0);
    setTitle(all.length);
    restoreBtn.disabled = selected.size === 0;
    emptyBtn.disabled = all.length === 0;

    if (!all.length) {
      bodyEl.innerHTML = `
        <div class="gg-trash-empty-state">
          <div class="big-can">🗑</div>
          <h2>Trash is Empty</h2>
          <p>Items you delete in Finder appear here until you empty the Trash.</p>
        </div>`;
      return;
    }

    if (!list.length) {
      bodyEl.innerHTML = `
        <div class="gg-trash-list"><div class="gg-empty">No items match “${esc(query)}”</div></div>
        ${renderPreview([])}`;
      return;
    }

    // Drop stale selections
    selected = new Set([...selected].filter((id) => list.some((x) => x.id === id) || all.some((x) => x.id === id)));

    bodyEl.innerHTML = `
      <div class="gg-trash-list" data-list>
        ${list
          .map(
            (it) => `
            <button type="button" class="gg-trash-item ${selected.has(it.id) ? "selected" : ""}" data-id="${esc(it.id)}">
              <input type="checkbox" ${selected.has(it.id) ? "checked" : ""} data-check="${esc(it.id)}" tabindex="-1">
              <span class="ico">${esc(itemIcon(it))}</span>
              <span class="meta">
                <strong>${esc(it.name)}</strong>
                <span>${esc(itemKind(it))} · ${esc(it.path)}</span>
              </span>
              <span class="when">${esc(formatDeleted(it.deletedAt))}</span>
            </button>`
          )
          .join("")}
      </div>
      ${renderPreview(list)}`;
  }

  function restoreIds(ids) {
    let n = 0;
    for (const id of ids) {
      if (restoreFromTrash(id)) n += 1;
    }
    selected.clear();
    showDesktopToast(n === 1 ? "Restored" : `Restored ${n} items`);
    render();
  }

  searchEl.addEventListener("input", () => {
    query = searchEl.value;
    render();
  });

  root.querySelector("[data-sort]").addEventListener("click", () => {
    sortDir *= -1;
    root.querySelector("[data-sort]").textContent = sortDir < 0 ? "Date ▾" : "Date ▴";
    render();
  });

  restoreBtn.addEventListener("click", () => {
    if (!selected.size) return;
    restoreIds([...selected]);
  });

  emptyBtn.addEventListener("click", () => {
    const count = listTrash().length;
    if (!count) return;
    const ok = window.confirm(
      `Are you sure you want to permanently erase the ${count} item${count === 1 ? "" : "s"} in the Trash?\n\nYou can’t undo this action.`
    );
    if (!ok) return;
    emptyTrash();
    selected.clear();
    showDesktopToast("Trash emptied");
    render();
  });

  root.addEventListener("click", (e) => {
    const restoreOne = e.target.closest("[data-restore-one]");
    if (restoreOne) {
      restoreIds([restoreOne.dataset.restoreOne]);
      return;
    }
    const deleteOne = e.target.closest("[data-delete-one]");
    if (deleteOne) {
      const id = deleteOne.dataset.deleteOne;
      const entry = listTrash().find((x) => x.id === id);
      const ok = window.confirm(`Permanently delete “${entry?.name || "item"}”?`);
      if (!ok) return;
      permanentlyDeleteTrashItem(id);
      selected.delete(id);
      showDesktopToast("Deleted permanently");
      render();
      return;
    }

    const check = e.target.closest("[data-check]");
    if (check) {
      e.stopPropagation();
      const id = check.dataset.check;
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
      render();
      return;
    }

    const row = e.target.closest("[data-id]");
    if (row) {
      const id = row.dataset.id;
      if (e.metaKey || e.ctrlKey || e.shiftKey) {
        if (selected.has(id)) selected.delete(id);
        else selected.add(id);
      } else {
        selected = new Set([id]);
      }
      render();
    }
  });

  shell.addEventListener("keydown", (e) => {
    if (e.target.matches("input")) return;
    const list = items();
    const meta = e.metaKey || e.ctrlKey;

    if (meta && e.key.toLowerCase() === "a") {
      e.preventDefault();
      selected = new Set(list.map((x) => x.id));
      render();
      return;
    }
    if ((e.key === "Backspace" || e.key === "Delete") && selected.size) {
      e.preventDefault();
      if (meta) {
        const ok = window.confirm(`Permanently delete ${selected.size} item${selected.size === 1 ? "" : "s"}?`);
        if (!ok) return;
        for (const id of [...selected]) permanentlyDeleteTrashItem(id);
        selected.clear();
        showDesktopToast("Deleted permanently");
        render();
      } else {
        restoreIds([...selected]);
      }
      return;
    }
    if (e.key === "Enter" && selected.size) {
      e.preventDefault();
      restoreIds([...selected]);
      return;
    }
    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      if (!list.length) return;
      const ids = list.map((x) => x.id);
      let idx = ids.indexOf(primarySelected());
      if (idx < 0) idx = 0;
      else idx = e.key === "ArrowDown" ? Math.min(ids.length - 1, idx + 1) : Math.max(0, idx - 1);
      selected = e.shiftKey ? new Set([...selected, ids[idx]]) : new Set([ids[idx]]);
      render();
      root.querySelector(`[data-id="${CSS.escape(ids[idx])}"]`)?.scrollIntoView({ block: "nearest" });
    }
  });

  render();
  queueMicrotask(() => shell.focus());
}
