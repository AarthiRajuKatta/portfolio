import { SOCIAL_ICON_OPTIONS } from './socialMedia.constants.js';
import { isDbReady } from '../utils/db.js';
import {
  countRecords,
  deleteRecord,
  getRecord,
  insertRecord,
  listRecords,
  saveRecord,
} from '../utils/portfolioStore.js';

const COLLECTION = 'social_media';

function requireDb(res) {
  if (!isDbReady()) {
    res.status(503).json({ message: 'Database not connected.' });
    return false;
  }
  return true;
}

function mapItem(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    url: doc.url,
    icon: doc.icon,
    order: doc.order,
    isActive: doc.isActive,
  };
}

export async function listPublic(_req, res) {
  if (!requireDb(res)) return;
  try {
    const items = await listRecords(COLLECTION, {
      filter: { isActive: true },
      sort: { order: 1, createdAt: 1 },
    });
    res.json({ items: items.map(mapItem) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load social media' });
  }
}

export async function listAdmin(_req, res) {
  if (!requireDb(res)) return;
  try {
    const items = await listRecords(COLLECTION, {
      sort: { order: 1, createdAt: 1 },
    });
    res.json({ items: items.map(mapItem), icons: SOCIAL_ICON_OPTIONS });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load social media' });
  }
}

export async function createItem(req, res) {
  if (!requireDb(res)) return;
  try {
    const { name, url, icon, order, isActive } = req.body || {};
    if (!name || !url) {
      return res.status(400).json({ message: 'Name and link are required' });
    }
    if (icon && !SOCIAL_ICON_OPTIONS.includes(icon)) {
      return res.status(400).json({ message: 'Invalid icon option' });
    }

    const count = await countRecords(COLLECTION);
    const item = await insertRecord(COLLECTION, {
      name: String(name).trim(),
      url: String(url).trim(),
      icon: icon || 'browser',
      order: Number.isFinite(Number(order)) ? Number(order) : count,
      isActive: isActive !== false,
    });

    res.status(201).json({ item: mapItem(item) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create item' });
  }
}

export async function updateItem(req, res) {
  if (!requireDb(res)) return;
  try {
    const { name, url, icon, order, isActive } = req.body || {};
    const item = await getRecord(COLLECTION, req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (name != null) item.name = String(name).trim();
    if (url != null) item.url = String(url).trim();
    if (icon != null) {
      if (!SOCIAL_ICON_OPTIONS.includes(icon)) {
        return res.status(400).json({ message: 'Invalid icon option' });
      }
      item.icon = icon;
    }
    if (order != null) item.order = Number(order) || 0;
    if (isActive != null) item.isActive = Boolean(isActive);

    const saved = await saveRecord(COLLECTION, item._id, item);
    res.json({ item: mapItem(saved) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update item' });
  }
}

export async function deleteItem(req, res) {
  if (!requireDb(res)) return;
  try {
    const deleted = await deleteRecord(COLLECTION, req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Item not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete item' });
  }
}
