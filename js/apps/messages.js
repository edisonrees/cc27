import { ensureStyle } from "./shared.js";

const RICKROLL_EMBED =
  "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=0&controls=1&rel=0&modestbranding=1&playsinline=1";

const STYLE = `
.gg-msg-rick{
  position:absolute;inset:0;width:100%;height:100%;
  margin:0;padding:0;overflow:hidden;background:#000;
}
.gg-msg-rick iframe{
  position:absolute;inset:0;width:100%;height:100%;
  border:0;display:block;
}
`;

export function mountMessages(root, api) {
  ensureStyle("gg-messages-app-style", STYLE);

  root.style.position = "relative";
  root.style.width = "100%";
  root.style.height = "100%";
  root.style.minHeight = "0";
  root.style.overflow = "hidden";
  root.style.background = "#000";

  root.innerHTML = `
    <div class="gg-msg-rick gg-app" role="application" aria-label="Messages">
      <iframe
        src="${RICKROLL_EMBED}"
        title="Never Gonna Give You Up — Rick Astley"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
      ></iframe>
    </div>
  `;

  api?.setTitle?.("Messages");

  const win = root.closest(".window");
  if (win && !win.classList.contains("maximized")) {
    win.classList.add("maximized");
  }
}
