/** Global keyboard shortcut registry */

const bindings = new Map();

function norm(e) {
  const parts = [];
  if (e.metaKey || e.ctrlKey) parts.push("mod");
  if (e.shiftKey) parts.push("shift");
  if (e.altKey) parts.push("alt");
  parts.push((e.key || "").toLowerCase());
  return parts.join("+");
}

export function registerShortcut(combo, handler, { allowInInputs = false } = {}) {
  const key = combo.toLowerCase().replace(/cmd|command|ctrl|control/g, "mod");
  if (!bindings.has(key)) bindings.set(key, []);
  bindings.get(key).push({ handler, allowInInputs });
  return () => {
    const list = bindings.get(key) || [];
    const i = list.findIndex((x) => x.handler === handler);
    if (i >= 0) list.splice(i, 1);
  };
}

export function initShortcuts() {
  window.addEventListener("keydown", (e) => {
    const inInput = e.target.closest("input, textarea, [contenteditable='true']");
    const key = norm(e);
    const list = bindings.get(key);
    if (!list?.length) return;
    for (const item of [...list].reverse()) {
      if (inInput && !item.allowInInputs) continue;
      const handled = item.handler(e) !== false;
      if (handled) {
        e.preventDefault();
        break;
      }
    }
  });
}
