import { esc, loadJSON, saveJSON, fetchJSON } from "./shared.js";

const WEATHER_CITIES_KEY = "gg-weather-cities";
const WEATHER_UNIT_KEY = "gg-weather-unit";
const APP_CSS_ID = "gg-maps-weather-stocks-clock-css";
const APP_CSS_HREF = new URL("../../css/apps/maps-weather-stocks-clock.css", import.meta.url).href;
const DEFAULT_CITY = {
  id: "37.7749,-122.4194",
  name: "San Francisco",
  admin1: "California",
  country: "United States",
  latitude: 37.7749,
  longitude: -122.4194,
};

const WEATHER_CODES = {
  0: ["Clear", "SUN"],
  1: ["Mostly clear", "SUN"],
  2: ["Partly cloudy", "PART"],
  3: ["Cloudy", "CLD"],
  45: ["Fog", "FOG"],
  48: ["Rime fog", "FOG"],
  51: ["Light drizzle", "DRZ"],
  53: ["Drizzle", "DRZ"],
  55: ["Heavy drizzle", "DRZ"],
  56: ["Freezing drizzle", "ICE"],
  57: ["Freezing drizzle", "ICE"],
  61: ["Light rain", "RAIN"],
  63: ["Rain", "RAIN"],
  65: ["Heavy rain", "RAIN"],
  66: ["Freezing rain", "ICE"],
  67: ["Freezing rain", "ICE"],
  71: ["Light snow", "SNOW"],
  73: ["Snow", "SNOW"],
  75: ["Heavy snow", "SNOW"],
  77: ["Snow grains", "SNOW"],
  80: ["Rain showers", "RAIN"],
  81: ["Rain showers", "RAIN"],
  82: ["Heavy showers", "RAIN"],
  85: ["Snow showers", "SNOW"],
  86: ["Snow showers", "SNOW"],
  95: ["Thunderstorm", "STORM"],
  96: ["Thunderstorm", "STORM"],
  99: ["Thunderstorm", "STORM"],
};

function ensureAppCss() {
  if (!document.getElementById(APP_CSS_ID)) {
    const link = document.createElement("link");
    link.id = APP_CSS_ID;
    link.rel = "stylesheet";
    link.href = APP_CSS_HREF;
    document.head.appendChild(link);
  }
}

function normalizeCity(city) {
  const latitude = Number(city.latitude);
  const longitude = Number(city.longitude);
  return {
    id: city.id || `${latitude.toFixed(4)},${longitude.toFixed(4)}`,
    name: city.name || "Unknown",
    admin1: city.admin1 || city.admin2 || "",
    country: city.country || "",
    latitude,
    longitude,
  };
}

function citySubtitle(city) {
  return [city.admin1, city.country].filter(Boolean).join(", ");
}

function condition(code) {
  return WEATHER_CODES[code] || ["Mixed conditions", "MIX"];
}

function round(value) {
  return Number.isFinite(value) ? Math.round(value) : "--";
}

function dayName(iso, index) {
  if (index === 0) return "Today";
  return new Date(iso).toLocaleDateString([], { weekday: "short" });
}

function hourName(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric" });
}

function timeName(iso) {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "--";
}

function closestHourlyIndex(data) {
  const target = new Date(data.current?.time || Date.now()).getTime();
  let best = 0;
  let bestDelta = Infinity;
  data.hourly?.time?.forEach((time, index) => {
    const delta = Math.abs(new Date(time).getTime() - target);
    if (delta < bestDelta) {
      best = index;
      bestDelta = delta;
    }
  });
  return best;
}

function gradientFor(code, isDay) {
  const [label] = condition(code);
  if (/rain|drizzle|shower/i.test(label)) return "rain";
  if (/snow|freezing/i.test(label)) return "snow";
  if (/fog|cloud/i.test(label)) return "fog";
  return isDay === 0 ? "night" : "sun";
}

