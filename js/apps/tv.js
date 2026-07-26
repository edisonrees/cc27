import { esc, loadJSON, saveJSON, showDesktopToast, ensureStyle, proxied } from "./shared.js";

const STORE_KEY = "gg-tv-v1";
const BUCKET = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample";

const CATALOG = [
  {
    id: "studio",
    title: "The Studio",
    kind: "show",
    year: 2025,
    runtime: "35 min",
    season: 1,
    episode: 1,
    purchased: true,
    genre: "Comedy",
    rating: "TV-MA",
    plus: true,
    featured: true,
    synopsis: "Seth Rogen stars in an outrageous showbiz satire.",
    poster: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=450&fit=crop",
    hero: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600&h=900&fit=crop",
    sources: { auto: `${BUCKET}/BigBuckBunny.mp4`, "720p": `${BUCKET}/BigBuckBunny.mp4`, "480p": `${BUCKET}/BigBuckBunny.mp4` },
  },
  {
    id: "stick",
    title: "Stick",
    kind: "show",
    year: 2025,
    runtime: "42 min",
    season: 1,
    episode: 2,
    purchased: true,
    genre: "Comedy",
    rating: "TV-MA",
    plus: true,
    featured: true,
    synopsis: "A washed-up golf pro finds an unlikely protégé on the course.",
    poster: "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=800&h=450&fit=crop",
    hero: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=1600&h=900&fit=crop",
    sources: { auto: `${BUCKET}/Sintel.mp4`, "720p": `${BUCKET}/Sintel.mp4`, "1080p": `${BUCKET}/Sintel.mp4` },
  },
  {
    id: "tedlasso",
    title: "Ted Lasso",
    kind: "show",
    year: 2023,
    runtime: "40 min",
    season: 3,
    episode: 12,
    purchased: true,
    genre: "Comedy",
    rating: "TV-MA",
    plus: true,
    featured: true,
    synopsis: "An American football coach leads a British soccer team with heart.",
    poster: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=450&fit=crop",
    hero: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1600&h=900&fit=crop",
    sources: { auto: `${BUCKET}/ElephantsDream.mp4`, "720p": `${BUCKET}/ElephantsDream.mp4` },
  },
  {
    id: "shrinking",
    title: "Shrinking",
    kind: "show",
    year: 2024,
    runtime: "32 min",
    season: 2,
    episode: 4,
    purchased: true,
    genre: "Comedy",
    rating: "TV-MA",
    plus: true,
    featured: true,
    synopsis: "A grieving therapist starts telling his patients exactly what he thinks.",
    poster: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=450&fit=crop",
    hero: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&h=900&fit=crop",
    sources: { auto: `${BUCKET}/ForBiggerJoyrides.mp4`, "480p": `${BUCKET}/ForBiggerJoyrides.mp4` },
  },
  {
    id: "bbb",
    title: "Big Buck Bunny",
    kind: "movie",
    year: 2008,
    runtime: "10 min",
    purchased: true,
    genre: "Animation",
    rating: "G",
    synopsis: "A giant rabbit deals with the bullying of three rodents in this open Blender Foundation short.",
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/440px-Big_buck_bunny_poster_big.jpg",
    hero: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/1280px-Big_buck_bunny_poster_big.jpg",
    sources: { auto: `${BUCKET}/BigBuckBunny.mp4`, "720p": `${BUCKET}/BigBuckBunny.mp4`, "480p": `${BUCKET}/BigBuckBunny.mp4` },
  },
  {
    id: "sintel",
    title: "Sintel",
    kind: "movie",
    year: 2010,
    runtime: "15 min",
    purchased: true,
    genre: "Fantasy",
    rating: "PG",
    synopsis: "A lonely young woman finds a baby dragon and embarks on a quest in this Durian Open Movie.",
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Sintel_poster.jpg/440px-Sintel_poster.jpg",
    hero: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Sintel_poster.jpg/1280px-Sintel_poster.jpg",
    sources: { auto: `${BUCKET}/Sintel.mp4`, "720p": `${BUCKET}/Sintel.mp4`, "1080p": `${BUCKET}/Sintel.mp4` },
  },
  {
    id: "elephants",
    title: "Elephants Dream",
    kind: "movie",
    year: 2006,
    runtime: "11 min",
    purchased: true,
    genre: "Sci-Fi",
    rating: "PG",
    synopsis: "Two strange characters explore a surreal mechanical world in the first Blender open movie.",
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Elephants_Dream_s5_both.jpg/440px-Elephants_Dream_s5_both.jpg",
    hero: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Elephants_Dream_s5_both.jpg/1280px-Elephants_Dream_s5_both.jpg",
    sources: { auto: `${BUCKET}/ElephantsDream.mp4`, "720p": `${BUCKET}/ElephantsDream.mp4` },
  },
  {
    id: "tears",
    title: "Tears of Steel",
    kind: "movie",
    year: 2012,
    runtime: "12 min",
    purchased: false,
    genre: "Sci-Fi",
    rating: "PG-13",
    synopsis: "Sci-fi short combining live action and CGI from the Blender Mango open movie project.",
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Tears_of_Steel_poster.jpg/440px-Tears_of_Steel_poster.jpg",
    hero: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Tears_of_Steel_poster.jpg/1280px-Tears_of_Steel_poster.jpg",
    sources: { auto: `${BUCKET}/TearsOfSteel.mp4`, "720p": `${BUCKET}/TearsOfSteel.mp4` },
  },
  {
    id: "forbigger",
    title: "For Bigger Blazes",
    kind: "show",
    year: 2015,
    runtime: "15 sec",
    season: 1,
    episode: 1,
    purchased: false,
    genre: "Promo",
    rating: "TV-G",
    synopsis: "Sample TV-style promo clip from the Google sample bucket.",
    poster: "https://picsum.photos/id/1015/800/450",
    hero: "https://picsum.photos/id/1015/1600/900",
    sources: { auto: `${BUCKET}/ForBiggerBlazes.mp4`, "480p": `${BUCKET}/ForBiggerBlazes.mp4` },
  },
];

