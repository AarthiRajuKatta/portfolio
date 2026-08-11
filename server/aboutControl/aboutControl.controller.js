import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { AboutControl, DEFAULT_ABOUT } from './aboutControl.model.js';
import { isDbReady } from '../utils/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const RESUMES_DIR = path.resolve(__dirname, '../../user/src/assets/resumes');

function requireDb(res) {
  if (!isDbReady()) {
    res.status(503).json({ message: 'Database not connected.' });
    return false;
  }
  return true;
}

function ensureResumesDir() {
  fs.mkdirSync(RESUMES_DIR, { recursive: true });
}

function mapRole(role, index = 0) {
  const stats = (role.stats || []).map((stat, i) => ({
    value: stat.value || '',
    label: stat.label || '',
    place: stat.place || (['top', 'mid', 'bottom'][i] || 'top'),
  }));

  while (stats.length < 3) {
    stats.push({
      value: '',
      label: '',
      place: ['top', 'mid', 'bottom'][stats.length],
    });
  }

  return {
    id: role._id ? role._id.toString() : `role-${index}`,
    role: role.role || '',
    tagline: role.tagline || '',
    body: role.body || '',
    order: Number.isFinite(Number(role.order)) ? Number(role.order) : index,
    stats: stats.slice(0, 3),
  };
}

function mapAbout(doc) {
  const roles = [...(doc.roles || [])]
    .map((role, index) => mapRole(role, index))
    .sort((a, b) => a.order - b.order);

  return {
    introPrefix: doc.introPrefix || 'I AM A,',
    contactTitle: doc.contactTitle || '',
    contactCopy: doc.contactCopy || '',
    hireMeLabel: doc.hireMeLabel || '',
    downloadCvLabel: doc.downloadCvLabel || '',
    resumeFileName: doc.resumeFileName || '',
    resumeOriginalName: doc.resumeOriginalName || '',
    resumeUrl: doc.resumeFileName
      ? `/assets/resumes/${encodeURIComponent(doc.resumeFileName)}`
      : '',
    roles,
  };
}

async function getOrCreateAbout() {
  // Replace legacy documents that still use eyebrow/title fields
  const existing = await AboutControl.findOne({ key: 'main' }).lean();
  if (existing && existing.introPrefix == null) {
    await AboutControl.deleteMany({ key: 'main' });
  }

  let doc = await AboutControl.findOne({ key: 'main' });
  if (!doc) {
    doc = await AboutControl.create({
      key: 'main',
      ...DEFAULT_ABOUT,
    });
  }
  return doc;
}

export async function getPublicAbout(_req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateAbout();
    res.json({ about: mapAbout(doc) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load about content' });
  }
}

export async function getAdminAbout(_req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateAbout();
    res.json({ about: mapAbout(doc) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load about content' });
  }
}

export async function updateAbout(req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateAbout();
    const body = req.body || {};

    if (body.introPrefix != null) doc.introPrefix = String(body.introPrefix).trim();
    if (body.contactTitle != null) doc.contactTitle = String(body.contactTitle).trim();
    if (body.contactCopy != null) doc.contactCopy = String(body.contactCopy).trim();
    if (body.hireMeLabel != null) doc.hireMeLabel = String(body.hireMeLabel).trim();
    if (body.downloadCvLabel != null) {
      doc.downloadCvLabel = String(body.downloadCvLabel).trim();
    }

    if (Array.isArray(body.roles)) {
      doc.roles = body.roles.map((role, index) => {
        const statsInput = Array.isArray(role.stats) ? role.stats : [];
        const places = ['top', 'mid', 'bottom'];
        const stats = places.map((place, i) => {
          const stat = statsInput[i] || {};
          return {
            value: String(stat.value || '').trim(),
            label: String(stat.label || '').trim(),
            place: places.includes(stat.place) ? stat.place : place,
          };
        });

        return {
          role: String(role.role || '').trim(),
          tagline: String(role.tagline || '').trim(),
          body: String(role.body || '').trim(),
          order: Number.isFinite(Number(role.order)) ? Number(role.order) : index,
          stats,
        };
      });
    }

    await doc.save();
    res.json({ about: mapAbout(doc) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to save about content' });
  }
}

export async function uploadResume(req, res) {
  if (!requireDb(res)) return;
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }

    ensureResumesDir();
    const doc = await getOrCreateAbout();

    if (doc.resumeFileName) {
      const previous = path.join(RESUMES_DIR, doc.resumeFileName);
      if (fs.existsSync(previous)) {
        fs.unlinkSync(previous);
      }
    }

    doc.resumeFileName = req.file.filename;
    doc.resumeOriginalName = req.file.originalname || req.file.filename;
    await doc.save();

    res.json({ about: mapAbout(doc) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to upload resume' });
  }
}

export async function clearResume(_req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateAbout();
    if (doc.resumeFileName) {
      const previous = path.join(RESUMES_DIR, doc.resumeFileName);
      if (fs.existsSync(previous)) {
        fs.unlinkSync(previous);
      }
    }
    doc.resumeFileName = '';
    doc.resumeOriginalName = '';
    await doc.save();
    res.json({ about: mapAbout(doc) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to remove resume' });
  }
}

ensureResumesDir();
