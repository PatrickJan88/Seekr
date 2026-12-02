export interface EvaluatorMatchJobInput {
  title?: string;
  category?: string;
  tags?: string[];
  description?: string;
}

export interface PendingEvaluatorTransfer {
  seq: number;
  jobDescription: string;
  targetRole: string;
  jobTitle: string;
  companyName: string;
  jobUrl?: string;
}

interface RoleMatcherRule {
  roleId: string;
  titleExact: string[];
  keywords: string[];
}

const GENERAL_EVALUATOR_ID = 'All-round Evaluator';

const INDUSTRY_ROLE_RULES: RoleMatcherRule[] = [
  {
    roleId: 'LLM Engineer',
    titleExact: [
      'llm engineer',
      'generative ai engineer',
      'genai engineer',
      'prompt engineer',
      'agentic engineer',
      'ai agent engineer',
      'agent systems engineer',
    ],
    keywords: [
      'llm',
      'large language model',
      'langchain',
      'llamaindex',
      'rag',
      'retrieval augmented generation',
      'agentic',
      'prompt engineering',
      'fine-tuning',
      'rlhf',
      'foundation model',
      'openai api',
      'anthropic',
    ],
  },
  {
    roleId: 'AI Engineer',
    titleExact: [
      'ai engineer',
      'machine learning engineer',
      'ml engineer',
      'deep learning engineer',
      'applied ai scientist',
      'research engineer',
      'computer vision engineer',
      'nlp engineer',
    ],
    keywords: [
      'machine learning',
      'deep learning',
      'pytorch',
      'tensorflow',
      'computer vision',
      'nlp',
      'natural language processing',
      'neural network',
      'model training',
      'mlops',
      'scikit-learn',
      'hugging face',
      'generative ai',
    ],
  },
  {
    roleId: 'Frontend Developer',
    titleExact: [
      'frontend developer',
      'front-end developer',
      'front end developer',
      'frontend engineer',
      'front-end engineer',
      'front end engineer',
      'ui engineer',
      'web developer',
      'react developer',
      'react engineer',
    ],
    keywords: [
      'frontend',
      'front-end',
      'front end',
      'react',
      'next.js',
      'nextjs',
      'vue.js',
      'vuejs',
      'angular',
      'svelte',
      'tailwind',
      'css architecture',
      'web performance',
    ],
  },
  {
    roleId: 'Backend Developer',
    titleExact: [
      'backend developer',
      'back-end developer',
      'back end developer',
      'backend engineer',
      'back-end engineer',
      'back end engineer',
      'api engineer',
      'server engineer',
    ],
    keywords: [
      'backend',
      'back-end',
      'back end',
      'microservices',
      'rest api',
      'graphql',
      'node.js',
      'golang',
      'django',
      'fastapi',
      'spring boot',
      'postgresql',
      'kafka',
    ],
  },
  {
    roleId: 'Fullstack Developer',
    titleExact: [
      'fullstack developer',
      'full-stack developer',
      'full stack developer',
      'fullstack engineer',
      'full-stack engineer',
      'full stack engineer',
      'software engineer',
      'software developer',
    ],
    keywords: [
      'fullstack',
      'full-stack',
      'full stack',
      'end-to-end web',
      'react and node',
      'typescript and node',
    ],
  },
  {
    roleId: 'Mobile Developer',
    titleExact: [
      'mobile developer',
      'mobile engineer',
      'mobile app developer',
      'ios developer',
      'ios engineer',
      'android developer',
      'android engineer',
      'flutter developer',
      'react native developer',
    ],
    keywords: [
      'ios',
      'android',
      'swift',
      'swiftui',
      'kotlin',
      'flutter',
      'react native',
      'mobile app',
      'xcode',
    ],
  },
  {
    roleId: 'Game Developer',
    titleExact: [
      'game developer',
      'game engineer',
      'gameplay programmer',
      'gameplay engineer',
      'graphics programmer',
      'unity developer',
      'unreal developer',
    ],
    keywords: [
      'unity',
      'unreal engine',
      'godot',
      'gameplay',
      'shader',
      'vulkan',
      'directx',
      'opengl',
      'game development',
      '3d engine',
    ],
  },
  {
    roleId: 'UX/UI Designer',
    titleExact: [
      'ux/ui designer',
      'ui/ux designer',
      'ux designer',
      'ui designer',
      'product designer',
      'interaction designer',
      'visual designer',
      'ux researcher',
      'design lead',
    ],
    keywords: [
      'ux/ui',
      'ui/ux',
      'figma',
      'wireframing',
      'prototyping',
      'user research',
      'usability testing',
      'design system',
      'design systems',
      'user experience',
      'interaction design',
    ],
  },
  {
    roleId: 'Product Manager',
    titleExact: [
      'product manager',
      'technical product manager',
      'ai product manager',
      'senior product manager',
      'product owner',
      'program manager',
      'product lead',
      'head of product',
    ],
    keywords: [
      'product management',
      'product roadmap',
      'product strategy',
      'product owner',
      'agile delivery',
      'backlog prioritization',
      'go-to-market',
      'user metrics',
    ],
  },
  {
    roleId: 'Data Analyst',
    titleExact: [
      'data analyst',
      'business intelligence analyst',
      'bi analyst',
      'analytics engineer',
      'product analyst',
      'quantitative analyst',
    ],
    keywords: [
      'data analysis',
      'data analytics',
      'business intelligence',
      'tableau',
      'power bi',
      'looker',
      'funnel metrics',
      'a/b testing',
      'sql reporting',
      'dashboards',
    ],
  },
  {
    roleId: 'QA Engineer',
    titleExact: [
      'qa engineer',
      'quality assurance engineer',
      'test engineer',
      'automation engineer',
      'qa automation engineer',
      'sdet',
      'software development engineer in test',
    ],
    keywords: [
      'quality assurance',
      'test automation',
      'automated testing',
      'playwright',
      'cypress',
      'selenium',
      'regression testing',
      'integration testing',
      'sdet',
    ],
  },
  {
    roleId: 'Systems Architect',
    titleExact: [
      'systems architect',
      'system architect',
      'solutions architect',
      'solution architect',
      'cloud architect',
      'enterprise architect',
      'infrastructure architect',
      'devops engineer',
      'site reliability engineer',
      'cloud engineer',
      'platform engineer',
      'security engineer',
    ],
    keywords: [
      'distributed systems',
      'systems architecture',
      'cloud architecture',
      'high availability',
      'kubernetes',
      'terraform',
      'devops',
      'site reliability',
      'cloud security',
      'infrastructure as code',
    ],
  },
];

