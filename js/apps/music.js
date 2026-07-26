import { esc, loadJSON, saveJSON, uid, showDesktopToast, ensureStyle, proxied } from "./shared.js";

const STORE_KEY = "gg-music-v2";
const CATALOG = [
  {
    id: "homewrecker",
    title: "Homewrecker",
    artist: "sombr",
    album: "In The Know",
    genre: "Pop",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    art: "https://picsum.photos/id/64/600/600",
    duration: 186,
  },
  {
    id: "superbowl",
    title: "Super Bowl LXI Halftime Show",
    artist: "Bad Bunny",
    album: "Debí Tirar Más Fotos",
    genre: "Latin",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    art: "https://picsum.photos/id/1011/600/600",
    duration: 214,
  },
  {
    id: "lights",
    title: "Lights Burn Dimmer",
    artist: "Fred again.., Jamie T",
    album: "USB",
    genre: "Electronic",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    art: "https://picsum.photos/id/1015/600/600",
    duration: 198,
  },
  {
    id: "get-in-girl",
    title: "Get In Girl",
    artist: "Meghan Trainor",
    album: "Timeless",
    genre: "Pop",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    art: "https://picsum.photos/id/1027/600/600",
    duration: 172,
  },
  {
    id: "cloud-9",
    title: "Cloud 9",
    artist: "Megan Moroney",
    album: "Am I Okay?",
    genre: "Country",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    art: "https://picsum.photos/id/1082/600/600",
    duration: 201,
  },
  {
    id: "shadows",
    title: "SHADOWS",
    artist: "John Summit, LAVINIA",
    album: "SHADOWS",
    genre: "Dance",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    art: "https://picsum.photos/id/1060/600/600",
    duration: 224,
    store: true,
  },
  {
    id: "two-hearts",
    title: "Two Hearts",
    artist: "Danny L Harle, Dua Lipa",
    album: "Club Future Nostalgia",
    genre: "Pop",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    art: "https://picsum.photos/id/1080/600/600",
    duration: 191,
  },
  {
    id: "somebody",
    title: "Somebody",
    artist: "Good Neighbours",
    album: "Good Neighbours",
    genre: "Indie",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    art: "https://picsum.photos/id/1016/600/600",
    duration: 168,
  },
  {
    id: "other-side",
    title: "other side.",
    artist: "Brent Faiyaz",
    album: "Lesser Men",
    genre: "R&B",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    art: "https://picsum.photos/id/1005/600/600",
    duration: 205,
  },
  {
    id: "casual-lace",
    title: "Casual Lace",
    artist: "flowerovlove",
    album: "Falling For L",
    genre: "Pop",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    art: "https://picsum.photos/id/1025/600/600",
    duration: 179,
  },
  {
    id: "changes",
    title: "Changes",
    artist: "Charlie Puth",
    album: "Whatever's Clever!",
    genre: "Pop",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    art: "https://picsum.photos/id/1012/600/600",
    duration: 203,
  },
  {
    id: "wuthering",
    title: "Wuthering Heights",
    artist: "Charli xcx",
    album: "Wuthering Heights",
    genre: "Pop",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    art: "https://picsum.photos/id/338/800/800",
    duration: 216,
  },
  {
    id: "everyday-hits",
    title: "Everyday Hits",
    artist: "Apple Music Hits",
    album: "Everyday Hits",
    genre: "Pop",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    art: "https://picsum.photos/id/106/800/800",
    duration: 240,
  },
  {
    id: "synth-fog",
    title: "Fog Bank Synth",
    artist: "Golden Gate Generator",
    album: "Offline",
    genre: "Synth",
    synth: true,
    art: "",
    duration: 28,
  },
  {
    id: "synth-bridge",
    title: "Bridge Harmonics",
    artist: "Golden Gate Generator",
    album: "Offline",
    genre: "Synth",
    synth: true,
    freq: 196,
    art: "",
    duration: 28,
  },
];

const FEATURED = [
  {
    label: "NEW SOUNDTRACK",
    title: "Wuthering Heights",
    artist: "Charli xcx",
    caption: "Charli trades the decadence of the club for windswept hills and gothic pop.",
    art: "https://picsum.photos/id/338/900/900",
    trackId: "wuthering",
  },
  {
    label: "UPDATED PLAYLIST",
    title: "Everyday Hits",
    artist: "Apple Music Hits",
    caption: "Modern pop, clean and simple.",
    art: "https://picsum.photos/id/106/900/900",
    trackId: "everyday-hits",
  },
];

const LYRICS = [
  { t: 0, line: "Fog lifts over the strait" },
  { t: 4, line: "Steel cables hum in amber light" },
  { t: 8, line: "Liquid glass refracts the bay" },
  { t: 12, line: "Soft pulses keep the night awake" },
  { t: 16, line: "Crossfade into morning gold" },
  { t: 20, line: "Equalizer paints the skyline bold" },
  { t: 24, line: "Shuffle through the bridge again" },
  { t: 28, line: "Repeat until the fog rolls in" },
];

const TOP_NAV = [
  { id: "search", label: "Search", icon: "search" },
  { id: "home", label: "Home", icon: "home" },
  { id: "new", label: "New", icon: "new" },
  { id: "radio", label: "Radio", icon: "radio" },
];

const NAV_GROUPS = [
  {
    label: "Library",
    items: [
      { id: "pins", label: "Pins", icon: "pins", chevron: true },
      { id: "recent", label: "Recently Added", icon: "recent" },
      { id: "artists", label: "Artists", icon: "artists" },
      { id: "albums", label: "Albums", icon: "albums" },
      { id: "songs", label: "Songs", icon: "songs" },
      { id: "videos", label: "Music Videos", icon: "videos" },
    ],
  },
  {
    label: "Store",
    items: [{ id: "store", label: "iTunes Store", icon: "store" }],
  },
];

const NAV = [...TOP_NAV, ...NAV_GROUPS.flatMap((g) => g.items), { id: "playlists", label: "All Playlists", icon: "playlists" }];

const PLAYLIST_SEED = [
  { id: "pl-favorites", title: "Favorite Songs", trackIds: ["changes", "homewrecker", "cloud-9"], kind: "fav" },
  { id: "pl-focus", title: "Work focus", trackIds: ["lights", "somebody", "synth-fog"], kind: "folder" },
  {
    id: "pl-kids",
    title: "Kids stuff",
    trackIds: ["get-in-girl", "two-hearts"],
    kind: "art",
    art: "https://picsum.photos/id/1011/80/80",
  },
  {
    id: "pl-olivia",
    title: "Olivia's Best",
    trackIds: ["cloud-9", "casual-lace", "other-side"],
    kind: "art",
    art: "https://picsum.photos/id/64/80/80",
  },
  {
    id: "pl-chill",
    title: "Pop Chill",
    trackIds: ["somebody", "changes", "lights"],
    kind: "art",
    art: "https://picsum.photos/id/1025/80/80",
  },
];

