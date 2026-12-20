<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { TALKS, formatTalkDate, getTalkStatus, type TalkItem } from '$lib/data/talks';

  interface Props {
    compact?: boolean;
  }

  let { compact = false }: Props = $props();

  let statusFilter = $state<'all' | 'upcoming' | 'past'>('all');
  let categoryFilter = $state<string>('All');
  let query = $state('');
  let view = $state<'list' | 'grid'>('list');
  let now = $state(new Date());

  let selectedTalk = $state<TalkItem | null>(null);
  let detailDialog = $state<HTMLDialogElement | null>(null);
  let lastTrigger: HTMLElement | null = null;

  onMount(() => {
    const timer = setInterval(() => {
      now = new Date();
    }, 60_000);
    return () => clearInterval(timer);
  });

  const enrichedTalks = $derived(
    TALKS.map((talk) => ({
      ...talk,
      computedStatus: getTalkStatus(talk, now),
      dateParts: formatTalkDate(talk.date)
    })).sort((a, b) => {
      if (a.computedStatus !== b.computedStatus) {
        return a.computedStatus === 'upcoming' ? -1 : 1;
      }
      const da = new Date(a.date).getTime();
      const db = new Date(b.date).getTime();
      return a.computedStatus === 'upcoming' ? da - db : db - da;
    })
  );

  const counts = $derived({
    all: enrichedTalks.length,
    upcoming: enrichedTalks.filter((e) => e.computedStatus === 'upcoming').length,
    past: enrichedTalks.filter((e) => e.computedStatus === 'past').length
  });

  const categories = $derived([
    'All',
    ...Array.from(new Set(enrichedTalks.map((e) => e.category)))
  ]);

  const filteredTalks = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return enrichedTalks.filter((talk) => {
      if (statusFilter !== 'all' && talk.computedStatus !== statusFilter) return false;
      if (categoryFilter !== 'All' && talk.category !== categoryFilter) return false;
      if (q) {
        const hay = [
          talk.eventName ?? '',
          talk.title,
          talk.summary,
          talk.location,
          talk.organizer ?? '',
          talk.affiliation ?? '',
          talk.role,
          talk.category,
          ...talk.tags
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  const selectedMeta = $derived(
    selectedTalk
      ? {
          status: getTalkStatus(selectedTalk, now),
          date: formatTalkDate(selectedTalk.date)
        }
      : null
  );

  function isExternal(url?: string) {
    return Boolean(url && /^https?:\/\//i.test(url));
  }

  async function openTalk(talk: TalkItem, trigger?: EventTarget | null) {
    lastTrigger = trigger instanceof HTMLElement ? trigger : (document.activeElement as HTMLElement | null);
    selectedTalk = talk;
    await tick();
    if (detailDialog && !detailDialog.open) {
      detailDialog.showModal();
    }
  }

  function closeTalk() {
    if (detailDialog?.open) {
      detailDialog.close();
    }
  }

  function handleDialogClose() {
    selectedTalk = null;
    lastTrigger?.focus();
    lastTrigger = null;
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === detailDialog) {
      closeTalk();
    }
  }
</script>

{#if !compact}
  <div class="talks-toolbar">
    <div class="talks-status-tabs" role="group" aria-label="Filter talks by status">
      <button
        type="button"
        class={['status-tab', { active: statusFilter === 'all' }]}
        aria-pressed={statusFilter === 'all'}
        onclick={() => (statusFilter = 'all')}
      >
        All <span class="tab-count">{counts.all}</span>
      </button>
      <button
        type="button"
        class={['status-tab', { active: statusFilter === 'upcoming' }]}
        aria-pressed={statusFilter === 'upcoming'}
        onclick={() => (statusFilter = 'upcoming')}
      >
        <span class="dot-live"></span> Upcoming <span class="tab-count">{counts.upcoming}</span>
      </button>
      <button
        type="button"
        class={['status-tab', { active: statusFilter === 'past' }]}
        aria-pressed={statusFilter === 'past'}
        onclick={() => (statusFilter = 'past')}
      >
        Past <span class="tab-count">{counts.past}</span>
      </button>
    </div>

    <div class="talks-controls-right">
      <div class="talk-search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          bind:value={query}
          placeholder="Search talk, topic, city..."
          aria-label="Search talks"
        />
      </div>

      <div class="view-switcher" role="group" aria-label="Switch talks layout">
        <button
          type="button"
          class={['view-btn', { active: view === 'list' }]}
          aria-pressed={view === 'list'}
          onclick={() => (view = 'list')}
          title="List view"
          aria-label="List view"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="8" x2="21" y1="6" y2="6" /><line x1="8" x2="21" y1="12" y2="12" /><line x1="8" x2="21" y1="18" y2="18" />
            <line x1="3" x2="3.01" y1="6" y2="6" /><line x1="3" x2="3.01" y1="12" y2="12" /><line x1="3" x2="3.01" y1="18" y2="18" />
          </svg>
        </button>
        <button
          type="button"
          class={['view-btn', { active: view === 'grid' }]}
          aria-pressed={view === 'grid'}
          onclick={() => (view = 'grid')}
          title="Grid view"
          aria-label="Grid view"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />
          </svg>
        </button>
      </div>
    </div>
  </div>

  {#if categories.length > 2}
    <div class="talk-categories" role="group" aria-label="Filter by category">
      {#each categories as cat}
        <button
          type="button"
          class={['cat-chip', { active: categoryFilter === cat }]}
          aria-pressed={categoryFilter === cat}
          onclick={() => (categoryFilter = cat)}
        >
          {cat}
        </button>
      {/each}
    </div>
  {/if}
{/if}

<div class={['talks-container', { 'view-list': view === 'list', 'view-grid': view === 'grid' }]}>
  {#if filteredTalks.length === 0}
    <div class="talks-empty">
      <p><strong>No talks found</strong> matching your filter.</p>
      <p class="empty-sub">Try clearing your search or switching to "All".</p>
    </div>
  {:else}
    {#each filteredTalks as talk (talk.id)}
      <article
        class={[
          'talk-card',
          { 'is-upcoming': talk.computedStatus === 'upcoming', 'has-poster': Boolean(talk.poster) }
        ]}
      >
        {#if talk.poster}
          <button
            type="button"
            class="talk-poster-thumb"
            onclick={(e) => openTalk(talk, e.currentTarget)}
            aria-label="View details for {talk.title}"
          >
            <img src={talk.poster} alt={talk.title} loading="lazy" />
            <div class="talk-date-pill">
              <span class="talk-day">{talk.dateParts.day}</span>
              <span class="talk-month-year">{talk.dateParts.monthYear}</span>
            </div>
          </button>
        {:else}
          <div class="talk-date-box">
            <span class="talk-day">{talk.dateParts.day}</span>
            <span class="talk-month-year">{talk.dateParts.monthYear}</span>
          </div>
        {/if}

        <div class="talk-body">
          <div class="talk-badges">
            <span class="badge {talk.computedStatus === 'upcoming' ? 'badge-upcoming' : 'badge-past'}">
              {#if talk.computedStatus === 'upcoming'}
                <span class="dot-live"></span> Upcoming
              {:else}
                Past
              {/if}
            </span>
            <span class="badge badge-category">{talk.category}</span>
            <span class="badge badge-role">{talk.role}</span>
            {#if talk.affiliation}
              <span class="badge badge-role">{talk.affiliation}</span>
            {/if}
          </div>

          {#if talk.eventName}
            <p class="talk-series-label">{talk.eventName}</p>
          {/if}

          <h3 class="talk-title">
            <button type="button" class="title-btn" onclick={(e) => openTalk(talk, e.currentTarget)}>
              {talk.title}
            </button>
          </h3>

          <p class="talk-summary">{talk.summary}</p>

          <div class="talk-meta-row">
            <span class="talk-meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
              </svg>
              {talk.location}
            </span>
            {#if talk.time}
              <span class="talk-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
                {talk.time}
              </span>
            {/if}
            {#if talk.organizer}
              <span class="talk-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                {talk.organizer}
              </span>
            {/if}
          </div>

          <div class="talk-tags">
            {#each talk.tags as tag}
              <span class="talk-tag">#{tag}</span>
            {/each}
          </div>
        </div>

        <div class="talk-actions">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            onclick={(e) => openTalk(talk, e.currentTarget)}
          >
            Details
          </button>
          {#if talk.link}
            <a
              href={talk.link}
              target={isExternal(talk.link) ? '_blank' : undefined}
              rel={isExternal(talk.link) ? 'noopener noreferrer' : undefined}
              class="btn btn-primary btn-sm"
            >
              {talk.linkLabel ?? 'Info'}
            </a>
          {/if}
        </div>
      </article>
    {/each}
  {/if}
</div>

<!-- Native Talk Detail Dialog (focus trap, Escape & focus restore built-in) -->
<dialog
  bind:this={detailDialog}
  class="native-dialog"
  aria-labelledby="talkModalTitle"
  onclose={handleDialogClose}
  onclick={handleBackdropClick}
>
  {#if selectedTalk && selectedMeta}
    <div class="modal-dialog">
      <button
        type="button"
        class="modal-close"
        onclick={closeTalk}
        aria-label="Close modal"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {#if selectedTalk.poster}
        <div class="modal-poster-wrap">
          <img src={selectedTalk.poster} alt={selectedTalk.title} class="modal-poster" />
        </div>
      {/if}

      <div class="talk-badges">
        <span class="badge {selectedMeta.status === 'upcoming' ? 'badge-upcoming' : 'badge-past'}">
          {#if selectedMeta.status === 'upcoming'}
            <span class="dot-live"></span> Upcoming
          {:else}
            Past Talk
          {/if}
        </span>
        <span class="badge badge-category">{selectedTalk.category}</span>
        <span class="badge badge-role">{selectedTalk.role}</span>
      </div>

      {#if selectedTalk.eventName}
        <p class="talk-series-label">{selectedTalk.eventName}</p>
      {/if}

      <h3 id="talkModalTitle" class="modal-title">{selectedTalk.title}</h3>

      <div class="modal-meta-grid">
        <div>
          <span class="modal-meta-label">Date</span>
          <strong>{selectedMeta.date.full}</strong>
        </div>
        <div>
          <span class="modal-meta-label">Time</span>
          <strong>{selectedTalk.time ?? 'TBA'}</strong>
        </div>
        <div>
          <span class="modal-meta-label">Location</span>
          <strong>{selectedTalk.location}</strong>
        </div>
        <div>
          <span class="modal-meta-label">Organizer</span>
          <strong>{selectedTalk.organizer ?? '-'}</strong>
        </div>
        {#if selectedTalk.affiliation}
          <div class="full-span">
            <span class="modal-meta-label">Community Affiliation</span>
            <strong>{selectedTalk.affiliation}</strong>
          </div>
        {/if}
      </div>

      <p class="modal-desc">{selectedTalk.description ?? selectedTalk.summary}</p>

      <div class="talk-tags">
        {#each selectedTalk.tags as tag}
          <span class="talk-tag">#{tag}</span>
        {/each}
      </div>

      <div class="modal-footer-actions">
        {#if selectedTalk.link}
          <a
            href={selectedTalk.link}
            target={isExternal(selectedTalk.link) ? '_blank' : undefined}
            rel={isExternal(selectedTalk.link) ? 'noopener noreferrer' : undefined}
            onclick={closeTalk}
            class="btn btn-primary"
          >
            {selectedTalk.linkLabel ?? 'Talk Info'}
          </a>
        {/if}
        <button type="button" class="btn btn-outline" onclick={closeTalk}>
          Close
        </button>
      </div>
    </div>
  {/if}
</dialog>

<style>
  .talks-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 22px;
  }

  .talks-status-tabs {
    display: inline-flex;
    padding: 4px;
    border-radius: var(--radius-pill);
    background: var(--bg-alt);
    border: 1px solid var(--border);
    gap: 4px;
  }

  .status-tab {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 16px;
    border-radius: var(--radius-pill);
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all var(--transition);
  }

  .status-tab.active {
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow-sm);
  }

  .tab-count {
    font-family: var(--font-mono);
    font-size: 11.5px;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
    background: var(--accent-soft);
    color: var(--accent);
  }

  .talks-controls-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .talk-search {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 14px;
    height: 40px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    min-width: 240px;
  }

  .talk-search:focus-within {
    border-color: var(--accent);
  }

  .talk-search input {
    border: none;
    background: transparent;
    outline: none;
    width: 100%;
    font-size: 13.5px;
    color: var(--text);
  }

  .view-switcher {
    display: inline-flex;
    padding: 3px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--bg-alt);
  }

  .view-btn {
    width: 34px;
    height: 32px;
    border-radius: 7px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .view-btn.active {
    background: var(--surface);
    color: var(--accent);
    box-shadow: var(--shadow-sm);
  }

  .talk-categories {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 24px;
  }

  .cat-chip {
    padding: 6px 14px;
    border-radius: var(--radius-pill);
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text-muted);
    font-size: 13px;
    cursor: pointer;
  }

  .cat-chip.active {
    background: var(--accent-soft);
    border-color: var(--accent-border);
    color: var(--accent);
    font-weight: 600;
  }

  .talks-container.view-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .talks-container.view-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .talk-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 22px 24px;
    display: grid;
    grid-template-columns: 84px 1fr auto;
    gap: 24px;
    align-items: center;
    transition: transform var(--transition), border-color var(--transition), box-shadow var(--transition);
  }

  .talk-card.has-poster {
    grid-template-columns: 164px 1fr auto;
  }

  .talk-card:hover {
    transform: translateY(-3px);
    border-color: var(--accent-border);
    box-shadow: var(--shadow-md);
  }

  .talks-container.view-grid .talk-card,
  .talks-container.view-grid .talk-card.has-poster {
    grid-template-columns: 1fr;
    align-items: start;
    gap: 16px;
  }

  .talk-poster-thumb {
    position: relative;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--border);
    cursor: pointer;
    aspect-ratio: 4 / 5;
    background: var(--bg-alt);
    padding: 0;
    display: block;
    width: 100%;
  }

  .talks-container.view-grid .talk-poster-thumb {
    aspect-ratio: 16 / 10;
  }

  .talk-poster-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.45s ease;
  }

  .talk-poster-thumb:hover img {
    transform: scale(1.04);
  }

  .talk-date-pill {
    position: absolute;
    top: 10px;
    left: 10px;
    background: rgba(17, 18, 20, 0.86);
    backdrop-filter: blur(8px);
    border: 1px solid var(--accent-border);
    border-radius: 10px;
    padding: 6px 10px;
    text-align: center;
    color: #ffffff;
    line-height: 1.1;
  }

  .talk-date-pill .talk-day {
    display: block;
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 700;
    color: var(--accent);
  }

  .talk-date-pill .talk-month-year {
    display: block;
    font-family: var(--font-mono);
    font-size: 10px;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.84);
    margin-top: 2px;
  }

  .talk-date-box {
    width: 84px;
    padding: 12px 10px;
    border-radius: 12px;
    background: var(--bg-alt);
    border: 1px solid var(--border);
    text-align: center;
  }

  .talk-badges {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
  }

  .talk-series-label {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 500;
    color: var(--accent);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 4px;
  }

  .talk-title {
    font-size: 19px;
    font-weight: 700;
    margin-bottom: 6px;
  }

  .title-btn {
    border: none;
    background: transparent;
    text-align: left;
    cursor: pointer;
    font: inherit;
    color: inherit;
    padding: 0;
  }

  .title-btn:hover {
    color: var(--accent);
  }

  .talk-summary {
    font-size: 14px;
    color: var(--text-muted);
    margin-bottom: 12px;
  }

  .talk-meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    font-size: 13px;
    color: var(--text-subtle);
    margin-bottom: 10px;
  }

  .talk-meta-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .talk-meta-item svg {
    color: var(--accent);
    flex-shrink: 0;
  }

  .talk-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .talk-tag {
    font-family: var(--font-mono);
    font-size: 11.5px;
    padding: 2px 9px;
    border-radius: 6px;
    background: var(--bg-alt);
    color: var(--text-muted);
  }

  .talk-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 132px;
  }

  .talks-container.view-grid .talk-actions {
    flex-direction: row;
    width: 100%;
    padding-top: 8px;
    border-top: 1px solid var(--border);
  }

  .talks-empty {
    text-align: center;
    padding: 48px 24px;
    border: 1px dashed var(--border);
    border-radius: var(--radius-md);
    color: var(--text-muted);
  }

  .empty-sub {
    font-size: 13.5px;
    margin-top: 6px;
  }

  .native-dialog {
    margin: auto;
    padding: 0;
    border: none;
    background: transparent;
    max-width: min(600px, calc(100vw - 32px));
    width: 100%;
    overflow: visible;
    color: var(--text);
  }

  .native-dialog::backdrop {
    background: rgba(10, 11, 13, 0.78);
    backdrop-filter: blur(8px);
  }

  .modal-poster-wrap {
    margin-bottom: 18px;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--border);
    background: var(--bg-alt);
    max-height: 360px;
    display: flex;
    justify-content: center;
  }

  .modal-poster {
    max-height: 360px;
    width: auto;
    object-fit: contain;
  }

  .modal-title {
    font-size: 24px;
    margin-top: 6px;
  }

  .modal-meta-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin: 18px 0 20px;
    padding: 16px;
    border-radius: 12px;
    background: var(--bg-alt);
    border: 1px solid var(--border);
    font-size: 13.5px;
  }

  .full-span {
    grid-column: 1 / -1;
  }

  .modal-meta-label {
    display: block;
    font-size: 11px;
    font-family: var(--font-mono);
    text-transform: uppercase;
    color: var(--text-subtle);
    margin-bottom: 2px;
  }

  .modal-desc {
    font-size: 15px;
    color: var(--text-muted);
    margin-bottom: 18px;
  }

  .modal-footer-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 22px;
    flex-wrap: wrap;
  }

  @media (max-width: 768px) {
    .talks-container.view-grid,
    .modal-meta-grid {
      grid-template-columns: 1fr;
    }

    .talk-card,
    .talk-card.has-poster {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .talk-poster-thumb {
      max-width: 240px;
    }

    .talk-actions {
      flex-direction: row;
      width: 100%;
    }

    .talks-controls-right,
    .talk-search {
      width: 100%;
      min-width: 0;
    }
  }
</style>