const ACADEMIC_ROLE_RULES: RoleMatcherRule[] = [
  {
    roleId: 'Computer Science',
    titleExact: ['computer science', 'artificial intelligence', 'machine learning', 'robotics', 'cybersecurity', 'data science'],
    keywords: ['computer science', 'algorithms', 'artificial intelligence', 'machine learning', 'systems', 'distributed computing', 'nlp', 'robotics', 'software engineering'],
  },
  {
    roleId: 'Life Sciences',
    titleExact: ['biology', 'biomedical', 'life sciences', 'genetics', 'neuroscience', 'bioinformatics', 'medicine', 'biochemistry'],
    keywords: ['biology', 'biomedical', 'genetics', 'genomics', 'neuroscience', 'bioinformatics', 'biochemistry', 'immunology', 'molecular', 'clinical', 'cell biology'],
  },
  {
    roleId: 'Physics & Astronomy',
    titleExact: ['physics', 'astrophysics', 'astronomy', 'quantum', 'photonics'],
    keywords: ['physics', 'astrophysics', 'astronomy', 'quantum', 'particle', 'optics', 'photonics', 'condensed matter', 'cosmology'],
  },
  {
    roleId: 'Mathematics',
    titleExact: ['mathematics', 'statistics', 'applied mathematics', 'cryptography'],
    keywords: ['mathematics', 'applied math', 'pure math', 'statistics', 'statistical', 'probability', 'cryptography', 'topology', 'stochastic'],
  },
  {
    roleId: 'Chemistry',
    titleExact: ['chemistry', 'chemical sciences', 'materials science'],
    keywords: ['chemistry', 'organic chemistry', 'inorganic', 'catalysis', 'polymer', 'spectroscopy', 'materials science', 'electrochemistry'],
  },
  {
    roleId: 'Engineering',
    titleExact: ['mechanical engineering', 'electrical engineering', 'civil engineering', 'aerospace engineering', 'chemical engineering', 'structural engineering'],
    keywords: ['mechanical engineering', 'electrical engineering', 'civil engineering', 'aerospace', 'chemical engineering', 'mechatronics', 'thermodynamics', 'control systems'],
  },
  {
    roleId: 'Social Sciences',
    titleExact: ['psychology', 'sociology', 'economics', 'political science', 'anthropology', 'linguistics', 'public policy'],
    keywords: ['psychology', 'sociology', 'economics', 'econometrics', 'political science', 'anthropology', 'linguistics', 'public policy', 'behavioral'],
  },
  {
    roleId: 'Humanities',
    titleExact: ['history', 'philosophy', 'literature', 'classics', 'languages', 'art history'],
    keywords: ['history', 'philosophy', 'literature', 'humanities', 'classics', 'historiography', 'cultural studies', 'languages', 'ethics'],
  },
  {
    roleId: 'Earth Sciences',
    titleExact: ['earth sciences', 'geology', 'climate science', 'oceanography', 'environmental science'],
    keywords: ['geology', 'climate', 'oceanography', 'environmental science', 'geophysics', 'meteorology', 'hydrology', 'atmospheric', 'earth science'],
  },
  {
    roleId: 'Business & Management',
    titleExact: ['business', 'management', 'finance', 'marketing', 'accounting', 'entrepreneurship'],
    keywords: ['business', 'management', 'corporate finance', 'marketing', 'accounting', 'supply chain', 'organizational behavior', 'entrepreneurship', 'strategy'],
  },
];

