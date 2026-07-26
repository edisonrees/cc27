import { esc, loadJSON, saveJSON, uid, openDesktopApp, showDesktopToast, ensureStyle } from "./shared.js";

const STORE_KEY = "gg-contacts-v3";

const AVATAR_COLORS = [
  "linear-gradient(145deg,#5ac8fa,#007aff)",
  "linear-gradient(145deg,#ff9f0a,#ff453a)",
  "linear-gradient(145deg,#bf5af2,#5e5ce6)",
  "linear-gradient(145deg,#30d158,#34c759)",
  "linear-gradient(145deg,#ff375f,#ff2d55)",
  "linear-gradient(145deg,#64d2ff,#0a84ff)",
  "linear-gradient(145deg,#ffd60a,#ff9f0a)",
  "linear-gradient(145deg,#ac8e68,#8e8e93)",
];

const STYLE = `
.gg-ct{width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:#1d1d1f;font-size:12px;line-height:1.25;background:#fff}
.gg-ct *{box-sizing:border-box}
.gg-ct button,.gg-ct input,.gg-ct select,.gg-ct textarea{font:inherit;color:inherit}
.gg-ct button{border:0;cursor:pointer;background:transparent}
.gg-ct-groups{
  width:196px;flex:0 0 196px;display:flex;flex-direction:column;min-width:0;padding:8px 8px 8px;
  background:rgba(242,242,246,.78);border-right:1px solid rgba(0,0,0,.1);
  backdrop-filter:blur(28px) saturate(170%);-webkit-backdrop-filter:blur(28px) saturate(170%);
}
.gg-ct-search{
  height:28px;width:100%;padding:0 10px 0 28px;border-radius:8px;font-size:12px;margin-bottom:8px;flex:0 0 auto;
  background:rgba(0,0,0,.05);border:0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);color:#1d1d1f;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%238e8e93' stroke-width='1.6'%3E%3Ccircle cx='5' cy='5' r='3.5'/%3E%3Cpath d='M8 8l2.5 2.5'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:9px 50%;
}
.gg-ct-gscroll{flex:1;min-height:0;overflow:auto;padding-bottom:4px}
.gg-ct-glabel{
  margin:10px 8px 4px;font-size:11px;font-weight:600;color:rgba(60,60,67,.48);
  display:flex;align-items:center;gap:4px;
}
.gg-ct-glabel .chev{font-size:9px;opacity:.7}
.gg-ct-gitem{
  width:100%;display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:8px;
  font-size:12px;text-align:left;color:#1d1d1f;min-height:28px;margin-bottom:1px;
}
.gg-ct-gitem:hover{background:rgba(0,0,0,.05)}
.gg-ct-gitem.active{background:rgba(0,0,0,.08);font-weight:600}
.gg-ct-gitem .ico{
  width:18px;height:18px;flex:0 0 auto;display:grid;place-items:center;font-size:13px;line-height:1;
}
.gg-ct-gitem .lbl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-ct-gitem .n{
  margin-left:auto;min-width:18px;height:18px;padding:0 6px;border-radius:999px;
  font-size:11px;color:rgba(60,60,67,.55);font-variant-numeric:tabular-nums;
  display:inline-grid;place-items:center;background:rgba(0,0,0,.06);
}
.gg-ct-gitem .n:empty,.gg-ct-gitem .n.zero{display:none}
.gg-ct-gdiv{height:1px;margin:8px 6px;background:rgba(0,0,0,.08)}
.gg-ct-gfoot{flex:0 0 auto;padding-top:6px;display:flex;align-items:center}
.gg-ct-gfoot .add{
  width:26px;height:26px;border-radius:7px;background:rgba(255,255,255,.85);
  box-shadow:0 0 0 0.5px rgba(0,0,0,.12),0 1px 2px rgba(0,0,0,.06);
  display:grid;place-items:center;font-size:16px;line-height:1;color:#1d1d1f;font-weight:400;
}
.gg-ct-gfoot .add:hover{background:#fff}
.gg-ct-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff}
.gg-ct-toolbar{
  height:44px;min-height:44px;display:flex;align-items:center;gap:4px;padding:0 10px 0 8px;
  border-bottom:1px solid rgba(0,0,0,.08);flex:0 0 auto;
  background:rgba(246,246,248,.88);
  backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);
}
.gg-ct-toolbar .gg-icon-btn{
  width:28px;height:28px;border-radius:6px;color:#636366;font-size:14px;
  display:grid;place-items:center;
}
.gg-ct-toolbar .gg-icon-btn:hover{background:rgba(0,0,0,.06)}
.gg-ct-toolbar .gg-icon-btn:disabled{opacity:.32}
.gg-ct-toolbar .nav{display:flex;align-items:center;gap:0}
.gg-ct-toolbar .ttl-wrap{
  flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:0 8px;text-align:center;
}
.gg-ct-toolbar .ttl{font-size:13px;font-weight:650;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.gg-ct-toolbar .tsub{font-size:11px;color:rgba(60,60,67,.48);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.gg-ct-toolbar .acts{display:flex;align-items:center;gap:2px;flex:0 0 auto}
.gg-ct-toolbar .vdiv{width:1px;height:16px;background:rgba(0,0,0,.12);margin:0 4px}
.gg-ct-toolbar .edit-btn{
  height:26px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:600;color:#007aff;
}
.gg-ct-toolbar .edit-btn:hover{background:rgba(0,122,255,.08)}
.gg-ct-toolbar .done-btn{
  height:26px;padding:0 12px;border-radius:6px;font-size:12px;font-weight:650;
  background:#007aff;color:#fff;
}
.gg-ct-body{flex:1;min-height:0;display:flex;overflow:hidden}
.gg-ct-list{
  width:228px;flex:0 0 228px;display:flex;flex-direction:column;min-width:0;
  border-right:1px solid rgba(0,0,0,.1);background:#fff;position:relative;
}
.gg-ct-list-body{flex:1;min-height:0;overflow:auto;padding:2px 0 18px}
.gg-ct-letter{
  position:sticky;top:0;z-index:1;padding:6px 14px 4px;font-size:12px;font-weight:700;
  color:rgba(60,60,67,.45);background:#fff;border-bottom:1px solid rgba(0,0,0,.06);
}
.gg-ct-row{
  width:calc(100% - 8px);margin:1px 4px;display:flex;align-items:center;gap:10px;
  padding:6px 10px;text-align:left;border-radius:8px;
}
.gg-ct-row:hover{background:rgba(0,0,0,.04)}
.gg-ct-row.active{background:rgba(0,0,0,.08)}
.gg-ct-row .av{
  width:30px;height:30px;border-radius:50%;flex:0 0 auto;overflow:hidden;
  display:grid;place-items:center;font-size:11px;font-weight:700;color:#fff;
}
.gg-ct-row .av img{width:100%;height:100%;object-fit:cover}
.gg-ct-row .nm{font-size:12px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.gg-ct-row .star{margin-left:auto;color:#ffd60a;font-size:12px;flex:0 0 auto}
.gg-ct-index{
  position:absolute;right:1px;top:4px;bottom:8px;width:14px;display:flex;flex-direction:column;
  align-items:center;justify-content:space-evenly;pointer-events:auto;z-index:3;
}
.gg-ct-index button{font-size:8px;line-height:1;padding:0;color:#007aff;font-weight:600;opacity:.85}
.gg-ct-index button:hover{opacity:1}
.gg-ct-detail{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff}
.gg-ct-scroll{flex:1;min-height:0;overflow:auto;padding:18px 28px 36px}
.gg-ct-card{max-width:520px;margin:0 auto}
.gg-ct-hero{display:flex;align-items:center;gap:16px;margin-bottom:14px}
.gg-ct-photo{
  width:92px;height:92px;border-radius:50%;overflow:hidden;padding:0;flex:0 0 auto;
  display:grid;place-items:center;font-size:28px;font-weight:650;color:#fff;
  background:linear-gradient(145deg,#5ac8fa,#007aff);border:0;
}
.gg-ct-photo img{width:100%;height:100%;object-fit:cover}
.gg-ct-hero-text{min-width:0;flex:1}
.gg-ct-name{margin:0;font-size:24px;font-weight:700;letter-spacing:-.03em;line-height:1.15}
.gg-ct-age{margin:6px 0 0;font-size:13px;color:rgba(60,60,67,.55)}
.gg-ct-actions{display:flex;gap:14px;align-items:center;margin:4px 0 16px;padding-left:2px}
.gg-ct-act{
  width:40px;height:40px;border-radius:50%;display:grid;place-items:center;
  color:#fff;font-size:16px;line-height:1;flex:0 0 auto;
  box-shadow:0 1px 2px rgba(0,0,0,.08);
}
.gg-ct-act:hover{filter:brightness(1.06)}
.gg-ct-act.msg,.gg-ct-act.mail{background:#007aff}
.gg-ct-act.phone,.gg-ct-act.video{background:#34c759}
.gg-ct-act.more{background:rgba(120,120,128,.24);color:#1d1d1f}
.gg-ct-event{
  position:relative;display:flex;gap:10px;align-items:flex-start;
  padding:10px 28px 10px 12px;border-radius:12px;margin-bottom:14px;
  background:rgba(120,120,128,.12);
}
.gg-ct-event .cal{
  width:28px;height:28px;border-radius:7px;flex:0 0 auto;margin-top:1px;
  background:#ff3b30;color:#fff;display:grid;place-items:center;font-size:14px;
}
.gg-ct-event .body{min-width:0;flex:1}
.gg-ct-event .line1{font-size:12px;font-weight:600;line-height:1.35}
.gg-ct-event .line1 .k{font-weight:700}
.gg-ct-event .line2{font-size:11px;color:rgba(60,60,67,.55);margin-top:2px}
.gg-ct-event .x{
  position:absolute;top:6px;right:8px;width:18px;height:18px;border-radius:50%;
  color:rgba(60,60,67,.45);font-size:12px;display:grid;place-items:center;
}
.gg-ct-event .x:hover{background:rgba(0,0,0,.06);color:#1d1d1f}
.gg-ct-section{border-top:1px solid rgba(0,0,0,.08);padding:4px 0}
.gg-ct-info{
  display:grid;grid-template-columns:22px 52px 1fr auto;gap:6px 8px;align-items:start;
  padding:10px 2px;border-bottom:1px solid rgba(0,0,0,.06);
}
.gg-ct-info:last-child{border-bottom:0}
.gg-ct-info .fi{color:rgba(60,60,67,.45);font-size:13px;line-height:1.2;padding-top:1px;text-align:center}
.gg-ct-info .fl{color:rgba(60,60,67,.55);font-size:12px;padding-top:1px}
.gg-ct-info .fv{font-size:13px;color:#1d1d1f;word-break:break-word;line-height:1.35}
.gg-ct-info .fv.multi{white-space:pre-wrap}
.gg-ct-map{
  width:52px;height:52px;border-radius:8px;flex:0 0 auto;overflow:hidden;
  box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.12);position:relative;
  background:
    linear-gradient(90deg,transparent 48%,rgba(255,255,255,.35) 48%,rgba(255,255,255,.35) 52%,transparent 52%),
    linear-gradient(0deg,transparent 48%,rgba(255,255,255,.3) 48%,rgba(255,255,255,.3) 52%,transparent 52%),
    linear-gradient(135deg,#b8e0c0 0%,#8bc99a 35%,#c9e4a8 70%,#a8d4b0 100%);
}
.gg-ct-map::after{
  content:"";position:absolute;left:50%;top:42%;width:8px;height:8px;border-radius:50% 50% 50% 0;
  background:#ff3b30;transform:translate(-50%,-50%) rotate(-45deg);
  box-shadow:0 1px 2px rgba(0,0,0,.25);
}
.gg-ct-map.work{
  background:
    linear-gradient(90deg,transparent 40%,rgba(255,255,255,.25) 40%,rgba(255,255,255,.25) 44%,transparent 44%),
    linear-gradient(0deg,transparent 55%,rgba(255,255,255,.2) 55%,rgba(255,255,255,.2) 58%,transparent 58%),
    radial-gradient(circle at 55% 48%,#7cb342 0 18%,transparent 19%),
    linear-gradient(160deg,#9ccc65,#aed581 40%,#c5e1a5 100%);
  border-radius:50%;
}
.gg-ct-family{padding:12px 2px 4px}
.gg-ct-family .fh{
  display:flex;align-items:center;gap:8px;font-size:12px;color:rgba(60,60,67,.55);margin-bottom:10px;
}
.gg-ct-family .fh .fi{font-size:13px}
.gg-ct-fam-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.gg-ct-fam-av{
  width:44px;height:44px;border-radius:50%;overflow:hidden;padding:0;
  display:grid;place-items:center;font-size:12px;font-weight:700;color:#fff;
  box-shadow:0 0 0 0.5px rgba(0,0,0,.08);
}
.gg-ct-fam-av img{width:100%;height:100%;object-fit:cover}
.gg-ct-empty{height:100%;display:grid;place-items:center;color:rgba(60,60,67,.45);font-size:12px;padding:24px;text-align:center}
.gg-ct-edit-grid{display:flex;flex-direction:column;max-width:440px;margin:0 auto}
.gg-ct-rowfield{
  display:grid;grid-template-columns:88px 1fr;gap:4px 10px;align-items:center;padding:8px 0;
  font-size:12px;border-bottom:1px solid rgba(0,0,0,.06);
}
.gg-ct-rowfield .lbl{
  color:#007aff;font-size:12px;text-align:right;text-transform:lowercase;
  display:inline-flex;align-items:center;justify-content:flex-end;gap:2px;
}
.gg-ct-rowfield .lbl:not(:empty)::after{content:"▾";font-size:9px;opacity:.7}
.gg-ct-rowfield input.gg-input, .gg-ct-rowfield textarea.gg-textarea{
  border:0;outline:none;background:transparent;padding:0;font-size:13px;width:100%;
}
.gg-ct-rowfield textarea.gg-textarea{resize:vertical;min-height:40px}
.gg-ct-edit-top{display:flex;flex-direction:column;align-items:center;text-align:center;margin-bottom:12px}
@media (max-width:760px){
  .gg-ct-groups{width:148px;flex-basis:148px}
  .gg-ct-list{width:180px;flex-basis:180px}
  .gg-ct-scroll{padding:12px 14px 24px}
  .gg-ct-hero{flex-direction:column;align-items:flex-start;text-align:left}
  .gg-ct-toolbar .ttl-wrap{display:none}
}
`;

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split("");

