import { PreparedApplicationKit, UserResume } from '../types';
import { computeCvFingerprint } from '../db/applicationKits';
import {
  MarketPreferences,
  StoredMarketJobSnapshot,
  TailoredMarketDigest,
} from '../lib/marketPreferences';

const DEMO_NOW = Date.now();
const DEMO_CV_TEXT = `Maya Lindholm
Senior Product Designer · Stockholm, Sweden
maya.lindholm.demo@seekr.app · +46 70 123 4567 · linkedin.com/in/maya-lindholm-demo

Summary
Senior Product Designer with 7+ years designing B2B SaaS workflows, multi-platform design systems, and mobile consumer products across fintech and healthtech teams in Europe.

Skills
Technical: Interaction Design, Design Systems, Prototyping, Information Architecture, Usability Testing, Accessibility (WCAG 2.1), Design Tokens, HTML/CSS/React basics
Tools: Figma, Framer, Storybook, Linear, Maze, Dovetail, Notion
Domain: Fintech, Healthtech, Mobility, Enterprise Workflows, Agile Product Delivery

Experience
Senior Product Designer · Company X (2023 – Present) · Stockholm, Sweden
- Led end-to-end redesign of merchant payout and reconciliation workflows, cutting task completion time by 34%.
- Built and governed a 120-component Figma and Storybook design system adopted across 6 product squads.
- Partnered with PMs and frontend engineers through weekly discovery sprints and moderated usability sessions.

Product Designer · Company Y (2020 – 2023) · Stockholm, Sweden
- Designed iOS and Android booking flows serving 420k monthly active riders across Northern Europe.
- Increased mobile checkout conversion by 11% through iterative prototyping and A/B experiments.
- Created accessibility guidelines and token standards to align web and native experiences.

UI/UX Designer · Company Z (2018 – 2020) · Gothenburg, Sweden
- Delivered web apps, marketing sites, and component libraries for early-stage European startups.

Education
M.Sc. in Interaction Design · University A (2018)
`;

export const DEMO_PRODUCT_DESIGNER_RESUME: UserResume = {
  id: 'demo-product-designer-resume',
  userId: 'demo-user',
  fileName: 'Maya_Lindholm_Product_Designer_CV.pdf',
  fileSize: 248320,
  fileType: 'application/pdf',
  cvText: DEMO_CV_TEXT,
  uploadedAt: 1700000000000,
  updatedAt: 1700000000000,
};

export const DEMO_CV_FINGERPRINT = computeCvFingerprint(
  DEMO_PRODUCT_DESIGNER_RESUME.cvText,
  DEMO_PRODUCT_DESIGNER_RESUME.updatedAt
);

export const DEMO_MARKET_PREFERENCES: MarketPreferences = {
  enabled: true,
  targetRole: 'product-designer',
  targetRoles: ['product-designer'],
  newGradOnly: false,
  visaSponsorship: false,
  customFocusNote: 'Product Design, Design Systems, B2B SaaS',
  continent: 'Europe',
  country: '',
  city: '',
  locations: [{ continent: 'Europe', country: '', city: '' }],
  datePosted: '30d',
  reviewCadence: 'weekdays',
  reviewDays: [1, 2, 3, 4, 5],
  reviewTime: '09:00',
  updatedAt: 1700000000000,
};

const DEMO_JOB_SNAPSHOTS: Record<string, StoredMarketJobSnapshot> = {
  'demo-fy-1': {
    id: 'demo-fy-1',
    url: 'https://example.com/jobs/company-a-senior-product-designer',
    title: 'Senior Product Designer — Design Systems',
    company_name: 'Company A',
    company_logo: '',
    category: 'Design',
    tags: ['Design systems', 'Figma', 'Fintech'],
    job_type: 'Full-time',
    publication_date: new Date(DEMO_NOW - 1 * 86400000).toISOString(),
    candidate_required_location: 'Stockholm, Sweden',
    parsed_location: { continent: 'Europe', country: 'Sweden', city: 'Stockholm' },
    salary: '€78k – €92k',
    description:
      'Lead the evolution of Company A’s multi-brand design system across merchant dashboards, checkout flows, and mobile apps. Partner closely with frontend engineering on tokens, accessibility (WCAG 2.1), and Storybook documentation.',
    employer_reply_rate: '86%',
    employer_reply_speed: '2 days',
    source: 'demo',
  },
  'demo-fy-2': {
    id: 'demo-fy-2',
    url: 'https://example.com/jobs/company-b-staff-product-designer',
    title: 'Staff Product Designer — Core Workflows',
    company_name: 'Company B',
    company_logo: '',
    category: 'Design',
    tags: ['B2B SaaS', 'Healthtech', 'User research'],
    job_type: 'Full-time',
    publication_date: new Date(DEMO_NOW - 2 * 86400000).toISOString(),
    candidate_required_location: 'Remote, Europe',
    parsed_location: { continent: 'Remote / Global', country: 'Remote', city: '' },
    salary: '€85k – €102k',
    description:
      'Own complex clinician messaging and patient intake workflows for a growing European digital health platform at Company B. Run discovery research, shape product direction with PM and engineering leads, and mentor product designers.',
    employer_reply_rate: '79%',
    employer_reply_speed: '3 days',
    source: 'demo',
  },
  'demo-fy-3': {
    id: 'demo-fy-3',
    url: 'https://example.com/jobs/company-c-lead-product-designer',
    title: 'Lead Product Designer — Mobile App',
    company_name: 'Company C',
    company_logo: '',
    category: 'Design',
    tags: ['Mobile UX', 'iOS & Android', 'Experimentation'],
    job_type: 'Full-time',
    publication_date: new Date(DEMO_NOW - 3 * 86400000).toISOString(),
    candidate_required_location: 'Amsterdam, Netherlands',
    parsed_location: { continent: 'Europe', country: 'Netherlands', city: 'Amsterdam' },
    salary: '€82k – €96k',
    description:
      'Lead rider experience across Company C’s iOS and Android apps. Improve trip planning, booking conversion, and live ride tracking through rapid prototyping, usability testing, and data-informed iteration.',
    employer_reply_rate: '74%',
    employer_reply_speed: '4 days',
    source: 'demo',
  },
};

