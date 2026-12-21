// Compares two page size JSON reports (head vs base) and formats a JSON diff
// plus an optional Markdown table for PR comments and GitHub step summaries.
//
// Usage:
//   node scripts/compare-page-sizes.js <headJsonPath> [baseJsonPathOrUrl] [outputJsonPath]
//     [--markdown <mdPath>] [--base-ref <ref>] [--base-sha <sha>] [--head-sha <sha>] [--baseline-error <msg>]

import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CATEGORIES = /** @type {const} */ (['total', 'html', 'js', 'css', 'assets']);
const DETAIL_CATEGORIES = /** @type {const} */ (['html', 'js', 'css', 'assets']);
const WARN_INCREASE_BYTES = 25 * 1024;
// Ignore tiny build-time version hash length swings and gzip entropy jitter across unchanged builds.
const TRANSFER_NOISE_BYTES = 64;
const RAW_NOISE_BYTES = 32;

/**
 * Determine whether a category bucket delta exceeds the noise floor.
 * @param {{ transfer: { delta: number }, raw: { delta: number } }} bucket
 * @param {number} [transferNoise]
 * @param {number} [rawNoise]
 */
function isBucketSignificant(bucket, transferNoise = TRANSFER_NOISE_BYTES, rawNoise = RAW_NOISE_BYTES) {
  return (
    Math.abs(bucket.transfer.delta) > transferNoise ||
    Math.abs(bucket.raw.delta) > rawNoise
  );
}

/** @param {number} bytes */
export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  const abs = Math.abs(n);
  if (abs < 1024) return `${n} B`;
  if (abs < 1024 * 1024) return `${(n / 1024).toFixed(2)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

/** @param {number} delta */
export function formatSignedBytes(delta) {
  const n = Number(delta) || 0;
  if (n === 0) return '0 B';
  return `${n > 0 ? '+' : '-'}${formatBytes(Math.abs(n))}`;
}

/** @param {number | null | undefined} pct */
function formatPct(pct) {
  if (pct === null || pct === undefined || Number.isNaN(pct) || Math.abs(pct) < 0.05) {
    return '';
  }
  return ` (${pct > 0 ? '+' : ''}${pct.toFixed(1)}%)`;
}

/** @param {unknown} value */
function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"'`|]/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '`': '&#96;',
        '|': '&#124;'
      })[ch] ?? ch
  );
}

/** @param {string | null | undefined} sha */
function shortSha(sha) {
  if (!sha || typeof sha !== 'string') return '';
  const trimmed = sha.trim();
  return /^[0-9a-f]{40,64}$/i.test(trimmed) ? trimmed.slice(0, 7) : trimmed.slice(0, 12);
}

/**
 * Validate minimal report schema.
 * @param {any} data
 * @returns {boolean}
 */
function isValidReport(data) {
  return Boolean(
    data &&
      typeof data === 'object' &&
      data.routes &&
      typeof data.routes === 'object' &&
      !Array.isArray(data.routes) &&
      data.site &&
      typeof data.site === 'object'
  );
}

/**
 * Compute diff metric for one numeric pair.
 * @param {number} headVal
 * @param {number} baseVal
 */
function diffMetric(headVal, baseVal) {
  const head = Number(headVal) || 0;
  const base = Number(baseVal) || 0;
  const delta = head - base;
  const pct = base > 0 ? Number(((delta / base) * 100).toFixed(2)) : delta === 0 ? 0 : null;
  return { head, base, delta, pct };
}

/**
 * Compute diff across transfer and raw for one category bucket.
 * @param {any} headBucket
 * @param {any} baseBucket
 */
function diffBucket(headBucket, baseBucket) {
  return {
    transfer: diffMetric(headBucket?.transfer ?? 0, baseBucket?.transfer ?? 0),
    raw: diffMetric(headBucket?.raw ?? 0, baseBucket?.raw ?? 0)
  };
}

/**
 * @param {string} route
 */
function fallbackLabel(route) {
  if (route === '/') return 'Home';
  return route
    .replace(/^\//, '')
    .split('/')
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ''))
    .join(' / ');
}

