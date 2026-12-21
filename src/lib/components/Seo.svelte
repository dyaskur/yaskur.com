<script lang="ts">
  import { SITE } from '$lib/data/profile';

  interface Props {
    title: string;
    description: string;
    path?: string;
    image?: string;
    type?: 'website' | 'profile';
    jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  }

  let {
    title,
    description,
    path = '/',
    image = SITE.ogImage,
    type = 'website',
    jsonLd
  }: Props = $props();

  const canonicalUrl = $derived(
    path === '/' ? `${SITE.url}/` : `${SITE.url}${path.startsWith('/') ? path : `/${path}`}`
  );

  const ogImage = $derived(
    image.startsWith('http') ? image : `${SITE.url}${image.startsWith('/') ? image : `/${image}`}`
  );

  const jsonLdScript = $derived(
    jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}<\/script>`
      : ''
  );
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonicalUrl} />

  <!-- Open Graph -->
  <meta property="og:site_name" content={SITE.name} />
  <meta property="og:type" content={type} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content={ogImage} />
  <meta property="og:image:alt" content={title} />
  {#if image === SITE.ogImage}
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
  {/if}

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={ogImage} />

  {#if jsonLdScript}
    {@html jsonLdScript}
  {/if}
</svelte:head>
