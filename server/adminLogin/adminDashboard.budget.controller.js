import { isDbReady } from '../utils/db.js';
import { getRecord, upsertRecord } from '../utils/portfolioStore.js';

const COLLECTION = 'admin_dashboard_budget';
const RECORD_ID = 'main';

function requireDb(res) {
  if (!isDbReady()) {
    res.status(503).json({ message: 'Database not connected.' });
    return false;
  }
  return true;
}

function isBudgetObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export async function getBudget(_req, res) {
  if (!requireDb(res)) return;
  try {
    const record = await getRecord(COLLECTION, RECORD_ID);
    res.json({ budgets: isBudgetObject(record?.budgets) ? record.budgets : {} });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load dashboard budget.' });
  }
}

export async function saveBudget(req, res) {
  if (!requireDb(res)) return;
  const { budgets } = req.body || {};
  if (!isBudgetObject(budgets)) {
    return res.status(400).json({ message: 'Budget data must be an object.' });
  }

  try {
    const saved = await upsertRecord(COLLECTION, RECORD_ID, { budgets });
    res.json({ budgets: saved.budgets });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to save dashboard budget.' });
  }
}
