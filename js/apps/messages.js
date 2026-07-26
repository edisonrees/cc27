import { esc, loadJSON, saveJSON, uid, ensureStyle, showDesktopToast } from "./shared.js";

const STORE_KEY = "gg-messages-threads";

const ICO = {
  search: `<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 10l3.2 3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  compose: `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M4.5 14.5l.7-3.2L13.8 3c.4-.4 1-.4 1.4 0l1.3 1.3c.4.4.4 1 0 1.4L8.2 14.3l-3.7.2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12.2 4.6l2.7 2.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  video: `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><rect x="2.5" y="5.5" width="10" height="9" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M13.2 8.4l4 2.4-4 2.4V8.4z" fill="currentColor"/></svg>`,
  info: `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 9v4.5M10 6.5v.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  plus: `<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M10 4.5v11M4.5 10h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  wave: `<svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><path d="M3 9v0M6 6v6M9 4v10M12 6.5v5M15 8v2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  emoji: `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="7.4" cy="8.4" r="1" fill="currentColor"/><circle cx="12.6" cy="8.4" r="1" fill="currentColor"/><path d="M6.8 11.6c1 1.4 2.1 2 3.2 2s2.2-.6 3.2-2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  chevron: `<svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true"><path d="M3.5 4.5L6 7l2.5-2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

const STYLE = `
.gg-msg{width:100%;height:100%;min-height:0;display:flex;overflow:hidden;position:relative;color:#1d1d1f;font-size:12px;line-height:1.25;background:#fff;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif}
.gg-msg *{box-sizing:border-box}
.gg-msg button,.gg-msg input,.gg-msg textarea{font:inherit;color:inherit}
.gg-msg button{border:0;cursor:pointer;background:transparent}
.gg-msg svg{display:block}
.gg-msg-side{
  width:272px;flex:0 0 272px;display:flex;flex-direction:column;min-width:0;
  border-right:1px solid rgba(0,0,0,.1);background:rgba(246,246,248,.82);
  backdrop-filter:blur(28px) saturate(180%);-webkit-backdrop-filter:blur(28px) saturate(180%);
}
.gg-msg-side-head{
  min-height:44px;padding:10px 12px 8px;display:flex;align-items:center;gap:8px;flex:0 0 auto;
}
.gg-msg-search{
  flex:1;min-width:0;position:relative;display:flex;align-items:center;
}
.gg-msg-search .ico{
  position:absolute;left:9px;top:50%;transform:translateY(-50%);color:#8e8e93;pointer-events:none;display:grid;place-items:center;
}
.gg-msg-search input{
  width:100%;height:28px;border:0;outline:none;border-radius:8px;padding:0 10px 0 28px;
  background:rgba(0,0,0,.06);font-size:12px;color:#1d1d1f;
}
.gg-msg-search input::placeholder{color:#8e8e93}
.gg-msg-side-head .compose-btn{
  width:28px;height:28px;border-radius:50%;flex:0 0 auto;color:#007aff;
  display:grid;place-items:center;background:rgba(0,0,0,.05);
}
.gg-msg-side-head .compose-btn:hover{background:rgba(0,0,0,.09)}
.gg-msg-pins{
  display:flex;gap:10px;padding:4px 14px 12px;overflow-x:auto;flex:0 0 auto;
  scrollbar-width:none;
}
.gg-msg-pins::-webkit-scrollbar{display:none}
.gg-msg-pin{
  width:64px;flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:4px;
  padding:6px 4px 4px;border-radius:14px;text-align:center;
}
.gg-msg-pin:hover{background:rgba(0,0,0,.04)}
.gg-msg-pin.active{background:#007aff}
.gg-msg-pin .av{
  width:46px;height:46px;border-radius:50%;display:grid;place-items:center;
  font-weight:650;font-size:13px;color:#fff;box-shadow:inset 0 0 0 0.5px rgba(255,255,255,.25);
}
.gg-msg-pin .nm{
  font-size:10px;font-weight:500;color:#1d1d1f;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.gg-msg-pin.active .nm{color:#fff}
.gg-msg-list{flex:1;min-height:0;overflow:auto;padding:0 0 12px}
.gg-msg-sec{margin:10px 14px 4px;font-size:11px;font-weight:600;color:rgba(60,60,67,.45)}
.gg-msg-row{
  width:100%;display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:10px;align-items:center;
  padding:8px 12px;text-align:left;border-bottom:0.5px solid rgba(0,0,0,.08);border-radius:0;
}
.gg-msg-row:hover{background:rgba(0,0,0,.035)}
.gg-msg-row.active{
  background:#007aff;border-bottom-color:transparent;border-radius:10px;
  margin:0 6px;width:calc(100% - 12px);padding:8px 10px;
  box-shadow:0 0 0 0.5px rgba(0,122,255,.2);
}
.gg-msg-row.active + .gg-msg-row{border-top-color:transparent}
.gg-msg-av{
  width:40px;height:40px;border-radius:50%;display:grid;place-items:center;
  font-weight:650;font-size:12px;color:#fff;flex:0 0 auto;
  box-shadow:inset 0 0 0 0.5px rgba(255,255,255,.28);
}
.gg-msg-name{display:block;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#1d1d1f}
.gg-msg-prev{display:block;font-size:12px;color:rgba(60,60,67,.55);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}
.gg-msg-when{font-size:11px;color:rgba(60,60,67,.45);white-space:nowrap;align-self:start;padding-top:2px}
.gg-msg-row.active .gg-msg-name,.gg-msg-row.active .gg-msg-prev,.gg-msg-row.active .gg-msg-when{color:#fff}
.gg-msg-row.active .gg-msg-prev,.gg-msg-row.active .gg-msg-when{color:rgba(255,255,255,.82)}
.gg-msg-thread{flex:1;min-width:0;display:flex;flex-direction:column;background:#fff;position:relative}
.gg-msg-head{
  min-height:64px;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;gap:8px;padding:8px 14px;
  border-bottom:0.5px solid rgba(0,0,0,.08);flex:0 0 auto;position:relative;z-index:2;
  background:rgba(255,255,255,.62);
  backdrop-filter:blur(28px) saturate(180%);-webkit-backdrop-filter:blur(28px) saturate(180%);
}
.gg-msg-head .glass-btn{
  width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#1d1d1f;
  background:rgba(255,255,255,.9);box-shadow:0 0.5px 2px rgba(0,0,0,.12),0 0 0 0.5px rgba(0,0,0,.06);
}
.gg-msg-head .glass-btn:hover{background:#fff}
.gg-msg-head .contact{
  justify-self:center;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;max-width:100%;
}
.gg-msg-head .contact .av{
  width:36px;height:36px;border-radius:50%;display:grid;place-items:center;
  font-weight:650;font-size:11px;color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12);
}
.gg-msg-head .name-pill{
  display:inline-flex;align-items:center;gap:3px;height:20px;padding:0 9px;
  border-radius:999px;background:rgba(255,255,255,.92);font-size:11px;font-weight:600;
  box-shadow:0 0.5px 1.5px rgba(0,0,0,.1);color:#1d1d1f;max-width:180px;
}
.gg-msg-head .name-pill span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-msg-head .name-pill .ch{color:#8e8e93;display:grid;place-items:center}
.gg-msg-head .to-line{
  justify-self:start;display:flex;align-items:baseline;gap:6px;min-width:0;padding-left:4px;
}
.gg-msg-head .to-line .to-lbl{font-size:12px;color:rgba(60,60,67,.45)}
.gg-msg-head .to-line .to-val{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-msg-head .head-acts{justify-self:end;display:flex;gap:6px;align-items:center}
.gg-msg-transcript{
  flex:1;min-height:0;overflow:auto;padding:14px 18px 8px;
  display:flex;flex-direction:column;gap:2px;background:#fff;
}
.gg-msg-stamp{align-self:center;font-size:11px;color:rgba(60,60,67,.4);margin:12px 0 8px;text-align:center;line-height:1.35}
.gg-msg-stamp .svc{display:block;font-weight:500;margin-bottom:1px}
.gg-msg-bw{display:flex;flex-direction:column;max-width:min(72%,420px)}
.gg-msg-bw.me{align-self:flex-end;align-items:flex-end}
.gg-msg-bw.them{align-self:flex-start;align-items:flex-start}
.gg-msg-bw.stack{margin-top:1px}
.gg-msg-bw.group-start{margin-top:8px}
.gg-msg-bubble{
  padding:8px 12px;border-radius:18px;font-size:14px;line-height:1.35;
  user-select:text;word-break:break-word;
}
.gg-msg-bubble.me{background:#007aff;color:#fff}
.gg-msg-bubble.them{background:#e9e9eb;color:#1d1d1f}
.gg-msg-bw.me .gg-msg-bubble.tail{border-bottom-right-radius:5px}
.gg-msg-bw.them .gg-msg-bubble.tail{border-bottom-left-radius:5px}
.gg-msg-bw.me .gg-msg-bubble.mid{border-top-right-radius:5px;border-bottom-right-radius:5px}
.gg-msg-bw.them .gg-msg-bubble.mid{border-top-left-radius:5px;border-bottom-left-radius:5px}
.gg-msg-bw.me .gg-msg-bubble.first:not(.tail){border-bottom-right-radius:5px}
.gg-msg-bw.them .gg-msg-bubble.first:not(.tail){border-bottom-left-radius:5px}
.gg-msg-bw.me .gg-msg-bubble.last:not(.first){border-top-right-radius:5px}
.gg-msg-bw.them .gg-msg-bubble.last:not(.first){border-top-left-radius:5px}
.gg-msg-quote{
  border-left:2px solid rgba(255,255,255,.4);padding:2px 6px;margin-bottom:4px;
  font-size:11px;opacity:.9;
}
.gg-msg-bw.them .gg-msg-quote{border-left-color:rgba(0,0,0,.18)}
.gg-msg-img{display:block;max-width:220px;border-radius:14px;margin-top:2px}
.gg-msg-status{font-size:11px;color:rgba(60,60,67,.4);margin-top:3px;padding:0 4px}
.gg-msg-react{
  display:inline-flex;gap:2px;margin-top:-6px;background:#fff;
  border:0.5px solid rgba(0,0,0,.12);border-radius:10px;padding:1px 6px;font-size:12px;
  box-shadow:0 1px 2px rgba(0,0,0,.06);
}
.gg-msg-reply-link{font-size:11px;color:#007aff;margin-top:2px;padding:0 4px}
.gg-msg-typing{display:inline-flex;gap:3px;padding:10px 14px;align-items:center}
.gg-msg-typing span{
  width:6px;height:6px;border-radius:50%;background:rgba(0,0,0,.35);
  animation:gg-msg-dot 1s infinite ease-in-out;
}
.gg-msg-typing span:nth-child(2){animation-delay:.15s}
.gg-msg-typing span:nth-child(3){animation-delay:.3s}
@keyframes gg-msg-dot{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-3px);opacity:1}}
.gg-msg-composer{
  display:flex;gap:8px;align-items:flex-end;padding:8px 14px 14px;
  background:linear-gradient(180deg,rgba(255,255,255,.7),#fff);
}
.gg-msg-composer .apps-btn{
  width:30px;height:30px;border-radius:50%;flex:0 0 auto;color:#1d1d1f;font-size:15px;
  display:grid;place-items:center;margin-bottom:1px;background:rgba(0,0,0,.06);
}
.gg-msg-composer .apps-btn:hover{background:rgba(0,0,0,.1)}
.gg-msg-pill{
  flex:1;min-width:0;display:flex;align-items:flex-end;gap:2px;
  min-height:34px;padding:4px 6px 4px 14px;border-radius:999px;
  background:#fff;border:1px solid rgba(0,0,0,.12);
  box-shadow:0 0.5px 1px rgba(0,0,0,.04);
}
.gg-msg-pill:focus-within{border-color:rgba(0,122,255,.45);box-shadow:0 0 0 3px rgba(0,122,255,.12)}
.gg-msg-pill .gg-input{
  flex:1;min-height:24px;max-height:96px;resize:none;border:0;outline:none;
  padding:4px 4px;background:transparent;font-size:14px;line-height:1.3;
}
.gg-msg-pill .gg-input::placeholder{color:#8e8e93}
.gg-msg-pill .gg-icon-btn{
  width:28px;height:28px;border-radius:50%;color:#8e8e93;flex:0 0 auto;display:grid;place-items:center;
}
.gg-msg-pill .gg-icon-btn:hover{color:#1d1d1f}
.gg-msg-composer .emoji-btn{
  width:30px;height:30px;border-radius:50%;flex:0 0 auto;color:#1d1d1f;
  display:grid;place-items:center;margin-bottom:1px;background:rgba(0,0,0,.06);
}
.gg-msg-composer .emoji-btn:hover{background:rgba(0,0,0,.1)}
.gg-msg-composer .send-btn{display:none}
.gg-msg-empty{height:100%;display:grid;place-items:center;color:rgba(60,60,67,.45);font-size:13px;padding:24px;text-align:center}
.gg-msg-ctx{
  position:fixed;z-index:10000;min-width:150px;padding:4px;border-radius:10px;
  background:rgba(255,255,255,.92);border:0.5px solid rgba(0,0,0,.12);
  box-shadow:0 10px 30px rgba(0,0,0,.16);backdrop-filter:blur(20px);
}
.gg-msg-ctx button{width:100%;text-align:left;padding:7px 10px;border-radius:6px;font-size:12px}
.gg-msg-ctx button:hover{background:#007aff;color:#fff}
.gg-msg-ctx button.danger{color:#ff3b30}
.gg-msg-ctx button.danger:hover{background:#ff3b30;color:#fff}
.gg-msg-modal{
  position:absolute;inset:0;z-index:12;display:grid;place-items:center;
  background:rgba(0,0,0,.22);backdrop-filter:blur(6px);
}
.gg-msg-modal.hidden{display:none!important}
.gg-msg-sheet{
  width:min(360px,calc(100% - 28px));padding:14px;border-radius:12px;
  background:#fff;border:0.5px solid rgba(0,0,0,.1);display:flex;flex-direction:column;gap:8px;
  box-shadow:0 16px 48px rgba(0,0,0,.18);
}
.gg-msg-sheet h2{margin:0;font-size:14px;font-weight:650}
.gg-msg-sheet .gg-input,.gg-msg-sheet .gg-textarea{
  width:100%;border:0;outline:none;border-radius:8px;padding:8px 10px;
  background:rgba(0,0,0,.05);font-size:13px;
}
.gg-msg-sheet .gg-textarea{resize:vertical;min-height:64px}
.gg-msg-sheet .gg-btn{
  height:30px;padding:0 12px;border-radius:8px;font-size:12px;font-weight:600;
  background:rgba(0,0,0,.06);
}
.gg-msg-sheet .gg-btn.primary{background:#007aff;color:#fff}
.gg-msg-sheet .gg-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.gg-msg-apps-pop{
  position:absolute;left:14px;bottom:56px;z-index:8;min-width:168px;padding:6px;
  border-radius:12px;background:rgba(255,255,255,.94);border:0.5px solid rgba(0,0,0,.1);
  box-shadow:0 12px 36px rgba(0,0,0,.16);backdrop-filter:blur(20px);
}
.gg-msg-apps-pop.hidden{display:none!important}
.gg-msg-apps-pop button{
  width:100%;display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;
  font-size:12px;text-align:left;
}
.gg-msg-apps-pop button:hover{background:rgba(0,0,0,.05)}
.gg-msg-apps-pop .dot{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;color:#fff;font-size:11px}
@media (max-width:720px){.gg-msg-side{width:210px;flex-basis:210px}.gg-msg-pins{display:none}}
`;

function minutesAgo(n) {
  const d = new Date();
  d.setMinutes(d.getMinutes() - n);
  return d.toISOString();
}

function daysAgo(n, hour = 12, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function initials(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "?") + (parts[1]?.[0] || "")).toUpperCase();
}

