<script lang="ts">
  import { INNER_ORBIT_TECH, OUTER_ORBIT_TECH } from '$lib/data/techStack';
  import TechBrandIcon from '$lib/components/TechBrandIcon.svelte';

  interface Props {
    mode?: 'orbit' | 'marquee';
  }

  let { mode = 'orbit' }: Props = $props();

  const outerMarquee = [...OUTER_ORBIT_TECH, ...OUTER_ORBIT_TECH];
  const innerMarquee = [...INNER_ORBIT_TECH, ...INNER_ORBIT_TECH];
</script>

{#if mode === 'orbit'}
  <div class="orbit-stage" aria-label="Core tech stack orbit">
    <div class="orbit-ambient" aria-hidden="true"></div>

    <div class="orbit-center">
      <!-- Outer ring: Cloud & Infrastructure (counter-clockwise) -->
      <div class="orbit-ring orbit-ring-outer">
        <div class="orbit-track" aria-hidden="true"></div>
        <span class="orbit-spark" style="--start: 135deg;" aria-hidden="true"></span>
        <span class="orbit-spark" style="--start: 315deg;" aria-hidden="true"></span>

        {#each OUTER_ORBIT_TECH as item, idx (item.id)}
          <div
            class="orbit-slot"
            style="--start: {item.angle}deg; --brand-accent: {item.accent};"
          >
            <div
              class="orbit-float"
              style="--float-delay: -{idx * 0.72}s; --float-dur: {4.8 + (idx % 3) * 0.6}s;"
            >
              <button
                type="button"
                class="orbit-node orbit-node-outer"
                aria-label="{item.name} ({item.category})"
              >
                <span
                  class="orbit-icon-wrap"
                  style="transform: scale({item.opticalScale ?? 1});"
                >
                  <TechBrandIcon id={item.id} size={20} />
                </span>
                <span class="orbit-tooltip" aria-hidden="true">
                  <span class="tooltip-dot"></span>
                  <span>{item.name}</span>
                </span>
              </button>
            </div>
          </div>
        {/each}
      </div>

      <!-- Inner ring: AI & Languages (clockwise) -->
      <div class="orbit-ring orbit-ring-inner">
        <div class="orbit-track" aria-hidden="true"></div>
        <span class="orbit-spark" style="--start: 50deg;" aria-hidden="true"></span>
        <span class="orbit-spark" style="--start: 230deg;" aria-hidden="true"></span>

        {#each INNER_ORBIT_TECH as item, idx (item.id)}
          <div
            class="orbit-slot"
            style="--start: {item.angle}deg; --brand-accent: {item.accent};"
          >
            <div
              class="orbit-float"
              style="--float-delay: -{idx * 0.85}s; --float-dur: {5 + (idx % 3) * 0.5}s;"
            >
              <button
                type="button"
                class="orbit-node orbit-node-inner"
                aria-label="{item.name} ({item.category})"
              >
                <span
                  class="orbit-icon-wrap"
                  style="transform: scale({item.opticalScale ?? 1});"
                >
                  <TechBrandIcon id={item.id} size={22} />
                </span>
                <span class="orbit-tooltip" aria-hidden="true">
                  <span class="tooltip-dot"></span>
                  <span>{item.name}</span>
                </span>
              </button>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </div>
{:else}
  <div class="tech-marquee" aria-label="Core tech stack">
    <div class="marquee-row">
      <div class="marquee-line" aria-hidden="true"></div>
      <div class="marquee-track marquee-left">
        {#each outerMarquee as item, idx (`outer-${item.id}-${idx}`)}
          <div
            class="marquee-chip"
            style="--brand-accent: {item.accent};"
            title={item.name}
            role="img"
            aria-label="{item.name} ({item.category})"
            aria-hidden={idx >= OUTER_ORBIT_TECH.length ? 'true' : undefined}
          >
            <span class="orbit-icon-wrap" style="transform: scale({item.opticalScale ?? 1});">
              <TechBrandIcon id={item.id} size={19} />
            </span>
          </div>
        {/each}
      </div>
    </div>

    <div class="marquee-row">
      <div class="marquee-line" aria-hidden="true"></div>
      <div class="marquee-track marquee-right">
        {#each innerMarquee as item, idx (`inner-${item.id}-${idx}`)}
          <div
            class="marquee-chip"
            style="--brand-accent: {item.accent};"
            title={item.name}
            role="img"
            aria-label="{item.name} ({item.category})"
            aria-hidden={idx >= INNER_ORBIT_TECH.length ? 'true' : undefined}
          >
            <span class="orbit-icon-wrap" style="transform: scale({item.opticalScale ?? 1});">
              <TechBrandIcon id={item.id} size={19} />
            </span>
          </div>
        {/each}
      </div>
    </div>
  </div>
{/if}

<style>
  /* ---------------- Desktop & Tablet Orbital Stage ---------------- */
  .orbit-stage {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
    overflow: hidden;

    --rx-inner: 425px;
    --ry-inner: 248px;
    --rx-outer: 575px;
    --ry-outer: 312px;
    --node-inner: 46px;
    --node-outer: 42px;
  }

  .orbit-ambient {
    position: absolute;
    left: 50%;
    top: calc(50% + 4px);
    width: min(92vw, 960px);
    height: min(76vh, 560px);
    transform: translate(-50%, -50%);
    background: radial-gradient(
      ellipse at center,
      rgba(196, 155, 102, 0.14) 0%,
      rgba(196, 155, 102, 0.05) 38%,
      transparent 72%
    );
    pointer-events: none;
  }

  .orbit-center {
    position: absolute;
    left: 50%;
    top: calc(50% + 4px);
    width: 0;
    height: 0;
  }

  .orbit-ring {
    position: absolute;
    left: 0;
    top: 0;
    --orbit-angle: 0deg;
  }

  .orbit-ring-outer {
    --rx: var(--rx-outer);
    --ry: var(--ry-outer);
    animation: hero-orbit-ccw 76s linear infinite;
  }

  .orbit-ring-inner {
    --rx: var(--rx-inner);
    --ry: var(--ry-inner);
    animation: hero-orbit-cw 54s linear infinite;
  }

  .orbit-ring:has(.orbit-node:hover),
  .orbit-ring:has(.orbit-node:focus-visible) {
    animation-play-state: paused;
  }

  .orbit-track {
    position: absolute;
    left: 0;
    top: 0;
    width: calc(var(--rx) * 2);
    height: calc(var(--ry) * 2);
    transform: translate(-50%, -50%);
    border-radius: 50%;
    pointer-events: none;
  }

  .orbit-ring-outer .orbit-track {
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: inset 0 0 60px rgba(196, 155, 102, 0.03);
  }

  .orbit-ring-inner .orbit-track {
    border: 1px dashed rgba(196, 155, 102, 0.2);
  }

  .orbit-spark {
    position: absolute;
    left: 0;
    top: 0;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #e8c798;
    box-shadow:
      0 0 8px 2px rgba(232, 199, 152, 0.72),
      0 0 18px 4px rgba(196, 155, 102, 0.34);
    transform: translate(
      calc(-50% + cos(calc(var(--orbit-angle) + var(--start))) * var(--rx)),
      calc(-50% + sin(calc(var(--orbit-angle) + var(--start))) * var(--ry))
    );
    pointer-events: none;
  }

  .orbit-slot {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 2;
    transform: translate(
      calc(-50% + cos(calc(var(--orbit-angle) + var(--start))) * var(--rx)),
      calc(-50% + sin(calc(var(--orbit-angle) + var(--start))) * var(--ry))
    );
  }

  .orbit-slot:has(.orbit-node:hover),
  .orbit-slot:has(.orbit-node:focus-visible) {
    z-index: 20;
  }

  .orbit-float {
    animation: orbit-bob var(--float-dur, 5.2s) ease-in-out var(--float-delay, 0s) infinite;
  }

  .orbit-node {
    position: relative;
    padding: 0;
    font: inherit;
    color: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 14px;
    background: rgba(18, 20, 25, 0.76);
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow:
      0 10px 26px rgba(0, 0, 0, 0.42),
      inset 0 1px 0 rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    pointer-events: auto;
    cursor: default;
    outline: none;
    opacity: 0.94;
    transition:
      transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
      border-color 0.28s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1),
      background 0.28s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.28s ease;
  }

  .orbit-node::before {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    background: radial-gradient(
      circle at 50% 45%,
      color-mix(in srgb, var(--brand-accent) 26%, transparent) 0%,
      transparent 72%
    );
    opacity: 0.65;
    pointer-events: none;
    transition: opacity 0.28s ease;
  }

  .orbit-node-inner {
    width: var(--node-inner);
    height: var(--node-inner);
  }

  .orbit-node-outer {
    width: var(--node-outer);
    height: var(--node-outer);
    border-radius: 13px;
    opacity: 0.88;
  }

  .orbit-node:hover,
  .orbit-node:focus-visible {
    transform: scale(1.16);
    opacity: 1;
    background: rgba(24, 27, 34, 0.92);
    border-color: color-mix(in srgb, var(--brand-accent) 68%, rgba(255, 255, 255, 0.25));
    box-shadow:
      0 14px 32px rgba(0, 0, 0, 0.56),
      0 0 24px color-mix(in srgb, var(--brand-accent) 34%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }

  .orbit-node:hover::before,
  .orbit-node:focus-visible::before {
    opacity: 1;
  }

  .orbit-icon-wrap {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .orbit-tooltip {
    position: absolute;
    top: calc(100% + 9px);
    left: 50%;
    transform: translateX(-50%) translateY(-4px);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(15, 17, 22, 0.94);
    border: 1px solid color-mix(in srgb, var(--brand-accent) 42%, rgba(255, 255, 255, 0.14));
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.48);
    backdrop-filter: blur(8px);
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    color: #f3f4f6;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transition:
      opacity 0.2s ease,
      transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .tooltip-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--brand-accent);
    box-shadow: 0 0 8px var(--brand-accent);
    flex-shrink: 0;
  }

  .orbit-node:hover .orbit-tooltip,
  .orbit-node:focus-visible .orbit-tooltip {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }

  @keyframes hero-orbit-cw {
    from {
      --orbit-angle: 0deg;
    }
    to {
      --orbit-angle: 360deg;
    }
  }

  @keyframes hero-orbit-ccw {
    from {
      --orbit-angle: 0deg;
    }
    to {
      --orbit-angle: -360deg;
    }
  }

  @keyframes orbit-bob {
    0%,
    100% {
      transform: translateY(-2px);
    }
    50% {
      transform: translateY(2px);
    }
  }

  @media (min-width: 1100px) and (max-width: 1379px) {
    .orbit-stage {
      --rx-inner: 405px;
      --ry-inner: 242px;
      --rx-outer: 548px;
      --ry-outer: 294px;
      --node-inner: 42px;
      --node-outer: 40px;
    }
  }

  @media (min-width: 900px) and (max-width: 1099px) {
    .orbit-stage {
      --rx-inner: min(335px, 34vw);
      --ry-inner: 205px;
      --rx-outer: min(445px, 44.5vw);
      --ry-outer: 268px;
      --node-inner: 42px;
      --node-outer: 40px;
    }
  }

  @media (min-width: 641px) and (max-width: 899px) {
    .orbit-stage {
      --rx-inner: min(275px, 35.5vw);
      --ry-inner: 235px;
      --rx-outer: min(342px, 44.5vw);
      --ry-outer: 328px;
      --node-inner: 42px;
      --node-outer: 38px;
    }
  }

  /* ---------------- Mobile Dual Marquee Strip ---------------- */
  .tech-marquee {
    display: none;
    pointer-events: auto;
  }

  @media (max-width: 640px) {
    .orbit-stage {
      display: none;
    }

    .tech-marquee {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 30px auto 0;
      width: 100%;
      max-width: 390px;
      overflow: hidden;
      mask-image: linear-gradient(90deg, transparent, black 12%, black 88%, transparent);
      -webkit-mask-image: linear-gradient(90deg, transparent, black 12%, black 88%, transparent);
    }

    .marquee-row {
      position: relative;
      overflow: hidden;
      padding: 4px 0;
    }

    .marquee-line {
      position: absolute;
      left: 0;
      right: 0;
      top: 50%;
      height: 1px;
      border-top: 1px dashed rgba(196, 155, 102, 0.22);
      transform: translateY(-50%);
      pointer-events: none;
    }

    .marquee-track {
      position: relative;
      z-index: 1;
      display: flex;
      width: max-content;
      gap: 10px;
      padding-right: 10px;
    }

    .marquee-left {
      animation: marquee-scroll-left 28s linear infinite;
    }

    .marquee-right {
      animation: marquee-scroll-right 24s linear infinite;
    }

    .marquee-row:hover .marquee-track {
      animation-play-state: paused;
    }

    .marquee-chip {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(18, 20, 25, 0.8);
      border: 1px solid color-mix(in srgb, var(--brand-accent) 26%, rgba(255, 255, 255, 0.12));
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }

    @keyframes marquee-scroll-left {
      from {
        transform: translateX(0);
      }
      to {
        transform: translateX(-50%);
      }
    }

    @keyframes marquee-scroll-right {
      from {
        transform: translateX(-50%);
      }
      to {
        transform: translateX(0);
      }
    }
  }

  /* ---------------- Reduced Motion ---------------- */
  @media (prefers-reduced-motion: reduce) {
    .orbit-ring-outer,
    .orbit-ring-inner,
    .orbit-float,
    .marquee-left,
    .marquee-right {
      animation: none;
    }
  }
</style>
