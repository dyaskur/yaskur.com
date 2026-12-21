<script lang="ts">
  import { SITE } from '$lib/data/profile';
  import { TALKS } from '$lib/data/talks';
  import TalksBoard from '$lib/components/TalksBoard.svelte';
  import Seo from '$lib/components/Seo.svelte';

  const talksJsonLd = TALKS.map((talk) => ({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: talk.eventName ? `${talk.eventName}: ${talk.title}` : talk.title,
    startDate: `${talk.date}T09:00:00+07:00`,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: talk.location
    },
    image: talk.poster ? `${SITE.url}${talk.poster}` : `${SITE.url}${SITE.avatar}`,
    description: talk.description ?? talk.summary,
    organizer: talk.organizer
      ? { '@type': 'Organization', name: talk.organizer }
      : undefined,
    performer: {
      '@type': 'Person',
      name: SITE.name,
      url: SITE.url
    }
  }));
</script>

<Seo
  title="Talks - {SITE.shortName}"
  description="Tech talks, workshops, meetups, and community sharing sessions by {SITE.name}."
  path="/talks"
  jsonLd={talksJsonLd}
/>

<section class="page-section">
  <div class="container">
    <div class="page-header">
      <span class="section-eyebrow">Community &amp; Sharing</span>
      <h1 class="page-title">Talks</h1>
      <p class="page-lead">
        Tech talks, workshops, meetups, and community sharing sessions, automatically sorted into upcoming and past talks.
      </p>
    </div>

    <TalksBoard />

    <div class="talks-cta-bar">
      <div>
        <h2>Want to invite me as a Speaker or Mentor?</h2>
        <p>Open to tech meetups, workshops, and community sessions, online or in person, anywhere in the world (or even on another planet).</p>
      </div>
      <a href="/contact" class="btn btn-primary">Invite Me</a>
    </div>
  </div>
</section>

<style>
  .talks-cta-bar {
    margin-top: 40px;
    padding: 28px 32px;
    border-radius: var(--radius-lg);
    background: var(--bg-alt);
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
  }

  .talks-cta-bar h2 {
    font-size: 19px;
    margin-bottom: 4px;
  }

  .talks-cta-bar p {
    font-size: 14px;
    color: var(--text-muted);
  }
</style>
