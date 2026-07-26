import { ensureStyle, esc } from "./shared.js";

const STYLE = `
.window[data-app-id="terminal"] {
  background: #000;
  min-width: 420px;
}
.window[data-app-id="terminal"] .window-toolbar {
  background: #1c1c1e;
  border-bottom: 1px solid rgba(255,255,255,.08);
  height: 38px;
}
.window[data-app-id="terminal"] .window-title {
  color: rgba(245,245,247,.72);
  font-size: 12px;
  font-weight: 500;
}
.window[data-app-id="terminal"] .window-body { background: #000; }

.gg-term {
  height: 100%; display: flex; flex-direction: column; min-height: 0;
  background: #000; color: #d6d6d6;
  font-family: "SF Mono", ui-monospace, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px; line-height: 1.45;
}
.gg-term-scroll {
  flex: 1; min-height: 0; overflow: auto; padding: 10px 12px 4px;
  scrollbar-width: thin; scrollbar-color: #3a3a3c transparent;
}
.gg-term-line { white-space: pre-wrap; word-break: break-word; }
.gg-term-line .dim { color: #8e8e93; }
.gg-term-line .key { color: #d6d6d6; }
.gg-term-prompt {
  color: #30d158; font-weight: 600; margin-right: 6px;
}
.gg-term-cwd { color: #d6d6d6; margin-right: 6px; }
.gg-term-input-row {
  display: flex; align-items: center; gap: 0; padding: 0 12px 12px;
  flex-shrink: 0;
}
.gg-term-input-row input {
  flex: 1; min-width: 0; background: transparent; border: 0; outline: none;
  color: #f5f5f7; font: inherit; caret-color: #f5f5f7; padding: 0;
}
.gg-term-cursor {
  display: inline-block; width: 7px; height: 14px; margin-left: 1px;
  background: #a1a1a6; vertical-align: text-bottom;
  animation: gg-term-blink 1.05s step-end infinite;
}
@keyframes gg-term-blink { 50% { opacity: 0; } }
.gg-term-neofetch { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: start; }
.gg-term-logo { color: #fff; line-height: 1.15; white-space: pre; font-size: 11px; }
.gg-term-logo .c0{color:#ff453a}.gg-term-logo .c1{color:#ff9f0a}.gg-term-logo .c2{color:#ffd60a}
.gg-term-logo .c3{color:#30d158}.gg-term-logo .c4{color:#64d2ff}.gg-term-logo .c5{color:#bf5af2}
.gg-term-meta strong { color: #64d2ff; font-weight: 600; }
.gg-term-swatches { display: flex; gap: 4px; margin-top: 8px; }
.gg-term-swatches span { width: 14px; height: 14px; border-radius: 2px; }
.gg-term-remote-status { color: #64d2ff; }
.gg-term-remote-error { color: #ff6961; }
`;

const BOOT = `Last login: Sat Jul 25 09:41:12 on ttys001`;

const PROFILE = `Software:

    System Software Overview:

      System Version: macOS 27.0 (25A362)
      Kernel Version: Darwin 25.0.0
      Boot Volume: Macintosh HD
      Boot Mode: Normal
      Computer Name: Golden Gate
      User Name: golden-gate (Golden Gate)
      Secure Virtual Memory: Enabled
      System Integrity Protection: Enabled
      Time since boot: 2 days 4:18

Hardware:

    Hardware Overview:

      Model Name: MacBook Pro
      Model Identifier: Mac16,1
      Chip: Apple M3
      Total Number of Cores: 8 (4 performance and 4 efficiency)
      Memory: 16 GB
      System Firmware Version: 11881.1.1
      OS Loader Version: 11881.1.1
      Serial Number (system): C02GG000GG00
      Hardware UUID: 00000000-0000-1000-8000-GG0SGATE0001
      Provisioning UDID: 00000000-0000-1000-8000-GG0SGATE0001
      Activation Lock Status: Disabled`;

