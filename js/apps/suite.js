const STORE_KEYS = {
  reminders: "gg-reminders",
  installed: "gg-installed",
  textedit: "gg-textedit-doc",
};

function ensureSuiteStyles() {
  if (document.getElementById("gg-suite-styles")) return;
  const style = document.createElement("style");
  style.id = "gg-suite-styles";
  style.textContent = `
.gg-suite,.gg-suite *{box-sizing:border-box}
.gg-suite{width:100%;height:100%;min-height:430px;color:#1d1d1f;display:flex;overflow:hidden;background:#fff;font-size:12px}
.gg-suite.gg-suite-dark{background:#1c1c1e;color:#f5f5f7}
.gg-suite button,.gg-suite input,.gg-suite textarea,.gg-suite select{font:inherit;color:var(--text)}
.gg-suite button{border:0;cursor:pointer}
.gg-sidebar{width:180px;flex:0 0 180px;padding:10px 8px;border-right:0;background:rgba(246,246,246,.72);overflow:auto;backdrop-filter:blur(36px) saturate(170%);-webkit-backdrop-filter:blur(36px) saturate(170%)}
.gg-suite-dark .gg-sidebar{background:rgba(44,44,46,.72);border-right:1px solid rgba(255,255,255,.08)}
.gg-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff}
.gg-suite-dark .gg-main{background:#1c1c1e}
.gg-toolbar{height:38px;min-height:38px;display:flex;gap:6px;align-items:center;padding:0 10px;border-bottom:1px solid rgba(0,0,0,.08);background:rgba(250,250,250,.78);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)}
.gg-suite-dark .gg-toolbar{border-bottom-color:rgba(255,255,255,.1);background:rgba(40,40,44,.72)}
.gg-content{flex:1;overflow:auto;padding:12px 14px;background:#fff}
.gg-suite-dark .gg-content{background:#1c1c1e}
.gg-title{font-weight:650;font-size:13px;letter-spacing:-.01em;margin:0}
.gg-muted{color:#6e6e73;font-size:11px}
.gg-suite-dark .gg-muted{color:rgba(245,247,250,.48)}
.gg-btn,.gg-chip,.gg-input,.gg-card,.gg-list-btn,.gg-modal-card{border-radius:7px;background:rgba(0,0,0,.05);border:1px solid transparent;box-shadow:none}
.gg-suite-dark .gg-btn,.gg-suite-dark .gg-chip,.gg-suite-dark .gg-input,.gg-suite-dark .gg-card,.gg-suite-dark .gg-list-btn{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.1)}
.gg-btn{padding:4px 10px;height:24px;font-size:11px;transition:.12s background}
.gg-btn:hover{background:rgba(0,0,0,.08)}
.gg-suite-dark .gg-btn:hover{background:rgba(255,255,255,.15)}
.gg-btn.primary{background:#007aff;border-color:transparent;color:white}
.gg-btn.danger{background:rgba(255,69,58,.14);color:#d70015}
.gg-chip{padding:3px 8px;color:#6e6e73;font-size:11px}
.gg-input{padding:4px 8px;height:24px;outline:none;background:rgba(0,0,0,.06);font-size:12px}
.gg-input:focus{box-shadow:0 0 0 2px rgba(0,122,255,.25)}
.gg-list-btn{width:100%;display:flex;gap:8px;align-items:center;text-align:left;padding:6px 8px;margin-bottom:2px;background:transparent;border-radius:6px}
.gg-list-btn.active{background:rgba(0,122,255,.18)}
.gg-suite-dark .gg-list-btn.active{background:rgba(10,132,255,.28)}
.gg-list-btn .gg-avatar{flex:0 0 auto}
.gg-avatar{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;font-weight:700;color:white;background:linear-gradient(135deg,#ff9f0a,#ff375f)}
.gg-card{padding:14px;background:rgba(255,255,255,.075)}
.gg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.gg-split{display:grid;grid-template-columns:minmax(230px,34%) 1fr;min-height:0;flex:1}
.gg-pane{overflow:auto}
.gg-empty{height:100%;display:grid;place-items:center;color:var(--text-dim)}
.gg-modal{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.34);backdrop-filter:blur(8px);z-index:5}
.gg-modal.hidden{display:none}
.gg-modal-card{width:min(520px,calc(100% - 40px));padding:16px;background:rgba(28,32,42,.88)}
.gg-row{display:flex;align-items:center;gap:8px}
.gg-row.spread{justify-content:space-between}
.gg-stack{display:flex;flex-direction:column;gap:10px}
.gg-kbd{font-size:11px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.12);color:var(--text-dim)}
.gg-mail-list{padding:12px;overflow:auto;border-right:1px solid rgba(255,255,255,.1)}
.gg-mail-item{display:block;width:100%;text-align:left;padding:12px;border-radius:14px;background:transparent;color:var(--text);margin-bottom:6px}
.gg-mail-item.active,.gg-mail-item:hover{background:rgba(255,255,255,.1)}
.gg-mail-item strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gg-read{padding:22px;overflow:auto}
.gg-read h2{margin:0 0 6px;font-size:24px}
.gg-star{font-size:18px;color:#ffd60a;background:transparent;padding:4px}
.gg-chat{display:flex;flex-direction:column;height:100%}
.gg-thread{flex:1;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:9px}
.gg-bubble{max-width:72%;padding:10px 12px;border-radius:18px;background:rgba(255,255,255,.12);line-height:1.35}
.gg-bubble.me{align-self:flex-end;background:var(--accent);color:white;border-bottom-right-radius:6px}
.gg-bubble.them{align-self:flex-start;border-bottom-left-radius:6px}
.gg-composer{padding:12px;border-top:1px solid rgba(255,255,255,.12);display:flex;gap:8px}
.gg-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(72px,1fr));gap:8px}
.gg-day,.gg-weekday{min-height:74px;border-radius:14px;padding:8px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1)}
.gg-weekday{min-height:auto;text-align:center;color:var(--text-dim);font-weight:700;background:transparent;border:0}
.gg-day.out{opacity:.35}
.gg-day.selected{outline:2px solid var(--accent)}
.gg-event{margin-top:5px;padding:3px 6px;border-radius:7px;background:rgba(255,159,10,.24);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gg-photo-tile{height:128px;border-radius:18px;border:1px solid rgba(255,255,255,.14);position:relative;overflow:hidden}
.gg-photo-tile button{position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.35)}
.gg-lightbox-img{width:min(72vw,720px);height:min(60vh,520px);border-radius:24px;box-shadow:0 30px 80px rgba(0,0,0,.55)}
.gg-canvas-wrap{position:relative;flex:1;min-height:0;background:rgba(0,0,0,.16);overflow:hidden}
.gg-canvas{width:100%;height:100%;display:block;touch-action:none}
.gg-map-side .gg-list-btn{align-items:flex-start}
.gg-forecast{display:grid;grid-template-columns:repeat(7,minmax(92px,1fr));gap:10px}
.gg-weather-hero{display:grid;grid-template-columns:1.2fr .8fr;gap:16px;margin-bottom:16px}
.gg-temp{font-size:64px;font-weight:200;letter-spacing:-.08em}
.gg-reminder-item{display:flex;align-items:center;gap:9px;padding:9px;border-radius:12px;background:rgba(255,255,255,.07)}
.gg-reminder-item.done span{text-decoration:line-through;color:var(--text-dim)}
.gg-store-icon{width:58px;height:58px;border-radius:18px;display:grid;place-items:center;font-weight:800;color:white;background:linear-gradient(135deg,#64d2ff,#5e5ce6)}
.gg-preview-stage{flex:1;display:grid;place-items:center;overflow:auto;background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.08),rgba(0,0,0,.12));}
.gg-preview-stage img{max-width:none;transition:transform .12s;filter:drop-shadow(0 22px 36px rgba(0,0,0,.42))}
.gg-editor{flex:1;resize:none;width:100%;border:0;border-radius:0;background:rgba(0,0,0,.16);padding:18px;outline:none;line-height:1.55}
.gg-process{display:grid;grid-template-columns:1fr 74px 74px;gap:8px;padding:8px;border-bottom:1px solid rgba(255,255,255,.08)}
.gg-clock-face{height:270px}
.gg-clk-map{position:relative;height:52%;min-height:200px;background:#0a0a0c;overflow:hidden}
.gg-clk-map-bg{position:absolute;inset:0;opacity:.55;background:
  radial-gradient(ellipse at 22% 42%, rgba(90,120,160,.35), transparent 40%),
  radial-gradient(ellipse at 70% 48%, rgba(70,100,140,.28), transparent 42%),
  linear-gradient(180deg,#1a1d24,#050506)}
.gg-clk-pin{position:absolute;transform:translate(-50%,-110%);text-align:center;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:2px;max-width:120px}
.gg-clk-dot{width:8px;height:8px;border-radius:50%;background:#ff9f0a;box-shadow:0 0 0 3px rgba(255,159,10,.28);flex:0 0 auto}
.gg-clk-pin-label,.gg-clk-pin-time{font-size:11px;line-height:1.15;color:#fff;font-weight:500;text-shadow:0 1px 4px rgba(0,0,0,.85);white-space:nowrap}
.gg-clk-pin-time{opacity:.78;font-weight:400}
.gg-clk-strip{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(120px,1fr);gap:10px;padding:14px;overflow:auto;background:#000}
.gg-clk-city{text-align:center;padding:12px 8px;border-radius:12px;background:#1c1c1e;min-width:120px;display:flex;flex-direction:column;align-items:center}
.gg-clk-face{width:88px!important;height:88px!important;display:block;flex:0 0 auto;aspect-ratio:1/1}
.gg-clk-city-name{font-size:12px;font-weight:650;margin-top:8px}
.gg-clk-city-time{font-size:12px;font-weight:500;margin-top:2px;opacity:.9}
.gg-clk-meta{font-size:10px;margin-top:2px}
.gg-timer-time{font-size:42px;font-variant-numeric:tabular-nums;text-align:center}
.gg-stock-up{color:#30d158}.gg-stock-down{color:#ff453a}
.gg-stock-row{display:grid;grid-template-columns:1fr 90px 90px 1.4fr;gap:12px;padding:10px;border-bottom:1px solid rgba(255,255,255,.08);align-items:center}
.gg-spark{height:28px;border-radius:7px;background:rgba(255,255,255,.06)}
.gg-palette{width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,.5)}
.gg-palette.active{outline:2px solid var(--accent)}
.gg-podcast-cover{width:76px;height:76px;border-radius:18px;background:linear-gradient(135deg,#af52de,#ff2d55,#ff9f0a);display:grid;place-items:center;font-size:30px}
.gg-progress{height:7px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
.gg-progress>span{display:block;height:100%;width:0;background:var(--accent)}
@media (max-width:760px){.gg-sidebar{width:190px;flex-basis:190px}.gg-split{grid-template-columns:1fr}.gg-mail-list{border-right:0;border-bottom:1px solid rgba(255,255,255,.1);max-height:220px}.gg-weather-hero{grid-template-columns:1fr}.gg-forecast,.gg-calendar-grid{grid-template-columns:repeat(2,1fr)}}
`;
  document.head.appendChild(style);
}

