import { esc, loadJSON, saveJSON, uid, ensureStyle, showDesktopToast } from "./shared.js";

const STORE_KEY = "gg-facetime-state";

const COLORS = [
  "linear-gradient(145deg,#5ac8fa,#007aff)",
  "linear-gradient(145deg,#ff9f0a,#ff453a)",
  "linear-gradient(145deg,#30d158,#34c759)",
  "linear-gradient(145deg,#bf5af2,#af52de)",
  "linear-gradient(145deg,#64d2ff,#0a84ff)",
  "linear-gradient(145deg,#ff375f,#ff2d55)",
  "linear-gradient(145deg,#ffd60a,#ff9f0a)",
  "linear-gradient(145deg,#ac8e68,#8e8e93)",
];

const ICO = {
  link: `<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M7.1 10.4a.75.75 0 0 1 0 1.06l-.7.7a3.25 3.25 0 0 1-4.6-4.6l1.4-1.4a3.25 3.25 0 0 1 4.42-.18.75.75 0 1 1-.95 1.16 1.75 1.75 0 0 0-2.38.1l-1.4 1.4a1.75 1.75 0 0 0 2.48 2.47l.7-.7a.75.75 0 0 1 1.03-.01Zm2.8-5.86a.75.75 0 0 1 0-1.06l.7-.7a3.25 3.25 0 0 1 4.6 4.6l-1.4 1.4a3.25 3.25 0 0 1-4.42.18.75.75 0 1 1 .95-1.16 1.75 1.75 0 0 0 2.38-.1l1.4-1.4a1.75 1.75 0 1 0-2.48-2.47l-.7.7a.75.75 0 0 1-1.03.01ZM5.47 9.47a.75.75 0 0 1 0-1.06l3.18-3.18a.75.75 0 1 1 1.06 1.06L6.53 9.47a.75.75 0 0 1-1.06 0Z"/></svg>`,
  video: `<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M1.5 4.75A1.75 1.75 0 0 1 3.25 3h6.5c.97 0 1.75.78 1.75 1.75v.4l2.1-1.26a.75.75 0 0 1 1.15.63v6.96a.75.75 0 0 1-1.15.63l-2.1-1.26v.4c0 .97-.78 1.75-1.75 1.75h-6.5A1.75 1.75 0 0 1 1.5 11.25v-6.5Zm8.25.25H3.25a.25.25 0 0 0-.25.25v6.5c0 .14.11.25.25.25h6.5a.25.25 0 0 0 .25-.25v-6.5a.25.25 0 0 0-.25-.25Zm3.5 1.3-1.5.9v1.6l1.5.9V6.3Z"/></svg>`,
  phone: `<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M4.4 1.75a.9.9 0 0 1 .88-.65h1.7c.42 0 .78.29.88.7l.45 1.85a.9.9 0 0 1-.26.86l-1.05 1.05a9.1 9.1 0 0 0 3.54 3.54l1.05-1.05a.9.9 0 0 1 .86-.26l1.85.45c.41.1.7.46.7.88v1.7a.9.9 0 0 1-.95.9A11.35 11.35 0 0 1 2.35 2.7a.9.9 0 0 1 .9-.95h1.15Z"/></svg>`,
  mic: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M8 1.5a2.25 2.25 0 0 0-2.25 2.25v4a2.25 2.25 0 1 0 4.5 0v-4A2.25 2.25 0 0 0 8 1.5Zm-3.75 6.1a.75.75 0 0 1 .75.75 2.99 2.99 0 0 0 6 0 .75.75 0 0 1 1.5 0 4.49 4.49 0 0 1-3.75 4.42v1.23h1.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5h1.5v-1.23A4.49 4.49 0 0 1 3.5 8.35a.75.75 0 0 1 .75-.75Z"/></svg>`,
  msg: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M2.5 3.75A1.75 1.75 0 0 1 4.25 2h7.5c.97 0 1.75.78 1.75 1.75v6a1.75 1.75 0 0 1-1.75 1.75H8.56l-2.72 2.04a.75.75 0 0 1-1.19-.6V11.5H4.25A1.75 1.75 0 0 1 2.5 9.75v-6Z"/></svg>`,
  share: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M8 2.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm0 5.5c2.4 0 4.4 1.45 5.15 3.5a.75.75 0 0 1-.7 1H3.55a.75.75 0 0 1-.7-1C3.6 9.45 5.6 8 8 8Zm5.25-5.75a.75.75 0 0 1 0 1.5 1.5 1.5 0 0 0 0 3 .75.75 0 0 1 0 1.5 3 3 0 0 1 0-6Zm-10.5 0a3 3 0 0 1 0 6 .75.75 0 0 1 0-1.5 1.5 1.5 0 0 0 0-3 .75.75 0 0 1 0-1.5Z"/></svg>`,
  close: `<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M4.22 4.22a.75.75 0 0 1 1.06 0L8 6.94l2.72-2.72a.75.75 0 1 1 1.06 1.06L9.06 8l2.72 2.72a.75.75 0 1 1-1.06 1.06L8 9.06l-2.72 2.72a.75.75 0 0 1-1.06-1.06L6.94 8 4.22 5.28a.75.75 0 0 1 0-1.06Z"/></svg>`,
  chev: `<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path fill="currentColor" d="M6.22 3.22a.75.75 0 0 1 1.06 0l4 4a.75.75 0 0 1 0 1.06l-4 4a.75.75 0 1 1-1.06-1.06L9.69 8 6.22 4.53a.75.75 0 0 1 0-1.06Z"/></svg>`,
};

