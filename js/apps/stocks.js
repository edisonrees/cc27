import { esc, loadJSON, saveJSON, fetchJSON, fitCanvas, proxied } from "./shared.js";
import { sf } from "../sf-symbol.js";

const WATCHLIST_KEY = "gg-stocks-watchlist";
const APP_CSS_ID = "gg-maps-weather-stocks-clock-css";
const APP_CSS_HREF = `${new URL("../../css/apps/maps-weather-stocks-clock.css", import.meta.url).href}?v=liq-glass-1`;
const DEFAULT_WATCHLIST = ["AAPL", "MSFT", "NVDA", "TSLA", "^IXIC"];

const RANGES = [
  { id: "1D", interval: "5m", range: "1d", label: "Today" },
  { id: "1W", interval: "30m", range: "5d", label: "Past Week" },
  { id: "1M", interval: "1d", range: "1mo", label: "Past Month" },
  { id: "3M", interval: "1d", range: "3mo", label: "Past 3 Months" },
  { id: "6M", interval: "1d", range: "6mo", label: "Past 6 Months" },
  { id: "YTD", interval: "1d", range: "ytd", label: "Year to Date" },
  { id: "1Y", interval: "1d", range: "1y", label: "Past Year" },
  { id: "2Y", interval: "1wk", range: "2y", label: "Past 2 Years" },
  { id: "5Y", interval: "1wk", range: "5y", label: "Past 5 Years" },
  { id: "10Y", interval: "1mo", range: "10y", label: "Past 10 Years" },
  { id: "ALL", interval: "1mo", range: "max", label: "All Time" },
];

const NEWS_CARDS = [
  {
    source: "Inc.",
    badge: "Apple News+",
    headline: "Why Apple Stock Looks Ready to Break Out Again",
    ago: "2h ago",
    thumb: "linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)",
  },
  {
    source: "Investopedia",
    badge: "",
    headline: "Nasdaq Composite Hits Fresh Highs as Tech Leads Rally",
    ago: "4h ago",
    thumb: "linear-gradient(135deg, #0b3d2e 0%, #1a6b4a 50%, #2ecc71 100%)",
  },
  {
    source: "Bloomberg",
    badge: "",
    headline: "Chipmakers Climb as AI Demand Continues to Drive Earnings",
    ago: "6h ago",
    thumb: "linear-gradient(135deg, #2c1810 0%, #8b4513 45%, #d4a574 100%)",
  },
];

function ensureAppCss() {
  let link = document.getElementById(APP_CSS_ID);
  if (!link) {
    link = document.createElement("link");
    link.id = APP_CSS_ID;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.href !== APP_CSS_HREF) link.href = APP_CSS_HREF;
}

function normalizeSymbol(value) {
  return String(value || "").trim().toUpperCase().replace(/[^A-Z0-9.^-]/g, "").slice(0, 18);
}

function displaySymbol(symbol) {
  if (symbol === "^IXIC") return "NASDAQ";
  if (symbol === "^DJI") return "Dow Jones";
  if (symbol === "^GSPC") return "S&P 500";
  return symbol;
}

function money(value, currency = "USD") {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  const digits = abs >= 1000 ? 2 : abs >= 100 ? 2 : abs >= 1 ? 2 : 3;
  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  if (currency === "USD" && abs < 10000) return formatted;
  return formatted;
}

