<div align="center">

<img src="octocat-cartografo.png" alt="Octocat cartographer illustration" width="180" />

# I Love GitHub

**Interactive nautical atlas of 403 curated GitHub repositories across 12 fictional countries, compiled into a single self-contained HTML file**

[![Live](https://img.shields.io/badge/Live-ilovegithub.dellanio.com-1f5b55.svg?style=flat)](https://ilovegithub.dellanio.com)
[![Bundle](https://img.shields.io/badge/Bundle-Single%20HTML%20(4.44%20MB)-8c5a2b.svg?style=flat)](#build-and-automated-tests)
[![Catalog](https://img.shields.io/badge/Catalog-403%20Repos%20%7C%2012%20Countries-2f6b5f.svg?style=flat)](#architecture-and-data-flow)
[![Stack](https://img.shields.io/badge/Stack-Vanilla%20JS%20%7C%20CSS%20%7C%20Python%203.10+-3776AB.svg?style=flat)](#architecture-and-data-flow)
[![Tests](https://img.shields.io/badge/Headless%20Chromium-15%2F15%20Checks-2e7d32.svg?style=flat)](#build-and-automated-tests)

*Sail from the central Octocat cartographer to 12 themed regions, read each repository's problem statement and README summary, and browse without a backend or build toolchain.*

[Português (README.pt-BR.md)](README.pt-BR.md)

</div>

---

## Screenshots

<div align="center">
  <table>
    <tr>
      <td align="center" colspan="2"><b>Central map: Octocat cartographer, 12 wooden signposts with nautical miles, and the sailing boat</b></td>
    </tr>
    <tr>
      <td align="center" colspan="2">
        <img src="docs/screenshots/world-center.png" alt="I Love GitHub central nautical map" width="840" />
      </td>
    </tr>
    <tr>
      <td align="center"><b>Inside a country: 4x4 paginated grid with repo icons and problem summaries</b></td>
      <td align="center"><b>Detail popup: README summary, tech area, favorites, and GitHub link</b></td>
    </tr>
    <tr>
      <td align="center">
        <img src="docs/screenshots/country-grid.png" alt="Country 4x4 paginated grid" width="420" />
      </td>
      <td align="center">
        <img src="docs/screenshots/repo-card.png" alt="Repository detail popup with README summary" width="420" />
      </td>
    </tr>
  </table>
</div>

---

## The problem

Developer bookmarks and starred-repository lists grow into hundreds of unsearchable links. Over time:
- Finding a tool by the problem it solves requires opening dozens of GitHub tabs;
- Related repositories sit scattered across flat lists with no visual grouping;
- Hosted bookmark apps require accounts, databases, and recurring maintenance for what is fundamentally a personal reference catalog.

## The solution

**I Love GitHub** packs a curated catalog of **403 live GitHub repositories** into one portable HTML file (`i-love-github.html`) styled as an interactive nautical world map:

1. **12 fictional countries:** repositories are grouped by domain (Hermes ecosystem, Skills & Claude Code, Agents & orchestration, Video/audio/motion, Games/3D/VFX, Security & reverse engineering, Memory/OCR/Second Brain, Local AI & GPU, Infra & self-hosted, Design & UI, Scraping & automation, Catalogs & utilities).
2. **Guided nautical navigation:** 12 wooden signposts around the center display each country's count and distance in nautical miles. Clicking a signpost sails the wooden boat across the sea with optional Web Audio API nautical sound effects and zooms cleanly into that country's 4x4 grid.
3. **Problem-first cards and README summaries:** every card displays a short **Problema/Objetivo** note and repository icon; clicking a card opens its **Resumo do README**, primary technology, favorite toggle, and direct GitHub link.
4. **Zero-backend portability:** all CSS, JavaScript, SVG icons, catalog JSON, the central illustration, and 6 sea monster WebPs are embedded into one HTML file.

## Key features

- **4x4 paginated country boards:** up to 16 cards per page inside each country, with previous/next and page-number controls.
- **Coastal and central parallax:** the four coastal corners and central plate move in separate depth planes during pan and zoom, with an option to disable parallax and respect for `prefers-reduced-motion`.
- **Instant search (`Ctrl+K` / `Cmd+K`):** search across repository names, slugs, technologies, and descriptions from the **Explorar** drawer.
- **Local favorites and link import:** bookmark repositories or paste new GitHub URLs (one per line, optional `| description`) stored in browser `localStorage`.
- **Synthetic nautical audio:** Web Audio API wind, hull, and wave cues toggled from the bottom toolbar (zero external audio files).
- **Keyboard and touch support:** arrow keys, `+`/`-`, `Home`, `Tab`, `Enter`, and `Escape` work on desktop; touch screens (`<= 740px`) keep the full nautical world map, Octocat center, 12 wooden signposts, boat voyage, 1-finger pan, 2-finger pinch-to-zoom, and 1x5 paginated country islands.

## Architecture and data flow

`src/montar.py` reads the editable sources and embeds every asset (base64 data URIs + inline CSS/JS/JSON) into `i-love-github.html`:

```text
src/catalogo.json (403 repos, 12 countries) ──┐
src/base.html + src/atlas.css + src/atlas.js ─┼──▶ python src/montar.py ──▶ i-love-github.html (4.44 MB)
src/icones.svg + src/feras/*.webp ────────────┤
octocat-cartografo.png ───────────────────────┘
```

| Path | Role |
|---|---|
| `src/catalogo.json` | 12 countries and 403 repositories (`name`, `slug`, `tech`, `desc`, `readme`, `icon`, `avatar`). |
| `src/base.html` | Document skeleton, `#world` map layers, detail `#card`, `#importer` dialog, and `<noscript>` fallback. |
| `src/atlas.css` | Full-bleed chart layout, 4x4 country grids, wooden signposts, sea beasts, and mobile styles. |
| `src/atlas.js` | Pan/zoom camera, parallax, boat sailing animation, Web Audio synthesizer, pagination, search, and `localStorage` persistence. |
| `src/icones.svg` | Vector icons for categories and UI controls. |
| `src/feras/*.webp` | 6 illustrated sea monsters guarding the oceans around the countries. |
| `src/montar.py` | Zero-dependency Python packager that outputs `i-love-github.html`. |
| `src/verificar-mundo.cjs` | Automated headless Chromium verification suite (15 checks). |

## Installation

Nothing to install to browse the atlas online. To build it locally you only need Python 3.10+:

```bash
git clone https://github.com/dellanio/i-love-github.git
cd i-love-github
python src/montar.py
```

No `npm install`, bundler, or server is required to build or run the atlas.

## How to use

- **Online:** open [https://ilovegithub.dellanio.com](https://ilovegithub.dellanio.com).
- **Locally:** after the [installation](#installation), open `i-love-github.html` directly in any modern browser.

## Honest limitations

- **Static curation, not live GitHub sync:** the 403-repository count and README summaries are curated snapshots stored in `src/catalogo.json`. The app does not query the GitHub API for live stars, commits, or newly archived repositories.
- **Browser-local user state:** favorites and links added through **Explorar** live only in `localStorage` of the browser where you opened the page. Clearing site data or switching devices does not carry them over.
- **External icon URLs:** repository logos and owner avatars load from external URLs recorded in `src/catalogo.json`. Offline usage or strict image blockers fall back gracefully without breaking the layout.
- **Mobile pagination density:** on screens `<= 740px`, each country island switches from a 4x4 grid (16 cards/page) to a single-column island layout (5 cards/page) to keep cards legible while preserving the world map and boat navigation.
- **Single-file payload size:** embedding the central PNG illustration and 6 WebP sea monsters makes `i-love-github.html` roughly **4.44 MB** uncompressed (served with gzip over HTTP).

## Security and privacy

- **Zero backend, zero telemetry, zero cookies:** all interactions run locally in the browser.
- **External requests limited to icons and explicit clicks:** automated verification confirms zero external scripts or API calls on load, only `<img>` requests for repository icons/avatars.
- Full details in [docs/PRIVACY.md](docs/PRIVACY.md).

## Build and automated tests

Requirements: Python 3.10+ for the build; Node.js 22+ and Google Chrome or Microsoft Edge for automated browser tests.

```bash
python src/montar.py
node src/verificar-mundo.cjs
```

`src/verificar-mundo.cjs` launches headless Chromium via DevTools Protocol and verifies **15 assertions**, including:
- All 403 repositories across 12 countries render in 4x4 pages with icons and `Problema/Objetivo` text;
- All 12 wooden signposts appear without text truncation and 12 sea monsters load with animation;
- Zero territory overlap between countries and active parallax with no edge gaps;
- Boat sailing coordinates, Web Audio initialization, comfortable arrival zoom (`>= 78%`), pagination, detail popup with `Resumo do README`, return-to-center button, and sound toggle;
- Mobile `390x844` layout with zero horizontal scroll;
- Zero console errors, uncaught exceptions, or non-image external requests.

## Release history

See [docs/CHANGELOG.md](docs/CHANGELOG.md) for the summary of changes by release.
