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

const CARD_COLLECTION = 'technical_expertise_cards';
const STATE_COLLECTION = 'technical_expertise_state';

const AI_SEED = [
  { name: 'Grok', glyph: 'G', caption: 'AI assistant' },
  { name: 'Claude', glyph: 'C', caption: 'AI assistant' },
  { name: 'OpenAI', glyph: 'AI', caption: 'AI platform' },
  { name: 'GPT-6', glyph: 'GPT', caption: 'AI model' },
  { name: 'Gemini', glyph: 'G', caption: 'AI model' },
  { name: 'Gamma', glyph: 'G', caption: 'AI presentations' },
  { name: 'Perplexity', glyph: 'P', caption: 'AI search' },
  { name: 'Copilot', glyph: 'Co', caption: 'AI coding assistant' },
].map((card, order) => ({ ...card, track: 'ai', order, isActive: true }));

const STACK_SEED = [
  { name: 'React', glyph: 'R', caption: 'Frontend' },
  { name: 'JavaScript', glyph: 'JS', caption: 'Frontend' },
  { name: 'UI systems', glyph: 'UI', caption: 'Frontend' },
  { name: 'HTML & CSS', glyph: '</>', caption: 'Frontend' },
  { name: 'Node.js', glyph: 'N', caption: 'Backend' },
  { name: 'Express', glyph: 'EX', caption: 'Backend' },
  { name: 'REST APIs', glyph: 'API', caption: 'Backend' },
  { name: 'Flutter', glyph: 'F', caption: 'Mobile' },
  { name: 'Dart', glyph: 'D', caption: 'Mobile' },
  { name: 'Mobile UI', glyph: 'UI', caption: 'Mobile' },
  { name: 'SQL', glyph: 'SQL', caption: 'Databases' },
  { name: 'Supabase', glyph: 'SB', caption: 'Databases' },
  { name: 'Data modeling', glyph: 'DM', caption: 'Databases' },
  { name: 'AWS', glyph: 'AWS', caption: 'Cloud & DevOps' },
  { name: 'Git', glyph: 'GIT', caption: 'Cloud & DevOps' },
  { name: 'CI/CD', glyph: 'CI', caption: 'Cloud & DevOps' },
  { name: 'Python', glyph: 'Py', caption: 'AI & ML' },
  { name: 'AI / ML', glyph: 'AI', caption: 'AI & ML' },
  { name: 'LLM solutions', glyph: 'LLM', caption: 'AI & ML' },
  { name: 'System design', glyph: 'SD', caption: 'Core Engineering' },
  { name: 'Architecture', glyph: 'ARC', caption: 'Core Engineering' },
  { name: 'Testing', glyph: 'TST', caption: 'Core Engineering' },
  { name: 'Qubits', glyph: 'Q', caption: 'Quantum Exploration' },
  { name: 'Quantum circuits', glyph: 'QC', caption: 'Quantum Exploration' },
].map((card, order) => ({ ...card, track: 'stack', order, isActive: true }));

const SEED_CARDS = [...AI_SEED, ...STACK_SEED];
let initializationPromise;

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

function mapCard(doc) {
  return {
    id: doc._id ? String(doc._id) : '',
    name: doc.name || '',
    glyph: doc.glyph || '',
    caption: doc.caption || '',
    track: doc.track === 'ai' ? 'ai' : 'stack',
    order: Number.isFinite(Number(doc.order)) ? Number(doc.order) : 0,
    isActive: doc.isActive !== false,
  };
}

function cardPayload(body, fallback = {}) {
  const name = str(body.name ?? fallback.name);
  const glyph = str(body.glyph ?? fallback.glyph) || name.slice(0, 3).toUpperCase();
  const caption = str(body.caption ?? fallback.caption);
  const track = str(body.track ?? fallback.track);
  const orderInput = body.order ?? fallback.order ?? 0;
  const order = Number(orderInput);
  const isActive = body.isActive ?? fallback.isActive ?? true;

  if (!name || name.length > 80) {
    return { error: 'Name is required and must be 80 characters or fewer.' };
  }
  if (!['ai', 'stack'].includes(track)) {
    return { error: 'Choose either the AI tools row or the engineering stack row.' };
  }
  if (glyph.length > 6) {
    return { error: 'Icon text must be 6 characters or fewer.' };
  }
  if (caption.length > 80) {
    return { error: 'Caption must be 80 characters or fewer.' };
  }
  if (!Number.isInteger(order) || order < 0) {
    return { error: 'Order must be a whole number greater than or equal to zero.' };
  }
  if (typeof isActive !== 'boolean') {
    return { error: 'Visibility must be true or false.' };
  }

  return { name, glyph, caption, track, order, isActive };
}

async function ensureSeeded() {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      let state = await getRecord(STATE_COLLECTION, 'main');
      if (!state) {
        state = await upsertRecord(STATE_COLLECTION, 'main', { key: 'main', seeded: false });
      }
      if (state.seeded) return;

      if ((await countRecords(CARD_COLLECTION)) === 0) {
        await insertManyRecords(CARD_COLLECTION, SEED_CARDS);
      }
      state.seeded = true;
      await saveRecord(STATE_COLLECTION, 'main', state);
    })().catch((error) => {
      initializationPromise = undefined;
      throw error;
    });
  }
  await initializationPromise;
}

export async function listPublic(_req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const cards = await listRecords(CARD_COLLECTION, {
      filter: { isActive: true },
      sort: { track: 1, order: 1, createdAt: 1 },
    });
    res.json({ cards: cards.map(mapCard) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load expertise cards.' });
  }
}

export async function listAdmin(_req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const cards = await listRecords(CARD_COLLECTION, {
      sort: { track: 1, order: 1, createdAt: 1 },
    });
    res.json({ cards: cards.map(mapCard) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load expertise cards.' });
  }
}

export async function createCard(req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const body = req.body || {};
    const track = str(body.track);
    if (!['ai', 'stack'].includes(track)) {
      return res.status(400).json({ message: 'Choose either the AI tools row or the engineering stack row.' });
    }
    const [lastCard] = await listRecords(CARD_COLLECTION, {
      filter: { track },
      sort: { order: -1 },
      limit: 1,
    });
    const order = Number(lastCard?.order ?? -1) + 1;
    const payload = cardPayload(body, { track, order });
    if (payload.error) return res.status(400).json({ message: payload.error });

    const card = await insertRecord(CARD_COLLECTION, payload);
    res.status(201).json({ card: mapCard(card) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create expertise card.' });
  }
}

export async function updateCard(req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const card = await getRecord(CARD_COLLECTION, req.params.id);
    if (!card) return res.status(404).json({ message: 'Expertise card not found.' });

    const payload = cardPayload(req.body || {}, card);
    if (payload.error) return res.status(400).json({ message: payload.error });
    Object.assign(card, payload);
    const saved = await saveRecord(CARD_COLLECTION, card._id, card);
    res.json({ card: mapCard(saved) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update expertise card.' });
  }
}

export async function deleteCard(req, res) {
  if (!requireDb(res)) return;
  try {
    await ensureSeeded();
    const deleted = await deleteRecord(CARD_COLLECTION, req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Expertise card not found.' });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to delete expertise card.' });
  }
}