export const DEMO_FOR_YOU_DIGEST: TailoredMarketDigest = {
  digestSummary: '3 sample Product Designer matches prepared for demo preview.',
  tailoredJobs: [
    {
      jobId: 'demo-fy-1',
      fitScore: 94,
      extractedWorkModel: 'Hybrid',
      extractedCompensation: '€78k – €92k',
      extractedRequirements: ['Design systems', 'Figma & tokens', 'WCAG 2.1'],
      tailoredReason:
        'Strong match for your 7+ years in fintech product design and scaling a 120-component Figma and Storybook system across 6 squads.',
    },
    {
      jobId: 'demo-fy-2',
      fitScore: 91,
      extractedWorkModel: 'Remote',
      extractedCompensation: '€85k – €102k',
      extractedRequirements: ['B2B SaaS workflows', 'Discovery research', 'Systems thinking'],
      tailoredReason:
        'Aligns well with your experience simplifying multi-step operational workflows and leading research-backed redesigns with PM and engineering.',
    },
    {
      jobId: 'demo-fy-3',
      fitScore: 87,
      extractedWorkModel: 'Hybrid',
      extractedCompensation: '€82k – €96k',
      extractedRequirements: ['iOS & Android UX', 'A/B testing', 'Prototyping'],
      tailoredReason:
        'Matches your mobile booking background at Company Y, where iterative prototyping lifted checkout conversion by 11%.',
    },
  ],
  jobSnapshots: DEMO_JOB_SNAPSHOTS,
  modelUsed: 'demo-preview',
  generatedAt: DEMO_NOW,
  windowKey: 'demo-window',
  prefsSignature: 'demo-product-designer',
};

const BASE_EDUCATION = [
  {
    degree: 'M.Sc. in Interaction Design',
    institution: 'University A',
    year: '2018',
    details: 'Focus on human-centered systems and interactive prototyping',
  },
];

const BASE_CONTACT = {
  email: 'maya.lindholm.demo@seekr.app',
  phone: '+46 70 123 4567',
  location: 'Stockholm, Sweden',
  linkedin: 'linkedin.com/in/maya-lindholm-demo',
};

