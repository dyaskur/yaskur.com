<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import { SITE } from '$lib/data/profile';

  const navItems = [
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/talks', label: 'Talks' },
    { href: '/contact', label: 'Contact' }
  ];

  let isDark = $state(false);
  let mobileDialog = $state<HTMLDialogElement | null>(null);
  let menuBtn = $state<HTMLButtonElement | null>(null);
  let mobileOpen = $state(false);

  onMount(() => {
    isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  });

  function toggleTheme() {
    isDark = !isDark;
    const next = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('yaskur-theme', next);
    } catch {}
  }

  function isActive(href: string, pathname: string) {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function openMobileMenu() {
    if (!mobileDialog || mobileDialog.open) return;
    mobileOpen = true;
    mobileDialog.showModal();
  }

  function closeMobileMenu() {
    if (mobileDialog?.open) {
      mobileDialog.close();
    }
  }

  function handleDialogClose() {
    mobileOpen = false;
    menuBtn?.focus();
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === mobileDialog) {
      closeMobileMenu();
    }
  }
</script>

<header class="site-header">
  <div class="container header-grid">
    <!-- Left: Circular Avatar -->
    <div class="header-left">
      <a href="/" class="avatar-link" aria-label="Home - {SITE.shortName}">
        <img src={SITE.avatarSmall} alt={SITE.name} width="40" height="40" />
      </a>
    </div>

    <!-- Center: Floating Pill Nav -->
    <div class="header-center">
      <nav class="pill-nav" aria-label="Primary Navigation">
        <ul>
          {#each navItems as item}
            <li>
              <a
                href={item.href}
                class={{ active: isActive(item.href, $page.url.pathname) }}
                aria-current={isActive(item.href, $page.url.pathname) ? 'page' : undefined}
              >
                {item.label}
                {#if isActive(item.href, $page.url.pathname)}
                  <span class="active-glow" aria-hidden="true"></span>
                {/if}
              </a>
            </li>
          {/each}
        </ul>
      </nav>
    </div>

    <!-- Right: Mobile Menu Button + Circular Theme Toggle -->
    <div class="header-right">
      <button
        bind:this={menuBtn}
        type="button"
        class="mobile-menu-btn"
        onclick={openMobileMenu}
        aria-expanded={mobileOpen}
        aria-haspopup="dialog"
        aria-label="Open navigation menu"
      >
        <span>Menu</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <button
        type="button"
        class="theme-circle-btn"
        onclick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-pressed={isDark}
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {#if isDark}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" /><path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" /><path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
          </svg>
        {:else}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        {/if}
      </button>
    </div>
  </div>
</header>

<!-- Native Mobile Navigation Dialog (focus trap, Escape & focus restore built-in) -->
<dialog
  bind:this={mobileDialog}
  class="mobile-dialog"
  aria-label="Navigation menu"
  onclose={handleDialogClose}
  onclick={handleBackdropClick}
>
  <div class="mobile-sheet">
    <div class="mobile-sheet-head">
      <span>Navigation</span>
      <button
        type="button"
        class="mobile-close"
        onclick={closeMobileMenu}
        aria-label="Close navigation menu"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
    <nav class="mobile-sheet-nav" aria-label="Mobile Navigation">
      <a href="/" class={{ active: $page.url.pathname === '/' }} onclick={closeMobileMenu}>Home</a>
      {#each navItems as item}
        <a
          href={item.href}
          class={{ active: isActive(item.href, $page.url.pathname) }}
          onclick={closeMobileMenu}
        >
          {item.label}
        </a>
      {/each}
    </nav>
  </div>
</dialog>

<style>
  .site-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
    padding: 18px 0;
    pointer-events: none;
  }

  .header-grid {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .header-left,
  .header-right {
    display: flex;
    align-items: center;
    flex: 1;
    pointer-events: auto;
  }

  .header-right {
    justify-content: flex-end;
    gap: 10px;
  }

  .header-center {
    display: flex;
    justify-content: center;
    pointer-events: auto;
  }

  .avatar-link {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    padding: 2px;
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(24, 24, 27, 0.08);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    backdrop-filter: blur(12px);
    overflow: hidden;
    display: block;
    transition: transform var(--transition), border-color var(--transition);
  }

  :global([data-theme='dark']) .avatar-link {
    background: rgba(39, 39, 42, 0.9);
    border-color: rgba(255, 255, 255, 0.12);
  }

  .avatar-link:hover {
    transform: scale(1.06);
    border-color: var(--accent);
  }

  .avatar-link img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
  }

  .pill-nav ul {
    list-style: none;
    display: flex;
    align-items: center;
    padding: 0 10px;
    border-radius: var(--radius-pill);
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(24, 24, 27, 0.08);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }

  :global([data-theme='dark']) .pill-nav ul {
    background: rgba(32, 34, 40, 0.88);
    border-color: rgba(255, 255, 255, 0.12);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  }

  .pill-nav a {
    position: relative;
    display: block;
    padding: 10px 15px;
    font-size: 14px;
    font-weight: 500;
    color: #27272a;
    transition: color var(--transition);
  }

  :global([data-theme='dark']) .pill-nav a {
    color: #e4e4e7;
  }

  .pill-nav a:hover,
  .pill-nav a.active {
    color: var(--accent);
  }

  .active-glow {
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: -1px;
    height: 2px;
    background: linear-gradient(90deg, transparent, var(--accent), transparent);
  }

  .theme-circle-btn,
  .mobile-menu-btn {
    height: 40px;
    border-radius: var(--radius-pill);
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(24, 24, 27, 0.08);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(12px);
    color: #27272a;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: color var(--transition), border-color var(--transition), transform var(--transition);
  }

  :global([data-theme='dark']) .theme-circle-btn,
  :global([data-theme='dark']) .mobile-menu-btn {
    background: rgba(32, 34, 40, 0.88);
    border-color: rgba(255, 255, 255, 0.12);
    color: #e4e4e7;
  }

  .theme-circle-btn {
    width: 40px;
  }

  .theme-circle-btn:hover,
  .mobile-menu-btn:hover {
    color: var(--accent);
    border-color: var(--accent-border);
  }

  .mobile-menu-btn {
    display: none;
    padding: 0 16px;
    gap: 6px;
    font-size: 14px;
    font-weight: 500;
  }

  /* Native Mobile Dialog */
  .mobile-dialog {
    margin: 28px auto auto;
    padding: 0;
    border: none;
    background: transparent;
    width: calc(100% - 32px);
    max-width: 420px;
    overflow: visible;
    color: var(--text);
  }

  .mobile-dialog::backdrop {
    background: rgba(10, 11, 13, 0.65);
    backdrop-filter: blur(6px);
  }

  .mobile-sheet {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 22px;
    padding: 24px;
    box-shadow: var(--shadow-lg);
  }

  .mobile-sheet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-muted);
    margin-bottom: 14px;
  }

  .mobile-close {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .mobile-sheet-nav {
    display: flex;
    flex-direction: column;
  }

  .mobile-sheet-nav a {
    padding: 13px 4px;
    border-top: 1px solid var(--border);
    font-size: 16px;
    font-weight: 500;
    color: var(--text);
  }

  .mobile-sheet-nav a:first-child {
    border-top: none;
  }

  .mobile-sheet-nav a.active,
  .mobile-sheet-nav a:hover {
    color: var(--accent);
  }

  @media (max-width: 768px) {
    .pill-nav {
      display: none;
    }

    .mobile-menu-btn {
      display: inline-flex;
    }
  }
</style>