function setup(root, html) {
  ensureSuiteStyles();
  root.innerHTML = html;
}

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage can be unavailable in private browsing; the app still works in memory.
  }
}

function fitCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.floor(rect.width * dpr));
  const h = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

function makeSvgData(title, a, b, c) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
    <rect width="900" height="620" rx="42" fill="url(#g)"/>
    <circle cx="730" cy="110" r="82" fill="white" opacity=".28"/>
    <path d="M0 462 C170 390 240 514 394 446 C528 386 596 286 900 338 L900 620 L0 620Z" fill="rgba(255,255,255,.38)"/>
    <path d="M178 406 L274 258 L368 406 M286 406 L428 198 L594 406" fill="none" stroke="white" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
    <text x="42" y="78" fill="white" font-family="-apple-system,BlinkMacSystemFont,Helvetica" font-size="42" font-weight="700">${title}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function mountMail(root) {
  const mails = [
    { id: 1, from: "WWDC News", subject: "Golden Gate design labs", body: "Your seat is confirmed for the Liquid Glass design lab. Bring questions about clarity, sidebar rhythm, and window materials.", time: "9:41 AM", star: true, archived: false },
    { id: 2, from: "Maya Chen", subject: "Bridge photo selects", body: "I narrowed the sunset shots to twelve. The fog bank behind the north tower looks unreal in the third frame.", time: "Yesterday", star: false, archived: false },
    { id: 3, from: "App Review", subject: "GateCAD beta feedback", body: "The import flow passed review. We recommend a small disclosure for local-only file handling.", time: "Tue", star: false, archived: false },
  ];
  let selectedId = mails[0].id;

  setup(root, `
    <div class="gg-suite" style="position:relative">
      <div class="gg-main">
        <div class="gg-toolbar">
          <button class="gg-btn primary" data-compose>Compose</button>
          <button class="gg-btn" data-star>Star</button>
          <button class="gg-btn" data-archive>Archive</button>
          <span class="gg-chip" data-count></span>
        </div>
        <div class="gg-split">
          <div class="gg-mail-list" data-list></div>
          <article class="gg-read" data-read></article>
        </div>
      </div>
      <div class="gg-modal hidden" data-modal>
        <form class="gg-modal-card gg-stack" data-form>
          <div class="gg-row spread"><h2 class="gg-title">New Message</h2><button class="gg-btn" type="button" data-close>Close</button></div>
          <input class="gg-input" name="to" placeholder="To" required />
          <input class="gg-input" name="subject" placeholder="Subject" required />
          <textarea class="gg-input" name="body" rows="8" placeholder="Write a message..." required></textarea>
          <button class="gg-btn primary" type="submit">Send</button>
        </form>
      </div>
    </div>`);

  const list = root.querySelector("[data-list]");
  const read = root.querySelector("[data-read]");
  const modal = root.querySelector("[data-modal]");

  function visible() {
    return mails.filter((mail) => !mail.archived);
  }

  function render() {
    const inbox = visible();
    if (!inbox.some((mail) => mail.id === selectedId)) selectedId = inbox[0] ? inbox[0].id : null;
    root.querySelector("[data-count]").textContent = `${inbox.length} in Inbox`;
    list.innerHTML = inbox.map((mail) => `
      <button class="gg-mail-item ${mail.id === selectedId ? "active" : ""}" data-id="${mail.id}">
        <div class="gg-row spread"><strong>${esc(mail.subject)}</strong><span>${mail.star ? "★" : "☆"}</span></div>
        <div class="gg-muted">${esc(mail.from)} · ${esc(mail.time)}</div>
        <div class="gg-muted">${esc(mail.body.slice(0, 78))}</div>
      </button>`).join("") || `<div class="gg-empty">Inbox Zero</div>`;
    const mail = mails.find((item) => item.id === selectedId);
    read.innerHTML = mail ? `
      <div class="gg-row spread">
        <div><h2>${esc(mail.subject)}</h2><div class="gg-muted">From ${esc(mail.from)} · ${esc(mail.time)}</div></div>
        <button class="gg-star" data-star-read>${mail.star ? "★" : "☆"}</button>
      </div>
      <p style="font-size:15px;line-height:1.65;max-width:720px">${esc(mail.body)}</p>
      <div class="gg-card"><strong>Quick reply</strong><p class="gg-muted">Use Compose to send a full reply in this demo mailbox.</p></div>` : `<div class="gg-empty">Select a message</div>`;
  }

  list.addEventListener("click", (event) => {
    const item = event.target.closest("[data-id]");
    if (!item) return;
    selectedId = Number(item.dataset.id);
    render();
  });
  root.querySelector("[data-compose]").addEventListener("click", () => modal.classList.remove("hidden"));
  root.querySelector("[data-close]").addEventListener("click", () => modal.classList.add("hidden"));
  root.querySelector("[data-star]").addEventListener("click", () => {
    const mail = mails.find((item) => item.id === selectedId);
    if (mail) mail.star = !mail.star;
    render();
  });
  root.querySelector("[data-archive]").addEventListener("click", () => {
    const mail = mails.find((item) => item.id === selectedId);
    if (mail) mail.archived = true;
    render();
  });
  read.addEventListener("click", (event) => {
    if (!event.target.closest("[data-star-read]")) return;
    const mail = mails.find((item) => item.id === selectedId);
    if (mail) mail.star = !mail.star;
    render();
  });
  root.querySelector("[data-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const mail = { id: Date.now(), from: "Me to " + data.get("to"), subject: data.get("subject"), body: data.get("body"), time: "Now", star: false, archived: false };
    mails.unshift(mail);
    selectedId = mail.id;
    event.currentTarget.reset();
    modal.classList.add("hidden");
    render();
  });
  render();
}

