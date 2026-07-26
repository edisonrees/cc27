/**
 * OCCT parametric kernel for GateCAD — sketch → extrude/cut, fillet, chamfer, loft.
 * Solids are stored/tessellated in Three.js Y-up space.
 */
import * as THREE from "../../vendor/three/three.module.js";
import { OcctKernel } from "../../vendor/occt-wasm/index.js";

let kernelPromise = null;

/** OCCT (x,y,z) → Three (x,z,y): XY floor +Z up → XZ floor +Y up.
 *  occt-wasm transform expects a 3×4 row-major affine matrix (12 doubles). */
function rotToYUp() {
  // x'=x, y'=z, z'=y
  return [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
}

export function getOcctKernel() {
  if (!kernelPromise) {
    const wasmUrl = new URL("../../vendor/occt-wasm/occt-wasm.wasm", import.meta.url).href;
    kernelPromise = OcctKernel.init({ wasm: wasmUrl }).catch((err) => {
      kernelPromise = null;
      throw err;
    });
  }
  return kernelPromise;
}

export function meshFromOcct(meshData, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(meshData.positions, 3));
  if (meshData.normals) geo.setAttribute("normal", new THREE.BufferAttribute(meshData.normals, 3));
  else geo.computeVertexNormals();
  if (meshData.indices) geo.setIndex(new THREE.BufferAttribute(meshData.indices, 1));
  const mesh = new THREE.Mesh(geo, material);
  mesh.userData.solid = true;
  return mesh;
}

function normalizeEntities(sketch) {
  if (Array.isArray(sketch.entities) && sketch.entities.length) return sketch.entities;
  const p = sketch.params || {};
  if (p.width && p.depth) {
    return [
      {
        type: "rect",
        x: p.originX || 0,
        y: p.originZ || 0,
        w: p.width,
        h: p.depth,
      },
    ];
  }
  return [];
}

function sketchWire(k, sketch) {
  const ents = normalizeEntities(sketch);
  if (!ents.length) return null;

  const rect = ents.find((e) => e.type === "rect");
  if (rect) {
    const w = Math.abs(rect.w);
    const h = Math.abs(rect.h);
    let face = k.makeRectangle(w, h);
    const x = (rect.x ?? rect.cx - w / 2) || 0;
    const y = (rect.y ?? rect.cy - h / 2) || 0;
    face = k.translate(face, x, y, 0);
    const wires = k.getSubShapes(face, "wire");
    return { face, wire: wires[0], ents };
  }

  const circle = ents.find((e) => e.type === "circle");
  if (circle) {
    const edge = k.makeCircleEdge({ x: circle.cx, y: circle.cy, z: 0 }, { x: 0, y: 0, z: 1 }, Math.abs(circle.r));
    const wire = k.makeWire([edge]);
    const face = k.makeFace(wire);
    return { face, wire, ents };
  }

  let points = [];
  for (const e of ents) {
    if (e.type === "line") {
      if (!points.length) points.push({ x: e.x1, y: e.y1, z: 0 });
      points.push({ x: e.x2, y: e.y2, z: 0 });
    } else if (e.type === "polyline" && e.points?.length) {
      points = e.points.map((pt) => ({ x: pt.x, y: pt.y, z: 0 }));
    }
  }
  if (points.length < 3) return null;
  const first = points[0];
  const last = points[points.length - 1];
  if (Math.hypot(first.x - last.x, first.y - last.y) > 1e-6) points.push({ ...first });

  const edges = [];
  for (let i = 0; i < points.length - 1; i++) {
    edges.push(k.makeLineEdge(points[i], points[i + 1]));
  }
  const wire = k.makeWire(edges);
  const face = k.makeFace(wire);
  return { face, wire, ents };
}

function sketchVizFromEntities(ents) {
  const pts = [];
  for (const e of ents) {
    if (e.type === "rect") {
      const x = e.x ?? 0;
      const y = e.y ?? 0;
      const w = e.w;
      const h = e.h;
      pts.push(
        new THREE.Vector3(x, 0.05, y),
        new THREE.Vector3(x + w, 0.05, y),
        new THREE.Vector3(x + w, 0.05, y + h),
        new THREE.Vector3(x, 0.05, y + h),
        new THREE.Vector3(x, 0.05, y)
      );
    } else if (e.type === "circle") {
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        pts.push(new THREE.Vector3(e.cx + Math.cos(a) * e.r, 0.05, e.cy + Math.sin(a) * e.r));
      }
    } else if (e.type === "line") {
      pts.push(new THREE.Vector3(e.x1, 0.05, e.y1), new THREE.Vector3(e.x2, 0.05, e.y2));
    } else if (e.type === "polyline") {
      (e.points || []).forEach((p) => pts.push(new THREE.Vector3(p.x, 0.05, p.y)));
    }
  }
  if (!pts.length) return null;
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xff9f0a }));
}

function toYUp(k, shape) {
  return k.transform(shape, rotToYUp());
}

/**
 * Rebuild parametric features with OCCT.
 * @returns {{ solids: Map, sketches: THREE.Object3D[], errors: string[] }}
 */
