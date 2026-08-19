import { PROJECTS } from './projectsData';

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

export function projectImageSrc(src) {
  if (!src) return '';
  if (/^https?:\/\//i.test(src) || src.startsWith('blob:') || src.startsWith('data:')) {
    return src;
  }
  const path = src.startsWith('/') ? src : `/${src}`;
  return `${API_BASE}${path}`;
}

function withImageUrls(project) {
  if (!project) return project;
  return {
    ...project,
    image: projectImageSrc(project.image),
    gallery: (project.gallery || []).map(projectImageSrc),
  };
}

export const DEFAULT_FEATURED_SETTINGS = {
  sectionIndex: '03',
  sectionLabel: 'Featured Projects',
  titleStrike: 'One',
  titleRest: 'a few more things.',
  lede: 'Selected builds. Placeholder projects for now—I’ll swap in the real ones later.',
  ctaLabel: 'View about the project',
  technologiesUsed: 'Technologies used',
  theStory: 'The Story',
  underTheHood: 'Under the Hood',
  theHardParts: 'The Hard Parts',
  challengesTitle: 'Key Engineering Challenges',
  builtToPerform: 'Built to Perform',
  lookingBack: 'Looking Back',
  learnedTitle: 'What I Learned',
  nextTitle: 'If I Built It Again',
  ctaPrompt: 'Want to see the actual product?',
  liveLabel: 'Live project',
  githubLabel: 'GitHub',
  moreProjects: 'More projects',
  whyLabel: 'Why',
  decisionLabel: 'Decision',
  tradeoffLabel: 'Trade-off',
  factRole: 'Role',
  factTeam: 'Team',
  factDuration: 'Duration',
  factStatus: 'Status',
  caseStudiesLabel: 'Case Studies',
  caseStudiesTitleStrike: 'Screenshots.',
  caseStudiesTitleRest: 'the engineering.',
  caseStudiesLede:
    'Two or three major builds, opened up—problem, constraints, architecture, and the numbers behind them.',
  caseStudiesCta: 'Explore the build',
};

export async function fetchPublicProjects() {
  const response = await fetch(`${API_BASE}/api/projects`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Failed to load projects');
  }
  return {
    settings: { ...DEFAULT_FEATURED_SETTINGS, ...(data.settings || {}) },
    projects:
      Array.isArray(data.projects) && data.projects.length
        ? data.projects.map(withImageUrls)
        : PROJECTS,
  };
}

export async function fetchPublicProject(slug) {
  const response = await fetch(`${API_BASE}/api/projects/${encodeURIComponent(slug)}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Project not found');
  }
  return {
    settings: { ...DEFAULT_FEATURED_SETTINGS, ...(data.settings || {}) },
    project: data.project ? withImageUrls(data.project) : null,
    others: Array.isArray(data.others) ? data.others.map(withImageUrls) : [],
  };
}
