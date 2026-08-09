import {
  createAdminToken,
  verifyAdminCredentials,
} from './adminLogin.service.js';

export function login(req, res) {
  try {
    const { email } = verifyAdminCredentials(req.body?.email, req.body?.password);
    const token = createAdminToken(email);

    return res.json({ token, email });
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message || 'Login failed' });
  }
}

export function me(req, res) {
  return res.json({
    email: req.admin.email,
    role: req.admin.role,
  });
}
