<script lang="ts">
  import { SOCIALS } from '$lib/data/profile';
</script>

<div class="social-row" aria-label="Social Links">
  {#each SOCIALS as item}
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      class="social-pill"
      aria-label={item.name}
      title={item.name}
    >
      {#if item.icon === 'github'}
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.4-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg>
      {:else if item.icon === 'linkedin'}
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.5c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4V9Z" /></svg>
      {:else if item.icon === 'stackoverflow'}
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M18.99 21v-6h2v8H3v-8h2v6h13.99ZM7 17h10v2H7v-2Zm.24-3.19 9.79 2.05.41-1.96-9.79-2.05-.41 1.96Zm1.29-3.17 9.07 4.23.85-1.81-9.07-4.23-.85 1.81Zm2.52-2.99 7.69 6.4 1.28-1.54-7.69-6.4-1.28 1.54Zm4.97-4.65-1.6 1.2 5.96 8.03 1.6-1.2L16.02 3Z" /></svg>
      {:else if item.icon === 'x'}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
      {:else if item.icon === 'instagram'}
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
      {:else if item.icon === 'facebook'}
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-8.2h2.75l.41-3.2H13.5V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13c-.3-.04-1.3-.13-2.47-.13-2.45 0-4.12 1.49-4.12 4.24V9.6H7.45v3.2h2.75V21h3.3Z" /></svg>
      {/if}
    </a>
  {/each}
</div>

<style>
  .social-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .social-pill {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all var(--transition);
  }

  .social-pill:hover {
    background: var(--accent);
    border-color: var(--accent);
    color: #111214;
    transform: translateY(-3px);
  }
</style>
