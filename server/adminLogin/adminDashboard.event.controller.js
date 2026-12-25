import { isDbReady } from '../utils/db.js';
import { deleteRecord, insertRecord, listRecords } from '../utils/portfolioStore.js';

const COLLECTION = 'admin_dashboard_events';

function requireDb(res) {
  if (!isDbReady()) {
    res.status(503).json({ message: 'Database not connected.' });
    return false;
  }
  return true;
}

export async function listEvents(_req, res) {
  if (!requireDb(res)) return;
  try {
    const events = await listRecords(COLLECTION, { sort: { date: 1, time: 1 } });
    const mapped = events.map((e) => ({
      id: String(e._id),
      title: e.title,
      type: e.type,
      date: e.date,
      time: e.time,
    }));
    res.json({ events: mapped });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load events' });
  }
}

export async function createEvent(req, res) {
  if (!requireDb(res)) return;
  try {
    const { title, type, date, time } = req.body || {};
    if (!title || !date) {
      return res.status(400).json({ message: 'Title and date are required' });
    }

    const event = await insertRecord(COLLECTION, {
      title: String(title).trim(),
      type: type || 'Reminder',
      date: String(date),
      time: time || 'All day',
      createdBy: req.admin?.email || '',
    });

    res.status(201).json({
      event: {
        id: String(event._id),
        title: event.title,
        type: event.type,
        date: event.date,
        time: event.time,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create event' });
  }
}

export async function deleteEvent(req, res) {
  if (!requireDb(res)) return;
  try {
    const deleted = await deleteRecord(COLLECTION, req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete event' });
  }
}