export function mountMessages(root) {
  const conversations = [
    { id: "maya", name: "Maya", color: "#ff9f0a", messages: [{ me: false, text: "Fog is rolling over the bridge again." }, { me: true, text: "Save me a photo from the overlook." }] },
    { id: "team", name: "Design Team", color: "#5e5ce6", messages: [{ me: false, text: "Window chrome polish pass at 3?" }, { me: true, text: "Yes, I will bring the icon board." }] },
    { id: "sam", name: "Sam", color: "#30d158", messages: [{ me: false, text: "Coffee near the Ferry Building?" }] },
  ];
  let active = conversations[0].id;
  setup(root, `
    <div class="gg-suite">
      <aside class="gg-sidebar"><h2 class="gg-title">Messages</h2><div data-convos></div></aside>
      <main class="gg-main gg-chat">
        <div class="gg-toolbar"><div><strong data-name></strong><div class="gg-muted">iMessage via Golden Gate</div></div></div>
        <div class="gg-thread" data-thread></div>
        <form class="gg-composer" data-form><input class="gg-input" name="text" style="flex:1" placeholder="iMessage" autocomplete="off" /><button class="gg-btn primary">Send</button></form>
      </main>
    </div>`);
  const convosEl = root.querySelector("[data-convos]");
  const thread = root.querySelector("[data-thread]");

  function render() {
    const convo = conversations.find((item) => item.id === active);
    convosEl.innerHTML = conversations.map((item) => `
      <button class="gg-list-btn ${item.id === active ? "active" : ""}" data-id="${item.id}">
        <span class="gg-avatar" style="background:${item.color}">${esc(item.name[0])}</span>
        <span><strong>${esc(item.name)}</strong><br><span class="gg-muted">${esc(item.messages[item.messages.length - 1].text)}</span></span>
      </button>`).join("");
    root.querySelector("[data-name]").textContent = convo.name;
    thread.innerHTML = convo.messages.map((message) => `<div class="gg-bubble ${message.me ? "me" : "them"}">${esc(message.text)}</div>`).join("");
    thread.scrollTop = thread.scrollHeight;
  }

  convosEl.addEventListener("click", (event) => {
    const item = event.target.closest("[data-id]");
    if (!item) return;
    active = item.dataset.id;
    render();
  });
  root.querySelector("[data-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = event.currentTarget.elements.text;
    const text = input.value.trim();
    if (!text) return;
    const convo = conversations.find((item) => item.id === active);
    convo.messages.push({ me: true, text });
    input.value = "";
    render();
  });
  render();
}

