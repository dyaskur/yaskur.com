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
export type GyroFilter = 'all' | 'AI' | 'Cloud' | 'DevOps';

export interface GyroNode {
  id: TechIconId;
  name: string;
  category: TechCategory;
  filterGroup: 'AI' | 'Cloud' | 'DevOps';
  accent: string;
  tagline: string;
  plane: 'inner' | 'outer';
  /** Initial orbital angle in degrees (0deg = right, 90deg = bottom). */
  angle: number;
  opticalScale?: number;
}

export const GYRO_FILTERS: { id: GyroFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'AI', label: 'AI' },
  { id: 'Cloud', label: 'Cloud' },
  { id: 'DevOps', label: 'DevOps' }
];

export const GYRO_NODES: GyroNode[] = [
  // Inner tilted plane (+12deg, clockwise): AI & core coding stack
  {
    id: 'claude',
    name: 'Claude',
    category: 'AI',
    filterGroup: 'AI',
    accent: '#D97757',
    tagline: 'Architecture review & AI dev workflows',
    plane: 'inner',
    angle: 20
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Stack',
    filterGroup: 'AI',
    accent: '#FFD43B',
    tagline: 'AI tooling, CLIs & backend automation',
    plane: 'inner',
    angle: 80
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    category: 'AI',
    filterGroup: 'AI',
    accent: '#4D6BFE',
    tagline: 'Fast reasoning & open LLM benchmarks',
    plane: 'inner',
    angle: 140
  },
  {
    id: 'codex',
    name: 'OpenAI Codex',
    category: 'AI',
    filterGroup: 'AI',
    accent: '#7FA3FF',
    tagline: 'Autonomous coding & agent benchmarks',
    plane: 'inner',
    angle: 200
  },
  {
    id: 'gemini',
    name: 'Gemini',
    category: 'AI',
    filterGroup: 'AI',
    accent: '#4285F4',
    tagline: 'Multimodal AI & smart receipt parsing',
    plane: 'inner',
    angle: 260
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Stack',
    filterGroup: 'DevOps',
    accent: '#3178C6',
    tagline: 'Type-safe full-stack web apps',
    plane: 'inner',
    angle: 320,
    opticalScale: 0.92
  },

  // Outer tilted plane (-12deg, counter-clockwise): Cloud & Infrastructure
  {
    id: 'aws',
    name: 'AWS',
    category: 'Cloud',
    filterGroup: 'Cloud',
    accent: '#FF9900',
    tagline: 'Scalable production servers & automation',
    plane: 'outer',
    angle: 22.5,
    opticalScale: 1.12
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'DevOps',
    filterGroup: 'DevOps',
    accent: '#2496ED',
    tagline: 'Reproducible containers & deployments',
    plane: 'outer',
    angle: 67.5,
    opticalScale: 1.08
  },
  {
    id: 'oracle',
    name: 'Oracle Cloud',
    category: 'Cloud',
    filterGroup: 'Cloud',
    accent: '#F80000',
    tagline: 'Always-on cloud compute & infra',
    plane: 'outer',
    angle: 112.5,
    opticalScale: 1.1
  },
  {
    id: 'digitalocean',
    name: 'DigitalOcean',
    category: 'Cloud',
    filterGroup: 'Cloud',
    accent: '#0080FF',
    tagline: 'Fast cloud droplets & app hosting',
    plane: 'outer',
    angle: 157.5
  },
  {
    id: 'gcp',
    name: 'Google Cloud',
    category: 'Cloud',
    filterGroup: 'Cloud',
    accent: '#4285F4',
    tagline: 'Cloud infra & 1M+ user Workspace apps',
    plane: 'outer',
    angle: 202.5,
    opticalScale: 1.05
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    category: 'DevOps',
    filterGroup: 'DevOps',
    accent: '#326CE5',
    tagline: 'Cluster orchestration & resilient scaling',
    plane: 'outer',
    angle: 247.5
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'Cloud',
    filterGroup: 'Cloud',
    accent: '#F38020',
    tagline: 'Edge security, DNS & Turnstile protection',
    plane: 'outer',
    angle: 292.5,
    opticalScale: 1.12
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    category: 'Cloud',
    filterGroup: 'Cloud',
    accent: '#38BDF8',
    tagline: 'Enterprise cloud & hybrid workloads',
    plane: 'outer',
    angle: 337.5
  }
];
