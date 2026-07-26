import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle } from "./shared.js";

const STORE_KEY = "gg-calendar-v4";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const HOUR_H = 44;

const STYLE = `
.gg-cal{width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:#1d1d1f;font-size:12px;line-height:1.25;background:#fff;position:relative;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif}
.gg-cal *{box-sizing:border-box}
.gg-cal button,.gg-cal input,.gg-cal textarea,.gg-cal select{font:inherit;color:inherit}
.gg-cal button{border:0;cursor:pointer;background:transparent}
.gg-cal-side{
  width:188px;flex:0 0 188px;padding:6px 8px 8px;overflow:hidden;display:flex;flex-direction:column;
  background:rgba(246,246,248,.92);border-right:1px solid rgba(0,0,0,.1);
  backdrop-filter:blur(28px) saturate(180%);-webkit-backdrop-filter:blur(28px) saturate(180%);
}
.gg-cal-side-tools{display:flex;align-items:center;gap:2px;padding:2px 2px 8px;flex:0 0 auto}
.gg-cal-side-tools .gg-cal-ico{
  width:26px;height:26px;border-radius:6px;display:grid;place-items:center;color:#636366;
}
.gg-cal-side-tools .gg-cal-ico:hover{background:rgba(0,0,0,.06)}
.gg-cal-side-tools .gg-cal-ico svg{width:14px;height:14px;display:block}
.gg-cal-side-scroll{flex:1;min-height:0;overflow:auto;padding-bottom:4px}
.gg-cal-slabel{
  font-size:11px;font-weight:600;color:rgba(60,60,67,.48);
  margin:10px 6px 3px;letter-spacing:-.01em;
}
.gg-cal-slabel:first-child{margin-top:2px}
.gg-cal-clist button{
  width:100%;display:flex;align-items:center;gap:7px;padding:3px 6px;border-radius:6px;
  font-size:12px;text-align:left;color:#1d1d1f;min-height:24px;line-height:1.2;
}
.gg-cal-clist button:hover{background:rgba(0,0,0,.05)}
.gg-cal-clist button.active{background:rgba(0,0,0,.08)}
.gg-cal-clist button.off{opacity:.45}
.gg-cal-clist button .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-cal-clist button .share{opacity:.35;flex:0 0 auto;display:grid;place-items:center}
.gg-cal-clist button .share svg{width:11px;height:11px}
.gg-cal-check{
  width:13px;height:13px;border-radius:3px;flex:0 0 auto;
  display:grid;place-items:center;box-shadow:inset 0 0 0 0.5px rgba(0,0,0,.12);
}
.gg-cal-check.on::after{
  content:"";width:7px;height:4px;border:solid #fff;border-width:0 0 1.7px 1.7px;
  transform:rotate(-45deg) translateY(-1px);
}
.gg-cal-check.off{background:transparent!important;box-shadow:inset 0 0 0 1.2px rgba(60,60,67,.28)}
.gg-cal-invite{padding:5px 6px;border-radius:6px;margin-bottom:2px}
.gg-cal-invite.hi{background:rgba(255,59,48,.1)}
.gg-cal-invite strong{display:block;font-size:12px;font-weight:600}
.gg-cal-invite .m{font-size:11px;color:rgba(60,60,67,.48);margin:1px 0 4px}
.gg-cal-mini-wrap{
  flex:0 0 auto;padding:8px 4px 2px;margin-top:auto;
  border-top:1px solid rgba(0,0,0,.08);
}
.gg-cal-mini-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;padding:0 2px}
.gg-cal-mini-h strong{font-size:12px;font-weight:650;color:#1d1d1f;letter-spacing:-.01em}
.gg-cal-mini-h .nav{display:flex;gap:0}
.gg-cal-mini-h .nav button{
  width:20px;height:20px;border-radius:5px;color:#636366;font-size:13px;line-height:1;
  display:grid;place-items:center;
}
.gg-cal-mini-h .nav button:hover{background:rgba(0,0,0,.06)}
.gg-cal-mini{display:grid;grid-template-columns:repeat(7,1fr);gap:0}
.gg-cal-mini .wd{text-align:center;font-size:10px;color:rgba(60,60,67,.42);padding:1px 0 3px;font-weight:600}
.gg-cal-mini button{
  aspect-ratio:1;border-radius:50%;font-size:11px;color:#1d1d1f;
  display:grid;place-items:center;width:100%;max-width:24px;margin:0 auto;height:auto;
}
.gg-cal-mini button:hover{background:rgba(0,0,0,.06)}
.gg-cal-mini button.out{color:rgba(60,60,67,.32)}
.gg-cal-mini button.today{background:#ff3b30;color:#fff;font-weight:650}
.gg-cal-mini button.selected:not(.today){box-shadow:inset 0 0 0 1.5px #007aff}
.gg-cal-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff}
.gg-cal-bar{
  height:40px;min-height:40px;display:flex;align-items:center;gap:8px;padding:0 12px;
  border-bottom:1px solid rgba(0,0,0,.08);flex:0 0 auto;
  background:rgba(246,246,248,.88);
  backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);
}
.gg-cal-bar .spacer{flex:1}
.gg-cal-plus{
  width:26px;height:26px;border-radius:50%;flex:0 0 auto;
  display:grid;place-items:center;font-size:16px;line-height:1;font-weight:400;
  background:rgba(0,0,0,.06);color:#1d1d1f;
}
.gg-cal-plus:hover{background:rgba(0,0,0,.1)}
.gg-cal-search-btn{
  width:26px;height:26px;border-radius:50%;flex:0 0 auto;color:#636366;
  display:grid;place-items:center;background:rgba(0,0,0,.05);
}
.gg-cal-search-btn:hover{background:rgba(0,0,0,.1)}
.gg-cal-search-btn svg{width:13px;height:13px}
.gg-cal-search-wrap{display:none;align-items:center}
.gg-cal-search-wrap.open{display:flex}
.gg-cal-bar .gg-input{
  height:26px;width:160px;font-size:12px;border-radius:6px;padding:0 8px;
  background:rgba(0,0,0,.05);border:0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);color:#1d1d1f;
}
.gg-cal-bar .gg-seg{
  display:inline-flex;padding:2px;border-radius:8px;background:rgba(0,0,0,.06);
  border:0.5px solid rgba(0,0,0,.04);height:auto;gap:0;
}
.gg-cal-bar .gg-seg button{
  padding:0 12px;font-size:12px;height:24px;border-radius:6px;
  color:rgba(28,28,30,.78);font-weight:500;letter-spacing:-.01em;
}
.gg-cal-bar .gg-seg button.active{
  background:rgba(255,255,255,.96);color:#1d1d1f;font-weight:600;
  box-shadow:0 0.5px 1.5px rgba(0,0,0,.16),0 1px 1px rgba(0,0,0,.04);
}
.gg-cal-subbar{
  height:40px;min-height:40px;display:flex;align-items:center;gap:10px;padding:0 14px;
  border-bottom:1px solid rgba(0,0,0,.06);flex:0 0 auto;background:#fff;
}
.gg-cal-subbar .ttl{font-size:20px;font-weight:700;letter-spacing:-.03em;margin:0;flex:1;color:#1d1d1f;line-height:1}
.gg-cal-subbar .ttl .yr{font-weight:400;color:#1d1d1f}
.gg-cal-nav{display:flex;align-items:center;gap:4px;flex:0 0 auto}
.gg-cal-nav .arr{
  width:26px;height:26px;border-radius:50%;display:grid;place-items:center;
  background:rgba(0,0,0,.05);color:#3a3a3c;font-size:14px;line-height:1;
}
.gg-cal-nav .arr:hover{background:rgba(0,0,0,.09)}
.gg-cal-nav .today-btn{
  height:26px;padding:0 12px;border-radius:999px;font-size:12px;font-weight:500;
  background:rgba(0,0,0,.05);color:#1d1d1f;
}
.gg-cal-nav .today-btn:hover{background:rgba(0,0,0,.09)}
.gg-cal-body{flex:1;min-height:0;overflow:auto;padding:0;background:#fff;position:relative}
.gg-cal-month-wrap{display:flex;flex-direction:column;height:100%;min-height:0}
.gg-cal-weekdays{
  display:grid;grid-template-columns:repeat(7,1fr);border-bottom:1px solid rgba(0,0,0,.1);
  flex:0 0 auto;background:#fff;
}
.gg-cal-weekday{text-align:center;font-size:11px;color:rgba(60,60,67,.48);padding:7px 0 5px;font-weight:600}
.gg-cal-month{
  display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(6,minmax(0,1fr));
  flex:1;min-height:0;border-left:1px solid rgba(0,0,0,.08);
}
.gg-cal-day{
  min-height:0;border-radius:0;border:0;border-right:1px solid rgba(0,0,0,.08);
  border-bottom:1px solid rgba(0,0,0,.08);background:#fff;padding:3px 3px 2px;
  text-align:left;display:flex;flex-direction:column;gap:1px;align-items:stretch;
}
.gg-cal-day:hover{background:rgba(0,0,0,.02)}
.gg-cal-day.out{background:#fafafa}
.gg-cal-day.out .num{color:rgba(60,60,67,.34)}
.gg-cal-day.selected{background:rgba(0,122,255,.05)}
.gg-cal-day.today .num{background:#ff3b30;color:#fff;font-weight:650}
.gg-cal-day .num{
  width:22px;height:22px;border-radius:50%;display:grid;place-items:center;
  font-size:12px;font-weight:500;align-self:center;margin-bottom:1px;color:#1d1d1f;
}
.gg-cal-chip{
  display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  border-radius:3px;padding:1px 5px 1px 6px;font-size:10px;font-weight:550;text-align:left;line-height:1.3;
  border-left:3px solid var(--c,#0a84ff);background:color-mix(in srgb,var(--c,#0a84ff) 16%,#fff);
  color:color-mix(in srgb,var(--c,#0a84ff) 72%,#000);
}
.gg-cal-week{
  display:flex;flex-direction:column;height:100%;min-height:0;min-width:640px;
}
.gg-cal-whead{
  display:grid;grid-template-columns:52px repeat(var(--cols,7),1fr);
  flex:0 0 auto;border-bottom:1px solid rgba(0,0,0,.1);background:#fff;
}
.gg-cal-whead .corner{border-right:1px solid rgba(0,0,0,.06)}
.gg-cal-whead .col{
  text-align:center;padding:8px 4px 6px;border-right:1px solid rgba(0,0,0,.08);
  font-size:12px;color:rgba(60,60,67,.55);font-weight:500;letter-spacing:-.01em;
}
.gg-cal-whead .col.today{color:#ff3b30;font-weight:650}
.gg-cal-whead .col .dnum{
  display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;
  margin-left:3px;vertical-align:middle;font-size:14px;font-weight:600;color:inherit;
}
.gg-cal-whead .col.today .dnum{background:#ff3b30;color:#fff}
.gg-cal-allday{
  display:grid;grid-template-columns:52px repeat(var(--cols,7),1fr);
  flex:0 0 auto;min-height:28px;border-bottom:1px solid rgba(0,0,0,.12);background:#fff;
}
.gg-cal-allday .lbl{
  font-size:10px;color:rgba(60,60,67,.42);padding:6px 4px 4px;text-align:right;
  border-right:1px solid rgba(0,0,0,.06);
}
.gg-cal-allday .cell{
  border-right:1px solid rgba(0,0,0,.08);padding:3px 3px;min-height:28px;
  display:flex;flex-direction:column;gap:2px;
}
.gg-cal-allday-chip{
  display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  border-radius:4px;padding:2px 6px;font-size:11px;font-weight:600;text-align:left;
  background:color-mix(in srgb,var(--c,#bf5af2) 22%,#fff);
  color:color-mix(in srgb,var(--c,#bf5af2) 78%,#000);
  border-left:3px solid var(--c,#bf5af2);
}
.gg-cal-scroll{flex:1;min-height:0;overflow:auto;position:relative;background:#fff}
.gg-cal-grid{
  display:grid;grid-template-columns:52px repeat(var(--cols,7),1fr);
  position:relative;background:#fff;
}
.gg-cal-hlbl{
  height:var(--hh,44px);padding:0 6px;font-size:10px;color:rgba(60,60,67,.42);
  text-align:right;border-right:1px solid rgba(0,0,0,.06);
  transform:translateY(-7px);line-height:1;user-select:none;
}
.gg-cal-hlbl:first-of-type{visibility:hidden}
.gg-cal-slot{
  height:var(--hh,44px);border-bottom:1px solid rgba(0,0,0,.06);
  border-right:1px solid rgba(0,0,0,.08);position:relative;background:#fff;
}
.gg-cal-col-events{
  position:absolute;top:0;bottom:0;pointer-events:none;z-index:2;box-sizing:border-box;
}
.gg-cal-block{
  position:absolute;border-radius:5px;padding:3px 6px 3px 7px;overflow:hidden;
  z-index:2;cursor:pointer;line-height:1.2;pointer-events:auto;text-align:left;
  border-left:3px solid var(--c,#0a84ff);
  background:color-mix(in srgb,var(--c,#0a84ff) 18%,#fff);
  color:color-mix(in srgb,var(--c,#0a84ff) 78%,#000);
  box-shadow:inset 0 0 0 0.5px color-mix(in srgb,var(--c,#0a84ff) 18%,transparent);
}
.gg-cal-block .t{display:block;font-size:11px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-cal-block .s{display:block;font-size:10px;opacity:.78;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}
.gg-cal-block .rep{
  position:absolute;top:3px;right:4px;opacity:.45;width:10px;height:10px;
}
.gg-cal-now{
  position:absolute;left:52px;right:0;height:0;border-top:2px solid #ff3b30;z-index:5;pointer-events:none;
}
.gg-cal-now::before{
  content:"";position:absolute;left:-5px;top:-5px;width:8px;height:8px;border-radius:50%;background:#ff3b30;
}
.gg-cal-now-badge{
  position:absolute;left:4px;transform:translateY(-50%);z-index:6;pointer-events:none;
  background:#ff3b30;color:#fff;font-size:10px;font-weight:700;letter-spacing:-.02em;
  padding:2px 6px;border-radius:999px;line-height:1.2;font-variant-numeric:tabular-nums;
}
.gg-cal-year{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px;padding:14px}
.gg-cal-ycard{padding:8px;border-radius:10px;border:1px solid rgba(0,0,0,.08);background:#fff;text-align:left}
.gg-cal-ycard:hover{background:rgba(0,0,0,.025)}
.gg-cal-ycard h4{margin:0 0 6px;font-size:13px;font-weight:650;color:#1d1d1f}
.gg-cal-agenda{
  width:calc(100% - 20px);margin:0 10px 5px;display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-radius:8px;
  border:1px solid rgba(0,0,0,.06);background:#fff;text-align:left;
}
.gg-cal-agenda:hover{background:rgba(0,0,0,.03)}
.gg-cal-agenda strong{display:block;font-size:12px}
.gg-cal-agenda .m{font-size:11px;color:rgba(60,60,67,.48)}
.gg-cal-empty{height:100%;min-height:120px;display:grid;place-items:center;color:rgba(60,60,67,.45);font-size:12px}
.gg-cal-modal{
  position:absolute;inset:0;z-index:30;display:grid;place-items:center;
  background:rgba(0,0,0,.28);backdrop-filter:blur(6px);
}
.gg-cal-modal.hidden{display:none!important}
.gg-cal-sheet{
  width:min(400px,92%);max-height:88%;overflow:auto;border-radius:12px;padding:14px;
  background:rgba(255,255,255,.94);border:1px solid rgba(0,0,0,.12);box-shadow:0 18px 50px rgba(0,0,0,.28);
  display:flex;flex-direction:column;gap:8px;backdrop-filter:blur(24px);
}
.gg-cal-sheet h3{margin:0;font-size:13px;font-weight:650}
.gg-cal-sheet .row{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.gg-cal-sheet .gg-input,.gg-cal-sheet .gg-select,.gg-cal-sheet .gg-textarea{
  background:rgba(0,0,0,.04);border:1px solid rgba(0,0,0,.1);color:#1d1d1f;border-radius:6px;
  height:28px;padding:0 8px;font-size:12px;
}
.gg-cal-sheet .gg-textarea{height:auto;padding:6px 8px;resize:vertical}
.gg-cal-sheet .gg-btn{
  height:28px;padding:0 12px;border-radius:7px;font-size:12px;
  background:rgba(0,0,0,.06);color:#1d1d1f;
}
.gg-cal-sheet .gg-btn.primary{background:#007aff;color:#fff;font-weight:600}
.gg-cal-sheet .gg-btn.danger{background:rgba(255,59,48,.12);color:#d70015}
.gg-cal-sheet .gg-row{display:flex;align-items:center;gap:8px}
.gg-cal-sheet .gg-row.spread{justify-content:space-between}
.gg-cal-side.collapsed{display:none}
@media (max-width:820px){
  .gg-cal-side{width:156px;flex-basis:156px}
}
`;