const ICO = {
  siri: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 4.5h10v7.5H2z" stroke="#007aff" stroke-width="1.3"/><path d="M4.5 4.5V3a2.5 2.5 0 015 0v1.5" stroke="#007aff" stroke-width="1.3"/></svg>`,
  recents: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="5" r="2.4" stroke="#ff3b30" stroke-width="1.3"/><path d="M2.5 12c1.2-2.2 2.8-3.2 4.5-3.2S10.3 9.8 11.5 12" stroke="#ff3b30" stroke-width="1.3" stroke-linecap="round"/><circle cx="10.5" cy="10.5" r="2.6" fill="#ff3b30"/><path d="M10.5 9.2v1.5l.9.6" stroke="#fff" stroke-width="1" stroke-linecap="round"/></svg>`,
  fav: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1.6l1.6 3.3 3.6.5-2.6 2.6.6 3.6L7 9.9l-3.2 1.7.6-3.6L1.8 5.4l3.6-.5L7 1.6z" stroke="#ffd60a" fill="#ffd60a" stroke-width="0.6"/></svg>`,
  events: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="2.5" width="11" height="10" rx="1.5" stroke="#ff3b30" stroke-width="1.3"/><path d="M1.5 5.5h11M4.5 1.5v2M9.5 1.5v2" stroke="#ff3b30" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  friends: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="5" r="2.4" stroke="#ff2d55" stroke-width="1.3"/><path d="M2.5 12c1.2-2.2 2.8-3.2 4.5-3.2S10.3 9.8 11.5 12" stroke="#ff2d55" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  family: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 6.5L7 2.5l4.5 4V12H2.5V6.5z" stroke="#ff9f0a" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
  business: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="2" y="4" width="10" height="8" rx="1" stroke="#007aff" stroke-width="1.3"/><path d="M5 12V8h4v4M4.5 4V3h5v1" stroke="#007aff" stroke-width="1.3"/></svg>`,
  work: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="5" width="11" height="7.5" rx="1.2" stroke="#30b0c7" stroke-width="1.3"/><path d="M4.5 5V3.8A1.3 1.3 0 015.8 2.5h2.4A1.3 1.3 0 019.5 3.8V5" stroke="#30b0c7" stroke-width="1.3"/></svg>`,
  shared: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="5" cy="5" r="2" stroke="#bf5af2" stroke-width="1.2"/><circle cx="9.5" cy="5.5" r="1.7" stroke="#bf5af2" stroke-width="1.2"/><path d="M1.8 12c.9-1.7 2.1-2.5 3.4-2.5s2.4.7 3.2 2.2M8.2 11.5c.6-1 1.4-1.5 2.3-1.5.7 0 1.3.3 1.8.9" stroke="#bf5af2" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  archive: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="2.5" width="11" height="3" rx="0.8" stroke="#a2845e" stroke-width="1.3"/><path d="M2.5 5.5h9v6h-9z" stroke="#a2845e" stroke-width="1.3"/><path d="M5.5 8h3" stroke="#a2845e" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  trash: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 4.5h8l-.7 7.2a1 1 0 01-1 .8H4.7a1 1 0 01-1-.8L3 4.5zM2 4.5h10M5.5 4.5V3h3v1.5" stroke="#8e8e93" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  phone: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3.2 2.8c.4-.4 1-.4 1.4 0l1.2 1.2c.3.3.4.8.2 1.2L5.5 6.2a7.5 7.5 0 002.3 2.3l1-0.5c.4-.2.9-.1 1.2.2l1.2 1.2c.4.4.4 1 0 1.4l-.7.7c-.4.4-1 .6-1.5.5C6.2 11.5 2.5 7.8 2 5c-.1-.5.1-1.1.5-1.5l.7-.7z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  email: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="3" width="11" height="8" rx="1.2" stroke="currentColor" stroke-width="1.2"/><path d="M2 3.8l5 3.6 5-3.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  home: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 6.5L7 2.5l4.5 4V12H2.5V6.5z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  briefcase: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="5" width="11" height="7" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M4.5 5V3.8A1.2 1.2 0 015.7 2.6h2.6A1.2 1.2 0 019.5 3.8V5" stroke="currentColor" stroke-width="1.2"/></svg>`,
  people: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="5" cy="5" r="2" stroke="currentColor" stroke-width="1.2"/><circle cx="9.5" cy="5.5" r="1.6" stroke="currentColor" stroke-width="1.2"/><path d="M1.8 12c.9-1.7 2.1-2.5 3.4-2.5s2.4.7 3.2 2.2M8.2 11.5c.6-1 1.4-1.5 2.3-1.5.7 0 1.3.3 1.8.9" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  msg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 3.5h10a1.5 1.5 0 011.5 1.5v5A1.5 1.5 0 0113 11.5H7.5L4 14v-2.5H3A1.5 1.5 0 011.5 10V5A1.5 1.5 0 013 3.5z" fill="#fff"/></svg>`,
  call: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4.1 3.2c.4-.4 1.1-.4 1.5 0l1.3 1.3c.4.4.4.9.2 1.3L6.5 7a8.2 8.2 0 002.5 2.5l1.2-.6c.4-.2 1-.1 1.3.2l1.3 1.3c.4.4.4 1.1 0 1.5l-.8.8c-.4.4-1.1.6-1.7.5-2.9-.5-6.8-4.4-7.3-7.3-.1-.6.1-1.3.5-1.7l.8-.8z" fill="#fff"/></svg>`,
  video: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1.5" y="4" width="8.5" height="8" rx="1.5" fill="#fff"/><path d="M11 6.5l3.2-1.8v6.6L11 9.5V6.5z" fill="#fff"/></svg>`,
  mailw: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="3.5" width="12" height="9" rx="1.5" fill="#fff"/><path d="M2.5 4.5L8 8.5l5.5-4" stroke="#007aff" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  more: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="4" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="12" cy="8" r="1.3" fill="currentColor"/></svg>`,
  cal: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="2" y="2.5" width="10" height="9.5" rx="1.2" fill="#fff"/><path d="M2 5.5h10" stroke="#ff3b30" stroke-width="1.2"/><path d="M4.5 1.8v2M9.5 1.8v2" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></svg>`,
};

