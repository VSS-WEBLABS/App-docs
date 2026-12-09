# GoBrief site — how it's put together

The design is a port of the `gobrief_web` redesign (Next.js) to plain static
files for GitHub Pages. Not published (Jekyll skips folders starting with `_`).

| Path | What |
| --- | --- |
| `_build/pages/*.html` | Page sources. First line is a JSON header (title, nav, script…) |
| `_build/build.mjs` | Wraps each page in the shared head/header/footer → `Gobrief/<page>.html`. The top nav (Features ▾ · Library ▾ · Tracks · Plans · Pricing · FAQ · More ▾) and the mobile menu are defined here; shelves are read from `data.js` |
| `assets/css/site.css` | `globals.css` + every CSS module of the redesign, classes renamed `Component_class` |
| `assets/js/catalog.js` | The catalog model built from `data.js` / `data-details.js` |
| `assets/js/site.js` | Header, Lenis + GSAP, reveals, and shared components (covers, cards, phone, quiz, plan path) |
| `assets/js/pages/*.js` | One script per page (home, library, shelf, book, explore, tracks, plans, authors, info) |

After editing a page source, layout or nav: `node _build/build.mjs` (no dependencies).
Bump `V` in `build.mjs` when CSS/JS change so browsers fetch fresh copies.

Detail pages take query strings: `book.html?id=`, `shelf.html?s=`, `track.html?id=`,
`plan.html?id=`, `author.html?a=`. Old `explore.html?book=|track=|plan=` links redirect.

`privacy-policy.html` and `terms-of-service.html` are standalone and never built from here.
Add `?static` to any URL to see the no-motion layout.
