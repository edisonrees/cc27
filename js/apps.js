export function mountFinder(root) {
  root.innerHTML = `
    <aside class="window-sidebar">
      <div class="sidebar-section">
        <div class="sidebar-label">Favorites</div>
        <button class="sidebar-item active"><span class="si" style="background:#0a84ff">🏠</span> Recents</button>
        <button class="sidebar-item"><span class="si" style="background:#30d158">📄</span> Documents</button>
        <button class="sidebar-item"><span class="si" style="background:#ff9f0a">⬇</span> Downloads</button>
        <button class="sidebar-item"><span class="si" style="background:#bf5af2">🖼</span> Desktop</button>
        <button class="sidebar-item"><span class="si" style="background:#ff375f">🎵</span> Music</button>
      </div>
      <div class="sidebar-section">
        <div class="sidebar-label">iCloud</div>
        <button class="sidebar-item"><span class="si" style="background:#64d2ff">☁</span> iCloud Drive</button>
        <button class="sidebar-item"><span class="si" style="background:#ffd60a">🗒</span> Notes</button>
      </div>
      <div class="sidebar-section">
        <div class="sidebar-label">Locations</div>
        <button class="sidebar-item"><span class="si" style="background:#8e8e93">💻</span> Macintosh HD</button>
      </div>
    </aside>
    <div class="window-content">
      <div class="finder-grid" id="finder-grid"></div>
    </div>
  `;

  const files = [
    { name: "Golden Gate.pdf", icon: "📄" },
    { name: "Liquid Glass", icon: "📁" },
    { name: "WWDC26 Keynote", icon: "🎞" },
    { name: "Bridge Sunset.heic", icon: "🖼" },
    { name: "Projects", icon: "📁" },
    { name: "Siri AI Notes", icon: "📝" },
    { name: "Screenshots", icon: "📁" },
    { name: "readme.md", icon: "📄" },
  ];

  const grid = root.querySelector("#finder-grid");
  grid.innerHTML = files
    .map(
      (f) => `
    <button class="finder-file">
      <div class="fi">${f.icon}</div>
      <span>${f.name}</span>
    </button>`
    )
    .join("");

  grid.querySelectorAll(".finder-file").forEach((el) => {
    el.addEventListener("click", () => {
      grid.querySelectorAll(".finder-file").forEach((x) => x.classList.remove("selected"));
      el.classList.add("selected");
    });
  });

  root.querySelectorAll(".sidebar-item").forEach((item) => {
    item.addEventListener("click", () => {
      root.querySelectorAll(".sidebar-item").forEach((x) => x.classList.remove("active"));
      item.classList.add("active");
    });
  });
}

