<script lang="ts">
  import { tick } from 'svelte';
  import { SITE, PROJECTS, type ProjectItem } from '$lib/data/profile';
  import Seo from '$lib/components/Seo.svelte';

  type CategoryFilter = 'all' | ProjectItem['category'];

  let activeCategory = $state<CategoryFilter>('all');
  let selectedProject = $state<ProjectItem | null>(null);
  let detailDialog = $state<HTMLDialogElement | null>(null);
  let lastTrigger: HTMLElement | null = null;

  let privateProject = $state<ProjectItem | null>(null);
  let privateDialog = $state<HTMLDialogElement | null>(null);
  let lastPrivateTrigger: HTMLElement | null = null;

  const tabs: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'workspace', label: 'Google Workspace' },
    { id: 'ai-oss', label: 'AI & Open Source' },
    { id: 'systems', label: 'Custom Systems' },
    { id: 'mobile', label: 'Mobile' }
  ];

  const counts = $derived<Record<CategoryFilter, number>>({
    all: PROJECTS.length,
    workspace: PROJECTS.filter((p) => p.category === 'workspace').length,
    'ai-oss': PROJECTS.filter((p) => p.category === 'ai-oss').length,
    systems: PROJECTS.filter((p) => p.category === 'systems').length,
    mobile: PROJECTS.filter((p) => p.category === 'mobile').length
  });

  const filtered = $derived(
    activeCategory === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === activeCategory)
  );

  async function openDetail(project: ProjectItem, trigger?: EventTarget | null) {
    lastTrigger = trigger instanceof HTMLElement ? trigger : (document.activeElement as HTMLElement | null);
    selectedProject = project;
    await tick();
    if (detailDialog && !detailDialog.open) {
      detailDialog.showModal();
    }
  }

  function closeDetail() {
    if (detailDialog?.open) {
      detailDialog.close();
    }
  }

  function handleDialogClose() {
    selectedProject = null;
    lastTrigger?.focus();
    lastTrigger = null;
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === detailDialog) {
      closeDetail();
    }
  }

  async function openPrivateInfo(project: ProjectItem, trigger?: EventTarget | null) {
    lastPrivateTrigger =
      trigger instanceof HTMLElement ? trigger : (document.activeElement as HTMLElement | null);
    privateProject = project;
    await tick();
    if (privateDialog && !privateDialog.open) {
      privateDialog.showModal();
    }
  }

  function closePrivateInfo() {
    if (privateDialog?.open) {
      privateDialog.close();
    }
  }

  function handlePrivateDialogClose() {
    privateProject = null;
    lastPrivateTrigger?.focus();
    lastPrivateTrigger = null;
  }

  function handlePrivateBackdropClick(e: MouseEvent) {
    if (e.target === privateDialog) {
      closePrivateInfo();
    }
  }

  function contactUrlFor(project: ProjectItem) {
    return `/contact?subject=${encodeURIComponent(`Inquiry: ${project.title}`)}`;
  }

  function isLiveStatus(status: ProjectItem['status']) {
    return status !== 'Private Client' && status !== 'Private App';
  }
</script>

<Seo
  title="Projects - {SITE.shortName}"
  description="Shipped software products and custom systems by {SITE.name}: Absolute Poll, Abang Translator, Email Marketing System, Family Finance Tracking, AICSbench, Robaca, and Absolute Spin."
  path="/projects"
/>