function todayKey() {
  return formatDateKey(new Date());
}

function formatDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseDateKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function offsetKey(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDateKey(d);
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - d.getDay());
  return d;
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function formatTime(time) {
  const [h, m] = (time || "09:00").split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function minutesOf(time) {
  const [h, m] = (time || "00:00").split(":").map(Number);
  return h * 60 + (m || 0);
}

function hourLabel(hour) {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "Noon";
  if (hour > 12) return `${hour - 12} PM`;
  return `${hour} AM`;
}

function pastelVars(hex) {
  return `--c:${hex}`;
}

const ICO = {
  sidebar: `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="2" width="11" height="10" rx="1.5"/><path d="M5 2v10"/></svg>`,
  inbox: `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1.5 7.5h3l1 2h3l1-2h3"/><path d="M2.2 3.5h9.6l1.2 4v3.2a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V7.5l1.2-4z"/></svg>`,
  search: `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="6" r="3.6"/><path d="M9 9l2.6 2.6"/></svg>`,
  person: `<svg viewBox="0 0 12 12" fill="currentColor"><circle cx="6" cy="3.4" r="2"/><path d="M2 10.2c.4-2.1 1.8-3.2 4-3.2s3.6 1.1 4 3.2"/></svg>`,
  repeat: `<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M7.2 2.2H8.5V3.5M2.8 7.8H1.5V6.5"/><path d="M8.2 3.2A3.4 3.4 0 0 0 2.4 4.1M1.8 6.8a3.4 3.4 0 0 0 5.8-.9"/></svg>`,
};

function seedState() {
  return {
    calendars: [
      { id: "home", name: "Calendar", color: "#0a84ff", visible: true, section: "icloud", shared: true },
      { id: "personal", name: "Personal", color: "#5ac8fa", visible: true, section: "icloud", shared: false },
      { id: "work", name: "Work", color: "#ff3b30", visible: true, section: "icloud", shared: true },
      { id: "family", name: "Family", color: "#30d158", visible: true, section: "icloud", shared: false },
      { id: "school", name: "School", color: "#ffd60a", visible: true, section: "icloud", shared: false },
      { id: "reminders", name: "Scheduled Reminders", color: "#0a84ff", visible: true, section: "other", shared: false },
      { id: "birthdays", name: "Birthdays", color: "#8e8e93", visible: false, section: "other", shared: false },
    ],
    events: [
      { id: "e1", title: "Design lab", date: offsetKey(1), start: "10:00", end: "11:00", calendarId: "work", location: "Building 1", notes: "Liquid Glass review", guests: "Maya, Leo", alert: "15m", repeat: "none", color: "", allDay: false },
      { id: "e2", title: "Bridge photo review", date: todayKey(), start: "13:30", end: "14:30", calendarId: "work", location: "Studio", notes: "", guests: "Maya", alert: "5m", repeat: "none", color: "", allDay: false },
      { id: "e3", title: "Ferry coffee", date: offsetKey(2), start: "09:15", end: "10:00", calendarId: "personal", location: "Ferry Building", notes: "", guests: "", alert: "30m", repeat: "weekly", color: "", allDay: false },
      { id: "e4", title: "Ship notes", date: todayKey(), start: "16:45", end: "17:15", calendarId: "work", location: "", notes: "Mail/Messages checklist", guests: "Team", alert: "none", repeat: "none", color: "", allDay: false },
      { id: "e5", title: "Farmers market", date: offsetKey(5), start: "08:30", end: "10:00", calendarId: "family", location: "Ferry Plaza", notes: "", guests: "", alert: "1h", repeat: "weekly", color: "", allDay: false },
      { id: "e6", title: "Standup", date: todayKey(), start: "09:00", end: "09:25", calendarId: "work", location: "Zoom", notes: "", guests: "Work", alert: "5m", repeat: "daily", color: "", allDay: false },
      { id: "e7", title: "Stretching", date: todayKey(), start: "10:00", end: "10:45", calendarId: "personal", location: "", notes: "", guests: "", alert: "none", repeat: "weekly", color: "", allDay: false },
      { id: "e8", title: "Team sync", date: todayKey(), start: "11:00", end: "12:00", calendarId: "home", location: "HQ", notes: "", guests: "", alert: "15m", repeat: "none", color: "", allDay: false },
      { id: "e9", title: "Artist workshop", date: todayKey(), start: "11:15", end: "13:00", calendarId: "work", location: "Studio B", notes: "", guests: "", alert: "none", repeat: "none", color: "", allDay: false },
      { id: "e10", title: "Garden club", date: todayKey(), start: "14:00", end: "15:00", calendarId: "family", location: "", notes: "", guests: "", alert: "none", repeat: "weekly", color: "", allDay: false },
      { id: "e11", title: "Sign Language", date: offsetKey(1), start: "15:00", end: "16:00", calendarId: "school", location: "Room 12", notes: "", guests: "", alert: "10m", repeat: "weekly", color: "", allDay: false },
      { id: "e12", title: "Holiday", date: todayKey(), start: "00:00", end: "23:59", calendarId: "home", location: "", notes: "", guests: "", alert: "none", repeat: "none", color: "#bf5af2", allDay: true },
    ],
    invitations: [
      { id: "inv1", title: "Bay sunset shoot", from: "Maya Chen", date: offsetKey(3), start: "18:00", calendarId: "personal" },
      { id: "inv2", title: "Quarterly planning", from: "Priya Shah", date: offsetKey(8), start: "11:00", calendarId: "work" },
    ],
  };
}

function normalize(raw) {
  const seed = seedState();
  const source = raw && Array.isArray(raw.calendars) && Array.isArray(raw.events) ? raw : seed;
  return {
    calendars: source.calendars.map((c) => ({
      id: c.id || uid("cal"),
      name: c.name || "Calendar",
      color: c.color || "#0a84ff",
      visible: c.visible !== false,
      section: c.section || "icloud",
      shared: !!c.shared,
    })),
    events: source.events.map((e) => ({
      id: e.id || uid("event"),
      title: e.title || "Untitled",
      date: e.date || todayKey(),
      start: e.start || e.time || "09:00",
      end: e.end || "10:00",
      calendarId: e.calendarId || source.calendars[0]?.id || "work",
      location: e.location || "",
      notes: e.notes || "",
      guests: e.guests || "",
      alert: e.alert || "none",
      repeat: e.repeat || "none",
      color: e.color || "",
      allDay: !!e.allDay,
    })),
    invitations: Array.isArray(source.invitations) ? source.invitations : seed.invitations,
  };
}

function expandOccurrences(event, rangeStart, rangeEnd) {
  const out = [];
  const start = parseDateKey(event.date);
  const end = new Date(rangeEnd);
  if (event.repeat === "none") {
    if (start >= rangeStart && start <= end) out.push({ ...event, date: formatDateKey(start) });
    return out;
  }
  const cursor = new Date(Math.max(start.getTime(), rangeStart.getTime()));
  if (event.repeat === "weekly") {
    const dow = start.getDay();
    cursor.setDate(cursor.getDate() - ((cursor.getDay() - dow + 7) % 7));
    if (cursor < start) cursor.setDate(cursor.getDate() + 7);
  } else if (event.repeat === "monthly") {
    cursor.setDate(start.getDate());
    if (cursor < start) cursor.setMonth(cursor.getMonth() + 1);
  } else if (cursor < start) {
    cursor.setTime(start.getTime());
  }
  let guard = 0;
  while (cursor <= end && guard < 400) {
    if (cursor >= start && cursor >= rangeStart) {
      out.push({ ...event, id: `${event.id}@${formatDateKey(cursor)}`, date: formatDateKey(cursor), baseId: event.id });
    }
    if (event.repeat === "daily") cursor.setDate(cursor.getDate() + 1);
    else if (event.repeat === "weekly") cursor.setDate(cursor.getDate() + 7);
    else cursor.setMonth(cursor.getMonth() + 1);
    guard += 1;
  }
  return out;
}

function layoutDayColumns(events) {
  const sorted = [...events]
    .map((ev) => ({
      ev,
      start: minutesOf(ev.start),
      end: Math.max(minutesOf(ev.start) + 15, minutesOf(ev.end)),
    }))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const placed = [];
  for (const item of sorted) {
    const overlapping = placed.filter((p) => p.start < item.end && p.end > item.start);
    const used = new Set(overlapping.map((p) => p.col));
    let col = 0;
    while (used.has(col)) col += 1;
    placed.push({ ...item, col, cols: 1 });
  }
  for (const item of placed) {
    const group = placed.filter((p) => p.start < item.end && p.end > item.start);
    const cols = Math.max(...group.map((p) => p.col)) + 1;
    group.forEach((p) => {
      p.cols = Math.max(p.cols, cols);
    });
  }
  return placed;
}

export function mountCalendar(root, api) {
  ensureStyle("gg-calendar-app-css", STYLE);

  let state = normalize(loadJSON(STORE_KEY, seedState()));
  let view = "week";
  let cursor = startOfMonth(new Date());
  let selectedDate = todayKey();
  let editingId = null;
  let dragStart = null;
  let searchOpen = false;
  let searchQuery = "";
  let nowTimer = null;

  root.innerHTML = `
    <div class="gg-cal gg-app">
      <aside class="gg-cal-side" data-side>
        <div class="gg-cal-side-tools">
          <button class="gg-cal-ico" type="button" data-sidebar-toggle title="Toggle Sidebar">${ICO.sidebar}</button>
          <button class="gg-cal-ico" type="button" data-invites-focus title="Invitations">${ICO.inbox}</button>
        </div>
        <div class="gg-cal-side-scroll">
          <div class="gg-cal-slabel">iCloud</div>
          <div class="gg-cal-clist" data-cals-icloud></div>
          <div class="gg-cal-slabel">Other</div>
          <div class="gg-cal-clist" data-cals-other></div>
          <div class="gg-cal-slabel">Invitations</div>
          <div data-invites></div>
        </div>
        <div class="gg-cal-mini-wrap">
          <div class="gg-cal-mini-h">
            <strong data-mini-title></strong>
            <div class="nav">
              <button type="button" data-mini-prev aria-label="Previous month">‹</button>
              <button type="button" data-mini-next aria-label="Next month">›</button>
            </div>
          </div>
          <div class="gg-cal-mini" data-mini></div>
        </div>
      </aside>
      <main class="gg-cal-main">
        <div class="gg-cal-bar">
          <button class="gg-cal-plus" type="button" data-new title="New Event">+</button>
          <span class="spacer"></span>
          <div class="gg-seg" data-views>
            <button type="button" data-view="day">Day</button>
            <button type="button" data-view="week" class="active">Week</button>
            <button type="button" data-view="month">Month</button>
            <button type="button" data-view="year">Year</button>
          </div>
          <span class="spacer"></span>
          <div class="gg-cal-search-wrap" data-search-wrap>
            <input class="gg-input" type="search" placeholder="Search" data-cal-search />
          </div>
          <button class="gg-cal-search-btn" type="button" data-search-toggle title="Search">${ICO.search}</button>
        </div>
        <div class="gg-cal-subbar">
          <h2 class="ttl" data-title></h2>
          <div class="gg-cal-nav">
            <button class="arr" type="button" data-nav="-1" aria-label="Previous">‹</button>
            <button class="today-btn" type="button" data-today>Today</button>
            <button class="arr" type="button" data-nav="1" aria-label="Next">›</button>
          </div>
        </div>
        <div class="gg-cal-body" data-body></div>
      </main>
      <div class="gg-cal-modal hidden" data-modal>
        <form class="gg-cal-sheet" data-form>
          <div class="gg-row spread">
            <h3 data-modal-title>New Event</h3>
            <button class="gg-btn" type="button" data-close>Close</button>
          </div>
          <input class="gg-input" name="title" placeholder="Title" required>
          <div class="row">
            <input class="gg-input" name="date" type="date" required>
            <select class="gg-select" name="calendarId"></select>
          </div>
          <label class="gg-muted" style="font-size:11px;display:flex;align-items:center;gap:6px;color:rgba(60,60,67,.55)">
            <input type="checkbox" name="allDay"> All-day
          </label>
          <div class="row">
            <input class="gg-input" name="start" type="time" required>
            <input class="gg-input" name="end" type="time" required>
          </div>
          <input class="gg-input" name="location" placeholder="Location">
          <input class="gg-input" name="guests" placeholder="Guests">
          <textarea class="gg-textarea" name="notes" placeholder="Notes" rows="3"></textarea>
          <div class="row">
            <select class="gg-select" name="alert">
              <option value="none">No alert</option>
              <option value="5m">5 min before</option>
              <option value="15m">15 min before</option>
              <option value="30m">30 min before</option>
              <option value="1h">1 hour before</option>
            </select>
            <select class="gg-select" name="repeat">
              <option value="none">Does not repeat</option>
              <option value="daily">Every day</option>
              <option value="weekly">Every week</option>
              <option value="monthly">Every month</option>
            </select>
          </div>
          <label class="gg-muted" style="font-size:11px;display:flex;align-items:center;gap:6px;color:rgba(60,60,67,.55)">
            Color <input class="gg-input" name="color" type="color" value="#0a84ff" style="padding:1px;height:26px;max-width:56px">
          </label>
          <div class="gg-row">
            <button class="gg-btn danger hidden" type="button" data-delete>Delete</button>
            <span style="flex:1"></span>
            <button class="gg-btn primary" type="submit">Save</button>
          </div>
        </form>
      </div>
    </div>
  `;

  const body = root.querySelector("[data-body]");
  const mini = root.querySelector("[data-mini]");
  const calsIcloud = root.querySelector("[data-cals-icloud]");
  const calsOther = root.querySelector("[data-cals-other]");
  const invitesEl = root.querySelector("[data-invites]");
  const modal = root.querySelector("[data-modal]");
  const form = root.querySelector("[data-form]");
  const deleteBtn = root.querySelector("[data-delete]");
  const searchWrap = root.querySelector("[data-search-wrap]");
  const searchInput = root.querySelector("[data-cal-search]");

  function persist() {
    saveJSON(STORE_KEY, state);
  }

  function calById(id) {
    return state.calendars.find((c) => c.id === id) || state.calendars[0];
  }

  function eventColor(event) {
    return event.color || calById(event.calendarId)?.color || "#0a84ff";
  }

  function visibleEventsInRange(rangeStart, rangeEnd) {
    const visible = new Set(state.calendars.filter((c) => c.visible).map((c) => c.id));
    const q = searchQuery.trim().toLowerCase();
    return state.events
      .filter((e) => visible.has(e.calendarId))
      .flatMap((e) => expandOccurrences(e, rangeStart, rangeEnd))
      .filter((e) => !q || e.title.toLowerCase().includes(q) || (e.location || "").toLowerCase().includes(q))
      .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  }

  function eventsForDay(key) {
    const day = parseDateKey(key);
    return visibleEventsInRange(day, day);
  }

  function titleHtml() {
    if (view === "year") return esc(String(cursor.getFullYear()));
    if (view === "day") {
      const d = parseDateKey(selectedDate);
      return esc(d.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" }));
    }
    if (view === "week") {
      const start = startOfWeek(parseDateKey(selectedDate));
      const end = addDays(start, 6);
      if (start.getMonth() === end.getMonth()) {
        return `${esc(MONTHS[start.getMonth()])} <span class="yr">${start.getFullYear()}</span>`;
      }
      return `${esc(start.toLocaleDateString([], { month: "short", day: "numeric" }))} – ${esc(end.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }))}`;
    }
    return `${esc(MONTHS[cursor.getMonth()])} <span class="yr">${cursor.getFullYear()}</span>`;
  }

  function renderMini() {
    root.querySelector("[data-mini-title]").textContent = cursor.toLocaleDateString([], { month: "long", year: "numeric" });
    const days = [];
    const start = startOfMonth(cursor);
    const first = addDays(start, -start.getDay());
    for (let i = 0; i < 42; i += 1) days.push(addDays(first, i));
    mini.innerHTML =
      WEEKDAYS.map((d) => `<span class="wd">${d[0]}</span>`).join("") +
      days
        .map((date) => {
          const key = formatDateKey(date);
          return `<button type="button" class="${date.getMonth() !== cursor.getMonth() ? "out" : ""} ${key === todayKey() ? "today" : ""} ${key === selectedDate ? "selected" : ""}" data-mini-day="${key}">${date.getDate()}</button>`;
        })
        .join("");
  }

  function renderCalList(el, section) {
    el.innerHTML = state.calendars
      .filter((c) => (c.section || "icloud") === section)
      .map(
        (c) => `
      <button type="button" class="${c.visible ? "" : "off"}" data-toggle-cal="${esc(c.id)}">
        <span class="gg-cal-check ${c.visible ? "on" : "off"}" style="background:${c.visible ? esc(c.color) : "transparent"}"></span>
        <span class="nm">${esc(c.name)}</span>
        ${c.shared ? `<span class="share">${ICO.person}</span>` : ""}
      </button>
    `
      )
      .join("");
  }

  function renderCals() {
    renderCalList(calsIcloud, "icloud");
    renderCalList(calsOther, "other");
    form.elements.calendarId.innerHTML = state.calendars
      .filter((c) => c.section !== "other" || c.id === "reminders")
      .map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`)
      .join("");
  }

  function renderInvites() {
    invitesEl.innerHTML = state.invitations.length
      ? state.invitations
          .map(
            (inv, i) => `
          <div class="gg-cal-invite ${i === 0 ? "hi" : ""}">
            <strong>${esc(inv.title)}</strong>
            <div class="m">${esc(inv.from)} · ${esc(inv.date)} ${esc(formatTime(inv.start))}</div>
            <div style="display:flex;gap:4px">
              <button class="gg-btn primary" type="button" data-accept="${esc(inv.id)}" style="font-size:11px;height:22px;padding:0 8px;border-radius:5px;background:#007aff;color:#fff">Accept</button>
              <button class="gg-btn" type="button" data-decline="${esc(inv.id)}" style="font-size:11px;height:22px;padding:0 8px;border-radius:5px;background:rgba(0,0,0,.06)">Decline</button>
            </div>
          </div>
        `
          )
          .join("")
      : `<div style="font-size:11px;color:rgba(60,60,67,.45);padding:0 6px">No invitations</div>`;
  }

  function openEditor(event = null, date = selectedDate) {
    editingId = event?.baseId || event?.id || null;
    const base = editingId ? state.events.find((e) => e.id === editingId) : null;
    root.querySelector("[data-modal-title]").textContent = base ? "Edit Event" : "New Event";
    deleteBtn.classList.toggle("hidden", !base);
    form.title.value = base?.title || "";
    form.date.value = base?.date || date;
    form.start.value = base?.start || "09:00";
    form.end.value = base?.end || "10:00";
    form.location.value = base?.location || "";
    form.guests.value = base?.guests || "";
    form.notes.value = base?.notes || "";
    form.alert.value = base?.alert || "none";
    form.repeat.value = base?.repeat || "none";
    form.allDay.checked = !!base?.allDay;
    form.calendarId.value = base?.calendarId || state.calendars.find((c) => c.visible && c.section === "icloud")?.id || state.calendars[0].id;
    form.color.value = base?.color || calById(form.calendarId.value).color;
    modal.classList.remove("hidden");
    setTimeout(() => form.title.focus(), 0);
  }

  function closeEditor() {
    modal.classList.add("hidden");
    editingId = null;
  }

  function renderMonth() {
    const days = [];
    const start = startOfMonth(cursor);
    const first = addDays(start, -start.getDay());
    for (let i = 0; i < 42; i += 1) days.push(addDays(first, i));
    const rangeEvents = visibleEventsInRange(days[0], days[41]);
    body.innerHTML = `
      <div class="gg-cal-month-wrap">
        <div class="gg-cal-weekdays">${WEEKDAYS.map((d) => `<div class="gg-cal-weekday">${d}</div>`).join("")}</div>
        <div class="gg-cal-month" data-month>
          ${days
            .map((date) => {
              const key = formatDateKey(date);
              const events = rangeEvents.filter((e) => e.date === key);
              return `
              <button type="button" class="gg-cal-day ${date.getMonth() !== cursor.getMonth() ? "out" : ""} ${key === selectedDate ? "selected" : ""} ${key === todayKey() ? "today" : ""}" data-day="${key}">
                <span class="num">${date.getDate()}</span>
                ${events
                  .slice(0, 4)
                  .map(
                    (e) =>
                      `<span class="gg-cal-chip" data-edit="${esc(e.baseId || e.id)}" style="${pastelVars(eventColor(e))}">${esc(e.title)}</span>`
                  )
                  .join("")}
                ${events.length > 4 ? `<span style="font-size:10px;color:rgba(60,60,67,.45);padding:0 2px">+${events.length - 4}</span>` : ""}
              </button>
            `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function renderTimeGrid(days) {
    const startHour = 7;
    const endHour = 21;
    const hours = Array.from({ length: endHour - startHour }, (_, i) => i + startHour);
    const rangeEvents = visibleEventsInRange(days[0], days[days.length - 1]);
    const tk = todayKey();
    const gridH = hours.length * HOUR_H;

    const allDayHtml = days
      .map((day) => {
        const key = formatDateKey(day);
        const allDay = rangeEvents.filter((e) => e.date === key && e.allDay);
        return `<div class="cell">${allDay
          .map((e) => `<button type="button" class="gg-cal-allday-chip" data-edit="${esc(e.baseId || e.id)}" style="${pastelVars(eventColor(e))}">${esc(e.title)}</button>`)
          .join("")}</div>`;
      })
      .join("");

    const eventCols = days
      .map((day, dayIndex) => {
        const key = formatDateKey(day);
        const timed = rangeEvents.filter((e) => e.date === key && !e.allDay);
        const laid = layoutDayColumns(timed);
        const blocks = laid
          .map((item) => {
            const top = ((item.start - startHour * 60) / 60) * HOUR_H;
            const height = Math.max(18, ((item.end - item.start) / 60) * HOUR_H - 2);
            const widthPct = 100 / item.cols;
            const leftPct = item.col * widthPct;
            const color = eventColor(item.ev);
            const showSub = height > 28;
            const sub = item.ev.location
              ? esc(item.ev.location)
              : `${esc(formatTime(item.ev.start))} – ${esc(formatTime(item.ev.end))}`;
            return `
            <button type="button" class="gg-cal-block" data-edit="${esc(item.ev.baseId || item.ev.id)}"
              style="top:${top}px;height:${height}px;left:calc(${leftPct}% + 2px);width:calc(${widthPct}% - 4px);${pastelVars(color)}">
              <span class="t">${esc(item.ev.title)}</span>
              ${showSub ? `<span class="s">${sub}</span>` : ""}
              ${item.ev.repeat !== "none" ? `<span class="rep">${ICO.repeat}</span>` : ""}
            </button>`;
          })
          .join("");
        return `<div class="gg-cal-col-events" style="left:calc(52px + (100% - 52px) * ${dayIndex} / ${days.length});width:calc((100% - 52px) / ${days.length});">${blocks}</div>`;
      })
      .join("");

    const now = new Date();
    const showNow = days.some((d) => formatDateKey(d) === tk) && now.getHours() >= startHour && now.getHours() < endHour;
    const nowTop = ((now.getHours() * 60 + now.getMinutes() - startHour * 60) / 60) * HOUR_H;
    const nowLabel = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

    body.innerHTML = `
      <div class="gg-cal-week" style="--cols:${days.length};--hh:${HOUR_H}px">
        <div class="gg-cal-whead">
          <div class="corner"></div>
          ${days
            .map((d) => {
              const key = formatDateKey(d);
              const isToday = key === tk;
              return `<div class="col ${isToday ? "today" : ""}">${esc(WEEKDAYS[d.getDay()])} <span class="dnum">${d.getDate()}</span></div>`;
            })
            .join("")}
        </div>
        <div class="gg-cal-allday">
          <div class="lbl">all-day</div>
          ${allDayHtml}
        </div>
        <div class="gg-cal-scroll" data-time-scroll>
          <div class="gg-cal-grid" style="height:${gridH}px" data-timegrid>
            ${hours
              .map(
                (hour) => `
              <div class="gg-cal-hlbl">${hourLabel(hour)}</div>
              ${days
                .map((day) => {
                  const key = formatDateKey(day);
                  return `<div class="gg-cal-slot" data-slot-day="${key}" data-slot-hour="${hour}"></div>`;
                })
                .join("")}
            `
              )
              .join("")}
            ${eventCols}
            ${showNow ? `<div class="gg-cal-now" style="top:${nowTop}px"></div><div class="gg-cal-now-badge" style="top:${nowTop}px">${esc(nowLabel)}</div>` : ""}
          </div>
        </div>
      </div>
    `;

    const scroll = body.querySelector("[data-time-scroll]");
    if (scroll) {
      const focusMin = showNow ? now.getHours() * 60 + now.getMinutes() : 9 * 60;
      scroll.scrollTop = Math.max(0, ((focusMin - startHour * 60) / 60) * HOUR_H - 40);
    }
  }

  function renderDay() {
    renderTimeGrid([parseDateKey(selectedDate)]);
  }

  function renderWeek() {
    const start = startOfWeek(parseDateKey(selectedDate));
    renderTimeGrid(Array.from({ length: 7 }, (_, i) => addDays(start, i)));
  }

  function renderYear() {
    const year = cursor.getFullYear();
    body.innerHTML = `<div class="gg-cal-year">${MONTHS.map((name, month) => {
      const start = new Date(year, month, 1);
      const first = addDays(start, -start.getDay());
      const days = Array.from({ length: 42 }, (_, i) => addDays(first, i));
      return `
        <button type="button" class="gg-cal-ycard" data-jump-month="${month}">
          <h4>${name}</h4>
          <div class="gg-cal-mini">
            ${WEEKDAYS.map((d) => `<span class="wd">${d[0]}</span>`).join("")}
            ${days
              .map((date) => {
                const key = formatDateKey(date);
                const has = eventsForDay(key).length > 0;
                return `<span class="${date.getMonth() !== month ? "out" : ""} ${key === todayKey() ? "today" : ""}" style="display:grid;place-items:center;border-radius:50%;font-size:10px;aspect-ratio:1;${key === todayKey() ? "background:#ff3b30;color:#fff;font-weight:650;" : has ? "font-weight:700;color:#007aff" : ""}">${date.getDate()}</span>`;
              })
              .join("")}
          </div>
        </button>
      `;
    }).join("")}</div>`;
  }

  function renderAgenda() {
    const start = parseDateKey(selectedDate);
    const end = addDays(start, 45);
    const events = visibleEventsInRange(start, end);
    body.innerHTML = events.length
      ? events
          .map(
            (e) => `
          <button type="button" class="gg-cal-agenda" data-edit="${esc(e.baseId || e.id)}">
            <span class="gg-cal-check on" style="background:${esc(eventColor(e))};margin-top:3px;border-radius:50%;width:10px;height:10px"></span>
            <span style="min-width:0">
              <strong>${esc(e.title)}</strong>
              <span class="m">${esc(e.date)} · ${e.allDay ? "All-day" : `${esc(formatTime(e.start))}–${esc(formatTime(e.end))}`}${e.location ? ` · ${esc(e.location)}` : ""}</span>
            </span>
          </button>
        `
          )
          .join("")
      : `<div class="gg-cal-empty">No Upcoming Events</div>`;
  }

  function render() {
    root.querySelector("[data-title]").innerHTML = titleHtml();
    root.querySelectorAll("[data-view]").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));
    searchWrap.classList.toggle("open", searchOpen);
    renderMini();
    renderCals();
    renderInvites();
    if (view === "month") renderMonth();
    else if (view === "week") renderWeek();
    else if (view === "day") renderDay();
    else if (view === "year") renderYear();
    else renderAgenda();
  }

  function shiftCursor(dir) {
    if (view === "year") cursor = new Date(cursor.getFullYear() + dir, 0, 1);
    else if (view === "week") {
      const d = addDays(parseDateKey(selectedDate), dir * 7);
      selectedDate = formatDateKey(d);
      cursor = startOfMonth(d);
    } else if (view === "day") {
      const d = addDays(parseDateKey(selectedDate), dir);
      selectedDate = formatDateKey(d);
      cursor = startOfMonth(d);
    } else {
      cursor = new Date(cursor.getFullYear(), cursor.getMonth() + dir, 1);
      selectedDate = formatDateKey(cursor);
    }
    render();
  }

  root.querySelector("[data-views]").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-view]");
    if (!btn) return;
    view = btn.dataset.view;
    render();
  });

  root.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => shiftCursor(Number(btn.dataset.nav)));
  });
  root.querySelector("[data-today]").addEventListener("click", () => {
    selectedDate = todayKey();
    cursor = startOfMonth(new Date());
    render();
  });
  root.querySelector("[data-mini-prev]").addEventListener("click", () => {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1);
    render();
  });
  root.querySelector("[data-mini-next]").addEventListener("click", () => {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
    render();
  });
  root.querySelector("[data-new]").addEventListener("click", () => openEditor(null, selectedDate));
  root.querySelector("[data-close]").addEventListener("click", closeEditor);
  root.querySelector("[data-sidebar-toggle]")?.addEventListener("click", () => {
    root.querySelector("[data-side]")?.classList.toggle("collapsed");
  });
  root.querySelector("[data-invites-focus]")?.addEventListener("click", () => {
    invitesEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  root.querySelector("[data-search-toggle]")?.addEventListener("click", () => {
    searchOpen = !searchOpen;
    searchWrap.classList.toggle("open", searchOpen);
    if (searchOpen) setTimeout(() => searchInput.focus(), 0);
    else {
      searchQuery = "";
      searchInput.value = "";
      render();
    }
  });
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    render();
  });

  mini.addEventListener("click", (event) => {
    const day = event.target.closest("[data-mini-day]");
    if (!day) return;
    selectedDate = day.dataset.miniDay;
    cursor = startOfMonth(parseDateKey(selectedDate));
    if (view === "year") view = "month";
    render();
  });

  function onToggleCal(event) {
    const btn = event.target.closest("[data-toggle-cal]");
    if (!btn) return;
    const cal = state.calendars.find((c) => c.id === btn.dataset.toggleCal);
    if (!cal) return;
    cal.visible = !cal.visible;
    persist();
    render();
  }
  calsIcloud.addEventListener("click", onToggleCal);
  calsOther.addEventListener("click", onToggleCal);

  invitesEl.addEventListener("click", (event) => {
    const accept = event.target.closest("[data-accept]");
    const decline = event.target.closest("[data-decline]");
    if (accept) {
      const inv = state.invitations.find((i) => i.id === accept.dataset.accept);
      if (inv) {
        state.events.push({
          id: uid("event"),
          title: inv.title,
          date: inv.date,
          start: inv.start,
          end: "19:00",
          calendarId: inv.calendarId,
          location: "",
          notes: `Accepted from ${inv.from}`,
          guests: inv.from,
          alert: "15m",
          repeat: "none",
          color: "",
          allDay: false,
        });
        state.invitations = state.invitations.filter((i) => i.id !== inv.id);
        persist();
        showDesktopToast("Invitation accepted");
        render();
      }
    }
    if (decline) {
      state.invitations = state.invitations.filter((i) => i.id !== decline.dataset.decline);
      persist();
      showDesktopToast("Invitation declined");
      render();
    }
  });

  body.addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit]");
    if (edit) {
      event.stopPropagation();
      const item = state.events.find((e) => e.id === edit.dataset.edit);
      if (item) openEditor(item);
      return;
    }
    const jump = event.target.closest("[data-jump-month]");
    if (jump) {
      cursor = new Date(cursor.getFullYear(), Number(jump.dataset.jumpMonth), 1);
      selectedDate = formatDateKey(cursor);
      view = "month";
      render();
      return;
    }
    const day = event.target.closest("[data-day]");
    if (day) {
      selectedDate = day.dataset.day;
      render();
      return;
    }
    const slot = event.target.closest("[data-slot-day]");
    if (slot) {
      selectedDate = slot.dataset.slotDay;
      const hour = String(slot.dataset.slotHour).padStart(2, "0");
      openEditor(null, selectedDate);
      form.start.value = `${hour}:00`;
      form.end.value = `${String(Math.min(23, Number(hour) + 1)).padStart(2, "0")}:00`;
      form.allDay.checked = false;
    }
  });

  body.addEventListener("pointerdown", (event) => {
    if (view !== "month") return;
    const day = event.target.closest("[data-day]");
    if (!day || event.target.closest("[data-edit]")) return;
    dragStart = day.dataset.day;
  });
  body.addEventListener("pointerup", (event) => {
    if (view !== "month" || !dragStart) return;
    const day = event.target.closest("[data-day]");
    const end = day?.dataset.day;
    if (end && end !== dragStart) {
      selectedDate = dragStart < end ? dragStart : end;
      openEditor(null, selectedDate);
    }
    dragStart = null;
  });

  body.addEventListener("dblclick", (event) => {
    const day = event.target.closest("[data-day]");
    if (day) openEditor(null, day.dataset.day);
  });

  deleteBtn.addEventListener("click", () => {
    if (!editingId) return;
    state.events = state.events.filter((e) => e.id !== editingId);
    persist();
    closeEditor();
    render();
    showDesktopToast("Event deleted");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = {
      title: form.title.value.trim(),
      date: form.date.value,
      start: form.start.value,
      end: form.end.value,
      calendarId: form.calendarId.value,
      location: form.location.value.trim(),
      notes: form.notes.value.trim(),
      guests: form.guests.value.trim(),
      alert: form.alert.value,
      repeat: form.repeat.value,
      color: form.color.value === calById(form.calendarId.value).color ? "" : form.color.value,
      allDay: !!form.allDay.checked,
    };
    if (!data.title) return;
    const existing = state.events.find((e) => e.id === editingId);
    if (existing) {
      Object.assign(existing, data);
      showDesktopToast("Event updated");
    } else {
      state.events.push({ id: uid("event"), ...data });
      showDesktopToast("Event added");
    }
    selectedDate = data.date;
    cursor = startOfMonth(parseDateKey(selectedDate));
    persist();
    closeEditor();
    render();
  });

  if (api?.setTitle) api.setTitle("Calendar");
  render();
  nowTimer = setInterval(() => {
    if (view === "week" || view === "day") render();
  }, 60000);
  root.addEventListener(
    "gg:unmount",
    () => {
      if (nowTimer) clearInterval(nowTimer);
    },
    { once: true }
  );
}
