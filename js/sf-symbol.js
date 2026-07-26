/**
 * SF Symbols helper.
 *
 * Raster glyphs come from the local SF Symbols library (see
 * tools/sync-sf-symbols.py). A few marks the system needs were never SF
 * Symbols — Bluetooth, AirDrop, Stage Manager, Touch ID, the pointing devices
 * — so those are drawn here as inline SVG rather than substituted with a
 * lookalike from another icon set.
 *
 * Use for chrome UI only, never for app logos.
 */
const BASE = "assets/sf-symbols";

/* Names this build asks for that the bundled library spells differently. */
const ALIASES = {
  "speaker.wave.1.fill": "speaker.1.fill",
  "speaker.wave.2.fill": "speaker.2",
  "speaker.wave.3.fill": "speaker.3.fill",
  "circle.lefthalf.filled": "circle.lefthalf.fill",
  "circle.righthalf.filled": "circle.righthalf.fill",
  "gearshape": "gear",
  "gearshape.fill": "gear",
  "xmark.circle": "xmark",
  "rectangle.on.rectangle.fill": "rectangle.on.rectangle",
};

/*
 * Glyphs with no SF Symbols equivalent, drawn on the 24×24 SF grid so they sit
 * on the same optical baseline as the raster set.
 */
const DRAWN = {
  bluetooth:
    '<path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" d="M8 7.6 16 16.4 12 20V4l4 3.6L8 16.4"/>',
  airdrop:
    '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M5.4 13.4a8.4 8.4 0 0 1 13.2 0M8.2 16.4a4.8 4.8 0 0 1 7.6 0"/>' +
    '<circle cx="12" cy="20" r="1.5" fill="currentColor"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M12 3.2 15.6 9.4H8.4z"/>',
  "stage.manager":
    '<rect x="8.5" y="5.5" width="12" height="13" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
    '<rect x="3" y="7.6" width="3.6" height="3.4" rx="1.1" fill="currentColor"/>' +
    '<rect x="3" y="13" width="3.6" height="3.4" rx="1.1" fill="currentColor"/>',
  touchid:
    '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M12 3.6c-3.2 0-5.9 1.7-7.3 4M19.3 7.6a8.6 8.6 0 0 0-3.2-3.1M12 20.4c-2.4-1.9-3.6-4.6-3.6-8a3.6 3.6 0 0 1 7.2 0c0 1.5-.2 2.9-.7 4.1M5.4 18.4A11 11 0 0 1 4.4 12.4a7.6 7.6 0 0 1 .6-3M19.6 16.6c.3-1.4.4-2.8.4-4.2A8 8 0 0 0 8.9 4.9"/>',
  mouse:
    '<rect x="6.6" y="2.8" width="10.8" height="18.4" rx="5.4" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
    '<path stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M12 6.4v3.2"/>',
  trackpad:
    '<rect x="3.2" y="5.4" width="17.6" height="13.2" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
    '<path stroke="currentColor" stroke-width="1.5" d="M3.2 14.8h17.6"/>',
  "control.center":
    '<rect x="3.4" y="3.4" width="7.4" height="7.4" rx="2.4" fill="currentColor"/>' +
    '<rect x="13.2" y="3.4" width="7.4" height="7.4" rx="2.4" fill="currentColor" opacity=".55"/>' +
    '<rect x="3.4" y="13.2" width="7.4" height="7.4" rx="2.4" fill="currentColor" opacity=".55"/>' +
    '<rect x="13.2" y="13.2" width="7.4" height="7.4" rx="2.4" fill="currentColor"/>',
  "screen.record":
    '<circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<circle cx="12" cy="12" r="4.4" fill="currentColor"/>',
  accessibility:
    '<circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
    '<circle cx="12" cy="6.9" r="1.7" fill="currentColor"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" ' +
    'd="M6.9 10.1h10.2M12 10.4v4.2M12 14.6l-2.1 4.1M12 14.6l2.1 4.1"/>',
  "dock.rectangle":
    '<rect x="2.6" y="4.4" width="18.8" height="15.2" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
    '<path stroke="currentColor" stroke-width="1.5" d="M2.6 15.6h18.8"/>' +
    '<circle cx="7.4" cy="17.6" r="1" fill="currentColor"/>' +
    '<circle cx="12" cy="17.6" r="1" fill="currentColor"/>' +
    '<circle cx="16.6" cy="17.6" r="1" fill="currentColor"/>',
  menubar:
    '<rect x="2.6" y="4.4" width="18.8" height="15.2" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
    '<path stroke="currentColor" stroke-width="1.5" d="M2.6 8.4h18.8"/>' +
    '<circle cx="6" cy="6.4" r="0.9" fill="currentColor"/>' +
    '<circle cx="9" cy="6.4" r="0.9" fill="currentColor"/>',
};

/** True when the mark is drawn here rather than loaded from the raster set. */
export function isDrawn(name) {
  return Object.prototype.hasOwnProperty.call(DRAWN, name);
}

/** @param {string} name SF Symbol name (e.g. magnifyingglass) */
export function sfUrl(name) {
  return `${BASE}/${ALIASES[name] ?? name}.png`;
}

/**
 * Absolute URL for the glyph.
 *
 * A `url()` inside a CSS custom property is resolved against the stylesheet
 * that *uses* the variable, not the document, so a relative path handed to a
 * mask would be looked up next to the CSS file. Always pass this one.
 */
export function sfAbsoluteUrl(name) {
  return new URL(sfUrl(name), document.baseURI).href;
}

/**
 * Inline markup for toolbars, sidebars and Control Centre.
 * @param {string} name
 * @param {{ size?: number, className?: string, title?: string, white?: boolean }} [opts]
 */
export function sf(name, opts = {}) {
  const size = opts.size ?? 14;
  const cls = opts.className ? `gg-sf ${opts.className}` : "gg-sf";
  const title = opts.title ? ` title="${opts.title}"` : "";

  if (isDrawn(name)) {
    return (
      `<svg class="${cls} gg-sf-drawn" viewBox="0 0 24 24" width="${size}" height="${size}"` +
      ` fill="none" aria-hidden="true"${title}>${DRAWN[name]}</svg>`
    );
  }

  const src = opts.white ? `${BASE}/white/${ALIASES[name] ?? name}.png` : sfUrl(name);
  return `<img class="${cls}" src="${src}" width="${size}" height="${size}" alt="" draggable="false"${title} aria-hidden="true">`;
}

/**
 * Fill every `data-sf="name"` placeholder in a tree with its glyph. Lets static
 * markup name SF Symbols without hard-coding asset paths or inline SVG.
 */
export function hydrateSymbols(root = document) {
  const scope = root instanceof Element || root instanceof Document ? root : document;
  scope.querySelectorAll?.("[data-sf]").forEach((el) => {
    if (el.dataset.sfDone === "1") return;
    el.dataset.sfDone = "1";
    el.insertAdjacentHTML("beforeend", sf(el.dataset.sf, { size: el.dataset.sfSize ? +el.dataset.sfSize : 16 }));
  });
}
