import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle } from "./shared.js";

const STORE_KEY = "gg-photos-v4";
const MAX_DATA_URL = 700_000;
const MAX_PERSISTED_UPLOADS = 24;
const sessionUrls = new Map();

const STYLE = `
.gg-ph{width:100%;height:100%;min-height:0;display:flex;overflow:hidden;position:relative;color:#1d1d1f;font-size:12px;line-height:1.25;background:#fff;overscroll-behavior:contain;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif}
.gg-ph *{box-sizing:border-box}
.gg-ph button,.gg-ph input,.gg-ph select{font:inherit;color:inherit}
.gg-ph button{border:0;cursor:pointer;background:transparent}
.gg-ph-side{
  width:188px;flex:0 0 188px;padding:4px 8px 12px;overflow:auto;
  background:rgba(246,246,248,.82);border-right:1px solid rgba(0,0,0,.08);
  backdrop-filter:blur(28px) saturate(180%);-webkit-backdrop-filter:blur(28px) saturate(180%);
}
.gg-ph-side.collapsed{width:0;flex-basis:0;padding:0;opacity:0;overflow:hidden;border:0;pointer-events:none}
.gg-ph-sec{
  margin:14px 8px 4px;font-size:11px;font-weight:600;color:rgba(60,60,67,.45);
  letter-spacing:-.01em;display:flex;align-items:center;gap:4px;user-select:none;
}
.gg-ph-sec.btn{width:calc(100% - 4px);margin-left:2px;margin-right:2px;padding:3px 6px;border-radius:6px;text-align:left}
.gg-ph-sec.btn:hover{background:rgba(0,0,0,.04)}
.gg-ph-sec .chev{font-size:9px;opacity:.55;width:10px}
.gg-ph-nav{
  width:100%;display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:6px;
  font-size:12px;text-align:left;color:#1d1d1f;min-height:26px;
}
.gg-ph-nav:hover{background:rgba(0,0,0,.045)}
.gg-ph-nav.active{background:rgba(0,0,0,.08);color:#007aff;font-weight:500}
.gg-ph-nav.active .ico{color:#007aff;opacity:1}
.gg-ph-nav .ico{
  width:16px;height:16px;display:grid;place-items:center;flex:0 0 auto;
  color:rgba(60,60,67,.72);opacity:.95;line-height:1;
}
.gg-ph-nav .ico svg{width:14px;height:14px;display:block}
.gg-ph-nav .lbl{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-ph-nav .lock{margin-left:auto;opacity:.4;font-size:10px;flex:0 0 auto}
.gg-ph-nav .thumb{width:16px;height:16px;border-radius:2px;object-fit:cover;flex:0 0 auto;background:rgba(0,0,0,.08)}
.gg-ph-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff;position:relative}
.gg-ph-bar{
  height:44px;min-height:44px;display:flex;align-items:center;gap:8px;padding:0 12px;
  border-bottom:1px solid rgba(0,0,0,.06);flex:0 0 auto;position:relative;z-index:5;
  background:rgba(255,255,255,.78);backdrop-filter:blur(22px) saturate(160%);
  -webkit-backdrop-filter:blur(22px) saturate(160%);
}
.gg-ph.library-bleed .gg-ph-bar{
  position:absolute;left:0;right:0;top:0;border-bottom:0;
  background:linear-gradient(180deg,rgba(0,0,0,.42),rgba(0,0,0,.12) 70%,transparent);
  color:#fff;
}
.gg-ph.library-bleed .gg-ph-bar .gg-ph-title{color:#fff}
.gg-ph.library-bleed .gg-ph-bar .gg-ph-sub{color:rgba(255,255,255,.78)}
.gg-ph.library-bleed .gg-ph-pill{
  background:rgba(255,255,255,.22);border:0.5px solid rgba(255,255,255,.18);color:#fff;
  backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);
}
.gg-ph.library-bleed .gg-ph-pill button{color:#fff}
.gg-ph.library-bleed .gg-ph-pill button:hover{background:rgba(255,255,255,.14)}
.gg-ph.library-bleed .gg-ph-search-btn{background:rgba(255,255,255,.22);color:#fff;border:0.5px solid rgba(255,255,255,.18)}
.gg-ph-titlewrap{display:flex;flex-direction:column;justify-content:center;min-width:0;padding-right:8px}
.gg-ph-title{font-size:15px;font-weight:700;letter-spacing:-.02em;line-height:1.15;color:#1d1d1f}
.gg-ph-sub{font-size:11px;font-weight:500;color:rgba(60,60,67,.55);margin-top:1px}
.gg-ph-bar .spacer{flex:1}
.gg-ph-pill{
  display:inline-flex;align-items:center;height:28px;padding:0 2px;border-radius:999px;
  background:rgba(0,0,0,.05);border:0.5px solid rgba(0,0,0,.06);gap:0;
}
.gg-ph-pill button{
  min-width:28px;height:24px;padding:0 10px;border-radius:999px;display:grid;place-items:center;
  color:rgba(28,28,30,.78);font-size:13px;font-weight:500;
}
.gg-ph-pill button:hover{background:rgba(0,0,0,.06)}
.gg-ph-pill .div{width:1px;height:14px;background:rgba(0,0,0,.12);flex:0 0 auto}
.gg-ph.library-bleed .gg-ph-pill .div{background:rgba(255,255,255,.28)}
.gg-ph-view-wrap{position:relative}
.gg-ph-view-btn{
  height:28px;padding:0 12px;border-radius:999px;display:inline-flex;align-items:center;gap:6px;
  font-size:12px;font-weight:600;background:rgba(0,0,0,.05);border:0.5px solid rgba(0,0,0,.06);
  color:#1d1d1f;
}
.gg-ph.library-bleed .gg-ph-view-btn{
  background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.18);color:#fff;
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
}
.gg-ph-view-btn .chev{font-size:9px;opacity:.7}
.gg-ph-view-menu{
  position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);z-index:40;
  min-width:140px;padding:4px;border-radius:10px;
  background:rgba(255,255,255,.92);border:0.5px solid rgba(0,0,0,.1);
  box-shadow:0 10px 30px rgba(0,0,0,.18);backdrop-filter:blur(20px);
}
.gg-ph-view-menu.hidden{display:none}
.gg-ph-view-menu button{
  width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:6px 10px;border-radius:6px;font-size:12px;text-align:left;color:#1d1d1f;
}
.gg-ph-view-menu button:hover{background:rgba(0,0,0,.05)}
.gg-ph-view-menu button.on{color:#007aff;font-weight:600}
.gg-ph-view-menu button .check{width:12px;opacity:0}
.gg-ph-view-menu button.on .check{opacity:1}
.gg-ph-tools{display:inline-flex;align-items:center;gap:0;height:28px;padding:0 2px;border-radius:999px;
  background:rgba(0,0,0,.05);border:0.5px solid rgba(0,0,0,.06)}
.gg-ph.library-bleed .gg-ph-tools{
  background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.18);
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
}
.gg-ph-tools button{
  width:28px;height:24px;border-radius:999px;display:grid;place-items:center;
  color:rgba(28,28,30,.72);font-size:13px;
}
.gg-ph.library-bleed .gg-ph-tools button{color:#fff}
.gg-ph-tools button:hover{background:rgba(0,0,0,.06)}
.gg-ph.library-bleed .gg-ph-tools button:hover{background:rgba(255,255,255,.14)}
.gg-ph-search-btn{
  width:28px;height:28px;border-radius:999px;display:grid;place-items:center;
  background:rgba(0,0,0,.05);border:0.5px solid rgba(0,0,0,.06);color:rgba(28,28,30,.72);font-size:13px;
}
.gg-ph-search-btn:hover{background:rgba(0,0,0,.08)}
.gg-ph-search-pop{
  position:absolute;right:12px;top:46px;z-index:30;width:200px;padding:6px;
  border-radius:10px;background:rgba(255,255,255,.95);border:0.5px solid rgba(0,0,0,.1);
  box-shadow:0 8px 24px rgba(0,0,0,.14);
}
.gg-ph-search-pop.hidden{display:none}
.gg-ph-search-pop input{
  width:100%;height:28px;border:0;border-radius:6px;padding:0 8px;
  background:rgba(0,0,0,.05);outline:none;font-size:12px;
}
.gg-ph-zoom-slider{display:inline-flex;align-items:center;gap:6px;min-width:120px}
.gg-ph-zoom-slider .zico{width:14px;height:14px;display:grid;place-items:center;font-size:13px;color:rgba(60,60,67,.55);line-height:1}
.gg-ph-zoom-slider input[type=range]{width:90px;accent-color:#007aff;height:14px}
.gg-ph-import-btns{display:inline-flex;align-items:center;gap:8px}
.gg-ph-import-btns .gg-ph-ibtn{
  height:28px;padding:0 12px;border-radius:8px;font-size:12px;font-weight:500;
  background:#fff;border:0.5px solid rgba(0,0,0,.14);color:#1d1d1f;
}
.gg-ph-import-btns .gg-ph-ibtn:disabled{opacity:.4;color:rgba(60,60,67,.55)}
.gg-ph-import-btns .gg-ph-ibtn.primary{font-weight:600}
.gg-ph-body{flex:1;min-height:0;overflow:auto;overflow-y:auto;overflow-x:hidden;padding:10px 12px 56px;background:#fff;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}
.gg-ph.library-bleed .gg-ph-body{padding:0 0 56px;background:#fff;overflow:auto;overflow-y:auto}
.gg-ph-import-head{padding:8px 4px 14px}
.gg-ph-import-head h2{margin:0;font-size:28px;font-weight:700;letter-spacing:-.03em;color:#1d1d1f}
.gg-ph-import-opts{display:flex;align-items:center;gap:18px;margin-top:10px;font-size:12px;color:#1d1d1f}
.gg-ph-import-opts label{display:inline-flex;align-items:center;gap:6px}
.gg-ph-import-opts select{
  height:24px;padding:0 8px;border-radius:6px;border:0.5px solid rgba(0,0,0,.14);
  background:#fff;font-size:12px;
}
.gg-ph-import-sub{margin:10px 0 8px;font-size:13px;font-weight:650;color:#1d1d1f}
.gg-ph-allhead{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0 0 8px;padding:0 2px}
.gg-ph-allhead .range{font-size:13px;font-weight:650;letter-spacing:-.01em;color:#1d1d1f}
.gg-ph-filter{
  height:22px;padding:0 8px;border-radius:6px;font-size:11px;color:rgba(28,28,30,.72);
  background:rgba(0,0,0,.05);border:0.5px solid rgba(0,0,0,.08);
}
.gg-ph-filter strong{color:#1d1d1f;font-weight:600}
.gg-ph-empty{height:100%;min-height:160px;display:grid;place-items:center;color:rgba(60,60,67,.45);font-size:12px}
.gg-ph-day{margin:0 0 12px}
.gg-ph-day-h{
  position:sticky;top:0;z-index:2;margin:0 0 4px;padding:6px 2px;
  font-size:13px;font-weight:650;color:#1d1d1f;
  background:linear-gradient(#fff 72%,transparent);
}
.gg-ph.library-bleed .gg-ph-day{margin:0}
.gg-ph.library-bleed .gg-ph-day-h{
  padding:10px 12px 6px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.45);
  background:linear-gradient(180deg,rgba(0,0,0,.35),transparent);
}
.gg-ph-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}
.gg-ph-grid.opaque{
  gap:1px;background:#fff;padding:0;
  grid-template-columns:repeat(auto-fill,minmax(118px,1fr));
}
.gg-ph-grid.import-grid{
  gap:10px;background:transparent;
  grid-template-columns:repeat(auto-fill,minmax(120px,1fr));
  align-items:start;
}
.gg-ph-tile{
  position:relative;aspect-ratio:1;padding:0;overflow:hidden;border-radius:0;
  background:#e8e8ed;outline:none;
}
.gg-ph-grid.import-grid .gg-ph-tile{aspect-ratio:auto;background:transparent}
.gg-ph-grid.import-grid .gg-ph-tile img{
  width:100%;height:auto;max-height:160px;object-fit:cover;border-radius:2px;
  aspect-ratio:auto;min-height:90px;
}
.gg-ph-tile img,.gg-ph-tile .gg-ph-grad{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
.gg-ph-tile.sel{box-shadow:inset 0 0 0 3px #007aff}
.gg-ph-tile .fav{
  position:absolute;left:5px;bottom:5px;width:14px;height:14px;
  color:#fff;font-size:11px;line-height:14px;text-align:center;
  display:none;pointer-events:none;text-shadow:0 1px 2px rgba(0,0,0,.55);
  filter:drop-shadow(0 0 1px rgba(0,0,0,.4));
}
.gg-ph-tile.faved .fav{display:block}
.gg-ph-years,.gg-ph-months{display:grid;gap:10px;padding:8px}
.gg-ph-years{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
.gg-ph-months{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.gg-ph-collage{
  position:relative;aspect-ratio:1.15;border-radius:6px;overflow:hidden;
  background:#e8e8ed;padding:0;cursor:pointer;text-align:left;
}
.gg-ph-collage img,.gg-ph-collage .gg-ph-grad{width:100%;height:100%;object-fit:cover;display:block}
.gg-ph-collage .cap{
  position:absolute;left:0;right:0;bottom:0;padding:22px 8px 7px;
  background:linear-gradient(transparent,rgba(0,0,0,.55));
  color:#fff;font-size:13px;font-weight:650;
}
.gg-ph-collage .cap span{display:block;font-size:11px;font-weight:400;opacity:.85}
.gg-ph-people{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:12px;padding:16px 12px}
.gg-ph-person{display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;cursor:pointer}
.gg-ph-person .face{width:72px;height:72px;border-radius:50%;overflow:hidden;background:#e8e8ed}
.gg-ph-person .face img{width:100%;height:100%;object-fit:cover}
.gg-ph-person .nm{font-size:11px;color:rgba(28,28,30,.65);text-align:center}
.gg-ph-places-map{
  margin:12px;height:180px;border-radius:12px;overflow:hidden;position:relative;
  background:linear-gradient(145deg,#c9d9c3 0%,#a8c4b8 40%,#8eb4c8 100%);
  border:0.5px solid rgba(0,0,0,.08);
}
.gg-ph-places-map .pin{
  position:absolute;width:10px;height:10px;border-radius:50%;background:#ff3b30;
  border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);transform:translate(-50%,-50%);
}
.gg-ph-bottom-seg{
  position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:6;
  display:inline-flex;padding:2px;border-radius:999px;gap:0;
  background:rgba(246,246,248,.88);border:0.5px solid rgba(0,0,0,.1);
  box-shadow:0 6px 24px rgba(0,0,0,.16);backdrop-filter:blur(18px) saturate(160%);
  -webkit-backdrop-filter:blur(18px) saturate(160%);
}
.gg-ph-bottom-seg.hidden{display:none}
.gg-ph-bottom-seg button{
  padding:0 14px;height:26px;border-radius:999px;font-size:11px;font-weight:500;
  color:rgba(28,28,30,.72);white-space:nowrap;
}
.gg-ph-bottom-seg button.on{background:#007aff;color:#fff;font-weight:600}
.gg-ph-viewer{
  position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;
  background:#000;color:#fff;
}
.gg-ph-viewer.hidden{display:none!important}
.gg-ph-vbar{
  height:38px;min-height:38px;display:flex;align-items:center;gap:4px;padding:0 8px;
  background:rgba(28,28,30,.88);border-bottom:1px solid rgba(255,255,255,.08);
  backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
}
.gg-ph-vbar .gg-btn,.gg-ph-vbar .gg-icon-btn{color:#fff}
.gg-ph-vbar .meta{min-width:0;flex:1;font-size:11px;color:rgba(255,255,255,.65);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-ph-vbar .meta strong{color:#fff;font-weight:600;margin-right:6px}
.gg-ph-stage-wrap{flex:1;min-height:0;display:flex;overflow:hidden}
.gg-ph-stage{flex:1;min-width:0;display:grid;place-items:center;padding:12px;position:relative;background:#000}
.gg-ph-stage img,.gg-ph-stage .gg-ph-grad{
  max-width:100%;max-height:100%;object-fit:contain;
  transition:filter .15s ease,transform .2s ease,object-position .15s ease;
}
.gg-ph-navbtn{
  position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;
  background:rgba(255,255,255,.12);color:#fff;font-size:18px;line-height:36px;text-align:center;
}
.gg-ph-navbtn:hover{background:rgba(255,255,255,.22)}
.gg-ph-navbtn.prev{left:10px}
.gg-ph-navbtn.next{right:10px}
.gg-ph-info{
  width:220px;flex:0 0 220px;padding:10px 12px;overflow:auto;
  background:#1c1c1e;border-left:1px solid rgba(255,255,255,.08);font-size:11px;color:rgba(255,255,255,.65);
}
.gg-ph-info.hidden{display:none}
.gg-ph-info h4{margin:0 0 8px;font-size:12px;font-weight:600;color:#fff}
.gg-ph-info dl{margin:0;display:grid;grid-template-columns:72px 1fr;gap:5px 6px}
.gg-ph-info dt{color:rgba(255,255,255,.45)}
.gg-ph-info dd{color:#fff;word-break:break-word}
.gg-ph-edit{
  height:auto;max-height:200px;padding:8px 10px;display:flex;flex-direction:column;gap:8px;
  background:#1c1c1e;border-top:1px solid rgba(255,255,255,.08);flex:0 0 auto;color:#f5f5f7;
}
.gg-ph-edit.hidden{display:none!important}
.gg-ph-edit-tabs{display:flex;gap:2px}
.gg-ph-edit-tabs button{padding:4px 12px;border-radius:6px;font-size:11px;font-weight:500;color:rgba(255,255,255,.55)}
.gg-ph-edit-tabs button.on{background:rgba(255,255,255,.12);color:#fff}
.gg-ph-edit-body{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}
.gg-ph-sliders{display:flex;flex-direction:column;gap:6px;min-width:200px;flex:1}
.gg-ph-sliders label{display:grid;grid-template-columns:78px 1fr 36px;gap:8px;align-items:center;font-size:11px;color:rgba(255,255,255,.5)}
.gg-ph-sliders input[type=range]{width:100%;accent-color:#0a84ff}
.gg-ph-sliders .val{text-align:right;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.7)}
.gg-ph-filters{display:flex;gap:6px;flex-wrap:wrap}
.gg-ph-filters button{
  width:56px;padding:4px 0;border-radius:6px;font-size:10px;color:rgba(255,255,255,.6);
  background:rgba(255,255,255,.08);display:flex;flex-direction:column;align-items:center;gap:3px;
}
.gg-ph-filters button .swatch{width:40px;height:28px;border-radius:3px;background:#555;object-fit:cover}
.gg-ph-filters button.on{outline:2px solid #0a84ff;color:#fff}
.gg-ph-crop{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.gg-ph-crop label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:rgba(255,255,255,.5);min-width:120px}
@media (max-width:720px){
  .gg-ph-side{width:156px;flex-basis:156px}
  .gg-ph-info{width:180px;flex-basis:180px}
  .gg-ph-grid.opaque{grid-template-columns:repeat(auto-fill,minmax(72px,1fr))}
  .gg-ph-bottom-seg button{padding:0 8px;font-size:10px}
}
`;

