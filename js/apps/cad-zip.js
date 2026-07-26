/**
 * ZIP reader for Fusion .f3d/.f3z — supports store (0), deflate (8), and Zstandard (93).
 * Newer Fusion exports use method 93; fflate alone cannot open those archives.
 */
import { inflateSync, strFromU8 } from "../../vendor/fflate/browser.js";
import { decompress as zstdDecompress } from "../../vendor/fzstd/index.mjs";

const METHOD_STORE = 0;
const METHOD_DEFLATE = 8;
const METHOD_ZSTD = 93;

function u16(view, o) {
  return view.getUint16(o, true);
}
function u32(view, o) {
  return view.getUint32(o, true);
}

function findEOCD(buf) {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const min = Math.max(0, buf.byteLength - 0xffff - 22);
  for (let i = buf.byteLength - 22; i >= min; i--) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x05 && buf[i + 3] === 0x06) {
      return {
        totalEntries: u16(view, i + 10),
        cdOffset: u32(view, i + 16),
      };
    }
  }
  throw new Error("Invalid ZIP: end-of-central-directory not found");
}

function decodeName(bytes) {
  try {
    return new TextDecoder("utf-8").decode(bytes);
  } catch {
    return strFromU8(bytes);
  }
}

function readZip64Extras(extra, compSize, uncompSize, localOffset) {
  let csize = compSize;
  let usize = uncompSize;
  let loc = localOffset;
  let eo = 0;
  const ev = new DataView(extra.buffer, extra.byteOffset, extra.byteLength);
  while (eo + 4 <= extra.length) {
    const id = ev.getUint16(eo, true);
    const sz = ev.getUint16(eo + 2, true);
    if (id === 0x0001) {
      let p = eo + 4;
      const end = eo + 4 + sz;
      if (uncompSize === 0xffffffff && p + 8 <= end) {
        usize = Number(ev.getBigUint64(p, true));
        p += 8;
      }
      if (compSize === 0xffffffff && p + 8 <= end) {
        csize = Number(ev.getBigUint64(p, true));
        p += 8;
      }
      if (localOffset === 0xffffffff && p + 8 <= end) {
        loc = Number(ev.getBigUint64(p, true));
      }
    }
    eo += 4 + sz;
  }
  return { csize, usize, loc };
}

function decompressEntry(method, compressed, uncompressedSize, path) {
  if (method === METHOD_STORE) return compressed.slice();
  if (method === METHOD_DEFLATE) {
    return inflateSync(compressed, uncompressedSize > 0 ? new Uint8Array(uncompressedSize) : undefined);
  }
  if (method === METHOD_ZSTD) {
    return uncompressedSize > 0 ? zstdDecompress(compressed, new Uint8Array(uncompressedSize)) : zstdDecompress(compressed);
  }
  throw new Error(`Unsupported ZIP compression method ${method} in "${path}"`);
}

/**
 * @param {Uint8Array} buf
 * @returns {{ files: Record<string, Uint8Array>, zstdEntries: number }}
 */
export function unzipFusionArchive(buf) {
  if (buf[0] !== 0x50 || buf[1] !== 0x4b) {
    throw new Error("Not a ZIP archive (missing PK header)");
  }

  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const eocd = findEOCD(buf);
  const files = {};
  let zstdEntries = 0;
  let o = eocd.cdOffset;

  for (let n = 0; n < eocd.totalEntries; n++) {
    if (u32(view, o) !== 0x02014b50) throw new Error("Invalid ZIP central directory signature");
    const gpFlag = u16(view, o + 8);
    const method = u16(view, o + 10);
    const compSize = u32(view, o + 20);
    const uncompSize = u32(view, o + 24);
    const nameLen = u16(view, o + 28);
    const extraLen = u16(view, o + 30);
    const commentLen = u16(view, o + 32);
    const localOffset = u32(view, o + 42);
    const nameBytes = buf.subarray(o + 46, o + 46 + nameLen);
    const path = decodeName(nameBytes);
    const extra = buf.subarray(o + 46 + nameLen, o + 46 + nameLen + extraLen);
    o += 46 + nameLen + extraLen + commentLen;

    if (!path || path.endsWith("/")) continue;

    let { csize, usize, loc } = readZip64Extras(extra, compSize, uncompSize, localOffset);
    if (compSize !== 0xffffffff) csize = compSize;
    if (uncompSize !== 0xffffffff) usize = uncompSize;
    if (localOffset !== 0xffffffff) loc = localOffset;
    // When ZIP64 values were needed, readZip64Extras already replaced 0xffffffff fields.

    if (u32(view, loc) !== 0x04034b50) throw new Error(`Invalid local header for ${path}`);
    const localNameLen = u16(view, loc + 26);
    const localExtraLen = u16(view, loc + 28);
    const dataStart = loc + 30 + localNameLen + localExtraLen;

    if ((gpFlag & 0x8) !== 0 && csize === 0) {
      throw new Error(`ZIP data descriptor without sizes for ${path}`);
    }

    const compressed = buf.subarray(dataStart, dataStart + csize);
    if (method === METHOD_ZSTD) zstdEntries++;
    try {
      files[path] = decompressEntry(method, compressed, usize, path);
    } catch (err) {
      throw new Error(`Failed to decompress ${path} (method ${method}): ${err.message || err}`);
    }
  }

  return { files, zstdEntries };
}

export { strFromU8 };