const ICO = {
  home: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8.1 2.2a.6.6 0 0 0-.7 0l-5.4 4.3a.6.6 0 0 0-.2.45V13c0 .5.4.9.9.9h3.2a.6.6 0 0 0 .6-.6V10c0-.3.2-.5.5-.5h1.4c.3 0 .5.2.5.5v3.3c0 .3.3.6.6.6h3.2c.5 0 .9-.4.9-.9V6.95a.6.6 0 0 0-.2-.45L8.1 2.2z"/></svg>`,
  appletv: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M10.9 4.05c-.55.03-1.2.37-1.58.8-.35.39-.66.98-.54 1.55.6.05 1.22-.31 1.6-.74.36-.42.62-1 .52-1.61zM11.4 6.5c-.9.01-1.66.52-2.1.52-.45 0-1.12-.5-1.85-.49-.95.02-1.83.55-2.31 1.4-1 1.72-.26 4.26.7 5.65.47.68 1.03 1.44 1.77 1.41.71-.03.98-.46 1.84-.46s1.1.46 1.85.44c.76-.02 1.25-.69 1.72-1.37.54-.79.76-1.55.77-1.59-.02 0-1.48-.57-1.5-2.25-.02-1.41 1.15-2.08 1.2-2.11-.67-1-.71-1.15-1.1-1.15z"/><path d="M2.2 4.2h11.6c.5 0 .9.4.9.9v6.8c0 .5-.4.9-.9.9H2.2a.9.9 0 0 1-.9-.9V5.1c0-.5.4-.9.9-.9zm0 1.1v6.6h11.6V5.3H2.2z" opacity=".35"/></svg>`,
  mls: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.4c.3 0 2.4 1.1 3.6 1.5.5.16.9.6.9 1.1v4.3c0 2.4-1.7 4.5-4.5 5.9-.2.1-.5.1-.7 0C4.5 12.7 2.8 10.6 2.8 8.3V4c0-.5.4-.94.9-1.1C5.9 2.5 7.7 1.4 8 1.4zm0 1.3c-.7.3-2.1 1.1-3.1 1.45V8.3c0 1.7 1.2 3.3 3.1 4.5 1.9-1.2 3.1-2.8 3.1-4.5V4.15C10.1 3.8 8.7 3 8 2.7z"/><circle cx="8" cy="8" r="1.6"/></svg>`,
  store: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><path d="M4.2 5.2h7.6l-.6 7.1a1.2 1.2 0 0 1-1.2 1.1H6a1.2 1.2 0 0 1-1.2-1.1L4.2 5.2z" stroke-linejoin="round"/><path d="M6 5.2V3.9a2 2 0 0 1 4 0v1.3" stroke-linecap="round"/></svg>`,
  recent: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="8" cy="8" r="5.6"/><path d="M8 4.8v3.5l2.4 1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  movies: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1.8" y="3.2" width="12.4" height="9.6" rx="1.4" opacity=".2"/><path d="M2.5 3.8h11c.4 0 .7.3.7.7v7c0 .4-.3.7-.7.7h-11a.7.7 0 0 1-.7-.7v-7c0-.4.3-.7.7-.7zm1.2 1.4v1.1h1.5V5.2H3.7zm2.7 0v1.1h1.5V5.2H6.4zm2.7 0v1.1h1.5V5.2H9.1zm2.7 0v1.1h1.2V5.2h-1.2zM3.7 7.1v1.2h1.5V7.1H3.7zm9.3 0v1.2h1.2V7.1h-1.2zM3.7 9.1v1.7h1.5V9.1H3.7zm2.7 0v1.7h1.5V9.1H6.4zm2.7 0v1.7h1.5V9.1H9.1zm2.7 0v1.7h1.2V9.1h-1.2z"/></svg>`,
  shows: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><rect x="2.2" y="2.8" width="11.6" height="8.2" rx="1.4"/><path d="M5.5 13.2h5M8 11v2.2" stroke-linecap="round"/></svg>`,
  family: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5.6" cy="5.2" r="2"/><circle cx="10.6" cy="5.6" r="1.7"/><path d="M1.8 12.6c.2-2 1.7-3.2 3.8-3.2s3.6 1.2 3.8 3.2"/><path d="M8.4 12.4c.3-1.5 1.5-2.4 3-2.4 1.6 0 2.7 1 2.9 2.4"/></svg>`,
  play: `<svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3.2 1.6v8.8l7.2-4.4L3.2 1.6z"/></svg>`,
  plus: `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 2.5v9M2.5 7h9" stroke-linecap="round"/></svg>`,
  chevL: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chevR: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  tvplus: `<svg viewBox="0 0 42 14" aria-hidden="true"><text x="0" y="11" fill="currentColor" font-size="11" font-family="-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif" font-weight="600">tv+</text></svg>`,
};