function emptyContact(partial = {}) {
  return {
    id: uid("contact"),
    firstName: "",
    lastName: "",
    company: "",
    photo: "",
    avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    phones: [{ label: "mobile", value: "" }],
    emails: [{ label: "home", value: "" }],
    addresses: [{ label: "home", street: "", city: "", region: "", postal: "", country: "United States" }],
    birthday: "",
    notes: "",
    relationships: [],
    groups: ["Friends"],
    favorite: false,
    recent: false,
    suggested: false,
    archived: false,
    trashed: false,
    upcomingEvent: null,
    ...partial,
  };
}

function seedStore() {
  return {
    groups: ["Friends", "Family", "Business", "Work", "Shared Family"],
    eventDismissed: {},
    contacts: [
      emptyContact({
        id: "c-john",
        firstName: "John",
        lastName: "Appleseed",
        company: "Apple",
        avatarColor: "linear-gradient(145deg,#5ac8fa,#007aff)",
        phones: [{ label: "mobile", value: "+1 (408) 555-0941" }],
        emails: [{ label: "home", value: "j.appleseed@icloud.com" }],
        addresses: [
          { label: "home", street: "1 Infinite Loop", city: "Cupertino", region: "CA", postal: "95014", country: "United States" },
          { label: "work", street: "One Apple Park Way", city: "Cupertino", region: "CA", postal: "95014", country: "United States" },
        ],
        birthday: "1976-04-01",
        notes: "",
        relationships: [
          { label: "wife", name: "Jane Appleseed", id: "c-jane" },
          { label: "daughter", name: "Emily Appleseed", id: "c-emily" },
          { label: "son", name: "David Appleseed", id: "c-david" },
        ],
        groups: ["Friends", "Family"],
        favorite: true,
        recent: true,
        suggested: true,
        upcomingEvent: {
          title: "Lunch w. John",
          when: "Saturday, August 6 · 18:00–20:30",
          place: "Dumpling Time · 11 Division St, San Francisco, CA",
        },
      }),
      emptyContact({
        id: "c-tim",
        firstName: "Tim",
        lastName: "Cook",
        company: "Apple",
        avatarColor: "linear-gradient(145deg,#bf5af2,#5e5ce6)",
        phones: [{ label: "work", value: "+1 (408) 555-0100" }],
        emails: [{ label: "work", value: "tcook@apple.com" }],
        addresses: [{ label: "work", street: "One Apple Park Way", city: "Cupertino", region: "CA", postal: "95014", country: "United States" }],
        birthday: "1960-11-01",
        groups: ["Friends", "Business"],
        favorite: true,
        recent: true,
        suggested: true,
      }),
      emptyContact({
        id: "c-jane",
        firstName: "Jane",
        lastName: "Appleseed",
        avatarColor: "linear-gradient(145deg,#ff375f,#ff9f0a)",
        phones: [{ label: "mobile", value: "+1 (408) 555-0942" }],
        emails: [{ label: "home", value: "jane.appleseed@icloud.com" }],
        addresses: [{ label: "home", street: "1 Infinite Loop", city: "Cupertino", region: "CA", postal: "95014", country: "United States" }],
        birthday: "1978-06-12",
        relationships: [{ label: "husband", name: "John Appleseed", id: "c-john" }],
        groups: ["Friends", "Family", "Shared Family"],
        favorite: true,
        recent: true,
      }),
      emptyContact({
        id: "c-craig",
        firstName: "Craig",
        lastName: "Federighi",
        company: "Apple",
        avatarColor: "linear-gradient(145deg,#30d158,#34c759)",
        phones: [{ label: "work", value: "+1 (408) 555-0112" }],
        emails: [{ label: "work", value: "craig@apple.com" }],
        addresses: [{ label: "work", street: "One Apple Park Way", city: "Cupertino", region: "CA", postal: "95014", country: "United States" }],
        birthday: "1969-05-27",
        groups: ["Friends", "Business"],
        recent: true,
        suggested: true,
      }),
      emptyContact({
        id: "c-jony",
        firstName: "Jony",
        lastName: "Ive",
        company: "LoveFrom",
        avatarColor: "linear-gradient(145deg,#64d2ff,#0a84ff)",
        phones: [{ label: "mobile", value: "+1 (415) 555-0188" }],
        emails: [{ label: "work", value: "jony@lovefrom.com" }],
        addresses: [{ label: "work", street: "Market St", city: "San Francisco", region: "CA", postal: "94105", country: "United States" }],
        birthday: "1967-02-27",
        groups: ["Friends", "Business"],
        suggested: true,
      }),
      emptyContact({
        id: "c-johny",
        firstName: "Johny",
        lastName: "Tanaka",
        avatarColor: "linear-gradient(145deg,#ffd60a,#ff9f0a)",
        phones: [{ label: "mobile", value: "+1 (415) 555-0144" }],
        emails: [{ label: "home", value: "johny.tanaka@icloud.com" }],
        addresses: [{ label: "home", street: "Fillmore St", city: "San Francisco", region: "CA", postal: "94115", country: "United States" }],
        birthday: "1992-03-18",
        groups: ["Friends", "Work"],
        recent: true,
      }),
      emptyContact({
        id: "c-nus",
        firstName: "John",
        lastName: "Nus",
        avatarColor: "linear-gradient(145deg,#ac8e68,#8e8e93)",
        phones: [{ label: "mobile", value: "+1 (510) 555-0190" }],
        emails: [{ label: "home", value: "john.nus@icloud.com" }],
        groups: ["Friends"],
      }),
      emptyContact({
        id: "c-emily",
        firstName: "Emily",
        lastName: "Appleseed",
        avatarColor: "linear-gradient(145deg,#ff375f,#bf5af2)",
        phones: [{ label: "mobile", value: "+1 (408) 555-0943" }],
        emails: [{ label: "home", value: "emily.appleseed@icloud.com" }],
        birthday: "2008-09-14",
        relationships: [{ label: "father", name: "John Appleseed", id: "c-john" }],
        groups: ["Family", "Shared Family"],
        favorite: false,
      }),
      emptyContact({
        id: "c-david",
        firstName: "David",
        lastName: "Appleseed",
        avatarColor: "linear-gradient(145deg,#5ac8fa,#30d158)",
        phones: [{ label: "mobile", value: "+1 (408) 555-0944" }],
        birthday: "2011-01-22",
        relationships: [{ label: "father", name: "John Appleseed", id: "c-john" }],
        groups: ["Family", "Shared Family"],
      }),
      emptyContact({
        id: "c-maya",
        firstName: "Maya",
        lastName: "Chen",
        company: "Bay Design Co",
        avatarColor: "linear-gradient(145deg,#ff9f0a,#ff453a)",
        phones: [{ label: "mobile", value: "+1 (415) 555-0166" }],
        emails: [{ label: "work", value: "maya@baydesign.example" }],
        addresses: [{ label: "work", street: "Mission St", city: "San Francisco", region: "CA", postal: "94103", country: "United States" }],
        birthday: "1990-08-04",
        groups: ["Work", "Business"],
        recent: true,
      }),
      emptyContact({
        id: "c-leo",
        firstName: "Leo",
        lastName: "Park",
        company: "Fog City Studio",
        avatarColor: "linear-gradient(145deg,#34c759,#0a84ff)",
        phones: [{ label: "mobile", value: "+1 (415) 555-0198" }],
        emails: [{ label: "home", value: "leo@fogcity.example" }],
        addresses: [{ label: "home", street: "Presidio Ave", city: "San Francisco", region: "CA", postal: "94118", country: "United States" }],
        birthday: "1991-11-03",
        groups: ["Work", "Friends"],
      }),
      emptyContact({
        id: "c-priya",
        firstName: "Priya",
        lastName: "Shah",
        company: "Icon Works",
        avatarColor: "linear-gradient(145deg,#bf5af2,#ff2d55)",
        phones: [{ label: "work", value: "+1 (628) 555-0177" }],
        emails: [{ label: "work", value: "priya@iconworks.example" }],
        addresses: [{ label: "work", street: "Market St", city: "San Francisco", region: "CA", postal: "94105", country: "United States" }],
        birthday: "1989-07-21",
        groups: ["Business", "Work"],
        suggested: true,
      }),
      emptyContact({
        id: "c-sam",
        firstName: "Sam",
        lastName: "Okada",
        company: "Bay Transit",
        avatarColor: "linear-gradient(145deg,#64d2ff,#30d158)",
        phones: [{ label: "work", value: "+1 (510) 555-0133" }],
        emails: [{ label: "work", value: "sam@baytransit.example" }],
        groups: ["Business"],
      }),
    ],
  };
}

