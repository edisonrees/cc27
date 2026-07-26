/**
 * Full-screen Launchpad overlay (true macOS behavior — not a window).
 */
import { mountLaunchpad } from "./apps/launchpad.js";

let host = null;
let keyHandler = null;

export function isLaunchpadOpen() {
  return !!(host && !host.classList.contains("hidden"));
}

export function closeLaunchpad() {
  if (!host || host.classList.contains("hidden")) return;
  host.classList.add("closing");
  document.querySelector('.dock-item[data-app="launchpad"]')?.classList.remove("open", "lp-active");
  if (keyHandler) {
    window.removeEventListener("keydown", keyHandler, true);
    keyHandler = null;
  }
  const finish = () => {
    host?.classList.add("hidden");
    host?.classList.remove("closing");
    host?.replaceChildren();
  };
  setTimeout(finish, 220);
}

export function openLaunchpad({ openApp } = {}) {
  if (isLaunchpadOpen()) {
    closeLaunchpad();
    return;
  }

  if (!host) {
    host = document.createElement("div");
    host.id = "launchpad-overlay";
    host.className = "launchpad-overlay hidden";
    host.setAttribute("role", "dialog");
    host.setAttribute("aria-label", "Launchpad");
    host.setAttribute("aria-modal", "true");
    document.getElementById("desktop")?.appendChild(host);

    host.addEventListener("click", (e) => {
      if (!isLaunchpadOpen()) return;
      if (
        e.target.closest(".gg-launchpad-app") ||
        e.target.closest(".gg-lp-search-pill") ||
        e.target.closest(".gg-input") ||
        e.target.closest(".gg-launchpad-dots") ||
        e.target.closest(".gg-launchpad-folder-overlay") ||
        e.target.closest(".gg-launchpad-folder-sheet")
      ) {
        return;
      }
      closeLaunchpad();
    });
  }

  host.classList.remove("hidden", "closing");
  host.replaceChildren();
  const stage = document.createElement("div");
  stage.className = "launchpad-stage";
  host.appendChild(stage);

  document.querySelector('.dock-item[data-app="launchpad"]')?.classList.add("open", "lp-active");

  mountLaunchpad(stage, {
    setTitle() {},
    openApp: (id) => {
      closeLaunchpad();
      openApp?.(id);
    },
    toast() {},
  });

  if (keyHandler) window.removeEventListener("keydown", keyHandler, true);
  keyHandler = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeLaunchpad();
    }
  };
  window.addEventListener("keydown", keyHandler, true);
}
