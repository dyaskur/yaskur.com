# yaskur.com

Personal website of **Muhammad Dyas Yaskur**, built with **SvelteKit SSG** (`@sveltejs/adapter-static`).

## Features

- **100% Static Site Generation (SSG)** — prerendered HTML/CSS/JS output in `build/`, ready for Cloudflare Pages, Vercel, Netlify, or GitHub Pages.
- **Floating Pill Navigation** — Spotlight/Zain-inspired navigation with circular avatar, centered pill menu, and Light/Dark mode toggle.
- **Events & Talks** — Managed in `src/lib/data/events.ts` with automatic `Upcoming` / `Past` status detection, search, list/grid views, and poster modal.
- **PR-Based Workflow** — Every Pull Request automatically runs `npm run check` and `npm run build` via GitHub Actions (`.github/workflows/ci.yml`).

## Development

```bash
npm install
npm run dev
```

## Build (SSG)

```bash
npm run check
npm run build
npm run preview
```

## Updating Content via PR

1. Create a new branch (e.g. `git checkout -b event/my-next-talk`).
2. Edit `src/lib/data/events.ts` (for events) or `src/lib/data/profile.ts` (for experience, projects, services, quotes).
3. Put event posters inside `static/images/events/`.
4. Open a Pull Request to `main` — GitHub Actions will verify types and SSG build automatically.