const FILTERS = {
  none: { label: "Original", css: "" },
  vivid: { label: "Vivid", css: "saturate(1.45) contrast(1.08)" },
  dramatic: { label: "Dramatic", css: "contrast(1.25) brightness(.95) saturate(1.15)" },
  mono: { label: "Mono", css: "grayscale(1) contrast(1.05)" },
  silvertone: { label: "Silver", css: "grayscale(1) contrast(1.15) brightness(1.05)" },
  noir: { label: "Noir", css: "grayscale(1) contrast(1.4) brightness(.9)" },
  warm: { label: "Warm", css: "sepia(.22) saturate(1.15) brightness(1.02)" },
  cool: { label: "Cool", css: "hue-rotate(12deg) saturate(1.1) brightness(1.02)" },
  fade: { label: "Fade", css: "contrast(.88) brightness(1.08) saturate(.7)" },
};

const ICO = {
  library: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="3.5" width="8" height="6.5" rx="1"/><rect x="5" y="6" width="8" height="6.5" rx="1"/></svg>`,
  collections: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 5.5h10v7.5H3z"/><path d="M5 5.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.5"/></svg>`,
  heart: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 13s-5-3.2-5-6.2A2.8 2.8 0 0 1 8 5.2a2.8 2.8 0 0 1 5 1.6C13 9.8 8 13 8 13z"/></svg>`,
  saved: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3.5 8.5v4h9v-4"/><path d="M8 3v8"/><path d="M5.5 8.5 8 11l2.5-2.5"/></svg>`,
  map: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 4.5 6 3l4 2 3.5-1.5v9L10 14l-4-2-3.5 1.5z"/><path d="M6 3v9M10 5v9"/></svg>`,
  video: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="4.5" width="8.5" height="7" rx="1.2"/><path d="m10.5 7 3-1.5v5L10.5 9z"/></svg>`,
  shot: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 5.5h2l1-1.5h4l1 1.5h2v7H3z"/><circle cx="8" cy="9" r="2.2"/></svg>`,
  people: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="6.2" r="1.6"/><path d="M4.8 12c.7-1.6 1.9-2.4 3.2-2.4s2.5.8 3.2 2.4"/></svg>`,
  trash: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3.5 5h9M6 5V3.5h4V5M5 5l.5 8h5L11 5"/></svg>`,
  phone: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4.5" y="1.5" width="7" height="13" rx="1.4"/><path d="M7 12.5h2"/></svg>`,
  lock: `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5"/></svg>`,
};

