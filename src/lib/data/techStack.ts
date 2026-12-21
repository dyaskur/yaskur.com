export type TechIconId =
  | 'codex'
  | 'claude'
  | 'gemini'
  | 'deepseek'
  | 'python'
  | 'typescript'
  | 'gcp'
  | 'aws'
  | 'azure'
  | 'oracle'
  | 'docker'
  | 'kubernetes'
  | 'cloudflare'
  | 'digitalocean';

export type TechCategory = 'AI' | 'Cloud' | 'DevOps' | 'Stack';

export interface ConstellationNode {
  id: TechIconId;
  name: string;
  category: TechCategory;
  accent: string;
  roleNote: string;
  /** Safe perimeter anchor coordinate in percent (0..100). */
  x: number;
  y: number;
  driftX: number;
  driftY: number;
  phase: number;
  speed: number;
  /** Mouse parallax layer multiplier. */
  depth: number;
  opticalScale?: number;
}

export const CONSTELLATION_NODES: ConstellationNode[] = [
  // Top arc
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    category: 'DevOps',
    accent: '#326CE5',
    roleNote: 'Cluster orchestration & resilient scaling',
    x: 29,
    y: 15.5,
    driftX: 7,
    driftY: 5,
    phase: 0.4,
    speed: 0.55,
    depth: 0.72
  },
  {
    id: 'gemini',
    name: 'Gemini',
    category: 'AI',
    accent: '#4285F4',
    roleNote: 'Multimodal AI & smart receipt parsing',
    x: 50,
    y: 16.5,
    driftX: 8,
    driftY: 5,
    phase: 1.7,
    speed: 0.48,
    depth: 1.15
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'Cloud',
    accent: '#F38020',
    roleNote: 'Edge security, DNS & Turnstile protection',
    x: 71,
    y: 15.5,
    driftX: 7,
    driftY: 6,
    phase: 3.1,
    speed: 0.52,
    depth: 0.72,
    opticalScale: 1.12
  },

  // Left wing
  {
    id: 'codex',
    name: 'OpenAI Codex',
    category: 'AI',
    accent: '#7FA3FF',
    roleNote: 'Autonomous coding & agent benchmarks',
    x: 17.5,
    y: 28,
    driftX: 8,
    driftY: 7,
    phase: 2.2,
    speed: 0.45,
    depth: 1.15
  },
  {
    id: 'gcp',
    name: 'Google Cloud',
    category: 'Cloud',
    accent: '#4285F4',
    roleNote: 'Cloud infra & 1M+ user Workspace apps',
    x: 8.5,
    y: 44,
    driftX: 7,
    driftY: 7,
    phase: 0.9,
    speed: 0.42,
    depth: 0.72,
    opticalScale: 1.05
  },
  {
    id: 'digitalocean',
    name: 'DigitalOcean',
    category: 'Cloud',
    accent: '#0080FF',
    roleNote: 'Fast cloud droplets & app hosting',
    x: 9,
    y: 62,
    driftX: 7,
    driftY: 6,
    phase: 4.5,
    speed: 0.5,
    depth: 0.72
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    category: 'AI',
    accent: '#4D6BFE',
    roleNote: 'Fast reasoning & open LLM benchmarks',
    x: 18.5,
    y: 72,
    driftX: 8,
    driftY: 6,
    phase: 5.3,
    speed: 0.46,
    depth: 1.15
  },

  // Right wing
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Stack',
    accent: '#3178C6',
    roleNote: 'Type-safe full-stack web apps',
    x: 82.5,
    y: 28,
    driftX: 8,
    driftY: 7,
    phase: 3.8,
    speed: 0.46,
    depth: 1.15,
    opticalScale: 0.92
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    category: 'Cloud',
    accent: '#38BDF8',
    roleNote: 'Enterprise cloud & hybrid workloads',
    x: 91.5,
    y: 44,
    driftX: 7,
    driftY: 7,
    phase: 1.2,
    speed: 0.44,
    depth: 0.72
  },
  {
    id: 'aws',
    name: 'AWS',
    category: 'Cloud',
    accent: '#FF9900',
    roleNote: 'Scalable production servers & automation',
    x: 91,
    y: 62,
    driftX: 7,
    driftY: 6,
    phase: 2.9,
    speed: 0.5,
    depth: 0.72,
    opticalScale: 1.12
  },
  {
    id: 'claude',
    name: 'Claude',
    category: 'AI',
    accent: '#D97757',
    roleNote: 'Architecture review & AI dev workflows',
    x: 81.5,
    y: 72,
    driftX: 8,
    driftY: 6,
    phase: 4.1,
    speed: 0.47,
    depth: 1.15
  },

  // Bottom arc
  {
    id: 'oracle',
    name: 'Oracle Cloud',
    category: 'Cloud',
    accent: '#F80000',
    roleNote: 'Always-on cloud compute & infra',
    x: 29,
    y: 83.5,
    driftX: 7,
    driftY: 5,
    phase: 5.0,
    speed: 0.52,
    depth: 0.72,
    opticalScale: 1.1
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Stack',
    accent: '#FFD43B',
    roleNote: 'AI tooling, CLIs & backend automation',
    x: 50,
    y: 82.5,
    driftX: 8,
    driftY: 5,
    phase: 2.6,
    speed: 0.49,
    depth: 1.15
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'DevOps',
    accent: '#2496ED',
    roleNote: 'Reproducible containers & deployments',
    x: 71,
    y: 83.5,
    driftX: 7,
    driftY: 5,
    phase: 0.1,
    speed: 0.54,
    depth: 0.72,
    opticalScale: 1.08
  }
];

/**
 * Perimeter architecture synapse edges connecting adjacent cloud, AI, DevOps,
 * and language nodes without crossing the center hero headline.
 */
export const CONSTELLATION_EDGES: [TechIconId, TechIconId][] = [
  ['gcp', 'kubernetes'],
  ['kubernetes', 'gemini'],
  ['gemini', 'cloudflare'],
  ['cloudflare', 'azure'],
  ['gcp', 'codex'],
  ['codex', 'kubernetes'],
  ['gcp', 'digitalocean'],
  ['digitalocean', 'deepseek'],
  ['codex', 'digitalocean'],
  ['deepseek', 'oracle'],
  ['azure', 'typescript'],
  ['typescript', 'cloudflare'],
  ['azure', 'aws'],
  ['aws', 'claude'],
  ['typescript', 'aws'],
  ['claude', 'docker'],
  ['oracle', 'python'],
  ['python', 'docker'],
  ['deepseek', 'python'],
  ['claude', 'python']
];

export const MOBILE_CLOUD_ROW: ConstellationNode[] = CONSTELLATION_NODES.filter((n) =>
  ['kubernetes', 'cloudflare', 'gcp', 'digitalocean', 'azure', 'aws', 'oracle'].includes(n.id)
);

export const MOBILE_AI_ROW: ConstellationNode[] = CONSTELLATION_NODES.filter((n) =>
  ['gemini', 'codex', 'deepseek', 'docker', 'typescript', 'claude', 'python'].includes(n.id)
);
