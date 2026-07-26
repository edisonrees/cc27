import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle } from "./shared.js";
import { pushUndo, undo, redo, canUndo, canRedo } from "../shell/undo.js";

const STORE_KEY = "gg-reminders-v4";
const UNDO_SCOPE = "reminders";

const LIST_COLORS = ["#0a84ff", "#ff2d55", "#5ac8fa", "#ac8e68", "#ff9f0a", "#bf5af2", "#ffd60a", "#30d158", "#5856d6"];
const LIST_ICONS = ["≡", "♥", "★", "⛺", "🥕", "🔖", "☀", "🍃", "👥", "●"];
const PRIORITIES = [
  { id: "none", label: "None", rank: 0 },
  { id: "low", label: "Low", rank: 1 },
  { id: "medium", label: "Medium", rank: 2 },
  { id: "high", label: "High", rank: 3 },
];

const STYLE = `
.gg-rem{width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:#1d1d1f;font-size:13px;line-height:1.25;background:#fff;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif}
.gg-rem *{box-sizing:border-box}
.gg-rem button,.gg-rem input,.gg-rem textarea,.gg-rem select{font:inherit;color:inherit}
.gg-rem button{border:0;cursor:pointer;background:transparent}
.gg-rem-side{
  width:248px;flex:0 0 248px;padding:10px 10px 12px;overflow:auto;display:flex;flex-direction:column;gap:0;
  background:#f5f5f7;border-right:1px solid rgba(0,0,0,.08);
}
.gg-rem-smart-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}
.gg-rem-smart{
  display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;
  padding:10px 11px 9px;border-radius:14px;min-height:72px;text-align:left;color:#fff;
  box-shadow:0 1px 2px rgba(0,0,0,.06);transition:filter 120ms ease,transform 120ms ease;
}
.gg-rem-smart:hover{filter:brightness(1.05)}
.gg-rem-smart:active{transform:scale(.98)}
.gg-rem-smart.active{box-shadow:inset 0 0 0 2px rgba(255,255,255,.55),0 1px 2px rgba(0,0,0,.08)}
.gg-rem-smart .top{display:flex;width:100%;align-items:center;justify-content:space-between}
.gg-rem-smart .ico{
  width:28px;height:28px;border-radius:50%;display:grid;place-items:center;
  background:rgba(255,255,255,.22);color:#fff;font-size:14px;line-height:1;
}
.gg-rem-smart .cnt{font-size:22px;font-weight:700;letter-spacing:-.03em;color:#fff;line-height:1;font-variant-numeric:tabular-nums}
.gg-rem-smart .lbl{font-size:13px;font-weight:650;color:#fff;opacity:.95;margin-top:8px}
.gg-rem-slabel{margin:2px 6px 6px;font-size:12px;font-weight:650;color:rgba(60,60,67,.48)}
.gg-rem-sitem{
  width:100%;display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:10px;
  font-size:13px;text-align:left;margin-bottom:1px;color:#1d1d1f;min-height:32px;font-weight:500;
}
.gg-rem-sitem:hover{background:rgba(0,0,0,.05)}
.gg-rem-sitem.active{background:#007aff;color:#fff}
.gg-rem-sitem.active .n{color:rgba(255,255,255,.85)}
.gg-rem-sitem .share{opacity:.55;font-size:11px;margin-left:2px}
.gg-rem-sitem.active .share{opacity:.9}
.gg-rem-dot{
  width:26px;height:26px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;
  color:#fff;font-size:13px;line-height:1;box-shadow:inset 0 0 0 0.5px rgba(255,255,255,.2);
}
.gg-rem-sitem .n{margin-left:auto;font-size:13px;font-variant-numeric:tabular-nums;color:rgba(60,60,67,.45);font-weight:500}
.gg-rem-side-foot{margin-top:auto;padding-top:10px;display:flex;gap:4px}
.gg-rem-side-foot .gg-btn{
  height:28px;font-size:13px;border-radius:8px;background:transparent;color:#007aff;
  text-align:left;padding:0 6px;flex:1;
}
.gg-rem-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff}
.gg-rem-bar{
  height:42px;min-height:42px;display:flex;align-items:center;gap:4px;padding:0 12px;
  border-bottom:1px solid rgba(0,0,0,.08);flex:0 0 auto;background:#fafafa;
}
.gg-rem-bar .spacer{flex:1}
.gg-rem-bar .gg-btn{
  width:28px;height:28px;min-height:28px;padding:0;border-radius:6px;font-size:14px;
  background:transparent;color:rgba(28,28,30,.62);display:grid;place-items:center;
}
.gg-rem-bar .gg-btn:hover{background:rgba(0,0,0,.06)}
.gg-rem-bar .gg-btn:disabled{opacity:.35}
.gg-rem-bar .gg-rem-search{
  width:148px;height:26px;padding:0 10px 0 26px;border-radius:7px;font-size:12px;border:0;
  background:rgba(0,0,0,.05) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%238e8e93' stroke-width='1.6'%3E%3Ccircle cx='5' cy='5' r='3.5'/%3E%3Cpath d='M8 8l2.5 2.5'/%3E%3C/svg%3E") no-repeat 8px 50%;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.05);color:#1d1d1f;
}
.gg-rem-body{flex:1;min-height:0;overflow:auto;padding:14px 28px 28px;background:#fff}
.gg-rem-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:2px}
.gg-rem-head h1{
  margin:0;font-size:40px;font-weight:700;letter-spacing:-.035em;line-height:1.05;
  color:var(--rem-accent,#007aff);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",sans-serif;
}
.gg-rem-head .cnt{
  font-size:40px;font-weight:400;letter-spacing:-.03em;line-height:1.05;
  color:var(--rem-accent,#007aff);font-variant-numeric:tabular-nums;opacity:.92;
}
.gg-rem-status{
  display:flex;align-items:center;gap:6px;margin:4px 0 14px;font-size:13px;color:rgba(60,60,67,.55);
}
.gg-rem-status .sep{opacity:.5}
.gg-rem-status .link{color:var(--rem-accent,#007aff);font-weight:500;padding:0}
.gg-rem-status .link:hover{opacity:.75}
.gg-rem-status .right{margin-left:auto}
.gg-rem-section{margin-bottom:4px}
.gg-rem-section-h{
  width:100%;display:flex;align-items:center;justify-content:space-between;
  padding:12px 0 6px;border-top:1px solid rgba(0,0,0,.1);margin-top:2px;
  font-size:17px;font-weight:700;letter-spacing:-.02em;color:#1d1d1f;text-align:left;
}
.gg-rem-section:first-child .gg-rem-section-h{border-top:0;padding-top:4px}
.gg-rem-section-h .chev{font-size:11px;color:rgba(60,60,67,.45);transition:transform 140ms ease}
.gg-rem-section.collapsed .gg-rem-section-h .chev{transform:rotate(-90deg)}
.gg-rem-section.collapsed .gg-rem-section-body{display:none}
.gg-rem-add{
  display:flex;align-items:center;gap:10px;padding:6px 0 8px;
}
.gg-rem-add .plus{
  width:20px;height:20px;border-radius:50%;flex:0 0 auto;
  border:1.5px dashed rgba(60,60,67,.28);color:transparent;
  display:grid;place-items:center;font-size:14px;line-height:1;
}
.gg-rem-add:focus-within .plus,
.gg-rem-add:hover .plus{
  border-style:solid;border-color:var(--rem-accent,#007aff);color:var(--rem-accent,#007aff);
}
.gg-rem-add input[name=title]{
  flex:1;min-width:0;height:26px;border:0;outline:none;background:transparent;
  font-size:15px;padding:0 2px;color:#1d1d1f;
}
.gg-rem-add input[name=title]::placeholder{color:rgba(60,60,67,.35)}
.gg-rem-add input[type=date],.gg-rem-add select{
  height:24px;border-radius:6px;border:1px solid rgba(0,0,0,.1);
  background:rgba(0,0,0,.03);padding:0 4px;font-size:11px;width:auto;color:#1d1d1f;
}
.gg-rem-add .gg-btn{height:24px;padding:0 10px;font-size:11px;border-radius:6px;background:var(--rem-accent,#007aff);color:#fff}
.gg-rem-row{
  display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:start;
  padding:10px 2px;border-bottom:0;cursor:pointer;border-radius:0;
}
.gg-rem-row:hover{background:transparent}
.gg-rem-row.active{background:rgba(0,122,255,.06);margin:0 -10px;padding-left:12px;padding-right:12px;border-radius:10px}
.gg-rem-row.done .gg-rem-title{text-decoration:line-through;opacity:.4}
.gg-rem-check{
  width:22px;height:22px;margin-top:1px;border-radius:50%;flex:0 0 auto;
  border:1.7px solid rgba(60,60,67,.32);background:transparent;
  position:relative;transition:transform 140ms ease,background 120ms ease,border-color 120ms ease;
}
.gg-rem-check:hover{border-color:var(--rem-accent,#007aff);background:color-mix(in srgb,var(--rem-accent,#007aff) 10%,transparent)}
.gg-rem-check:active{transform:scale(.88)}
.gg-rem-check.done{background:var(--rem-accent,#007aff);border-color:var(--rem-accent,#007aff)}
.gg-rem-check.done::after{
  content:"";position:absolute;left:7px;top:3.5px;width:5px;height:10px;
  border:solid #fff;border-width:0 1.7px 1.7px 0;transform:rotate(45deg);
}
.gg-rem-title{font-size:15px;font-weight:400;line-height:1.35;color:#1d1d1f}
.gg-rem-notes{font-size:12px;color:rgba(60,60,67,.48);margin-top:1px}
.gg-rem-meta{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px;align-items:center}
.gg-rem-pill{
  font-size:11px;padding:1px 5px;border-radius:4px;color:rgba(60,60,67,.55);
  background:rgba(0,0,0,.04);
}
.gg-rem-pill.hi{color:#ff453a}.gg-rem-pill.med{color:#ff9f0a}.gg-rem-pill.lo{color:#30d158}
.gg-rem-flag{color:rgba(60,60,67,.35);font-size:13px;padding:2px 4px;border-radius:4px}
.gg-rem-flag.on{color:#ff9f0a;background:rgba(255,159,10,.12)}
.gg-rem-tag{
  font-size:10px;padding:1px 6px;border-radius:4px;color:#007aff;
  background:color-mix(in srgb,var(--tag-c,#64d2ff) 16%,transparent);
}
.gg-rem-detail{
  margin-top:14px;padding:12px;border-radius:12px;
  background:#f5f5f7;border:1px solid rgba(0,0,0,.08);
  display:grid;gap:8px;
}
.gg-rem-detail.hidden{display:none}
.gg-rem-detail .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.gg-rem-detail label{font-size:11px;color:rgba(60,60,67,.48);display:flex;align-items:center;gap:4px}
.gg-rem-detail select,.gg-rem-detail input[type=date],.gg-rem-detail textarea, .gg-rem-detail input[type=text]{
  height:24px;border-radius:6px;border:1px solid rgba(0,0,0,.1);
  background:#fff;padding:0 6px;font-size:11px;color:#1d1d1f;
}
.gg-rem-detail textarea{height:auto;min-height:44px;padding:6px;resize:vertical}
.gg-rem-sub{display:grid;grid-template-columns:16px 1fr auto;gap:6px;align-items:center;padding:2px 0}
.gg-rem-sub.done span{text-decoration:line-through;opacity:.5}
.gg-rem-sub input[type=checkbox]{accent-color:var(--rem-accent,#007aff);width:13px;height:13px}
.gg-rem-kanban{
  display:grid;grid-auto-flow:column;grid-auto-columns:minmax(180px,1fr);
  gap:8px;align-items:start;overflow:auto;padding-bottom:8px;
}
.gg-rem-col{
  background:rgba(0,0,0,.03);border:1px solid rgba(0,0,0,.06);
  border-radius:10px;padding:8px;min-height:160px;
}
.gg-rem-col-h{display:flex;justify-content:space-between;margin-bottom:6px;font-size:11px;font-weight:650}
.gg-rem-card{
  width:100%;display:grid;gap:4px;padding:8px;border-radius:8px;margin-bottom:5px;
  background:#fff;border:1px solid rgba(0,0,0,.08);
  text-align:left;color:inherit;cursor:pointer;font-size:12px;
}
.gg-rem-card:hover{background:#fafafa}
.gg-rem-card.active{outline:1.5px solid var(--rem-accent,#007aff)}
.gg-rem-empty{padding:28px 12px;text-align:center;color:rgba(60,60,67,.45);font-size:13px}
@media(max-width:820px){
  .gg-rem{flex-direction:column}
  .gg-rem-side{width:auto;flex:0 0 auto;max-height:220px;border-right:0;border-bottom:1px solid rgba(0,0,0,.08)}
  .gg-rem-head h1,.gg-rem-head .cnt{font-size:32px}
  .gg-rem-add{flex-wrap:wrap}
  .gg-rem-bar .gg-rem-search{width:110px}
}
`;

