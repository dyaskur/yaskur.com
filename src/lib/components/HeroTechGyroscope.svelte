<script lang="ts">
  import { onMount } from 'svelte';
  import {
    GYRO_NODES,
    GYRO_FILTERS,
    type GyroFilter,
    type GyroNode,
    type TechIconId
  } from '$lib/data/techStack';
  import { heroStackState } from '$lib/stores/heroStack.svelte';
  import TechBrandIcon from '$lib/components/TechBrandIcon.svelte';

  interface Props {
    mode?: 'gyro' | 'dock';
  }

  let { mode = 'gyro' }: Props = $props();
  const uid = $props.id();

  interface ProjectedNode {
    x: number;
    y: number;
    scale: number;
    opacity: number;
    blur: number;
    zIndex: number;
    depth: number;
  }

  const nodeById = new Map<TechIconId, GyroNode>(GYRO_NODES.map((n) => [n.id, n]));

  function getRadii(w: number) {
    if (w >= 1380) {
      return { rxI: 425, ryI: 242, rxO: 565, ryO: 296, nodeI: 48, nodeO: 44 };
    }
    if (w >= 1100) {
      return { rxI: 405, ryI: 248, rxO: 535, ryO: 288, nodeI: 44, nodeO: 40 };
    }
    if (w >= 900) {
      return { rxI: 355, ryI: 206, rxO: 440, ryO: 256, nodeI: 42, nodeO: 38 };
    }
    return {
      rxI: Math.min(296, w * 0.388),
      ryI: 232,
      rxO: Math.min(350, w * 0.456),
      ryO: 316,
      nodeI: 40,
      nodeO: 36
    };
  }

  function projectNode(
    node: GyroNode,
    angleRad: number,
    tiltDeg: number,
    cx: number,
    cy: number,
    radii: ReturnType<typeof getRadii>
  ): ProjectedNode {
    const rx = node.plane === 'inner' ? radii.rxI : radii.rxO;
    const ry = node.plane === 'inner' ? radii.ryI : radii.ryO;
    const tiltRad = (tiltDeg * Math.PI) / 180;

    const ex = Math.cos(angleRad) * rx;
    const ey = Math.sin(angleRad) * ry;
    const x = cx + ex * Math.cos(tiltRad) - ey * Math.sin(tiltRad);
    const y = cy + ex * Math.sin(tiltRad) + ey * Math.cos(tiltRad);

    // Depth in [-1..1]: -1 is far top arc, +1 is near bottom arc
    const depth = Math.sin(angleRad);
    const t = (depth + 1) / 2;
    const scale = 0.84 + t * 0.24;
    const opacity = 0.66 + t * 0.34;
    const blur = depth < -0.35 ? Math.min(0.65, (-depth - 0.35) * 0.9) : 0;
    const zIndex = Math.round(10 + t * 10);

    return { x, y, scale, opacity, blur, zIndex, depth };
  }

  const initW = 1280;
  const initH = 800;
  const initRadii = getRadii(initW);

  let stageEl = $state<HTMLDivElement | null>(null);
  let stageW = $state(initW);
  let stageH = $state(initH);
  let innerTiltDeg = $state(12);
  let outerTiltDeg = $state(-12);

  let projected = $state<Record<TechIconId, ProjectedNode>>(
    Object.fromEntries(
      GYRO_NODES.map((n) => [
        n.id,
        projectNode(
          n,
          (n.angle * Math.PI) / 180,
          n.plane === 'inner' ? 12 : -12,
          initW / 2,
          initH / 2 + 3,
          initRadii
        )
      ])
    ) as Record<TechIconId, ProjectedNode>
  );

  let shockwaves = $state<{ key: number; x: number; y: number; accent: string }[]>([]);
  let waveCounter = 0;

  const radii = $derived(getRadii(stageW));
  const cx = $derived(stageW / 2);
  const cy = $derived(stageH / 2 + 3);

  const activeId = $derived(heroStackState.hoveredId ?? heroStackState.selectedId);
  const activeNode = $derived(activeId ? nodeById.get(activeId) ?? null : null);
  const selectedNode = $derived(
    heroStackState.selectedId ? nodeById.get(heroStackState.selectedId) ?? null : null
  );
  const activeFilter = $derived(heroStackState.activeFilter);

  const filteredMobileNodes = $derived(
    activeFilter === 'all' ? GYRO_NODES : GYRO_NODES.filter((n) => n.filterGroup === activeFilter)
  );

  const nodeViewModels = $derived(
    GYRO_NODES.map((node) => {
      const p = projected[node.id];
      const isHovered = heroStackState.hoveredId === node.id;
      const isSelected = heroStackState.selectedId === node.id;
      const matches = isMatchingFilter(node);
      const sizePx = node.plane === 'inner' ? radii.nodeI : radii.nodeO;
      return { node, p, isHovered, isSelected, matches, sizePx };
    })
  );

  // Dynamic curved SVG energy tether beam from hovered node toward center
  const tetherBeam = $derived.by(() => {
    if (!heroStackState.hoveredId) return null;
    const node = nodeById.get(heroStackState.hoveredId);
    const p = projected[heroStackState.hoveredId];
    if (!node || !p) return null;
    const midX = (p.x + cx) / 2;
    const midY = (p.y + cy) / 2;
    const dx = cx - p.x;
    const dy = cy - p.y;
    // Slight perpendicular curve control point for holographic arc
    const ctrlX = midX - dy * 0.16;
    const ctrlY = midY + dx * 0.16;
    return {
      d: `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}`,
      accent: node.accent,
      sx: p.x,
      sy: p.y
    };
  });

  function isMatchingFilter(node: GyroNode): boolean {
    if (activeFilter === 'all') return true;
    return node.filterGroup === activeFilter;
  }

  function contactHref(name: string) {
    return `/contact?subject=${encodeURIComponent(`Inquiry: ${name}`)}`;
  }

  function emitShockwave(x: number, y: number, accent: string) {
    const key = ++waveCounter;
    shockwaves = [...shockwaves.slice(-3), { key, x, y, accent }];
    setTimeout(() => {
      shockwaves = shockwaves.filter((w) => w.key !== key);
    }, 850);
  }

  function handleNodeClick(node: GyroNode) {
    const isSame = heroStackState.selectedId === node.id;
    heroStackState.selectedId = isSame ? null : node.id;
    const p = projected[node.id];
    if (p) {
      heroStackState.triggerBurst(p.x, p.y, node.accent);
      emitShockwave(p.x, p.y, node.accent);
    }
  }

  function handleFilterClick(filter: GyroFilter) {
    heroStackState.setFilter(filter);
    if (
      filter !== 'all' &&
      heroStackState.selectedId &&
      nodeById.get(heroStackState.selectedId)?.filterGroup !== filter
    ) {
      heroStackState.selectedId = null;
    }
  }

  function handleMobileChipClick(node: GyroNode) {
    heroStackState.selectedId = heroStackState.selectedId === node.id ? null : node.id;
  }

  onMount(() => {
    if (mode !== 'gyro' || !stageEl) return;

    let innerPhase = 0;
    let outerPhase = 0;
    let speedFactor = 1;
    let burstVelocity = 0;
    let lastPulseSeen = heroStackState.pulseTrigger;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let curTiltX = 0;
    let curTiltY = 0;

    const recalc = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      stageW = w;
      stageH = h;
      const r = getRadii(w);
      const centerX = w / 2;
      const centerY = h / 2 + 3;
      const next = {} as Record<TechIconId, ProjectedNode>;
      for (const n of GYRO_NODES) {
        const baseRad = (n.angle * Math.PI) / 180;
        const phase = n.plane === 'inner' ? innerPhase : outerPhase;
        const tilt = n.plane === 'inner' ? 12 + curTiltX : -12 + curTiltY;
        next[n.id] = projectNode(n, baseRad + phase, tilt, centerX, centerY, r);
      }
      projected = next;
    };

    const rect0 = stageEl.getBoundingClientRect();
    recalc(rect0.width, rect0.height);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) recalc(entry.contentRect.width, entry.contentRect.height);
    });
    ro.observe(stageEl);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return () => ro.disconnect();
    }

    const host = stageEl.parentElement ?? stageEl;
    const onPointerMove = (e: PointerEvent) => {
      const r = stageEl?.getBoundingClientRect();
      if (!r || r.width === 0 || r.height === 0) return;
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      targetTiltX = ny * 3.4 + nx * 1.4;
      targetTiltY = -ny * 3.4 + nx * 1.4;
    };
    const onPointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
    };

    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Bullet-time smooth deceleration when hovering any icon
      const targetSpeed = heroStackState.hoveredId ? 0.06 : 1;
      speedFactor += (targetSpeed - speedFactor) * Math.min(1, dt * 7);

      // Kinetic warp burst triggered on click
      if (heroStackState.pulseTrigger !== lastPulseSeen) {
        lastPulseSeen = heroStackState.pulseTrigger;
        burstVelocity = 1.65;
      }
      burstVelocity *= Math.pow(0.08, dt);

      curTiltX += (targetTiltX - curTiltX) * Math.min(1, dt * 5);
      curTiltY += (targetTiltY - curTiltY) * Math.min(1, dt * 5);

      innerTiltDeg = 12 + curTiltX;
      outerTiltDeg = -12 + curTiltY;

      // Clockwise inner (54s rev) and counter-clockwise outer (74s rev)
      const effInner = ((2 * Math.PI) / 54) * (speedFactor + burstVelocity);
      const effOuter = -((2 * Math.PI) / 74) * (speedFactor + burstVelocity * 0.85);
      innerPhase += effInner * dt;
      outerPhase += effOuter * dt;

      recalc(stageW, stageH);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerleave', onPointerLeave);
    };
  });
