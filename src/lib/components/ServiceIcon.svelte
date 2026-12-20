<script lang="ts">
  import type { ServiceItem } from '$lib/data/profile';

  interface Props {
    name: ServiceItem['icon'];
    size?: number;
  }

  let { name, size = 24 }: Props = $props();
</script>

{#if name === 'laptop'}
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
    <rect x="2.5" y="4" width="19" height="14" rx="2.5" fill="currentColor" fill-opacity="0.14" stroke="none" />
    <rect x="2.5" y="4" width="19" height="14" rx="2.5" />
    <path d="M2.5 8.5h19" />
    <circle cx="5.75" cy="6.25" r="0.6" fill="currentColor" stroke="none" />
    <circle cx="8" cy="6.25" r="0.6" fill="currentColor" stroke="none" />
    <path d="m9.5 11.75-2 1.75 2 1.75" />
    <path d="m14.5 11.75 2 1.75-2 1.75" />
    <path d="m12.75 11-1.5 5" />
    <path d="M7.5 21h9" />
    <path d="M12 18v3" />
  </svg>
{:else if name === 'speed'}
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
      d="M4.2 17.5A9 9 0 1 1 19.8 17.5Z"
      fill="currentColor"
      fill-opacity="0.14"
      stroke="none"
    />
    <path d="M4.2 17.5a9 9 0 1 1 15.6 0" />
    <path d="M4.2 17.5h15.6" opacity="0.45" />
    <path d="M12 6.5v1.4" />
    <path d="m7.2 9.2 1 1" />
    <path d="m16.8 9.2-1 1" />
    <path d="M12 14.5 16 10" />
    <circle cx="12" cy="14.5" r="1.6" fill="currentColor" stroke="none" />
    <path d="M18.6 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6Z" fill="currentColor" stroke="none" />
  </svg>
{:else if name === 'bulb'}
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
      d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.65c.68.58 1.15 1.38 1.3 2.25L9.7 17h4.6l.2-1.1c.15-.87.62-1.67 1.3-2.25A6 6 0 0 0 12 3Z"
      fill="currentColor"
      fill-opacity="0.15"
      stroke="none"
    />
    <path d="M12 4.2a5.8 5.8 0 0 0-3.67 10.29c.65.54 1.1 1.3 1.24 2.13L9.7 17.5h4.6l.13-.88c.14-.83.59-1.59 1.24-2.13A5.8 5.8 0 0 0 12 4.2Z" />
    <path d="M9.5 20.5h5" />
    <path d="M12 1.75v.8" />
    <path d="M4.2 5.2l.65.65" />
    <path d="M19.8 5.2l-.65.65" />
    <path d="M2.2 11h1" />
    <path d="M20.8 11h1" />
    <path d="M10.4 13.5 12 11.2l1.6 2.3" />
    <path d="M12 11.2v6" opacity="0.7" />
  </svg>
{:else if name === 'server'}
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
    <rect x="3" y="3.5" width="18" height="6.5" rx="2" fill="currentColor" fill-opacity="0.15" stroke="none" />
    <rect x="3" y="13.5" width="18" height="6.5" rx="2" fill="currentColor" fill-opacity="0.15" stroke="none" />
    <rect x="3" y="3.5" width="18" height="6.5" rx="2" />
    <rect x="3" y="13.5" width="18" height="6.5" rx="2" />
    <path d="M12 10v3.5" />
    <circle cx="7" cy="6.75" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="7" cy="16.75" r="0.9" fill="currentColor" stroke="none" />
    <path d="M11 6.75h6" />
    <path d="M11 16.75h6" />
  </svg>
{:else if name === 'cloud'}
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
      d="M7 18.5h10.5a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.45 9.1 4.25 4.25 0 0 0 7 18.5Z"
      fill="currentColor"
      fill-opacity="0.16"
      stroke="none"
    />
    <path d="M6.8 18.5h10.7a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.45 9.1 4.25 4.25 0 0 0 6.8 18.5Z" />
    <path d="M7.5 14h2.1l1.2-2.6 2 4.6 1.2-2h2.5" />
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
    <path
      d="M12 2.8 4.5 6v5.6c0 4.85 3.15 8.55 7.5 9.6 4.35-1.05 7.5-4.75 7.5-9.6V6L12 2.8Z"
      fill="currentColor"
      fill-opacity="0.15"
      stroke="none"
    />
    <path d="M12 2.8 4.5 6v5.6c0 4.85 3.15 8.55 7.5 9.6 4.35-1.05 7.5-4.75 7.5-9.6V6L12 2.8Z" />
    <path d="m9.1 12 2 2 4-4.2" />
  </svg>
{/if}
