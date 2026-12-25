import { isDbReady } from '../utils/db.js';
import {
  countRecords,
  deleteRecord,
  getRecord,
  insertManyRecords,
  insertRecord,
  listRecords,
  saveRecord,
} from '../utils/portfolioStore.js';

const COLLECTION = 'engineering_journey';

const SEED_MILESTONES = [
  {
    company: 'Tilicho Labs',
    role: 'Internship',
    chapter: 'First ascent',
    detail: 'A first step into professional software engineering and the start of a bigger climb.',
    progress: 15,
  },
  {
    company: 'DMEY Software Solutions',
    role: 'Full Stack Developer & Technical Trainer',
    chapter: 'Build and share',
    detail: 'Growing across full-stack development while sharing technical knowledge with others.',
    progress: 40,
  },
  {
    company: 'Datapro Computers Pvt. Ltd.',
    role: 'Software Developer (R&D)',
    chapter: 'Explore what is possible',
    detail: 'Working across software development and research, turning technical ideas into practice.',
    progress: 65,
  },
  {
    company: 'Current Journey',
    role: 'Engineering, Team Leadership & AI-powered Solutions',
    chapter: 'The next ascent',
    detail: 'Bringing engineering, people, and intelligent solutions together for what comes next.',
    progress: 89,
  },
];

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

function safeExternalLink(value) {
  const link = str(value);
  if (!link) return '';
  try {
    const parsed = new URL(link);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function mapMilestone(doc) {
  return {
    id: doc._id ? String(doc._id) : '',
    company: doc.company || '',
    role: doc.role || '',
    chapter: doc.chapter || '',
    detail: doc.detail || '',
    location: doc.location || '',
    progress: Number(doc.progress) || 0,
    link: safeExternalLink(doc.link) || '',
    isActive: doc.isActive !== false,
  };
}

function payloadFromBody(body, fallback = {}) {
  const progressInput = body.progress ?? fallback.progress;
  const progress = Number(progressInput);
  const link = safeExternalLink(body.link ?? fallback.link);
  if (
    str(progressInput) === '' ||
    !Number.isFinite(progress) ||
    progress < 0 ||
    progress > 100
  ) {
    return { error: 'Trail position must be between 0 and 100.' };
  }
  if (link === null) {
    return { error: 'Link must be a valid HTTP or HTTPS URL.' };
  }
  return {
    company: str(body.company ?? fallback.company),
    role: str(body.role ?? fallback.role),
    chapter: str(body.chapter ?? fallback.chapter),
    detail: str(body.detail ?? fallback.detail),
    location: str(body.location ?? fallback.location),
    progress,
    link,
    isActive: body.isActive != null ? Boolean(body.isActive) : fallback.isActive !== false,
  };
}

async function ensureSeeded() {
  const count = await countRecords(COLLECTION);
  if (count > 0) return;
  await insertManyRecords(
    COLLECTION,
    SEED_MILESTONES.map((milestone) => ({ ...milestone, isActive: true })),
  );
}

export async function listPublic(_req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const milestones = await listRecords(COLLECTION, {
      filter: { isActive: true },
      sort: { progress: 1, createdAt: 1 },
    });
    res.json({ milestones: milestones.map(mapMilestone) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load engineering journey' });
  }
}

export async function listAdmin(_req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const milestones = await listRecords(COLLECTION, {
      sort: { progress: 1, createdAt: 1 },
    });
    res.json({ milestones: milestones.map(mapMilestone) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load milestones' });
  }
}

export async function createMilestone(req, res) {
  if (!requireDb(res)) return;
  try {
    const payload = payloadFromBody(req.body || {});
    if (payload.error) return res.status(400).json({ message: payload.error });
    if (!payload.company || !payload.role || !payload.location || !payload.link) {
      return res.status(400).json({
        message: 'Company, role, location, and a valid HTTP or HTTPS link are required.',
      });
    }
    const milestone = await insertRecord(COLLECTION, payload);
    res.status(201).json({ milestone: mapMilestone(milestone) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create milestone' });
  }
}

export async function updateMilestone(req, res) {
  if (!requireDb(res)) return;
  try {
    const milestone = await getRecord(COLLECTION, req.params.id);
    if (!milestone) return res.status(404).json({ message: 'Milestone not found.' });
    const payload = payloadFromBody(req.body || {}, milestone);
    if (payload.error) return res.status(400).json({ message: payload.error });
    if (!payload.company || !payload.role || !payload.location || !payload.link) {
      return res.status(400).json({
        message: 'Company, role, location, and a valid HTTP or HTTPS link are required.',
      });
    }
    Object.assign(milestone, payload);
    const saved = await saveRecord(COLLECTION, milestone._id, milestone);
    res.json({ milestone: mapMilestone(saved) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update milestone' });
  }
}

export async function deleteMilestone(req, res) {
  if (!requireDb(res)) return;
  try {
    const deleted = await deleteRecord(COLLECTION, req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Milestone not found.' });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to delete milestone' });
  }
}
