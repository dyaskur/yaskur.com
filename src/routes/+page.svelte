<script lang="ts">
  import { onMount } from 'svelte';
  import { SITE, SERVICES, QUOTES, SOCIALS } from '$lib/data/profile';
  import SocialLinks from '$lib/components/SocialLinks.svelte';
  import TalksBoard from '$lib/components/TalksBoard.svelte';
  import ServiceIcon from '$lib/components/ServiceIcon.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import HeroConstellation from '$lib/components/HeroConstellation.svelte';

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE.name,
    url: SITE.url,
    image: `${SITE.url}${SITE.avatar}`,
    jobTitle: 'Software Engineer & DevOps',
    worksFor: {
      '@type': 'Organization',
      name: 'RedAwning.com, Inc.'
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Sleman',
      addressRegion: 'DI Yogyakarta',
      addressCountry: 'ID'
    },
    sameAs: SOCIALS.map((s) => s.url)
  };

  let roleText = $state<string>(SITE.roles[0]);
  let quoteIndex = $state(0);

  onMount(() => {
    // Rotating hero headline
    let roleIdx = 0;
    let charIdx = SITE.roles[0].length;
    let deleting = true;
    let timerId: ReturnType<typeof setTimeout>;

    const tick = () => {
      const current = SITE.roles[roleIdx];
      if (!deleting) {
        charIdx++;
        roleText = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          timerId = setTimeout(tick, 1900);
          return;
        }
        timerId = setTimeout(tick, 68);
      } else {
        charIdx--;
        roleText = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % SITE.roles.length;
          timerId = setTimeout(tick, 320);
          return;
        }
        timerId = setTimeout(tick, 38);
      }
    };

    timerId = setTimeout(tick, 1800);

    const quoteInterval = setInterval(() => {
      quoteIndex = (quoteIndex + 1) % QUOTES.length;
    }, 6500);

    return () => {
      clearTimeout(timerId);
      clearInterval(quoteInterval);
    };
  });

  function prevQuote() {
    quoteIndex = (quoteIndex - 1 + QUOTES.length) % QUOTES.length;
  }

  function nextQuote() {
    quoteIndex = (quoteIndex + 1) % QUOTES.length;
  }
</script>

<Seo title={SITE.title} description={SITE.description} path="/" jsonLd={personJsonLd} />

<!-- ================= HERO BANNER (KEPT SIMILAR TO CURRENT) ================= -->
<section class="hero-banner">
  <div class="hero-bg" style="background-image: url('{SITE.heroBg}');"></div>
  <div class="hero-overlay"></div>
  <div class="hero-grid-pattern" aria-hidden="true"></div>
  <HeroConstellation mode="canvas" />

  <div class="container hero-content">
    <div class="hero-badge">
      <span class="pulse-dot"></span>
      <span>Available for Consultation &amp; Projects</span>
    </div>

    <h1 class="hero-title">{SITE.name}</h1>

    <p class="hero-subtitle">
      <span class="hero-static">I Am</span>
      <span class="hero-rotator" aria-live="polite">{roleText}</span>
      <span class="hero-cursor" aria-hidden="true"></span>
    </p>

    <div class="hero-cta">
      <a href="/contact" class="btn btn-primary">
        <span>Let's Connect</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
        </svg>
      </a>
      <a href="/talks" class="btn btn-glass">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="18" height="18" x="3" y="4" rx="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" />
        </svg>
        <span>Talks</span>
      </a>
    </div>

    <HeroConstellation mode="mobile" />
  </div>

  <a href="#intro" class="scroll-indicator" aria-label="Scroll down">
    <span class="scroll-mouse"></span>
  </a>
</section>

<!-- ================= INTRO / ABOUT PREVIEW ================= -->
<section class="section" id="intro">
  <div class="container">
    <div class="intro-grid">
      <div class="portrait-frame">
        <img src={SITE.avatar} alt={SITE.name} width="800" height="1000" loading="lazy" />
        <div class="portrait-badge">
          <span class="portrait-badge-num">10+</span>
          <span class="portrait-badge-label">Years in Web &amp; Infra</span>
        </div>
      </div>

      <div>
        <span class="section-eyebrow">About Me</span>
        <h2 class="section-title section-title-left">I Am a Web Addict</h2>
        <p class="lead-text">
          I am <strong>Dyas Yaskur</strong>, a quirky person with hilarious thoughts of things that are weird and strange, yet funny. Able to work under pressure without showing the pressure. Fast learner, ready for new challenges, and I believe every problem has its solution waiting to be solved.
        </p>
        <p class="body-text">
          Based in Yogyakarta, Indonesia. I build scalable web platforms, manage cloud infrastructure, and love sharing practical engineering insights with developer communities.
        </p>

        <div class="social-wrap">
          <SocialLinks />
        </div>

        <div class="intro-actions">
          <a href="/about" class="btn btn-primary">More About Me →</a>
          <a href="/projects" class="btn btn-outline">View Projects</a>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ================= TALKS PREVIEW ================= -->
