import { verifyAdminToken } from './adminLogin.service.js';

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    req.admin = verifyAdminToken(token);
    return next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}