function containsTerm(text: string, term: string): boolean {
  if (!text || !term) return false;
  const escaped = term.trim().toLowerCase().replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  const prefix = /^\w/.test(term) ? '\\b' : '(?:^|\\s|[^a-zA-Z0-9])';
  const suffix = /\w$/.test(term) ? '\\b' : '(?=$|\\s|[^a-zA-Z0-9])';
  return new RegExp(`${prefix}${escaped}${suffix}`, 'i').test(text);
}

/**
 * Matches a job posting to the best-fitting AI Evaluator persona ID.
 * Falls back to the General ('All-round Evaluator') persona when no specialist role matches.
 */
export function matchEvaluatorRole(
  job: EvaluatorMatchJobInput,
  trackingSystem: 'industry' | 'academic' = 'industry'
): string {
  const title = (job.title || '').toLowerCase();
  const meta = `${job.category || ''} ${(job.tags || []).join(' ')}`.toLowerCase();
  const desc = (job.description || '').toLowerCase().slice(0, 3500);

  const rules = trackingSystem === 'academic' ? ACADEMIC_ROLE_RULES : INDUSTRY_ROLE_RULES;

  let bestRoleId = GENERAL_EVALUATOR_ID;
  let bestScore = 0;

  for (const rule of rules) {
    let score = 0;

    for (const phrase of rule.titleExact) {
      if (containsTerm(title, phrase)) {
        score += 10;
      } else if (containsTerm(meta, phrase)) {
        score += 4;
      }
    }

    for (const kw of rule.keywords) {
      if (containsTerm(title, kw)) {
        score += 5;
      } else if (containsTerm(meta, kw)) {
        score += 2;
      } else if (containsTerm(desc, kw)) {
        score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestRoleId = rule.roleId;
    }
  }

  // Require meaningful signal rather than a stray single word in body text
  if (bestScore < 3) {
    return GENERAL_EVALUATOR_ID;
  }

  return bestRoleId;
}
