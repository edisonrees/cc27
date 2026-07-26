import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle } from "./shared.js";
import { pushUndo, undo, redo, canUndo, canRedo } from "../shell/undo.js";

const STORE_KEY = "gg-freeform-v2";
const STYLE_ID = "gg-freeform-style";
const UNDO_SCOPE = "freeform";
const MIN_ZOOM = 0.05;
const MAX_ZOOM = 8;

const STICKY_COLORS = ["#ffd60a", "#ff9f0a", "#64d2ff", "#ff7ab2", "#bf5af2", "#30d158"];
const PARTICIPANTS = [
  { id: "p1", name: "Kostya D.", short: "Kostya", tint: "#5ac8fa", initials: "KD" },
  { id: "p2", name: "Amelie Larive", short: "Amelie", tint: "#ff9f0a", initials: "AL" },
  { id: "p3", name: "Furuta Akihiko", short: "Furuta", tint: "#30d158", initials: "FA" },
];

const ICO = {
  sidebar:
    '<svg width="15" height="13" viewBox="0 0 15 13" fill="none" aria-hidden="true"><rect x="0.75" y="0.75" width="13.5" height="11.5" rx="2" stroke="currentColor" stroke-width="1.35"/><path d="M5 1.2V11.8" stroke="currentColor" stroke-width="1.35"/></svg>',
  back: '<svg width="9" height="14" viewBox="0 0 9 14" fill="none" aria-hidden="true"><path d="M8 1L2 7l6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sticky:
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 2.2h7.4c.7 0 1.2.5 1.2 1.2v5.6L9.2 13.8H3.2c-.7 0-1.2-.5-1.2-1.2V3.4c0-.7.5-1.2 1.2-1.2Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><path d="M11.8 9H9.4c-.6 0-1 .4-1 1v2.5" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',
  shapes:
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.6" y="5.2" width="8.2" height="8.2" rx="1.4" stroke="currentColor" stroke-width="1.25"/><circle cx="11" cy="5.2" r="3.35" stroke="currentColor" stroke-width="1.25"/></svg>',
  text: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.7" y="1.7" width="12.6" height="12.6" rx="2" stroke="currentColor" stroke-width="1.25"/><path d="M5.1 11.2 7.7 4.4h.7l2.6 6.8M5.8 9.2h4.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  media:
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.6" y="2.4" width="12.8" height="11.2" rx="2" stroke="currentColor" stroke-width="1.25"/><circle cx="5.4" cy="6" r="1.15" fill="currentColor"/><path d="M2.8 12.2 6.2 8.4l2.2 2.2 2-2.4 2.8 4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  draw: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 12.8c1.6-3.4 3.3-5.2 5.2-5.6 1.4-.3 2.2.5 1.7 1.7-.6 1.6-2.6 3.2-5.4 4.7Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><path d="M9.1 6.4 12.6 2.9c.5-.5 1.3-.5 1.8 0 .5.5.5 1.3 0 1.8L11 8.1" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
  share:
    '<svg width="13" height="15" viewBox="0 0 13 15" fill="none" aria-hidden="true"><path d="M6.5 9.5V1.5M6.5 1.5L3.2 4.6M6.5 1.5l3.3 3.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.5 8.5v3.8a1.2 1.2 0 0 0 1.2 1.2h7.6a1.2 1.2 0 0 0 1.2-1.2V8.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  person:
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="5.2" r="2.6" stroke="currentColor" stroke-width="1.25"/><path d="M3.1 13.2c.7-2.4 2.4-3.6 4.9-3.6s4.2 1.2 4.9 3.6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
  compose:
    '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true"><rect x="1.4" y="1.4" width="12.2" height="12.2" rx="2.2" stroke="currentColor" stroke-width="1.3"/><path d="M4.6 9.8 9.7 4.7l1.5 1.5-5.1 5.1H4.6V9.8Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',
  chevron:
    '<svg width="8" height="6" viewBox="0 0 8 6" fill="none" aria-hidden="true"><path d="M1 1.2 4 4.2 7 1.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  message:
    '<svg width="14" height="13" viewBox="0 0 14 13" fill="none" aria-hidden="true"><path d="M1.4 2.2h11.2v7.2H7.1L4.2 11.4V9.4H1.4V2.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  audio:
    '<svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true"><path d="M8.6 1.8c1.6 1 2.5 2.6 2.5 4.7s-.9 3.7-2.5 4.7M2.2 4.8h1.5l2.2-2.2v7.8L3.7 8.2H2.2V4.8Z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  video:
    '<svg width="15" height="12" viewBox="0 0 15 12" fill="none" aria-hidden="true"><rect x="1.2" y="1.6" width="8.4" height="8.8" rx="1.8" stroke="currentColor" stroke-width="1.2"/><path d="M9.8 4.6 13.4 2.8v6.4L9.8 7.4V4.6Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  check:
    '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.2 6.2 4.8 8.8 9.8 3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  rect: '<svg width="18" height="14" viewBox="0 0 18 14" fill="none"><rect x="1.2" y="1.2" width="15.6" height="11.6" rx="2" stroke="currentColor" stroke-width="1.3"/></svg>',
  ellipse: '<svg width="18" height="14" viewBox="0 0 18 14" fill="none"><ellipse cx="9" cy="7" rx="7.4" ry="5.4" stroke="currentColor" stroke-width="1.3"/></svg>',
  arrow: '<svg width="18" height="14" viewBox="0 0 18 14" fill="none"><path d="M2 7h11.5M10.5 3.2 14.8 7l-4.3 3.8" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  connector:
    '<svg width="18" height="14" viewBox="0 0 18 14" fill="none"><circle cx="3.2" cy="7" r="1.8" stroke="currentColor" stroke-width="1.2"/><circle cx="14.8" cy="7" r="1.8" stroke="currentColor" stroke-width="1.2"/><path d="M5.2 7h7.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
};