export const DEMO_APPLICATION_KITS: Record<string, PreparedApplicationKit> = {
  'demo-fy-1': {
    id: 'demo-kit-fy-1',
    userId: 'demo-user',
    jobId: 'demo-fy-1',
    jobTitle: DEMO_JOB_SNAPSHOTS['demo-fy-1'].title,
    companyName: DEMO_JOB_SNAPSHOTS['demo-fy-1'].company_name,
    jobLocation: DEMO_JOB_SNAPSHOTS['demo-fy-1'].candidate_required_location,
    jobUrl: DEMO_JOB_SNAPSHOTS['demo-fy-1'].url,
    employerReplyRate: '86%',
    employerReplySpeed: '2 days',
    cvFingerprint: DEMO_CV_FINGERPRINT,
    trackingSystem: 'industry',
    tailoredResume: {
      fullName: 'Maya Lindholm',
      title: 'Senior Product Designer · Design Systems & Fintech',
      contact: BASE_CONTACT,
      summary:
        'Senior Product Designer with 7+ years building scalable design systems and intuitive fintech workflows. Recently scaled a 120-component Figma and Storybook library across 6 squads while cutting merchant payout completion time by 34%.',
      skills: {
        technical: ['Design Systems', 'Design Tokens', 'Interaction Design', 'WCAG 2.1 Accessibility', 'Prototyping'],
        tools: ['Figma', 'Storybook', 'Framer', 'Linear', 'Maze'],
        domain: ['Fintech', 'Merchant Dashboards', 'Cross-Platform Governance', 'Developer Handoff'],
      },
      experience: [
        {
          role: 'Senior Product Designer',
          company: 'Company X',
          location: 'Stockholm, Sweden',
          period: '2023 – Present',
          bullets: [
            'Built and governed a 120-component Figma and Storybook design system adopted across 6 fintech product squads.',
            'Led the end-to-end redesign of merchant payout and reconciliation flows, cutting task completion time by 34%.',
            'Standardized semantic color, spacing, and typography tokens with frontend engineers to reduce UI QA regressions.',
          ],
        },
        {
          role: 'Product Designer',
          company: 'Company Y',
          location: 'Stockholm, Sweden',
          period: '2020 – 2023',
          bullets: [
            'Authored shared accessibility guidelines (WCAG 2.1) and token specs unifying web, iOS, and Android interfaces.',
            'Increased mobile checkout conversion by 11% through rapid prototyping and A/B experiments.',
          ],
        },
      ],
      education: BASE_EDUCATION,
    },
    coverLetter: `Dear Company A Hiring Team,

I am excited to apply for the Senior Product Designer — Design Systems role in Stockholm. Over the past seven years, I have focused on turning complex fintech workflows into consistent, accessible product experiences backed by durable design systems.

At Company X, I built and governed a 120-component Figma and Storybook library used by six product squads, aligning design tokens directly with production code. Alongside system governance, I redesigned merchant payout and reconciliation workflows, reducing task completion time by 34%.

Previously at Company Y, I defined accessibility guidelines and cross-platform token standards across web, iOS, and Android while contributing to an 11% lift in checkout conversion. I enjoy working side by side with frontend engineers to balance visual craft, technical feasibility, and adoption.

I would welcome the opportunity to discuss how my background can help Company A scale its multi-brand design system with confidence. Thank you for your time and consideration.

Sincerely,
Maya Lindholm`,
    qaItems: [
      {
        id: 'demo-q-1',
        question: 'Tell us about a design system you scaled across multiple teams.',
        answer:
          'At Company X, I built and maintained a 120-component Figma and Storybook library adopted by 6 squads. Pairing semantic tokens with lightweight contribution guidelines helped teams ship faster with fewer UI inconsistencies.',
        source: 'employer',
      },
      {
        id: 'demo-q-2',
        question: 'How do you collaborate with engineers during handoff?',
        answer:
          'I involve engineers early during architecture and token reviews, document states and accessibility behavior directly in Figma, and verify built components together in Storybook before release.',
        source: 'employer',
      },
      {
        id: 'demo-q-3',
        question: 'Are you authorized to work in Sweden?',
        answer: 'Yes, I am based in Stockholm and fully authorized to work in Sweden and across the EU.',
        source: 'universal',
      },
      {
        id: 'demo-q-4',
        question: 'What is your expected compensation range?',
        answer: 'I am targeting €78k – €92k annually depending on the full benefits and equity package.',
        source: 'universal',
      },
    ],
    modelUsed: 'demo-preview',
    createdAt: DEMO_NOW - 86400000,
    updatedAt: DEMO_NOW - 86400000,
  },
  'demo-fy-2': {
    id: 'demo-kit-fy-2',
    userId: 'demo-user',
    jobId: 'demo-fy-2',
    jobTitle: DEMO_JOB_SNAPSHOTS['demo-fy-2'].title,
    companyName: DEMO_JOB_SNAPSHOTS['demo-fy-2'].company_name,
    jobLocation: DEMO_JOB_SNAPSHOTS['demo-fy-2'].candidate_required_location,
    jobUrl: DEMO_JOB_SNAPSHOTS['demo-fy-2'].url,
    employerReplyRate: '79%',
    employerReplySpeed: '3 days',
    cvFingerprint: DEMO_CV_FINGERPRINT,
    trackingSystem: 'industry',
    appliedAt: DEMO_NOW - 43200000,
    tailoredResume: {
      fullName: 'Maya Lindholm',
      title: 'Staff Product Designer · Complex B2B Workflows',
      contact: BASE_CONTACT,
      summary:
        'Product designer experienced in untangling high-stakes operational workflows for B2B platforms. Combines qualitative discovery research, systems thinking, and close cross-functional leadership to deliver measurable clarity.',
      skills: {
        technical: ['Workflow Design', 'Information Architecture', 'Usability Testing', 'Design Systems', 'Accessibility'],
        tools: ['Figma', 'Dovetail', 'Maze', 'Storybook', 'Linear'],
        domain: ['B2B SaaS', 'Discovery Research', 'Product Strategy', 'Design Mentorship'],
      },
      experience: [
        {
          role: 'Senior Product Designer',
          company: 'Company X',
          location: 'Stockholm, Sweden',
          period: '2023 – Present',
          bullets: [
            'Led discovery and redesign of complex payout and reconciliation workflows, reducing task time by 34%.',
            'Facilitated weekly research syntheses with PM and engineering leads to prioritize high-impact usability fixes.',
            'Mentored designers on structuring component specs and systems-level problem framing.',
          ],
        },
        {
          role: 'Product Designer',
          company: 'Company Y',
          location: 'Stockholm, Sweden',
          period: '2020 – 2023',
          bullets: [
            'Mapped end-to-end service journeys for 420k monthly active users to simplify multi-step booking flows.',
            'Partnered with data analysts to pair usability findings with funnel conversion metrics.',
          ],
        },
      ],
      education: BASE_EDUCATION,
    },
    coverLetter: `Dear Company B Hiring Team,

I am writing to apply for the Staff Product Designer — Core Workflows position. I specialize in simplifying high-density operational tools so busy professionals can complete critical tasks quickly and with confidence.

At Company X, I partnered with product managers and engineers to rethink multi-step reconciliation workflows from discovery through launch, reducing completion time by 34%. I also led weekly user research sessions and mentored fellow designers on systems thinking.

Company B’s focus on streamlining clinician messaging and patient intake strongly resonates with how I approach design: grounded in real user behavior, calm under complexity, and deeply collaborative across disciplines.

I would love to explore how my experience can support your next phase of growth across Europe. Thank you for considering my application.

Sincerely,
Maya Lindholm`,
    qaItems: [
      {
        id: 'demo-q-5',
        question: 'Describe a complex workflow you simplified.',
        answer:
          'At Company X, I redesigned our multi-step merchant payout reconciliation flow by consolidating scattered status checks into one progressive review view, cutting completion time by 34%.',
        source: 'employer',
      },
      {
        id: 'demo-q-6',
        question: 'How do you balance qualitative research with product metrics?',
        answer:
          'I use analytics to spot where friction happens and moderated interviews to understand why. Combining both helps the team prioritize fixes that measurably improve outcomes.',
        source: 'employer',
      },
      {
        id: 'demo-q-7',
        question: 'Are you comfortable working in a distributed European team?',
        answer: 'Yes, I work closely with remote squads across CET time zones and maintain clear async documentation.',
        source: 'universal',
      },
      {
        id: 'demo-q-8',
        question: 'What is your notice period?',
        answer: 'My standard notice period is one month, with flexibility on onboarding dates.',
        source: 'universal',
      },
    ],
    modelUsed: 'demo-preview',
    createdAt: DEMO_NOW - 86400000,
    updatedAt: DEMO_NOW - 43200000,
  },
  'demo-fy-3': {
    id: 'demo-kit-fy-3',
    userId: 'demo-user',
    jobId: 'demo-fy-3',
    jobTitle: DEMO_JOB_SNAPSHOTS['demo-fy-3'].title,
    companyName: DEMO_JOB_SNAPSHOTS['demo-fy-3'].company_name,
    jobLocation: DEMO_JOB_SNAPSHOTS['demo-fy-3'].candidate_required_location,
    jobUrl: DEMO_JOB_SNAPSHOTS['demo-fy-3'].url,
    employerReplyRate: '74%',
    employerReplySpeed: '4 days',
    cvFingerprint: DEMO_CV_FINGERPRINT,
    trackingSystem: 'industry',
    tailoredResume: {
      fullName: 'Maya Lindholm',
      title: 'Lead Product Designer · Mobile Consumer Apps',
      contact: BASE_CONTACT,
      summary:
        'Lead Product Designer focused on native iOS and Android experiences, rapid prototyping, and experiment-driven growth. Previously grew mobile checkout conversion by 11% across 420k monthly active riders in Northern Europe.',
      skills: {
        technical: ['Mobile UX (iOS & Android)', 'Prototyping', 'A/B Experimentation', 'Interaction Design', 'Design Systems'],
        tools: ['Figma', 'Framer', 'Maze', 'Storybook', 'Notion'],
        domain: ['Mobility', 'Consumer Conversion', 'Trip Planning', 'Cross-Functional Leadership'],
      },
      experience: [
        {
          role: 'Product Designer',
          company: 'Company Y',
          location: 'Stockholm, Sweden',
          period: '2020 – 2023',
          bullets: [
            'Designed iOS and Android trip planning and booking flows for 420k monthly active riders across Northern Europe.',
            'Lifted mobile checkout conversion by 11% through rapid prototyping, usability testing, and A/B experiments.',
            'Aligned native component tokens across iOS and Android to shorten release cycles.',
          ],
        },
        {
          role: 'Senior Product Designer',
          company: 'Company X',
          location: 'Stockholm, Sweden',
          period: '2023 – Present',
          bullets: [
            'Led cross-squad design system initiatives and mentored product designers across mobile and web surfaces.',
            'Cut key workflow completion time by 34% through iterative user testing.',
          ],
        },
      ],
      education: BASE_EDUCATION,
    },
    coverLetter: `Dear Company C Hiring Team,

I am excited to apply for the Lead Product Designer — Mobile App role in Amsterdam. Designing fast, intuitive mobile experiences for everyday travel is where I have done some of my most impactful work.

At Company Y, I designed iOS and Android booking experiences serving 420,000 monthly active riders across Northern Europe. Through tight iteration loops with mobile engineers and structured A/B experiments, our team increased checkout conversion by 11%.

More recently at Company X, I strengthened my systems and leadership skills by scaling a shared design system across six squads. I am eager to bring both hands-on mobile craft and cross-functional mentorship to Company C’s rider app.

Thank you for your time and consideration. I look forward to speaking with you.

Sincerely,
Maya Lindholm`,
    qaItems: [
      {
        id: 'demo-q-9',
        question: 'Share an example where experimentation improved a mobile metric.',
        answer:
          'At Company Y, we tested a streamlined fare summary and faster payment confirmation on iOS and Android, increasing checkout conversion by 11% across 420k monthly active riders.',
        source: 'employer',
      },
      {
        id: 'demo-q-10',
        question: 'How do you handle platform conventions between iOS and Android?',
        answer:
          'I keep brand identity and core navigation consistent through shared tokens while respecting native interaction patterns, gestures, and accessibility expectations on each OS.',
        source: 'employer',
      },
      {
        id: 'demo-q-11',
        question: 'Are you open to relocating to Amsterdam?',
        answer: 'Yes, I am open to hybrid relocation to Amsterdam with EU work authorization.',
        source: 'universal',
      },
      {
        id: 'demo-q-12',
        question: 'When could you start?',
        answer: 'I can join within 4 weeks of accepting an offer.',
        source: 'universal',
      },
    ],
    modelUsed: 'demo-preview',
    createdAt: DEMO_NOW - 86400000,
    updatedAt: DEMO_NOW - 86400000,
  },
};