function avatarColor(seed) {
  const grads = [
    "linear-gradient(135deg,#ff9f0a,#ff375f)",
    "linear-gradient(135deg,#64d2ff,#0a84ff)",
    "linear-gradient(135deg,#30d158,#248a3d)",
    "linear-gradient(135deg,#bf5af2,#5e5ce6)",
    "linear-gradient(135deg,#ffd60a,#ff9f0a)",
    "linear-gradient(135deg,#ff6b6b,#ee5a24)",
  ];
  const sum = [...String(seed)].reduce((t, c) => t + c.charCodeAt(0), 0);
  return grads[sum % grads.length];
}

function seed() {
  return {
    conversations: [
      {
        id: "conv-1",
        name: "Maya Chen",
        handle: "maya@example.com",
        avatar: "MC",
        color: "linear-gradient(135deg,#ff9f0a,#ff375f)",
        pinned: true,
        archived: false,
        messages: [
          { id: "m1", from: "them", text: "Heeeeey buddy", timestamp: minutesAgo(18) },
          { id: "m2", from: "me", text: "Heeeeey buddy", timestamp: minutesAgo(16), status: "Read" },
          { id: "m2b", from: "them", text: "Fog over the bridge again 🌁", timestamp: minutesAgo(12) },
          { id: "m2c", from: "me", text: "Send me a photo from the overlook?", timestamp: minutesAgo(10), status: "Delivered" },
        ],
      },
      {
        id: "conv-2",
        name: "Armando Cajide",
        handle: "armando@example.com",
        avatar: "AC",
        color: "linear-gradient(135deg,#64d2ff,#0a84ff)",
        pinned: true,
        archived: false,
        messages: [
          { id: "a1", from: "me", text: "Hey Armando!", timestamp: minutesAgo(95) },
          { id: "a2", from: "them", text: "Hey!", timestamp: minutesAgo(94) },
          { id: "a3", from: "me", text: "It was great catching up with you the other day.", timestamp: minutesAgo(93) },
          { id: "a4", from: "them", text: "I got a new 🐶", timestamp: minutesAgo(90) },
          { id: "a5", from: "me", text: "No way — photos please!", timestamp: minutesAgo(88), status: "Delivered" },
        ],
      },
      {
        id: "conv-3",
        name: "Design Lab",
        handle: "design-lab@example.com",
        avatar: "DL",
        color: "linear-gradient(135deg,#bf5af2,#5e5ce6)",
        pinned: false,
        archived: false,
        messages: [
          { id: "m4", from: "them", text: "Reminder: Liquid Glass lab starts at 10:00.", timestamp: daysAgo(1, 9, 12) },
          { id: "m5", from: "me", text: "Thanks — bringing sidebar contrast questions.", timestamp: daysAgo(1, 9, 18), status: "Read" },
        ],
      },
      {
        id: "conv-4",
        name: "Leo Park",
        handle: "leo@example.com",
        avatar: "LP",
        color: "linear-gradient(135deg,#30d158,#248a3d)",
        pinned: true,
        archived: false,
        messages: [
          { id: "m6", from: "them", text: "Can you look at the Calendar editor after lunch?", timestamp: minutesAgo(320) },
          { id: "m7", from: "me", text: "Absolutely. Want edit/delete to feel native.", timestamp: minutesAgo(318), status: "Delivered" },
        ],
      },
      {
        id: "conv-5",
        name: "Sam Rivera",
        handle: "sam@example.com",
        avatar: "SR",
        color: "linear-gradient(135deg,#ffd60a,#ff9f0a)",
        pinned: false,
        archived: false,
        messages: [
          { id: "s1", from: "them", text: "Coffee near the Ferry Building?", timestamp: daysAgo(2, 11, 4) },
          { id: "s2", from: "me", text: "Blue Bottle — 10 min?", timestamp: daysAgo(2, 11, 6), status: "Read" },
        ],
      },
      {
        id: "conv-6",
        name: "Old Thread",
        handle: "archive@example.com",
        avatar: "OT",
        color: "linear-gradient(135deg,#8e8e93,#636366)",
        pinned: false,
        archived: true,
        messages: [
          { id: "m8", from: "them", text: "Parking this idea for later.", timestamp: daysAgo(14, 16, 0) },
        ],
      },
    ],
  };
}

