<script lang="ts">
  import { onMount } from 'svelte';
  import {
    CONSTELLATION_NODES,
    CONSTELLATION_EDGES,
    MOBILE_CLOUD_ROW,
    MOBILE_AI_ROW,
    type ConstellationNode,
    type TechIconId
  } from '$lib/data/techStack';
  import TechBrandIcon from '$lib/components/TechBrandIcon.svelte';

  interface Props {
    mode?: 'canvas' | 'mobile';
  }

  let { mode = 'canvas' }: Props = $props();

  interface LivePos {
    x: number;
    y: number;
    ox: number;
    oy: number;
  }

  interface RippleEvent {
    key: number;
    id: TechIconId;
    x: number;
    y: number;
    accent: string;
  }

  const nodeById = new Map<TechIconId, ConstellationNode>(
    CONSTELLATION_NODES.map((n) => [n.id, n])
  );

  // Precompute neighbor adjacency map for fast hover spotlight & click cascade
  const neighborsMap = new Map<TechIconId, Set<TechIconId>>();
  for (const n of CONSTELLATION_NODES) {
    neighborsMap.set(n.id, new Set());
  }
  for (const [a, b] of CONSTELLATION_EDGES) {
    neighborsMap.get(a)?.add(b);
    neighborsMap.get(b)?.add(a);
  }

  // Idle energy pulse paths (subset of perimeter edges)
  const PULSE_EDGE_INDICES = [0, 2, 7, 13, 16];

  let stageEl = $state<HTMLDivElement | null>(null);
  let stageW = $state(1280);
  let stageH = $state(800);

  // Deterministic initial offsets for SSR & reduced-motion
  let livePositions = $state<Record<TechIconId, LivePos>>(
    Object.fromEntries(
      CONSTELLATION_NODES.map((n) => [
        n.id,
        {
          x: (n.x / 100) * 1280,
          y: (n.y / 100) * 800,
          ox: 0,
          oy: 0
        }
      ])
    ) as Record<TechIconId, LivePos>
  );

  let hoveredId = $state<TechIconId | null>(null);
  let selectedId = $state<TechIconId | null>(null);
  let pulseNeighborIds = $state<Set<TechIconId>>(new Set());
  let ripples = $state<RippleEvent[]>([]);
  let mobileSelectedId = $state<TechIconId | null>(null);

  let rippleCounter = 0;
  let pulseTimer: ReturnType<typeof setTimeout> | undefined;

  const activeId = $derived(hoveredId ?? selectedId);
  const activeNode = $derived(activeId ? nodeById.get(activeId) ?? null : null);
  const selectedNode = $derived(selectedId ? nodeById.get(selectedId) ?? null : null);
  const mobileSelectedNode = $derived(
    mobileSelectedId ? nodeById.get(mobileSelectedId) ?? null : null
  );

  const spotlightCoords = $derived.by(() => {
    if (!activeNode) return { x: 50, y: 50, accent: '#c49b66' };
    const p = livePositions[activeNode.id];
    const xPct = stageW > 0 && p ? (p.x / stageW) * 100 : activeNode.x;
    const yPct = stageH > 0 && p ? (p.y / stageH) * 100 : activeNode.y;
    return { x: xPct, y: yPct, accent: activeNode.accent };
  });

  function isNodeHighlighted(id: TechIconId): boolean {
    if (!activeId || !activeNode) return true;
    if (id === activeId) return true;
    const target = nodeById.get(id);
    if (!target) return false;
    return target.category === activeNode.category || (neighborsMap.get(activeId)?.has(id) ?? false);
  }

  function isEdgeHighlighted(a: TechIconId, b: TechIconId): boolean {
    if (!activeId) return false;
    return a === activeId || b === activeId;
  }

  function popoverSide(node: ConstellationNode): string {
    if (node.y < 26) return 'pos-bottom';
    if (node.y > 76) return 'pos-top';
    if (node.y >= 65 && node.x < 30) return 'pos-top-start';
    if (node.y >= 65 && node.x > 70) return 'pos-top-end';
    if (node.x < 30) return 'pos-right';
    return 'pos-left';
  }

  function handleNodeClick(node: ConstellationNode) {
    const isSame = selectedId === node.id;
    selectedId = isSame ? null : node.id;

    // Emit expanding sonic ripple shockwave
    const pos = livePositions[node.id];
    const key = ++rippleCounter;
    ripples = [
      ...ripples.slice(-4),
      {
        key,
        id: node.id,
        x: pos ? pos.x : (node.x / 100) * stageW,
        y: pos ? pos.y : (node.y / 100) * stageH,
        accent: node.accent
      }
    ];
    setTimeout(() => {
      ripples = ripples.filter((r) => r.key !== key);
    }, 900);

    // Cascade pulse glow across connected neighbors
    const adj = new Set(neighborsMap.get(node.id) ?? []);
    pulseNeighborIds = adj;
    if (pulseTimer) clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => {
      pulseNeighborIds = new Set();
    }, 900);
  }

  function handleMobileChipClick(id: TechIconId) {
    mobileSelectedId = mobileSelectedId === id ? null : id;
  }

  const edgeViewModels = $derived(
    CONSTELLATION_EDGES.map(([a, b], idx) => {
      const pa = livePositions[a];
      const pb = livePositions[b];
      const lit = isEdgeHighlighted(a, b);
      const edgeDim = activeId !== null && !lit;
      const showPacket = PULSE_EDGE_INDICES.includes(idx) && activeId === null;
      return { key: `${a}-${b}`, idx, pa, pb, lit, edgeDim, showPacket };
    })
  );

  const nodeViewModels = $derived(
    CONSTELLATION_NODES.map((node) => {
      const pos = livePositions[node.id];
      const isSelf = activeId === node.id;
      const isLit = isNodeHighlighted(node.id);
      const isPulsed = pulseNeighborIds.has(node.id);
      return { node, pos, isSelf, isLit, isPulsed };
    })
  );

  function contactHref(name: string) {
    return `/contact?subject=${encodeURIComponent(`Inquiry: ${name}`)}`;
  }

  onMount(() => {
    if (mode !== 'canvas' || !stageEl) return;

    const updateSize = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      stageW = w;
      stageH = h;
      const next = { ...livePositions };
      for (const n of CONSTELLATION_NODES) {
        const prev = livePositions[n.id];
        next[n.id] = {
          x: (n.x / 100) * w + (prev?.ox ?? 0),
          y: (n.y / 100) * h + (prev?.oy ?? 0),
          ox: prev?.ox ?? 0,
          oy: prev?.oy ?? 0
        };
      }
      livePositions = next;
    };

    const rect0 = stageEl.getBoundingClientRect();
    updateSize(rect0.width, rect0.height);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      updateSize(entry.contentRect.width, entry.contentRect.height);
    });
    ro.observe(stageEl);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return () => {
        ro.disconnect();
        if (pulseTimer) clearTimeout(pulseTimer);
      };
    }

    // Track pointer relative to the hero section for parallax & magnetic pull
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let normX = 0;
    let normY = 0;

    const host = stageEl.parentElement ?? stageEl;
    const onPointerMove = (e: PointerEvent) => {
      const r = stageEl?.getBoundingClientRect();
      if (!r) return;
      pointerX = e.clientX - r.left;
      pointerY = e.clientY - r.top;
      pointerActive = pointerX >= 0 && pointerX <= r.width && pointerY >= 0 && pointerY <= r.height;
      normX = ((pointerX / r.width) - 0.5) * 2;
      normY = ((pointerY / r.height) - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerActive = false;
      normX = 0;
      normY = 0;
    };

    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const magOffsets = new Map<TechIconId, { x: number; y: number }>();
    for (const n of CONSTELLATION_NODES) magOffsets.set(n.id, { x: 0, y: 0 });

    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const t = (now - start) / 1000;
      const w = stageW;
      const h = stageH;
      const next: Record<TechIconId, LivePos> = {} as Record<TechIconId, LivePos>;

      for (const n of CONSTELLATION_NODES) {
        const baseX = (n.x / 100) * w;
        const baseY = (n.y / 100) * h;

        // Organic zero-G Lissajous drift (distinct per node, never circular)
        const floatX = Math.sin(t * n.speed + n.phase) * n.driftX;
        const floatY = Math.cos(t * n.speed * 0.78 + n.phase * 1.3) * n.driftY;

        // Subtle multi-layer pointer parallax
        const parX = pointerActive ? normX * 9 * n.depth : 0;
        const parY = pointerActive ? normY * 7 * n.depth : 0;

        // Tactile magnetic pull when pointer approaches within 155px
        let targetMagX = 0;
        let targetMagY = 0;
        if (pointerActive) {
          const dx = pointerX - (baseX + floatX + parX);
          const dy = pointerY - (baseY + floatY + parY);
          const dist = Math.hypot(dx, dy);
          const radius = 155;
          if (dist < radius && dist > 1) {
            const strength = (1 - dist / radius) * 14;
            targetMagX = (dx / dist) * strength;
            targetMagY = (dy / dist) * strength;
          }
        }

        const cur = magOffsets.get(n.id)!;
        cur.x += (targetMagX - cur.x) * 0.1;
        cur.y += (targetMagY - cur.y) * 0.1;

        const ox = floatX + parX + cur.x;
        const oy = floatY + parY + cur.y;
        next[n.id] = { x: baseX + ox, y: baseY + oy, ox, oy };
      }

      livePositions = next;
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerleave', onPointerLeave);
      if (pulseTimer) clearTimeout(pulseTimer);
    };
  });
