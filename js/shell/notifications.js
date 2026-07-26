/** Notifications + toast stack */

import { getSettings } from "./settings.js";

const MAX = 5;
let stack = null;

function ensureStack() {
  if (stack) return stack;
  stack = document.createElement("div");
  stack.className = "gg-toast-stack";
  stack.id = "gg-toast-stack";
  document.body.appendChild(stack);
  return stack;
}

export function pushNotification({ title, body = "", timeout = 4200, force = false } = {}) {
  if (!force && getSettings().notifications === false) return null;
  const host = ensureStack();
  const el = document.createElement("div");
  el.className = "gg-toast liquid-glass";
  el.innerHTML = `<strong>${escapeHtml(title)}</strong><div class="gg-muted">${escapeHtml(body)}</div>`;
  host.prepend(el);
  while (host.children.length > MAX) host.lastChild.remove();
  const t = setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity .2s ease";
    setTimeout(() => el.remove(), 220);
  }, timeout);
  el.addEventListener("click", () => {
    clearTimeout(t);
    el.style.opacity = "0";
    el.style.transition = "opacity .12s ease";
    setTimeout(() => el.remove(), 120);
  });
  return el;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function initNotifications() {
  window.addEventListener("gg:notify", (e) => pushNotification(e.detail || {}));
  window.addEventListener("gg:toast", (e) => {
    const msg = e.detail?.message || e.detail?.title || "";
    if (msg) pushNotification({ title: msg, body: e.detail?.body || "" });
  });
}