const STYLE = `
.gg-ft{width:100%;height:100%;min-height:0;display:flex;overflow:hidden;position:relative;color:#1d1d1f;font-size:12px;line-height:1.25;background:#1c1c1e}
.gg-ft *{box-sizing:border-box}
.gg-ft button,.gg-ft input{font:inherit;color:inherit}
.gg-ft button{border:0;cursor:pointer;background:transparent}
.gg-ft svg{display:block;flex:0 0 auto}
.gg-ft-side{
  width:268px;flex:0 0 268px;display:flex;flex-direction:column;min-width:0;
  border-right:1px solid rgba(0,0,0,.1);
  background:rgba(246,246,248,.82);
  backdrop-filter:blur(36px) saturate(180%);-webkit-backdrop-filter:blur(36px) saturate(180%);
  color:#1d1d1f;
}
.gg-ft-side-head{
  min-height:48px;padding:12px 10px 10px;display:flex;align-items:center;gap:8px;
  flex:0 0 auto;
}
.gg-ft-pill{
  flex:1;height:30px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;gap:6px;
  font-size:12px;font-weight:600;padding:0 8px;white-space:nowrap;letter-spacing:-.01em;
}
.gg-ft-pill.link{
  background:rgba(255,255,255,.72);color:#1d1d1f;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04);
}
.gg-ft-pill.link:hover{background:#fff}
.gg-ft-pill.link .ico{color:#3a3a3c}
.gg-ft-pill.new{background:#30d158;color:#fff;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.gg-ft-pill.new:hover{filter:brightness(1.05)}
.gg-ft-pill .ico{display:inline-flex;align-items:center;line-height:0}
.gg-ft-list{flex:1;min-height:0;overflow:auto;padding:2px 0 14px}
.gg-ft-sec{
  margin:12px 14px 4px;font-size:11px;font-weight:650;
  color:rgba(60,60,67,.55);letter-spacing:-.01em;
}
.gg-ft-row{
  width:100%;display:grid;grid-template-columns:36px 1fr auto;gap:10px;align-items:center;
  padding:8px 12px;text-align:left;border-radius:0;
}
.gg-ft-row:hover{background:rgba(0,0,0,.04)}
.gg-ft-row.active{background:rgba(0,0,0,.07)}
.gg-ft-av{
  width:36px;height:36px;border-radius:50%;display:grid;place-items:center;
  font-weight:650;font-size:12px;color:#fff;flex:0 0 auto;
}
.gg-ft-av.stack{position:relative;width:36px;height:36px}
.gg-ft-av.stack span{
  position:absolute;width:24px;height:24px;border-radius:50%;
  display:grid;place-items:center;font-size:9px;border:1.5px solid rgba(246,246,248,.9);
}
.gg-ft-av.stack span:first-child{left:0;top:8px;z-index:1}
.gg-ft-av.stack span:last-child{right:0;top:0;z-index:2}
.gg-ft-nm{display:block;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#1d1d1f;letter-spacing:-.01em}
.gg-ft-sub{display:block;font-size:11px;color:rgba(60,60,67,.55);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}
.gg-ft-nm.missed{color:#ff3b30}
.gg-ft-acts{display:flex;gap:6px;align-items:center}
.gg-ft-vbtn,.gg-ft-abtn{
  width:28px;height:28px;border-radius:50%;display:grid;place-items:center;
  color:#fff;flex:0 0 auto;background:#30d158;
}
.gg-ft-vbtn:hover,.gg-ft-abtn:hover{filter:brightness(1.06)}
.gg-ft-main{flex:1;min-width:0;display:flex;flex-direction:column;position:relative;background:#000}
.gg-ft-preview{
  flex:1;min-height:0;position:relative;overflow:hidden;
  background:
    radial-gradient(ellipse at 35% 30%, rgba(255,190,170,.55), transparent 42%),
    radial-gradient(ellipse at 70% 55%, rgba(120,90,110,.45), transparent 48%),
    linear-gradient(165deg,#3a2a35 0%,#1a1418 45%,#0c0a0c 100%);
}
.gg-ft-preview::before{
  content:"";position:absolute;inset:0;
  background:
    radial-gradient(circle at 48% 42%, rgba(255,220,200,.35) 0 8%, transparent 28%),
    linear-gradient(180deg,transparent 55%,rgba(0,0,0,.35));
  animation:gg-ft-breathe 5.5s ease-in-out infinite;
}
.gg-ft-preview::after{
  content:"";position:absolute;inset:0;opacity:.08;pointer-events:none;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E");
}
@keyframes gg-ft-breathe{
  0%,100%{transform:scale(1);opacity:1}
  50%{transform:scale(1.03);opacity:.92}
}
.gg-ft-preview-person{
  position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);
  width:min(42%,220px);aspect-ratio:3/4;border-radius:48% 48% 42% 42%;
  background:
    radial-gradient(circle at 50% 28%, #f0d0c0 0 18%, transparent 19%),
    linear-gradient(180deg,#e8c4b0 18%, #c48a78 38%, #6a4a55 39%, #8ab0a0 40% 72%, #4a5560 73%);
  box-shadow:0 18px 50px rgba(0,0,0,.35);
  opacity:.9;z-index:1;
}
.gg-ft-preview-hint{
  position:absolute;left:12px;bottom:12px;z-index:2;
  font-size:11px;font-weight:600;color:rgba(255,255,255,.78);
  padding:4px 8px;border-radius:6px;background:rgba(0,0,0,.4);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  pointer-events:none;
}
.gg-ft-call{
  flex:1;min-height:0;display:flex;position:relative;background:#050505;overflow:hidden;
}
.gg-ft-stage{flex:1;min-width:0;position:relative}
.gg-ft-remote{
  position:absolute;inset:0;overflow:hidden;
  background:
    radial-gradient(ellipse at 40% 35%, rgba(255,160,180,.5), transparent 50%),
    radial-gradient(ellipse at 65% 60%, rgba(180,70,120,.45), transparent 45%),
    linear-gradient(160deg,#c46a88 0%,#6a3048 40%,#1a1018 100%);
}
.gg-ft-remote::before{
  content:"";position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);
  width:min(38%,260px);aspect-ratio:3/4;border-radius:46% 46% 40% 40%;
  background:
    radial-gradient(circle at 50% 26%, #f5d8c8 0 16%, transparent 17%),
    linear-gradient(180deg,#efc8b4 16%, #d0907c 34%, #f5f0ec 35% 70%, #2a2a2e 71%);
  box-shadow:0 20px 60px rgba(0,0,0,.3);
}
.gg-ft-remote-label{
  position:absolute;left:12px;bottom:12px;z-index:2;
  font-size:12px;font-weight:600;color:#fff;
  padding:3px 9px;border-radius:7px;background:rgba(0,0,0,.45);
  backdrop-filter:blur(8px);
}
.gg-ft-pip{
  position:absolute;left:14px;bottom:14px;width:132px;height:98px;z-index:4;
  border-radius:10px;overflow:hidden;
  border:1.5px solid rgba(255,255,255,.45);
  box-shadow:0 8px 28px rgba(0,0,0,.45);
  background:
    radial-gradient(ellipse at 45% 35%, rgba(120,160,120,.5), transparent 50%),
    linear-gradient(160deg,#3a4a3a,#1a2218);
}
.gg-ft-pip::before{
  content:"";position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);
  width:46%;aspect-ratio:3/4;border-radius:46%;
  background:
    radial-gradient(circle at 50% 26%, #f0d0b8 0 18%, transparent 19%),
    linear-gradient(180deg,#e0b898 18%, #8aaa78 40% 75%, #3a4540 76%);
}
.gg-ft-pip-lbl{
  position:absolute;left:6px;bottom:6px;font-size:10px;font-weight:600;color:#fff;
  padding:1px 6px;border-radius:4px;background:rgba(0,0,0,.5);
}
.gg-ft-panel{
  width:248px;flex:0 0 248px;margin:10px 10px 10px 0;border-radius:16px;
  display:flex;flex-direction:column;min-height:0;overflow:hidden;
  background:rgba(246,246,248,.78);
  backdrop-filter:blur(40px) saturate(180%);-webkit-backdrop-filter:blur(40px) saturate(180%);
  box-shadow:0 0 0 1px rgba(255,255,255,.35),0 12px 40px rgba(0,0,0,.18);
  color:#1d1d1f;
}
.gg-ft-panel-head{
  display:grid;grid-template-columns:36px 1fr 28px;gap:8px;align-items:center;
  padding:12px 12px 8px;
}
.gg-ft-panel-head .who{font-size:13px;font-weight:650;letter-spacing:-.01em;line-height:1.2}
.gg-ft-panel-head .st{font-size:11px;color:rgba(60,60,67,.55);margin-top:1px;display:inline-flex;align-items:center;gap:2px}
.gg-ft-panel-head .st svg{opacity:.55}
.gg-ft-x{
  width:26px;height:26px;border-radius:50%;display:grid;place-items:center;
  background:#ff3b30;color:#fff;align-self:start;
}
.gg-ft-x:hover{filter:brightness(1.06)}
.gg-ft-panel-acts{
  display:flex;justify-content:space-between;gap:8px;padding:4px 14px 10px;
}
.gg-ft-pbtn{
  width:44px;height:44px;border-radius:50%;display:grid;place-items:center;
  background:#007aff;color:#fff;flex:0 0 auto;
  box-shadow:0 1px 3px rgba(0,0,0,.15);
}
.gg-ft-pbtn.ghost{background:rgba(120,120,128,.28);color:#1d1d1f}
.gg-ft-pbtn.off{background:rgba(120,120,128,.35);color:#1d1d1f}
.gg-ft-pbtn:hover{filter:brightness(1.06)}
.gg-ft-panel-cam{
  margin:0 12px 10px;border-radius:12px;overflow:hidden;aspect-ratio:4/3;
  position:relative;
  background:
    radial-gradient(ellipse at 45% 35%, rgba(120,160,120,.55), transparent 50%),
    linear-gradient(160deg,#4a5a4a,#1e281e);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);
}
.gg-ft-panel-cam::before{
  content:"";position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);
  width:42%;aspect-ratio:3/4;border-radius:46%;
  background:
    radial-gradient(circle at 50% 26%, #f0d0b8 0 18%, transparent 19%),
    linear-gradient(180deg,#e0b898 18%, #8aaa78 40% 75%, #3a4540 76%);
}
.gg-ft-panel-cam.cam-off{filter:brightness(.45)}
.gg-ft-panel-cam.cam-off::after{
  content:"Camera Off";position:absolute;inset:0;display:grid;place-items:center;
  font-size:11px;font-weight:600;color:rgba(255,255,255,.75);z-index:1;
}
.gg-ft-playing{
  margin:0 12px 8px;padding:8px;border-radius:10px;
  background:rgba(255,255,255,.45);display:grid;grid-template-columns:36px 1fr;gap:8px;align-items:center;
}
.gg-ft-playing .art{
  width:36px;height:36px;border-radius:6px;
  background:
    radial-gradient(circle at 40% 35%, #ff8a9a, transparent 55%),
    linear-gradient(145deg,#c02040,#401018);
}
.gg-ft-playing .k{font-size:10px;font-weight:650;color:rgba(60,60,67,.5);margin-bottom:1px}
.gg-ft-playing .t{font-size:12px;font-weight:650;letter-spacing:-.01em}
.gg-ft-playing .a{font-size:11px;color:rgba(60,60,67,.55)}
.gg-ft-menu{padding:2px 4px 8px}
.gg-ft-menu button{
  width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:9px 10px;border-radius:8px;font-size:12px;font-weight:500;text-align:left;
}
.gg-ft-menu button:hover{background:rgba(0,0,0,.05)}
.gg-ft-menu .meta{color:rgba(60,60,67,.5);display:inline-flex;align-items:center;gap:4px}
.gg-ft-captions{
  position:absolute;left:50%;bottom:18px;transform:translateX(-50%);
  width:min(360px,calc(100% - 28px));z-index:3;pointer-events:none;text-align:center;
}
.gg-ft-cap-line{
  display:inline-block;padding:5px 10px;border-radius:8px;margin:2px;
  background:rgba(0,0,0,.5);backdrop-filter:blur(8px);font-size:12px;color:#fff;
}
.gg-ft-incoming{
  position:absolute;inset:0;z-index:20;display:grid;place-items:center;
  background:rgba(0,0,0,.45);backdrop-filter:blur(10px);
}
.gg-ft-incoming-card{
  width:min(300px,calc(100% - 28px));padding:20px 16px;border-radius:16px;text-align:center;
  background:rgba(246,246,248,.92);border:1px solid rgba(255,255,255,.5);
  box-shadow:0 16px 48px rgba(0,0,0,.3);color:#1d1d1f;
}
.gg-ft-incoming-av{
  width:64px;height:64px;border-radius:50%;margin:0 auto 12px;display:grid;place-items:center;
  font-size:20px;font-weight:700;color:#fff;
}
.gg-ft-incoming-card .lbl{font-size:11px;color:rgba(60,60,67,.55);margin-bottom:2px}
.gg-ft-incoming-card .who{font-size:16px;font-weight:650;margin:0 0 2px;letter-spacing:-.02em}
.gg-ft-incoming-card .hdl{font-size:11px;color:rgba(60,60,67,.55)}
.gg-ft-incoming-actions{display:flex;justify-content:center;gap:28px;margin-top:18px}
.gg-ft-incoming-actions button{
  width:52px;height:52px;border-radius:50%;font-size:11px;font-weight:700;color:#fff;
  display:grid;place-items:center;
}
.gg-ft-accept{background:#30d158}
.gg-ft-decline{background:#ff3b30}
.gg-ft-sheet{
  position:absolute;inset:0;z-index:18;display:grid;place-items:center;
  background:rgba(0,0,0,.35);backdrop-filter:blur(6px);
}
.gg-ft-sheet-card{
  width:min(360px,calc(100% - 28px));border-radius:14px;overflow:hidden;
  background:rgba(246,246,248,.96);box-shadow:0 18px 50px rgba(0,0,0,.28);
  border:1px solid rgba(0,0,0,.08);
}
.gg-ft-sheet-bar{
  height:40px;display:flex;align-items:center;gap:8px;padding:0 12px;
  border-bottom:1px solid rgba(0,0,0,.08);font-size:13px;font-weight:650;
}
.gg-ft-sheet-bar .spacer{flex:1}
.gg-ft-sheet-bar .go{
  height:26px;padding:0 12px;border-radius:999px;background:#30d158;color:#fff;font-weight:650;font-size:12px;
}
.gg-ft-sheet-bar .go:disabled{opacity:.4;cursor:default}
.gg-ft-sheet-bar .cancel{color:#007aff;font-weight:550;font-size:12px}
.gg-ft-sheet-body{padding:12px 14px 16px}
.gg-ft-sheet-body label{display:block;font-size:11px;color:rgba(60,60,67,.55);margin-bottom:6px}
.gg-ft-sheet-body input{
  width:100%;height:34px;border-radius:8px;border:0;outline:none;padding:0 10px;
  background:rgba(0,0,0,.05);font-size:13px;
}
.gg-ft-sheet-body input:focus{box-shadow:0 0 0 3px rgba(0,122,255,.2)}
.gg-ft-sheet-hints{margin-top:10px;display:flex;flex-direction:column;gap:2px;max-height:160px;overflow:auto}
.gg-ft-sheet-hints button{
  display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:8px;text-align:left;
}
.gg-ft-sheet-hints button:hover{background:rgba(0,0,0,.05)}
.gg-ft-empty{padding:20px 16px;text-align:center;color:rgba(60,60,67,.4);font-size:12px}
@media (max-width:720px){
  .gg-ft-side{width:210px;flex-basis:210px}
  .gg-ft-panel{width:210px;flex-basis:210px}
  .gg-ft-pip{width:100px;height:76px}
}
`;