const SEED = [
  { id: "seed-gg", title: "Golden Gate Light", src: "assets/wallpapers/gg-light.jpg", createdAt: "2026-07-20T16:10:00.000Z", location: "San Francisco", people: ["Maya"], album: "Golden Gate", tags: ["bridge"], favorite: true },
  { id: "seed-bridge", title: "Bridge Wallpaper", src: "assets/wallpapers/bridge.svg", createdAt: "2026-07-21T10:30:00.000Z", location: "Marin Headlands", people: [], album: "Golden Gate", tags: ["illustration"] },
  { id: "seed-photo", title: "Bay Afternoon", src: "assets/wallpapers/gg-photo.jpg", createdAt: "2026-06-02T15:00:00.000Z", location: "Crissy Field", people: ["Leo"], album: "Outings", tags: ["bay"] },
  { id: "seed-1015", title: "Mountain Lake", src: "https://picsum.photos/id/1015/1400/1000", createdAt: "2025-09-15T18:15:00.000Z", location: "Yosemite", people: [], album: "Travel", tags: ["nature"] },
  { id: "seed-1025", title: "Best Friend", src: "https://picsum.photos/id/1025/1200/1200", createdAt: "2025-05-11T09:20:00.000Z", location: "Home", people: ["Nova"], album: "People", tags: ["portrait", "selfie"], kind: "selfie", favorite: true },
  { id: "seed-1036", title: "Forest Road", src: "https://picsum.photos/id/1036/1500/1000", createdAt: "2024-11-02T14:45:00.000Z", location: "Marin", people: [], album: "Travel", tags: ["road"] },
  { id: "seed-1043", title: "Coastal Ridge", src: "https://picsum.photos/id/1043/1400/900", createdAt: "2024-08-24T21:05:00.000Z", location: "Point Reyes", people: ["Maya", "Leo"], album: "Outings", tags: ["coast"] },
  { id: "seed-1069", title: "Dusk City", src: "https://picsum.photos/id/1069/1200/900", createdAt: "2023-12-09T23:10:00.000Z", location: "Downtown", people: [], album: "City", tags: ["night"], kind: "video" },
  { id: "seed-1084", title: "Desert Air", src: "https://picsum.photos/id/1084/1300/900", createdAt: "2023-06-13T17:40:00.000Z", location: "Death Valley", people: [], album: "Travel", tags: ["desert"] },
  { id: "seed-1016", title: "Valley Light", src: "https://picsum.photos/id/1016/1400/900", createdAt: "2024-07-16T11:20:00.000Z", location: "Yosemite", people: [], album: "Travel", tags: ["nature"] },
  { id: "seed-1018", title: "Harbor Morning", src: "https://picsum.photos/id/1018/1200/900", createdAt: "2024-07-15T09:05:00.000Z", location: "Sausalito", people: ["Maya"], album: "Outings", tags: ["bay"] },
  { id: "seed-1020", title: "Trail Walk", src: "https://picsum.photos/id/1020/1000/1400", createdAt: "2024-07-15T16:40:00.000Z", location: "Marin", people: ["Leo"], album: "Outings", tags: ["hike"] },
  { id: "seed-screen", title: "Desktop Capture", src: "assets/wallpapers/gg-light.jpg", createdAt: "2026-07-18T11:00:00.000Z", location: "", people: [], album: "", tags: ["screenshot"], kind: "screenshot" },
];