function normalizeStore(raw) {
  const seed = seedStore();
  if (!raw || !Array.isArray(raw.contacts)) return seed;
  const groups = Array.isArray(raw.groups) && raw.groups.length ? raw.groups : seed.groups;
  for (const g of ["Friends", "Family", "Business", "Work", "Shared Family"]) {
    if (!groups.includes(g)) groups.push(g);
  }
  return {
    groups,
    eventDismissed: raw.eventDismissed && typeof raw.eventDismissed === "object" ? raw.eventDismissed : {},
    contacts: raw.contacts.map((c) => emptyContact(c)),
  };
}

function fullName(contact) {
  return `${contact.firstName || ""} ${contact.lastName || ""}`.trim() || contact.company || "No Name";
}

function listName(contact) {
  if (contact.lastName && contact.firstName) return `${contact.lastName}, ${contact.firstName}`;
  return fullName(contact);
}

function sortName(contact) {
  return (contact.lastName || contact.firstName || contact.company || "#").trim();
}

function initialLetter(contact) {
  const ch = sortName(contact).charAt(0).toUpperCase();
  return /[A-Z]/.test(ch) ? ch : "#";
}

function initials(contact) {
  const a = (contact.firstName || contact.company || "?").slice(0, 1);
  const b = (contact.lastName || "").slice(0, 1);
  return (a + b).toUpperCase();
}

