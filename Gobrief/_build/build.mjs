#!/usr/bin/env node
/*
 * Builds the GoBrief pages: wraps each _build/pages/<name>.html in the shared
 * layout (head, header, footer, scripts) and writes Gobrief/<name>.html.
 *
 *   node _build/build.mjs          (run from the Gobrief folder or anywhere)
 *
 * No dependencies. GitHub Pages (Jekyll) does not publish folders that start
 * with "_", so this folder stays out of the live site.
 *
 * Each page file starts with one JSON comment:
 *   <!--{"title": "...", "description": "...", "nav": "library",
 *        "script": "book", "details": true, "home": true}-->
 *   title       <title> (" · GoBrief" is added unless "rawTitle": true)
 *   nav         which header item is current: how | library | tracks | plans | pricing
 *   script      assets/js/pages/<script>.js, loaded after the shared scripts
 *   details     also load data-details.js (descriptions, "who should read")
 *   data        false for pages that need no catalog at all
 *   home        transparent header over the hero
 *
 * The legal pages (privacy-policy, terms-of-service) are standalone files and
 * are never touched by this script.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "..");
const PROTECTED = new Set(["privacy-policy", "terms-of-service"]);

// Bump when CSS/JS change, so browsers drop cached copies.
const V = "20261209b";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ICON_SEARCH =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.6-3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ICON_PLAY =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3.6 1.8 13.9 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1zm11.7 8.8 2.6-2.6 3.3 1.9c.9.5.9 1.7 0 2.2l-3.3 1.9-2.6-2.6-.4-.4.4-.4zM5.2 1.6l9.6 9.6-2.3 2.3L5.2 1.6zm0 20.8 7.3-11.9 2.3 2.3-9.6 9.6z"/></svg>';

/* Before first paint: motion on/off (reduced motion, or ?static / ?noanim),
   a safety timer that shows everything if the scripts never boot, and broken
   cover images hidden so the drawn fallback cover shows. */
const HEAD_SCRIPT = `(function(){var d=document.documentElement,off=/[?&](static|noanim)(=|&|$)/.test(location.search)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);d.dataset.motion=off?'off':'on';if(!off){d.classList.add('js-motion');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('js-motion')},4000)}document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.hasAttribute('data-cover'))t.style.visibility='hidden'},true)})();`;

/* ---------- Navigation ----------
   Desktop: Features ▾ · Library ▾ · Tracks · Plans · Pricing · FAQ · More ▾
   "Features" carries the old site's homepage section links; "Library" lists
   every shelf (read from data.js at build time); "More" holds the rest. */
const RAW = (() => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(site, "assets/js/data.js"), "utf8"), ctx);
  return ctx.window.GOBRIEF_DATA;
})();
const slugify = (s) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const SHELVES = RAW.sections.map((s) => ({ slug: slugify(s.title), title: s.title, count: s.bookCount }));
const N = RAW.stats;

const FEATURES = [
  { href: "how-it-works.html", label: "How it works", text: "Find, read, listen, remember" },
  { href: "index.html#distill", label: "From book to brief", text: "What a 15-minute brief keeps" },
  { href: "index.html#listen", label: "Read & listen", text: "Audio, text, offline, streaks" },
  { href: "index.html#remember", label: "Quizzes", text: `${N.questions} questions, every answer explained` },
  { href: "index.html#paths", label: "Guided plans", text: `${N.plans} multi-day challenges` },
  { href: "index.html#tracks", label: "Curated tracks", text: `${N.tracks} reading lists, in order` },
];
const LIBRARY = [
  { href: "library.html", label: "The library", text: `All ${N.books} briefs on ${SHELVES.length} shelves` },
  { href: "explore.html", label: "Search all books", text: "Filter by shelf, length and name" },
  { href: "authors.html", label: "Authors", text: "Every author, A to Z" },
  { href: "index.html#library", label: "Library tour", text: "The covers and shelves, on the homepage" },
];
const MORE = [
  { href: "about.html", label: "About", text: "Depth without overwhelm" },
  { href: "contact.html", label: "Contact", text: "Feedback, books, your data" },
  { href: "download.html", label: "Download", text: "Get GoBrief on Google Play" },
];
const LEGAL = [
  { href: "privacy-policy.html", label: "Privacy policy" },
  { href: "terms-of-service.html", label: "Terms of service" },
  { href: "delete-account.html", label: "Delete account & data" },
];

const CHEV = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true" class="Nav_chev"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const cur = (on) => (on ? ' aria-current="page"' : "");
const links = (list, nav) =>
  list
    .map((l) => `<a href="${l.href}" class="Nav_link"><span class="Nav_linkLabel">${esc(l.label)}</span>${l.text ? `<span class="Nav_linkText">${esc(l.text)}</span>` : ""}</a>`)
    .join("");

