/**
 * Hey Cursor — always-on wake-word listener for Golden Gate OS.
 * Wake: "hey cursor" / "okay cursor" / "hi cursor"
 * Then: run a hardcoded action from the phrase that follows.
 */

import { loadJSON, saveJSON } from "../apps/shared.js";
import { APPS } from "../apps-meta.js";

const STORE_KEY = "gg-hey-cursor-v1";
const WAKE_RE = /\b(?:hey|ok|okay|hi|yo)\s+cursor\b/i;
const STYLE_ID = "gg-hey-cursor-css";

const DEFAULTS = {
  consented: false,
  enabled: true,
  wakeCount: 0,
  lastHeard: "",
};

function getStore() {
  return { ...DEFAULTS, ...loadJSON(STORE_KEY, {}) };
}

function setStore(patch) {
  const next = { ...getStore(), ...patch };
  saveJSON(STORE_KEY, next);
  return next;
}

function ensureCss() {
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = `
.gg-hc-prompt {
  position: fixed; inset: 0; z-index: 10050;
  display: grid; place-items: center;
  background: rgba(8, 12, 20, 0.55);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  padding: 24px;
}
.gg-hc-card {
  width: min(440px, 92vw);
  border-radius: 18px;
  padding: 22px 22px 18px;
  background: rgba(36, 40, 48, 0.92);
  border: 0.5px solid rgba(255,255,255,0.22);
  box-shadow: 0 24px 64px rgba(0,0,0,0.45), inset 0 0.5px 0 rgba(255,255,255,0.35);
  color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Manrope", sans-serif;
}
.gg-hc-card h2 {
  margin: 0 0 8px; font-size: 20px; font-weight: 650; letter-spacing: -0.02em;
}
.gg-hc-card p {
  margin: 0 0 10px; font-size: 13px; line-height: 1.45; color: rgba(245,247,250,0.78);
}
.gg-hc-card .why {
  margin: 12px 0 16px; padding: 10px 12px; border-radius: 10px;
  background: rgba(10,132,255,0.14); border: 0.5px solid rgba(10,132,255,0.28);
  font-size: 12.5px; color: rgba(245,247,250,0.9); line-height: 1.4;
}
.gg-hc-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
.gg-hc-actions button {
  height: 32px; padding: 0 14px; border-radius: 8px; border: 0; cursor: pointer;
  font-size: 13px; font-weight: 560;
}
.gg-hc-actions .deny { background: rgba(255,255,255,0.1); color: #fff; }
.gg-hc-actions .allow { background: #0a84ff; color: #fff; }
.gg-hc-hud {
  position: fixed; left: 50%; bottom: 88px; transform: translateX(-50%);
  z-index: 10040; min-width: 220px; max-width: min(520px, 90vw);
  padding: 10px 16px; border-radius: 999px;
  background: rgba(28, 32, 40, 0.78);
  border: 0.5px solid rgba(255,255,255,0.28);
  box-shadow: 0 12px 36px rgba(0,0,0,0.35), inset 0 0.5px 0 rgba(255,255,255,0.4);
  color: #fff; font-size: 13px; font-weight: 500;
  display: flex; align-items: center; gap: 10px;
  pointer-events: none; opacity: 0; transition: opacity .18s ease;
}
.gg-hc-hud.show { opacity: 1; }
.gg-hc-hud .dot {
  width: 10px; height: 10px; border-radius: 50%; background: #ff453a;
  box-shadow: 0 0 0 0 rgba(255,69,58,0.55);
  animation: gg-hc-pulse 1.2s ease-out infinite;
}
.gg-hc-hud.listening .dot { background: #30d158; }
.gg-hc-hud.armed .dot { background: #0a84ff; }
@keyframes gg-hc-pulse {
  0% { box-shadow: 0 0 0 0 rgba(255,69,58,0.5); }
  70% { box-shadow: 0 0 0 10px rgba(255,69,58,0); }
  100% { box-shadow: 0 0 0 0 rgba(255,69,58,0); }
}
.gg-hc-chip {
  position: fixed; top: 36px; right: 14px; z-index: 210;
  height: 22px; padding: 0 8px; border-radius: 6px;
  font-size: 11px; font-weight: 600; letter-spacing: 0.01em;
  background: rgba(0,0,0,0.28); color: rgba(255,255,255,0.85);
  border: 0.5px solid rgba(255,255,255,0.18);
  display: none; align-items: center; gap: 5px; cursor: pointer;
  pointer-events: auto;
}
.gg-hc-chip.on { display: inline-flex; }
.gg-hc-chip .m { width: 7px; height: 7px; border-radius: 50%; background: #30d158; }
.gg-hc-chip.off .m { background: #8e8e93; }
`;
  document.head.appendChild(el);
}

