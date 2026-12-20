import { test, expect } from '@playwright/test';
import { VIEWPORTS } from '../../playwright.config.js';
import { ALL, PAGE_META } from './routes.js';
import { shot } from './shot.js';

/** @type {string[]} */
const pages = JSON.parse(process.env.TEST_PAGES ?? JSON.stringify(ALL));
const origin = new URL(process.env.BASE_URL ?? 'http://localhost:4173').origin;

/** @param {string} route */
const slug = (route) => (route === '/' ? 'home' : route.replace(/^\//, '').replaceAll('/', '-'));

for (const route of pages) {
  const meta = PAGE_META[route] ?? { group: 'pages', label: route, order: 99 };

  test(route, async ({ page }, testInfo) => {
    const vp = VIEWPORTS.find((v) => v.name === testInfo.project.name);
    const theme = vp?.theme ?? 'light';

    /** @type {string[]} */
    const errors = [];

    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        errors.push(`console.error: ${text}`);
      }
    });
    page.on('response', (res) => {
      const url = res.url();
      if (url.startsWith(origin) && res.status() >= 400) {
        errors.push(`http ${res.status()}: ${url}`);
      }
    });

    // Freeze hero typing timer, quote carousel, and date math for deterministic diffs.
    await page.clock.install({ time: new Date('2026-12-20T12:00:00Z') });

    await page.addInitScript((initialTheme) => {
      try {
        localStorage.setItem('yaskur-theme', initialTheme);
      } catch {}
    }, theme);

    try {
      await page.goto(route, { waitUntil: 'load' });

      await expect
        .poll(
          async () => (await page.locator('body').innerText()).trim().length,
          { message: 'page should paint visible text', timeout: 15_000 }
        )
        .toBeGreaterThan(0);

      expect(errors, 'page should produce no runtime or same-origin HTTP errors').toEqual([]);
    } finally {
      await shot(page, testInfo, {
        group: meta.group,
        name: slug(route),
        label: meta.label,
        order: meta.order,
        route
      });
    }
  });
}