const NEOFETCH_LOGO = `<span class="c0">                    'c.</span>
<span class="c0">                 ,xNMM.</span>
<span class="c1">               .OMMMMo</span>
<span class="c1">               OMMM0,</span>
<span class="c2">     .;loddo:' loolloddol;.</span>
<span class="c2">   cKMMMMMMMMMMNWMMMMMMMMMM0:</span>
<span class="c3"> .KMMMMMMMMMMMMMMMMMMMMMMMWd.</span>
<span class="c3"> XMMMMMMMMMMMMMMMMMMMMMMMX.</span>
<span class="c4">;MMMMMMMMMMMMMMMMMMMMMMMM:</span>
<span class="c4">:MMMMMMMMMMMMMMMMMMMMMMMM:</span>
<span class="c5">.MMMMMMMMMMMMMMMMMMMMMMMMX.</span>
<span class="c5"> kMMMMMMMMMMMMMMMMMMMMMMMMWd.</span>
<span class="c0"> .XMMMMMMMMMMMMMMMMMMMMMMMMMMk</span>
<span class="c0">  .XMMMMMMMMMMMMMMMMMMMMMMMMK.</span>
<span class="c1">    kMMMMMMMMMMMMMMMMMMMMMMd</span>
<span class="c1">     ;KMMMMMMMWXXWMMMMMMMk.</span>
<span class="c2">       .cooc,.    .,coo:.</span>`;

/**
 * @param {HTMLElement} root
 * @param {{ setTitle?: Function }} api
 */