function muSvg(kind, className = "mu-ico") {
  const paths = {
    search:
      '<circle cx="7" cy="7" r="4.2" fill="none" stroke="currentColor" stroke-width="1.45"/><path d="M10.2 10.2L13 13" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>',
    home: '<path d="M2.5 7.2L8 2.8l5.5 4.4V13a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V7.2z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/><path d="M6.2 14V9.2h3.6V14" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    new: '<rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.35"/><rect x="9" y="2.2" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.35"/><rect x="2.2" y="9" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.35"/><rect x="9" y="9" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.35"/>',
    radio:
      '<path d="M3.2 10.2a4.8 4.8 0 0 1 9.6 0" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><path d="M5 10.2a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><circle cx="8" cy="11.6" r="1.35" fill="currentColor"/><path d="M11.5 3.2l-2.2 4.2" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>',
    pins: '<path d="M8.8 2.8l4.4 4.4-1.5 1.5-1.2-.3-3.1 3.1-.9-.9 3.1-3.1-.3-1.2 1.5-1.5z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M6.2 9.8L3.4 13.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>',
    recent:
      '<circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.8v3.5l2.4 1.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>',
    artists:
      '<rect x="5.5" y="2.4" width="5" height="8.2" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.35"/><path d="M5.5 7.2H4.2a1.4 1.4 0 0 0 0 2.8h1.3M10.5 7.2h1.3a1.4 1.4 0 0 1 0 2.8h-1.3" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 10.6v2.8" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>',
    albums:
      '<rect x="3" y="4.2" width="10" height="8.2" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.35"/><path d="M5 4.2V3.5a1 1 0 0 1 1-1h6.4a1 1 0 0 1 1 1v7.6" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    songs:
      '<path d="M6.2 12.6a1.75 1.75 0 1 1-1.65-1.75c.28 0 .5.05.75.15V4.1l6.3-1.5v7.7a1.75 1.75 0 1 1-1.65-1.7c.26 0 .48.04.72.13V5L7.3 5.85v6.75z" fill="currentColor"/>',
    videos:
      '<rect x="2.4" y="3.6" width="11.2" height="8.8" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.35"/><path d="M6.4 11.2a1.2 1.2 0 1 1-1.1-1.15c.18 0 .34.03.5.1V6.4l4.2-.95v4.8a1.2 1.2 0 1 1-1.1-1.15c.16 0 .3.03.45.1V7.1L7.1 7.65v3.55z" fill="currentColor"/>',
    store:
      '<path d="M4.2 5.2h7.6l-.6 7.2a1.2 1.2 0 0 1-1.2 1.1H6a1.2 1.2 0 0 1-1.2-1.1L4.2 5.2z" fill="none" stroke="currentColor" stroke-width="1.35"/><path d="M6 5.2V4.2a2 2 0 0 1 4 0v1" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>',
    playlists:
      '<rect x="2.4" y="2.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/><rect x="6.4" y="2.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/><rect x="10.4" y="2.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/><rect x="2.4" y="6.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/><rect x="6.4" y="6.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/><rect x="10.4" y="6.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/><rect x="2.4" y="10.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/><rect x="6.4" y="10.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/><rect x="10.4" y="10.4" width="3.2" height="3.2" rx=".7" fill="currentColor"/>',
    star: '<path d="M8 2.4l1.5 3.2 3.5.4-2.6 2.4.7 3.4L8 10.1 4.9 11.8l.7-3.4L3 6l3.5-.4L8 2.4z" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><rect x="2.6" y="2.6" width="10.8" height="10.8" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    folder:
      '<path d="M2.5 5.2V4.2a1 1 0 0 1 1-1h3.1l1.2 1.3h4.7a1 1 0 0 1 1 1v.7M2.5 5.2h11a1 1 0 0 1 1 1v5.6a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V6.2a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    chevron: '<path d="M6 4.5l3.5 3.5L6 11.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    more: '<circle cx="3.5" cy="8" r="1.15" fill="currentColor"/><circle cx="8" cy="8" r="1.15" fill="currentColor"/><circle cx="12.5" cy="8" r="1.15" fill="currentColor"/>',
    lyrics:
      '<path d="M3.2 3.6h9.6a1.2 1.2 0 0 1 1.2 1.2v5.2a1.2 1.2 0 0 1-1.2 1.2H7.2L4 13.4V11.2H3.2A1.2 1.2 0 0 1 2 10V4.8a1.2 1.2 0 0 1 1.2-1.2z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 6.2h5M5.5 8.4h3.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
    queue:
      '<path d="M3 4.5h10M3 8h10M3 11.5h7" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>',
    airplay:
      '<path d="M3.2 10.2V4.4A1.2 1.2 0 0 1 4.4 3.2h7.2a1.2 1.2 0 0 1 1.2 1.2v5.8" fill="none" stroke="currentColor" stroke-width="1.35"/><path d="M8 9.2l3.2 3.6H4.8L8 9.2z" fill="currentColor"/>',
    volume:
      '<path d="M2.4 6.2h2.1L7 3.8v8.4L4.5 9.8H2.4V6.2z" fill="currentColor"/><path d="M9 5.4a3.2 3.2 0 0 1 0 5.2M10.8 3.8a5.2 5.2 0 0 1 0 8.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
    shuffle:
      '<path d="M2 4.2h2.8l2.2 3.2M11 4.2h3M12.6 2.6L14.4 4.2 12.6 5.8M2 11.8h2.8l1.4-2M11 11.8h3M12.6 10.2l1.8 1.6-1.8 1.6M7.4 7.4l1.4 2" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',
    prev: '<path d="M3.2 8V4.8h1.4V8H3.2zm1.8 0l7.2-4.2v8.4L5 8z" fill="currentColor"/>',
    next: '<path d="M12.8 8v3.2h-1.4V8h1.4zM11 8L3.8 12.2V3.8L11 8z" fill="currentColor"/>',
    play: '<path d="M5 3.6l8.2 4.4L5 12.4V3.6z" fill="currentColor"/>',
    pause: '<rect x="4" y="3.6" width="2.6" height="8.8" rx=".6" fill="currentColor"/><rect x="9.4" y="3.6" width="2.6" height="8.8" rx=".6" fill="currentColor"/>',
    repeat:
      '<path d="M3.2 6.2V5a1.2 1.2 0 0 1 1.2-1.2h7.2L10.2 2.4M12.8 9.8V11a1.2 1.2 0 0 1-1.2 1.2H4.4l1.4 1.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  return `<svg class="${className}" viewBox="0 0 16 16" aria-hidden="true">${paths[kind] || paths.songs}</svg>`;
}

function muIcon(kind) {
  return muSvg(kind, "mu-ico");
}

function installStyles() {
  ensureStyle(
    "gg-music-app-css",
    `.gg-mu{--mu-red:#fa2d48;--mu-text:#1d1d1f;--mu-muted:#6e6e73;--mu-line:rgba(0,0,0,.08);--mu-side:rgba(242,244,247,.78);width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:var(--mu-text);font-size:12px;line-height:1.25;background:#fff;position:relative}
.gg-mu *{box-sizing:border-box}
.gg-mu button,.gg-mu input,.gg-mu select{font:inherit;color:inherit}
.gg-mu button{border:0;cursor:pointer;background:transparent}
.gg-mu-side{
  width:188px;flex:0 0 188px;padding:8px 8px 10px;overflow:auto;display:flex;flex-direction:column;gap:1px;
  background:var(--mu-side);border-right:0;
  backdrop-filter:blur(40px) saturate(180%);-webkit-backdrop-filter:blur(40px) saturate(180%);
}
.gg-mu-slabel{margin:12px 10px 4px;font-size:11px;font-weight:600;color:var(--mu-muted);letter-spacing:-.01em}
.gg-mu-sitem{
  width:100%;display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:7px;
  font-size:12.5px;text-align:left;margin-bottom:1px;color:var(--mu-text);position:relative;
}
.gg-mu-sitem:hover{background:rgba(0,0,0,.045)}
.gg-mu-sitem.active{background:rgba(0,0,0,.075);color:var(--mu-red);font-weight:600}
.gg-mu-sitem .mu-ico{width:15px;height:15px;flex:0 0 auto;color:var(--mu-red)}
.gg-mu-sitem .mu-chev{width:10px;height:10px;color:var(--mu-muted);margin-right:-2px;flex:0 0 auto}
.gg-mu-sitem .mu-avatar{width:18px;height:18px;border-radius:50%;object-fit:cover;flex:0 0 auto;background:#ddd}
.gg-mu-sitem .mu-folder-ico{width:15px;height:15px;flex:0 0 auto;color:var(--mu-red)}
.gg-mu-profile{
  margin-top:auto;padding:10px 8px 2px;display:flex;align-items:center;gap:8px;
  border-top:1px solid rgba(0,0,0,.06);flex:0 0 auto;
}
.gg-mu-profile img{width:26px;height:26px;border-radius:50%;object-fit:cover;background:#c7c7cc}
.gg-mu-profile span{font-size:12px;font-weight:550}
.gg-mu-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff;position:relative}
.gg-mu-content{flex:1;min-height:0;overflow:auto;padding:10px 22px 88px;background:#fff}
.gg-mu-page-title{margin:4px 0 14px;font-size:28px;font-weight:750;letter-spacing:-.03em;line-height:1.05}
.gg-mu-featured{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:22px}
.gg-mu-feat{text-align:left;padding:0;display:block;width:100%}
.gg-mu-feat .lbl{font-size:10px;font-weight:650;letter-spacing:.04em;color:var(--mu-muted);margin-bottom:2px}
.gg-mu-feat strong{display:block;font-size:17px;font-weight:700;letter-spacing:-.02em;line-height:1.15}
.gg-mu-feat .by{font-size:13px;color:var(--mu-muted);margin-bottom:8px}
.gg-mu-feat .cover{position:relative;width:100%;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#e8e8ed;box-shadow:0 8px 24px rgba(0,0,0,.12)}
.gg-mu-feat .cover img{width:100%;height:100%;object-fit:cover;display:block}
.gg-mu-feat .cover .cap{
  position:absolute;left:0;right:0;bottom:0;padding:28px 14px 12px;color:#fff;font-size:12px;line-height:1.35;font-weight:550;
  background:linear-gradient(to top,rgba(0,0,0,.62),rgba(0,0,0,0));
}
.gg-mu-sec{display:flex;align-items:center;gap:4px;margin:4px 0 10px}
.gg-mu-sec h2{margin:0;font-size:17px;font-weight:700;letter-spacing:-.02em}
.gg-mu-sec .chev{color:var(--mu-muted);display:grid;place-items:center}
.gg-mu-latest{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 18px}
.gg-mu-songrow{
  display:grid;grid-template-columns:40px 1fr 22px;gap:10px;align-items:center;
  padding:7px 2px;border-radius:6px;text-align:left;width:100%;min-width:0;
}
.gg-mu-songrow:hover{background:rgba(0,0,0,.03)}
.gg-mu-songrow.active{background:rgba(250,45,72,.08)}
.gg-mu-songrow img,.gg-mu-songrow .ph{
  width:40px;height:40px;border-radius:5px;object-fit:cover;background:linear-gradient(135deg,#ff375f,#ff9f0a)
}
.gg-mu-songrow .ph{display:grid;place-items:center;color:#fff;font-size:12px}
.gg-mu-songrow .meta{min-width:0}
.gg-mu-songrow .meta strong{display:block;font-size:12.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gg-mu-songrow .meta .m{font-size:11.5px;color:var(--mu-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gg-mu-songrow .dots{color:var(--mu-muted);opacity:.7;display:grid;place-items:center}
.gg-mu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:16px 14px;padding:4px 0 16px}
.gg-mu-tile{text-align:left;padding:0;border-radius:0;background:transparent}
.gg-mu-tile img,.gg-mu-tile .art{
  width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;display:block;margin-bottom:6px;
  background:linear-gradient(135deg,#ff2d55,#5e5ce6);box-shadow:0 1px 3px rgba(0,0,0,.12)
}
.gg-mu-tile .art{display:grid;place-items:center;font-size:22px;color:rgba(255,255,255,.7)}
.gg-mu-tile strong{display:block;font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-mu-tile .m{font-size:11px;color:var(--mu-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-mu-table{width:100%;border-collapse:collapse;table-layout:fixed}
.gg-mu-table th{
  position:sticky;top:0;z-index:2;text-align:left;font-size:11px;font-weight:600;
  color:var(--mu-muted);padding:4px 8px;border-bottom:1px solid var(--mu-line);
  background:rgba(255,255,255,.94);backdrop-filter:blur(12px);
}
.gg-mu-table th:first-child,.gg-mu-table td:first-child{width:36%;padding-left:4px}
.gg-mu-table th:nth-child(2),.gg-mu-table td:nth-child(2){width:24%}
.gg-mu-table th:nth-child(3),.gg-mu-table td:nth-child(3){width:24%}
.gg-mu-table th:nth-child(4),.gg-mu-table td:nth-child(4){width:8%;text-align:right}
.gg-mu-table th:nth-child(5),.gg-mu-table td:nth-child(5){width:8%;text-align:right;padding-right:4px}
.gg-mu-table td{padding:6px 8px;font-size:12px;border-bottom:1px solid rgba(0,0,0,.04);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gg-mu-table tr{cursor:pointer}
.gg-mu-table tr:hover td{background:rgba(0,0,0,.03)}
.gg-mu-table tr.active td{background:rgba(250,45,72,.1)}
.gg-mu-table .song{display:flex;align-items:center;gap:8px;min-width:0}
.gg-mu-table .song img,.gg-mu-table .song .ph{
  width:28px;height:28px;border-radius:4px;object-fit:cover;flex:0 0 auto;background:linear-gradient(135deg,#ff2d55,#5e5ce6)
}
.gg-mu-table .song .ph{display:grid;place-items:center;font-size:10px;color:#fff}
.gg-mu-table .song span{overflow:hidden;text-overflow:ellipsis}
.gg-mu-empty{padding:32px;text-align:center;color:var(--mu-muted);font-size:12px}
.gg-mu-searchbox{
  height:32px;width:100%;max-width:360px;margin:0 0 16px;padding:0 10px 0 30px;border-radius:8px;font-size:13px;
  border:0;background:rgba(0,0,0,.06);color:var(--mu-text);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%236e6e73' stroke-width='1.6'%3E%3Ccircle cx='5' cy='5' r='3.5'/%3E%3Cpath d='M8 8l2.5 2.5' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:10px 50%;
}
.gg-mu-dock{
  position:absolute;left:50%;bottom:14px;transform:translateX(-50%);
  width:min(720px,calc(100% - 28px));height:52px;border-radius:14px;
  display:grid;grid-template-columns:auto minmax(180px,1fr) auto;align-items:center;gap:10px;
  padding:0 12px;z-index:5;
  background:rgba(255,255,255,.92);border:1px solid rgba(0,0,0,.08);
  box-shadow:0 10px 36px rgba(0,0,0,.14),0 1px 2px rgba(0,0,0,.06);
  backdrop-filter:blur(28px) saturate(160%);-webkit-backdrop-filter:blur(28px) saturate(160%);
}
.gg-mu-transport{display:flex;align-items:center;gap:1px}
.gg-mu-transport button{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#1d1d1f}
.gg-mu-transport button:hover{background:rgba(0,0,0,.06)}
.gg-mu-transport button.on{color:var(--mu-red)}
.gg-mu-transport [data-play]{width:32px;height:32px}
.gg-mu-transport .mu-ico{width:15px;height:15px}
.gg-mu-now{
  min-width:0;height:40px;border-radius:8px;position:relative;overflow:hidden;
  display:grid;grid-template-columns:34px 1fr;gap:8px;align-items:center;padding:0 8px 0 3px;
  background:rgba(0,0,0,.035);
}
.gg-mu-now-art{width:32px;height:32px;border-radius:4px;overflow:hidden;background:linear-gradient(135deg,#ff2d55,#ff9f0a)}
.gg-mu-now-art img{width:100%;height:100%;object-fit:cover;display:block}
.gg-mu-now-t{font-size:12px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.15}
.gg-mu-now-a{font-size:11px;color:var(--mu-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.15}
.gg-mu-now-seek{position:absolute;left:0;right:0;bottom:0;height:2px;appearance:none;background:transparent;margin:0;padding:0;cursor:pointer}
.gg-mu-now-seek::-webkit-slider-runnable-track{height:2px;background:rgba(0,0,0,.12)}
.gg-mu-now-seek::-webkit-slider-thumb{-webkit-appearance:none;width:0;height:0}
.gg-mu-now-seek::-moz-range-track{height:2px;background:rgba(0,0,0,.12);border:0}
.gg-mu-now-seek::-moz-range-thumb{width:0;height:0;border:0}
.gg-mu-right{display:flex;align-items:center;gap:2px}
.gg-mu-ico-btn{width:26px;height:26px;border-radius:6px;display:grid;place-items:center;color:#3a3a3c}
.gg-mu-ico-btn:hover,.gg-mu-ico-btn.on{background:rgba(0,0,0,.06)}
.gg-mu-ico-btn.on{color:var(--mu-red)}
.gg-mu-ico-btn .mu-ico{width:15px;height:15px}
.gg-mu-vol{display:flex;align-items:center;gap:2px;width:88px;color:var(--mu-muted);margin-left:2px}
.gg-mu-vol .mu-ico{width:14px;height:14px;flex:0 0 auto}
.gg-mu-vol input[type=range]{flex:1;height:3px;accent-color:#8e8e93;min-width:0}
.gg-mu-sidepanel{
  position:absolute;right:12px;top:12px;bottom:78px;width:210px;z-index:4;
  border-radius:12px;border:1px solid var(--mu-line);padding:10px;overflow:auto;
  background:rgba(255,255,255,.94);box-shadow:0 8px 28px rgba(0,0,0,.1);
  backdrop-filter:blur(20px);display:none;
}
.gg-mu-sidepanel.open{display:block}
.gg-mu-lyrics{font-size:12px;line-height:1.55;color:var(--mu-muted)}
.gg-mu-lyrics .active{color:var(--mu-text);font-weight:650}
.gg-mu-queue button{width:100%;text-align:left;padding:5px 6px;border-radius:5px;font-size:11px;margin-bottom:2px}
.gg-mu-queue button:hover{background:rgba(0,0,0,.05)}
.gg-mu-queue button.active{background:rgba(250,45,72,.12)}
.gg-mu-eq{display:flex;gap:8px;margin-top:8px}
.gg-mu-eq label{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;color:var(--mu-muted)}
.gg-mu-eq input{writing-mode:bt-lr;appearance:slider-vertical;width:14px;height:64px}
.gg-mu-xfade{display:none}
@media(max-width:900px){
  .gg-mu-side{width:156px;flex-basis:156px}
  .gg-mu-featured{grid-template-columns:1fr}
  .gg-mu-latest{grid-template-columns:1fr 1fr}
  .gg-mu-dock{grid-template-columns:auto 1fr;height:auto;min-height:52px;padding:8px 10px;gap:8px}
  .gg-mu-right{grid-column:1/-1;justify-content:flex-end}
}
@media(max-width:640px){
  .gg-mu-latest{grid-template-columns:1fr}
  .gg-mu-side{width:132px;flex-basis:132px}
}`
  );
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function makeSynthUrl(freq = 220) {
  const sampleRate = 22050;
  const duration = 28;
  const samples = sampleRate * duration;
  const dataSize = samples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeString = (offset, value) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);
  for (let i = 0; i < samples; i += 1) {
    const t = i / sampleRate;
    const envelope = Math.min(1, t / 2) * Math.min(1, (duration - t) / 3);
    const wave =
      Math.sin(2 * Math.PI * freq * t) * 0.38 +
      Math.sin(2 * Math.PI * freq * 1.26 * t) * 0.24 +
      Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.18;
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, wave * envelope)) * 0x7fff, true);
  }
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

