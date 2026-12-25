import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminShell from '../adminLogin/AdminShell';
import {
  clearAdminToken,
  createEngineeringJourneyMilestone,
  deleteEngineeringJourneyMilestone,
  fetchAdminMe,
  fetchEngineeringJourneyAdmin,
  updateEngineeringJourneyMilestone,
} from '../adminLogin/adminAuth';
import '../socialMedia/socialMedia.css';
import './journeyAdmin.css';

function emptyMilestone(progress = 50) {
  return {
    company: '',
    role: '',
    chapter: '',
    detail: '',
    location: '',
    progress,
    link: '',
    isActive: true,
  };
}

function Field({ label, hint, children }) {
  return (
    <label className="sm__field">
      {label}
      {hint ? <span className="journey-admin__hint">{hint}</span> : null}
      {children}
    </label>
  );
}

function JourneyAdmin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [milestones, setMilestones] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => emptyMilestone());
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let active = true;
    fetchAdminMe()
      .then((data) => {
        if (active) setEmail(data.email || '');
      })
      .catch(() => {
        clearAdminToken();
        navigate('/admin', { replace: true });
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    let active = true;
    fetchEngineeringJourneyAdmin()
      .then((items) => {
        if (active) {
          setMilestones([...items].sort((a, b) => a.progress - b.progress));
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Failed to load experience milestones.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function showToast(message) {
    setError('');
    setToast(message);
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyMilestone());
    setError('');
  }

  function startEdit(milestone) {
    setEditingId(milestone.id);
    setForm({ ...emptyMilestone(), ...milestone });
    setError('');
  }

  function setValue(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      progress: Number(form.progress),
    };

    try {
      const saved = editingId
        ? await updateEngineeringJourneyMilestone(editingId, payload)
        : await createEngineeringJourneyMilestone(payload);
      setMilestones((previous) =>
        [...previous.filter((item) => item.id !== saved.id), saved].sort(
          (a, b) => a.progress - b.progress
        )
      );
      setEditingId(saved.id);
      setForm({ ...emptyMilestone(), ...saved });
      showToast(editingId ? 'Experience saved.' : 'Experience added.');
    } catch (saveError) {
      setError(saveError.message || 'Failed to save experience.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(milestone) {
    if (!milestone?.id) return;
    if (!window.confirm(`Delete ${milestone.company} from the journey?`)) return;
    setError('');
    try {
      await deleteEngineeringJourneyMilestone(milestone.id);
      setMilestones((previous) => previous.filter((item) => item.id !== milestone.id));
      if (editingId === milestone.id) startCreate();
      showToast('Experience deleted.');
    } catch (deleteError) {
      setError(deleteError.message || 'Failed to delete experience.');
    }
  }

  return (
    <AdminShell
      title="Engineering journey"
      email={email}
      contentClassName="dash__content--flush"
    >
      <div className="sm journey-admin">
        {error ? <p className="sm__error" role="alert">{error}</p> : null}
        {toast ? <div className="journey-admin__toast" role="status">{toast}</div> : null}

        <div className="journey-admin__layout">
          <section className="journey-admin__panel">
            <div className="journey-admin__panel-head">
              <div>
                <h2>Experience points</h2>
                <p>Ordered along the trail from base to summit.</p>
              </div>
              <button className="sm__btn sm__btn--primary" type="button" onClick={startCreate}>
                Add experience
              </button>
            </div>

            {loading ? (
              <p className="sm__empty">Loading experiences…</p>
            ) : milestones.length ? (
              <ol className="journey-admin__list">
                {milestones.map((milestone, index) => (
                  <li
                    key={milestone.id}
                    className={`${editingId === milestone.id ? 'is-selected ' : ''}${
                      milestone.isActive ? '' : 'is-hidden'
                    }`}
                  >
                    <button
                      className="journey-admin__list-select"
                      type="button"
                      onClick={() => startEdit(milestone)}
                    >
                      <span className="journey-admin__list-index">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="journey-admin__list-copy">
                        <strong>{milestone.company}</strong>
                        <span>{milestone.role}</span>
                        <small>
                          {milestone.location || 'Location not set'} · {milestone.progress}% spacing value ·{' '}
                          {milestone.link ? 'Link set' : 'Link required'}
                        </small>
                      </span>
                    </button>
                    <button
                      className="journey-admin__delete"
                      type="button"
                      onClick={() => handleDelete(milestone)}
                      aria-label={`Delete ${milestone.company}`}
                      title="Delete experience"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="sm__empty">No experience points yet. Add one to start the journey.</p>
            )}
          </section>

          <section className="journey-admin__panel journey-admin__editor">
            <div className="journey-admin__panel-head">
              <div>
                <h2>{editingId ? 'Edit experience' : 'New experience'}</h2>
                <p>Set a place and position to plot its pin on the trail.</p>
              </div>
            </div>

            <form className="journey-admin__form" onSubmit={handleSave}>
              <Field label="Company / experience">
                <input
                  required
                  maxLength={120}
                  value={form.company}
                  onChange={(event) => setValue('company', event.target.value)}
                  placeholder="Company name"
                />
              </Field>
              <Field label="Role">
                <input
                  required
                  maxLength={160}
                  value={form.role}
                  onChange={(event) => setValue('role', event.target.value)}
                  placeholder="Your role"
                />
              </Field>
              <div className="journey-admin__two">
                <Field label="Chapter label">
                  <input
                    maxLength={80}
                    value={form.chapter}
                    onChange={(event) => setValue('chapter', event.target.value)}
                    placeholder="Build and share"
                  />
                </Field>
                <Field label="Location / place">
                  <input
                    required
                    maxLength={120}
                    value={form.location}
                    onChange={(event) => setValue('location', event.target.value)}
                    placeholder="City, country"
                  />
                </Field>
              </div>
              <Field
                label="Trail spacing value (%)"
                hint="Controls relative spacing. The first active experience is anchored at the trail base; the last is anchored at the summit."
              >
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  step="0.1"
                  value={form.progress}
                  onChange={(event) => setValue('progress', event.target.value)}
                />
              </Field>
              <Field label="Experience summary">
                <textarea
                  maxLength={500}
                  value={form.detail}
                  onChange={(event) => setValue('detail', event.target.value)}
                  placeholder="A short description of this chapter"
                  rows="3"
                />
              </Field>
              <Field label="Link" hint="Required. Clicking the company name or map point opens this link in a new tab.">
                <input
                  type="url"
                  required
                  maxLength={500}
                  value={form.link}
                  onChange={(event) => setValue('link', event.target.value)}
                  placeholder="https://example.com"
                />
              </Field>
              <label className="journey-admin__visibility">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) => setValue('isActive', event.target.checked)}
                />
                Show this experience on the portfolio
              </label>

              <div className="journey-admin__actions">
                <button className="sm__btn sm__btn--primary" type="submit" disabled={saving || loading}>
                  {saving ? 'Saving…' : editingId ? 'Save experience' : 'Add experience'}
                </button>
                {editingId ? (
                  <button className="sm__btn sm__btn--ghost" type="button" onClick={startCreate}>
                    Cancel edit
                  </button>
                ) : null}
              </div>
            </form>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}

export default JourneyAdmin;