export function mountTerminal(root, api = {}) {
  ensureStyle("gg-terminal-style", STYLE);
  api.setTitle?.("Golden-Gate — -zsh — 80×24");

  let cols = 80;
  let rows = 24;

  root.innerHTML = `
    <div class="gg-term">
      <div class="gg-term-scroll" data-out>
        <div class="gg-term-line dim">${esc(BOOT)}</div>
      </div>
      <div class="gg-term-input-row">
        <span class="gg-term-prompt">➜</span>
        <span class="gg-term-cwd">~</span>
        <input data-term autocomplete="off" spellcheck="false" aria-label="Terminal input" />
      </div>
    </div>`;

  const out = root.querySelector("[data-out]");
  const input = root.querySelector("[data-term]");
  const history = [];
  let histIdx = -1;
  // Deliberately memory-only. A public share link must never inherit a shell credential.
  let remoteToken = "";
  let remoteBusy = false;

  function updateTitle() {
    api.setTitle?.(`Golden-Gate — -zsh — ${cols}×${rows}`);
  }

  function measure() {
    const rect = root.getBoundingClientRect();
    cols = Math.max(40, Math.floor((rect.width - 24) / 7.6));
    rows = Math.max(12, Math.floor((rect.height - 48) / 18));
    updateTitle();
  }

  function addLine(html, cls = "") {
    const el = document.createElement("div");
    el.className = `gg-term-line ${cls}`.trim();
    el.innerHTML = html;
    out.appendChild(el);
    out.scrollTop = out.scrollHeight;
  }

  function addText(text) {
    String(text).split("\n").forEach((line) => addLine(esc(line)));
  }

  function promptLine(cmd) {
    addLine(`<span class="gg-term-prompt">➜</span> <span class="gg-term-cwd">~</span> ${esc(cmd)}`);
  }

  function neofetch() {
    const wrap = document.createElement("div");
    wrap.className = "gg-term-line";
    wrap.innerHTML = `<div class="gg-term-neofetch">
      <pre class="gg-term-logo">${NEOFETCH_LOGO}</pre>
      <div class="gg-term-meta">
        <div><strong>golden-gate</strong>@Golden-Gate</div>
        <div>--------------</div>
        <div><strong>Host</strong>: MacBook Pro (14-inch, 2024)</div>
        <div><strong>OS</strong>: macOS 27 Golden Gate</div>
        <div><strong>Kernel</strong>: Darwin 25.0.0</div>
        <div><strong>Shell</strong>: zsh 5.9</div>
        <div><strong>DE</strong>: Aqua</div>
        <div><strong>WM</strong>: Quartz Compositor</div>
        <div><strong>CPU</strong>: Apple M3 (8) @ 4.05 GHz</div>
        <div><strong>GPU</strong>: Apple M3</div>
        <div><strong>Memory</strong>: 8.97 GiB / 16.00 GiB</div>
        <div class="gg-term-swatches">
          <span style="background:#1c1c1e"></span><span style="background:#ff453a"></span>
          <span style="background:#30d158"></span><span style="background:#ffd60a"></span>
          <span style="background:#0a84ff"></span><span style="background:#bf5af2"></span>
          <span style="background:#64d2ff"></span><span style="background:#f5f5f7"></span>
        </div>
      </div>
    </div>`;
    out.appendChild(wrap);
    out.scrollTop = out.scrollHeight;
  }

  const commands = {
    help: () => addText("commands: help, clear, neofetch, uname, date, whoami, ls, pwd, echo, system_profiler, open\nremote connect | remote disconnect | remote status\nbash <command>  Run a command in the connected remote Bash session."),
    clear: () => { out.innerHTML = ""; },
    neofetch,
    uname: () => addText("Darwin Golden-Gate 25.0.0 Darwin Kernel Version 25.0.0: Fri Jul 24 21:00:00 PDT 2026; root:xnu-25.0.0/RELEASE_ARM64_T6030 arm64"),
    whoami: () => addText("golden-gate"),
    pwd: () => addText("/Users/golden-gate"),
    ls: () => addText("Applications  Desktop  Documents  Downloads  Library  Movies  Music  Pictures  Public"),
    date: () => addText(new Date().toString()),
    open: () => addText("usage: open <app> — use the Dock or Spotlight"),
  };

  async function runRemoteBash(command) {
    if (!remoteToken) {
      addLine("Run <span class=\"key\">remote connect</span> first. The token is kept only while this Terminal window is open.", "gg-term-remote-error");
      return;
    }
    if (remoteBusy) return;
    remoteBusy = true;
    addLine("Connecting to the remote Bash runner…", "dim");
    try {
      const response = await fetch("/api/run-bash", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: remoteToken, command }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || `Request failed (${response.status})`);
      const result = body.submissionResult || body;
      const tests = Array.isArray(result.testsResult) ? result.testsResult : [];
      const output = tests.map((test) => [test.stdout, test.stderr].filter(Boolean).join("")).filter(Boolean).join("\n");
      if (output) addText(output.replace(/\n$/, ""));
      if (result.error) addLine(esc(result.error), "gg-term-remote-error");
      if (!output && !result.error) addLine("Remote command completed.", "dim");
    } catch (error) {
      addLine(`Remote Bash: ${esc(error.message || "connection failed")}`, "gg-term-remote-error");
    } finally {
      remoteBusy = false;
    }
  }

  async function run(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    history.unshift(cmd);
    histIdx = -1;
    promptLine(cmd);

    const [bin, ...args] = cmd.split(/\s+/);
    if (bin === "remote") {
      const action = (args[0] || "status").toLowerCase();
      if (action === "connect") {
        const token = window.prompt("Paste the Coddy App Check token. It stays in this Terminal window only and is sent solely to the selected Bash runner.");
        if (token?.trim()) {
          remoteToken = token.trim();
          addLine("Remote Bash connected for this Terminal session.", "gg-term-remote-status");
        } else addLine("Remote Bash connection cancelled.", "dim");
        return;
      }
      if (action === "disconnect") {
        remoteToken = "";
        addLine("Remote Bash disconnected and its session token was cleared.", "dim");
        return;
      }
      addLine(remoteToken ? "Remote Bash is connected for this Terminal session." : "Remote Bash is not connected. Run remote connect.", remoteToken ? "gg-term-remote-status" : "dim");
      return;
    }
    if (bin === "bash" || bin === "sh") {
      if (!args.length) {
        addText("usage: bash <command>");
        return;
      }
      await runRemoteBash(args.join(" "));
      return;
    }
    if (bin === "echo") {
      addText(args.join(" "));
      return;
    }
    if (bin === "system_profiler") {
      addText(PROFILE);
      return;
    }
    if (commands[bin]) {
      commands[bin]();
      return;
    }
    addText(`zsh: command not found: ${bin}`);
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const v = input.value;
      input.value = "";
      void run(v);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      histIdx = Math.min(history.length - 1, histIdx + 1);
      input.value = history[histIdx];
      input.setSelectionRange(input.value.length, input.value.length);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      histIdx = Math.max(-1, histIdx - 1);
      input.value = histIdx < 0 ? "" : history[histIdx];
    }
    if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      out.innerHTML = "";
    }
  });

  root.addEventListener("click", () => input.focus());
  input.focus();
  measure();
  new ResizeObserver(measure).observe(root);

  // Seed a realistic first screen matching the reference
  promptLine("system_profiler SPSoftwareDataType SPHardwareDataType");
  addText(PROFILE);
}