/**
 * Compare head and optional base page size reports.
 * @param {any} headReport
 * @param {any | null} baseReport
 * @param {{ baseRef?: string, baseSha?: string | null, headSha?: string | null, baselineMissing?: boolean, baselineError?: string | null }} [options]
 */
export function comparePageSizes(headReport, baseReport, options = {}) {
  if (!isValidReport(headReport)) {
    throw new Error('Invalid head page size report schema.');
  }

  const hasBase = !options.baselineMissing && baseReport !== null && baseReport !== undefined;
  if (hasBase && !isValidReport(baseReport)) {
    throw new Error('Invalid base page size report schema.');
  }

  const baselineMissing = !hasBase;
  const baselineError = options.baselineError ?? null;
  const baseRef = options.baseRef || 'main';
  const headSha = options.headSha ?? headReport.commit ?? null;
  const baseSha = options.baseSha ?? (hasBase ? baseReport.commit ?? null : null);

  const headRoutes = headReport.routes;
  const baseRoutes = hasBase ? baseReport.routes : {};

  const routeNames = [...new Set([...Object.keys(headRoutes), ...Object.keys(baseRoutes)])].sort((a, b) => {
    const orderA = headRoutes[a]?.order ?? baseRoutes[a]?.order ?? 99;
    const orderB = headRoutes[b]?.order ?? baseRoutes[b]?.order ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.localeCompare(b);
  });

  /** @type {Array<any>} */
  const routes = [];
  let changedRoutes = 0;
  let addedRoutes = 0;
  let removedRoutes = 0;
  let unchangedRoutes = 0;
  /** @type {{ route: string, delta: number, pct: number | null } | null} */
  let maxIncrease = null;
  /** @type {{ route: string, delta: number, pct: number | null } | null} */
  let maxDecrease = null;

  for (const route of routeNames) {
    const h = headRoutes[route] ?? null;
    const b = hasBase ? baseRoutes[route] ?? null : null;
    const label = h?.label ?? b?.label ?? fallbackLabel(route);
    const order = h?.order ?? b?.order ?? 99;

    /** @type {Record<string, any>} */
    const buckets = {};
    for (const cat of CATEGORIES) {
      buckets[cat] = diffBucket(h?.[cat], b?.[cat]);
    }

    let status;
    if (baselineMissing) {
      status = 'baseline-missing';
    } else if (h && !b) {
      status = 'added';
      addedRoutes++;
    } else if (!h && b) {
      status = 'removed';
      removedRoutes++;
    } else {
      const anyChanged = CATEGORIES.some((cat) => isBucketSignificant(buckets[cat]));
      if (anyChanged) {
        status = 'changed';
        changedRoutes++;
      } else {
        status = 'unchanged';
        unchangedRoutes++;
      }
    }

    const totalDelta = buckets.total.transfer.delta;
    if (
      !baselineMissing &&
      status !== 'unchanged' &&
      totalDelta > 0 &&
      (!maxIncrease || totalDelta > maxIncrease.delta)
    ) {
      maxIncrease = { route, delta: totalDelta, pct: buckets.total.transfer.pct };
    }
    if (
      !baselineMissing &&
      status !== 'unchanged' &&
      totalDelta < 0 &&
      (!maxDecrease || totalDelta < maxDecrease.delta)
    ) {
      maxDecrease = { route, delta: totalDelta, pct: buckets.total.transfer.pct };
    }

    routes.push({
      route,
      label,
      order,
      status,
      ...buckets
    });
  }

  /** @type {Record<string, any>} */
  const site = {};
  for (const cat of CATEGORIES) {
    site[cat] = diffBucket(headReport.site?.[cat], hasBase ? baseReport.site?.[cat] : null);
  }

  const siteTransferNoise = Math.max(128, routeNames.length * 24);
  const siteRawNoise = Math.max(64, routeNames.length * 8 + 24);
  const siteChanged =
    hasBase &&
    CATEGORIES.some((cat) => isBucketSignificant(site[cat], siteTransferNoise, siteRawNoise));

  const siteTransferDelta = hasBase ? site.total.transfer.delta : 0;
  const siteRawDelta = hasBase ? site.total.raw.delta : 0;
  const hasChanges =
    !baselineMissing &&
    (changedRoutes > 0 || addedRoutes > 0 || removedRoutes > 0 || siteChanged);

  return {
    schemaVersion: 1,
    comparedAt: new Date().toISOString(),
    baseRef,
    baseSha,
    headSha,
    baselineMissing,
    baselineError,
    noiseFloor: {
      transferBytes: TRANSFER_NOISE_BYTES,
      rawBytes: RAW_NOISE_BYTES,
      siteTransferBytes: siteTransferNoise,
      siteRawBytes: siteRawNoise
    },
    routes,
    site,
    summary: {
      totalRoutes: routes.length,
      changedRoutes,
      addedRoutes,
      removedRoutes,
      unchangedRoutes,
      hasChanges,
      siteTransferDelta,
      siteRawDelta,
      maxIncrease,
      maxDecrease
    }
  };
}