function normalize(raw) {
  const source = raw && Array.isArray(raw.conversations) ? raw : seed();
  return {
    conversations: source.conversations.map((c) => ({
      id: c.id || uid("conv"),
      name: c.name || "Unknown",
      handle: c.handle || "",
      avatar: c.avatar || initials(c.name || "?"),
      color: c.color || avatarColor(c.name || "?"),
      pinned: Boolean(c.pinned),
      archived: Boolean(c.archived),
      messages: Array.isArray(c.messages)
        ? c.messages.map((m) => ({
            id: m.id || uid("msg"),
            from: m.from === "me" ? "me" : "them",
            text: m.text || "",
            timestamp: m.timestamp || new Date().toISOString(),
            status: m.status || "",
            replyTo: m.replyTo || null,
            reactions: Array.isArray(m.reactions) ? m.reactions : [],
            attachment: m.attachment || null,
          }))
        : [],
    })),
  };
}

function lastMsg(c) {
  return c.messages[c.messages.length - 1] || null;
}

function shortTime(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return d.toLocaleDateString([], { weekday: "long" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function stampLabel(iso) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (sameDay) return `Today ${time}`;
  return `${d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })} ${time}`;
}

function shouldStamp(prev, msg) {
  if (!prev) return true;
  return new Date(msg.timestamp) - new Date(prev.timestamp) > 45 * 60 * 1000;
}

function bubbleClass(messages, i) {
  const m = messages[i];
  const prev = messages[i - 1];
  const next = messages[i + 1];
  const samePrev = prev && prev.from === m.from && !shouldStamp(prev, m);
  const sameNext = next && next.from === m.from && !shouldStamp(m, next);
  const parts = [];
  if (!samePrev) parts.push("first");
  if (!sameNext) parts.push("last", "tail");
  if (samePrev && sameNext) parts.push("mid");
  return parts.join(" ");
}

function cannedReply(text, name) {
  const lower = text.toLowerCase();
  if (lower.includes("photo") || lower.includes("image")) return "Love that — sending my take next.";
  if (lower.includes("meet") || lower.includes("call") || lower.includes("facetime")) return "FaceTime me in 5?";
  if (lower.includes("lunch") || lower.includes("coffee")) return "Blue Bottle by the ferry building?";
  if (lower.includes("thanks")) return "Anytime.";
  if (lower.includes("?")) return "Good question — I think yes, but let's double-check.";
  return `${name.split(" ")[0]} here — sounds good. Keep me posted.`;
}

export function mountMessages(root, api) {
  ensureStyle("gg-messages-app-style", STYLE);

  let state = normalize(loadJSON(STORE_KEY, seed()));
  let selectedId = state.conversations.find((c) => !c.archived)?.id || state.conversations[0]?.id || null;
  let search = "";
  let typingId = null;
  let replyTimer = null;
  let receiptTimer = null;
  let replyTo = null;
  let ctxMenu = null;
  let pressTimer = null;
  let appsOpen = false;

  const payload = api?.payload;
  if (payload?.name || payload?.handle) {
    const name = payload.name || payload.handle;
    const handle = payload.handle || payload.name || "";
    let existing = state.conversations.find(
      (c) =>
        (handle && c.handle.toLowerCase() === String(handle).toLowerCase()) ||
        c.name.toLowerCase() === String(name).toLowerCase()
    );
    if (!existing) {
      existing = {
        id: uid("conv"),
        name,
        handle,
        avatar: initials(name),
        color: avatarColor(name),
        pinned: false,
        archived: false,
        messages: [],
      };
      state.conversations.unshift(existing);
      saveJSON(STORE_KEY, state);
    }
    selectedId = existing.id;
  }

  root.innerHTML = `
    <div class="gg-msg gg-app">
      <aside class="gg-msg-side">
        <div class="gg-msg-side-head">
          <label class="gg-msg-search">
            <span class="ico">${ICO.search}</span>
            <input type="search" data-search placeholder="Search" autocomplete="off">
          </label>
          <button class="compose-btn" type="button" data-new title="New Message">${ICO.compose}</button>
        </div>
        <div class="gg-msg-pins" data-pins></div>
        <div class="gg-msg-list" data-list></div>
      </aside>
      <main class="gg-msg-thread">
        <header class="gg-msg-head" data-head></header>
        <div class="gg-msg-transcript" data-transcript></div>
        <form class="gg-msg-composer" data-form>
          <button class="apps-btn" type="button" data-apps title="Apps">${ICO.plus}</button>
          <div class="gg-msg-pill">
            <textarea class="gg-input" name="message" rows="1" placeholder="iMessage" required></textarea>
            <button class="gg-icon-btn" type="button" data-audio title="Audio Message">${ICO.wave}</button>
          </div>
          <button class="emoji-btn" type="button" data-emoji title="Emoji">${ICO.emoji}</button>
          <button class="gg-btn primary send-btn" type="submit">Send</button>
        </form>
        <div class="gg-msg-apps-pop hidden" data-apps-pop>
          <button type="button" data-app-item="photos"><span class="dot" style="background:#30d158">▣</span>Photos</button>
          <button type="button" data-app-item="memoji"><span class="dot" style="background:#ff9f0a">☺</span>Memoji Stickers</button>
          <button type="button" data-app-item="images"><span class="dot" style="background:#bf5af2">#</span>#images</button>
          <button type="button" data-app-item="effects"><span class="dot" style="background:#0a84ff">✦</span>Message Effects</button>
        </div>
      </main>
      <div class="gg-msg-modal hidden" data-modal>
        <form class="gg-msg-sheet" data-new-form>
          <div class="gg-row">
            <h2>New Message</h2>
            <button class="gg-btn" type="button" data-close-new>Close</button>
          </div>
          <input class="gg-input" name="name" placeholder="Name" required>
          <input class="gg-input" name="handle" placeholder="Phone or email" required>
          <textarea class="gg-textarea" name="opening" placeholder="Optional first message" rows="3"></textarea>
          <button class="gg-btn primary" type="submit">Create</button>
        </form>
      </div>
    </div>
  `;

  const list = root.querySelector("[data-list]");
  const pins = root.querySelector("[data-pins]");
  const transcript = root.querySelector("[data-transcript]");
  const head = root.querySelector("[data-head]");
  const form = root.querySelector("[data-form]");
  const input = form.elements.message;
  const modal = root.querySelector("[data-modal]");
  const newForm = root.querySelector("[data-new-form]");
  const searchInput = root.querySelector("[data-search]");
  const appsPop = root.querySelector("[data-apps-pop]");

  function persist() {
    saveJSON(STORE_KEY, state);
  }

  function selected() {
    return state.conversations.find((c) => c.id === selectedId) || null;
  }

  function filtered() {
    const q = search.trim().toLowerCase();
    return state.conversations
      .filter((c) => {
        if (!q) return true;
        const hay = [c.name, c.handle, ...c.messages.map((m) => m.text)].join(" ").toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => new Date(lastMsg(b)?.timestamp || 0) - new Date(lastMsg(a)?.timestamp || 0));
  }

  function closeCtx() {
    ctxMenu?.remove();
    ctxMenu = null;
  }

  function setAppsOpen(open) {
    appsOpen = open;
    appsPop.classList.toggle("hidden", !open);
  }

  function renderPins() {
    const pinned = filtered().filter((c) => c.pinned && !c.archived);
    if (!pinned.length) {
      pins.innerHTML = "";
      pins.hidden = true;
      return;
    }
    pins.hidden = false;
    pins.innerHTML = pinned
      .map((c) => {
        const first = c.name.split(/\s+/)[0];
        return `
        <button type="button" class="gg-msg-pin ${c.id === selectedId ? "active" : ""}" data-conv="${esc(c.id)}" title="${esc(c.name)}">
          <span class="av" style="background:${esc(c.color)}">${esc(c.avatar)}</span>
          <span class="nm">${esc(first)}</span>
        </button>`;
      })
      .join("");
  }

  function renderList() {
    const all = filtered();
    const recents = all.filter((c) => !c.archived);
    const archived = all.filter((c) => c.archived);

    function section(title, items) {
      if (!items.length) return "";
      return `
        ${title ? `<div class="gg-msg-sec">${esc(title)}</div>` : ""}
        ${items
          .map((c) => {
            const latest = lastMsg(c);
            const preview =
              latest?.attachment?.type === "image"
                ? "Photo"
                : latest?.attachment?.type === "file"
                  ? latest.attachment.name || "Attachment"
                  : latest?.text || "No messages";
            return `
            <button type="button" class="gg-msg-row ${c.id === selectedId ? "active" : ""}" data-conv="${esc(c.id)}">
              <span class="gg-msg-av" style="background:${esc(c.color)}">${esc(c.avatar)}</span>
              <span style="min-width:0">
                <span class="gg-msg-name">${esc(c.name)}</span>
                <span class="gg-msg-prev">${esc(preview)}</span>
              </span>
              <span class="gg-msg-when">${latest ? esc(shortTime(latest.timestamp)) : ""}</span>
            </button>`;
          })
          .join("")}`;
    }

    list.innerHTML =
      section("", recents) + section("Archived", archived) || `<div class="gg-msg-empty">No Conversations</div>`;
  }

  function renderThread() {
    const c = selected();
    if (!c) {
      head.innerHTML = `<span class="to-line"><span class="to-lbl">To:</span><span class="to-val">No Conversation</span></span>`;
      transcript.innerHTML = `<div class="gg-msg-empty">Choose or create a conversation.</div>`;
      return;
    }

    const first = c.name.split(/\s+/)[0];
    head.innerHTML = `
      <button class="glass-btn" type="button" title="New Message" data-new-head>${ICO.compose}</button>
      <button class="contact" type="button" data-details title="Details">
        <span class="av" style="background:${esc(c.color)}">${esc(c.avatar)}</span>
        <span class="name-pill"><span>${esc(first)}</span><span class="ch">${ICO.chevron}</span></span>
      </button>
      <div class="head-acts">
        <button class="glass-btn" type="button" title="FaceTime" data-ft>${ICO.video}</button>
      </div>
    `;

    transcript.innerHTML = c.messages.length
      ? c.messages
          .map((m, i) => {
            const prev = c.messages[i - 1];
            const samePrev = prev && prev.from === m.from && !shouldStamp(prev, m);
            const stamp = shouldStamp(prev, m)
              ? `<div class="gg-msg-stamp"><span class="svc">iMessage</span>${esc(stampLabel(m.timestamp))}</div>`
              : "";
            const quote = m.replyTo
              ? `<div class="gg-msg-quote">${esc((m.replyTo.text || "Attachment").slice(0, 80))}</div>`
              : "";
            let body = esc(m.text);
            if (m.attachment?.type === "image") {
              body += `<img class="gg-msg-img" src="${esc(m.attachment.url)}" alt="${esc(m.attachment.label || "attachment")}" loading="lazy">`;
            } else if (m.attachment?.type === "file") {
              body += `<div style="margin-top:4px;font-size:11px;opacity:.9">${esc(m.attachment.name)}</div>`;
            }
            const reactions = m.reactions?.length
              ? `<div class="gg-msg-react">${m.reactions.map((r) => esc(r)).join(" ")}</div>`
              : "";
            const status =
              m.from === "me" && i === c.messages.length - 1 && m.status
                ? `<div class="gg-msg-status">${esc(m.status)}</div>`
                : "";
            const bClass = bubbleClass(c.messages, i);
            return `
              ${stamp}
              <div class="gg-msg-bw ${m.from} ${samePrev ? "stack" : "group-start"}" data-msg="${esc(m.id)}">
                <div class="gg-msg-bubble ${m.from} ${bClass}">${quote}${body || (m.attachment ? "" : "&nbsp;")}</div>
                ${reactions}${status}
              </div>`;
          })
          .join("")
      : `<div class="gg-msg-empty">No messages yet. Say hello.</div>`;

    if (typingId === c.id) {
      transcript.insertAdjacentHTML(
        "beforeend",
        `<div class="gg-msg-bw them group-start"><div class="gg-msg-bubble them tail gg-msg-typing" aria-label="typing"><span></span><span></span><span></span></div></div>`
      );
    }
    transcript.scrollTop = transcript.scrollHeight;
  }

  function render() {
    const visible = filtered();
    if (!visible.some((c) => c.id === selectedId)) selectedId = visible[0]?.id || null;
    renderPins();
    renderList();
    renderThread();
    const c = selected();
    input.disabled = !c;
    form.querySelector("[type=submit]").disabled = !c;
    if (api?.setTitle) api.setTitle(c ? `Messages — ${c.name}` : "Messages");
  }

  function scheduleReply(convId, text) {
    clearTimeout(replyTimer);
    clearTimeout(receiptTimer);
    typingId = convId;
    renderThread();

    const conv = state.conversations.find((c) => c.id === convId);
    const last = lastMsg(conv);
    if (last?.from === "me") {
      receiptTimer = setTimeout(() => {
        if (last.status !== "Read") {
          last.status = "Read";
          persist();
          if (selectedId === convId) renderThread();
        }
      }, 600);
    }

    replyTimer = setTimeout(() => {
      const conversation = state.conversations.find((c) => c.id === convId);
      if (!conversation) return;
      conversation.messages.push({
        id: uid("msg"),
        from: "them",
        text: cannedReply(text || "", conversation.name),
        timestamp: new Date().toISOString(),
        reactions: [],
      });
      typingId = null;
      persist();
      render();
    }, 900 + Math.round(Math.random() * 1000));
  }

  function sendPayload({ text = "", attachment = null } = {}) {
    const c = selected();
    if (!c) return;
    if (!text && !attachment) return;
    c.archived = false;
    c.messages.push({
      id: uid("msg"),
      from: "me",
      text,
      timestamp: new Date().toISOString(),
      status: "Delivered",
      replyTo: replyTo ? { id: replyTo.id, text: replyTo.text || replyTo.attachment?.label || "Attachment" } : null,
      reactions: [],
      attachment,
    });
    replyTo = null;
    persist();
    render();
    scheduleReply(c.id, text || attachment?.label || "attachment");
  }

  function openMessageMenu(msg, x, y) {
    closeCtx();
    const c = selected();
    if (!c || !msg) return;
    ctxMenu = document.createElement("div");
    ctxMenu.className = "gg-msg-ctx";
    ctxMenu.style.left = `${Math.min(x, window.innerWidth - 170)}px`;
    ctxMenu.style.top = `${Math.min(y, window.innerHeight - 160)}px`;
    ctxMenu.innerHTML = `
      <button type="button" data-act="reply">Reply</button>
      <button type="button" data-act="react" data-r="❤️">Love</button>
      <button type="button" data-act="react" data-r="👍">Like</button>
      <button type="button" data-act="react" data-r="😂">Laugh</button>
      <button type="button" data-act="react" data-r="‼️">Emphasize</button>
    `;
    document.body.appendChild(ctxMenu);
    ctxMenu.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      if (btn.dataset.act === "reply") {
        replyTo = msg;
        input.focus();
        showDesktopToast("Replying…");
      } else if (btn.dataset.act === "react") {
        const r = btn.dataset.r;
        msg.reactions = msg.reactions.includes(r) ? msg.reactions.filter((x) => x !== r) : [...msg.reactions, r];
        persist();
        renderThread();
      }
      closeCtx();
    });
  }

  function openConvMenu(conv, x, y) {
    closeCtx();
    if (!conv) return;
    ctxMenu = document.createElement("div");
    ctxMenu.className = "gg-msg-ctx";
    ctxMenu.style.left = `${Math.min(x, window.innerWidth - 170)}px`;
    ctxMenu.style.top = `${Math.min(y, window.innerHeight - 140)}px`;
    ctxMenu.innerHTML = `
      <button type="button" data-act="pin">${conv.pinned ? "Unpin" : "Pin"}</button>
      <button type="button" data-act="archive">${conv.archived ? "Unarchive" : "Archive"}</button>
      <button type="button" class="danger" data-act="delete">Delete</button>
    `;
    document.body.appendChild(ctxMenu);
    ctxMenu.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      if (btn.dataset.act === "pin") {
        conv.pinned = !conv.pinned;
        if (conv.pinned) conv.archived = false;
      } else if (btn.dataset.act === "archive") {
        conv.archived = !conv.archived;
        if (conv.archived) conv.pinned = false;
      } else if (btn.dataset.act === "delete") {
        state.conversations = state.conversations.filter((x) => x.id !== conv.id);
        if (typingId === conv.id) typingId = null;
        if (selectedId === conv.id) selectedId = state.conversations[0]?.id || null;
        showDesktopToast(`Deleted ${conv.name}`);
      }
      persist();
      render();
      closeCtx();
    });
  }

  function selectConv(id) {
    selectedId = id;
    replyTo = null;
    setAppsOpen(false);
    render();
  }

  list.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-conv]");
    if (!btn) return;
    selectConv(btn.dataset.conv);
  });

  pins.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-conv]");
    if (!btn) return;
    selectConv(btn.dataset.conv);
  });

  list.addEventListener("contextmenu", (e) => {
    const btn = e.target.closest("[data-conv]");
    if (!btn) return;
    e.preventDefault();
    const conv = state.conversations.find((c) => c.id === btn.dataset.conv);
    openConvMenu(conv, e.clientX, e.clientY);
  });

  transcript.addEventListener("contextmenu", (e) => {
    const wrap = e.target.closest("[data-msg]");
    if (!wrap) return;
    e.preventDefault();
    const c = selected();
    const msg = c?.messages.find((m) => m.id === wrap.dataset.msg);
    openMessageMenu(msg, e.clientX, e.clientY);
  });

  transcript.addEventListener("pointerdown", (e) => {
    const wrap = e.target.closest("[data-msg]");
    if (!wrap) return;
    pressTimer = setTimeout(() => {
      const c = selected();
      const msg = c?.messages.find((m) => m.id === wrap.dataset.msg);
      const rect = wrap.getBoundingClientRect();
      openMessageMenu(msg, rect.left, rect.top);
    }, 500);
  });
  transcript.addEventListener("pointerup", () => clearTimeout(pressTimer));
  transcript.addEventListener("pointerleave", () => clearTimeout(pressTimer));

  head.addEventListener("click", (e) => {
    if (e.target.closest("[data-new-head]")) {
      modal.classList.remove("hidden");
      setTimeout(() => newForm.elements.name.focus(), 0);
      return;
    }
    if (e.target.closest("[data-ft]")) {
      showDesktopToast("FaceTime");
      api?.openApp?.("facetime");
      return;
    }
    if (e.target.closest("[data-details]")) {
      const c = selected();
      if (c) showDesktopToast(c.handle || c.name);
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    input.style.height = "";
    sendPayload({ text });
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 96)}px`;
  });

  root.querySelector("[data-apps]")?.addEventListener("click", (e) => {
    e.stopPropagation();
    setAppsOpen(!appsOpen);
  });
  appsPop.addEventListener("click", (e) => {
    const item = e.target.closest("[data-app-item]");
    if (!item) return;
    setAppsOpen(false);
    const kind = item.dataset.appItem;
    if (kind === "photos" || kind === "images") {
      sendPayload({
        text: "",
        attachment: {
          type: "image",
          label: "Photo",
          url: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff9f0a"/><stop offset="1" stop-color="#ff375f"/></linearGradient></defs><rect width="240" height="160" fill="url(#g)" rx="12"/><text x="120" y="86" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="14">Photo</text></svg>`),
        },
      });
    } else {
      showDesktopToast(item.textContent.trim());
    }
  });
  root.querySelector("[data-emoji]")?.addEventListener("click", () => {
    input.value += (input.value && !input.value.endsWith(" ") ? " " : "") + "😊";
    input.focus();
  });
  root.querySelector("[data-audio]")?.addEventListener("click", () => showDesktopToast("Audio message"));

  searchInput.addEventListener("input", () => {
    search = searchInput.value;
    render();
  });

  root.querySelector("[data-new]").addEventListener("click", () => {
    modal.classList.remove("hidden");
    setTimeout(() => newForm.elements.name.focus(), 0);
  });
  root.querySelector("[data-close-new]").addEventListener("click", () => modal.classList.add("hidden"));
  newForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = newForm.elements.name.value.trim();
    const handle = newForm.elements.handle.value.trim();
    const opening = newForm.elements.opening.value.trim();
    if (!name || !handle) return;
    const conv = {
      id: uid("conv"),
      name,
      handle,
      avatar: initials(name),
      color: avatarColor(name),
      pinned: false,
      archived: false,
      messages: [],
    };
    if (opening) {
      conv.messages.push({
        id: uid("msg"),
        from: "me",
        text: opening,
        timestamp: new Date().toISOString(),
        status: "Delivered",
        reactions: [],
      });
    }
    state.conversations.unshift(conv);
    selectedId = conv.id;
    persist();
    modal.classList.add("hidden");
    newForm.reset();
    render();
    if (opening) scheduleReply(conv.id, opening);
  });

  document.addEventListener(
    "click",
    (e) => {
      if (ctxMenu && !ctxMenu.contains(e.target)) closeCtx();
      if (appsOpen && !appsPop.contains(e.target) && !e.target.closest("[data-apps]")) setAppsOpen(false);
    },
    true
  );

  render();
}