function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s./:+%-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripWake(transcript) {
  return normalize(transcript).replace(/^(?:hey|ok|okay|hi|yo)\s+cursor\s*/i, "").trim();
}

/** @param {string} text @param {RegExp[]} patterns */
function matchAny(text, patterns) {
  return patterns.some((re) => re.test(text));
}

/**
 * Build a fuck-load of hardcoded voice actions.
 * @param {object} api
 */
function buildActions(api) {
  /** @type {{ id: string, patterns: RegExp[], run: (m: RegExpMatchArray|null, raw: string) => string|void }[]} */
  const actions = [];

  const add = (id, patterns, run) => actions.push({ id, patterns, run });

  // —— Open every app (many phrasings) ——
  const openAliases = {
    finder: ["finder", "files", "file manager"],
    launchpad: ["launchpad", "launch pad", "app grid"],
    safari: ["safari", "browser", "web browser", "internet"],
    mail: ["mail", "email", "e mail"],
    facetime: ["facetime", "face time", "video call"],
    messages: ["messages", "imessage", "i message", "texts", "chats"],
    maps: ["maps", "map", "apple maps"],
    photos: ["photos", "pictures", "photo library"],
    contacts: ["contacts", "address book", "people"],
    calendar: ["calendar", "schedule", "agenda"],
    reminders: ["reminders", "todo", "to do", "tasks"],
    notes: ["notes", "note"],
    freeform: ["freeform", "whiteboard", "board"],
    keynote: ["keynote", "presentation", "slides"],
    numbers: ["numbers", "spreadsheet"],
    pages: ["pages", "word processor", "document editor"],
    music: ["music", "apple music", "songs"],
    podcasts: ["podcasts", "podcast"],
    tv: ["tv", "apple tv", "videos"],
    appstore: ["app store", "appstore", "store"],
    settings: ["settings", "system settings", "preferences", "system preferences"],
    weather: ["weather", "forecast"],
    stocks: ["stocks", "stock market", "shares"],
    calculator: ["calculator", "calc"],
    terminal: ["terminal", "shell", "command line", "console"],
    preview: ["preview"],
    activity: ["activity monitor", "activity", "task manager"],
    clock: ["clock", "world clock", "alarms"],
    textedit: ["textedit", "text edit", "plain text"],
    siri: ["siri"],
    cad: ["cad", "gatecad", "gate cad", "fusion"],
    trash: ["trash", "bin", "recycle bin"],
  };

  for (const [appId, names] of Object.entries(openAliases)) {
    if (!APPS[appId] && appId !== "trash" && appId !== "launchpad") continue;
    const alt = names.map((n) => n.replace(/\s+/g, "\\s+")).join("|");
    add(
      `open:${appId}`,
      [
        new RegExp(`^(?:open|launch|start|show|bring up|pull up|go to|run)\\s+(?:the\\s+)?(?:${alt})(?:\\s+app)?$`),
        new RegExp(`^(?:${alt})(?:\\s+app)?$`),
      ],
      () => {
        api.openApp(appId);
        return `Opening ${APPS[appId]?.title || appId}`;
      }
    );
    add(
      `quit:${appId}`,
      [
        new RegExp(`^(?:quit|close|kill|exit|shut)\\s+(?:the\\s+)?(?:${alt})(?:\\s+app)?$`),
        new RegExp(`^(?:quit|close)\\s+(?:${alt})$`),
      ],
      () => {
        api.quitApp?.(appId);
        return `Quitting ${APPS[appId]?.title || appId}`;
      }
    );
  }

  // —— Window chrome ——
  add("close-window", [/^(?:close(?:\s+this)?\s+window|close\s+it|dismiss\s+window)$/], () => {
    api.closeActive?.();
    return "Closed window";
  });
  add("minimize", [/^(?:minimize|minimise|hide\s+window|minimize\s+(?:this|window))$/], () => {
    api.minimizeActive?.();
    return "Minimized";
  });
  add("maximize", [/^(?:maximize|maximise|zoom|full\s*screen|fullscreen|make\s+(?:it\s+)?full\s*screen)$/], () => {
    api.maximizeActive?.();
    return "Zoomed window";
  });
  add("new-window", [/^(?:new\s+window|open\s+another\s+window|duplicate\s+window)$/], () => {
    api.newWindow?.();
    return "New window";
  });
  add("focus-next", [/^(?:next\s+window|cycle\s+windows|switch\s+window)$/], () => {
    api.focusNext?.();
    return "Next window";
  });

  // —— Shell overlays ——
  add("spotlight", [/^(?:spotlight|search|find\s+something|open\s+search|command\s+space)$/], () => {
    api.openSpotlight?.();
    return "Spotlight";
  });
  add("close-overlays", [/^(?:close\s+(?:menus|overlays|spotlight)|dismiss|never\s*mind|cancel)$/], () => {
    api.closeOverlays?.();
    return "Dismissed";
  });
  add("launchpad", [/^(?:show\s+launchpad|open\s+launchpad|app\s+library)$/], () => {
    api.openApp("launchpad");
    return "Launchpad";
  });
  add("control-center", [/^(?:control\s+center|control\s+centre|open\s+controls)$/], () => {
    api.openControlCenter?.();
    return "Control Center";
  });
  add("apple-menu", [/^(?:apple\s+menu|open\s+apple\s+menu)$/], () => {
    api.openAppleMenu?.();
    return "Apple menu";
  });
  add("wifi-menu", [/^(?:wifi\s+menu|wi[\s-]?fi\s+menu|show\s+networks|wi[\s-]?fi\s+list)$/], () => {
    api.openWifiMenu?.();
    return "Wi‑Fi menu";
  });
  add("siri-orb", [/^(?:ask\s+siri|open\s+siri|hey\s+siri)$/], () => {
    api.openSiri?.();
    return "Siri";
  });

  // —— Appearance / settings ——
  add("dark-mode", [/^(?:dark\s+mode|go\s+dark|enable\s+dark\s+mode|appearance\s+dark)$/], () => {
    api.setSettings?.({ theme: "dark" });
    return "Dark appearance";
  });
  add("light-mode", [/^(?:light\s+mode|go\s+light|enable\s+light\s+mode|appearance\s+light)$/], () => {
    api.setSettings?.({ theme: "light" });
    return "Light appearance";
  });
  add("auto-appearance", [/^(?:auto\s+appearance|appearance\s+auto|match\s+(?:the\s+)?system)$/], () => {
    api.setSettings?.({ theme: "auto" });
    return "Auto appearance";
  });
  add("reduce-transparency", [/^(?:reduce\s+transparency|disable\s+transparency|less\s+glass)$/], () => {
    api.setSettings?.({ reduceTransparency: true });
    return "Reduce Transparency on";
  });
  add("enable-transparency", [/^(?:enable\s+transparency|more\s+glass|full\s+transparency|liquid\s+glass\s+on)$/], () => {
    api.setSettings?.({ reduceTransparency: false });
    return "Transparency restored";
  });
  add("reduce-motion", [/^(?:reduce\s+motion|less\s+motion|disable\s+animations)$/], () => {
    api.setSettings?.({ reducedMotion: true });
    return "Reduce Motion on";
  });
  add("enable-motion", [/^(?:enable\s+motion|more\s+motion|enable\s+animations)$/], () => {
    api.setSettings?.({ reducedMotion: false });
    return "Motion restored";
  });
  add("dock-autohide-on", [/^(?:hide\s+(?:the\s+)?dock|auto\s*hide\s+(?:the\s+)?dock|dock\s+autohide)$/], () => {
    api.setSettings?.({ dockAutohide: true });
    return "Dock will auto-hide";
  });
  add("dock-autohide-off", [/^(?:show\s+(?:the\s+)?dock|always\s+show\s+(?:the\s+)?dock|dock\s+always\s+visible)$/], () => {
    api.setSettings?.({ dockAutohide: false });
    return "Dock always visible";
  });
  add("dock-mag-on", [/^(?:dock\s+magnification(?:\s+on)?|enable\s+magnification)$/], () => {
    api.setSettings?.({ dockMagnification: true, dockMagLevel: 6 });
    return "Dock magnification on";
  });
  add("dock-mag-off", [/^(?:disable\s+dock\s+magnification|dock\s+magnification\s+off|no\s+magnification)$/], () => {
    api.setSettings?.({ dockMagnification: false, dockMagLevel: 0 });
    return "Dock magnification off";
  });
  add("menubar-autohide-on", [/^(?:hide\s+(?:the\s+)?menu\s*bar|auto\s*hide\s+(?:the\s+)?menu\s*bar)$/], () => {
    api.setSettings?.({ menuBarAutohide: true });
    return "Menu bar auto-hide";
  });
  add("menubar-autohide-off", [/^(?:show\s+(?:the\s+)?menu\s*bar|always\s+show\s+(?:the\s+)?menu\s*bar)$/], () => {
    api.setSettings?.({ menuBarAutohide: false });
    return "Menu bar always visible";
  });
  add("notifications-off", [/^(?:mute\s+notifications|disable\s+notifications|notifications\s+off|do\s+not\s+disturb)$/], () => {
    api.setSettings?.({ notifications: false });
    return "Notifications off";
  });
  add("notifications-on", [/^(?:enable\s+notifications|notifications\s+on|unmute\s+notifications)$/], () => {
    api.setSettings?.({ notifications: true });
    return "Notifications on";
  });
  add("wifi-off", [/^(?:turn\s+off\s+wi[\s-]?fi|disable\s+wi[\s-]?fi|wi[\s-]?fi\s+off)$/], () => {
    api.setSettings?.({ wifi: false });
    return "Wi‑Fi off";
  });
  add("wifi-on", [/^(?:turn\s+on\s+wi[\s-]?fi|enable\s+wi[\s-]?fi|wi[\s-]?fi\s+on)$/], () => {
    api.setSettings?.({ wifi: true });
    return "Wi‑Fi on";
  });
  add("bluetooth-off", [/^(?:turn\s+off\s+bluetooth|disable\s+bluetooth|bluetooth\s+off)$/], () => {
    api.setSettings?.({ bluetooth: false });
    return "Bluetooth off";
  });
  add("bluetooth-on", [/^(?:turn\s+on\s+bluetooth|enable\s+bluetooth|bluetooth\s+on)$/], () => {
    api.setSettings?.({ bluetooth: true });
    return "Bluetooth on";
  });
  add("24h-on", [/^(?:24\s*hour\s+(?:time|clock)|twenty\s*four\s*hour(?:\s+time)?)$/], () => {
    api.setSettings?.({ hour24: true });
    return "24-hour time";
  });
  add("12h-on", [/^(?:12\s*hour\s+(?:time|clock)|twelve\s*hour(?:\s+time)?|am\s*pm\s+time)$/], () => {
    api.setSettings?.({ hour24: false });
    return "12-hour time";
  });
  add("scrollbars-always", [/^(?:always\s+show\s+scroll\s*bars|show\s+scroll\s*bars)$/], () => {
    api.setSettings?.({ scrollbars: "always" });
    return "Scroll bars always";
  });
  add("scrollbars-auto", [/^(?:hide\s+scroll\s*bars|auto\s+scroll\s*bars)$/], () => {
    api.setSettings?.({ scrollbars: "auto" });
    return "Scroll bars auto";
  });

  // Accents
  const accents = [
    ["blue", "#0a84ff"],
    ["purple", "#bf5af2"],
    ["pink", "#ff375f"],
    ["red", "#ff453a"],
    ["orange", "#ff9f0a"],
    ["yellow", "#ffd60a"],
    ["green", "#30d158"],
    ["graphite", "#8e8e93"],
  ];
  for (const [name, hex] of accents) {
    add(`accent:${name}`, [new RegExp(`^(?:accent(?:\\s+color)?|set\\s+accent)\\s+${name}$`)], () => {
      api.setSettings?.({ accent: hex, accentColor: hex });
      return `Accent ${name}`;
    });
  }
  add("accent-multi", [/^(?:accent(?:\s+color)?\s+multi(?:color)?|multicolor\s+accent)$/], () => {
    api.setSettings?.({ accent: "#0a84ff", accentColor: "multicolor" });
    return "Multicolor accent";
  });

  // Glass intensity
  add("glass-clear", [/^(?:clear\s+glass|glass\s+clear|more\s+clear|less\s+tint)$/], () => {
    api.setGlass?.(18);
    return "Glass clearer";
  });
  add("glass-tinted", [/^(?:tinted\s+glass|glass\s+tinted|more\s+tint|heavier\s+glass)$/], () => {
    api.setGlass?.(78);
    return "Glass more tinted";
  });
  add("glass-mid", [/^(?:reset\s+glass|default\s+glass|medium\s+glass)$/], () => {
    api.setGlass?.(42);
    return "Glass default";
  });
  add(
    "glass-set",
    [/^glass\s+(?:to\s+)?(\d{1,3})(?:\s*percent)?$/, /^set\s+glass\s+(?:to\s+)?(\d{1,3})$/],
    (m) => {
      const v = Math.max(0, Math.min(100, Number(m?.[1] || 42)));
      api.setGlass?.(v);
      return `Glass ${v}`;
    }
  );

  // Brightness
  add(
    "brightness-set",
    [/^brightness\s+(?:to\s+)?(\d{1,3})(?:\s*percent)?$/, /^set\s+brightness\s+(?:to\s+)?(\d{1,3})$/],
    (m) => {
      const v = Math.max(20, Math.min(100, Number(m?.[1] || 92)));
      api.setSettings?.({ brightness: v });
      return `Brightness ${v}`;
    }
  );
  add("brightness-up", [/^(?:brighter|increase\s+brightness|brightness\s+up)$/], () => {
    const cur = api.getSettings?.().brightness ?? 92;
    const v = Math.min(100, cur + 12);
    api.setSettings?.({ brightness: v });
    return `Brightness ${v}`;
  });
  add("brightness-down", [/^(?:dimmer|decrease\s+brightness|brightness\s+down|dim)$/], () => {
    const cur = api.getSettings?.().brightness ?? 92;
    const v = Math.max(20, cur - 12);
    api.setSettings?.({ brightness: v });
    return `Brightness ${v}`;
  });

  // Wallpapers
  add("wallpaper-light", [/^(?:wallpaper\s+(?:golden\s+gate\s+)?light|set\s+wallpaper\s+light)$/], () => {
    api.setSettings?.({ wallpaper: "assets/wallpapers/gg-light.jpg" });
    return "Wallpaper: Golden Gate Light";
  });
  add("wallpaper-photo", [/^(?:wallpaper\s+(?:bay\s+)?photo|set\s+wallpaper\s+photo)$/], () => {
    api.setSettings?.({ wallpaper: "assets/wallpapers/gg-photo.jpg" });
    return "Wallpaper: Bay Photo";
  });
  add("wallpaper-bridge", [/^(?:wallpaper\s+bridge|set\s+wallpaper\s+bridge)$/], () => {
    api.setSettings?.({ wallpaper: "assets/wallpapers/bridge.svg" });
    return "Wallpaper: Bridge";
  });
  add("wallpaper-hq", [/^(?:wallpaper\s+(?:hq|high\s*quality|png))$/], () => {
    api.setSettings?.({ wallpaper: "assets/wallpapers/gg-light.png" });
    return "Wallpaper: HQ";
  });

  // Finder paths
  const paths = [
    ["home", "/Users/golden-gate"],
    ["desktop", "/Users/golden-gate/Desktop"],
    ["documents", "/Users/golden-gate/Documents"],
    ["downloads", "/Users/golden-gate/Downloads"],
    ["applications", "/Applications"],
    ["trash", "/Users/golden-gate/.Trash"],
  ];
  for (const [name, path] of paths) {
    add(`goto:${name}`, [
      new RegExp(`^(?:go\\s+to|open)\\s+${name}$`),
      new RegExp(`^show\\s+(?:my\\s+)?${name}$`),
    ], () => {
      api.openApp("finder", { payload: { path } });
      return `Finder → ${name}`;
    });
  }

  // Trash
  add("empty-trash", [/^(?:empty\s+(?:the\s+)?trash|empty\s+bin)$/], () => {
    api.emptyTrash?.();
    return "Emptied Trash";
  });

  // Session / power
  add("lock", [/^(?:lock(?:\s+screen)?|lock\s+(?:the\s+)?mac|sleep\s+display)$/], () => {
    api.lock?.();
    return "Locked";
  });
  add("logout", [/^(?:log\s*out|sign\s*out)$/], () => {
    api.logout?.();
    return "Logging out";
  });
  add("restart", [/^(?:restart|reboot)$/], () => {
    api.restart?.();
    return "Restarting";
  });
  add("shutdown", [/^(?:shut\s*down|power\s+off)$/], () => {
    api.shutdown?.();
    return "Shutting down";
  });

  // Desktop / widgets
  add("hide-desktop-icons", [/^(?:hide\s+desktop\s+icons|hide\s+icons)$/], () => {
    api.setSettings?.({ showDesktopItems: false });
    return "Desktop icons hidden";
  });
  add("show-desktop-icons", [/^(?:show\s+desktop\s+icons|show\s+icons)$/], () => {
    api.setSettings?.({ showDesktopItems: true });
    return "Desktop icons shown";
  });

  // Time / status replies
  add("what-time", [/^(?:what(?:'?s|\s+is)\s+the\s+time|current\s+time|tell\s+(?:me\s+)?(?:the\s+)?time)$/], () => {
    const t = new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    return `It's ${t}`;
  });
  add("what-date", [/^(?:what(?:'?s|\s+is)\s+the\s+date|current\s+date|tell\s+(?:me\s+)?(?:the\s+)?date|what\s+day\s+is\s+it)$/], () => {
    const t = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    return t;
  });
  add("who-are-you", [/^(?:who\s+are\s+you|what(?:'?s|\s+is)\s+your\s+name|introduce\s+yourself)$/], () => {
    return "Hey Cursor — voice control for Golden Gate OS";
  });
  add("help", [/^(?:help|what\s+can\s+you\s+do|list\s+commands|commands)$/], () => {
    api.showHelp?.();
    return "Showing command examples";
  });

  // Safari / search
  add(
    "search-web",
    [/^search(?:\s+the\s+web)?\s+for\s+(.+)$/, /^google\s+(.+)$/, /^look\s+up\s+(.+)$/],
    (m) => {
      const q = (m?.[1] || "").trim();
      api.openApp("safari", { payload: { url: `https://duckduckgo.com/?q=${encodeURIComponent(q)}` } });
      return `Searching for ${q}`;
    }
  );
  add(
    "open-url",
    [/^open\s+(https?:\/\/\S+)$/, /^go\s+to\s+((?:[a-z0-9-]+\.)+[a-z]{2,}\S*)$/],
    (m) => {
      let url = (m?.[1] || "").trim();
      if (!/^https?:/i.test(url)) url = `https://${url}`;
      api.openApp("safari", { payload: { url } });
      return `Opening ${url}`;
    }
  );

  // Dock position
  add("dock-bottom", [/^(?:dock\s+(?:on\s+)?(?:the\s+)?bottom|move\s+dock\s+to\s+bottom)$/], () => {
    api.setSettings?.({ dockPosition: "Bottom" });
    return "Dock bottom";
  });
  add("dock-left", [/^(?:dock\s+(?:on\s+)?(?:the\s+)?left|move\s+dock\s+to\s+left)$/], () => {
    api.setSettings?.({ dockPosition: "Left" });
    return "Dock left";
  });
  add("dock-right", [/^(?:dock\s+(?:on\s+)?(?:the\s+)?right|move\s+dock\s+to\s+right)$/], () => {
    api.setSettings?.({ dockPosition: "Right" });
    return "Dock right";
  });

  // Volume metaphors (toast only — web can't set OS volume)
  add("volume-up", [/^(?:volume\s+up|turn\s+(?:it\s+)?up|louder)$/], () => "Volume up (visual only)");
  add("volume-down", [/^(?:volume\s+down|turn\s+(?:it\s+)?down|quieter)$/], () => "Volume down (visual only)");
  add("mute", [/^(?:mute|silence)$/], () => {
    api.setSettings?.({ sound: false });
    return "Sound effects off";
  });
  add("unmute", [/^(?:unmute|sounds\s+on)$/], () => {
    api.setSettings?.({ sound: true });
    return "Sound effects on";
  });

  // Fun / utility
  add("say-hello", [/^(?:say\s+hello|hello|hi(?:\s+there)?)$/], () => "Hey. Listening.");
  add("thank-you", [/^(?:thanks|thank\s+you|cheers)$/], () => "Anytime.");
  add("joke", [/^(?:tell\s+(?:me\s+)?(?:a\s+)?joke|make\s+me\s+laugh)$/], () => {
    const jokes = [
      "Why did the dock hide? It needed personal space.",
      "I tried to empty the Trash… it ghosted me.",
      "Liquid Glass walked into a bar. Everything got refracted.",
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  });
  add("reload", [/^(?:reload(?:\s+page)?|hard\s+refresh|refresh\s+desktop)$/], () => {
    api.reload?.();
    return "Reloading";
  });
  add("reset-settings", [/^(?:reset\s+(?:all\s+)?settings|factory\s+reset\s+settings)$/], () => {
    api.resetSettings?.();
    return "Settings reset";
  });

  // Settings panes via voice
  const panes = [
    ["wifi", "wifi"],
    ["bluetooth", "bluetooth"],
    ["appearance", "appearance"],
    ["desktop", "desktop"],
    ["wallpaper", "wallpaper"],
    ["notifications", "notifications"],
    ["sound", "sound"],
    ["displays", "displays"],
    ["general", "general"],
  ];
  for (const [name, pane] of panes) {
    add(`settings-pane:${pane}`, [
      new RegExp(`^(?:open\\s+)?${name}\\s+settings$`),
      new RegExp(`^settings\\s+(?:for\\s+)?${name}$`),
      new RegExp(`^go\\s+to\\s+${name}\\s+in\\s+settings$`),
    ], () => {
      api.openApp("settings", { payload: { pane } });
      return `Settings → ${name}`;
    });
  }

  // Take note
  add(
    "quick-note",
    [/^note\s+that\s+(.+)$/, /^remind\s+me\s+(?:to\s+)?(.+)$/, /^write\s+down\s+(.+)$/],
    (m) => {
      const body = (m?.[1] || "").trim();
      api.openApp("notes", { payload: { newNote: body } });
      return "Note captured";
    }
  );

  // Stocks / weather shortcuts
  add("weather-now", [/^(?:what(?:'?s|\s+is)\s+the\s+weather|weather\s+now|forecast)$/], () => {
    api.openApp("weather");
    return "Weather";
  });
  add("stocks-now", [/^(?:how(?:'?s|\s+are)\s+(?:the\s+)?stocks|market\s+today)$/], () => {
    api.openApp("stocks");
    return "Stocks";
  });

  // Multiple open batch
  add("open-office", [/^(?:open\s+(?:the\s+)?office\s+suite|open\s+iwork)$/], () => {
    ["pages", "numbers", "keynote"].forEach((id) => api.openApp(id));
    return "Opened Pages, Numbers, Keynote";
  });
  add("open-comms", [/^(?:open\s+comms|open\s+communication(?:s)?)$/], () => {
    ["mail", "messages", "facetime"].forEach((id) => api.openApp(id));
    return "Opened Mail, Messages, FaceTime";
  });
  add("close-all", [/^(?:close\s+all(?:\s+windows)?|quit\s+everything)$/], () => {
    api.closeAll?.();
    return "Closed all windows";
  });

  // Mission control vibes
  add("show-desktop", [/^(?:show\s+desktop|reveal\s+desktop|hide\s+all\s+windows)$/], () => {
    api.showDesktop?.();
    return "Showing desktop";
  });

  // Calculator speak
  add(
    "calc",
    [/^calculate\s+(.+)$/, /^what(?:'?s|\s+is)\s+(\d[\d\s+\-*/.x×÷]+)$/],
    (m) => {
      const expr = String(m?.[1] || "")
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/x/gi, "*")
        .replace(/[^0-9+\-*/().\s]/g, "");
      try {
        // eslint-disable-next-line no-new-func
        const val = Function(`"use strict"; return (${expr})`)();
        if (typeof val === "number" && Number.isFinite(val)) return `That's ${val}`;
      } catch {
        /* fall through */
      }
      api.openApp("calculator");
      return "Couldn't parse — opened Calculator";
    }
  );

  // High contrast / accessibility
  add("high-contrast-on", [/^(?:high\s+contrast(?:\s+on)?|increase\s+contrast)$/], () => {
    api.setSettings?.({ highContrast: true });
    return "Increase Contrast on";
  });
  add("high-contrast-off", [/^(?:high\s+contrast\s+off|decrease\s+contrast|normal\s+contrast)$/], () => {
    api.setSettings?.({ highContrast: false });
    return "Contrast normal";
  });

  // Sidebar icon sizes
  add("sidebar-small", [/^(?:small\s+sidebar\s+icons)$/], () => {
    api.setSettings?.({ sidebarIconSize: "Small" });
    return "Sidebar icons small";
  });
  add("sidebar-medium", [/^(?:medium\s+sidebar\s+icons)$/], () => {
    api.setSettings?.({ sidebarIconSize: "Medium" });
    return "Sidebar icons medium";
  });
  add("sidebar-large", [/^(?:large\s+sidebar\s+icons)$/], () => {
    api.setSettings?.({ sidebarIconSize: "Large" });
    return "Sidebar icons large";
  });

  // Disable / enable hey cursor itself
  add("stop-listening", [/^(?:stop\s+listening|disable\s+hey\s+cursor|go\s+to\s+sleep)$/], () => {
    api.disableSelf?.();
    return "Hey Cursor paused — click the mic chip to resume";
  });

  return actions;
}

function createHud() {
  let hud = document.getElementById("gg-hey-cursor-hud");
  if (!hud) {
    hud = document.createElement("div");
    hud.id = "gg-hey-cursor-hud";
    hud.className = "gg-hc-hud";
    hud.innerHTML = `<span class="dot" aria-hidden="true"></span><span data-msg>Hey Cursor</span>`;
    document.body.appendChild(hud);
  }
  const msg = hud.querySelector("[data-msg]");
  let hideT = 0;
  return {
    show(text, mode = "armed") {
      hud.classList.add("show");
      hud.classList.toggle("listening", mode === "listening");
      hud.classList.toggle("armed", mode === "armed");
      msg.textContent = text;
      clearTimeout(hideT);
      if (mode !== "listening") {
        hideT = setTimeout(() => hud.classList.remove("show"), 3200);
      }
    },
    hide() {
      hud.classList.remove("show");
    },
  };
}

function createChip() {
  // Keep wake-word state and recognition intact, but do not add persistent
  // assistant chrome to the desktop. Consent and listening feedback continue
  // through the existing prompt and transient HUD.
  document.getElementById("gg-hey-cursor-chip")?.remove();
  return {
    set() {},
  };
}

function showConsentPrompt() {
  return new Promise((resolve) => {
    ensureCss();
    const wrap = document.createElement("div");
    wrap.className = "gg-hc-prompt";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.innerHTML = `
      <div class="gg-hc-card">
        <h2>Microphone for “Hey Cursor”</h2>
        <p>Golden Gate can listen for the wake phrase <strong>Hey Cursor</strong>, then run desktop commands hands-free.</p>
        <div class="why">
          <strong>Why we need the mic:</strong> the browser can only detect “Hey Cursor” and your follow-up command if it can hear audio. Audio never leaves your machine to our servers — recognition runs in your browser (Web Speech API). We don’t upload recordings.
        </div>
        <p style="font-size:12px;color:rgba(245,247,250,.62)">Example: “Hey Cursor, open Safari” · “Hey Cursor, dark mode” · “Hey Cursor, hide the Dock”</p>
        <div class="gg-hc-actions">
          <button type="button" class="deny" data-deny>Not now</button>
          <button type="button" class="allow" data-allow>Allow microphone</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector("[data-deny]").addEventListener("click", () => {
      wrap.remove();
      resolve(false);
    });
    wrap.querySelector("[data-allow]").addEventListener("click", async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
        wrap.remove();
        resolve(true);
      } catch (err) {
        wrap.querySelector(".why").textContent =
          `Mic permission failed: ${err?.message || err}. You can enable it in the site settings (lock icon in the URL bar).`;
      }
    });
  });
}

function getRecognitionCtor() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

/**
 * @param {object} api desktop capabilities
 */
export async function initHeyCursor(api) {
  ensureCss();
  const SR = getRecognitionCtor();
  const hud = createHud();
  let enabled = false;
  let armed = false; // waiting for command after wake
  let rec = null;
  let restartTimer = 0;
  let armTimer = 0;

  const actions = buildActions({
    ...api,
    disableSelf: () => {
      enabled = false;
      setStore({ enabled: false });
      chip.set(false);
      stopRec();
    },
    showHelp: () => {
      api.toast?.(
        "Try: open Safari · dark mode · hide the Dock · go to Downloads · search for cats · glass 60 · what time is it"
      );
    },
  });

  const chip = createChip();

  function stopRec() {
    clearTimeout(restartTimer);
    try {
      rec?.abort?.();
      rec?.stop?.();
    } catch {
      /* ignore */
    }
    rec = null;
    hud.hide();
  }

  function startRec() {
    if (!SR || !enabled) return;
    stopRec();
    rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.maxAlternatives = 3;

    rec.onresult = (event) => {
      let interim = "";
      let finalText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        const t = r[0]?.transcript || "";
        if (r.isFinal) finalText += ` ${t}`;
        else interim += ` ${t}`;
      }
      const heard = normalize(`${finalText} ${interim}`);
      if (!heard) return;

      if (!armed) {
        if (WAKE_RE.test(heard)) {
          armed = true;
          clearTimeout(armTimer);
          armTimer = setTimeout(() => {
            armed = false;
            hud.show("Say a command after Hey Cursor", "armed");
          }, 9000);
          setStore({ wakeCount: getStore().wakeCount + 1, lastHeard: heard });
          hud.show("Listening…", "listening");
          // If command is in the same utterance, handle it
          const rest = stripWake(heard);
          if (rest.length > 1) {
            handleCommand(rest);
            armed = false;
            clearTimeout(armTimer);
          }
        }
        return;
      }

      // Armed — prefer final results for command
      if (finalText.trim()) {
        const cmd = stripWake(normalize(finalText));
        if (cmd) {
          handleCommand(cmd);
          armed = false;
          clearTimeout(armTimer);
        }
      }
    };

    rec.onerror = (e) => {
      if (e.error === "not-allowed") {
        enabled = false;
        setStore({ enabled: false, consented: false });
        chip.set(false);
        hud.show("Microphone access is blocked", "armed");
        return;
      }
      // no-speech / aborted → restart
      scheduleRestart();
    };

    rec.onend = () => {
      if (enabled) scheduleRestart();
    };

    try {
      rec.start();
      hud.show("Hey Cursor is listening for wake word", "armed");
    } catch {
      scheduleRestart();
    }
  }

  function scheduleRestart() {
    clearTimeout(restartTimer);
    restartTimer = setTimeout(() => {
      if (enabled) startRec();
    }, 420);
  }

  function handleCommand(raw) {
    const text = normalize(raw);
    setStore({ lastHeard: text });
    for (const action of actions) {
      for (const re of action.patterns) {
        const m = text.match(re);
        if (m) {
          let reply = "OK";
          try {
            reply = action.run(m, text) || "OK";
          } catch (err) {
            reply = `Failed: ${err?.message || err}`;
          }
          hud.show(reply, "armed");
          return;
        }
      }
    }
    hud.show(`Didn't catch that: “${text}”`, "armed");
  }

  function start() {
    if (!SR) {
      hud.show("Speech recognition unsupported in this browser", "armed");
      return;
    }
    enabled = true;
    setStore({ enabled: true, consented: true });
    chip.set(true);
    startRec();
  }

  // Boot
  const store = getStore();
  chip.set(!!(store.consented && store.enabled));

  if (!SR) {
    chip.set(false);
    return { actions: actions.length, supported: false };
  }

  if (store.consented && store.enabled) {
    start();
  }

  // Consent is requested only after an explicit user action. Keeping this as
  // an event preserves the voice feature without adding desktop chrome or an
  // unsolicited modal during startup.
  window.addEventListener("gg:hey-cursor-enable", async () => {
    const current = getStore();
    if (!current.consented) {
      const ok = await showConsentPrompt();
      if (!ok) return;
    }
    start();
  });

  console.info(`[HeyCursor] ${actions.length} hardcoded actions · build ready`);
  return {
    actions: actions.length,
    supported: true,
    listActions: () => actions.map((a) => a.id),
  };
}
