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

export interface TechOrbitItem {
  id: TechIconId;
  name: string;
  category: 'AI' | 'Cloud' | 'DevOps' | 'Stack';
  accent: string;
  /** Starting orbital angle in degrees (0deg = right, 90deg = bottom). */
  angle: number;
  /** Subtle optical sizing adjustment so visually compact or wide logos feel balanced. */
  opticalScale?: number;
}

/**
 * Inner orbit (6 items): AI models/agents and core coding languages.
 * Spaced every 60deg starting at 20deg so none sit directly under the navbar
 * or above the scroll indicator at rest.
 */
export const INNER_ORBIT_TECH: TechOrbitItem[] = [
  { id: 'claude', name: 'Claude', category: 'AI', accent: '#D97757', angle: 20 },
  { id: 'python', name: 'Python', category: 'Stack', accent: '#FFD43B', angle: 80 },
  { id: 'deepseek', name: 'DeepSeek', category: 'AI', accent: '#4D6BFE', angle: 140 },
  { id: 'codex', name: 'OpenAI Codex', category: 'AI', accent: '#7FA3FF', angle: 200 },
  { id: 'gemini', name: 'Gemini', category: 'AI', accent: '#4285F4', angle: 260 },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Stack',
    accent: '#3178C6',
    angle: 320,
    opticalScale: 0.92
  }
];

/**
 * Outer orbit (8 items): cloud providers and infrastructure platforms.
 * Spaced every 45deg with a 22.5deg offset for balanced framing and alternating
 * chromatic rhythm across warm/multicolor and blue accents.
 */
export const OUTER_ORBIT_TECH: TechOrbitItem[] = [
  { id: 'aws', name: 'AWS', category: 'Cloud', accent: '#FF9900', angle: 22.5, opticalScale: 1.12 },
  {
    id: 'docker',
    name: 'Docker',
    category: 'DevOps',
    accent: '#2496ED',
    angle: 67.5,
    opticalScale: 1.08
  },
  {
    id: 'oracle',
    name: 'Oracle Cloud',
    category: 'Cloud',
    accent: '#F80000',
    angle: 112.5,
    opticalScale: 1.1
  },
  { id: 'digitalocean', name: 'DigitalOcean', category: 'Cloud', accent: '#0080FF', angle: 157.5 },
  {
    id: 'gcp',
    name: 'Google Cloud',
    category: 'Cloud',
    accent: '#4285F4',
    angle: 202.5,
    opticalScale: 1.05
  },
  { id: 'kubernetes', name: 'Kubernetes', category: 'DevOps', accent: '#326CE5', angle: 247.5 },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'Cloud',
    accent: '#F38020',
    angle: 292.5,
    opticalScale: 1.12
  },
  { id: 'azure', name: 'Microsoft Azure', category: 'Cloud', accent: '#38BDF8', angle: 337.5 }
];
