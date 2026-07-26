import { esc, loadJSON, saveJSON } from "./shared.js";

const STORE = "gg-textedit-v2";

const SEED_HTML = `<h1>Project Notes</h1>
<p>Golden Gate OS — Liquid Glass rules (steal from the competitor, execute better):</p>
<ol>
<li><strong>Glass is for the floating layer only</strong>; content stays opaque.</li>
<li>Every surface responds — no dead UI.</li>
<li>Motion runs on <em>transform/opacity</em> at 60fps (no layout thrash).</li>
<li>Ship the <u>upper end</u> of wash-opacity ranges.</li>
<li>Concentric radii: outer = inner + padding. Window ~16–18px.</li>
<li>If it stutters, simplify blur — never the interaction.</li>
</ol>
<p>Welcome to TextEdit on Golden Gate.</p>`;

const STYLE = `
.gg-textedit {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: #ffffff;
  color: #1c1c1e;
  font-family: var(--font-ui);
  font-size: 12px;
}
.gg-te-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  height: 40px;
  min-height: 40px;
  padding: 0 10px 0 72px;
  border-bottom: 0.5px solid rgba(0,0,0,.1);
  background: #ececec;
  flex-shrink: 0;
}
.gg-te-bar .sep {
  width: 1px; height: 18px; margin: 0 5px;
  background: rgba(0,0,0,.14);
}
.gg-te-bar select, .gg-te-bar input[type="color"], .gg-te-bar input[type="number"] {
  height: 24px; border-radius: 5px; border: 0;
  background: rgba(0,0,0,.06); color: inherit; padding: 0 6px; font-size: 12px;
}
.gg-te-bar input[type="color"] { width: 22px; height: 22px; padding: 1px; cursor: pointer; border-radius: 4px; }
.gg-te-bar input[type="number"] { width: 44px; }
.gg-te-btn {
  min-width: 26px; height: 24px; padding: 0 7px; border-radius: 5px;
  background: transparent; border: 1px solid transparent; font-size: 12px; font-weight: 600;
  color: inherit;
}
.gg-te-btn:hover { background: rgba(0,0,0,.08); }
.gg-te-btn.active { background: rgba(0,122,255,.16); }
.gg-te-seg { display: inline-flex; padding: 2px; border-radius: 6px; background: rgba(0,0,0,.06); gap: 1px; }
.gg-te-seg .gg-te-btn { height: 20px; min-width: 24px; }
.gg-te-ruler {
  height: 22px; flex-shrink: 0; background: #fff;
  border-bottom: 0.5px solid rgba(0,0,0,.1);
  background-image: repeating-linear-gradient(90deg, transparent, transparent 11px, rgba(0,0,0,.12) 11px, rgba(0,0,0,.12) 12px);
  background-size: 96px 100%;
  position: relative;
}
.gg-te-ruler::after {
  content: "0    1    2    3    4    5    6    6.5";
  position: absolute; left: 36px; top: 2px;
  font-size: 9px; color: #8e8e93; letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums;
}
.window[data-app-id="textedit"] .window-toolbar {
  background: #ececec;
  border-bottom: 0;
}
.window[data-app-id="textedit"] .window-title { font-size: 13px; font-weight: 600; }
.gg-te-editor {
  flex: 1; min-height: 0; overflow: auto; padding: 28px 36px 40px;
  outline: none; line-height: 1.55; font-size: 12px;
  user-select: text; caret-color: #007aff; background: #fff;
}
.gg-te-editor.plain {
  white-space: pre-wrap; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 13px;
}
.gg-te-editor h1 { font-size: 1.6em; margin: 0 0 .5em; letter-spacing: -.02em; }
.gg-te-editor p { margin: 0 0 .75em; }
.gg-te-editor ol, .gg-te-editor ul { margin: 0 0 .75em; padding-left: 1.4em; }
.gg-te-status {
  flex-shrink: 0; display: flex; justify-content: space-between; gap: 12px;
  padding: 5px 12px; font-size: 11px; color: #6e6e73;
  border-top: 0.5px solid rgba(0,0,0,.1);
  background: #f5f5f7;
  font-variant-numeric: tabular-nums;
}
`;