export function mountSafari(root) {
  const pages = {
    start: `
      <div class="safari-start">
        <div class="safari-hero">
          <h1>macOS 27 Golden Gate</h1>
          <p>Refined Liquid Glass. Clearer contrast. A calmer Mac.</p>
        </div>
        <div class="safari-cards">
          <button class="safari-card" data-page="design">
            <div class="emoji">💎</div>
            <h3>Liquid Glass 2</h3>
            <p>Uniform refraction, darkened edges, brighter speculars.</p>
          </button>
          <button class="safari-card" data-page="siri">
            <div class="emoji">◎</div>
            <h3>Siri AI</h3>
            <p>Conversational assistant with personal context.</p>
          </button>
          <button class="safari-card" data-page="bridge">
            <div class="emoji">🌉</div>
            <h3>Named for the Gate</h3>
            <p>San Francisco fog, steel, and sunset orange.</p>
          </button>
          <button class="safari-card" data-page="controls">
            <div class="emoji">🎚</div>
            <h3>Your Glass</h3>
            <p>Dial Liquid Glass from clear to fully tinted.</p>
          </button>
        </div>
      </div>`,
    design: article(
      "Design refinements",
      "Apple · macOS Golden Gate",
      `Updates to Liquid Glass ensure exceptional readability with more uniform refraction and improved contrast. Uniform toolbars, edge-to-edge sidebars, and updated window shapes deliver a more refined design.
       <br/><br/>
       Corners are intentionally less dramatic than Tahoe. Active windows read more clearly thanks to sidebar structure, opacity, and shadow hierarchy.
       <br/><br/>
       This web recreation explores that language creatively — inspired by official documentation, not a pixel-for-pixel dump of another simulator.`
    ),
    siri: article(
      "Just ask Siri AI",
      "Apple Intelligence",
      `Siri AI is a conversational assistant with expanded intelligence. Ask open-ended questions, brainstorm, and keep chats in a dedicated Siri app that continues across devices.
       <br/><br/>
       Visual Intelligence lets you learn more about virtually anything onscreen. Writing tools meet you wherever you type.`
    ),
    bridge: article(
      "Why Golden Gate",
      "WWDC 2026",
      `Golden Gate nods to the bridge that frames San Francisco Bay — steel, fog, and warm light. The system wallpaper language leans into that atmosphere: amber towers against cool bay blue, mist lifting off the water.
       <br/><br/>
       This clone paints that mood in CSS and SVG, then layers a living desktop on top.`
    ),
    controls: article(
      "Liquid Glass slider",
      "System Settings → Appearance",
      `A system-wide slider lets you customize how Liquid Glass looks — from ultraclear to fully tinted. Open Control Center or System Settings in this demo and drag the Liquid Glass control to feel the material shift in real time.`
    ),
  };

  function article(title, meta, body) {
    return `<div class="safari-article"><button class="sidebar-item" data-page="start" style="width:auto;margin-bottom:16px">← Start Page</button><h1>${title}</h1><div class="meta">${meta}</div><p>${body}</p></div>`;
  }

  root.innerHTML = `
    <div class="window-content safari-page" style="display:flex;flex-direction:column">
      <div class="window-toolbar safari-toolbar" style="position:sticky;top:0;z-index:2;border-radius:0;cursor:default;height:44px">
        <div class="safari-nav">
          <button data-nav="back" title="Back">‹</button>
          <button data-nav="fwd" title="Forward">›</button>
        </div>
        <input class="safari-url" value="apple.com/os/macos" spellcheck="false" />
      </div>
      <div class="safari-scroll" style="flex:1;overflow:auto" data-page-root></div>
    </div>
  `;

  // Move toolbar into window toolbar slot would be complex; keep in-content chrome
  const pageRoot = root.querySelector("[data-page-root]");
  const url = root.querySelector(".safari-url");
  let history = ["start"];
  let idx = 0;

  const show = (key, push = true) => {
    if (!pages[key]) return;
    if (push) {
      history = history.slice(0, idx + 1);
      history.push(key);
      idx = history.length - 1;
    }
    pageRoot.innerHTML = pages[key];
    url.value =
      key === "start"
        ? "apple.com/os/macos"
        : `apple.com/os/macos/${key}`;
    pageRoot.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => show(btn.getAttribute("data-page")));
    });
  };

  root.querySelector('[data-nav="back"]').addEventListener("click", () => {
    if (idx > 0) {
      idx -= 1;
      show(history[idx], false);
    }
  });
  root.querySelector('[data-nav="fwd"]').addEventListener("click", () => {
    if (idx < history.length - 1) {
      idx += 1;
      show(history[idx], false);
    }
  });

  show("start", false);
  history = ["start"];
  idx = 0;
}

