# Defence Command

Defence Command is an educational, responsive frontend project that introduces visitors to India’s three armed services, officer rank hierarchies, selected publicly documented platforms, key historical milestones and broad officer-entry pathways.

It is deliberately an information portal—not an official government website, recruitment service or operational system.

## Run locally

Open `index.html` to browse the site. Use Node.js 22 or newer to preview the publish directory and test both extensionless and `.html` URLs.

```sh
node scripts/preview.cjs
```

Then visit [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Pass a port as the first argument to change it.

## Pages

- `index.html` — landing page, latest public updates and saved-interest picker
- `updates.html` — searchable, paginated public news and announcements
- `forces.html` — interactive Indian Army, Navy and Air Force overview
- `ranks.html` — service-specific officer-rank explorer
- `equipment.html` — searchable and filterable public-platform catalogue
- `history.html` — expandable timeline of selected milestones
- `careers.html` — broad officer-entry pathways and official links
- `about.html` — project purpose, scope and sources

## Interaction highlights

- Dark/light theme saved with `localStorage`
- Service interest saved with `localStorage`
- Responsive mobile navigation
- Dynamic service tabs and rank cards
- Search and filters for the equipment catalogue
- Keyboard-operable detail dialogs and native timeline disclosures
- Public Updates with source/topic/date filters, pagination and topic counts
- Eligibility and reference tools
- Reduced-motion support and keyboard-visible focus states

## Maintenance and checks

The checked-in public HTML, CSS and JavaScript match the release retrieved from the live site on 26 December 2026 (editorial digest reviewed 25 December). The original newer development workspace was not available, so the pre-rendered reference and careers HTML is preserved as editable static source. Edit both `js/data.js` and the corresponding HTML reference content when changing educational records. Edit new public updates in `updates.json`; the build script regenerates the edition, the full release list and dashboard counts, embedded JSON and homepage highlights from that file. Regenerate and run the tests before committing.

```sh
node scripts/site.cjs --write
node --test tests/site.test.cjs
```

For the optional Chromium smoke test, make Playwright and Chromium available in the test environment, then run `node tests/browser.cjs`. Use `PLAYWRIGHT_MODULE` for an existing Playwright installation outside this project, and `CHROME_PATH` for an installed Chrome executable. The build and default test suite have no package dependencies.

`js/shell.js` handles global navigation, preference controls and dialogs. `js/app.js` enhances the service selectors, equipment filters and careers stage picker. All eight pages contain navigation and reference content in their HTML. When scripts are unavailable, native disclosures provide the record notes and historical details. Global search and saved preferences require JavaScript.

The publish command in `netlify.toml` is `node scripts/site.cjs --build`. It verifies the generated update regions and copies the eight pages and their public assets to `dist/`. The generated `_redirects` supports the existing extensionless URLs alongside the HTML files. The local preview serves the same files and aliases. Confirm account settings and routing in an approved Netlify preview before a production release.

## Source note

Recruitment eligibility, dates, vacancies and procedures can change. The careers page therefore provides broad learning guidance only and directs visitors to official sources such as the Ministry of Defence, UPSC and the respective service recruitment portals before they make any decision.

## Asset note

`assets/images/defence-command-hero.png` (retained as a source asset, with optimized JPEG and WebP variants used in production) is an original AI-generated visual made for this educational project. It depicts non-operational, editorial land/sea/air imagery and contains no text, insignia or logos.
