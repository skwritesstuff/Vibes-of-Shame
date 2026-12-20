# Local runtime dependencies

The public page requests scripts, styles, fonts, and the PDF worker only from this site. Nothing loads from a third-party CDN. These files are copied unmodified from npm packages pinned by `package.json` and `package-lock.json`:

- Chart.js 4.4.1: `chartjs/chart.umd.js`, MIT license; bundled @kurkle/color license also retained.
- Lucide 0.469.0: `lucide/lucide.min.js`, ISC license.
- Inter via @fontsource-variable/inter 5.3.2: Latin variable WOFF2, OFL license.
- JetBrains Mono via @fontsource-variable/jetbrains-mono 5.3.1: Latin variable WOFF2, OFL license.
- PDF.js 6.5.438: browser module and worker, Apache-2.0 license. See `pdfjs/README.md`.

Run `npm ci --ignore-scripts`, then `npm run vendor` when deliberately updating dependencies. Review the changes and run `npm run verify`. The check script compares every vendored file byte-for-byte with the locked package; CI does not silently replace these files. Tailwind 3.4.17 is a build tool only: its compiled CSS is `assets/site.css`.

Fonts fall back to system fonts for characters outside their Latin subset. Existing PDF size, page, character, and input validation remain in the app.