export function mountSettings(root, { onGlassChange }) {
  root.innerHTML = `
    <aside class="window-sidebar">
      <div class="sidebar-section">
        <div class="sidebar-label">System</div>
        <button class="sidebar-item active" data-pane="appearance"><span class="si" style="background:#bf5af2">◐</span> Appearance</button>
        <button class="sidebar-item" data-pane="desktop"><span class="si" style="background:#0a84ff">🖥</span> Desktop & Dock</button>
        <button class="sidebar-item" data-pane="siri"><span class="si" style="background:#5e5ce6">◎</span> Siri AI</button>
        <button class="sidebar-item" data-pane="about"><span class="si" style="background:#8e8e93">ⓘ</span> General</button>
      </div>
    </aside>
    <div class="window-content settings-content" data-settings-pane></div>
  `;

  const pane = root.querySelector("[data-settings-pane]");

  const panes = {
    appearance: () => {
      pane.innerHTML = `
        <div class="settings-pane">
          <h2>Appearance</h2>
          <p class="lead">Refine Liquid Glass for desktop readability — Golden Gate’s signature control.</p>
          <div class="settings-group">
            <div class="settings-row" style="flex-direction:column;align-items:stretch">
              <div class="label">Liquid Glass</div>
              <div class="desc">From ultraclear refraction to fully tinted material</div>
              <div class="glass-slider-row" style="margin-top:12px">
                <span>Clear</span>
                <input type="range" min="0" max="100" value="${Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--glass-intensity')) * 100) || 42}" data-glass />
                <span>Tinted</span>
              </div>
              <div class="glass-demo liquid-glass" style="margin-top:14px"><span class="liquid-glass">Preview material</span></div>
            </div>
          </div>
          <div class="settings-group">
            <div class="settings-row">
              <div><div class="label">Dark Mode</div><div class="desc">Always on in this preview</div></div>
              <button class="toggle on" data-toggle></button>
            </div>
            <div class="settings-row">
              <div><div class="label">Accent Color</div><div class="desc">Multicolor / Blue</div></div>
              <span style="width:18px;height:18px;border-radius:50%;background:var(--accent)"></span>
            </div>
            <div class="settings-row">
              <div><div class="label">Show scroll bars</div></div>
              <button class="toggle" data-toggle></button>
            </div>
          </div>
        </div>`;
      const slider = pane.querySelector("[data-glass]");
      slider.addEventListener("input", () => onGlassChange(+slider.value));
    },
    desktop: () => {
      pane.innerHTML = `
        <div class="settings-pane">
          <h2>Desktop & Dock</h2>
          <p class="lead">Dock magnification, menu bar, and Stage Manager-style calm.</p>
          <div class="settings-group">
            <div class="settings-row"><div class="label">Magnification</div><button class="toggle on" data-toggle></button></div>
            <div class="settings-row"><div class="label">Show recent applications in Dock</div><button class="toggle" data-toggle></button></div>
            <div class="settings-row"><div class="label">Automatically hide and show the menu bar</div><button class="toggle" data-toggle></button></div>
          </div>
        </div>`;
    },
    siri: () => {
      pane.innerHTML = `
        <div class="settings-pane">
          <h2>Siri AI</h2>
          <p class="lead">Conversational intelligence with personal context — coming later this year in English.</p>
          <div class="settings-group">
            <div class="settings-row"><div class="label">Listen for “Siri”</div><button class="toggle on" data-toggle></button></div>
            <div class="settings-row"><div class="label">Allow Siri when locked</div><button class="toggle" data-toggle></button></div>
            <div class="settings-row"><div><div class="label">Siri voice</div><div class="desc">Expressivity & pace</div></div><span style="color:var(--text-muted);font-size:12px">Custom</span></div>
          </div>
        </div>`;
    },
    about: () => {
      pane.innerHTML = `
        <div class="about-hero">
          <div class="chip"></div>
          <h2>macOS Golden Gate</h2>
          <p style="color:var(--text-dim)">Version 27.0 (Web Preview)</p>
          <div class="about-meta settings-group">
            <div class="settings-row"><span class="label">Chip</span><span>Apple silicon (simulated)</span></div>
            <div class="settings-row"><span class="label">Memory</span><span>Browser heap</span></div>
            <div class="settings-row"><span class="label">Startup Disk</span><span>Golden Gate OS</span></div>
            <div class="settings-row"><span class="label">Serial</span><span>GG-WEB-2026</span></div>
          </div>
        </div>`;
    },
  };

  const activate = (name) => {
    root.querySelectorAll(".sidebar-item").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-pane") === name);
    });
    panes[name]?.();
    pane.querySelectorAll("[data-toggle]").forEach((t) => {
      t.addEventListener("click", () => t.classList.toggle("on"));
    });
  };

  root.querySelectorAll("[data-pane]").forEach((btn) => {
    btn.addEventListener("click", () => activate(btn.getAttribute("data-pane")));
  });

  activate("appearance");
}

export function mountNotes(root) {
  const notes = [
    {
      title: "Liquid Glass notes",
      body: "Edge-to-edge sidebars. Uniform toolbars. Corner radius ~12px. Darkened edge + specular highlight = depth without muddying text.",
      date: "Today, 2:14 AM",
    },
    {
      title: "WWDC checklist",
      body: "Siri AI app · Visual Intelligence · Safari tab topics · Passwords autofix · Image Playground posters",
      date: "Yesterday",
    },
    {
      title: "Bridge light study",
      body: "Sunset amber #e8894a against bay #1a3a52. Fog veil at 35% opacity. Keep brand (Golden Gate) as the hero signal on lock screen.",
      date: "Monday",
    },
  ];

  root.innerHTML = `
    <aside class="window-sidebar" style="width:240px">
      <div class="sidebar-label">iCloud</div>
      <div class="notes-list" data-list></div>
    </aside>
    <div class="window-content">
      <div class="notes-editor">
        <input class="title" data-title />
        <div class="date" data-date></div>
        <textarea data-body spellcheck="true"></textarea>
      </div>
    </div>
  `;

  const list = root.querySelector("[data-list]");
  const title = root.querySelector("[data-title]");
  const date = root.querySelector("[data-date]");
  const body = root.querySelector("[data-body]");
  let current = 0;

  const renderList = () => {
    list.innerHTML = notes
      .map(
        (n, i) => `
      <button class="note-item ${i === current ? "active" : ""}" data-i="${i}">
        <h4>${n.title}</h4>
        <p>${n.body}</p>
      </button>`
      )
      .join("");
    list.querySelectorAll(".note-item").forEach((el) => {
      el.addEventListener("click", () => {
        current = +el.dataset.i;
        load();
        renderList();
      });
    });
  };

  const load = () => {
    const n = notes[current];
    title.value = n.title;
    date.textContent = n.date;
    body.value = n.body;
  };

  title.addEventListener("input", () => {
    notes[current].title = title.value;
    renderList();
  });
  body.addEventListener("input", () => {
    notes[current].body = body.value;
    renderList();
  });

  load();
  renderList();
}

