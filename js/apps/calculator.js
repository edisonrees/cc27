import { ensureStyle } from "./shared.js";

const STYLE = `
.window[data-app-id="calculator"] {
  min-width: 260px;
  min-height: 400px;
  border-radius: 14px;
  overflow: hidden;
  background: #25282d;
}
.window[data-app-id="calculator"] .window-toolbar {
  background: #25282d;
  border-bottom: 0;
  height: 40px;
  min-height: 40px;
}
.window[data-app-id="calculator"] .window-title { opacity: 0; width: 0; overflow: hidden; }
.window[data-app-id="calculator"] .window-body { background: #25282d; }
.window[data-app-id="calculator"] .toolbar-slot {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  padding-right: 10px;
}
.gg-calc-tb-btn {
  width: 28px; height: 28px; border-radius: 7px;
  border: 0; background: rgba(255,255,255,.08); color: #f5f5f7;
  display: grid; place-items: center; cursor: pointer; padding: 0;
}
.gg-calc-tb-btn:hover { background: rgba(255,255,255,.14); }
.gg-calc-tb-btn svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }

.gg-calc {
  height: 100%; display: flex; flex-direction: column;
  background: #25282d; color: #fff;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif;
  user-select: none; position: relative;
}
.gg-calc-display {
  flex: 0 0 auto; padding: 8px 18px 14px; text-align: right;
  display: flex; flex-direction: column; justify-content: flex-end; gap: 2px;
  min-height: 92px;
}
.gg-calc-hist {
  font-size: 15px; font-weight: 400; color: rgba(255,255,255,.42);
  font-variant-numeric: tabular-nums; letter-spacing: -.01em;
  min-height: 1.2em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.gg-calc-value {
  font-size: 44px; font-weight: 200; letter-spacing: -.04em; line-height: 1.05;
  font-variant-numeric: tabular-nums; color: #fff;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.gg-calc-pad {
  flex: 1; min-height: 0; display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(5, 1fr);
  gap: 12px; padding: 6px 14px 16px;
}
.gg-calc.scientific .gg-calc-pad {
  grid-template-columns: repeat(8, 1fr);
  gap: 8px; padding: 6px 12px 14px;
}
.gg-calc-key {
  border: 0; border-radius: 999px; cursor: pointer;
  font-size: 22px; font-weight: 400; color: #fff;
  background: #46494e;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.12);
  transition: filter .08s, transform .08s;
  display: grid; place-items: center; min-height: 0;
}
.gg-calc-key:active { filter: brightness(1.22); transform: scale(.97); }
.gg-calc-key.fn { background: #6f7277; font-size: 17px; font-weight: 500; }
.gg-calc-key.op { background: #ff8c00; font-size: 26px; font-weight: 400; }
.gg-calc-key.op.active { background: #fff; color: #ff8c00; }
.gg-calc-key.sci {
  background: #3a3d42; font-size: 13px; font-weight: 500; letter-spacing: -.02em;
}
.gg-calc-key svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; }

.gg-calc-menu {
  position: absolute; top: 4px; right: 10px; z-index: 20;
  min-width: 210px; padding: 6px;
  border-radius: 12px;
  background: rgba(40,40,44,.92);
  backdrop-filter: blur(28px) saturate(160%);
  -webkit-backdrop-filter: blur(28px) saturate(160%);
  border: 1px solid rgba(255,255,255,.1);
  box-shadow: 0 18px 48px rgba(0,0,0,.45);
  display: none;
}
.gg-calc-menu.open { display: block; animation: gg-calc-pop .16s ease-out; }
@keyframes gg-calc-pop { from { opacity: 0; transform: translateY(-4px) scale(.98); } to { opacity: 1; transform: none; } }
.gg-calc-menu button {
  width: 100%; display: flex; align-items: center; gap: 10px;
  padding: 8px 10px; border: 0; border-radius: 8px;
  background: transparent; color: #f5f5f7; font-size: 13px; cursor: pointer; text-align: left;
}
.gg-calc-menu button:hover { background: rgba(255,255,255,.1); }
.gg-calc-menu button.hot { background: #ff8c00; color: #fff; }
.gg-calc-menu button .chk { width: 14px; color: #fff; font-size: 12px; }
.gg-calc-menu button .ico {
  width: 22px; height: 22px; border-radius: 5px;
  display: grid; place-items: center; font-size: 11px; font-weight: 700;
  background: rgba(255,255,255,.1);
}
.gg-calc-menu .sep { height: 1px; margin: 5px 8px; background: rgba(255,255,255,.12); }
`;

