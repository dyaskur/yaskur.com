// Measures prerendered per-page and site-wide build sizes (raw and transfer).
// Transfer size estimates gzip level 9 for compressible text assets and uses
// raw bytes for already-compressed binary formats (webp, jpg, png, woff2, etc.).
//
// Usage:
//   node scripts/measure-page-sizes.js [buildDir] [outputJsonPath] [--commit <sha>] [--json]

import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { PAGE_META } from '../tests/e2e/routes.js';

const ALREADY_COMPRESSED_EXTS = new Set([
  '.webp',
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.avif',
  '.ico',
  '.woff',
  '.woff2',
  '.br',
  '.gz',
  '.zip',
  '.mp4',
  '.webm',
  '.ogg',
  '.mp3',
  '.m4a',
  '.pdf'
]);

const SKIPPED_HTML_FILES = new Set(['404.html', '200.html', '__forms.html']);
const IGNORED_SITE_FILES = new Set(['_headers']);

const IGNORED_LINK_RELS = new Set([
  'icon',
  'shortcut',
  'apple-touch-icon',
  'manifest',
  'canonical',
  'preconnect',
  'dns-prefetch',
  'alternate',
  'author',
  'help',
  'license',
  'next',
  'prev',
  'search'
]);

const JS_SCRIPT_TYPES = new Set([
  '',
  'module',
  'text/javascript',
  'application/javascript',
  'text/ecmascript',
  'application/ecmascript'
]);

/** @type {Record<string, number>} */
const CATEGORY_PRIORITY = {
  html: 4,
  css: 3,
  js: 2,
  assets: 1
};

/** @param {string} p */
const toPosix = (p) => p.split(sep).join('/');

/** @param {string} filePath */
export function isCompressedExtension(filePath) {
  return ALREADY_COMPRESSED_EXTS.has(extname(filePath).toLowerCase());
}

