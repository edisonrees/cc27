/*
 * Liquid obround switches.
 *
 * Every switch in the OS is the same object: an opaque white capsule riding
 * inside a wider track. This module owns the capsule's motion and material —
 * apps keep their own click handlers and their own `.on` / aria state, and the
 * gesture layer only makes sure the visual progress agrees with them.
 *
 * Behaviour:
 *   press          capsule swells and turns to glass, then springs across
 *   press + drag   capsule follows the pointer with extra resistance and is
 *                  pushed away from the middle of its travel
 *   release        state is whatever side the capsule's centre landed on
 */

const SELECTOR = ".gg-toggle,.gg-switch,.gg-ss-toggle,.toggle";

/* Pointer travel is damped, so the capsule always lags the finger a little. */
const RESISTANCE = 0.82;
/* < 1 expands motion near the centre — the capsule slides off the midpoint. */
const CENTRE_REPULSION = 0.62;
/* Pointer distance before a press is treated as a drag. */
const DRAG_SLOP = 3;

const gestures = new Map();

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function isOn(el) {
  return (
    el.classList.contains("on") ||
    el.classList.contains("active") ||
    el.getAttribute("aria-pressed") === "true" ||
    el.getAttribute("aria-checked") === "true"
  );
}

/** Give a switch its capsule, once. */
function upgrade(el) {
  if (el.querySelector(":scope > .gg-sw-cap")) return;
  const cap = document.createElement("span");
  cap.className = "gg-sw-cap";
  cap.setAttribute("aria-hidden", "true");
  el.appendChild(cap);
}

export function upgradeSwitches(root = document) {
  const scope = root instanceof Element || root instanceof Document ? root : document;
  if (scope instanceof Element && scope.matches?.(SELECTOR)) upgrade(scope);
  scope.querySelectorAll?.(SELECTOR).forEach(upgrade);
}

/** Drop the gesture's inline overrides and let declarative state drive again. */
function settle(el) {
  el.style.removeProperty("--p");
  el.style.removeProperty("--buckle");
  el.style.removeProperty("--sw-track");
  el.classList.remove("is-dragging", "is-buckling");
}

function paint(el, progress) {
  el.style.setProperty("--p", progress.toFixed(4));
  const buckle = 1 - Math.abs(progress * 2 - 1);
  el.style.setProperty("--buckle", buckle.toFixed(3));
  el.classList.toggle("is-buckling", buckle > 0.42);
  // The track commits the moment the capsule's centre crosses the midpoint.
  el.style.setProperty("--sw-track", progress >= 0.5 ? "#00ca48" : "#e9e9ea");
}

function progressFromPointer(gesture, clientX) {
  const { rect, travel, grabOffset, startProgress } = gesture;
  const centre = rect.left + rect.width / 2;
  const wanted = (clientX - grabOffset - centre) / travel + 0.5;
  const damped = startProgress + (wanted - startProgress) * RESISTANCE;
  const signed = (clamp01(damped) - 0.5) * 2;
  const repelled = Math.sign(signed) * Math.abs(signed) ** CENTRE_REPULSION;
  return clamp01(0.5 + repelled / 2);
}

function onPointerDown(event) {
  const el = event.target?.closest?.(SELECTOR);
  if (!el || event.button !== 0 || el.disabled || el.getAttribute("aria-disabled") === "true") return;
  upgrade(el);

  const rect = el.getBoundingClientRect();
  const cap = el.querySelector(":scope > .gg-sw-cap");
  const capRect = cap?.getBoundingClientRect();
  const capWidth = capRect?.width || rect.height * 1.1;
  const capCentre = capRect ? capRect.left + capRect.width / 2 : rect.left + rect.width / 2;
  const startProgress = isOn(el) ? 1 : 0;

  gestures.set(event.pointerId, {
    el,
    rect,
    startX: event.clientX,
    startProgress,
    progress: startProgress,
    travel: Math.max(1, rect.width - 4 - capWidth),
    // Grabbing the capsule off-centre must not teleport it under the finger.
    grabOffset: Math.abs(event.clientX - capCentre) <= capWidth ? event.clientX - capCentre : 0,
    moved: false,
  });

  el.classList.add("is-held");
  paint(el, startProgress);
  try { el.setPointerCapture(event.pointerId); } catch { /* capture is optional */ }
}

function onPointerMove(event) {
  const gesture = gestures.get(event.pointerId);
  if (!gesture) return;
  if (!gesture.moved) {
    if (Math.abs(event.clientX - gesture.startX) < DRAG_SLOP) return;
    gesture.moved = true;
    gesture.el.classList.add("is-dragging");
  }
  event.preventDefault();
  gesture.progress = progressFromPointer(gesture, event.clientX);
  paint(gesture.el, gesture.progress);
}

function finish(event, cancelled) {
  const gesture = gestures.get(event.pointerId);
  if (!gesture) return;
  gestures.delete(event.pointerId);
  const { el } = gesture;
  el.classList.remove("is-held");

  if (cancelled) {
    settle(el);
    return;
  }

  if (gesture.moved) {
    const landedOn = gesture.progress >= 0.5;
    paint(el, landedOn ? 1 : 0);
    el.classList.remove("is-dragging", "is-buckling");
    // A drag that ended on the side it started from changed nothing, so the
    // click it would otherwise produce must not toggle the app's state.
    if (landedOn === Boolean(gesture.startProgress)) el.dataset.ggSwallowClick = "1";
  } else {
    // A plain press: let the click flip the class, then hand the capsule back
    // to CSS so it springs across at its own timing.
    el.style.removeProperty("--buckle");
    el.style.removeProperty("--sw-track");
  }

  // Safety net if no click follows (released off-target, or handler removed).
  window.clearTimeout(el._ggSettle);
  el._ggSettle = window.setTimeout(() => settle(el), 420);
}

function onClick(event) {
  const el = event.target?.closest?.(SELECTOR);
  if (!el) return;
  if (el.dataset.ggSwallowClick === "1") {
    delete el.dataset.ggSwallowClick;
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  // Let the app flip its own state first, then re-sync the capsule.
  window.setTimeout(() => {
    window.clearTimeout(el._ggSettle);
    settle(el);
  }, 0);
}

function onKeyDown(event) {
  const el = event.target?.closest?.(SELECTOR);
  if (!el || (event.key !== " " && event.key !== "Enter")) return;
  el.classList.add("is-held");
  window.setTimeout(() => el.classList.remove("is-held"), 190);
}

export function initSwitches() {
  upgradeSwitches(document);

  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("pointermove", onPointerMove, { capture: true, passive: false });
  document.addEventListener("pointerup", (e) => finish(e, false), true);
  document.addEventListener("pointercancel", (e) => finish(e, true), true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("keydown", onKeyDown, true);

  // Apps mount their own markup long after boot.
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (node.nodeType === 1) upgradeSwitches(node);
      });
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
