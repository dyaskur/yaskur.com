<script lang="ts">
  import { tick } from 'svelte';
  import { SITE, PROJECTS, type ProjectItem } from '$lib/data/profile';
  import Seo from '$lib/components/Seo.svelte';

  let activeCategory = $state<'all' | 'apps' | 'cms' | 'company'>('all');
  let previewItem = $state<ProjectItem | null>(null);
  let lightboxDialog = $state<HTMLDialogElement | null>(null);
  let lastTrigger: HTMLElement | null = null;

  const tabs: { id: 'all' | 'apps' | 'cms' | 'company'; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'apps', label: 'Apps & Bots' },
    { id: 'cms', label: 'CMS' },
    { id: 'company', label: 'Company Profile' }
  ];

  const filtered = $derived(
    activeCategory === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === activeCategory)
  );

  async function openPreview(project: ProjectItem, trigger?: EventTarget | null) {
    lastTrigger = trigger instanceof HTMLElement ? trigger : (document.activeElement as HTMLElement | null);
    previewItem = project;
    await tick();
    if (lightboxDialog && !lightboxDialog.open) {
      lightboxDialog.showModal();
    }
  }

  function closePreview() {
    if (lightboxDialog?.open) {
      lightboxDialog.close();
    }
  }

  function handleDialogClose() {
    previewItem = null;
    lastTrigger?.focus();
    lastTrigger = null;
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === lightboxDialog) {
      closePreview();
    }
  }
</script>

<Seo
  title="Projects — {SITE.shortName}"
  description="Selected web applications, Google Workspace bots, CMS platforms, and digital products by {SITE.name}."
  path="/projects"
/>

<section class="page-section">
  <div class="container">
    <div class="page-header">
      <span class="section-eyebrow">Selected Work</span>
      <h1 class="page-title">Things I've built over the years.</h1>
      <p class="page-lead">
        A collection of productivity apps, custom CMS architectures, and web platforms crafted for teams and businesses.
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
        </button>
      {/each}
    </div>

    <div class="projects-grid">
      {#each filtered as project (project.id)}
        <article class="project-card">
          <div class="project-thumb">
            <img src={project.image} alt={project.title} loading="lazy" />
            <div class="project-overlay">
              <button
                type="button"
                class="overlay-btn"
                onclick={(e) => openPreview(project, e.currentTarget)}
                aria-label="Preview {project.title}"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
                </svg>
              </button>
              {#if project.url}
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="overlay-btn"
                  aria-label="Visit {project.title}"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" /><line x1="10" x2="21" y1="14" y2="3" />
                  </svg>
                </a>
              {/if}
            </div>
          </div>

          <div class="project-info">
            <span class="project-cat">{project.categoryLabel}</span>
            <h2>
              {#if project.url}
                <a href={project.url} target="_blank" rel="noopener noreferrer">{project.title}</a>
              {:else}
                {project.title}
              {/if}
            </h2>
            <p>{project.description}</p>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>

<!-- Native Lightbox Dialog -->
<dialog
  bind:this={lightboxDialog}
  class="lightbox-native"
  aria-label={previewItem?.title ?? 'Project preview'}
  onclose={handleDialogClose}
  onclick={handleBackdropClick}
>
  {#if previewItem}
    <div class="lightbox-dialog">
      <button type="button" class="modal-close" onclick={closePreview} aria-label="Close preview">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
      <img src={previewItem.image} alt={previewItem.title} />
      <p>{previewItem.title} — {previewItem.categoryLabel}</p>
    </div>
  {/if}
</dialog>

<style>
  .filter-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 36px;
  }

  .filter-tab {
    padding: 9px 20px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition);
  }

  .filter-tab:hover {
    border-color: var(--accent);
    color: var(--accent);
  }

  .filter-tab.active {
    background: var(--accent);
    border-color: var(--accent);
    color: #111214;
    font-weight: 600;
  }

  .projects-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }

  .project-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
    transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition);
  }

  .project-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);
    border-color: var(--accent-border);
  }

  .project-thumb {
    position: relative;
    aspect-ratio: 16 / 11;
    overflow: hidden;
    background: #1a1c20;
  }

  .project-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
  }

  .project-card:hover .project-thumb img {
    transform: scale(1.06);
  }

  .project-overlay {
    position: absolute;
    inset: 0;
    background: rgba(17, 18, 20, 0.64);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    opacity: 0;
    transition: opacity var(--transition);
  }

  .project-card:hover .project-overlay,
  .project-card:focus-within .project-overlay {
    opacity: 1;
  }

  .overlay-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.28);
    background: rgba(255, 255, 255, 0.14);
    backdrop-filter: blur(6px);
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .overlay-btn:hover,
  .overlay-btn:focus-visible {
    background: var(--accent);
    border-color: var(--accent);
    color: #111214;
    outline: 2px solid #ffffff;
    outline-offset: 2px;
  }

  .project-info {
    padding: 20px 22px 24px;
  }

  .project-cat {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--accent);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 6px;
  }

  .project-info h2 {
    font-size: 18px;
    margin-bottom: 6px;
  }

  .project-info h2 a:hover {
    color: var(--accent);
  }

  .project-info p {
    font-size: 14px;
    color: var(--text-muted);
  }

  .lightbox-native {
    margin: auto;
    padding: 16px;
    border: none;
    background: transparent;
    max-width: min(880px, 100vw);
    width: 100%;
    overflow: visible;
  }

  .lightbox-native::backdrop {
    background: rgba(10, 11, 13, 0.82);
    backdrop-filter: blur(8px);
  }

  .lightbox-dialog {
    position: relative;
    width: 100%;
    text-align: center;
  }

  .lightbox-dialog img {
    max-height: 78vh;
    margin: 0 auto;
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-lg);
  }

  .lightbox-dialog p {
    margin-top: 14px;
    color: #f3f4f6;
    font-family: var(--font-display);
    font-size: 16px;
  }

  @media (max-width: 960px) {
    .projects-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 640px) {
    .projects-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
