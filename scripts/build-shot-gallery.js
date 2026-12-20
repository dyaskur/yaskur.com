// Builds shots/index.html (browsable gallery of every screenshot), shots/404.html,
// and ensures shots/compare-index.json exists for baseline runs.
//
// Usage: node scripts/build-shot-gallery.js [shotDir]

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const shotDir = process.argv[2] ?? process.env.SHOT_DIR ?? 'shots';
const metaDir = join(shotDir, 'meta');

mkdirSync(shotDir, { recursive: true });

/** @param {string} s */
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c
  );

let metas = [];
try {
  metas = readdirSync(metaDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(join(metaDir, f), 'utf8')));
} catch (e) {
  console.error(`No screenshot metadata in ${metaDir}: ${e?.message ?? e}`);
}

let compare = { shots: {} };
try {
  compare = JSON.parse(readFileSync(join(shotDir, 'compare.json'), 'utf8'));
} catch {
  /* comparison is optional; gallery still renders without it */
}

// Write compare-index.json on main baseline runs so future PRs can detect removed routes.
const compareIndexPath = join(shotDir, 'compare-index.json');
if (!existsSync(compareIndexPath)) {
  const indexShots = {};
  for (const m of metas) {
    indexShots[m.file] = { status: 'baseline', route: m.route, viewport: m.viewport };
  }
  writeFileSync(compareIndexPath, JSON.stringify({ shots: indexShots }, null, 2));
}

const CHANGED = new Set(['changed', 'resized', 'added', 'removed']);
/** @param {string} file */
const verdictOf = (file) => compare.shots?.[file]?.status;

if (!metas.length) {
  writeFileSync(
    join(shotDir, 'index.html'),
    '<!doctype html><html lang="id"><meta charset="utf-8"><title>No screenshots</title><p>No screenshots were captured.</p></html>'
  );
  writeFileSync(
    join(shotDir, '404.html'),
    '<!doctype html><html lang="id"><meta charset="utf-8"><title>404</title><p>Screenshot tidak ditemukan. <a href="/">Lihat semua screenshot</a>.</p></html>'
  );
  console.log('No metadata found, wrote placeholder index.html');
  process.exit(0);
}

const viewportOrder = ['mobile', 'tablet', 'desktop', 'desktop-dark'];
const viewports = [...new Set(metas.map((m) => m.viewport))].sort((a, b) => {
  const ia = viewportOrder.indexOf(a);
  const ib = viewportOrder.indexOf(b);
  if (ia !== -1 && ib !== -1) return ia - ib;
  return a.localeCompare(b);
});

const groups = new Map();
for (const m of metas) {
  if (!groups.has(m.group)) {
    groups.set(m.group, { title: m.groupTitle, order: m.groupOrder, shots: new Map() });
  }
  const g = groups.get(m.group);
  if (!g.shots.has(m.name)) {
    g.shots.set(m.name, { label: m.label, order: m.order, byViewport: new Map() });
  }
  g.shots.get(m.name).byViewport.set(m.viewport, m);
}

const ordered = [...groups.entries()].sort((a, b) => a[1].order - b[1].order);
const SCALE = 0.45;

const nav = ordered
  .map(([key, g]) => `<a href="#${esc(key)}">${esc(g.title)} <span class="n">${g.shots.size}</span></a>`)
  .join('');

const sections = ordered
  .map(([key, g]) => {
    const shots = [...g.shots.entries()].sort((a, b) => a[1].order - b[1].order);
    const rows = shots
      .map(([name, s]) => {
        const cells = viewports
          .map((v) => {
            const m = s.byViewport.get(v);
            if (!m) {
              return `<figure class="miss"><figcaption>${esc(v)}</figcaption><div class="none">tidak ada</div></figure>`;
            }
            const rawWidth = Number(String(m.size).split('x')[0] || 400);
            const w = Math.max(220, Math.round(rawWidth * SCALE));
            const st = verdictOf(m.file);
            const moved = CHANGED.has(st);
            const failed = st === 'error';
            const c = compare.shots?.[m.file];
            const baseUrl = c?.baselineFile
              ? c.baselineFile
              : compare.baselineUrl
                ? `${compare.baselineUrl}/${m.file}`
                : null;
            const tag =
              st === 'changed'
                ? ` <span class="tag">${((c?.ratio ?? 0) * 100).toFixed(2)}%</span>`
                : st === 'resized'
                  ? ` <span class="tag">resized</span>`
                  : st === 'added'
                    ? ` <span class="tag">baru</span>`
                    : failed
                      ? ` <span class="tag tag-err">error</span>`
                      : '';
            const figClass = moved ? 'moved' : failed ? 'err' : '';
            const cmpLinks = [];
            if (moved && (st === 'changed' || st === 'resized') && baseUrl) {
              cmpLinks.push(`<a href="${esc(baseUrl)}" target="_blank" rel="noopener">sebelum</a>`);
            }
            if (moved && st === 'changed' && c?.diffFile) {
              cmpLinks.push(`<a href="${esc(c.diffFile)}" target="_blank" rel="noopener">diff</a>`);
            }
            return `<figure class="${figClass}">
        <figcaption>${esc(v)} <span class="sz">${esc(m.size)}</span>${tag}</figcaption>
        <a href="${esc(m.file)}" target="_blank" rel="noopener">
          <img loading="lazy" style="width:${w}px" src="${esc(m.file)}" alt="${esc(s.label)} - ${esc(v)}">
        </a>${cmpLinks.length ? `\n        <div class="cmp">${cmpLinks.join(' · ')}</div>` : ''}
      </figure>`;
          })
          .join('\n');
        return `<section class="shot" id="${esc(name)}">
      <h3>${esc(s.label)} <code>${esc(name)}</code></h3>
      <div class="row">${cells}</div>
    </section>`;
      })
      .join('\n');
    return `<section class="group" id="${esc(key)}">
    <h2>${esc(g.title)}</h2>
    ${rows}
  </section>`;
  })
  .join('\n');