function ensureStyle() {
  if (document.getElementById("gg-textedit-style")) return;
  const s = document.createElement("style");
  s.id = "gg-textedit-style";
  s.textContent = STYLE;
  document.head.appendChild(s);
}

function wordCount(text) {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(" ").length : 0;
}

/**
 * @param {HTMLElement} root
 * @param {{ setTitle?: Function, payload?: object }} api
 */
export function mountTextEdit(root, api = {}) {
  ensureStyle();
  const payload = api.payload || {};
  const saved = loadJSON(STORE, null);
  const initialHtml =
    payload.content ||
    payload.html ||
    saved?.html ||
    SEED_HTML;
  const path = payload.path || saved?.path || "/Users/golden-gate/Documents/Project Notes.rtf";
  let mode = saved?.mode || "rich";
  let font = saved?.font || "Helvetica, Arial, sans-serif";
  let size = saved?.size || 12;

  root.innerHTML = `
    <div class="gg-textedit">
      <div class="gg-te-bar" role="toolbar" aria-label="Formatting">
        <button type="button" class="gg-te-btn" data-cmd="bold" title="Bold"><b>B</b></button>
        <button type="button" class="gg-te-btn" data-cmd="italic" title="Italic"><i>I</i></button>
        <button type="button" class="gg-te-btn" data-cmd="underline" title="Underline"><u>U</u></button>
        <button type="button" class="gg-te-btn" data-cmd="strikeThrough" title="Strikethrough"><s>S</s></button>
        <span class="sep"></span>
        <input type="color" data-color value="#7a3cff" title="Text color" aria-label="Color" />
        <select data-font aria-label="Font">
          <option value="Helvetica, Arial, sans-serif">Helvetica</option>
          <option value="SF Pro Text, -apple-system, sans-serif">SF Pro</option>
          <option value="Georgia, serif">Georgia</option>
          <option value="ui-monospace, Menlo, monospace">Menlo</option>
        </select>
        <select data-face aria-label="Typeface">
          <option value="normal">Regular</option>
          <option value="100">UltraLight</option>
          <option value="bold">Bold</option>
          <option value="italic">Italic</option>
        </select>
        <input type="number" data-size min="8" max="72" value="${size}" aria-label="Size" />
        <span class="sep"></span>
        <div class="gg-te-seg">
          <button type="button" class="gg-te-btn" data-cmd="justifyLeft" title="Align Left">☰</button>
          <button type="button" class="gg-te-btn active" data-cmd="justifyCenter" title="Align Center">☰</button>
          <button type="button" class="gg-te-btn" data-cmd="justifyRight" title="Align Right">☰</button>
          <button type="button" class="gg-te-btn" data-cmd="justifyFull" title="Justify">☰</button>
        </div>
        <button type="button" class="gg-te-btn" data-cmd="insertUnorderedList" title="List">•≡</button>
        <select data-spacing aria-label="Line spacing" style="width:52px">
          <option value="1">1.0</option>
          <option value="1.15">1.15</option>
          <option value="1.5">1.5</option>
          <option value="2">2.0</option>
        </select>
        <span class="sep"></span>
        <div class="gg-te-seg">
          <button type="button" class="gg-te-btn ${mode === "plain" ? "active" : ""}" data-mode="plain">Plain</button>
          <button type="button" class="gg-te-btn ${mode === "rich" ? "active" : ""}" data-mode="rich">Rich</button>
        </div>
      </div>
      <div class="gg-te-ruler" aria-hidden="true"></div>
      <div class="gg-te-editor ${mode === "plain" ? "plain" : ""}" contenteditable="true" spellcheck="true" data-editor role="textbox" aria-multiline="true"></div>
      <div class="gg-te-status">
        <span data-counts>0 words · 0 chars</span>
        <span data-path>${esc(path)}</span>
      </div>
    </div>
  `;

  const editor = root.querySelector("[data-editor]");
  const fontSel = root.querySelector("[data-font]");
  const sizeInp = root.querySelector("[data-size]");
  fontSel.value = font;

  if (mode === "plain") {
    const tmp = document.createElement("div");
    tmp.innerHTML = initialHtml;
    editor.textContent = tmp.textContent || "";
  } else {
    editor.innerHTML = initialHtml;
  }
  editor.style.fontFamily = font;
  editor.style.fontSize = `${size}px`;
  api.setTitle?.(payload.title || path.split("/").pop()?.replace(/\.[^.]+$/, "") || "Untitled — TextEdit");

  function updateCounts() {
    const text = editor.innerText || "";
    root.querySelector("[data-counts]").textContent =
      `${wordCount(text)} words · ${text.length} chars`;
  }

  function persist() {
    saveJSON(STORE, {
      html: mode === "plain" ? `<pre>${esc(editor.innerText)}</pre>` : editor.innerHTML,
      plain: editor.innerText,
      mode,
      font,
      size,
      path,
      savedAt: Date.now(),
    });
  }

  let saveTimer = null;
  function scheduleSave() {
    updateCounts();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 280);
  }

  root.querySelector(".gg-te-bar").addEventListener("click", (e) => {
    const modeBtn = e.target.closest("[data-mode]");
    if (modeBtn) {
      const next = modeBtn.dataset.mode;
      if (next === mode) return;
      if (next === "plain") {
        const text = editor.innerText;
        editor.textContent = text;
        editor.classList.add("plain");
      } else {
        const text = editor.innerText;
        editor.innerHTML = text
          .split(/\n\n+/)
          .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`)
          .join("");
        editor.classList.remove("plain");
      }
      mode = next;
      root.querySelectorAll("[data-mode]").forEach((b) => {
        b.classList.toggle("active", b.dataset.mode === mode);
      });
      scheduleSave();
      return;
    }

    const cmdBtn = e.target.closest("[data-cmd]");
    if (cmdBtn && mode === "rich") {
      editor.focus();
      document.execCommand(cmdBtn.dataset.cmd, false, null);
      scheduleSave();
      return;
    }

    if (e.target.closest("[data-link]") && mode === "rich") {
      const url = window.prompt("Link URL", "https://");
      if (url) {
        editor.focus();
        document.execCommand("createLink", false, url);
        scheduleSave();
      }
    }
  });

  root.querySelector("[data-color]").addEventListener("input", (e) => {
    if (mode !== "rich") return;
    editor.focus();
    document.execCommand("foreColor", false, e.target.value);
    scheduleSave();
  });

  fontSel.addEventListener("change", () => {
    font = fontSel.value;
    editor.style.fontFamily = font;
    if (mode === "rich") {
      editor.focus();
      document.execCommand("fontName", false, font);
    }
    scheduleSave();
  });

  root.querySelector("[data-face]")?.addEventListener("change", (e) => {
    const v = e.target.value;
    editor.style.fontWeight = v === "bold" || v === "100" ? v : "normal";
    editor.style.fontStyle = v === "italic" ? "italic" : "normal";
    scheduleSave();
  });

  root.querySelector("[data-spacing]")?.addEventListener("change", (e) => {
    editor.style.lineHeight = e.target.value;
    scheduleSave();
  });

  sizeInp.addEventListener("change", () => {
    size = Math.max(8, Math.min(72, Number(sizeInp.value) || 12));
    sizeInp.value = String(size);
    editor.style.fontSize = `${size}px`;
    scheduleSave();
  });

  editor.addEventListener("input", scheduleSave);
  updateCounts();

  root.addEventListener(
    "gg:payload",
    (e) => {
      const p = e.detail || {};
      if (p.content || p.html) {
        if (mode === "plain") {
          const tmp = document.createElement("div");
          tmp.innerHTML = p.content || p.html;
          editor.textContent = tmp.textContent || "";
        } else {
          editor.innerHTML = p.html || p.content;
        }
        updateCounts();
        persist();
      }
      if (p.path) root.querySelector("[data-path]").textContent = p.path;
      if (p.title) api.setTitle?.(p.title);
    },
    true
  );
}