/**
 * Format a category cell in the comparison table.
 * @param {string} status
 * @param {{ transfer: { head: number, base: number, delta: number }, raw: { delta: number } }} bucket
 * @param {number} [transferNoise]
 * @param {number} [rawNoise]
 */
function formatCategoryDiffCell(
  status,
  bucket,
  transferNoise = TRANSFER_NOISE_BYTES,
  rawNoise = RAW_NOISE_BYTES
) {
  if (status === 'removed') {
    return bucket.transfer.base === 0 ? '-' : `-${formatBytes(bucket.transfer.base)}`;
  }
  const headText = formatBytes(bucket.transfer.head);
  if (
    status === 'added' ||
    status === 'baseline-missing' ||
    status === 'unchanged' ||
    bucket.transfer.delta === 0 ||
    !isBucketSignificant(bucket, transferNoise, rawNoise)
  ) {
    return headText;
  }
  return `${headText} (${formatSignedBytes(bucket.transfer.delta)})`;
}

/**
 * Format the Markdown section suitable for PR comments and job summaries.
 * @param {ReturnType<typeof comparePageSizes>} cmp
 */
export function formatMarkdownReport(cmp) {
  const safeRef = escapeHtml(cmp.baseRef || 'main');
  const headShort = shortSha(cmp.headSha);
  const baseShort = shortSha(cmp.baseSha);

  if (cmp.baselineMissing) {
    const lines = [];
    if (cmp.baselineError) {
      lines.push(
        `> ⚠️ Perbandingan ukuran halaman terhadap \`${safeRef}\` tidak tersedia (${escapeHtml(cmp.baselineError)}). Menampilkan ukuran build saat ini.`,
        ''
      );
    }

    lines.push(
      `<details${cmp.baselineError ? ' open' : ''}>`,
      `<summary>📦 <b>Ukuran halaman build saat ini</b> (${cmp.routes.length} halaman · total build ${formatBytes(cmp.site.total.transfer.head)})</summary>`,
      '',
      '| Halaman | Total (transfer) | Total (raw) | HTML | JS | CSS | Assets |',
      '| --- | ---: | ---: | ---: | ---: | ---: | ---: |'
    );

    for (const r of cmp.routes) {
      lines.push(
        `| \`${escapeHtml(r.route)}\` (${escapeHtml(r.label)}) | ${formatBytes(r.total.transfer.head)} | ${formatBytes(r.total.raw.head)} | ${formatBytes(r.html.transfer.head)} | ${formatBytes(r.js.transfer.head)} | ${formatBytes(r.css.transfer.head)} | ${formatBytes(r.assets.transfer.head)} |`
      );
    }

    lines.push(
      `| **Total build (\`build/\`)** | **${formatBytes(cmp.site.total.transfer.head)}** | **${formatBytes(cmp.site.total.raw.head)}** | **${formatBytes(cmp.site.html.transfer.head)}** | **${formatBytes(cmp.site.js.transfer.head)}** | **${formatBytes(cmp.site.css.transfer.head)}** | **${formatBytes(cmp.site.assets.transfer.head)}** |`,
      '',
      `<sub>Transfer = gzip level 9 untuk file teks (HTML/JS/CSS/SVG) + ukuran asli untuk file biner terkompresi (WebP/JPG/PNG/WOFF2).${headShort ? ` Commit ${escapeHtml(headShort)}.` : ''}</sub>`,
      '</details>',
      ''
    );

    return lines.join('\n');
  }

  const { summary } = cmp;
  const changedParts = [];
  if (summary.changedRoutes > 0) changedParts.push(`${summary.changedRoutes} berubah`);
  if (summary.addedRoutes > 0) changedParts.push(`${summary.addedRoutes} baru`);
  if (summary.removedRoutes > 0) changedParts.push(`${summary.removedRoutes} dihapus`);

  const summaryTitle = changedParts.length
    ? `📦 <b>Ukuran halaman vs <code>${safeRef}</code></b> (${changedParts.join(', ')} · total build ${formatSignedBytes(summary.siteTransferDelta)})`
    : summary.hasChanges
      ? `📦 <b>Ukuran halaman vs <code>${safeRef}</code></b> (halaman tidak berubah · total build ${formatSignedBytes(summary.siteTransferDelta)})`
      : `📦 <b>Ukuran halaman tidak berubah</b> dari <code>${safeRef}</code> (${cmp.routes.length} halaman · total build ${formatBytes(cmp.site.total.transfer.head)})`;

  const lines = [
    `<details${summary.hasChanges ? ' open' : ''}>`,
    `<summary>${summaryTitle}</summary>`,
    '',
    '| Halaman | Total (transfer) | Delta | HTML | JS | CSS | Assets |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |'
  ];

  for (const r of cmp.routes) {
    const tDelta = r.total.transfer.delta;
    const rawDelta = r.total.raw.delta;
    const pctStr = formatPct(r.total.transfer.pct);
    let totalCell;
    let deltaCell;

    if (r.status === 'added') {
      totalCell = formatBytes(r.total.transfer.head);
      deltaCell = '🆕 baru';
    } else if (r.status === 'removed') {
      totalCell = '-';
      deltaCell = `🗑️ dihapus (-${formatBytes(r.total.transfer.base)})`;
    } else if (r.status === 'unchanged') {
      totalCell = formatBytes(r.total.transfer.head);
      deltaCell = '0 B';
    } else if (tDelta > 0) {
      totalCell = formatBytes(r.total.transfer.head);
      deltaCell = `${tDelta >= WARN_INCREASE_BYTES ? '⚠️' : '🔺'} ${formatSignedBytes(tDelta)}${pctStr}`;
    } else if (tDelta < 0) {
      totalCell = formatBytes(r.total.transfer.head);
      deltaCell = `📉 ${formatSignedBytes(tDelta)}${pctStr}`;
    } else if (rawDelta !== 0) {
      totalCell = formatBytes(r.total.transfer.head);
      deltaCell = `0 B (raw ${formatSignedBytes(rawDelta)})`;
    } else {
      totalCell = formatBytes(r.total.transfer.head);
      deltaCell = '0 B';
    }

    const anyDetailSignificant =
      r.status === 'changed' && DETAIL_CATEGORIES.some((cat) => isBucketSignificant(r[cat]));
    const rTransferNoise = anyDetailSignificant ? TRANSFER_NOISE_BYTES : -1;
    const rRawNoise = anyDetailSignificant ? RAW_NOISE_BYTES : -1;

    lines.push(
      `| \`${escapeHtml(r.route)}\` (${escapeHtml(r.label)}) | ${totalCell} | ${deltaCell} | ${formatCategoryDiffCell(r.status, r.html, rTransferNoise, rRawNoise)} | ${formatCategoryDiffCell(r.status, r.js, rTransferNoise, rRawNoise)} | ${formatCategoryDiffCell(r.status, r.css, rTransferNoise, rRawNoise)} | ${formatCategoryDiffCell(r.status, r.assets, rTransferNoise, rRawNoise)} |`
    );
  }

  const siteTransferNoise = cmp.noiseFloor?.siteTransferBytes ?? Math.max(128, cmp.routes.length * 24);
  const siteRawNoise = cmp.noiseFloor?.siteRawBytes ?? Math.max(64, cmp.routes.length * 8 + 24);
  const siteStatus = summary.hasChanges ? 'changed' : 'unchanged';
  const anySiteDetailSignificant =
    siteStatus === 'changed' &&
    DETAIL_CATEGORIES.some((cat) =>
      isBucketSignificant(cmp.site[cat], siteTransferNoise, siteRawNoise)
    );
  const effSiteTransferNoise = anySiteDetailSignificant ? siteTransferNoise : -1;
  const effSiteRawNoise = anySiteDetailSignificant ? siteRawNoise : -1;
  const siteTDelta = cmp.site.total.transfer.delta;
  const siteRawDelta = cmp.site.total.raw.delta;
  const sitePct = formatPct(cmp.site.total.transfer.pct);
  const siteDeltaCell = !summary.hasChanges
    ? '0 B'
    : siteTDelta > 0
      ? `${siteTDelta >= WARN_INCREASE_BYTES ? '⚠️' : '🔺'} ${formatSignedBytes(siteTDelta)}${sitePct}`
      : siteTDelta < 0
        ? `📉 ${formatSignedBytes(siteTDelta)}${sitePct}`
        : siteRawDelta !== 0
          ? `0 B (raw ${formatSignedBytes(siteRawDelta)})`
          : '0 B';

  lines.push(
    `| **Total build (\`build/\`)** | **${formatBytes(cmp.site.total.transfer.head)}** | **${siteDeltaCell}** | **${formatCategoryDiffCell(siteStatus, cmp.site.html, effSiteTransferNoise, effSiteRawNoise)}** | **${formatCategoryDiffCell(siteStatus, cmp.site.js, effSiteTransferNoise, effSiteRawNoise)}** | **${formatCategoryDiffCell(siteStatus, cmp.site.css, effSiteTransferNoise, effSiteRawNoise)}** | **${formatCategoryDiffCell(siteStatus, cmp.site.assets, effSiteTransferNoise, effSiteRawNoise)}** |`,
    '',
    `<sub>Transfer = gzip level 9 untuk file teks (HTML/JS/CSS/SVG) + ukuran asli untuk file biner terkompresi (WebP/JPG/PNG/WOFF2) (noise <= ${TRANSFER_NOISE_BYTES} B transfer & <= ${RAW_NOISE_BYTES} B raw diabaikan). Raw total build: ${formatBytes(cmp.site.total.raw.head)} (${formatSignedBytes(cmp.site.total.raw.delta)}). Base: <code>${safeRef}</code>${baseShort ? ` (${escapeHtml(baseShort)})` : ''}.</sub>`,
    '</details>',
    ''
  );

  return lines.join('\n');
}

