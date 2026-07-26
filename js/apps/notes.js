import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle } from "./shared.js";

const NOTES_KEY = "gg-notes-v4";

const ICO = {
  newFolder: `<svg viewBox="0 0 18 16" width="18" height="15" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1.5 4.5V13a1.5 1.5 0 001.5 1.5h12A1.5 1.5 0 0016.5 13V6A1.5 1.5 0 0015 4.5H9L7.2 3H3A1.5 1.5 0 001.5 4.5z"/><path d="M9 7.5v4M7 9.5h4"/></svg>`,
  sidebar: `<svg viewBox="0 0 18 16" width="16" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="2" width="15" height="12" rx="2"/><path d="M6.5 2v12M8.5 5.5h5M8.5 8h5M8.5 10.5h3.5"/></svg>`,
  shared: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="6" cy="5.2" r="2"/><circle cx="11" cy="5.8" r="1.6"/><path d="M1.8 12.5c.7-2.1 2.2-3.1 4.2-3.1s3.5 1 4.2 3.1"/><path d="M10.2 9.6c1.3.2 2.3.9 2.9 2.4"/></svg>`,
  folder: `<svg viewBox="0 0 16 14" width="15" height="13" fill="#e8c04a" stroke="rgba(0,0,0,.18)" stroke-width=".6"><path d="M1.2 3.4V11a1.4 1.4 0 001.4 1.4h10.8A1.4 1.4 0 0014.8 11V4.8A1.4 1.4 0 0013.4 3.4H8.2L6.7 2H2.6A1.4 1.4 0 001.2 3.4z"/><path d="M1.2 5.2h13.6" stroke="rgba(255,255,255,.35)"/></svg>`,
  allCloud: `<svg viewBox="0 0 16 14" width="15" height="13" fill="#e8c04a" stroke="rgba(0,0,0,.18)" stroke-width=".6"><path d="M1.2 3.4V11a1.4 1.4 0 001.4 1.4h10.8A1.4 1.4 0 0014.8 11V4.8A1.4 1.4 0 0013.4 3.4H8.2L6.7 2H2.6A1.4 1.4 0 001.2 3.4z"/><path d="M1.2 5.2h13.6" stroke="rgba(255,255,255,.35)"/></svg>`,
  newNote: `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 2.5h5.5L13 6v7.5a1 1 0 01-1 1H4a1 1 0 01-1-1v-11a1 1 0 011-1z"/><path d="M9.5 2.5V6H13M5.5 9.5l4.5 4.5M10 9.5h.01M5.5 14v-4.5"/></svg>`,
  aa: `<svg viewBox="0 0 20 16" width="18" height="14" fill="currentColor"><text x="1" y="12" font-size="12" font-family="-apple-system,BlinkMacSystemFont,sans-serif" font-weight="700">Aa</text></svg>`,
  check: `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="4" cy="4.5" r="2.2"/><path d="M3.1 4.5l.9.9 1.7-1.8"/><path d="M8 4.2h6M8 8h6M8 11.8h6"/><circle cx="4" cy="11.5" r="2.2"/></svg>`,
  table: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.35"><rect x="2" y="3" width="12" height="10" rx="1.2"/><path d="M2 6.5h12M2 10h12M6.5 3v10M10.5 3v10"/></svg>`,
  wave: `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 8h1.2M4.2 5.5v5M6.4 3.5v9M8.6 5v6M10.8 4.2v7.6M13 6.5v3"/></svg>`,
  clip: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M9.6 5.2L5.4 9.4a1.9 1.9 0 002.7 2.7l5-5a3.1 3.1 0 00-4.4-4.4L3.4 7.8a4.2 4.2 0 005.9 5.9"/></svg>`,
  markup: `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.35"><path d="M4.5 11.5c2-3.5 4.2-5.2 7-6.5"/><path d="M3.5 13l1.2-3.2L12 3.5 13.5 5 6.2 12.3 3.5 13z"/></svg>`,
  share: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 9.5V2.5M5.5 4.8L8 2.3l2.5 2.5"/><path d="M3.5 8.5v4a1 1 0 001 1h7a1 1 0 001-1v-4"/></svg>`,
  more: `<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><circle cx="3.5" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="12.5" cy="8" r="1.25"/></svg>`,
  search: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4"/><path d="M10.2 10.2L13.2 13.2"/></svg>`,
  collab: `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.35"><circle cx="6.2" cy="5.2" r="2"/><path d="M2.2 12.5c.6-2 2-3 4-3s3.4 1 4 3"/><circle cx="11.2" cy="6" r="1.5"/><path d="M11.2 9.2c1.2.15 2.1.85 2.6 2.3"/><path d="M12.2 3.2v2.4M11 4.4h2.4"/></svg>`,
  lock: `<svg viewBox="0 0 12 14" width="11" height="12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="6" width="8" height="6.5" rx="1.2"/><path d="M3.8 6V4.2a2.2 2.2 0 014.4 0V6"/></svg>`,
  pin: `<svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor"><path d="M7.8 1.2L10.8 4.2 8.5 6.5l.8 3.2-1.5-1.1L5.2 11 4 9.8l2.4-2.6-1.1-1.5 3.2.8L7.8 1.2z"/></svg>`,
  back15: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 8H4.5V4.5"/><path d="M4.8 8a7.5 7.5 0 117.2 8.8"/><text x="12" y="15" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none" font-family="-apple-system,sans-serif">15</text></svg>`,
  fwd15: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M16 8h3.5V4.5"/><path d="M19.2 8a7.5 7.5 0 11-7.2 8.8"/><text x="12" y="15" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none" font-family="-apple-system,sans-serif">15</text></svg>`,
  play: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5.5v13l11-6.5L8 5.5z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="7" y="5.5" width="3.5" height="13" rx=".8"/><rect x="13.5" y="5.5" width="3.5" height="13" rx=".8"/></svg>`,
  bubble: `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.2a2 2 0 012-2h6a2 2 0 012 2v4a2 2 0 01-2 2H7.2L3.5 13V4.2z"/></svg>`,
  close: `<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3l8 8M11 3L3 11"/></svg>`,
};

function icon(name) {
  return ICO[name] || "";
}