const BASIC_KEYS = [
  { k: "back", label: "⌫", cls: "fn" },
  { k: "AC", label: "AC", cls: "fn" },
  { k: "%", label: "%", cls: "fn" },
  { k: "/", label: "÷", cls: "op" },
  { k: "7", label: "7" }, { k: "8", label: "8" }, { k: "9", label: "9" }, { k: "*", label: "×", cls: "op" },
  { k: "4", label: "4" }, { k: "5", label: "5" }, { k: "6", label: "6" }, { k: "-", label: "−", cls: "op" },
  { k: "1", label: "1" }, { k: "2", label: "2" }, { k: "3", label: "3" }, { k: "+", label: "+", cls: "op" },
  { k: "±", label: "+/−" }, { k: "0", label: "0" }, { k: ".", label: "." }, { k: "=", label: "=", cls: "op" },
];

const SCI_LEFT = [
  { k: "m-", label: "m−", cls: "sci" }, { k: "y^x", label: "yˣ", cls: "sci" }, { k: "2^x", label: "2ˣ", cls: "sci" }, { k: "logy", label: "logᵧ", cls: "sci" },
  { k: "mr", label: "mr", cls: "sci" }, { k: "x²", label: "x²", cls: "sci" }, { k: "x³", label: "x³", cls: "sci" }, { k: "log2", label: "log₂", cls: "sci" },
  { k: "(", label: "(", cls: "sci" }, { k: "√", label: "√x", cls: "sci" }, { k: "∛", label: "∛x", cls: "sci" }, { k: "ln", label: "ln", cls: "sci" },
  { k: ")", label: ")", cls: "sci" }, { k: "1/x", label: "¹∕ₓ", cls: "sci" }, { k: "x!", label: "x!", cls: "sci" }, { k: "log", label: "log", cls: "sci" },
  { k: "π", label: "π", cls: "sci" }, { k: "e", label: "e", cls: "sci" }, { k: "EE", label: "EE", cls: "sci" }, { k: "Rand", label: "Rand", cls: "sci" },
];

function fmt(n) {
  if (!Number.isFinite(n)) return "Error";
  const abs = Math.abs(n);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) return n.toExponential(6).replace(/\.?0+e/, "e");
  const s = String(Number(n.toPrecision(12)));
  if (s.includes("e")) return s;
  const [a, b] = s.split(".");
  const withCommas = a.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return b != null ? `${withCommas}.${b}` : withCommas;
}

function parseDisplay(s) {
  return Number(String(s).replace(/,/g, ""));
}

/**
 * @param {HTMLElement} root
 * @param {{ setTitle?: Function, toolbarSlot?: HTMLElement }} api
 */
