/**
 * Fusion .f3d / .f3z importer — ZIP inspect, PNG previews, OGS viewport meshes, STEP/STL if present.
 * Supports store, deflate, and Zstandard (method 93).
 * Autodesk SMB/ASM B-rep history remains proprietary; OGS meshes are display tessellations.
 */
import { unzipFusionArchive, strFromU8 } from "./cad-zip.js";

const TEXT_LIKE = /\.(json|xml|txt|csv|manifest|protein|dsgcfg|dsgcfgrule)$/i;
const MESH_FILE = /\.(stl|obj|gltf|glb|step|stp)$/i;
const IMAGE_EXT = /\.(png|jpg|jpeg|webp|bmp|gif)$/i;
const BREP_FILE = /\.(smb|smbh|sab|sat|brep)$/i;

function isPng(u8) {
  return u8.length > 8 && u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4e && u8[3] === 0x47;
}
function isJpeg(u8) {
  return u8.length > 3 && u8[0] === 0xff && u8[1] === 0xd8 && u8[2] === 0xff;
}
function isWebp(u8) {
  return u8.length > 12 && u8[0] === 0x52 && u8[8] === 0x57 && u8[9] === 0x45 && u8[10] === 0x42 && u8[11] === 0x50;
}
function sniffImage(path, data) {
  if (isPng(data)) return { mime: "image/png", kind: "png" };
  if (isJpeg(data)) return { mime: "image/jpeg", kind: "jpeg" };
  if (isWebp(data)) return { mime: "image/webp", kind: "webp" };
  if (IMAGE_EXT.test(path)) {
    if (/\.png$/i.test(path)) return { mime: "image/png", kind: "png" };
    if (/\.webp$/i.test(path)) return { mime: "image/webp", kind: "webp" };
    return { mime: "image/jpeg", kind: "jpeg" };
  }
  return null;
}

function shortPath(path) {
  const parts = path.split(/[/\\]/);
  return parts[parts.length - 1] || path;
}

function isOgsMeshPath(path) {
  return /\/OGS\//i.test(path) && /mesh/i.test(path) && !/stream_mesh/i.test(path);
}

function isOgsStreamMeshPath(path) {
  return /\/OGS\//i.test(path) && /stream_mesh/i.test(path);
}

function isBrepPath(path) {
  if (BREP_FILE.test(path)) return true;
  if (/Breps\.BlobParts\/BREP\./i.test(path)) return true;
  if (/\/BulkStream\.dat$/i.test(path)) return true;
  return false;
}

/**
 * Decode Fusion OGS viewport mesh: interleaved float32 pos(3) + attr(3), triangle soup.
 * Returns { positions: Float32Array, normals: Float32Array, vertexCount } in centimeters.
 */
export function decodeOgsMesh(u8, { interleaved = true } = {}) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const nFloats = Math.floor(u8.byteLength / 4);
  let positions;
  let vertexCount;
  if (interleaved) {
    const stride = 6;
    const nVerts = Math.floor(nFloats / stride);
    vertexCount = nVerts - (nVerts % 3);
    positions = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount; i++) {
      positions[i * 3] = dv.getFloat32((i * stride) * 4, true);
      positions[i * 3 + 1] = dv.getFloat32((i * stride + 1) * 4, true);
      positions[i * 3 + 2] = dv.getFloat32((i * stride + 2) * 4, true);
    }
  } else {
    const nVerts = Math.floor(nFloats / 3);
    vertexCount = nVerts - (nVerts % 3);
    positions = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount * 3; i++) positions[i] = dv.getFloat32(i * 4, true);
  }

  // Face normals → vertex normals
  const normals = new Float32Array(vertexCount * 3);
  for (let i = 0; i < vertexCount; i += 3) {
    const ax = positions[i * 3],
      ay = positions[i * 3 + 1],
      az = positions[i * 3 + 2];
    const bx = positions[(i + 1) * 3],
      by = positions[(i + 1) * 3 + 1],
      bz = positions[(i + 1) * 3 + 2];
    const cx = positions[(i + 2) * 3],
      cy = positions[(i + 2) * 3 + 1],
      cz = positions[(i + 2) * 3 + 2];
    let nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
    let ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    let nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    for (let k = 0; k < 3; k++) {
      normals[(i + k) * 3] = nx;
      normals[(i + k) * 3 + 1] = ny;
      normals[(i + k) * 3 + 2] = nz;
    }
  }

  let minX = Infinity,
    minY = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxY = -Infinity,
    maxZ = -Infinity;
  for (let i = 0; i < vertexCount; i++) {
    const x = positions[i * 3],
      y = positions[i * 3 + 1],
      z = positions[i * 3 + 2];
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    minZ = Math.min(minZ, z);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
    maxZ = Math.max(maxZ, z);
  }

  return {
    positions,
    normals,
    vertexCount,
    triangleCount: vertexCount / 3,
    bbox: { min: [minX, minY, minZ], max: [maxX, maxY, maxZ] },
    unitHint: "cm",
  };
}