const NAV_TOP = [
  { id: "home", label: "Home", icon: "home" },
  { id: "originals", label: "Apple TV", icon: "appletv" },
  { id: "mls", label: "MLS", icon: "mls" },
  { id: "store", label: "Store", icon: "store" },
];

const NAV_LIBRARY = [
  { id: "library", label: "Recently Added", icon: "recent" },
  { id: "movies", label: "Movies", icon: "movies" },
  { id: "shows", label: "TV Shows", icon: "shows" },
  { id: "family", label: "Family Sharing", icon: "family" },
];

const NAV = [...NAV_TOP, ...NAV_LIBRARY];

const FAKE_SUBS = [
  { t: 0, text: "[Music swells]" },
  { t: 3, text: "Open movie · Creative Commons" },
  { t: 8, text: "Streaming from Google sample storage" },
  { t: 14, text: "Golden Gate TV · Picture in Picture ready" },
  { t: 22, text: "Subtitles are simulated for this preview" },
];

const STYLE = `
.gg-tv{
  --tv-blue:#0071e3;--tv-text:#f5f5f7;--tv-muted:#a1a1a6;--tv-line:rgba(255,255,255,.08);
  width:100%;height:100%;min-height:0;display:flex;overflow:hidden;color:var(--tv-text);
  font-size:12px;line-height:1.25;background:#000;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif;
}
.gg-tv *{box-sizing:border-box}
.gg-tv button,.gg-tv select,.gg-tv input{font:inherit;color:inherit}
.gg-tv button{border:0;cursor:pointer;background:transparent}
.gg-tv-side{
  width:178px;flex:0 0 178px;padding:8px 8px 10px;overflow:auto;display:flex;flex-direction:column;
  background:rgba(28,28,30,.55);
  backdrop-filter:blur(40px) saturate(180%);-webkit-backdrop-filter:blur(40px) saturate(180%);
  border-right:1px solid rgba(255,255,255,.06);
}
.gg-tv-search{
  height:28px;margin:2px 2px 10px;padding:0 8px 0 28px;border-radius:6px;font-size:12px;width:calc(100% - 4px);
  border:0;background:rgba(255,255,255,.1);color:var(--tv-text);outline:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%23a1a1a6' stroke-width='1.6'%3E%3Ccircle cx='5' cy='5' r='3.5'/%3E%3Cpath d='M8 8l2.5 2.5' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:9px 50%;
}
.gg-tv-search::placeholder{color:#8e8e93}
.gg-tv-slabel{margin:12px 8px 4px;font-size:11px;font-weight:600;color:#8e8e93;letter-spacing:-.01em}
.gg-tv-sitem{
  width:100%;display:flex;align-items:center;gap:9px;padding:6px 8px;border-radius:8px;
  font-size:12.5px;font-weight:500;text-align:left;margin-bottom:1px;color:var(--tv-text);
}
.gg-tv-sitem:hover{background:rgba(255,255,255,.06)}
.gg-tv-sitem.active{background:var(--tv-blue);color:#fff}
.gg-tv-sitem .ico{width:15px;height:15px;flex:0 0 auto;display:grid;place-items:center;opacity:.95}
.gg-tv-sitem .ico svg{width:15px;height:15px;display:block}
.gg-tv-profile{
  margin-top:auto;padding:12px 8px 4px;display:flex;align-items:center;gap:9px;
  border-top:1px solid var(--tv-line);
}
.gg-tv-avatar{
  width:28px;height:28px;border-radius:50%;object-fit:cover;flex:0 0 auto;
  background:linear-gradient(145deg,#64d2ff,#0a84ff);display:block;
}
.gg-tv-profile .name{font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gg-tv-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#000}
.gg-tv-content{flex:1;min-height:0;overflow:auto;background:#000;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent}
.gg-tv-hero{
  position:relative;min-height:300px;height:min(52%,340px);margin:10px 12px 0;border-radius:14px;
  color:#fff;overflow:hidden;background:#1a1a1a;isolation:isolate;
}
.gg-tv-hero-bg{
  position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;
  transform:scale(1.02);
}
.gg-tv-hero::after{
  content:"";position:absolute;inset:0;pointer-events:none;z-index:1;
  background:linear-gradient(90deg,rgba(0,0,0,.72) 0%,rgba(0,0,0,.35) 42%,rgba(0,0,0,.08) 70%,transparent 100%),
    linear-gradient(0deg,rgba(0,0,0,.78) 0%,rgba(0,0,0,.25) 42%,transparent 70%);
}
.gg-tv-hero-body{
  position:absolute;left:0;right:0;bottom:0;padding:28px 28px 34px;z-index:2;
  display:flex;flex-direction:column;align-items:flex-start;max-width:min(520px,78%);
}
.gg-tv-hero h1{
  margin:0 0 8px;font-size:clamp(28px,4.2vw,44px);font-weight:700;letter-spacing:-.02em;line-height:1.05;
  font-family:Georgia,"Times New Roman",Times,serif;text-shadow:0 2px 18px rgba(0,0,0,.45);
}
.gg-tv-hero-meta{
  display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 8px;
  font-size:12px;font-weight:500;color:rgba(255,255,255,.92);
}
.gg-tv-hero-meta .plus{display:inline-flex;align-items:center;line-height:1;font-size:12px;font-weight:700;letter-spacing:-.01em}
.gg-tv-hero-meta .dot{opacity:.55}
.gg-tv-rating{
  display:inline-flex;align-items:center;justify-content:center;height:16px;padding:0 4px;
  border:1px solid rgba(255,255,255,.55);border-radius:2px;font-size:9px;font-weight:700;
  letter-spacing:.02em;color:rgba(255,255,255,.9);
}
.gg-tv-hero .desc{
  margin:0 0 14px;font-size:13px;line-height:1.35;color:rgba(255,255,255,.9);
  max-width:42ch;text-shadow:0 1px 8px rgba(0,0,0,.4);
}
.gg-tv-hero-actions{display:flex;align-items:center;gap:10px}
.gg-tv-play{
  height:34px;padding:0 18px 0 14px;border-radius:999px;background:#fff;color:#111;
  font-size:13px;font-weight:650;display:inline-flex;align-items:center;gap:7px;
  box-shadow:0 2px 10px rgba(0,0,0,.25);
}
.gg-tv-play svg{width:11px;height:11px}
.gg-tv-add{
  width:34px;height:34px;border-radius:50%;display:grid;place-items:center;
  background:rgba(60,60,67,.45);border:1.5px solid rgba(255,255,255,.55);color:#fff;
  backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
}
.gg-tv-add svg{width:14px;height:14px}
.gg-tv-add.on{background:rgba(255,255,255,.22);border-color:#fff}
.gg-tv-navbtn{
  position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:36px;height:36px;
  border-radius:50%;display:grid;place-items:center;color:rgba(255,255,255,.55);
}
.gg-tv-navbtn:hover{color:#fff;background:rgba(0,0,0,.28)}
.gg-tv-navbtn.prev{left:6px}
.gg-tv-navbtn.next{right:6px}
.gg-tv-navbtn svg{width:20px;height:20px}
.gg-tv-dots{
  position:absolute;left:50%;bottom:12px;transform:translateX(-50%);
  display:flex;gap:6px;z-index:3;
}
.gg-tv-dots span{
  width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.35);
  box-shadow:0 0 0 0.5px rgba(0,0,0,.2);
}
.gg-tv-dots span.on{background:#fff}
.gg-tv-section{padding:16px 16px 8px}
.gg-tv-section h2{
  margin:0 0 12px;font-size:17px;font-weight:700;letter-spacing:-.02em;
  display:flex;align-items:center;gap:4px;
}
.gg-tv-section h2 .chev{opacity:.45;font-weight:500;font-size:18px;line-height:1}
.gg-tv-row{display:flex;gap:14px;overflow:auto;padding:2px 2px 12px;scroll-snap-type:x mandatory}
.gg-tv-row::-webkit-scrollbar{height:0}
.gg-tv-card{
  flex:0 0 220px;text-align:left;scroll-snap-align:start;padding:0;border-radius:10px;
  outline:2px solid transparent;outline-offset:2px;
}
.gg-tv-card:focus-visible,.gg-tv-card.focused{outline-color:rgba(255,255,255,.85)}
.gg-tv-card .thumb{
  position:relative;width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;
  background:#222;box-shadow:0 4px 16px rgba(0,0,0,.35);
}
.gg-tv-card img{width:100%;height:100%;object-fit:cover;display:block}
.gg-tv-card .logo{
  position:absolute;left:10px;bottom:10px;font-size:15px;font-weight:700;color:#fff;
  text-shadow:0 1px 8px rgba(0,0,0,.65);letter-spacing:-.02em;
  font-family:Georgia,"Times New Roman",Times,serif;max-width:90%;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.gg-tv-card .logo.sans{font-family:inherit;font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.gg-tv-progress{
  position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.22);
}
.gg-tv-progress>span{display:block;height:100%;background:#fff}
.gg-tv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;padding:16px}
.gg-tv-grid .gg-tv-poster{text-align:left;border-radius:8px}
.gg-tv-grid .gg-tv-poster img{
  width:100%;aspect-ratio:2/3;object-fit:cover;display:block;border-radius:8px;background:#222;
  box-shadow:0 4px 14px rgba(0,0,0,.35);
}
.gg-tv-grid .gg-tv-poster .meta{padding:7px 1px 0}
.gg-tv-grid .gg-tv-poster strong{display:block;font-size:12px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gg-tv-grid .gg-tv-poster .m{font-size:11px;color:var(--tv-muted);margin-top:2px}
.gg-tv-empty{padding:36px;text-align:center;color:var(--tv-muted);font-size:13px}
.gg-tv-player{display:grid;grid-template-columns:1fr 210px;gap:12px;min-height:0;height:100%;padding:12px;background:#000}
.gg-tv-stage{position:relative;background:#000;border-radius:10px;overflow:hidden;min-height:240px}
.gg-tv-stage video{width:100%;height:100%;max-height:min(58vh,480px);object-fit:contain;background:#000;display:block}
.gg-tv-subs{position:absolute;left:0;right:0;bottom:40px;text-align:center;pointer-events:none;padding:0 12px}
.gg-tv-subs span{display:inline-block;padding:3px 8px;border-radius:4px;background:rgba(0,0,0,.72);color:#fff;font-size:12px;line-height:1.3}
.gg-tv-controls{
  display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:8px;
  border-top:1px solid var(--tv-line);background:#111;
}
.gg-tv-btn{height:26px;padding:0 9px;border-radius:6px;font-size:11px;background:rgba(255,255,255,.08);border:1px solid transparent;color:var(--tv-text)}
.gg-tv-btn.primary{background:#fff;color:#111;font-weight:650}
.gg-tv-info h2{margin:0;font-size:16px;font-weight:700;letter-spacing:-.02em}
.gg-tv-info .m{font-size:11px;color:var(--tv-muted);margin:4px 0 8px}
.gg-tv-info p{margin:0 0 10px;font-size:12px;color:var(--tv-muted);line-height:1.45}
.gg-tv-panel{padding:10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid var(--tv-line);font-size:11px}
@media(max-width:820px){
  .gg-tv-player{grid-template-columns:1fr}
  .gg-tv-side{width:148px;flex-basis:148px}
  .gg-tv-card{flex-basis:180px}
  .gg-tv-hero{min-height:240px}
}
`;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function defaultStore() {
  return {
    progress: {
      studio: { t: 420, d: 2100, updated: Date.now() - 1000 },
      stick: { t: 180, d: 2520, updated: Date.now() - 2000 },
      tedlasso: { t: 900, d: 2400, updated: Date.now() - 3000 },
    },
    watchLater: ["tears"],
    quality: "auto",
  };
}