</script>

{#if mode === 'gyro'}
  <div
    bind:this={stageEl}
    class={['gyro-stage', { 'has-hover': heroStackState.hoveredId !== null }]}
    style="--spot-x: {activeNode && projected[activeNode.id] ? (projected[activeNode.id].x / stageW) * 100 : 50}%; --spot-y: {activeNode && projected[activeNode.id] ? (projected[activeNode.id].y / stageH) * 100 : 50}%; --spot-accent: {activeNode?.accent ?? '#c49b66'};"
    aria-label="3D tilted gyroscope tech stack"
  >
    <div class="gyro-spotlight" aria-hidden="true"></div>

    <!-- Depth-graded tilted orbital tracks + dynamic hover energy tether beam -->
    <svg
      class="gyro-svg"
      viewBox="0 0 {stageW} {stageH}"
      width={stageW}
      height={stageH}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="{uid}-outer-ring" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="rgba(255, 255, 255, 0.05)" />
          <stop offset="55%" stop-color="rgba(255, 255, 255, 0.12)" />
          <stop offset="100%" stop-color="rgba(196, 155, 102, 0.34)" />
        </linearGradient>
        <linearGradient id="{uid}-inner-ring" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="rgba(196, 155, 102, 0.1)" />
          <stop offset="55%" stop-color="rgba(196, 155, 102, 0.24)" />
          <stop offset="100%" stop-color="rgba(232, 199, 152, 0.45)" />
        </linearGradient>
      </defs>

      <ellipse
        cx={cx}
        cy={cy}
        rx={radii.rxO}
        ry={radii.ryO}
        transform="rotate({outerTiltDeg} {cx} {cy})"
        fill="none"
        stroke="url(#{uid}-outer-ring)"
        stroke-width="1.2"
      />

      <ellipse
        cx={cx}
        cy={cy}
        rx={radii.rxI}
        ry={radii.ryI}
        transform="rotate({innerTiltDeg} {cx} {cy})"
        fill="none"
        stroke="url(#{uid}-inner-ring)"
        stroke-width="1.2"
        stroke-dasharray="5 6"
      />

      {#if tetherBeam}
        <path
          d={tetherBeam.d}
          fill="none"
          stroke={tetherBeam.accent}
          stroke-width="1.6"
          stroke-opacity="0.72"
          class="tether-glow"
        />
        <path
          d={tetherBeam.d}
          fill="none"
          stroke="#ffffff"
          stroke-width="1.2"
          stroke-dasharray="4 10"
          stroke-opacity="0.88"
          class="tether-pulse"
        />
        <circle cx={tetherBeam.sx} cy={tetherBeam.sy} r="3.2" fill={tetherBeam.accent} />
      {/if}
    </svg>

    <!-- Expanding warp shockwaves on click -->
    {#each shockwaves as wave (wave.key)}
      <span
        class="warp-wave"
        style="left: {wave.x}px; top: {wave.y}px; --wave-color: {wave.accent};"
        aria-hidden="true"
      ></span>
    {/each}

    <!-- 3D Projected Gyroscope Nodes -->
    {#each nodeViewModels as vm (vm.node.id)}
      {#if vm.p}
        <div
          class={['gyro-slot', { 'is-active': vm.isHovered || vm.isSelected }]}
          style="left: {vm.p.x.toFixed(1)}px; top: {vm.p.y.toFixed(1)}px; z-index: {vm.isHovered || vm.isSelected ? 40 : vm.p.zIndex};"
        >
          <button
            type="button"
            class={[
              'gyro-chip',
              {
                'is-dimmed': !vm.matches && !vm.isHovered && !vm.isSelected,
                'is-highlighted': activeFilter !== 'all' && vm.matches,
                'is-hovered': vm.isHovered,
                'is-selected': vm.isSelected
              }
            ]}
            style="--brand-accent: {vm.node.accent}; width: {vm.sizePx}px; height: {vm.sizePx}px; transform: scale({vm.isHovered || vm.isSelected ? 1.24 : vm.p.scale.toFixed(3)}); opacity: {vm.isHovered || vm.isSelected ? 1 : !vm.matches ? 0.22 : vm.p.opacity.toFixed(3)}; filter: {!vm.isHovered && !vm.isSelected && vm.p.blur > 0 ? `blur(${vm.p.blur.toFixed(2)}px)` : 'none'};"
            aria-label="{vm.node.name} ({vm.node.category}): {vm.node.tagline}"
            aria-pressed={vm.isSelected}
            onpointerenter={() => (heroStackState.hoveredId = vm.node.id)}
            onpointerleave={() => {
              if (heroStackState.hoveredId === vm.node.id) heroStackState.hoveredId = null;
            }}
            onfocus={() => (heroStackState.hoveredId = vm.node.id)}
            onblur={() => {
              if (heroStackState.hoveredId === vm.node.id) heroStackState.hoveredId = null;
            }}
            onclick={() => handleNodeClick(vm.node)}
          >
            <span class="gyro-icon" style="transform: scale({vm.node.opticalScale ?? 1});">
              <TechBrandIcon id={vm.node.id} size={vm.node.plane === 'inner' ? 21 : 19} />
            </span>
          </button>
        </div>
      {/if}
    {/each}
  </div>
{:else}
  <!-- Interactive Stack Reactor Dock inside hero-content -->
  <div class="reactor-dock" aria-label="Filter and inspect tech stack">
    <div class="dock-filters" role="group" aria-label="Tech categories">
      {#each GYRO_FILTERS as f (f.id)}
        <button
          type="button"
          class={['dock-pill', { active: activeFilter === f.id }]}
          aria-pressed={activeFilter === f.id}
          onclick={() => handleFilterClick(f.id)}
        >
          {f.label}
        </button>
      {/each}
    </div>

    {#if activeNode}
      <div
        class="dock-readout"
        style="--brand-accent: {activeNode.accent};"
        role="status"
        aria-live="polite"
      >
        <TechBrandIcon id={activeNode.id} size={16} />
        <span class="readout-name">{activeNode.name}</span>
        <span class="readout-sep" aria-hidden="true">-</span>
        <span class="readout-tag">{activeNode.tagline}</span>
        {#if selectedNode}
          <a href={contactHref(selectedNode.name)} class="readout-cta">
            Let's Talk &rarr;
          </a>
        {/if}
      </div>
    {/if}

    <!-- Mobile interactive chip grid below the filter pills -->
    <div class="dock-mobile-grid">
      {#each filteredMobileNodes as node (node.id)}
        <button
          type="button"
          class={['mobile-gyro-chip', { selected: heroStackState.selectedId === node.id }]}
          style="--brand-accent: {node.accent};"
          aria-label="{node.name} ({node.category})"
          aria-pressed={heroStackState.selectedId === node.id}
          onclick={() => handleMobileChipClick(node)}
        >
          <span class="gyro-icon" style="transform: scale({node.opticalScale ?? 1});">
            <TechBrandIcon id={node.id} size={18} />
          </span>
        </button>
      {/each}
    </div>
  </div>
{/if}

<style>
  /* ---------------- 3D Tilted Gyroscope Stage ---------------- */
  .gyro-stage {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    overflow: hidden;
  }

  .gyro-spotlight {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      ellipse 38% 44% at var(--spot-x, 50%) var(--spot-y, 50%),
      color-mix(in srgb, var(--spot-accent, #c49b66) 16%, transparent) 0%,
      transparent 72%
    );
    opacity: 0.78;
    transition: opacity 0.3s ease;
    pointer-events: none;
  }

  .gyro-stage.has-hover .gyro-spotlight {
    opacity: 1;
  }

  .gyro-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .tether-glow {
    filter: drop-shadow(0 0 7px rgba(255, 255, 255, 0.25));
  }

  .tether-pulse {
    animation: tether-flow 0.75s linear infinite;
  }

  @keyframes tether-flow {
    from {
      stroke-dashoffset: 28;
    }
    to {
      stroke-dashoffset: 0;
    }
  }

  .warp-wave {
    position: absolute;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 2px solid var(--wave-color);
    box-shadow: 0 0 24px color-mix(in srgb, var(--wave-color) 65%, transparent);
    transform: translate(-50%, -50%) scale(0.8);
    pointer-events: none;
    animation: warp-expand 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes warp-expand {
    0% {
      opacity: 0.95;
      transform: translate(-50%, -50%) scale(0.75);
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(4.4);
    }
  }

  .gyro-slot {
    position: absolute;
    transform: translate(-50%, -50%);
    will-change: left, top;
  }

  .gyro-chip {
    position: relative;
    padding: 0;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(17, 19, 25, 0.78);
    border: 1px solid color-mix(in srgb, var(--brand-accent) 24%, rgba(255, 255, 255, 0.14));
    box-shadow:
      0 10px 24px rgba(0, 0, 0, 0.48),
      inset 0 1px 0 rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    pointer-events: auto;
    cursor: pointer;
    outline: none;
    transition:
      transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.24s ease,
      border-color 0.24s ease,
      box-shadow 0.24s ease,
      background 0.24s ease;
  }

  .gyro-chip::before {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    background: radial-gradient(
      circle at 50% 40%,
      color-mix(in srgb, var(--brand-accent) 28%, transparent),
      transparent 72%
    );
    opacity: 0.65;
    pointer-events: none;
  }

  .gyro-chip.is-highlighted {
    border-color: color-mix(in srgb, var(--brand-accent) 62%, rgba(255, 255, 255, 0.2));
    box-shadow:
      0 10px 26px rgba(0, 0, 0, 0.5),
      0 0 22px color-mix(in srgb, var(--brand-accent) 34%, transparent);
  }

  .gyro-chip:hover,
  .gyro-chip:focus-visible,
  .gyro-chip.is-hovered,
  .gyro-chip.is-selected {
    background: rgba(24, 27, 36, 0.94);
    border-color: color-mix(in srgb, var(--brand-accent) 82%, rgba(255, 255, 255, 0.3));
    box-shadow:
      0 16px 34px rgba(0, 0, 0, 0.58),
      0 0 30px color-mix(in srgb, var(--brand-accent) 46%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.28);
  }

  .gyro-icon {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  /* ---------------- Stack Reactor Dock ---------------- */
  .reactor-dock {
    position: relative;
    z-index: 4;
    margin: 20px auto 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    pointer-events: auto;
  }

  .dock-filters {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    border-radius: 999px;
    background: rgba(18, 20, 26, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.36);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .dock-pill {
    padding: 5px 13px;
    border-radius: 999px;
    border: 1px solid transparent;
    background: transparent;
    color: rgba(255, 255, 255, 0.74);
    font-family: var(--font-mono);
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .dock-pill:hover {
    color: #ffffff;
  }

  .dock-pill.active {
    background: var(--accent);
    color: #111214;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(196, 155, 102, 0.35);
  }

  .dock-readout {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: center;
    gap: 7px;
    max-width: min(92vw, 560px);
    padding: 6px 13px;
    border-radius: 999px;
    background: rgba(15, 17, 23, 0.9);
    border: 1px solid color-mix(in srgb, var(--brand-accent) 44%, rgba(255, 255, 255, 0.14));
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
    font-size: 12px;
    color: #e5e7eb;
  }

  .readout-name {
    font-family: var(--font-display);
    font-weight: 600;
    color: #ffffff;
  }

  .readout-sep {
    color: #64748b;
  }

  .readout-tag {
    color: #cbd5e1;
  }

  .readout-cta {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    color: var(--accent);
    white-space: nowrap;
  }

  .dock-mobile-grid {
    display: none;
  }

  /* ---------------- Mobile Responsive Dock ---------------- */
  @media (max-width: 640px) {
    .gyro-stage {
      display: none;
    }

    .reactor-dock {
      margin-top: 24px;
      gap: 12px;
    }

    .dock-readout {
      border-radius: 14px;
      padding: 9px 13px;
      max-width: 332px;
    }

    .dock-mobile-grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
      max-width: 332px;
    }

    .mobile-gyro-chip {
      width: 38px;
      height: 38px;
      padding: 0;
      border-radius: 11px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: rgba(18, 20, 26, 0.84);
      border: 1px solid color-mix(in srgb, var(--brand-accent) 26%, rgba(255, 255, 255, 0.12));
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.36);
      cursor: pointer;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .mobile-gyro-chip.selected {
      transform: scale(1.12);
      border-color: var(--brand-accent);
      box-shadow: 0 0 18px color-mix(in srgb, var(--brand-accent) 44%, transparent);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .tether-pulse,
    .warp-wave {
      animation: none;
    }
  }
</style>
