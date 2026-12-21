# yaskur.com

Personal website of **Muhammad Dyas Yaskur**, built with **SvelteKit SSG** (`@sveltejs/adapter-static`).

## Features

- **100% Static Site Generation (SSG):** prerendered HTML/CSS/JS output in `build/`, deployed on Netlify (`https://yaskur.com`).
- **Floating Pill Navigation:** Spotlight/Zain-inspired navigation with circular avatar, centered pill menu, and Light/Dark mode toggle.
- **Projects Showcase:** real shipped apps and custom systems managed in `src/lib/data/profile.ts` with category filters, detail modal, and private app inquiry popup.
- **Talks:** managed in `src/lib/data/talks.ts` with automatic `Upcoming` / `Past` status detection, search, list/grid views, and poster modal.
- **PR-Based Workflow & Visual Previews:** every Pull Request runs typecheck, SSG build, and per-page build size diff reporting against the base branch, and every same-repository Pull Request automatically gets a Netlify Deploy Preview, changed-page detection, Playwright smoke tests, and visual diff screenshots against `main` via `.github/workflows/ci.yml`.

## Development

```bash
npm install
npm run dev
```

## Build & Verify (SSG)

```bash
npm run check
npm run build
npm run preview
```

## E2E Smoke Tests & Screenshots

Against a running preview server (`http://localhost:4173` by default):

```bash
npx playwright install chromium
npm run test:e2e
```

Override `BASE_URL`, `TEST_PAGES` (JSON array of routes), or `SHOT_DIR` as needed.

## Per-Page Build Size Tracking

After running `npm run build`, inspect raw and estimated transfer sizes (gzip level 9 for text files, raw bytes for already-compressed binaries) per route and across the full `build/` output:

```bash
npm run size
node scripts/measure-page-sizes.js build page-sizes/head.json
npm run size:compare -- page-sizes/head.json page-sizes/base.json page-sizes/compare.json --markdown page-sizes/comment.md
```

## Updating Content via PR

1. Create a new branch (e.g. `git checkout -b feat/my-next-talk`).
2. Edit `src/lib/data/talks.ts` (for talks) or `src/lib/data/profile.ts` (for projects, experience, services, quotes).
3. Put talk posters inside `static/images/talks/`.
4. Open a Pull Request to `main`. GitHub Actions will run typecheck, SSG build, and per-page build size diff reporting; same-repository PRs also get a live Netlify preview, changed-page detection, Playwright smoke tests, and a sticky PR comment with size deltas plus before/after/diff screenshots.
5. After merging to `main`, production deploys to https://yaskur.com and updates the `main` screenshot baseline and `page-sizes.json` on https://dyaskur-com-shots.netlify.app/.