function defaultStore() {
  return {
    libraryIds: CATALOG.filter((t) => !t.store).map((t) => t.id),
    playlists: PLAYLIST_SEED.map((p) => ({ ...p, trackIds: [...p.trackIds] })),
    queue: [],
    volume: 0.72,
    shuffle: false,
    repeat: "off",
    eq: { low: 0, mid: 0, high: 0 },
    crossfade: 3,
    showLyrics: false,
    showEq: false,
    showQueue: false,
  };
}

function shuffleCopy(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** @param {HTMLElement} root @param {object} [_api] */
export function mountMusic(root, _api = {}) {
  installStyles();

  const saved = { ...defaultStore(), ...loadJSON(STORE_KEY, {}) };
  const catalogById = new Map(CATALOG.map((t) => [t.id, t]));
  let libraryIds = saved.libraryIds?.length
    ? saved.libraryIds.filter((id) => catalogById.has(id))
    : defaultStore().libraryIds;
  if (!libraryIds.length) libraryIds = defaultStore().libraryIds;
  let playlists = Array.isArray(saved.playlists) && saved.playlists.length ? saved.playlists : defaultStore().playlists;
  let view = "new";
  let filterKey = "";
  let searchQuery = "";
  let appleResults = [];
  let appleLoading = false;
  let appleEmbed = "";
  let appleSearchTimer = 0;
  let currentId = libraryIds.includes("changes") ? "changes" : libraryIds[0] || CATALOG[0].id;
  let queue = Array.isArray(saved.queue) && saved.queue.length ? saved.queue.filter((id) => catalogById.has(id)) : [...libraryIds];
  if (!queue.length) queue = [...libraryIds];
  let queueIndex = Math.max(0, queue.indexOf(currentId));
  let shuffle = !!saved.shuffle;
  let repeat = saved.repeat === "one" || saved.repeat === "all" ? saved.repeat : "off";
  let volume = Math.max(0, Math.min(1, Number(saved.volume) || 0.72));
  let crossfadeSec = Math.max(0, Math.min(12, Number(saved.crossfade) || 3));
  let eq = { low: 0, mid: 0, high: 0, ...(saved.eq || {}) };
  let showLyrics = !!saved.showLyrics;
  let showEq = !!saved.showEq;
  let showQueue = !!saved.showQueue;
  let playing = false;
  let seeking = false;
  const synthUrls = new Map();

  const audioA = new Audio();
  const audioB = new Audio();
  [audioA, audioB].forEach((a) => {
    a.preload = "metadata";
    a.crossOrigin = "anonymous";
  });
  let active = audioA;
  let fading = null;

  let audioCtx = null;
  let sourceA = null;
  let sourceB = null;
  let gainA = null;
  let gainB = null;
  let lowShelf = null;
  let midPeaking = null;
  let highShelf = null;
  let analyser = null;
  let masterGain = null;

  root.innerHTML = `
    <div class="gg-mu">
      <aside class="gg-mu-side">
        <div data-nav></div>
        <div data-playlist-nav></div>
        <button class="gg-mu-sitem" data-new-playlist type="button" style="margin-top:4px">
          <span class="mu-ico" style="display:grid;place-items:center;font-size:13px;font-weight:700;color:var(--mu-red)">+</span>
          <span>New Playlist</span>
        </button>
        <div class="gg-mu-profile">
          <img src="https://picsum.photos/id/1005/64/64" alt="" />
          <span>Danny Rico</span>
        </div>
      </aside>
      <main class="gg-mu-main">
        <div class="gg-mu-content" data-content></div>
        <aside class="gg-mu-sidepanel" data-sidepanel></aside>
        <div class="gg-mu-dock">
          <div class="gg-mu-transport">
            <button data-shuffle type="button" title="Shuffle" aria-label="Shuffle">${muIcon("shuffle")}</button>
            <button data-prev type="button" title="Previous" aria-label="Previous">${muIcon("prev")}</button>
            <button data-play type="button" title="Play/Pause" aria-label="Play">${muIcon("play")}</button>
            <button data-next type="button" title="Next" aria-label="Next">${muIcon("next")}</button>
            <button data-repeat type="button" title="Repeat" aria-label="Repeat">${muIcon("repeat")}</button>
          </div>
          <div class="gg-mu-now">
            <div class="gg-mu-now-art" data-art></div>
            <div style="min-width:0;padding-bottom:2px">
              <div class="gg-mu-now-t" data-now-title></div>
              <div class="gg-mu-now-a" data-now-artist></div>
            </div>
            <input class="gg-mu-now-seek" data-seek type="range" min="0" max="100" value="0" step="0.1" aria-label="Seek" />
          </div>
          <div class="gg-mu-right">
            <button class="gg-mu-ico-btn" data-more type="button" title="More">${muIcon("more")}</button>
            <button class="gg-mu-ico-btn" data-toggle-lyrics type="button" title="Lyrics">${muIcon("lyrics")}</button>
            <button class="gg-mu-ico-btn" data-toggle-queue type="button" title="Up Next">${muIcon("queue")}</button>
            <button class="gg-mu-ico-btn" data-airplay type="button" title="AirPlay">${muIcon("airplay")}</button>
            <div class="gg-mu-vol">
              ${muIcon("volume")}
              <input data-volume type="range" min="0" max="1" value="${volume}" step="0.01" aria-label="Volume" />
            </div>
            <span class="gg-mu-xfade"><input data-crossfade type="range" min="0" max="12" value="${crossfadeSec}" step="1" /></span>
          </div>
        </div>
      </main>
    </div>
  `;

  const content = root.querySelector("[data-content]");
  const seek = root.querySelector("[data-seek]");
  const volumeEl = root.querySelector("[data-volume]");
  const sidepanel = root.querySelector("[data-sidepanel]");

  function persist() {
    saveJSON(STORE_KEY, {
      libraryIds,
      playlists,
      queue,
      volume,
      shuffle,
      repeat,
      eq,
      crossfade: crossfadeSec,
      showLyrics,
      showEq,
      showQueue,
      currentId,
    });
  }

  function trackById(id) {
    return catalogById.get(id) || CATALOG[0];
  }

  function libraryTracks() {
    return libraryIds.map(trackById).filter(Boolean);
  }

  function trackUrl(track) {
    if (!track.synth) return track.url;
    if (!synthUrls.has(track.id)) synthUrls.set(track.id, makeSynthUrl(track.freq || 220));
    return synthUrls.get(track.id);
  }

  function ensureAudioGraph() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    sourceA = audioCtx.createMediaElementSource(audioA);
    sourceB = audioCtx.createMediaElementSource(audioB);
    gainA = audioCtx.createGain();
    gainB = audioCtx.createGain();
    lowShelf = audioCtx.createBiquadFilter();
    midPeaking = audioCtx.createBiquadFilter();
    highShelf = audioCtx.createBiquadFilter();
    analyser = audioCtx.createAnalyser();
    masterGain = audioCtx.createGain();
    lowShelf.type = "lowshelf";
    lowShelf.frequency.value = 230;
    midPeaking.type = "peaking";
    midPeaking.frequency.value = 1000;
    midPeaking.Q.value = 1;
    highShelf.type = "highshelf";
    highShelf.frequency.value = 3200;
    analyser.fftSize = 128;
    sourceA.connect(gainA);
    sourceB.connect(gainB);
    gainA.connect(lowShelf);
    gainB.connect(lowShelf);
    lowShelf.connect(midPeaking);
    midPeaking.connect(highShelf);
    highShelf.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
    gainA.gain.value = 1;
    gainB.gain.value = 0;
    applyEq();
    applyVolume();
  }

  function applyEq() {
    if (!lowShelf) return;
    lowShelf.gain.value = eq.low;
    midPeaking.gain.value = eq.mid;
    highShelf.gain.value = eq.high;
  }

  function applyVolume() {
    if (masterGain) masterGain.gain.value = volume;
    else {
      audioA.volume = volume;
      audioB.volume = volume;
    }
  }

  function rebuildQueue(preferId = currentId) {
    const base = libraryIds.length ? [...libraryIds] : CATALOG.filter((t) => !t.store).map((t) => t.id);
    queue = shuffle ? shuffleCopy(base) : base;
    queueIndex = Math.max(0, queue.indexOf(preferId));
    if (queueIndex < 0) queueIndex = 0;
    currentId = queue[queueIndex] || preferId;
  }

  async function playUrlOn(el, url, startAt = 0) {
    if (el.src !== url) {
      el.src = proxied(url);
      el.load();
    }
    try {
      if (startAt > 0) el.currentTime = startAt;
    } catch {
      /* ignore */
    }
    await el.play();
  }

  async function startTrack(id, { autoplay = true } = {}) {
    ensureAudioGraph();
    if (audioCtx.state === "suspended") await audioCtx.resume();
    currentId = id;
    const idx = queue.indexOf(id);
    queueIndex = idx >= 0 ? idx : queueIndex;
    const track = trackById(id);
    const url = trackUrl(track);
    if (fading) {
      clearInterval(fading);
      fading = null;
    }
    const incoming = active === audioA ? audioB : audioA;
    const outgoing = active;
    const inGain = incoming === audioA ? gainA : gainB;
    const outGain = outgoing === audioA ? gainA : gainB;
    try {
      if (!autoplay) {
        if (incoming.src !== url) {
          incoming.src = proxied(url);
          incoming.load();
        }
        playing = false;
        active = incoming;
        outGain.gain.value = 0;
        inGain.gain.value = 1;
      } else {
        await playUrlOn(incoming, url, 0);
        playing = true;
        if (crossfadeSec > 0 && !outgoing.paused && outgoing !== incoming && Number.isFinite(outgoing.duration)) {
          const steps = Math.max(8, crossfadeSec * 20);
          let i = 0;
          inGain.gain.value = 0;
          outGain.gain.value = 1;
          fading = setInterval(() => {
            i += 1;
            const p = i / steps;
            inGain.gain.value = p;
            outGain.gain.value = 1 - p;
            if (i >= steps) {
              clearInterval(fading);
              fading = null;
              outgoing.pause();
              outGain.gain.value = 0;
              inGain.gain.value = 1;
            }
          }, 50);
        } else {
          outgoing.pause();
          outGain.gain.value = 0;
          inGain.gain.value = 1;
        }
        active = incoming;
      }
    } catch (err) {
      playing = false;
      showDesktopToast(err.message || "Playback failed");
    }
    persist();
    renderChrome();
    renderContent();
    renderSidepanel();
  }

  function nextTrack(force = false) {
    if (repeat === "one" && !force) {
      startTrack(currentId);
      return;
    }
    if (queueIndex >= queue.length - 1) {
      if (repeat === "all") {
        queueIndex = 0;
        startTrack(queue[0]);
      } else {
        playing = false;
        active.pause();
        renderChrome();
      }
      return;
    }
    queueIndex += 1;
    startTrack(queue[queueIndex]);
  }

  function prevTrack() {
    if (active.currentTime > 3) {
      active.currentTime = 0;
      return;
    }
    queueIndex = (queueIndex - 1 + queue.length) % queue.length;
    startTrack(queue[queueIndex]);
  }

  function renderNav() {
    const topHtml = TOP_NAV.map(
      (item) => `
      <button class="gg-mu-sitem ${view === item.id ? "active" : ""}" data-view="${item.id}" type="button">
        ${muIcon(item.icon)}
        <span>${esc(item.label)}</span>
      </button>`
    ).join("");

    const groupsHtml = NAV_GROUPS.map(
      (group) => `
      <div class="gg-mu-slabel">${esc(group.label)}</div>
      ${group.items
        .map(
          (item) => `
      <button class="gg-mu-sitem ${view === item.id ? "active" : ""}" data-view="${item.id}" type="button">
        ${item.chevron ? muSvg("chevron", "mu-chev") : ""}
        ${muIcon(item.icon)}
        <span>${esc(item.label)}</span>
      </button>`
        )
        .join("")}`
    ).join("");

    root.querySelector("[data-nav]").innerHTML =
      topHtml +
      groupsHtml +
      `<div class="gg-mu-slabel">Playlists</div>
      <button class="gg-mu-sitem ${view === "playlists" ? "active" : ""}" data-view="playlists" type="button">
        ${muIcon("playlists")}
        <span>All Playlists</span>
      </button>`;

    root.querySelector("[data-playlist-nav]").innerHTML = playlists
      .map((pl) => {
        const active = view === "playlist" && filterKey === pl.id;
        let leading = muIcon("playlists");
        if (pl.kind === "fav") leading = muIcon("star");
        else if (pl.kind === "folder") leading = `${muSvg("chevron", "mu-chev")}${muIcon("folder")}`;
        else if (pl.kind === "art" && pl.art)
          leading = `<img class="mu-avatar" src="${esc(pl.art)}" alt="" />`;
        return `
      <button class="gg-mu-sitem ${active ? "active" : ""}" data-open-playlist="${esc(pl.id)}" type="button">
        ${leading}
        <span>${esc(pl.title)}</span>
      </button>`;
      })
      .join("");
  }

  function songRow(track) {
    return `
      <button class="gg-mu-songrow ${track.id === currentId ? "active" : ""}" data-play-id="${esc(track.id)}" type="button">
        ${track.art ? `<img src="${esc(track.art)}" alt="" loading="lazy" />` : `<span class="ph">♪</span>`}
        <div class="meta">
          <strong>${esc(track.title)}</strong>
          <div class="m">${esc(track.artist)}</div>
        </div>
        <span class="dots" data-song-menu="${esc(track.id)}" title="More">${muIcon("more")}</span>
      </button>`;
  }

  function trackTable(tracks, { allowAdd = false, playAttr = "data-play-id" } = {}) {
    if (!tracks.length) return `<div class="gg-mu-empty">No songs</div>`;
    return `
      <table class="gg-mu-table">
        <thead><tr><th>Song</th><th>Artist</th><th>Album</th><th>Time</th><th></th></tr></thead>
        <tbody>
          ${tracks
            .map((track) => {
              const inLib = libraryIds.includes(track.id);
              return `
            <tr class="${track.id === currentId ? "active" : ""}" ${playAttr}="${esc(track.id)}">
              <td><div class="song">${
                track.art
                  ? `<img src="${esc(track.art)}" alt="" loading="lazy" />`
                  : `<span class="ph">♪</span>`
              }<span>${esc(track.title)}</span></div></td>
              <td>${esc(track.artist)}</td>
              <td>${esc(track.album)}</td>
              <td>${
                allowAdd && !inLib
                  ? `<button type="button" data-add-lib="${esc(track.id)}" style="font-size:11px;color:var(--mu-red)">Get</button>`
                  : formatTime(track.duration)
              }</td>
              <td><button type="button" data-queue="${esc(track.id)}" title="Add to Up Next" style="opacity:.55">${muIcon("more")}</button></td>
            </tr>`;
            })
            .join("")}
        </tbody>
      </table>`;
  }

  function renderNewView(tracks) {
    const latest = tracks.filter((t) => !t.synth).slice(0, 12);
    return `
      <h1 class="gg-mu-page-title">New</h1>
      <div class="gg-mu-featured">
        ${FEATURED.map(
          (f) => `
          <button class="gg-mu-feat" data-play-id="${esc(f.trackId)}" type="button">
            <div class="lbl">${esc(f.label)}</div>
            <strong>${esc(f.title)}</strong>
            <div class="by">${esc(f.artist)}</div>
            <div class="cover">
              <img src="${esc(f.art)}" alt="" loading="lazy" />
              <div class="cap">${esc(f.caption)}</div>
            </div>
          </button>`
        ).join("")}
      </div>
      <div class="gg-mu-sec">
        <h2>Latest Songs</h2>
        <span class="chev">${muIcon("chevron")}</span>
      </div>
      <div class="gg-mu-latest">${latest.map(songRow).join("")}</div>`;
  }

  function appleEmbedUrl(item) {
    const country = String(item.country || "us").toLowerCase();
    const album = encodeURIComponent(String(item.collectionName || item.trackName || "music").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
    return `https://embed.music.apple.com/${country}/album/${album}/${item.collectionId}?i=${item.trackId}`;
  }

  async function searchAppleMusic(query) {
    const term = query.trim();
    if (term.length < 2) { appleResults = []; appleLoading = false; renderContent(); return; }
    appleLoading = true;
    renderContent();
    const url = `https://itunes.apple.com/search?media=music&entity=song&limit=18&term=${encodeURIComponent(term)}`;
    try {
      let response;
      response = await fetch(proxied(url));
      if (!response.ok) throw new Error(`Search failed (${response.status})`);
      const data = await response.json();
      if (searchQuery.trim() !== term) return;
      appleResults = Array.isArray(data.results) ? data.results.filter((item) => item.trackId && item.collectionId) : [];
    } catch {
      if (searchQuery.trim() === term) appleResults = [];
    } finally {
      if (searchQuery.trim() === term) { appleLoading = false; renderContent(); }
    }
  }

  function renderContent() {
    const tracks = libraryTracks();
    let body = "";

    if (view === "new" || view === "home") {
      body = renderNewView(tracks);
      if (view === "home") {
        body = body.replace(">New<", ">Home<").replace("Latest Songs", "Listen Now");
      }
    } else if (view === "search") {
      const q = searchQuery.trim().toLowerCase();
      const hits = q
        ? CATALOG.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.artist.toLowerCase().includes(q) ||
              t.album.toLowerCase().includes(q)
          )
        : tracks.slice(0, 9);
      const appleRows = appleLoading
        ? `<div class="gg-mu-empty">Searching Apple Music…</div>`
        : appleResults.length
          ? `<div class="gg-mu-sec"><h2>Apple Music</h2></div><div class="gg-mu-latest">${appleResults.map((item, index) => `
            <button class="gg-mu-songrow" type="button" data-apple-result="${index}">
              ${item.artworkUrl100 ? `<img src="${esc(item.artworkUrl100.replace("100x100bb", "200x200bb"))}" alt="" loading="lazy" />` : `<span class="ph">♪</span>`}
              <div class="meta"><strong>${esc(item.trackName || "Untitled")}</strong><div class="m">${esc(item.artistName || "Apple Music")} · ${esc(item.collectionName || "")}</div></div>
              <span class="dots">▶</span>
            </button>`).join("")}</div>`
          : searchQuery.trim().length > 1 ? `<div class="gg-mu-empty">No Apple Music results yet.</div>` : "";
      body = `
        <h1 class="gg-mu-page-title">Search</h1>
        <input class="gg-mu-searchbox" data-main-search type="search" placeholder="Artists, Songs, Lyrics, and More" value="${esc(searchQuery)}" />
        ${appleEmbed ? `<iframe class="gg-mu-apple-embed" title="Apple Music player" allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write" sandbox="allow-forms allow-popups allow-same-origin allow-scripts" src="${esc(appleEmbed)}"></iframe>` : ""}
        ${appleRows}
        <div class="gg-mu-sec"><h2>Library</h2></div><div class="gg-mu-latest">${hits.map(songRow).join("")}</div>`;
    } else if (view === "radio") {
      body = `
        <h1 class="gg-mu-page-title">Radio</h1>
        <div class="gg-mu-featured">
          ${FEATURED.map(
            (f) => `
            <button class="gg-mu-feat" data-play-id="${esc(f.trackId)}" type="button">
              <div class="lbl">STATION</div>
              <strong>${esc(f.artist)} Radio</strong>
              <div class="by">Featuring ${esc(f.title)}</div>
              <div class="cover"><img src="${esc(f.art)}" alt="" /><div class="cap">Live &amp; on demand radio.</div></div>
            </button>`
          ).join("")}
        </div>`;
    } else if (view === "recent" || view === "pins") {
      body = `<h1 class="gg-mu-page-title">${view === "pins" ? "Pins" : "Recently Added"}</h1>
        <div class="gg-mu-grid">${[...new Map(tracks.map((t) => [t.album, t])).values()]
          .map(
            (track) => `<button class="gg-mu-tile" data-filter-album="${esc(track.album)}" type="button"><img src="${esc(track.art || "")}" alt=""/><strong>${esc(track.album)}</strong><div class="m">${esc(track.artist)}</div></button>`
          )
          .join("")}</div>`;
    } else if (view === "songs") {
      body = `<h1 class="gg-mu-page-title">Songs</h1>${trackTable(tracks)}`;
    } else if (view === "artists") {
      const artists = [...new Set(tracks.map((t) => t.artist))];
      body = `<h1 class="gg-mu-page-title">Artists</h1><div class="gg-mu-grid">${artists
        .map((artist) => {
          const list = tracks.filter((t) => t.artist === artist);
          return `<button class="gg-mu-tile" data-filter-artist="${esc(artist)}" type="button"><img src="${esc(list[0]?.art || "")}" alt=""/><strong>${esc(artist)}</strong><div class="m">${list.length} songs</div></button>`;
        })
        .join("")}</div>`;
      if (filterKey) body += trackTable(tracks.filter((t) => t.artist === filterKey));
    } else if (view === "albums") {
      const albums = [...new Set(tracks.map((t) => t.album))];
      body = `<h1 class="gg-mu-page-title">Albums</h1><div class="gg-mu-grid">${albums
        .map((album) => {
          const list = tracks.filter((t) => t.album === album);
          return `<button class="gg-mu-tile" data-filter-album="${esc(album)}" type="button"><img src="${esc(list[0]?.art || "")}" alt=""/><strong>${esc(album)}</strong><div class="m">${esc(list[0]?.artist || "")}</div></button>`;
        })
        .join("")}</div>`;
      if (filterKey) body += trackTable(tracks.filter((t) => t.album === filterKey));
    } else if (view === "videos") {
      body = `<h1 class="gg-mu-page-title">Music Videos</h1>
        <div class="gg-mu-grid">${tracks
          .slice(0, 8)
          .map(
            (t) => `<button class="gg-mu-tile" data-play-id="${esc(t.id)}" type="button"><img src="${esc(t.art || "")}" alt=""/><strong>${esc(t.title)}</strong><div class="m">${esc(t.artist)}</div></button>`
          )
          .join("")}</div>`;
    } else if (view === "playlists") {
      body = `<h1 class="gg-mu-page-title">Playlists</h1><div class="gg-mu-grid">${playlists
        .map(
          (pl) => `<button class="gg-mu-tile" data-open-playlist="${esc(pl.id)}" type="button">${
            pl.art ? `<img src="${esc(pl.art)}" alt=""/>` : `<div class="art">≡</div>`
          }<strong>${esc(pl.title)}</strong><div class="m">${pl.trackIds.length} songs</div></button>`
        )
        .join("")}</div>`;
    } else if (view === "playlist") {
      const pl = playlists.find((p) => p.id === filterKey);
      const list = (pl?.trackIds || []).map(trackById).filter(Boolean);
      body = `
        <h1 class="gg-mu-page-title">${esc(pl?.title || "Playlist")}</h1>
        <div style="display:flex;gap:6px;margin-bottom:12px">
          <button type="button" data-play-playlist style="height:28px;padding:0 12px;border-radius:999px;background:var(--mu-red);color:#fff;font-size:12px;font-weight:650">Play</button>
          <button type="button" data-rename-playlist style="height:28px;padding:0 10px;border-radius:8px;background:rgba(0,0,0,.06);font-size:12px">Rename</button>
          <button type="button" data-delete-playlist style="height:28px;padding:0 10px;border-radius:8px;background:rgba(255,69,58,.12);font-size:12px">Delete</button>
        </div>
        <div class="gg-mu-latest">${list.map(songRow).join("")}</div>`;
    } else if (view === "store") {
      body = `<h1 class="gg-mu-page-title">iTunes Store</h1>${trackTable(CATALOG.filter((t) => t.store), { allowAdd: true })}`;
    } else {
      body = renderNewView(tracks);
    }

    content.innerHTML = body;

    const searchEl = content.querySelector("[data-main-search]");
    if (searchEl) {
      searchEl.focus();
      searchEl.addEventListener("input", () => {
        searchQuery = searchEl.value;
        appleEmbed = "";
        window.clearTimeout(appleSearchTimer);
        appleSearchTimer = window.setTimeout(() => searchAppleMusic(searchQuery), 280);
        renderContent();
        const again = content.querySelector("[data-main-search]");
        if (again) {
          again.focus();
          again.setSelectionRange(searchQuery.length, searchQuery.length);
        }
      });
    }
  }

  function renderSidepanel() {
    const open = showLyrics || showEq || showQueue;
    sidepanel.classList.toggle("open", open);
    if (!open) {
      sidepanel.innerHTML = "";
      return;
    }
    const queueTracks = queue.map(trackById);
    sidepanel.innerHTML = `
      ${
        showLyrics
          ? `<div class="gg-mu-slabel" style="margin-top:0">Lyrics</div><div class="gg-mu-lyrics" data-lyrics-panel>${LYRICS.map((l) => `<div data-lyric-t="${l.t}">${esc(l.line)}</div>`).join("")}</div>`
          : ""
      }
      ${
        showEq
          ? `<div class="gg-mu-slabel">EQ</div><div class="gg-mu-eq" data-eq-panel>
          <label>Low<input type="range" min="-12" max="12" value="${eq.low}" data-eq="low" orient="vertical" /></label>
          <label>Mid<input type="range" min="-12" max="12" value="${eq.mid}" data-eq="mid" orient="vertical" /></label>
          <label>High<input type="range" min="-12" max="12" value="${eq.high}" data-eq="high" orient="vertical" /></label>
        </div>`
          : ""
      }
      ${
        showQueue
          ? `<div class="gg-mu-slabel" style="margin-top:0">Up Next</div>
          <div class="gg-mu-queue">${queueTracks
            .map(
              (t, i) => `<button type="button" class="${i === queueIndex ? "active" : ""}" data-play-id="${esc(t.id)}">
                ${i + 1}. ${esc(t.title)}
              </button>`
            )
            .join("")}</div>`
          : ""
      }`;
  }

  function renderChrome() {
    const track = trackById(currentId);
    root.querySelector("[data-now-title]").textContent = track.title;
    root.querySelector("[data-now-artist]").textContent = `${track.artist} — ${track.album}`;
    root.querySelector("[data-art]").innerHTML = track.art
      ? `<img src="${esc(track.art)}" alt="" />`
      : `<div style="width:100%;height:100%;display:grid;place-items:center;font-size:11px;color:#fff">♪</div>`;
    root.querySelector("[data-play]").innerHTML = playing ? muIcon("pause") : muIcon("play");
    root.querySelector("[data-shuffle]").classList.toggle("on", shuffle);
    root.querySelector("[data-repeat]").classList.toggle("on", repeat !== "off");
    root.querySelector("[data-toggle-lyrics]").classList.toggle("on", showLyrics);
    root.querySelector("[data-toggle-queue]").classList.toggle("on", showQueue);
    renderTime();
  }

  function renderTime() {
    const duration = Number.isFinite(active.duration) ? active.duration : trackById(currentId).duration || 0;
    const current = Number.isFinite(active.currentTime) ? active.currentTime : 0;
    if (!seeking) {
      seek.max = String(duration || 100);
      seek.value = String(duration ? current : 0);
      const pct = duration ? (current / duration) * 100 : 0;
      seek.style.background = `linear-gradient(to right, #1d1d1f ${pct}%, rgba(0,0,0,.12) ${pct}%)`;
    }
    root.querySelectorAll("[data-lyric-t]").forEach((el) => {
      const t = Number(el.getAttribute("data-lyric-t"));
      const next = LYRICS.find((l) => l.t > t);
      const activeLine = current >= t && (!next || current < next.t);
      el.classList.toggle("active", activeLine);
    });
  }

  function render() {
    renderNav();
    renderContent();
    renderChrome();
    renderSidepanel();
  }

  root.addEventListener("click", (event) => {
    const appleResult = event.target.closest("[data-apple-result]");
    if (appleResult) {
      const item = appleResults[Number(appleResult.dataset.appleResult)];
      if (item) { appleEmbed = appleEmbedUrl(item); renderContent(); }
      return;
    }
    const menu = event.target.closest("[data-song-menu]");
    if (menu) {
      event.stopPropagation();
      event.preventDefault();
      queue = [...queue, menu.dataset.songMenu];
      persist();
      showDesktopToast("Added to Up Next");
      renderSidepanel();
      return;
    }
    const nav = event.target.closest("[data-view]");
    if (nav) {
      view = nav.dataset.view;
      filterKey = "";
      render();
      return;
    }
    const openPl = event.target.closest("[data-open-playlist]");
    if (openPl) {
      view = "playlist";
      filterKey = openPl.dataset.openPlaylist;
      render();
      return;
    }
    if (event.target.closest("[data-new-playlist]")) {
      const title = window.prompt("Playlist name", "New Playlist");
      if (!title) return;
      const pl = { id: uid("pl"), title: title.trim(), trackIds: [], kind: "list" };
      playlists = [...playlists, pl];
      view = "playlist";
      filterKey = pl.id;
      persist();
      render();
      return;
    }
    if (event.target.closest("[data-rename-playlist]")) {
      const pl = playlists.find((p) => p.id === filterKey);
      if (!pl) return;
      const title = window.prompt("Rename playlist", pl.title);
      if (!title) return;
      pl.title = title.trim();
      persist();
      render();
      return;
    }
    if (event.target.closest("[data-delete-playlist]")) {
      playlists = playlists.filter((p) => p.id !== filterKey);
      view = "playlists";
      filterKey = "";
      persist();
      render();
      return;
    }
    if (event.target.closest("[data-play-playlist]")) {
      const pl = playlists.find((p) => p.id === filterKey);
      if (!pl?.trackIds.length) return;
      queue = [...pl.trackIds];
      queueIndex = 0;
      startTrack(queue[0]);
      return;
    }
    const artist = event.target.closest("[data-filter-artist]");
    if (artist) {
      filterKey = artist.dataset.filterArtist;
      renderContent();
      return;
    }
    const album = event.target.closest("[data-filter-album]");
    if (album) {
      filterKey = album.dataset.filterAlbum;
      renderContent();
      return;
    }
    const addLib = event.target.closest("[data-add-lib]");
    if (addLib) {
      event.stopPropagation();
      if (!libraryIds.includes(addLib.dataset.addLib)) {
        libraryIds = [...libraryIds, addLib.dataset.addLib];
        rebuildQueue(currentId);
        persist();
        showDesktopToast("Added to library");
        render();
      }
      return;
    }
    const qAdd = event.target.closest("[data-queue]");
    if (qAdd) {
      event.stopPropagation();
      queue = [...queue, qAdd.dataset.queue];
      persist();
      showDesktopToast("Added to queue");
      renderSidepanel();
      return;
    }
    const playId = event.target.closest("[data-play-id]");
    if (playId) {
      if (!queue.includes(playId.dataset.playId)) queue = [...queue, playId.dataset.playId];
      startTrack(playId.dataset.playId);
      return;
    }
    if (event.target.closest("[data-play]")) {
      ensureAudioGraph();
      if (playing) {
        active.pause();
        playing = false;
        renderChrome();
      } else {
        startTrack(currentId);
      }
      return;
    }
    if (event.target.closest("[data-next]")) {
      nextTrack(true);
      return;
    }
    if (event.target.closest("[data-prev]")) {
      prevTrack();
      return;
    }
    if (event.target.closest("[data-shuffle]")) {
      shuffle = !shuffle;
      rebuildQueue(currentId);
      persist();
      render();
      return;
    }
    if (event.target.closest("[data-repeat]")) {
      repeat = repeat === "off" ? "all" : repeat === "all" ? "one" : "off";
      persist();
      renderChrome();
      return;
    }
    if (event.target.closest("[data-toggle-queue]")) {
      showQueue = !showQueue;
      if (showQueue) {
        showLyrics = false;
        showEq = false;
      }
      persist();
      renderChrome();
      renderSidepanel();
      return;
    }
    if (event.target.closest("[data-toggle-lyrics]")) {
      showLyrics = !showLyrics;
      if (showLyrics) showQueue = false;
      persist();
      renderChrome();
      renderSidepanel();
      return;
    }
    if (event.target.closest("[data-airplay]")) {
      showDesktopToast("AirPlay — looking for devices…");
      return;
    }
    if (event.target.closest("[data-more]")) {
      showEq = !showEq;
      if (showEq) {
        showLyrics = false;
        showQueue = false;
      }
      persist();
      renderChrome();
      renderSidepanel();
    }
  });

  sidepanel.addEventListener("input", (event) => {
    const eqEl = event.target.closest("[data-eq]");
    if (!eqEl) return;
    eq[eqEl.dataset.eq] = Number(eqEl.value);
    ensureAudioGraph();
    applyEq();
    persist();
  });

  seek.addEventListener("pointerdown", () => {
    seeking = true;
  });
  seek.addEventListener("pointerup", () => {
    seeking = false;
  });
  seek.addEventListener("input", () => {
    if (Number.isFinite(active.duration)) active.currentTime = Number(seek.value);
    renderTime();
  });
  volumeEl.addEventListener("input", () => {
    volume = Number(volumeEl.value);
    applyVolume();
    persist();
  });
  root.querySelector("[data-crossfade]").addEventListener("input", (event) => {
    crossfadeSec = Number(event.target.value);
    persist();
  });

  const onTime = () => {
    renderTime();
  };
  audioA.addEventListener("timeupdate", () => {
    if (active === audioA) onTime();
  });
  audioB.addEventListener("timeupdate", () => {
    if (active === audioB) onTime();
  });
  audioA.addEventListener("ended", () => {
    if (active === audioA) nextTrack();
  });
  audioB.addEventListener("ended", () => {
    if (active === audioB) nextTrack();
  });
  audioA.addEventListener("error", () => {
    if (active === audioA) {
      showDesktopToast("Stream failed — trying synth fallback");
      startTrack("synth-fog");
    }
  });
  audioB.addEventListener("error", () => {
    if (active === audioB) {
      showDesktopToast("Stream failed — trying synth fallback");
      startTrack("synth-fog");
    }
  });

  if (saved.currentId && catalogById.has(saved.currentId)) currentId = saved.currentId;
  if (!queue.includes(currentId)) rebuildQueue(currentId);
  else queueIndex = Math.max(0, queue.indexOf(currentId));

  render();
}
