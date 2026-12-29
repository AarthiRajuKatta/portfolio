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

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

async function fetchJson(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.headers || {}),
      },
    });
    const data = await response.json().catch(() => ({}));
    return { response, data };
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Server is not responding. Is the backend running on port 5000?');
    }
    throw new Error(err.message || 'Network error');
  } finally {
    window.clearTimeout(timer);
  }
}

export async function loginAdmin(email, password, remember = true) {
  const { response, data } = await fetchJson(`${API_BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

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

  const { response, data } = await fetchJson(`${API_BASE}/api/admin/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    clearAdminToken();
    throw new Error(data.message || 'Session expired');
  }

  return data;
}

async function adminFetch(path, options = {}) {
  const token = getAdminToken();
  if (!token) throw new Error('Not authenticated');

  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.headers || {}),
  };

  // Don't force JSON content-type for FormData uploads
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const { response, data } = await fetchJson(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export async function fetchEvents() {
  const data = await adminFetch('/api/admin/events');
  return data.events || [];
}

export async function createEvent(payload) {
  const data = await adminFetch('/api/admin/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.event;
}

export async function deleteEvent(id) {
  return adminFetch(`/api/admin/events/${id}`, { method: 'DELETE' });
}

export async function fetchAdminDashboardBudget() {
  const data = await adminFetch('/api/admin/budget');
  if (!data.budgets || typeof data.budgets !== 'object' || Array.isArray(data.budgets)) {
    throw new Error('The dashboard budget response is invalid');
  }
  return data.budgets;
}

export async function saveAdminDashboardBudget(budgets) {
  const data = await adminFetch('/api/admin/budget', {
    method: 'PUT',
    body: JSON.stringify({ budgets }),
  });
  if (!data.budgets || typeof data.budgets !== 'object' || Array.isArray(data.budgets)) {
    throw new Error('The saved dashboard budget response is invalid');
  }
  return data.budgets;
}

export async function fetchSocialMediaAdmin() {
  return adminFetch('/api/admin/social-media');
}

export async function createSocialMedia(payload) {
  const data = await adminFetch('/api/admin/social-media', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.item;
}

export async function updateSocialMedia(id, payload) {
  const data = await adminFetch(`/api/admin/social-media/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.item;
}

export async function deleteSocialMedia(id) {
  return adminFetch(`/api/admin/social-media/${id}`, { method: 'DELETE' });
}

export async function fetchAboutAdmin() {
  return adminFetch('/api/admin/about');
}

export async function saveAboutAdmin(payload) {
  const data = await adminFetch('/api/admin/about', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.about;
}

export async function uploadAboutResume(file) {
  const token = getAdminToken();
  if (!token) throw new Error('Not authenticated');

  const formData = new FormData();
  formData.append('resume', file);

  const response = await fetch(`${API_BASE}/api/admin/about/resume`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Failed to upload resume');
  }
  return data.about;
}

export async function clearAboutResume() {
  return adminFetch('/api/admin/about/resume', { method: 'DELETE' }).then(
    (data) => data.about
  );
}

export async function fetchFeaturedAdmin() {
  return adminFetch('/api/admin/projects');
}

export async function saveFeaturedSettings(payload) {
  const data = await adminFetch('/api/admin/projects/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.settings;
}

export async function createFeaturedProject(payload) {
  const data = await adminFetch('/api/admin/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.project;
}

export async function updateFeaturedProject(id, payload) {
  const data = await adminFetch(`/api/admin/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.project;
}

export async function deleteFeaturedProject(id) {
  return adminFetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
}

export async function uploadFeaturedImages(files) {
  const token = getAdminToken();
  if (!token) throw new Error('Not authenticated');
  const list = Array.from(files || []).filter(Boolean);
  if (!list.length) throw new Error('Choose an image first');

  const formData = new FormData();
  list.forEach((file) => formData.append('images', file));

  const response = await fetch(`${API_BASE}/api/admin/projects/images`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Failed to upload image');
  }
  return data.images || [];
}

export async function fetchCaseStudiesAdmin() {
  return adminFetch('/api/admin/case-studies');
}

export async function saveCaseStudySettings(payload) {
  const data = await adminFetch('/api/admin/case-studies/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.settings;
}

export async function createCaseStudyCard(payload) {
  const data = await adminFetch('/api/admin/case-studies', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.card;
}

export async function updateCaseStudyCard(id, payload) {
  const data = await adminFetch(`/api/admin/case-studies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.card;
}

export async function deleteCaseStudyCard(id) {
  return adminFetch(`/api/admin/case-studies/${id}`, { method: 'DELETE' });
}

export async function fetchTechnicalExpertiseAdmin() {
  const data = await adminFetch('/api/admin/technical-expertise');
  if (!Array.isArray(data.cards)) {
    throw new Error('The technical expertise response is invalid');
  }
  return data.cards;
}

export async function createTechnicalExpertiseCard(payload) {
  const data = await adminFetch('/api/admin/technical-expertise', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.card;
}

export async function updateTechnicalExpertiseCard(id, payload) {
  const data = await adminFetch(`/api/admin/technical-expertise/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.card;
}

export async function deleteTechnicalExpertiseCard(id) {
  return adminFetch(`/api/admin/technical-expertise/${id}`, { method: 'DELETE' });
}

export async function fetchConnectSectionAdmin() {
  const data = await adminFetch('/api/admin/connect-section');
  if (!data.section) {
    throw new Error('The connect section response is invalid');
  }
  return data.section;
}

export async function updateConnectSectionAdmin(payload) {
  const data = await adminFetch('/api/admin/connect-section', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.section;
}

export async function fetchEngineeringJourneyAdmin() {
  const data = await adminFetch('/api/admin/engineering-journey');
  if (!Array.isArray(data.milestones)) {
    throw new Error('The engineering journey response is invalid');
  }
  return data.milestones;
}

export async function createEngineeringJourneyMilestone(payload) {
  const data = await adminFetch('/api/admin/engineering-journey', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.milestone;
}

export async function updateEngineeringJourneyMilestone(id, payload) {
  const data = await adminFetch(`/api/admin/engineering-journey/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.milestone;
}

export async function deleteEngineeringJourneyMilestone(id) {
  return adminFetch(`/api/admin/engineering-journey/${id}`, { method: 'DELETE' });
}

export function getApiBase() {
  return API_BASE;
}