function signed(value) {
  if (!Number.isFinite(value)) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}`;
}

function signedPercent(value) {
  if (!Number.isFinite(value)) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function compactNumber(value) {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs >= 1e12) return `${(value / 1e12).toFixed(3)}T`;
  if (abs >= 1e9) return `${(value / 1e9).toFixed(3)}B`;
  if (abs >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
  return value.toLocaleString("en-US");
}

function dash(value, formatter) {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  return formatter ? formatter(Number(value)) : String(value);
}

function proxy(url) {
  return proxied(url);
}

function yahooChartUrl(symbol, interval = "5m", range = "1d") {
  return `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}&includePrePost=false`;
}

function yahooQuoteUrl(symbol) {
  return `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbol)}`;
}

function stooqSymbol(symbol) {
  const lower = symbol.toLowerCase();
  if (lower.startsWith("^")) {
    const map = { "^ixic": "^ndq", "^dji": "^dji", "^gspc": "^spx" };
    return map[lower] || lower;
  }
  if (lower.includes(".")) return lower;
  return `${lower}.us`;
}

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells.map((cell) => cell.replace(/^"|"$/g, ""));
}

async function fetchTextWithFallback(url) {
  try {
    const direct = await fetch(url);
    if (!direct.ok) throw new Error(`HTTP ${direct.status}`);
    return direct.text();
  } catch (error) {
    const viaProxy = await fetch(proxy(url));
    if (!viaProxy.ok) throw error;
    return viaProxy.text();
  }
}

async function fetchJsonWithFallback(url) {
  // Yahoo does not send CORS headers for browser-origin chart requests. Going
  // through the proxy first avoids a guaranteed failed request (and the noisy
  // DevTools error) before we receive the usable response.
  const urls = [proxy(url)];
  let lastError = null;
  for (const candidate of urls) {
    try {
      return await fetchJSON(candidate);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("Request failed");
}

function emptyStats() {
  return {
    open: null,
    high: null,
    low: null,
    volume: null,
    pe: null,
    marketCap: null,
    fiftyTwoWeekHigh: null,
    fiftyTwoWeekLow: null,
    avgVolume: null,
    yield: null,
    beta: null,
    eps: null,
  };
}

function statsFromMeta(meta = {}, quoteRow = null) {
  const stats = emptyStats();
  stats.open = Number(meta.regularMarketOpen ?? quoteRow?.regularMarketOpen);
  stats.high = Number(meta.regularMarketDayHigh ?? quoteRow?.regularMarketDayHigh);
  stats.low = Number(meta.regularMarketDayLow ?? quoteRow?.regularMarketDayLow);
  stats.volume = Number(meta.regularMarketVolume ?? quoteRow?.regularMarketVolume);
  stats.fiftyTwoWeekHigh = Number(meta.fiftyTwoWeekHigh ?? quoteRow?.fiftyTwoWeekHigh);
  stats.fiftyTwoWeekLow = Number(meta.fiftyTwoWeekLow ?? quoteRow?.fiftyTwoWeekLow);
  stats.avgVolume = Number(quoteRow?.averageDailyVolume3Month ?? quoteRow?.averageVolume);
  stats.pe = Number(quoteRow?.trailingPE ?? quoteRow?.forwardPE);
  stats.marketCap = Number(quoteRow?.marketCap);
  stats.yield = Number(quoteRow?.trailingAnnualDividendYield ?? quoteRow?.dividendYield);
  stats.beta = Number(quoteRow?.beta);
  stats.eps = Number(quoteRow?.epsTrailingTwelveMonths ?? quoteRow?.epsCurrentYear);
  for (const key of Object.keys(stats)) {
    if (!Number.isFinite(stats[key])) stats[key] = null;
  }
  if (stats.yield != null && stats.yield < 1) stats.yield *= 100;
  return stats;
}

async function fetchYahooQuoteExtras(symbol) {
  try {
    const data = await fetchJsonWithFallback(yahooQuoteUrl(symbol));
    return data.quoteResponse?.result?.[0] || null;
  } catch {
    return null;
  }
}

async function fetchYahooChart(symbol, rangeId = "1D") {
  const rangeCfg = RANGES.find((item) => item.id === rangeId) || RANGES[0];
  const data = await fetchJsonWithFallback(yahooChartUrl(symbol, rangeCfg.interval, rangeCfg.range));
  const result = data.chart?.result?.[0];
  if (!result) throw new Error(data.chart?.error?.description || "No Yahoo chart result");
  const meta = result.meta || {};
  const quote = result.indicators?.quote?.[0] || {};
  const closes = (quote.close || []).map((value) => (Number.isFinite(value) ? value : null));
  const volumes = (quote.volume || []).map((value) => (Number.isFinite(value) ? value : null));
  const timestamps = result.timestamp || [];
  const pairs = timestamps
    .map((ts, index) => ({ t: ts * 1000, v: closes[index], vol: volumes[index] }))
    .filter((point) => Number.isFinite(point.v));
  const price = Number(meta.regularMarketPrice ?? pairs.at(-1)?.v);
  const previous = Number(meta.chartPreviousClose ?? meta.previousClose ?? pairs[0]?.v ?? price);
  if (!Number.isFinite(price)) throw new Error("Yahoo returned no market price");
  const change = price - previous;
  const extras = await fetchYahooQuoteExtras(symbol);
  const stats = statsFromMeta(meta, extras);
  if (stats.open == null && Number.isFinite(Number(quote.open?.[0]))) stats.open = Number(quote.open[0]);
  if (stats.high == null) {
    const highs = (quote.high || []).filter(Number.isFinite);
    if (highs.length) stats.high = Math.max(...highs);
  }
  if (stats.low == null) {
    const lows = (quote.low || []).filter(Number.isFinite);
    if (lows.length) stats.low = Math.min(...lows);
  }
  return {
    symbol,
    name: extras?.longName || extras?.shortName || meta.longName || meta.shortName || displaySymbol(symbol),
    shortName: extras?.shortName || meta.shortName || displaySymbol(symbol),
    exchange: extras?.fullExchangeName || meta.fullExchangeName || meta.exchangeName || "Yahoo Finance",
    price,
    previous,
    change,
    changePercent: previous ? (change / previous) * 100 : 0,
    history: pairs.map((point) => point.v),
    times: pairs.map((point) => point.t),
    volumes: pairs.map((point) => point.vol),
    currency: meta.currency || extras?.currency || "USD",
    source: "Yahoo",
    time: new Date().toISOString(),
    rangeId,
    rangeLabel: rangeCfg.label,
    stats,
    marketState: meta.marketState || extras?.marketState || "",
  };
}

async function fetchStooqQuote(symbol) {
  const url = `https://stooq.com/q/l/?s=${encodeURIComponent(stooqSymbol(symbol))}&f=sd2t2ohlcv&h&e=csv`;
  const text = await fetchTextWithFallback(url);
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) throw new Error("No Stooq rows");
  const headers = parseCsvLine(lines[0]);
  const values = parseCsvLine(lines[1]);
  const row = Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  const close = Number(row.Close);
  const open = Number(row.Open);
  const high = Number(row.High);
  const low = Number(row.Low);
  const volume = Number(row.Volume);
  if (!Number.isFinite(close)) throw new Error("Stooq returned no close price");
  const previous = Number.isFinite(open) ? open : close;
  const change = close - previous;
  const stats = emptyStats();
  stats.open = Number.isFinite(open) ? open : null;
  stats.high = Number.isFinite(high) ? high : null;
  stats.low = Number.isFinite(low) ? low : null;
  stats.volume = Number.isFinite(volume) ? volume : null;
  return {
    symbol,
    name: displaySymbol(symbol),
    shortName: displaySymbol(symbol),
    exchange: "Stooq",
    price: close,
    previous,
    change,
    changePercent: previous ? (change / previous) * 100 : 0,
    history: Number.isFinite(open) ? [open, close] : [close],
    times: [],
    volumes: [],
    currency: "USD",
    source: "Stooq",
    time: `${row.Date || ""} ${row.Time || ""}`.trim() || new Date().toISOString(),
    rangeId: "1D",
    rangeLabel: "Today",
    stats,
    marketState: "",
  };
}

