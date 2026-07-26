import { esc, loadJSON, saveJSON, uid, ensureStyle, showDesktopToast } from "./shared.js";

const STORE_KEY = "gg-mail-mailbox";
const CACHE_KEY = "gg-mail-offline-cache";
const SIG_KEY = "gg-mail-signature";

const MAILBOXES = [
  { id: "inbox", label: "Inbox", glyph: "tray", color: "#007aff", section: "favorites" },
  { id: "sent", label: "Sent", glyph: "plane", color: "#8e8e93", section: "favorites" },
  { id: "drafts", label: "Drafts", glyph: "doc", color: "#8e8e93", section: "icloud" },
  { id: "junk", label: "Junk", glyph: "junk", color: "#8e8e93", section: "icloud" },
  { id: "trash", label: "Trash", glyph: "trash", color: "#8e8e93", section: "icloud" },
  { id: "archive", label: "Archive", glyph: "archive", color: "#8e8e93", section: "icloud" },
  { id: "pets", label: "Pets", glyph: "folder", color: "#8e8e93", section: "icloud" },
  { id: "school", label: "School", glyph: "folder", color: "#8e8e93", section: "icloud" },
  { id: "work", label: "Work", glyph: "folder", color: "#8e8e93", section: "icloud" },
];

const CATEGORIES = [
  { id: "primary", label: "Primary", glyph: "person" },
  { id: "shopping", label: "Shopping", glyph: "cart" },
  { id: "promotions", label: "Promotions", glyph: "bubble" },
  { id: "updates", label: "Updates", glyph: "megaphone" },
];

const ICO = {
  tray: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 10.5h11M3.5 10.5l1-5.5h7l1 5.5M5 5V3.5h6V5"/><path d="M2.5 10.5v2a1 1 0 001 1h9a1 1 0 001-1v-2"/></svg>`,
  plane: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 8.2l11-5.2-4.2 10.5-1.6-4.2L2.5 8.2z"/></svg>`,
  doc: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4.5 2.5h5l3 3v8a1 1 0 01-1 1h-7a1 1 0 01-1-1v-10a1 1 0 011-1z"/><path d="M9.5 2.5v3h3"/></svg>`,
  junk: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="3.5" width="10" height="9" rx="1.5"/><path d="M6 6.5l4 4M10 6.5l-4 4"/></svg>`,
  trash: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3.5 5h9M6 5V3.5h4V5M5 5l.5 8h5L11 5"/></svg>`,
  archive: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="2.5" width="11" height="3.5" rx="1"/><path d="M3.5 6v6.5a1 1 0 001 1h7a1 1 0 001-1V6M6.5 9h3"/></svg>`,
  folder: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 5.5V12a1 1 0 001 1h9a1 1 0 001-1V6.5a1 1 0 00-1-1H8L6.5 4H3.5a1 1 0 00-1 1.5z"/></svg>`,
  person: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="5.5" r="2.2"/><path d="M3.5 13c.8-2.4 2.4-3.5 4.5-3.5s3.7 1.1 4.5 3.5"/></svg>`,
  cart: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 3h1.5l1.2 7h7.3l1.2-5H5"/><circle cx="7" cy="12.5" r="1"/><circle cx="11.5" cy="12.5" r="1"/></svg>`,
  bubble: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4.5a2 2 0 012-2h6a2 2 0 012 2v4a2 2 0 01-2 2H7l-3 2.5V4.5z"/></svg>`,
  megaphone: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3.5 7.5h2l6-3v7l-6-3h-2a1 1 0 01-1-1v-1a1 1 0 011-1z"/><path d="M5.5 9.5v2.2a1 1 0 001 1h.5"/></svg>`,
  filter: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4.5h10M5 8h6M6.5 11.5h3"/></svg>`,
  compose: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M9.5 3.5l3 3L6 13H3v-3l6.5-6.5z"/><path d="M8.5 4.5l3 3"/></svg>`,
  more: `<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><circle cx="4" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12" cy="8" r="1.2"/></svg>`,
  reply: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 4.5L2.5 8 6 11.5"/><path d="M2.5 8h7.5a3.5 3.5 0 010 7H9"/></svg>`,
  replyAll: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 4.5L3.5 8 7 11.5"/><path d="M5 4.5L1.5 8 5 11.5"/><path d="M3.5 8H11a3 3 0 010 6h-.5"/></svg>`,
  forward: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 4.5L13.5 8 10 11.5"/><path d="M13.5 8H6a3.5 3.5 0 000 7h.5"/></svg>`,
  search: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4"/><path d="M10.2 10.2L13 13"/></svg>`,
  flag: `<svg viewBox="0 0 16 16" width="14" height="14" fill="#ff9f0a" stroke="#ff9f0a" stroke-width="1"><path d="M4 13.5V2.5h.5l6 3.2-6 3.3H4z"/></svg>`,
  move: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 5.5V12a1 1 0 001 1h9a1 1 0 001-1V6.5a1 1 0 00-1-1H8L6.5 4H3.5a1 1 0 00-1 1.5z"/></svg>`,
  paperclip: `<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M9.5 5.5l-4.2 4.2a1.8 1.8 0 002.5 2.5l5-5a3 3 0 00-4.2-4.2l-5.2 5.2a4 4 0 005.7 5.7"/></svg>`,
  sidebar: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="M6 3v10"/></svg>`,
  undo: `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4.5 6.5H11a3 3 0 010 6H9"/><path d="M4.5 6.5L7 4M4.5 6.5L7 9"/></svg>`,
  sparkle: `<svg viewBox="0 0 16 16" width="13" height="13" fill="none"><path d="M8 1.5l1.1 3.4L12.5 6 9.1 7.1 8 10.5 6.9 7.1 3.5 6l3.4-1.1L8 1.5z" fill="#5ac8fa"/><path d="M12.5 9.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6.6-1.7z" fill="#ff9f0a"/><path d="M3.2 10l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5.5-1.4z" fill="#bf5af2"/></svg>`,
  chevron: `<svg viewBox="0 0 10 10" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 3.5L5 6l2.5-2.5"/></svg>`,
};

function icon(name) {
  return ICO[name] || "";
}

