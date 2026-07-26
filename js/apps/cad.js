/**
 * GateCAD — Fusion-style parametric CAD (OCCT): sketch → extrude/cut, fillet, chamfer, loft, .f3d/.step import
 */
import * as THREE from "../../vendor/three/three.module.js";
import { OrbitControls } from "../../vendor/three/examples/jsm/controls/OrbitControls.js";
import { STLExporter } from "../../vendor/three/examples/jsm/exporters/STLExporter.js";
import { OBJExporter } from "../../vendor/three/examples/jsm/exporters/OBJExporter.js";
import { GLTFExporter } from "../../vendor/three/examples/jsm/exporters/GLTFExporter.js";
import { FUSION_FEATURES, FUSION_UI_CHROME } from "./fusion-features-data.js";
import { rebuildWithOcct, importStepToMesh, warmOcct } from "./cad-occt.js";
import { importF3D, isF3DFile } from "./cad-f3d.js";

const uid = (p = "F") => `${p}${Math.random().toString(36).slice(2, 8)}`;
console.info("[GateCAD]", FUSION_UI_CHROME.theme?.name || "Fusion Light Gray", "· OCCT parametric");

const UNIT_TO_MM = { mm: 1, cm: 10, in: 25.4 };
function toMm(v, units) {
  return v * (UNIT_TO_MM[units] || 1);
}
function fromMm(v, units) {
  return v / (UNIT_TO_MM[units] || 1);
}

const ICONS = {
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/></svg>`,
  cyl: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/></svg>`,
  sphere: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="3.5" ry="8"/><path d="M4.5 12h15"/></svg>`,
  sketch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 20 14 4l6 6L10 20H4v-6Z"/><path d="M12 6l6 6"/></svg>`,
  extrude: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="14" width="10" height="6" rx="1"/><path d="M8 14V7h10v9h-3M10 4l3 3-3 3"/></svg>`,
  cut: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8h16M4 16h16M8 4v16M16 4v16"/><path d="M9 9h6v6H9z"/></svg>`,
  hole: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/></svg>`,
  fillet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19V9a6 6 0 0 1 6-6h8"/><path d="M5 19h14"/></svg>`,
  chamfer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19V8l7-4h7v15H5Z"/><path d="M5 8h7V4"/></svg>`,
  loft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="5" rx="7" ry="2.5"/><ellipse cx="12" cy="19" rx="4" ry="2"/><path d="M5 5c0 5 2 9 7 14M19 5c0 5-2 9-7 14"/></svg>`,
  move: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3v18M3 12h18M7 7l-4 5 4 5M17 7l4 5-4 5"/></svg>`,
  press: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 20h8M12 4v12M8 12l4 4 4-4"/></svg>`,
  mirror: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3v18M5 8l5 4-5 4V8Zm14 0-5 4 5 4V8Z"/></svg>`,
  pattern: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/></svg>`,
  measure: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 20 20 4M8 20h.01M12 16h.01M16 12h.01M20 8h.01"/></svg>`,
  section: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><path d="M4.5 12h15"/></svg>`,
  orbit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 4a8 8 0 1 0 8 8"/><path d="M12 4v4l3-1"/></svg>`,
  pan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14M8 8l-3 4 3 4M16 8l3 4-3 4"/></svg>`,
  zoom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="6"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg>`,
  fit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`,
  export: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3v10M8 9l4 4 4-4M5 18h14"/></svg>`,
  combine: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 11 12 4l8 7v9H4v-9Z"/></svg>`,
};

function toolBtn(id, label, icon, title = label) {
  return `<button type="button" class="f360-tool" data-cmd="${id}" title="${title}">${ICONS[icon] || ""}<span>${label}</span></button>`;
}