// --- Demo Mode Only: Simulated Academia Seekr (6 positions across University A, B, C) ---

const DEMO_ACADEMIC_CV_TEXT = `Alex Lindqvist
M.Sc. Researcher · Stockholm, Sweden
alex.lindqvist.demo@seekr.app · +46 70 555 0192 · orcid.org/0000-0000-0000-0000

Research Summary
Graduate researcher with strong training in human-centered computing, statistical modeling, and reproducible machine learning workflows. Seeking a funded doctoral or research fellowship in Europe.

Research Skills
Methods: Experimental Design, Mixed-Methods User Studies, Statistical Inference, Time-Series Modeling, Machine Learning
Tools: Python, PyTorch, R, MATLAB, LaTeX, Git, Qualtrics
Domains: Human-Computer Interaction, Applied ML, Computational Modeling, Sustainability Analytics

Research Experience
Graduate Research Assistant · University A (2023 – Present) · Stockholm, Sweden
- Designed and executed controlled laboratory and field studies (n = 84) evaluating interactive decision-support tools.
- Built reproducible Python and R analysis pipelines and co-authored 2 peer-reviewed conference papers.

Teaching Assistant · University A (2022 – 2024) · Stockholm, Sweden
- Led weekly lab tutorials for graduate coursework in research methodology and applied statistics.

Education
M.Sc. in Interactive Systems & Data Science · University A (2024)
B.Sc. in Computer Science · University B (2022)
`;

