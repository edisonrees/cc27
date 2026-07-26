/**
 * Desktop widgets — Calendar, Weather, Reminders, Stocks
 * Floating glass cards on the left of the desktop surface.
 */
import { proxied } from "./apps/shared.js";

const REM_KEY = "gg-widget-reminders-v1";
const DEFAULT_REMINDERS = [
  { id: "r1", text: "Polish Liquid Glass materials", done: false },
  { id: "r2", text: "Ship concentric window radii", done: false },
  { id: "r3", text: "Beat the Tahoe clone demo", done: true },
];

const WEATHER_CODES = {
  0: ["Clear", "SUN"],
  1: ["Mostly clear", "SUN"],
  2: ["Partly cloudy", "PART"],
  3: ["Cloudy", "CLD"],
  45: ["Fog", "FOG"],
  48: ["Fog", "FOG"],
  51: ["Drizzle", "DRZ"],
  61: ["Rain", "RAIN"],
  63: ["Rain", "RAIN"],
  71: ["Snow", "SNOW"],
  80: ["Showers", "RAIN"],
  95: ["Storms", "STORM"],
};

function loadReminders() {
  try {
    const raw = localStorage.getItem(REM_KEY);
    if (!raw) return structuredClone(DEFAULT_REMINDERS);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return structuredClone(DEFAULT_REMINDERS);
    return parsed.slice(0, 3);
  } catch {
    return structuredClone(DEFAULT_REMINDERS);
  }
}

function saveReminders(items) {
  try {
    localStorage.setItem(REM_KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function mountCalendar(host) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = now.toLocaleString(undefined, { month: "long", year: "numeric" });
  const dows = ["S", "M", "T", "W", "T", "F", "S"];

  const cells = [];
  for (let i = 0; i < firstDow; i += 1) cells.push(`<span class="gg-cal-day empty"></span>`);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(
      `<span class="gg-cal-day${d === today ? " today" : ""}" data-day="${d}">${d}</span>`
    );
  }

  const card = el(`
    <section class="gg-widget gg-widget-calendar" aria-label="Calendar">
      <div class="gg-widget-head">
        <span class="gg-widget-title">Calendar</span>
        <span class="gg-widget-meta">${now.toLocaleDateString(undefined, { weekday: "short" })}</span>
      </div>
      <div class="gg-cal-month">${monthName}</div>
      <div class="gg-cal-grid">
        ${dows.map((d) => `<span class="gg-cal-dow">${d}</span>`).join("")}
        ${cells.join("")}
      </div>
    </section>
  `);
  host.appendChild(card);
}

async function fetchWeather() {
  // Cupertino / SF Bay — Open-Meteo (no key)
  const lat = 37.323;
  const lon = -122.0322;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America%2FLos_Angeles`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const data = await res.json();
  const temp = Math.round(data.current?.temperature_2m ?? 57);
  const code = data.current?.weather_code ?? 1;
  const [cond, icon] = WEATHER_CODES[code] || WEATHER_CODES[1];
  return { temp, cond, icon, loc: "Cupertino" };
}

function mountWeather(host) {
  const card = el(`
    <section class="gg-widget gg-widget-weather" aria-label="Weather">
      <div class="gg-widget-head">
        <span class="gg-widget-title">Weather</span>
        <span class="gg-widget-meta" data-wx-meta>Cupertino</span>
      </div>
      <div class="gg-weather-row">
        <div class="gg-weather-icon" data-wx-icon>SUN</div>
        <div>
          <div class="gg-weather-temp"><span data-wx-temp>57</span><span class="gg-weather-unit">°</span></div>
        </div>
        <div class="gg-weather-info">
          <div class="gg-weather-cond" data-wx-cond>Mostly clear</div>
          <div class="gg-weather-loc">Bay Area · Open-Meteo</div>
        </div>
      </div>
    </section>
  `);
  host.appendChild(card);

  fetchWeather()
    .then((w) => {
      if (!card.isConnected) return;
      card.querySelector("[data-wx-temp]").textContent = String(w.temp);
      card.querySelector("[data-wx-cond]").textContent = w.cond;
      card.querySelector("[data-wx-icon]").textContent = w.icon;
      card.querySelector("[data-wx-meta]").textContent = w.loc;
    })
    .catch(() => {
      /* keep 57° fallback */
    });
}

function mountReminders(host) {
  let items = loadReminders();
  while (items.length < 3) {
    items.push({ id: `r${items.length + 1}`, text: "New reminder", done: false });
  }
  items = items.slice(0, 3);

  const card = el(`
    <section class="gg-widget gg-widget-reminders" aria-label="Reminders">
      <div class="gg-widget-head">
        <span class="gg-widget-title">Reminders</span>
        <span class="gg-widget-meta">Today</span>
      </div>
      <div class="gg-rem-list" data-rem-list></div>
    </section>
  `);
  const list = card.querySelector("[data-rem-list]");

  function render() {
    list.innerHTML = items
      .map(
        (item, i) => `
      <div class="gg-rem-item${item.done ? " done" : ""}" data-idx="${i}">
        <button type="button" class="gg-rem-check${item.done ? " on" : ""}" data-toggle aria-label="Toggle"></button>
        <input class="gg-rem-text" data-text value="${escapeAttr(item.text)}" />
      </div>`
      )
      .join("");
  }

  list.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-toggle]");
    if (!btn) return;
    const row = btn.closest("[data-idx]");
    const idx = Number(row.dataset.idx);
    items[idx].done = !items[idx].done;
    saveReminders(items);
    render();
  });

  list.addEventListener("input", (e) => {
    const input = e.target.closest("[data-text]");
    if (!input) return;
    const row = input.closest("[data-idx]");
    const idx = Number(row.dataset.idx);
    items[idx].text = input.value;
    saveReminders(items);
  });

  render();
  host.appendChild(card);
}

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function randomWalk(seed, n = 24) {
  const pts = [seed];
  let v = seed;
  for (let i = 1; i < n; i += 1) {
    v = Math.max(1, v * (1 + (Math.sin(i * 1.7 + seed) * 0.004 + (Math.random() - 0.48) * 0.012)));
    pts.push(v);
  }
  return pts;
}

function sparkPath(pts, w, h) {
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = Math.max(0.01, max - min);
  return pts
    .map((p, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = h - ((p - min) / span) * (h - 4) - 2;
      return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

async function fetchQuote(symbol) {
  const yahoo = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=5m&range=1d`;
  for (const url of [proxied(yahoo)]) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const result = data.chart?.result?.[0];
      if (!result) continue;
      const closes = (result.indicators?.quote?.[0]?.close || []).filter(Number.isFinite);
      const meta = result.meta || {};
      const price = Number(meta.regularMarketPrice ?? closes.at(-1));
      const prev = Number(meta.chartPreviousClose ?? closes[0] ?? price);
      if (!Number.isFinite(price)) continue;
      const series = closes.length >= 8 ? closes.slice(-24) : randomWalk(price);
      return { symbol, price, change: price - prev, series };
    } catch {
      /* try next */
    }
  }
  // Stooq CSV fallback
  try {
    const stooq = `https://stooq.com/q/l/?s=${symbol.toLowerCase()}.us&f=sd2t2ohlcv&h&e=csv`;
    const res = await fetch(proxied(stooq));
    if (res.ok) {
      const text = await res.text();
      const line = text.trim().split("\n")[1];
      if (line) {
        const parts = line.split(",");
        const price = Number(parts[6]);
        if (Number.isFinite(price)) {
          const series = randomWalk(price);
          return { symbol, price, change: series.at(-1) - series[0], series };
        }
      }
    }
  } catch {
    /* simulate */
  }
  const bases = { AAPL: 214.5, MSFT: 428.2, NVDA: 126.8 };
  const price = bases[symbol] ?? 100;
  const series = randomWalk(price);
  return { symbol, price: series.at(-1), change: series.at(-1) - series[0], series };
}