function defaultBoard() {
  const s1 = uid("obj");
  const s2 = uid("obj");
  const s3 = uid("obj");
  const s4 = uid("obj");
  const n1 = uid("obj");
  const n2 = uid("obj");
  return {
    id: uid("board"),
    title: "Mural Project",
    camera: { x: 40, y: 20, zoom: 1 },
    objects: [
      {
        id: uid("obj"),
        type: "text",
        x: -220,
        y: -180,
        w: 220,
        h: 44,
        text: "Inspiration",
        color: "#1c1c1e",
        ink: true,
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "image",
        x: -240,
        y: -120,
        w: 120,
        h: 90,
        src: "",
        text: "Photo",
        placeholder: "sky",
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "image",
        x: -110,
        y: -120,
        w: 120,
        h: 90,
        src: "",
        text: "Photo",
        placeholder: "warm",
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "image",
        x: -240,
        y: -20,
        w: 120,
        h: 90,
        src: "",
        text: "Photo",
        placeholder: "cool",
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "image",
        x: -110,
        y: -20,
        w: 120,
        h: 90,
        src: "",
        text: "Photo",
        placeholder: "green",
        groupId: null,
      },
      {
        id: s1,
        type: "sticky",
        x: 80,
        y: -160,
        w: 150,
        h: 140,
        text: "Primary goals",
        color: "#ff7ab2",
        groupId: null,
      },
      {
        id: s2,
        type: "sticky",
        x: 250,
        y: -140,
        w: 150,
        h: 140,
        text: "Overview",
        color: "#ffd60a",
        groupId: null,
      },
      {
        id: s3,
        type: "sticky",
        x: 160,
        y: 20,
        w: 150,
        h: 140,
        text: "User journey\nmapping",
        color: "#64d2ff",
        groupId: null,
      },
      {
        id: s4,
        type: "sticky",
        x: 330,
        y: 40,
        w: 150,
        h: 140,
        text: "Details &\nmetrics",
        color: "#ff9f0a",
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "text",
        x: 40,
        y: -220,
        w: 280,
        h: 40,
        text: "Brainstorm Session",
        color: "#1c1c1e",
        ink: true,
        groupId: null,
      },
      {
        id: n1,
        type: "shape",
        shape: "ellipse",
        x: -20,
        y: 200,
        w: 150,
        h: 70,
        text: "Research",
        color: "#007aff",
        fill: "rgba(0,122,255,.12)",
        groupId: null,
      },
      {
        id: n2,
        type: "shape",
        shape: "ellipse",
        x: 180,
        y: 200,
        w: 150,
        h: 70,
        text: "Concepts",
        color: "#af52de",
        fill: "rgba(175,82,222,.12)",
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "connector",
        fromId: n1,
        toId: n2,
        color: "rgba(60,60,67,.45)",
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "text",
        x: 40,
        y: 160,
        w: 200,
        h: 36,
        text: "Mural Concepts",
        color: "#1c1c1e",
        ink: true,
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "pdf",
        x: -240,
        y: 120,
        w: 140,
        h: 170,
        text: "MURAL PROPOSAL",
        color: "#ff453a",
        groupId: null,
      },
      {
        id: uid("obj"),
        type: "pdf",
        x: -90,
        y: 140,
        w: 130,
        h: 150,
        text: "CHANGE",
        color: "#007aff",
        groupId: null,
      },
    ],
  };
}

function defaultStore() {
  const board = defaultBoard();
  return {
    boards: [board],
    activeId: board.id,
    sidebarOpen: false,
    participantCursors: true,
  };
}

function sanitize(raw) {
  if (!raw || !Array.isArray(raw.boards) || !raw.boards.length) {
    if (raw && Array.isArray(raw.objects)) {
      const board = {
        id: uid("board"),
        title: raw.title || "Untitled Board",
        camera: raw.camera,
        objects: raw.objects,
      };
      return sanitize({ boards: [board], activeId: board.id, sidebarOpen: false, participantCursors: true });
    }
    return defaultStore();
  }
  raw.boards = raw.boards.map((b) => {
    const board = { ...b, id: b.id || uid("board"), title: b.title || "Untitled Board" };
    board.camera = {
      x: Number(board.camera?.x) || 0,
      y: Number(board.camera?.y) || 0,
      zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(board.camera?.zoom) || 1)),
    };
    board.objects = (Array.isArray(board.objects) ? board.objects : []).map((o) => ({
      ...o,
      id: o.id || uid("obj"),
    }));
    return board;
  });
  if (!raw.boards.some((b) => b.id === raw.activeId)) raw.activeId = raw.boards[0].id;
  raw.sidebarOpen = !!raw.sidebarOpen;
  raw.participantCursors = raw.participantCursors !== false;
  return raw;
}

