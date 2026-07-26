/** Shared context menu */

let menuEl = null;

export function hideContextMenu() {
  menuEl?.remove();
  menuEl = null;
}

export function showContextMenu(x, y, items = []) {
  hideContextMenu();
  menuEl = document.createElement("div");
  menuEl.className = "gg-menu";
  menuEl.setAttribute("role", "menu");
  menuEl.innerHTML = items
    .map((item) => {
      if (item === "-" || item?.sep) return `<div class="sep"></div>`;
      const shortcut = item.shortcut ? `<span class="gg-kbd">${item.shortcut}</span>` : "";
      return `<button type="button" role="menuitem" data-id="${item.id || ""}" ${item.disabled ? "disabled" : ""}><span>${item.label}</span>${shortcut}</button>`;
    })
    .join("");

  document.body.appendChild(menuEl);
  const rect = menuEl.getBoundingClientRect();
  const left = Math.min(x, window.innerWidth - rect.width - 8);
  const top = Math.min(y, window.innerHeight - rect.height - 8);
  menuEl.style.left = `${Math.max(8, left)}px`;
  menuEl.style.top = `${Math.max(8, top)}px`;

  const onClick = (e) => {
    const btn = e.target.closest("button[data-id]");
    if (btn) {
      const item = items.find((i) => i && i.id === btn.dataset.id);
      item?.action?.();
    }
    hideContextMenu();
  };
  menuEl.addEventListener("click", onClick);
  const closer = (e) => {
    if (!menuEl?.contains(e.target)) hideContextMenu();
  };
  setTimeout(() => {
    window.addEventListener("pointerdown", closer, { once: true });
    window.addEventListener("blur", hideContextMenu, { once: true });
    window.addEventListener("keydown", (e) => e.key === "Escape" && hideContextMenu(), { once: true });
  }, 0);
  return menuEl;
}

export function bindContextMenu(el, getItems) {
  el.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const items = typeof getItems === "function" ? getItems(e) : getItems;
    if (items?.length) showContextMenu(e.clientX, e.clientY, items);
  });
}
