# Golden Gate OS

A macOS 27 "Golden Gate" desktop in the browser: real window management, a
WebGL Liquid Glass compositor, and around thirty working applications —
Finder, Safari, Mail, Messages, Photos, Music, TV, Podcasts, Maps, Notes,
Calendar, Reminders, Freeform, the iWork suite, Terminal, System Settings and
GateCAD, a parametric modeller running OCCT compiled to WebAssembly.

## Running it

```bash
python server.py
```

Then open <http://127.0.0.1:8080>. Any password unlocks the login screen.

There are no dependencies — `server.py` is stdlib only.

### Query parameters

| Parameter | Effect |
| --- | --- |
| `?preview=1` | Skip boot and login, land straight on the desktop |
| `&app=<id>` | Open an application (`finder`, `cad`, `settings`, …) |
| `&panel=<id>` | Open an overlay (`cc`, `spotlight`, `siri`, `apple`, `wifi`) |
| `&gpuGlass=0` | Disable the WebGL lens and fall back to CSS glass |

## Deploying

The repository is ready for Railway as-is: `railway.json` sets the start
command and a `/healthz` check, and `server.py` binds `0.0.0.0` on `$PORT`
(falling back to `8080` locally).

## How the glass works

`js/winliqglass.js` is a WebGL2 signed-distance-field renderer. Every frame it
is handed three layers of shapes — window bodies, chrome, and foreground
controls — and refracts the wallpaper through them.

The lens only ever samples the wallpaper, so it cannot hide DOM content behind
a pane. Text over text is the result, which is what the **adaptive matte**
solves (`css/matte.css`): each window carries a frosted plane behind its own
content whose tint scales with how much readable material it actually covers —
`--gg-matte-default` alone on the desktop, up to `--gg-matte-max` when buried
under a stack. Pressed and active toolbar controls punch a real hole through
that matte via `clip-path`, so a clicked button shows completely clear glass.

## Notable pieces

| Path | What it is |
| --- | --- |
| `js/winliqglass.js` | The WebGL2 Liquid Glass renderer |
| `css/matte.css` | Adaptive frost that keeps text legible over glass |
| `js/window-manager.js` | Windows, snapping, and the matte calculation |
| `js/shell/switch.js` | Draggable obround switches with centre repulsion |
| `css/control-center.css` | Control Centre, laid out to the macOS spec |
| `js/file-icons.js` | One icon set shared by Finder, the desktop and Spotlight |
| `js/apps/cad*.js` | GateCAD — OCCT parametric modelling, F3D/STEP import |
| `tools/sync-sf-symbols.py` | Copies the SF Symbols the build uses into `assets/` |

## Third-party data

Several apps read live data (Yahoo Finance, the iTunes Search API, Open-Meteo,
OpenStreetMap). Those hosts send no CORS headers, so `server.py` exposes
`/api/fetch?url=…` which fetches them server-side. It enforces a host
allow-list and forwards `Range` requests, so it can never act as an open relay
and audio still seeks.

Safari also uses an internal relay (`/api/browse?url=…`) so embedded web pages
work on Railway without relying on external proxy services.