export const DEMO_ACADEMIC_RESUME: UserResume = {
  id: 'demo-academic-resume',
  userId: 'demo-user',
  fileName: 'Alex_Lindqvist_Academic_CV.pdf',
  fileSize: 214560,
  fileType: 'application/pdf',
  cvText: DEMO_ACADEMIC_CV_TEXT,
  uploadedAt: 1700000000000,
  updatedAt: 1700000000000,
};

export const DEMO_ACADEMIC_CV_FINGERPRINT = computeCvFingerprint(
  DEMO_ACADEMIC_RESUME.cvText,
  DEMO_ACADEMIC_RESUME.updatedAt
);

export const DEMO_ACADEMIC_MARKET_PREFERENCES: MarketPreferences = {
  enabled: true,
  targetRole: 'phd',
  targetRoles: ['phd', 'postdoc', 'research scientist'],
  newGradOnly: false,
  visaSponsorship: false,
  customFocusNote: 'Ph.D., Machine Learning, HCI, Computational Research',
  continent: 'Europe',
  country: '',
  city: '',
  locations: [{ continent: 'Europe', country: '', city: '' }],
  datePosted: '30d',
  reviewCadence: 'weekdays',
  reviewDays: [1, 2, 3, 4, 5],
  reviewTime: '09:00',
  updatedAt: 1700000000000,
};

