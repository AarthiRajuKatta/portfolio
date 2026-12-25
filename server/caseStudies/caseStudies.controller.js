import {
  CASE_STUDY_BEAT_KEYS,
  CASE_STUDY_BEATS,
  DEFAULT_CASE_SETTINGS,
  beatMeta,
} from './caseStudies.constants.js';
import { isDbReady } from '../utils/db.js';
import {
  countRecords,
  deleteRecord,
  getRecord,
  insertManyRecords,
  insertRecord,
  listRecords,
  saveRecord,
  upsertRecord,
} from '../utils/portfolioStore.js';

const CARD_COLLECTION = 'case_study_cards';
const SETTINGS_COLLECTION = 'case_study_settings';

const SEED_CARDS = [
  {
    beat: 'problem',
    body: 'HR teams ran payroll in spreadsheets. Errors, statutory gaps, and no shared source of truth across companies.',
  },
  {
    beat: 'constraints',
    body: 'Statutory accuracy, tenant isolation, and month-end performance had to hold from day one—no hardening later.',
  },
  {
    beat: 'architecture',
    body: 'Shared multi-tenant app with tenant-aware data boundaries, session + RBAC, and a centralized payroll engine. Cache read-heavy summaries; never cache payroll writes.',
  },
  {
    beat: 'implementation',
    body: 'I owned the full stack: tenant isolation, the payroll calculation pipeline, attendance lock, and the React workspace teams actually use at month-end.',
  },
  {
    beat: 'challenges',
    body: 'Many companies needed isolated data in one codebase. Statutory math was complex. Approvals were slow and manual.',
  },
  {
    beat: 'solution',
    body: 'Tenant-aware queries and permissions in the service layer. Transactional, auditable payroll runs. Workflow automation for approvals and payouts.',
  },
  {
    beat: 'results',
    results: [
      'API response time reduced from 850ms → 210ms',
      'Manual attendance processing reduced by 70%',
      'Payroll accuracy at 98%',
    ],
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

function strList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => str(item)).filter(Boolean);
}

function mapSettings(doc) {
  return {
    sectionLabel: doc.sectionLabel || DEFAULT_CASE_SETTINGS.sectionLabel,
    titleStrike: doc.titleStrike || DEFAULT_CASE_SETTINGS.titleStrike,
    titleRest: doc.titleRest || DEFAULT_CASE_SETTINGS.titleRest,
    lede: doc.lede || DEFAULT_CASE_SETTINGS.lede,
  };
}

function mapCard(doc) {
  const meta = beatMeta(doc.beat);
  return {
    id: doc._id ? String(doc._id) : '',
    beat: meta.key,
    num: meta.num,
    label: meta.label,
    prompt: str(doc.prompt) || meta.prompt,
    body: str(doc.body),
    results: Array.isArray(doc.results) ? doc.results.filter(Boolean) : [],
    order: Number.isFinite(Number(doc.order)) ? Number(doc.order) : 0,
    isActive: doc.isActive !== false,
  };
}

async function getOrCreateSettings() {
  let doc = await getRecord(SETTINGS_COLLECTION, 'main');
  if (!doc) {
    doc = await upsertRecord(SETTINGS_COLLECTION, 'main', {
      key: 'main',
      ...DEFAULT_CASE_SETTINGS,
    });
  }
  return doc;
}

async function ensureSeeded() {
  const count = await countRecords(CARD_COLLECTION);
  if (count > 0) return;
  await insertManyRecords(
    CARD_COLLECTION,
    SEED_CARDS.map((card, index) => {
      const meta = beatMeta(card.beat);
      return {
        beat: card.beat,
        prompt: meta.prompt,
        body: card.body || '',
        results: card.results || [],
        order: index,
        isActive: true,
      };
    })
  );
}

export async function listPublic(_req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const [settingsDoc, cards] = await Promise.all([
      getOrCreateSettings(),
      listRecords(CARD_COLLECTION, {
        filter: { isActive: true },
        sort: { order: 1, createdAt: 1 },
      }),
    ]);
    res.json({
      settings: mapSettings(settingsDoc),
      cards: cards.map(mapCard),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load case studies' });
  }
}

export async function listAdmin(_req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const [settingsDoc, cards] = await Promise.all([
      getOrCreateSettings(),
      listRecords(CARD_COLLECTION, { sort: { order: 1, createdAt: 1 } }),
    ]);
    res.json({
      settings: mapSettings(settingsDoc),
      cards: cards.map(mapCard),
      beats: CASE_STUDY_BEATS,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load case studies' });
  }
}

export async function updateSettings(req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateSettings();
    const body = req.body || {};
    ['sectionLabel', 'titleStrike', 'titleRest', 'lede'].forEach((key) => {
      if (body[key] != null) doc[key] = str(body[key]);
    });
    const saved = await saveRecord(SETTINGS_COLLECTION, 'main', doc);
    res.json({ settings: mapSettings(saved) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to save headings' });
  }
}

function payloadFromBody(body, fallback = {}) {
  const beat = CASE_STUDY_BEAT_KEYS.includes(body.beat) ? body.beat : fallback.beat || 'problem';
  const meta = beatMeta(beat);
  return {
    beat,
    prompt: str(body.prompt ?? fallback.prompt) || meta.prompt,
    body: str(body.body ?? fallback.body),
    results: strList(body.results ?? fallback.results),
    order: Number.isFinite(Number(body.order))
      ? Number(body.order)
      : Number.isFinite(Number(fallback.order))
        ? Number(fallback.order)
        : 0,
    isActive: body.isActive != null ? Boolean(body.isActive) : fallback.isActive !== false,
  };
}

export async function createCard(req, res) {
  if (!requireDb(res)) return;
  try {
    const count = await countRecords(CARD_COLLECTION);
    const payload = payloadFromBody({ ...(req.body || {}), order: req.body?.order ?? count });
    if (payload.beat !== 'results' && !payload.body) {
      return res.status(400).json({ message: 'Card copy is required' });
    }
    if (payload.beat === 'results' && !payload.results.length) {
      return res.status(400).json({ message: 'Add at least one result' });
    }
    const item = await insertRecord(CARD_COLLECTION, payload);
    res.status(201).json({ card: mapCard(item) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create card' });
  }
}

export async function updateCard(req, res) {
  if (!requireDb(res)) return;
  try {
    const item = await getRecord(CARD_COLLECTION, req.params.id);
    if (!item) return res.status(404).json({ message: 'Card not found' });
    Object.assign(item, payloadFromBody(req.body || {}, item));
    const saved = await saveRecord(CARD_COLLECTION, item._id, item);
    res.json({ card: mapCard(saved) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update card' });
  }
}

export async function deleteCard(req, res) {
  if (!requireDb(res)) return;
  try {
    const deleted = await deleteRecord(CARD_COLLECTION, req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Card not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete card' });
  }
}