const ZOOM_LABELS = { years: "Years", months: "Months", days: "Days", all: "All Photos" };

function normalize(photo) {
  return {
    id: photo.id || uid("photo"),
    title: photo.title || "Untitled",
    src: photo.src || "",
    gradient: photo.gradient || "",
    createdAt: photo.createdAt || new Date().toISOString(),
    favorite: Boolean(photo.favorite),
    hidden: Boolean(photo.hidden),
    trashed: Boolean(photo.trashed),
    location: photo.location || "",
    people: Array.isArray(photo.people) ? photo.people : [],
    album: photo.album || "",
    tags: Array.isArray(photo.tags) ? photo.tags : [],
    kind: photo.kind || "photo",
    mime: photo.mime || "image/jpeg",
    size: Number(photo.size) || 0,
    sessionOnly: Boolean(photo.sessionOnly),
    edits: {
      rotate: 0,
      cropX: 50,
      cropY: 50,
      cropZoom: 1,
      filter: "none",
      brightness: 1,
      contrast: 1,
      saturate: 1,
      warmth: 0,
      ...(photo.edits || {}),
    },
  };
}

function loadLibrary() {
  const saved = loadJSON(STORE_KEY, null) || loadJSON("gg-photos-v3", { photos: [], albums: [] });
  const map = new Map((Array.isArray(saved.photos) ? saved.photos : []).map((p) => [p.id, normalize(p)]));
  for (const seed of SEED) {
    if (!map.has(seed.id)) map.set(seed.id, normalize(seed));
  }
  const albums = Array.isArray(saved.albums) && saved.albums.length
    ? saved.albums
    : [...new Set([...map.values()].map((p) => p.album).filter(Boolean))].map((title) => ({ id: uid("album"), title }));
  return { photos: [...map.values()], albums };
}

function readDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Read failed"));
    reader.readAsDataURL(file);
  });
}

function formatDay(value) {
  return new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date(value));
}

function formatShort(value) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

function formatRange(photos) {
  if (!photos.length) return "";
  const oldest = photos[photos.length - 1];
  const newest = photos[0];
  const a = new Date(oldest.createdAt);
  const b = new Date(newest.createdAt);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    if (a.getDate() === b.getDate()) {
      return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(b);
    }
    return `${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(a)} – ${new Intl.DateTimeFormat(undefined, { day: "numeric", year: "numeric" }).format(b)}`;
  }
  return `${formatShort(oldest.createdAt)} – ${formatShort(newest.createdAt)}`;
}

