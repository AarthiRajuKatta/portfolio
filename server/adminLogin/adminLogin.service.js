import jwt from 'jsonwebtoken';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export function getJwtSecret() {
  return JWT_SECRET;
}

export function verifyAdminCredentials(email, password) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    const error = new Error('Admin credentials are not configured');
    error.status = 500;
    throw error;
  }

  const expectedEmail = ADMIN_EMAIL.trim().toLowerCase();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedPassword = String(password || '');

  if (normalizedEmail !== expectedEmail || normalizedPassword !== ADMIN_PASSWORD) {
    const error = new Error('Invalid email or password');
    error.status = 401;
    throw error;
  }

  return { email: expectedEmail };
}

export function createAdminToken(email) {
  return jwt.sign({ role: 'admin', email }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyAdminToken(token) {
  const payload = jwt.verify(token, JWT_SECRET);
  if (payload?.role !== 'admin') {
    const error = new Error('Unauthorized');
    error.status = 401;
    throw error;
  }
  return payload;
}
