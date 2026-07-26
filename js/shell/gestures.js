/** Touchpad / wheel gesture helpers */

export function onPinch(el, handler) {
  let lastDist = null;
  el.addEventListener(
    "wheel",
    (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      handler({ scaleDelta: e.deltaY < 0 ? 1.05 : 0.95, event: e });
    },
    { passive: false }
  );

  el.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      const [a, b] = e.touches;
      lastDist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    }
  });
  el.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length !== 2 || lastDist == null) return;
      const [a, b] = e.touches;
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      handler({ scaleDelta: dist / lastDist, event: e });
      lastDist = dist;
    },
    { passive: true }
  );
  el.addEventListener("touchend", () => {
    lastDist = null;
  });
}

export function onSwipe(el, handler, { threshold = 48 } = {}) {
  let start = null;
  el.addEventListener("pointerdown", (e) => {
    start = { x: e.clientX, y: e.clientY, t: Date.now() };
  });
  el.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dt = Date.now() - start.t;
    start = null;
    if (dt > 600) return;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;
    if (Math.abs(dx) > Math.abs(dy)) handler({ dir: dx > 0 ? "right" : "left", dx, dy });
    else handler({ dir: dy > 0 ? "down" : "up", dx, dy });
  });
}