function dayKey(value) {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function monthKey(value) {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function yearKey(value) {
  return String(new Date(value).getFullYear());
}

function cssFilter(edits) {
  const parts = [
    FILTERS[edits.filter]?.css || "",
    `brightness(${edits.brightness})`,
    `contrast(${edits.contrast})`,
    `saturate(${edits.saturate})`,
    edits.warmth
      ? `sepia(${Math.abs(edits.warmth) * 0.35}) hue-rotate(${edits.warmth > 0 ? -12 : 18}deg)`
      : "",
  ].filter(Boolean);
  return parts.join(" ");
}

function defaultEdits() {
  return { rotate: 0, cropX: 50, cropY: 50, cropZoom: 1, filter: "none", brightness: 1, contrast: 1, saturate: 1, warmth: 0 };
}

function navIcon(name) {
  return `<span class="ico" aria-hidden="true">${ICO[name] || ""}</span>`;
}

export function mountPhotos(root, api) {
  ensureStyle("gg-photos-app-css", STYLE);

  const state = loadLibrary();
  let section = "library";
  let query = "";
  let zoom = "all";
  let gridZoom = 3;
  let selectedId = null;
  let selectedIds = new Set();
  let viewerId = null;
  let showInfo = false;
  let editMode = false;
  let editTab = "adjust";
  let personFilter = "";
  let sidebarOpen = true;
  let viewMenuOpen = false;
  let searchOpen = false;
  let openPhotosAfterImport = true;
  let importAlbum = "";
  const expanded = { albums: true, sharing: false, media: false, utilities: false, projects: false, devices: true, pinned: true };

  root.innerHTML = `
    <div class="gg-ph gg-app">
      <aside class="gg-ph-side" data-side></aside>
      <main class="gg-ph-main">
        <div class="gg-ph-bar" data-bar>
          <button type="button" class="gg-ph-search-btn" data-sidebar-toggle title="Toggle Sidebar" aria-label="Toggle Sidebar" style="margin-right:4px">▥</button>
          <div class="gg-ph-titlewrap" data-titlewrap>
            <div class="gg-ph-title" data-title>Library</div>
            <div class="gg-ph-sub" data-subtitle></div>
          </div>
          <span class="spacer"></span>
          <div class="gg-ph-zoom-slider" data-zoom-slider title="Zoom" hidden>
            <span class="zico" aria-hidden="true">−</span>
            <input type="range" min="1" max="5" step="1" value="3" data-grid-zoom />
            <span class="zico" aria-hidden="true">+</span>
          </div>
          <div class="gg-ph-pill" data-zoom-pill title="Zoom">
            <button type="button" data-zoom-out aria-label="Zoom out">−</button>
            <span class="div"></span>
            <button type="button" data-zoom-in aria-label="Zoom in">+</button>
          </div>
          <div class="gg-ph-view-wrap" data-view-wrap>
            <button type="button" class="gg-ph-view-btn" data-view-btn>
              <span data-view-label>All Photos</span>
              <span class="chev">▾</span>
            </button>
            <div class="gg-ph-view-menu hidden" data-view-menu>
              <button type="button" data-z="years"><span>Years</span><span class="check">✓</span></button>
              <button type="button" data-z="months"><span>Months</span><span class="check">✓</span></button>
              <button type="button" data-z="days"><span>Days</span><span class="check">✓</span></button>
              <button type="button" data-z="all" class="on"><span>All Photos</span><span class="check">✓</span></button>
            </div>
          </div>
          <div class="gg-ph-import-btns" data-import-btns hidden>
            <button type="button" class="gg-ph-ibtn" data-import-selected disabled>Import Selected</button>
            <button type="button" class="gg-ph-ibtn primary" data-import-all>Import All New Photos</button>
          </div>
          <div class="gg-ph-tools" data-tools>
            <button type="button" data-info-bar title="Info">ⓘ</button>
            <button type="button" data-share title="Share">⬆︎</button>
            <button type="button" data-fav-bar title="Favorite">♡</button>
            <button type="button" data-upload title="Import">▢</button>
          </div>
          <button type="button" class="gg-ph-search-btn" data-search-toggle title="Search" aria-label="Search">⌕</button>
          <div class="gg-ph-search-pop hidden" data-search-pop>
            <input data-search type="search" placeholder="Search" autocomplete="off" />
          </div>
          <input data-file type="file" accept="image/*" multiple hidden />
        </div>
        <div class="gg-ph-body" data-body></div>
        <div class="gg-ph-bottom-seg" data-bottom-seg>
          <button type="button" data-z="years">Years</button>
          <button type="button" data-z="months">Months</button>
          <button type="button" data-z="days">Days</button>
          <button type="button" data-z="all" class="on">All Photos</button>
        </div>
      </main>
      <div class="gg-ph-viewer hidden" data-viewer>
        <div class="gg-ph-vbar">
          <button class="gg-btn" type="button" data-close>Done</button>
          <div class="meta"><strong data-v-title></strong><span data-v-date></span></div>
          <button class="gg-icon-btn" type="button" data-fav title="Favorite">♥</button>
          <button class="gg-btn" type="button" data-info-toggle>Info</button>
          <button class="gg-btn" type="button" data-edit-toggle>Edit</button>
          <button class="gg-btn danger" type="button" data-delete>Delete</button>
        </div>
        <div class="gg-ph-stage-wrap">
          <div class="gg-ph-stage" data-stage>
            <button class="gg-ph-navbtn prev" type="button" data-prev aria-label="Previous">‹</button>
            <button class="gg-ph-navbtn next" type="button" data-next aria-label="Next">›</button>
          </div>
          <aside class="gg-ph-info hidden" data-info></aside>
        </div>
        <div class="gg-ph-edit hidden" data-edit>
          <div class="gg-ph-edit-tabs">
            <button type="button" data-etab="adjust" class="on">Adjust</button>
            <button type="button" data-etab="filters">Filters</button>
            <button type="button" data-etab="crop">Crop</button>
            <span class="spacer" style="flex:1"></span>
            <button class="gg-btn" type="button" data-reset>Revert</button>
          </div>
          <div class="gg-ph-edit-body" data-edit-body></div>
        </div>
      </div>
    </div>
  `;

  const shell = root.querySelector(".gg-ph");
  const side = root.querySelector("[data-side]");
  const body = root.querySelector("[data-body]");
  const viewer = root.querySelector("[data-viewer]");
  const stage = root.querySelector("[data-stage]");
  const infoEl = root.querySelector("[data-info]");
  const editEl = root.querySelector("[data-edit]");
  const editBody = root.querySelector("[data-edit-body]");
  const fileInput = root.querySelector("[data-file]");
  const favBtn = root.querySelector("[data-fav]");
  const viewMenu = root.querySelector("[data-view-menu]");
  const searchPop = root.querySelector("[data-search-pop]");
  const bottomSeg = root.querySelector("[data-bottom-seg]");

  function persist() {
    const dataUrls = state.photos.filter((p) => p.src.startsWith("data:")).length;
    saveJSON(STORE_KEY, {
      albums: state.albums,
      photos: state.photos.map((photo) => {
        let src = photo.src;
        if (src.startsWith("data:") && (src.length > MAX_DATA_URL || dataUrls > MAX_PERSISTED_UPLOADS)) {
          src = "";
        }
        return {
          ...photo,
          src: src.startsWith("blob:") ? "" : src,
          sessionOnly: photo.sessionOnly || photo.src.startsWith("blob:") || (!src && sessionUrls.has(photo.id)),
        };
      }),
    });
  }

  function srcOf(photo) {
    return sessionUrls.get(photo.id) || photo.src || "";
  }

  function isImportSection() {
    return section === "device" || section === "imports";
  }

  function isLibraryBleed() {
    return section === "library" && (zoom === "all" || zoom === "days") && !isImportSection();
  }

  function visible() {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    return state.photos
      .filter((photo) => {
        if (section === "trash") return photo.trashed;
        if (photo.trashed) return false;
        if (section === "hidden") return photo.hidden;
        if (photo.hidden && section !== "hidden") return false;
        if (section === "favorites") return photo.favorite;
        if (section === "saved") return photo.tags.includes("imported") || photo.album === "Imports";
        if (section === "recents") return now - new Date(photo.createdAt).getTime() < 1000 * 60 * 60 * 24 * 90;
        if (section === "videos") return photo.kind === "video";
        if (section === "selfies") return photo.kind === "selfie" || photo.tags.includes("selfie");
        if (section === "screenshots") return photo.kind === "screenshot" || photo.tags.includes("screenshot");
        if (section === "people") return personFilter ? photo.people.includes(personFilter) : photo.people.length > 0;
        if (section === "places" || section === "map") return Boolean(photo.location);
        if (section === "collections" || section === "memories" || section === "projects" || section === "shared") return false;
        if (section === "imports" || section === "device") {
          return photo.tags.includes("imported") || photo.album === "Imports";
        }
        if (section.startsWith("album:")) return photo.album === section.slice(6);
        return true;
      })
      .filter((photo) => {
        if (!q) return true;
        const hay = [photo.title, photo.location, photo.album, formatShort(photo.createdAt), ...photo.people, ...photo.tags].join(" ").toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function mediaMarkup(photo) {
    const src = srcOf(photo);
    if (src) return `<img src="${esc(src)}" alt="" loading="lazy" />`;
    if (photo.gradient) return `<div class="gg-ph-grad" style="background:${esc(photo.gradient)}"></div>`;
    return `<div class="gg-ph-grad" style="background:#3a3a3c"></div>`;
  }

  function sectionTitle() {
    if (section === "library") return "Library";
    if (section === "collections") return "Collections";
    if (section === "favorites") return "Favorites";
    if (section === "saved") return "Recently Saved";
    if (section === "map" || section === "places") return "Map";
    if (section === "videos") return "Videos";
    if (section === "screenshots") return "Screenshots";
    if (section === "people") return personFilter || "People & Pets";
    if (section === "trash") return "Recently Deleted";
    if (section === "device" || section === "imports") return "Import";
    if (section === "shared") return "Sharing";
    if (section === "projects") return "Projects";
    if (section.startsWith("album:")) return section.slice(6);
    return "Photos";
  }

  function renderSidebar() {
    const item = (id, label, ico, extra = "") => `
      <button type="button" class="gg-ph-nav ${section === id ? "active" : ""}" data-section="${esc(id)}">
        ${navIcon(ico)}<span class="lbl">${esc(label)}</span>${extra}
      </button>`;

    const secBtn = (key, label) => `
      <button type="button" class="gg-ph-sec btn" data-expand="${key}">
        <span class="chev">${expanded[key] ? "▾" : "▸"}</span>${esc(label)}
      </button>`;

    let html = "";
    html += item("library", "Library", "library");
    html += item("collections", "Collections", "collections");

    html += secBtn("devices", "Devices");
    if (expanded.devices) {
      html += item("device", "Danny's iPhone", "phone");
    }

    html += `<div class="gg-ph-sec">Pinned</div>`;
    html += item("favorites", "Favorites", "heart");
    html += item("saved", "Recently Saved", "saved");
    html += item("map", "Map", "map");
    html += item("videos", "Videos", "video");
    html += item("screenshots", "Screenshots", "shot");
    html += item("people", "People & Pets", "people");
    html += item("trash", "Recently Deleted", "trash", `<span class="lock" title="Locked">${ICO.lock}</span>`);

    html += secBtn("albums", "Albums");
    if (expanded.albums) {
      html += state.albums.map((album) => {
        const id = `album:${album.title}`;
        const cover = state.photos.find((p) => p.album === album.title && !p.trashed && !p.hidden);
        const src = cover ? srcOf(cover) : "";
        return `<button type="button" class="gg-ph-nav ${section === id ? "active" : ""}" data-section="${esc(id)}" style="padding-left:28px">
          ${src ? `<img class="thumb" src="${esc(src)}" alt="" />` : navIcon("collections")}
          <span class="lbl">${esc(album.title)}</span>
        </button>`;
      }).join("");
    }

    html += secBtn("sharing", "Sharing");
    if (expanded.sharing) {
      html += item("shared", "Shared Albums", "people");
    }

    html += secBtn("media", "Media Types");
    if (expanded.media) {
      html += item("videos", "Videos", "video");
      html += item("selfies", "Selfies", "people");
      html += item("screenshots", "Screenshots", "shot");
    }

    html += secBtn("utilities", "Utilities");
    if (expanded.utilities) {
      html += item("trash", "Recently Deleted", "trash");
    }

    html += secBtn("projects", "Projects");
    if (expanded.projects) {
      html += item("projects", "My Projects", "collections");
    }

    side.innerHTML = html;
    side.classList.toggle("collapsed", !sidebarOpen);
  }

  function applyGridZoom() {
    const mins = { 1: 168, 2: 132, 3: 110, 4: 88, 5: 68 };
    const opaqueMins = { 1: 160, 2: 136, 3: 118, 4: 96, 5: 72 };
    body.querySelectorAll(".gg-ph-grid").forEach((g) => {
      const map = g.classList.contains("opaque") ? opaqueMins : mins;
      g.style.gridTemplateColumns = `repeat(auto-fill,minmax(${map[gridZoom] || 110}px,1fr))`;
    });
  }

  function renderChrome() {
    const title = sectionTitle();
    const photos = visible();
    const bleed = isLibraryBleed();
    const importing = isImportSection();

    shell.classList.toggle("library-bleed", bleed && !importing);
    root.querySelector("[data-title]").textContent = title;

    const sub = root.querySelector("[data-subtitle]");
    if (importing) {
      sub.textContent = "";
      sub.hidden = true;
    } else if (section === "library" || zoom === "all" || zoom === "days") {
      sub.textContent = formatRange(photos);
      sub.hidden = !photos.length;
    } else {
      sub.textContent = "";
      sub.hidden = true;
    }

    root.querySelector("[data-view-label]").textContent = ZOOM_LABELS[zoom] || "All Photos";
    root.querySelectorAll("[data-z]").forEach((btn) => {
      btn.classList.toggle("on", btn.dataset.z === zoom);
    });

    const showView = !["people", "collections", "projects", "shared"].includes(section) || personFilter;
    root.querySelector("[data-view-wrap]").style.display = importing || !showView ? "none" : "";
    root.querySelector("[data-zoom-pill]").style.display = importing ? "none" : (zoom === "all" || zoom === "days" ? "" : "none");
    root.querySelector("[data-zoom-slider]").hidden = !importing;
    root.querySelector("[data-import-btns]").hidden = !importing;
    root.querySelector("[data-tools]").style.display = importing ? "none" : "";
    root.querySelector("[data-search-toggle]").style.display = importing ? "none" : "";
    bottomSeg.classList.toggle("hidden", importing || !showView || viewerId);
    viewMenu.classList.toggle("hidden", !viewMenuOpen);
    searchPop.classList.toggle("hidden", !searchOpen);
    root.querySelector("[data-grid-zoom]").value = String(gridZoom);

    const importSelected = root.querySelector("[data-import-selected]");
    if (importSelected) importSelected.disabled = selectedIds.size === 0;
  }

  function renderPeople() {
    const names = new Map();
    state.photos.filter((p) => !p.trashed && !p.hidden).forEach((p) => {
      p.people.forEach((name) => {
        if (!names.has(name)) names.set(name, p);
      });
    });
    if (!names.size) {
      body.innerHTML = `<div class="gg-ph-empty">No people found</div>`;
      return;
    }
    body.innerHTML = `<div class="gg-ph-people">${[...names.entries()].map(([name, photo]) => `
      <button type="button" class="gg-ph-person" data-person="${esc(name)}">
        <span class="face">${mediaMarkup(photo)}</span>
        <span class="nm">${esc(name)}</span>
      </button>
    `).join("")}</div>`;
  }

  function renderMap() {
    const places = new Map();
    state.photos.filter((p) => !p.trashed && !p.hidden && p.location).forEach((p) => {
      if (!places.has(p.location)) places.set(p.location, []);
      places.get(p.location).push(p);
    });
    const pins = [...places.keys()].slice(0, 8).map((loc, i) => {
      const x = 18 + ((i * 37) % 70);
      const y = 22 + ((i * 23) % 55);
      return `<span class="pin" style="left:${x}%;top:${y}%" title="${esc(loc)}"></span>`;
    }).join("");
    body.innerHTML = `
      <div class="gg-ph-places-map">${pins}</div>
      <div class="gg-ph-months" style="padding:4px 12px 16px">${[...places.entries()].map(([loc, items]) => `
        <button type="button" class="gg-ph-collage" data-open="${esc(items[0].id)}">
          ${mediaMarkup(items[0])}
          <span class="cap">${esc(loc)}<span>${items.length} photo${items.length === 1 ? "" : "s"}</span></span>
        </button>
      `).join("") || `<div class="gg-ph-empty">No places</div>`}</div>`;
  }

  function renderYears(photos) {
    const groups = new Map();
    photos.forEach((p) => {
      const k = yearKey(p.createdAt);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(p);
    });
    body.innerHTML = groups.size
      ? `<div class="gg-ph-years">${[...groups.entries()].map(([y, items]) => `
          <button type="button" class="gg-ph-collage" data-drill-year="${esc(y)}">
            ${mediaMarkup(items[0])}
            <span class="cap">${esc(y)}<span>${items.length} items</span></span>
          </button>
        `).join("")}</div>`
      : `<div class="gg-ph-empty">No Photos</div>`;
  }

  function renderMonths(photos) {
    const groups = new Map();
    photos.forEach((p) => {
      const k = monthKey(p.createdAt);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(p);
    });
    body.innerHTML = groups.size
      ? `<div class="gg-ph-months">${[...groups.entries()].map(([k, items]) => {
          const d = new Date(items[0].createdAt);
          const label = d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
          return `<button type="button" class="gg-ph-collage" data-drill-month="${esc(k)}">
            ${mediaMarkup(items[0])}
            <span class="cap">${esc(label)}<span>${items.length} items</span></span>
          </button>`;
        }).join("")}</div>`
      : `<div class="gg-ph-empty">No Photos</div>`;
  }

  function tileHtml(photo, { openOnClick = false } = {}) {
    const sel = photo.id === selectedId || selectedIds.has(photo.id) ? "sel" : "";
    const openAttr = openOnClick ? `data-open="${esc(photo.id)}"` : "";
    return `<button type="button" class="gg-ph-tile ${sel} ${photo.favorite ? "faved" : ""}" data-tile="${esc(photo.id)}" ${openAttr}>
      ${mediaMarkup(photo)}
      <span class="fav">♥</span>
    </button>`;
  }

  function renderDays(photos) {
    const groups = new Map();
    photos.forEach((p) => {
      const k = dayKey(p.createdAt);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(p);
    });
    const opaque = isLibraryBleed() ? "opaque" : "";
    body.innerHTML = groups.size
      ? [...groups.entries()].map(([, items]) => `
          <section class="gg-ph-day">
            <h3 class="gg-ph-day-h">${esc(formatDay(items[0].createdAt))}</h3>
            <div class="gg-ph-grid ${opaque}">
              ${items.map((photo) => tileHtml(photo)).join("")}
            </div>
          </section>
        `).join("")
      : `<div class="gg-ph-empty">No Photos</div>`;
    applyGridZoom();
  }

  function renderAll(photos) {
    if (!photos.length) {
      body.innerHTML = `<div class="gg-ph-empty">No Photos</div>`;
      return;
    }
    const bleed = isLibraryBleed();
    body.innerHTML = `
      ${bleed ? "" : `<div class="gg-ph-allhead">
        <span class="range">${esc(formatRange(photos))}</span>
        <button type="button" class="gg-ph-filter">Filter By: <strong>All Items</strong> ▾</button>
      </div>`}
      <div class="gg-ph-grid ${bleed ? "opaque" : ""}">${photos.map((photo) => tileHtml(photo)).join("")}</div>`;
    applyGridZoom();
  }

  function renderImport(photos) {
    const list = photos.length ? photos : state.photos.filter((p) => !p.trashed && !p.hidden).slice(0, 15);
    const albumOpts = [`<option value="">None</option>`]
      .concat(state.albums.map((a) => `<option value="${esc(a.title)}" ${importAlbum === a.title ? "selected" : ""}>${esc(a.title)}</option>`))
      .join("");
    body.innerHTML = `
      <div class="gg-ph-import-head">
        <h2>Import</h2>
        <div class="gg-ph-import-opts">
          <label><input type="checkbox" data-open-photos ${openPhotosAfterImport ? "checked" : ""} /> Open Photos</label>
          <label>Album:
            <select data-import-album>${albumOpts}</select>
          </label>
        </div>
        <div class="gg-ph-import-sub">New Photos (${list.length} photo${list.length === 1 ? "" : "s"})</div>
      </div>
      <div class="gg-ph-grid import-grid">${list.map((photo) => tileHtml(photo)).join("")}</div>`;
    applyGridZoom();
  }

  function renderGrid() {
    renderChrome();
    if (section === "people" && !personFilter) {
      renderPeople();
      return;
    }
    if (section === "map" || section === "places") {
      renderMap();
      return;
    }
    if (section === "collections" || section === "shared" || section === "projects") {
      const empty = { collections: "No Collections", shared: "No shared albums", projects: "No Projects" }[section];
      body.innerHTML = `<div class="gg-ph-empty">${empty}</div>`;
      return;
    }
    if (isImportSection()) {
      renderImport(visible().filter((p) => p.tags.includes("imported") || p.album === "Imports"));
      return;
    }
    const photos = visible();
    if (zoom === "years") renderYears(photos);
    else if (zoom === "months") renderMonths(photos);
    else if (zoom === "all") renderAll(photos);
    else renderDays(photos);
  }

  function viewerPhoto() {
    return state.photos.find((p) => p.id === viewerId) || null;
  }

  function applyPreviewStyles(el, photo) {
    const e = photo.edits;
    el.style.filter = cssFilter(e);
    el.style.transform = `rotate(${e.rotate}deg) scale(${e.cropZoom || 1})`;
    if (el.tagName === "IMG") {
      el.style.objectPosition = `${e.cropX}% ${e.cropY}%`;
      el.style.objectFit = e.cropZoom > 1 ? "cover" : "contain";
    }
  }

  function renderEditPanel(photo) {
    if (editTab === "adjust") {
      const rows = [
        ["brightness", "Exposure", 0.5, 1.5, 0.01],
        ["contrast", "Contrast", 0.5, 1.5, 0.01],
        ["saturate", "Saturation", 0, 2, 0.01],
        ["warmth", "WB", -1, 1, 0.01],
      ];
      editBody.innerHTML = `<div class="gg-ph-sliders">${rows.map(([key, label, min, max, step]) => {
        const v = photo.edits[key];
        return `<label><span>${label}</span>
          <input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-edit="${key}" />
          <span class="val">${v.toFixed(2)}</span></label>`;
      }).join("")}</div>`;
      return;
    }
    if (editTab === "filters") {
      const thumb = srcOf(photo);
      editBody.innerHTML = `<div class="gg-ph-filters">${Object.entries(FILTERS).map(([id, f]) => `
        <button type="button" class="${photo.edits.filter === id ? "on" : ""}" data-filter="${id}">
          ${thumb
            ? `<img class="swatch" src="${esc(thumb)}" alt="" style="filter:${esc(f.css || "none")}" />`
            : `<span class="swatch" style="filter:${esc(f.css || "none")};background:#666"></span>`}
          ${esc(f.label)}
        </button>
      `).join("")}</div>`;
      return;
    }
    editBody.innerHTML = `<div class="gg-ph-crop">
      <label>Horizontal <input class="gg-slider" type="range" min="0" max="100" value="${photo.edits.cropX}" data-edit="cropX" /></label>
      <label>Vertical <input class="gg-slider" type="range" min="0" max="100" value="${photo.edits.cropY}" data-edit="cropY" /></label>
      <label>Zoom <input class="gg-slider" type="range" min="1" max="2.5" step="0.01" value="${photo.edits.cropZoom || 1}" data-edit="cropZoom" /></label>
      <button class="gg-btn" type="button" data-rotate>Rotate</button>
    </div>`;
  }

  function renderViewer() {
    const photo = viewerPhoto();
    if (!photo || viewer.classList.contains("hidden")) return;

    root.querySelector("[data-v-title]").textContent = photo.title;
    root.querySelector("[data-v-date]").textContent = formatShort(photo.createdAt) + (photo.location ? ` · ${photo.location}` : "");
    favBtn.textContent = photo.favorite ? "♥" : "♡";
    favBtn.style.color = photo.favorite ? "#ff375f" : "";
    infoEl.classList.toggle("hidden", !showInfo);
    editEl.classList.toggle("hidden", !editMode);
    root.querySelector("[data-edit-toggle]").textContent = editMode ? "Done" : "Edit";
    root.querySelectorAll("[data-etab]").forEach((b) => b.classList.toggle("on", b.dataset.etab === editTab));
    bottomSeg.classList.add("hidden");

    [...stage.children].forEach((n) => {
      if (n.matches("[data-prev], [data-next]")) return;
      n.remove();
    });

    const src = srcOf(photo);
    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = photo.title;
      applyPreviewStyles(img, photo);
      stage.insertBefore(img, stage.querySelector("[data-prev]"));
    } else if (photo.gradient) {
      const div = document.createElement("div");
      div.className = "gg-ph-grad";
      div.style.cssText = `width:min(90%,720px);height:min(70vh,480px);background:${photo.gradient}`;
      applyPreviewStyles(div, photo);
      stage.insertBefore(div, stage.querySelector("[data-prev]"));
    } else {
      const empty = document.createElement("div");
      empty.className = "gg-ph-empty";
      empty.style.color = "rgba(255,255,255,.5)";
      empty.textContent = "Image unavailable — re-import to view";
      stage.insertBefore(empty, stage.querySelector("[data-prev]"));
    }

    if (showInfo) {
      infoEl.innerHTML = `
        <h4>Info</h4>
        <dl>
          <dt>Date</dt><dd>${esc(formatDay(photo.createdAt))}</dd>
          <dt>Place</dt><dd>${esc(photo.location || "—")}</dd>
          <dt>People</dt><dd>${esc(photo.people.join(", ") || "—")}</dd>
          <dt>Album</dt><dd>${esc(photo.album || "—")}</dd>
          <dt>Type</dt><dd>${esc(photo.kind)}</dd>
          <dt>Size</dt><dd>${photo.size ? `${Math.round(photo.size / 1024)} KB` : "—"}</dd>
        </dl>`;
    }
    if (editMode) renderEditPanel(photo);
  }

  function render() {
    renderSidebar();
    renderGrid();
    renderViewer();
  }

  function openViewer(id) {
    viewerId = id;
    selectedId = id;
    showInfo = false;
    editMode = false;
    viewMenuOpen = false;
    viewer.classList.remove("hidden");
    renderViewer();
    renderChrome();
  }

  function closeViewer() {
    viewer.classList.add("hidden");
    viewerId = null;
    editMode = false;
    showInfo = false;
    renderGrid();
  }

  function move(delta) {
    const photos = visible();
    const i = photos.findIndex((p) => p.id === viewerId);
    if (i < 0 || photos.length < 2) return;
    viewerId = photos[(i + delta + photos.length) % photos.length].id;
    selectedId = viewerId;
    renderViewer();
  }

  function toggleFavorite(photo) {
    if (!photo) return;
    photo.favorite = !photo.favorite;
    persist();
    render();
  }

  function rotatePhoto(photo) {
    if (!photo) return;
    photo.edits.rotate = (photo.edits.rotate + 90) % 360;
    persist();
    renderViewer();
  }

  function deletePhoto(photo) {
    if (!photo) return;
    if (photo.trashed) {
      state.photos = state.photos.filter((p) => p.id !== photo.id);
      showDesktopToast("Deleted permanently");
    } else {
      photo.trashed = true;
      showDesktopToast("Moved to Recently Deleted");
    }
    persist();
    if (viewerId === photo.id) closeViewer();
    else render();
  }

  async function importFiles(files) {
    let count = 0;
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      const id = uid("photo");
      let src = "";
      let sessionOnly = false;
      if (file.size <= MAX_DATA_URL) {
        src = await readDataURL(file);
        if (src.length > MAX_DATA_URL) {
          sessionOnly = true;
          sessionUrls.set(id, URL.createObjectURL(file));
          src = "";
        }
      } else {
        sessionOnly = true;
        sessionUrls.set(id, URL.createObjectURL(file));
      }
      const albumTitle = importAlbum || (section.startsWith("album:") ? section.slice(6) : "Imports");
      state.photos.unshift(normalize({
        id,
        title: file.name.replace(/\.[^.]+$/, "") || "Imported",
        src,
        createdAt: new Date().toISOString(),
        mime: file.type,
        size: file.size,
        sessionOnly,
        album: albumTitle,
        tags: ["imported"],
      }));
      if (albumTitle && !state.albums.some((a) => a.title === albumTitle)) {
        state.albums.push({ id: uid("album"), title: albumTitle });
      }
      count += 1;
    }
    persist();
    if (openPhotosAfterImport) {
      section = "library";
      zoom = "all";
    } else {
      section = "imports";
      zoom = "days";
    }
    render();
    if (count) showDesktopToast(`Imported ${count} photo${count === 1 ? "" : "s"}`);
  }

  function targetPhoto() {
    return viewerPhoto() || state.photos.find((p) => p.id === selectedId) || null;
  }

  function setZoomMode(mode) {
    zoom = mode;
    viewMenuOpen = false;
    renderGrid();
  }

  function nudgeGridZoom(delta) {
    gridZoom = Math.max(1, Math.min(5, gridZoom + delta));
    applyGridZoom();
    const slider = root.querySelector("[data-grid-zoom]");
    if (slider) slider.value = String(gridZoom);
  }

  function onPhotosCmd(event) {
    if (!root.isConnected) {
      window.removeEventListener("gg:photos-cmd", onPhotosCmd);
      return;
    }
    const cmd = event.detail?.cmd;
    const photo = targetPhoto();
    if (!photo) return;
    if (cmd === "rotate") {
      if (!viewerId) openViewer(photo.id);
      rotatePhoto(photo);
    } else if (cmd === "favorite") {
      toggleFavorite(photo);
    } else if (cmd === "delete") {
      deletePhoto(photo);
    }
  }
  window.addEventListener("gg:photos-cmd", onPhotosCmd);

  let lastClick = { id: null, t: 0 };
  root.addEventListener("click", (event) => {
    const expand = event.target.closest("[data-expand]");
    if (expand && side.contains(expand)) {
      const key = expand.dataset.expand;
      expanded[key] = !expanded[key];
      renderSidebar();
      return;
    }

    const nav = event.target.closest("[data-section]");
    if (nav && side.contains(nav)) {
      section = nav.dataset.section;
      personFilter = "";
      selectedIds.clear();
      viewMenuOpen = false;
      if (section === "people") zoom = "days";
      if (section === "device" || section === "imports") zoom = "all";
      render();
      return;
    }

    if (event.target.closest("[data-sidebar-toggle]")) {
      sidebarOpen = !sidebarOpen;
      side.classList.toggle("collapsed", !sidebarOpen);
      return;
    }

    if (event.target.closest("[data-view-btn]")) {
      viewMenuOpen = !viewMenuOpen;
      searchOpen = false;
      renderChrome();
      return;
    }

    const z = event.target.closest("[data-z]");
    if (z) {
      setZoomMode(z.dataset.z);
      return;
    }

    if (event.target.closest("[data-zoom-in]")) {
      nudgeGridZoom(-1);
      return;
    }
    if (event.target.closest("[data-zoom-out]")) {
      nudgeGridZoom(1);
      return;
    }

    if (event.target.closest("[data-search-toggle]")) {
      searchOpen = !searchOpen;
      viewMenuOpen = false;
      renderChrome();
      if (searchOpen) searchPop.querySelector("input")?.focus();
      return;
    }

    if (event.target.closest("[data-upload]")) {
      fileInput.click();
      return;
    }
    if (event.target.closest("[data-import-all]")) {
      fileInput.click();
      return;
    }
    if (event.target.closest("[data-import-selected]")) {
      if (!selectedIds.size) return;
      showDesktopToast(`Imported ${selectedIds.size} selected photo${selectedIds.size === 1 ? "" : "s"}`);
      selectedIds.clear();
      if (openPhotosAfterImport) {
        section = "library";
        zoom = "all";
      }
      render();
      return;
    }
    if (event.target.closest("[data-fav-bar]")) {
      const photo = targetPhoto();
      if (photo) toggleFavorite(photo);
      return;
    }
    if (event.target.closest("[data-info-bar]")) {
      const photo = targetPhoto();
      if (!photo) return;
      if (!viewerId) openViewer(photo.id);
      showInfo = true;
      editMode = false;
      renderViewer();
      return;
    }
    if (event.target.closest("[data-share]")) {
      showDesktopToast("Sharing isn’t available offline");
      return;
    }

    const person = event.target.closest("[data-person]");
    if (person) {
      personFilter = person.dataset.person;
      zoom = "days";
      renderGrid();
      return;
    }

    const drillY = event.target.closest("[data-drill-year]");
    if (drillY) {
      setZoomMode("months");
      return;
    }
    const drillM = event.target.closest("[data-drill-month]");
    if (drillM) {
      setZoomMode("days");
      return;
    }

    const tile = event.target.closest("[data-tile]");
    if (tile && body.contains(tile)) {
      const id = tile.dataset.tile;
      if (isImportSection() && (event.metaKey || event.ctrlKey || event.shiftKey)) {
        if (selectedIds.has(id)) selectedIds.delete(id);
        else selectedIds.add(id);
        selectedId = id;
        body.querySelectorAll(".gg-ph-tile").forEach((el) => {
          el.classList.toggle("sel", el.dataset.tile === selectedId || selectedIds.has(el.dataset.tile));
        });
        renderChrome();
        return;
      }
      const now = Date.now();
      if (lastClick.id === id && now - lastClick.t < 400) {
        openViewer(id);
        lastClick = { id: null, t: 0 };
      } else {
        selectedId = id;
        if (isImportSection()) {
          selectedIds.clear();
          selectedIds.add(id);
        }
        lastClick = { id, t: now };
        body.querySelectorAll(".gg-ph-tile").forEach((el) => {
          el.classList.toggle("sel", el.dataset.tile === id || selectedIds.has(el.dataset.tile));
        });
        renderChrome();
      }
      return;
    }
    const openOnce = event.target.closest("[data-open]");
    if (openOnce && body.contains(openOnce)) {
      openViewer(openOnce.dataset.open);
      return;
    }

    if (!event.target.closest("[data-view-wrap]") && !event.target.closest("[data-search-pop]") && !event.target.closest("[data-search-toggle]")) {
      if (viewMenuOpen || searchOpen) {
        viewMenuOpen = false;
        searchOpen = false;
        renderChrome();
      }
    }

    if (event.target.closest("[data-close]")) {
      closeViewer();
      return;
    }
    if (event.target.closest("[data-prev]")) { move(-1); return; }
    if (event.target.closest("[data-next]")) { move(1); return; }

    const photo = viewerPhoto();
    if (!photo) return;

    if (event.target.closest("[data-fav]")) {
      toggleFavorite(photo);
      return;
    }
    if (event.target.closest("[data-info-toggle]")) {
      showInfo = !showInfo;
      if (showInfo) editMode = false;
      renderViewer();
      return;
    }
    if (event.target.closest("[data-edit-toggle]")) {
      editMode = !editMode;
      if (editMode) showInfo = false;
      renderViewer();
      return;
    }
    if (event.target.closest("[data-delete]")) {
      deletePhoto(photo);
      return;
    }
    const etab = event.target.closest("[data-etab]");
    if (etab) {
      editTab = etab.dataset.etab;
      renderViewer();
      return;
    }
    const filter = event.target.closest("[data-filter]");
    if (filter) {
      photo.edits.filter = filter.dataset.filter;
      persist();
      renderViewer();
      return;
    }
    if (event.target.closest("[data-rotate]")) {
      rotatePhoto(photo);
      return;
    }
    if (event.target.closest("[data-reset]")) {
      photo.edits = defaultEdits();
      persist();
      renderViewer();
    }
  });

  root.addEventListener("change", (event) => {
    if (event.target.matches("[data-open-photos]")) {
      openPhotosAfterImport = event.target.checked;
      return;
    }
    if (event.target.matches("[data-import-album]")) {
      importAlbum = event.target.value;
    }
  });

  root.addEventListener("input", (event) => {
    if (event.target.matches("[data-search]")) {
      query = event.target.value;
      renderGrid();
      return;
    }
    if (event.target.matches("[data-grid-zoom]")) {
      gridZoom = Number(event.target.value) || 3;
      applyGridZoom();
      return;
    }
    const edit = event.target.closest("[data-edit]");
    const photo = viewerPhoto();
    if (!edit || !photo) return;
    const key = edit.dataset.edit;
    photo.edits[key] = Number(edit.value);
    persist();
    const el = stage.querySelector("img, .gg-ph-grad");
    if (el) applyPreviewStyles(el, photo);
    const val = edit.parentElement?.querySelector(".val");
    if (val) val.textContent = Number(edit.value).toFixed(2);
  });

  fileInput.addEventListener("change", () => {
    importFiles([...fileInput.files]).catch((err) => showDesktopToast(err.message || "Import failed"));
    fileInput.value = "";
  });

  const onKey = (event) => {
    if (!root.isConnected) {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("gg:photos-cmd", onPhotosCmd);
      return;
    }
    if (viewer.classList.contains("hidden")) {
      if ((event.key === "Delete" || event.key === "Backspace") && (event.metaKey || event.ctrlKey) && selectedId) {
        const p = state.photos.find((x) => x.id === selectedId);
        if (p) deletePhoto(p);
      }
      return;
    }
    if (event.key === "Escape") {
      if (editMode) {
        editMode = false;
        renderViewer();
      } else closeViewer();
    }
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  };
  window.addEventListener("keydown", onKey);

  if (api?.setTitle) api.setTitle("Photos");
  render();
}