const STYLE = `
.gg-ml{width:100%;height:100%;min-height:0;display:flex;overflow:hidden;position:relative;color:#1d1d1f;font-size:12px;line-height:1.25;background:#fff;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif}
.gg-ml *{box-sizing:border-box}
.gg-ml button,.gg-ml input,.gg-ml textarea,.gg-ml select{font:inherit;color:inherit}
.gg-ml button{border:0;cursor:pointer;background:transparent}
.gg-ml svg{display:block;flex:0 0 auto}
.gg-ml-side{
  width:178px;flex:0 0 178px;padding:0 8px 10px;overflow:auto;display:flex;flex-direction:column;
  background:rgba(246,248,250,.82);border-right:1px solid rgba(0,0,0,.1);
  backdrop-filter:blur(28px) saturate(180%);-webkit-backdrop-filter:blur(28px) saturate(180%);
}
.gg-ml-side-top{
  height:38px;min-height:38px;display:flex;align-items:center;justify-content:flex-end;
  padding:0 2px;flex:0 0 auto;
}
.gg-ml-side-top .gg-icon-btn{width:26px;height:26px;border-radius:6px;color:#636366;display:grid;place-items:center}
.gg-ml-side-top .gg-icon-btn:hover{background:rgba(0,0,0,.06)}
.gg-ml-slabel{margin:12px 8px 4px;font-size:11px;font-weight:600;color:rgba(60,60,67,.48)}
.gg-ml-slabel:first-of-type{margin-top:2px}
.gg-ml-sitem{
  width:100%;display:flex;align-items:center;gap:7px;padding:4px 8px;border-radius:6px;
  font-size:12px;text-align:left;color:#1d1d1f;min-height:24px;
}
.gg-ml-sitem:hover{background:rgba(0,0,0,.05)}
.gg-ml-sitem.active{background:rgba(0,0,0,.08);font-weight:600}
.gg-ml-sitem.active .lbl{color:#007aff}
.gg-ml-sitem.active .ico{color:#007aff}
.gg-ml-sitem .ico{width:16px;height:16px;display:grid;place-items:center;color:#636366;flex:0 0 auto}
.gg-ml-sitem .n{
  margin-left:auto;min-width:16px;height:16px;padding:0 5px;border-radius:999px;
  font-size:11px;color:rgba(60,60,67,.55);font-variant-numeric:tabular-nums;
  display:inline-grid;place-items:center;background:rgba(0,0,0,.06);
}
.gg-ml-sitem .n:empty{display:none}
.gg-ml-side-foot{margin-top:auto;padding:8px 4px 4px}
.gg-ml-undo{
  display:inline-flex;align-items:center;gap:6px;padding:4px 6px;border-radius:6px;
  color:#007aff;font-size:12px;font-weight:500;
}
.gg-ml-undo:hover{background:rgba(0,122,255,.08)}
.gg-ml-mid{
  width:268px;flex:0 0 268px;display:flex;flex-direction:column;min-width:0;
  border-right:1px solid rgba(0,0,0,.1);background:#fff;
}
.gg-ml-mid-head{
  padding:10px 12px 8px;display:grid;grid-template-columns:1fr auto;gap:2px 8px;
  flex:0 0 auto;background:#fff;align-items:start;
}
.gg-ml-mid-head .ttl{font-size:17px;font-weight:700;letter-spacing:-.02em;line-height:1.15;grid-column:1}
.gg-ml-mid-head .sub{font-size:11px;color:rgba(60,60,67,.48);grid-column:1;margin-top:1px}
.gg-ml-mid-tools{
  grid-column:2;grid-row:1 / span 2;align-self:center;
  display:inline-flex;align-items:center;gap:0;padding:1px;
  background:rgba(0,0,0,.05);border-radius:8px;
}
.gg-ml-mid-tools .gg-icon-btn{
  width:26px;height:24px;border-radius:6px;color:#636366;display:grid;place-items:center;
}
.gg-ml-mid-tools .gg-icon-btn:hover{background:rgba(255,255,255,.85)}
.gg-ml-cats{
  display:flex;align-items:center;gap:6px;padding:0 12px 10px;overflow-x:auto;
  border-bottom:1px solid rgba(0,0,0,.06);flex:0 0 auto;scrollbar-width:none;
}
.gg-ml-cats::-webkit-scrollbar{display:none}
.gg-ml-cat{
  height:26px;padding:0 10px;border-radius:999px;display:inline-flex;align-items:center;gap:5px;
  font-size:11px;font-weight:600;color:rgba(60,60,67,.72);background:rgba(0,0,0,.05);
  white-space:nowrap;flex:0 0 auto;
}
.gg-ml-cat .ico{width:12px;height:12px;display:grid;place-items:center}
.gg-ml-cat.on{background:#007aff;color:#fff}
.gg-ml-cat:not(.on) .txt{display:none}
.gg-ml-list{flex:1;min-height:0;overflow:auto;padding:4px 0}
.gg-ml-row{
  width:calc(100% - 10px);margin:1px 5px;display:grid;
  grid-template-columns:10px minmax(0,1fr) auto;gap:0 6px;align-items:start;
  padding:8px 10px 8px 6px;text-align:left;border-radius:8px;
  background:transparent;border-bottom:0;box-shadow:none;position:relative;
}
.gg-ml-row::after{
  content:"";position:absolute;left:10px;right:10px;bottom:0;height:1px;background:rgba(0,0,0,.06);
}
.gg-ml-row:hover{background:rgba(0,0,0,.03)}
.gg-ml-row:hover::after,.gg-ml-row.active::after{display:none}
.gg-ml-row.active{
  background:#0071e3;box-shadow:none;color:#fff;
}
.gg-ml-row.active .from,.gg-ml-row.active .subj,.gg-ml-row.active .snip,.gg-ml-row.active .when{color:#fff}
.gg-ml-row.active .snip{opacity:.88}
.gg-ml-row.active .when{opacity:.9}
.gg-ml-row.active .clip{color:rgba(255,255,255,.85)}
.gg-ml-row .dot{
  width:8px;height:8px;border-radius:50%;margin-top:5px;background:transparent;flex:0 0 auto;
}
.gg-ml-row.unread .dot{background:#007aff}
.gg-ml-row.active.unread .dot{background:#fff}
.gg-ml-row .from{
  display:block;font-size:12px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.gg-ml-row .subj{
  display:flex;align-items:center;gap:4px;font-size:12px;font-weight:500;color:#1d1d1f;
  overflow:hidden;margin-top:1px;
}
.gg-ml-row .subj .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.gg-ml-row .clip{color:rgba(60,60,67,.4);flex:0 0 auto}
.gg-ml-row .snip{
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
  font-size:11px;color:rgba(60,60,67,.5);margin-top:2px;line-height:1.3;white-space:normal;
}
.gg-ml-row .when{font-size:11px;color:rgba(60,60,67,.45);white-space:nowrap;padding-top:1px}
.gg-ml-row.unread .from,.gg-ml-row.unread .subj{font-weight:700}
.gg-ml-read{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#f5f5f7}
.gg-ml-bar{
  min-height:42px;display:flex;align-items:center;gap:8px;padding:6px 12px;
  border-bottom:1px solid rgba(0,0,0,.08);flex:0 0 auto;background:#ebebed;
}
.gg-ml-bar .spacer{flex:1}
.gg-ml-tool{
  width:30px;height:30px;border-radius:50%;display:grid;place-items:center;
  color:#3a3a3c;background:rgba(255,255,255,.72);box-shadow:0 0 0 0.5px rgba(0,0,0,.08);
}
.gg-ml-tool:hover{background:#fff}
.gg-ml-tool:disabled{opacity:.35}
.gg-ml-group{
  display:inline-flex;align-items:center;height:30px;padding:0 2px;border-radius:999px;
  background:rgba(255,255,255,.72);box-shadow:0 0 0 0.5px rgba(0,0,0,.08);
}
.gg-ml-group .gg-ml-tool{
  width:30px;height:28px;border-radius:999px;background:transparent;box-shadow:none;
}
.gg-ml-group .sep{width:1px;height:16px;background:rgba(0,0,0,.12);flex:0 0 auto}
.gg-ml-group.drop{padding:0 8px 0 10px;gap:4px;color:#3a3a3c;font-size:11px}
.gg-ml-group.drop .gg-ml-tool{width:auto;padding:0}
.gg-ml-msgcount{
  padding:8px 18px 0;font-size:11px;color:rgba(60,60,67,.45);display:flex;
  align-items:center;justify-content:space-between;flex:0 0 auto;
}
.gg-ml-summarize{
  display:inline-flex;align-items:center;gap:5px;color:#ff9f0a;font-size:12px;font-weight:600;
}
.gg-ml-summarize:hover{opacity:.85}
.gg-ml-body{flex:1;min-height:0;overflow:auto;padding:8px 14px 24px;user-select:text;line-height:1.45}
.gg-ml-card{
  background:#fff;border-radius:10px;padding:16px 18px 20px;
  box-shadow:0 0 0 0.5px rgba(0,0,0,.08),0 1px 2px rgba(0,0,0,.04);
}
.gg-ml-hdr{
  display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:2px 10px;
  padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid rgba(0,0,0,.08);align-items:start;
}
.gg-ml-av{
  width:40px;height:40px;border-radius:50%;grid-row:1 / span 3;
  display:grid;place-items:center;font-size:15px;font-weight:700;color:#fff;
  background:linear-gradient(145deg,#64d2ff,#007aff);
}
.gg-ml-hdr .from{font-size:13px;font-weight:700;letter-spacing:-.01em}
.gg-ml-hdr .subj{font-size:12px;color:#1d1d1f;margin-top:1px}
.gg-ml-hdr .to{font-size:11px;color:rgba(60,60,67,.48);margin-top:2px}
.gg-ml-hdr .when{font-size:11px;color:rgba(60,60,67,.45);white-space:nowrap;padding-top:2px}
.gg-ml-content{font-size:12px;line-height:1.5;white-space:pre-wrap;color:#1d1d1f}
.gg-ml-content b,.gg-ml-content strong{font-weight:700}
.gg-ml-content i,.gg-ml-content em{font-style:italic}
.gg-ml-place{
  margin-top:14px;border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,.08);
  background:#fff;max-width:320px;
}
.gg-ml-place-map{
  height:120px;background:
    radial-gradient(circle at 58% 48%, #30d158 0 7px, transparent 8px),
    linear-gradient(135deg,#d7ecd0 0%,#b7d9a8 40%,#9ec4c0 70%,#c9e0b8 100%);
  position:relative;
}
.gg-ml-place-map::after{
  content:"";position:absolute;left:56%;top:42%;width:18px;height:18px;margin:-9px 0 0 -9px;
  border-radius:50% 50% 50% 0;background:#30d158;transform:rotate(-45deg);
  box-shadow:0 1px 3px rgba(0,0,0,.25);
}
.gg-ml-place-map::before{
  content:"";position:absolute;left:56%;top:42%;width:6px;height:6px;margin:-3px 0 0 -3px;
  border-radius:50%;background:#fff;z-index:1;
}
.gg-ml-place-body{padding:10px 12px 12px}
.gg-ml-place-body .name{font-size:12px;font-weight:700}
.gg-ml-place-body .kind{font-size:11px;color:rgba(60,60,67,.55);margin-top:1px}
.gg-ml-place-body .addr{font-size:11px;color:#1d1d1f;margin-top:8px;line-height:1.35}
.gg-ml-place-body .meta{font-size:11px;margin-top:6px;color:#1d1d1f}
.gg-ml-place-body a{color:#007aff;text-decoration:underline}
.gg-ml-place-body .maps{display:inline-block;margin-top:8px;font-size:11px}
.gg-ml-atts{display:flex;flex-wrap:wrap;gap:4px;margin-top:12px}
.gg-ml-atts span{padding:3px 8px;border-radius:5px;font-size:11px;background:rgba(0,0,0,.05);border:1px solid rgba(0,0,0,.08)}
.gg-ml-empty{height:100%;display:grid;place-items:center;color:rgba(60,60,67,.45);font-size:12px;padding:24px;text-align:center}
.gg-ml-compose{
  position:absolute;inset:auto 20px 20px auto;z-index:20;width:min(460px,calc(100% - 40px));
  border-radius:10px;overflow:hidden;
  background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.12),0 14px 44px rgba(0,0,0,.2);
  display:flex;flex-direction:column;
}
.gg-ml-compose.hidden{display:none!important}
.gg-ml-compose-bar{
  height:38px;display:flex;align-items:center;gap:2px;padding:0 8px 0 12px;
  border-bottom:1px solid rgba(0,0,0,.08);
  background:rgba(242,242,246,.95);
  backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
}
.gg-ml-compose-bar .gg-icon-btn{width:28px;height:28px;border-radius:6px;color:#636366;font-size:13px;display:grid;place-items:center}
.gg-ml-compose-bar .gg-icon-btn:hover{background:rgba(0,0,0,.06)}
.gg-ml-compose-bar .spacer{flex:1}
.gg-ml-compose-fields{padding:0 14px;border-bottom:1px solid rgba(0,0,0,.08)}
.gg-ml-compose-row{
  display:flex;align-items:center;gap:8px;min-height:30px;
  border-bottom:1px solid rgba(0,0,0,.06);font-size:12px;
}
.gg-ml-compose-row:last-child{border-bottom:0}
.gg-ml-compose-row .lbl{color:rgba(28,28,30,.45);font-size:11px;flex:0 0 52px}
.gg-ml-compose-row input{flex:1;min-width:0;border:0;outline:none;background:transparent;padding:6px 0;font-size:12px}
.gg-ml-pills{display:flex;flex-wrap:wrap;gap:4px;flex:0 0 auto;padding:4px 0}
.gg-ml-pill{
  display:inline-flex;align-items:center;gap:4px;padding:2px 8px 2px 10px;
  border-radius:999px;background:#007aff;color:#fff;font-size:11px;
}
.gg-ml-pill button{color:#fff;opacity:.85;font-size:10px}
.gg-ml-compose-body{
  min-height:140px;max-height:220px;overflow:auto;padding:12px 14px;
  font-size:12px;line-height:1.45;outline:none;user-select:text;
}
.gg-ml-compose-body:focus{outline:none}
.gg-ml-modal{position:absolute;inset:0;z-index:15;display:none;pointer-events:none}
.gg-ml-modal.open{display:block;pointer-events:none}
.gg-ml-modal.open .gg-ml-compose{pointer-events:auto}
.gg-ml-pri{color:#ff453a;font-weight:700;margin-right:2px}
.gg-ml-flag{color:#ff375f;margin-left:3px;font-size:10px}
.gg-ml-row.active .gg-ml-pri,.gg-ml-row.active .gg-ml-flag{color:#fff}
@media (max-width:720px){
  .gg-ml-side{width:132px;flex-basis:132px}
  .gg-ml-mid{width:200px;flex-basis:200px}
  .gg-ml-compose{inset:auto 8px 8px 8px;width:auto}
}
`;