export function mountCalendar(root) {
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), 1);
  let selected = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const events = [
    { date: dateKey(today), title: "Golden Gate walk" },
    { date: dateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3)), title: "Design review" },
  ];
  setup(root, `
    <div class="gg-suite">
      <main class="gg-main">
        <div class="gg-toolbar">
          <button class="gg-btn" data-prev>‹</button><button class="gg-btn" data-next>›</button>
          <h2 class="gg-title" style="margin:0;flex:1" data-title></h2>
          <form class="gg-row" data-form><input class="gg-input" name="title" placeholder="New event" required /><button class="gg-btn primary">Add</button></form>
        </div>
        <div class="gg-content"><div class="gg-calendar-grid" data-grid></div></div>
      </main>
    </div>`);
  const grid = root.querySelector("[data-grid]");

  function dateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  function render() {
    root.querySelector("[data-title]").textContent = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const start = new Date(cursor);
    start.setDate(1 - start.getDay());
    const cells = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<div class="gg-weekday">${d}</div>`);
    for (let i = 0; i < 42; i += 1) {
      const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const key = dateKey(day);
      const dayEvents = events.filter((event) => event.date === key);
      cells.push(`<button class="gg-day ${day.getMonth() !== cursor.getMonth() ? "out" : ""} ${dateKey(selected) === key ? "selected" : ""}" data-date="${key}">
        <strong>${day.getDate()}</strong>${dayEvents.map((event) => `<div class="gg-event">${esc(event.title)}</div>`).join("")}
      </button>`);
    }
    grid.innerHTML = cells.join("");
  }
  root.querySelector("[data-prev]").addEventListener("click", () => { cursor.setMonth(cursor.getMonth() - 1); cursor = new Date(cursor); render(); });
  root.querySelector("[data-next]").addEventListener("click", () => { cursor.setMonth(cursor.getMonth() + 1); cursor = new Date(cursor); render(); });
  grid.addEventListener("click", (event) => {
    const cell = event.target.closest("[data-date]");
    if (!cell) return;
    const parts = cell.dataset.date.split("-").map(Number);
    selected = new Date(parts[0], parts[1] - 1, parts[2]);
    cursor = new Date(selected.getFullYear(), selected.getMonth(), 1);
    render();
  });
  root.querySelector("[data-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = event.currentTarget.elements.title;
    events.push({ date: dateKey(selected), title: input.value.trim() });
    input.value = "";
    render();
  });
  render();
}

export function mountPhotos(root) {
  const gradients = [
    ["#ff9f0a", "#ff375f", "#5856d6"], ["#64d2ff", "#0a84ff", "#1d1d1f"], ["#30d158", "#64d2ff", "#5e5ce6"],
    ["#ffd60a", "#ff9f0a", "#bf5af2"], ["#ff375f", "#af52de", "#0a84ff"], ["#8e8e93", "#64d2ff", "#f5f5f7"],
    ["#0a84ff", "#30d158", "#ffd60a"], ["#bf5af2", "#ff375f", "#ff9f0a"], ["#1d1d1f", "#5e5ce6", "#64d2ff"],
  ];
  const photos = gradients.map((colors, index) => ({ id: index + 1, title: `Gate Frame ${index + 1}`, colors, fav: false }));
  let active = null;
  setup(root, `
    <div class="gg-suite" style="position:relative">
      <main class="gg-main"><div class="gg-toolbar"><h2 class="gg-title" style="margin:0;flex:1">Photos</h2><span class="gg-chip" data-favs></span></div><div class="gg-content"><div class="gg-grid" data-grid></div></div></main>
      <div class="gg-modal hidden" data-lightbox><div class="gg-stack" style="align-items:center"><div class="gg-lightbox-img" data-big></div><div class="gg-row"><button class="gg-btn" data-close>Close</button><button class="gg-btn primary" data-fav-big>Favorite</button></div></div></div>
    </div>`);
  const grid = root.querySelector("[data-grid]");
  const lightbox = root.querySelector("[data-lightbox]");
  function gradient(photo) {
    return `linear-gradient(135deg,${photo.colors[0]},${photo.colors[1]} 52%,${photo.colors[2]})`;
  }
  function render() {
    root.querySelector("[data-favs]").textContent = `${photos.filter((p) => p.fav).length} Favorites`;
    grid.innerHTML = photos.map((photo) => `
      <div class="gg-photo-tile" data-open="${photo.id}" style="background:${gradient(photo)}">
        <button data-fav="${photo.id}">${photo.fav ? "♥" : "♡"}</button>
        <span style="position:absolute;left:10px;bottom:10px;font-weight:700;text-shadow:0 1px 8px #000">${esc(photo.title)}</span>
      </div>`).join("");
    if (active) {
      const photo = photos.find((p) => p.id === active);
      root.querySelector("[data-big]").style.background = gradient(photo);
      root.querySelector("[data-fav-big]").textContent = photo.fav ? "Unfavorite" : "Favorite";
    }
  }
  grid.addEventListener("click", (event) => {
    const fav = event.target.closest("[data-fav]");
    if (fav) {
      const photo = photos.find((p) => p.id === Number(fav.dataset.fav));
      photo.fav = !photo.fav;
      render();
      return;
    }
    const tile = event.target.closest("[data-open]");
    if (!tile) return;
    active = Number(tile.dataset.open);
    lightbox.classList.remove("hidden");
    render();
  });
  root.querySelector("[data-close]").addEventListener("click", () => lightbox.classList.add("hidden"));
  root.querySelector("[data-fav-big]").addEventListener("click", () => {
    const photo = photos.find((p) => p.id === active);
    if (photo) photo.fav = !photo.fav;
    render();
  });
  render();
}

export function mountMaps(root) {
  const pins = [
    { name: "Golden Gate Bridge", x: 130, y: 80, color: "#ff453a" },
    { name: "Presidio", x: 20, y: 180, color: "#30d158" },
    { name: "Ferry Building", x: 360, y: 330, color: "#ffd60a" },
    { name: "Twin Peaks", x: 190, y: 440, color: "#bf5af2" },
  ];
  const camera = { x: 0, y: 0, zoom: 1 };
  let dragging = null;
  setup(root, `
    <div class="gg-suite">
      <aside class="gg-sidebar gg-map-side">
        <h2 class="gg-title">Maps</h2>
        <input class="gg-input" data-search style="width:100%;margin-bottom:10px" placeholder="Search pins" />
        <div data-pins></div>
        <p class="gg-muted">Drag to pan. Wheel or pinch to zoom.</p>
      </aside>
      <main class="gg-main"><div class="gg-canvas-wrap"><canvas class="gg-canvas" data-map></canvas></div></main>
    </div>`);
  const canvas = root.querySelector("[data-map]");
  const pinsEl = root.querySelector("[data-pins]");

  function worldToScreen(p, w, h) {
    return { x: (p.x + camera.x) * camera.zoom + w / 2, y: (p.y + camera.y) * camera.zoom + h / 2 };
  }
  function draw() {
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#103a52";
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2 + camera.x * camera.zoom, h / 2 + camera.y * camera.zoom);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.fillStyle = "#2f6f58";
    ctx.beginPath();
    ctx.moveTo(-500, -260); ctx.bezierCurveTo(-210, -320, -180, 80, 20, 20); ctx.bezierCurveTo(250, -50, 390, 120, 520, 40); ctx.lineTo(520, 520); ctx.lineTo(-500, 520); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#365f47";
    ctx.beginPath(); ctx.ellipse(40, 220, 270, 135, -.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 7;
    [[-260, 190, 430, 340], [-170, 300, 200, -70], [70, 430, 390, 120]].forEach((road) => {
      ctx.beginPath(); ctx.moveTo(road[0], road[1]); ctx.lineTo(road[2], road[3]); ctx.stroke();
    });
    ctx.strokeStyle = "#ff6b35"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(42, 90); ctx.bezierCurveTo(70, 40, 165, 35, 230, 82); ctx.stroke();
    ctx.fillStyle = "#ff6b35"; ctx.fillRect(72, 58, 12, 55); ctx.fillRect(194, 57, 12, 55);
    pins.forEach((pin) => {
      ctx.fillStyle = pin.color;
      ctx.beginPath(); ctx.arc(pin.x, pin.y, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "white"; ctx.font = "12px -apple-system"; ctx.fillText(pin.name, pin.x + 14, pin.y + 4);
    });
    ctx.restore();
  }
  function jump(pin) {
    camera.x = -pin.x;
    camera.y = -pin.y;
    camera.zoom = Math.max(camera.zoom, 1.45);
    draw();
  }
  pinsEl.innerHTML = pins.map((pin, index) => `<button class="gg-list-btn" data-pin="${index}"><span class="gg-avatar" style="background:${pin.color}">⌖</span><span><strong>${esc(pin.name)}</strong><br><span class="gg-muted">San Francisco</span></span></button>`).join("");
  pinsEl.addEventListener("click", (event) => {
    const item = event.target.closest("[data-pin]");
    if (item) jump(pins[Number(item.dataset.pin)]);
  });
  root.querySelector("[data-search]").addEventListener("input", (event) => {
    const q = event.target.value.trim().toLowerCase();
    const pin = pins.find((item) => item.name.toLowerCase().includes(q));
    if (q && pin) jump(pin);
  });
  canvas.addEventListener("pointerdown", (event) => {
    dragging = { x: event.clientX, y: event.clientY, cx: camera.x, cy: camera.y };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    camera.x = dragging.cx + (event.clientX - dragging.x) / camera.zoom;
    camera.y = dragging.cy + (event.clientY - dragging.y) / camera.zoom;
    draw();
  });
  canvas.addEventListener("pointerup", () => { dragging = null; });
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    camera.zoom = Math.max(.55, Math.min(3, camera.zoom * (event.deltaY > 0 ? .9 : 1.1)));
    draw();
  }, { passive: false });
  const onResize = () => {
    if (!root.isConnected) {
      window.removeEventListener("resize", onResize);
      return;
    }
    draw();
  };
  window.addEventListener("resize", onResize);
  draw();
}

export function mountWeather(root) {
  const days = ["Today", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
  const forecast = days.map((day, index) => ({ day, icon: index % 3 === 0 ? "Fog" : index % 3 === 1 ? "Sun" : "Wind", hi: 64 + index % 4, lo: 51 + index % 5 }));
  setup(root, `
    <div class="gg-suite">
      <main class="gg-main">
        <div class="gg-toolbar"><h2 class="gg-title" style="margin:0;flex:1">Weather</h2><button class="gg-btn" data-unit>Show C</button></div>
        <div class="gg-content">
          <section class="gg-weather-hero">
            <div class="gg-card" style="background:radial-gradient(circle at 80% 10%,rgba(255,214,10,.28),transparent 28%),linear-gradient(135deg,rgba(100,210,255,.2),rgba(255,159,10,.14))">
              <div class="gg-muted">San Francisco · Golden Gate</div><div class="gg-temp" data-temp>58°</div><h2 style="margin:0">Fog lifting over the bridge</h2><p>West wind 12 mph · Humidity 78% · Visibility 6 mi</p>
            </div>
            <div class="gg-card"><h3>Conditions</h3><p>Marine layer before noon, bright bay light by afternoon, and a copper sunset at the towers.</p><div class="gg-row"><span class="gg-chip">UV 4</span><span class="gg-chip">Air 32 AQI</span><span class="gg-chip">Tide rising</span></div></div>
          </section>
          <div class="gg-forecast" data-forecast></div>
        </div>
      </main>
    </div>`);
  let celsius = false;
  function convert(f) {
    return celsius ? Math.round((f - 32) * 5 / 9) : f;
  }
  function render() {
    root.querySelector("[data-unit]").textContent = celsius ? "Show F" : "Show C";
    root.querySelector("[data-temp]").textContent = `${convert(58)}°`;
    root.querySelector("[data-forecast]").innerHTML = forecast.map((day) => `<div class="gg-card"><strong>${day.day}</strong><div style="font-size:30px;margin:8px 0">${day.icon === "Fog" ? "≋" : day.icon === "Sun" ? "☼" : "↝"}</div><div>${convert(day.hi)}° / ${convert(day.lo)}°</div><div class="gg-muted">${day.icon}</div></div>`).join("");
  }
  root.querySelector("[data-unit]").addEventListener("click", () => { celsius = !celsius; render(); });
  render();
}

export function mountReminders(root) {
  const fallback = {
    Today: [{ id: 1, text: "Book ferry tickets", done: false }, { id: 2, text: "Charge camera batteries", done: true }],
    Work: [{ id: 3, text: "Review window shadows", done: false }],
  };
  const lists = loadJSON(STORE_KEYS.reminders, fallback);
  let active = Object.keys(lists)[0] || "Today";
  if (!lists[active]) lists[active] = [];
  setup(root, `
    <div class="gg-suite">
      <aside class="gg-sidebar"><h2 class="gg-title">Reminders</h2><div data-lists></div><form class="gg-row" data-list-form><input class="gg-input" name="list" placeholder="New list" style="min-width:0;width:100%"><button class="gg-btn">+</button></form></aside>
      <main class="gg-main"><div class="gg-toolbar"><h2 class="gg-title" data-title style="margin:0;flex:1"></h2><form class="gg-row" data-form><input class="gg-input" name="text" placeholder="New reminder" required><button class="gg-btn primary">Add</button></form></div><div class="gg-content gg-stack" data-items></div></main>
    </div>`);
  const listsEl = root.querySelector("[data-lists]");
  const itemsEl = root.querySelector("[data-items]");
  function persist() { saveJSON(STORE_KEYS.reminders, lists); }
  function render() {
    listsEl.innerHTML = Object.keys(lists).map((name) => `<button class="gg-list-btn ${name === active ? "active" : ""}" data-list="${esc(name)}"><span class="gg-avatar">${lists[name].filter((i) => !i.done).length}</span><span>${esc(name)}<br><span class="gg-muted">${lists[name].length} reminders</span></span></button>`).join("");
    root.querySelector("[data-title]").textContent = active;
    itemsEl.innerHTML = lists[active].map((item) => `<div class="gg-reminder-item ${item.done ? "done" : ""}" data-id="${item.id}"><input type="checkbox" ${item.done ? "checked" : ""}><span style="flex:1">${esc(item.text)}</span><button class="gg-btn danger" data-del>Delete</button></div>`).join("") || `<div class="gg-empty">No reminders</div>`;
  }
  listsEl.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-list]");
    if (!btn) return;
    active = btn.dataset.list;
    render();
  });
  root.querySelector("[data-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = event.currentTarget.elements.text;
    lists[active].push({ id: Date.now(), text: input.value.trim(), done: false });
    input.value = "";
    persist();
    render();
  });
  root.querySelector("[data-list-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = event.currentTarget.elements.list;
    const name = input.value.trim();
    if (!name || lists[name]) return;
    lists[name] = [];
    active = name;
    input.value = "";
    persist();
    render();
  });
  itemsEl.addEventListener("click", (event) => {
    const row = event.target.closest("[data-id]");
    if (!row) return;
    const id = Number(row.dataset.id);
    if (event.target.matches("input")) {
      const item = lists[active].find((entry) => entry.id === id);
      item.done = event.target.checked;
    }
    if (event.target.closest("[data-del]")) lists[active] = lists[active].filter((entry) => entry.id !== id);
    persist();
    render();
  });
  render();
}

export function mountAppStore(root) {
  const apps = [
    ["GateCAD", "Precision drafting for the web desktop", "CAD"], ["FogCam", "Live bridge moods and timelapses", "CAM"], ["Bay Notes", "Markdown notes with iCloud vibes", "TXT"],
    ["Transit", "Ferry, rail, and cable car boards", "BUS"], ["Studio", "Gradient wallpaper composer", "ART"], ["Tides", "Bay tide dashboard", "SEA"],
  ];
  let installed = loadJSON(STORE_KEYS.installed, {});
  setup(root, `<div class="gg-suite"><main class="gg-main"><div class="gg-toolbar"><h2 class="gg-title" style="margin:0;flex:1">App Store</h2><span class="gg-chip" data-count></span></div><div class="gg-content"><div class="gg-grid" data-grid></div></div></main></div>`);
  const grid = root.querySelector("[data-grid]");
  function render() {
    root.querySelector("[data-count]").textContent = `${Object.values(installed).filter(Boolean).length} Installed`;
    grid.innerHTML = apps.map(([name, desc, label], index) => `<div class="gg-card gg-stack"><div class="gg-row"><div class="gg-store-icon">${label}</div><div><strong>${name}</strong><div class="gg-muted">${desc}</div></div></div><button class="gg-btn ${installed[name] ? "" : "primary"}" data-app="${index}">${installed[name] ? "Installed" : "Get"}</button></div>`).join("");
  }
  grid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-app]");
    if (!btn) return;
    const name = apps[Number(btn.dataset.app)][0];
    installed[name] = !installed[name];
    saveJSON(STORE_KEYS.installed, installed);
    render();
  });
  render();
}

export { mountPreview } from "./preview.js";

export function mountTextEdit(root) {
  const saved = loadJSON(STORE_KEYS.textedit, { title: "Untitled", body: "Golden Gate notes\n\nThe glass should feel calm, legible, and alive." });
  setup(root, `
    <div class="gg-suite">
      <main class="gg-main">
        <div class="gg-toolbar">
          <input class="gg-input" data-title value="${esc(saved.title)}" style="width:180px">
          <button class="gg-btn" data-wrap="**">Bold</button><button class="gg-btn" data-wrap="_">Italic</button><button class="gg-btn" data-date>Date</button>
          <button class="gg-btn primary" data-save>Save</button><button class="gg-btn" data-load>Load</button><span class="gg-chip" data-count></span>
        </div>
        <textarea class="gg-editor" data-body spellcheck="true">${esc(saved.body)}</textarea>
      </main>
    </div>`);
  const body = root.querySelector("[data-body]");
  const title = root.querySelector("[data-title]");
  function count() {
    const words = body.value.trim() ? body.value.trim().split(/\s+/).length : 0;
    root.querySelector("[data-count]").textContent = `${words} words · ${body.value.length} chars`;
  }
  function wrap(mark) {
    const start = body.selectionStart;
    const end = body.selectionEnd;
    const selected = body.value.slice(start, end) || "text";
    body.setRangeText(`${mark}${selected}${mark}`, start, end, "select");
    body.focus();
    count();
  }
  root.addEventListener("click", (event) => {
    const wrapBtn = event.target.closest("[data-wrap]");
    if (wrapBtn) wrap(wrapBtn.dataset.wrap);
    if (event.target.closest("[data-date]")) {
      body.setRangeText(new Date().toLocaleString(), body.selectionStart, body.selectionEnd, "end");
      count();
    }
    if (event.target.closest("[data-save]")) saveJSON(STORE_KEYS.textedit, { title: title.value, body: body.value });
    if (event.target.closest("[data-load]")) {
      const doc = loadJSON(STORE_KEYS.textedit, saved);
      title.value = doc.title;
      body.value = doc.body;
      count();
    }
  });
  body.addEventListener("input", count);
  count();
}

export function mountActivity(root) {
  const tabs = ["CPU", "Memory", "Energy", "Disk", "Network"];
  let tab = "Energy";
  const energy = Array.from({ length: 80 }, (_, i) => (i < 40 ? 4 : 8 + Math.sin(i / 3) * 18 + Math.random() * 12));
  const battery = Array.from({ length: 80 }, (_, i) => Math.max(72, 96 - i * 0.15 + Math.sin(i / 8) * 1.2));
  setup(root, `
    <div class="gg-suite">
      <main class="gg-main">
        <div class="gg-toolbar" style="gap:8px">
          <div>
            <div class="gg-title">Activity Monitor</div>
            <div class="gg-muted">My Processes</div>
          </div>
          <button class="gg-btn" type="button" title="Quit Process">✕</button>
          <button class="gg-btn" type="button" title="Info">ⓘ</button>
          <span style="flex:1"></span>
          <div data-tabs style="display:inline-flex;padding:2px;border-radius:7px;background:rgba(0,0,0,.06)"></div>
          <input class="gg-input" data-filter type="search" placeholder="Search" style="width:150px" />
        </div>
        <div class="gg-content" style="padding:0;display:flex;flex-direction:column;background:#fff">
          <div data-head style="display:grid;gap:0;padding:5px 12px;background:#f5f5f7;border-bottom:1px solid rgba(0,0,0,.1);font-size:11px;font-weight:600;color:#6e6e73;align-items:center"></div>
          <div data-procs style="flex:1;overflow:auto;font-size:12.5px"></div>
          <div data-foot style="border-top:1px solid rgba(0,0,0,.1);background:#f2f2f7;padding:10px 12px"></div>
        </div>
      </main>
    </div>`);
  const procs = [
    { name: "WindowServer", energy: 2342.5, power: 524.77, nap: "No", sleep: "No", cpu: 42.1, mem: 312 },
    { name: "kernel_task", energy: 186.4, power: 41.2, nap: "No", sleep: "No", cpu: 18.4, mem: 98 },
    { name: "Activity Monitor", energy: 42.6, power: 0.13, nap: "No", sleep: "No", cpu: 6.2, mem: 64 },
    { name: "Finder", energy: 18.2, power: 2.4, nap: "Yes", sleep: "No", cpu: 1.1, mem: 120 },
    { name: "Safari", energy: 12.8, power: 19.9, nap: "No", sleep: "No", cpu: 3.4, mem: 410 },
    { name: "Music", energy: 5.4, power: 8.1, nap: "Yes", sleep: "No", cpu: 0.8, mem: 180 },
    { name: "GateCAD", energy: 3.1, power: 1.2, nap: "No", sleep: "No", cpu: 2.2, mem: 540 },
    { name: "Spotlight", energy: 1.4, power: 0.4, nap: "Yes", sleep: "No", cpu: 0.3, mem: 44 },
  ];
  function drawLine(canvas, values, stroke = "#64d2ff", fill = "rgba(100,210,255,.22)") {
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    const max = Math.max(...values, 1);
    ctx.fillStyle = fill;
    ctx.beginPath();
    values.forEach((value, index) => {
      const x = (index / (values.length - 1)) * w;
      const y = h - (value / max) * (h - 4) - 2;
      if (index) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.beginPath();
    values.forEach((value, index) => {
      const x = (index / (values.length - 1)) * w;
      const y = h - (value / max) * (h - 4) - 2;
      if (index) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
    ctx.stroke();
  }
  function cols() {
    if (tab === "Energy") return { grid: "1.5fr 110px 100px 80px 120px", labels: ["Process Name", "Energy Impact ▾", "12 hr Power", "App Nap", "Preventing Sleep"] };
    if (tab === "Memory") return { grid: "1.5fr 90px 90px 90px 80px", labels: ["Process Name", "Memory", "Threads", "Ports", "PID"] };
    if (tab === "Disk") return { grid: "1.5fr 90px 90px 90px 90px", labels: ["Process Name", "Bytes Written", "Bytes Read", "Writes", "Reads"] };
    if (tab === "Network") return { grid: "1.5fr 90px 90px 90px 90px", labels: ["Process Name", "Sent", "Received", "Packets Out", "Packets In"] };
    return { grid: "1.5fr 70px 80px 70px 70px 60px 70px", labels: ["Process Name", "% CPU ▾", "CPU Time", "Threads", "Kind", "PID", "User"] };
  }
  function renderTabs() {
    root.querySelector("[data-tabs]").innerHTML = tabs.map((t) =>
      `<button class="gg-btn ${t === tab ? "primary" : ""}" data-tab="${t}" type="button" style="height:22px;border-radius:5px">${t}</button>`
    ).join("");
  }
  function renderHead() {
    const c = cols();
    root.querySelector("[data-head]").style.gridTemplateColumns = c.grid;
    root.querySelector("[data-head]").innerHTML = c.labels.map((l) => `<span>${l}</span>`).join("");
  }
  function renderFoot() {
    const foot = root.querySelector("[data-foot]");
    if (tab === "Energy") {
      foot.innerHTML = `
        <div style="display:grid;grid-template-columns:1.2fr .9fr 1.2fr;gap:12px;background:#fff;border:1px solid rgba(0,0,0,.1);border-radius:8px;padding:10px 12px">
          <div>
            <div style="font-size:10px;font-weight:700;letter-spacing:.04em;color:#6e6e73;border-bottom:1px solid rgba(0,0,0,.1);padding-bottom:4px;margin-bottom:6px">ENERGY IMPACT</div>
            <canvas data-energy style="width:100%;height:56px;display:block"></canvas>
          </div>
          <div style="font-size:12px;display:flex;flex-direction:column;justify-content:center;gap:0">
            <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(0,0,0,.08)"><span>Remaining charge:</span><strong>88%</strong></div>
            <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(0,0,0,.08)"><span>Time remaining:</span><strong>7:35</strong></div>
            <div style="display:flex;justify-content:space-between;padding:7px 0"><span>Time on battery:</span><strong>20:38</strong></div>
          </div>
          <div>
            <div style="font-size:10px;font-weight:700;letter-spacing:.04em;color:#6e6e73;border-bottom:1px solid rgba(0,0,0,.1);padding-bottom:4px;margin-bottom:6px">BATTERY (Last 12 hours)</div>
            <canvas data-batt style="width:100%;height:56px;display:block"></canvas>
          </div>
        </div>`;
      drawLine(foot.querySelector("[data-energy]"), energy);
      drawLine(foot.querySelector("[data-batt]"), battery, "#64d2ff", "rgba(100,210,255,.08)");
      return;
    }
    foot.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:10px">
        <div style="font-size:11px;line-height:1.55">
          <div><span style="color:#ff453a">System</span> <strong data-sys>12%</strong></div>
          <div><span style="color:#007aff">User</span> <strong data-user>28%</strong></div>
          <div>Idle <strong data-idle>60%</strong></div>
        </div>
        <div>
          <div class="gg-muted" style="margin-bottom:4px;font-weight:650">CPU LOAD</div>
          <canvas data-cpu style="width:100%;height:52px;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:6px"></canvas>
        </div>
        <div style="font-size:11px;text-align:right;line-height:1.55">
          <div><strong>2,113</strong> Threads</div>
          <div><strong>${procs.length}</strong> Processes</div>
        </div>
      </div>`;
    drawLine(foot.querySelector("[data-cpu]"), energy.map((v) => Math.min(100, v * 2)), "#007aff", "rgba(0,122,255,.2)");
  }
  function renderProcs() {
    const filter = (root.querySelector("[data-filter]")?.value || "").toLowerCase();
    const c = cols();
    root.querySelector("[data-procs]").innerHTML = procs
      .filter((p) => !filter || p.name.toLowerCase().includes(filter))
      .map((p, index) => {
        let cells = "";
        if (tab === "Energy") cells = `<span>${esc(p.name)}</span><span style="text-align:right">${p.energy.toFixed(1)}</span><span style="text-align:right">${p.power.toFixed(2)}</span><span>${p.nap}</span><span>${p.sleep}</span>`;
        else if (tab === "Memory") cells = `<span>${esc(p.name)}</span><span style="text-align:right">${p.mem} MB</span><span style="text-align:right">${8 + index * 3}</span><span style="text-align:right">${40 + index * 7}</span><span style="text-align:right">${300 + index * 17}</span>`;
        else if (tab === "Disk") cells = `<span>${esc(p.name)}</span><span style="text-align:right">${(p.mem * 12).toFixed(0)} KB</span><span style="text-align:right">${(p.mem * 4).toFixed(0)} KB</span><span style="text-align:right">${10 + index}</span><span style="text-align:right">${20 + index * 2}</span>`;
        else if (tab === "Network") cells = `<span>${esc(p.name)}</span><span style="text-align:right">${(p.power * 8).toFixed(0)} KB</span><span style="text-align:right">${(p.power * 14).toFixed(0)} KB</span><span style="text-align:right">${30 + index * 5}</span><span style="text-align:right">${50 + index * 8}</span>`;
        else cells = `<span>${esc(p.name)}</span><span style="text-align:right">${p.cpu.toFixed(1)}</span><span style="text-align:right">${(p.cpu * 3).toFixed(1)}</span><span style="text-align:right">${4 + index * 2}</span><span>App</span><span style="text-align:right">${300 + index * 17}</span><span>golden</span>`;
        return `<div style="display:grid;grid-template-columns:${c.grid};gap:0;padding:6px 12px;border-bottom:1px solid rgba(0,0,0,.05);${index % 2 ? "background:#fafafa" : ""}">${cells}</div>`;
      }).join("");
  }
  function render() {
    renderTabs();
    renderHead();
    renderProcs();
    renderFoot();
  }
  root.addEventListener("click", (event) => {
    const t = event.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; render(); }
  });
  root.querySelector("[data-filter]").addEventListener("input", renderProcs);
  const tick = () => {
    if (!root.isConnected) return;
    energy.push(Math.max(2, Math.min(60, energy[energy.length - 1] + (Math.random() - 0.45) * 10)));
    energy.shift();
    battery.push(Math.max(70, battery[battery.length - 1] - Math.random() * 0.05));
    battery.shift();
    if (tab === "Energy") {
      const e = root.querySelector("[data-energy]");
      const b = root.querySelector("[data-batt]");
      if (e) drawLine(e, energy);
      if (b) drawLine(b, battery, "#64d2ff", "rgba(100,210,255,.08)");
    }
    setTimeout(tick, 1100);
  };
  render();
  tick();
}