/**
 * Load baseline report from local path or HTTP(S) URL.
 * @param {string | null} source
 */
async function loadBaselineReport(source) {
  if (!source) {
    return { baseReport: null, baselineMissing: true, baselineError: null };
  }

  if (/^https?:\/\//i.test(source)) {
    try {
      const res = await fetch(source, { signal: AbortSignal.timeout(15_000) });
      if (res.status === 404) {
        return { baseReport: null, baselineMissing: true, baselineError: null };
      }
      if (!res.ok) {
        return { baseReport: null, baselineMissing: true, baselineError: `HTTP ${res.status}` };
      }
      const data = await res.json();
      if (!isValidReport(data)) {
        return { baseReport: null, baselineMissing: true, baselineError: 'invalid baseline schema' };
      }
      return { baseReport: data, baselineMissing: false, baselineError: null };
    } catch (err) {
      return {
        baseReport: null,
        baselineMissing: true,
        baselineError: err instanceof Error ? err.message : String(err)
      };
    }
  }

  try {
    const raw = readFileSync(source, 'utf8');
    const data = JSON.parse(raw);
    if (!isValidReport(data)) {
      return { baseReport: null, baselineMissing: true, baselineError: 'invalid baseline schema' };
    }
    return { baseReport: data, baselineMissing: false, baselineError: null };
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      return { baseReport: null, baselineMissing: true, baselineError: null };
    }
    return {
      baseReport: null,
      baselineMissing: true,
      baselineError: err instanceof Error ? err.message : String(err)
    };
  }
}

