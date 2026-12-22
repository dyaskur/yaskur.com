export interface ExperienceItem {
  role: string;
  company: string;
  period?: string;
  location?: string;
  summary: string;
  highlights: string[];
  stack: string[];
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

export interface ProjectLink {
  label: string;
  url: string;
  kind?: 'primary' | 'github' | 'store' | 'secondary';
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  category: 'workspace' | 'ai-oss' | 'systems' | 'mobile';
  categoryLabel: string;
  platform: string;
  status: 'Live' | 'Open Source' | 'Private Client' | 'Private App' | 'Marketplace';
  icon: 'benchmark' | 'mail' | 'wallet' | 'book' | 'wheel' | 'poll' | 'translate';
  impact: string;
  impactDetail?: string;
  highlightBadge?: string;
  isPrivate?: boolean;
  image?: string;
  description: string;
  story: string;
  highlights: string[];
  tags: string[];
  links: ProjectLink[];
  featured?: boolean;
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
  avatar: '/images/avatar.jpg',
  avatarSmall: '/images/avatar-small.webp',
  ogImage: '/images/og-image.png',
  heroBg: '/images/bg-hero.webp',
  resumeBg: '/images/bg-resume.webp',
  quotesBg: '/images/bg-quotes.webp',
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
  {
    role: 'Software Engineer',
    company: 'RedAwning.com, Inc.',
    summary:
      'Building and automating efficient, flexible, and fault-tolerant software and cloud infrastructure for a global online travel agency that connects travelers with vacation homes worldwide.',
    highlights: [
      'Design, build, and automate scalable backend services and cloud workflows across AWS IaaS and PaaS infrastructure.',
      'Collaborate and report directly to Engineering Managers across both Indonesia and US engineering teams.',
      'Apply Clean Code, Test-Driven Development (TDD), and Chain of Responsibility patterns to keep core systems maintainable and resilient.',
      'Leverage AI tools to maximize engineering productivity and share practical AI knowledge across teams to improve day-to-day workflows.'
    ],
    stack: ['Python', 'PHP', 'JavaScript', 'Redis', 'OpenSearch', 'Apache Solr', 'AWS', 'TDD', 'AI Workflows']
  },
  {
    role: 'Software & Infrastructure Engineer',
    company: 'PT Hier Digital',
    summary:
      'Held a dual role spanning full-stack software development, technical mentorship, CI/CD delivery, and cloud server operations across high-scale client platforms.',
    highlights: [
      'Built a high-volume email platform sending millions of emails monthly with real-time delivery, open, click, bounce, and complaint analytics.',
      'Engineered production platforms at scale, including an e-commerce system serving 300k+ users and a B2B exhibitions platform handling up to 75k visitors per event.',
      'Designed relational database architectures (ERD) and provided technical guidance and mentorship to software developers.',
      'Owned application deployments, CI/CD pipelines (Jenkins, CircleCI, GitHub Actions), and Linux/cloud server setup, monitoring, and performance tuning.'
    ],
    stack: [
      'PHP',
      'Go',
      'JavaScript',
      'Bash',
      'Laravel',
      'Express.js',
      'Vue.js',
      'MySQL',
      'PostgreSQL',
      'Redis',
      'AWS',
      'GCP',
      'CI/CD'
    ]
  },
  {
    role: 'Backend Developer',
    company: 'Stockbit Pte Ltd',
    summary:
      'Built new backend API features, search pipelines, and real-time data integrations for the company web platform.',
    highlights: [
      'Built and updated backend APIs for new product features on a customized CodeIgniter stack running on AWS EC2.',
      'Migrated real-time data streaming pipelines from Apache Kafka to AWS Kinesis.',
      'Exported data from MySQL to Elasticsearch and authored search queries to power fast platform lookups.',
      'Updated interactive charting features using Chart.js and resolved production bugs.'
    ],
    stack: [
      'PHP',
      'CodeIgniter',
      'MySQL',
      'Elasticsearch',
      'Redis',
      'AWS Kinesis',
      'Apache Kafka',
      'AWS EC2',
      'Chart.js'
    ]
  },
  {
    role: 'PHP Developer',
    company: 'PT. Software Seni Indonesia',
    summary:
      'Developed and maintained client websites and web applications using PHP frameworks and WordPress CMS.',
    highlights: [
      'Built and maintained custom web applications with CodeIgniter and Yii2.',
      'Developed, customized, and supported production websites on WordPress.'
    ],
    stack: ['PHP', 'CodeIgniter', 'Yii2', 'WordPress']
  }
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
      '10+ years of building fast, maintainable websites, custom web platforms, and workflow automation for clients and teams.'
  },
  {
    icon: 'speed',
    title: 'Web Optimization',
    description:
      'Improving page speed, Core Web Vitals, and technical SEO so your site feels snappy and performs better in search.'
  },
  {
    icon: 'bulb',
    title: 'Web & Apps Consultation',
    description:
      "Dealing with scaling bottlenecks, architecture choices, or costly SaaS workflows? Let's map out a pragmatic path forward."
  },
  {
    icon: 'server',
    title: 'Server Management',
    description:
      'Hands-on Linux and cloud infrastructure management across AWS, GCP, DigitalOcean, Vultr, and self-hosted setups.'
  },
  {
    icon: 'cloud',
    title: 'Server Monitoring',
    description:
      'Proactive uptime monitoring, observability, and incident readiness to keep your production services online and predictable.'
  },
  {
    icon: 'shield',
    title: 'Whitehat Security Audit',
    description:
      'Ethical vulnerability assessments, server hardening, and web application reviews to catch risks before they become incidents.'
  }
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'absolute-poll',
    title: 'Absolute Poll',
    tagline: 'Instant polls and quick surveys inside Google Chat',
    category: 'workspace',
    categoryLabel: 'Google Workspace',
    platform: 'Google Chat App',
    status: 'Marketplace',
    icon: 'poll',
    highlightBadge: '1M+ Users',
    impact: '1M+ Users on Google Workspace',
    impactDetail: 'Trusted by over 1 million users for fast team polling inside Google Chat',
    image: '/images/projects/absolute-poll.webp',
    description:
      'Interactive poll and survey productivity bot for Google Chat that lets teams create votes, collect feedback, and reach quick decisions without leaving their workspace.',
    story:
      'Built for distributed teams living in Google Chat who needed fast, frictionless voting inside chat spaces instead of bouncing out to external survey links.',
    highlights: [
      'Used by over 1 million users on Google Workspace',
      'Create and vote on interactive polls directly inside Google Chat rooms and threads',
      'Streamlines team consensus, scheduling votes, and quick feedback collection',
      'Zero context switching for distributed Google Workspace teams'
    ],
    tags: ['Google Chat', 'Google Workspace', 'Productivity Bot', 'Collaboration'],
    links: [
      {
        label: 'Workspace Marketplace',
        url: 'https://workspace.google.com/marketplace/app/absolute_poll/687007803052',
        kind: 'store'
      },
      {
        label: 'Website',
        url: 'https://absolute-poll.yaskur.com',
        kind: 'secondary'
      }
    ],
    featured: true
  },
  {
    id: 'abang-translator',
    title: 'Abang Translator',
    tagline: 'Real-time multilingual translation for Google Chat',
    category: 'workspace',
    categoryLabel: 'Google Workspace',
    platform: 'Google Chat App',
    status: 'Marketplace',
    icon: 'translate',
    highlightBadge: '1M+ Users',
    impact: '1M+ Users across 100+ languages',
    impactDetail: 'Trusted by over 1 million users to bridge language barriers in Google Chat',
    image: '/images/projects/abang-translator.webp',
    description:
      'Multilingual chat translation assistant for Google Chat that translates messages across 100+ languages directly in conversation so global teams communicate effortlessly.',
    story:
      'Designed to remove language friction for international teams and clients collaborating in Google Chat, keeping conversations flowing naturally without copy-pasting into external translators.',
    highlights: [
      'Used by over 1 million users on Google Workspace',
      'Translates messages across 100+ languages right inside Google Chat',
      'Helps multicultural and remote teams collaborate without app switching',
      'Built for fast, inclusive communication with international teammates and clients'
    ],
    tags: ['Google Chat', 'Google Workspace', 'Translation', 'Multilingual'],
    links: [
      {
        label: 'Workspace Marketplace',
        url: 'https://workspace.google.com/marketplace/app/abang_translator/963775668283',
        kind: 'store'
      }
    ],
    featured: true
  },
  {
    id: 'email-marketing-system',
    title: 'Email Marketing System',
    tagline: 'Custom high-volume campaign platform for an eyewear company',
    category: 'systems',
    categoryLabel: 'Custom Systems',
    platform: 'Custom Web Platform',
    status: 'Private Client',
    icon: 'mail',
    isPrivate: true,
    highlightBadge: 'Cut $2,000 Cost',
    impact: 'Cut $2,000/mo cost (-67%)',
    impactDetail: 'Reduced monthly spend from $3,000 down to $1,000 for an eyewear company',
    image: '/images/projects/email-marketing-system.webp',
    description:
      'Custom-built email marketing infrastructure engineered for an eyewear company to replace expensive SaaS tooling, slashing monthly email marketing costs from $3,000 down to $1,000.',
    story:
      'Before switching to my custom platform, the eyewear company was paying $3,000 per month for third-party email marketing software. By designing and building an in-house system tailored to their exact campaign volume and workflow, monthly costs dropped to $1,000, saving $2,000 every single month without sacrificing reliability.',
    highlights: [
      'Reduced monthly email marketing spend from $3,000 to $1,000, saving $2,000/month (67% reduction)',
      'Tailored specifically for an eyewear company and its customer campaign operations',
      'Eliminated restrictive per-subscriber SaaS pricing while keeping full infrastructure control'
    ],
    tags: ['Email Infrastructure', 'Cost Optimization', 'Backend Systems', 'Campaign Automation'],
    links: [],
    featured: true
  },
  {
    id: 'family-finance-tracking',
    title: 'Family Finance Tracking',
    tagline: 'Automated bank and e-wallet sync with AI receipt reading and WhatsApp integration',
    category: 'systems',
    categoryLabel: 'Custom Systems',
    platform: 'Web, WhatsApp & AI',
    status: 'Private App',
    icon: 'wallet',
    isPrivate: true,
    impact: 'Automated Bank & E-Wallet Sync + AI Receipt Reader',
    impactDetail: 'Zero-friction expense tracking with WhatsApp, auto-categorization, and budget alerts',
    image: '/images/projects/family-finance-tracking.webp',
    description:
      'A private family finance system that automatically syncs transactions from banks and e-wallets, fills categories automatically, reads e-receipts with AI, and integrates with WhatsApp for effortless daily budgeting.',
    story:
      'Built to remove the friction of manual family expense logging. Transactions from bank accounts and e-wallets sync automatically into the system with smart auto-categorization, AI-powered e-receipt scanning, WhatsApp integration for quick updates and summaries, plus monthly budgets, proactive alerts, and notifications.',
    highlights: [
      'Automatic transaction sync from bank accounts and e-wallets into one unified system',
      'Smart auto-categorization paired with an AI e-receipt reader for instant expense capture',
      'WhatsApp integration for effortless logging, summaries, and interactive checks',
      'Budget tracking with proactive spending alerts and real-time notifications'
    ],
    tags: ['Bank & E-Wallet Sync', 'AI E-Receipt Reader', 'WhatsApp Integration', 'Budgeting & Alerts'],
    links: [],
    featured: true
  },
  {
    id: 'aicsbench',
    title: 'AICSbench',
    tagline: 'Open benchmark measuring AI coding agent productivity',
    category: 'ai-oss',
    categoryLabel: 'AI & Open Source',
    platform: 'Web & Python CLI',
    status: 'Open Source',
    icon: 'benchmark',
    impact: 'Open-Source AI Agent Benchmark',
    impactDetail: 'Reproducible pass rates, token cost, and runtime across stacks',
    image: '/images/projects/aicsbench.webp',
    description:
      'An open, reproducible platform that measures and compares the software development productivity of AI coding agents, CLI harnesses, and models across real-world engineering tasks.',
    story:
      'Built to replace anecdotal AI coding hype with reproducible data. AICSbench evaluates coding agents on real software tasks and compares acceptance test pass rates, token efficiency, estimated API cost, and execution speed across backend and frontend stacks.',
    highlights: [
      'Evaluates AI coding agents, CLI harnesses, and LLMs on real software engineering tasks',
      'Measures acceptance test pass rate, token usage, estimated API cost, and runtime speed',
      'Compares multiple tech stacks including Express, FastAPI, Laravel, Spring Boot, Axum, and Go-Chi',
      'Community-driven open datasets and benchmark submissions managed via GitHub PR workflows'
    ],
    tags: ['Python', 'AI Agents', 'Benchmarking', 'Open Source'],
    links: [
      { label: 'aicsbench.com', url: 'https://aicsbench.com', kind: 'primary' },
      { label: 'GitHub', url: 'https://github.com/AICSbench/aicsbench', kind: 'github' }
    ],
    featured: true
  },
  {
    id: 'robaca',
    title: 'Robaca: Belajar Membaca PAUD',
    tagline: 'Early-reading Android app built for my own child',
    category: 'mobile',
    categoryLabel: 'Mobile App',
    platform: 'Android / Google Play',
    status: 'Live',
    icon: 'book',
    impact: 'Helped my own child learn to read',
    impactDetail: 'Personal project turned public Android app for ages 4 to 6',
    image: '/images/projects/robaca.webp',
    description:
      'An interactive Indonesian early-reading app for ages 4 to 6 that I originally built for my own child, and it actually succeeded in teaching them how to read.',
    story:
      'Robaca started as a father building a better learning tool for his own child. Using a structured syllabic method, natural Indonesian voice narration, and playful mini-games, it helped my child go from recognizing letters to reading confidently, and is now published on Google Play for other families.',
    highlights: [
      'Built originally for my own child and successfully helped them learn to read',
      'Progressive syllabic curriculum from A-Z letters and syllables to digraphs (ng, ny) and full words',
      'Natural Indonesian voice guidance, interactive Robaca mascot, word album, and mini-games',
      'Privacy-first and offline-friendly: 100% local progress storage with Parents Area and zero child data tracking'
    ],
    tags: ['Android', 'Google Play', 'EdTech', 'Offline-First', 'Privacy-First'],
    links: [
      {
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.yaskur.belajarmembaca',
        kind: 'store'
      }
    ],
    featured: true
  },
  {
    id: 'absolute-spin',
    title: 'Absolute Spin (Wheel of Names)',
    tagline: 'Interactive random picker wheel inside Google Meet',
    category: 'workspace',
    categoryLabel: 'Google Workspace',
    platform: 'Google Meet Add-on',
    status: 'Marketplace',
    icon: 'wheel',
    impact: 'Published on Google Workspace Marketplace',
    impactDetail: 'Native Google Meet activity for teams and classrooms',
    image: '/images/projects/absolute-spin.webp',
    description:
      'Interactive spin-the-wheel random selection add-on built directly for Google Meet sessions, helping hosts, educators, and teams run engaging picks, standups, and giveaways.',
    story:
      'Inspired by classic Wheel of Names pickers, Absolute Spin brings fair and visual random selection directly inside Google Meet so hosts never have to fumble with screen sharing or external browser tabs.',
    highlights: [
      'Runs natively inside Google Meet without leaving the call or switching tabs',
      'Great for picking standup speakers, classroom participation, team icebreakers, and giveaways',
      'Officially published and installable via the Google Workspace Marketplace'
    ],
    tags: ['Google Meet', 'Google Workspace', 'Marketplace Add-on', 'Team Engagement'],
    links: [
      {
        label: 'Workspace Marketplace',
        url: 'https://workspace.google.com/marketplace/app/absolute_spin_wheel_of_names/913240178330?hl=in',
        kind: 'store'
      }
    ]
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