function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseDateKey(value) {
  if (!value) return null;
  const d = new Date(`${value}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function makeItem(partial) {
  return {
    id: uid("rem"),
    listId: partial.listId,
    title: partial.title,
    notes: partial.notes || "",
    section: partial.section || "",
    due: partial.due || null,
    priority: partial.priority || "none",
    flagged: Boolean(partial.flagged),
    completed: Boolean(partial.completed),
    completedAt: partial.completedAt || null,
    assigned: Boolean(partial.assigned),
    tags: Array.isArray(partial.tags) ? partial.tags : [],
    subtasks: Array.isArray(partial.subtasks) ? partial.subtasks : [],
    recur: partial.recur || null,
    createdAt: partial.createdAt || Date.now(),
  };
}

function defaultStore() {
  const reminders = uid("list");
  const family = uid("list");
  const work = uid("list");
  const camping = uid("list");
  const groceries = uid("list");
  const bookclub = uid("list");
  const gardening = uid("list");
  const plants = uid("list");
  const familyTasks = uid("list");
  const t = todayKey();
  const tomorrow = todayKey(new Date(Date.now() + 86400000));
  const groceryItems = [
    ["Bakery", "🥐 Croissants"],
    ["Bakery", "🍞 Bread"],
    ["Dairy", "🥛 Milk"],
    ["Dairy", "🧀 Cheese"],
    ["Dairy", "🧈 Butter"],
    ["Fruits", "🍌 Bananas"],
    ["Fruits", "🍏 Apples"],
    ["Fruits", "🍇 Grapes"],
    ["Protein", "🍗 Chicken"],
    ["Protein", "🥚 Eggs"],
    ["Produce", "🥬 Lettuce"],
    ["Produce", "🥕 Carrots"],
    ["Pantry", "🫒 Olive oil"],
    ["Pantry", "🍝 Pasta"],
    ["Snacks", "🍪 Cookies"],
    ["Snacks", "🥜 Almonds"],
  ];
  const items = groceryItems.map(([section, title], i) =>
    makeItem({
      listId: groceries,
      title,
      section,
      due: i < 2 ? t : i < 6 ? tomorrow : null,
      priority: "none",
    })
  );
  items.push(
    makeItem({ listId: work, title: "Ship Reminders polish", due: t, priority: "high", flagged: true, tags: ["tag-focus"] }),
    makeItem({ listId: work, title: "Review pull requests", due: tomorrow, priority: "medium", assigned: true }),
    makeItem({ listId: family, title: "Plan Sunday dinner", due: tomorrow, priority: "low" }),
    makeItem({ listId: reminders, title: "Call dentist", due: t, priority: "medium", flagged: false }),
    makeItem({ listId: camping, title: "Pack sleeping bags", due: tomorrow }),
    makeItem({ listId: bookclub, title: "Finish chapter 4", assigned: true }),
    makeItem({ listId: gardening, title: "Water tomatoes" }),
    makeItem({ listId: plants, title: "Buy fiddle-leaf fig" }),
    makeItem({ listId: familyTasks, title: "Take out recycling", assigned: true }),
  );
  return {
    lists: [
      { id: reminders, name: "Reminders", color: "#0a84ff", icon: "≡" },
      { id: family, name: "Family", color: "#ff2d55", icon: "♥" },
      { id: work, name: "Work", color: "#5ac8fa", icon: "★" },
      { id: camping, name: "Camping Trip", color: "#ac8e68", icon: "⛺" },
      { id: groceries, name: "Groceries", color: "#ff9f0a", icon: "🥕" },
      { id: bookclub, name: "Book club", color: "#bf5af2", icon: "🔖", shared: true },
      { id: gardening, name: "Gardening", color: "#ffd60a", icon: "☀" },
      { id: plants, name: "Plants to get", color: "#30d158", icon: "🍃" },
      { id: familyTasks, name: "Family Tasks", color: "#5856d6", icon: "👥", shared: true },
    ],
    tags: [
      { id: "tag-focus", name: "Focus", color: "#bf5af2" },
      { id: "tag-errands", name: "Errands", color: "#64d2ff" },
    ],
    items,
    collapsedSections: {},
    hideCompleted: false,
  };
}

function sanitize(raw) {
  if (!raw || !Array.isArray(raw.lists) || !Array.isArray(raw.items)) return defaultStore();
  if (!raw.lists.length) return defaultStore();
  raw.tags = Array.isArray(raw.tags) ? raw.tags : [];
  raw.collapsedSections = raw.collapsedSections && typeof raw.collapsedSections === "object" ? raw.collapsedSections : {};
  raw.hideCompleted = Boolean(raw.hideCompleted);
  raw.lists = raw.lists.map((list, i) => ({
    id: list.id || uid("list"),
    name: String(list.name || "List"),
    color: list.color || LIST_COLORS[i % LIST_COLORS.length],
    icon: list.icon || LIST_ICONS[i % LIST_ICONS.length],
    shared: Boolean(list.shared),
  }));
  raw.items = raw.items.map((item) => ({
    id: item.id || uid("rem"),
    listId: item.listId,
    title: String(item.title || "Reminder"),
    notes: String(item.notes || ""),
    section: String(item.section || ""),
    due: item.due || null,
    priority: PRIORITIES.some((p) => p.id === item.priority) ? item.priority : "none",
    flagged: Boolean(item.flagged),
    completed: Boolean(item.completed),
    completedAt: item.completedAt || null,
    assigned: Boolean(item.assigned),
    tags: Array.isArray(item.tags) ? item.tags : [],
    subtasks: Array.isArray(item.subtasks)
      ? item.subtasks.map((s) => ({ id: s.id || uid("sub"), title: String(s.title || ""), done: Boolean(s.done) }))
      : [],
    recur: item.recur?.frequency ? { frequency: item.recur.frequency } : null,
    createdAt: item.createdAt || Date.now(),
  }));
  return raw;
}

function priorityLabel(id) {
  return PRIORITIES.find((p) => p.id === id)?.label || "None";
}

function priorityRank(id) {
  return PRIORITIES.find((p) => p.id === id)?.rank || 0;
}

function nextDue(due, frequency) {
  const base = parseDateKey(due) || new Date();
  const d = new Date(base);
  if (frequency === "daily") d.setDate(d.getDate() + 1);
  else d.setDate(d.getDate() + 7);
  return todayKey(d);
}

export function mountReminders(root, api) {
  ensureStyle("gg-reminders-app-css", STYLE);

  let store = sanitize(loadJSON(STORE_KEY, defaultStore()));
  let filter = { type: "list", id: store.lists.find((l) => l.name === "Groceries")?.id || store.lists[0].id };
  let selectedId = null;
  let query = "";
  let view = "list";
  let kanbanMode = "list";

  root.innerHTML = `
    <div class="gg-rem" style="--rem-accent:#ff9f0a">
      <aside class="gg-rem-side">
        <div class="gg-rem-smart-grid" data-smart></div>
        <div class="gg-rem-slabel">My Lists</div>
        <div data-lists></div>
        <div class="gg-rem-side-foot">
          <button class="gg-btn" data-new-list type="button">＋ Add List</button>
        </div>
      </aside>
      <main class="gg-rem-main">
        <div class="gg-rem-bar">
          <button class="gg-btn" data-undo type="button" title="Undo">↶</button>
          <button class="gg-btn" data-redo type="button" title="Redo">↷</button>
          <button class="gg-btn" data-view-toggle type="button" title="View">☰</button>
          <span class="spacer"></span>
          <button class="gg-btn" data-add-focus type="button" title="New Reminder">＋</button>
          <input class="gg-rem-search" type="search" data-search placeholder="Search" />
        </div>
        <div class="gg-rem-body">
          <div class="gg-rem-head">
            <h1 data-title>Groceries</h1>
            <span class="cnt" data-count></span>
          </div>
          <div class="gg-rem-status" data-status></div>
          <div data-content></div>
          <div class="gg-rem-detail hidden" data-detail></div>
        </div>
      </main>
    </div>
  `;

  const smartEl = root.querySelector("[data-smart]");
  const listsEl = root.querySelector("[data-lists]");
  const contentEl = root.querySelector("[data-content]");
  const detailEl = root.querySelector("[data-detail]");
  const statusEl = root.querySelector("[data-status]");

  function snapshot() {
    return JSON.stringify(store);
  }

  function restore(json) {
    store = sanitize(JSON.parse(json));
    persist(false);
    render();
  }

  function withUndo(action) {
    const before = snapshot();
    action();
    const after = snapshot();
    if (before === after) return;
    pushUndo(UNDO_SCOPE, {
      undo: () => restore(before),
      redo: () => restore(after),
    });
    persist(false);
    render();
  }

  function persist(doRender = true) {
    saveJSON(STORE_KEY, store);
    if (doRender) render();
    api?.emit?.("reminders:change", store);
  }

  function listById(id) {
    return store.lists.find((l) => l.id === id);
  }

  function tagById(id) {
    return store.tags.find((t) => t.id === id);
  }

  function accentForFilter() {
    if (filter.type === "list") return listById(filter.id)?.color || "#007aff";
    if (filter.type === "smart") {
      return {
        today: "#007aff",
        scheduled: "#ff6961",
        all: "#636366",
        flagged: "#ff9f0a",
        completed: "#8e8e93",
        assigned: "#30d158",
      }[filter.id] || "#007aff";
    }
    if (filter.type === "tag") return tagById(filter.id)?.color || "#bf5af2";
    return "#007aff";
  }

  function titleForFilter() {
    if (filter.type === "list") return listById(filter.id)?.name || "List";
    if (filter.type === "tag") return `#${tagById(filter.id)?.name || "Tag"}`;
    return {
      today: "Today",
      scheduled: "Scheduled",
      all: "All",
      flagged: "Flagged",
      completed: "Completed",
      assigned: "Assigned",
    }[filter.id] || "Reminders";
  }

  function matchesFilter(item) {
    if (filter.type === "list") {
      if (item.listId !== filter.id) return false;
      if (store.hideCompleted && item.completed) return false;
      return true;
    }
    if (filter.type === "tag") return item.tags.includes(filter.id) && !item.completed;
    if (filter.type === "smart") {
      if (filter.id === "today") return !item.completed && item.due === todayKey();
      if (filter.id === "scheduled") return !item.completed && Boolean(item.due);
      if (filter.id === "all") return !item.completed;
      if (filter.id === "flagged") return !item.completed && item.flagged;
      if (filter.id === "completed") return item.completed;
      if (filter.id === "assigned") return !item.completed && item.assigned;
    }
    return true;
  }

  function visibleItems() {
    const needle = query.trim().toLowerCase();
    return store.items
      .filter(matchesFilter)
      .filter((item) => {
        if (!needle) return true;
        const hay = `${item.title}\n${item.notes}\n${item.section}\n${item.subtasks.map((s) => s.title).join("\n")}`.toLowerCase();
        return hay.includes(needle);
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const sa = a.section || "";
        const sb = b.section || "";
        if (sa !== sb) return sa.localeCompare(sb);
        const pr = priorityRank(b.priority) - priorityRank(a.priority);
        if (pr) return pr;
        if (a.due && b.due) return a.due.localeCompare(b.due);
        if (a.due) return -1;
        if (b.due) return 1;
        return a.createdAt - b.createdAt;
      });
  }

  function smartCounts() {
    const t = todayKey();
    return {
      today: store.items.filter((i) => !i.completed && i.due === t).length,
      scheduled: store.items.filter((i) => !i.completed && i.due).length,
      all: store.items.filter((i) => !i.completed).length,
      flagged: store.items.filter((i) => !i.completed && i.flagged).length,
      completed: store.items.filter((i) => i.completed).length,
      assigned: store.items.filter((i) => !i.completed && i.assigned).length,
    };
  }

  function completedInView() {
    if (filter.type === "list") {
      return store.items.filter((i) => i.listId === filter.id && i.completed).length;
    }
    return 0;
  }

  function completeItem(item, done) {
    if (item.completed === done) return;
    item.completed = done;
    item.completedAt = done ? Date.now() : null;
    if (done && item.recur?.frequency) {
      store.items.push({
        ...structuredClone(item),
        id: uid("rem"),
        completed: false,
        completedAt: null,
        due: nextDue(item.due, item.recur.frequency),
        createdAt: Date.now(),
        subtasks: item.subtasks.map((s) => ({ ...s, id: uid("sub"), done: false })),
      });
      showDesktopToast(`Next ${item.recur.frequency} reminder scheduled`);
    }
  }

  function selectedItem() {
    return store.items.find((i) => i.id === selectedId) || null;
  }

  function renderSidebar() {
    const counts = smartCounts();
    const smart = [
      { id: "today", label: "Today", color: "#0a84ff", ico: "📅", count: counts.today },
      { id: "scheduled", label: "Scheduled", color: "#ff6961", ico: "🗓️", count: counts.scheduled },
      { id: "all", label: "All", color: "#636366", ico: "📥", count: counts.all },
      { id: "flagged", label: "Flagged", color: "#ff9f0a", ico: "⚑", count: counts.flagged },
      { id: "completed", label: "Completed", color: "#8e8e93", ico: "✓", count: counts.completed },
      { id: "assigned", label: "Assigned", color: "#30d158", ico: "👤", count: counts.assigned },
    ];
    smartEl.innerHTML = smart
      .map(
        (s) => `
      <button class="gg-rem-smart ${filter.type === "smart" && filter.id === s.id ? "active" : ""}" data-smart="${s.id}" type="button" style="background:${s.color}">
        <div class="top">
          <span class="ico">${s.ico}</span>
          <span class="cnt">${s.count}</span>
        </div>
        <span class="lbl">${s.label}</span>
      </button>`
      )
      .join("");

    listsEl.innerHTML = store.lists
      .map((list) => {
        const count = store.items.filter((i) => i.listId === list.id && !i.completed).length;
        const active = filter.type === "list" && filter.id === list.id;
        return `
          <button class="gg-rem-sitem ${active ? "active" : ""}" data-list="${esc(list.id)}" type="button">
            <span class="gg-rem-dot" style="background:${esc(list.color)}">${esc(list.icon || "●")}</span>
            <span>${esc(list.name)}</span>
            ${list.shared ? `<span class="share" title="Shared">👤</span>` : ""}
            <span class="n">${count}</span>
          </button>`;
      })
      .join("");
  }

  function metaHTML(item) {
    const list = listById(item.listId);
    const bits = [];
    if (item.due) bits.push(`<span class="gg-rem-pill">${esc(item.due)}</span>`);
    if (item.priority !== "none") {
      const cls = item.priority === "high" ? "hi" : item.priority === "medium" ? "med" : "lo";
      bits.push(`<span class="gg-rem-pill ${cls}">${esc(priorityLabel(item.priority))}</span>`);
    }
    if (item.recur) bits.push(`<span class="gg-rem-pill">↻ ${esc(item.recur.frequency)}</span>`);
    if (item.assigned) bits.push(`<span class="gg-rem-pill">👤 Assigned</span>`);
    if (list && filter.type !== "list") bits.push(`<span class="gg-rem-pill">${esc(list.name)}</span>`);
    if (item.subtasks.length) {
      const done = item.subtasks.filter((s) => s.done).length;
      bits.push(`<span class="gg-rem-pill">${done}/${item.subtasks.length}</span>`);
    }
    const tags = item.tags
      .map((tid) => tagById(tid))
      .filter(Boolean)
      .map((t) => `<span class="gg-rem-tag" style="--tag-c:${esc(t.color)}">${esc(t.name)}</span>`)
      .join("");
    if (!bits.length && !tags) return "";
    return `<div class="gg-rem-meta">${bits.join("")}${tags}</div>`;
  }

  function rowHTML(item) {
    const color = listById(item.listId)?.color || accentForFilter();
    return `
      <div class="gg-rem-row ${item.completed ? "done" : ""} ${item.id === selectedId ? "active" : ""}" data-item="${esc(item.id)}" style="--rem-accent:${esc(color)}">
        <button class="gg-rem-check ${item.completed ? "done" : ""}" data-toggle="${esc(item.id)}" type="button" aria-label="Complete"></button>
        <div>
          <div class="gg-rem-title">${esc(item.title)}</div>
          ${item.notes ? `<div class="gg-rem-notes">${esc(item.notes)}</div>` : ""}
          ${metaHTML(item)}
        </div>
        <button class="gg-rem-flag ${item.flagged ? "on" : ""}" data-flag="${esc(item.id)}" type="button" title="Flag">${item.flagged ? "⚑" : "⚐"}</button>
      </div>`;
  }

  function addFormHTML(section = "") {
    return `
      <form class="gg-rem-add" data-add-form data-section="${esc(section)}">
        <span class="plus" aria-hidden="true">+</span>
        <input name="title" placeholder="New Reminder" required autocomplete="off" />
        <input name="due" type="date" />
        <select name="priority">${PRIORITIES.map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join("")}</select>
        <button class="gg-btn" type="submit">Add</button>
      </form>`;
  }

  function renderListView(items) {
    if (!items.length) {
      contentEl.innerHTML = `
        <div class="gg-rem-empty">No Reminders${query ? ` matching “${esc(query)}”` : ""}</div>
        ${addFormHTML("")}`;
      return;
    }
    const hasSections = items.some((i) => i.section);
    if (!hasSections || filter.type !== "list") {
      contentEl.innerHTML = items.map(rowHTML).join("") + addFormHTML("");
      return;
    }
    const order = [];
    const groups = new Map();
    for (const item of items) {
      const key = item.section || "Reminders";
      if (!groups.has(key)) {
        groups.set(key, []);
        order.push(key);
      }
      groups.get(key).push(item);
    }
    contentEl.innerHTML = order
      .map((section) => {
        const collapsed = Boolean(store.collapsedSections?.[`${filter.id}:${section}`]);
        return `
          <div class="gg-rem-section ${collapsed ? "collapsed" : ""}" data-section-wrap="${esc(section)}">
            <button class="gg-rem-section-h" data-toggle-section="${esc(section)}" type="button">
              <span>${esc(section)}</span>
              <span class="chev">▾</span>
            </button>
            <div class="gg-rem-section-body">
              ${groups.get(section).map(rowHTML).join("")}
              ${addFormHTML(section)}
            </div>
          </div>`;
      })
      .join("");
  }

  function renderBoard(items) {
    let columns = [];
    if (kanbanMode === "priority") {
      columns = PRIORITIES.map((p) => ({
        id: p.id,
        title: p.label,
        color: { high: "#ff453a", medium: "#ff9f0a", low: "#30d158", none: "#8e8e93" }[p.id],
        items: items.filter((i) => i.priority === p.id),
      }));
    } else {
      columns = store.lists.map((list) => ({
        id: list.id,
        title: list.name,
        color: list.color,
        items: items.filter((i) => i.listId === list.id),
      }));
    }
    contentEl.innerHTML = `
      <div class="gg-rem-kanban">
        ${columns
          .map(
            (col) => `
          <div class="gg-rem-col">
            <div class="gg-rem-col-h">
              <span style="color:${esc(col.color)}">${esc(col.title)}</span>
              <span style="opacity:.55">${col.items.length}</span>
            </div>
            ${
              col.items
                .map(
                  (item) => `
              <button class="gg-rem-card ${item.id === selectedId ? "active" : ""}" data-item="${esc(item.id)}" type="button" style="--rem-accent:${esc(col.color)}">
                <div style="display:flex;justify-content:space-between;gap:6px;align-items:center">
                  <strong style="font-size:12px">${esc(item.title)}</strong>
                  <span class="gg-rem-check ${item.completed ? "done" : ""}" data-toggle="${esc(item.id)}" style="width:14px;height:14px"></span>
                </div>
                ${metaHTML(item)}
              </button>`
                )
                .join("") || `<div style="font-size:11px;color:rgba(60,60,67,.45)">Empty</div>`
            }
          </div>`
          )
          .join("")}
      </div>`;
  }

  function renderStatus(items) {
    const done = completedInView();
    const showClear = filter.type === "list";
    statusEl.innerHTML = showClear
      ? `
        <span>${done} Completed</span>
        <span class="sep">•</span>
        <button class="link" data-clear-completed type="button" ${done ? "" : "disabled"} style="${done ? "" : "opacity:.4"}">Clear</button>
        <button class="link right" data-toggle-hide type="button">${store.hideCompleted ? "Show" : "Hide"}</button>
      `
      : `<span>${items.filter((i) => !i.completed).length} reminders</span>`;
  }

  function renderDetail() {
    const item = selectedItem();
    if (!item) {
      detailEl.classList.add("hidden");
      detailEl.innerHTML = "";
      return;
    }
    detailEl.classList.remove("hidden");
    const color = listById(item.listId)?.color || "#0a84ff";
    detailEl.style.setProperty("--rem-accent", color);
    detailEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong style="font-size:12px">Details</strong>
        <button class="gg-btn" data-delete-item type="button" style="height:22px;padding:0 8px;font-size:11px;border-radius:5px;background:rgba(255,69,58,.15);color:#ff453a">Delete</button>
      </div>
      <div class="row">
        <label>List
          <select data-edit-list>${store.lists.map((l) => `<option value="${esc(l.id)}" ${l.id === item.listId ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select>
        </label>
        <label>Section
          <input type="text" data-edit-section value="${esc(item.section || "")}" placeholder="None" />
        </label>
        <label>Due
          <input type="date" data-edit-due value="${esc(item.due || "")}" />
        </label>
        <label>Priority
          <select data-edit-priority>${PRIORITIES.map((p) => `<option value="${p.id}" ${p.id === item.priority ? "selected" : ""}>${esc(p.label)}</option>`).join("")}</select>
        </label>
        <label>Repeat
          <select data-edit-recur>
            <option value="" ${!item.recur ? "selected" : ""}>None</option>
            <option value="daily" ${item.recur?.frequency === "daily" ? "selected" : ""}>Daily</option>
            <option value="weekly" ${item.recur?.frequency === "weekly" ? "selected" : ""}>Weekly</option>
          </select>
        </label>
        <label><input type="checkbox" data-edit-assigned ${item.assigned ? "checked" : ""} /> Assigned</label>
      </div>
      <textarea data-edit-notes rows="2" placeholder="Notes">${esc(item.notes)}</textarea>
      <div>
        <div style="font-size:11px;color:rgba(60,60,67,.48);margin-bottom:4px">Tags</div>
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          ${
            store.tags
              .map(
                (t) => `
            <button type="button" class="gg-rem-tag" data-toggle-tag="${esc(t.id)}"
              style="--tag-c:${esc(t.color)};opacity:${item.tags.includes(t.id) ? 1 : 0.4}">${esc(t.name)}</button>`
              )
              .join("") || `<span style="font-size:11px;color:rgba(60,60,67,.45)">No tags</span>`
          }
        </div>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="font-size:11px;color:rgba(60,60,67,.48)">Subtasks</span>
          <button class="gg-btn" data-add-sub type="button" style="height:20px;padding:0 6px;font-size:11px;border-radius:5px;background:rgba(0,0,0,.06)">+ Add</button>
        </div>
        ${
          item.subtasks
            .map(
              (s) => `
            <div class="gg-rem-sub ${s.done ? "done" : ""}" data-sub="${esc(s.id)}">
              <input type="checkbox" data-sub-toggle ${s.done ? "checked" : ""} />
              <span contenteditable="true" data-sub-title>${esc(s.title)}</span>
              <button type="button" data-sub-del style="opacity:.5;font-size:12px">×</button>
            </div>`
            )
            .join("") || `<div style="font-size:11px;color:rgba(60,60,67,.45)">No subtasks</div>`
        }
      </div>
    `;
  }

  function render() {
    root.querySelector(".gg-rem").style.setProperty("--rem-accent", accentForFilter());
    root.querySelector("[data-title]").textContent = titleForFilter();
    const items = visibleItems();
    const openCount = items.filter((i) => !i.completed).length;
    root.querySelector("[data-count]").textContent = `${filter.type === "smart" && filter.id === "completed" ? items.length : openCount}`;
    root.querySelector("[data-undo]").disabled = !canUndo(UNDO_SCOPE);
    root.querySelector("[data-redo]").disabled = !canRedo(UNDO_SCOPE);
    renderSidebar();
    renderStatus(items);
    if (view === "board") renderBoard(items);
    else renderListView(items);
    if (selectedId && !store.items.some((i) => i.id === selectedId)) selectedId = null;
    renderDetail();
  }

  function defaultListId() {
    return filter.type === "list" ? filter.id : store.lists[0].id;
  }

  function handleAddSubmit(form) {
    const fd = new FormData(form);
    const title = String(fd.get("title") || "").trim();
    if (!title) return;
    const section = form.dataset.section || "";
    withUndo(() => {
      const created = makeItem({
        listId: defaultListId(),
        title,
        section,
        due: String(fd.get("due") || "") || (filter.type === "smart" && filter.id === "today" ? todayKey() : null),
        priority: String(fd.get("priority") || "none"),
        flagged: filter.type === "smart" && filter.id === "flagged",
        assigned: filter.type === "smart" && filter.id === "assigned",
        tags: filter.type === "tag" ? [filter.id] : [],
      });
      store.items.push(created);
      selectedId = created.id;
    });
    form.reset();
  }

  root.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-add-form]");
    if (!form) return;
    event.preventDefault();
    handleAddSubmit(form);
  });

  root.addEventListener("click", (event) => {
    const smart = event.target.closest("[data-smart]");
    if (smart) {
      filter = { type: "smart", id: smart.dataset.smart };
      selectedId = null;
      render();
      return;
    }
    const list = event.target.closest("[data-list]");
    if (list) {
      filter = { type: "list", id: list.dataset.list };
      selectedId = null;
      render();
      return;
    }
    const sectionToggle = event.target.closest("[data-toggle-section]");
    if (sectionToggle) {
      const key = `${filter.id}:${sectionToggle.dataset.toggleSection}`;
      store.collapsedSections = store.collapsedSections || {};
      store.collapsedSections[key] = !store.collapsedSections[key];
      persist();
      return;
    }
    if (event.target.closest("[data-clear-completed]")) {
      if (filter.type !== "list") return;
      withUndo(() => {
        store.items = store.items.filter((i) => !(i.listId === filter.id && i.completed));
      });
      showDesktopToast("Cleared completed");
      return;
    }
    if (event.target.closest("[data-toggle-hide]")) {
      store.hideCompleted = !store.hideCompleted;
      persist();
      return;
    }
    const viewBtn = event.target.closest("[data-view-toggle]");
    if (viewBtn) {
      view = view === "list" ? "board" : "list";
      render();
      return;
    }
    if (event.target.closest("[data-add-focus]")) {
      contentEl.querySelector('input[name="title"]')?.focus();
      return;
    }
    if (event.target.closest("[data-undo]")) {
      undo(UNDO_SCOPE);
      render();
      return;
    }
    if (event.target.closest("[data-redo]")) {
      redo(UNDO_SCOPE);
      render();
      return;
    }
    if (event.target.closest("[data-new-list]")) {
      const name = window.prompt("List name:", "New List")?.trim();
      if (!name) return;
      withUndo(() => {
        const id = uid("list");
        const idx = store.lists.length;
        store.lists.push({
          id,
          name,
          color: LIST_COLORS[idx % LIST_COLORS.length],
          icon: LIST_ICONS[idx % LIST_ICONS.length],
        });
        filter = { type: "list", id };
      });
      return;
    }
    const toggle = event.target.closest("[data-toggle]");
    if (toggle) {
      event.stopPropagation();
      const item = store.items.find((i) => i.id === toggle.dataset.toggle);
      if (!item) return;
      withUndo(() => completeItem(item, !item.completed));
      return;
    }
    const flag = event.target.closest("[data-flag]");
    if (flag) {
      event.stopPropagation();
      const item = store.items.find((i) => i.id === flag.dataset.flag);
      if (!item) return;
      withUndo(() => {
        item.flagged = !item.flagged;
      });
      return;
    }
    const itemEl = event.target.closest("[data-item]");
    if (itemEl && !event.target.closest("[data-toggle]")) {
      selectedId = itemEl.dataset.item;
      render();
      return;
    }
    if (event.target.closest("[data-delete-item]")) {
      const item = selectedItem();
      if (!item) return;
      withUndo(() => {
        store.items = store.items.filter((i) => i.id !== item.id);
        selectedId = null;
      });
      showDesktopToast("Reminder deleted");
      return;
    }
    const toggleTag = event.target.closest("[data-toggle-tag]");
    if (toggleTag) {
      const item = selectedItem();
      if (!item) return;
      withUndo(() => {
        const tid = toggleTag.dataset.toggleTag;
        if (item.tags.includes(tid)) item.tags = item.tags.filter((t) => t !== tid);
        else item.tags = [...item.tags, tid];
      });
      return;
    }
    if (event.target.closest("[data-add-sub]")) {
      const item = selectedItem();
      if (!item) return;
      withUndo(() => {
        item.subtasks.push({ id: uid("sub"), title: "New subtask", done: false });
      });
      return;
    }
    const subDel = event.target.closest("[data-sub-del]");
    if (subDel) {
      const item = selectedItem();
      const row = subDel.closest("[data-sub]");
      if (!item || !row) return;
      withUndo(() => {
        item.subtasks = item.subtasks.filter((s) => s.id !== row.dataset.sub);
      });
    }
  });

  root.addEventListener("change", (event) => {
    const item = selectedItem();
    if (event.target.matches("[data-kanban-mode]")) {
      kanbanMode = event.target.value;
      render();
      return;
    }
    if (!item) return;
    if (event.target.matches("[data-edit-list]")) {
      withUndo(() => {
        item.listId = event.target.value;
      });
    } else if (event.target.matches("[data-edit-due]")) {
      withUndo(() => {
        item.due = event.target.value || null;
      });
    } else if (event.target.matches("[data-edit-priority]")) {
      withUndo(() => {
        item.priority = event.target.value;
      });
    } else if (event.target.matches("[data-edit-recur]")) {
      withUndo(() => {
        item.recur = event.target.value ? { frequency: event.target.value } : null;
      });
    } else if (event.target.matches("[data-edit-assigned]")) {
      withUndo(() => {
        item.assigned = event.target.checked;
      });
    } else if (event.target.matches("[data-sub-toggle]")) {
      const row = event.target.closest("[data-sub]");
      const sub = item.subtasks.find((s) => s.id === row?.dataset.sub);
      if (!sub) return;
      withUndo(() => {
        sub.done = event.target.checked;
      });
    }
  });

  root.addEventListener("input", (event) => {
    if (event.target.matches("[data-search]")) {
      query = event.target.value;
      render();
      return;
    }
    const item = selectedItem();
    if (!item) return;
    if (event.target.matches("[data-edit-notes]")) {
      item.notes = event.target.value;
      saveJSON(STORE_KEY, store);
      return;
    }
    if (event.target.matches("[data-edit-section]")) {
      item.section = event.target.value;
      saveJSON(STORE_KEY, store);
      return;
    }
    if (event.target.matches("[data-sub-title]")) {
      const row = event.target.closest("[data-sub]");
      const sub = item.subtasks.find((s) => s.id === row?.dataset.sub);
      if (sub) {
        sub.title = event.target.textContent || "";
        saveJSON(STORE_KEY, store);
      }
    }
  });

  root.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (event.shiftKey) redo(UNDO_SCOPE);
      else undo(UNDO_SCOPE);
      render();
    }
  });

  render();
}
