import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminShell from '../adminLogin/AdminShell';
import {
  clearAdminToken,
  fetchAdminMe,
  fetchAboutAdmin,
  saveAboutAdmin,
  uploadAboutResume,
  clearAboutResume,
  getApiBase,
} from '../adminLogin/adminAuth';
import './aboutControl.css';

const PLACES = ['top', 'mid', 'bottom'];

function IconUp() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 14l6-6 6 6" />
    </svg>
  );
}

function IconDown() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 10l6 6 6-6" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="M7 7l1 12h8l1-12" />
    </svg>
  );
}

function IconReplace() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12a8 8 0 0 1 13.5-5.8L20 8" />
      <path d="M20 4v4h-4" />
      <path d="M20 12a8 8 0 0 1-13.5 5.8L4 16" />
      <path d="M4 20v-4h4" />
    </svg>
  );
}

function emptyStats() {
  return PLACES.map((place) => ({ value: '', label: '', place }));
}

function emptyRole() {
  return {
    id: `new-${Date.now()}`,
    role: '',
    tagline: '',
    body: '',
    order: 0,
    stats: emptyStats(),
  };
}

function AboutControl() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [form, setForm] = useState(null);
  const [activeRoleIndex, setActiveRoleIndex] = useState(0);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function showToast(text) {
    setError('');
    setToast(text);
  }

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
    fetchAboutAdmin()
      .then((data) => {
        if (!active) return;
        const about = data.about || {};
        setForm({
          introPrefix: about.introPrefix || 'I AM A,',
          contactTitle: about.contactTitle || '',
          contactCopy: about.contactCopy || '',
          contactEmail: about.contactEmail || '',
          hireMeLabel: about.hireMeLabel || '',
          downloadCvLabel: about.downloadCvLabel || '',
          resumeFileName: about.resumeFileName || '',
          resumeOriginalName: about.resumeOriginalName || '',
          resumeUrl: about.resumeUrl || '',
          roles: (about.roles || []).map((role, index) => ({
            ...emptyRole(),
            ...role,
            id: role.id || `role-${index}`,
            order: index,
            stats: emptyStats().map((stat, i) => ({
              ...stat,
              ...(role.stats?.[i] || {}),
              place: PLACES[i],
            })),
          })),
        });
        setActiveRoleIndex(0);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load about content');
      });
    return () => {
      active = false;
    };
  }, []);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setToast('');
  }

  function updateRole(index, key, value) {
    setForm((prev) => {
      const roles = prev.roles.map((role, i) =>
        i === index ? { ...role, [key]: value } : role
      );
      return { ...prev, roles };
    });
    setToast('');
  }

  function updateStat(roleIndex, statIndex, key, value) {
    setForm((prev) => {
      const roles = prev.roles.map((role, i) => {
        if (i !== roleIndex) return role;
        const stats = role.stats.map((stat, j) =>
          j === statIndex ? { ...stat, [key]: value, place: PLACES[j] } : stat
        );
        return { ...role, stats };
      });
      return { ...prev, roles };
    });
    setToast('');
  }

  function addRole() {
    setForm((prev) => {
      const roles = [...prev.roles, { ...emptyRole(), order: prev.roles.length }];
      return { ...prev, roles };
    });
    setActiveRoleIndex((prev) => (form ? form.roles.length : prev));
    setToast('');
  }

  function removeRole(index) {
    setForm((prev) => {
      const roles = prev.roles
        .filter((_, i) => i !== index)
        .map((role, i) => ({ ...role, order: i }));
      return { ...prev, roles };
    });
    setActiveRoleIndex((prev) => Math.max(0, Math.min(prev, (form?.roles.length || 1) - 2)));
    setToast('');
  }

  function moveRole(index, direction) {
    if (!form) return;
    const target = index + direction;
    if (target < 0 || target >= form.roles.length) return;

    setForm((prev) => {
      const roles = [...prev.roles];
      const [item] = roles.splice(index, 1);
      roles.splice(target, 0, item);
      return {
        ...prev,
        roles: roles.map((role, i) => ({ ...role, order: i })),
      };
    });
    setActiveRoleIndex(target);
    setToast('');
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!form || saving) return;
    setSaving(true);
    setError('');
    setToast('');
    try {
      const payload = {
        introPrefix: form.introPrefix,
        contactTitle: form.contactTitle,
        contactCopy: form.contactCopy,
        contactEmail: form.contactEmail,
        hireMeLabel: form.hireMeLabel,
        downloadCvLabel: form.downloadCvLabel,
        roles: form.roles.map((role, index) => ({
          role: role.role,
          tagline: role.tagline,
          body: role.body,
          order: index,
          stats: role.stats.map((stat, i) => ({
            value: stat.value,
            label: stat.label,
            place: PLACES[i],
          })),
        })),
      };
      const about = await saveAboutAdmin(payload);
      setForm((prev) => ({
        ...prev,
        ...about,
        roles: (about.roles || []).map((role, index) => ({
          ...emptyRole(),
          ...role,
          id: role.id || `role-${index}`,
          order: index,
          stats: emptyStats().map((stat, i) => ({
            ...stat,
            ...(role.stats?.[i] || {}),
            place: PLACES[i],
          })),
        })),
      }));
      showToast('About section saved.');
    } catch (err) {
      setError(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleResumeUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setError('');
    setToast('');
    try {
      const about = await uploadAboutResume(file);
      setForm((prev) => ({
        ...prev,
        resumeFileName: about.resumeFileName || '',
        resumeOriginalName: about.resumeOriginalName || '',
        resumeUrl: about.resumeUrl || '',
      }));
      showToast('Resume uploaded.');
    } catch (err) {
      setError(err.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  }

  async function handleResumeClear() {
    setUploading(true);
    setError('');
    try {
      const about = await clearAboutResume();
      setForm((prev) => ({
        ...prev,
        resumeFileName: about.resumeFileName || '',
        resumeOriginalName: about.resumeOriginalName || '',
        resumeUrl: about.resumeUrl || '',
      }));
      showToast('Resume removed.');
    } catch (err) {
      setError(err.message || 'Failed to remove resume');
    } finally {
      setUploading(false);
    }
  }

  const activeRole = form?.roles?.[activeRoleIndex] || null;
  const resumeHref = form?.resumeUrl
    ? /^https?:\/\//i.test(form.resumeUrl)
      ? form.resumeUrl
      : `${getApiBase()}${form.resumeUrl}`
    : '';

  return (
    <AdminShell title="About control" email={email} contentClassName="dash__content--flush">
      <div className="ac">
        {error ? <p className="ac__error">{error}</p> : null}

        {toast ? (
          <div className="ac__toast" role="status" aria-live="polite">
            <span className="ac__toast-dot" aria-hidden="true" />
            <p>{toast}</p>
            <button
              type="button"
              className="ac__toast-close"
              aria-label="Dismiss"
              onClick={() => setToast('')}
            >
              ×
            </button>
          </div>
        ) : null}

        {!form ? (
          <p className="ac__loading">Loading about content…</p>
        ) : (
          <form className="ac__form" onSubmit={handleSave}>
            <section className="ac__card">
              <div className="ac__card-head">
                <h2>Section copy</h2>
                <p>Matches the live About layout. Portrait and cartoon icons stay fixed.</p>
              </div>
              <div className="ac__grid">
                <label className="ac__field">
                  <span>Intro prefix</span>
                  <input
                    value={form.introPrefix}
                    onChange={(e) => updateField('introPrefix', e.target.value)}
                    placeholder="I AM A,"
                    required
                  />
                </label>
                <label className="ac__field">
                  <span>Contact title</span>
                  <input
                    value={form.contactTitle}
                    onChange={(e) => updateField('contactTitle', e.target.value)}
                    required
                  />
                </label>
                <label className="ac__field ac__field--full">
                  <span>Contact copy</span>
                  <textarea
                    rows={3}
                    value={form.contactCopy}
                    onChange={(e) => updateField('contactCopy', e.target.value)}
                    required
                  />
                </label>
                <label className="ac__field">
                  <span>Public contact email</span>
                  <input
                    type="email"
                    maxLength={254}
                    value={form.contactEmail || ''}
                    onChange={(e) => updateField('contactEmail', e.target.value)}
                  />
                </label>
                <label className="ac__field">
                  <span>Hire me button text</span>
                  <input
                    value={form.hireMeLabel}
                    onChange={(e) => updateField('hireMeLabel', e.target.value)}
                    required
                  />
                </label>
                <label className="ac__field">
                  <span>Download CV button text</span>
                  <input
                    value={form.downloadCvLabel}
                    onChange={(e) => updateField('downloadCvLabel', e.target.value)}
                    required
                  />
                </label>
              </div>
            </section>

            <section className="ac__card">
              <div className="ac__card-head">
                <h2>Resume</h2>
                <p>PDF or Word file. Saved in Supabase Storage.</p>
              </div>
              <div className="ac__resume">
                {form.resumeFileName ? (
                  <div className="ac__resume-file">
                    <div className="ac__resume-file-info">
                      <span className="ac__resume-badge" aria-hidden="true">
                        PDF
                      </span>
                      <a href={resumeHref} target="_blank" rel="noreferrer">
                        {form.resumeOriginalName || form.resumeFileName}
                      </a>
                    </div>
                    <div className="ac__resume-file-actions">
                      <label
                        className="ac__btn ac__btn--ghost ac__btn--sm ac__resume-action"
                        title={uploading ? 'Uploading…' : 'Replace'}
                        aria-label={uploading ? 'Uploading…' : 'Replace resume'}
                      >
                        <IconReplace />
                        <span className="ac__resume-action-label">
                          {uploading ? 'Uploading…' : 'Replace'}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,application/pdf"
                          onChange={handleResumeUpload}
                          disabled={uploading}
                        />
                      </label>
                      <button
                        type="button"
                        className="ac__btn ac__btn--danger ac__btn--sm ac__resume-action"
                        onClick={handleResumeClear}
                        disabled={uploading}
                        title="Remove"
                        aria-label="Remove resume"
                      >
                        <IconTrash />
                        <span className="ac__resume-action-label">Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="ac__resume-empty">
                    <span className="ac__resume-empty-title">
                      {uploading ? 'Uploading…' : 'Drop or choose a resume'}
                    </span>
                    <span className="ac__resume-empty-hint">PDF, DOC, or DOCX · max 8MB</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf"
                      onChange={handleResumeUpload}
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
            </section>

            <section className="ac__card">
              <div className="ac__card-head ac__card-head--row">
                <div>
                  <h2>Roles</h2>
                  <p>Add any number of roles. Scroll on the landing page cycles through them.</p>
                </div>
                <button type="button" className="ac__btn ac__btn--ghost" onClick={addRole}>
                  Add role
                </button>
              </div>

              <div className="ac__roles">
                <div className="ac__role-list">
                  {form.roles.length === 0 ? (
                    <p className="ac__hint">No roles yet. Add one to get started.</p>
                  ) : (
                    form.roles.map((role, index) => (
                      <div
                        key={role.id}
                        className={`ac__role-chip${index === activeRoleIndex ? ' is-active' : ''}`}
                      >
                        <button
                          type="button"
                          className="ac__role-chip-main"
                          onClick={() => setActiveRoleIndex(index)}
                        >
                          <strong>{index + 1}.</strong>
                          <span>{role.role || 'Untitled role'}</span>
                        </button>
                        <div className="ac__role-chip-actions">
                          <button
                            type="button"
                            className="ac__icon-btn"
                            aria-label="Move up"
                            title="Move up"
                            disabled={index === 0}
                            onClick={() => moveRole(index, -1)}
                          >
                            <IconUp />
                          </button>
                          <button
                            type="button"
                            className="ac__icon-btn"
                            aria-label="Move down"
                            title="Move down"
                            disabled={index >= form.roles.length - 1}
                            onClick={() => moveRole(index, 1)}
                          >
                            <IconDown />
                          </button>
                          <button
                            type="button"
                            className="ac__icon-btn ac__icon-btn--danger"
                            aria-label="Delete role"
                            title="Delete role"
                            onClick={() => removeRole(index)}
                          >
                            <IconTrash />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {activeRole ? (
                  <div className="ac__role-editor">
                    <label className="ac__field">
                      <span>Role name</span>
                      <input
                        value={activeRole.role}
                        onChange={(e) => updateRole(activeRoleIndex, 'role', e.target.value)}
                        placeholder="Full Stack Software Engineer"
                        required
                      />
                    </label>
                    <label className="ac__field">
                      <span>Tagline</span>
                      <input
                        value={activeRole.tagline}
                        onChange={(e) => updateRole(activeRoleIndex, 'tagline', e.target.value)}
                        placeholder="Building enterprise applications & AI-powered solutions."
                      />
                    </label>
                    <label className="ac__field">
                      <span>Description</span>
                      <textarea
                        rows={6}
                        value={activeRole.body}
                        onChange={(e) => updateRole(activeRoleIndex, 'body', e.target.value)}
                        placeholder="Describe this role..."
                      />
                    </label>

                    <div className="ac__stats">
                      <h3>Stat badges</h3>
                      {activeRole.stats.map((stat, statIndex) => (
                        <div key={stat.place} className="ac__stat-row">
                          <span className="ac__stat-place">{stat.place}</span>
                          <input
                            value={stat.value}
                            onChange={(e) =>
                              updateStat(activeRoleIndex, statIndex, 'value', e.target.value)
                            }
                            placeholder="300+"
                          />
                          <input
                            value={stat.label}
                            onChange={(e) =>
                              updateStat(activeRoleIndex, statIndex, 'label', e.target.value)
                            }
                            placeholder="Engineers Mentored"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </section>

            <div className="ac__actions">
              <button className="ac__btn ac__btn--primary" type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save about section'}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}

export default AboutControl;
