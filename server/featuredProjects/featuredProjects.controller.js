import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  FeaturedProject,
  FeaturedSettings,
  DEFAULT_SETTINGS,
  PROJECT_ICON_OPTIONS,
} from './featuredProjects.model.js';
import { isDbReady } from '../utils/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadSeedProjects() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seedProjects.json'), 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function requireDb(res) {
  if (!isDbReady()) {
    res.status(503).json({ message: 'Database not connected.' });
    return false;
  }
  return true;
}

function str(value) {
  return String(value ?? '').trim();
}

function strList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => str(item)).filter(Boolean);
}

function slugify(value) {
  return str(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function mapSettings(doc) {
  return {
    sectionIndex: doc.sectionIndex || DEFAULT_SETTINGS.sectionIndex,
    sectionLabel: doc.sectionLabel || DEFAULT_SETTINGS.sectionLabel,
    titleStrike: doc.titleStrike || '',
    titleRest: doc.titleRest || '',
    lede: doc.lede || '',
    ctaLabel: doc.ctaLabel || DEFAULT_SETTINGS.ctaLabel,
    technologiesUsed: doc.technologiesUsed || DEFAULT_SETTINGS.technologiesUsed,
    theStory: doc.theStory || DEFAULT_SETTINGS.theStory,
    underTheHood: doc.underTheHood || DEFAULT_SETTINGS.underTheHood,
    theHardParts: doc.theHardParts || DEFAULT_SETTINGS.theHardParts,
    challengesTitle: doc.challengesTitle || DEFAULT_SETTINGS.challengesTitle,
    builtToPerform: doc.builtToPerform || DEFAULT_SETTINGS.builtToPerform,
    lookingBack: doc.lookingBack || DEFAULT_SETTINGS.lookingBack,
    learnedTitle: doc.learnedTitle || DEFAULT_SETTINGS.learnedTitle,
    nextTitle: doc.nextTitle || DEFAULT_SETTINGS.nextTitle,
    ctaPrompt: doc.ctaPrompt || DEFAULT_SETTINGS.ctaPrompt,
    liveLabel: doc.liveLabel || DEFAULT_SETTINGS.liveLabel,
    githubLabel: doc.githubLabel || DEFAULT_SETTINGS.githubLabel,
    moreProjects: doc.moreProjects || DEFAULT_SETTINGS.moreProjects,
    whyLabel: doc.whyLabel || DEFAULT_SETTINGS.whyLabel,
    decisionLabel: doc.decisionLabel || DEFAULT_SETTINGS.decisionLabel,
    tradeoffLabel: doc.tradeoffLabel || DEFAULT_SETTINGS.tradeoffLabel,
    factRole: doc.factRole || DEFAULT_SETTINGS.factRole,
    factTeam: doc.factTeam || DEFAULT_SETTINGS.factTeam,
    factDuration: doc.factDuration || DEFAULT_SETTINGS.factDuration,
    factStatus: doc.factStatus || DEFAULT_SETTINGS.factStatus,
    caseStudiesLabel: doc.caseStudiesLabel || DEFAULT_SETTINGS.caseStudiesLabel,
    caseStudiesTitleStrike: doc.caseStudiesTitleStrike || DEFAULT_SETTINGS.caseStudiesTitleStrike,
    caseStudiesTitleRest: doc.caseStudiesTitleRest || DEFAULT_SETTINGS.caseStudiesTitleRest,
    caseStudiesLede: doc.caseStudiesLede || DEFAULT_SETTINGS.caseStudiesLede,
    caseStudiesCta: doc.caseStudiesCta || DEFAULT_SETTINGS.caseStudiesCta,
  };
}

function mapProject(doc, { admin = false } = {}) {
  const slug = doc.slug || doc.id;
  const project = {
    id: slug,
    slug,
    name: doc.name || '',
    category: doc.category || '',
    icon: PROJECT_ICON_OPTIONS.includes(doc.icon) ? doc.icon : 'building',
    image: doc.image || '',
    gallery: Array.isArray(doc.gallery) ? doc.gallery.filter(Boolean) : [],
    technologies: Array.isArray(doc.technologies) ? doc.technologies.filter(Boolean) : [],
    summary: doc.summary || '',
    tagline: doc.tagline || '',
    overview: doc.overview || '',
    constraints: doc.constraints || '',
    facts: {
      role: doc.facts?.role || '',
      team: doc.facts?.team || '',
      duration: doc.facts?.duration || '',
      status: doc.facts?.status || '',
    },
    path: Array.isArray(doc.path) ? doc.path : [],
    flow: Array.isArray(doc.flow) ? doc.flow : [],
    decisions: Array.isArray(doc.decisions) ? doc.decisions : [],
    journey: Array.isArray(doc.journey) ? doc.journey : [],
    challenges: Array.isArray(doc.challenges) ? doc.challenges : [],
    metrics: Array.isArray(doc.metrics) ? doc.metrics : [],
    quality: Array.isArray(doc.quality)
      ? doc.quality.map((group) => ({
          title: group.title || '',
          items: Array.isArray(group.items) ? group.items.filter(Boolean) : [],
        }))
      : [],
    impact: Array.isArray(doc.impact) ? doc.impact : [],
    learned: Array.isArray(doc.learned) ? doc.learned.filter(Boolean) : [],
    next: Array.isArray(doc.next) ? doc.next.filter(Boolean) : [],
    links: {
      live: doc.links?.live || '',
      github: doc.links?.github || '',
    },
    caseStudy: {
      featured: Boolean(doc.caseStudy?.featured),
      problem: doc.caseStudy?.problem || '',
      constraints: doc.caseStudy?.constraints || '',
      architecture: doc.caseStudy?.architecture || '',
      implementation: doc.caseStudy?.implementation || '',
      challenges: doc.caseStudy?.challenges || '',
      solution: doc.caseStudy?.solution || '',
      results: Array.isArray(doc.caseStudy?.results)
        ? doc.caseStudy.results.filter(Boolean)
        : [],
    },
    order: Number.isFinite(Number(doc.order)) ? Number(doc.order) : 0,
    isActive: doc.isActive !== false,
  };

  if (admin) {
    project._id = doc._id ? doc._id.toString() : '';
  }

  return project;
}

function projectFromBody(body, fallback = {}) {
  const name = str(body.name) || str(fallback.name);
  const slug = slugify(body.slug || fallback.slug || name);
  const icon = PROJECT_ICON_OPTIONS.includes(body.icon) ? body.icon : fallback.icon || 'building';

  return {
    slug,
    name,
    category: str(body.category ?? fallback.category),
    icon,
    image: str(body.image ?? fallback.image),
    gallery: strList(body.gallery ?? fallback.gallery),
    technologies: strList(body.technologies ?? fallback.technologies),
    summary: str(body.summary ?? fallback.summary),
    tagline: str(body.tagline ?? fallback.tagline),
    overview: str(body.overview ?? fallback.overview),
    constraints: str(body.constraints ?? fallback.constraints),
    facts: {
      role: str(body.facts?.role ?? fallback.facts?.role),
      team: str(body.facts?.team ?? fallback.facts?.team),
      duration: str(body.facts?.duration ?? fallback.facts?.duration),
      status: str(body.facts?.status ?? fallback.facts?.status),
    },
    path: Array.isArray(body.path)
      ? body.path.map((item) => ({ label: str(item.label), body: str(item.body) }))
      : fallback.path || [],
    flow: Array.isArray(body.flow)
      ? body.flow.map((item) => ({ label: str(item.label), tech: str(item.tech) }))
      : fallback.flow || [],
    decisions: Array.isArray(body.decisions)
      ? body.decisions.map((item) => ({
          title: str(item.title),
          why: str(item.why),
          decision: str(item.decision),
          tradeoff: str(item.tradeoff),
        }))
      : fallback.decisions || [],
    journey: Array.isArray(body.journey)
      ? body.journey.map((item) => ({ title: str(item.title), body: str(item.body) }))
      : fallback.journey || [],
    challenges: Array.isArray(body.challenges)
      ? body.challenges.map((item) => ({
          challenge: str(item.challenge),
          solution: str(item.solution),
        }))
      : fallback.challenges || [],
    metrics: Array.isArray(body.metrics)
      ? body.metrics.map((item) => ({
          before: str(item.before),
          after: str(item.after),
          value: str(item.value),
          label: str(item.label),
        }))
      : fallback.metrics || [],
    quality: Array.isArray(body.quality)
      ? body.quality.map((item) => ({
          title: str(item.title),
          items: strList(item.items),
        }))
      : fallback.quality || [],
    impact: Array.isArray(body.impact)
      ? body.impact.map((item) => ({ value: str(item.value), label: str(item.label) }))
      : fallback.impact || [],
    learned: strList(body.learned ?? fallback.learned),
    next: strList(body.next ?? fallback.next),
    links: {
      live: str(body.links?.live ?? fallback.links?.live),
      github: str(body.links?.github ?? fallback.links?.github),
    },
    caseStudy: {
      featured: Boolean(
        body.caseStudy?.featured ?? fallback.caseStudy?.featured
      ),
      problem: str(body.caseStudy?.problem ?? fallback.caseStudy?.problem),
      constraints: str(
        body.caseStudy?.constraints ?? fallback.caseStudy?.constraints
      ),
      architecture: str(
        body.caseStudy?.architecture ?? fallback.caseStudy?.architecture
      ),
      implementation: str(
        body.caseStudy?.implementation ?? fallback.caseStudy?.implementation
      ),
      challenges: str(
        body.caseStudy?.challenges ?? fallback.caseStudy?.challenges
      ),
      solution: str(body.caseStudy?.solution ?? fallback.caseStudy?.solution),
      results: strList(body.caseStudy?.results ?? fallback.caseStudy?.results),
    },
    order: Number.isFinite(Number(body.order))
      ? Number(body.order)
      : Number(fallback.order) || 0,
    isActive: body.isActive != null ? Boolean(body.isActive) : fallback.isActive !== false,
  };
}

async function getOrCreateSettings() {
  let doc = await FeaturedSettings.findOne({ key: 'main' });
  if (!doc) {
    doc = await FeaturedSettings.create({ key: 'main', ...DEFAULT_SETTINGS });
  }
  return doc;
}

async function ensureSeeded() {
  const count = await FeaturedProject.countDocuments();
  if (count > 0) return;

  const seed = loadSeedProjects().map((project, index) => ({
    ...projectFromBody({
      ...project,
      slug: project.id,
      order: index,
      isActive: true,
    }),
  }));

  if (seed.length) {
    await FeaturedProject.insertMany(seed);
  }
}

export async function listPublic(_req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const [settingsDoc, projects] = await Promise.all([
      getOrCreateSettings(),
      FeaturedProject.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    ]);
    res.json({
      settings: mapSettings(settingsDoc),
      projects: projects.map((doc) => mapProject(doc)),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load projects' });
  }
}

export async function getPublicBySlug(req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const slug = slugify(req.params.slug);
    const [settingsDoc, project, others] = await Promise.all([
      getOrCreateSettings(),
      FeaturedProject.findOne({ slug, isActive: true }).lean(),
      FeaturedProject.find({ isActive: true, slug: { $ne: slug } })
        .sort({ order: 1, createdAt: 1 })
        .limit(3)
        .lean(),
    ]);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({
      settings: mapSettings(settingsDoc),
      project: mapProject(project),
      others: others.map((doc) => mapProject(doc)),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load project' });
  }
}

export async function listAdmin(_req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const [settingsDoc, projects] = await Promise.all([
      getOrCreateSettings(),
      FeaturedProject.find().sort({ order: 1, createdAt: 1 }).lean(),
    ]);
    res.json({
      settings: mapSettings(settingsDoc),
      projects: projects.map((doc) => mapProject(doc, { admin: true })),
      icons: PROJECT_ICON_OPTIONS,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load projects' });
  }
}

export async function updateSettings(req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateSettings();
    const body = req.body || {};
    const keys = Object.keys(DEFAULT_SETTINGS);
    keys.forEach((key) => {
      if (body[key] != null) doc[key] = str(body[key]);
    });
    await doc.save();
    res.json({ settings: mapSettings(doc) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to save headings' });
  }
}

export async function createProject(req, res) {
  if (!requireDb(res)) return;
  try {
    const body = req.body || {};
    if (!str(body.name)) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const count = await FeaturedProject.countDocuments();
    const payload = projectFromBody({ ...body, order: body.order ?? count });
    if (!payload.slug) {
      return res.status(400).json({ message: 'A URL slug is required' });
    }

    const exists = await FeaturedProject.findOne({ slug: payload.slug });
    if (exists) {
      return res.status(400).json({ message: 'That slug is already in use' });
    }

    const item = await FeaturedProject.create(payload);
    res.status(201).json({ project: mapProject(item, { admin: true }) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create project' });
  }
}

export async function updateProject(req, res) {
  if (!requireDb(res)) return;
  try {
    const item = await FeaturedProject.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Project not found' });

    const payload = projectFromBody(req.body || {}, item.toObject());
    if (!payload.name) {
      return res.status(400).json({ message: 'Project name is required' });
    }
    if (!payload.slug) {
      return res.status(400).json({ message: 'A URL slug is required' });
    }

    const clash = await FeaturedProject.findOne({
      slug: payload.slug,
      _id: { $ne: item._id },
    });
    if (clash) {
      return res.status(400).json({ message: 'That slug is already in use' });
    }

    Object.assign(item, payload);
    await item.save();
    res.json({ project: mapProject(item, { admin: true }) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update project' });
  }
}

export async function deleteProject(req, res) {
  if (!requireDb(res)) return;
  try {
    const deleted = await FeaturedProject.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Project not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete project' });
  }
}

export const PROJECTS_IMAGES_DIR = path.resolve(
  __dirname,
  '../../user/src/assets/projects'
);

export function ensureProjectsImagesDir() {
  fs.mkdirSync(PROJECTS_IMAGES_DIR, { recursive: true });
}

export async function uploadProjectImages(req, res) {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ message: 'Image file is required' });
    }

    res.json({
      images: files.map((file) => ({
        url: `/assets/projects/${file.filename}`,
        fileName: file.filename,
        originalName: file.originalname || file.filename,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to upload image' });
  }
}

ensureProjectsImagesDir();