</script>

{#if mode === 'canvas'}
  <div
    bind:this={stageEl}
    class={['constellation-stage', { 'has-active': activeId !== null, 'has-selected': selectedNode !== null }]}
    style="--spot-x: {spotlightCoords.x}%; --spot-y: {spotlightCoords.y}%; --spot-color: {spotlightCoords.accent};"
    aria-label="Interactive tech stack constellation"
  >
    <!-- Ambient hero spotlight wash that shifts toward the hovered node -->
    <div class="constellation-spotlight" aria-hidden="true"></div>

    <!-- Pixel-synced SVG synapse mesh -->
    <svg
      class="synapse-svg"
      viewBox="0 0 {stageW} {stageH}"
      width={stageW}
      height={stageH}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {#each edgeViewModels as edge (edge.key)}
        {#if edge.pa && edge.pb}
          <line
            x1={edge.pa.x}
            y1={edge.pa.y}
            x2={edge.pb.x}
            y2={edge.pb.y}
            class={['synapse-edge', { 'edge-lit': edge.lit, 'edge-dim': edge.edgeDim }]}
            style="--edge-accent: {activeNode?.accent ?? '#c49b66'};"
          />
          {#if edge.lit}
            <line
              x1={edge.pa.x}
              y1={edge.pa.y}
              x2={edge.pb.x}
              y2={edge.pb.y}
              class="synapse-flow"
              style="--edge-accent: {activeNode?.accent ?? '#c49b66'};"
            />
          {/if}
          {#if edge.showPacket}
            <circle r="2.6" class="synapse-packet">
              <animateMotion
                dur="{5.5 + (edge.idx % 3) * 1.4}s"
                repeatCount="indefinite"
                path="M {edge.pa.x} {edge.pa.y} L {edge.pb.x} {edge.pb.y}"
              />
            </circle>
          {/if}
        {/if}
      {/each}
    </svg>

    <!-- Expanding sonic ripple rings triggered on click -->
    {#each ripples as ripple (ripple.key)}
      <span
        class="sonic-ripple"
        style="left: {ripple.x}px; top: {ripple.y}px; --ripple-color: {ripple.accent};"
        aria-hidden="true"
      ></span>
    {/each}

    <!-- Floating constellation nodes -->
    {#each nodeViewModels as vm (vm.node.id)}
      <div
        class={['node-anchor', { 'is-active': vm.isSelf }]}
        style="left: {vm.node.x}%; top: {vm.node.y}%; transform: translate(calc(-50% + {vm.pos?.ox ?? 0}px), calc(-50% + {vm.pos?.oy ?? 0}px));"
      >
        <button
          type="button"
          class={[
            'node-chip',
            {
              'node-lit': activeId !== null && vm.isLit && !vm.isSelf,
              'node-dim': activeId !== null && !vm.isLit,
              'node-selected': selectedId === vm.node.id,
              'node-pulsed': vm.isPulsed,
              'is-hovered': hoveredId === vm.node.id
            }
          ]}
          style="--brand-accent: {vm.node.accent};"
          aria-label="{vm.node.name} ({vm.node.category}): {vm.node.roleNote}"
          aria-pressed={selectedId === vm.node.id}
          onpointerenter={() => (hoveredId = vm.node.id)}
          onpointerleave={() => {
            if (hoveredId === vm.node.id) hoveredId = null;
          }}
          onfocus={() => (hoveredId = vm.node.id)}
          onblur={() => {
            if (hoveredId === vm.node.id) hoveredId = null;
          }}
          onclick={() => handleNodeClick(vm.node)}
        >
          <span class="node-icon" style="transform: scale({vm.node.opticalScale ?? 1});">
            <TechBrandIcon id={vm.node.id} size={22} />
          </span>

          <span class="node-card {popoverSide(vm.node)}" aria-hidden="true">
            <span class="node-card-head">
              <span class="card-dot"></span>
              <strong>{vm.node.name}</strong>
              <span class="card-cat">{vm.node.category}</span>
            </span>
            <span class="card-note">{vm.node.roleNote}</span>
            <span class="card-hint">Click to pulse &amp; connect</span>
          </span>
        </button>
      </div>
    {/each}

    <!-- Pinned contextual action pill at bottom center when a node is clicked -->
    {#if selectedNode}
      <div
        class="action-pill"
        style="--brand-accent: {selectedNode.accent};"
        role="status"
        aria-live="polite"
      >
        <span class="action-icon">
          <TechBrandIcon id={selectedNode.id} size={18} />
        </span>
        <span class="action-copy">
          <strong>{selectedNode.name}</strong>
          <span class="action-sep" aria-hidden="true">:</span>
          <span class="action-note">{selectedNode.roleNote}</span>
        </span>
        <a href={contactHref(selectedNode.name)} class="action-cta">
          Ask / Discuss
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
          </svg>
        </a>
        <button
          type="button"
          class="action-close"
          aria-label="Dismiss {selectedNode.name} details"
          onclick={() => (selectedId = null)}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    {/if}
  </div>
{:else}
  <div class="mobile-constellation" aria-label="Interactive tech stack">
    <div class="mobile-strip-row">
      {#each MOBILE_CLOUD_ROW as node (node.id)}
        <button
          type="button"
          class={['mobile-chip', { selected: mobileSelectedId === node.id }]}
          style="--brand-accent: {node.accent};"
          aria-label="{node.name} ({node.category})"
          aria-pressed={mobileSelectedId === node.id}
          onclick={() => handleMobileChipClick(node.id)}
        >
          <span class="node-icon" style="transform: scale({node.opticalScale ?? 1});">
            <TechBrandIcon id={node.id} size={18} />
          </span>
        </button>
      {/each}
    </div>

    <div class="mobile-strip-row">
      {#each MOBILE_AI_ROW as node (node.id)}
        <button
          type="button"
          class={['mobile-chip', { selected: mobileSelectedId === node.id }]}
          style="--brand-accent: {node.accent};"
          aria-label="{node.name} ({node.category})"
          aria-pressed={mobileSelectedId === node.id}
          onclick={() => handleMobileChipClick(node.id)}
        >
          <span class="node-icon" style="transform: scale({node.opticalScale ?? 1});">
            <TechBrandIcon id={node.id} size={18} />
          </span>
        </button>
      {/each}
    </div>

    {#if mobileSelectedNode}
      <div
        class="mobile-caption"
        style="--brand-accent: {mobileSelectedNode.accent};"
        role="status"
        aria-live="polite"
      >
        <div class="mobile-caption-top">
          <span class="card-dot"></span>
          <strong>{mobileSelectedNode.name}</strong>
          <span class="card-cat">{mobileSelectedNode.category}</span>
          <button
            type="button"
            class="action-close mobile-close"
            aria-label="Close {mobileSelectedNode.name} details"
            onclick={() => (mobileSelectedId = null)}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <p class="mobile-caption-note">{mobileSelectedNode.roleNote}</p>
        <a href={contactHref(mobileSelectedNode.name)} class="mobile-caption-link">
          Discuss {mobileSelectedNode.name} &rarr;
        </a>
      </div>
    {:else}
      <p class="mobile-hint">Tap any icon to explore my stack</p>
    {/if}
  </div>
{/if}

<style>
  /* ---------------- Desktop & Tablet Constellation ---------------- */
  .constellation-stage {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    overflow: hidden;
  }

  .constellation-stage.has-active {
    z-index: 5;
  }

  .constellation-spotlight {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      ellipse 42% 48% at var(--spot-x, 50%) var(--spot-y, 50%),
      color-mix(in srgb, var(--spot-color, #c49b66) 15%, transparent) 0%,
      transparent 72%
    );
    opacity: 0.72;
    transition: opacity 0.35s ease;
    pointer-events: none;
  }

  .constellation-stage.has-active .constellation-spotlight {
    opacity: 1;
  }

  .synapse-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: visible;
  }

  .synapse-edge {
    stroke: rgba(255, 255, 255, 0.09);
    stroke-width: 1;
    transition:
      stroke 0.25s ease,
      opacity 0.25s ease,
      stroke-width 0.25s ease;
  }

  .synapse-edge.edge-dim {
    opacity: 0.22;
  }

  .synapse-edge.edge-lit {
    stroke: color-mix(in srgb, var(--edge-accent) 72%, rgba(255, 255, 255, 0.2));
    stroke-width: 1.5;
    filter: drop-shadow(0 0 6px color-mix(in srgb, var(--edge-accent) 60%, transparent));
  }

  .synapse-flow {
    stroke: #ffffff;
    stroke-width: 1.4;
    stroke-dasharray: 5 11;
    opacity: 0.85;
    animation: dash-flow 0.9s linear infinite;
  }

  .synapse-packet {
    fill: #e8c798;
    opacity: 0.75;
    filter: drop-shadow(0 0 6px rgba(232, 199, 152, 0.9));
  }

  @keyframes dash-flow {
    from {
      stroke-dashoffset: 32;
    }
    to {
      stroke-dashoffset: 0;
    }
  }

  .sonic-ripple {
    position: absolute;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 2px solid var(--ripple-color);
    box-shadow: 0 0 22px color-mix(in srgb, var(--ripple-color) 60%, transparent);
    transform: translate(-50%, -50%) scale(0.8);
    pointer-events: none;
    animation: ripple-burst 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes ripple-burst {
    0% {
      opacity: 0.95;
      transform: translate(-50%, -50%) scale(0.7);
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(4.2);
    }
  }

  .node-anchor {
    position: absolute;
    z-index: 2;
    will-change: transform;
  }

  .node-anchor.is-active {
    z-index: 30;
  }

  .node-chip {
    position: relative;
    width: 48px;
    height: 48px;
    padding: 0;
    border-radius: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(18, 20, 26, 0.78);
    border: 1px solid color-mix(in srgb, var(--brand-accent) 24%, rgba(255, 255, 255, 0.14));
    box-shadow:
      0 10px 26px rgba(0, 0, 0, 0.44),
      inset 0 1px 0 rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    pointer-events: auto;
    cursor: pointer;
    outline: none;
    transition:
      transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.25s ease,
      border-color 0.25s ease,
      box-shadow 0.25s ease,
      background 0.25s ease;
  }

  .node-chip::before {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    background: radial-gradient(
      circle at 50% 45%,
      color-mix(in srgb, var(--brand-accent) 26%, transparent),
      transparent 72%
    );
    opacity: 0.6;
    pointer-events: none;
    transition: opacity 0.25s ease;
  }

  .node-chip:hover,
  .node-chip:focus-visible,
  .node-chip.node-selected {
    transform: scale(1.18);
    background: rgba(24, 27, 35, 0.94);
    border-color: color-mix(in srgb, var(--brand-accent) 76%, rgba(255, 255, 255, 0.28));
    box-shadow:
      0 14px 32px rgba(0, 0, 0, 0.56),
      0 0 28px color-mix(in srgb, var(--brand-accent) 44%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.24);
  }

  .node-chip:hover::before,
  .node-chip:focus-visible::before,
  .node-chip.node-selected::before {
    opacity: 1;
  }

  .node-chip.node-lit {
    opacity: 1;
    border-color: color-mix(in srgb, var(--brand-accent) 55%, rgba(255, 255, 255, 0.2));
    box-shadow:
      0 10px 26px rgba(0, 0, 0, 0.48),
      0 0 18px color-mix(in srgb, var(--brand-accent) 28%, transparent);
  }

  .node-chip.node-dim {
    opacity: 0.24;
  }

  .node-chip.node-pulsed {
    animation: neighbor-pulse 0.8s ease-out;
  }

  @keyframes neighbor-pulse {
    0% {
      transform: scale(1);
    }
    35% {
      transform: scale(1.15);
    }
    100% {
      transform: scale(1);
    }
  }

  .node-icon {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  /* Smart-positioned floating info card */
  .node-card {
    position: absolute;
    width: 224px;
    padding: 11px 13px;
    border-radius: 13px;
    background: rgba(13, 15, 20, 0.95);
    border: 1px solid color-mix(in srgb, var(--brand-accent) 48%, rgba(255, 255, 255, 0.14));
    box-shadow:
      0 14px 36px rgba(0, 0, 0, 0.58),
      0 0 22px color-mix(in srgb, var(--brand-accent) 18%, transparent);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 4px;
    opacity: 0;
    pointer-events: none;
    transition:
      opacity 0.2s ease,
      transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .node-card.pos-right {
    left: calc(100% + 12px);
    top: 50%;
    transform: translate(-6px, -50%);
  }

  .node-card.pos-left {
    right: calc(100% + 12px);
    top: 50%;
    transform: translate(6px, -50%);
  }

  .node-card.pos-bottom {
    top: calc(100% + 12px);
    left: 50%;
    transform: translate(-50%, -6px);
  }

  .node-card.pos-top {
    bottom: calc(100% + 12px);
    left: 50%;
    transform: translate(-50%, 6px);
  }

  .node-card.pos-top-start {
    bottom: calc(100% + 12px);
    left: 0;
    transform: translate(0, 6px);
  }

  .node-card.pos-top-end {
    bottom: calc(100% + 12px);
    right: 0;
    transform: translate(0, 6px);
  }

  .node-chip:hover .node-card,
  .node-chip:focus-visible .node-card,
  .node-chip.is-hovered .node-card {
    opacity: 1;
  }

  .node-chip:hover .node-card.pos-right,
  .node-chip:focus-visible .node-card.pos-right,
  .node-chip.is-hovered .node-card.pos-right,
  .node-chip:hover .node-card.pos-left,
  .node-chip:focus-visible .node-card.pos-left,
  .node-chip.is-hovered .node-card.pos-left {
    transform: translate(0, -50%);
  }

  .node-chip:hover .node-card.pos-bottom,
  .node-chip:focus-visible .node-card.pos-bottom,
  .node-chip.is-hovered .node-card.pos-bottom,
  .node-chip:hover .node-card.pos-top,
  .node-chip:focus-visible .node-card.pos-top,
  .node-chip.is-hovered .node-card.pos-top {
    transform: translate(-50%, 0);
  }

  .node-chip:hover .node-card.pos-top-start,
  .node-chip:focus-visible .node-card.pos-top-start,
  .node-chip.is-hovered .node-card.pos-top-start,
  .node-chip:hover .node-card.pos-top-end,
  .node-chip:focus-visible .node-card.pos-top-end,
  .node-chip.is-hovered .node-card.pos-top-end {
    transform: translate(0, 0);
  }

  .node-card-head {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #f9fafb;
    font-size: 13px;
    font-family: var(--font-display);
  }

  .card-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--brand-accent);
    box-shadow: 0 0 8px var(--brand-accent);
    flex-shrink: 0;
  }

  .card-cat {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--brand-accent) 18%, transparent);
    color: color-mix(in srgb, var(--brand-accent) 85%, #ffffff);
  }

  .card-note {
    font-size: 11.5px;
    line-height: 1.45;
    color: #cbd5e1;
    font-weight: 400;
  }

  .card-hint {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--accent);
    margin-top: 2px;
  }

  /* Bottom-center pinned action pill on click */
  .action-pill {
    position: absolute;
    bottom: 22px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 40;
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    max-width: min(92vw, 720px);
    padding: 8px 10px 8px 14px;
    border-radius: 999px;
    background: rgba(15, 17, 23, 0.92);
    border: 1px solid color-mix(in srgb, var(--brand-accent) 52%, rgba(255, 255, 255, 0.16));
    box-shadow:
      0 14px 36px rgba(0, 0, 0, 0.56),
      0 0 24px color-mix(in srgb, var(--brand-accent) 22%, transparent);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    color: #f3f4f6;
    font-size: 12.5px;
    animation: pill-in 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes pill-in {
    from {
      opacity: 0;
      transform: translate(-50%, 10px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }

  .action-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .action-copy {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .action-copy strong {
    font-family: var(--font-display);
    color: #ffffff;
  }

  .action-sep {
    color: #64748b;
  }

  .action-note {
    color: #cbd5e1;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .action-cta {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 12px;
    border-radius: 999px;
    background: var(--accent);
    color: #111214;
    font-weight: 600;
    font-size: 12px;
    white-space: nowrap;
    flex-shrink: 0;
    transition: background 0.2s ease, transform 0.2s ease;
  }

  .action-cta:hover {
    background: var(--accent-hover);
    transform: translateY(-1px);
  }

  .action-close {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.06);
    color: #e5e7eb;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
  }

  .action-close:hover {
    border-color: var(--accent);
    color: var(--accent);
  }

  /* Tablet spacing */
  @media (min-width: 641px) and (max-width: 960px) {
    .node-chip {
      width: 42px;
      height: 42px;
      border-radius: 13px;
    }

    .action-note,
    .action-sep {
      display: none;
    }
  }

  /* ---------------- Mobile Interactive Strip ---------------- */
  .mobile-constellation {
    display: none;
    pointer-events: auto;
  }

  @media (max-width: 640px) {
    .constellation-stage {
      display: none;
    }

    .mobile-constellation {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      margin-top: 28px;
      width: 100%;
    }

    .mobile-strip-row {
      display: flex;
      flex-wrap: nowrap;
      justify-content: center;
      gap: 7px;
      width: 100%;
      max-width: 342px;
    }

    .mobile-chip {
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

    .mobile-chip.selected {
      transform: scale(1.12);
      border-color: var(--brand-accent);
      box-shadow: 0 0 18px color-mix(in srgb, var(--brand-accent) 44%, transparent);
    }

    .mobile-caption {
      width: 100%;
      max-width: 336px;
      padding: 12px 14px;
      border-radius: 14px;
      background: rgba(15, 17, 23, 0.92);
      border: 1px solid color-mix(in srgb, var(--brand-accent) 45%, rgba(255, 255, 255, 0.14));
      text-align: left;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
    }

    .mobile-caption-top {
      display: flex;
      align-items: center;
      gap: 7px;
      font-family: var(--font-display);
      font-size: 13.5px;
      color: #ffffff;
      margin-bottom: 4px;
    }

    .mobile-close {
      margin-left: 4px;
      width: 24px;
      height: 24px;
    }

    .mobile-caption-note {
      font-size: 12.5px;
      color: #cbd5e1;
      margin-bottom: 8px;
    }

    .mobile-caption-link {
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--accent);
      font-weight: 600;
    }

    .mobile-hint {
      font-family: var(--font-mono);
      font-size: 11px;
      color: rgba(255, 255, 255, 0.56);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .synapse-flow,
    .synapse-packet,
    .sonic-ripple,
    .node-chip.node-pulsed {
      animation: none;
    }
  }
</style>
