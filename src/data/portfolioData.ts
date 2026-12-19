export interface WorldZone {
  id: string;
  index: number;
  code: string;
  navLabel: string;
  title: string;
  progressRange: [number, number];
}

export interface SkillNode {
  id: string;
  name: string;
  category: string;
  levelLabel: string;
  progress?: number;
  description: string;
  usage: string;
  connections: string[];
}

export interface TechNode {
  id: string;
  name: string;
  role: string;
  description: string;
}

export type ProjectGroup = 'utilities' | 'security' | 'web';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  category: string;
  group: ProjectGroup;
  status: string;
  featured?: boolean;
  description: string;
  details: string;
  highlights?: string[];
  metrics?: ProjectMetric[];
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  releaseUrl?: string;
  accentColor: string;
  sculpture: 'bot-core' | 'pocket-cubes' | 'cyber-shield' | 'spatial-frame' | 'store-towers' | 'builder-forge';
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  deliverables: string[];
  stackNote: string;
}

export interface JourneyStep {
  id: string;
  phase: string;
  title: string;
  description: string;
  highlight?: string;
}

export interface SocialChannel {
  id: string;
  label: string;
  handle: string;
  href: string;
  kind: 'github' | 'youtube' | 'discord' | 'email' | 'instagram' | 'facebook';
}

export const BRAND_PROFILE = {
  brand: 'NOVA SLAYER',
  name: 'Chandan Kumar',
  title: 'Discord Bots & Web Developer',
  tagline: 'Building useful bots and thoughtful web experiences, one project at a time.',
  location: 'New Delhi, India',
  status: 'Student',
  education: 'Class 12 — Arts with Economics',
  experience: 'Fresher',
  email: 'chandansharma35831@gmail.com',
  aboutParagraphs: [
    "My name is Chandan Kumar, and I live in New Delhi, India. I'm currently studying Arts with Economics in Class 12. I enjoy exploring new things, learning how they work, and building projects of my own.",
    'I develop using an Android device, without a laptop or computer, and keep learning by creating, testing, and sharing my work. Alongside development, I also enjoy gaming.',
  ],
  aboutTraits: [
    { label: 'Name', value: 'Chandan Kumar' },
    { label: 'Location', value: 'New Delhi, India' },
    { label: 'Education', value: 'Class 12, Arts with Economics' },
    { label: 'Current Status', value: 'Student' },
    { label: 'Experience', value: 'Fresher' },
    { label: 'Dev Rig', value: 'Android Device' },
  ],
};

export const WORLD_ZONES: WorldZone[] = [
  {
    id: 'arrival',
    index: 0,
    code: '01',
    navLabel: 'Home',
    title: 'Home',
    progressRange: [0, 0.16],
  },
  {
    id: 'about',
    index: 1,
    code: '02',
    navLabel: 'About',
    title: 'About',
    progressRange: [0.16, 0.34],
  },
  {
    id: 'skills',
    index: 2,
    code: '03',
    navLabel: 'Skills',
    title: 'Skills',
    progressRange: [0.34, 0.52],
  },
  {
    id: 'projects',
    index: 3,
    code: '04',
    navLabel: 'Projects',
    title: 'Projects',
    progressRange: [0.52, 0.72],
  },
  {
    id: 'journey',
    index: 4,
    code: '05',
    navLabel: 'Journey',
    title: 'Journey',
    progressRange: [0.72, 0.88],
  },
  {
    id: 'contact',
    index: 5,
    code: '06',
    navLabel: 'Contact',
    title: 'Contact',
    progressRange: [0.88, 1.0],
  },
];