function navLabel(id) {
  return NAV.find((n) => n.id === id)?.label || "Library";
}

/** @param {HTMLElement} root @param {object} [_api] */
export function mountTV(root, _api = {}) {
  ensureStyle("gg-tv-app-css", STYLE);

  const defaults = defaultStore();
  const loaded = loadJSON(STORE_KEY, {});
  const store = {
    ...defaults,
    ...loaded,
    progress: { ...defaults.progress, ...(loaded.progress || {}) },
    watchLater: loaded.watchLater || defaults.watchLater,
  };
  let view = "home";
  let activeId = null;
  let quality = store.quality || "auto";
  let audioLabel = "English · Stereo";
  let heroIndex = 0;
  let focusedCard = "studio";
  let query = "";

  const video = document.createElement("video");
  video.playsInline = true;
  video.preload = "metadata";
  video.controls = false;
  video.crossOrigin = "anonymous";

  root.innerHTML = `
    <div class="gg-tv">
      <aside class="gg-tv-side">
        <input class="gg-tv-search" type="search" placeholder="Search" data-search />
        <div data-nav></div>
        <div class="gg-tv-profile">
          <img class="gg-tv-avatar" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&h=80&fit=crop&crop=faces" alt="" />
          <div class="name">Danny Rico</div>
        </div>
      </aside>
      <main class="gg-tv-main">
        <div class="gg-tv-content" data-content></div>
      </main>
    </div>
  `;

  const content = root.querySelector("[data-content]");

  function persist() {
    store.quality = quality;
    saveJSON(STORE_KEY, store);
  }

  function itemById(id) {
    return CATALOG.find((item) => item.id === id);
  }

  function featuredList() {
    return CATALOG.filter((i) => i.featured);
  }

  function listForView() {
    let list = CATALOG;
    if (view === "movies") list = CATALOG.filter((i) => i.kind === "movie");
    else if (view === "shows") list = CATALOG.filter((i) => i.kind === "show");
    else if (view === "originals") list = CATALOG.filter((i) => i.plus);
    else if (view === "store") list = CATALOG.filter((i) => !i.purchased || i.kind === "movie");
    else if (view === "mls") list = CATALOG.filter((i) => i.id === "tedlasso" || i.kind === "show").slice(0, 4);
    else if (view === "family") list = CATALOG.filter((i) => i.rating === "G" || i.rating === "PG" || i.rating === "TV-G");
    else if (view === "library") {
      list = [...CATALOG].sort((a, b) => (store.progress[b.id]?.updated || 0) - (store.progress[a.id]?.updated || 0));
    } else if (view === "home") list = CATALOG;

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          (i.genre || "").toLowerCase().includes(q) ||
          (i.synopsis || "").toLowerCase().includes(q)
      );
    }
    return list;
  }

  function continueWatching() {
    return CATALOG.filter((i) => {
      const p = store.progress[i.id];
      return p && p.t > 3 && p.t / (p.d || 1) < 0.95;
    }).sort((a, b) => (store.progress[b.id]?.updated || 0) - (store.progress[a.id]?.updated || 0));
  }

  function saveProgress() {
    if (!activeId || !Number.isFinite(video.currentTime)) return;
    store.progress[activeId] = {
      t: video.currentTime,
      d: Number.isFinite(video.duration) ? video.duration : store.progress[activeId]?.d || 0,
      updated: Date.now(),
    };
    persist();
  }

  function currentSub() {
    const t = video.currentTime || 0;
    let line = FAKE_SUBS[0].text;
    for (const row of FAKE_SUBS) {
      if (t >= row.t) line = row.text;
    }
    return line;
  }

  function openPlayer(id) {
    activeId = id;
    const item = itemById(id);
    if (!item) return;
    const src = item.sources[quality] || item.sources.auto;
    const resume = store.progress[id]?.t || 0;
    const onMeta = () => {
      if (resume > 3 && resume < (video.duration || Infinity) - 2) {
        try {
          video.currentTime = resume;
        } catch {
          /* ignore */
        }
      }
      video.removeEventListener("loadedmetadata", onMeta);
      render();
    };
    video.addEventListener("loadedmetadata", onMeta);
    if (video.src !== src) {
      video.src = proxied(src);
      video.load();
    }
    video.play().catch((err) => showDesktopToast(err.message || "Playback blocked"));
    render();
  }

  function renderNav() {
    root.querySelector("[data-nav]").innerHTML = `
      ${NAV_TOP.map(
        (item) => `
      <button class="gg-tv-sitem ${view === item.id && !activeId ? "active" : ""}" data-view="${item.id}" type="button">
        <span class="ico">${ICO[item.icon]}</span>
        <span>${esc(item.label)}</span>
      </button>`
      ).join("")}
      <div class="gg-tv-slabel">Library</div>
      ${NAV_LIBRARY.map(
        (item) => `
      <button class="gg-tv-sitem ${view === item.id && !activeId ? "active" : ""}" data-view="${item.id}" type="button">
        <span class="ico">${ICO[item.icon]}</span>
        <span>${esc(item.label)}</span>
      </button>`
      ).join("")}`;
  }

  function posterCard(item) {
    return `
      <button class="gg-tv-poster" data-open="${esc(item.id)}" type="button">
        <img src="${esc(item.poster)}" alt="" loading="lazy" onerror="this.style.background='linear-gradient(135deg,#333,#111)'" />
        <div class="meta">
          <strong>${esc(item.title)}</strong>
          <div class="m">${esc(String(item.year))} · ${esc(item.runtime)}</div>
        </div>
      </button>`;
  }

  function continueCard(item) {
    const p = store.progress[item.id];
    const pct = p && p.d ? Math.min(100, (p.t / p.d) * 100) : 0;
    const sans = item.id === "tedlasso" || item.id === "stick";
    return `
      <button class="gg-tv-card ${focusedCard === item.id ? "focused" : ""}" data-open="${esc(item.id)}" data-focus-card="${esc(item.id)}" type="button">
        <div class="thumb">
          <img src="${esc(item.poster)}" alt="" loading="lazy" onerror="this.style.background='linear-gradient(135deg,#333,#111)'" />
          <div class="logo ${sans ? "sans" : ""}">${esc(item.title)}</div>
          ${pct ? `<div class="gg-tv-progress"><span style="width:${pct}%"></span></div>` : ""}
        </div>
      </button>`;
  }

  function renderHero(slides) {
    if (!slides.length) return "";
    const item = slides[((heroIndex % slides.length) + slides.length) % slides.length];
    const later = store.watchLater.includes(item.id);
    const kindLabel = item.kind === "show" ? "TV Show" : "Movie";
    const dots = slides
      .map((_, i) => `<span class="${i === (((heroIndex % slides.length) + slides.length) % slides.length) ? "on" : ""}" data-hero-dot="${i}"></span>`)
      .join("");
    return `
      <div class="gg-tv-hero" data-hero-id="${esc(item.id)}">
        <img class="gg-tv-hero-bg" src="${esc(item.hero || item.poster)}" alt="" />
        <button class="gg-tv-navbtn prev" type="button" data-hero-prev aria-label="Previous">${ICO.chevL}</button>
        <button class="gg-tv-navbtn next" type="button" data-hero-next aria-label="Next">${ICO.chevR}</button>
        <div class="gg-tv-hero-body">
          <h1>${esc(item.title)}</h1>
          <div class="gg-tv-hero-meta">
            ${item.plus ? `<span class="plus">tv+</span>` : ""}
            <span>${esc(kindLabel)} <span class="dot">•</span> ${esc(item.genre || "Drama")}</span>
            ${item.rating ? `<span class="gg-tv-rating">${esc(item.rating)}</span>` : ""}
          </div>
          <p class="desc">${esc(item.synopsis)}</p>
          <div class="gg-tv-hero-actions">
            <button class="gg-tv-play" type="button" data-open="${esc(item.id)}">${ICO.play}<span>Play</span></button>
            <button class="gg-tv-add ${later ? "on" : ""}" type="button" data-hero-later="${esc(item.id)}" aria-label="Add">${ICO.plus}</button>
          </div>
        </div>
        <div class="gg-tv-dots">${dots}</div>
      </div>`;
  }

  function renderHome() {
    const slides = featuredList();
    const watching = continueWatching();
    const row = watching.length ? watching : slides.slice(0, 3);
    content.innerHTML = `
      ${renderHero(slides)}
      <div class="gg-tv-section">
        <h2>Continue Watching <span class="chev">›</span></h2>
        <div class="gg-tv-row">${row.map(continueCard).join("")}</div>
      </div>`;
  }

  function render() {
    renderNav();

    if (!activeId) {
      if (view === "home" && !query.trim()) {
        renderHome();
        return;
      }
      const list = listForView();
      const heading =
        view === "originals"
          ? "Apple TV+"
          : view === "mls"
            ? "MLS Season Pass"
            : view === "store"
              ? "Store"
              : view === "family"
                ? "Family Sharing"
                : navLabel(view);
      if (view === "originals" && !query.trim()) {
        const slides = featuredList();
        content.innerHTML = `
          ${renderHero(slides)}
          <div class="gg-tv-section">
            <h2>Watch Premieres <span class="chev">›</span></h2>
            <div class="gg-tv-row">${slides.map(continueCard).join("")}</div>
          </div>
          <div class="gg-tv-section">
            <h2>${esc(heading)}</h2>
            <div class="gg-tv-grid">${list.map(posterCard).join("") || `<div class="gg-tv-empty">Nothing here yet.</div>`}</div>
          </div>`;
        return;
      }
      content.innerHTML = `
        <div class="gg-tv-section" style="padding-top:18px">
          <h2>${esc(query.trim() ? `Results for “${query.trim()}”` : heading)}</h2>
        </div>
        <div class="gg-tv-grid">${list.map(posterCard).join("") || `<div class="gg-tv-empty">Nothing here yet.</div>`}</div>`;
      return;
    }

    const item = itemById(activeId);
    const qualities = Object.keys(item.sources);
    const later = store.watchLater.includes(item.id);
    content.innerHTML = `
      <div class="gg-tv-player">
        <div style="display:flex;flex-direction:column;min-height:0">
          <div class="gg-tv-stage" data-stage></div>
          <div class="gg-tv-controls">
            <button class="gg-tv-btn primary" data-play type="button">${video.paused ? "Play" : "Pause"}</button>
            <button class="gg-tv-btn" data-fs type="button">Full</button>
            <button class="gg-tv-btn" data-pip type="button">PiP</button>
            <label class="gg-tv-btn" style="display:inline-flex;gap:4px;align-items:center">
              Q
              <select data-quality style="background:transparent;border:0;color:inherit;font-size:11px">
                ${qualities.map((q) => `<option value="${esc(q)}" ${q === quality ? "selected" : ""}>${esc(q)}</option>`).join("")}
              </select>
            </label>
            <label class="gg-tv-btn" style="display:inline-flex;gap:4px;align-items:center">
              Aud
              <select data-audio style="background:transparent;border:0;color:inherit;font-size:11px">
                <option ${audioLabel === "English · Stereo" ? "selected" : ""}>English · Stereo</option>
                <option ${audioLabel === "English · Commentary" ? "selected" : ""}>English · Commentary</option>
                <option ${audioLabel === "Off" ? "selected" : ""}>Off</option>
              </select>
            </label>
            <span style="flex:1"></span>
            <span style="font-variant-numeric:tabular-nums;color:var(--tv-muted);font-size:10px" data-time></span>
            <input data-seek type="range" min="0" max="100" value="0" step="0.1" style="width:min(160px,28vw);accent-color:#fff;height:3px" />
          </div>
        </div>
        <div class="gg-tv-info">
          <button class="gg-tv-btn" data-back type="button" style="margin-bottom:8px">← Back</button>
          <h2>${esc(item.title)}</h2>
          <div class="m">${esc(String(item.year))} · ${esc(item.runtime)} · ${item.kind === "show" ? `S${item.season}E${item.episode}` : "Film"}</div>
          <p>${esc(item.synopsis)}</p>
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">
            <button class="gg-tv-btn ${later ? "primary" : ""}" data-later type="button">${later ? "In Later" : "Watch Later"}</button>
            <button class="gg-tv-btn" data-purchase type="button">${item.purchased ? "Purchased" : "Buy $0.00"}</button>
          </div>
          <div class="gg-tv-panel">
            <div style="font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:var(--tv-muted);margin-bottom:4px">Subtitles</div>
            <div data-sub-preview>${esc(currentSub())}</div>
            <div style="margin-top:6px;color:var(--tv-muted)">Audio: ${esc(audioLabel)}</div>
          </div>
        </div>
      </div>`;

    const stage = content.querySelector("[data-stage]");
    stage.appendChild(video);
    const subs = document.createElement("div");
    subs.className = "gg-tv-subs";
    subs.innerHTML = `<span data-subs-line>${esc(currentSub())}</span>`;
    stage.appendChild(subs);
    updateTimeUi();
  }

  function updateTimeUi() {
    const timeEl = content.querySelector("[data-time]");
    const seek = content.querySelector("[data-seek]");
    const line = content.querySelector("[data-subs-line]");
    const preview = content.querySelector("[data-sub-preview]");
    const playBtn = content.querySelector("[data-play]");
    if (!timeEl || !seek) return;
    const d = Number.isFinite(video.duration) ? video.duration : 0;
    const t = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    timeEl.textContent = `${formatTime(t)} / ${formatTime(d)}`;
    seek.max = String(d || 100);
    seek.value = String(d ? t : 0);
    if (line) line.textContent = currentSub();
    if (preview) preview.textContent = currentSub();
    if (playBtn) playBtn.textContent = video.paused ? "Play" : "Pause";
  }

  function shiftHero(delta) {
    const slides = featuredList();
    if (!slides.length) return;
    heroIndex = (heroIndex + delta + slides.length * 10) % slides.length;
    render();
  }

  root.addEventListener("click", async (event) => {
    const nav = event.target.closest("[data-view]");
    if (nav) {
      view = nav.dataset.view;
      activeId = null;
      video.pause();
      render();
      return;
    }
    const laterHero = event.target.closest("[data-hero-later]");
    if (laterHero) {
      const id = laterHero.dataset.heroLater;
      if (store.watchLater.includes(id)) store.watchLater = store.watchLater.filter((x) => x !== id);
      else store.watchLater = [...store.watchLater, id];
      persist();
      render();
      return;
    }
    if (event.target.closest("[data-hero-prev]")) {
      shiftHero(-1);
      return;
    }
    if (event.target.closest("[data-hero-next]")) {
      shiftHero(1);
      return;
    }
    const dot = event.target.closest("[data-hero-dot]");
    if (dot) {
      heroIndex = Number(dot.dataset.heroDot) || 0;
      render();
      return;
    }
    const focusCard = event.target.closest("[data-focus-card]");
    if (focusCard) focusedCard = focusCard.dataset.focusCard;
    const open = event.target.closest("[data-open]");
    if (open) {
      openPlayer(open.dataset.open);
      return;
    }
    if (event.target.closest("[data-back]")) {
      saveProgress();
      activeId = null;
      video.pause();
      render();
      return;
    }
    if (event.target.closest("[data-play]")) {
      if (video.paused) video.play().catch((err) => showDesktopToast(err.message));
      else video.pause();
      updateTimeUi();
      return;
    }
    if (event.target.closest("[data-fs]")) {
      const stage = content.querySelector("[data-stage]");
      if (!document.fullscreenElement) stage?.requestFullscreen?.().catch(() => video.requestFullscreen?.());
      else document.exitFullscreen?.();
      return;
    }
    if (event.target.closest("[data-pip]")) {
      try {
        if (document.pictureInPictureElement) await document.exitPictureInPicture();
        else await video.requestPictureInPicture();
      } catch (err) {
        showDesktopToast(err.message || "PiP unavailable");
      }
      return;
    }
    if (event.target.closest("[data-later]") && activeId) {
      if (store.watchLater.includes(activeId)) store.watchLater = store.watchLater.filter((id) => id !== activeId);
      else store.watchLater = [...store.watchLater, activeId];
      persist();
      render();
      return;
    }
    if (event.target.closest("[data-purchase]") && activeId) {
      const item = itemById(activeId);
      if (item && !item.purchased) {
        item.purchased = true;
        showDesktopToast(`Purchased ${item.title}`);
        render();
      }
    }
  });

  root.querySelector("[data-search]")?.addEventListener("input", (event) => {
    query = event.target.value || "";
    activeId = null;
    render();
  });

  content.addEventListener("change", (event) => {
    if (event.target.matches("[data-quality]") && activeId) {
      const item = itemById(activeId);
      quality = event.target.value;
      const t = video.currentTime;
      const wasPlaying = !video.paused;
      video.src = proxied(item.sources[quality] || item.sources.auto);
      video.load();
      const resume = () => {
        try {
          video.currentTime = t;
        } catch {
          /* ignore */
        }
        if (wasPlaying) video.play().catch(() => {});
        video.removeEventListener("loadedmetadata", resume);
      };
      video.addEventListener("loadedmetadata", resume);
      persist();
      showDesktopToast(`Quality · ${quality}`);
    }
    if (event.target.matches("[data-audio]")) {
      audioLabel = event.target.value;
      video.muted = audioLabel === "Off";
      render();
    }
  });

  content.addEventListener("input", (event) => {
    if (event.target.matches("[data-seek]") && Number.isFinite(video.duration)) {
      video.currentTime = Number(event.target.value);
      updateTimeUi();
    }
  });

  video.addEventListener("timeupdate", () => {
    updateTimeUi();
    if (Math.floor(video.currentTime) % 4 === 0) saveProgress();
  });
  video.addEventListener("pause", () => {
    saveProgress();
    updateTimeUi();
  });
  video.addEventListener("play", updateTimeUi);
  video.addEventListener("ended", () => {
    if (activeId) {
      store.progress[activeId] = { t: 0, d: video.duration || 0, updated: Date.now() };
      persist();
    }
  });

  render();
}
