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

    // Install and pause the clock before navigation so JS timers (hero typing,
    // quote carousel, date math) cannot drift between runs.
    const FIXED_TIME = new Date('2026-12-20T12:00:00Z');
    await page.clock.install({ time: FIXED_TIME });
    await page.clock.pauseAt(FIXED_TIME);

    await page.addInitScript((initialTheme) => {
      try {
        localStorage.setItem('yaskur-theme', initialTheme);
      } catch {}
    }, theme);

    /** @type {unknown} */
    let primaryError = null;
    try {
      await page.goto(route, { waitUntil: 'load' });

      await expect
        .poll(
          async () => (await page.locator('body').innerText()).trim().length,
          { message: 'page should paint visible text', timeout: 15_000 }
        )
        .toBeGreaterThan(0);
    } catch (err) {
      primaryError = err;
    } finally {
      const captureOpts = {
        group: meta.group,
        name: slug(route),
        label: meta.label,
        order: meta.order,
        route
      };
      if (primaryError !== null) {
        await shot(page, testInfo, captureOpts).catch(() => {});
      } else {
        await shot(page, testInfo, captureOpts);
      }
    }

    if (primaryError !== null) {
      throw primaryError;
    }

    // Check errors after shot() promotes lazy images so late 404/console errors are caught.
    expect(errors, 'page should produce no runtime or same-origin HTTP errors').toEqual([]);
  });
}