function avatarHtml(contact, sizeClass = "") {
  const bg = contact.avatarColor || AVATAR_COLORS[0];
  if (contact.photo) {
    return `<span class="av ${sizeClass}" style="background:${esc(bg)}"><img src="${esc(contact.photo)}" alt="" /></span>`;
  }
  return `<span class="av ${sizeClass}" style="background:${esc(bg)}">${esc(initials(contact))}</span>`;
}

function formatAddress(a) {
  const line1 = a.street || "";
  const line2 = [a.city, a.region, a.postal, a.country].filter(Boolean).join(", ");
  return [line1, line2].filter(Boolean).join("\n") || "—";
}

function primaryAddressLine(contact) {
  const a = (contact.addresses || []).find((x) => x.street || x.city);
  if (!a) return "";
  const cityBit = [a.city, a.region].filter(Boolean).join(" ");
  return [a.street, cityBit].filter(Boolean).join(", ");
}

function ageFromBirthday(value) {
  if (!value) return null;
  const d = new Date(`${value}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
  return age;
}

function formatBirthday(value) {
  if (!value) return "";
  const d = new Date(`${value}T12:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

function ageLine(contact) {
  const age = ageFromBirthday(contact.birthday);
  if (age == null) return contact.company || "";
  return `${age} years old (Born: ${formatBirthday(contact.birthday)})`;
}

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 350_000) {
      reject(new Error("Choose a photo under 350 KB"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Could not read photo"));
    reader.readAsDataURL(file);
  });
}

export function mountContacts(root, api) {
  ensureStyle("gg-contacts-app-css", STYLE);

  let store = normalizeStore(loadJSON(STORE_KEY, null));
  let group = "Friends";
  let selectedId = "c-john";
  let query = "";
  let editing = false;
  let history = ["c-john"];
  let histIdx = 0;
  let groupsCollapsed = false;

  root.innerHTML = `
    <div class="gg-ct gg-app">
      <aside class="gg-ct-groups" data-groups-pane>
        <input class="gg-ct-search" data-search type="search" placeholder="Search" autocomplete="off" />
        <div class="gg-ct-gscroll" data-groups></div>
        <div class="gg-ct-gfoot">
          <button type="button" class="add" data-new title="New Contact">+</button>
        </div>
      </aside>
      <div class="gg-ct-main">
        <div class="gg-ct-toolbar" data-toolbar>
          <button class="gg-icon-btn" type="button" data-toggle-side title="Hide Sidebar">▥</button>
          <div class="nav">
            <button class="gg-icon-btn" type="button" data-back title="Back" disabled>‹</button>
            <button class="gg-icon-btn" type="button" data-fwd title="Forward" disabled>›</button>
          </div>
          <div class="ttl-wrap">
            <div class="ttl" data-ttitle></div>
            <div class="tsub" data-tsub></div>
          </div>
          <div class="acts" data-tacts></div>
        </div>
        <div class="gg-ct-body">
          <section class="gg-ct-list">
            <div class="gg-ct-list-body" data-list></div>
            <div class="gg-ct-index" data-index></div>
          </section>
          <main class="gg-ct-detail" data-detail></main>
        </div>
      </div>
    </div>
  `;

  const groupsPane = root.querySelector("[data-groups-pane]");
  const groupsEl = root.querySelector("[data-groups]");
  const listEl = root.querySelector("[data-list]");
  const indexEl = root.querySelector("[data-index]");
  const detailEl = root.querySelector("[data-detail]");
  const titleEl = root.querySelector("[data-ttitle]");
  const subEl = root.querySelector("[data-tsub]");
  const actsEl = root.querySelector("[data-tacts]");
  const backBtn = root.querySelector("[data-back]");
  const fwdBtn = root.querySelector("[data-fwd]");

  function persist() {
    saveJSON(STORE_KEY, store);
  }

  function selected() {
    return store.contacts.find((c) => c.id === selectedId) || null;
  }

  function visiblePool() {
    return store.contacts.filter((c) => {
      if (group === "Trash") return c.trashed;
      if (group === "Archive") return c.archived && !c.trashed;
      return !c.trashed && !c.archived;
    });
  }

  function filtered() {
    const q = query.trim().toLowerCase();
    return visiblePool()
      .filter((c) => {
        if (group === "Siri Suggestions") return c.suggested;
        if (group === "Recents") return c.recent;
        if (group === "Favorites") return c.favorite;
        if (group === "Upcoming Events") return !!c.upcomingEvent;
        if (group === "Archive" || group === "Trash") return true;
        return c.groups.includes(group);
      })
      .filter((c) => {
        if (!q) return true;
        const hay = [
          fullName(c),
          c.company,
          c.notes,
          ...c.emails.map((e) => e.value),
          ...c.phones.map((p) => p.value),
          ...c.groups,
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => sortName(a).localeCompare(sortName(b), undefined, { sensitivity: "base" }));
  }

  function groupCount(g) {
    const pool = store.contacts.filter((c) => {
      if (g === "Trash") return c.trashed;
      if (g === "Archive") return c.archived && !c.trashed;
      return !c.trashed && !c.archived;
    });
    if (g === "Siri Suggestions") return pool.filter((c) => c.suggested).length;
    if (g === "Recents") return pool.filter((c) => c.recent).length;
    if (g === "Favorites") return pool.filter((c) => c.favorite).length;
    if (g === "Upcoming Events") return pool.filter((c) => c.upcomingEvent).length;
    if (g === "Archive") return pool.length;
    if (g === "Trash") return store.contacts.filter((c) => c.trashed).length;
    return pool.filter((c) => c.groups.includes(g)).length;
  }

  function selectContact(id, pushHist = true) {
    if (!id) return;
    selectedId = id;
    editing = false;
    const c = selected();
    if (c) {
      c.recent = true;
      persist();
    }
    if (pushHist) {
      history = history.slice(0, histIdx + 1);
      if (history[history.length - 1] !== id) history.push(id);
      histIdx = history.length - 1;
    }
    render();
  }

  function renderGroups() {
    const smart = [
      { id: "Siri Suggestions", ico: ICO.siri },
      { id: "Recents", ico: ICO.recents },
      { id: "Favorites", ico: ICO.fav },
      { id: "Upcoming Events", ico: ICO.events },
    ];
    const icloud = [
      { id: "Friends", ico: ICO.friends },
      { id: "Family", ico: ICO.family },
      { id: "Business", ico: ICO.business },
    ];
    const shared = [
      { id: "Work", ico: ICO.work },
      { id: "Shared Family", ico: ICO.shared },
    ];
    const bottom = [
      { id: "Archive", ico: ICO.archive },
      { id: "Trash", ico: ICO.trash },
    ];

    const item = (g) => {
      const n = groupCount(g.id);
      return `
        <button type="button" class="gg-ct-gitem ${group === g.id ? "active" : ""}" data-group="${esc(g.id)}">
          <span class="ico">${g.ico}</span>
          <span class="lbl">${esc(g.id)}</span>
          <span class="n ${n ? "" : "zero"}">${n || ""}</span>
        </button>`;
    };

    groupsEl.innerHTML = `
      ${smart.map(item).join("")}
      <div class="gg-ct-gdiv"></div>
      <div class="gg-ct-glabel" data-toggle-icloud><span class="chev">${groupsCollapsed ? "▸" : "▾"}</span> iCloud</div>
      ${groupsCollapsed ? "" : icloud.map(item).join("")}
      <div class="gg-ct-glabel">Shared</div>
      ${shared.map(item).join("")}
      <div class="gg-ct-gdiv"></div>
      ${bottom.map(item).join("")}
    `;
  }

  function renderList() {
    const contacts = filtered();
    if (!contacts.length) {
      listEl.innerHTML = `<div class="gg-ct-empty">No Contacts</div>`;
      indexEl.innerHTML = "";
      return;
    }
    if (!contacts.some((c) => c.id === selectedId)) {
      selectedId = contacts[0].id;
    }

    const lettersPresent = new Set(contacts.map(initialLetter));
    let html = "";
    let last = "";
    for (const c of contacts) {
      const letter = initialLetter(c);
      if (letter !== last) {
        html += `<div class="gg-ct-letter" data-letter-anchor="${letter}">${letter}</div>`;
        last = letter;
      }
      html += `
        <button type="button" class="gg-ct-row ${c.id === selectedId ? "active" : ""}" data-select="${esc(c.id)}">
          ${avatarHtml(c)}
          <span class="nm">${esc(listName(c))}</span>
          ${c.favorite ? `<span class="star">★</span>` : ""}
        </button>`;
    }
    listEl.innerHTML = html;
    indexEl.innerHTML = LETTERS.map(
      (L) => `<button type="button" data-jump="${L}" ${lettersPresent.has(L) ? "" : 'style="opacity:.3"'}>${L}</button>`
    ).join("");
  }

  function renderToolbar() {
    const c = selected();
    titleEl.textContent = c ? fullName(c) : "Contacts";
    subEl.textContent = c ? primaryAddressLine(c) : "";
    backBtn.disabled = histIdx <= 0;
    fwdBtn.disabled = histIdx >= history.length - 1;

    if (editing) {
      actsEl.innerHTML = `<button class="done-btn" type="button" data-done>Done</button>`;
      return;
    }
    actsEl.innerHTML = `
      <button class="gg-icon-btn" type="button" data-call title="Call">${ICO.phone}</button>
      <button class="gg-icon-btn" type="button" data-message title="Message">💬</button>
      <button class="gg-icon-btn" type="button" data-facetime title="FaceTime">${ICO.video}</button>
      <span class="vdiv"></span>
      <button class="gg-icon-btn" type="button" data-share title="Share">↗</button>
      <span class="vdiv"></span>
      <button class="edit-btn" type="button" data-edit>Edit</button>
    `;
  }

  function familyAvatars(c) {
    const rels = (c.relationships || []).filter((r) => r.name);
    if (!rels.length) return "";
    const avs = rels
      .map((r) => {
        const linked = r.id ? store.contacts.find((x) => x.id === r.id) : store.contacts.find((x) => fullName(x) === r.name);
        if (linked) {
          const bg = linked.avatarColor || AVATAR_COLORS[0];
          if (linked.photo) {
            return `<button type="button" class="gg-ct-fam-av" data-select="${esc(linked.id)}" style="background:${esc(bg)}" title="${esc(fullName(linked))}"><img src="${esc(linked.photo)}" alt="" /></button>`;
          }
          return `<button type="button" class="gg-ct-fam-av" data-select="${esc(linked.id)}" style="background:${esc(bg)}" title="${esc(fullName(linked))}">${esc(initials(linked))}</button>`;
        }
        return `<span class="gg-ct-fam-av" style="background:${AVATAR_COLORS[2]}" title="${esc(r.name)}">${esc(r.name.slice(0, 2).toUpperCase())}</span>`;
      })
      .join("");
    return `
      <div class="gg-ct-family">
        <div class="fh"><span class="fi">${ICO.people}</span><span>Family:</span></div>
        <div class="gg-ct-fam-row">${avs}</div>
      </div>`;
  }

  function renderDetailView(c) {
    const phones = c.phones.filter((p) => p.value);
    const emails = c.emails.filter((e) => e.value);
    const addrs = c.addresses.filter((a) => a.street || a.city);
    const showEvent = c.upcomingEvent && !store.eventDismissed[c.id];
    const bg = c.avatarColor || AVATAR_COLORS[0];

    return `
      <div class="gg-ct-scroll">
        <div class="gg-ct-card">
          <div class="gg-ct-hero">
            <button type="button" class="gg-ct-photo" data-photo title="Change photo" style="background:${esc(bg)}">
              ${c.photo ? `<img src="${esc(c.photo)}" alt="" />` : esc(initials(c))}
            </button>
            <input data-photo-file type="file" accept="image/*" hidden />
            <div class="gg-ct-hero-text">
              <h2 class="gg-ct-name">${esc(fullName(c))}</h2>
              <p class="gg-ct-age">${esc(ageLine(c))}</p>
            </div>
          </div>
          <div class="gg-ct-actions">
            <button class="gg-ct-act msg" type="button" data-message title="Message">${ICO.msg}</button>
            <button class="gg-ct-act phone" type="button" data-call title="Call">${ICO.call}</button>
            <button class="gg-ct-act video" type="button" data-facetime title="FaceTime">${ICO.video}</button>
            <button class="gg-ct-act mail" type="button" data-mail-primary title="Mail">${ICO.mailw}</button>
            <button class="gg-ct-act more" type="button" data-more title="More">${ICO.more}</button>
          </div>
          ${
            showEvent
              ? `<div class="gg-ct-event">
            <div class="cal">${ICO.cal}</div>
            <div class="body">
              <div class="line1"><span class="k">Upcoming Event:</span> ${esc(c.upcomingEvent.title)} · ${esc(c.upcomingEvent.when)}</div>
              <div class="line2">${esc(c.upcomingEvent.place || "")}</div>
            </div>
            <button type="button" class="x" data-dismiss-event title="Dismiss">×</button>
          </div>`
              : ""
          }
          <div class="gg-ct-section">
            ${phones
              .map(
                (p) => `
              <div class="gg-ct-info">
                <span class="fi">${ICO.phone}</span>
                <span class="fl">Phone:</span>
                <span class="fv">${esc(p.value)}</span>
                <span></span>
              </div>`
              )
              .join("")}
            ${emails
              .map(
                (e) => `
              <div class="gg-ct-info">
                <span class="fi">${ICO.email}</span>
                <span class="fl">Email:</span>
                <span class="fv">${esc(e.value)}</span>
                <span></span>
              </div>`
              )
              .join("")}
            ${addrs
              .map((a) => {
                const isWork = (a.label || "").toLowerCase() === "work";
                return `
              <div class="gg-ct-info">
                <span class="fi">${isWork ? ICO.briefcase : ICO.home}</span>
                <span class="fl">${esc((a.label || "home").replace(/^./, (ch) => ch.toUpperCase()))}:</span>
                <span class="fv multi">${esc(formatAddress(a))}</span>
                <span class="gg-ct-map ${isWork ? "work" : ""}" title="Map" data-open-maps="${esc([a.street, a.city, a.region].filter(Boolean).join(", "))}"></span>
              </div>`;
              })
              .join("")}
          </div>
          ${familyAvatars(c)}
        </div>
      </div>`;
  }

  function renderDetailEdit(c) {
    const bg = c.avatarColor || AVATAR_COLORS[0];
    return `
      <div class="gg-ct-scroll">
        <div class="gg-ct-edit-grid">
          <div class="gg-ct-edit-top">
            <button type="button" class="gg-ct-photo" data-photo title="Change photo" style="background:${esc(bg)}">
              ${c.photo ? `<img src="${esc(c.photo)}" alt="" />` : esc(initials(c))}
            </button>
            <input data-photo-file type="file" accept="image/*" hidden />
          </div>
          <div class="gg-ct-rowfield"><span class="lbl">first</span><input class="gg-input" data-field="firstName" placeholder="First" value="${esc(c.firstName)}" /></div>
          <div class="gg-ct-rowfield"><span class="lbl">last</span><input class="gg-input" data-field="lastName" placeholder="Last" value="${esc(c.lastName)}" /></div>
          <div class="gg-ct-rowfield"><span class="lbl">company</span><input class="gg-input" data-field="company" placeholder="Company" value="${esc(c.company)}" /></div>
          <div class="gg-ct-rowfield"><span class="lbl">${esc(c.phones[0]?.label || "phone")}</span><input class="gg-input" data-field="phone0" placeholder="Phone" value="${esc(c.phones[0]?.value || "")}" /></div>
          <div class="gg-ct-rowfield"><span class="lbl">${esc(c.emails[0]?.label || "email")}</span><input class="gg-input" data-field="email0" placeholder="Email" value="${esc(c.emails[0]?.value || "")}" /></div>
          <div class="gg-ct-rowfield"><span class="lbl">birthday</span><input class="gg-input" data-field="birthday" placeholder="YYYY-MM-DD" value="${esc(c.birthday || "")}" /></div>
          <div class="gg-ct-rowfield"><span class="lbl">${esc(c.addresses[0]?.label || "home")}</span><input class="gg-input" placeholder="Street" value="${esc(c.addresses[0]?.street || "")}" data-a="street" /></div>
          <div class="gg-ct-rowfield"><span class="lbl"></span><input class="gg-input" placeholder="City" value="${esc(c.addresses[0]?.city || "")}" data-a="city" /></div>
          <div class="gg-ct-rowfield"><span class="lbl"></span>
            <div style="display:flex;gap:6px">
              <input class="gg-input" placeholder="State" value="${esc(c.addresses[0]?.region || "")}" data-a="region" style="max-width:64px" />
              <input class="gg-input" placeholder="ZIP" value="${esc(c.addresses[0]?.postal || "")}" data-a="postal" style="max-width:80px" />
            </div>
          </div>
          ${
            c.addresses[1]
              ? `<div class="gg-ct-rowfield"><span class="lbl">${esc(c.addresses[1]?.label || "work")}</span><input class="gg-input" placeholder="Street" value="${esc(c.addresses[1]?.street || "")}" data-a2="street" /></div>
          <div class="gg-ct-rowfield"><span class="lbl"></span><input class="gg-input" placeholder="City State ZIP" value="${esc([c.addresses[1]?.city, c.addresses[1]?.region, c.addresses[1]?.postal].filter(Boolean).join(" "))}" data-a2-cityline /></div>`
              : ""
          }
          <div class="gg-ct-rowfield"><span class="lbl">notes</span><textarea class="gg-textarea" data-field="notes" rows="2">${esc(c.notes)}</textarea></div>
          <div class="gg-ct-rowfield" style="border-bottom:0;padding-top:12px">
            <span class="lbl"></span>
            <button class="gg-btn" type="button" data-delete style="color:#ff3b30;text-align:left;padding:0">Delete Contact</button>
          </div>
        </div>
      </div>`;
  }

  function renderDetail() {
    const c = selected();
    if (!c) {
      detailEl.innerHTML = `<div class="gg-ct-empty">No Contact Selected</div>`;
      return;
    }
    detailEl.innerHTML = editing ? renderDetailEdit(c) : renderDetailView(c);
  }

  function render() {
    renderGroups();
    renderList();
    renderToolbar();
    renderDetail();
  }

  function openMail(to) {
    if (!to) {
      showDesktopToast("No email address");
      return;
    }
    openDesktopApp("mail", { payload: { to } });
  }

  function openMessages(c) {
    openDesktopApp("messages", {
      payload: {
        name: fullName(c),
        handle: c.phones.find((p) => p.value)?.value || c.emails.find((e) => e.value)?.value || "",
      },
    });
  }

  function openFaceTime() {
    openDesktopApp("facetime");
  }

  groupsEl.addEventListener("click", (event) => {
    if (event.target.closest("[data-toggle-icloud]")) {
      groupsCollapsed = !groupsCollapsed;
      renderGroups();
      return;
    }
    const btn = event.target.closest("[data-group]");
    if (!btn) return;
    group = btn.dataset.group;
    editing = false;
    const list = filtered();
    if (!list.some((c) => c.id === selectedId)) selectedId = list[0]?.id || null;
    render();
  });

  root.querySelector("[data-new]").addEventListener("click", () => {
    const g = ["Siri Suggestions", "Recents", "Favorites", "Upcoming Events", "Archive", "Trash"].includes(group)
      ? "Friends"
      : group;
    const contact = emptyContact({
      firstName: "New",
      lastName: "Contact",
      groups: [g],
    });
    store.contacts.unshift(contact);
    group = g;
    selectContact(contact.id);
    editing = true;
    persist();
    render();
  });

  root.querySelector("[data-search]").addEventListener("input", (event) => {
    query = event.target.value;
    renderList();
  });

  root.querySelector("[data-toggle-side]").addEventListener("click", () => {
    const hidden = groupsPane.style.display === "none";
    groupsPane.style.display = hidden ? "" : "none";
  });

  backBtn.addEventListener("click", () => {
    if (histIdx <= 0) return;
    histIdx -= 1;
    selectedId = history[histIdx];
    editing = false;
    render();
  });

  fwdBtn.addEventListener("click", () => {
    if (histIdx >= history.length - 1) return;
    histIdx += 1;
    selectedId = history[histIdx];
    editing = false;
    render();
  });

  listEl.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-select]");
    if (!btn) return;
    selectContact(btn.dataset.select);
  });

  indexEl.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-jump]");
    if (!btn) return;
    const anchor = listEl.querySelector(`[data-letter-anchor="${btn.dataset.jump}"]`);
    if (anchor) anchor.scrollIntoView({ block: "start" });
  });

  function handleAction(event) {
    const c = selected();
    if (!c) return;

    if (event.target.closest("[data-edit]")) {
      editing = true;
      render();
      return true;
    }
    if (event.target.closest("[data-done]")) {
      editing = false;
      persist();
      render();
      return true;
    }
    if (event.target.closest("[data-message]")) {
      openMessages(c);
      return true;
    }
    if (event.target.closest("[data-facetime]")) {
      openFaceTime();
      return true;
    }
    if (event.target.closest("[data-call]")) {
      const phone = c.phones.find((p) => p.value)?.value;
      showDesktopToast(phone ? `Calling ${phone}…` : "No phone number");
      return true;
    }
    if (event.target.closest("[data-mail-primary]")) {
      openMail(c.emails.find((e) => e.value)?.value);
      return true;
    }
    if (event.target.closest("[data-share]")) {
      showDesktopToast(`Shared ${fullName(c)}`);
      return true;
    }
    if (event.target.closest("[data-more]")) {
      c.favorite = !c.favorite;
      persist();
      render();
      showDesktopToast(c.favorite ? "Added to Favorites" : "Removed from Favorites");
      return true;
    }
    return false;
  }

  actsEl.addEventListener("click", (event) => {
    handleAction(event);
  });

  detailEl.addEventListener("click", async (event) => {
    const c = selected();
    if (!c) return;

    if (handleAction(event)) return;

    const fam = event.target.closest(".gg-ct-fam-av[data-select]");
    if (fam) {
      selectContact(fam.dataset.select);
      return;
    }

    if (event.target.closest("[data-dismiss-event]")) {
      store.eventDismissed[c.id] = true;
      persist();
      renderDetail();
      return;
    }

    const map = event.target.closest("[data-open-maps]");
    if (map) {
      openDesktopApp("maps", { payload: { query: map.dataset.openMaps } });
      return;
    }

    if (event.target.closest("[data-delete]")) {
      c.trashed = true;
      c.archived = false;
      selectedId = filtered()[0]?.id || store.contacts.find((x) => !x.trashed)?.id || null;
      editing = false;
      persist();
      render();
      showDesktopToast("Moved to Trash");
      return;
    }

    if (event.target.closest("[data-photo]")) {
      detailEl.querySelector("[data-photo-file]")?.click();
    }
  });

  detailEl.addEventListener("change", async (event) => {
    const c = selected();
    if (!c) return;
    if (event.target.matches("[data-photo-file]")) {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        c.photo = await readPhoto(file);
        persist();
        render();
        showDesktopToast("Photo updated");
      } catch (error) {
        showDesktopToast(error.message || "Photo failed");
      }
      event.target.value = "";
    }
  });

  detailEl.addEventListener("input", (event) => {
    const c = selected();
    if (!c) return;
    const field = event.target.closest("[data-field]");
    if (field) {
      const key = field.dataset.field;
      if (key === "phone0") {
        if (!c.phones[0]) c.phones[0] = { label: "mobile", value: "" };
        c.phones[0].value = field.value;
      } else if (key === "email0") {
        if (!c.emails[0]) c.emails[0] = { label: "home", value: "" };
        c.emails[0].value = field.value;
      } else {
        c[key] = field.value;
      }
      persist();
      if (["firstName", "lastName", "company"].includes(key)) {
        renderToolbar();
        renderList();
      }
      return;
    }
    const a = event.target.closest("[data-a]");
    if (a && event.target.dataset.a) {
      if (!c.addresses[0]) c.addresses[0] = { label: "home", street: "", city: "", region: "", postal: "", country: "United States" };
      c.addresses[0][event.target.dataset.a] = event.target.value;
      persist();
      return;
    }
    const a2 = event.target.closest("[data-a2]");
    if (a2 && event.target.dataset.a2) {
      if (!c.addresses[1]) c.addresses[1] = { label: "work", street: "", city: "", region: "", postal: "", country: "United States" };
      c.addresses[1][event.target.dataset.a2] = event.target.value;
      persist();
      return;
    }
    if (event.target.matches("[data-a2-cityline]")) {
      if (!c.addresses[1]) c.addresses[1] = { label: "work", street: "", city: "", region: "", postal: "", country: "United States" };
      const parts = event.target.value.trim().split(/\s+/);
      c.addresses[1].city = parts[0] || "";
      c.addresses[1].region = parts[1] || "";
      c.addresses[1].postal = parts[2] || "";
      persist();
    }
  });

  if (api?.setTitle) api.setTitle("Contacts");
  if (!store.contacts.some((c) => c.id === selectedId)) {
    selectedId = filtered()[0]?.id || store.contacts[0]?.id || null;
    history = selectedId ? [selectedId] : [];
    histIdx = 0;
  }
  render();
}
