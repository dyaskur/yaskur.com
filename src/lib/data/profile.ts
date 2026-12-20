export interface ExperienceItem {
  role: string;
  company: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
}

export interface SkillItem {
  name: string;
  level: number;
}

export interface ServiceItem {
  icon: 'laptop' | 'speed' | 'bulb' | 'server' | 'cloud' | 'shield';
  title: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: 'apps' | 'cms' | 'company';
  categoryLabel: string;
  description: string;
  image: string;
  url?: string;
}

export interface QuoteItem {
  text: string;
  author: string;
  subtitle: string;
}

export const SITE = {
  name: 'Muhammad Dyas Yaskur',
  shortName: 'Yaskur',
  title: 'Yaskur - Professional Web Developer & DevOps',
  description:
    'Muhammad Dyas Yaskur is a Software Engineer, Web Developer, DevOps Engineer, and System Administrator based in Yogyakarta, Indonesia.',
  url: 'https://yaskur.com',
  avatar: 'https://media.yaskur.com/file/src/hero.jpg',
  heroBg: 'https://media.yaskur.com/file/src/bg.jpg',
  resumeBg: 'https://media.yaskur.com/file/src/b4.jpg',
  quotesBg: 'https://media.yaskur.com/file/src/b2.jpg',
  contactBg: 'https://media.yaskur.com/file/src/b5.jpg',
  location: 'Yogyakarta, Indonesia',
  address: 'Monjali, Mlati, Sleman, Yogyakarta',
  phone: '+62 815 1777 7767',
  phoneHref: 'tel:+6281517777767',
  email: 'dyas@yaskur.com',
  roles: ['a Web Developer', 'a DevOps', 'a System Admin', 'a Pet Lover'],
  turnstileSiteKey: '0x4AAAAAAAzkJv0SSkTiC4Pk'
} as const;

export const SOCIALS = [
  { name: 'GitHub', url: 'https://github.com/dyaskur', icon: 'github' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/dyaskur/', icon: 'linkedin' },
  {
    name: 'Stack Overflow',
    url: 'https://stackoverflow.com/users/2671470/muhammad-dyas-yaskur',
    icon: 'stackoverflow'
  },
  { name: 'X / Twitter', url: 'https://twitter.com/dyaskur', icon: 'x' },
  { name: 'Instagram', url: 'https://instagram.com/dyaskur', icon: 'instagram' },
  { name: 'Facebook', url: 'https://facebook.com/dyaskur', icon: 'facebook' }
] as const;

export const EXPERIENCES: ExperienceItem[] = [
  { role: 'Software Engineer', company: 'RedAwning.com, Inc.' },
  { role: 'Software Engineer', company: 'PT Hier Digital' },
  { role: 'Backend Developer', company: 'Stockbit Pte Ltd' },
  { role: 'PHP Developer', company: 'PT. Software Seni Indonesia' }
];

export const EDUCATION: EducationItem[] = [
  { institution: 'Amikom University', degree: 'Bachelor of Science' },
  { institution: 'STIEBBANK', degree: 'Bachelor of Management' },
  { institution: 'SMK N Seyegan', degree: 'Major of Autotronic' }
];

export const SKILLS: SkillItem[] = [
  { name: 'Web Development', level: 90 },
  { name: 'Server Management', level: 80 },
  { name: 'Web Design', level: 75 },
  { name: 'DevOps', level: 75 }
];

export const SERVICES: ServiceItem[] = [
  {
    icon: 'laptop',
    title: 'Web Development',
    description:
      '10+ years of experience building scalable, reliable websites and web applications for dozens of clients and companies.'
  },
  {
    icon: 'speed',
    title: 'Web Optimization',
    description:
      'Maximize your website speed, Core Web Vitals, and technical SEO so your pages load fast and rank stronger.'
  },
  {
    icon: 'bulb',
    title: 'Web & Apps Consultation',
    description:
      'Facing architectural bottlenecks or scaling challenges? Reach out. Insha Allah I can help craft the right solution.'
  },
  {
    icon: 'server',
    title: 'Server Management',
    description:
      'Insha Allah, I handle Linux servers and cloud infrastructure across AWS, GCP, DigitalOcean, Vultr, and more.'
  },
  {
    icon: 'cloud',
    title: 'Server Monitoring',
    description:
      'Proactive server security, observability, and 99%+ uptime assurance backed by clear SLA commitment.'
  },
  {
    icon: 'shield',
    title: 'Whitehat Security Audit',
    description:
      'Ethical vulnerability assessment, server hardening, and web application security reviews to keep your systems safe.'
  }
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'absolute-poll',
    title: 'Absolute Poll',
    category: 'apps',
    categoryLabel: 'Google Workspace App',
    description: 'Interactive poll & survey productivity bot for Google Chat teams.',
    image: 'https://media.yaskur.com/file/src/portfolio/1.jpg',
    url: 'https://absolute-poll.yaskur.com'
  },
  {
    id: 'abang-translator',
    title: 'Abang Translator',
    category: 'apps',
    categoryLabel: 'Google Workspace App',
    description: 'Instant multilingual chat translation tool for distributed teams.',
    image: 'https://media.yaskur.com/file/src/portfolio/3.jpg'
  },
  {
    id: 'enterprise-cms',
    title: 'Custom Enterprise CMS',
    category: 'cms',
    categoryLabel: 'CMS & Web Platform',
    description: 'High-performance content management platform with SEO optimization.',
    image: 'https://media.yaskur.com/file/src/portfolio/2.jpg'
  },
  {
    id: 'editorial-portal',
    title: 'Editorial & Media Portal',
    category: 'cms',
    categoryLabel: 'CMS',
    description: 'Fast, cache-first publishing architecture engineered for heavy traffic.',
    image: 'https://media.yaskur.com/file/src/portfolio/4.jpg'
  },
  {
    id: 'corporate-showcase',
    title: 'Corporate Brand Showcase',
    category: 'company',
    categoryLabel: 'Company Profile',
    description: 'Responsive company profile with refined editorial layout and fast load time.',
    image: 'https://media.yaskur.com/file/src/portfolio/5.jpg'
  },
  {
    id: 'creative-studio',
    title: 'Creative Studio Identity',
    category: 'company',
    categoryLabel: 'Company Profile',
    description: 'Modern visual storytelling and digital presence for creative teams.',
    image: 'https://media.yaskur.com/file/src/portfolio/6.jpg'
  }
];

export const QUOTES: QuoteItem[] = [
  {
    text: 'While others are busy searching for the one they dream of, I am busy becoming the one worth dreaming of.',
    author: 'Dyas Yaskur',
    subtitle: 'Web Addict & Lifelong Learner'
  },
  {
    text: 'To make one good action succeed another, is the perfection of goodness.',
    author: 'Ali ibn Abi Talib',
    subtitle: 'the cousin of Nabawi ﷺ'
  },
  {
    text: 'Without knowledge action is useless and knowledge without action is futile.',
    author: 'Abu Bakr Abdullah',
    subtitle: 'the companion of Nabawi ﷺ'
  },
  {
    text: "No amount of worrying can change the future. Go easy on yourself, for the outcome of all affairs is determined by God's decree. If something is meant to go elsewhere, it will never come your way, but if it is yours by destiny, from you it cannot flee.",
    author: 'Umar ibn Al-Khattab',
    subtitle: 'the companion of Nabawi ﷺ'
  }
];
