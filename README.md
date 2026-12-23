# WaveFern: free music career game in your browser

Play at **[wavefern.com](https://wavefern.com/)** (no download). Guide: [WaveFern Wiki](https://wavefern.com/wiki/).

## Run it
No build step: serve the folder (`python3 -m http.server 8099`) and open `http://127.0.0.1:8099/index.html`. It needs internet for the 3D library and the font.

## Find your way round
- [`ARCHITECTURE.md`](ARCHITECTURE.md): which files hold which game system, the script order, shared globals, saving. Start here.
- [`docs/releases.md`](docs/releases.md): versions and release day. `version.js` holds the build id (`v57.x.y`); players see `v2.N`, worked out from it.
- [`docs/SECURITY_CHECKLIST.md`](docs/SECURITY_CHECKLIST.md) and `firebase-rules/current/`: the database rules (one live copy).
- [`docs/THEMES.md`](docs/THEMES.md): colours, fonts and shared classes for every app.

## Checks
`npm ci`, then `node tools/check-globals.js`, `node tools/bump.js check`, `node tools/seal-test.js`, `node tools/load-test.js <url>`.
`.github/workflows/check.yml` runs these, the database rules tests and a boot of the built game on every pull request and before every deploy. A failure stops the deploy.
Only what `tools/build-site.js` copies into `_site/` is published.
