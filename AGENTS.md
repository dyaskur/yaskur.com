# Agent Instructions

## Project Overview

**yaskur.com** is the personal website of **Muhammad Dyas Yaskur**, built with **SvelteKit SSG** (`@sveltejs/adapter-static`) and Svelte 5 runes.

- Production site: https://yaskur.com (Netlify site: `dyaskur-com`)
- Screenshot gallery & `main` baseline: https://dyaskur-com-shots.netlify.app (Netlify site: `dyaskur-com-shots`)
- Git object format: **SHA-256** (`extensions.objectformat = sha256`). Every `actions/checkout@v4` step in GitHub Actions MUST set `env: GIT_DEFAULT_HASH: sha256`, and commit SHA checks must accept 64-character hex hashes.

## Commands

- `npm run dev` - start local dev server
- `npm run check` - run `svelte-kit sync` and `svelte-check --tsconfig ./tsconfig.json`
- `npm run build` - build static SSG output to `build/`
- `npm run preview` - preview `build/` locally
- `npm run test:e2e` - run Playwright smoke tests and capture screenshots (`BASE_URL` defaults to `http://localhost:4173`)
- `npm run size` - measure per-page and total `build/` sizes (`scripts/measure-page-sizes.js`)
- `npm run size:compare` - compare two page size JSON reports and optionally emit Markdown (`scripts/compare-page-sizes.js`)

## Pull Request Workflow (Mandatory)

1. Always work on a new branch named `<type>/<short-kebab-description>` (for example `feat/new-talk`, `fix/contact-validation`, `ci/preview-tuning`).
2. **Never push directly to `main`.** Open a Pull Request to `main` for every change.
3. Every same-repository PR automatically runs `.github/workflows/ci.yml`:
   - Typecheck and SSG build (`npm run check` and `npm run build`)
   - Per-page build size measurement and base-branch diff (`scripts/measure-page-sizes.js` and `scripts/compare-page-sizes.js`)
   - Netlify Deploy Preview (`https://pr-<N>--dyaskur-com.netlify.app`)
   - Changed-page detection (`tests/e2e/routes.js`), Playwright smoke tests + screenshots (`mobile`, `desktop`, `tablet`, `desktop-dark`), visual diff against `main`, and a sticky PR comment with preview links, per-page build size deltas, before/after/diff images, and full gallery link (`https://pr-<N>--dyaskur-com-shots.netlify.app/`).
4. Wait for checks and review the PR preview before merging.
5. After merging to `main`, production deploys automatically to https://yaskur.com and refreshes the `main` screenshot baseline and `page-sizes.json` on https://dyaskur-com-shots.netlify.app/.

## Commit Messages and PR Titles

Use **Conventional Commits**:

```
<type>(<optional scope>): <short summary>
```

Common types: `feat`, `fix`, `chore`, `docs`, `ci`, `refactor`, `style`, `test`.

## Copywriting Rule

- **Never use em-dashes** (Unicode U+2014 or its HTML entities) anywhere in site copy, docs, scripts, or comments. Use commas, periods, colons, or a standard hyphen (`-`) instead.

## URL Stability & SEO Rule

- **Never change or remove existing public URL paths** (`/`, `/about`, `/projects`, `/talks`, `/contact`) without explicit user approval, so indexed pages and bookmarks never break. If a path change is ever explicitly approved, always add a permanent `301` redirect in `netlify.toml`.

## Contact Form & Netlify Notes

- The contact form uses **Netlify Forms** via a static blueprint at `static/__forms.html`. Do not add `data-netlify="true"` to `src/routes/contact/+page.svelte` to avoid Svelte 5 hydration mismatches.
- `src/routes/+layout.ts` sets `prerender = true` and `trailingSlash = 'never'`. Read URL query parameters (such as `?subject=` on `/contact`) only inside `onMount`.
- Do not add a `/* -> /index.html 200` SPA catch-all redirect in `netlify.toml`.