export function mountCAD(root) {
  root.innerHTML = `
    <div class="f360" tabindex="0" data-theme="light-gray">
      <header class="f360-appbar">
        <button class="f360-data" data-cmd="toggle-data" title="Data Panel">☰</button>
        <div class="f360-filemenu">
          <button data-cmd="new">New Design</button>
          <button data-cmd="import-cad">Import .f3d / STEP / JSON</button>
          <button data-cmd="export-stl">Export STL</button>
          <button data-cmd="export-obj">Export OBJ</button>
          <button data-cmd="export-glb">Export GLB</button>
          <button data-cmd="export-json">Export JSON</button>
          <button data-cmd="open-features">All Fusion Features</button>
        </div>
        <div class="f360-docname" data-docname>Untitled</div>
        <div class="f360-units">
          <select data-units>
            <option value="mm" selected>mm</option>
            <option value="cm">cm</option>
            <option value="in">in</option>
          </select>
        </div>
      </header>

      <div class="f360-toolbar">
        <div class="f360-toolbar-top">
          <div class="f360-workspace">
            <select data-workspace>
              <option value="design" selected>DESIGN</option>
              <option value="generative">GENERATIVE DESIGN</option>
              <option value="render">RENDER</option>
              <option value="animation">ANIMATION</option>
              <option value="simulation">SIMULATION</option>
              <option value="manufacture">MANUFACTURE</option>
              <option value="drawing">DRAWING</option>
              <option value="electronics">ELECTRONICS</option>
            </select>
          </div>
          <div class="f360-tabs" data-tabs>
            <button class="active" data-tab="solid">SOLID</button>
            <button data-tab="sketch">SKETCH</button>
            <button data-tab="surface">SURFACE</button>
            <button data-tab="sheet">SHEET METAL</button>
            <button data-tab="tools">TOOLS</button>
          </div>
        </div>
        <div class="f360-cmds" data-cmdbar></div>
      </div>

      <div class="f360-sketchbar hidden" data-sketchbar>
        <span class="f360-sketchbar-label">Sketch</span>
        <button type="button" class="f360-tool active" data-sketch-tool="rect" title="Rectangle">Rect</button>
        <button type="button" class="f360-tool" data-sketch-tool="circle" title="Circle">Circle</button>
        <button type="button" class="f360-tool" data-sketch-tool="line" title="Line">Line</button>
        <button type="button" class="f360-tool" data-sketch-tool="polyline" title="Polyline">Poly</button>
        <button type="button" class="f360-mini primary" data-cmd="finish-sketch">Finish Sketch</button>
        <button type="button" class="f360-mini ghost" data-cmd="cancel-sketch">Cancel</button>
        <span class="muted" data-sketch-hint>Click-drag on the XY plane</span>
      </div>

      <div class="f360-body">
        <aside class="f360-data-panel hidden" data-data>
          <h3>Data Panel</h3>
          <div class="f360-data-item active">GateCAD Web · Local</div>
          <div class="f360-data-item">Samples / Bracket</div>
          <div class="f360-data-item">Samples / Sketch Extrude</div>
          <button class="f360-mini" data-cmd="load-bracket">Open Bracket Sample</button>
          <button class="f360-mini" data-cmd="load-sketch-demo">Open Sketch→Extrude→Fillet</button>
          <button class="f360-mini" data-cmd="load-loft-demo">Open Loft Sample</button>
          <button class="f360-mini" data-cmd="open-features">Browse All Fusion Features</button>
        </aside>

        <aside class="f360-browser" data-browser>
          <div class="f360-browser-head">Browser</div>
          <div data-tree></div>
        </aside>

        <main class="f360-canvas-wrap">
          <canvas class="f360-canvas" data-canvas></canvas>
          <div class="f360-viewcube" data-viewcube title="ViewCube">
            <button data-view="iso">ISO</button>
            <button data-view="top">Top</button>
            <button data-view="front">Front</button>
            <button data-view="right">Right</button>
            <button data-view="home">${ICONS.home}</button>
          </div>
          <div class="f360-nav" data-nav>
            ${toolBtn("nav-orbit", "Orbit", "orbit")}
            ${toolBtn("nav-pan", "Pan", "pan")}
            ${toolBtn("nav-zoom", "Zoom", "zoom")}
            ${toolBtn("nav-fit", "Fit", "fit")}
            <button class="f360-tool" data-cmd="toggle-grid" title="Grid"><span>Grid</span></button>
            <button class="f360-tool" data-cmd="toggle-edges" title="Edges"><span>Edges</span></button>
          </div>
          <div class="f360-hud" data-hud>OCCT parametric · Light Gray</div>
          <div class="f360-marking hidden" data-marking>
            <button data-cmd="create-sketch">Sketch</button>
            <button data-cmd="extrude">Extrude</button>
            <button data-cmd="fillet">Fillet</button>
            <button data-cmd="chamfer">Chamfer</button>
            <button data-cmd="loft">Loft</button>
            <button data-cmd="nav-fit">Fit</button>
          </div>
          <div class="f360-import-preview hidden" data-import-preview>
            <img alt="F3D preview" data-import-img />
            <p data-import-msg></p>
            <button class="f360-mini" data-cmd="close-import-preview">Close</button>
          </div>
        </main>

        <aside class="f360-props" data-props-panel>
          <div class="f360-browser-head">Parameters</div>
          <div data-params><p class="muted">Select a timeline feature</p></div>
          <div class="f360-features" data-features-panel>
            <div class="f360-browser-head">Fusion Feature Catalog</div>
            <input class="f360-features-search" data-feat-search placeholder="Search Extrude, Fillet, CAM…" />
            <div class="f360-features-list" data-feat-list></div>
          </div>
        </aside>
      </div>

      <footer class="f360-timeline" data-timeline>
        <div class="f360-tl-label">Timeline</div>
        <div class="f360-tl-track" data-tl-track></div>
        <div class="f360-tl-actions">
          <button data-cmd="undo" title="Undo">↶</button>
          <button data-cmd="redo" title="Redo">↷</button>
          <button data-cmd="rebuild" title="Compute All">⟳</button>
        </div>
      </footer>

      <div class="f360-dialog hidden" data-dialog>
        <div class="f360-dialog-card">
          <h3 data-dialog-title>Feature</h3>
          <div data-dialog-fields></div>
          <div class="f360-dialog-actions">
            <button class="ghost" data-dialog-cancel>Cancel</button>
            <button class="primary" data-dialog-ok>OK</button>
          </div>
        </div>
      </div>
      <input type="file" accept=".json,.gatecad.json,.f3d,.f3z,.step,.stp,application/json" data-file hidden />
    </div>
  `;

  const el = {
    root: root.querySelector(".f360"),
    canvas: root.querySelector("[data-canvas]"),
    tree: root.querySelector("[data-tree]"),
    params: root.querySelector("[data-params]"),
    tl: root.querySelector("[data-tl-track]"),
    hud: root.querySelector("[data-hud]"),
    dialog: root.querySelector("[data-dialog]"),
    dialogTitle: root.querySelector("[data-dialog-title]"),
    dialogFields: root.querySelector("[data-dialog-fields]"),
    data: root.querySelector("[data-data]"),
    marking: root.querySelector("[data-marking]"),
    cmdbar: root.querySelector("[data-cmdbar]"),
    file: root.querySelector("[data-file]"),
    docname: root.querySelector("[data-docname]"),
    sketchbar: root.querySelector("[data-sketchbar]"),
    sketchHint: root.querySelector("[data-sketch-hint]"),
    importPreview: root.querySelector("[data-import-preview]"),
    importImg: root.querySelector("[data-import-img]"),
    importMsg: root.querySelector("[data-import-msg]"),
  };

  const state = {
    units: "mm",
    name: "Untitled",
    features: [],
    selectedFeatureId: null,
    history: [],
    future: [],
    showGrid: true,
    showEdges: true,
    display: "shaded",
    navMode: "orbit",
    measure: null,
    section: false,
    sketchMode: null,
    rebuilding: false,
    occtReady: false,
    lastErrors: [],
  };

  // —— Three.js ——
  const renderer = new THREE.WebGLRenderer({
    canvas: el.canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe8e8e8);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
  camera.position.set(180, 140, 220);

  const controls = new OrbitControls(camera, el.canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  controls.target.set(0, 20, 0);

  let needsRender = true;
  function requestRender() {
    needsRender = true;
  }
  controls.addEventListener("change", requestRender);

  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 0.85);
  key.position.set(120, 220, 80);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35);
  fill.position.set(-150, 80, -100);
  scene.add(fill);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb0b8c0, 0.45));

  const originGroup = new THREE.Group();
  const axisLen = 60;
  [
    [new THREE.Vector3(axisLen, 0, 0), 0xff3b30],
    [new THREE.Vector3(0, axisLen, 0), 0x34c759],
    [new THREE.Vector3(0, 0, axisLen), 0x0a84ff],
  ].forEach(([dir, color]) => {
    originGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), dir]), new THREE.LineBasicMaterial({ color })));
  });
  const xy = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshBasicMaterial({ color: 0x4a90e2, transparent: true, opacity: 0.06, side: THREE.DoubleSide })
  );
  xy.rotation.x = -Math.PI / 2;
  originGroup.add(xy);
  scene.add(originGroup);

  const grid = new THREE.GridHelper(400, 40, 0xb0b0b0, 0xcfcfcf);
  grid.position.y = 0.01;
  scene.add(grid);

  const bodiesGroup = new THREE.Group();
  scene.add(bodiesGroup);
  const sketchGroup = new THREE.Group();
  scene.add(sketchGroup);
  const draftGroup = new THREE.Group();
  scene.add(draftGroup);

  const bodyMeshes = new Map();
  const sketchPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const hitPoint = new THREE.Vector3();

  const bodyMat = () =>
    new THREE.MeshPhysicalMaterial({
      color: 0xb7bec8,
      metalness: 0.22,
      roughness: 0.42,
      clearcoat: 0.2,
      clearcoatRoughness: 0.4,
    });
  const edgeMat = () => new THREE.LineBasicMaterial({ color: 0x333333, transparent: true, opacity: 0.7 });

  function featureMaterial(feat) {
    const m = bodyMat();
    if (feat?.appearance) m.color.set(feat.appearance);
    if (feat?.suppressed) {
      m.transparent = true;
      m.opacity = 0.25;
    }
    return m;
  }

  function addEdges(mesh) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 25), edgeMat());
    edges.name = "edges";
    mesh.add(edges);
    edges.visible = state.showEdges;
  }

  function disposeObject3D(obj) {
    const geos = new Set();
    const mats = new Set();
    obj.traverse((o) => {
      if (o.geometry && !geos.has(o.geometry)) {
        geos.add(o.geometry);
        o.geometry.dispose();
      }
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      ms.forEach((m) => {
        if (m && !mats.has(m)) {
          mats.add(m);
          m.dispose();
        }
      });
    });
  }

  function clearBodies() {
    [...bodiesGroup.children].forEach((c) => {
      bodiesGroup.remove(c);
      disposeObject3D(c);
    });
    [...sketchGroup.children].forEach((c) => {
      sketchGroup.remove(c);
      disposeObject3D(c);
    });
    bodyMeshes.clear();
  }

  function solidTypes() {
    return new Set(["box", "cylinder", "sphere", "extrude", "loft"]);
  }

  function lastBodyId() {
    return (
      state.selectedFeatureId &&
      state.features.find((f) => f.id === state.selectedFeatureId && solidTypes().has(f.type))?.id
    ) || state.features.filter((f) => solidTypes().has(f.type) && !f.suppressed).at(-1)?.id || null;
  }

  function lastSketchId() {
    return (
      state.selectedFeatureId && state.features.find((f) => f.id === state.selectedFeatureId && f.type === "sketch")?.id
    ) || state.features.filter((f) => f.type === "sketch" && !f.suppressed).at(-1)?.id || null;
  }

  let rebuildToken = 0;
  async function rebuild() {
    const token = ++rebuildToken;
    state.rebuilding = true;
    hud("Computing OCCT…");
    clearBodies();
    try {
      const { solids, sketches, errors } = await rebuildWithOcct(state.features, {
        materialFactory: featureMaterial,
        edgeFactory: addEdges,
      });
      if (token !== rebuildToken) return;
      state.lastErrors = errors || [];
      for (const line of sketches) sketchGroup.add(line);
      for (const [id, mesh] of solids) {
        if (id === state.selectedFeatureId || mesh.userData.featureId === state.selectedFeatureId) {
          if (mesh.material?.emissive) {
            mesh.material.emissive = new THREE.Color(0x0696d7);
            mesh.material.emissiveIntensity = 0.16;
          }
        }
        bodiesGroup.add(mesh);
        bodyMeshes.set(id, mesh);
      }
      const errNote = state.lastErrors.length ? ` · ${state.lastErrors.length} warn` : "";
      hud(`${state.features.length} features · ${solids.size} bodies · OCCT${errNote}`);
      if (state.lastErrors.length) console.warn("[GateCAD OCCT]", state.lastErrors);
    } catch (err) {
      console.error(err);
      if (token !== rebuildToken) return;
      // The 22 MB kernel can lose its dynamic import on a cold or throttled
      // connection. Say so plainly and offer the retry rather than leaving an
      // empty viewport with a stack trace in it.
      const cold = /dynamically imported module|Failed to fetch|NetworkError/i.test(String(err.message || err));
      hud(cold
        ? "Geometry kernel still loading — press ⟳ Compute All to retry"
        : `Rebuild failed: ${err.message || err}`);
      if (cold && !state.kernelRetried) {
        state.kernelRetried = true;
        window.setTimeout(() => { if (token === rebuildToken) rebuild(); }, 1500);
      }
    } finally {
      if (token === rebuildToken) state.rebuilding = false;
      renderBrowser();
      renderTimeline();
      renderParams();
      requestRender();
    }
  }

  function pushHistory() {
    state.history.push(JSON.stringify(state.features));
    if (state.history.length > 60) state.history.shift();
    state.future = [];
  }

  function undo() {
    if (state.history.length < 2) return;
    state.future.push(state.history.pop());
    state.features = JSON.parse(state.history[state.history.length - 1]);
    rebuild();
  }

  function redo() {
    if (!state.future.length) return;
    const s = state.future.pop();
    state.history.push(s);
    state.features = JSON.parse(s);
    rebuild();
  }

  function addFeature(feat) {
    state.features.push(feat);
    state.selectedFeatureId = feat.id;
    pushHistory();
    rebuild();
  }

  function defaults(type) {
    const id = uid();
    const base = {
      id,
      name: `${type[0].toUpperCase()}${type.slice(1)}${state.features.length + 1}`,
      type,
      suppressed: false,
      appearance: "#9aa3b2",
    };
    switch (type) {
      case "box":
        return { ...base, params: { width: 60, depth: 40, height: 25, originX: -30, originY: 0, originZ: -20 } };
      case "cylinder":
        return { ...base, params: { radius: 18, height: 50, originX: 0, originY: 0, originZ: 0 } };
      case "sphere":
        return { ...base, params: { radius: 22, originX: 0, originY: 0, originZ: 0 } };
      case "sketch":
        return {
          ...base,
          entities: [{ type: "rect", x: -40, y: -25, w: 80, h: 50 }],
          params: { plane: "XY" },
        };
      case "extrude":
        return {
          ...base,
          params: { sketchId: null, distance: 25, operation: "new", targetId: null, direction: "one" },
        };
      case "cut":
        return { ...base, params: { sketchId: null, distance: 30, operation: "cut", targetId: null } };
      case "hole":
        return { ...base, params: { radius: 6, depth: 80, originX: 0, originY: -5, originZ: 0, targetId: null } };
      case "fillet":
        return { ...base, params: { sourceId: null, radius: 3, edgeCount: 4 } };
      case "chamfer":
        return { ...base, params: { sourceId: null, distance: 2, edgeCount: 4 } };
      case "loft":
        return { ...base, params: { sketchIds: [], spacing: 40, ruled: false } };
      default:
        return { ...base, params: {} };
    }
  }

  // —— Dialogs ——
  let dialogResolve = null;

  function openDialog(title, fields, initial) {
    el.dialog.classList.remove("hidden");
    el.dialogTitle.textContent = title;
    el.dialogFields.innerHTML = fields
      .map((f) => {
        if (f.type === "select") {
          return `<label class="f360-field">${f.label}
            <select data-k="${f.key}">
              ${(f.options || []).map((o) => `<option value="${o.v}" ${String(initial[f.key]) === String(o.v) ? "selected" : ""}>${o.l}</option>`).join("")}
            </select>
          </label>`;
        }
        return `<label class="f360-field">${f.label}
          <input data-k="${f.key}" type="${f.type || "number"}" step="${f.step || "any"}" value="${initial[f.key] ?? f.value ?? 0}" />
        </label>`;
      })
      .join("");
    return new Promise((resolve) => {
      dialogResolve = resolve;
    });
  }

  root.querySelector("[data-dialog-cancel]").onclick = () => {
    el.dialog.classList.add("hidden");
    dialogResolve?.(null);
  };
  root.querySelector("[data-dialog-ok]").onclick = () => {
    const data = {};
    el.dialogFields.querySelectorAll("[data-k]").forEach((inp) => {
      const k = inp.getAttribute("data-k");
      data[k] = inp.tagName === "SELECT" ? inp.value : inp.type === "number" ? Number(inp.value) : inp.value;
    });
    el.dialog.classList.add("hidden");
    dialogResolve?.(data);
  };

  async function createPrimitive(type) {
    const schemas = {
      box: [
        { key: "width", label: "Width" },
        { key: "depth", label: "Depth" },
        { key: "height", label: "Height" },
        { key: "originX", label: "Origin X" },
        { key: "originY", label: "Origin Y" },
        { key: "originZ", label: "Origin Z" },
      ],
      cylinder: [
        { key: "radius", label: "Radius" },
        { key: "height", label: "Height" },
        { key: "originX", label: "Origin X" },
        { key: "originZ", label: "Origin Z" },
      ],
      sphere: [
        { key: "radius", label: "Radius" },
        { key: "originX", label: "Origin X" },
        { key: "originZ", label: "Origin Z" },
      ],
      hole: [
        { key: "radius", label: "Radius" },
        { key: "depth", label: "Depth" },
        { key: "originX", label: "Center X" },
        { key: "originZ", label: "Center Z" },
      ],
    };
    const draft = defaults(type);
    const displayParams = Object.fromEntries(
      Object.entries(draft.params).map(([k, v]) => [k, typeof v === "number" ? Number(fromMm(v, state.units).toFixed(3)) : v])
    );
    const vals = await openDialog(`Create ${draft.name}`, schemas[type], displayParams);
    if (!vals) return;
    const mmVals = Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, typeof v === "number" ? toMm(v, state.units) : v]));
    if (type === "hole") {
      mmVals.targetId = lastBodyId();
      if (!mmVals.targetId) {
        hud("Select or create a body before Hole");
        return;
      }
    }
    draft.params = { ...draft.params, ...mmVals };
    addFeature(draft);
    fitView();
  }

  async function createExtrude(cut = false) {
    const sketchId = lastSketchId();
    if (!sketchId) {
      hud("Create a 2D sketch first");
      return;
    }
    const vals = await openDialog(cut ? "Extrude Cut" : "Extrude", [
      { key: "distance", label: `Distance (${state.units})` },
      {
        key: "operation",
        label: "Operation",
        type: "select",
        options: [
          { v: "new", l: "New Body" },
          { v: "join", l: "Join" },
          { v: "cut", l: "Cut" },
        ],
      },
    ], {
      distance: Number(fromMm(cut ? 30 : 25, state.units).toFixed(3)),
      operation: cut ? "cut" : "new",
    });
    if (!vals) return;
    const draft = defaults(cut || vals.operation === "cut" ? "cut" : "extrude");
    draft.params.sketchId = sketchId;
    draft.params.distance = toMm(Number(vals.distance), state.units);
    draft.params.operation = vals.operation;
    if (vals.operation === "cut" || vals.operation === "join") draft.params.targetId = lastBodyId();
    addFeature(draft);
    fitView();
  }

  async function createFilletOrChamfer(kind) {
    const srcId = lastBodyId();
    if (!srcId) {
      hud("Select a body first");
      return;
    }
    const isFillet = kind === "fillet";
    const vals = await openDialog(isFillet ? "Fillet" : "Chamfer", [
      { key: isFillet ? "radius" : "distance", label: isFillet ? `Radius (${state.units})` : `Distance (${state.units})` },
      { key: "edgeCount", label: "Edge count (0 = all)" },
    ], {
      [isFillet ? "radius" : "distance"]: Number(fromMm(isFillet ? 3 : 2, state.units).toFixed(3)),
      edgeCount: 4,
    });
    if (!vals) return;
    const draft = defaults(kind);
    draft.params.sourceId = srcId;
    draft.params.edgeCount = Number(vals.edgeCount) === 0 ? "all" : Number(vals.edgeCount);
    if (isFillet) draft.params.radius = toMm(Number(vals.radius), state.units);
    else draft.params.distance = toMm(Number(vals.distance), state.units);
    addFeature(draft);
  }

  async function createLoft() {
    const sketches = state.features.filter((f) => f.type === "sketch" && !f.suppressed);
    if (sketches.length < 2) {
      hud("Loft needs ≥2 sketches — create two profiles first");
      return;
    }
    const vals = await openDialog("Loft", [
      { key: "spacing", label: `Profile spacing (${state.units})` },
      {
        key: "ruled",
        label: "Ruled",
        type: "select",
        options: [
          { v: "0", l: "Smooth" },
          { v: "1", l: "Ruled" },
        ],
      },
    ], { spacing: Number(fromMm(40, state.units).toFixed(3)), ruled: "0" });
    if (!vals) return;
    const draft = defaults("loft");
    draft.params.sketchIds = sketches.slice(-2).map((s) => s.id);
    draft.params.spacing = toMm(Number(vals.spacing), state.units);
    draft.params.ruled = vals.ruled === "1";
    addFeature(draft);
    fitView();
  }

  async function editSelected() {
    const f = state.features.find((x) => x.id === state.selectedFeatureId);
    if (!f) return;
    if (f.type === "sketch") {
      const ent = f.entities?.[0];
      if (ent?.type === "rect") {
        const vals = await openDialog(`Edit ${f.name}`, [
          { key: "x", label: "X" },
          { key: "y", label: "Y (sketch)" },
          { key: "w", label: "Width" },
          { key: "h", label: "Height" },
        ], ent);
        if (!vals) return;
        Object.assign(ent, vals);
        pushHistory();
        rebuild();
      }
      return;
    }
    if (!f.params) return;
    const fields = Object.keys(f.params)
      .filter((k) => typeof f.params[k] === "number" || typeof f.params[k] === "string")
      .map((k) => ({ key: k, label: k, type: typeof f.params[k] === "number" ? "number" : "text" }));
    const vals = await openDialog(`Edit ${f.name}`, fields, f.params);
    if (!vals) return;
    f.params = { ...f.params, ...vals };
    pushHistory();
    rebuild();
  }

  // —— Sketch mode ——
  function enterSketchMode() {
    state.sketchMode = {
      tool: "rect",
      entities: [],
      draft: null,
      drawing: false,
    };
    el.sketchbar.classList.remove("hidden");
    el.sketchbar.querySelectorAll("[data-sketch-tool]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-sketch-tool") === "rect"));
    controls.enableRotate = false;
    setView("top");
    hud("Sketch: draw on XY · Finish when closed profile is ready");
    el.sketchHint.textContent = "Click-drag rectangle on the plane";
    requestRender();
  }

  function exitSketchMode(commit) {
    if (commit && state.sketchMode?.entities?.length) {
      const feat = defaults("sketch");
      feat.entities = state.sketchMode.entities;
      addFeature(feat);
    }
    state.sketchMode = null;
    el.sketchbar.classList.add("hidden");
    [...draftGroup.children].forEach((c) => {
      draftGroup.remove(c);
      disposeObject3D(c);
    });
    controls.enableRotate = true;
    controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
    requestRender();
  }

  function planePointFromEvent(ev) {
    const rect = el.canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    if (!raycaster.ray.intersectPlane(sketchPlane, hitPoint)) return null;
    return { x: hitPoint.x, y: hitPoint.z };
  }

  function updateDraftViz() {
    [...draftGroup.children].forEach((c) => {
      draftGroup.remove(c);
      disposeObject3D(c);
    });
    if (!state.sketchMode) return;
    const all = [...state.sketchMode.entities];
    if (state.sketchMode.draft) all.push(state.sketchMode.draft);
    for (const e of all) {
      const pts = [];
      if (e.type === "rect") {
        const { x, y, w, h } = e;
        pts.push(new THREE.Vector3(x, 0.08, y), new THREE.Vector3(x + w, 0.08, y), new THREE.Vector3(x + w, 0.08, y + h), new THREE.Vector3(x, 0.08, y + h), new THREE.Vector3(x, 0.08, y));
      } else if (e.type === "circle") {
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          pts.push(new THREE.Vector3(e.cx + Math.cos(a) * e.r, 0.08, e.cy + Math.sin(a) * e.r));
        }
      } else if (e.type === "line") {
        pts.push(new THREE.Vector3(e.x1, 0.08, e.y1), new THREE.Vector3(e.x2, 0.08, e.y2));
      } else if (e.type === "polyline" && e.points?.length) {
        e.points.forEach((p) => pts.push(new THREE.Vector3(p.x, 0.08, p.y)));
      }
      if (pts.length) {
        draftGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x0696d7 })));
      }
    }
    requestRender();
  }

  // —— Browser / Timeline ——
  function renderBrowser() {
    const bodies = state.features.filter((f) => solidTypes().has(f.type) || ["hole", "fillet", "chamfer", "cut"].includes(f.type));
    const sketches = state.features.filter((f) => f.type === "sketch");
    el.tree.innerHTML = `
      <details open>
        <summary>Origin</summary>
        <div class="f360-node">XY Plane</div>
        <div class="f360-node">XZ Plane</div>
        <div class="f360-node">YZ Plane</div>
      </details>
      <details open>
        <summary>Sketches (${sketches.length})</summary>
        ${sketches.map((s) => `<button class="f360-node ${state.selectedFeatureId === s.id ? "active" : ""}" data-sel="${s.id}">${s.name}</button>`).join("") || `<div class="muted">None — Create Sketch</div>`}
      </details>
      <details open>
        <summary>Bodies / Features (${bodies.length})</summary>
        ${bodies
          .map(
            (b) => `<button class="f360-node ${state.selectedFeatureId === b.id ? "active" : ""}" data-sel="${b.id}">
            <span class="eye" data-suppress="${b.id}">${b.suppressed ? "〇" : "◉"}</span> ${b.name}
          </button>`
          )
          .join("") || `<div class="muted">None</div>`}
      </details>
    `;
    el.tree.querySelectorAll("[data-sel]").forEach((b) =>
      b.addEventListener("click", (e) => {
        if (e.target.closest("[data-suppress]")) return;
        state.selectedFeatureId = b.getAttribute("data-sel");
        rebuild();
      })
    );
    el.tree.querySelectorAll("[data-suppress]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = b.getAttribute("data-suppress");
        const f = state.features.find((x) => x.id === id);
        if (f) {
          f.suppressed = !f.suppressed;
          pushHistory();
          rebuild();
        }
      })
    );
  }

  function renderTimeline() {
    el.tl.innerHTML = state.features
      .map(
        (f, i) => `
      <button class="f360-tl-item ${state.selectedFeatureId === f.id ? "active" : ""} ${f.suppressed ? "suppressed" : ""}" data-sel="${f.id}" title="${f.type}">
        <span class="idx">${i + 1}</span>
        <span class="nm">${f.name}</span>
      </button>`
      )
      .join("");
    el.tl.querySelectorAll("[data-sel]").forEach((b) => {
      b.addEventListener("click", () => {
        state.selectedFeatureId = b.getAttribute("data-sel");
        rebuild();
      });
      b.addEventListener("dblclick", () => editSelected());
    });
  }

  function renderParams() {
    const f = state.features.find((x) => x.id === state.selectedFeatureId);
    if (!f) {
      el.params.innerHTML = `<p class="muted">Select a timeline feature</p>`;
      return;
    }
    const paramEntries =
      f.type === "sketch"
        ? (f.entities || []).flatMap((e, i) => Object.entries(e).map(([k, v]) => [`e${i}.${k}`, v]))
        : Object.entries(f.params || {});
    el.params.innerHTML = `
      <div class="f360-param-title">${f.name}</div>
      <div class="muted">${f.type}${state.lastErrors?.length ? " · check console for OCCT warnings" : ""}</div>
      ${paramEntries
        .map(
          ([k, v]) => `
        <label class="f360-field">${k}
          <input data-live="${k}" type="${typeof v === "number" ? "number" : "text"}" step="any" value="${v}" />
        </label>`
        )
        .join("")}
      <label class="f360-field">Appearance
        <input data-live-appearance type="color" value="${f.appearance || "#9aa3b2"}" />
      </label>
      <button class="f360-mini" data-cmd="edit-feature">Edit Dialog…</button>
      <button class="f360-mini danger" data-cmd="delete-feature">Delete Feature</button>
    `;
    el.params.querySelectorAll("[data-live]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const key = inp.getAttribute("data-live");
        const val = inp.type === "number" ? Number(inp.value) : inp.value;
        if (f.type === "sketch" && key.startsWith("e")) {
          const [, idx, prop] = key.match(/^e(\d+)\.(.+)$/) || [];
          if (f.entities?.[idx]) f.entities[idx][prop] = inp.type === "number" ? Number(val) : val;
        } else {
          f.params[key] = val;
        }
        pushHistory();
        rebuild();
      });
    });
    el.params.querySelector("[data-live-appearance]")?.addEventListener("input", (e) => {
      f.appearance = e.target.value;
      rebuild();
    });
  }

  function hud(msg) {
    el.hud.textContent = msg;
  }

  function fitView() {
    const box = new THREE.Box3().setFromObject(bodiesGroup);
    if (box.isEmpty()) {
      camera.position.set(180, 140, 220);
      controls.target.set(0, 20, 0);
      controls.update();
      requestRender();
      return;
    }
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 40);
    const dist = maxDim * 2.2;
    camera.position.copy(center.clone().add(new THREE.Vector3(dist * 0.75, dist * 0.55, dist * 0.9)));
    controls.target.copy(center);
    controls.update();
    requestRender();
  }

  function setView(name) {
    const t = controls.target.clone();
    const d = camera.position.distanceTo(t) || 280;
    const map = {
      top: new THREE.Vector3(t.x, t.y + d, t.z + 0.01),
      front: new THREE.Vector3(t.x, t.y, t.z + d),
      right: new THREE.Vector3(t.x + d, t.y, t.z),
      iso: new THREE.Vector3(t.x + d * 0.7, t.y + d * 0.55, t.z + d * 0.7),
      home: new THREE.Vector3(180, 140, 220),
    };
    camera.position.copy(map[name] || map.iso);
    if (name === "home") controls.target.set(0, 20, 0);
    if (name === "top") controls.target.set(t.x, 0, t.z);
    controls.update();
    requestRender();
  }

  // —— Export ——
  function buildExportRoot() {
    const root3 = new THREE.Group();
    bodiesGroup.traverse((o) => {
      if (!o.isMesh || !o.userData.solid) return;
      if (o.name === "edges") return;
      const geo = o.geometry.clone();
      o.updateMatrixWorld(true);
      geo.applyMatrix4(o.matrixWorld);
      geo.computeVertexNormals();
      root3.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x9aa3b2, metalness: 0.2, roughness: 0.45 })));
    });
    return root3;
  }

  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
    hud(`Exported ${name}`);
  }

  function exportSTL() {
    const exporter = new STLExporter();
    const root3 = buildExportRoot();
    download(new Blob([exporter.parse(root3, { binary: true })], { type: "application/octet-stream" }), `${state.name || "model"}.stl`);
    disposeObject3D(root3);
  }

  function exportOBJ() {
    const exporter = new OBJExporter();
    const root3 = buildExportRoot();
    download(new Blob([exporter.parse(root3)], { type: "text/plain" }), `${state.name || "model"}.obj`);
    disposeObject3D(root3);
  }

  function exportGLB() {
    const exporter = new GLTFExporter();
    const root3 = buildExportRoot();
    root3.scale.setScalar(0.001);
    exporter.parse(
      root3,
      (gltf) => {
        if (gltf instanceof ArrayBuffer) download(new Blob([gltf], { type: "model/gltf-binary" }), `${state.name || "model"}.glb`);
        else download(new Blob([JSON.stringify(gltf)], { type: "model/gltf+json" }), `${state.name || "model"}.gltf`);
        disposeObject3D(root3);
      },
      (err) => {
        hud(`GLB export failed: ${err}`);
        disposeObject3D(root3);
      },
      { binary: true }
    );
  }

  function exportJSON() {
    download(
      new Blob(
        [
          JSON.stringify(
            {
              name: state.name,
              units: state.units,
              features: state.features,
              app: "GateCAD",
              version: 4,
              kernel: "occt-wasm",
            },
            null,
            2
          ),
        ],
        { type: "application/json" }
      ),
      `${state.name || "model"}.gatecad.json`
    );
  }

  async function importCadFile(file) {
    const name = (file.name || "").toLowerCase();
    if (isF3DFile(file) || name.endsWith(".f3z")) {
      hud("Reading .f3d archive…");
      try {
        const report = await importF3D(file);
        const msgs = [
          `${report.name}: ${report.entryCount} entries`,
          ...report.warnings,
          report.meshes.length ? `${report.meshes.length} embedded mesh/STEP stream(s)` : "No mesh/STEP inside",
        ];
        if (report.previews[0]) {
          el.importImg.src = report.previews[0].url;
          el.importPreview.classList.remove("hidden");
        }
        el.importMsg.textContent = msgs.join(" · ");

        const step = report.meshes.find((m) => /\.(step|stp)$/i.test(m.path));
        if (step) {
          hud("Importing embedded STEP via OCCT…");
          const mesh = await importStepToMesh(step.data, featureMaterial({ appearance: "#9aa3b2" }));
          addEdges(mesh);
          // Represent as baked body via box placeholder + replace mesh after rebuild is awkward;
          // store as imported solid feature with tessellated mesh baked into a "import" feature.
          const id = uid();
          state.features = [
            {
              id,
              name: "ImportedSTEP",
              type: "box",
              suppressed: false,
              appearance: "#8fa0b3",
              params: { width: 1, depth: 1, height: 1, originX: 0, originY: 0, originZ: 0 },
              _importedMesh: true,
            },
          ];
          // Direct display path: clear and show mesh, keep timeline marker
          pushHistory();
          clearBodies();
          mesh.userData.featureId = id;
          mesh.userData.solid = true;
          bodiesGroup.add(mesh);
          bodyMeshes.set(id, mesh);
          state.name = report.name.replace(/\.(f3d|f3z)$/i, "");
          el.docname.textContent = `${state.name} · GateCAD`;
          renderBrowser();
          renderTimeline();
          fitView();
          hud("STEP from .f3d loaded — B-rep history not editable; use Extrude/Fillet on new sketches or export STEP from Fusion for full solids");
          return;
        }

        hud(msgs.join(" · "));
        if (!report.meshes.length) {
          hud(".f3d inspected — proprietary SAB B-rep isn’t editable here. Export STEP from Fusion, or continue with Sketch→Extrude.");
        }
      } catch (err) {
        hud(`.f3d import failed: ${err.message || err}`);
      }
      return;
    }

    if (name.endsWith(".step") || name.endsWith(".stp")) {
      hud("Importing STEP…");
      try {
        const buf = await file.arrayBuffer();
        const mesh = await importStepToMesh(buf, featureMaterial({ appearance: "#9aa3b2" }));
        const id = uid();
        state.name = file.name.replace(/\.(step|stp)$/i, "");
        el.docname.textContent = `${state.name} · GateCAD`;
        state.features = [{ id, name: "ImportedSTEP", type: "import", suppressed: false, appearance: "#9aa3b2", params: {} }];
        pushHistory();
        clearBodies();
        addEdges(mesh);
        mesh.userData.featureId = id;
        mesh.userData.solid = true;
        bodiesGroup.add(mesh);
        bodyMeshes.set(id, mesh);
        renderBrowser();
        renderTimeline();
        fitView();
        hud("STEP imported (reference body). Build editable geometry with Sketch → Extrude.");
      } catch (err) {
        hud(`STEP import failed: ${err.message || err}`);
      }
      return;
    }

    // JSON
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        state.features = data.features || [];
        state.name = data.name || "Imported";
        state.units = data.units || "mm";
        el.docname.textContent = `${state.name} · GateCAD`;
        pushHistory();
        rebuild();
        fitView();
      } catch {
        hud("Invalid GateCAD JSON");
      }
    };
    reader.readAsText(file);
  }

  function loadSample(kind) {
    if (kind === "loft") {
      state.name = "LoftDemo";
      el.docname.textContent = `${state.name} · GateCAD`;
      const a = uid();
      const b = uid();
      state.features = [
        { id: a, name: "BaseProfile", type: "sketch", suppressed: false, entities: [{ type: "circle", cx: 0, cy: 0, r: 28 }], params: { plane: "XY" } },
        { id: b, name: "TopProfile", type: "sketch", suppressed: false, entities: [{ type: "circle", cx: 0, cy: 0, r: 12 }], params: { plane: "XY" } },
        { id: uid(), name: "Loft1", type: "loft", suppressed: false, appearance: "#9aa3b2", params: { sketchIds: [a, b], spacing: 55, ruled: false } },
        { id: uid(), name: "ChamferRim", type: "chamfer", suppressed: false, params: { sourceId: null, distance: 1.2, edgeCount: 2 } },
      ];
      // fix chamfer source to loft id
      const loftId = state.features.find((f) => f.type === "loft").id;
      state.features.find((f) => f.type === "chamfer").params.sourceId = loftId;
      pushHistory();
      rebuild().then(fitView);
      return;
    }
    if (kind === "sketch") {
      state.name = "SketchExtrude";
      el.docname.textContent = `${state.name} · GateCAD`;
      const s1 = uid();
      const s2 = uid();
      const ex = uid();
      state.features = [
        {
          id: s1,
          name: "Sketch1",
          type: "sketch",
          suppressed: false,
          appearance: "#ff9f0a",
          entities: [{ type: "rect", x: -40, y: -25, w: 80, h: 50 }],
          params: { plane: "XY" },
        },
        {
          id: ex,
          name: "Extrude1",
          type: "extrude",
          suppressed: false,
          appearance: "#9aa3b2",
          params: { sketchId: s1, distance: 28, operation: "new", direction: "one" },
        },
        {
          id: uid(),
          name: "Fillet1",
          type: "fillet",
          suppressed: false,
          appearance: "#9aa3b2",
          params: { sourceId: ex, radius: 4, edgeCount: 4 },
        },
        {
          id: s2,
          name: "Sketch2",
          type: "sketch",
          suppressed: false,
          entities: [{ type: "circle", cx: 0, cy: 0, r: 8 }],
          params: { plane: "XY" },
        },
        {
          id: uid(),
          name: "Cut1",
          type: "cut",
          suppressed: false,
          appearance: "#ff453a",
          params: { sketchId: s2, distance: 40, operation: "cut", targetId: ex },
        },
      ];
      pushHistory();
      rebuild().then(fitView);
      return;
    }

    state.name = kind === "bracket" ? "Bracket" : "Pulley";
    el.docname.textContent = `${state.name} · GateCAD`;
    if (kind === "bracket") {
      const base = uid();
      const upright = uid();
      const boss = uid();
      state.features = [
        { id: base, name: "Base", type: "box", appearance: "#9aa3b2", suppressed: false, params: { width: 80, depth: 50, height: 12, originX: -40, originY: 0, originZ: -25 } },
        { id: upright, name: "Upright", type: "box", appearance: "#7f8b9a", suppressed: false, params: { width: 12, depth: 50, height: 55, originX: -40, originY: 12, originZ: -25 } },
        { id: boss, name: "Boss", type: "cylinder", appearance: "#b8c0cc", suppressed: false, params: { radius: 10, height: 18, originX: 15, originY: 12, originZ: 0 } },
        { id: uid(), name: "Hole1", type: "hole", appearance: "#ff453a", suppressed: false, params: { radius: 4, depth: 40, originX: 15, originY: 5, originZ: 0, targetId: boss } },
        { id: uid(), name: "FilletBase", type: "fillet", appearance: "#9aa3b2", suppressed: false, params: { sourceId: base, radius: 2, edgeCount: 4 } },
      ];
    } else {
      const hub = uid();
      state.features = [
        { id: hub, name: "Hub", type: "cylinder", appearance: "#8e9aab", suppressed: false, params: { radius: 14, height: 28, originX: 0, originY: 0, originZ: 0 } },
        { id: uid(), name: "Rim", type: "cylinder", appearance: "#6e7a88", suppressed: false, params: { radius: 40, height: 10, originX: 0, originY: 9, originZ: 0 } },
        { id: uid(), name: "Bore", type: "hole", appearance: "#ff453a", suppressed: false, params: { radius: 6, depth: 50, originX: 0, originY: -5, originZ: 0, targetId: hub } },
        { id: uid(), name: "Chamfer1", type: "chamfer", appearance: "#8e9aab", suppressed: false, params: { sourceId: hub, distance: 1.5, edgeCount: 2 } },
      ];
    }
    pushHistory();
    rebuild().then(fitView);
  }

  function newDesign() {
    state.name = "Untitled";
    el.docname.textContent = "Untitled · GateCAD";
    state.features = [];
    state.selectedFeatureId = null;
    pushHistory();
    const s = defaults("sketch");
    state.features.push(s);
    const ex = defaults("extrude");
    ex.params.sketchId = s.id;
    ex.params.distance = 20;
    state.features.push(ex);
    state.selectedFeatureId = ex.id;
    pushHistory();
    rebuild().then(fitView);
  }

  function setTab(tab) {
    root.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === tab));
    const groups = {
      solid: [
        {
          label: "CREATE",
          tools: [
            ["create-sketch", "Create Sketch", "sketch"],
            ["extrude", "Extrude", "extrude"],
            ["cut", "Extrude Cut", "cut"],
            ["box", "Box", "box"],
            ["cylinder", "Cylinder", "cyl"],
            ["sphere", "Sphere", "sphere"],
            ["hole", "Hole", "hole"],
            ["loft", "Loft", "loft"],
          ],
        },
        {
          label: "MODIFY",
          tools: [
            ["fillet", "Fillet", "fillet"],
            ["chamfer", "Chamfer", "chamfer"],
            ["move", "Move", "move"],
          ],
        },
        {
          label: "INSPECT",
          tools: [
            ["measure", "Measure", "measure"],
            ["section", "Section", "section"],
          ],
        },
      ],
      sketch: [
        {
          label: "SKETCH",
          tools: [
            ["create-sketch", "Create Sketch", "sketch"],
            ["extrude", "Extrude", "extrude"],
            ["cut", "Cut", "cut"],
            ["loft", "Loft", "loft"],
          ],
        },
      ],
      surface: [
        {
          label: "CREATE",
          tools: [
            ["loft", "Loft", "loft"],
            ["extrude", "Extrude", "extrude"],
          ],
        },
      ],
      sheet: [
        {
          label: "CREATE",
          tools: [
            ["create-sketch", "Sketch", "sketch"],
            ["extrude", "Face", "extrude"],
          ],
        },
      ],
      tools: [
        {
          label: "IMPORT / EXPORT",
          tools: [
            ["import-cad", "Import", "export"],
            ["export-stl", "STL", "export"],
            ["export-obj", "OBJ", "export"],
            ["export-glb", "GLB", "export"],
            ["export-json", "JSON", "export"],
          ],
        },
        {
          label: "CATALOG",
          tools: [["open-features", "Features", "combine"]],
        },
      ],
    };
    el.cmdbar.innerHTML = (groups[tab] || groups.solid)
      .map(
        (g) => `
      <div class="f360-group">
        <div class="f360-group-tools">
          ${g.tools.map(([id, label, icon]) => toolBtn(id, label, icon)).join("")}
        </div>
        <div class="f360-group-label">${g.label}</div>
      </div>`
      )
      .join("");
  }

  function renderFeatureCatalog(query = "") {
    const list = root.querySelector("[data-feat-list]");
    if (!list) return;
    const q = query.trim().toLowerCase();
    const workspaces = FUSION_FEATURES.workspaces || {};
    const chunks = [];
    const pushCmds = (title, commands) => {
      const filtered = (commands || []).filter(
        (c) => !q || c.name.toLowerCase().includes(q) || (c.description || "").toLowerCase().includes(q)
      );
      if (!filtered.length) return;
      chunks.push(`<details class="f360-feat-ws" open>
        <summary>${title} (${filtered.length})</summary>
        ${filtered.map((c) => `<div class="f360-feat-cmd"><strong>${c.name}</strong><span>${c.description || ""}</span></div>`).join("")}
      </details>`);
    };
    for (const [wsKey, ws] of Object.entries(workspaces)) {
      if (ws.tabs) {
        for (const [tabKey, tab] of Object.entries(ws.tabs)) {
          if (tab.groups) {
            for (const [, group] of Object.entries(tab.groups)) {
              pushCmds(`${ws.name || wsKey} · ${tab.name || tabKey} · ${group.name}`, group.commands);
            }
          }
          if (tab.commands) pushCmds(`${ws.name} · ${tab.name}`, tab.commands);
        }
      }
      if (ws.commands) pushCmds(ws.name || wsKey, ws.commands);
      if (ws.tools) pushCmds(ws.name || wsKey, ws.tools);
    }
    if (FUSION_FEATURES.sketch?.tools) pushCmds("Sketch Tools", FUSION_FEATURES.sketch.tools);
    list.innerHTML = chunks.join("") || `<p class="muted">No matches</p>`;
  }

  async function runModify(cmd) {
    const srcId = lastBodyId();
    if (!srcId) {
      hud("Select a body feature first");
      return;
    }
    if (cmd === "move") {
      const vals = await openDialog("Move", [
        { key: "dx", label: "ΔX" },
        { key: "dy", label: "ΔY" },
        { key: "dz", label: "ΔZ" },
      ], { dx: 20, dy: 0, dz: 0 });
      if (!vals) return;
      addFeature({ id: uid(), name: "Move", type: "move", suppressed: false, params: { sourceId: srcId, ...vals } });
    }
  }

  function command(cmd) {
    el.marking.classList.add("hidden");
    switch (cmd) {
      case "box":
      case "cylinder":
      case "sphere":
      case "hole":
        createPrimitive(cmd);
        break;
      case "create-sketch":
        enterSketchMode();
        setTab("sketch");
        break;
      case "finish-sketch":
        exitSketchMode(true);
        break;
      case "cancel-sketch":
        exitSketchMode(false);
        break;
      case "extrude":
        createExtrude(false);
        break;
      case "cut":
        createExtrude(true);
        break;
      case "fillet":
        createFilletOrChamfer("fillet");
        break;
      case "chamfer":
        createFilletOrChamfer("chamfer");
        break;
      case "loft":
        createLoft();
        break;
      case "move":
        runModify(cmd);
        break;
      case "measure":
        state.measure = state.measure ? null : { a: null };
        hud(state.measure ? "Measure: click two points on bodies" : "Measure off");
        break;
      case "section":
        state.section = !state.section;
        scene.background = new THREE.Color(state.section ? 0xd8dee6 : 0xe8e8e8);
        if (state.section) {
          renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)];
          renderer.localClippingEnabled = true;
        } else {
          renderer.clippingPlanes = [];
          renderer.localClippingEnabled = false;
        }
        hud(state.section ? "Section analysis on" : "Section off");
        requestRender();
        break;
      case "export-stl":
        exportSTL();
        break;
      case "export-obj":
        exportOBJ();
        break;
      case "export-glb":
        exportGLB();
        break;
      case "export-json":
        exportJSON();
        break;
      case "import-cad":
      case "import-json":
        el.file.click();
        break;
      case "close-import-preview":
        el.importPreview.classList.add("hidden");
        break;
      case "new":
        newDesign();
        break;
      case "undo":
        undo();
        break;
      case "redo":
        redo();
        break;
      case "rebuild":
        rebuild().then(() => hud("Compute All complete"));
        break;
      case "toggle-data":
        el.data.classList.toggle("hidden");
        break;
      case "toggle-grid":
        state.showGrid = !state.showGrid;
        grid.visible = state.showGrid;
        requestRender();
        break;
      case "toggle-edges":
        state.showEdges = !state.showEdges;
        bodiesGroup.traverse((o) => {
          if (o.name === "edges") o.visible = state.showEdges;
        });
        requestRender();
        break;
      case "nav-orbit":
        state.navMode = "orbit";
        controls.enableRotate = true;
        controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
        hud("Orbit");
        break;
      case "nav-pan":
        state.navMode = "pan";
        controls.mouseButtons.LEFT = THREE.MOUSE.PAN;
        hud("Pan");
        break;
      case "nav-zoom":
        state.navMode = "zoom";
        controls.mouseButtons.LEFT = THREE.MOUSE.DOLLY;
        hud("Zoom");
        break;
      case "nav-fit":
        fitView();
        break;
      case "load-bracket":
        loadSample("bracket");
        break;
      case "load-pulley":
        loadSample("pulley");
        break;
      case "load-sketch-demo":
        loadSample("sketch");
        break;
      case "load-loft-demo":
        loadSample("loft");
        break;
      case "open-features":
        root.querySelector("[data-feat-search]")?.focus();
        renderFeatureCatalog(root.querySelector("[data-feat-search]")?.value || "");
        hud("Fusion feature catalog");
        break;
      case "edit-feature":
        editSelected();
        break;
      case "delete-feature":
        if (!state.selectedFeatureId) return;
        state.features = state.features.filter((f) => f.id !== state.selectedFeatureId);
        state.selectedFeatureId = null;
        pushHistory();
        rebuild();
        break;
      default:
        break;
    }
  }

  root.addEventListener("click", (e) => {
    const sketchTool = e.target.closest("[data-sketch-tool]");
    if (sketchTool && state.sketchMode) {
      state.sketchMode.tool = sketchTool.getAttribute("data-sketch-tool");
      el.sketchbar.querySelectorAll("[data-sketch-tool]").forEach((b) => b.classList.toggle("active", b === sketchTool));
      el.sketchHint.textContent =
        state.sketchMode.tool === "rect"
          ? "Click-drag rectangle"
          : state.sketchMode.tool === "circle"
            ? "Click center, drag radius"
            : state.sketchMode.tool === "polyline"
              ? "Click points · double-click to close"
              : "Click two points for a line";
      return;
    }
    const btn = e.target.closest("[data-cmd]");
    if (btn) command(btn.getAttribute("data-cmd"));
    const tab = e.target.closest("[data-tab]");
    if (tab) setTab(tab.getAttribute("data-tab"));
    const view = e.target.closest("[data-view]");
    if (view) setView(view.getAttribute("data-view"));
  });

  el.file.addEventListener("change", () => {
    if (el.file.files[0]) importCadFile(el.file.files[0]);
    el.file.value = "";
  });

  root.querySelector("[data-units]").addEventListener("change", (e) => {
    state.units = e.target.value;
    hud(`Units: ${state.units}`);
  });

  // Pointer: sketch draw OR body pick
  let ptr = null;
  el.canvas.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0 || ev.altKey) return;
    if (state.sketchMode) {
      const p = planePointFromEvent(ev);
      if (!p) return;
      const tool = state.sketchMode.tool;
      state.sketchMode.drawing = true;
      if (tool === "rect") state.sketchMode.draft = { type: "rect", x: p.x, y: p.y, w: 0, h: 0, _x0: p.x, _y0: p.y };
      else if (tool === "circle") state.sketchMode.draft = { type: "circle", cx: p.x, cy: p.y, r: 0 };
      else if (tool === "line") state.sketchMode.draft = { type: "line", x1: p.x, y1: p.y, x2: p.x, y2: p.y };
      else if (tool === "polyline") {
        if (!state.sketchMode.draft || state.sketchMode.draft.type !== "polyline") {
          state.sketchMode.draft = { type: "polyline", points: [{ x: p.x, y: p.y }] };
        } else {
          state.sketchMode.draft.points.push({ x: p.x, y: p.y });
        }
      }
      updateDraftViz();
      return;
    }
    ptr = { x: ev.clientX, y: ev.clientY, t: performance.now() };
  });

  el.canvas.addEventListener("pointermove", (ev) => {
    if (!state.sketchMode?.drawing || !state.sketchMode.draft) return;
    const p = planePointFromEvent(ev);
    if (!p) return;
    const d = state.sketchMode.draft;
    if (d.type === "rect") {
      d.x = Math.min(d._x0, p.x);
      d.y = Math.min(d._y0, p.y);
      d.w = Math.abs(p.x - d._x0);
      d.h = Math.abs(p.y - d._y0);
    } else if (d.type === "circle") {
      d.r = Math.hypot(p.x - d.cx, p.y - d.cy);
    } else if (d.type === "line") {
      d.x2 = p.x;
      d.y2 = p.y;
    } else if (d.type === "polyline" && d.points.length) {
      d.points[d.points.length - 1] = { x: p.x, y: p.y };
    }
    updateDraftViz();
  });

  el.canvas.addEventListener("pointerup", (ev) => {
    if (state.sketchMode?.drawing) {
      const d = state.sketchMode.draft;
      if (d) {
        if (d.type === "rect" && Math.abs(d.w) > 0.5 && Math.abs(d.h) > 0.5) {
          const { _x0, _y0, ...clean } = d;
          state.sketchMode.entities.push(clean);
          state.sketchMode.draft = null;
        } else if (d.type === "circle" && d.r > 0.5) {
          state.sketchMode.entities.push({ type: "circle", cx: d.cx, cy: d.cy, r: d.r });
          state.sketchMode.draft = null;
        } else if (d.type === "line" && Math.hypot(d.x2 - d.x1, d.y2 - d.y1) > 0.5) {
          state.sketchMode.entities.push({ ...d });
          state.sketchMode.draft = null;
        }
        // polyline stays open until double-click / finish
      }
      state.sketchMode.drawing = false;
      updateDraftViz();
      return;
    }
    if (!ptr || ev.button !== 0 || ev.altKey) return;
    const dist = Math.hypot(ev.clientX - ptr.x, ev.clientY - ptr.y);
    const dt = performance.now() - ptr.t;
    ptr = null;
    if (dist > 5 || dt > 500) return;
    const rect = el.canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(bodiesGroup.children, true);
    const hit = hits.find((h) => h.object.isMesh && h.object.userData.featureId && h.object.userData.solid);
    if (hit) {
      state.selectedFeatureId = hit.object.userData.featureId;
      if (state.measure) {
        if (!state.measure.a) {
          state.measure.a = hit.point.clone();
          hud("Measure: select second point");
        } else {
          const d = fromMm(state.measure.a.distanceTo(hit.point), state.units);
          hud(`Distance: ${d.toFixed(2)} ${state.units}`);
          state.measure = null;
        }
      }
      rebuild();
    }
  });

  el.canvas.addEventListener("dblclick", () => {
    if (!state.sketchMode?.draft || state.sketchMode.draft.type !== "polyline") return;
    const pts = state.sketchMode.draft.points || [];
    if (pts.length >= 3) {
      state.sketchMode.entities.push({ type: "polyline", points: pts.slice() });
      state.sketchMode.draft = null;
      updateDraftViz();
      hud("Polyline closed — Finish Sketch or keep drawing");
    }
  });

  el.canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const rect = root.querySelector(".f360-canvas-wrap").getBoundingClientRect();
    el.marking.style.left = `${e.clientX - rect.left}px`;
    el.marking.style.top = `${e.clientY - rect.top}px`;
    el.marking.classList.remove("hidden");
  });

  el.root.addEventListener("keydown", (e) => {
    const meta = e.metaKey || e.ctrlKey;
    if (meta && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    }
    if (!meta && e.key.toLowerCase() === "s") command("create-sketch");
    if (!meta && e.key.toLowerCase() === "e") command("extrude");
    if (!meta && e.key.toLowerCase() === "b") command("box");
    if (!meta && e.key === "f") fitView();
    if (e.key === "Delete" || e.key === "Backspace") command("delete-feature");
    if (e.key === "Escape") {
      el.dialog.classList.add("hidden");
      el.marking.classList.add("hidden");
      if (state.sketchMode) exitSketchMode(false);
    }
    if (e.key === "Enter" && state.sketchMode) exitSketchMode(true);
  });

  function resize() {
    const wrap = root.querySelector(".f360-canvas-wrap");
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    requestRender();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(root.querySelector(".f360-canvas-wrap"));

  let raf = 0;
  function animate() {
    raf = requestAnimationFrame(animate);
    const damping = controls.update();
    if (needsRender || damping) {
      renderer.render(scene, camera);
      needsRender = false;
    }
  }

  setTab("solid");
  renderFeatureCatalog();
  root.querySelector("[data-feat-search]")?.addEventListener("input", (e) => renderFeatureCatalog(e.target.value));
  state.history = [JSON.stringify([])];
  resize();
  animate();
  el.root.focus();
  hud("Loading OCCT kernel…");

  warmOcct()
    .then(() => {
      state.occtReady = true;
      loadSample("sketch");
      hud("OCCT ready · Sketch → Extrude / Cut · Fillet · Chamfer · Loft · Import .f3d/STEP");
    })
    .catch((err) => {
      console.error(err);
      hud(`OCCT failed to load: ${err.message || err}`);
      loadSample("bracket");
    });

  root._gatecadDispose = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    renderer.dispose();
  };
}