const DEMO_ACADEMIC_JOB_SNAPSHOTS: Record<string, StoredMarketJobSnapshot> = {
  'demo-ac-1': {
    id: 'demo-ac-1',
    url: 'https://example.com/academia/university-a-phd-hci',
    title: 'Ph.D. Candidate in Human-Computer Interaction',
    company_name: 'University A',
    company_logo: '',
    category: 'Academic',
    tags: ['Ph.D.', 'HCI', 'Mixed Methods'],
    job_type: 'Full-time (Funded)',
    publication_date: new Date(DEMO_NOW - 1 * 86400000).toISOString(),
    candidate_required_location: 'Stockholm, Sweden',
    parsed_location: { continent: 'Europe', country: 'Sweden', city: 'Stockholm' },
    salary: '€38k – €44k stipend',
    description:
      'Join the Interactive Systems Lab at University A for a four-year funded Ph.D. investigating human-AI decision support tools. Conduct empirical studies, prototype adaptive interfaces, and publish in top-tier venues.',
    employer_reply_rate: '88%',
    employer_reply_speed: '5 days',
    source: 'demo',
  },
  'demo-ac-2': {
    id: 'demo-ac-2',
    url: 'https://example.com/academia/university-b-phd-applied-ml',
    title: 'Ph.D. Researcher in Applied Machine Learning',
    company_name: 'University B',
    company_logo: '',
    category: 'Academic',
    tags: ['Ph.D.', 'Machine Learning', 'PyTorch'],
    job_type: 'Full-time (Funded)',
    publication_date: new Date(DEMO_NOW - 2 * 86400000).toISOString(),
    candidate_required_location: 'Zurich, Switzerland',
    parsed_location: { continent: 'Europe', country: 'Switzerland', city: 'Zurich' },
    salary: 'CHF 52k – CHF 58k',
    description:
      'University B invites applications for a doctoral researcher working on interpretable sequence models for real-world scientific datasets. Responsibilities include open-source benchmarking, interdisciplinary collaboration, and light teaching duties.',
    employer_reply_rate: '82%',
    employer_reply_speed: '6 days',
    source: 'demo',
  },
  'demo-ac-3': {
    id: 'demo-ac-3',
    url: 'https://example.com/academia/university-c-phd-computational-neuroscience',
    title: 'Ph.D. Position in Computational Neuroscience',
    company_name: 'University C',
    company_logo: '',
    category: 'Academic',
    tags: ['Ph.D.', 'Computational Modeling', 'Python'],
    job_type: 'Full-time (Funded)',
    publication_date: new Date(DEMO_NOW - 3 * 86400000).toISOString(),
    candidate_required_location: 'Amsterdam, Netherlands',
    parsed_location: { continent: 'Europe', country: 'Netherlands', city: 'Amsterdam' },
    salary: '€37k – €42k stipend',
    description:
      'Develop probabilistic models of neural population dynamics within an interdisciplinary cognitive science group at University C. Strong quantitative skills in Python, MATLAB, or R are expected.',
    employer_reply_rate: '76%',
    employer_reply_speed: '7 days',
    source: 'demo',
  },
  'demo-ac-4': {
    id: 'demo-ac-4',
    url: 'https://example.com/academia/university-a-postdoc-urban-systems',
    title: 'Postdoctoral Fellow in Sustainable Urban Systems',
    company_name: 'University A',
    company_logo: '',
    category: 'Academic',
    tags: ['Postdoc', 'Sustainability', 'Data Science'],
    job_type: 'Fixed-term (2 years)',
    publication_date: new Date(DEMO_NOW - 4 * 86400000).toISOString(),
    candidate_required_location: 'Gothenburg, Sweden',
    parsed_location: { continent: 'Europe', country: 'Sweden', city: 'Gothenburg' },
    salary: '€50k – €56k',
    description:
      'Lead quantitative simulation studies examining low-carbon mobility and urban infrastructure resilience at University A. Collaborate with municipal planners and mentor doctoral students.',
    employer_reply_rate: '79%',
    employer_reply_speed: '5 days',
    source: 'demo',
  },
  'demo-ac-5': {
    id: 'demo-ac-5',
    url: 'https://example.com/academia/university-b-phd-robotics-control',
    title: 'Ph.D. Fellowship in Robotics & Autonomous Control',
    company_name: 'University B',
    company_logo: '',
    category: 'Academic',
    tags: ['Ph.D.', 'Robotics', 'Control Theory'],
    job_type: 'Full-time (Funded)',
    publication_date: new Date(DEMO_NOW - 5 * 86400000).toISOString(),
    candidate_required_location: 'Munich, Germany',
    parsed_location: { continent: 'Europe', country: 'Germany', city: 'Munich' },
    salary: '€46k – €52k',
    description:
      'Conduct research on safe adaptive control and perception-action loops for autonomous field robots at University B. Full access to indoor motion-capture labs and international conference funding included.',
    employer_reply_rate: '74%',
    employer_reply_speed: '8 days',
    source: 'demo',
  },
  'demo-ac-6': {
    id: 'demo-ac-6',
    url: 'https://example.com/academia/university-c-research-associate-climate',
    title: 'Research Associate in Climate Data Modeling',
    company_name: 'University C',
    company_logo: '',
    category: 'Academic',
    tags: ['Research', 'Time Series', 'Climate Science'],
    job_type: 'Full-time (Funded)',
    publication_date: new Date(DEMO_NOW - 6 * 86400000).toISOString(),
    candidate_required_location: 'Copenhagen, Denmark',
    parsed_location: { continent: 'Europe', country: 'Denmark', city: 'Copenhagen' },
    salary: '€44k – €49k stipend',
    description:
      'Contribute to statistical downscaling and uncertainty quantification for regional climate projections at University C. Collaborate across earth science and computer science departments.',
    employer_reply_rate: '80%',
    employer_reply_speed: '6 days',
    source: 'demo',
  },
};

export const DEMO_ACADEMIC_FOR_YOU_DIGEST: TailoredMarketDigest = {
  digestSummary: '6 simulated academic & Ph.D. openings prepared for Demo Mode.',
  tailoredJobs: [
    {
      jobId: 'demo-ac-1',
      fitScore: 95,
      extractedWorkModel: 'Hybrid',
      extractedCompensation: '€38k – €44k stipend',
      extractedRequirements: ['Mixed-methods studies', 'Experimental design', 'Python / R'],
      tailoredReason:
        'Directly matches your graduate research at University A evaluating interactive decision-support tools with empirical user studies.',
    },
    {
      jobId: 'demo-ac-2',
      fitScore: 92,
      extractedWorkModel: 'On-site',
      extractedCompensation: 'CHF 52k – CHF 58k',
      extractedRequirements: ['PyTorch', 'Statistical modeling', 'Reproducible pipelines'],
      tailoredReason:
        'Strong overlap with your machine learning coursework and reproducible Python analysis workflow experience.',
    },
    {
      jobId: 'demo-ac-3',
      fitScore: 89,
      extractedWorkModel: 'On-site',
      extractedCompensation: '€37k – €42k stipend',
      extractedRequirements: ['Quantitative modeling', 'Python / MATLAB / R', 'Data analysis'],
      tailoredReason:
        'Aligns well with your statistical inference training and experience analyzing controlled experimental datasets.',
    },
    {
      jobId: 'demo-ac-4',
      fitScore: 86,
      extractedWorkModel: 'Hybrid',
      extractedCompensation: '€50k – €56k',
      extractedRequirements: ['Simulation modeling', 'Interdisciplinary work', 'Data science'],
      tailoredReason:
        'Builds on your sustainability analytics interest and collaborative research publication record.',
    },
    {
      jobId: 'demo-ac-5',
      fitScore: 83,
      extractedWorkModel: 'Hybrid',
      extractedCompensation: '€46k – €52k',
      extractedRequirements: ['Applied ML', 'Experimental labs', 'Python'],
      tailoredReason:
        'Pairs your technical systems background at University B with structured lab experimentation.',
    },
    {
      jobId: 'demo-ac-6',
      fitScore: 80,
      extractedWorkModel: 'Hybrid',
      extractedCompensation: '€44k – €49k stipend',
      extractedRequirements: ['Time-series modeling', 'Statistical analysis', 'Git & R'],
      tailoredReason:
        'Matches your quantitative time-series modeling skills and cross-departmental collaboration experience.',
    },
  ],
  jobSnapshots: DEMO_ACADEMIC_JOB_SNAPSHOTS,
  modelUsed: 'demo-preview',
  generatedAt: DEMO_NOW,
  windowKey: 'demo-academic-window',
  prefsSignature: 'demo-academic-phd',
};

