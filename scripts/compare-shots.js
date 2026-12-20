// Compares captured PNG screenshots against a baseline served over HTTP,
// writing pixel diff PNGs, compare.json, and compare-index.json.
//
// Usage: node scripts/compare-shots.js <shotDir> <baselineUrl> [sweep|touched]

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const shotDir = process.argv[2] ?? process.env.SHOT_DIR ?? 'shots';
const baselineUrl = (process.argv[3] ?? process.env.BASELINE_URL ?? '').replace(/\/$/, '');
const scope = process.argv[4] ?? process.env.COMPARE_SCOPE ?? 'sweep';
const diffDir = join(shotDir, 'diff');
const baselineDir = join(shotDir, 'baseline');

/** Fraction of differing pixels below which a shot counts as unchanged. */
const NOISE_FLOOR = 0.0005; // 0.05%
/** Per-pixel colour tolerance passed to pixelmatch (0 = exact). */
const THRESHOLD = 0.1;

const out = { baselineUrl, scope, comparedAt: new Date().toISOString(), shots: {} };
const write = () => writeFileSync(join(shotDir, 'compare.json'), JSON.stringify(out, null, 2));

if (!baselineUrl) {
  console.log('No BASELINE_URL, skipping comparison.');
  out.skipped = 'no baseline url';
  mkdirSync(shotDir, { recursive: true });
  write();
  process.exit(0);
}

mkdirSync(diffDir, { recursive: true });
mkdirSync(baselineDir, { recursive: true });

const baselineAlive = await fetch(`${baselineUrl}/index.html`)
  .then((r) => r.ok)
  .catch(() => false);

if (!baselineAlive) {
  console.log(`No baseline published at ${baselineUrl}, skipping comparison.`);
  out.baselineMissing = true;
  write();
  process.exit(0);
}

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

/**
 * Fetch one baseline PNG, or return null if absent or not a valid PNG.
 * @param {string} file
 */
async function fetchBaseline(file) {
  const res = await fetch(`${baselineUrl}/${file}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.subarray(0, 4).equals(PNG_MAGIC)) return null;
  return { png: PNG.sync.read(buf), buf };
}

let files = [];
try {
  files = readdirSync(shotDir).filter((f) => f.endsWith('.png')).sort();
} catch {
  console.log(`No screenshots in ${shotDir}.`);
}

let baselineIndex = null;
try {
  const res = await fetch(`${baselineUrl}/compare-index.json`);
  if (res.ok) baselineIndex = await res.json();
} catch {
  /* optional; absence only disables removal detection */
}

let changed = 0;
let added = 0;
let failed = 0;

for (const file of files) {
  const actual = PNG.sync.read(readFileSync(join(shotDir, file)));
  const entry = { width: actual.width, height: actual.height };

  let base;
  try {
    base = await fetchBaseline(file);
  } catch (e) {
    entry.status = 'error';
    entry.error = String(e?.message ?? e);
    out.shots[file] = entry;
    failed++;
    continue;
  }

  if (!base) {
    entry.status = 'added';
    out.shots[file] = entry;
    added++;
    continue;
  }

  entry.baseWidth = base.png.width;
  entry.baseHeight = base.png.height;

  if (base.png.width !== actual.width || base.png.height !== actual.height) {
    entry.status = 'resized';
    writeFileSync(join(baselineDir, file), base.buf);
    entry.baselineFile = `baseline/${file}`;
    out.shots[file] = entry;
    changed++;
    continue;
  }

  const diff = new PNG({ width: actual.width, height: actual.height });
  const pixels = pixelmatch(base.png.data, actual.data, diff.data, actual.width, actual.height, {
    threshold: THRESHOLD
  });
  const ratio = pixels / (actual.width * actual.height);

  entry.pixels = pixels;
  entry.ratio = Number(ratio.toFixed(6));

  if (ratio > NOISE_FLOOR) {
    entry.status = 'changed';
    entry.diffFile = `diff/${file}`;
    writeFileSync(join(baselineDir, file), base.buf);
    entry.baselineFile = `baseline/${file}`;
    writeFileSync(join(diffDir, file), PNG.sync.write(diff));
    changed++;
  } else {
    entry.status = 'same';
  }
  out.shots[file] = entry;
}

if (scope === 'sweep' && baselineIndex?.shots) {
  for (const file of Object.keys(baselineIndex.shots)) {
    if (!files.includes(file) && !out.shots[file]) {
      out.shots[file] = { status: 'removed' };
    }
  }
}

out.summary = {
  total: files.length,
  changed,
  added,
  failed,
  same: files.length - changed - added - failed
};

writeFileSync(join(shotDir, 'compare-index.json'), JSON.stringify({ shots: out.shots }));
write();

console.log(
  `Compared ${files.length} vs ${baselineUrl}: ${changed} changed, ${added} added, ${failed} error(s)`
);