function drop(id, label, on, panel, wide) {
  return `<div class="Nav_item" data-drop>
            <button type="button" class="Header_navLink Nav_trigger" aria-expanded="false" aria-controls="nav-${id}"${on ? ' data-current="true"' : ""}>${label}${CHEV}</button>
            <div class="Nav_panel${wide ? " Nav_panel--wide" : ""}" id="nav-${id}" data-open="false">${panel}</div>
          </div>`;
}

function header(nav, home, page) {
  const features = `<div class="Nav_col"><p class="Nav_head">On the homepage</p>${links(FEATURES)}</div>`;
  const library =
    `<div class="Nav_col">${links(LIBRARY)}</div>` +
    `<div class="Nav_col Nav_col--shelves"><p class="Nav_head">${SHELVES.length} shelves</p><div class="Nav_shelves">` +
    SHELVES.map(
      (s) =>
        `<a href="shelf.html?s=${s.slug}" class="Nav_shelf"><img src="assets/shelves/${s.slug}.webp" alt="" width="28" height="28" loading="lazy" /><span>${esc(s.title)}</span><b>${s.count}</b></a>`,
    ).join("") +
    `</div></div>`;
  const more =
    `<div class="Nav_col">${links(MORE)}</div>` +
    `<div class="Nav_col Nav_col--legal"><p class="Nav_head">Legal</p>${LEGAL.map((l) => `<a href="${l.href}" class="Nav_small">${esc(l.label)}</a>`).join("")}` +
    `<a href="mailto:thealphadays@gmail.com" class="Nav_small Nav_mail">thealphadays@gmail.com</a></div>`;

  const desktop = [
    drop("features", "Features", nav === "how", features),
    drop("library", "Library", nav === "library", library, true),
    `<a href="tracks.html" class="Header_navLink"${cur(nav === "tracks")}>Tracks</a>`,
    `<a href="plans.html" class="Header_navLink"${cur(nav === "plans")}>Plans</a>`,
    `<a href="pricing.html" class="Header_navLink"${cur(nav === "pricing")}>Pricing</a>`,
    `<a href="faq.html" class="Header_navLink"${cur(nav === "faq")}>FAQ</a>`,
    drop("more", "More", nav === "more", more),
  ].join("\n          ");

  const MOBILE = [
    { key: "home", href: "index.html", label: "Home" },
    { key: "how", href: "how-it-works.html", label: "How it works" },
    { key: "library", href: "library.html", label: "Library" },
    { key: "explore", href: "explore.html", label: "Search all books" },
    { key: "authors", href: "authors.html", label: "Authors" },
    { key: "tracks", href: "tracks.html", label: "Tracks" },
    { key: "plans", href: "plans.html", label: "Plans" },
    { key: "pricing", href: "pricing.html", label: "Pricing" },
    { key: "faq", href: "faq.html", label: "FAQ" },
    { key: "about", href: "about.html", label: "About" },
    { key: "contact", href: "contact.html", label: "Contact" },
    { key: "download", href: "download.html", label: "Download" },
  ];
  const mobile = MOBILE.map(
    (n, i) => `<a href="${n.href}"${cur(n.key === nav || n.key === page)}><span class="mono">${String(i + 1).padStart(2, "0")}</span>${n.label}</a>`,
  ).join("\n        ");
  const chips = (title, list) =>
    `<div class="Nav_mGroup"><p class="Nav_head">${title}</p><div class="Nav_mChips">${list.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join("")}</div></div>`;

  return `<header class="Header_header" data-header data-scrolled="${home ? "false" : "true"}" data-hidden="false">
      <div class="container Header_inner">
        <a href="index.html" class="Header_brand" aria-label="GoBrief — home">
          <img src="assets/brand/gobrief-mark.webp" alt="" width="30" height="30" class="Header_mark" />
          <span class="Header_wordmark">GoBrief</span>
        </a>
        <nav class="Header_nav Nav_root" aria-label="Primary">
          ${desktop}
        </nav>
        <div class="Header_actions">
          <a href="explore.html" class="Header_search" aria-label="Search the library">${ICON_SEARCH}</a>
          <a href="library.html" class="btn btn--ghost btn--sm Nav_explore">Explore library</a>
          <a href="download.html" class="btn btn--gold btn--sm">Get the app</a>
          <button type="button" class="Header_toggle" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span><span></span></button>
        </div>
      </div>
      <span class="Header_progress" aria-hidden="true"></span>
    </header>

    <div id="mobile-menu" class="Header_menu" data-open="false" aria-hidden="true" inert data-lenis-prevent>
      <nav aria-label="Mobile" class="Header_menuNav">
        ${mobile}
      </nav>
      <div class="Header_menuFoot">
        ${chips("On the homepage", FEATURES.slice(1))}
        ${chips("Shelves", SHELVES.map((s) => ({ href: `shelf.html?s=${s.slug}`, label: s.title })))}
        ${chips("Legal", LEGAL)}
        <div class="Store_row" data-align="start">
          <a class="Store_store Store_play" href="https://play.google.com/store/apps/details?id=com.bookiepia.app" target="_blank" rel="noopener" aria-label="Get GoBrief on Google Play">${ICON_PLAY}<span><small>Get it on</small>Google Play</span></a>
        </div>
      </div>
    </div>`;
}