export function mountWeather(root) {
  ensureAppCss();

  let cities = loadJSON(WEATHER_CITIES_KEY, [DEFAULT_CITY]).map(normalizeCity).filter((city) => Number.isFinite(city.latitude) && Number.isFinite(city.longitude));
  if (!cities.length) cities = [DEFAULT_CITY];
  let activeId = cities[0].id;
  let unit = loadJSON(WEATHER_UNIT_KEY, "f") === "c" ? "c" : "f";
  let forecast = null;
  let searchTimer = 0;
  let searchAbort = null;
  let forecastAbort = null;

  root.innerHTML = `
    <div class="gg-mswc gg-weather-app">
      <aside class="gg-mswc-sidebar">
        <div class="gg-app-heading">
          <span class="gg-app-kicker">Weather</span>
          <h2>Forecast</h2>
        </div>
        <form class="gg-search-shell" data-city-form>
          <input data-city-search type="search" autocomplete="off" placeholder="Search city" aria-label="Search city" />
          <button type="submit">Add</button>
        </form>
        <div class="gg-status-line" data-search-status>Open-Meteo geocoding</div>
        <div class="gg-city-results" data-city-results></div>
        <div class="gg-card-title">Favorite Cities</div>
        <div class="gg-city-list" data-city-list></div>
      </aside>
      <main class="gg-weather-main">
        <div class="gg-mswc-toolbar">
          <div>
            <span class="gg-app-kicker">Live Weather</span>
            <h2 data-active-title>Weather</h2>
          </div>
          <div class="gg-toolbar-actions">
            <button data-refresh>Refresh</button>
            <button data-unit>&deg;F</button>
          </div>
        </div>
        <div class="gg-weather-scroll" data-weather-view></div>
      </main>
    </div>
  `;

  const listEl = root.querySelector("[data-city-list]");
  const resultsEl = root.querySelector("[data-city-results]");
  const statusEl = root.querySelector("[data-search-status]");
  const viewEl = root.querySelector("[data-weather-view]");
  const searchInput = root.querySelector("[data-city-search]");

  function temp(celsius) {
    if (!Number.isFinite(celsius)) return "--";
    return unit === "f" ? Math.round((celsius * 9) / 5 + 32) : Math.round(celsius);
  }

  function wind(kmh) {
    if (!Number.isFinite(kmh)) return "--";
    return unit === "f" ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`;
  }

  function persistCities() {
    saveJSON(WEATHER_CITIES_KEY, cities);
  }

  function renderCities() {
    listEl.innerHTML = cities.map((city) => `
      <button class="gg-city-row ${city.id === activeId ? "active" : ""}" data-city="${esc(city.id)}">
        <span>
          <strong>${esc(city.name)}</strong>
          <small>${esc(citySubtitle(city) || `${city.latitude.toFixed(2)}, ${city.longitude.toFixed(2)}`)}</small>
        </span>
        ${cities.length > 1 ? `<em data-remove="${esc(city.id)}">Remove</em>` : ""}
      </button>
    `).join("");
    const active = cities.find((city) => city.id === activeId) || cities[0];
    root.querySelector("[data-active-title]").textContent = active.name;
    root.querySelector("[data-unit]").innerHTML = unit === "f" ? "&deg;F" : "&deg;C";
  }

  function setView(html) {
    viewEl.innerHTML = html;
  }

  function loading(city) {
    setView(`
      <div class="gg-loading-state">
        <div class="gg-spinner"></div>
        <h3>Loading ${esc(city.name)}</h3>
        <p>Contacting Open-Meteo forecast services...</p>
      </div>
    `);
  }

  function errorView(message) {
    setView(`
      <div class="gg-error-state">
        <h3>Weather unavailable</h3>
        <p>${esc(message)}</p>
        <button data-refresh>Try Again</button>
      </div>
    `);
  }

  function renderForecast() {
    if (!forecast) return;
    const { city, data } = forecast;
    const current = data.current || {};
    const hourlyIndex = closestHourlyIndex(data);
    const uv = data.hourly?.uv_index?.[hourlyIndex];
    const precip = data.hourly?.precipitation_probability?.[hourlyIndex];
    const [conditionText, conditionIcon] = condition(current.weather_code);
    const heroTone = gradientFor(current.weather_code, current.is_day);
    const hourly = (data.hourly?.time || []).slice(hourlyIndex, hourlyIndex + 24).map((time, offset) => {
      const index = hourlyIndex + offset;
      const [, icon] = condition(data.hourly.weather_code?.[index]);
      return `
        <div class="gg-hour-card">
          <strong>${offset === 0 ? "Now" : hourName(time)}</strong>
          <span class="gg-weather-token">${icon}</span>
          <b>${temp(data.hourly.temperature_2m?.[index])}&deg;</b>
          <small>${round(data.hourly.precipitation_probability?.[index])}% rain</small>
        </div>
      `;
    }).join("");
    const days = (data.daily?.time || []).slice(0, 10).map((time, index) => {
      const [text, icon] = condition(data.daily.weather_code?.[index]);
      return `
        <div class="gg-day-row">
          <strong>${dayName(time, index)}</strong>
          <span class="gg-weather-token">${icon}</span>
          <span>${esc(text)}</span>
          <b>${temp(data.daily.temperature_2m_max?.[index])}&deg;</b>
          <small>${temp(data.daily.temperature_2m_min?.[index])}&deg;</small>
          <em>${round(data.daily.precipitation_probability_max?.[index])}%</em>
        </div>
      `;
    }).join("");
    setView(`
      <section class="gg-weather-hero gg-weather-${heroTone}">
        <div>
          <h1>${esc(city.name)}</h1>
          <p>${esc(citySubtitle(city) || data.timezone || "")}</p>
          <div class="gg-weather-temp">${temp(current.temperature_2m)}&deg;</div>
          <h2>${esc(conditionText)}</h2>
          <p>H:${temp(data.daily?.temperature_2m_max?.[0])}&deg; L:${temp(data.daily?.temperature_2m_min?.[0])}&deg; - Feels like ${temp(current.apparent_temperature)}&deg;</p>
        </div>
        <div class="gg-weather-orb">${conditionIcon}</div>
      </section>
      <section class="gg-panel-card">
        <div class="gg-card-title">Hourly Forecast</div>
        <div class="gg-hour-strip">${hourly}</div>
      </section>
      <section class="gg-panel-card">
        <div class="gg-card-title">10-Day Forecast</div>
        <div class="gg-day-list">${days}</div>
      </section>
      <section class="gg-weather-details">
        <div class="gg-detail-card"><span>Humidity</span><strong>${round(current.relative_humidity_2m)}%</strong></div>
        <div class="gg-detail-card"><span>Wind</span><strong>${wind(current.wind_speed_10m)}</strong><small>Gusts ${wind(current.wind_gusts_10m)}</small></div>
        <div class="gg-detail-card"><span>UV Index</span><strong>${round(uv)}</strong><small>Daily max ${round(data.daily?.uv_index_max?.[0])}</small></div>
        <div class="gg-detail-card"><span>Precipitation</span><strong>${round(precip)}%</strong><small>${current.precipitation || 0} mm now</small></div>
        <div class="gg-detail-card"><span>Cloud Cover</span><strong>${round(current.cloud_cover)}%</strong></div>
        <div class="gg-detail-card"><span>Sun</span><strong>${timeName(data.daily?.sunrise?.[0])}</strong><small>Sunset ${timeName(data.daily?.sunset?.[0])}</small></div>
      </section>
    `);
  }

  async function loadForecast() {
    const city = cities.find((item) => item.id === activeId) || cities[0];
    activeId = city.id;
    renderCities();
    loading(city);
    forecastAbort?.abort();
    forecastAbort = new AbortController();
    const url = [
      `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}`,
      "current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
      "hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,relative_humidity_2m,wind_speed_10m,uv_index,is_day",
      "daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,wind_speed_10m_max,sunrise,sunset",
      "forecast_days=10",
      "timezone=auto",
    ].join("&");
    try {
      const data = await fetchJSON(url, { signal: forecastAbort.signal });
      forecast = { city, data };
      renderForecast();
    } catch (error) {
      if (error.name === "AbortError") return;
      console.warn("Open-Meteo forecast failed", error);
      errorView("The Open-Meteo forecast request failed. Your saved cities are still available.");
    }
  }

  function renderSearchResults(results) {
    resultsEl.innerHTML = results.length
      ? results.map((city, index) => `
        <button class="gg-city-result" data-result="${index}">
          <strong>${esc(city.name)}</strong>
          <span>${esc([city.admin1, city.country].filter(Boolean).join(", "))}</span>
        </button>
      `).join("")
      : `<div class="gg-empty-note">No matching cities.</div>`;
    resultsEl._items = results.map(normalizeCity);
  }

  async function searchCities(query) {
    const q = query.trim();
    if (q.length < 2) {
      resultsEl.innerHTML = "";
      statusEl.textContent = "Open-Meteo geocoding";
      return;
    }
    searchAbort?.abort();
    searchAbort = new AbortController();
    statusEl.textContent = "Searching cities...";
    try {
      const data = await fetchJSON(`https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&format=json&name=${encodeURIComponent(q)}`, { signal: searchAbort.signal });
      const results = data.results || [];
      renderSearchResults(results);
      statusEl.textContent = results.length ? `${results.length} city result${results.length === 1 ? "" : "s"}` : "No city matches.";
    } catch (error) {
      if (error.name === "AbortError") return;
      console.warn("Open-Meteo geocoding failed", error);
      renderSearchResults([]);
      statusEl.textContent = "City search failed.";
    }
  }

  function addCity(city) {
    const existing = cities.find((item) => item.id === city.id);
    if (!existing) {
      cities.push(city);
      persistCities();
    }
    activeId = city.id;
    searchInput.value = "";
    resultsEl.innerHTML = "";
    loadForecast();
  }

  listEl.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove]");
    if (remove) {
      event.stopPropagation();
      cities = cities.filter((city) => city.id !== remove.dataset.remove);
      if (!cities.length) cities = [DEFAULT_CITY];
      if (!cities.some((city) => city.id === activeId)) activeId = cities[0].id;
      persistCities();
      loadForecast();
      return;
    }
    const row = event.target.closest("[data-city]");
    if (!row) return;
    activeId = row.dataset.city;
    loadForecast();
  });

  resultsEl.addEventListener("click", (event) => {
    const row = event.target.closest("[data-result]");
    if (!row) return;
    const city = resultsEl._items?.[Number(row.dataset.result)];
    if (city) addCity(city);
  });

  root.querySelector("[data-city-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const first = resultsEl._items?.[0];
    if (first) addCity(first);
    else searchCities(searchInput.value);
  });

  searchInput.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => searchCities(searchInput.value), 300);
  });

  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-unit]")) {
      unit = unit === "f" ? "c" : "f";
      saveJSON(WEATHER_UNIT_KEY, unit);
      renderCities();
      renderForecast();
    }
    if (event.target.closest("[data-refresh]")) loadForecast();
  });

  renderCities();
  loadForecast();
}