export function mountCalculator(root, api = {}) {
  ensureStyle("gg-calculator-style", STYLE);
  api.setTitle?.("");

  let mode = "basic";
  let display = "0";
  let hist = "";
  let acc = null;
  let pending = null;
  let fresh = true;
  let memory = 0;
  let menuOpen = false;

  if (api.toolbarSlot) {
    api.toolbarSlot.innerHTML = `
      <button type="button" class="gg-calc-tb-btn" data-hist title="History" aria-label="History">
        <svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 12h8M8 15h5"/></svg>
      </button>
      <button type="button" class="gg-calc-tb-btn" data-mode-btn title="Mode" aria-label="Calculator mode">
        <svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h3M13 11h3M8 15h3M13 15h3"/></svg>
      </button>`;
  }

  root.innerHTML = `
    <div class="gg-calc" data-root>
      <div class="gg-calc-display">
        <div class="gg-calc-hist" data-hist-line></div>
        <div class="gg-calc-value" data-value>0</div>
      </div>
      <div class="gg-calc-pad" data-pad></div>
      <div class="gg-calc-menu" data-menu role="menu">
        <button type="button" data-set-mode="basic"><span class="chk"></span><span class="ico">+−</span>Basic</button>
        <button type="button" data-set-mode="scientific"><span class="chk"></span><span class="ico">f(x)</span>Scientific</button>
        <button type="button" data-set-mode="programmer"><span class="chk"></span><span class="ico">⌁</span>Programmer</button>
        <div class="sep"></div>
        <button type="button" data-noop><span class="chk"></span><span class="ico">⇄</span>Convert</button>
        <button type="button" data-noop><span class="chk"></span><span class="ico">≡</span>RPN Mode</button>
        <div class="sep"></div>
        <button type="button" data-noop><span class="chk"></span><span class="ico">∑</span>Math Notes…</button>
      </div>
    </div>`;

  const shell = root.querySelector("[data-root]");
  const pad = root.querySelector("[data-pad]");
  const valueEl = root.querySelector("[data-value]");
  const histEl = root.querySelector("[data-hist-line]");
  const menu = root.querySelector("[data-menu]");

  function opSymbol(op) {
    return ({ "/": "÷", "*": "×", "-": "−", "+": "+" })[op] || op;
  }

  function paint() {
    valueEl.textContent = display;
    histEl.textContent = hist;
    const size = display.length > 9 ? 32 : display.length > 6 ? 38 : 44;
    valueEl.style.fontSize = `${size}px`;
    shell.classList.toggle("scientific", mode === "scientific");
    menu.querySelectorAll("[data-set-mode]").forEach((btn) => {
      const on = btn.dataset.setMode === mode;
      btn.querySelector(".chk").textContent = on ? "✓" : "";
    });
    pad.querySelectorAll(".op").forEach((btn) => {
      btn.classList.toggle("active", pending && btn.dataset.k === pending && fresh && display !== "Error");
    });
  }

  function renderPad() {
    const keys = mode === "scientific"
      ? (() => {
          const out = [];
          for (let r = 0; r < 5; r += 1) {
            out.push(SCI_LEFT[r * 4], SCI_LEFT[r * 4 + 1], SCI_LEFT[r * 4 + 2], SCI_LEFT[r * 4 + 3]);
            out.push(BASIC_KEYS[r * 4], BASIC_KEYS[r * 4 + 1], BASIC_KEYS[r * 4 + 2], BASIC_KEYS[r * 4 + 3]);
          }
          return out;
        })()
      : BASIC_KEYS;

    pad.innerHTML = keys.map((key) => {
      const cls = `gg-calc-key ${key.cls || ""}`;
      if (key.k === "back") {
        return `<button type="button" class="${cls}" data-k="back" aria-label="Delete">
          <svg viewBox="0 0 24 24"><path d="M9 6H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5-6 5-6z"/><path d="M12 10l4 4m0-4-4 4"/></svg>
        </button>`;
      }
      return `<button type="button" class="${cls}" data-k="${key.k}">${key.label}</button>`;
    }).join("");
    paint();
  }

  function applyPending() {
    const cur = parseDisplay(display);
    if (acc == null || !pending) return cur;
    let next = cur;
    if (pending === "+") next = acc + cur;
    if (pending === "-") next = acc - cur;
    if (pending === "*") next = acc * cur;
    if (pending === "/") next = cur === 0 ? NaN : acc / cur;
    return next;
  }

  function setDisplayNum(n) {
    display = fmt(n);
    fresh = true;
  }

  function press(k) {
    if (k === "AC") {
      display = "0"; hist = ""; acc = null; pending = null; fresh = true; paint(); return;
    }
    if (k === "back") {
      if (fresh) return;
      const raw = display.replace(/,/g, "");
      display = fmt(Number(raw.slice(0, -1) || "0"));
      if (raw.length <= 1) display = "0";
      else if (raw.includes(".")) display = raw.slice(0, -1);
      else display = fmt(Number(raw.slice(0, -1) || "0"));
      paint(); return;
    }
    if (k === "±") {
      setDisplayNum(-parseDisplay(display));
      fresh = false;
      paint(); return;
    }
    if (k === "%") {
      setDisplayNum(parseDisplay(display) / 100);
      paint(); return;
    }
    if (k === "mr") { setDisplayNum(memory); paint(); return; }
    if (k === "m-") { memory -= parseDisplay(display); paint(); return; }
    if (k === "π") { setDisplayNum(Math.PI); paint(); return; }
    if (k === "e") { setDisplayNum(Math.E); paint(); return; }
    if (k === "Rand") { setDisplayNum(Math.random()); paint(); return; }
    if (k === "√") { setDisplayNum(Math.sqrt(parseDisplay(display))); paint(); return; }
    if (k === "∛") { setDisplayNum(Math.cbrt(parseDisplay(display))); paint(); return; }
    if (k === "x²") { setDisplayNum(parseDisplay(display) ** 2); paint(); return; }
    if (k === "x³") { setDisplayNum(parseDisplay(display) ** 3); paint(); return; }
    if (k === "1/x") { setDisplayNum(1 / parseDisplay(display)); paint(); return; }
    if (k === "ln") { setDisplayNum(Math.log(parseDisplay(display))); paint(); return; }
    if (k === "log") { setDisplayNum(Math.log10(parseDisplay(display))); paint(); return; }
    if (k === "log2") { setDisplayNum(Math.log2(parseDisplay(display))); paint(); return; }
    if (k === "x!") {
      const n = Math.floor(parseDisplay(display));
      let f = 1;
      if (n < 0 || n > 170) setDisplayNum(NaN);
      else {
        for (let i = 2; i <= n; i += 1) f *= i;
        setDisplayNum(f);
      }
      paint(); return;
    }
    if (k === "2^x") { setDisplayNum(2 ** parseDisplay(display)); paint(); return; }

    if ("+-*/".includes(k)) {
      const next = applyPending();
      if (!Number.isFinite(next)) { display = "Error"; acc = null; pending = null; hist = ""; paint(); return; }
      acc = next;
      pending = k;
      hist = `${fmt(acc)}${opSymbol(k)}`;
      setDisplayNum(acc);
      fresh = true;
      paint(); return;
    }

    if (k === "=") {
      if (!pending) return;
      const left = acc;
      const right = parseDisplay(display);
      const next = applyPending();
      hist = `${fmt(left)}${opSymbol(pending)}${fmt(right)}`;
      setDisplayNum(next);
      acc = null;
      pending = null;
      paint(); return;
    }

    if (k === ".") {
      const raw = fresh ? "0" : display.replace(/,/g, "");
      if (raw.includes(".")) return;
      display = `${raw}.`;
      fresh = false;
      paint(); return;
    }

    if (/^\d$/.test(k)) {
      let raw = fresh ? "" : display.replace(/,/g, "");
      if (raw === "0" && k !== ".") raw = "";
      raw += k;
      if (raw.includes(".")) {
        const [a, b] = raw.split(".");
        display = `${a.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${b}`;
      } else {
        display = fmt(Number(raw));
      }
      fresh = false;
      paint(); return;
    }
  }

  function setMenu(open) {
    menuOpen = open;
    menu.classList.toggle("open", open);
  }

  pad.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-k]");
    if (!btn) return;
    press(btn.dataset.k);
  });

  menu.addEventListener("click", (e) => {
    const modeBtn = e.target.closest("[data-set-mode]");
    if (modeBtn) {
      mode = modeBtn.dataset.setMode === "programmer" ? "basic" : modeBtn.dataset.setMode;
      setMenu(false);
      renderPad();
      return;
    }
    if (e.target.closest("[data-noop]")) {
      const btn = e.target.closest("[data-noop]");
      menu.querySelectorAll("button").forEach((b) => b.classList.remove("hot"));
      btn.classList.add("hot");
      setTimeout(() => setMenu(false), 180);
    }
  });

  api.toolbarSlot?.addEventListener("click", (e) => {
    if (e.target.closest("[data-mode-btn]")) {
      setMenu(!menuOpen);
      return;
    }
    if (e.target.closest("[data-hist]")) {
      hist = hist || "History";
      paint();
    }
  });

  document.addEventListener("pointerdown", (e) => {
    if (!menuOpen) return;
    if (menu.contains(e.target) || api.toolbarSlot?.contains(e.target)) return;
    setMenu(false);
  });

  window.addEventListener("keydown", (e) => {
    if (!root.isConnected) return;
    const map = { Enter: "=", Escape: "AC", Backspace: "back", ",": "." };
    const k = map[e.key] || e.key;
    if (/^[0-9+\-*/.=%]$/.test(k) || k === "back" || k === "AC") {
      e.preventDefault();
      press(k === "-" ? "-" : k);
    }
  });

  renderPad();
}