const FOOTER = `<footer class="Footer_footer">
      <div class="container Footer_grid">
        <div class="Footer_brandCol">
          <a href="index.html" class="Footer_brand"><img src="assets/brand/gobrief-mark.webp" alt="" width="36" height="36" class="Footer_mark" /><span>GoBrief</span></a>
          <p class="Footer_tagline">Read less. <em>Know more.</em></p>
          <p class="Footer_small">The world&rsquo;s best nonfiction, distilled into briefs you can read or listen to.</p>
        </div>
        <nav class="Footer_col" aria-label="Explore">
          <h2>Explore</h2>
          <a href="library.html">The library</a>
          <a href="explore.html">Search all books</a>
          <a href="authors.html">Authors</a>
          <a href="tracks.html">Curated tracks</a>
          <a href="plans.html">Guided plans</a>
        </nav>
        <nav class="Footer_col" aria-label="GoBrief">
          <h2>GoBrief</h2>
          <a href="how-it-works.html">How it works</a>
          <a href="pricing.html">Pricing</a>
          <a href="download.html">Download</a>
          <a href="about.html">About</a>
          <a href="faq.html">FAQ</a>
          <a href="contact.html">Contact</a>
        </nav>
        <nav class="Footer_col" aria-label="Legal">
          <h2>Legal</h2>
          <a href="privacy-policy.html">Privacy policy</a>
          <a href="terms-of-service.html">Terms of service</a>
          <a href="delete-account.html">Delete account &amp; data</a>
          <a href="mailto:thealphadays@gmail.com" class="Footer_mail">thealphadays@gmail.com</a>
        </nav>
      </div>
      <div class="container">
        <div class="Footer_bottom">
          <p>© <span data-year>2026</span> GoBrief. All rights reserved.</p>
          <p>All book titles and author names belong to their respective owners.</p>
          <p data-amazon-disclosure hidden></p>
        </div>
      </div>
    </footer>`;

function page(meta, body) {
  const title = meta.rawTitle ? meta.title : `${meta.title} · GoBrief`;
  const description =
    meta.description ||
    "GoBrief distills hundreds of bestselling nonfiction books into 15-minute briefs you can read or listen to — with quizzes, guided plans and curated tracks that make the ideas stick.";
  const data = meta.data !== false;
  const scripts = [
    "assets/vendor/gsap.min.js",
    "assets/vendor/ScrollTrigger.min.js",
    "assets/vendor/DrawSVGPlugin.min.js",
    "assets/vendor/lenis.min.js",
    ...(data ? ["assets/js/data.js"] : []),
    ...(meta.details ? ["assets/js/data-details.js"] : []),
    ...(data ? ["assets/js/catalog.js"] : []),
    "assets/js/amazon.js",
    `assets/js/site.js?v=${V}`,
    ...(meta.script ? [`assets/js/pages/${meta.script}.js?v=${V}`] : []),
  ];
  return `<!DOCTYPE html>
<!-- Generated by _build/build.mjs from _build/pages/ — edit the source page, then rebuild. -->
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="theme-color" content="#08080a" />
    <meta name="color-scheme" content="dark" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="GoBrief" />
    <meta property="og:title" content="${esc(meta.ogTitle || title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta name="twitter:card" content="summary" />
    <link rel="icon" type="image/webp" href="assets/brand/gobrief-mark.webp" />
    <link rel="apple-touch-icon" href="assets/img/GoBriefIcon.png" />
    <link rel="preload" href="assets/fonts/InstrumentSerif-Regular.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="assets/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="assets/css/site.css?v=${V}" />
    <script>${HEAD_SCRIPT}</script>
  </head>
  <body${meta.home ? " data-home" : ""}>
    <a class="skip-link" href="#main">Skip to content</a>
    ${header(meta.nav, meta.home, meta.name)}
    <main id="main">
${body.trim()}
    </main>
    ${FOOTER}
    <div class="grain" aria-hidden="true"></div>
${scripts.map((s) => `    <script src="${s}"></script>`).join("\n")}
  </body>
</html>
`;
}

const dir = join(here, "pages");
let count = 0;
for (const file of readdirSync(dir).filter((f) => f.endsWith(".html")).sort()) {
  const name = file.replace(/\.html$/, "");
  if (PROTECTED.has(name)) throw new Error(`${name} is a protected legal page — it is not built from _build.`);
  const src = readFileSync(join(dir, file), "utf8");
  const m = /^<!--(\{[\s\S]*?\})-->\s*/.exec(src);
  if (!m) throw new Error(`${file}: missing the JSON header comment`);
  writeFileSync(join(site, file), page({ ...JSON.parse(m[1]), name }, src.slice(m[0].length)));
  count++;
}
console.log(`Built ${count} pages.`);
