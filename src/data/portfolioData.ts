export interface WorldZone {
  id: string;
  index: number;
  code: string;
  navLabel: string;
  title: string;
  subtitle: string;
  z: number;
  accentHex: string;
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
  color: string;
  position: [number, number, number];
  shape: 'helix' | 'prism' | 'layers' | 'gyro' | 'hex';
}

export interface TechNode {
  id: string;
  name: string;
  role: string;
  description: string;
  color: string;
  position: [number, number, number];
  shape: 'monolith' | 'blade' | 'pillar' | 'pyramid' | 'diamond' | 'ring';
}

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  category: string;
  status: string;
  description: string;
  details: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  accentColor: string;
  sculpture: 'bot-core' | 'pocket-cubes' | 'cyber-shield' | 'spatial-frame' | 'store-towers' | 'builder-forge';
  position: [number, number, number];
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  deliverables: string[];
  stackNote: string;
  color: string;
  position: [number, number, number];
}

export interface JourneyStep {
  id: string;
  phase: string;
  title: string;
  description: string;
  highlight?: string;
  zOffset: number;
}

export interface SocialChannel {
  id: string;
  label: string;
  handle: string;
  href: string;
  kind: 'github' | 'youtube' | 'discord' | 'email' | 'instagram' | 'facebook';
  color: string;
  angle: number;
}

export const BRAND_PROFILE = {
  brand: 'NOVA SLAYER',
  name: 'Chandan Kumar',
  title: 'Discord Bots & Web Developer',
  tagline: 'Building useful bots and thoughtful web experiences, one project at a time.',
  location: 'New Delhi, India',
  availability: 'AVAILABLE FOR CREATIVE PROJECTS',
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
    code: 'ZONE 01',
    navLabel: 'Arrival',
    title: 'The Arrival',
    subtitle: 'Threshold of the Nova Slayer spatial universe',
    z: 0,
    accentHex: '#3b82f6',
    progressRange: [0, 0.125],
  },
  {
    id: 'about',
    index: 1,
    code: 'ZONE 02',
    navLabel: 'About',
    title: 'Identity Pavilion',
    subtitle: 'Story, discipline & Android-first craft',
    z: -28,
    accentHex: '#60a5fa',
    progressRange: [0.125, 0.25],
  },
  {
    id: 'skills',
    index: 2,
    code: 'ZONE 03',
    navLabel: 'Skills',
    title: 'Skill Constellation',
    subtitle: 'Interconnected languages and runtime capabilities',
    z: -58,
    accentHex: '#8b5cf6',
    progressRange: [0.25, 0.375],
  },
  {
    id: 'tech',
    index: 3,
    code: 'ZONE 04',
    navLabel: 'Tech Lab',
    title: 'Technology Lab',
    subtitle: 'Platforms, databases & deployment infrastructure',
    z: -88,
    accentHex: '#38bdf8',
    progressRange: [0.375, 0.5],
  },
  {
    id: 'projects',
    index: 4,
    code: 'ZONE 05',
    navLabel: 'Projects',
    title: 'Project Exhibition',
    subtitle: 'Suspended architectural showcases of public builds',
    z: -122,
    accentHex: '#3b82f6',
    progressRange: [0.5, 0.65],
  },
  {
    id: 'services',
    index: 5,
    code: 'ZONE 06',
    navLabel: 'Services',
    title: 'Creative Workshop',
    subtitle: 'Custom Discord systems, websites & dashboards',
    z: -152,
    accentHex: '#8b5cf6',
    progressRange: [0.65, 0.77],
  },
  {
    id: 'journey',
    index: 6,
    code: 'ZONE 07',
    navLabel: 'Journey',
    title: 'Progression Causeway',
    subtitle: 'Continuous practice & learning in public',
    z: -182,
    accentHex: '#60a5fa',
    progressRange: [0.77, 0.88],
  },
  {
    id: 'contact',
    index: 7,
    code: 'ZONE 08',
    navLabel: 'Contact',
    title: 'Communication Citadel',
    subtitle: 'Direct channels & full-world horizon',
    z: -212,
    accentHex: '#a78bfa',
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
    color: '#60a5fa',
    position: [0, 2.8, -58],
    shape: 'helix',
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
    color: '#38bdf8',
    position: [-4.2, 2.2, -55.8],
    shape: 'prism',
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
    color: '#818cf8',
    position: [-2.6, 4.3, -61.2],
    shape: 'layers',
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
    color: '#93c5fd',
    position: [3.2, 4.0, -56.2],
    shape: 'gyro',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Server & Bot Runtime',
    levelLabel: 'Bots & Dashboards',
    description:
      'Powering Discord bots, Express backend routes, and connected bot dashboard APIs.',
    usage: 'discord.js automations, Express servers, and AI bot workflows.',
    connections: ['javascript', 'python'],
    color: '#a78bfa',
    position: [4.4, 2.0, -61.0],
    shape: 'hex',
  },
];