export { mountCalculator } from "./apps/calculator.js";

export function mountMusic(root) {
  root.innerHTML = `
    <div class="music-now">
      <div class="music-art"></div>
      <div class="music-meta">
        <h3>Fog Over the Strait</h3>
        <p>Golden Gate Ensemble · Liquid Sessions</p>
      </div>
      <div class="music-bar"><span></span></div>
      <div class="music-controls">
        <button title="Previous">⏮</button>
        <button title="Play/Pause" style="font-size:28px">⏯</button>
        <button title="Next">⏭</button>
      </div>
    </div>
  `;
}

export { mountTerminal } from "./apps/terminal.js";

export function mountSiriApp(root) {
  root.innerHTML = `
    <div class="window-content" style="padding:24px;display:flex;flex-direction:column;gap:14px;background:radial-gradient(circle at 50% 0%, rgba(94,92,230,.25), transparent 55%),#141824">
      <div style="text-align:center;padding:12px 0 8px">
        <div style="width:56px;height:56px;border-radius:50%;margin:0 auto 12px;background:conic-gradient(#64d2ff,#5e5ce6,#bf5af2,#ff375f,#64d2ff);box-shadow:0 0 30px rgba(100,210,255,.4)"></div>
        <h2 style="font-size:20px;font-weight:650">Siri AI</h2>
        <p style="color:var(--text-dim);font-size:13px;margin-top:4px">Truly helpful. Truly yours.</p>
      </div>
      <div data-chat style="flex:1;overflow:auto;display:flex;flex-direction:column;gap:10px;min-height:180px"></div>
      <div class="siri-chip liquid-glass" style="width:100%">
        <input data-siri-app placeholder="Ask anything…" />
        <button data-send>Ask</button>
      </div>
    </div>
  `;

  const chat = root.querySelector("[data-chat]");
  const input = root.querySelector("[data-siri-app]");
  const send = root.querySelector("[data-send]");

  const reply = (q) => {
    const lower = q.toLowerCase();
    if (lower.includes("glass") || lower.includes("liquid"))
      return "Liquid Glass in Golden Gate prioritizes readability: uniform refraction, a tint slider, edge-to-edge sidebars, and consistent window radii.";
    if (lower.includes("bridge") || lower.includes("name"))
      return "Golden Gate is named for the bridge spanning the San Francisco Bay — fog, steel, and warm coastal light.";
    if (lower.includes("safari"))
      return "Safari in macOS 27 groups tabs by topic and can notify you when a page changes — price drops, restocks, and more.";
    if (lower.includes("hello") || lower.includes("hi"))
      return "Hi — I'm Siri AI in this Golden Gate preview. Ask about design, apps, or the bridge.";
    return `Thinking about “${q}” — in this preview I can talk through Golden Gate design, Liquid Glass, and Apple Intelligence highlights from the public docs.`;
  };

  const push = (role, text) => {
    const el = document.createElement("div");
    el.className = "liquid-glass";
    el.style.cssText = `padding:10px 12px;border-radius:12px;font-size:13px;line-height:1.45;align-self:${role === "user" ? "flex-end" : "flex-start"};max-width:90%;${role === "user" ? "background:rgba(10,132,255,.35)" : ""}`;
    el.textContent = text;
    chat.appendChild(el);
    chat.scrollTop = 9999;
  };

  const ask = () => {
    const q = input.value.trim();
    if (!q) return;
    push("user", q);
    input.value = "";
    setTimeout(() => push("siri", reply(q)), 420);
  };

  send.addEventListener("click", ask);
  input.addEventListener("keydown", (e) => e.key === "Enter" && ask());
  push("siri", "What can I help you with today?");
}