const STYLE = `
.gg-nt{width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:#1d1d1f;font-size:12px;line-height:1.25;background:#fff;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif}
.gg-nt *{box-sizing:border-box}
.gg-nt button,.gg-nt input,.gg-nt textarea{font:inherit;color:inherit}
.gg-nt button{border:0;cursor:pointer;background:transparent}
.gg-nt svg{display:block;flex:0 0 auto}
.gg-nt-side{
  width:188px;flex:0 0 188px;padding:0 8px 10px;overflow:auto;display:flex;flex-direction:column;
  background:rgba(246,246,247,.92);border-right:1px solid rgba(0,0,0,.1);
  backdrop-filter:blur(28px) saturate(180%);-webkit-backdrop-filter:blur(28px) saturate(180%);
}
.gg-nt-side.collapsed{display:none}
.gg-nt-side-top{
  height:42px;min-height:42px;display:flex;align-items:center;gap:2px;padding:0 2px;flex:0 0 auto;
}
.gg-nt-side-top .gg-icon-btn{
  width:28px;height:28px;border-radius:6px;color:#636366;display:grid;place-items:center;
}
.gg-nt-side-top .gg-icon-btn:hover{background:rgba(0,0,0,.06)}
.gg-nt-slabel{margin:12px 8px 4px;font-size:11px;font-weight:600;color:rgba(60,60,67,.45);letter-spacing:-.01em}
.gg-nt-slabel:first-of-type{margin-top:2px}
.gg-nt-fitem{
  width:100%;display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:7px;
  font-size:13px;text-align:left;color:#1d1d1f;min-height:28px;
}
.gg-nt-fitem:hover{background:rgba(0,0,0,.04)}
.gg-nt-fitem.active{background:#f5c15a;font-weight:600}
.gg-nt-fitem.active .n{color:rgba(60,40,0,.55)}
.gg-nt-fitem .ico{width:16px;height:14px;display:grid;place-items:center;flex:0 0 auto;color:#ff9f0a}
.gg-nt-fitem .lbl{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.gg-nt-fitem .n{margin-left:auto;font-size:12px;color:rgba(60,60,67,.45);font-variant-numeric:tabular-nums}
.gg-nt-tags{flex:1;min-height:24px;padding:0 4px}
.gg-nt-side-foot{margin-top:auto;padding-top:6px}
.gg-nt-list{
  width:252px;flex:0 0 252px;display:flex;flex-direction:column;min-width:0;
  border-right:1px solid rgba(0,0,0,.1);background:#fafafa;
}
.gg-nt-list-head{
  padding:12px 14px 10px;display:grid;grid-template-columns:1fr auto;gap:0 8px;
  flex:0 0 auto;align-items:start;background:#fafafa;
}
.gg-nt-list-head .ttl{font-size:20px;font-weight:700;letter-spacing:-.03em;line-height:1.15;grid-column:1}
.gg-nt-list-head .sub{font-size:12px;color:rgba(60,60,67,.48);grid-column:1;margin-top:2px}
.gg-nt-list-head .gg-icon-btn{
  grid-column:2;grid-row:1 / span 2;align-self:center;
  width:28px;height:28px;border-radius:50%;display:grid;place-items:center;
  color:#636366;border:1px solid rgba(0,0,0,.1);background:rgba(255,255,255,.7);
}
.gg-nt-list-head .gg-icon-btn:hover{background:#fff}
.gg-nt-list-body{flex:1;min-height:0;overflow:auto;padding:0 0 16px}
.gg-nt-group{
  padding:14px 16px 6px;font-size:13px;font-weight:700;color:#1d1d1f;letter-spacing:-.01em;
  border-bottom:1px solid rgba(0,0,0,.08);margin:0 0 2px;
}
.gg-nt-row{
  width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:start;
  padding:10px 14px;text-align:left;border-radius:0;border-bottom:1px solid rgba(0,0,0,.07);
  background:transparent;position:relative;
}
.gg-nt-row:hover{background:rgba(0,0,0,.03)}
.gg-nt-row.active{background:#f0d78a;border-bottom-color:transparent}
.gg-nt-row.active + .gg-nt-row{border-top-color:transparent}
.gg-nt-row .ttl{
  display:flex;align-items:center;gap:5px;font-size:13px;font-weight:650;color:#1d1d1f;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;
}
.gg-nt-row .ttl .lk{color:rgba(60,60,67,.45)}
.gg-nt-row .meta{
  display:block;font-size:12px;color:rgba(60,60,67,.55);margin-top:2px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.gg-nt-row .meta .when{color:#1d1d1f;font-weight:500;margin-right:4px}
.gg-nt-row .meta .prev{color:rgba(60,60,67,.48)}
.gg-nt-row .thumb{
  width:44px;height:44px;border-radius:5px;object-fit:cover;flex:0 0 auto;
  background:#eee;border:0.5px solid rgba(0,0,0,.08);align-self:center;
}
.gg-nt-ed{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff;position:relative}
.gg-nt-bar{
  height:44px;min-height:44px;display:flex;align-items:center;gap:2px;padding:0 10px;
  border-bottom:1px solid rgba(0,0,0,.08);flex:0 0 auto;
  background:rgba(246,246,248,.78);backdrop-filter:blur(22px) saturate(160%);
  -webkit-backdrop-filter:blur(22px) saturate(160%);
}
.gg-nt-bar .spacer{flex:1}
.gg-nt-bar .tool{
  width:30px;height:30px;min-height:30px;padding:0;border-radius:7px;font-size:13px;
  display:grid;place-items:center;color:rgba(28,28,30,.72);background:transparent;
}
.gg-nt-bar .tool:hover{background:rgba(0,0,0,.06);color:#1d1d1f}
.gg-nt-bar .tool:disabled{opacity:.35}
.gg-nt-bar .tool.on{background:rgba(0,122,255,.12);color:#007aff}
.gg-nt-bar .tool.wide{width:auto;padding:0 8px;font-weight:700;letter-spacing:-.02em}
.gg-nt-tools{
  display:inline-flex;align-items:center;gap:0;padding:2px;margin:0 4px;
  background:rgba(255,255,255,.72);border-radius:9px;border:0.5px solid rgba(0,0,0,.08);
  box-shadow:0 0.5px 1px rgba(0,0,0,.04);
}
.gg-nt-tools .tool{width:32px}
.gg-nt-actions{
  display:inline-flex;align-items:center;gap:0;padding:2px;margin-left:4px;
  background:rgba(0,0,0,.05);border-radius:9px;
}
.gg-nt-search-wrap{position:relative;margin-left:6px}
.gg-nt-search-wrap .gg-input{
  width:0;height:28px;padding:0;border:0;opacity:0;pointer-events:none;
  transition:width 160ms ease,opacity 120ms ease,padding 160ms ease;
  background:rgba(0,0,0,.05);border-radius:7px;font-size:12px;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);
}
.gg-nt-search-wrap.open .gg-input{
  width:140px;padding:0 8px;opacity:1;pointer-events:auto;
}
.gg-nt-scroll{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;background:#fff}
.gg-nt-date{padding:16px 20px 0;font-size:12px;color:rgba(60,60,67,.45);text-align:center}
.gg-nt-title{
  width:100%;padding:10px 48px 6px;border:0;outline:none;background:transparent;
  color:#1d1d1f;font-size:26px;font-weight:700;letter-spacing:-.025em;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",sans-serif;
}
.gg-nt-body{
  flex:1;min-height:180px;width:100%;border:0;outline:none;resize:none;
  background:transparent;color:#1d1d1f;padding:4px 48px 28px;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif;
  font-size:14px;line-height:1.55;
}
.gg-nt-body.hand{
  font-family:"Segoe Print","Bradley Hand","Apple Chancery","Snell Roundhand",cursive;
  font-size:16px;line-height:1.65;color:#2a2a2c;
}
.gg-nt-art{
  margin:4px 48px 16px;padding:18px 20px;border-radius:12px;
  background:linear-gradient(160deg,#fff8e8 0%,#f3f7ff 45%,#fff 100%);
  border:1px solid rgba(0,0,0,.06);position:relative;overflow:hidden;min-height:160px;
}
.gg-nt-art .sun{
  width:72px;height:72px;border-radius:50%;margin:8px auto 12px;
  background:radial-gradient(circle at 35% 35%,#ffe566,#ff9f0a 55%,#ff6b00);
  box-shadow:0 0 0 6px rgba(255,159,10,.18),0 0 24px rgba(255,159,10,.35);
  position:relative;
}
.gg-nt-art .sun::before,.gg-nt-art .sun::after{
  content:"";position:absolute;inset:-14px;border-radius:50%;
  background:conic-gradient(from 20deg,#5ac8fa,transparent 20%,#ff9f0a,transparent 45%,#5ac8fa,transparent 70%,#ffcc00,transparent);
  opacity:.55;z-index:-1;
}
.gg-nt-art .banner{
  text-align:center;font-weight:800;letter-spacing:.04em;font-size:13px;
  background:linear-gradient(90deg,#0a84ff,#ff9f0a);-webkit-background-clip:text;background-clip:text;color:transparent;
  margin-bottom:10px;
}
.gg-nt-art .stars span{
  position:absolute;color:#ff9f0a;font-size:10px;opacity:.7;
}
.gg-nt-audio-card{
  margin:8px 48px 20px;padding:14px 16px;border-radius:14px;
  background:rgba(242,242,247,.95);border:0.5px solid rgba(0,0,0,.06);
}
.gg-nt-audio-card .ah{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:10px}
.gg-nt-audio-card .ah .t{font-size:14px;font-weight:650}
.gg-nt-audio-card .ah .d{font-size:11px;color:rgba(60,60,67,.45)}
.gg-nt-audio-card .prog{font-size:12px;color:rgba(60,60,67,.55);margin-bottom:8px;font-variant-numeric:tabular-nums}
.gg-nt-audio-card .ctrls{display:flex;align-items:center;justify-content:center;gap:18px;color:#1d1d1f;margin:6px 0 10px}
.gg-nt-audio-card .ctrls button{width:36px;height:36px;border-radius:50%;display:grid;place-items:center}
.gg-nt-audio-card .ctrls button:hover{background:rgba(0,0,0,.05)}
.gg-nt-audio-card .snip{font-size:11px;color:rgba(60,60,67,.45);line-height:1.4;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.gg-nt-draw{display:none;flex-direction:column;gap:6px;padding:8px 12px 12px;border-top:1px solid rgba(0,0,0,.08);background:#fafafa}
.gg-nt-draw.open{display:flex}
.gg-nt-canvas{width:100%;height:140px;border-radius:8px;cursor:crosshair;background:#fff;border:1px solid rgba(0,0,0,.1);touch-action:none}
.gg-nt-ink{width:100%;max-height:120px;object-fit:contain;border-radius:6px;background:#fff;margin:6px 48px 12px;border:1px solid rgba(0,0,0,.08);width:calc(100% - 96px)}
.gg-nt-empty{height:100%;display:grid;place-items:center;color:rgba(60,60,67,.45);font-size:13px;padding:24px;text-align:center}
.gg-nt-aside{
  width:280px;flex:0 0 280px;display:none;flex-direction:column;min-width:0;
  border-left:1px solid rgba(0,0,0,.1);background:rgba(248,250,252,.96);
  backdrop-filter:blur(20px);
}
.gg-nt-aside.open{display:flex}
.gg-nt-aside-head{
  height:44px;min-height:44px;display:flex;align-items:center;gap:8px;padding:0 12px;
  border-bottom:1px solid rgba(0,0,0,.06);flex:0 0 auto;
}
.gg-nt-aside-head .x{width:28px;height:28px;border-radius:6px;display:grid;place-items:center;color:#636366}
.gg-nt-aside-head .x:hover{background:rgba(0,0,0,.06)}
.gg-nt-aside-head .mid{flex:1;text-align:center;min-width:0}
.gg-nt-aside-head .mid .t{font-size:13px;font-weight:650}
.gg-nt-aside-head .mid .d{font-size:11px;color:rgba(60,60,67,.45)}
.gg-nt-aside-body{flex:1;min-height:0;overflow:auto;padding:14px 16px;font-size:13px;line-height:1.5;color:#3a3a3c}
.gg-nt-aside-body strong{color:#1d1d1f}
.gg-nt-aside-foot{
  flex:0 0 auto;padding:14px 16px 16px;background:linear-gradient(180deg,#d7e8f7,#c5daf0);
  border-top:1px solid rgba(0,0,0,.06);display:flex;flex-direction:column;align-items:center;gap:8px;
}
.gg-nt-aside-foot .timer{font-size:28px;font-weight:300;letter-spacing:.02em;font-variant-numeric:tabular-nums;color:#1d1d1f}
.gg-nt-aside-foot .ctrls{display:flex;align-items:center;gap:22px;color:#1d1d1f}
.gg-nt-aside-foot .ctrls button{width:36px;height:36px;display:grid;place-items:center;border-radius:50%}
.gg-nt-aside-foot .row{display:flex;width:100%;align-items:center;justify-content:space-between;margin-top:4px}
.gg-nt-aside-foot .rec{
  width:44px;height:44px;border-radius:50%;background:#ff3b30;
  box-shadow:0 0 0 3px rgba(255,59,48,.25);border:3px solid #fff;
}
.gg-nt-aside-foot .done{color:#c98900;font-weight:650;font-size:15px;padding:6px 8px}
.gg-nt-aside-foot .done:hover{opacity:.8}
.gg-nt-menu{
  position:absolute;z-index:20;min-width:160px;padding:4px;border-radius:10px;
  background:rgba(255,255,255,.96);border:0.5px solid rgba(0,0,0,.1);
  box-shadow:0 8px 28px rgba(0,0,0,.18);backdrop-filter:blur(20px);display:none;
}
.gg-nt-menu.open{display:block}
.gg-nt-menu button{
  width:100%;text-align:left;padding:7px 10px;border-radius:6px;font-size:12px;color:#1d1d1f;
}
.gg-nt-menu button:hover{background:rgba(0,122,255,.1)}
.gg-nt-menu button.danger{color:#ff3b30}
@media (max-width:900px){
  .gg-nt-side{width:150px;flex-basis:150px}
  .gg-nt-list{width:200px;flex-basis:200px}
  .gg-nt-title,.gg-nt-body,.gg-nt-art,.gg-nt-audio-card{padding-left:16px;padding-right:16px;margin-left:16px;margin-right:16px}
  .gg-nt-ink{margin-left:16px;margin-right:16px;width:calc(100% - 32px)}
  .gg-nt-aside{width:220px;flex-basis:220px}
}
`;