export const TECH_NODES: TechNode[] = [
  {
    id: 'github',
    name: 'GitHub',
    role: 'Version Control & Open Building',
    description:
      'Hosting public repositories, tracking commits, and sharing every learning milestone openly.',
    color: '#60a5fa',
    position: [-4.8, 1.9, -85.5],
    shape: 'monolith',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    role: 'Primary Code Environment',
    description:
      'Everyday workspace for editing, structuring modules, and refining web and bot codebases.',
    color: '#38bdf8',
    position: [-2.6, 2.4, -89.5],
    shape: 'blade',
  },
  {
    id: 'supabase',
    name: 'Supabase',
    role: 'Database & Backend Layer',
    description:
      'Exploring PostgreSQL storage, auth flows, and real-time persistence for connected apps.',
    color: '#818cf8',
    position: [0, 2.8, -91.2],
    shape: 'pillar',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    role: 'Edge Web Deployment',
    description:
      'Shipping frontend builds and fast web experiments live with clean continuous deploys.',
    color: '#93c5fd',
    position: [2.6, 2.4, -89.5],
    shape: 'pyramid',
  },
  {
    id: 'netlify',
    name: 'Netlify',
    role: 'Static & Web Hosting',
    description:
      'Deploying static web utilities and browser tools quickly for public access.',
    color: '#a78bfa',
    position: [4.8, 1.9, -85.5],
    shape: 'diamond',
  },
  {
    id: 'express',
    name: 'Express',
    role: 'Node.js Web & Dashboard Server',
    description:
      'Building lightweight HTTP endpoints and backend routing for Discord bot dashboards.',
    color: '#60a5fa',
    position: [0, 1.5, -84.2],
    shape: 'ring',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ai-discord-bot',
    index: '01',
    name: 'AI Discord Bot',
    category: 'Discord Automation',
    status: 'Public Repository',
    description:
      'A customisable Discord bot with AI chat, provider switching, server-specific modes, conversation memory and slash commands.',
    details:
      'Built around discord.js with configurable Groq and Gemini inference providers, per-server behavioral modes, contextual memory, and slash command workflows.',
    technologies: ['discord.js', 'Groq', 'Gemini'],
    githubUrl: 'https://github.com/Nova-Slayer/Ai-Discord-Bot',
    accentColor: '#3b82f6',
    sculpture: 'bot-core',
    position: [-3.9, 2.0, -114],
  },
  {
    id: 'devpocket',
    index: '02',
    name: 'DevPocket',
    category: 'Offline Developer Utility Suite',
    status: 'Public Repository',
    description:
      'An offline-first toolkit bringing 150 developer utilities into one responsive browser workspace, with an Android release too.',
    details:
      'Engineered to work reliably offline on mobile and desktop browsers so developers can inspect, format, and compute utilities anywhere, including an Android release.',
    technologies: ['HTML', 'Offline-first', 'Android'],
    githubUrl: 'https://github.com/Nova-Slayer/DevPocket',
    accentColor: '#60a5fa',
    sculpture: 'pocket-cubes',
    position: [3.9, 2.2, -117],
  },
  {
    id: 'cyberlab',
    index: '03',
    name: 'CyberLab',
    category: 'Client-Side Security Toolkit',
    status: 'Public Repository',
    description:
      'A browser-based security toolkit for hashing, JWT inspection, encoding and network calculations.',
    details:
      'Runs entirely in the browser with client-side cryptography primitives, token structure inspection, encoding helpers, and subnet calculation tools.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    githubUrl: 'https://github.com/Nova-Slayer/cyberlab',
    accentColor: '#38bdf8',
    sculpture: 'cyber-shield',
    position: [-4.1, 2.1, -121.5],
  },
  {
    id: 'portfolio',
    index: '04',
    name: 'Portfolio',
    category: 'Spatial Web Architecture',
    status: 'In Progress',
    description:
      'A personal home on the web for collecting experiments, projects and the progress behind them.',
    details:
      'Evolving spatial interface bringing together real projects, technical exploration, and interactive 3D architecture on the web.',
    technologies: ['JavaScript', 'Web'],
    githubUrl: 'https://github.com/Nova-Slayer/portfolio',
    liveUrl: 'https://nvsl.netlify.app',
    accentColor: '#8b5cf6',
    sculpture: 'spatial-frame',
    position: [4.1, 2.1, -125],
  },
  {
    id: 'discord-bot-store',
    index: '05',
    name: 'Discord Bot Store',
    category: 'Bot Discovery Platform',
    status: 'Public Repository',
    description:
      'A discovery platform for Discord bots, focused on clean frontend architecture and user experience.',
    details:
      'Designed around structured bot browsing, clear visual hierarchy, and responsive layout patterns for Discord communities.',
    technologies: ['Frontend', 'Discord'],
    githubUrl: 'https://github.com/Nova-Slayer/Discord-Bot-Store-Advanced',
    accentColor: '#818cf8',
    sculpture: 'store-towers',
    position: [-3.8, 2.3, -129],
  },
  {
    id: 'ai-bot-builder',
    index: '06',
    name: 'AI Bot Builder',
    category: 'AI-Assisted Bot Synthesis',
    status: 'Currently In Progress',
    description:
      'Create and deploy Discord bots without boilerplate using AI-assisted development. Currently in progress.',
    details:
      'An ongoing Node.js and AI-driven builder exploring faster generation of structured Discord bot handlers without repetitive setup.',
    technologies: ['AI', 'Node.js'],
    githubUrl: 'https://github.com/Nova-Slayer/Ai-Discord-Bot-Builder',
    accentColor: '#a78bfa',
    sculpture: 'builder-forge',
    position: [3.8, 2.3, -132.5],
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
      'AI-powered chat & server-specific interaction modes',
      'Clean Node.js / discord.js handler architecture',
    ],
    stackNote: 'Node.js · discord.js',
    color: '#3b82f6',
    position: [-4.4, 2.0, -151],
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
    color: '#60a5fa',
    position: [0, 2.4, -155.5],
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
    color: '#8b5cf6',
    position: [4.4, 2.0, -151],
  },
];

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'learning-dev',
    phase: 'STAGE 01',
    title: 'Learning development',
    description:
      'Starting out with curiosity, learning core software concepts directly from an Android device without a laptop.',
    zOffset: 0,
  },
  {
    id: 'exploring-python',
    phase: 'STAGE 02',
    title: 'Exploring Python',
    description:
      'Working consistently through Python fundamentals, logic building, and problem-solving patterns.',
    highlight: '56% progress',
    zOffset: -4.5,
  },
  {
    id: 'building-websites',
    phase: 'STAGE 03',
    title: 'Building websites',
    description:
      'Designing responsive interfaces and client-side utilities with HTML, CSS, and JavaScript.',
    zOffset: -9,
  },
  {
    id: 'discord-bots',
    phase: 'STAGE 04',
    title: 'Creating Discord bots',
    description:
      'Turning automation ideas into interactive Discord bots using Node.js, slash commands, and AI providers.',
    zOffset: -13.5,
  },
  {
    id: 'backend-experiments',
    phase: 'STAGE 05',
    title: 'Experimenting with backend technologies',
    description:
      'Connecting Express servers and exploring Supabase databases for bot dashboards and full-stack flows.',
    zOffset: -18,
  },
  {
    id: 'sharing-github',
    phase: 'STAGE 06',
    title: 'Sharing development progress on GitHub',
    description:
      'Publishing open repositories, iterating continuously, and learning in public one commit at a time.',
    zOffset: -22.5,
  },
];

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'Nova-Slayer',
    href: 'https://github.com/Nova-Slayer',
    kind: 'github',
    color: '#60a5fa',
    angle: 0,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@novaslayeryt',
    href: 'https://youtube.com/@novaslayeryt?si=XoBLQae60mUnqSL7',
    kind: 'youtube',
    color: '#818cf8',
    angle: Math.PI / 3,
  },
  {
    id: 'discord',
    label: 'Discord',
    handle: 'Join Server',
    href: 'https://discord.gg/VTU9XYJeqR',
    kind: 'discord',
    color: '#8b5cf6',
    angle: (Math.PI * 2) / 3,
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'chandansharma35831@gmail.com',
    href: 'mailto:chandansharma35831@gmail.com',
    kind: 'email',
    color: '#38bdf8',
    angle: Math.PI,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@chandanvx.exe',
    href: 'https://www.instagram.com/chandanvx.exe?bqrl=MW00YTFoM240MGJzeQ==',
    kind: 'instagram',
    color: '#a78bfa',
    angle: (Math.PI * 4) / 3,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'chandanvx',
    href: 'https://www.facebook.com/chandanvx',
    kind: 'facebook',
    color: '#3b82f6',
    angle: (Math.PI * 5) / 3,
  },
];