export async function importF3D(fileOrBuffer) {
  const buf =
    fileOrBuffer instanceof ArrayBuffer
      ? new Uint8Array(fileOrBuffer)
      : fileOrBuffer instanceof Uint8Array
        ? fileOrBuffer
        : new Uint8Array(await fileOrBuffer.arrayBuffer());

  if (buf[0] !== 0x50 || buf[1] !== 0x4b) {
    throw new Error("Not a ZIP-based .f3d archive (missing PK header)");
  }

  let files;
  let zstdEntries = 0;
  try {
    const unzipped = unzipFusionArchive(buf);
    files = unzipped.files;
    zstdEntries = unzipped.zstdEntries || 0;
  } catch (err) {
    throw new Error(`.f3d open failed: ${err?.message || err}`);
  }

  const report = {
    name: (fileOrBuffer && fileOrBuffer.name) || "design.f3d",
    entryCount: Object.keys(files).length,
    entries: [],
    previews: [],
    meshes: [],
    ogsMeshes: [],
    texts: [],
    brepStreams: [],
    warnings: [],
    summary: "",
    actionable: "",
  };

  for (const [path, data] of Object.entries(files)) {
    const item = { path, bytes: data.byteLength };
    report.entries.push(item);

    const img = sniffImage(path, data);
    if (img) {
      const blob = new Blob([data], { type: img.mime });
      report.previews.push({ path, url: URL.createObjectURL(blob), bytes: data.byteLength, kind: img.kind });
      item.kind = "preview";
      continue;
    }

    if (MESH_FILE.test(path)) {
      report.meshes.push({
        path,
        data: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
        bytes: data.byteLength,
      });
      item.kind = "mesh";
      continue;
    }

    if (isOgsMeshPath(path) && data.byteLength > 64) {
      try {
        const decoded = decodeOgsMesh(data, { interleaved: true });
        if (decoded.triangleCount > 10) {
          report.ogsMeshes.push({ path, decoded, bytes: data.byteLength, interleaved: true });
          item.kind = "ogs-mesh";
          continue;
        }
      } catch {
        /* fall through */
      }
    }

    if (isOgsStreamMeshPath(path) && data.byteLength > 64) {
      try {
        const decoded = decodeOgsMesh(data, { interleaved: false });
        if (decoded.triangleCount > 10) {
          report.ogsMeshes.push({ path, decoded, bytes: data.byteLength, interleaved: false });
          item.kind = "ogs-stream-mesh";
          continue;
        }
      } catch {
        /* fall through */
      }
    }

    if (isBrepPath(path)) {
      item.kind = "brep-stream";
      report.brepStreams.push({ path, bytes: data.byteLength });
      continue;
    }

    if (TEXT_LIKE.test(path) && data.byteLength < 2_000_000) {
      try {
        const text = strFromU8(data);
        report.texts.push({ path, text: text.slice(0, 50000) });
        item.kind = "text";
      } catch {
        /* binary */
      }
      continue;
    }

    item.kind = "other";
  }

  report.previews.sort((a, b) => b.bytes - a.bytes);
  // Prefer largest interleaved OGS mesh (usually Fusion_mesh_000)
  report.ogsMeshes.sort((a, b) => b.decoded.triangleCount - a.decoded.triangleCount);

  const bits = [];
  bits.push(`${report.name}: ${report.entryCount} entries`);
  if (zstdEntries) bits.push(`${zstdEntries} Zstd`);
  if (report.ogsMeshes.length) {
    const t = report.ogsMeshes.reduce((s, m) => s + m.decoded.triangleCount, 0);
    bits.push(`${report.ogsMeshes.length} viewport mesh(es) · ${t.toLocaleString()} tris`);
  }
  if (report.previews.length) bits.push(`${report.previews.length} preview${report.previews.length > 1 ? "s" : ""}`);
  if (report.meshes.length) bits.push(`${report.meshes.length} STEP/STL`);
  if (report.brepStreams.length) bits.push(`${report.brepStreams.length} SMB B-rep stream${report.brepStreams.length > 1 ? "s" : ""}`);

  report.summary = bits.join(" · ");

  if (report.ogsMeshes.length) {
    report.actionable =
      "Loaded Fusion viewport tessellation (display mesh). Parametric history stays in Fusion — export STEP if you need a B-rep solid.";
  } else if (report.meshes.length) {
    report.actionable = "Embedded STEP/STL found — loading into the viewport.";
  } else if (report.previews.length) {
    report.actionable =
      "Showing Fusion thumbnail. Export STEP from Fusion (File → Export → STEP) for a solid you can measure/CAM.";
  } else if (report.brepStreams.length) {
    report.actionable =
      "Only proprietary SMB B-rep inside this .f3d. Export STEP from Fusion to view the solid here.";
    report.warnings.push(`${report.brepStreams.length} B-rep stream(s) (e.g. ${shortPath(report.brepStreams[0].path)})`);
  } else {
    report.actionable = "No preview or mesh found. Export STEP from Fusion.";
  }

  return report;
}

export function isF3DFile(file) {
  const n = (file.name || "").toLowerCase();
  return n.endsWith(".f3d") || n.endsWith(".f3z");
}

export function formatF3DReportMessage(report) {
  return `${report.summary}. ${report.actionable}`;
}
