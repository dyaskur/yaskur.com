import type { GyroFilter, TechIconId } from '$lib/data/techStack';

class HeroStackStore {
  activeFilter = $state<GyroFilter>('all');
  hoveredId = $state<TechIconId | null>(null);
  selectedId = $state<TechIconId | null>(null);
  pulseTrigger = $state(0);
  lastBurstPos = $state<{ x: number; y: number; accent: string } | null>(null);

  setFilter(filter: GyroFilter) {
    this.activeFilter = filter;
    if (this.selectedId && filter !== 'all') {
      // Keep selection if still visible; otherwise clear cleanly inside component
    }
  }

  triggerBurst(x: number, y: number, accent: string) {
    this.lastBurstPos = { x, y, accent };
    this.pulseTrigger += 1;
  }
}

export const heroStackState = new HeroStackStore();