function initials(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "?") + (parts[1]?.[0] || "")).toUpperCase();
}

function colorFor(seed) {
  const sum = [...String(seed)].reduce((t, c) => t + c.charCodeAt(0), 0);
  return COLORS[sum % COLORS.length];
}

function seed() {
  const contacts = [
    { id: "ft-1", name: "Maya Chen", handle: "maya@icloud.com", favorite: true },
    { id: "ft-2", name: "Leo Park", handle: "leo@icloud.com", favorite: true },
    { id: "ft-3", name: "Priya Shah", handle: "priya@icloud.com", favorite: false },
    { id: "ft-4", name: "Ashley Rico", handle: "ashley@icloud.com", favorite: true },
    { id: "ft-5", name: "Olivia Rico", handle: "olivia@icloud.com", favorite: true },
    { id: "ft-6", name: "Sam Rivera", handle: "sam@icloud.com", favorite: false },
    { id: "ft-7", name: "Jordan Lee", handle: "jordan@icloud.com", favorite: false },
  ].map((c) => ({ ...c, avatar: initials(c.name), color: colorFor(c.name) }));

  return {
    contacts,
    favorites: contacts.filter((c) => c.favorite).map((c) => c.id),
    upcoming: [],
    recents: [
      { id: uid("rec"), contactId: "ft-4", at: Date.now() - 1800_000, duration: 842, direction: "outgoing", kind: "video" },
      { id: uid("rec"), contactId: "ft-1", at: Date.now() - 3600_000, duration: 312, direction: "outgoing", kind: "video" },
      { id: uid("rec"), contactId: "ft-2", at: Date.now() - 86400_000, duration: 84, direction: "incoming", kind: "video" },
      { id: uid("rec"), contactId: "ft-5", at: Date.now() - 90000_000, duration: 0, direction: "missed", kind: "video" },
      { id: uid("rec"), contactId: "ft-3", at: Date.now() - 172800_000, duration: 410, direction: "incoming", kind: "audio" },
    ],
  };
}

