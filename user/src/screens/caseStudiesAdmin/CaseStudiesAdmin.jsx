import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminShell from '../adminLogin/AdminShell';
import {
  clearAdminToken,
  fetchAdminMe,
  fetchCaseStudiesAdmin,
  saveCaseStudySettings,
  createCaseStudyCard,
  updateCaseStudyCard,
  deleteCaseStudyCard,
} from '../adminLogin/adminAuth';
import {
  CASE_STUDY_BEATS,
  DEFAULT_CASE_SETTINGS,
  beatMeta,
  emptyCaseStudyCard,
} from '../landing/sections/caseStudies/caseStudiesData';
import '../socialMedia/socialMedia.css';
import '../featuredProjects/featuredProjects.css';
import '../landing/sections/caseStudies/caseStudies.css';
import './caseStudiesAdmin.css';

function linesToList(text) {
  return String(text || '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

function listToLines(list) {
  return (list || []).join('\n');
}

function Field({ label, hint, children }) {
  return (
    <label className="sm__field">
      {label}
      {hint ? <span className="cs-admin__hint">{hint}</span> : null}
      {children}
    </label>
  );
}

function CaseStudiesAdmin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [cards, setCards] = useState([]);
  const [beats, setBeats] = useState(CASE_STUDY_BEATS);
  const [settings, setSettings] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => emptyCaseStudyCard());
  const [mode, setMode] = useState('card');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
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
    fetchCaseStudiesAdmin()
      .then((data) => {
        if (!active) return;
        setCards(data.cards || []);
        setBeats(data.beats?.length ? data.beats : CASE_STUDY_BEATS);
        setSettings({ ...DEFAULT_CASE_SETTINGS, ...(data.settings || {}) });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load case studies');
      });
    return () => {
      active = false;
    };
  }, []);

  const liveCount = cards.filter((item) => item.isActive).length;
  const preview = {
    ...beatMeta(form.beat),
    ...form,
    prompt: form.prompt || beatMeta(form.beat).prompt,
    results: form.beat === 'results' ? form.results || [] : [],
  };

  function showToast(text) {
    setError('');
    setToast(text);
  }

  function startCreate() {
    setMode('card');
    setEditingId(null);
    setForm({ ...emptyCaseStudyCard(), order: cards.length });
    setError('');
  }

  function startEdit(card) {
    setMode('card');
    setEditingId(card.id);
    setForm({
      ...emptyCaseStudyCard(card.beat),
      ...card,
      results: card.results || [],
    });
    setError('');
  }

  function setBeat(beat) {
    const meta = beatMeta(beat);
    setForm((prev) => ({
      ...prev,
      beat: meta.key,
      prompt: prev.prompt && prev.prompt !== beatMeta(prev.beat).prompt ? prev.prompt : meta.prompt,
    }));
  }

  async function handleSaveCard(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const payload = {
        beat: form.beat,
        prompt: form.prompt,
        body: form.body,
        results: form.beat === 'results' ? form.results || [] : [],
        order: form.order,
        isActive: form.isActive,
      };
      if (editingId) {
        const updated = await updateCaseStudyCard(editingId, payload);
        setCards((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
        setForm({ ...emptyCaseStudyCard(updated.beat), ...updated });
        showToast('Card saved.');
      } else {
        const created = await createCaseStudyCard(payload);
        setCards((prev) => [...prev, created]);
        startEdit(created);
        showToast('Card added.');
      }
    } catch (err) {
      setError(err.message || 'Failed to save card');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(card) {
    if (!card?.id) return;
    const ok = window.confirm(`Delete the ${card.label} card?`);
    if (!ok) return;
    try {
      await deleteCaseStudyCard(card.id);
      setCards((prev) => prev.filter((item) => item.id !== card.id));
      if (editingId === card.id) startCreate();
      showToast('Card deleted.');
    } catch (err) {
      setError(err.message || 'Failed to delete card');
    }
  }

  async function handleSaveSettings(event) {
    event.preventDefault();
    if (!settings || saving) return;
    setSaving(true);
    setError('');
    try {
      const next = await saveCaseStudySettings({
        sectionLabel: settings.sectionLabel || '',
        titleStrike: settings.titleStrike || '',
        titleRest: settings.titleRest || '',
        lede: settings.lede || '',
      });
      setSettings((prev) => ({ ...prev, ...next }));
      showToast('Headings saved.');
    } catch (err) {
      setError(err.message || 'Failed to save headings');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title="Case studies" email={email} contentClassName="dash__content--flush">
      <div className="sm fp cs-admin">
        {error ? <p className="sm__error">{error}</p> : null}
        {toast ? (
          <div className="fp__toast" role="status">
            {toast}
          </div>
        ) : null}

        {!settings ? (
          <p className="sm__empty">Loading case studies…</p>
        ) : (
          <div className="sm__layout fp__layout">
            <section className="sm__col">
              <div className="sm__col-head sm__col-head--split">
                <h2>Cards</h2>
                <span>
                  {cards.length} · {liveCount} live
                </span>
              </div>
              <div className="sm__col-body sm__col-body--scroll">
                {cards.length ? (
                  <ul className="sm__list fp__list">
                    {cards.map((card) => (
                      <li
                        key={card.id}
                        className={`${card.isActive ? '' : 'is-hidden'}${
                          editingId === card.id ? ' is-active' : ''
                        }`}
                      >
                        <button
                          type="button"
                          className="fp__list-main"
                          onClick={() => startEdit(card)}
                        >
                          <span className="cs-admin__num">{card.num}</span>
                          <span className="sm__list-meta">
                            <span className="sm__list-title">
                              <strong>{card.label}</strong>
                              <span className={`sm__badge${card.isActive ? ' is-live' : ''}`}>
                                {card.isActive ? 'Live' : 'Hidden'}
                              </span>
                            </span>
                            <span className="fp__list-sub">{card.prompt}</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          className="sm__icon-btn sm__icon-btn--danger"
                          title="Delete"
                          aria-label={`Delete ${card.label}`}
                          onClick={() => handleDelete(card)}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="sm__empty">
                    <p>No cards yet</p>
                  </div>
                )}
              </div>
              <div className="sm__col-foot">
                <button
                  className={`sm__btn sm__btn--ghost${mode === 'headings' ? ' is-on' : ''}`}
                  type="button"
                  onClick={() => setMode('headings')}
                >
                  Headings
                </button>
                <button className="sm__btn sm__btn--primary" type="button" onClick={startCreate}>
                  New card
                </button>
              </div>
            </section>

            {mode === 'headings' ? (
              <form className="sm__col fp__span-2" onSubmit={handleSaveSettings}>
                <div className="sm__col-head sm__col-head--split">
                  <h2>Section headings</h2>
                  <span>Shown above the carousel</span>
                </div>
                <div className="sm__col-body sm__col-body--scroll">
                  <div className="fp__fields cs-admin__fields">
                    <Field label="Eyebrow">
                      <input
                        value={settings.sectionLabel || ''}
                        onChange={(e) =>
                          setSettings((prev) => ({ ...prev, sectionLabel: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Title strike">
                      <input
                        value={settings.titleStrike || ''}
                        onChange={(e) =>
                          setSettings((prev) => ({ ...prev, titleStrike: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Title rest">
                      <input
                        value={settings.titleRest || ''}
                        onChange={(e) =>
                          setSettings((prev) => ({ ...prev, titleRest: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Intro copy">
                      <textarea
                        rows={3}
                        value={settings.lede || ''}
                        onChange={(e) =>
                          setSettings((prev) => ({ ...prev, lede: e.target.value }))
                        }
                      />
                    </Field>
                  </div>
                </div>
                <div className="sm__col-foot">
                  <button
                    className="sm__btn sm__btn--ghost"
                    type="button"
                    onClick={() => setMode('card')}
                  >
                    Back to cards
                  </button>
                  <button className="sm__btn sm__btn--primary" type="submit" disabled={saving}>
                    {saving ? 'Saving…' : 'Save headings'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <form className="sm__col" onSubmit={handleSaveCard}>
                  <div className="sm__col-head sm__col-head--split">
                    <h2>{editingId ? 'Edit card' : 'New card'}</h2>
                    <span>Independent of projects</span>
                  </div>
                  <div className="sm__col-body sm__col-body--scroll">
                    <div className="fp__fields cs-admin__fields">
                      <Field label="Type">
                        <select
                          value={form.beat}
                          onChange={(e) => setBeat(e.target.value)}
                        >
                          {beats.map((beat) => (
                            <option key={beat.key} value={beat.key}>
                              {beat.num} {beat.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Question" hint="Shown as the card heading">
                        <input
                          value={form.prompt || ''}
                          onChange={(e) => setForm((prev) => ({ ...prev, prompt: e.target.value }))}
                        />
                      </Field>
                      {form.beat === 'results' ? (
                        <Field label="Results" hint="One per line">
                          <textarea
                            rows={5}
                            value={listToLines(form.results)}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, results: linesToList(e.target.value) }))
                            }
                            placeholder="API response time reduced from 850ms → 210ms"
                          />
                        </Field>
                      ) : (
                        <Field label="Copy">
                          <textarea
                            rows={6}
                            value={form.body || ''}
                            onChange={(e) => setForm((prev) => ({ ...prev, body: e.target.value }))}
                          />
                        </Field>
                      )}
                    </div>
                  </div>
                  <div className="sm__col-foot">
                    <button
                      type="button"
                      className={`sm__toggle${form.isActive ? ' is-on' : ''}`}
                      onClick={() => setForm((prev) => ({ ...prev, isActive: !prev.isActive }))}
                      aria-pressed={form.isActive}
                    >
                      <span className="sm__toggle-track" aria-hidden="true">
                        <span className="sm__toggle-knob" />
                      </span>
                      Show on site
                    </button>
                    <div className="sm__actions">
                      {editingId ? (
                        <button className="sm__btn sm__btn--ghost" type="button" onClick={startCreate}>
                          Clear
                        </button>
                      ) : null}
                      <button className="sm__btn sm__btn--primary" type="submit" disabled={saving}>
                        {saving ? 'Saving…' : editingId ? 'Update' : 'Save'}
                      </button>
                    </div>
                  </div>
                </form>

                <section className="sm__col">
                  <div className="sm__col-head sm__col-head--split">
                    <h2>Preview</h2>
                    <span>Public card</span>
                  </div>
                  <div className="sm__col-body sm__col-body--scroll">
                    <div className="casestudies cs-admin__preview">
                      <article className="casestudies__card">
                        <span className="casestudies__index" aria-hidden="true">
                          {preview.num}
                        </span>
                        <p className="casestudies__kind">{preview.label}</p>
                        <h3 className="casestudies__prompt">{preview.prompt}</h3>
                        <span className="casestudies__rule" aria-hidden="true" />
                        {preview.beat === 'results' && preview.results.length ? (
                          <ul className="casestudies__results">
                            {preview.results.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="casestudies__body">
                            {preview.body || 'Card copy appears here.'}
                          </p>
                        )}
                      </article>
                    </div>
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default CaseStudiesAdmin;
