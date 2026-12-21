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