export function mountClock(root) {
  const cities = [
    { name: "Anchorage", tz: "America/Anchorage", x: 8, y: 26 },
    { name: "Cupertino", tz: "America/Los_Angeles", x: 16, y: 44 },
    { name: "New York", tz: "America/New_York", x: 30, y: 38 },
    { name: "São Paulo", tz: "America/Sao_Paulo", x: 36, y: 70 },
    { name: "Paris", tz: "Europe/Paris", x: 50, y: 32 },
    { name: "Cape Town", tz: "Africa/Johannesburg", x: 54, y: 74 },
  ];
  let tab = "World Clock";
  let timer = 300;
  let running = false;
  let interval = null;
  setup(root, `
    <div class="gg-suite gg-suite-dark">
      <main class="gg-main">
        <div class="gg-toolbar" style="border-bottom:0;background:#1c1c1e">
          <span style="flex:1"></span>
          <div data-tabs style="display:inline-flex;padding:2px;border-radius:8px;background:rgba(255,255,255,.1)"></div>
          <span style="flex:1;display:flex;justify-content:flex-end">
            <button class="gg-btn" type="button" title="Add" style="width:28px;height:28px;border-radius:50%;font-size:18px;line-height:1">+</button>
          </span>
        </div>
        <div class="gg-content" data-body style="padding:0;background:#000"></div>
      </main>
    </div>`);
  function cityTime(tz) {
    return new Date().toLocaleTimeString([], { timeZone: tz, hour: "numeric", minute: "2-digit" });
  }
  function relative(tz) {
    const here = new Date();
    const remote = new Date(here.toLocaleString("en-US", { timeZone: tz }));
    const local = new Date(here.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
    const diff = Math.round((remote - local) / 3600000);
    if (diff === 0) return "Today, +0 HRS";
    if (diff > 0) return diff >= 12 ? `Tomorrow, +${diff} HRS` : `Today, +${diff} HRS`;
    return `Today, ${diff} HRS`;
  }
  function sunriseLabel(tz) {
    const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hour12: false, hourCycle: "h23" }).formatToParts(new Date()).find((p) => p.type === "hour")?.value || 12);
    return hour < 6 || hour >= 19 ? "Sunset: 7:42 PM" : "Sunrise: 6:39 AM";
  }
  function drawAnalog(canvas, tz) {
    const size = 88;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = size;
    const h = size;
    const r = Math.min(w, h) / 2 - 4;
    const cx = w / 2;
    const cy = h / 2;
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "numeric", second: "numeric", hour12: false, hourCycle: "h23" }).formatToParts(new Date());
    const get = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
    const hour = get("hour");
    const minute = get("minute");
    const second = get("second");
    const isNight = hour < 6 || hour >= 19;
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = isNight ? "#0b0b0d" : "#f2f2f7";
    ctx.fill();
    ctx.strokeStyle = isNight ? "rgba(255,255,255,.18)" : "rgba(0,0,0,.1)";
    ctx.lineWidth = 1;
    ctx.stroke();
    const ink = isNight ? "#f5f5f7" : "#1c1c1e";
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const label = i === 0 ? "12" : String(i);
      ctx.fillStyle = ink;
      ctx.font = `${Math.max(9, r * 0.16)}px -apple-system, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cx + Math.sin(a) * (r - 14), cy - Math.cos(a) * (r - 14));
    }
    const hands = [
      [((hour % 12) + minute / 60) / 12 * Math.PI * 2, r * 0.45, 2.4, ink],
      [(minute + second / 60) / 60 * Math.PI * 2, r * 0.68, 1.8, ink],
      [second / 60 * Math.PI * 2, r * 0.76, 1.1, "#ff9f0a"],
    ];
    hands.forEach(([a, len, width, color]) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len);
      ctx.stroke();
    });
    ctx.fillStyle = "#ff9f0a";
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  function renderTabs() {
    root.querySelector("[data-tabs]").innerHTML = ["World Clock", "Alarms", "Stopwatch", "Timers"].map((t) =>
      `<button class="gg-btn ${t === tab ? "primary" : ""}" data-tab="${t}" type="button" style="height:24px;border-radius:6px;${t === tab ? "background:rgba(255,255,255,.18)" : "background:transparent"}">${t}</button>`
    ).join("");
  }
  function renderBody() {
    const body = root.querySelector("[data-body]");
    if (tab === "World Clock") {
      body.innerHTML = `
        <div class="gg-clk-map">
          <div class="gg-clk-map-bg" aria-hidden="true"></div>
          ${cities.map((c) => `
            <div class="gg-clk-pin" style="left:${c.x}%;top:${c.y}%">
              <span class="gg-clk-dot"></span>
              <span class="gg-clk-pin-label">${esc(c.name)}</span>
              <span class="gg-clk-pin-time">${esc(cityTime(c.tz))}</span>
            </div>`).join("")}
        </div>
        <div class="gg-clk-strip" data-clocks></div>`;
      const host = body.querySelector("[data-clocks]");
      cities.forEach((c) => {
        const cell = document.createElement("div");
        cell.className = "gg-clk-city";
        cell.innerHTML = `<canvas class="gg-clk-face" data-face width="88" height="88"></canvas>
          <div class="gg-clk-city-name">${esc(c.name)}</div>
          <div class="gg-clk-city-time">${esc(cityTime(c.tz))}</div>
          <div class="gg-muted gg-clk-meta">${esc(relative(c.tz))}</div>
          <div class="gg-muted gg-clk-meta">${esc(sunriseLabel(c.tz))}</div>`;
        host.appendChild(cell);
      });
      // Draw after layout so canvases have real square metrics (avoids vertical slit faces)
      requestAnimationFrame(() => {
        host.querySelectorAll("[data-face]").forEach((face, i) => {
          drawAnalog(face, cities[i].tz);
        });
      });
    } else if (tab === "Timers" || tab === "Timer") {
      const m = Math.floor(timer / 60), s = timer % 60;
      body.innerHTML = `
        <div style="height:100%;display:grid;place-items:center;padding:24px;background:#000">
          <div style="text-align:center">
            <div style="font-size:64px;font-variant-numeric:tabular-nums;font-weight:200;letter-spacing:-.03em">${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}</div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:22px">
              <button class="gg-btn" data-add type="button">+1 min</button>
              <button class="gg-btn" data-reset type="button">Reset</button>
              <button class="gg-btn primary" data-toggle type="button">${running ? "Pause" : "Start"}</button>
            </div>
          </div>
        </div>`;
    } else if (tab === "Stopwatch") {
      body.innerHTML = `<div style="height:100%;display:grid;place-items:center;background:#000"><div style="font-size:64px;font-weight:200;font-variant-numeric:tabular-nums">00:00.00</div></div>`;
    } else {
      body.innerHTML = `<div style="height:100%;display:grid;place-items:center;background:#000" class="gg-muted">No Alarms</div>`;
    }
  }
  function render() {
    renderTabs();
    renderBody();
  }
  root.addEventListener("click", (event) => {
    const t = event.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; render(); return; }
    if (event.target.closest("[data-toggle]")) {
      running = !running;
      if (running && !interval) {
        interval = window.setInterval(() => {
          if (!root.isConnected) { window.clearInterval(interval); return; }
          if (running && timer > 0) timer -= 1;
          if (timer === 0) running = false;
          if (tab === "Timers") renderBody();
        }, 1000);
      }
      renderBody();
      return;
    }
    if (event.target.closest("[data-add]")) { timer += 60; renderBody(); }
    if (event.target.closest("[data-reset]")) { timer = 300; running = false; renderBody(); }
  });
  render();
  window.setInterval(() => {
    if (!root.isConnected || tab !== "World Clock") return;
    renderBody();
  }, 1000);
}

export function mountStocks(root) {
  const stocks = [
    { sym: "AAPL", name: "Apple", price: 242.18, hist: [] }, { sym: "GGOS", name: "Golden Gate OS", price: 127.4, hist: [] },
    { sym: "NVDA", name: "NVIDIA", price: 181.7, hist: [] }, { sym: "TSLA", name: "Tesla", price: 318.55, hist: [] }, { sym: "DIS", name: "Disney", price: 98.12, hist: [] },
  ];
  stocks.forEach((s) => { s.hist = Array.from({ length: 24 }, () => s.price); });
  setup(root, `<div class="gg-suite"><main class="gg-main"><div class="gg-toolbar"><h2 class="gg-title" style="margin:0;flex:1">Stocks</h2><span class="gg-chip">Live simulated market</span></div><div class="gg-content"><div class="gg-card"><div class="gg-stock-row"><strong>Ticker</strong><strong>Price</strong><strong>Change</strong><strong>Trend</strong></div><div data-table></div></div></div></main></div>`);
  function spark(hist) {
    const min = Math.min.apply(null, hist), max = Math.max.apply(null, hist), span = max - min || 1;
    return hist.map((v, i) => `${i / (hist.length - 1) * 100},${28 - (v - min) / span * 24 + 2}`).join(" ");
  }
  function render() {
    root.querySelector("[data-table]").innerHTML = stocks.map((s) => {
      const old = s.hist[s.hist.length - 2] || s.price;
      const diff = s.price - old;
      return `<div class="gg-stock-row"><span><strong>${s.sym}</strong><br><span class="gg-muted">${s.name}</span></span><strong>$${s.price.toFixed(2)}</strong><span class="${diff >= 0 ? "gg-stock-up" : "gg-stock-down"}">${diff >= 0 ? "+" : ""}${diff.toFixed(2)}</span><svg class="gg-spark" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points="${spark(s.hist)}" fill="none" stroke="${diff >= 0 ? "#30d158" : "#ff453a"}" stroke-width="2"/></svg></div>`;
    }).join("");
  }
  const id = window.setInterval(() => {
    if (!root.isConnected) { window.clearInterval(id); return; }
    stocks.forEach((s) => {
      s.price = Math.max(1, s.price + (Math.random() - .48) * 2.2);
      s.hist.push(s.price);
      s.hist.shift();
    });
    render();
  }, 1100);
  render();
}

