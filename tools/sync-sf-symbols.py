"""Copy the SF Symbols this build uses out of the local glyph library.

The library is SF Symbols 1.x, so a few names differ from the modern set and a
handful of glyphs (Bluetooth, AirDrop, Stage Manager) were never SF Symbols at
all — those are drawn as inline SVG in js/sf-symbol.js instead.

    python tools/sync-sf-symbols.py
"""

import shutil
import sys
from pathlib import Path

SOURCE = Path(r"C:\Users\ediso\Downloads\sf-symbols-online-master\sf-symbols-online-master")
DEST = Path(__file__).resolve().parent.parent / "assets" / "sf-symbols"

# Every glyph the shell, Control Centre, Settings and app toolbars ask for.
WANTED = [
    # menu bar + shell
    "magnifyingglass", "1.magnifyingglass", "wifi", "wifi.slash", "battery.100",
    "battery.25", "battery.0", "square.grid.2x2", "square.grid.2x2.fill",
    "sparkles", "bell", "bell.fill", "bell.slash.fill", "command", "chevron.up",
    "chevron.down", "chevron.left", "chevron.right", "chevron.left.slash.chevron.right",
    "ellipsis", "plus", "minus", "checkmark", "xmark", "arrow.up", "arrow.down",
    "arrow.left", "arrow.right", "arrow.clockwise", "arrow.counterclockwise",
    "arrow.down.circle", "square.and.arrow.up", "square.and.arrow.up.fill",
    "square.and.pencil", "trash", "trash.fill", "tag", "tag.fill", "info.circle",
    "questionmark.circle", "gear", "lock", "lock.fill", "lock.open.fill",
    "person.crop.circle", "person.2", "person.2.fill", "hand.raised", "hand.raised.fill",
    "house", "house.fill", "folder", "folder.fill", "doc", "doc.fill", "doc.text",
    "globe", "icloud", "icloud.fill", "link", "keyboard", "photo", "photo.fill",
    "photo.on.rectangle", "clock", "clock.fill", "calendar", "list.bullet",
    "line.horizontal.3", "sidebar.left", "sidebar.right", "text.alignleft",
    "textformat.size", "slider.horizontal.3", "slider.horizontal.below.rectangle",
    "circle.grid.3x3", "rectangle.3.offgrid", "rectangle.3.offgrid.fill",
    "rectangle.grid.1x2", "square.grid.3x2", "square.grid.3x2.fill", "desktopcomputer",
    "heart", "heart.fill", "paintbrush", "paintbrush.fill", "hourglass", "at",
    "gamecontroller.fill", "faceid", "printer.fill", "shield.lefthalf.fill",
    "folder.badge.person.crop", "antenna.radiowaves.left.and.right", "bolt.fill",
    "moon", "moon.fill", "moon.zzz.fill", "macwindow", "rectangle.on.rectangle",
    "circle.lefthalf.fill", "circle.righthalf.fill", "recordingtape",
    # media transport
    "play.fill", "pause.fill", "stop.fill", "backward.fill", "forward.fill",
    "shuffle", "repeat", "music.note", "airplayaudio", "airplayvideo",
    "speaker.fill", "speaker.1.fill", "speaker.2", "speaker.3", "speaker.3.fill",
    "speaker.slash.fill", "sun.min", "sun.min.fill", "sun.max", "sun.max.fill",
    "dot.radiowaves.right", "dot.radiowaves.left.and.right",
]


def main() -> int:
    if not SOURCE.exists():
        print(f"SF Symbols library not found at {SOURCE}", file=sys.stderr)
        return 1

    copied = 0
    missing = []
    for variant, folder in (("", "glyphs"), ("white", "glyphs_white")):
        out = DEST / variant if variant else DEST
        out.mkdir(parents=True, exist_ok=True)
        for name in WANTED:
            src = SOURCE / folder / f"{name}.png"
            if not src.exists():
                if not variant:
                    missing.append(name)
                continue
            shutil.copyfile(src, out / f"{name}.png")
            copied += 1

    print(f"copied {copied} glyph files into {DEST}")
    if missing:
        print("not in this library (draw as inline SVG):", ", ".join(sorted(missing)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