function mountStocks(host) {
  const symbols = ["AAPL", "MSFT", "NVDA"];
  const card = el(`
    <section class="gg-widget gg-widget-stocks" aria-label="Stocks">
      <div class="gg-widget-head">
        <span class="gg-widget-title">Stocks</span>
        <span class="gg-widget-meta">Live</span>
      </div>
      <div data-stocks></div>
    </section>
  `);
  const box = card.querySelector("[data-stocks]");
  box.innerHTML = symbols
    .map(
      (s) => `
    <div class="gg-stock-row" data-sym="${s}">
      <span class="gg-stock-sym">${s}</span>
      <svg class="gg-stock-spark" viewBox="0 0 120 28" preserveAspectRatio="none" aria-hidden="true">
        <path data-path fill="none" stroke="#30d158" stroke-width="1.6" d=""/>
      </svg>
      <div class="gg-stock-quote">
        <div class="gg-stock-price" data-price>—</div>
        <div class="gg-stock-chg" data-chg>—</div>
      </div>
    </div>`
    )
    .join("");
  host.appendChild(card);

  symbols.forEach(async (sym) => {
    const q = await fetchQuote(sym);
    const row = box.querySelector(`[data-sym="${sym}"]`);
    if (!row || !card.isConnected) return;
    const up = q.change >= 0;
    const color = up ? "#30d158" : "#ff453a";
    row.querySelector("[data-price]").textContent = `$${q.price.toFixed(2)}`;
    const chg = row.querySelector("[data-chg]");
    chg.textContent = `${up ? "+" : ""}${q.change.toFixed(2)}`;
    chg.classList.add(up ? "up" : "down");
    const path = row.querySelector("[data-path]");
    path.setAttribute("d", sparkPath(q.series, 120, 28));
    path.setAttribute("stroke", color);
  });
}

/**
 * Mount the left-stack desktop widgets into a host element.
 * @param {HTMLElement} hostEl
 */
export function mountDesktopWidgets(hostEl) {
  if (!hostEl) return;
  if (hostEl.dataset.mounted === "1") return;
  hostEl.dataset.mounted = "1";
  hostEl.innerHTML = "";
  mountCalendar(hostEl);
  mountWeather(hostEl);
  mountReminders(hostEl);
  mountStocks(hostEl);
}