export function mountFreeform(root) {
  const strokes = [];
  const camera = { x: 0, y: 0, zoom: 1 };
  const state = { tool: "pen", color: "#64d2ff", size: 5, drawing: null, panning: null };
  setup(root, `
    <div class="gg-suite">
      <aside class="gg-sidebar"><h2 class="gg-title">Freeform</h2><div class="gg-stack">
        <div class="gg-row"><button class="gg-btn primary" data-tool="pen">Pen</button><button class="gg-btn" data-tool="pan">Pan</button></div>
        <div class="gg-row" data-colors>${["#64d2ff", "#ff9f0a", "#ff375f", "#30d158", "#ffffff"].map((c) => `<button class="gg-palette" data-color="${c}" style="background:${c}"></button>`).join("")}</div>
        <label class="gg-muted">Size <input type="range" min="2" max="22" value="5" data-size></label>
        <button class="gg-btn danger" data-clear>Clear Board</button><p class="gg-muted">Draw on an infinite board. Wheel zooms, Pan moves the camera.</p>
      </div></aside>
      <main class="gg-main"><div class="gg-canvas-wrap"><canvas class="gg-canvas" data-canvas></canvas></div></main>
    </div>`);
  const canvas = root.querySelector("[data-canvas]");
  function screenToWorld(event, w, h) {
    return { x: (event.offsetX - w / 2) / camera.zoom - camera.x, y: (event.offsetY - h / 2) / camera.zoom - camera.y };
  }
  function draw() {
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2 + camera.x * camera.zoom, h / 2 + camera.y * camera.zoom);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.strokeStyle = "rgba(255,255,255,.08)"; ctx.lineWidth = 1 / camera.zoom;
    for (let x = -2000; x <= 2000; x += 50) { ctx.beginPath(); ctx.moveTo(x, -2000); ctx.lineTo(x, 2000); ctx.stroke(); }
    for (let y = -2000; y <= 2000; y += 50) { ctx.beginPath(); ctx.moveTo(-2000, y); ctx.lineTo(2000, y); ctx.stroke(); }
    strokes.forEach((stroke) => {
      ctx.strokeStyle = stroke.color; ctx.lineWidth = stroke.size; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
      stroke.points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.stroke();
    });
    ctx.restore();
  }
  canvas.addEventListener("pointerdown", (event) => {
    const { w, h } = fitCanvas(canvas);
    if (state.tool === "pan") state.panning = { x: event.clientX, y: event.clientY, cx: camera.x, cy: camera.y };
    else {
      const point = screenToWorld(event, w, h);
      state.drawing = { color: state.color, size: state.size, points: [point] };
      strokes.push(state.drawing);
    }
    canvas.setPointerCapture(event.pointerId);
    draw();
  });
  canvas.addEventListener("pointermove", (event) => {
    const { w, h } = fitCanvas(canvas);
    if (state.panning) {
      camera.x = state.panning.cx + (event.clientX - state.panning.x) / camera.zoom;
      camera.y = state.panning.cy + (event.clientY - state.panning.y) / camera.zoom;
    }
    if (state.drawing) state.drawing.points.push(screenToWorld(event, w, h));
    draw();
  });
  canvas.addEventListener("pointerup", () => { state.drawing = null; state.panning = null; });
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    camera.zoom = Math.max(.25, Math.min(4, camera.zoom * (event.deltaY > 0 ? .9 : 1.1)));
    draw();
  }, { passive: false });
  root.addEventListener("click", (event) => {
    const tool = event.target.closest("[data-tool]");
    if (tool) {
      state.tool = tool.dataset.tool;
      root.querySelectorAll("[data-tool]").forEach((btn) => btn.classList.toggle("primary", btn === tool));
    }
    const color = event.target.closest("[data-color]");
    if (color) state.color = color.dataset.color;
    if (event.target.closest("[data-clear]")) { strokes.length = 0; draw(); }
  });
  root.querySelector("[data-size]").addEventListener("input", (event) => { state.size = Number(event.target.value); });
  draw();
}

