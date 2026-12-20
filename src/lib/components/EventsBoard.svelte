<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { EVENTS, formatEventDate, getEventStatus, type EventItem } from '$lib/data/events';

  interface Props {
    compact?: boolean;
  }

  let { compact = false }: Props = $props();

  let statusFilter = $state<'all' | 'upcoming' | 'past'>('all');
  let categoryFilter = $state<string>('All');
  let query = $state('');
  let view = $state<'list' | 'grid'>('list');
  let now = $state(new Date());

  let selectedEvent = $state<EventItem | null>(null);
  let detailDialog = $state<HTMLDialogElement | null>(null);
  let lastTrigger: HTMLElement | null = null;

  onMount(() => {
    const timer = setInterval(() => {
      now = new Date();
    }, 60_000);
    return () => clearInterval(timer);
  });

  const enrichedEvents = $derived(
    EVENTS.map((ev) => ({
      ...ev,
      computedStatus: getEventStatus(ev, now),
      dateParts: formatEventDate(ev.date)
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
    all: enrichedEvents.length,
    upcoming: enrichedEvents.filter((e) => e.computedStatus === 'upcoming').length,
    past: enrichedEvents.filter((e) => e.computedStatus === 'past').length
  });

  const categories = $derived([
    'All',
    ...Array.from(new Set(enrichedEvents.map((e) => e.category)))
  ]);

  const filteredEvents = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return enrichedEvents.filter((ev) => {
      if (statusFilter !== 'all' && ev.computedStatus !== statusFilter) return false;
      if (categoryFilter !== 'All' && ev.category !== categoryFilter) return false;
      if (q) {
        const hay = [
          ev.eventName ?? '',
          ev.title,
          ev.summary,
          ev.location,
          ev.organizer ?? '',
          ev.affiliation ?? '',
          ev.role,
          ev.category,
          ...ev.tags
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  const selectedMeta = $derived(
    selectedEvent
      ? {
          status: getEventStatus(selectedEvent, now),
          date: formatEventDate(selectedEvent.date)
        }
      : null
  );

  function isExternal(url?: string) {
    return Boolean(url && /^https?:\/\//i.test(url));
  }

  async function openEvent(ev: EventItem, trigger?: EventTarget | null) {
    lastTrigger = trigger instanceof HTMLElement ? trigger : (document.activeElement as HTMLElement | null);
    selectedEvent = ev;
    await tick();
    if (detailDialog && !detailDialog.open) {
      detailDialog.showModal();
    }
  }

  function closeEvent() {
    if (detailDialog?.open) {
      detailDialog.close();
    }
  }

  function handleDialogClose() {
    selectedEvent = null;
    lastTrigger?.focus();
    lastTrigger = null;
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === detailDialog) {
      closeEvent();
    }
  }
</script>

{#if !compact}
  <div class="events-toolbar">
    <div class="events-status-tabs" role="group" aria-label="Filter events by status">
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

    <div class="events-controls-right">
      <div class="event-search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          bind:value={query}
          placeholder="Search event, topic, city..."
          aria-label="Search events"
        />
      </div>

      <div class="view-switcher" role="group" aria-label="Switch event layout">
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
    <div class="event-categories" role="group" aria-label="Filter by category">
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

<div class={['events-container', { 'view-list': view === 'list', 'view-grid': view === 'grid' }]}>
  {#if filteredEvents.length === 0}
    <div class="events-empty">
      <p><strong>No events found</strong> matching your filter.</p>
      <p class="empty-sub">Try clearing your search or switching to "All".</p>
    </div>
  {:else}
    {#each filteredEvents as ev (ev.id)}
      <article
        class={[
          'event-card',
          { 'is-upcoming': ev.computedStatus === 'upcoming', 'has-poster': Boolean(ev.poster) }
        ]}
      >
        {#if ev.poster}
          <button
            type="button"
            class="event-poster-thumb"
            onclick={(e) => openEvent(ev, e.currentTarget)}
            aria-label="View details for {ev.title}"
          >
            <img src={ev.poster} alt={ev.title} loading="lazy" />
            <div class="event-date-pill">
              <span class="event-day">{ev.dateParts.day}</span>
              <span class="event-month-year">{ev.dateParts.monthYear}</span>
            </div>
          </button>
        {:else}
          <div class="event-date-box">
            <span class="event-day">{ev.dateParts.day}</span>
            <span class="event-month-year">{ev.dateParts.monthYear}</span>
          </div>
        {/if}

        <div class="event-body">
          <div class="event-badges">
            <span class="badge {ev.computedStatus === 'upcoming' ? 'badge-upcoming' : 'badge-past'}">
              {#if ev.computedStatus === 'upcoming'}
                <span class="dot-live"></span> Upcoming
              {:else}
                Past
              {/if}
            </span>
            <span class="badge badge-category">{ev.category}</span>
            <span class="badge badge-role">{ev.role}</span>
            {#if ev.affiliation}
              <span class="badge badge-role">{ev.affiliation}</span>
            {/if}
          </div>

          {#if ev.eventName}
            <p class="event-series-label">{ev.eventName}</p>
          {/if}

          <h3 class="event-title">
            <button type="button" class="title-btn" onclick={(e) => openEvent(ev, e.currentTarget)}>
              {ev.title}
            </button>
          </h3>

          <p class="event-summary">{ev.summary}</p>

          <div class="event-meta-row">
            <span class="event-meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
              </svg>
              {ev.location}
            </span>
            {#if ev.time}
              <span class="event-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
                {ev.time}
              </span>
            {/if}
            {#if ev.organizer}
              <span class="event-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                {ev.organizer}
              </span>
            {/if}
          </div>

          <div class="event-tags">
            {#each ev.tags as tag}
              <span class="event-tag">#{tag}</span>
            {/each}
          </div>
        </div>

        <div class="event-actions">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            onclick={(e) => openEvent(ev, e.currentTarget)}
          >
            Details
          </button>
          {#if ev.link}
            <a
              href={ev.link}
              target={isExternal(ev.link) ? '_blank' : undefined}
              rel={isExternal(ev.link) ? 'noopener noreferrer' : undefined}
              class="btn btn-primary btn-sm"
            >
              {ev.linkLabel ?? 'Info'}
            </a>
          {/if}
        </div>
      </article>
    {/each}
  {/if}
</div>

<!-- Native Event Detail Dialog (focus trap, Escape & focus restore built-in) -->
<dialog
  bind:this={detailDialog}
  class="native-dialog"
  aria-labelledby="eventModalTitle"
  onclose={handleDialogClose}
  onclick={handleBackdropClick}
>
  {#if selectedEvent && selectedMeta}
    <div class="modal-dialog">
      <button
        type="button"
        class="modal-close"
        onclick={closeEvent}
        aria-label="Close modal"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {#if selectedEvent.poster}
        <div class="modal-poster-wrap">
          <img src={selectedEvent.poster} alt={selectedEvent.title} class="modal-poster" />
        </div>
      {/if}

      <div class="event-badges">
        <span class="badge {selectedMeta.status === 'upcoming' ? 'badge-upcoming' : 'badge-past'}">
          {#if selectedMeta.status === 'upcoming'}
            <span class="dot-live"></span> Upcoming
          {:else}
            Past Event
          {/if}
        </span>
        <span class="badge badge-category">{selectedEvent.category}</span>
        <span class="badge badge-role">{selectedEvent.role}</span>
      </div>

      {#if selectedEvent.eventName}
        <p class="event-series-label">{selectedEvent.eventName}</p>
      {/if}

      <h3 id="eventModalTitle" class="modal-title">{selectedEvent.title}</h3>

      <div class="modal-meta-grid">
        <div>
          <span class="modal-meta-label">Date</span>
          <strong>{selectedMeta.date.full}</strong>
        </div>
        <div>
          <span class="modal-meta-label">Time</span>
          <strong>{selectedEvent.time ?? 'TBA'}</strong>
        </div>
        <div>
          <span class="modal-meta-label">Location</span>
          <strong>{selectedEvent.location}</strong>
        </div>
        <div>
          <span class="modal-meta-label">Organizer</span>
          <strong>{selectedEvent.organizer ?? '-'}</strong>
        </div>
        {#if selectedEvent.affiliation}
          <div class="full-span">
            <span class="modal-meta-label">Community Affiliation</span>
            <strong>{selectedEvent.affiliation}</strong>
          </div>
        {/if}
      </div>

      <p class="modal-desc">{selectedEvent.description ?? selectedEvent.summary}</p>

      <div class="event-tags">
        {#each selectedEvent.tags as tag}
          <span class="event-tag">#{tag}</span>
        {/each}
      </div>

      <div class="modal-footer-actions">
        {#if selectedEvent.link}
          <a
            href={selectedEvent.link}
            target={isExternal(selectedEvent.link) ? '_blank' : undefined}
            rel={isExternal(selectedEvent.link) ? 'noopener noreferrer' : undefined}
            onclick={closeEvent}
            class="btn btn-primary"
          >
            {selectedEvent.linkLabel ?? 'Event Info'}
          </a>
        {/if}
        <button type="button" class="btn btn-outline" onclick={closeEvent}>
          Close
        </button>
      </div>
    </div>
  {/if}
</dialog>

<style>
  .events-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 22px;
  }

  .events-status-tabs {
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

  .events-controls-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .event-search {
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

  .event-search:focus-within {
    border-color: var(--accent);
  }

  .event-search input {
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

  .event-categories {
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

  .events-container.view-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .events-container.view-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .event-card {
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

  .event-card.has-poster {
    grid-template-columns: 164px 1fr auto;
  }

  .event-card:hover {
    transform: translateY(-3px);
    border-color: var(--accent-border);
    box-shadow: var(--shadow-md);
  }

  .events-container.view-grid .event-card,
  .events-container.view-grid .event-card.has-poster {
    grid-template-columns: 1fr;
    align-items: start;
    gap: 16px;
  }

  .event-poster-thumb {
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

  .events-container.view-grid .event-poster-thumb {
    aspect-ratio: 16 / 10;
  }

  .event-poster-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.45s ease;
  }

  .event-poster-thumb:hover img {
    transform: scale(1.04);
  }

  .event-date-pill {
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

  .event-date-pill .event-day {
    display: block;
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 700;
    color: var(--accent);
  }

  .event-date-pill .event-month-year {
    display: block;
    font-family: var(--font-mono);
    font-size: 10px;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.84);
    margin-top: 2px;
  }

  .event-date-box {
    width: 84px;
    padding: 12px 10px;
    border-radius: 12px;
    background: var(--bg-alt);
    border: 1px solid var(--border);
    text-align: center;
  }

  .event-badges {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
  }

  .event-series-label {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 500;
    color: var(--accent);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 4px;
  }

  .event-title {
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

  .event-summary {
    font-size: 14px;
    color: var(--text-muted);
    margin-bottom: 12px;
  }

  .event-meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    font-size: 13px;
    color: var(--text-subtle);
    margin-bottom: 10px;
  }

  .event-meta-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .event-meta-item svg {
    color: var(--accent);
    flex-shrink: 0;
  }

  .event-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .event-tag {
    font-family: var(--font-mono);
    font-size: 11.5px;
    padding: 2px 9px;
    border-radius: 6px;
    background: var(--bg-alt);
    color: var(--text-muted);
  }

  .event-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 132px;
  }

  .events-container.view-grid .event-actions {
    flex-direction: row;
    width: 100%;
    padding-top: 8px;
    border-top: 1px solid var(--border);
  }

  .events-empty {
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
    .events-container.view-grid,
    .modal-meta-grid {
      grid-template-columns: 1fr;
    }

    .event-card,
    .event-card.has-poster {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .event-poster-thumb {
      max-width: 240px;
    }

    .event-actions {
      flex-direction: row;
      width: 100%;
    }

    .events-controls-right,
    .event-search {
      width: 100%;
      min-width: 0;
    }
  }
</style>