export async function rebuildWithOcct(features, { materialFactory, edgeFactory }) {
  const k = await getOcctKernel();
  const shapes = new Map();
  const sketchFaces = new Map();
  const solids = new Map();
  const sketchViz = [];
  const errors = [];
  const bodyIds = new Set();

  const active = features.filter((f) => !f.suppressed);

  for (const f of active) {
    try {
      if (f.type === "sketch") {
        const sw = sketchWire(k, f);
        if (!sw) {
          errors.push(`${f.name}: empty or open sketch`);
          continue;
        }
        sketchFaces.set(f.id, sw);
        const viz = sketchVizFromEntities(sw.ents);
        if (viz) sketchViz.push(viz);
        continue;
      }

      if (f.type === "box") {
        const p = f.params;
        // OCCT box (w,d,h) then Y-up → Three width×height×depth
        let s = k.makeBox(p.width, p.depth, p.height);
        s = toYUp(k, s);
        s = k.translate(s, p.originX || 0, p.originY || 0, p.originZ || 0);
        shapes.set(f.id, s);
        bodyIds.add(f.id);
        continue;
      }

      if (f.type === "cylinder") {
        const p = f.params;
        let s = k.makeCylinder(p.radius, p.height);
        s = toYUp(k, s);
        s = k.translate(s, p.originX || 0, p.originY || 0, p.originZ || 0);
        shapes.set(f.id, s);
        bodyIds.add(f.id);
        continue;
      }

      if (f.type === "sphere") {
        const p = f.params;
        let s = k.makeSphere(p.radius);
        s = k.translate(s, p.originX || 0, (p.originY || 0) + p.radius, p.originZ || 0);
        shapes.set(f.id, s);
        bodyIds.add(f.id);
        continue;
      }

      if (f.type === "extrude" || f.type === "cut") {
        const sketchId = f.params.sketchId;
        const sw = sketchId ? sketchFaces.get(sketchId) : null;
        let solid;

        if (sw) {
          const dist = f.params.distance || 10;
          const dir = f.params.direction === "both" ? dist / 2 : dist;
          solid = k.extrude(sw.face, 0, 0, Math.abs(dir) * (f.params.distance < 0 ? -1 : 1));
          solid = toYUp(k, solid);
          if (f.params.direction === "both") {
            const other = k.extrude(sw.face, 0, 0, -Math.abs(dir));
            const otherY = toYUp(k, other);
            solid = k.fuse(solid, otherY);
          }
        } else if (f.params.width && f.params.depth) {
          // Legacy profile box
          let face = k.makeRectangle(f.params.width, f.params.depth);
          face = k.translate(face, f.params.originX || 0, f.params.originZ || 0, 0);
          solid = k.extrude(face, 0, 0, f.params.distance || 10);
          solid = toYUp(k, solid);
        } else {
          errors.push(`${f.name}: missing sketch profile`);
          continue;
        }

        const op = f.params.operation || (f.type === "cut" ? "cut" : "new");
        if (op === "cut" || f.type === "cut") {
          const targetId = f.params.targetId || [...bodyIds].at(-1);
          if (!targetId || !shapes.has(targetId)) {
            errors.push(`${f.name}: cut needs a target body`);
            continue;
          }
          const cut = k.cut(shapes.get(targetId), solid);
          shapes.set(targetId, cut);
          shapes.set(f.id, cut);
        } else if (op === "join") {
          const targetId = f.params.targetId || [...bodyIds].at(-1);
          if (targetId && shapes.has(targetId)) {
            const fused = k.fuse(shapes.get(targetId), solid);
            shapes.set(targetId, fused);
            shapes.set(f.id, fused);
          } else {
            shapes.set(f.id, solid);
            bodyIds.add(f.id);
          }
        } else {
          shapes.set(f.id, solid);
          bodyIds.add(f.id);
        }
        continue;
      }

      if (f.type === "fillet") {
        const srcId = f.params.sourceId || [...bodyIds].at(-1);
        if (!srcId || !shapes.has(srcId)) {
          errors.push(`${f.name}: missing source body`);
          continue;
        }
        const src = shapes.get(srcId);
        const edges = k.getSubShapes(src, "edge");
        const want = f.params.edgeCount === "all" || f.params.edgeCount === 0 ? edges.length : Math.min(Number(f.params.edgeCount) || 4, edges.length);
        const radius = f.params.radius || 2;
        let out = null;
        let lastErr = null;
        for (const n of [want, Math.min(4, edges.length), Math.min(2, edges.length), 1]) {
          if (n < 1) break;
          try {
            out = k.fillet(src, edges.slice(0, n), radius);
            break;
          } catch (err) {
            lastErr = err;
          }
        }
        if (!out) throw lastErr || new Error("fillet failed");
        shapes.set(srcId, out);
        shapes.set(f.id, out);
        continue;
      }

      if (f.type === "chamfer") {
        const srcId = f.params.sourceId || [...bodyIds].at(-1);
        if (!srcId || !shapes.has(srcId)) {
          errors.push(`${f.name}: missing source body`);
          continue;
        }
        const src = shapes.get(srcId);
        const edges = k.getSubShapes(src, "edge");
        const want = f.params.edgeCount === "all" || f.params.edgeCount === 0 ? edges.length : Math.min(Number(f.params.edgeCount) || 4, edges.length);
        const dist = f.params.distance || 1.5;
        let out = null;
        let lastErr = null;
        for (const n of [want, Math.min(4, edges.length), Math.min(2, edges.length), 1]) {
          if (n < 1) break;
          try {
            out = k.chamfer(src, edges.slice(0, n), dist);
            break;
          } catch (err) {
            lastErr = err;
          }
        }
        if (!out) throw lastErr || new Error("chamfer failed");
        shapes.set(srcId, out);
        shapes.set(f.id, out);
        continue;
      }

      if (f.type === "loft") {
        const ids = f.params.sketchIds || [];
        const wires = [];
        for (let i = 0; i < ids.length; i++) {
          const sw = sketchFaces.get(ids[i]);
          if (!sw) continue;
          const z = f.params.heights?.[i] ?? i * (f.params.spacing || 40);
          wires.push(k.translate(sw.wire, 0, 0, z));
        }
        if (wires.length < 2) {
          errors.push(`${f.name}: loft needs ≥2 sketch profiles`);
          continue;
        }
        let solid = k.loft(wires, true, !!f.params.ruled);
        solid = toYUp(k, solid);
        shapes.set(f.id, solid);
        bodyIds.add(f.id);
        continue;
      }

      if (f.type === "hole") {
        const targetId = f.params.targetId || [...bodyIds].at(-1);
        if (!targetId || !shapes.has(targetId)) {
          errors.push(`${f.name}: hole needs a target body`);
          continue;
        }
        const p = f.params;
        let tool = k.makeCylinder(p.radius, p.depth);
        tool = toYUp(k, tool);
        tool = k.translate(tool, p.originX || 0, p.originY || 0, p.originZ || 0);
        const cut = k.cut(shapes.get(targetId), tool);
        shapes.set(targetId, cut);
        shapes.set(f.id, cut);
        continue;
      }

      if (f.type === "move") {
        const srcId = f.params.sourceId;
        const src = shapes.get(srcId);
        if (!src) continue;
        const out = k.translate(src, f.params.dx || 0, f.params.dy || 0, f.params.dz || 0);
        shapes.set(srcId, out);
        shapes.set(f.id, out);
        continue;
      }

      // soft-skip unsupported modify ops that still exist in docs
      if (["presspull", "mirror", "pattern"].includes(f.type)) {
        errors.push(`${f.name}: ${f.type} uses mesh fallback — prefer OCCT extrude/fillet`);
      }
    } catch (err) {
      errors.push(`${f.name}: ${err.message || err}`);
    }
  }

  // Tessellate final body shapes (unique handles by body id)
  const emitted = new Set();
  for (const id of bodyIds) {
    if (!shapes.has(id) || emitted.has(id)) continue;
    emitted.add(id);
    try {
      const feat = features.find((x) => x.id === id) || { appearance: "#b7bec8" };
      const mesh = meshFromOcct(k.tessellate(shapes.get(id), { deflection: 0.12 }), materialFactory(feat));
      mesh.userData.featureId = id;
      if (edgeFactory) edgeFactory(mesh);
      solids.set(id, mesh);
    } catch (err) {
      errors.push(`tessellate ${id}: ${err.message || err}`);
    }
  }

  // Also emit bodies that were only updated via fillet/chamfer/hole under source id
  for (const [id, shape] of shapes) {
    if (emitted.has(id)) continue;
    const feat = features.find((x) => x.id === id);
    if (!feat) continue;
    if (!["box", "cylinder", "sphere", "extrude", "loft"].includes(feat.type) && !bodyIds.has(id)) continue;
    emitted.add(id);
    try {
      const mesh = meshFromOcct(k.tessellate(shape, { deflection: 0.12 }), materialFactory(feat));
      mesh.userData.featureId = id;
      if (edgeFactory) edgeFactory(mesh);
      solids.set(id, mesh);
    } catch {
      /* ignore */
    }
  }

  return { solids, sketches: sketchViz, errors, kernel: k };
}

export async function importStepToMesh(arrayBuffer, material) {
  const k = await getOcctKernel();
  const bytes = arrayBuffer instanceof ArrayBuffer ? new Uint8Array(arrayBuffer) : arrayBuffer;
  const shape = k.importStep(bytes);
  const yup = toYUp(k, shape);
  // STEP often already in its own frame — if empty bbox after remap, use raw
  let meshData;
  try {
    meshData = k.tessellate(yup, { deflection: 0.2 });
    if (!meshData.positions?.length) meshData = k.tessellate(shape, { deflection: 0.2 });
  } catch {
    meshData = k.tessellate(shape, { deflection: 0.2 });
  }
  return meshFromOcct(meshData, material);
}

export async function warmOcct() {
  return getOcctKernel();
}