const ACADEMIC_BASE_CONTACT = {
  email: 'alex.lindqvist.demo@seekr.app',
  phone: '+46 70 555 0192',
  location: 'Stockholm, Sweden',
  linkedin: 'orcid.org/0000-0000-0000-0000',
};

const ACADEMIC_BASE_EDUCATION = [
  {
    degree: 'M.Sc. in Interactive Systems & Data Science',
    institution: 'University A',
    year: '2024',
    details: 'Thesis on reproducible evaluation of human-AI decision support systems',
  },
  {
    degree: 'B.Sc. in Computer Science',
    institution: 'University B',
    year: '2022',
    details: 'Minor in Applied Statistics and Experimental Methodology',
  },
];

function buildAcademicDemoKit(
  jobId: string,
  titleSubtitle: string,
  summary: string,
  skills: { technical: string[]; tools: string[]; domain: string[] },
  greetingName: string,
  letterBody: string,
  qaQuestion: string,
  qaAnswer: string
): PreparedApplicationKit {
  const snap = DEMO_ACADEMIC_JOB_SNAPSHOTS[jobId];
  return {
    id: `demo-kit-${jobId}`,
    userId: 'demo-user',
    jobId,
    jobTitle: snap.title,
    companyName: snap.company_name,
    jobLocation: snap.candidate_required_location,
    jobUrl: snap.url,
    employerReplyRate: snap.employer_reply_rate,
    employerReplySpeed: snap.employer_reply_speed,
    cvFingerprint: DEMO_ACADEMIC_CV_FINGERPRINT,
    trackingSystem: 'academic',
    tailoredResume: {
      fullName: 'Alex Lindqvist',
      title: titleSubtitle,
      contact: ACADEMIC_BASE_CONTACT,
      summary,
      skills,
      experience: [
        {
          role: 'Graduate Research Assistant',
          company: 'University A',
          location: 'Stockholm, Sweden',
          period: '2023 – Present',
          bullets: [
            'Designed and ran controlled empirical studies (n = 84) evaluating interactive decision-support tools.',
            'Built reproducible Python and R analysis pipelines and co-authored 2 peer-reviewed conference papers.',
          ],
        },
        {
          role: 'Teaching Assistant',
          company: 'University A',
          location: 'Stockholm, Sweden',
          period: '2022 – 2024',
          bullets: [
            'Facilitated graduate lab sessions covering experimental design, statistical modeling, and reproducible code.',
          ],
        },
      ],
      education: ACADEMIC_BASE_EDUCATION,
    },
    coverLetter: `Dear ${greetingName},\n\n${letterBody}\n\nSincerely,\nAlex Lindqvist`,
    qaItems: [
      {
        id: `${jobId}-q-1`,
        question: qaQuestion,
        answer: qaAnswer,
        source: 'employer',
      },
      {
        id: `${jobId}-q-2`,
        question: 'When are you available to begin this academic appointment?',
        answer: 'I am available to start in the upcoming semester and flexible regarding onboarding dates.',
        source: 'universal',
      },
    ],
    modelUsed: 'demo-preview',
    createdAt: DEMO_NOW - 86400000,
    updatedAt: DEMO_NOW - 86400000,
  };
}

