<script lang="ts">
  import { onMount } from 'svelte';
  import { SITE } from '$lib/data/profile';
  import SocialLinks from '$lib/components/SocialLinks.svelte';
  import Seo from '$lib/components/Seo.svelte';

  let name = $state('');
  let email = $state('');
  let subject = $state('');
  let message = $state('');
  let botField = $state('');
  let isSubmitting = $state(false);
  let statusText = $state('');
  let isError = $state(false);
  let emailInput = $state<HTMLInputElement | null>(null);

  onMount(() => {
    const paramSubject = new URLSearchParams(window.location.search).get('subject')?.trim();
    if (paramSubject && !subject) {
      subject = paramSubject;
    }
  });

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      isError = true;
      statusText = 'Please fill in Name, Email, and Message.';
      return;
    }

    if (emailInput && !emailInput.checkValidity()) {
      isError = true;
      statusText = 'Please enter a valid email address.';
      emailInput.focus();
      return;
    }

    isSubmitting = true;
    isError = false;
    statusText = 'Sending message...';

    const payload = new URLSearchParams({
      'form-name': 'contact',
      'bot-field': botField,
      name: trimmedName,
      email: trimmedEmail,
      subject: subject.trim() || `Hello from ${trimmedName}`,
      message: trimmedMessage
    });

    try {
      const res = await fetch('/__forms.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: payload.toString()
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      name = '';
      email = '';
      subject = '';
      message = '';
      botField = '';
      isError = false;
      statusText = 'Thank you! Your message has been sent.';
    } catch {
      isError = true;
      statusText = `Could not send message right now. Please try again or email ${SITE.email} directly.`;
    } finally {
      isSubmitting = false;
    }
  }
</script>

<Seo
  title="Contact - {SITE.shortName}"
  description="Get in touch with {SITE.name} for web engineering, DevOps consultation, or speaking invitations."
  path="/contact"
/>

<section class="page-section">
  <div class="container">
    <div class="page-header">
      <span class="section-eyebrow">Let's Collaborate</span>
      <h1 class="page-title">Get In Touch</h1>
      <p class="page-lead">
        Have a project, server architecture challenge, or community event invitation? Send a message or reach out directly.
      </p>
    </div>

    <div class="contact-layout">
      <div class="contact-info-col">
        <div class="contact-card contact-card-row">
          <div class="contact-icon-tile">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity="0.14" stroke="none" />
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
              <path d="m3.6 6.4 8.4 6.2 8.4-6.2" />
            </svg>
          </div>
          <div>
            <span class="contact-label">Email</span>
            <a href="mailto:{SITE.email}">{SITE.email}</a>
          </div>
        </div>

        <div class="contact-card contact-card-row">
          <div class="contact-icon-tile">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" fill="currentColor" fill-opacity="0.14" stroke="none" />
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
            </svg>
          </div>
          <div>
            <span class="contact-label">Phone</span>
            <a href={SITE.phoneHref}>{SITE.phone}</a>
          </div>
        </div>

        <div class="contact-card contact-card-row">
          <div class="contact-icon-tile">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" fill="currentColor" fill-opacity="0.14" stroke="none" />
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <div>
            <span class="contact-label">Location</span>
            <p>{SITE.address}</p>
          </div>
        </div>

        <div class="social-block">
          <span class="contact-label">Elsewhere</span>
          <SocialLinks />
        </div>
      </div>

      <form class="contact-form" name="contact" method="POST" onsubmit={handleSubmit}>
        <input type="hidden" name="form-name" value="contact" />
        <div class="honeypot" aria-hidden="true">
          <label for="formBotField">Leave this field empty</label>
          <input id="formBotField" name="bot-field" type="text" bind:value={botField} tabindex="-1" autocomplete="off" />
        </div>

        <div class="form-row">
          <div class="form-field">
            <label for="formName">Name *</label>
            <input id="formName" name="name" type="text" bind:value={name} placeholder="Your name" required />
          </div>
          <div class="form-field">
            <label for="formEmail">Email *</label>
            <input
              bind:this={emailInput}
              id="formEmail"
              name="email"
              type="email"
              bind:value={email}
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div class="form-field">
          <label for="formSubject">Subject</label>
          <input id="formSubject" name="subject" type="text" bind:value={subject} placeholder="Project inquiry, event invitation, or consultation" />
        </div>

        <div class="form-field">
          <label for="formMessage">Message *</label>
          <textarea id="formMessage" name="message" rows="5" bind:value={message} placeholder="Tell me about your project or event..." required></textarea>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary btn-lg" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </button>
          {#if statusText}
            <span class={['form-status', { error: isError }]} role="status">{statusText}</span>
          {/if}
        </div>
      </form>
    </div>
  </div>
</section>

<style>
  .contact-layout {
    display: grid;
    grid-template-columns: 0.85fr 1.35fr;
    gap: 32px;
    align-items: start;
  }

  .contact-info-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .contact-card,
  .social-block {
    padding: 20px 22px;
    border-radius: var(--radius-md);
    background: var(--surface);
    border: 1px solid var(--border);
  }

  .contact-card-row {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .contact-icon-tile {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    color: var(--accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .contact-label {
    display: block;
    font-family: var(--font-mono);
    font-size: 11.5px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--accent);
    margin-bottom: 6px;
  }

  .contact-card a,
  .contact-card p {
    font-size: 15.5px;
    font-weight: 500;
  }

  .contact-card a:hover {
    color: var(--accent);
  }

  .contact-form {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 30px;
  }

  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .form-field {
    margin-bottom: 18px;
  }

  .form-field label {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-muted);
    margin-bottom: 7px;
  }

  .form-field input,
  .form-field textarea {
    width: 100%;
    padding: 12px 15px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--bg-alt);
    color: var(--text);
    font-size: 14.5px;
    outline: none;
    transition: border-color var(--transition);
  }

  .form-field input:focus,
  .form-field textarea:focus {
    border-color: var(--accent);
  }

  .form-field textarea {
    resize: vertical;
  }

  .form-actions {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }

  .honeypot {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
    overflow: hidden;
  }

  .contact-form button:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .form-status {
    font-size: 13.5px;
    color: #059669;
  }

  :global([data-theme='dark']) .form-status {
    color: #34d399;
  }

  .form-status.error {
    color: #ef4444;
  }

  @media (max-width: 900px) {
    .contact-layout,
    .form-row {
      grid-template-columns: 1fr;
    }
  }
</style>
