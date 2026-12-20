import { defineConfig } from '@playwright/test';

// Smoke tests run against a live URL (CI: Netlify PR preview or production;
// locally: `npm run preview`). See .github/workflows/ci.yml.
const baseURL = process.env.BASE_URL ?? 'http://localhost:4173';

/**
 * Viewports captured for every tested route.
 * `inline` marks the two viewports shown full-size in the PR comment; the rest
 * fold into a nested <details> section to keep the comment readable.
 */
export const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844, isMobile: true, inline: true, theme: 'light' },
  { name: 'desktop', width: 1280, height: 800, isMobile: false, inline: true, theme: 'light' },
  { name: 'tablet', width: 768, height: 1024, isMobile: false, inline: false, theme: 'light' },
  { name: 'desktop-dark', width: 1280, height: 800, isMobile: false, inline: false, theme: 'dark' }
];

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['json', { outputFile: 'playwright-results.json' }]],
  use: {
    baseURL
  },
  projects: VIEWPORTS.map(({ name, width, height, isMobile }) => ({
    name,
    use: {
      viewport: { width, height },
      isMobile,
      hasTouch: isMobile
    }
  }))
});
