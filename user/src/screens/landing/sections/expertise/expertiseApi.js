const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

export async function fetchPublicExpertise() {
  const response = await fetch(`${API_BASE}/api/technical-expertise`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Failed to load technical expertise cards.');
  }
  if (!Array.isArray(data.cards)) {
    throw new Error('The technical expertise response is invalid.');
  }
  return data.cards.length ? data.cards : [];
}
