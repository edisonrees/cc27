/*
 * Persistent custom wallpapers.
 *
 * A chosen photo has to survive a reload, and the desktop's own wallpaper is a
 * 22 MB 6016×4147 PNG, so the obvious stores do not fit:
 *
 *   cookies       ~4 KB, and every byte is sent on every request
 *   localStorage  ~5 MB of UTF-16, so roughly 2.5 MB of base64
 *
 * IndexedDB has no practical ceiling and stores the Blob without base64's 33%
 * inflation, so it is the primary store. localStorage still holds small images
 * as a data URL, which keeps the feature working in private windows and other
 * places where IndexedDB is unavailable.
 */

const DB_NAME = "gg-wallpapers";
const STORE = "images";
const KEY = "current";
/* Comfortably under the ~5 MB localStorage quota once base64-inflated. */
const LOCAL_LIMIT = 2 * 1024 * 1024;
const LOCAL_KEY = "gg-wallpaper-data-v1";

let objectUrl = null;

function openDb() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function idbPut(blob) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  }));
}

function idbGet() {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(KEY);
    req.onsuccess = () => { db.close(); resolve(req.result || null); };
    req.onerror = () => { db.close(); reject(req.error); };
  }));
}

function idbClear() {
  return openDb().then((db) => new Promise((resolve) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); resolve(); };
  })).catch(() => {});
}

const readAsDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

/**
 * Store a picked image and return a URL the desktop can point at.
 * @param {File|Blob} file
 * @returns {Promise<string>}
 */
export async function saveCustomWallpaper(file) {
  if (!file || !String(file.type || "").startsWith("image/")) {
    throw new Error("Choose an image file");
  }

  let stored = false;
  try {
    await idbPut(file);
    stored = true;
  } catch {
    /* fall through to localStorage */
  }

  if (file.size <= LOCAL_LIMIT) {
    try {
      localStorage.setItem(LOCAL_KEY, await readAsDataUrl(file));
      stored = true;
    } catch {
      /* quota — IndexedDB may still have it */
    }
  } else {
    try { localStorage.removeItem(LOCAL_KEY); } catch { /* ignore */ }
  }

  if (!stored) throw new Error("This image is too large to save on this browser");

  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  return objectUrl;
}

/**
 * Resolve the stored custom wallpaper to a usable URL, or null if there is
 * none. Object URLs do not survive a reload, so this is called at boot.
 * @returns {Promise<string|null>}
 */
export async function loadCustomWallpaper() {
  try {
    const blob = await idbGet();
    if (blob) {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(blob);
      return objectUrl;
    }
  } catch {
    /* fall through */
  }
  try {
    return localStorage.getItem(LOCAL_KEY) || null;
  } catch {
    return null;
  }
}

export async function clearCustomWallpaper() {
  await idbClear();
  try { localStorage.removeItem(LOCAL_KEY); } catch { /* ignore */ }
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
}

/** True when a custom picture is stored. */
export async function hasCustomWallpaper() {
  return (await loadCustomWallpaper()) !== null;
}
