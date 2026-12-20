// Single source of truth for which routes get screenshotted, how they are
// labelled in the PR comment, and how git diffs map to affected pages.

/** @type {Record<string, { group: string, label: string, order: number }>} */
export const PAGE_META = {
  '/': { group: 'pages', label: 'Home', order: 1 },
  '/about': { group: 'pages', label: 'About', order: 2 },
  '/projects': { group: 'pages', label: 'Projects', order: 3 },
  '/events': { group: 'pages', label: 'Events & Talks', order: 4 },
  '/contact': { group: 'pages', label: 'Contact', order: 5 }
};

/** All public product routes in display order. */
export const ALL = Object.keys(PAGE_META);

const DOC_ONLY_FILES = new Set(['README.md', 'AGENTS.md', '.github/pull_request_template.md']);

/**
 * Determine which routes to test and screenshot from a list of changed file paths.
 *
 * Route-specific edits (even when paired with doc-only files such as README.md
 * or AGENTS.md) test only the directly affected routes so the changed-page
 * signal stays focused. Shared edits (layout, global styles, shared lib files,
 * config, workflows, tests) or doc-only PRs (with no route files touched) sweep
 * all routes so every page stays verified.
 *
 * @param {string[]} files
 * @returns {{ list: string[], changed: string[], reason: 'touched' | 'sweep' }}
 */
export function resolvePagesFromDiff(files) {
  /** @type {Set<string>} */
  const touched = new Set();
  let shared = false;

  for (const raw of files) {
    const f = raw.trim();
    if (!f) continue;

    if (DOC_ONLY_FILES.has(f)) {
      continue;
    }

    if (f === 'src/routes/+page.svelte') {
      touched.add('/');
    } else if (f.startsWith('src/routes/about/')) {
      touched.add('/about');
    } else if (f.startsWith('src/routes/projects/')) {
      touched.add('/projects');
    } else if (f.startsWith('src/routes/events/')) {
      touched.add('/events');
    } else if (f.startsWith('src/routes/contact/') || f === 'static/__forms.html') {
      touched.add('/contact');
    } else if (
      f === 'src/lib/data/events.ts' ||
      f === 'src/lib/components/EventsBoard.svelte' ||
      f.startsWith('static/images/events/')
    ) {
      touched.add('/');
      touched.add('/events');
    } else {
      shared = true;
    }
  }

  const changed = ALL.filter((route) => touched.has(route));

  if (!shared && changed.length > 0) {
    return { list: changed, changed, reason: 'touched' };
  }

  return { list: [...ALL], changed, reason: 'sweep' };
}
