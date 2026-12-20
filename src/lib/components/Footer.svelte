<script lang="ts">
  import { SITE } from '$lib/data/profile';
  const year = new Date().getFullYear();
</script>

<footer class="site-footer">
  <div class="container footer-inner">
    <nav class="footer-links" aria-label="Footer Navigation">
      <a href="/about">About</a>
      <a href="/projects">Projects</a>
      <a href="/events">Events</a>
      <a href="/contact">Contact</a>
    </nav>
    <p class="footer-copy">
      &copy; {year} {SITE.name}. All rights reserved.
    </p>
  </div>
</footer>

<style>
  .site-footer {
    border-top: 1px solid var(--border);
    padding: 36px 0;
    background: var(--bg);
  }

  .footer-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .footer-links {
    display: flex;
    gap: 22px;
    font-size: 14px;
    font-weight: 500;
    color: var(--text);
  }

  .footer-links a:hover {
    color: var(--accent);
  }

  .footer-copy {
    font-size: 13.5px;
    color: var(--text-subtle);
  }
</style>
