/**
 * Central portfolio content, themes, 9-sector spatial definitions, and metadata.
 * Preserves all original Chandan Kumar / Nova-Slayer branding, projects, and links.
 */

export const THEMES = {
  nova: { a: '#4d7cff', b: '#8b5cf6', c: '#4dc8ff' },
  aurora: { a: '#22d3a0', b: '#3b82f6', c: '#7cf7ff' },
  ember: { a: '#ff7a45', b: '#ff4d8d', c: '#ffc857' },
  orchid: { a: '#c084fc', b: '#f472b6', c: '#93c5fd' },
  hyper: { a: '#ffcf4d', b: '#ff4d8d', c: '#4dffb0' }
};

export const SECTORS = [
  { id: 'home', label: 'Home', num: '01', world: 'SOL' },
  { id: 'preview', label: 'Preview', num: '02', world: 'DECK' },
  { id: 'about', label: 'About', num: '03', world: 'TERRA' },
  { id: 'skills', label: 'Skills', num: '04', world: 'KRONOS' },
  { id: 'projects', label: 'Projects', num: '05', world: 'ARES' },
  { id: 'journey', label: 'Journey', num: '06', world: 'GLACIA' },
  { id: 'focus', label: 'Focus', num: '07', world: 'THALASSA' },
  { id: 'online', label: 'Online', num: '08', world: 'RELAY' },
  { id: 'contact', label: 'Contact', num: '09', world: 'VOID' }
];

export const SKILLS = [
  {
    id: 'html',
    n: 'HTML',
    tier: 'Tier I · Foundation',
    role: 'Structural Architecture',
    hierarchyWeight: 1.18,
    c: '77,124,255',
    d: 'Semantic document architecture, accessibility landmarks, SEO schema, and clean DOM hierarchies.',
    tags: ['Semantic DOM', 'A11y', 'Metadata'],
    shapeLabel: 'Bracket Monolith',
    ic: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>'
  },
  {
    id: 'css',
    n: 'CSS',
    tier: 'Tier I · Foundation',
    role: 'Spatial Styling & Motion',
    hierarchyWeight: 1.12,
    c: '110,168,255',
    d: 'Responsive fluid grids, custom properties, perspective transforms, and purposeful interface motion.',
    tags: ['Responsive', 'Motion', 'Design Systems'],
    shapeLabel: 'Refractive Prism',
    ic: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 9h6v6H9z"/>'
  },
  {
    id: 'python',
    n: 'Python',
    tier: 'Tier II · Primary Stack',
    role: 'Automation & Backend Logic',
    hierarchyWeight: 1.06,
    c: '139,92,246',
    d: 'Scripting, file and workflow automation, CLI tooling, and structured backend logic building.',
    tags: ['Automation', 'Scripting', 'Backend'],
    shapeLabel: 'Dual-Helix Coil',
    ic: '<path d="M4 17l6-6-6-6M12 19h8"/>'
  },
  {
    id: 'ai',
    n: 'AI Prompting',
    tier: 'Tier III · Active Frontier',
    role: 'LLM Systems & Workflows',
    hierarchyWeight: 1.0,
    c: '77,200,255',
    d: 'Engineering structured workflows with LLMs and integrating AI into everyday development tools.',
    tags: ['LLM Workflows', 'Prompting', 'AI Tooling'],
    shapeLabel: 'Synaptic Neural Core',
    ic: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'
  },
  {
    id: 'js',
    n: 'JavaScript',
    tier: 'Tier IV · Kinetic Runtime',
    role: 'Interactive Web & 3D',
    hierarchyWeight: 0.96,
    c: '255,207,107',
    d: 'Interactive interfaces, event choreography, live API integration, and real-time spatial logic.',
    tags: ['DOM Logic', 'APIs', 'WebGL / 3D'],
    shapeLabel: 'Kinetic Gyro-Gear',
    ic: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>'
  }
];

export const PROJECTS = [
  {
    id: 'cyberlab',
    n: 'CyberLab',
    y: '2024',
    status: 'SHIPPED',
    c: '77,200,255',
    d: 'A 100% client-side security toolkit featuring cryptography, JWT decoding, and subnet calculation.',
    spec: 'Zero-backend cryptographic suite · Client-side JWT inspector · Subnet math engine',
    t: ['Security', 'Crypto', 'JWT'],
    g: 'https://github.com/Nova-Slayer/cyberlab',
    v: 'cyber'
  },
  {
    id: 'store',
    n: 'Discord Bot Store',
    y: '2024',
    status: 'SHIPPED',
    c: '139,92,246',
    d: 'A discovery platform for Discord bots, focused on clean frontend architecture and user experience.',
    spec: 'Modular bot directory · Category filtering · Clean responsive frontend architecture',
    t: ['Frontend', 'Discord'],
    g: 'https://github.com/Nova-Slayer/Discord-Bot-Store-Advanced',
    v: 'store'
  },
  {
    id: 'ai-builder',
    n: 'AI Bot Builder',
    y: '2025',
    status: 'NOW BUILDING',
    c: '77,124,255',
    d: 'Create and deploy Discord bots without boilerplate using AI-assisted development. Currently in progress.',
    spec: 'Prompt-to-bot scaffolding · Automated handler synthesis · Node.js deployment pipeline',
    t: ['AI', 'Node.js'],
    g: 'https://github.com/Nova-Slayer/Ai-Discord-Bot-Builder',
    v: 'ai',
    wip: true
  }
];

