<script lang="ts">
  import { SITE } from '$lib/data/profile';
  import { EVENTS } from '$lib/data/events';
  import EventsBoard from '$lib/components/EventsBoard.svelte';
  import Seo from '$lib/components/Seo.svelte';

  const eventsJsonLd = EVENTS.map((ev) => ({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: ev.eventName ? `${ev.eventName}: ${ev.title}` : ev.title,
    startDate: `${ev.date}T09:00:00+07:00`,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: ev.location
    },
    image: ev.poster ? `${SITE.url}${ev.poster}` : SITE.avatar,
    description: ev.description ?? ev.summary,
    organizer: ev.organizer
      ? { '@type': 'Organization', name: ev.organizer }
      : undefined,
    performer: {
      '@type': 'Person',
      name: SITE.name,
      url: SITE.url
    }
  }));
</script>

<Seo
  title="Events & Talks - {SITE.shortName}"
  description="Workshops, tech talks, meetups, and community sharing sessions by {SITE.name}."
  path="/events"
  jsonLd={eventsJsonLd}
/>

<section class="page-section">
  <div class="container">
    <div class="page-header">
      <span class="section-eyebrow">Community &amp; Sharing</span>
      <h1 class="page-title">Events &amp; Talks</h1>
      <p class="page-lead">
        Workshops, tech talks, meetups, and community sharing sessions, automatically sorted into upcoming and past events.
      </p>
    </div>

    <EventsBoard />

    <div class="events-cta-bar">
      <div>
        <h2>Want to invite me as a Speaker or Mentor?</h2>
        <p>Open to tech meetups, workshops, and community sessions, online or in person, anywhere in the world (or even on another planet).</p>
      </div>
      <a href="/contact" class="btn btn-primary">Invite Me</a>
    </div>
  </div>
</section>

<style>
  .events-cta-bar {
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

  .events-cta-bar h2 {
    font-size: 19px;
    margin-bottom: 4px;
  }

  .events-cta-bar p {
    font-size: 14px;
    color: var(--text-muted);
  }
</style>
