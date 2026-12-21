<script lang="ts">
  import type { ProjectItem } from '$lib/data/profile';

  interface Props {
    icon: ProjectItem['icon'];
    size?: number;
  }

  let { icon, size = 22 }: Props = $props();
</script>

{#if icon === 'poll'}
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path
      d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9A2.5 2.5 0 0 1 17.5 17H10l-4.5 3.5V17h-.5A1 1 0 0 1 4 16V5.5Z"
      fill="currentColor"
      fill-opacity="0.14"
      stroke="none"
    />
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9A2.5 2.5 0 0 1 17.5 17H10l-4.2 3.4a.5.5 0 0 1-.8-.4v-3H4.5A.5.5 0 0 1 4 16.5Z" />
    <rect x="7.5" y="6.8" width="9" height="2" rx="1" fill="currentColor" stroke="none" />
    <rect x="7.5" y="10.2" width="5.5" height="2" rx="1" fill="currentColor" fill-opacity="0.65" stroke="none" />
    <rect x="7.5" y="13.5" width="7.2" height="1.8" rx="0.9" fill="currentColor" fill-opacity="0.4" stroke="none" />
    <path d="m14.8 11.4 1.1 1.1 2-2.2" stroke-width="1.9" />
  </svg>
{:else if icon === 'translate'}
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="2.5" y="3" width="11.5" height="10.5" rx="2.5" fill="currentColor" fill-opacity="0.14" stroke="none" />
    <rect x="10" y="10.5" width="11.5" height="10.5" rx="2.5" fill="currentColor" fill-opacity="0.14" stroke="none" />
    <rect x="2.5" y="3" width="11.5" height="10.5" rx="2.5" />
    <rect x="10" y="10.5" width="11.5" height="10.5" rx="2.5" />
    <path d="M5.5 6.8h5.5" />
    <path d="M8.25 5.4v1.4" />
    <path d="M6.4 6.8c.45 2 1.75 3.35 3.6 3.9" />
    <path d="M9.9 6.8c-.45 1.8-1.6 3.1-3.3 3.9" />
    <path d="m13.6 18.2 2.15-5 2.15 5" />
    <path d="M14.3 16.6h2.9" />
    <path d="M17 6.2a4.5 4.5 0 0 1 2.2 2.3" />
    <path d="M6.8 18a4.5 4.5 0 0 1-2.1-2.4" />
  </svg>
{:else if icon === 'mail'}
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="5" y="5" width="16.5" height="13" rx="2.5" fill="currentColor" fill-opacity="0.15" stroke="none" />
    <rect x="5" y="5" width="16.5" height="13" rx="2.5" />
    <path d="m5.6 6.2 7.65 5.8 7.65-5.8" />
    <path d="M2 8.5h1.5" />
    <path d="M1.5 11.5h2" />
    <path d="M2.2 14.5h1.3" />
    <path d="m16.5 18.8 2.4-2.4" opacity="0.7" />
  </svg>
{:else if icon === 'wallet'}
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="6.5" width="18" height="13.5" rx="3" fill="currentColor" fill-opacity="0.15" stroke="none" />
    <path d="M4.5 6.5 16.5 3.8a1.5 1.5 0 0 1 1.8 1.47V6.5" />
    <rect x="3" y="6.5" width="18" height="13.5" rx="3" />
    <path d="M15.5 11.5h5.5v4h-5.5a2 2 0 1 1 0-4Z" />
    <circle cx="15.8" cy="13.5" r="0.85" fill="currentColor" stroke="none" />
    <path d="M7.5 10.5l.65 1.4 1.4.65-1.4.65-.65 1.4-.65-1.4-1.4-.65 1.4-.65Z" fill="currentColor" stroke="none" />
  </svg>
{:else if icon === 'benchmark'}
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="6.5" y="12.5" width="3.2" height="7" rx="1" fill="currentColor" fill-opacity="0.22" stroke="none" />
    <rect x="11.5" y="8.5" width="3.2" height="11" rx="1" fill="currentColor" fill-opacity="0.32" stroke="none" />
    <rect x="16.5" y="4.5" width="3.2" height="15" rx="1" fill="currentColor" fill-opacity="0.18" stroke="none" />
    <path d="M3.5 3.5v16h17.5" />
    <rect x="6.5" y="12.5" width="3.2" height="7" rx="0.9" />
    <rect x="11.5" y="8.5" width="3.2" height="11" rx="0.9" />
    <rect x="16.5" y="4.5" width="3.2" height="15" rx="0.9" />
    <path d="m7.5 8.2 3.8-2.6 3.1 1.1 3.7-3.4" />
    <circle cx="18.1" cy="3.3" r="1.2" fill="currentColor" stroke="none" />
  </svg>
{:else if icon === 'book'}
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M2.5 7.5h6a3.5 3.5 0 0 1 3.5 3.5v9a2.8 2.8 0 0 0-2.8-2.3H2.5V7.5Z" fill="currentColor" fill-opacity="0.15" stroke="none" />
    <path d="M21.5 7.5h-6A3.5 3.5 0 0 0 12 11v9a2.8 2.8 0 0 1 2.8-2.3h6.7V7.5Z" fill="currentColor" fill-opacity="0.15" stroke="none" />
    <path d="M2.5 7.5h6A3.5 3.5 0 0 1 12 11v9.2a2.8 2.8 0 0 0-2.8-2.4H2.5V7.5Z" />
    <path d="M21.5 7.5h-6A3.5 3.5 0 0 0 12 11v9.2a2.8 2.8 0 0 1 2.8-2.4h6.7V7.5Z" />
    <path d="M12 2.2l.75 1.85 1.95.2-1.5 1.3.45 1.9L12 6.4l-1.65 1.05.45-1.9-1.5-1.3 1.95-.2Z" fill="currentColor" stroke="none" />
  </svg>
{:else}
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="13" r="8.2" fill="currentColor" fill-opacity="0.12" stroke="none" />
    <circle cx="12" cy="13" r="8.2" />
    <path d="M12 4.8v16.4" />
    <path d="M3.8 13h16.4" />
    <path d="m6.2 7.2 11.6 11.6" />
    <path d="m17.8 7.2-11.6 11.6" />
    <circle cx="12" cy="13" r="2.2" fill="currentColor" />
    <path d="M12 5.4 9.7 1.8h4.6Z" fill="currentColor" stroke="none" />
  </svg>
{/if}