export const DEMO_ACADEMIC_APPLICATION_KITS: Record<string, PreparedApplicationKit> = {
  'demo-ac-1': buildAcademicDemoKit(
    'demo-ac-1',
    'Doctoral Applicant · Human-Computer Interaction',
    'Researcher experienced in controlled user studies, mixed-methods evaluation, and interactive prototypes for human-AI decision support.',
    {
      technical: ['Mixed-Methods Research', 'Experimental Design', 'Statistical Inference', 'Prototyping'],
      tools: ['Python', 'R', 'LaTeX', 'Qualtrics', 'Git'],
      domain: ['Human-Computer Interaction', 'Human-AI Collaboration', 'Adaptive Interfaces'],
    },
    'University A Selection Committee',
    'I am applying for the Ph.D. Candidate in Human-Computer Interaction position at University A. My graduate work focused on evaluating interactive decision-support interfaces through controlled studies and reproducible quantitative analysis.',
    'What motivates your interest in human-AI decision support research?',
    'My master’s research showed how transparency cues affect trust and accuracy in complex tasks, inspiring me to investigate adaptive interfaces over a full doctoral program.'
  ),
  'demo-ac-2': buildAcademicDemoKit(
    'demo-ac-2',
    'Doctoral Applicant · Applied Machine Learning',
    'Quantitative researcher with experience building interpretable sequence models and reproducible experimental benchmarks.',
    {
      technical: ['Machine Learning', 'Time-Series Modeling', 'Statistical Inference', 'Benchmarking'],
      tools: ['Python', 'PyTorch', 'R', 'Git', 'LaTeX'],
      domain: ['Applied ML', 'Interpretable Models', 'Scientific Datasets'],
    },
    'University B Admissions Committee',
    'I am excited to apply for the Ph.D. Researcher in Applied Machine Learning role at University B. My background combines applied statistical modeling with reproducible Python and PyTorch research pipelines.',
    'How do you ensure reproducibility in machine learning experiments?',
    'I version datasets and training configs in Git, fix random seeds across runs, document preprocessing steps in notebooks, and validate findings across multiple holdout splits.'
  ),
  'demo-ac-3': buildAcademicDemoKit(
    'demo-ac-3',
    'Doctoral Applicant · Computational Neuroscience',
    'M.Sc. graduate skilled in statistical modeling, quantitative experiment design, and multi-language scientific computing.',
    {
      technical: ['Computational Modeling', 'Probabilistic Inference', 'Data Analysis', 'Signal Processing Basics'],
      tools: ['Python', 'MATLAB', 'R', 'LaTeX', 'Git'],
      domain: ['Computational Neuroscience', 'Cognitive Science', 'Experimental Design'],
    },
    'University C Doctoral Committee',
    'I am writing to apply for the Ph.D. Position in Computational Neuroscience at University C. I bring rigorous training in quantitative analysis and experimental study design using Python, MATLAB, and R.',
    'Describe your experience analyzing high-dimensional experimental data.',
    'During my research assistantship, I processed multi-session study logs, performed dimensionality reduction and mixed-effects modeling, and reported reproducible effect sizes.'
  ),
  'demo-ac-4': buildAcademicDemoKit(
    'demo-ac-4',
    'Research Applicant · Sustainable Urban Systems',
    'Interdisciplinary researcher combining statistical simulation and empirical methods to study resilient urban infrastructure.',
    {
      technical: ['Quantitative Simulation', 'Mixed-Methods Evaluation', 'Statistical Modeling'],
      tools: ['Python', 'R', 'LaTeX', 'Git'],
      domain: ['Urban Sustainability', 'Low-Carbon Mobility', 'Policy Analytics'],
    },
    'University A Research Committee',
    'I am applying for the Postdoctoral Fellow in Sustainable Urban Systems position at University A. I am eager to apply quantitative simulation and collaborative evaluation methods to real-world urban sustainability challenges.',
    'How do you approach collaboration with non-academic stakeholders?',
    'I translate technical findings into concise visual summaries and iterate on study metrics alongside practitioners so outcomes remain actionable.'
  ),
  'demo-ac-5': buildAcademicDemoKit(
    'demo-ac-5',
    'Doctoral Applicant · Robotics & Autonomous Control',
    'Systems-minded graduate researcher with hands-on laboratory experimentation and applied machine learning skills.',
    {
      technical: ['Applied ML', 'Experimental Design', 'Systems Evaluation', 'Time-Series Analysis'],
      tools: ['Python', 'PyTorch', 'MATLAB', 'Git', 'LaTeX'],
      domain: ['Autonomous Systems', 'Control Research', 'Laboratory Prototyping'],
    },
    'University B Robotics Lab Committee',
    'I am submitting my application for the Ph.D. Fellowship in Robotics & Autonomous Control at University B. My academic training bridges statistical modeling, applied machine learning, and disciplined lab experimentation.',
    'What strengths do you bring to hardware-in-the-loop experimentation?',
    'I maintain structured experiment logs, automate post-run telemetry validation in Python, and communicate failure modes systematically with engineering teammates.'
  ),
  'demo-ac-6': buildAcademicDemoKit(
    'demo-ac-6',
    'Research Associate Applicant · Climate Data Modeling',
    'Data-focused researcher specializing in time-series modeling, uncertainty quantification, and reproducible open research.',
    {
      technical: ['Time-Series Modeling', 'Uncertainty Quantification', 'Statistical Downscaling'],
      tools: ['Python', 'R', 'Git', 'LaTeX'],
      domain: ['Climate Analytics', 'Earth Systems Data', 'Reproducible Research'],
    },
    'University C Hiring Committee',
    'I am pleased to apply for the Research Associate in Climate Data Modeling role at University C. My experience in statistical analysis and reproducible Python/R pipelines prepares me to contribute immediately to regional modeling projects.',
    'How do you communicate model uncertainty across disciplines?',
    'I pair clear interval estimates and sensitivity plots with plain-language caveats so collaborators in other domains can interpret projections accurately.'
  ),
};