/** @param {string[]} argv */
function parseCliArgs(argv) {
  /** @type {string[]} */
  const positional = [];
  /** @type {string | null} */
  let markdownPath = null;
  let baseRef = 'main';
  /** @type {string | null} */
  let baseSha = null;
  /** @type {string | null} */
  let headSha = null;
  /** @type {string | null} */
  let baselineError = null;

  /**
   * @param {string} flag
   * @param {number} index
   */
  const requireVal = (flag, index) => {
    const next = argv[index + 1];
    if (next === undefined || next === '') {
      throw new Error(`Missing value for ${flag} option.`);
    }
    return next;
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--markdown') {
      markdownPath = requireVal(arg, i);
      if (markdownPath.startsWith('--')) throw new Error(`Missing value for ${arg} option.`);
      i++;
    } else if (arg === '--base-ref') {
      baseRef = requireVal(arg, i);
      if (baseRef.startsWith('--')) throw new Error(`Missing value for ${arg} option.`);
      i++;
    } else if (arg === '--base-sha') {
      baseSha = requireVal(arg, i);
      if (baseSha.startsWith('--')) throw new Error(`Missing value for ${arg} option.`);
      i++;
    } else if (arg === '--head-sha') {
      headSha = requireVal(arg, i);
      if (headSha.startsWith('--')) throw new Error(`Missing value for ${arg} option.`);
      i++;
    } else if (arg === '--baseline-error') {
      baselineError = requireVal(arg, i);
      i++;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }

  if (positional.length < 1 || positional.length > 3) {
    throw new Error(
      'Usage: node scripts/compare-page-sizes.js <headJsonPath> [baseJsonPathOrUrl] [outputJsonPath] [--markdown <mdPath>] [--base-ref <ref>] [--base-sha <sha>] [--head-sha <sha>] [--baseline-error <msg>]'
    );
  }

  return {
    headJsonPath: positional[0],
    baseSource: positional[1] ?? '',
    outputJsonPath: positional[2] ?? null,
    markdownPath,
    baseRef,
    baseSha,
    headSha,
    baselineError
  };
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  try {
    const args = parseCliArgs(process.argv.slice(2));
    const headRaw = readFileSync(args.headJsonPath, 'utf8');
    const headReport = JSON.parse(headRaw);

    const loaded = await loadBaselineReport(args.baseSource || null);
    const comparison = comparePageSizes(headReport, loaded.baseReport, {
      baseRef: args.baseRef,
      baseSha: args.baseSha,
      headSha: args.headSha,
      baselineMissing: loaded.baselineMissing,
      baselineError: args.baselineError ?? loaded.baselineError
    });

    if (args.outputJsonPath) {
      mkdirSync(dirname(resolve(args.outputJsonPath)), { recursive: true });
      writeFileSync(args.outputJsonPath, `${JSON.stringify(comparison, null, 2)}\n`);
    }

    if (args.markdownPath) {
      mkdirSync(dirname(resolve(args.markdownPath)), { recursive: true });
      writeFileSync(args.markdownPath, formatMarkdownReport(comparison));
    }

    if (comparison.baselineMissing) {
      const note = comparison.baselineError ? ` (${comparison.baselineError})` : '';
      console.log(
        `Measured ${comparison.routes.length} routes without baseline${note}: site total ${formatBytes(comparison.site.total.transfer.head)} transfer (${formatBytes(comparison.site.total.raw.head)} raw)`
      );
    } else {
      const { summary } = comparison;
      console.log(
        `Compared ${summary.totalRoutes} routes vs ${comparison.baseRef}: ${summary.changedRoutes} changed, ${summary.addedRoutes} added, ${summary.removedRoutes} removed; site total delta ${formatSignedBytes(summary.siteTransferDelta)} transfer (${formatSignedBytes(summary.siteRawDelta)} raw)`
      );
    }
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