function nowISO() {
  return new Date().toISOString();
}

function formatListDate(value) {
  const date = new Date(value);
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const y = String(date.getFullYear()).slice(-2);
  return `${m}/${d}/${y}`;
}

function formatEditorDate(value) {
  return new Date(value).toLocaleString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatShortDateTime(value) {
  const date = new Date(value);
  return `${date.getMonth() + 1}/${date.getDate()}/${String(date.getFullYear()).slice(-2)}, ${date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
}

function groupLabel(value, pinned) {
  if (pinned) return "Pinned";
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  if (date.getFullYear() === today.getFullYear()) {
    return date.toLocaleDateString(undefined, { month: "long" });
  }
  return String(date.getFullYear());
}

function noteTitle(note) {
  const first = (note.title || "").trim() || (note.body || "").trim().split("\n")[0] || "New Note";
  return first.slice(0, 80);
}

function previewText(note) {
  if (note.locked) return "Locked";
  if (note.photoCount) return `${note.photoCount} photo${note.photoCount === 1 ? "" : "s"}`;
  if (note.handwritten) return "Handwritten note";
  if (note.audio) return "Audio Message";
  const body = (note.body || "").replace(/\s+/g, " ").trim();
  return body || "No additional text";
}

function isoAt(y, m, d, h = 12, min = 0) {
  return new Date(y, m - 1, d, h, min).toISOString();
}

function defaultStore() {
  const notesFolder = uid("folder");
  const imported = uid("folder");
  const shared = uid("folder");
  return {
    folders: [
      { id: shared, name: "Shared", kind: "shared", system: true },
      { id: notesFolder, name: "Notes", kind: "notes", system: true },
      { id: imported, name: "Imported Notes", kind: "imported", system: true },
    ],
    notes: [
      {
        id: uid("note"),
        folderId: notesFolder,
        title: "Plant Sketch",
        body: "Watercolor study of the balcony ferns — light from the west window at 4pm.",
        pinned: true,
        photoCount: 1,
        thumb: "assets/wallpapers/bridge.svg",
        updatedAt: isoAt(2025, 4, 1, 9, 12),
        ink: null,
      },
      {
        id: uid("note"),
        folderId: notesFolder,
        title: "Monday Morning Meeting",
        body: "#Policy #Housing\n\nAgenda:\n- [ ] Zoning update\n- [ ] Community feedback\n- [x] Schedule follow-up",
        pinned: true,
        updatedAt: isoAt(2025, 4, 1, 8, 40),
        ink: null,
      },
      {
        id: uid("note"),
        folderId: notesFolder,
        title: "Retirement Celebration",
        body: "Private guest list and speech notes.",
        locked: true,
        updatedAt: isoAt(2025, 4, 2, 16, 0),
        ink: null,
      },
      {
        id: uid("note"),
        folderId: notesFolder,
        title: "Family Fun",
        body: "Picnic at Crissy Field · kite day · ferry to Sausalito.",
        updatedAt: isoAt(2025, 4, 5, 11, 20),
        ink: null,
      },
      {
        id: uid("note"),
        folderId: notesFolder,
        title: "Places to hike",
        body: "Lands End · Twin Peaks · Mount Tam · Battery Spencer overlook.",
        photoCount: 3,
        thumb: "assets/wallpapers/bridge.svg",
        updatedAt: isoAt(2025, 3, 30, 10, 5),
        ink: null,
      },
      {
        id: uid("note"),
        folderId: notesFolder,
        title: "20-Minute Daily Gym Workout",
        body: "Week 1: Foundation Phase (Form first)\n\n- Squats × 12\n- Push-ups × 10\n- Plank 45s\n- Jump rope 2 min",
        updatedAt: isoAt(2025, 3, 27, 7, 15),
        ink: null,
      },
      {
        id: uid("note"),
        folderId: notesFolder,
        title: "The Evolution of Massive Stars: Supernovae",
        body: "Type I — white dwarf in a binary reaches critical mass.\n\nType II — massive star exhausts fuel; core collapses; outer layers explode.",
        handwritten: true,
        art: "supernova",
        updatedAt: isoAt(2025, 3, 25, 14, 55),
        ink: null,
      },
      {
        id: uid("note"),
        folderId: notesFolder,
        title: "Call with Rigo Rangel",
        body: "**Tania:** Hi Rigo, thanks for jumping on.\n\n**Rigo:** Of course — happy to walk through the move timeline.\n\n**Tania:** We need to flag the fragile items before Saturday.\n\n**Rigo:** I’ll label the crates tonight and send photos.\n\n**Tania:** Perfect. Let’s sync again Friday afternoon.",
        audio: {
          title: "Audio Message",
          recordedAt: isoAt(2025, 5, 2, 19, 6),
          duration: 132,
          position: 114.26,
          transcript:
            "**Tania:** We should pack the fragile items first.\n\n**Rigo:** Agreed — glassware and frames go in the blue crates.\n\n**Tania:** Can you meet Friday at 4?\n\n**Rigo:** Yes, that works on my end.",
        },
        updatedAt: isoAt(2025, 5, 2, 19, 10),
        ink: null,
      },
      {
        id: uid("note"),
        folderId: shared,
        title: "Shared trip ideas",
        body: "Weekend in Mendocino — coastal trail + bookstore afternoon.",
        updatedAt: isoAt(2025, 3, 18, 15, 0),
        ink: null,
      },
    ],
  };
}

function sanitizeStore(candidate) {
  if (!candidate || !Array.isArray(candidate.folders) || !Array.isArray(candidate.notes)) return defaultStore();
  if (!candidate.folders.length) candidate.folders.push({ id: uid("folder"), name: "Notes", kind: "notes", system: true });
  candidate.notes = candidate.notes.map((n) => ({
    id: n.id || uid("note"),
    folderId: n.folderId,
    title: String(n.title || ""),
    body: String(n.body || ""),
    pinned: Boolean(n.pinned),
    locked: Boolean(n.locked),
    handwritten: Boolean(n.handwritten),
    photoCount: n.photoCount || 0,
    thumb: n.thumb || null,
    art: n.art || null,
    audio: n.audio || null,
    updatedAt: n.updatedAt || nowISO(),
    ink: n.ink || null,
  }));
  return candidate;
}

function formatTimer(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  const whole = Math.floor(rem);
  const frac = Math.floor((rem - whole) * 100);
  return `${String(m).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(frac).padStart(2, "0")}`;
}

function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function insertAtCursor(textarea, before, after = "", placeholder = "") {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const value = textarea.value;
  const selected = value.slice(start, end) || placeholder;
  const next = value.slice(0, start) + before + selected + after + value.slice(end);
  textarea.value = next;
  const cursor = start + before.length + selected.length;
  textarea.focus();
  textarea.setSelectionRange(start + before.length, cursor);
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
}

function renderTranscriptHtml(src) {
  return String(src || "")
    .split(/\n\n+/)
    .map((block) => {
      const line = esc(block).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
      return `<p style="margin:0 0 10px">${line}</p>`;
    })
    .join("");
}

export function mountNotes(root, api) {
  ensureStyle("gg-notes-app-css", STYLE);

  let store = sanitizeStore(loadJSON(NOTES_KEY, defaultStore()));
  const notesFolder = store.folders.find((f) => f.kind === "notes") || store.folders.find((f) => f.name === "Notes") || store.folders[0];
  let activeFolderId = notesFolder.id;
  let viewMode = "folder";
  let activeNoteId = store.notes.find((n) => n.folderId === activeFolderId)?.id || null;
  let query = "";
  let sideOpen = true;
  let audioOpen = false;
  let audioPlaying = false;
  let drawOpen = false;
  let searchOpen = false;
  let saveTimer = null;
  let drawing = false;
  let lastPt = null;
  let menuEl = null;

  root.innerHTML = `
    <div class="gg-nt gg-app">
      <aside class="gg-nt-side" data-side>
        <div class="gg-nt-side-top">
          <button class="gg-icon-btn" type="button" data-new-folder title="New Folder">${icon("newFolder")}</button>
          <button class="gg-icon-btn" type="button" data-toggle-side title="Hide Folder Browser">${icon("sidebar")}</button>
        </div>
        <div class="gg-nt-slabel">Shared</div>
        <div data-shared-list></div>
        <div class="gg-nt-slabel">iCloud</div>
        <div data-folder-list></div>
        <div class="gg-nt-slabel">Tags</div>
        <div class="gg-nt-tags"></div>
        <div class="gg-nt-side-foot"></div>
      </aside>
      <section class="gg-nt-list">
        <div class="gg-nt-list-head">
          <div class="ttl" data-list-title>Notes</div>
          <div class="sub" data-list-sub>0 notes</div>
          <button class="gg-icon-btn" type="button" data-list-more title="More">${icon("more")}</button>
        </div>
        <div class="gg-nt-list-body" data-note-list></div>
      </section>
      <main class="gg-nt-ed">
        <div class="gg-nt-bar">
          <button class="tool" type="button" data-new-note title="New Note">${icon("newNote")}</button>
          <div class="gg-nt-tools">
            <button class="tool wide" type="button" data-md="h1" title="Format">${icon("aa")}</button>
            <button class="tool" type="button" data-md="check" title="Checklist">${icon("check")}</button>
            <button class="tool" type="button" data-md="table" title="Table">${icon("table")}</button>
            <button class="tool" type="button" data-toggle-audio title="Audio">${icon("wave")}</button>
            <button class="tool" type="button" data-md="image" title="Add Link or Media">${icon("clip")}</button>
            <button class="tool" type="button" data-toggle-draw title="Markup">${icon("markup")}</button>
          </div>
          <span class="spacer"></span>
          <div class="gg-nt-actions">
            <button class="tool" type="button" data-collab title="Collaborate">${icon("collab")}</button>
            <button class="tool" type="button" data-share title="Share">${icon("share")}</button>
            <button class="tool" type="button" data-note-more title="More">${icon("more")}</button>
          </div>
          <div class="gg-nt-search-wrap" data-search-wrap>
            <button class="tool" type="button" data-toggle-search title="Search">${icon("search")}</button>
            <input class="gg-input" data-search type="search" placeholder="Search" autocomplete="off">
          </div>
          <input type="file" accept="image/*" data-upload hidden>
        </div>
        <div class="gg-nt-scroll" data-editor></div>
        <div class="gg-nt-menu" data-menu></div>
      </main>
      <aside class="gg-nt-aside" data-audio-aside>
        <div class="gg-nt-aside-head">
          <button class="x" type="button" data-close-audio title="Close">${icon("close")}</button>
          <div class="mid">
            <div class="t">Audio Message</div>
            <div class="d" data-audio-meta></div>
          </div>
          <button class="x" type="button" data-audio-more title="More">${icon("more")}</button>
        </div>
        <div class="gg-nt-aside-body" data-audio-transcript></div>
        <div class="gg-nt-aside-foot">
          <div class="timer" data-audio-timer>00:00.00</div>
          <div class="ctrls">
            <button type="button" data-audio-back title="Back 15 seconds">${icon("back15")}</button>
            <button type="button" data-audio-play title="Play">${icon("play")}</button>
            <button type="button" data-audio-fwd title="Forward 15 seconds">${icon("fwd15")}</button>
          </div>
          <div class="row">
            <button type="button" title="Transcript" style="color:#1d1d1f;width:32px;height:32px;display:grid;place-items:center">${icon("bubble")}</button>
            <button class="rec" type="button" data-audio-rec title="Record"></button>
            <button class="done" type="button" data-close-audio>Done</button>
          </div>
        </div>
      </aside>
    </div>
  `;

  const sharedList = root.querySelector("[data-shared-list]");
  const folderList = root.querySelector("[data-folder-list]");
  const noteList = root.querySelector("[data-note-list]");
  const editor = root.querySelector("[data-editor]");
  const search = root.querySelector("[data-search]");
  const uploadInput = root.querySelector("[data-upload]");
  const audioAside = root.querySelector("[data-audio-aside]");
  menuEl = root.querySelector("[data-menu]");

  function persistNow() {
    saveJSON(NOTES_KEY, store);
    api?.emit?.("notes:change", store);
  }

  function schedulePersist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persistNow, 420);
  }

  function allNotesCount() {
    return store.notes.filter((n) => {
      const f = store.folders.find((folder) => folder.id === n.folderId);
      return f && f.kind !== "shared";
    }).length;
  }

  function folderNotes() {
    const needle = query.trim().toLowerCase();
    let notes;
    if (viewMode === "all") {
      notes = store.notes.filter((n) => {
        const f = store.folders.find((folder) => folder.id === n.folderId);
        return f && f.kind !== "shared";
      });
    } else {
      notes = store.notes.filter((note) => note.folderId === activeFolderId);
    }
    return notes
      .filter((note) => {
        if (!needle) return true;
        return `${note.title}\n${note.body}`.toLowerCase().includes(needle);
      })
      .sort(
        (a, b) =>
          Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || new Date(b.updatedAt) - new Date(a.updatedAt)
      );
  }

  function activeNote() {
    return store.notes.find((note) => note.id === activeNoteId) || null;
  }

  function activeFolder() {
    return store.folders.find((f) => f.id === activeFolderId) || store.folders[0];
  }

  function ensureSelection() {
    const notes = folderNotes();
    if (activeNote() && notes.some((n) => n.id === activeNoteId)) return;
    activeNoteId = notes[0]?.id || null;
  }

  function closeMenu() {
    menuEl.classList.remove("open");
    menuEl.innerHTML = "";
  }

  function openMenu(anchor, items) {
    const rect = anchor.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    menuEl.innerHTML = items
      .map((item) => `<button type="button" class="${item.danger ? "danger" : ""}" data-menu-act="${esc(item.id)}">${esc(item.label)}</button>`)
      .join("");
    menuEl.classList.add("open");
    menuEl.style.top = `${rect.bottom - rootRect.top + 4}px`;
    menuEl.style.left = `${Math.min(rect.left - rootRect.left, rootRect.width - 180)}px`;
  }

  function renderFolders() {
    const shared = store.folders.filter((f) => f.kind === "shared");
    const icloud = store.folders.filter((f) => f.kind !== "shared");
    const allCount = allNotesCount();

    sharedList.innerHTML = shared
      .map((folder) => {
        const count = store.notes.filter((n) => n.folderId === folder.id).length;
        const active = viewMode === "folder" && folder.id === activeFolderId;
        return `
          <button type="button" class="gg-nt-fitem ${active ? "active" : ""}" data-folder="${esc(folder.id)}">
            <span class="ico">${icon("shared")}</span>
            <span class="lbl">${esc(folder.name)}</span>
            <span class="n">${count}</span>
          </button>`;
      })
      .join("");

    folderList.innerHTML =
      `<button type="button" class="gg-nt-fitem ${viewMode === "all" ? "active" : ""}" data-all-icloud>
        <span class="ico">${icon("allCloud")}</span>
        <span class="lbl">All iCloud</span>
        <span class="n">${allCount}</span>
      </button>` +
      icloud
        .map((folder) => {
          const count = store.notes.filter((note) => note.folderId === folder.id).length;
          const active = viewMode === "folder" && folder.id === activeFolderId;
          return `
          <button type="button" class="gg-nt-fitem ${active ? "active" : ""}" data-folder="${esc(folder.id)}">
            <span class="ico">${icon("folder")}</span>
            <span class="lbl">${esc(folder.name)}</span>
            <span class="n">${count}</span>
          </button>`;
        })
        .join("");
  }

  function renderNotes() {
    const notes = folderNotes();
    const folder = activeFolder();
    const title = viewMode === "all" ? "All iCloud" : folder?.name || "Notes";
    root.querySelector("[data-list-title]").textContent = title;
    root.querySelector("[data-list-sub]").textContent = `${notes.length} note${notes.length === 1 ? "" : "s"}`;

    if (!notes.length) {
      noteList.innerHTML = `<div class="gg-nt-empty">No Notes</div>`;
      return;
    }

    const groups = [];
    const map = new Map();
    notes.forEach((note) => {
      const g = groupLabel(note.updatedAt, note.pinned);
      if (!map.has(g)) {
        map.set(g, []);
        groups.push(g);
      }
      map.get(g).push(note);
    });

    noteList.innerHTML = groups
      .map((label) => {
        const items = map.get(label);
        return `
        <div class="gg-nt-group">${esc(label)}</div>
        ${items
          .map((note) => {
            const thumb = note.thumb
              ? `<img class="thumb" src="${esc(note.thumb)}" alt="" loading="lazy">`
              : note.art
                ? `<div class="thumb" style="background:radial-gradient(circle at 40% 40%,#ffe566,#ff9f0a)"></div>`
                : "";
            return `
          <button type="button" class="gg-nt-row ${note.id === activeNoteId ? "active" : ""}" data-note="${esc(note.id)}">
            <span>
              <span class="ttl">${note.locked ? `<span class="lk">${icon("lock")}</span>` : ""}${esc(noteTitle(note))}</span>
              <span class="meta"><span class="when">${esc(formatListDate(note.updatedAt))}</span><span class="prev">${esc(previewText(note))}</span></span>
            </span>
            ${thumb}
          </button>`;
          })
          .join("")}`;
      })
      .join("");
  }

  function bindInkCanvas(canvas, note) {
    const ctx = canvas.getContext("2d");
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#007aff";
      ctx.lineWidth = 2.2;
      if (note.ink) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
        img.src = note.ink;
      }
    };
    resize();

    const pt = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    canvas.onpointerdown = (e) => {
      drawing = true;
      lastPt = pt(e);
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (!drawing || !lastPt) return;
      const p = pt(e);
      ctx.beginPath();
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastPt = p;
    };
    const end = () => {
      if (!drawing) return;
      drawing = false;
      lastPt = null;
      note.ink = canvas.toDataURL("image/png");
      note.updatedAt = nowISO();
      schedulePersist();
      renderNotes();
    };
    canvas.onpointerup = end;
    canvas.onpointercancel = end;

    const clearBtn = editor.querySelector("[data-clear-ink]");
    if (clearBtn) {
      clearBtn.onclick = () => {
        const rect = canvas.getBoundingClientRect();
        ctx.clearRect(0, 0, rect.width, rect.height);
        note.ink = null;
        note.updatedAt = nowISO();
        schedulePersist();
        renderNotes();
      };
    }
  }

  function syncAudioUi(note) {
    const audio = note?.audio;
    audioAside.classList.toggle("open", Boolean(audioOpen && audio));
    root.querySelector("[data-toggle-audio]")?.classList.toggle("on", Boolean(audioOpen && audio));
    if (!audio) return;
    root.querySelector("[data-audio-meta]").textContent = `${formatShortDateTime(audio.recordedAt)} · ${formatDuration(audio.duration)}`;
    root.querySelector("[data-audio-transcript]").innerHTML = renderTranscriptHtml(audio.transcript || note.body);
    root.querySelector("[data-audio-timer]").textContent = formatTimer(audio.position || 0);
    const playBtn = root.querySelector("[data-audio-play]");
    if (playBtn) playBtn.innerHTML = audioPlaying ? icon("pause") : icon("play");
  }

  function renderEditor() {
    const note = activeNote();
    root.querySelectorAll("[data-md], [data-toggle-draw], [data-toggle-audio], [data-note-more], [data-share], [data-collab]").forEach((b) => {
      b.disabled = !note;
    });

    if (!note) {
      editor.innerHTML = `<div class="gg-nt-empty">Select a note or create a new one.</div>`;
      audioOpen = false;
      syncAudioUi(null);
      return;
    }

    if (note.locked) {
      editor.innerHTML = `
        <div class="gg-nt-empty">
          <div style="font-size:28px;margin-bottom:8px;color:rgba(60,60,67,.35)">${icon("lock")}</div>
          <div style="font-weight:650;margin-bottom:4px">This note is locked</div>
          <div style="font-size:12px">Unlock from the More menu to view and edit.</div>
        </div>`;
      audioOpen = false;
      syncAudioUi(null);
      return;
    }

    if (note.audio && audioOpen === false && activeNoteId === note.id) {
      /* keep user preference */
    }

    const art =
      note.art === "supernova"
        ? `<div class="gg-nt-art">
            <div class="stars"><span style="top:12px;left:18px">✦</span><span style="top:28px;right:40px">✧</span><span style="bottom:20px;left:48px">✦</span></div>
            <div class="sun"></div>
            <div class="banner">SUPERNOVAE</div>
          </div>`
        : "";

    const audioCard = note.audio
      ? `<div class="gg-nt-audio-card" data-open-audio>
          <div class="ah"><span class="t">${esc(note.audio.title || "Audio Message")}</span><span class="d">${esc(formatEditorDate(note.audio.recordedAt))}</span></div>
          <div class="prog">${esc(formatDuration(note.audio.position))} / ${esc(formatDuration(note.audio.duration))}</div>
          <div class="ctrls">
            <button type="button" data-audio-back>${icon("back15")}</button>
            <button type="button" data-audio-play>${audioPlaying ? icon("pause") : icon("play")}</button>
            <button type="button" data-audio-fwd>${icon("fwd15")}</button>
          </div>
          <div class="snip">${esc((note.audio.transcript || note.body).replace(/\*\*/g, "").replace(/\n+/g, " "))}</div>
        </div>`
      : "";

    editor.innerHTML = `
      <div class="gg-nt-date">${esc(formatEditorDate(note.updatedAt))}</div>
      <input class="gg-nt-title" data-title value="${esc(note.title)}" placeholder="Title" spellcheck="true">
      ${art}
      <textarea class="gg-nt-body ${note.handwritten ? "hand" : ""}" data-body spellcheck="true" placeholder="Start writing…">${esc(note.body)}</textarea>
      ${note.ink ? `<img class="gg-nt-ink" src="${note.ink}" alt="Ink">` : ""}
      ${audioCard}
      <div class="gg-nt-draw ${drawOpen ? "open" : ""}" data-draw-wrap>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:11px;color:rgba(60,60,67,.45)">Markup</span>
          <button type="button" data-clear-ink style="color:#007aff;font-size:12px">Clear</button>
        </div>
        <canvas class="gg-nt-canvas" data-ink-canvas></canvas>
      </div>
    `;

    root.querySelector("[data-toggle-draw]")?.classList.toggle("on", drawOpen);
    if (drawOpen) {
      const canvas = editor.querySelector("[data-ink-canvas]");
      if (canvas) bindInkCanvas(canvas, note);
    }
    syncAudioUi(note);
  }

  function render() {
    ensureSelection();
    root.querySelector("[data-side]")?.classList.toggle("collapsed", !sideOpen);
    renderFolders();
    renderNotes();
    renderEditor();
  }

  function createNote() {
    let folder = activeFolder();
    if (viewMode === "all" || folder?.kind === "shared") {
      folder = store.folders.find((f) => f.kind === "notes") || store.folders[0];
      activeFolderId = folder.id;
      viewMode = "folder";
    }
    const created = {
      id: uid("note"),
      folderId: activeFolderId,
      title: "New Note",
      body: "",
      pinned: false,
      updatedAt: nowISO(),
      ink: null,
    };
    store.notes.unshift(created);
    activeNoteId = created.id;
    persistNow();
    render();
    root.querySelector("[data-title]")?.focus();
  }

  function deleteActiveNote() {
    const note = activeNote();
    if (!note) return;
    store.notes = store.notes.filter((item) => item.id !== note.id);
    activeNoteId = null;
    audioOpen = false;
    persistNow();
    showDesktopToast("Note deleted");
    render();
  }

  function applyMarkdown(action) {
    const ta = root.querySelector("[data-body]");
    if (!ta) return;
    if (action === "h1") insertAtCursor(ta, "# ", "", "Heading");
    else if (action === "check") insertAtCursor(ta, "- [ ] ", "", "Task");
    else if (action === "table") insertAtCursor(ta, "\n| Column | Column |\n| --- | --- |\n| Cell | Cell |\n", "", "");
    else if (action === "image") {
      uploadInput.click();
    }
  }

  function nudgeAudio(delta) {
    const note = activeNote();
    if (!note?.audio) return;
    note.audio.position = Math.max(0, Math.min(note.audio.duration, (note.audio.position || 0) + delta));
    schedulePersist();
    syncAudioUi(note);
    const cardProg = editor.querySelector(".gg-nt-audio-card .prog");
    if (cardProg) cardProg.textContent = `${formatDuration(note.audio.position)} / ${formatDuration(note.audio.duration)}`;
  }

  root.addEventListener("click", (event) => {
    if (!event.target.closest("[data-menu]") && !event.target.closest("[data-list-more]") && !event.target.closest("[data-note-more]")) {
      closeMenu();
    }

    const folder = event.target.closest("[data-folder]");
    if (folder) {
      activeFolderId = folder.dataset.folder;
      viewMode = "folder";
      activeNoteId = null;
      drawOpen = false;
      audioOpen = false;
      render();
      return;
    }
    if (event.target.closest("[data-all-icloud]")) {
      viewMode = "all";
      activeNoteId = null;
      drawOpen = false;
      audioOpen = false;
      render();
      return;
    }
    const note = event.target.closest("[data-note]");
    if (note) {
      activeNoteId = note.dataset.note;
      drawOpen = false;
      const n = activeNote();
      audioOpen = Boolean(n?.audio);
      render();
      return;
    }
    if (event.target.closest("[data-toggle-side]")) {
      sideOpen = !sideOpen;
      render();
      return;
    }
    if (event.target.closest("[data-new-note]")) {
      createNote();
      return;
    }
    if (event.target.closest("[data-toggle-search]")) {
      searchOpen = !searchOpen;
      root.querySelector("[data-search-wrap]")?.classList.toggle("open", searchOpen);
      if (searchOpen) search.focus();
      return;
    }
    if (event.target.closest("[data-toggle-draw]")) {
      drawOpen = !drawOpen;
      renderEditor();
      return;
    }
    if (event.target.closest("[data-close-audio]")) {
      audioOpen = false;
      audioPlaying = false;
      renderEditor();
      return;
    }
    if (event.target.closest("[data-audio-back]")) {
      nudgeAudio(-15);
      return;
    }
    if (event.target.closest("[data-audio-fwd]")) {
      nudgeAudio(15);
      return;
    }
    if (event.target.closest("[data-audio-play]")) {
      const n = activeNote();
      if (!n?.audio) return;
      audioPlaying = !audioPlaying;
      syncAudioUi(n);
      const cardBtn = editor.querySelector(".gg-nt-audio-card [data-audio-play]");
      if (cardBtn) cardBtn.innerHTML = audioPlaying ? icon("pause") : icon("play");
      return;
    }
    if (event.target.closest("[data-audio-rec]")) {
      showDesktopToast("Recording…");
      return;
    }
    if (event.target.closest("[data-toggle-audio]") || event.target.closest("[data-open-audio]")) {
      const n = activeNote();
      if (!n) return;
      if (!n.audio) {
        n.audio = {
          title: "Audio Message",
          recordedAt: nowISO(),
          duration: 0,
          position: 0,
          transcript: n.body || "",
        };
        schedulePersist();
      }
      audioOpen = true;
      renderEditor();
      return;
    }
    if (event.target.closest("[data-share]") || event.target.closest("[data-collab]")) {
      showDesktopToast("Sharing is unavailable in this demo");
      return;
    }
    const md = event.target.closest("[data-md]");
    if (md) {
      applyMarkdown(md.dataset.md);
      return;
    }
    if (event.target.closest("[data-new-folder]")) {
      const entered = window.prompt("Folder name:", "New Folder");
      const name = entered?.trim();
      if (!name) return;
      const f = { id: uid("folder"), name, kind: "custom" };
      store.folders.push(f);
      activeFolderId = f.id;
      viewMode = "folder";
      activeNoteId = null;
      persistNow();
      render();
      return;
    }
    if (event.target.closest("[data-list-more]")) {
      openMenu(event.target.closest("[data-list-more]"), [
        { id: "pin", label: "Pin Selected Note" },
        { id: "lock", label: "Lock Selected Note" },
        { id: "delete", label: "Delete Note", danger: true },
      ]);
      return;
    }
    if (event.target.closest("[data-note-more]")) {
      const n = activeNote();
      openMenu(event.target.closest("[data-note-more]"), [
        { id: "pin", label: n?.pinned ? "Unpin" : "Pin Note" },
        { id: "lock", label: n?.locked ? "Unlock" : "Lock Note" },
        { id: "delete", label: "Delete", danger: true },
      ]);
      return;
    }
    const act = event.target.closest("[data-menu-act]");
    if (act) {
      const id = act.dataset.menuAct;
      const n = activeNote();
      closeMenu();
      if (!n) return;
      if (id === "pin") {
        n.pinned = !n.pinned;
        n.updatedAt = nowISO();
        persistNow();
        render();
      } else if (id === "lock") {
        n.locked = !n.locked;
        n.updatedAt = nowISO();
        persistNow();
        render();
      } else if (id === "delete") {
        deleteActiveNote();
      }
    }
  });

  root.addEventListener("input", (event) => {
    const title = event.target.closest("[data-title]");
    const body = event.target.closest("[data-body]");
    const note = activeNote();
    if (!note || (!title && !body)) return;
    if (title) note.title = title.value;
    if (body) note.body = body.value;
    note.updatedAt = nowISO();
    schedulePersist();
    renderFolders();
    renderNotes();
    const dateEl = editor.querySelector(".gg-nt-date");
    if (dateEl) dateEl.textContent = formatEditorDate(note.updatedAt);
  });

  uploadInput.addEventListener("change", () => {
    const file = uploadInput.files?.[0];
    uploadInput.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const note = activeNote();
      const ta = root.querySelector("[data-body]");
      if (!ta || !note) return;
      insertAtCursor(ta, `\n![${file.name}](${reader.result})\n`, "", "");
      note.thumb = reader.result;
      note.photoCount = (note.photoCount || 0) + 1;
      schedulePersist();
      renderNotes();
    };
    reader.readAsDataURL(file);
  });

  search.addEventListener("input", () => {
    query = search.value;
    activeNoteId = null;
    render();
  });

  render();
}