export function mountPodcasts(root) {
  const shows = [
    { id: "gate", title: "Gate Talk", emoji: "🌉", episodes: [{ title: "Liquid Glass Everywhere", duration: 1260 }, { title: "The Fog Episode", duration: 980 }] },
    { id: "dev", title: "Desktop Lab", emoji: "💻", episodes: [{ title: "Building a Web Finder", duration: 1480 }, { title: "Canvas Apps on Safari", duration: 1320 }] },
    { id: "bay", title: "Bay Stories", emoji: "🎙", episodes: [{ title: "Night Ferry", duration: 1160 }, { title: "Sutro Signals", duration: 1040 }] },
  ];
  let showIndex = 0;
  let epIndex = 0;
  let progress = 0;
  let playing = false;
  setup(root, `
    <div class="gg-suite">
      <aside class="gg-sidebar"><h2 class="gg-title">Podcasts</h2><div data-shows></div></aside>
      <main class="gg-main"><div class="gg-toolbar"><h2 class="gg-title" style="margin:0;flex:1" data-show-title></h2><button class="gg-btn primary" data-play>Play</button></div><div class="gg-content gg-stack"><div data-episodes></div><div class="gg-card gg-row"><div class="gg-podcast-cover" data-cover></div><div style="flex:1"><strong data-now></strong><div class="gg-muted" data-time></div><div class="gg-progress" style="margin-top:10px"><span data-bar></span></div></div></div></div></main>
    </div>`);
  function fmt(seconds) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }
  function render() {
    const show = shows[showIndex];
    const ep = show.episodes[epIndex];
    root.querySelector("[data-shows]").innerHTML = shows.map((item, index) => `<button class="gg-list-btn ${index === showIndex ? "active" : ""}" data-show="${index}"><span class="gg-avatar">${item.emoji}</span><span><strong>${esc(item.title)}</strong><br><span class="gg-muted">${item.episodes.length} episodes</span></span></button>`).join("");
    root.querySelector("[data-show-title]").textContent = show.title;
    root.querySelector("[data-episodes]").innerHTML = show.episodes.map((item, index) => `<button class="gg-list-btn ${index === epIndex ? "active" : ""}" data-ep="${index}"><span class="gg-avatar">${index + 1}</span><span><strong>${esc(item.title)}</strong><br><span class="gg-muted">${fmt(item.duration)}</span></span></button>`).join("");
    root.querySelector("[data-cover]").textContent = show.emoji;
    root.querySelector("[data-now]").textContent = ep.title;
    root.querySelector("[data-time]").textContent = `${fmt(progress)} / ${fmt(ep.duration)}`;
    root.querySelector("[data-bar]").style.width = `${progress / ep.duration * 100}%`;
    root.querySelector("[data-play]").textContent = playing ? "Pause" : "Play";
  }
  root.addEventListener("click", (event) => {
    const show = event.target.closest("[data-show]");
    if (show) { showIndex = Number(show.dataset.show); epIndex = 0; progress = 0; }
    const ep = event.target.closest("[data-ep]");
    if (ep) { epIndex = Number(ep.dataset.ep); progress = 0; }
    if (event.target.closest("[data-play]")) playing = !playing;
    render();
  });
  const id = window.setInterval(() => {
    if (!root.isConnected) { window.clearInterval(id); return; }
    if (!playing) return;
    const ep = shows[showIndex].episodes[epIndex];
    progress = Math.min(ep.duration, progress + 1);
    if (progress >= ep.duration) playing = false;
    render();
  }, 1000);
  render();
}
