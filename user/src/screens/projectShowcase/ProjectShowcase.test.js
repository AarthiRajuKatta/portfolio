import { render, screen } from '@testing-library/react';
import ProjectShowcase from './ProjectShowcase';

const mockFetchPublicProject = jest.fn();

jest.mock('react-router-dom', () => ({
  useParams: () => ({ slug: 'sample-project' }),
  Link: ({ to, children }) => <a href={to}>{children}</a>,
}));

jest.mock('../landing/sections/projects/projectsApi', () => ({
  DEFAULT_FEATURED_SETTINGS: {
    technologiesUsed: 'Technologies used',
    theStory: 'The Story',
    underTheHood: 'Under the Hood',
    theHardParts: 'The Hard Parts',
    challengesTitle: 'Key Engineering Challenges',
    builtToPerform: 'Built to Perform',
    lookingBack: 'Looking Back',
    learnedTitle: 'What I Learned',
    ctaPrompt: 'Want to see the actual product?',
    liveLabel: 'Live project',
    githubLabel: 'GitHub',
    moreProjects: 'More projects',
    whyLabel: 'Why',
    decisionLabel: 'Decision',
    tradeoffLabel: 'Trade-off',
  },
  fetchPublicProject: (...args) => mockFetchPublicProject(...args),
}));

jest.mock('../landing/sections/projects/projectsData', () => ({
  getProjectById: () => null,
  PROJECTS: [],
}));

function makeProject(overrides = {}) {
  return {
    id: 'sample-project',
    slug: 'sample-project',
    name: 'Sample project',
    category: '',
    summary: '',
    image: '',
    gallery: [],
    technologies: [],
    facts: {},
    path: [],
    flow: [],
    decisions: [],
    journey: [],
    challenges: [],
    metrics: [],
    quality: [],
    impact: [],
    learned: [],
    next: [],
    links: { live: '', github: '' },
    ...overrides,
  };
}

function makeResponse(project) {
  return {
    settings: {
      technologiesUsed: 'Technologies used',
      theStory: 'The Story',
      underTheHood: 'Under the Hood',
      theHardParts: 'The Hard Parts',
      challengesTitle: 'Key Engineering Challenges',
      builtToPerform: 'Built to Perform',
      lookingBack: 'Looking Back',
      learnedTitle: 'What I Learned',
      ctaPrompt: 'Want to see the actual product?',
      liveLabel: 'Live project',
      githubLabel: 'GitHub',
      moreProjects: 'More projects',
      whyLabel: 'Why',
      decisionLabel: 'Decision',
      tradeoffLabel: 'Trade-off',
    },
    project,
    others: [],
  };
}

beforeEach(() => {
  window.scrollTo = jest.fn();
  mockFetchPublicProject.mockReset();
});

test('hides empty sections and only renders project links with URLs', async () => {
  mockFetchPublicProject.mockResolvedValue(
    makeResponse(makeProject({
      metrics: [{ before: '', after: '', value: '', label: '' }],
      links: { live: 'https://example.com', github: '' },
    }))
  );

  const { container } = render(<ProjectShowcase />);

  await screen.findByRole('heading', { name: 'Sample project' });
  expect(screen.queryByRole('heading', { name: 'Built to Perform' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'The Story' })).not.toBeInTheDocument();
  expect(container.querySelector('.ps__category')).not.toBeInTheDocument();
  expect(container.querySelector('.ps__summary')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Live project/ })).toHaveAttribute(
    'href',
    'https://example.com'
  );
  expect(screen.queryByRole('link', { name: /GitHub/ })).not.toBeInTheDocument();
});

test('respects a disabled project section even when it contains data', async () => {
  mockFetchPublicProject.mockResolvedValue(
    makeResponse(makeProject({
      sections: { perform: false },
      metrics: [{ value: '99.9%', label: 'Uptime' }],
    }))
  );

  render(<ProjectShowcase />);

  await screen.findByRole('heading', { name: 'Sample project' });
  expect(screen.queryByRole('heading', { name: 'Built to Perform' })).not.toBeInTheDocument();
});

test('does not show the build-again roadmap even when legacy data exists', async () => {
  mockFetchPublicProject.mockResolvedValue(
    makeResponse(makeProject({
      learned: ['Architecture decisions matter early.'],
      next: ['Event-driven processing'],
    }))
  );

  render(<ProjectShowcase />);

  await screen.findByRole('heading', { name: 'Sample project' });
  expect(screen.getByRole('heading', { name: 'What I Learned' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /If I Built It Again/ })).not.toBeInTheDocument();
  expect(screen.queryByText('Event-driven processing')).not.toBeInTheDocument();
});