export const VIS = {
  cyber: '<svg viewBox="0 0 320 210" aria-hidden="true"><g class="deco a"><rect x="60" y="34" width="200" height="124" rx="10" fill="rgba(7,10,28,.9)" stroke="rgb(77,200,255)" stroke-width="1.5"/><line x1="60" y1="56" x2="260" y2="56" stroke="rgba(77,200,255,.5)"/><circle cx="74" cy="45" r="3" fill="rgb(77,200,255)"/><circle cx="85" cy="45" r="3" fill="rgba(77,200,255,.5)"/><rect x="76" y="72" width="90" height="6" rx="3" fill="rgba(77,200,255,.5)"/><rect x="76" y="88" width="130" height="6" rx="3" fill="rgba(255,255,255,.12)"/><rect x="76" y="104" width="70" height="6" rx="3" fill="rgba(255,255,255,.12)"/><rect x="76" y="120" width="110" height="6" rx="3" fill="rgba(139,92,246,.5)"/></g><g class="deco b" stroke="rgba(77,200,255,.6)" fill="rgb(77,200,255)"><line x1="260" y1="70" x2="296" y2="40"/><line x1="296" y1="40" x2="290" y2="110"/><line x1="290" y1="110" x2="260" y2="140"/><circle cx="296" cy="40" r="4"/><circle cx="290" cy="110" r="4"/><circle cx="260" cy="140" r="4"/></g></svg>',
  store: '<svg viewBox="0 0 320 210" aria-hidden="true"><g class="deco a"><rect x="40" y="30" width="150" height="110" rx="10" fill="rgba(7,10,28,.9)" stroke="rgb(139,92,246)" stroke-width="1.5"/><rect x="52" y="44" width="60" height="8" rx="4" fill="rgba(139,92,246,.6)"/><rect x="52" y="64" width="40" height="40" rx="8" fill="rgba(139,92,246,.2)"/><rect x="100" y="64" width="40" height="40" rx="8" fill="rgba(255,255,255,.08)"/><rect x="148" y="64" width="30" height="40" rx="8" fill="rgba(255,255,255,.08)"/><rect x="52" y="114" width="100" height="6" rx="3" fill="rgba(255,255,255,.12)"/></g><g class="deco b"><rect x="150" y="70" width="130" height="100" rx="10" fill="rgba(14,18,42,.95)" stroke="rgb(190,160,255)" stroke-width="1.5"/><circle cx="174" cy="96" r="12" fill="rgba(190,160,255,.3)"/><rect x="194" y="90" width="64" height="6" rx="3" fill="rgba(255,255,255,.25)"/><rect x="194" y="102" width="44" height="5" rx="3" fill="rgba(255,255,255,.1)"/><rect x="164" y="130" width="70" height="22" rx="11" fill="rgb(139,92,246)"/></g></svg>',
  ai: '<svg viewBox="0 0 320 210" aria-hidden="true"><g stroke="rgba(77,124,255,.55)" stroke-width="1.5"><line x1="160" y1="105" x2="60" y2="50"/><line x1="160" y1="105" x2="70" y2="160"/><line x1="160" y1="105" x2="260" y2="45"/><line x1="160" y1="105" x2="262" y2="160"/></g><g class="deco b" fill="rgb(139,92,246)"><circle cx="60" cy="50" r="7"/><circle cx="70" cy="160" r="7"/></g><g class="deco a" fill="rgb(77,200,255)"><circle cx="260" cy="45" r="7"/><circle cx="262" cy="160" r="7"/></g><circle cx="160" cy="105" r="24" fill="rgba(77,124,255,.2)" stroke="rgb(77,124,255)" stroke-width="2"/><circle cx="160" cy="105" r="9" fill="rgb(120,160,255)"/><g class="deco a"><rect x="196" y="76" width="54" height="22" rx="5" fill="rgba(7,10,28,.9)" stroke="rgba(77,200,255,.6)"/><rect x="202" y="84" width="26" height="4" rx="2" fill="rgba(77,200,255,.7)"/></g></svg>'
};

export const FOCUS_CODE = [
  "# automation.py\nimport os\n\ndef tidy(folder):\n    for f in os.listdir(folder):\n        print('sorting', f)\n\ntidy('downloads')",
  "/* interfaces.css */\n.card {\n  transform: perspective(900px)\n    rotateX(var(--tilt));\n  transition: transform .3s;\n}",
  "// ai-workflow.js\nconst idea = 'discord bot';\nconst plan = await ask(\n  `scaffold a ${idea}`\n);\nship(plan);"
];

export const FOCUS_FILES = ['automation.py', 'interfaces.css', 'ai-workflow.js'];

export const CONTACT_CFG = {
  email: ['chandansharma35831', 'gmail.com'].join('@'),
  resume: '',
  linkedin: ''
};