export const SKILL_NODES: SkillNode[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'Core Language',
    levelLabel: '56% Learning Progress',
    progress: 56,
    description:
      'Developing strong foundational logic, scripting fluency, and problem-solving patterns through regular practice.',
    usage: 'Automation scripts, algorithmic fundamentals, and backend experiments.',
    connections: ['nodejs', 'javascript'],
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'Semantic Markup',
    levelLabel: 'Core Foundation',
    description:
      'Structuring accessible documents, semantic landmarks, and clean web hierarchies for responsive sites.',
    usage: 'Web apps, developer toolkits, and interactive interfaces.',
    connections: ['css', 'javascript'],
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Visual Systems',
    levelLabel: 'Styling & Layout',
    description:
      'Crafting responsive layouts, dark obsidian palettes, fluid typography, and purposeful micro-motion.',
    usage: 'Modern UI styling, grid architecture, and responsive mobile design.',
    connections: ['html', 'javascript'],
  },
  {
    id: 'javascript',
    name: 'JavaScript (Basic)',
    category: 'Client Interactivity',
    levelLabel: 'Interactive Logic',
    description:
      'Adding interactive behavior, DOM manipulation, client-side utility logic, and API calls to web builds.',
    usage: 'Client-side security tools, browser utilities, and interactive dashboards.',
    connections: ['html', 'css', 'nodejs', 'python'],
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Server & Bot Runtime',
    levelLabel: 'Bots & Dashboards',
    description:
      'Powering Discord bots, Express backend routes, and connected bot dashboard APIs.',
    usage: 'discord.js automations, slash-command systems, and Express dashboard APIs.',
    connections: ['javascript', 'python'],
  },
];

