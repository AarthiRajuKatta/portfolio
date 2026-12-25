import path from 'path';
import { DEFAULT_ABOUT } from './aboutControl.defaults.js';
import { getSupabaseClient, isDbReady } from '../utils/db.js';
import { deleteRecord, getRecord, saveRecord, upsertRecord } from '../utils/portfolioStore.js';
import {
  deletePortfolioAsset,
  getPortfolioAssetUrl,
  uploadPortfolioAsset,
} from '../utils/mediaStorage.js';

const COLLECTION = 'about_content';

function requireDb(res) {
  if (!isDbReady()) {
    res.status(503).json({ message: 'Database not connected.' });
    return false;
  }
  return true;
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
  const resumeStoragePath = doc.resumeStoragePath || '';
  const resumeFileName = resumeStoragePath
    ? doc.resumeFileName || path.basename(resumeStoragePath)
    : '';

  return {
    introPrefix: doc.introPrefix || 'I AM A,',
    contactTitle: doc.contactTitle || '',
    contactCopy: doc.contactCopy || '',
    contactEmail: doc.contactEmail || '',
    hireMeLabel: doc.hireMeLabel || '',
    downloadCvLabel: doc.downloadCvLabel || '',
    resumeFileName,
    resumeOriginalName: resumeFileName ? doc.resumeOriginalName || '' : '',
    resumeUrl: resumeStoragePath
      ? getPortfolioAssetUrl(getSupabaseClient(), resumeStoragePath)
      : '',
    roles,
  };
}

async function getOrCreateAbout() {
  // Replace legacy documents that still use eyebrow/title fields
  const existing = await getRecord(COLLECTION, 'main');
  if (existing && existing.introPrefix == null) {
    await deleteRecord(COLLECTION, 'main');
  }

  let doc = existing?.introPrefix != null ? existing : null;
  if (!doc) {
    doc = await upsertRecord(COLLECTION, 'main', { key: 'main', ...DEFAULT_ABOUT });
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
    if (body.contactEmail != null) {
      const contactEmail = String(body.contactEmail).trim().toLowerCase();
      if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
        return res.status(400).json({ message: 'Enter a valid contact email address.' });
      }
      doc.contactEmail = contactEmail;
    }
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

    const saved = await saveRecord(COLLECTION, 'main', doc);
    res.json({ about: mapAbout(saved) });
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

    const doc = await getOrCreateAbout();
    const client = getSupabaseClient();
    const previousPath = doc.resumeStoragePath || '';
    const uploaded = await uploadPortfolioAsset(client, req.file, 'resumes');
    doc.resumeStoragePath = uploaded.path;
    doc.resumeFileName = path.basename(uploaded.path);
    doc.resumeOriginalName = req.file.originalname || doc.resumeFileName;

    let saved;
    try {
      saved = await saveRecord(COLLECTION, 'main', doc);
    } catch (saveError) {
      try {
        await deletePortfolioAsset(client, uploaded.path);
      } catch (cleanupError) {
        throw new Error(
          `${saveError.message} Also failed to remove the new Supabase file: ${cleanupError.message}`,
        );
      }
      throw saveError;
    }

    if (previousPath) {
      await deletePortfolioAsset(client, previousPath);
    }

    res.json({ about: mapAbout(saved) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to upload resume' });
  }
}

export async function clearResume(_req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateAbout();
    const previousPath = doc.resumeStoragePath || '';
    const client = getSupabaseClient();
    doc.resumeStoragePath = '';
    doc.resumeFileName = '';
    doc.resumeOriginalName = '';
    const saved = await saveRecord(COLLECTION, 'main', doc);
    if (previousPath) {
      await deletePortfolioAsset(client, previousPath);
    }
    res.json({ about: mapAbout(saved) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to remove resume' });
  }
}