const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Screenshot Gallery - yaskur.com</title>
<style>
  :root { color-scheme: light dark; --bg: #fff; --fg: #18181b; --muted: #5c5f66; --line: #e8e6e1; --card: #f7f7f5; --accent: #c49b66; }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #0e0f11; --fg: #f3f4f6; --muted: #a1a6b2; --line: rgba(255,255,255,0.12); --card: #1a1c21; --accent: #c49b66; }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
  header { position: sticky; top: 0; z-index: 2; background: var(--bg); border-bottom: 1px solid var(--line); padding: 14px 20px; }
  h1 { margin: 0 0 6px; font-size: 18px; }
  .meta { color: var(--muted); font-size: 13px; margin: 0 0 10px; }
  nav { display: flex; flex-wrap: wrap; gap: 6px; }
  nav a { text-decoration: none; color: var(--fg); background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 4px 12px; font-size: 13px; }
  nav a:hover { border-color: var(--accent); color: var(--accent); }
  nav .n { color: var(--muted); font-variant-numeric: tabular-nums; }
  main { padding: 20px; }
  .group { margin: 0 0 36px; }
  .group > h2 { font-size: 16px; margin: 0 0 14px; padding-top: 8px; border-top: 2px solid var(--line); }
  .shot { margin: 0 0 28px; }
  .shot h3 { font-size: 14px; font-weight: 600; margin: 0 0 8px; }
  .shot code { color: var(--muted); font-weight: 400; font-size: 12px; }
  .row { display: flex; gap: 16px; overflow-x: auto; padding-bottom: 8px; align-items: flex-start; }
  figure { margin: 0; flex: 0 0 auto; }
  figcaption { font-size: 12px; color: var(--muted); margin-bottom: 6px; }
  .sz { opacity: .75; }
  figure img { display: block; height: auto; background: var(--card); border: 1px solid var(--line); border-radius: 8px; }
  .miss .none { width: 220px; padding: 30px 0; text-align: center; color: var(--muted); border: 1px dashed var(--line); border-radius: 8px; font-size: 13px; }
  .moved img { outline: 3px solid var(--accent); outline-offset: 2px; }
  .err img { outline: 3px solid #dc2626; outline-offset: 2px; }
  .tag { background: var(--accent); color: #111214; border-radius: 4px; padding: 1px 6px; font-size: 11px; font-weight: 700; }
  .tag-err { background: #dc2626; color: #fff; }
  .cmp { margin-top: 6px; font-size: 12px; }
  .cmp a { color: var(--accent); }
</style>
</head>
<body>
<header>
  <h1>Screenshot Gallery - yaskur.com</h1>
  <p class="meta">${metas.length} gambar · ${viewports.length} viewport · ${ordered.length} grup · full-page · klik untuk ukuran asli${
    compare.baselineMissing
      ? ' · <span class="sz">baseline belum ada</span>'
      : compare.summary
        ? ` · <b>${compare.summary.changed + compare.summary.added} berubah</b> vs baseline${
            compare.summary.failed > 0
              ? ` · <b>${compare.summary.failed} gagal dibandingkan</b>`
              : ''
          }`
        : ''
  }</p>
  <nav>${nav}</nav>
</header>
<main>
${sections}
</main>
</body>
</html>
`;

writeFileSync(join(shotDir, 'index.html'), html);
writeFileSync(
  join(shotDir, '404.html'),
  '<!doctype html><html lang="id"><meta charset="utf-8"><title>404</title><p>Screenshot tidak ditemukan. <a href="/">Lihat semua screenshot</a>.</p></html>'
);

console.log(`Gallery: ${metas.length} shots, ${ordered.length} groups -> ${join(shotDir, 'index.html')}`);
