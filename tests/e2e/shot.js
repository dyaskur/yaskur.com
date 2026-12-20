import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { VIEWPORTS } from '../../playwright.config.js';

const shotDir = process.env.SHOT_DIR ?? 'shots';
const metaDir = `${shotDir}/meta`;

mkdirSync(metaDir, { recursive: true });

/**
 * Group ordering and human-facing titles for the PR comment and gallery.
 * @type {Record<string, { order: number, title: string }>}
 */
export const GROUPS = {
  pages: { order: 1, title: 'Halaman yaskur.com' }
};

/**
 * Capture a full-page screenshot and its sibling metadata JSON.
 *
 * Uses a Node-side timeout (never browser `setTimeout`) so frozen clocks via
 * `page.clock.install()` cannot stall font/image settling.
 *
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').TestInfo} testInfo
 * @param {{ group: string, name: string, label: string, order?: number, route?: string }} opts
 */
export async function shot(page, testInfo, { group, name, label, order = 0, route }) {
  const viewport = testInfo.project.name;
  const file = `${name}-${viewport}.png`;
  const pngPath = `${shotDir}/${file}`;
  const metaPath = `${metaDir}/${name}-${viewport}.json`;

  // Remove stale outputs from prior retries so a failed capture cannot be masked.
  rmSync(pngPath, { force: true });
  rmSync(metaPath, { force: true });

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timeoutId;
  const nodeTimeout = new Promise((resolve) => {
    timeoutId = setTimeout(resolve, 15_000);
  });

  const settleMedia = page
    .evaluate(async () => {
      await document.fonts.ready;

      const images = [...document.images];
      for (const image of images) {
        image.loading = 'eager';
      }

      await Promise.all(
        images.map(
          (image) =>
            image.complete ||
            new Promise((resolve) => {
              image.addEventListener('load', resolve, { once: true });
              image.addEventListener('error', resolve, { once: true });
            })
        )
      );

      await Promise.all(
        images.filter((image) => image.complete).map((image) => image.decode().catch(() => {}))
      );

      return true;
    })
    .catch(() => false);

  await Promise.race([settleMedia, nodeTimeout]);
  if (timeoutId) clearTimeout(timeoutId);

  await page.screenshot({ path: pngPath, fullPage: true, animations: 'disabled' });

  const vp = VIEWPORTS.find((v) => v.name === viewport);

  writeFileSync(
    metaPath,
    JSON.stringify({
      group,
      groupOrder: GROUPS[group]?.order ?? 99,
      groupTitle: GROUPS[group]?.title ?? group,
      name,
      label,
      order,
      route: route ?? null,
      viewport,
      inline: vp?.inline ?? false,
      size: vp ? `${vp.width}x${vp.height}` : '',
      theme: vp?.theme ?? 'light',
      title: testInfo.title,
      file
    })
  );
}