{#snippet projectIcon(icon: ProjectItem['icon'])}
  {#if icon === 'benchmark'}
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 3v18h18" />
      <rect x="7" y="12" width="3" height="6" rx="0.5" />
      <rect x="12" y="8" width="3" height="10" rx="0.5" />
      <rect x="17" y="5" width="3" height="13" rx="0.5" />
    </svg>
  {:else if icon === 'mail'}
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  {:else if icon === 'wallet'}
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  {:else if icon === 'book'}
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  {:else if icon === 'wheel'}
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 3v6.5M12 14.5V21M3 12h6.5M14.5 12H21" />
      <path d="m5.64 5.64 4.6 4.6M13.76 13.76l4.6 4.6M18.36 5.64l-4.6 4.6M10.24 13.76l-4.6 4.6" />
    </svg>
  {:else if icon === 'poll'}
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <rect x="3" y="10" width="12" height="4" rx="1" />
      <rect x="3" y="16" width="15" height="4" rx="1" />
    </svg>
  {:else}
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m5 8 6 6" />
      <path d="m4 14 6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="m22 22-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  {/if}
{/snippet}

{#snippet linkIcon(kind?: 'primary' | 'github' | 'store' | 'secondary')}
  {#if kind === 'github'}
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  {:else if kind === 'store'}
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  {:else}
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" x2="21" y1="14" y2="3" />
    </svg>
  {/if}
{/snippet}

<section class="page-section">
  <div class="container">
    <div class="page-header">
      <span class="section-eyebrow">Selected Work</span>
      <h1 class="page-title">Real products I've built and shipped.</h1>
      <p class="page-lead">
        No mockups or dummy case studies. Every project here is a real product or system running in production for teams, clients, or my own family.
      </p>
    </div>

    <div class="filter-tabs" role="group" aria-label="Project categories">
      {#each tabs as tab}
        <button
          type="button"
          class={['filter-tab', { active: activeCategory === tab.id }]}
          aria-pressed={activeCategory === tab.id}
          onclick={() => (activeCategory = tab.id)}
        >
          {tab.label}
          <span class="tab-count">{counts[tab.id]}</span>
        </button>
      {/each}
    </div>

    <div class="projects-grid">
      {#each filtered as project (project.id)}
        <article class={['project-card', { featured: project.featured }]}>
          <div class="project-top">
            <div class="project-identity">
              <div class="project-icon-tile">
                {@render projectIcon(project.icon)}
              </div>
              <div class="project-meta">
                <span class="project-cat">{project.categoryLabel}</span>
                <span class="project-platform">{project.platform}</span>
              </div>
            </div>
            <div class="project-top-badges">
              {#if project.highlightBadge}
                <span class="badge badge-highlight">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                  </svg>
                  {project.highlightBadge}
                </span>
              {/if}
              <span class={['badge', isLiveStatus(project.status) ? 'badge-upcoming' : 'badge-past']}>
                {#if isLiveStatus(project.status)}
                  <span class="dot-live" aria-hidden="true"></span>
                {/if}
                {project.status}
              </span>
            </div>
          </div>

          <div class="project-heading">
            <h2>
              {#if project.links[0]}
                <a href={project.links[0].url} target="_blank" rel="noopener noreferrer">{project.title}</a>
              {:else if project.isPrivate}
                <button type="button" class="title-btn" onclick={(e) => openPrivateInfo(project, e.currentTarget)}>
                  {project.title}
                </button>
              {:else}
                {project.title}
              {/if}
            </h2>
            <p class="project-tagline">{project.tagline}</p>
          </div>

          <p class="project-desc">{project.description}</p>

          <div class="impact-box">
            <span class="impact-title">{project.impact}</span>
            {#if project.impactDetail}
              <span class="impact-detail">{project.impactDetail}</span>
            {/if}
          </div>

          <ul class="project-highlights" aria-label="Key highlights">
            {#each project.highlights.slice(0, 3) as item}
              <li>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{item}</span>
              </li>
            {/each}
          </ul>

          <div class="project-tags">
            {#each project.tags as tag}
              <span class="tag-pill">{tag}</span>
            {/each}
          </div>

          <div class="project-footer">
            <div class="project-links">
              {#if project.links.length > 0}
                {#each project.links as link}
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class={['btn btn-sm', link.kind === 'primary' || link.kind === 'store' ? 'btn-primary' : 'btn-outline']}
                  >
                    {@render linkIcon(link.kind)}
                    <span>{link.label}</span>
                  </a>
                {/each}
              {:else if project.isPrivate}
                <button
                  type="button"
                  class="btn btn-outline btn-sm private-link-btn"
                  onclick={(e) => openPrivateInfo(project, e.currentTarget)}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>Private App</span>
                </button>
              {:else}
                <span class="footer-note">Google Workspace Marketplace</span>
              {/if}
            </div>

            <button
              type="button"
              class="details-btn"
              onclick={(e) => openDetail(project, e.currentTarget)}
              aria-label="View details for {project.title}"
            >
              Details
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </article>
      {/each}
    </div>

    <aside class="projects-cta" aria-label="Work together">
      <div class="cta-copy">
        <span class="section-eyebrow">Custom Engineering</span>
        <h2>Have a product idea or an expensive SaaS workflow you want to optimize?</h2>
        <p>From cost-saving internal platforms to Google Workspace add-ons and production web apps, let's build something pragmatic that delivers real results.</p>
      </div>
      <a href="/contact" class="btn btn-primary btn-lg">Get in Touch</a>
    </aside>
  </div>
</section>

<!-- Native Project Detail Dialog -->
<dialog
  bind:this={detailDialog}
  class="project-modal-native"
  aria-label={selectedProject ? `${selectedProject.title} details` : 'Project details'}
  onclose={handleDialogClose}
  onclick={handleBackdropClick}
>
  {#if selectedProject}
    <div class="modal-dialog project-modal-card">
      <button type="button" class="modal-close" onclick={closeDetail} aria-label="Close project details">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div class="modal-head">
        <div class="project-icon-tile modal-icon-tile">
          {@render projectIcon(selectedProject.icon)}
        </div>
        <div class="modal-badges">
          {#if selectedProject.highlightBadge}
            <span class="badge badge-highlight">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
              </svg>
              {selectedProject.highlightBadge}
            </span>
          {/if}
          <span class="badge badge-category">{selectedProject.categoryLabel}</span>
          <span class="badge badge-role">{selectedProject.platform}</span>
          <span class={['badge', isLiveStatus(selectedProject.status) ? 'badge-upcoming' : 'badge-past']}>
            {#if isLiveStatus(selectedProject.status)}
              <span class="dot-live" aria-hidden="true"></span>
            {/if}
            {selectedProject.status}
          </span>
        </div>
      </div>

      <h2 class="modal-title">{selectedProject.title}</h2>
      <p class="modal-tagline">{selectedProject.tagline}</p>

      <div class="impact-box modal-impact">
        <span class="impact-title">{selectedProject.impact}</span>
        {#if selectedProject.impactDetail}
          <span class="impact-detail">{selectedProject.impactDetail}</span>
        {/if}
      </div>

      <div class="modal-section">
        <h3>Story &amp; Background</h3>
        <p>{selectedProject.story}</p>
      </div>

      <div class="modal-section">
        <h3>Key Highlights</h3>
        <ul class="project-highlights modal-highlights">
          {#each selectedProject.highlights as item}
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{item}</span>
            </li>
          {/each}
        </ul>
      </div>

      <div class="project-tags modal-tags">
        {#each selectedProject.tags as tag}
          <span class="tag-pill">{tag}</span>
        {/each}
      </div>

      {#if selectedProject.isPrivate}
        <p class="private-inline-note">
          This is a private application and is not publicly accessible. If you would like to try a demo or ask questions about this project, please get in touch via the contact page.
        </p>
      {/if}

      <div class="modal-actions">
        {#each selectedProject.links as link}
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            class={['btn btn-sm', link.kind === 'primary' || link.kind === 'store' ? 'btn-primary' : 'btn-outline']}
          >
            {@render linkIcon(link.kind)}
            <span>{link.label}</span>
          </a>
        {/each}
        {#if selectedProject.isPrivate}
          <a href={contactUrlFor(selectedProject)} class="btn btn-primary btn-sm" onclick={closeDetail}>
            Contact to Try or Ask
          </a>
        {/if}
        <button type="button" class="btn btn-outline btn-sm" onclick={closeDetail}>Close</button>
      </div>
    </div>
  {/if}
</dialog>

<!-- Private Application Info Dialog -->
<dialog
  bind:this={privateDialog}
  class="project-modal-native"
  aria-label={privateProject ? `${privateProject.title} private application info` : 'Private application info'}
  onclose={handlePrivateDialogClose}
  onclick={handlePrivateBackdropClick}
>
  {#if privateProject}
    <div class="modal-dialog project-modal-card private-modal-card">
      <button type="button" class="modal-close" onclick={closePrivateInfo} aria-label="Close private app info">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div class="modal-head">
        <div class="project-icon-tile modal-icon-tile">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <div class="modal-badges">
          <span class="badge badge-past">Private Application</span>
          <span class="badge badge-role">{privateProject.platform}</span>
        </div>
      </div>

      <h2 class="modal-title">{privateProject.title}</h2>
      <p class="private-modal-copy">
        <strong>{privateProject.title}</strong> is a private application and is not publicly accessible. If you would like to try a demo, learn how it works, or ask questions about this project, feel free to reach out via the contact page.
      </p>

      <div class="modal-actions">
        <a href={contactUrlFor(privateProject)} class="btn btn-primary btn-sm" onclick={closePrivateInfo}>
          Contact Me
        </a>
        <button
          type="button"
          class="btn btn-outline btn-sm"
          onclick={() => {
            const p = privateProject;
            closePrivateInfo();
            if (p) openDetail(p);
          }}
        >
          View Project Details
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick={closePrivateInfo}>Close</button>
      </div>
    </div>
  {/if}
</dialog>

<style>
  /* Filter Tabs */
  .filter-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 32px;
  }

  .filter-tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 18px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition);
  }

  .filter-tab:hover {
    border-color: var(--accent);
    color: var(--accent);
  }

  .filter-tab:focus-visible,
  .details-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .filter-tab.active {
    background: var(--accent);
    border-color: var(--accent);
    color: #111214;
    font-weight: 600;
  }

  .tab-count {
    font-family: var(--font-mono);
    font-size: 11px;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
    background: var(--bg-alt);
    color: var(--text-subtle);
  }

  .filter-tab.active .tab-count {
    background: rgba(17, 18, 20, 0.16);
    color: #111214;
  }

  /* Grid & Cards */
  .projects-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  .project-card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 28px;
    border-radius: var(--radius-lg);
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: var(--shadow-sm);
    overflow: hidden;
    transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition);
  }

  .project-card.featured::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--accent), rgba(196, 155, 102, 0.18));
  }

  .project-card:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-md);
    border-color: var(--accent-border);
  }

  .project-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .project-top-badges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
  }

  .badge-highlight {
    background: var(--accent);
    color: #111214;
    font-weight: 700;
    box-shadow: 0 4px 14px rgba(196, 155, 102, 0.32);
  }

  .project-identity {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
  }

  .project-icon-tile {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    color: var(--accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .project-meta {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .project-cat {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--accent);
  }

  .project-platform {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--text-subtle);
  }

  .project-heading h2 {
    font-size: 21px;
    font-weight: 700;
    margin-bottom: 5px;
  }

  .project-heading h2 a,
  .title-btn {
    transition: color var(--transition);
  }

  .title-btn {
    background: transparent;
    border: none;
    padding: 0;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
  }

  .project-heading h2 a:hover,
  .title-btn:hover {
    color: var(--accent);
  }

  .title-btn:focus-visible,
  .private-link-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .project-tagline {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-muted);
  }

  .project-desc {
    font-size: 14.5px;
    color: var(--text-muted);
    line-height: 1.65;
  }

  /* Impact Callout */
  .impact-box {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 13px 16px;
    border-radius: var(--radius-sm);
    background: var(--accent-soft);
    border-left: 3px solid var(--accent);
  }

  .impact-title {
    font-family: var(--font-display);
    font-size: 14.5px;
    font-weight: 700;
    color: var(--text);
  }

  .impact-detail {
    font-size: 12.5px;
    color: var(--text-muted);
  }

  /* Highlights */
  .project-highlights {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .project-highlights li {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    font-size: 13.5px;
    color: var(--text-muted);
    line-height: 1.5;
  }

  .project-highlights svg {
    flex-shrink: 0;
    color: var(--accent);
    margin-top: 3px;
  }

  /* Tags */
  .project-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .tag-pill {
    font-family: var(--font-mono);
    font-size: 11px;
    padding: 4px 10px;
    border-radius: var(--radius-pill);
    background: var(--bg-alt);
    border: 1px solid var(--border);
    color: var(--text-muted);
  }

  /* Footer */
  .project-footer {
    margin-top: auto;
    padding-top: 16px;
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .project-links {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .footer-note {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--text-subtle);
  }

  .details-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 4px;
    background: transparent;
    border: none;
    color: var(--text);
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    transition: color var(--transition), gap var(--transition);
  }

  .details-btn:hover {
    color: var(--accent);
    gap: 9px;
  }

  /* Bottom CTA */
  .projects-cta {
    margin-top: 48px;
    padding: 36px;
    border-radius: var(--radius-lg);
    background: var(--surface);
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
    flex-wrap: wrap;
  }

  .cta-copy {
    max-width: 640px;
  }

  .cta-copy h2 {
    font-size: clamp(1.3rem, 2.2vw, 1.75rem);
    margin-bottom: 10px;
  }

  .cta-copy p {
    font-size: 15px;
    color: var(--text-muted);
  }

  /* Detail Modal */
  .project-modal-native {
    margin: auto;
    padding: 16px;
    border: none;
    background: transparent;
    width: 100%;
    max-width: 680px;
    overflow: visible;
    color: var(--text);
  }

  .project-modal-native::backdrop {
    background: rgba(10, 11, 13, 0.78);
    backdrop-filter: blur(8px);
  }

  .project-modal-card {
    max-width: 100%;
    padding: 32px;
  }

  .modal-head {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    padding-right: 40px;
    margin-bottom: 18px;
  }

  .modal-icon-tile {
    width: 48px;
    height: 48px;
  }

  .modal-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .modal-title {
    font-size: clamp(1.4rem, 2.6vw, 1.85rem);
    margin-bottom: 6px;
  }

  .modal-tagline {
    font-size: 15px;
    color: var(--text-muted);
    margin-bottom: 20px;
  }

  .modal-impact {
    margin-bottom: 22px;
  }

  .modal-section {
    margin-bottom: 22px;
  }

  .modal-section h3 {
    font-family: var(--font-mono);
    font-size: 11.5px;
    text-transform: uppercase;
    letter-spacing: 0.09em;
    color: var(--accent);
    margin-bottom: 10px;
  }

  .modal-section p {
    font-size: 14.5px;
    color: var(--text-muted);
    line-height: 1.7;
  }

  .modal-highlights {
    gap: 10px;
  }

  .modal-tags {
    margin-bottom: 24px;
  }

  .private-inline-note {
    font-size: 13.5px;
    color: var(--text-muted);
    background: var(--bg-alt);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 12px 14px;
    margin-bottom: 20px;
    line-height: 1.6;
  }

  .private-modal-card {
    max-width: 520px;
    margin: 0 auto;
  }

  .private-modal-copy {
    font-size: 15px;
    color: var(--text-muted);
    line-height: 1.7;
    margin: 12px 0 24px;
  }

  .private-modal-copy strong {
    color: var(--text);
  }

  .modal-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding-top: 18px;
    border-top: 1px solid var(--border);
  }

  @media (max-width: 860px) {
    .projects-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .project-card,
    .projects-cta,
    .project-modal-card {
      padding: 22px;
    }

    .project-top {
      flex-direction: column;
      align-items: flex-start;
    }

    .project-top-badges {
      justify-content: flex-start;
    }
  }
</style>