async function fetchQuote(symbol, rangeId = "1D") {
  try {
    return await fetchYahooChart(symbol, rangeId);
  } catch (yahooError) {
    try {
      const fallback = await fetchStooqQuote(symbol);
      fallback.rangeId = rangeId;
      const cfg = RANGES.find((item) => item.id === rangeId);
      if (cfg) fallback.rangeLabel = cfg.label;
      return fallback;
    } catch (stooqError) {
      throw new Error(`${yahooError.message}; ${stooqError.message}`);
    }
  }
}

function minMax(values) {
  const filtered = values.filter(Number.isFinite);
  if (!filtered.length) return [0, 1];
  const min = Math.min(...filtered);
  const max = Math.max(...filtered);
  return min === max ? [min - 1, max + 1] : [min, max];
}

function formatAxisPrice(value) {
  if (!Number.isFinite(value)) return "";
  if (Math.abs(value) >= 1000) {
    return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatAxisTime(ts, rangeId) {
  if (!Number.isFinite(ts)) return "";
  const date = new Date(ts);
  if (rangeId === "1D") {
    return date.toLocaleTimeString([], { hour: "numeric" }).replace(/\s?[AP]M$/i, "");
  }
  if (rangeId === "1W" || rangeId === "1M") {
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  }
  if (rangeId === "3M" || rangeId === "6M" || rangeId === "YTD" || rangeId === "1Y") {
    return date.toLocaleDateString([], { month: "short" });
  }
  return String(date.getFullYear());
}

function formatHoverDate(ts, rangeId) {
  if (!Number.isFinite(ts)) return "";
  const date = new Date(ts);
  if (rangeId === "1D") {
    return date.toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

function chartColor(quote, rangeId) {
  if (rangeId !== "1D" && rangeId !== "1W" && rangeId !== "1M") {
    return { stroke: "#007aff", fillTop: "rgba(0,122,255,.22)", fillBottom: "rgba(0,122,255,0)", label: "#007aff" };
  }
  if (quote.change >= 0) {
    return { stroke: "#34c759", fillTop: "rgba(52,199,89,.28)", fillBottom: "rgba(52,199,89,0)", label: "#34c759" };
  }
  return { stroke: "#ff3b30", fillTop: "rgba(255,59,48,.28)", fillBottom: "rgba(255,59,48,0)", label: "#ff3b30" };
}

function sparklinePath(history, up) {
  const values = (history || []).filter(Number.isFinite);
  if (values.length < 2) {
    return `<polyline points="2,14 58,14" fill="none" stroke="${up ? "#34c759" : "#ff3b30"}" stroke-width="1.5"/>`;
  }
  const sample = values.length > 40 ? values.filter((_, i) => i % Math.ceil(values.length / 40) === 0 || i === values.length - 1) : values;
  const [min, max] = minMax(sample);
  const w = 60;
  const h = 28;
  const pts = sample.map((value, index) => {
    const x = (index / (sample.length - 1)) * w;
    const y = h - 2 - ((value - min) / (max - min)) * (h - 4);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return `<polyline points="${pts.join(" ")}" fill="none" stroke="${up ? "#34c759" : "#ff3b30"}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;
}

function drawChart(canvas, quote, hoverIndex = -1) {
  if (!canvas || !quote) return;
  const { ctx, w, h } = fitCanvas(canvas);
  const values = quote.history?.length ? quote.history : [quote.price];
  const times = quote.times || [];
  const volumes = quote.volumes || [];
  const rangeId = quote.rangeId || "1D";
  const colors = chartColor(quote, rangeId);
  const [min, max] = minMax(values);
  const padL = 8;
  const padR = 52;
  const padT = 28;
  const padB = 28;
  const volH = volumes.some(Number.isFinite) ? 18 : 0;
  const chartBottom = h - padB - volH;
  const chartTop = padT;
  const chartH = Math.max(40, chartBottom - chartTop);
  const chartW = Math.max(40, w - padL - padR);

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(60,60,67,.12)";
  ctx.lineWidth = 1;
  const yTicks = 4;
  for (let i = 0; i <= yTicks; i += 1) {
    const y = chartTop + (chartH * i) / yTicks;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    const price = max - ((max - min) * i) / yTicks;
    ctx.fillStyle = "rgba(60,60,67,.55)";
    ctx.font = "11px -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(formatAxisPrice(price), w - padR + 6, y + 4);
  }

  const points = values.map((value, index) => {
    const x = values.length === 1 ? padL + chartW / 2 : padL + (chartW * index) / (values.length - 1);
    const y = chartBottom - ((value - min) / (max - min)) * chartH;
    return { x, y, value, t: times[index], vol: volumes[index], index };
  });

  const grad = ctx.createLinearGradient(0, chartTop, 0, chartBottom);
  grad.addColorStop(0, colors.fillTop);
  grad.addColorStop(1, colors.fillBottom);
  ctx.beginPath();
  points.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
  ctx.lineTo(points.at(-1).x, chartBottom);
  ctx.lineTo(points[0].x, chartBottom);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  points.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
  ctx.strokeStyle = colors.stroke;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  if (volH > 0) {
    const volVals = volumes.filter(Number.isFinite);
    const vmax = Math.max(...volVals, 1);
    const barW = Math.max(1, chartW / values.length - 0.5);
    volumes.forEach((vol, index) => {
      if (!Number.isFinite(vol)) return;
      const x = values.length === 1 ? padL + chartW / 2 : padL + (chartW * index) / (values.length - 1);
      const bh = (vol / vmax) * (volH - 2);
      ctx.fillStyle = "rgba(60,60,67,.18)";
      ctx.fillRect(x - barW / 2, h - padB - bh, barW, bh);
    });
  }

  const labelCount = Math.min(6, values.length);
  ctx.fillStyle = "rgba(60,60,67,.55)";
  ctx.font = "11px -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif";
  ctx.textAlign = "center";
  for (let i = 0; i < labelCount; i += 1) {
    const index = labelCount === 1 ? 0 : Math.round((i * (values.length - 1)) / (labelCount - 1));
    const point = points[index];
    if (!point) continue;
    ctx.fillText(formatAxisTime(point.t, rangeId), point.x, h - 8);
  }

  if (hoverIndex >= 0 && points[hoverIndex]) {
    const point = points[hoverIndex];
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(point.x, chartTop);
    ctx.lineTo(point.x, chartBottom);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = colors.stroke;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
    ctx.fill();

    const valueLabel = formatAxisPrice(point.value);
    const dateLabel = formatHoverDate(point.t, rangeId);
    ctx.font = "600 12px -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif";
    ctx.fillStyle = colors.label;
    ctx.textAlign = "center";
    ctx.fillText(valueLabel, point.x, Math.max(14, point.y - 14));
    if (dateLabel) {
      ctx.font = "11px -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif";
      ctx.fillStyle = "rgba(60,60,67,.75)";
      ctx.fillText(dateLabel, point.x, chartTop - 8);
    }
  }

  return points;
}

function yahooFinanceUrl(symbol) {
  return `https://finance.yahoo.com/quote/${encodeURIComponent(symbol)}`;
}

export function mountStocks(root) {
  ensureAppCss();

  let watchlist = loadJSON(WATCHLIST_KEY, DEFAULT_WATCHLIST).map(normalizeSymbol).filter(Boolean);
  if (!watchlist.length) watchlist = [...DEFAULT_WATCHLIST];
  let active = watchlist[0];
  let rangeId = "1D";
  let searchQuery = "";
  let hoverIndex = -1;
  let chartPoints = [];
  const quotes = new Map();
  const errors = new Map();
  let loading = false;
  let rangeLoading = false;

  root.innerHTML = `
    <div class="gg-mswc gg-stocks-app">
      <aside class="gg-stocks-sidebar">
        <form class="gg-stocks-search" data-symbol-form>
          ${sf("magnifyingglass", { size: 13, className: "gg-stocks-search-icon" })}
          <input name="symbol" autocomplete="off" placeholder="Stocks" aria-label="Search stocks" data-search />
        </form>
        <div class="gg-stocks-sidebar-scroll">
          <section class="gg-stocks-section">
            <div class="gg-stocks-section-head">
              <h3>Business News</h3>
              <span>From News</span>
            </div>
          </section>
          <section class="gg-stocks-section">
            <div class="gg-stocks-section-head gg-stocks-symbols-head">
              <h3>My Symbols</h3>
              <button type="button" class="gg-stocks-chevron" aria-label="Collapse symbols" data-toggle-symbols>˄˅</button>
            </div>
            <div class="gg-stocks-watchlist" data-watchlist></div>
          </section>
        </div>
        <footer class="gg-stocks-sidebar-footer">
          <span class="gg-stocks-yahoo-logo">yahoo! <em>finance</em></span>
          <span class="gg-stocks-realtime" data-status>Real Time Price</span>
        </footer>
      </aside>
      <main class="gg-stocks-detail" data-detail></main>
    </div>
  `;

  const listEl = root.querySelector("[data-watchlist]");
  const detailEl = root.querySelector("[data-detail]");
  const statusEl = root.querySelector("[data-status]");
  const searchInput = root.querySelector("[data-search]");

  function persist() {
    saveJSON(WATCHLIST_KEY, watchlist);
  }

  function filteredWatchlist() {
    const q = searchQuery.trim().toUpperCase();
    if (!q) return watchlist;
    return watchlist.filter((symbol) => {
      const quote = quotes.get(symbol);
      const name = quote?.name || "";
      return symbol.includes(q) || displaySymbol(symbol).toUpperCase().includes(q) || name.toUpperCase().includes(q);
    });
  }

  function renderList() {
    const rows = filteredWatchlist();
    listEl.innerHTML = rows.map((symbol) => {
      const quote = quotes.get(symbol);
      const error = errors.get(symbol);
      const up = quote ? quote.change >= 0 : true;
      const label = displaySymbol(symbol);
      const name = quote ? quote.shortName || quote.name : error ? "Unavailable" : "Loading…";
      return `
        <button type="button" class="gg-stocks-row ${symbol === active ? "is-active" : ""}" data-symbol="${esc(symbol)}">
          <span class="gg-stocks-row-meta">
            <strong>${esc(label)}</strong>
            <small>${esc(name)}</small>
          </span>
          <svg class="gg-stocks-spark" viewBox="0 0 60 28" preserveAspectRatio="none" aria-hidden="true">
            ${sparklinePath(quote?.history, up)}
          </svg>
          <span class="gg-stocks-row-quote">
            <b>${quote ? money(quote.price) : "—"}</b>
            <em class="${up ? "up" : "down"}">${quote ? signedPercent(quote.changePercent) : error ? "Err" : "…"}</em>
          </span>
        </button>
      `;
    }).join("") || `<div class="gg-stocks-empty">No symbols match</div>`;

    if (loading) statusEl.textContent = "Updating…";
    else if (quotes.size) statusEl.textContent = "Real Time Price";
    else statusEl.textContent = "Real Time Price";
  }

  function statsMarkup(quote) {
    const s = quote.stats || emptyStats();
    const cells = [
      ["Open", dash(s.open, money)],
      ["High", dash(s.high, money)],
      ["Low", dash(s.low, money)],
      ["Vol", dash(s.volume, compactNumber)],
      ["P/E", dash(s.pe, (v) => v.toFixed(2))],
      ["Mkt Cap", dash(s.marketCap, compactNumber)],
      ["52W H", dash(s.fiftyTwoWeekHigh, money)],
      ["52W L", dash(s.fiftyTwoWeekLow, money)],
      ["Avg Vol", dash(s.avgVolume, compactNumber)],
      ["Yield", s.yield == null ? "—" : `${s.yield.toFixed(2)}%`],
      ["Beta", dash(s.beta, (v) => v.toFixed(2))],
      ["EPS", dash(s.eps, (v) => v.toFixed(2))],
    ];
    const cols = [[], [], [], []];
    cells.forEach((cell, index) => cols[Math.floor(index / 3)].push(cell));
    return cols.map((col) => `
      <div class="gg-stocks-stats-col">
        ${col.map(([label, value]) => `
          <div class="gg-stocks-stat">
            <span>${label}</span>
            <strong>${value}</strong>
          </div>
        `).join("")}
      </div>
    `).join("");
  }

  function newsMarkup() {
    return NEWS_CARDS.map((card) => `
      <article class="gg-stocks-news-card">
        <div class="gg-stocks-news-body">
          <div class="gg-stocks-news-source">
            <span class="gg-stocks-news-logo">${esc(card.source.charAt(0))}</span>
            <span>${esc(card.source)}</span>
            ${card.badge ? `<span class="gg-stocks-news-badge">${esc(card.badge)}</span>` : ""}
          </div>
          <h4>${esc(card.headline)}</h4>
          <div class="gg-stocks-news-meta">
            <time>${esc(card.ago)}</time>
            <button type="button" class="gg-stocks-news-more" aria-label="More">···</button>
          </div>
        </div>
        <div class="gg-stocks-news-thumb" style="background:${card.thumb}"></div>
      </article>
    `).join("");
  }

  function bindChartInteractions(canvas, quote) {
    if (!canvas || !quote) return;
    const onMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * canvas.width / (window.devicePixelRatio || 1);
      if (!chartPoints.length) return;
      let best = 0;
      let bestDist = Infinity;
      chartPoints.forEach((point, index) => {
        const dist = Math.abs(point.x - x);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      if (best !== hoverIndex) {
        hoverIndex = best;
        chartPoints = drawChart(canvas, quote, hoverIndex) || chartPoints;
      }
    };
    const onLeave = () => {
      hoverIndex = -1;
      chartPoints = drawChart(canvas, quote, -1) || [];
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
  }

  function renderDetail() {
    const quote = quotes.get(active);
    const error = errors.get(active);
    const label = displaySymbol(active);

    if (!quote && error) {
      detailEl.innerHTML = `
        <div class="gg-stocks-detail-toolbar">
          <div class="gg-stocks-toolbar-spacer"></div>
          <div class="gg-stocks-toolbar-pills">
            <button type="button" data-add title="Add symbol">+</button>
          </div>
        </div>
        <div class="gg-stocks-error">
          <h3>Could not load ${esc(label)}</h3>
          <p>${esc(error.message)}</p>
          <button type="button" data-refresh>Try Again</button>
        </div>
      `;
      return;
    }

    if (!quote) {
      detailEl.innerHTML = `
        <div class="gg-stocks-detail-toolbar">
          <div class="gg-stocks-toolbar-spacer"></div>
          <div class="gg-stocks-toolbar-pills">
            <button type="button" class="gg-stocks-icon-btn" disabled aria-label="Share">
              <svg viewBox="0 0 20 20" width="14" height="14"><path d="M10 3v9M6.5 6.5L10 3l3.5 3.5M4 12v3.5A1.5 1.5 0 005.5 17h9a1.5 1.5 0 001.5-1.5V12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button type="button" class="gg-stocks-icon-btn" disabled aria-label="More">···</button>
            <button type="button" class="gg-stocks-icon-btn" data-add aria-label="Add">+</button>
          </div>
        </div>
        <div class="gg-stocks-loading">
          <div class="gg-stocks-spinner"></div>
          <h3>Loading ${esc(label)}</h3>
        </div>
      `;
      return;
    }

    const up = quote.change >= 0;
    const chgClass = up ? "up" : "down";
    const tabs = watchlist.map((symbol) => `
      <button type="button" class="gg-stocks-tab ${symbol === active ? "is-active" : ""}" data-tab="${esc(symbol)}">${esc(displaySymbol(symbol))}</button>
    `).join("");
    const ranges = RANGES.map((item) => `
      <button type="button" class="gg-stocks-range ${item.id === rangeId ? "is-active" : ""}" data-range="${item.id}">${item.id}</button>
    `).join("");

    detailEl.innerHTML = `
      <div class="gg-stocks-detail-toolbar">
        <div class="gg-stocks-tabs" data-tabs>${tabs}</div>
        <div class="gg-stocks-toolbar-pills">
          <button type="button" class="gg-stocks-icon-btn" data-share aria-label="Share" title="Share">
            <svg viewBox="0 0 20 20" width="14" height="14"><path d="M10 3v9M6.5 6.5L10 3l3.5 3.5M4 12v3.5A1.5 1.5 0 005.5 17h9a1.5 1.5 0 001.5-1.5V12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button type="button" class="gg-stocks-icon-btn" data-more aria-label="More" title="More">
            <svg viewBox="0 0 20 20" width="16" height="16"><circle cx="5" cy="10" r="1.4"/><circle cx="10" cy="10" r="1.4"/><circle cx="15" cy="10" r="1.4"/></svg>
          </button>
          <button type="button" class="gg-stocks-icon-btn" data-add aria-label="Add symbol" title="Add">+</button>
        </div>
      </div>

      <div class="gg-stocks-detail-scroll">
        <header class="gg-stocks-header">
          <div class="gg-stocks-header-left">
            <h1><span class="gg-stocks-symbol">${esc(label)}</span> <span class="gg-stocks-name">${esc(quote.name)}</span></h1>
            <p class="gg-stocks-exchange">${esc(quote.exchange)} · ${esc(quote.currency || "USD")}</p>
          </div>
          <div class="gg-stocks-header-right">
            <div class="gg-stocks-price-row">
              <span class="gg-stocks-price">${money(quote.price)}</span>
              <span class="gg-stocks-pct ${chgClass}">${signedPercent(quote.changePercent)}</span>
            </div>
            <p class="gg-stocks-range-label">${rangeLoading ? "Loading…" : esc(quote.rangeLabel || "Today")}</p>
          </div>
        </header>

        <div class="gg-stocks-ranges" data-ranges>${ranges}</div>

        <div class="gg-stocks-chart-wrap">
          <canvas data-chart></canvas>
        </div>

        <div class="gg-stocks-stats" data-stats>
          ${statsMarkup(quote)}
        </div>

        <a class="gg-stocks-yahoo-link" href="${yahooFinanceUrl(active)}" target="_blank" rel="noopener noreferrer">
          See More Data from Yahoo Finance <span>›</span>
        </a>

        <section class="gg-stocks-news">
          <div class="gg-stocks-news-rail">${newsMarkup()}</div>
        </section>
      </div>

      <div class="gg-stocks-more-menu" data-more-menu hidden>
        <button type="button" data-remove-active ${watchlist.length <= 1 ? "disabled" : ""}>Remove ${esc(label)}</button>
        <button type="button" data-refresh>Refresh Quotes</button>
      </div>
    `;

    const canvas = detailEl.querySelector("[data-chart]");
    requestAnimationFrame(() => {
      hoverIndex = -1;
      chartPoints = drawChart(canvas, quote, -1) || [];
      bindChartInteractions(canvas, quote);
    });
  }

  function render() {
    renderList();
    renderDetail();
  }

  async function refreshQuotes(options = {}) {
    const { onlyActive = false, keepRange = true } = options;
    if (!keepRange) rangeId = "1D";
    loading = true;
    renderList();
    if (!onlyActive) renderDetail();
    const symbols = onlyActive ? [active] : [...watchlist];
    await Promise.all(symbols.map(async (symbol) => {
      try {
        const useRange = symbol === active ? rangeId : "1D";
        const quote = await fetchQuote(symbol, useRange);
        quotes.set(symbol, quote);
        errors.delete(symbol);
      } catch (error) {
        console.warn(`Quote failed for ${symbol}`, error);
        errors.set(symbol, error);
      }
      if (symbol === active) render();
      else renderList();
    }));
    loading = false;
    rangeLoading = false;
    render();
  }

  async function loadActiveRange(nextRange) {
    rangeId = nextRange;
    rangeLoading = true;
    renderDetail();
    try {
      const quote = await fetchQuote(active, rangeId);
      quotes.set(active, quote);
      errors.delete(active);
    } catch (error) {
      console.warn(`Range fetch failed for ${active}`, error);
      errors.set(active, error);
    }
    rangeLoading = false;
    render();
  }

  function promptAddSymbol() {
    const value = window.prompt("Add symbol", "");
    if (value == null) return;
    const symbol = normalizeSymbol(value);
    if (!symbol) return;
    if (!watchlist.includes(symbol)) {
      watchlist.push(symbol);
      persist();
    }
    active = symbol;
    rangeId = "1D";
    render();
    refreshQuotes({ onlyActive: true });
  }

  root.querySelector("[data-symbol-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const symbol = normalizeSymbol(searchInput.value);
    if (!symbol) return;
    if (!watchlist.includes(symbol)) {
      watchlist.push(symbol);
      persist();
    }
    active = symbol;
    rangeId = "1D";
    searchQuery = "";
    searchInput.value = "";
    render();
    refreshQuotes({ onlyActive: true });
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderList();
  });

  listEl.addEventListener("click", (event) => {
    const row = event.target.closest("[data-symbol]");
    if (!row) return;
    active = row.dataset.symbol;
    rangeId = "1D";
    hoverIndex = -1;
    render();
    if (!quotes.has(active) || quotes.get(active)?.rangeId !== "1D") {
      refreshQuotes({ onlyActive: true });
    }
  });

  detailEl.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-tab]");
    if (tab) {
      active = tab.dataset.tab;
      rangeId = "1D";
      hoverIndex = -1;
      render();
      if (!quotes.has(active) || quotes.get(active)?.rangeId !== "1D") {
        refreshQuotes({ onlyActive: true });
      }
      return;
    }

    const rangeBtn = event.target.closest("[data-range]");
    if (rangeBtn) {
      const next = rangeBtn.dataset.range;
      if (next && next !== rangeId) loadActiveRange(next);
      return;
    }

    if (event.target.closest("[data-add]")) {
      promptAddSymbol();
      return;
    }

    if (event.target.closest("[data-refresh]")) {
      refreshQuotes();
      return;
    }

    if (event.target.closest("[data-share]")) {
      const quote = quotes.get(active);
      const text = quote
        ? `${displaySymbol(active)} ${money(quote.price)} (${signedPercent(quote.changePercent)})`
        : displaySymbol(active);
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(() => {});
      return;
    }

    if (event.target.closest("[data-more]")) {
      const menu = detailEl.querySelector("[data-more-menu]");
      if (menu) menu.hidden = !menu.hidden;
      return;
    }

    if (event.target.closest("[data-remove-active]")) {
      if (watchlist.length <= 1) return;
      const symbol = active;
      watchlist = watchlist.filter((item) => item !== symbol);
      quotes.delete(symbol);
      errors.delete(symbol);
      active = watchlist[0];
      rangeId = "1D";
      persist();
      render();
      refreshQuotes({ onlyActive: true });
    }
  });

  const onResize = () => {
    if (!root.isConnected) {
      window.removeEventListener("resize", onResize);
      return;
    }
    const canvas = detailEl.querySelector("[data-chart]");
    const quote = quotes.get(active);
    if (canvas && quote) chartPoints = drawChart(canvas, quote, hoverIndex) || [];
  };
  window.addEventListener("resize", onResize);

  const interval = window.setInterval(() => {
    if (!root.isConnected) {
      window.clearInterval(interval);
      return;
    }
    refreshQuotes();
  }, 60000);

  render();
  refreshQuotes();
}