/** @param {number} bytes */
export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  const abs = Math.abs(n);
  if (abs < 1024) return `${n} B`;
  if (abs < 1024 * 1024) return `${(n / 1024).toFixed(2)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

/** @param {string} str */
function decodeHtmlEntities(str) {
  return str
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

/** @param {string} route */
function fallbackLabel(route) {
  if (route === '/') return 'Home';
  return route
    .replace(/^\//, '')
    .split('/')
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ''))
    .join(' / ');
}

/**
 * Check whether absPath resides strictly inside rootReal.
 * @param {string} rootReal
 * @param {string} absPath
 */
function isInsideRoot(rootReal, absPath) {
  const rel = relative(rootReal, absPath);
  return Boolean(rel) && !rel.startsWith('..') && !isAbsolute(rel);
}

/**
 * Safely resolve a local asset URL referenced from fromRelPath inside buildRootReal.
 * @param {string} rawUrl
 * @param {string} fromRelPath
 * @param {string} buildRootReal
 * @returns {{ ignored: true } | { found: false, url: string } | { found: true, relPath: string, absPath: string }}
 */
function resolveLocalAsset(rawUrl, fromRelPath, buildRootReal) {
  let cleaned = String(rawUrl ?? '').trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  if (!cleaned || /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(cleaned)) {
    return { ignored: true };
  }

  const withoutQuery = cleaned.split(/[?#]/)[0];
  if (!withoutQuery) {
    return { ignored: true };
  }

  let decoded;
  try {
    decoded = decodeURIComponent(withoutQuery);
  } catch {
    return { found: false, url: withoutQuery };
  }

  const candidate = decoded.startsWith('/')
    ? resolve(buildRootReal, `.${decoded}`)
    : resolve(dirname(resolve(buildRootReal, fromRelPath)), decoded);

  if (!isInsideRoot(buildRootReal, candidate)) {
    return { ignored: true };
  }

  let stat;
  try {
    stat = statSync(candidate);
  } catch {
    return { found: false, url: withoutQuery };
  }

  if (!stat.isFile()) {
    return { found: false, url: withoutQuery };
  }

  let realAbs;
  try {
    realAbs = realpathSync(candidate);
  } catch {
    return { found: false, url: withoutQuery };
  }

  if (!isInsideRoot(buildRootReal, realAbs)) {
    return { ignored: true };
  }

  return {
    found: true,
    relPath: toPosix(relative(buildRootReal, candidate)),
    absPath: realAbs
  };
}

/**
 * Parse HTML element attributes into a lowercase-keyed record.
 * @param {string} attrText
 * @returns {Record<string, string>}
 */
function parseAttributes(attrText) {
  /** @type {Record<string, string>} */
  const attrs = {};
  const attrRe = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = attrRe.exec(attrText)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = decodeHtmlEntities(val);
  }
  return attrs;
}

/**
 * Parse candidate URLs from an HTML srcset attribute following the HTML parsing
 * algorithm so embedded commas inside URLs (including data: URIs) are preserved.
 * @param {string} srcset
 * @returns {string[]}
 */
function parseSrcset(srcset) {
  /** @type {string[]} */
  const urls = [];
  let i = 0;
  const len = srcset.length;

  while (i < len) {
    while (i < len && /[\s,]/.test(srcset[i])) i++;
    if (i >= len) break;

    const start = i;
    while (i < len && !/\s/.test(srcset[i])) i++;
    const token = srcset.slice(start, i);

    if (token.endsWith(',')) {
      const url = token.replace(/,+$/, '');
      if (url) urls.push(url);
      continue;
    }

    if (token) urls.push(token);

    // Skip optional descriptor until next comma at parenthesis depth 0.
    let parenDepth = 0;
    while (i < len) {
      const ch = srcset[i++];
      if (ch === '(') {
        parenDepth++;
      } else if (ch === ')' && parenDepth > 0) {
        parenDepth--;
      } else if (ch === ',' && parenDepth === 0) {
        break;
      }
    }
  }

  return urls;
}

/**
 * Extract @import and url(...) references from CSS text after stripping comments.
 * @param {string} cssText
 * @returns {{ imports: string[], urls: string[] }}
 */
function extractCssRefs(cssText) {
  const withoutComments = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  /** @type {string[]} */
  const imports = [];
  /** @type {string[]} */
  const urls = [];

  const importRe = /@import\s+(?:url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s'"]+))\s*\)|"([^"]*)"|'([^']*)')[^;]*;/gi;
  const withoutImports = withoutComments.replace(importRe, (_full, u1, u2, u3, s1, s2) => {
    const target = u1 ?? u2 ?? u3 ?? s1 ?? s2 ?? '';
    if (target.trim()) imports.push(target.trim());
    return '';
  });

  const urlRe = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s'"]+))\s*\)/gi;
  let match;
  while ((match = urlRe.exec(withoutImports)) !== null) {
    const target = match[1] ?? match[2] ?? match[3] ?? '';
    if (target.trim()) urls.push(target.trim());
  }

  return { imports, urls };
}

/**
 * Determine bucket category for a site-wide file by extension.
 * @param {string} relPath
 * @returns {'html' | 'js' | 'css' | 'assets'}
 */
function categorizeByExtension(relPath) {
  const ext = extname(relPath).toLowerCase();
  if (ext === '.html') return 'html';
  if (ext === '.js' || ext === '.mjs') return 'js';
  if (ext === '.css') return 'css';
  return 'assets';
}

/**
 * Discover all regular files inside buildRootReal safely.
 * @param {string} buildRootReal
 * @param {{ skipDirNames?: Set<string>, skipRootFiles?: Set<string>, skipDotfiles?: boolean }} opts
 * @returns {Array<{ relPath: string, absPath: string }>}
 */
function walkFiles(buildRootReal, opts = {}) {
  const skipDirNames = opts.skipDirNames ?? new Set();
  const skipRootFiles = opts.skipRootFiles ?? new Set();
  const skipDotfiles = opts.skipDotfiles ?? true;

  /** @type {Array<{ relPath: string, absPath: string }>} */
  const results = [];
  /** @type {Set<string>} */
  const visitedDirs = new Set([buildRootReal]);

  /** @param {string} dirAbs */
  const visit = (dirAbs) => {
    let entries;
    try {
      entries = readdirSync(dirAbs);
    } catch {
      return;
    }
    entries.sort();

    for (const entry of entries) {
      if (skipDotfiles && entry.startsWith('.')) continue;

      const fullPath = resolve(dirAbs, entry);
      let lstat;
      try {
        lstat = lstatSync(fullPath);
      } catch {
        continue;
      }

      let realPath;
      let stat;
      if (lstat.isSymbolicLink()) {
        try {
          realPath = realpathSync(fullPath);
          stat = statSync(realPath);
        } catch {
          continue;
        }
        if (!isInsideRoot(buildRootReal, realPath)) continue;
      } else {
        realPath = fullPath;
        stat = lstat;
      }

      const relPath = toPosix(relative(buildRootReal, fullPath));

      if (stat.isDirectory()) {
        if (skipDirNames.has(entry) && dirAbs === buildRootReal) continue;
        if (visitedDirs.has(realPath)) continue;
        visitedDirs.add(realPath);
        visit(fullPath);
      } else if (stat.isFile()) {
        if (dirAbs === buildRootReal && skipRootFiles.has(entry)) continue;
        results.push({ relPath, absPath: realPath });
      }
    }
  };

  visit(buildRootReal);
  return results;
}

/**
 * Discover prerendered HTML routes inside buildRootReal.
 * @param {string} buildRootReal
 * @returns {Array<{ route: string, htmlPath: string, htmlAbsPath: string, label: string, order: number }>}
 */
function discoverRoutes(buildRootReal) {
  const htmlFiles = walkFiles(buildRootReal, {
    skipDirNames: new Set(['_app']),
    skipRootFiles: SKIPPED_HTML_FILES,
    skipDotfiles: true
  }).filter((f) => extname(f.relPath).toLowerCase() === '.html');

  /** @type {Map<string, { route: string, htmlPath: string, htmlAbsPath: string, label: string, order: number }>} */
  const routeMap = new Map();

  for (const file of htmlFiles) {
    let route;
    if (file.relPath === 'index.html') {
      route = '/';
    } else if (file.relPath.endsWith('/index.html')) {
      route = `/${file.relPath.slice(0, -'/index.html'.length)}`;
    } else {
      route = `/${file.relPath.slice(0, -'.html'.length)}`;
    }

    if (routeMap.has(route)) continue;

    const meta = PAGE_META[route];
    routeMap.set(route, {
      route,
      htmlPath: file.relPath,
      htmlAbsPath: file.absPath,
      label: meta?.label ?? fallbackLabel(route),
      order: meta?.order ?? 99
    });
  }

  return [...routeMap.values()].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.route.localeCompare(b.route);
  });
}

function emptyBucket() {
  return { raw: 0, transfer: 0, files: 0 };
}

/**
 * Measure per-page and site-wide build sizes for a SvelteKit static build directory.
 * @param {string} buildDir
 * @param {{ commit?: string | null }} [options]
 */
export function measurePageSizes(buildDir = 'build', options = {}) {
  const absBuildDir = resolve(buildDir);
  if (!existsSync(absBuildDir) || !statSync(absBuildDir).isDirectory()) {
    throw new Error(`Build directory "${buildDir}" not found. Run "npm run build" first.`);
  }

  const buildRootReal = realpathSync(absBuildDir);
  /** @type {Map<string, { raw: number, transfer: number }>} */
  const sizeCache = new Map();

  /** @param {string} absPath */
  const measureFile = (absPath) => {
    const cached = sizeCache.get(absPath);
    if (cached) return cached;

    const buf = readFileSync(absPath);
    const raw = buf.length;
    const transfer =
      raw === 0 || isCompressedExtension(absPath)
        ? raw
        : Math.min(raw, gzipSync(buf, { level: 9 }).length);

    const measured = { raw, transfer };
    sizeCache.set(absPath, measured);
    return measured;
  };

  const discovered = discoverRoutes(buildRootReal);
  /** @type {Record<string, any>} */
  const routes = {};

  for (const info of discovered) {
    /** @type {Map<string, { category: 'html' | 'js' | 'css' | 'assets', absPath: string }>} */
    const assetsMap = new Map();
    /** @type {Set<string>} */
    const missingSet = new Set();
    /** @type {Array<{ relPath: string, absPath: string }>} */
    const cssQueue = [];
    /** @type {Set<string>} */
    const visitedCss = new Set();

    /**
     * @param {string} rawUrl
     * @param {string} fromRelPath
     * @param {'html' | 'js' | 'css' | 'assets'} category
     */
    const recordRef = (rawUrl, fromRelPath, category) => {
      const resolved = resolveLocalAsset(rawUrl, fromRelPath, buildRootReal);
      if ('ignored' in resolved) return;
      if (!resolved.found) {
        missingSet.add(resolved.url);
        return;
      }

      const existing = assetsMap.get(resolved.relPath);
      if (!existing || CATEGORY_PRIORITY[category] > CATEGORY_PRIORITY[existing.category]) {
        assetsMap.set(resolved.relPath, { category, absPath: resolved.absPath });
      }

      if (category === 'css' && !visitedCss.has(resolved.relPath)) {
        visitedCss.add(resolved.relPath);
        cssQueue.push({ relPath: resolved.relPath, absPath: resolved.absPath });
      }
    };

    assetsMap.set(info.htmlPath, { category: 'html', absPath: info.htmlAbsPath });

    const rawHtml = readFileSync(info.htmlAbsPath, 'utf8');
    const htmlNoComments = rawHtml.replace(/<!--[\s\S]*?-->/g, '');

    // Extract <script> tags first so markup-like strings inside JS cannot confuse HTML regexes.
    const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    const htmlNoScripts = htmlNoComments.replace(scriptRe, (_full, attrText, body) => {
      const attrs = parseAttributes(attrText);
      const type = (attrs.type ?? '').trim().toLowerCase();
      if (!JS_SCRIPT_TYPES.has(type)) {
        return '';
      }

      if (attrs.src) {
        recordRef(attrs.src, info.htmlPath, 'js');
      } else if (body) {
        const importRe = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;
        let importMatch;
        while ((importMatch = importRe.exec(body)) !== null) {
          const target = importMatch[1];
          const cleanExt = extname(target.split(/[?#]/)[0]).toLowerCase();
          if (cleanExt === '.js' || cleanExt === '.mjs') {
            recordRef(target, info.htmlPath, 'js');
          }
        }
      }
      return '';
    });

    // Extract inline <style> blocks next and strip them before scanning HTML tags.
    const styleTagRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
    const htmlClean = htmlNoScripts.replace(styleTagRe, (_full, cssBody) => {
      const { imports, urls } = extractCssRefs(cssBody);
      for (const imp of imports) recordRef(imp, info.htmlPath, 'css');
      for (const u of urls) recordRef(u, info.htmlPath, 'assets');
      return '';
    });

    // Scan <link> tags.
    const linkRe = /<link\b([^>]*)>/gi;
    let match;
    while ((match = linkRe.exec(htmlClean)) !== null) {
      const attrs = parseAttributes(match[1]);
      if (!attrs.href || !attrs.rel) continue;

      const relTokens = attrs.rel
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      if (relTokens.some((tok) => IGNORED_LINK_RELS.has(tok))) {
        continue;
      }

      if (relTokens.includes('stylesheet')) {
        recordRef(attrs.href, info.htmlPath, 'css');
      } else if (relTokens.includes('modulepreload')) {
        recordRef(attrs.href, info.htmlPath, 'js');
      } else if (relTokens.includes('preload')) {
        const asVal = (attrs.as ?? '').trim().toLowerCase();
        if (asVal === 'script') {
          recordRef(attrs.href, info.htmlPath, 'js');
        } else if (asVal === 'style') {
          recordRef(attrs.href, info.htmlPath, 'css');
        } else if (asVal) {
          recordRef(attrs.href, info.htmlPath, 'assets');
        } else {
          const ext = extname(attrs.href.split(/[?#]/)[0]).toLowerCase();
          if (ext === '.js' || ext === '.mjs') {
            recordRef(attrs.href, info.htmlPath, 'js');
          } else if (ext === '.css') {
            recordRef(attrs.href, info.htmlPath, 'css');
          } else {
            recordRef(attrs.href, info.htmlPath, 'assets');
          }
        }
      }
    }

    // Scan <img> and <source> tags.
    const imgSourceRe = /<(?:img|source)\b([^>]*)>/gi;
    while ((match = imgSourceRe.exec(htmlClean)) !== null) {
      const attrs = parseAttributes(match[1]);
      if (attrs.src) recordRef(attrs.src, info.htmlPath, 'assets');
      if (attrs.srcset) {
        for (const candidate of parseSrcset(attrs.srcset)) {
          recordRef(candidate, info.htmlPath, 'assets');
        }
      }
    }

    // Scan <video> and <audio> tags.
    const mediaRe = /<(?:video|audio)\b([^>]*)>/gi;
    while ((match = mediaRe.exec(htmlClean)) !== null) {
      const attrs = parseAttributes(match[1]);
      if (attrs.src) recordRef(attrs.src, info.htmlPath, 'assets');
      if (attrs.poster) recordRef(attrs.poster, info.htmlPath, 'assets');
    }

    // Scan inline style attributes (e.g. background-image: url('/images/bg-hero.webp')).
    const inlineStyleRe = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
    while ((match = inlineStyleRe.exec(htmlClean)) !== null) {
      const cssInline = decodeHtmlEntities(match[1] ?? match[2] ?? '');
      const { imports, urls } = extractCssRefs(cssInline);
      for (const imp of imports) recordRef(imp, info.htmlPath, 'css');
      for (const u of urls) recordRef(u, info.htmlPath, 'assets');
    }

    // Recursively inspect collected local CSS files for @import and url(...).
    while (cssQueue.length > 0) {
      const cssItem = cssQueue.shift();
      if (!cssItem) break;
      const cssContent = readFileSync(cssItem.absPath, 'utf8');
      const { imports, urls } = extractCssRefs(cssContent);
      for (const imp of imports) recordRef(imp, cssItem.relPath, 'css');
      for (const u of urls) recordRef(u, cssItem.relPath, 'assets');
    }

    const buckets = {
      html: emptyBucket(),
      js: emptyBucket(),
      css: emptyBucket(),
      assets: emptyBucket(),
      total: emptyBucket()
    };
    /** @type {Array<{ path: string, category: string, raw: number, transfer: number }>} */
    const files = [];

    for (const [relPath, entry] of [...assetsMap.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      const sz = measureFile(entry.absPath);
      const bucket = buckets[entry.category];
      bucket.raw += sz.raw;
      bucket.transfer += sz.transfer;
      bucket.files += 1;

      buckets.total.raw += sz.raw;
      buckets.total.transfer += sz.transfer;
      buckets.total.files += 1;

      files.push({
        path: relPath,
        category: entry.category,
        raw: sz.raw,
        transfer: sz.transfer
      });
    }

    routes[info.route] = {
      label: info.label,
      order: info.order,
      htmlPath: info.htmlPath,
      html: buckets.html,
      js: buckets.js,
      css: buckets.css,
      assets: buckets.assets,
      total: buckets.total,
      files,
      missing: [...missingSet].sort()
    };
  }

  // Site-wide totals across every emitted file in build/ (excluding _headers and dotfiles).
  const site = {
    html: emptyBucket(),
    js: emptyBucket(),
    css: emptyBucket(),
    assets: emptyBucket(),
    total: emptyBucket()
  };

  for (const file of walkFiles(buildRootReal, {
    skipRootFiles: IGNORED_SITE_FILES,
    skipDotfiles: true
  })) {
    const category = categorizeByExtension(file.relPath);
    const sz = measureFile(file.absPath);

    site[category].raw += sz.raw;
    site[category].transfer += sz.transfer;
    site[category].files += 1;

    site.total.raw += sz.raw;
    site.total.transfer += sz.transfer;
    site.total.files += 1;
  }

  return {
    schemaVersion: 1,
    measuredAt: new Date().toISOString(),
    commit: options.commit ?? null,
    routes,
    site
  };
}

/** @param {ReturnType<typeof measurePageSizes>} report */
function printSummaryTable(report) {
  const headers = ['Route', 'Transfer', 'Raw', 'HTML', 'JS', 'CSS', 'Assets'];
  const rows = Object.entries(report.routes).map(([route, r]) => [
    `${route} (${r.label})`,
    formatBytes(r.total.transfer),
    formatBytes(r.total.raw),
    formatBytes(r.html.transfer),
    formatBytes(r.js.transfer),
    formatBytes(r.css.transfer),
    formatBytes(r.assets.transfer)
  ]);

  rows.push([
    'TOTAL build/',
    formatBytes(report.site.total.transfer),
    formatBytes(report.site.total.raw),
    formatBytes(report.site.html.transfer),
    formatBytes(report.site.js.transfer),
    formatBytes(report.site.css.transfer),
    formatBytes(report.site.assets.transfer)
  ]);

  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((row) => row[i].length)));
  const fmtRow = (/** @type {string[]} */ row) =>
    row.map((cell, i) => (i === 0 ? cell.padEnd(widths[i]) : cell.padStart(widths[i]))).join('  ');

  console.log(fmtRow(headers));
  console.log(widths.map((w) => '-'.repeat(w)).join('  '));
  for (const row of rows.slice(0, -1)) {
    console.log(fmtRow(row));
  }
  console.log(widths.map((w) => '-'.repeat(w)).join('  '));
  console.log(fmtRow(rows[rows.length - 1]));

  const missingRoutes = Object.entries(report.routes).filter(([, r]) => r.missing.length > 0);
  if (missingRoutes.length > 0) {
    console.warn('\nMissing local asset references:');
    for (const [route, r] of missingRoutes) {
      console.warn(`  ${route}: ${r.missing.join(', ')}`);
    }
  }
}

/** @param {string[]} argv */
function parseCliArgs(argv) {
  /** @type {string[]} */
  const positional = [];
  /** @type {string | null} */
  let commit = null;
  let asJson = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--commit') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('Missing value for --commit option.');
      }
      commit = next;
      i++;
    } else if (arg === '--json') {
      asJson = true;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }

  if (positional.length > 2) {
    throw new Error('Usage: node scripts/measure-page-sizes.js [buildDir] [outputJsonPath] [--commit <sha>] [--json]');
  }

  return {
    buildDir: positional[0] ?? 'build',
    outputJsonPath: positional[1] ?? null,
    commit,
    asJson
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
    const report = measurePageSizes(args.buildDir, { commit: args.commit });

    if (args.outputJsonPath) {
      mkdirSync(dirname(resolve(args.outputJsonPath)), { recursive: true });
      writeFileSync(args.outputJsonPath, `${JSON.stringify(report, null, 2)}\n`);
    }

    if (args.asJson && !args.outputJsonPath) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else {
      printSummaryTable(report);
      if (args.outputJsonPath) {
        console.log(`\nWrote page size report to ${args.outputJsonPath}`);
      }
    }
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