function daysAgo(days, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function fixedDate(y, m, d, hour, minute) {
  return new Date(y, m - 1, d, hour, minute, 0, 0).toISOString();
}

function seed() {
  return {
    messages: [
      {
        id: "mail-xiaomeng",
        mailbox: "inbox",
        category: "primary",
        from: "Xiaomeng Zhong",
        to: ["danny@icloud.com"],
        subject: "Dinner at the Ricos'",
        bodyHtml: "Dear Danny,<br><br>Thanks again for the delicious evening. It was so much fun making and eating everything together.",
        bodyText: "Dear Danny, Thanks again for the delicious evening. It was so much fun making and eating everything together.",
        timestamp: fixedDate(2025, 3, 24, 19, 12),
        unread: true,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [{ name: "menu.pdf" }],
      },
      {
        id: "mail-jenny",
        mailbox: "inbox",
        category: "primary",
        from: "Jenny Court",
        to: ["danny@icloud.com"],
        subject: "Walkthrough",
        bodyHtml: "Hi Danny and Ashley,<br><br>I've just completed a walkthrough of the house. Everything looks great overall.",
        bodyText: "Hi Danny and Ashley, I've just completed a walkthrough of the house. Everything looks great overall.",
        timestamp: fixedDate(2025, 3, 20, 14, 5),
        unread: false,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
      {
        id: "mail-orkun",
        mailbox: "inbox",
        category: "primary",
        from: "Orkun Kucuksevim",
        to: ["doc.en_us.08@icloud.com"],
        subject: "Day trip idea",
        bodyHtml:
          "Hello Danny,<br><br>Here's more info on that park I was telling you about. Definitely go if you have the chance!",
        bodyText: "Hello Danny, Here's more info on that park I was telling you about. Definitely go if you have the chance!",
        timestamp: fixedDate(2025, 3, 17, 18, 37),
        unread: false,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
        place: {
          name: "Muir Woods National Monument",
          kind: "National Monument",
          address: ["1 Muir Woods Rd", "Mill Valley, CA 94941", "United States"],
          phone: "+1 (415) 561-2850",
          web: "nps.gov/muwo",
          maps: "View on Apple Maps",
        },
      },
      {
        id: "mail-pochun",
        mailbox: "inbox",
        category: "primary",
        from: "Po-Chun Yeh",
        to: ["danny@icloud.com"],
        subject: "Lunch call?",
        bodyHtml: "Hey Danny,<br><br>Think you'll be free for a lunchtime chat next week?",
        bodyText: "Hey Danny, Think you'll be free for a lunchtime chat next week?",
        timestamp: fixedDate(2025, 3, 14, 11, 22),
        unread: false,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
      {
        id: "mail-antonio",
        mailbox: "inbox",
        category: "primary",
        from: "Antonio Manriquez",
        to: ["danny@icloud.com"],
        subject: "Pick up from airport?",
        bodyHtml: "Hi Danny! Hope all's well with you. I'm coming home Friday and wondered if you could grab me.",
        bodyText: "Hi Danny! Hope all's well with you. I'm coming home Friday and wondered if you could grab me.",
        timestamp: fixedDate(2025, 3, 10, 9, 40),
        unread: true,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
      {
        id: "mail-apple",
        mailbox: "inbox",
        category: "updates",
        from: "Apple",
        to: ["danny@icloud.com"],
        subject: "Your Apple ID was used to sign in to iCloud.",
        bodyHtml: "If this was you, you can disregard this email.",
        bodyText: "If this was you, you can disregard this email.",
        timestamp: daysAgo(0, 10, 32),
        unread: false,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
      {
        id: "mail-shop",
        mailbox: "inbox",
        category: "shopping",
        from: "REI",
        to: ["danny@icloud.com"],
        subject: "Trail shoes back in stock",
        bodyHtml: "The pair you saved is available again in size 10.",
        bodyText: "The pair you saved is available again in size 10.",
        timestamp: daysAgo(1, 12, 0),
        unread: false,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
      {
        id: "mail-promo",
        mailbox: "inbox",
        category: "promotions",
        from: "City Lights",
        to: ["danny@icloud.com"],
        subject: "Weekend reading picks",
        bodyHtml: "Staff favorites for foggy Saturdays.",
        bodyText: "Staff favorites for foggy Saturdays.",
        timestamp: daysAgo(2, 15, 10),
        unread: false,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
      {
        id: "mail-4",
        mailbox: "sent",
        category: "primary",
        from: "Me",
        to: ["orkun@example.com"],
        subject: "Re: Day trip idea",
        bodyHtml: "Thanks — adding Muir Woods to the weekend plan.",
        bodyText: "Thanks — adding Muir Woods to the weekend plan.",
        timestamp: fixedDate(2025, 3, 17, 19, 5),
        unread: false,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
      {
        id: "mail-5",
        mailbox: "drafts",
        category: "primary",
        from: "Me",
        to: ["team@goldengate.local"],
        subject: "Friday ship notes",
        bodyHtml: "Drafting ship notes: Mail should feel persistent and useful.",
        bodyText: "Drafting ship notes: Mail should feel persistent and useful.",
        timestamp: daysAgo(0, 10, 15),
        unread: false,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
      {
        id: "mail-6",
        mailbox: "junk",
        category: "promotions",
        from: "Prize Bot",
        to: ["danny@icloud.com"],
        subject: "You have won a free yacht",
        bodyHtml: "Click nowhere. This is junk mail.",
        bodyText: "Click nowhere. This is junk mail.",
        timestamp: daysAgo(3, 4, 2),
        unread: true,
        starred: false,
        flagged: false,
        vip: false,
        priority: "normal",
        attachments: [],
      },
    ],
  };
}

function splitList(value) {
  return String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function stripHtml(html) {
  const d = document.createElement("div");
  d.innerHTML = html;
  return d.textContent || "";
}

function normalize(raw) {
  const source = raw && Array.isArray(raw.messages) ? raw : seed();
  return {
    messages: source.messages.map((m) => ({
      id: m.id || uid("mail"),
      mailbox: m.mailbox === "spam" ? "junk" : m.mailbox || "inbox",
      category: m.category || "primary",
      from: m.from || "Unknown",
      to: Array.isArray(m.to) ? m.to : splitList(m.to),
      subject: m.subject || "(No Subject)",
      bodyHtml: m.bodyHtml || esc(m.bodyText || m.body || "").replace(/\n/g, "<br>"),
      bodyText: m.bodyText || stripHtml(m.bodyHtml || m.body || ""),
      timestamp: m.timestamp || new Date().toISOString(),
      unread: Boolean(m.unread),
      starred: Boolean(m.starred),
      flagged: Boolean(m.flagged),
      vip: Boolean(m.vip),
      priority: m.priority === "high" ? "high" : "normal",
      attachments: Array.isArray(m.attachments) ? m.attachments : [],
      place: m.place || null,
      scheduled: m.scheduled || null,
    })),
  };
}

function formatTime(iso) {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  const mm = date.getMonth() + 1;
  const dd = date.getDate();
  const yy = String(date.getFullYear()).slice(-2);
  return `${mm}/${dd}/${yy}`;
}

function fullWhen(iso) {
  return new Date(iso).toLocaleString([], {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function initials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function mountMail(root, api) {
  ensureStyle("gg-mail-app-style", STYLE);

  let state = normalize(loadJSON(STORE_KEY, seed()));
  let signature = loadJSON(SIG_KEY, "Sent from Golden Gate Mail");
  if (typeof signature !== "string") signature = "Sent from Golden Gate Mail";

  let activeBox = "inbox";
  let activeCategory = "primary";
  let selectedId = "mail-orkun";
  let search = "";
  let composeDraftId = null;
  let composeAttachments = [];
  let composeToPills = [];

  root.innerHTML = `
    <div class="gg-ml gg-app">
      <aside class="gg-ml-side" data-sidebar>
        <div class="gg-ml-side-top">
          <button class="gg-icon-btn" type="button" title="Hide Sidebar" data-toggle-side>${icon("sidebar")}</button>
        </div>
        <div data-side-nav></div>
        <div class="gg-ml-side-foot">
          <button type="button" class="gg-ml-undo" data-undo title="Undo Send">${icon("undo")}<span>Undo Send</span></button>
        </div>
      </aside>
      <section class="gg-ml-mid">
        <div class="gg-ml-mid-head">
          <span class="ttl" data-box-title>Inbox</span>
          <span class="sub" data-box-count>Primary · 0 messages</span>
          <div class="gg-ml-mid-tools">
            <button class="gg-icon-btn" type="button" data-filter title="Filter">${icon("filter")}</button>
            <button class="gg-icon-btn" type="button" data-compose-mid title="New Message">${icon("compose")}</button>
            <button class="gg-icon-btn" type="button" title="More">${icon("more")}</button>
          </div>
        </div>
        <div class="gg-ml-cats" data-cats></div>
        <div class="gg-ml-list" data-list></div>
      </section>
      <main class="gg-ml-read">
        <div class="gg-ml-bar">
          <button class="gg-ml-tool" data-compose type="button" title="New Message">${icon("compose")}</button>
          <div class="gg-ml-group">
            <button class="gg-ml-tool" data-reply type="button" title="Reply">${icon("reply")}</button>
            <span class="sep"></span>
            <button class="gg-ml-tool" data-reply-all type="button" title="Reply All">${icon("replyAll")}</button>
            <span class="sep"></span>
            <button class="gg-ml-tool" data-forward type="button" title="Forward">${icon("forward")}</button>
          </div>
          <div class="gg-ml-group">
            <button class="gg-ml-tool" data-archive type="button" title="Archive">${icon("archive")}</button>
            <span class="sep"></span>
            <button class="gg-ml-tool" data-delete type="button" title="Delete">${icon("trash")}</button>
            <span class="sep"></span>
            <button class="gg-ml-tool" data-junk type="button" title="Junk">${icon("junk")}</button>
          </div>
          <button class="gg-ml-group drop" type="button" data-move title="Move to Folder">${icon("move")}${icon("chevron")}</button>
          <button class="gg-ml-group drop" type="button" data-flag title="Flag">${icon("flag")}${icon("chevron")}</button>
          <span class="spacer"></span>
          <button class="gg-ml-tool" type="button" title="Search" data-search-btn>${icon("search")}</button>
        </div>
        <div class="gg-ml-msgcount">
          <span data-msg-count>1 Message</span>
          <button type="button" class="gg-ml-summarize" data-summarize title="Summarize">${icon("sparkle")}<span>Summarize</span></button>
        </div>
        <article class="gg-ml-body" data-reader></article>
      </main>
      <div class="gg-ml-modal" data-modal>
        <form class="gg-ml-compose hidden" data-form>
          <div class="gg-ml-compose-bar">
            <button class="gg-icon-btn" type="submit" title="Send">${icon("plane")}</button>
            <button class="gg-icon-btn" type="button" data-attach title="Attach">📎</button>
            <button class="gg-icon-btn" type="button" data-bold title="Format"><b>Aa</b></button>
            <span class="spacer"></span>
            <button class="gg-icon-btn" type="button" data-close title="Close">×</button>
          </div>
          <div class="gg-ml-compose-fields">
            <div class="gg-ml-compose-row">
              <span class="lbl">To:</span>
              <div class="gg-ml-pills" data-pills></div>
              <input name="to" placeholder="" autocomplete="email" data-to-input>
            </div>
            <div class="gg-ml-compose-row">
              <span class="lbl">Cc:</span>
              <input name="cc" placeholder="" autocomplete="email">
            </div>
            <div class="gg-ml-compose-row">
              <span class="lbl">Subject:</span>
              <input name="subject" placeholder="" required>
            </div>
          </div>
          <div class="gg-ml-compose-body" contenteditable="true" data-editor role="textbox" aria-label="Message body"></div>
          <div class="gg-ml-atts" data-attach-list style="padding:6px 12px"></div>
        </form>
      </div>
    </div>
  `;

  const sidebar = root.querySelector("[data-side-nav]");
  const list = root.querySelector("[data-list]");
  const reader = root.querySelector("[data-reader]");
  const catsEl = root.querySelector("[data-cats]");
  const modal = root.querySelector("[data-modal]");
  const form = root.querySelector("[data-form]");
  const editor = root.querySelector("[data-editor]");
  const attachList = root.querySelector("[data-attach-list]");
  const pillsEl = root.querySelector("[data-pills]");
  const toInput = root.querySelector("[data-to-input]");

  function renderPills() {
    pillsEl.innerHTML = composeToPills
      .map(
        (addr, i) =>
          `<span class="gg-ml-pill">${esc(addr)} <button type="button" data-rm-pill="${i}">×</button></span>`
      )
      .join("");
  }

  function addPill(addr) {
    const trimmed = String(addr || "").trim();
    if (!trimmed || composeToPills.includes(trimmed)) return;
    composeToPills.push(trimmed);
    renderPills();
  }

  function persist() {
    saveJSON(STORE_KEY, state);
    saveJSON(CACHE_KEY, { cachedAt: Date.now(), count: state.messages.length, mailbox: activeBox });
    saveJSON(SIG_KEY, signature);
  }

  function selected() {
    return state.messages.find((m) => m.id === selectedId) || null;
  }

  function matchesBox(message, box) {
    return message.mailbox === box;
  }

  function visible() {
    const q = search.trim().toLowerCase();
    return state.messages
      .filter((m) => matchesBox(m, activeBox))
      .filter((m) => {
        if (activeBox !== "inbox") return true;
        return (m.category || "primary") === activeCategory;
      })
      .filter((m) => {
        if (!q) return true;
        return [m.from, m.subject, m.bodyText, m.to.join(" "), ...(m.attachments || []).map((a) => a.name)]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function countBox(box) {
    if (box === "inbox") return state.messages.filter((m) => m.mailbox === "inbox" && m.unread).length;
    return 0;
  }

  function renderCategories() {
    catsEl.innerHTML = CATEGORIES.map(
      (c) => `
      <button type="button" class="gg-ml-cat ${activeCategory === c.id ? "on" : ""}" data-cat="${c.id}" title="${esc(c.label)}">
        <span class="ico">${icon(c.glyph)}</span>
        <span class="txt">${esc(c.label)}</span>
      </button>`
    ).join("");
  }

  function renderPlace(place) {
    if (!place) return "";
    return `
      <div class="gg-ml-place">
        <div class="gg-ml-place-map" aria-hidden="true"></div>
        <div class="gg-ml-place-body">
          <div class="name">${esc(place.name)}</div>
          <div class="kind">${esc(place.kind || "")}</div>
          <div class="addr">${(place.address || []).map((l) => esc(l)).join("<br>")}</div>
          <div class="meta">${esc(place.phone || "")}<br><a href="#">${esc(place.web || "")}</a></div>
          <a class="maps" href="#">${esc(place.maps || "View on Apple Maps")}</a>
        </div>
      </div>`;
  }

  function render() {
    const rows = visible();
    if (!rows.some((m) => m.id === selectedId)) selectedId = rows[0]?.id || null;

    const label = MAILBOXES.find((b) => b.id === activeBox)?.label || "Mailbox";
    const count = rows.length;
    const unread = rows.filter((m) => m.unread).length;
    const catLabel = CATEGORIES.find((c) => c.id === activeCategory)?.label || "Primary";
    root.querySelector("[data-box-title]").textContent = label;
    root.querySelector("[data-box-count]").textContent =
      activeBox === "inbox"
        ? `${catLabel} · ${count} message${count === 1 ? "" : "s"}${unread ? `, ${unread} unread` : ""}`
        : `${count} message${count === 1 ? "" : "s"}`;
    root.querySelector("[data-msg-count]").textContent = selected()
      ? "1 Message"
      : "No Message";

    const renderSection = (title, ids) => {
      const items = ids
        .map((id) => {
          const b = MAILBOXES.find((m) => m.id === id);
          if (!b) return "";
          const n = countBox(b.id);
          return `
        <button type="button" class="gg-ml-sitem ${activeBox === b.id ? "active" : ""}" data-box="${b.id}">
          <span class="ico">${icon(b.glyph)}</span>
          <span class="lbl">${esc(b.label)}</span>
          <span class="n">${n || ""}</span>
        </button>`;
        })
        .join("");
      return `<div class="gg-ml-slabel">${esc(title)}</div>${items}`;
    };

    sidebar.innerHTML =
      renderSection("Favorites", ["inbox", "sent"]) +
      `<div class="gg-ml-slabel">Smart Mailboxes</div>` +
      renderSection("iCloud", ["inbox", "drafts", "sent", "junk", "trash", "archive", "pets", "school", "work"]);

    renderCategories();

    list.innerHTML = rows.length
      ? rows
          .map(
            (m) => `
        <button type="button" class="gg-ml-row ${m.id === selectedId ? "active" : ""} ${m.unread ? "unread" : ""}" data-id="${esc(m.id)}">
          <span class="dot" aria-hidden="true"></span>
          <span style="min-width:0">
            <span class="from">${m.priority === "high" ? '<span class="gg-ml-pri">!</span>' : ""}${esc(m.from)}${m.flagged ? '<span class="gg-ml-flag">⚑</span>' : ""}</span>
            <span class="subj"><span class="t">${esc(m.subject)}</span>${
              m.attachments?.length ? `<span class="clip">${icon("paperclip")}</span>` : ""
            }</span>
            <span class="snip">${esc(m.bodyText.replace(/\s+/g, " ").slice(0, 140))}</span>
          </span>
          <span class="when">${esc(formatTime(m.timestamp))}</span>
        </button>`
          )
          .join("")
      : `<div class="gg-ml-empty">No Messages</div>`;

    const msg = selected();
    ["reply", "reply-all", "forward", "flag", "archive", "delete", "junk", "move"].forEach((key) => {
      const el = root.querySelector(`[data-${key}]`);
      if (el) el.disabled = !msg;
    });

    if (!msg) {
      reader.innerHTML = `<div class="gg-ml-empty">No Message Selected</div>`;
    } else {
      if (msg.unread) {
        msg.unread = false;
        persist();
      }
      reader.innerHTML = `
        <div class="gg-ml-card">
          <div class="gg-ml-hdr">
            <div class="gg-ml-av">${esc(initials(msg.from))}</div>
            <div class="from">${esc(msg.from)}</div>
            <div class="when">${esc(fullWhen(msg.timestamp))}</div>
            <div class="subj">${esc(msg.subject)}</div>
            <span></span>
            <div class="to">To: ${esc(msg.to.join(", "))}</div>
            <span></span>
          </div>
          <div class="gg-ml-content">${msg.bodyHtml}</div>
          ${renderPlace(msg.place)}
          ${
            msg.attachments?.length
              ? `<div class="gg-ml-atts">${msg.attachments.map((a) => `<span>${esc(a.name)}</span>`).join("")}</div>`
              : ""
          }
          ${
            msg.mailbox === "drafts"
              ? `<button class="gg-btn primary" style="margin-top:14px" type="button" data-edit-draft>Edit Draft</button>`
              : ""
          }
        </div>
      `;
    }

    if (api?.setTitle) api.setTitle(`Mail — ${label}`);
  }

  function openCompose({ mode = "new", message = null } = {}) {
    composeDraftId = mode === "draft" && message ? message.id : null;
    composeAttachments = message?.attachments ? [...message.attachments] : [];
    composeToPills = [];
    form.reset();
    editor.innerHTML = "";

    if ((mode === "reply" || mode === "reply-all") && message) {
      addPill(message.from === "Me" ? message.to[0] : message.from);
      form.elements.subject.value = message.subject.toLowerCase().startsWith("re:")
        ? message.subject
        : `Re: ${message.subject}`;
      editor.innerHTML = `<br><br><div style="color:rgba(28,28,30,.45);font-size:11px">On ${esc(fullWhen(message.timestamp))}, ${esc(message.from)} wrote:</div><blockquote style="border-left:2px solid rgba(0,0,0,.12);padding-left:8px;margin:6px 0;color:rgba(28,28,30,.65)">${message.bodyHtml}</blockquote><p>${esc(signature)}</p>`;
    } else if (mode === "forward" && message) {
      form.elements.subject.value = message.subject.toLowerCase().startsWith("fwd:")
        ? message.subject
        : `Fwd: ${message.subject}`;
      editor.innerHTML = `<br><br><div style="color:rgba(28,28,30,.45);font-size:11px">Begin forwarded message:</div><div style="margin-top:6px">${message.bodyHtml}</div><p>${esc(signature)}</p>`;
    } else if (mode === "draft" && message) {
      message.to.forEach(addPill);
      form.elements.subject.value = message.subject;
      editor.innerHTML = message.bodyHtml;
    } else {
      form.elements.subject.value = "";
      editor.innerHTML = `<p><br></p><p>${esc(signature)}</p>`;
    }
    renderPills();
    renderAttachChips();
    form.classList.remove("hidden");
    modal.classList.add("open");
    setTimeout(() => toInput?.focus(), 0);
  }

  function renderAttachChips() {
    attachList.innerHTML = composeAttachments
      .map(
        (a, i) =>
          `<span>${esc(a.name)} <button type="button" data-rm-attach="${i}" style="margin-left:3px">×</button></span>`
      )
      .join("");
  }

  function readCompose(mailbox) {
    if (toInput?.value.trim()) addPill(toInput.value);
    if (toInput) toInput.value = "";
    const to = [...composeToPills];
    const subject = form.elements.subject.value.trim();
    const bodyHtml = editor.innerHTML.trim();
    const bodyText = stripHtml(bodyHtml).trim();
    if (!to.length || !subject || !bodyText) {
      if (!to.length) showDesktopToast("Add a recipient");
      else if (!bodyText) showDesktopToast("Message body is empty");
      return null;
    }
    return {
      mailbox,
      category: "primary",
      from: "Me",
      to,
      subject,
      bodyHtml,
      bodyText,
      unread: false,
      starred: false,
      flagged: false,
      vip: false,
      priority: "normal",
      attachments: [...composeAttachments],
      place: null,
      timestamp: new Date().toISOString(),
      scheduled: null,
    };
  }

  function deliverSent(msg) {
    state.messages = state.messages.filter((m) => m.id !== composeDraftId && m.id !== msg.id);
    state.messages.unshift({ ...msg, id: msg.id || uid("mail"), mailbox: "sent", scheduled: null });
    persist();
    activeBox = "sent";
    selectedId = state.messages[0].id;
    render();
    showDesktopToast("Message sent");
  }

  function sendCompose() {
    const msg = readCompose("sent");
    if (!msg) return;
    const id = composeDraftId || uid("mail");
    closeCompose();
    deliverSent({ ...msg, id });
  }

  function saveDraft() {
    const draft = readCompose("drafts");
    if (!draft) return;
    const existing = composeDraftId ? state.messages.find((m) => m.id === composeDraftId) : null;
    if (existing) Object.assign(existing, draft, { id: existing.id, timestamp: new Date().toISOString() });
    else state.messages.unshift({ ...draft, id: uid("mail") });
    persist();
    closeCompose();
    activeBox = "drafts";
    render();
    showDesktopToast("Draft saved");
  }

  function closeCompose() {
    form.classList.add("hidden");
    modal.classList.remove("open");
    composeDraftId = null;
    composeAttachments = [];
    composeToPills = [];
  }

  function mutateSelected(fn, toast) {
    const msg = selected();
    if (!msg) return;
    fn(msg);
    persist();
    render();
    if (toast) showDesktopToast(toast);
  }

  function archiveSelected() {
    mutateSelected((m) => {
      m.mailbox = "archive";
      selectedId = null;
    }, "Archived");
  }

  function fetchMail() {
    const fresh = {
      id: uid("mail"),
      mailbox: "inbox",
      category: "primary",
      from: "Mail Fetch",
      to: ["danny@icloud.com"],
      subject: "Mailbox updated",
      bodyHtml: "Get New Mail completed. Your mailbox is up to date.",
      bodyText: "Get New Mail completed. Your mailbox is up to date.",
      timestamp: new Date().toISOString(),
      unread: true,
      starred: false,
      flagged: false,
      vip: false,
      priority: "normal",
      attachments: [],
      place: null,
    };
    state.messages.unshift(fresh);
    persist();
    activeBox = "inbox";
    selectedId = fresh.id;
    render();
    showDesktopToast("Mailbox updated");
  }

  function onMailCmd(event) {
    if (!root.isConnected) {
      window.removeEventListener("gg:mail-cmd", onMailCmd);
      return;
    }
    const cmd = event.detail?.cmd;
    if (cmd === "fetch") fetchMail();
    else if (cmd === "inbox") {
      activeBox = "inbox";
      selectedId = null;
      render();
    } else if (cmd === "compose") openCompose();
    else if (cmd === "reply") {
      const msg = selected();
      if (msg) openCompose({ mode: "reply", message: msg });
    } else if (cmd === "archive") archiveSelected();
  }
  window.addEventListener("gg:mail-cmd", onMailCmd);

  root.querySelector("[data-sidebar]").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-box]");
    if (!btn) return;
    activeBox = btn.dataset.box;
    selectedId = null;
    render();
  });

  catsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    selectedId = null;
    render();
  });

  list.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-id]");
    if (!btn) return;
    selectedId = btn.dataset.id;
    render();
  });

  reader.addEventListener("click", (e) => {
    if (e.target.closest("[data-edit-draft]")) {
      const msg = selected();
      if (msg) openCompose({ mode: "draft", message: msg });
    }
  });

  const openNew = () => openCompose();
  root.querySelector("[data-compose]").addEventListener("click", openNew);
  root.querySelector("[data-compose-mid]").addEventListener("click", openNew);
  root.querySelector("[data-close]").addEventListener("click", closeCompose);
  root.querySelector("[data-reply]").addEventListener("click", () => {
    const msg = selected();
    if (msg) openCompose({ mode: "reply", message: msg });
  });
  root.querySelector("[data-reply-all]").addEventListener("click", () => {
    const msg = selected();
    if (msg) openCompose({ mode: "reply-all", message: msg });
  });
  root.querySelector("[data-forward]").addEventListener("click", () => {
    const msg = selected();
    if (msg) openCompose({ mode: "forward", message: msg });
  });
  root.querySelector("[data-flag]").addEventListener("click", () =>
    mutateSelected((m) => {
      m.flagged = !m.flagged;
    }, "Updated flag")
  );
  root.querySelector("[data-archive]").addEventListener("click", archiveSelected);
  root.querySelector("[data-junk]").addEventListener("click", () => {
    mutateSelected((m) => {
      m.mailbox = "junk";
      selectedId = null;
    }, "Moved to Junk");
  });
  root.querySelector("[data-move]").addEventListener("click", () => {
    mutateSelected((m) => {
      m.mailbox = "archive";
      selectedId = null;
    }, "Moved to Archive");
  });
  root.querySelector("[data-delete]").addEventListener("click", () => {
    const msg = selected();
    if (!msg) return;
    if (msg.mailbox === "trash") {
      state.messages = state.messages.filter((m) => m.id !== msg.id);
      selectedId = null;
      persist();
      render();
      showDesktopToast("Deleted permanently");
      return;
    }
    mutateSelected((m) => {
      m.mailbox = "trash";
      selectedId = null;
    }, "Moved to Trash");
  });
  root.querySelector("[data-undo]")?.addEventListener("click", () => showDesktopToast("Send undone"));
  root.querySelector("[data-summarize]")?.addEventListener("click", () => {
    const msg = selected();
    if (msg) showDesktopToast("Summary: " + msg.bodyText.slice(0, 80));
  });
  root.querySelector("[data-search-btn]")?.addEventListener("click", () => {
    const next = window.prompt("Search Mail", search);
    if (next == null) return;
    search = next;
    render();
  });
  root.querySelector("[data-filter]")?.addEventListener("click", () => showDesktopToast("Filter: Unread"));
  root.querySelector("[data-toggle-side]")?.addEventListener("click", () => {
    const side = root.querySelector(".gg-ml-side");
    if (!side) return;
    const hidden = side.style.display === "none";
    side.style.display = hidden ? "" : "none";
  });

  toInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (toInput.value.trim()) {
        addPill(toInput.value);
        toInput.value = "";
      }
    } else if (e.key === "Backspace" && !toInput.value && composeToPills.length) {
      composeToPills.pop();
      renderPills();
    }
  });

  pillsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-rm-pill]");
    if (!btn) return;
    composeToPills.splice(Number(btn.dataset.rmPill), 1);
    renderPills();
  });

  root.querySelector("[data-bold]")?.addEventListener("click", () => {
    editor.focus();
    document.execCommand("bold");
  });
  root.querySelector("[data-attach]")?.addEventListener("click", () => {
    const name = window.prompt("Attachment filename", "document.pdf");
    if (!name) return;
    composeAttachments.push({ name: name.trim() });
    renderAttachChips();
  });
  attachList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-rm-attach]");
    if (!btn) return;
    composeAttachments.splice(Number(btn.dataset.rmAttach), 1);
    renderAttachChips();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendCompose();
  });

  // Prefer screenshot seed when stored mailbox is empty or missing hero message
  if (!state.messages.some((m) => m.id === "mail-orkun")) {
    state = normalize(seed());
  }

  persist();
  render();
}
