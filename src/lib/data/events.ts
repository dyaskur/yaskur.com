/**
 * Yaskur.com — Events Data
 * ------------------------------------------------------------
 * Update your events list via Pull Request by editing this file.
 * Status ("upcoming" vs "past") is automatically derived from `date`
 * unless explicitly overridden with `statusOverride`.
 */

export interface EventItem {
  id: string;
  eventName?: string;
  title: string;
  /** Format: YYYY-MM-DD */
  date: string;
  time?: string;
  category: 'Talks Session' | 'Workshop' | 'Meetup' | 'Community' | 'Conference';
  role: string;
  affiliation?: string;
  location: string;
  organizer?: string;
  poster?: string;
  summary: string;
  description?: string;
  tags: string[];
  link?: string;
  linkLabel?: string;
  statusOverride?: 'upcoming' | 'past';
}

export const EVENTS: EventItem[] = [
  {
    id: 'bancakan-2026-jogjadevs',
    eventName: 'BANCAKAN 2026 by JogjaDevs',
    title: 'Beyond the Hype: The Best Tech Stack in the AI Era',
    date: '2026-12-19',
    time: '09:00 WIB - Finish',
    category: 'Talks Session',
    role: 'Speaker',
    affiliation: 'Vibe Coding from Cafe',
    location: 'Universitas Teknologi Yogyakarta (UTY), Sleman, Yogyakarta',
    organizer: 'JogjaDevs (in partnership with UTY)',
    poster: '/images/events/bancakan-2026.jpg',
    summary:
      'Exploring how to choose a pragmatic, resilient, and relevant tech stack in the AI era — looking beyond trends and hype.',
    description:
      'A Talks Session at BANCAKAN 2026 by JogjaDevs ("software is now everyone\'s business."), representing the Vibe Coding from Cafe community. Diving into choosing the right tech stack in the AI era from a practical engineering perspective: when to adopt AI tooling, and how to maintain scalability, performance, and cost efficiency in production.',
    tags: ['AI Era', 'Tech Stack', 'Software Engineering', 'Vibe Coding from Cafe'],
    link: '/contact',
    linkLabel: 'Ask / Connect'
  }
];

export function getEventStatus(event: EventItem, now = new Date()): 'upcoming' | 'past' {
  if (event.statusOverride) return event.statusOverride;
  const eventEnd = new Date(`${event.date}T23:59:59+07:00`);
  if (Number.isNaN(eventEnd.getTime())) return 'past';
  return eventEnd.getTime() >= now.getTime() ? 'upcoming' : 'past';
}

export function formatEventDate(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) {
    return { day: '--', monthYear: dateStr, full: dateStr };
  }
  return {
    day: String(d.getDate()).padStart(2, '0'),
    monthYear: `${d.toLocaleString('en-US', { month: 'short' })} ${d.getFullYear()}`,
    full: d.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  };
}