export const TECH_NODES: TechNode[] = [
  {
    id: 'github',
    name: 'GitHub',
    role: 'Version Control & Open Building',
    description:
      'Hosting public repositories, tracking commits, and sharing every learning milestone openly.',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    role: 'Primary Code Environment',
    description:
      'Everyday workspace for editing, structuring modules, and refining web and bot codebases.',
  },
  {
    id: 'supabase',
    name: 'Supabase',
    role: 'Database & Backend Layer',
    description:
      'Exploring PostgreSQL storage, auth flows, and real-time persistence for connected apps.',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    role: 'Edge Web Deployment',
    description:
      'Shipping frontend builds and fast web experiments live with clean continuous deploys.',
  },
  {
    id: 'netlify',
    name: 'Netlify',
    role: 'Static & Web Hosting',
    description:
      'Deploying static web utilities and browser tools quickly for public access.',
  },
  {
    id: 'express',
    name: 'Express',
    role: 'Node.js Web & Dashboard Server',
    description:
      'Building lightweight HTTP endpoints and backend routing for Discord bot dashboards.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'devpocket',
    index: '01',
    name: 'DevPocket (NullKit)',
    category: 'Offline Developer Instrument OS',
    group: 'utilities',
    status: 'Live',
    featured: true,
    description:
      'A tactile, zero-lag developer instrument OS with 150 local-first utilities, ⌘K Spotlight palette, and an Android APK release.',
    details:
      'Offline-first PWA (nullkit-v3) featuring a 6-view app shell (Home, Tools, Saved, Sets, Log, Prefs), 4 Obsidian-to-OLED surface tones, 3 catalog views, Instrument Studio Sheet, and zero-FOUC theme persistence.',
    highlights: [
      '150 offline developer instruments across formatting, crypto, web & math',
      'Multi-view shell with ⌘K Spotlight palette & Instrument Studio Sheet',
      'Pre-paint 4-tone surface system + native Android APK release',
    ],
    metrics: [
      { label: 'Instruments', value: '150 Tools' },
      { label: 'Runtime', value: 'Offline PWA' },
      { label: 'Mobile', value: 'Android APK' },
    ],
    technologies: ['JavaScript', 'Offline PWA', 'Service Worker', 'Android APK'],
    githubUrl: 'https://github.com/Nova-Slayer/DevPocket',
    liveUrl: 'https://nullkit.web.app',
    releaseUrl: 'https://github.com/Nova-Slayer/DevPocket/releases',
    accentColor: '#9bb4ff',
    sculpture: 'pocket-cubes',
  },
  {
    id: 'monolith-studio',
    index: '02',
    name: 'Monolith Studio',
    category: 'Workspace & Client Portal',
    group: 'web',
    status: 'Live',
    featured: true,
    description:
      'Tactile precision workspace and client portal for tracking projects, tasks, live shareable progress links, notes, and focus sessions.',
    details:
      'Built with React 18, TypeScript, Tailwind CSS, TanStack Query, and Supabase Auth & database policies—combining project dashboards, calendars, Markdown notes, habits, focus timers, and public client portals.',
    highlights: [
      'Unified workspace for projects, tasks, notes, calendar & focus rounds',
      'Shareable public project progress links for direct client review',
      'Supabase authentication, access rules & customizable density/theme',
    ],
    metrics: [
      { label: 'Core', value: 'Client Portal' },
      { label: 'Backend', value: 'Supabase' },
      { label: 'Stack', value: 'React 18 + TS' },
    ],
    technologies: ['React 18', 'TypeScript', 'Tailwind', 'Supabase'],
    githubUrl: 'https://github.com/Nova-Slayer/Monolith-Studio',
    liveUrl: 'https://monolithio.web.app',
    accentColor: '#b4a7ff',
    sculpture: 'builder-forge',
  },
  {
    id: 'cyberlab',
    index: '03',
    name: 'CyberLab',
    category: 'Client-Side Security Toolkit',
    group: 'security',
    status: 'Public Repository',
    description:
      'A browser-based security toolkit for hashing, JWT inspection, encoding and network calculations.',
    details:
      'Runs entirely in the browser with client-side cryptography primitives, token structure inspection, encoding helpers, and IPv4 subnet calculation tools.',
    highlights: [
      'Zero-backend hashing, Base64/URL encoding & JWT header/payload inspection',
      'Fast IPv4 subnet & network range calculations in pure browser JS',
    ],
    metrics: [
      { label: 'Privacy', value: '100% Local' },
      { label: 'Focus', value: 'Crypto & Net' },
      { label: 'Engine', value: 'WebCrypto' },
    ],
    technologies: ['HTML', 'CSS', 'JavaScript'],
    githubUrl: 'https://github.com/Nova-Slayer/cyberlab',
    accentColor: '#8cb8ff',
    sculpture: 'cyber-shield',
  },
  {
    id: 'portfolio',
    index: '04',
    name: 'Portfolio',
    category: 'Interactive 3D Web Architecture',
    group: 'web',
    status: 'Live',
    description:
      'A personal home on the web for collecting experiments, projects and the 3D engineering behind them.',
    details:
      'Interactive web portfolio combining React 19, Three.js custom GLSL liquid-chrome shaders, GSAP scroll choreography, and responsive mobile-first optimization.',
    highlights: [
      'Scroll-driven GSAP camera rig with custom GLSL liquid-chrome sculpture',
      'Accessible top-layer project inspector & subtle spatial WebAudio cues',
    ],
    metrics: [
      { label: '3D Engine', value: 'Three.js + R3F' },
      { label: 'Motion', value: 'GSAP 60fps' },
      { label: 'Surface', value: 'Liquid Chrome' },
    ],
    technologies: ['TypeScript', 'React', 'Three.js', 'GSAP'],
    githubUrl: 'https://github.com/Nova-Slayer/portfolio',
    liveUrl: 'https://nvsl.web.app',
    accentColor: '#c4c9d8',
    sculpture: 'spatial-frame',
  },
  {
    id: 'discord-bot-store',
    index: '05',
    name: 'Discord Bot Store',
    category: 'Bot Discovery Platform',
    group: 'web',
    status: 'Public Repository',
    description:
      'A discovery platform for Discord bots, focused on clean frontend architecture and user experience.',
    details:
      'Designed around structured bot browsing, clear visual hierarchy, and responsive layout patterns built specifically for Discord communities.',
    highlights: [
      'Structured category browsing & clean card hierarchy for community bots',
      'Responsive navigation patterns tuned for mobile & desktop Discord users',
    ],
    metrics: [
      { label: 'Focus', value: 'Discovery UI' },
      { label: 'Domain', value: 'Discord' },
      { label: 'Layout', value: 'Responsive' },
    ],
    technologies: ['Frontend', 'Discord'],
    githubUrl: 'https://github.com/Nova-Slayer/Discord-Bot-Store-Advanced',
    accentColor: '#9fb0ff',
    sculpture: 'store-towers',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'discord-bots',
    index: '01',
    title: 'Discord Bot Development',
    summary: 'Custom Discord bots with useful features and automation.',
    deliverables: [
      'Slash command systems & role/utility automations',
      'Custom interaction workflows & server-specific utility modes',
      'Clean Node.js / discord.js handler architecture',
    ],
    stackNote: 'Node.js · discord.js',
  },
  {
    id: 'websites',
    index: '02',
    title: 'Website Development',
    summary: 'Responsive and modern websites.',
    deliverables: [
      'Mobile-first layouts engineered for phones and desktops',
      'Semantic structure with thoughtful visual polish',
      'Deploy-ready builds for Vercel or Netlify',
    ],
    stackNote: 'HTML · CSS · JavaScript · React',
  },
  {
    id: 'dashboards',
    index: '03',
    title: 'Discord Bot Dashboards',
    summary: 'Interactive dashboards using Node.js and Express.',
    deliverables: [
      'Server configuration controls & bot status views',
      'Express routing & connected backend persistence',
      'Clean responsive control panels for communities',
    ],
    stackNote: 'Node.js · Express · Supabase',
  },
];

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'learning-dev',
    phase: 'STAGE 01',
    title: 'Learning development',
    description:
      'Starting out with curiosity, learning core software concepts directly from an Android device without a laptop.',
  },
  {
    id: 'exploring-python',
    phase: 'STAGE 02',
    title: 'Exploring Python',
    description:
      'Working consistently through Python fundamentals, logic building, and problem-solving patterns.',
    highlight: '56% progress',
  },
  {
    id: 'building-websites',
    phase: 'STAGE 03',
    title: 'Building websites',
    description:
      'Designing responsive interfaces and client-side utilities with HTML, CSS, and JavaScript.',
  },
  {
    id: 'discord-bots',
    phase: 'STAGE 04',
    title: 'Creating Discord bots',
    description:
      'Turning automation ideas into interactive Discord bots using Node.js, slash commands, and event handlers.',
  },
  {
    id: 'backend-experiments',
    phase: 'STAGE 05',
    title: 'Experimenting with backend technologies',
    description:
      'Connecting Express servers and exploring Supabase databases for bot dashboards and full-stack flows.',
  },
  {
    id: 'sharing-github',
    phase: 'STAGE 06',
    title: 'Sharing development progress on GitHub',
    description:
      'Publishing open repositories, iterating continuously, and learning in public one commit at a time.',
  },
];

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'Nova-Slayer',
    href: 'https://github.com/Nova-Slayer',
    kind: 'github',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@novaslayeryt',
    href: 'https://youtube.com/@novaslayeryt',
    kind: 'youtube',
  },
  {
    id: 'discord',
    label: 'Discord',
    handle: 'Join Server',
    href: 'https://discord.gg/VTU9XYJeqR',
    kind: 'discord',
  },
  {
    id: 'email',
    label: 'Email',
    handle: BRAND_PROFILE.email,
    href: `mailto:${BRAND_PROFILE.email}`,
    kind: 'email',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@chandanvx.exe',
    href: 'https://www.instagram.com/chandanvx.exe',
    kind: 'instagram',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'chandanvx',
    href: 'https://www.facebook.com/chandanvx',
    kind: 'facebook',
  },
];
