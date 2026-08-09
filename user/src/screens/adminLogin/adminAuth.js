const TOKEN_KEY = 'aarthi_admin_token';
const REMEMBER_KEY = 'aarthi_admin_remember';

function storage() {
  const remember = localStorage.getItem(REMEMBER_KEY);
  return remember === '0' ? sessionStorage : localStorage;
}

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token, remember = true) {
  clearAdminToken();
  localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0');
  storage().setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function isAdminLoggedIn() {
  return Boolean(getAdminToken());
}

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export async function loginAdmin(email, password, remember = true) {
  const response = await fetch(`${API_BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }

  setAdminToken(data.token, remember);
  return data;
}

export async function fetchAdminMe() {
  const token = getAdminToken();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE}/api/admin/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    clearAdminToken();
    throw new Error(data.message || 'Session expired');
  }

  return data;
}
