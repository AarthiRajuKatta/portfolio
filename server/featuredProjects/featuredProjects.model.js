import mongoose from 'mongoose';

export const PROJECT_ICON_OPTIONS = [
  'building',
  'pulse',
  'cart',
  'map',
  'ledger',
];

const pairSchema = new mongoose.Schema(
  {
    label: { type: String, default: '', trim: true },
    body: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const flowSchema = new mongoose.Schema(
  {
    label: { type: String, default: '', trim: true },
    tech: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const decisionSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    why: { type: String, default: '', trim: true },
    decision: { type: String, default: '', trim: true },
    tradeoff: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const journeySchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    body: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    challenge: { type: String, default: '', trim: true },
    solution: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const metricSchema = new mongoose.Schema(
  {
    before: { type: String, default: '', trim: true },
    after: { type: String, default: '', trim: true },
    value: { type: String, default: '', trim: true },
    label: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const qualitySchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    items: { type: [String], default: [] },
  },
  { _id: false }
);

const impactSchema = new mongoose.Schema(
  {
    value: { type: String, default: '', trim: true },
    label: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const factsSchema = new mongoose.Schema(
  {
    role: { type: String, default: '', trim: true },
    team: { type: String, default: '', trim: true },
    duration: { type: String, default: '', trim: true },
    status: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const linksSchema = new mongoose.Schema(
  {
    live: { type: String, default: '', trim: true },
    github: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const featuredProjectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, default: '', trim: true },
    icon: { type: String, enum: PROJECT_ICON_OPTIONS, default: 'building' },
    image: { type: String, default: '', trim: true },
    gallery: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    summary: { type: String, default: '', trim: true },
    tagline: { type: String, default: '', trim: true },
    overview: { type: String, default: '', trim: true },
    constraints: { type: String, default: '', trim: true },
    facts: { type: factsSchema, default: () => ({}) },
    path: { type: [pairSchema], default: [] },
    flow: { type: [flowSchema], default: [] },
    decisions: { type: [decisionSchema], default: [] },
    journey: { type: [journeySchema], default: [] },
    challenges: { type: [challengeSchema], default: [] },
    metrics: { type: [metricSchema], default: [] },
    quality: { type: [qualitySchema], default: [] },
    impact: { type: [impactSchema], default: [] },
    learned: { type: [String], default: [] },
    next: { type: [String], default: [] },
    links: { type: linksSchema, default: () => ({}) },
    caseStudy: {
      featured: { type: Boolean, default: false },
      problem: { type: String, default: '', trim: true },
      constraints: { type: String, default: '', trim: true },
      architecture: { type: String, default: '', trim: true },
      implementation: { type: String, default: '', trim: true },
      challenges: { type: String, default: '', trim: true },
      solution: { type: String, default: '', trim: true },
      results: { type: [String], default: [] },
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const featuredSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    sectionIndex: { type: String, default: '03', trim: true },
    sectionLabel: { type: String, default: 'Featured Projects', trim: true },
    titleStrike: { type: String, default: 'One', trim: true },
    titleRest: { type: String, default: 'a few more things.', trim: true },
    lede: { type: String, default: '', trim: true },
    ctaLabel: { type: String, default: 'View about the project', trim: true },
    technologiesUsed: { type: String, default: 'Technologies used', trim: true },
    theStory: { type: String, default: 'The Story', trim: true },
    underTheHood: { type: String, default: 'Under the Hood', trim: true },
    theHardParts: { type: String, default: 'The Hard Parts', trim: true },
    challengesTitle: { type: String, default: 'Key Engineering Challenges', trim: true },
    builtToPerform: { type: String, default: 'Built to Perform', trim: true },
    lookingBack: { type: String, default: 'Looking Back', trim: true },
    learnedTitle: { type: String, default: 'What I Learned', trim: true },
    nextTitle: { type: String, default: 'If I Built It Again', trim: true },
    ctaPrompt: { type: String, default: 'Want to see the actual product?', trim: true },
    liveLabel: { type: String, default: 'Live project', trim: true },
    githubLabel: { type: String, default: 'GitHub', trim: true },
    moreProjects: { type: String, default: 'More projects', trim: true },
    whyLabel: { type: String, default: 'Why', trim: true },
    decisionLabel: { type: String, default: 'Decision', trim: true },
    tradeoffLabel: { type: String, default: 'Trade-off', trim: true },
    factRole: { type: String, default: 'Role', trim: true },
    factTeam: { type: String, default: 'Team', trim: true },
    factDuration: { type: String, default: 'Duration', trim: true },
    factStatus: { type: String, default: 'Status', trim: true },
    caseStudiesLabel: { type: String, default: 'Case Studies', trim: true },
    caseStudiesTitleStrike: { type: String, default: 'Screenshots.', trim: true },
    caseStudiesTitleRest: { type: String, default: 'the engineering.', trim: true },
    caseStudiesLede: { type: String, default: '', trim: true },
    caseStudiesCta: { type: String, default: 'Explore the build', trim: true },
  },
  { timestamps: true }
);

if (mongoose.models.FeaturedProject) {
  delete mongoose.models.FeaturedProject;
}
if (mongoose.models.FeaturedSettings) {
  delete mongoose.models.FeaturedSettings;
}

export const FeaturedProject = mongoose.model('FeaturedProject', featuredProjectSchema);
export const FeaturedSettings = mongoose.model('FeaturedSettings', featuredSettingsSchema);

export const DEFAULT_SETTINGS = {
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