function installStyles() {
  ensureStyle(
    STYLE_ID,
    `
.window[data-app-id="freeform"] {
  --window-radius: 12px;
  border-radius: 12px;
  overflow: hidden;
}
.window[data-app-id="freeform"] .window-toolbar {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 52px; z-index: 8;
  padding: 0 0 0 14px;
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: none !important;
  box-shadow: none !important;
  pointer-events: none;
}
.window[data-app-id="freeform"] .traffic-lights { pointer-events: auto; padding-right: 0; }
.window[data-app-id="freeform"] .window-title,
.window[data-app-id="freeform"] .toolbar-slot { display: none !important; }
.window[data-app-id="freeform"] .window-body {
  background: transparent;
  border-radius: 0 0 11px 11px;
  overflow: hidden;
}

.gg-ff {
  width:100%; height:100%; min-height:0; display:flex; flex-direction:column; overflow:hidden;
  color:#1d1d1f; font-size:12px; line-height:1.25; background:#fff;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif;
  -webkit-font-smoothing:antialiased;
}
.gg-ff *{box-sizing:border-box}
.gg-ff button,.gg-ff input,.gg-ff textarea{font:inherit;color:inherit}
.gg-ff button{border:0;cursor:pointer;background:transparent;padding:0}

.gg-ff-chrome {
  flex:0 0 52px; height:52px; min-height:52px; max-height:52px;
  display:grid; grid-template-columns:1fr auto 1fr; align-items:center;
  padding:0 12px 0 78px; gap:8px;
  background:rgba(246,246,248,.88);
  backdrop-filter:blur(28px) saturate(180%);
  -webkit-backdrop-filter:blur(28px) saturate(180%);
  border-bottom:0.5px solid rgba(0,0,0,.08);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55);
  position:relative; z-index:5;
}
.gg-ff-left { display:flex; align-items:center; gap:2px; min-width:0; }
.gg-ff-title {
  margin-left:4px; font-size:13px; font-weight:600; letter-spacing:-.01em;
  color:#1d1d1f; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:180px;
}
.gg-ff-tools {
  display:flex; align-items:center; gap:2px; justify-self:center;
  padding:2px; border-radius:10px;
}
.gg-ff-right { display:flex; align-items:center; gap:2px; justify-self:end; position:relative; }
.gg-ff-icon {
  width:32px; height:32px; border-radius:8px; color:rgba(28,28,30,.78);
  display:grid; place-items:center; flex:0 0 auto;
}
.gg-ff-icon:hover { background:rgba(0,0,0,.06); color:#1d1d1f; }
.gg-ff-icon.active { background:rgba(0,122,255,.12); color:#007aff; }
.gg-ff-icon svg { display:block; }

.gg-ff-body { flex:1; min-height:0; display:flex; overflow:hidden; position:relative; }

.gg-ff-sidebar {
  width:220px; flex:0 0 220px; display:none; flex-direction:column;
  border-right:0.5px solid rgba(0,0,0,.1);
  background:rgba(246,246,248,.92);
  backdrop-filter:blur(24px) saturate(160%);
  -webkit-backdrop-filter:blur(24px) saturate(160%);
  padding:10px 8px 12px; overflow:auto;
}
.gg-ff-sidebar.open { display:flex; }
.gg-ff-side-label {
  font-size:11px; font-weight:650; color:rgba(60,60,67,.48);
  padding:4px 8px 8px; letter-spacing:.02em; text-transform:uppercase;
}
.gg-ff-board-row {
  width:100%; display:flex; align-items:center; gap:8px;
  padding:8px; border-radius:10px; text-align:left; color:#1d1d1f;
}
.gg-ff-board-row:hover { background:rgba(0,0,0,.05); }
.gg-ff-board-row.active { background:rgba(0,122,255,.12); }
.gg-ff-board-thumb {
  width:36px; height:28px; border-radius:5px; flex:0 0 auto;
  background:
    linear-gradient(135deg,#ffd60a 0 33%,#ff7ab2 33% 66%,#64d2ff 66%);
  box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.1);
}
.gg-ff-board-row .nm {
  font-size:12px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}
.gg-ff-board-row .meta { font-size:10px; color:rgba(60,60,67,.5); }

.gg-ff-stage {
  flex:1; min-width:0; min-height:0; position:relative; overflow:hidden; cursor:default;
  background:#fff;
  background-image:radial-gradient(rgba(0,0,0,.07) 0.8px, transparent 0.8px);
  background-size:28px 28px;
  touch-action:none;
}
.gg-ff-world {
  position:absolute; left:50%; top:50%; transform-origin:0 0; will-change:transform;
}
.gg-ff-obj {
  position:absolute; box-sizing:border-box; user-select:none;
  transform-origin:center center;
}
.gg-ff-obj.selected { outline:1.5px solid #007aff; outline-offset:2px; }
.gg-ff-obj.grouped-hint { box-shadow: inset 0 0 0 1px rgba(255,159,10,.55); }

.gg-ff-sticky {
  border-radius:2px; padding:12px 11px; box-shadow:0 6px 18px rgba(0,0,0,.12), 0 1px 2px rgba(0,0,0,.06);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif;
  font-size:13px; line-height:1.35; color:#1c1c1e; white-space:pre-wrap; overflow:hidden;
  resize:none; border:0; width:100%; height:100%; text-align:center;
}
.gg-ff-shape {
  width:100%; height:100%; display:grid; place-items:center; text-align:center;
  border:1.5px solid currentColor; padding:6px; color:inherit; font-weight:600; font-size:12px;
  background:var(--ff-fill, transparent); overflow:hidden;
}
.gg-ff-shape.rect { border-radius:6px; }
.gg-ff-shape.ellipse { border-radius:50%; }
.gg-ff-shape.arrow { border:0; background:transparent; position:relative; }
.gg-ff-shape.arrow::before {
  content:""; position:absolute; left:8%; right:18%; top:50%; height:2px;
  background:currentColor; transform:translateY(-50%); border-radius:2px;
}
.gg-ff-shape.arrow::after {
  content:""; position:absolute; right:10%; top:50%;
  border:8px solid transparent; border-left-color:currentColor;
  transform:translateY(-50%);
}
.gg-ff-text {
  width:100%; height:100%; border:0; background:transparent; outline:none;
  color:inherit; font-size:15px; font-weight:650; letter-spacing:-.02em;
  resize:none; padding:3px;
}
.gg-ff-text.ink {
  font-family:"Segoe Print","Bradley Hand","Apple Chancery",cursive;
  font-size:22px; font-weight:500; letter-spacing:0; line-height:1.15;
}
.gg-ff-media {
  width:100%; height:100%; border-radius:4px; border:0.5px solid rgba(0,0,0,.1);
  background:#fff; display:flex; flex-direction:column; overflow:hidden;
  box-shadow:0 3px 12px rgba(0,0,0,.1);
}
.gg-ff-media img { width:100%; flex:1; object-fit:cover; background:#f2f2f7; }
.gg-ff-media .cap {
  padding:4px 7px; font-size:11px; color:rgba(60,60,67,.6);
  border-top:0.5px solid rgba(0,0,0,.08); background:#fafafa;
}
.gg-ff-placeholder {
  flex:1; display:grid; place-items:center; gap:2px; text-align:center; padding:8px;
  color:rgba(60,60,67,.55); font-size:11px;
}
.gg-ff-placeholder.sky { background:linear-gradient(160deg,#7ec8f5,#b8e0ff); }
.gg-ff-placeholder.warm { background:linear-gradient(160deg,#ffb347,#ff7e5f); }
.gg-ff-placeholder.cool { background:linear-gradient(160deg,#667eea,#764ba2); }
.gg-ff-placeholder.green { background:linear-gradient(160deg,#56ab2f,#a8e063); }
.gg-ff-placeholder.pdf {
  background:linear-gradient(180deg,#fff 0 70%,#f2f2f7 70%);
  color:#1d1d1f; font-weight:650; align-content:end; padding-bottom:14px;
}
.gg-ff-placeholder .big { font-size:12px; font-weight:700; letter-spacing:.04em; }

.gg-ff-svg-layer {
  position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none;
}
.gg-ff-svg-layer .hit { pointer-events:stroke; cursor:pointer; }
.gg-ff-conn.selected path, .gg-ff-conn.selected line { stroke:#007aff !important; }
.gg-ff-stroke path { fill:none; stroke-linecap:round; stroke-linejoin:round; }
.gg-ff-stroke.selected path { stroke:#007aff !important; }

.gg-ff-guides { position:absolute; inset:0; pointer-events:none; z-index:50; }
.gg-ff-guide-v, .gg-ff-guide-h { position:absolute; background:#007aff; opacity:0; }
.gg-ff-guide-v { width:1px; top:0; bottom:0; }
.gg-ff-guide-h { height:1px; left:0; right:0; }
.gg-ff-guide-v.show, .gg-ff-guide-h.show { opacity:1; }

.gg-ff-zoom {
  position:absolute; left:12px; bottom:12px; z-index:20;
  display:flex; gap:2px; align-items:center; padding:3px 4px; border-radius:8px;
  background:rgba(255,255,255,.92); border:0.5px solid rgba(0,0,0,.1);
  backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px);
  font-size:12px; font-weight:550; color:rgba(28,28,30,.78);
  box-shadow:0 2px 12px rgba(0,0,0,.08);
}
.gg-ff-zoom button {
  width:24px; height:24px; border-radius:6px; display:grid; place-items:center;
  color:inherit; font-size:14px;
}
.gg-ff-zoom button:hover { background:rgba(0,0,0,.06); }
.gg-ff-zoom .pct {
  min-width:44px; height:24px; padding:0 4px; border-radius:6px;
  display:inline-flex; align-items:center; justify-content:center; gap:3px;
  font-variant-numeric:tabular-nums; font-size:11px;
}
.gg-ff-zoom .pct:hover { background:rgba(0,0,0,.06); }

.gg-ff-menu {
  position:absolute; top:calc(100% + 6px); z-index:40;
  min-width:168px; padding:6px; border-radius:12px;
  background:rgba(246,246,248,.92);
  border:0.5px solid rgba(0,0,0,.1);
  box-shadow:0 12px 40px rgba(0,0,0,.18), 0 1px 3px rgba(0,0,0,.08);
  backdrop-filter:blur(28px) saturate(180%);
  -webkit-backdrop-filter:blur(28px) saturate(180%);
  display:none;
}
.gg-ff-menu.open { display:block; }
.gg-ff-menu.shapes { left:50%; transform:translateX(-50%); }
.gg-ff-menu.media { left:50%; transform:translateX(-50%); }
.gg-ff-menu.collab {
  right:0; width:280px; min-width:280px; padding:0; overflow:hidden;
}
.gg-ff-menu-item {
  width:100%; display:flex; align-items:center; gap:10px;
  padding:8px 10px; border-radius:8px; text-align:left; color:#1d1d1f; font-size:12px;
}
.gg-ff-menu-item:hover { background:rgba(0,0,0,.06); }
.gg-ff-menu-item .ico { width:20px; color:rgba(28,28,30,.7); display:grid; place-items:center; }

.gg-ff-collab-head {
  display:flex; gap:10px; align-items:center; padding:14px 14px 10px;
}
.gg-ff-collab-avatar {
  width:40px; height:40px; border-radius:50%; flex:0 0 auto;
  background:linear-gradient(145deg,#64d2ff,#bf5af2 55%,#ff9f0a);
  box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.12);
}
.gg-ff-collab-head .ttl { font-size:13px; font-weight:650; }
.gg-ff-collab-head .sub { font-size:11px; color:rgba(60,60,67,.55); margin-top:1px; }
.gg-ff-collab-actions {
  display:flex; justify-content:center; gap:18px; padding:4px 14px 12px;
  border-bottom:0.5px solid rgba(0,0,0,.08);
}
.gg-ff-collab-actions button {
  display:flex; flex-direction:column; align-items:center; gap:4px;
  font-size:10px; color:rgba(60,60,67,.65);
}
.gg-ff-collab-actions .circ {
  width:36px; height:36px; border-radius:50%; display:grid; place-items:center;
  background:rgba(0,0,0,.06); color:#007aff;
}
.gg-ff-collab-actions button:hover .circ { background:rgba(0,122,255,.12); }
.gg-ff-collab-sec {
  padding:10px 8px 6px; font-size:11px; font-weight:650; color:rgba(60,60,67,.48);
}
.gg-ff-part {
  display:flex; align-items:center; gap:10px; padding:6px 10px; border-radius:8px;
}
.gg-ff-part:hover { background:rgba(0,0,0,.04); }
.gg-ff-part .av {
  width:28px; height:28px; border-radius:50%; display:grid; place-items:center;
  color:#fff; font-size:10px; font-weight:700; flex:0 0 auto; position:relative;
}
.gg-ff-part .av::after {
  content:""; position:absolute; right:-1px; bottom:-1px;
  width:9px; height:9px; border-radius:50%; background:#30d158;
  box-shadow:0 0 0 1.5px #f6f6f8;
}
.gg-ff-part .nm { font-size:12px; font-weight:550; }
.gg-ff-collab-foot {
  margin-top:4px; padding:4px 6px 8px; border-top:0.5px solid rgba(0,0,0,.08);
}
.gg-ff-collab-foot .gg-ff-menu-item { justify-content:space-between; }
.gg-ff-collab-foot .chk {
  width:18px; height:18px; border-radius:50%; display:grid; place-items:center;
  color:#007aff;
}
.gg-ff-collab-foot .chk.off { color:transparent; background:rgba(0,0,0,.08); }

.gg-ff-cursors {
  position:absolute; inset:0; pointer-events:none; z-index:30; overflow:hidden;
}
.gg-ff-cursor {
  position:absolute; transform:translate(-2px,-2px); transition:left .35s linear, top .35s linear;
}
.gg-ff-cursor .ptr {
  width:0; height:0;
  border-left:5px solid transparent; border-right:5px solid transparent;
  border-bottom:10px solid var(--c, #007aff);
  transform:rotate(-30deg); filter:drop-shadow(0 1px 1px rgba(0,0,0,.25));
}
.gg-ff-cursor .tag {
  margin-left:8px; margin-top:-2px; padding:1px 6px; border-radius:6px;
  background:var(--c, #007aff); color:#fff; font-size:10px; font-weight:650;
  white-space:nowrap; box-shadow:0 1px 4px rgba(0,0,0,.2);
}

@media (max-width:720px) {
  .gg-ff-title { max-width:100px; }
  .gg-ff-sidebar { width:180px; flex-basis:180px; }
  .gg-ff-chrome { padding-left:72px; }
}
`
  );
}

