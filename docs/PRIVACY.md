# Privacy and security

I Love GitHub runs entirely in your browser from a single static HTML file. There is no application backend, no user account, and no analytics script.

## What stays on your device

- **Favorites:** repository slugs marked as favorites are saved in `localStorage` under the browser origin where you open the atlas.
- **Custom imported links:** URLs added through the **Explorar** dialog are stored only in `localStorage`.
- **Sound and parallax preferences:** UI toggles stay local to your browser.

Clearing browser storage removes those local entries and restores the initial 403-repository catalog.

## External network requests

When you open the atlas, the page does not call any tracking, telemetry, or GitHub API endpoint.

The only external requests triggered during browsing are:

1. **Repository icons and owner avatars:** `<img>` tags load icon URLs and avatar fallbacks from GitHub (`github.com`, `avatars.githubusercontent.com`, `raw.githubusercontent.com`) or project CDNs listed in `src/catalogo.json`. If you open the file offline or block third-party images, cards fall back cleanly without breaking navigation.
2. **Opening a repository:** clicking **Abrir no GitHub** opens the repository URL in a new browser tab.

## What is never collected

- No cookies or session tokens.
- No analytics, error telemetry, or fingerprinting scripts.
- No server-side storage of your searches, favorites, or imported links.
