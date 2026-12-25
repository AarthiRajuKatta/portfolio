import { isDbReady } from '../utils/db.js';
import nodemailer from 'nodemailer';
import { DEFAULT_CONNECT_SECTION } from './connectSection.constants.js';
import { getRecord, saveRecord, upsertRecord } from '../utils/portfolioStore.js';

const COLLECTION = 'connect_section';

const TEXT_FIELDS = {
  eyebrow: { label: 'Section label', max: 50 },
  headline: { label: 'Headline', max: 100 },
  headlineAccent: { label: 'Headline accent', max: 120 },
  subtitle: { label: 'Description', max: 300 },
  emailLabel: { label: 'Email placeholder', max: 40 },
  sendButtonLabel: { label: 'Send button label', max: 30 },
};
const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const CONTACT_LIMIT = 3;
const contactAttempts = new Map();

function requireDb(res) {
  if (!isDbReady()) {
    res.status(503).json({ message: 'Database not connected.' });
    return false;
  }
  return true;
}

async function getOrCreateSection() {
  return (
    (await getRecord(COLLECTION, 'main')) ||
    (await upsertRecord(COLLECTION, 'main', DEFAULT_CONNECT_SECTION))
  );
}

function mapSection(doc) {
  return {
    isEnabled: doc.isEnabled !== false,
    eyebrow: doc.eyebrow || '',
    headline: doc.headline || '',
    headlineAccent: doc.headlineAccent || '',
    subtitle: doc.subtitle || '',
    emailLabel: doc.emailLabel || '',
    sendButtonLabel: doc.sendButtonLabel || '',
  };
}

function limitContactSubmissions(req, res, next) {
  const now = Date.now();
  const key = req.ip || 'unknown';
  const current = contactAttempts.get(key);

  if (current && current.resetAt > now && current.count >= CONTACT_LIMIT) {
    res.set('Retry-After', String(Math.ceil((current.resetAt - now) / 1000)));
    return res.status(429).json({
      message: 'Too many requests. Please try again in a few minutes.',
    });
  }

  if (!current || current.resetAt <= now) {
    contactAttempts.set(key, { count: 1, resetAt: now + CONTACT_WINDOW_MS });
  } else {
    current.count += 1;
  }

  if (contactAttempts.size > 500) {
    for (const [address, attempt] of contactAttempts) {
      if (attempt.resetAt <= now) contactAttempts.delete(address);
    }
  }

  next();
}

export async function getPublicConnectSection(_req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateSection();
    res.json({ section: mapSection(doc) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load connect section.' });
  }
}

export async function getAdminConnectSection(_req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateSection();
    res.json({ section: mapSection(doc) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load connect section.' });
  }
}

export async function updateConnectSection(req, res) {
  if (!requireDb(res)) return;
  try {
    const doc = await getOrCreateSection();
    const body = req.body || {};

    for (const [field, config] of Object.entries(TEXT_FIELDS)) {
      if (body[field] == null) continue;
      if (typeof body[field] !== 'string') {
        return res.status(400).json({ message: `${config.label} must be text.` });
      }
      const value = body[field].trim();
      if (!value || value.length > config.max) {
        return res.status(400).json({
          message: `${config.label} is required and must be ${config.max} characters or fewer.`,
        });
      }
      doc[field] = value;
    }

    if (body.isEnabled != null) {
      if (typeof body.isEnabled !== 'boolean') {
        return res.status(400).json({ message: 'Section visibility must be true or false.' });
      }
      doc.isEnabled = body.isEnabled;
    }

    const saved = await saveRecord(COLLECTION, 'main', doc);
    res.json({ section: mapSection(saved) });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to save connect section.' });
  }
}

export async function sendContactEmail(req, res) {
  const visitorEmail =
    typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (
    visitorEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail)
  ) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }

  const host = String(process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT);
  const user = String(process.env.SMTP_USER || '').trim();
  const password = process.env.SMTP_PASS;
  const from = String(process.env.SMTP_FROM || user).trim();
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !password || !from) {
    return res.status(503).json({ message: 'Email service is not configured.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      auth: { user, pass: password },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });
    await transporter.sendMail({
      from,
      to: user,
      replyTo: visitorEmail,
      subject: 'New contact from your portfolio',
      text: `A visitor left their email address: ${visitorEmail}\n\nReply to this email to contact them.`,
    });
    res.status(202).json({ ok: true });
  } catch (error) {
    console.error('Failed to send portfolio contact email.', {
      code: error.code,
      responseCode: error.responseCode,
      command: error.command,
    });
    res.status(502).json({
      message: 'Email could not be sent right now. Please try again later.',
    });
  }
}

export { limitContactSubmissions };