<section class="section surface-alt">
  <div class="container">
    <div class="section-head">
      <span class="section-eyebrow">Community &amp; Sharing</span>
      <h2 class="section-title">Talks</h2>
      <p class="section-desc">
        Tech talks, workshops, meetups, and community sharing sessions.
      </p>
    </div>

    <TalksBoard compact={true} />

    <div class="section-more">
      <a href="/talks" class="btn btn-outline">Explore All Talks →</a>
    </div>
  </div>
</section>

<!-- ================= SERVICES ================= -->
<section class="section">
  <div class="container">
    <div class="section-head">
      <span class="section-eyebrow">What I Do</span>
      <h2 class="section-title">My Services</h2>
    </div>

    <div class="services-grid">
      {#each SERVICES as service}
        <article class="service-card">
          <div class="service-icon">
            <ServiceIcon name={service.icon} />
          </div>
          <h3>{service.title}</h3>
          <p>{service.description}</p>
        </article>
      {/each}
    </div>
  </div>
</section>

<!-- ================= QUOTES BAND ================= -->
<section class="section band-dark">
  <div class="band-bg" style="background-image: url('{SITE.quotesBg}');"></div>
  <div class="band-overlay"></div>

  <div class="container band-inner">
    <div class="section-head section-head-light">
      <div class="quote-mark" aria-hidden="true">“</div>
      <h2 class="section-title">Quotes</h2>
    </div>

    <div class="quote-slider">
      <blockquote class="quote-slide">
        <p class="quote-text">"{QUOTES[quoteIndex].text}"</p>
        <footer class="quote-author">
          <strong>{QUOTES[quoteIndex].author}</strong>
          <span>{QUOTES[quoteIndex].subtitle}</span>
        </footer>
      </blockquote>

      <div class="quote-controls">
        <button type="button" class="quote-nav" onclick={prevQuote} aria-label="Previous quote">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6" /></svg>
        </button>
        <div class="quote-dots" role="group" aria-label="Quotes">
          {#each QUOTES as _, i}
            <button
              type="button"
              class={['quote-dot', { active: i === quoteIndex }]}
              aria-pressed={i === quoteIndex}
              onclick={() => (quoteIndex = i)}
              aria-label="Quote {i + 1}"
            ></button>
          {/each}
        </div>
        <button type="button" class="quote-nav" onclick={nextQuote} aria-label="Next quote">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      </div>
    </div>
  </div>
</section>

<style>
  .hero-banner {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    background: #111214;
    color: #ffffff;
    padding: 96px 0 88px;
  }

  .hero-bg {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    transform: scale(1.04);
    filter: saturate(0.85);
  }

  .hero-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(13, 14, 16, 0.72) 0%,
      rgba(13, 14, 16, 0.58) 50%,
      rgba(13, 14, 16, 0.88) 100%
    );
  }

  .hero-grid-pattern {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(196, 155, 102, 0.18) 1px, transparent 1px);
    background-size: 32px 32px;
    mask-image: radial-gradient(circle at center, black 25%, transparent 78%);
    pointer-events: none;
  }

  .hero-content {
    position: relative;
    z-index: 3;
    text-align: center;
    max-width: 820px;
    pointer-events: none;
  }

  .hero-badge,
  .hero-title,
  .hero-subtitle,
  .hero-cta {
    pointer-events: auto;
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 7px 16px;
    border-radius: var(--radius-pill);
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(10px);
    font-size: 13px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.9);
    margin-bottom: 24px;
  }

  .pulse-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #34d399;
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.65);
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.65); }
    70% { box-shadow: 0 0 0 9px rgba(52, 211, 153, 0); }
    100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
  }

  .hero-title {
    font-size: clamp(2.6rem, 6vw, 4.7rem);
    font-weight: 700;
    letter-spacing: -0.03em;
    margin-bottom: 18px;
    color: #ffffff;
  }

  .hero-subtitle {
    font-family: var(--font-display);
    font-size: clamp(1.3rem, 3vw, 2rem);
    font-weight: 500;
    color: rgba(255, 255, 255, 0.82);
    margin-bottom: 36px;
    min-height: 2.6rem;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .hero-rotator {
    color: var(--accent);
    font-weight: 700;
  }

  .hero-cursor {
    display: inline-block;
    width: 2px;
    height: 1.1em;
    background: var(--accent);
    animation: blink 0.9s steps(2) infinite;
  }

  @keyframes blink {
    50% { opacity: 0; }
  }

  .hero-cta {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    flex-wrap: wrap;
  }

  .hero-banner:has(:global(.action-pill)) .scroll-indicator {
    opacity: 0;
    pointer-events: none;
  }

  .scroll-indicator {
    transition: opacity 0.2s ease;
    position: absolute;
    bottom: 28px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2;
    width: 26px;
    height: 42px;
    border-radius: 20px;
    border: 2px solid rgba(255, 255, 255, 0.35);
    display: flex;
    justify-content: center;
    padding-top: 7px;
  }

  .scroll-mouse {
    width: 4px;
    height: 8px;
    border-radius: 4px;
    background: var(--accent);
    animation: scrollWheel 1.8s infinite;
  }

  @keyframes scrollWheel {
    0% { transform: translateY(0); opacity: 1; }
    100% { transform: translateY(12px); opacity: 0; }
  }

  .intro-grid {
    display: grid;
    grid-template-columns: 0.9fr 1.15fr;
    gap: 60px;
    align-items: center;
  }

  .portrait-frame {
    position: relative;
    border-radius: var(--radius-lg);
  }

  .portrait-frame::before {
    content: '';
    position: absolute;
    inset: 16px -16px -16px 16px;
    border-radius: var(--radius-lg);
    border: 2px solid var(--accent-border);
    z-index: 0;
  }

  .portrait-frame img {
    position: relative;
    z-index: 1;
    width: 100%;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    object-fit: cover;
    aspect-ratio: 4 / 5;
  }

  .portrait-badge {
    position: absolute;
    right: -12px;
    bottom: 22px;
    z-index: 2;
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: var(--shadow-md);
    border-radius: var(--radius-md);
    padding: 14px 18px;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .portrait-badge-num {
    font-family: var(--font-display);
    font-size: 26px;
    font-weight: 700;
    color: var(--accent);
    line-height: 1;
  }

  .portrait-badge-label {
    font-size: 12.5px;
    line-height: 1.3;
    color: var(--text-muted);
    max-width: 90px;
  }

  .lead-text {
    font-size: 16.5px;
    margin-bottom: 14px;
  }

  .lead-text strong {
    color: var(--accent);
  }

  .body-text {
    font-size: 15px;
    color: var(--text-muted);
    margin-bottom: 24px;
  }

  .social-wrap {
    margin-bottom: 28px;
  }

  .intro-actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }

  .section-more {
    text-align: center;
    margin-top: 32px;
  }

  .services-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
  }

  .service-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 28px 26px;
    transition: transform var(--transition), border-color var(--transition), box-shadow var(--transition);
  }

  .service-card:hover {
    transform: translateY(-4px);
    border-color: var(--accent-border);
    box-shadow: var(--shadow-md);
  }

  .service-icon {
    width: 46px;
    height: 46px;
    border-radius: 12px;
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    color: var(--accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
    transition: background var(--transition), color var(--transition), border-color var(--transition);
  }

  .service-card:hover .service-icon {
    background: var(--accent);
    border-color: var(--accent);
    color: #111214;
  }

  .service-card h3 {
    font-size: 18px;
    margin-bottom: 10px;
    color: var(--text);
  }

  .service-card p {
    font-size: 14.5px;
    color: var(--text-muted);
  }

  .quote-mark {
    font-family: Georgia, serif;
    font-size: 62px;
    line-height: 0.6;
    color: var(--accent);
    margin-bottom: 12px;
  }

  .quote-slider {
    max-width: 780px;
    margin: 0 auto;
    text-align: center;
  }

  .quote-text {
    font-size: clamp(1.1rem, 2.2vw, 1.4rem);
    line-height: 1.75;
    color: rgba(255, 255, 255, 0.92);
    font-style: italic;
    margin-bottom: 22px;
  }

  .quote-author strong {
    display: block;
    font-family: var(--font-display);
    font-size: 17px;
    color: var(--accent);
  }

  .quote-author span {
    font-size: 13px;
    color: #a1a6b2;
  }

  .quote-controls {
    margin-top: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
  }

  .quote-nav {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.06);
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .quote-dots {
    display: flex;
    gap: 8px;
  }

  .quote-dot {
    width: 9px;
    height: 9px;
    border-radius: 99px;
    border: none;
    background: rgba(255, 255, 255, 0.26);
    cursor: pointer;
    transition: all var(--transition);
  }

  .quote-dot.active {
    width: 26px;
    background: var(--accent);
  }

  @media (max-width: 960px) {
    .intro-grid {
      grid-template-columns: 1fr;
      gap: 40px;
    }

    .portrait-frame {
      max-width: 380px;
      margin: 0 auto;
    }

    .services-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 640px) {
    .hero-banner {
      padding: 100px 0 88px;
    }

    .services-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
