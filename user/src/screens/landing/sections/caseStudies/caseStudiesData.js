export const CASE_STUDY_BEATS = [
  { key: 'problem', num: '01', label: 'Problem', prompt: 'What was broken?' },
  {
    key: 'constraints',
    num: '02',
    label: 'Constraints',
    prompt: 'Users? Performance? Security? Cost? Legacy system?',
  },
  { key: 'architecture', num: '03', label: 'Architecture', prompt: 'How did you design it?' },
  {
    key: 'implementation',
    num: '04',
    label: 'Implementation',
    prompt: 'What did you personally build?',
  },
  { key: 'challenges', num: '05', label: 'Challenges', prompt: 'What went wrong?' },
  { key: 'solution', num: '06', label: 'Solution', prompt: 'How did you solve it?' },
  { key: 'results', num: '07', label: 'Results', prompt: 'Numbers.' },
];

export const DEFAULT_CASE_SETTINGS = {
  sectionLabel: 'Case Studies',
  titleStrike: 'Screenshots.',
  titleRest: 'the engineering.',
  lede: 'Problem, constraints, architecture, and the numbers—engineering thinking, not just UI.',
};

export function beatMeta(key) {
  return CASE_STUDY_BEATS.find((item) => item.key === key) || CASE_STUDY_BEATS[0];
}

export function emptyCaseStudy() {
  return {
    featured: false,
    problem: '',
    constraints: '',
    architecture: '',
    implementation: '',
    challenges: '',
    solution: '',
    results: [],
  };
}

export function emptyCaseStudyCard(beat = 'problem') {
  const meta = beatMeta(beat);
  return {
    beat: meta.key,
    prompt: meta.prompt,
    body: '',
    results: [],
    order: 0,
    isActive: true,
  };
}

export const DEFAULT_CASE_CARDS = [
  {
    id: 'seed-problem',
    beat: 'problem',
    num: '01',
    label: 'Problem',
    prompt: 'What was broken?',
    body: 'HR teams ran payroll in spreadsheets. Errors, statutory gaps, and no shared source of truth across companies.',
    results: [],
  },
  {
    id: 'seed-constraints',
    beat: 'constraints',
    num: '02',
    label: 'Constraints',
    prompt: 'Users? Performance? Security? Cost? Legacy system?',
    body: 'Statutory accuracy, tenant isolation, and month-end performance had to hold from day one—no hardening later.',
    results: [],
  },
  {
    id: 'seed-architecture',
    beat: 'architecture',
    num: '03',
    label: 'Architecture',
    prompt: 'How did you design it?',
    body: 'Shared multi-tenant app with tenant-aware data boundaries, session + RBAC, and a centralized payroll engine. Cache read-heavy summaries; never cache payroll writes.',
    results: [],
  },
  {
    id: 'seed-implementation',
    beat: 'implementation',
    num: '04',
    label: 'Implementation',
    prompt: 'What did you personally build?',
    body: 'I owned the full stack: tenant isolation, the payroll calculation pipeline, attendance lock, and the React workspace teams actually use at month-end.',
    results: [],
  },
  {
    id: 'seed-challenges',
    beat: 'challenges',
    num: '05',
    label: 'Challenges',
    prompt: 'What went wrong?',
    body: 'Many companies needed isolated data in one codebase. Statutory math was complex. Approvals were slow and manual.',
    results: [],
  },
  {
    id: 'seed-solution',
    beat: 'solution',
    num: '06',
    label: 'Solution',
    prompt: 'How did you solve it?',
    body: 'Tenant-aware queries and permissions in the service layer. Transactional, auditable payroll runs. Workflow automation for approvals and payouts.',
    results: [],
  },
  {
    id: 'seed-results',
    beat: 'results',
    num: '07',
    label: 'Results',
    prompt: 'Numbers.',
    body: '',
    results: [
      'API response time reduced from 850ms → 210ms',
      'Manual attendance processing reduced by 70%',
      'Payroll accuracy at 98%',
    ],
  },
];

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

export async function fetchPublicCaseStudies() {
  const response = await fetch(`${API_BASE}/api/case-studies`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Failed to load case studies');
  }
  return {
    settings: { ...DEFAULT_CASE_SETTINGS, ...(data.settings || {}) },
    cards: Array.isArray(data.cards) && data.cards.length ? data.cards : DEFAULT_CASE_CARDS,
  };
}