function placeholderSvg(kind) {
  const grads = {
    sky: ["#7ec8f5", "#b8e0ff"],
    warm: ["#ffb347", "#ff7e5f"],
    cool: ["#667eea", "#764ba2"],
    green: ["#56ab2f", "#a8e063"],
  };
  const [a, b] = grads[kind] || grads.sky;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
    </linearGradient></defs>
    <rect width="240" height="180" fill="url(#g)"/>
    <circle cx="180" cy="48" r="28" fill="white" opacity=".35"/>
    <path d="M0 130 L60 90 L100 115 L150 70 L240 120 V180 H0Z" fill="white" opacity=".28"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function mountFreeform(root, api) {
  installStyles();

  let store = sanitize(loadJSON(STORE_KEY, defaultStore()));
  let tool = "select";
  let selected = new Set();
  let color = "#007aff";
  let drag = null;
  let connectFrom = null;
  let spacePan = false;
  let pointers = new Map();
  let pinch = null;
  let openMenu = null;
  let cursorTimers = [];

  function activeBoard() {
    return store.boards.find((b) => b.id === store.activeId) || store.boards[0];
  }

  function board() {
    return activeBoard();
  }

  root.innerHTML = `
    <div class="gg-ff">
      <div class="gg-ff-chrome" data-chrome data-drag>
        <div class="gg-ff-left">
          <button class="gg-ff-icon" data-sidebar title="Boards" type="button" aria-label="Boards">${ICO.sidebar}</button>
          <button class="gg-ff-icon" data-back title="Boards" type="button" aria-label="Back">${ICO.back}</button>
          <span class="gg-ff-title" data-board-title>Mural Project</span>
        </div>
        <div class="gg-ff-tools" data-tools>
          <button class="gg-ff-icon" data-tool="sticky" title="Sticky Note" type="button" aria-label="Sticky Note">${ICO.sticky}</button>
          <div style="position:relative">
            <button class="gg-ff-icon" data-tool="shapes" data-menu="shapes" title="Shapes" type="button" aria-label="Shapes">${ICO.shapes}</button>
            <div class="gg-ff-menu shapes" data-panel="shapes">
              <button class="gg-ff-menu-item" data-shape="rect" type="button"><span class="ico">${ICO.rect}</span>Rectangle</button>
              <button class="gg-ff-menu-item" data-shape="ellipse" type="button"><span class="ico">${ICO.ellipse}</span>Ellipse</button>
              <button class="gg-ff-menu-item" data-shape="arrow" type="button"><span class="ico">${ICO.arrow}</span>Arrow</button>
              <button class="gg-ff-menu-item" data-shape="connector" type="button"><span class="ico">${ICO.connector}</span>Connector</button>
            </div>
          </div>
          <button class="gg-ff-icon" data-tool="text" title="Text" type="button" aria-label="Text">${ICO.text}</button>
          <div style="position:relative">
            <button class="gg-ff-icon" data-tool="media" data-menu="media" title="Media" type="button" aria-label="Media">${ICO.media}</button>
            <div class="gg-ff-menu media" data-panel="media">
              <button class="gg-ff-menu-item" data-media="image" type="button"><span class="ico">${ICO.media}</span>Photos &amp; Video</button>
              <button class="gg-ff-menu-item" data-media="pdf" type="button"><span class="ico">${ICO.compose}</span>PDF Card</button>
            </div>
          </div>
          <button class="gg-ff-icon" data-tool="draw" title="Drawing" type="button" aria-label="Drawing">${ICO.draw}</button>
        </div>
        <div class="gg-ff-right">
          <button class="gg-ff-icon" data-menu="collab" title="Collaborate" type="button" aria-label="Collaborate">${ICO.person}</button>
          <button class="gg-ff-icon" data-share title="Share" type="button" aria-label="Share">${ICO.share}</button>
          <button class="gg-ff-icon" data-new-board title="New Board" type="button" aria-label="New Board">${ICO.compose}</button>
          <div class="gg-ff-menu collab" data-panel="collab"></div>
        </div>
      </div>
      <div class="gg-ff-body">
        <aside class="gg-ff-sidebar" data-sidebar-panel>
          <div class="gg-ff-side-label">Boards</div>
          <div data-board-list></div>
        </aside>
        <div class="gg-ff-stage" data-stage tabindex="0">
          <div class="gg-ff-world" data-world></div>
          <div class="gg-ff-guides">
            <div class="gg-ff-guide-v" data-guide-v></div>
            <div class="gg-ff-guide-h" data-guide-h></div>
          </div>
          <div class="gg-ff-cursors" data-cursors></div>
          <div class="gg-ff-zoom">
            <button type="button" data-zoom-out aria-label="Zoom out">−</button>
            <button class="pct" type="button" data-zoom-menu aria-label="Zoom level">
              <span data-zoom-label>100%</span>${ICO.chevron}
            </button>
            <button type="button" data-zoom-in aria-label="Zoom in">+</button>
          </div>
          <input type="file" accept="image/*" data-file hidden />
        </div>
      </div>
    </div>
  `;

  const stage = root.querySelector("[data-stage]");
  const world = root.querySelector("[data-world]");
  const guideV = root.querySelector("[data-guide-v]");
  const guideH = root.querySelector("[data-guide-h]");
  const fileInput = root.querySelector("[data-file]");
  const zoomLabel = root.querySelector("[data-zoom-label]");
  const cursorsEl = root.querySelector("[data-cursors]");
  const titleEl = root.querySelector("[data-board-title]");
  const boardList = root.querySelector("[data-board-list]");
  const sidebarPanel = root.querySelector("[data-sidebar-panel]");
  const collabPanel = root.querySelector('[data-panel="collab"]');

  function persist() {
    saveJSON(STORE_KEY, store);
    api?.setTitle?.(board().title || "Freeform");
  }

  function snapshot() {
    return JSON.stringify(board());
  }

  function restore(json) {
    const parsed = JSON.parse(json);
    const idx = store.boards.findIndex((b) => b.id === store.activeId);
    if (idx >= 0) {
      store.boards[idx] = {
        ...parsed,
        id: store.activeId,
        title: parsed.title || store.boards[idx].title,
        camera: {
          x: Number(parsed.camera?.x) || 0,
          y: Number(parsed.camera?.y) || 0,
          zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(parsed.camera?.zoom) || 1)),
        },
        objects: (parsed.objects || []).map((o) => ({ ...o, id: o.id || uid("obj") })),
      };
    }
    selected.clear();
    persist();
    render();
  }

  function withUndo(fn) {
    const before = snapshot();
    fn();
    const after = snapshot();
    if (before === after) return;
    pushUndo(UNDO_SCOPE, {
      undo: () => restore(before),
      redo: () => restore(after),
    });
    persist();
    render();
  }

  function nonConnectors() {
    return board().objects.filter((o) => o.type !== "connector" && o.type !== "stroke");
  }

  function byId(id) {
    return board().objects.find((o) => o.id === id);
  }

  function centerOf(obj) {
    return { x: obj.x + obj.w / 2, y: obj.y + obj.h / 2 };
  }

  function screenToWorld(clientX, clientY) {
    const rect = stage.getBoundingClientRect();
    const sx = clientX - rect.left - rect.width / 2;
    const sy = clientY - rect.top - rect.height / 2;
    const cam = board().camera;
    return {
      x: sx / cam.zoom - cam.x,
      y: sy / cam.zoom - cam.y,
    };
  }

  function setZoom(next, pivotClient) {
    const cam = board().camera;
    const z0 = cam.zoom;
    const z1 = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    if (z1 === z0) return;
    if (pivotClient) {
      const before = screenToWorld(pivotClient.x, pivotClient.y);
      cam.zoom = z1;
      const after = screenToWorld(pivotClient.x, pivotClient.y);
      cam.x += after.x - before.x;
      cam.y += after.y - before.y;
    } else {
      cam.zoom = z1;
    }
    persist();
    applyCamera();
  }

  function applyCamera() {
    const cam = board().camera;
    world.style.transform = `translate(${cam.x * cam.zoom}px, ${cam.y * cam.zoom}px) scale(${cam.zoom})`;
    zoomLabel.textContent = `${Math.round(cam.zoom * 100)}%`;
    const size = 28 * cam.zoom;
    stage.style.backgroundSize = `${size}px ${size}px`;
    const ox = ((cam.x * cam.zoom) % size + size) % size;
    const oy = ((cam.y * cam.zoom) % size + size) % size;
    stage.style.backgroundPosition = `calc(50% + ${ox}px) calc(50% + ${oy}px)`;
  }

  function boundsWorld() {
    const objs = board().objects.filter((o) => o.type !== "connector" && o.type !== "stroke");
    const strokes = board().objects.filter((o) => o.type === "stroke");
    if (!objs.length && !strokes.length) return { minX: -400, minY: -300, maxX: 400, maxY: 300 };
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    objs.forEach((o) => {
      minX = Math.min(minX, o.x);
      minY = Math.min(minY, o.y);
      maxX = Math.max(maxX, o.x + o.w);
      maxY = Math.max(maxY, o.y + o.h);
    });
    strokes.forEach((s) => {
      (s.points || []).forEach(([x, y]) => {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      });
    });
    const pad = 200;
    return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
  }

  function alignmentSnap(movingIds, x, y, w, h) {
    const threshold = 8 / board().camera.zoom;
    const others = nonConnectors().filter((o) => !movingIds.has(o.id));
    const mx = x + w / 2;
    const my = y + h / 2;
    let snapX = null;
    let snapY = null;
    let bestX = threshold;
    let bestY = threshold;
    others.forEach((o) => {
      const cx = o.x + o.w / 2;
      const cy = o.y + o.h / 2;
      const candidatesX = [
        [o.x, x],
        [o.x + o.w, x + w],
        [cx, mx],
        [o.x, x + w],
        [o.x + o.w, x],
      ];
      const candidatesY = [
        [o.y, y],
        [o.y + o.h, y + h],
        [cy, my],
        [o.y, y + h],
        [o.y + o.h, y],
      ];
      candidatesX.forEach(([guide, val]) => {
        const d = Math.abs(guide - val);
        if (d < bestX) {
          bestX = d;
          snapX = guide - (val - x);
        }
      });
      candidatesY.forEach(([guide, val]) => {
        const d = Math.abs(guide - val);
        if (d < bestY) {
          bestY = d;
          snapY = guide - (val - y);
        }
      });
    });
    return { x: snapX, y: snapY };
  }

  function showGuides(gx, gy) {
    const rect = stage.getBoundingClientRect();
    const cam = board().camera;
    if (gx != null) {
      const sx = rect.width / 2 + (gx + cam.x) * cam.zoom;
      guideV.style.left = `${sx}px`;
      guideV.classList.add("show");
    } else guideV.classList.remove("show");
    if (gy != null) {
      const sy = rect.height / 2 + (gy + cam.y) * cam.zoom;
      guideH.style.top = `${sy}px`;
      guideH.classList.add("show");
    } else guideH.classList.remove("show");
  }

  function hideGuides() {
    guideV.classList.remove("show");
    guideH.classList.remove("show");
  }

  function closeMenus() {
    openMenu = null;
    root.querySelectorAll(".gg-ff-menu").forEach((el) => el.classList.remove("open"));
  }

  function toggleMenu(name) {
    if (openMenu === name) {
      closeMenus();
      return;
    }
    closeMenus();
    openMenu = name;
    root.querySelector(`[data-panel="${name}"]`)?.classList.add("open");
    if (name === "collab") renderCollab();
  }

  function createAt(type, wx, wy, extra = {}) {
    const base = { id: uid("obj"), x: wx - 70, y: wy - 50, w: 140, h: 100, color, groupId: null, text: "", ...extra };
    if (type === "sticky") {
      return {
        ...base,
        type: "sticky",
        w: 150,
        h: 140,
        color: STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)],
        text: "Sticky note",
      };
    }
    if (type === "rect" || type === "ellipse" || type === "arrow") {
      return {
        ...base,
        type: "shape",
        shape: type,
        fill: type === "arrow" ? "transparent" : `${color}22`,
        text: type === "arrow" ? "" : type[0].toUpperCase() + type.slice(1),
        w: type === "arrow" ? 160 : 140,
        h: type === "arrow" ? 48 : 100,
      };
    }
    if (type === "text") {
      return { ...base, type: "text", w: 200, h: 44, text: "Double-click to edit", color: "#1c1c1e" };
    }
    if (type === "pdf") {
      return { ...base, type: "pdf", w: 160, h: 200, text: "Document.pdf", color: "#ff453a" };
    }
    if (type === "video") {
      return { ...base, type: "video", w: 240, h: 150, text: "Clip.mov", color: "#bf5af2" };
    }
    if (type === "image") {
      return {
        ...base,
        type: "image",
        w: 220,
        h: 160,
        src: extra.src || "",
        text: extra.text || "Image",
        placeholder: extra.placeholder || "sky",
      };
    }
    return base;
  }

  function renderConnectors() {
    const connectors = board().objects.filter((o) => o.type === "connector");
    const lines = connectors
      .map((c) => {
        const a = byId(c.fromId);
        const b = byId(c.toId);
        if (!a || !b || a.type === "connector" || b.type === "connector") return "";
        const p1 = centerOf(a);
        const p2 = centerOf(b);
        const sel = selected.has(c.id) ? "selected" : "";
        return `
          <g class="gg-ff-conn ${sel}" data-id="${esc(c.id)}">
            <line class="hit" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="transparent" stroke-width="14" />
            <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${esc(c.color || "rgba(60,60,67,.45)")}" stroke-width="2.2" stroke-linecap="round" marker-end="url(#gg-ff-arrow)" />
          </g>`;
      })
      .join("");
    const strokes = board()
      .objects.filter((o) => o.type === "stroke")
      .map((s) => {
        const pts = s.points || [];
        if (pts.length < 2) return "";
        const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
        const sel = selected.has(s.id) ? "selected" : "";
        return `<g class="gg-ff-stroke ${sel}" data-id="${esc(s.id)}">
          <path class="hit" d="${d}" stroke="transparent" stroke-width="14"/>
          <path d="${d}" stroke="${esc(s.color || "#1c1c1e")}" stroke-width="${s.width || 2.5}"/>
        </g>`;
      })
      .join("");
    const b = boundsWorld();
    return `
      <svg class="gg-ff-svg-layer" data-svg style="left:${b.minX}px;top:${b.minY}px;width:${b.maxX - b.minX}px;height:${b.maxY - b.minY}px">
        <defs>
          <marker id="gg-ff-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="rgba(60,60,67,.7)" />
          </marker>
        </defs>
        <g transform="translate(${-b.minX}, ${-b.minY})">${lines}${strokes}</g>
      </svg>`;
  }

  function objectHTML(obj) {
    const sel = selected.has(obj.id) ? "selected" : "";
    const grouped = obj.groupId ? "grouped-hint" : "";
    const style = `left:${obj.x}px;top:${obj.y}px;width:${obj.w}px;height:${obj.h}px;color:${esc(obj.color || "#1c1c1e")}`;
    if (obj.type === "sticky") {
      return `<div class="gg-ff-obj ${sel} ${grouped}" data-id="${esc(obj.id)}" style="${style}">
        <textarea class="gg-ff-sticky" data-text style="background:${esc(obj.color)}">${esc(obj.text || "")}</textarea>
      </div>`;
    }
    if (obj.type === "shape") {
      return `<div class="gg-ff-obj ${sel} ${grouped}" data-id="${esc(obj.id)}" style="${style}">
        <div class="gg-ff-shape ${esc(obj.shape || "rect")}" style="--ff-fill:${esc(obj.fill || "transparent")}" data-label contenteditable="true">${esc(obj.text || "")}</div>
      </div>`;
    }
    if (obj.type === "text") {
      return `<div class="gg-ff-obj ${sel} ${grouped}" data-id="${esc(obj.id)}" style="${style}">
        <textarea class="gg-ff-text ${obj.ink ? "ink" : ""}" data-text>${esc(obj.text || "")}</textarea>
      </div>`;
    }
    if (obj.type === "image") {
      const src = obj.src || placeholderSvg(obj.placeholder || "sky");
      return `<div class="gg-ff-obj ${sel} ${grouped}" data-id="${esc(obj.id)}" style="${style}">
        <div class="gg-ff-media">
          <img src="${esc(src)}" alt="">
        </div>
      </div>`;
    }
    if (obj.type === "pdf") {
      return `<div class="gg-ff-obj ${sel} ${grouped}" data-id="${esc(obj.id)}" style="${style}">
        <div class="gg-ff-media">
          <div class="gg-ff-placeholder pdf"><div class="big">${esc(obj.text || "PDF")}</div></div>
        </div>
      </div>`;
    }
    if (obj.type === "video") {
      return `<div class="gg-ff-obj ${sel} ${grouped}" data-id="${esc(obj.id)}" style="${style}">
        <div class="gg-ff-media">
          <div class="gg-ff-placeholder ${esc(obj.placeholder || "cool")}"><div class="big">▶ ${esc(obj.text || "Video")}</div></div>
        </div>
      </div>`;
    }
    return "";
  }

  function renderCollab() {
    const b = board();
    const names = PARTICIPANTS.map((p) => p.short);
    const withLine = `With ${names[0]}, ${names[1]} & 3 others`;
    collabPanel.innerHTML = `
      <div class="gg-ff-collab-head">
        <div class="gg-ff-collab-avatar" aria-hidden="true"></div>
        <div>
          <div class="ttl">${esc(b.title)}</div>
          <div class="sub">${esc(withLine)}</div>
        </div>
      </div>
      <div class="gg-ff-collab-actions">
        <button type="button" data-collab-act="message"><span class="circ">${ICO.message}</span>Message</button>
        <button type="button" data-collab-act="audio"><span class="circ">${ICO.audio}</span>Audio</button>
        <button type="button" data-collab-act="video"><span class="circ">${ICO.video}</span>Video</button>
      </div>
      <div class="gg-ff-collab-sec">Current Participants</div>
      ${PARTICIPANTS.map(
        (p) => `<div class="gg-ff-part">
          <div class="av" style="background:${esc(p.tint)}">${esc(p.initials)}</div>
          <div class="nm">${esc(p.name)}</div>
        </div>`
      ).join("")}
      <div class="gg-ff-collab-foot">
        <button class="gg-ff-menu-item" data-toggle-cursors type="button">
          <span>Participant Cursors</span>
          <span class="chk ${store.participantCursors ? "" : "off"}">${ICO.check}</span>
        </button>
        <button class="gg-ff-menu-item" data-manage-share type="button">
          <span>Manage Shared Board</span>
        </button>
      </div>
    `;
  }

  function renderBoardList() {
    boardList.innerHTML = store.boards
      .map(
        (b) => `<button class="gg-ff-board-row ${b.id === store.activeId ? "active" : ""}" data-open-board="${esc(b.id)}" type="button">
          <div class="gg-ff-board-thumb"></div>
          <div>
            <div class="nm">${esc(b.title)}</div>
            <div class="meta">${b.objects.filter((o) => o.type !== "connector" && o.type !== "stroke").length} items</div>
          </div>
        </button>`
      )
      .join("");
  }

  function renderCursors() {
    cursorsEl.innerHTML = "";
    if (!store.participantCursors) return;
    const rect = stage.getBoundingClientRect();
    PARTICIPANTS.forEach((p, i) => {
      const el = document.createElement("div");
      el.className = "gg-ff-cursor";
      el.style.setProperty("--c", p.tint);
      el.innerHTML = `<div class="ptr"></div><div class="tag">${esc(p.short)}</div>`;
      const x = rect.width * (0.35 + i * 0.18);
      const y = rect.height * (0.3 + (i % 2) * 0.22);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      cursorsEl.appendChild(el);
    });
  }

  function render() {
    const b = board();
    titleEl.textContent = b.title || "Untitled Board";
    api?.setTitle?.(b.title || "Freeform");
    sidebarPanel.classList.toggle("open", store.sidebarOpen);
    root.querySelector("[data-sidebar]")?.classList.toggle("active", store.sidebarOpen);
    root.querySelectorAll("[data-tool]").forEach((btn) => {
      const t = btn.dataset.tool;
      const on =
        tool === t ||
        (t === "shapes" && ["rect", "ellipse", "arrow", "connector"].includes(tool)) ||
        (t === "media" && ["image", "pdf", "video"].includes(tool));
      btn.classList.toggle("active", on);
    });
    root.querySelector('[data-menu="collab"]')?.classList.toggle("active", openMenu === "collab");
    renderBoardList();
    const objs = b.objects.filter((o) => o.type !== "connector" && o.type !== "stroke").map(objectHTML).join("");
    world.innerHTML = renderConnectors() + objs;
    applyCamera();
    renderCursors();
    if (openMenu === "collab") renderCollab();
  }

  function selectOnly(id, additive) {
    if (!additive) selected.clear();
    if (id) {
      if (selected.has(id) && additive) selected.delete(id);
      else selected.add(id);
    }
    render();
  }

  function selectedMovable() {
    const ids = [...selected];
    const objs = ids.map(byId).filter((o) => o && o.type !== "connector" && o.type !== "stroke");
    const groupIds = new Set(objs.map((o) => o.groupId).filter(Boolean));
    if (groupIds.size) {
      return nonConnectors().filter((o) => selected.has(o.id) || (o.groupId && groupIds.has(o.groupId)));
    }
    return objs;
  }

  function placeToolObject(type, worldPt) {
    withUndo(() => {
      const obj = createAt(type, worldPt.x, worldPt.y);
      board().objects.push(obj);
      selected = new Set([obj.id]);
      tool = "select";
    });
  }

  root.querySelector("[data-sidebar]").addEventListener("click", () => {
    store.sidebarOpen = !store.sidebarOpen;
    persist();
    render();
  });

  root.querySelector("[data-back]").addEventListener("click", () => {
    store.sidebarOpen = true;
    persist();
    render();
  });

  root.querySelector("[data-share]").addEventListener("click", () => {
    showDesktopToast(`Shared “${board().title}”`);
  });

  root.querySelector("[data-new-board]").addEventListener("click", () => {
    const fresh = defaultBoard();
    fresh.title = "Untitled Board";
    fresh.objects = [];
    fresh.camera = { x: 0, y: 0, zoom: 1 };
    store.boards.push(fresh);
    store.activeId = fresh.id;
    selected.clear();
    persist();
    render();
    showDesktopToast("New board");
  });

  root.querySelector("[data-tools]").addEventListener("click", (event) => {
    const shapeItem = event.target.closest("[data-shape]");
    if (shapeItem) {
      tool = shapeItem.dataset.shape;
      closeMenus();
      if (tool === "connector") showDesktopToast("Select two objects to connect");
      else showDesktopToast("Click the board to place");
      render();
      return;
    }
    const mediaItem = event.target.closest("[data-media]");
    if (mediaItem) {
      closeMenus();
      if (mediaItem.dataset.media === "image") {
        tool = "image";
        fileInput.click();
      } else {
        tool = mediaItem.dataset.media;
        showDesktopToast("Click the board to place");
      }
      render();
      return;
    }
    const menuBtn = event.target.closest("[data-menu]");
    if (menuBtn) {
      toggleMenu(menuBtn.dataset.menu);
      return;
    }
    const btn = event.target.closest("[data-tool]");
    if (!btn) return;
    const t = btn.dataset.tool;
    if (t === "shapes" || t === "media") {
      toggleMenu(t);
      return;
    }
    tool = t;
    connectFrom = null;
    closeMenus();
    render();
  });

  root.querySelector(".gg-ff-right").addEventListener("click", (event) => {
    if (event.target.closest("[data-toggle-cursors]")) {
      store.participantCursors = !store.participantCursors;
      persist();
      renderCollab();
      renderCursors();
      return;
    }
    if (event.target.closest("[data-manage-share]")) {
      showDesktopToast("Manage Shared Board");
      return;
    }
    if (event.target.closest("[data-collab-act]")) {
      const act = event.target.closest("[data-collab-act]").dataset.collabAct;
      showDesktopToast(act === "message" ? "Messages" : act === "audio" ? "Audio call" : "Video call");
      return;
    }
    const menuBtn = event.target.closest("[data-menu]");
    if (menuBtn) {
      toggleMenu(menuBtn.dataset.menu);
    }
  });

  boardList.addEventListener("click", (event) => {
    const row = event.target.closest("[data-open-board]");
    if (!row) return;
    store.activeId = row.dataset.openBoard;
    selected.clear();
    closeMenus();
    persist();
    render();
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (!file) {
      tool = "select";
      render();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      withUndo(() => {
        const cam = board().camera;
        const obj = createAt("image", -cam.x, -cam.y, { src: reader.result, text: file.name });
        board().objects.push(obj);
        selected = new Set([obj.id]);
        tool = "select";
      });
    };
    reader.readAsDataURL(file);
  });

  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".gg-ff-zoom")) return;
    closeMenus();

    if (event.button === 1 || spacePan) {
      const cam = board().camera;
      drag = { mode: "pan", x: event.clientX, y: event.clientY, cx: cam.x, cy: cam.y };
      stage.setPointerCapture(event.pointerId);
      return;
    }

    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      pinch = {
        dist: Math.hypot(dx, dy),
        zoom: board().camera.zoom,
        mid: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 },
      };
      drag = null;
      return;
    }

    const worldPt = screenToWorld(event.clientX, event.clientY);
    const objEl = event.target.closest("[data-id]");
    const id = objEl?.dataset.id;

    if (tool === "draw") {
      const stroke = {
        id: uid("obj"),
        type: "stroke",
        points: [[worldPt.x, worldPt.y]],
        color: "#1c1c1e",
        width: 2.5,
        groupId: null,
      };
      const before = snapshot();
      board().objects.push(stroke);
      drag = { mode: "draw", id: stroke.id, before };
      stage.setPointerCapture(event.pointerId);
      render();
      return;
    }

    if (tool === "connector") {
      if (id && byId(id)?.type !== "connector" && byId(id)?.type !== "stroke") {
        if (!connectFrom) {
          connectFrom = id;
          selectOnly(id, false);
          showDesktopToast("Select target object");
        } else if (connectFrom !== id) {
          withUndo(() => {
            board().objects.push({
              id: uid("obj"),
              type: "connector",
              fromId: connectFrom,
              toId: id,
              color: "rgba(60,60,67,.45)",
              groupId: null,
            });
            connectFrom = null;
            tool = "select";
          });
        }
      }
      return;
    }

    if (["sticky", "rect", "ellipse", "arrow", "text", "pdf", "video"].includes(tool)) {
      placeToolObject(tool, worldPt);
      return;
    }

    if (id) {
      const additive = event.shiftKey || event.metaKey;
      if (!selected.has(id) || additive) selectOnly(id, additive);
      else render();
      if (event.target.matches("textarea, [contenteditable], input")) return;
      const movers = selectedMovable();
      if (!movers.length) return;
      const before = snapshot();
      drag = {
        mode: "move",
        x: event.clientX,
        y: event.clientY,
        items: movers.map((o) => ({ id: o.id, x: o.x, y: o.y, w: o.w, h: o.h })),
        before,
      };
      stage.setPointerCapture(event.pointerId);
      return;
    }

    selectOnly(null, false);
    drag = { mode: "empty" };
  });

  stage.addEventListener("pointermove", (event) => {
    if (pointers.has(event.pointerId)) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (pinch && pointers.size >= 2) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      if (pinch.dist > 0) setZoom(pinch.zoom * (dist / pinch.dist), mid);
      return;
    }
    if (!drag) return;
    if (drag.mode === "pan") {
      const cam = board().camera;
      cam.x = drag.cx + (event.clientX - drag.x) / cam.zoom;
      cam.y = drag.cy + (event.clientY - drag.y) / cam.zoom;
      applyCamera();
      return;
    }
    if (drag.mode === "draw") {
      const stroke = byId(drag.id);
      if (!stroke) return;
      const pt = screenToWorld(event.clientX, event.clientY);
      const last = stroke.points[stroke.points.length - 1];
      if (!last || Math.hypot(pt.x - last[0], pt.y - last[1]) > 1.5) {
        stroke.points.push([pt.x, pt.y]);
        render();
      }
      return;
    }
    if (drag.mode === "move") {
      const dx = (event.clientX - drag.x) / board().camera.zoom;
      const dy = (event.clientY - drag.y) / board().camera.zoom;
      const movingIds = new Set(drag.items.map((i) => i.id));
      let guideX = null;
      let guideY = null;
      drag.items.forEach((item, index) => {
        const o = byId(item.id);
        if (!o) return;
        let nx = item.x + dx;
        let ny = item.y + dy;
        if (index === 0) {
          const snap = alignmentSnap(movingIds, nx, ny, item.w, item.h);
          if (snap.x != null) {
            nx = snap.x;
            guideX = snap.x + item.w / 2;
          }
          if (snap.y != null) {
            ny = snap.y;
            guideY = snap.y + item.h / 2;
          }
          drag._snapDx = nx - (item.x + dx);
          drag._snapDy = ny - (item.y + dy);
        } else {
          nx += drag._snapDx || 0;
          ny += drag._snapDy || 0;
        }
        o.x = nx;
        o.y = ny;
      });
      showGuides(guideX, guideY);
      render();
    }
  });

  function endPointer(event) {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = null;
    if (drag?.mode === "move" && drag.before) {
      const after = snapshot();
      if (after !== drag.before) {
        const before = drag.before;
        pushUndo(UNDO_SCOPE, {
          undo: () => restore(before),
          redo: () => restore(after),
        });
        persist();
      }
    } else if (drag?.mode === "draw" && drag.before) {
      const after = snapshot();
      if (after !== drag.before) {
        const before = drag.before;
        pushUndo(UNDO_SCOPE, {
          undo: () => restore(before),
          redo: () => restore(after),
        });
        persist();
      }
      tool = "select";
      render();
    } else if (drag?.mode === "pan") {
      persist();
    }
    drag = null;
    hideGuides();
  }

  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  stage.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.9 : 1.1;
      setZoom(board().camera.zoom * factor, { x: event.clientX, y: event.clientY });
    },
    { passive: false }
  );

  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-zoom-in]")) {
      setZoom(board().camera.zoom * 1.15);
      return;
    }
    if (event.target.closest("[data-zoom-out]")) {
      setZoom(board().camera.zoom / 1.15);
      return;
    }
    if (event.target.closest("[data-zoom-menu]")) {
      board().camera = { x: 0, y: 0, zoom: 1 };
      persist();
      applyCamera();
      return;
    }
  });

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!root.contains(event.target)) return;
      if (!event.target.closest(".gg-ff-menu") && !event.target.closest("[data-menu]")) {
        if (openMenu) closeMenus();
      }
    },
    true
  );

  world.addEventListener("input", (event) => {
    const host = event.target.closest("[data-id]");
    if (!host) return;
    const o = byId(host.dataset.id);
    if (!o) return;
    if (event.target.matches("[data-text], [data-label], [contenteditable]")) {
      o.text = event.target.value ?? event.target.textContent ?? "";
      persist();
    }
  });

  root.addEventListener("keydown", (event) => {
    if (event.code === "Space" && !event.repeat && !event.target.matches("textarea, input, [contenteditable]")) {
      spacePan = true;
      stage.style.cursor = "grab";
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (event.shiftKey) redo(UNDO_SCOPE);
      else undo(UNDO_SCOPE);
      render();
    }
    if ((event.key === "Delete" || event.key === "Backspace") && !event.target.matches("textarea, input, [contenteditable]")) {
      if (!selected.size) return;
      event.preventDefault();
      withUndo(() => {
        const kill = new Set(selected);
        board().objects = board().objects.filter((o) => {
          if (kill.has(o.id)) return false;
          if (o.type === "connector" && (kill.has(o.fromId) || kill.has(o.toId))) return false;
          return true;
        });
        selected.clear();
      });
    }
  });

  root.addEventListener("keyup", (event) => {
    if (event.code === "Space") {
      spacePan = false;
      stage.style.cursor = "";
    }
  });

  // Gentle cursor wander for collab feel
  cursorTimers.push(
    setInterval(() => {
      if (!store.participantCursors || !root.isConnected) return;
      const nodes = cursorsEl.querySelectorAll(".gg-ff-cursor");
      const rect = stage.getBoundingClientRect();
      nodes.forEach((el, i) => {
        const x = rect.width * (0.28 + i * 0.2) + (Math.random() * 40 - 20);
        const y = rect.height * (0.28 + (i % 2) * 0.25) + (Math.random() * 36 - 18);
        el.style.left = `${Math.max(20, Math.min(rect.width - 40, x))}px`;
        el.style.top = `${Math.max(20, Math.min(rect.height - 40, y))}px`;
      });
    }, 2200)
  );

  const obs = new MutationObserver(() => {
    if (!root.isConnected) {
      cursorTimers.forEach(clearInterval);
      obs.disconnect();
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });

  render();
}