function normalize(raw) {
  const base = seed();
  if (!raw || !Array.isArray(raw.contacts)) return base;
  return {
    contacts: raw.contacts.map((c) => ({
      id: c.id || uid("ft"),
      name: c.name || "Unknown",
      handle: c.handle || "",
      favorite: Boolean(c.favorite),
      avatar: c.avatar || initials(c.name || "?"),
      color: c.color || colorFor(c.name || "?"),
    })),
    favorites: Array.isArray(raw.favorites) ? raw.favorites : base.favorites,
    upcoming: Array.isArray(raw.upcoming) ? raw.upcoming : [],
    recents: Array.isArray(raw.recents) ? raw.recents : base.recents,
  };
}

function formatDur(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatRecent(at) {
  const d = new Date(at);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startY = startToday - 86400000;
  if (d.getTime() >= startToday) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (d.getTime() >= startY) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function recentBucket(at) {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (at >= startToday) return "Today";
  if (at >= startToday - 86400000) return "Yesterday";
  if (at >= startToday - 7 * 86400000) return "Previous 7 Days";
  return "Older";
}

const CAPTIONS = [
  "Can everyone see the bridge mockups?",
  "Yes — the fog layer looks great.",
  "Switching to gallery for a second.",
  "Mic check, one two.",
  "Sharing the selects next.",
  "Hang on one sec.",
];

export function mountFaceTime(root, api) {
  ensureStyle("gg-facetime-app-style", STYLE);

  let state = normalize(loadJSON(STORE_KEY, seed()));
  let selectedId = state.contacts[0]?.id || null;
  let call = null;
  let incoming = null;
  let composing = false;
  let composeQuery = "";
  let callTimer = null;
  let captionTimer = null;
  let ringTimer = null;

  root.innerHTML = `
    <div class="gg-ft">
      <aside class="gg-ft-side" data-side>
        <div class="gg-ft-side-head">
          <button class="gg-ft-pill link" type="button" data-create-link title="Create Link">
            <span class="ico">${ICO.link}</span>Create Link
          </button>
          <button class="gg-ft-pill new" type="button" data-new-ft title="New FaceTime">
            <span class="ico">${ICO.video}</span>New FaceTime
          </button>
        </div>
        <div class="gg-ft-list" data-list></div>
      </aside>
      <main class="gg-ft-main" data-main></main>
    </div>
  `;

  const side = root.querySelector("[data-side]");
  const list = root.querySelector("[data-list]");
  const main = root.querySelector("[data-main]");

  function persist() {
    saveJSON(STORE_KEY, state);
  }

  function contactById(id) {
    return state.contacts.find((c) => c.id === id) || null;
  }

  function selected() {
    return contactById(selectedId);
  }

  function stopTimers() {
    clearInterval(callTimer);
    clearInterval(captionTimer);
    clearTimeout(ringTimer);
    callTimer = null;
    captionTimer = null;
    ringTimer = null;
  }

  function endCall({ missed = false } = {}) {
    if (call) {
      state.recents.unshift({
        id: uid("rec"),
        contactId: call.primaryId,
        at: Date.now(),
        duration: missed ? 0 : call.elapsed,
        direction: missed ? "missed" : call.direction || "outgoing",
        kind: call.audio ? "audio" : "video",
      });
      state.recents = state.recents.slice(0, 40);
      persist();
    }
    stopTimers();
    call = null;
    incoming = null;
    side.style.display = "";
    render();
    showDesktopToast("Call ended");
  }

  function startCall(contact, { direction = "outgoing", participants = null, audio = false } = {}) {
    const buddy = contactById("ft-5");
    const others =
      participants ||
      (contact.id === "ft-4" && buddy
        ? [buddy]
        : state.contacts.filter((c) => c.id !== contact.id).slice(0, 1));
    call = {
      primaryId: contact.id,
      direction,
      elapsed: 0,
      micMuted: false,
      camMuted: audio,
      audio,
      sharePlay: true,
      track: { title: "All Of Me", artist: "Nao", app: "Music" },
      camera: "FaceTime HD Camera",
      micMode: "Standard",
      captionIndex: 0,
      participants: [{ ...contact, self: false }, ...others.map((c) => ({ ...c, self: false }))],
    };
    incoming = null;
    composing = false;
    stopTimers();
    side.style.display = "none";
    callTimer = setInterval(() => {
      if (!call) return;
      call.elapsed += 1;
      const el = root.querySelector("[data-timer]");
      if (el) el.textContent = formatDur(call.elapsed);
    }, 1000);
    captionTimer = setInterval(() => {
      if (!call) return;
      call.captionIndex = (call.captionIndex + 1) % CAPTIONS.length;
      const cap = root.querySelector("[data-captions-inner]");
      if (cap) {
        cap.innerHTML = `
          <div class="gg-ft-cap-line">${esc(CAPTIONS[call.captionIndex])}</div>
        `;
      }
    }, 4000);
    render();
    if (api?.setTitle) api.setTitle(`FaceTime — ${contact.name}`);
  }

  function showIncoming(contact) {
    incoming = contact;
    render();
    ringTimer = setTimeout(() => {
      if (incoming?.id === contact.id) {
        incoming = null;
        state.recents.unshift({
          id: uid("rec"),
          contactId: contact.id,
          at: Date.now(),
          duration: 0,
          direction: "missed",
          kind: "video",
        });
        persist();
        render();
        showDesktopToast(`Missed FaceTime from ${contact.name}`);
      }
    }, 12000);
  }

  function callButtons(contactId) {
    return `
      <span class="gg-ft-acts">
        <button class="gg-ft-vbtn" data-quick-call="${esc(contactId)}" data-mode="video" title="FaceTime Video">${ICO.video}</button>
        <button class="gg-ft-abtn" data-quick-call="${esc(contactId)}" data-mode="audio" title="FaceTime Audio">${ICO.phone}</button>
      </span>`;
  }

  function renderList() {
    const buckets = new Map();
    for (const r of state.recents) {
      const key = recentBucket(r.at);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(r);
    }

    const order = ["Today", "Yesterday", "Previous 7 Days", "Older"];
    let recentHtml = "";
    for (const key of order) {
      const items = buckets.get(key);
      if (!items?.length) continue;
      recentHtml += `<div class="gg-ft-sec">${esc(key)}</div>`;
      recentHtml += items
        .map((r) => {
          const c = contactById(r.contactId);
          if (!c) return "";
          const kind = r.kind === "audio" ? "FaceTime Audio" : "FaceTime Video";
          const label =
            r.direction === "missed"
              ? `Missed ${kind}`
              : r.direction === "incoming"
                ? `${kind}`
                : `${kind}`;
          return `
          <button class="gg-ft-row ${c.id === selectedId ? "active" : ""}" data-contact="${esc(c.id)}" data-recent="${esc(r.id)}">
            <span class="gg-ft-av" style="background:${esc(c.color)}">${esc(c.avatar)}</span>
            <span style="min-width:0;text-align:left">
              <span class="gg-ft-nm ${r.direction === "missed" ? "missed" : ""}">${esc(c.name)}</span>
              <span class="gg-ft-sub">${esc(label)} · ${esc(formatRecent(r.at))}</span>
            </span>
            ${callButtons(c.id)}
          </button>`;
        })
        .join("");
    }

    const upcomingHtml = state.upcoming.length
      ? `<div class="gg-ft-sec">Upcoming</div>` +
        state.upcoming
          .map(
            (u) => `
        <button class="gg-ft-row" data-join-link="${esc(u.id)}">
          <span class="gg-ft-av" style="background:linear-gradient(145deg,#30d158,#0a84ff)">🔗</span>
          <span style="min-width:0;text-align:left">
            <span class="gg-ft-nm">${esc(u.title || "FaceTime Link")}</span>
            <span class="gg-ft-sub">Joinable · ${esc(formatRecent(u.at))}</span>
          </span>
          <span class="gg-ft-acts">
            <button class="gg-ft-vbtn" data-join-link="${esc(u.id)}" title="Join">${ICO.video}</button>
          </span>
        </button>`
          )
          .join("")
      : "";

    list.innerHTML = `
      ${upcomingHtml}
      ${recentHtml || `<div class="gg-ft-empty">No recent calls</div>`}
    `;
  }

  function renderCall() {
    const names = call.participants.map((p) => p.name).join(" & ");
    const primary = call.participants[0];
    const activeCount = Math.max(1, call.participants.length - (call.micMuted ? 0 : 0));
    main.innerHTML = `
      <div class="gg-ft-call">
        <div class="gg-ft-stage">
          <div class="gg-ft-remote ${call.camMuted ? "cam-off" : ""}">
            <span class="gg-ft-remote-label">${esc(primary.name)} · <span data-timer>${esc(formatDur(call.elapsed))}</span></span>
          </div>
          <div class="gg-ft-pip" title="You">
            <span class="gg-ft-pip-lbl">${call.camMuted ? "Camera Off" : "You"}</span>
          </div>
          <div class="gg-ft-captions" aria-live="polite">
            <div data-captions-inner>
              <div class="gg-ft-cap-line">${esc(CAPTIONS[call.captionIndex])}</div>
            </div>
          </div>
        </div>
        <aside class="gg-ft-panel">
          <div class="gg-ft-panel-head">
            <span class="gg-ft-av stack" aria-hidden="true">
              ${call.participants
                .slice(0, 2)
                .map(
                  (p, i) =>
                    `<span style="background:${esc(p.color)};${i === 1 ? "" : ""}">${esc(p.avatar)}</span>`
                )
                .join("")}
            </span>
            <div style="min-width:0">
              <div class="who">${esc(names)}</div>
              <div class="st">${esc(String(activeCount))} Person Active ${ICO.chev}</div>
            </div>
            <button class="gg-ft-x" data-end title="End">${ICO.close}</button>
          </div>
          <div class="gg-ft-panel-acts">
            <button class="gg-ft-pbtn ghost" data-msg title="Message">${ICO.msg}</button>
            <button class="gg-ft-pbtn ${call.camMuted ? "off" : ""}" data-cam title="Camera">${ICO.video}</button>
            <button class="gg-ft-pbtn ${call.micMuted ? "off" : ""}" data-mic title="Mute">${ICO.mic}</button>
            <button class="gg-ft-pbtn" data-share title="SharePlay">${ICO.share}</button>
          </div>
          <div class="gg-ft-panel-cam ${call.camMuted ? "cam-off" : ""}" data-panel-cam></div>
          ${
            call.sharePlay
              ? `<div class="gg-ft-playing">
                  <div class="art" aria-hidden="true"></div>
                  <div>
                    <div class="k">Currently Playing</div>
                    <div class="t">${esc(call.track.title)}</div>
                    <div class="a">${esc(call.track.artist)} · ${esc(call.track.app)}</div>
                  </div>
                </div>`
              : ""
          }
          <div class="gg-ft-menu">
            <button type="button" data-camera-menu>
              <span>${esc(call.camera)}</span>
              <span class="meta">${ICO.chev}</span>
            </button>
            <button type="button" data-mic-menu>
              <span>Mic Mode</span>
              <span class="meta">${esc(call.micMode)} ${ICO.chev}</span>
            </button>
          </div>
        </aside>
      </div>
    `;
  }

  function renderIdle() {
    main.innerHTML = `
      <div class="gg-ft-preview" data-preview>
        <div class="gg-ft-preview-person" aria-hidden="true"></div>
        <span class="gg-ft-preview-hint">Camera</span>
      </div>
    `;
  }

  function renderIncoming() {
    const overlay = document.createElement("div");
    overlay.className = "gg-ft-incoming";
    overlay.dataset.incoming = "1";
    overlay.innerHTML = `
      <div class="gg-ft-incoming-card">
        <div class="gg-ft-incoming-av" style="background:${esc(incoming.color)}">${esc(incoming.avatar)}</div>
        <div class="lbl">FaceTime Video</div>
        <div class="who">${esc(incoming.name)}</div>
        <div class="hdl">${esc(incoming.handle)}</div>
        <div class="gg-ft-incoming-actions">
          <button class="gg-ft-decline" data-decline title="Decline">${ICO.close}</button>
          <button class="gg-ft-accept" data-accept title="Accept">${ICO.video}</button>
        </div>
      </div>
    `;
    root.querySelector(".gg-ft").appendChild(overlay);
  }

  function renderCompose() {
    const q = composeQuery.trim().toLowerCase();
    const hints = state.contacts
      .filter((c) => !q || `${c.name} ${c.handle}`.toLowerCase().includes(q))
      .slice(0, 6);
    const overlay = document.createElement("div");
    overlay.className = "gg-ft-sheet";
    overlay.dataset.compose = "1";
    overlay.innerHTML = `
      <div class="gg-ft-sheet-card">
        <div class="gg-ft-sheet-bar">
          <button type="button" class="cancel" data-compose-cancel>Cancel</button>
          <span class="spacer"></span>
          <span>New FaceTime</span>
          <span class="spacer"></span>
          <button type="button" class="go" data-compose-go ${hints[0] || q.includes("@") ? "" : "disabled"}>FaceTime</button>
        </div>
        <div class="gg-ft-sheet-body">
          <label for="gg-ft-to">To:</label>
          <input id="gg-ft-to" type="text" placeholder="Enter a name, email, or number" value="${esc(composeQuery)}" data-compose-input />
          <div class="gg-ft-sheet-hints">
            ${hints
              .map(
                (c) => `
              <button type="button" data-compose-pick="${esc(c.id)}">
                <span class="gg-ft-av" style="width:28px;height:28px;font-size:10px;background:${esc(c.color)}">${esc(c.avatar)}</span>
                <span style="min-width:0;text-align:left">
                  <span class="gg-ft-nm" style="font-size:12px">${esc(c.name)}</span>
                  <span class="gg-ft-sub">${esc(c.handle)}</span>
                </span>
              </button>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
    root.querySelector(".gg-ft").appendChild(overlay);
    const input = overlay.querySelector("[data-compose-input]");
    queueMicrotask(() => input?.focus());
  }

  function render() {
    root.querySelector("[data-incoming]")?.remove();
    root.querySelector("[data-compose]")?.remove();
    if (!call) {
      side.style.display = "";
      renderList();
      renderIdle();
    } else {
      renderCall();
    }
    if (incoming) renderIncoming();
    if (composing && !call) renderCompose();
    if (api?.setTitle && !call) api.setTitle("FaceTime");
  }

  list.addEventListener("click", (e) => {
    const join = e.target.closest("[data-join-link]");
    if (join) {
      e.stopPropagation();
      const link = state.upcoming.find((u) => u.id === join.dataset.joinLink);
      const c = selected() || state.contacts[0];
      if (link && c && !call) startCall(c, { direction: "outgoing" });
      return;
    }
    const quick = e.target.closest("[data-quick-call]");
    if (quick) {
      e.stopPropagation();
      const contact = contactById(quick.dataset.quickCall);
      if (contact && !call) startCall(contact, { audio: quick.dataset.mode === "audio" });
      return;
    }
    const btn = e.target.closest("[data-contact]");
    if (!btn) return;
    selectedId = btn.dataset.contact;
    render();
  });

  main.addEventListener("click", (e) => {
    if (e.target.closest("[data-mic]") && call) {
      call.micMuted = !call.micMuted;
      renderCall();
      return;
    }
    if (e.target.closest("[data-cam]") && call) {
      call.camMuted = !call.camMuted;
      renderCall();
      return;
    }
    if (e.target.closest("[data-share]") && call) {
      call.sharePlay = !call.sharePlay;
      renderCall();
      showDesktopToast(call.sharePlay ? "SharePlay on" : "SharePlay off");
      return;
    }
    if (e.target.closest("[data-msg]") && call) {
      showDesktopToast("Message");
      return;
    }
    if (e.target.closest("[data-camera-menu]") && call) {
      call.camera = call.camera === "FaceTime HD Camera" ? "Continuity Camera" : "FaceTime HD Camera";
      renderCall();
      return;
    }
    if (e.target.closest("[data-mic-menu]") && call) {
      const modes = ["Standard", "Voice Isolation", "Wide Spectrum"];
      call.micMode = modes[(modes.indexOf(call.micMode) + 1) % modes.length];
      renderCall();
      return;
    }
    if (e.target.closest("[data-end]") && call) {
      endCall();
    }
  });

  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-accept]") && incoming) {
      const c = incoming;
      clearTimeout(ringTimer);
      startCall(c, { direction: "incoming" });
      return;
    }
    if (e.target.closest("[data-decline]") && incoming) {
      clearTimeout(ringTimer);
      state.recents.unshift({
        id: uid("rec"),
        contactId: incoming.id,
        at: Date.now(),
        duration: 0,
        direction: "missed",
        kind: "video",
      });
      persist();
      incoming = null;
      render();
      showDesktopToast("Declined");
      return;
    }
    if (e.target.closest("[data-compose-cancel]")) {
      composing = false;
      composeQuery = "";
      render();
      return;
    }
    const pick = e.target.closest("[data-compose-pick]");
    if (pick) {
      const c = contactById(pick.dataset.composePick);
      if (c) {
        composing = false;
        composeQuery = "";
        selectedId = c.id;
        startCall(c);
      }
      return;
    }
    if (e.target.closest("[data-compose-go]")) {
      const q = composeQuery.trim().toLowerCase();
      const match =
        state.contacts.find((c) => c.name.toLowerCase() === q || c.handle.toLowerCase() === q) ||
        state.contacts.find((c) => `${c.name} ${c.handle}`.toLowerCase().includes(q));
      if (match) {
        composing = false;
        composeQuery = "";
        selectedId = match.id;
        startCall(match);
      } else {
        showDesktopToast("No FaceTime contact found");
      }
    }
  });

  root.addEventListener("input", (e) => {
    if (e.target.matches("[data-compose-input]")) {
      composeQuery = e.target.value;
      const card = root.querySelector("[data-compose] .gg-ft-sheet-card");
      if (!card) return;
      const q = composeQuery.trim().toLowerCase();
      const hints = state.contacts
        .filter((c) => !q || `${c.name} ${c.handle}`.toLowerCase().includes(q))
        .slice(0, 6);
      const hintsEl = card.querySelector(".gg-ft-sheet-hints");
      const go = card.querySelector("[data-compose-go]");
      if (go) go.disabled = !(hints[0] || q.includes("@") || /\d{3}/.test(q));
      if (hintsEl) {
        hintsEl.innerHTML = hints
          .map(
            (c) => `
          <button type="button" data-compose-pick="${esc(c.id)}">
            <span class="gg-ft-av" style="width:28px;height:28px;font-size:10px;background:${esc(c.color)}">${esc(c.avatar)}</span>
            <span style="min-width:0;text-align:left">
              <span class="gg-ft-nm" style="font-size:12px">${esc(c.name)}</span>
              <span class="gg-ft-sub">${esc(c.handle)}</span>
            </span>
          </button>`
          )
          .join("");
      }
    }
  });

  root.querySelector("[data-create-link]").addEventListener("click", () => {
    const id = uid("link");
    const link = `https://facetime.apple.com/join/${id.slice(-8)}`;
    state.upcoming.unshift({
      id,
      title: "FaceTime Link",
      url: link,
      at: Date.now(),
    });
    state.upcoming = state.upcoming.slice(0, 8);
    persist();
    render();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).then(
        () => showDesktopToast("FaceTime link copied"),
        () => showDesktopToast(link)
      );
    } else {
      showDesktopToast(link);
    }
  });

  root.querySelector("[data-new-ft]").addEventListener("click", () => {
    if (call) return;
    composing = true;
    composeQuery = "";
    render();
  });

  root.querySelector("[data-create-link]").addEventListener("dblclick", () => {
    if (call || incoming) return;
    const pool = state.contacts.filter((c) => c.id !== selectedId);
    const contact = pool[Math.floor(Math.random() * pool.length)] || state.contacts[0];
    if (contact) showIncoming(contact);
  });

  persist();
  render();
}
