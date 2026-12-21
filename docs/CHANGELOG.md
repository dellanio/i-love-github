# Release history

## 2026-12-21

- Weekly second-brain update: catalog grew from **403 to 469 live GitHub repositories** (66 new public repositories across the 12 fictional countries, each citing its second-brain source note; private/internal, archived, dead and redirect-duplicate candidates stayed out).
- README counts and the headless verifier updated to 469.

## 2026-12-14 (commit `4c928a4`)

- Curated catalog cleaned to **403 live GitHub repositories** across **12 fictional countries** (removed 404s, redirect duplicates, and private/internal projects).
- Added concise **Problema/Objetivo** summaries on every card and **Resumo do README** inside the detail popup, derived from each repository's metadata and README.
- Added repository icon URLs (142 README logos + 261 owner avatar fallbacks) inside cards and detail popups.
- Redesigned country interiors into a **4x4 paginated grid** with coastal styling and comfortable zoom framing (`>= 78%`).
- Added **6 illustrated sea monsters** (`src/feras/*.webp`) and nautical distance signposts in miles around the central cartographer.
- Removed draggable nodes and deformable routes, keeping coastal and central parallax plus Web Audio API sailing sounds.
- Added automated headless Chromium verification (`src/verificar-mundo.cjs`, 15 checks).
- Published static build at https://ilovegithub.dellanio.com.

## 2026-12-13 (commit `b645500`)

- Initial nautical world map build with 12 fictional countries, wooden signposts, sailing boat transition, and standalone HTML packager (`src/montar.py`).
