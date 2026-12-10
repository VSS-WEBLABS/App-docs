<div align="center">

# AlphaDays · App docs

**Websites, privacy policies and terms for the apps and tools made by AlphaDays.**

[**vss-weblabs.github.io/App-docs**](https://vss-weblabs.github.io/App-docs/)

</div>

---

This repository is a plain static site served by GitHub Pages from the root of `main`. There is no build step: every page is a single HTML file with its styles inline, so editing a file and pushing it is the whole deploy. Changes are usually live within a minute or two.

## What's here

| Project | What it is | Pages |
|---|---|---|
| **[Home](https://vss-weblabs.github.io/App-docs/)** | The AlphaDays studio page: every app, the open-source tools, the author and contact | [`index.html`](index.html) |
| **[GoBrief](https://vss-weblabs.github.io/App-docs/Gobrief/)** | Big ideas from the world's best books in 15-minute briefs · [Google Play](https://play.google.com/store/apps/details?id=com.bookiepia.app) | [Home](https://vss-weblabs.github.io/App-docs/Gobrief/) · [Privacy](https://vss-weblabs.github.io/App-docs/Gobrief/privacy-policy.html) · [Terms](https://vss-weblabs.github.io/App-docs/Gobrief/terms-of-service.html) · [Delete account](https://vss-weblabs.github.io/App-docs/Gobrief/delete-account.html) |
| **[Trackforce](https://vss-weblabs.github.io/App-docs/Trackforce/)** | Your money, tracked on your phone: bank SMS into drafts, budgets, investments, loans · coming soon | [Home](https://vss-weblabs.github.io/App-docs/Trackforce/) · [Premium](https://vss-weblabs.github.io/App-docs/Trackforce/#premium) · [Privacy](https://vss-weblabs.github.io/App-docs/Trackforce/privacy.html) · [Terms](https://vss-weblabs.github.io/App-docs/Trackforce/terms.html) · [Delete account](https://vss-weblabs.github.io/App-docs/Trackforce/delete-account.html) |
| **[Seamark](https://vss-weblabs.github.io/App-docs/Seamark/)** | A calm, offline-first reader for Markdown and Mermaid · coming soon | [Home](https://vss-weblabs.github.io/App-docs/Seamark/) · [Privacy](https://vss-weblabs.github.io/App-docs/Seamark/privacy-policy.html) · [Terms](https://vss-weblabs.github.io/App-docs/Seamark/terms.html) |
| **[Play Console MCP](https://vss-weblabs.github.io/App-docs/PlayConsoleMCP/)** | Open-source MCP server + Claude Code skill: ship Android apps on Google Play by asking Claude · [GitHub](https://github.com/VSS-WEBLABS/play-console-mcp) | [Home](https://vss-weblabs.github.io/App-docs/PlayConsoleMCP/) |

## Layout

```text
.
├── index.html                 studio home page
├── Gobrief/                   GoBrief website, legal pages and shared fonts (assets/fonts)
├── Trackforce/
│   ├── index.html             landing page with Free vs Premium pricing
│   ├── privacy.html · terms.html · delete-account.html
│   ├── app-icon.png
│   └── assets/fonts/          Fraunces (OFL)
├── Seamark/
│   ├── index.html             landing page with app screenshots
│   ├── privacy-policy.html · terms.html
│   ├── app-icon.png
│   └── assets/screens/        store screenshots (WebP)
└── PlayConsoleMCP/
    └── index.html             project page for play-console-mcp
```

The URLs above are linked from the apps and their Play Store listings, so **don't rename or move existing files**. Add new pages next to them instead.

## Editing

- **Add an app:** create a folder named after it with an `index.html`, its `app-icon.png` and its legal pages, then add a card to the home page (`index.html`) and a row to the table above.
- **Fonts:** pages use Geist and Geist Mono from `Gobrief/assets/fonts/`; Trackforce also uses Fraunces from `Trackforce/assets/fonts/`. All are under the SIL Open Font License, with the licence files next to them.
- **Themes:** every page follows the device's light or dark setting.
- **Preview locally:** `python3 -m http.server` in the repo root, then open <http://localhost:8000>.

## Contact

AlphaDays, India · [thealphadays@gmail.com](mailto:thealphadays@gmail.com)
