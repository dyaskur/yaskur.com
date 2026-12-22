<script lang="ts">
  import { SITE, EXPERIENCES, EDUCATION, SKILLS, SERVICES, SOCIALS } from '$lib/data/profile';
  import SocialLinks from '$lib/components/SocialLinks.svelte';
  import ServiceIcon from '$lib/components/ServiceIcon.svelte';
  import Seo from '$lib/components/Seo.svelte';

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE.name,
    url: `${SITE.url}/about`,
    image: `${SITE.url}${SITE.avatar}`,
    jobTitle: 'Software Engineer & DevOps',
    sameAs: SOCIALS.map((s) => s.url)
  };
</script>

<Seo
  title="About - {SITE.shortName}"
  description="About {SITE.name}, a software engineer and DevOps practitioner with 10+ years of experience building web systems and cloud infrastructure."
  path="/about"
  type="profile"
  jsonLd={personJsonLd}
/>

<section class="page-section">
  <div class="container">
    <div class="about-hero">
      <div>
        <span class="section-eyebrow">About Me</span>
        <h1 class="page-title">I build practical software, keep production calm, and enjoy solving messy problems.</h1>
        <p class="lead-text">
          I'm <strong>{SITE.name}</strong>, a software engineer and DevOps practitioner with 10+ years of experience turning complex ideas into reliable, production-ready software. Whether it is replacing bloated SaaS tools with custom platforms, scaling high-traffic web apps, or hardening cloud servers, I focus on engineering that delivers measurable results.
        </p>
        <p class="body-text">
          My work spans backend engineering, full-stack web apps, Linux servers, cloud infrastructure, and security audits. Teammates know me as someone with slightly quirky ideas who stays unusually calm when production breaks. I still believe almost every stubborn problem has a clean, practical way out.
        </p>
        <p class="body-text">
          Outside client and company work, I build open-source tools like AICSbench, make apps for my own family (including Robaca, which helped my child learn to read), share notes with developer communities, and spend time with my pets.
        </p>

        <div class="about-meta">
          <span class="meta-chip">{SITE.location}</span>
          <span class="meta-chip">10+ Years Experience</span>
          <span class="meta-chip">Software Engineer &amp; DevOps</span>
        </div>

        <SocialLinks />

        <div class="about-actions">
          <a href="/contact" class="btn btn-primary">Let's Connect</a>
          <a href="/talks" class="btn btn-outline">Talks</a>
        </div>
      </div>

      <div class="portrait-col">
        <div class="portrait-card">
          <img src={SITE.avatar} alt={SITE.name} width="800" height="1000" />
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Resume Band -->
<section class="section band-dark">
  <div class="band-bg" style="background-image: url('{SITE.resumeBg}');"></div>
  <div class="band-overlay"></div>

  <div class="container band-inner">
    <div class="resume-grid">
      <div class="resume-card resume-experience">
        <h3>Experience</h3>
        <ul class="exp-timeline">
          {#each EXPERIENCES as exp}
            <li class="exp-item">
              <div class="exp-header">
                <div>
                  <h4>{exp.role}</h4>
                  <p class="exp-company">{exp.company}</p>
                </div>
                {#if exp.period || exp.location}
                  <div class="exp-meta mono">
                    {#if exp.period}<span>{exp.period}</span>{/if}
                    {#if exp.location}<span>{exp.location}</span>{/if}
                  </div>
                {/if}
              </div>

              <p class="exp-summary">{exp.summary}</p>

              {#if exp.highlights.length > 0}
                <ul class="exp-highlights">
                  {#each exp.highlights as item}
                    <li>{item}</li>
                  {/each}
                </ul>
              {/if}

              {#if exp.stack.length > 0}
                <div class="exp-stack" aria-label="Technologies used">
                  {#each exp.stack as tech}
                    <span class="exp-tag">{tech}</span>
                  {/each}
                </div>
              {/if}
            </li>
          {/each}
        </ul>
      </div>

      <div class="resume-card">
        <h3>Education</h3>
        <ul class="timeline-list">
          {#each EDUCATION as edu}
            <li>
              <h4>{edu.institution}</h4>
              <p>{edu.degree}</p>
            </li>
          {/each}
        </ul>
      </div>

      <div class="resume-card resume-skills">
        <h3>My Skills</h3>
        <div class="skills-list">
          {#each SKILLS as skill}
            <div class="skill-item">
              <div class="skill-top">
                <span>{skill.name}</span>
                <span class="mono">{skill.level}%</span>
              </div>
              <div class="skill-track">
                <div class="skill-bar" style="width: {skill.level}%;"></div>
              </div>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Services -->
<section class="section">
  <div class="container">
    <div class="section-head">
      <span class="section-eyebrow">What I Do</span>
      <h2 class="section-title">Services</h2>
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

<style>
  .about-hero {
    display: grid;
    grid-template-columns: 1.25fr 0.85fr;
    gap: 56px;
    align-items: start;
  }

  .lead-text {
    font-size: 16.5px;
    margin-bottom: 16px;
  }

  .lead-text strong {
    color: var(--accent);
  }

  .body-text {
    font-size: 15px;
    color: var(--text-muted);
    margin-bottom: 14px;
  }

  .about-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 22px;
    margin-bottom: 22px;
  }

  .meta-chip {
    padding: 6px 14px;
    border-radius: var(--radius-pill);
    background: var(--bg-alt);
    border: 1px solid var(--border);
    font-size: 13px;
    color: var(--text-muted);
  }

  .about-actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    margin-top: 26px;
  }

  .portrait-card {
    border-radius: var(--radius-lg);
    overflow: hidden;
    border: 1px solid var(--border);
    box-shadow: var(--shadow-lg);
    transform: rotate(2deg);
    transition: transform var(--transition);
  }

  .portrait-card:hover {
    transform: rotate(0deg);
  }

  .portrait-card img {
    width: 100%;
    aspect-ratio: 4 / 5;
    object-fit: cover;
  }

  .resume-grid {
    display: grid;
    grid-template-columns: 1fr 1.2fr;
    gap: 24px;
  }

  .resume-experience {
    grid-column: 1 / -1;
  }

  .exp-timeline {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 28px;
    position: relative;
    padding-left: 24px;
  }

  .exp-timeline::before {
    content: '';
    position: absolute;
    left: 5px;
    top: 8px;
    bottom: 8px;
    width: 1px;
    background: rgba(196, 155, 102, 0.32);
  }

  .exp-item {
    position: relative;
    padding-bottom: 28px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .exp-item:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }

  .exp-item::before {
    content: '';
    position: absolute;
    left: -24px;
    top: 6px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 0 4px rgba(196, 155, 102, 0.16);
  }

  .exp-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin-bottom: 10px;
  }

  .exp-header h4 {
    font-size: 18px;
    font-weight: 700;
    color: #ffffff;
    margin-bottom: 3px;
  }

  .exp-company {
    font-size: 14.5px;
    font-weight: 600;
    color: var(--accent);
  }

  .exp-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    font-size: 12px;
    color: #9aa0ae;
  }

  .exp-summary {
    font-size: 14.5px;
    color: #d4d7df;
    line-height: 1.65;
    max-width: 78ch;
    margin-bottom: 12px;
  }

  .exp-highlights {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 7px;
    margin-bottom: 16px;
  }

  .exp-highlights li {
    position: relative;
    padding-left: 16px;
    font-size: 14px;
    color: #b2b7c3;
    line-height: 1.6;
    max-width: 78ch;
  }

  .exp-highlights li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 9px;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: rgba(196, 155, 102, 0.85);
  }

  .exp-stack {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .exp-tag {
    font-family: var(--font-mono);
    font-size: 11.5px;
    padding: 4px 10px;
    border-radius: var(--radius-pill);
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.11);
    color: #d4d7df;
  }

  .resume-card {
    background: var(--dark-surface);
    border: 1px solid var(--dark-border);
    border-radius: var(--radius-lg);
    padding: 30px;
    backdrop-filter: blur(12px);
  }

  .resume-card h3 {
    font-size: 20px;
    color: #ffffff;
    padding-bottom: 14px;
    margin-bottom: 22px;
    border-bottom: 1px solid var(--dark-border);
  }

  .timeline-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 18px;
    position: relative;
    padding-left: 18px;
  }

  .timeline-list::before {
    content: '';
    position: absolute;
    left: 4px;
    top: 6px;
    bottom: 6px;
    width: 1px;
    background: rgba(196, 155, 102, 0.35);
  }

  .timeline-list li {
    position: relative;
  }

  .timeline-list li::before {
    content: '';
    position: absolute;
    left: -18px;
    top: 6px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--accent);
  }

  .timeline-list h4 {
    font-size: 15.5px;
    color: #ffffff;
    margin-bottom: 2px;
  }

  .timeline-list p {
    font-size: 13.5px;
    color: #a1a6b2;
  }

  .skills-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .skill-top {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
    margin-bottom: 8px;
    color: #f3f4f6;
  }

  .skill-top .mono {
    color: var(--accent);
    font-size: 13px;
  }

  .skill-track {
    width: 100%;
    height: 7px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }

  .skill-bar {
    height: 100%;
    border-radius: 99px;
    background: linear-gradient(90deg, var(--accent), #e3be8d);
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
  }

  .service-card p {
    font-size: 14.5px;
    color: var(--text-muted);
  }

  @media (max-width: 960px) {
    .about-hero {
      grid-template-columns: 1fr;
    }

    .portrait-col {
      max-width: 340px;
    }

    .resume-grid {
      grid-template-columns: 1fr;
    }

    .services-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 640px) {
    .resume-card {
      padding: 24px 20px;
    }

    .exp-timeline {
      padding-left: 20px;
    }

    .exp-item::before {
      left: -20px;
    }

    .services-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
