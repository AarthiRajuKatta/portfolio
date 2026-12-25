import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminShell from '../adminLogin/AdminShell';
import {
  clearAdminToken,
  createTechnicalExpertiseCard,
  deleteTechnicalExpertiseCard,
  fetchAdminMe,
  fetchTechnicalExpertiseAdmin,
  updateTechnicalExpertiseCard,
} from '../adminLogin/adminAuth';
import '../socialMedia/socialMedia.css';
import '../featuredProjects/featuredProjects.css';
import './technicalExpertiseAdmin.css';

const TRACKS = [
  { value: 'ai', label: 'AI tools (first row)' },
  { value: 'stack', label: 'Engineering stack (second row)' },
];

function emptyCard(track = 'ai', order = 0) {
  return {
    name: '',
    glyph: '',
    caption: '',
    track,
    order,
    isActive: true,
  };
}

function sortCards(cards) {
  return [...cards].sort((first, second) => {
    if (first.track !== second.track) return first.track === 'ai' ? -1 : 1;
    return first.order - second.order;
  });
}

function Field({ label, hint, children }) {
  return (
    <label className="sm__field">
      {label}
      {hint ? <span className="expertise-admin__hint">{hint}</span> : null}
      {children}
    </label>
  );
}

function TechnicalExpertiseAdmin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [cards, setCards] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => emptyCard());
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
    fetchTechnicalExpertiseAdmin()
      .then((items) => {
        if (active) setCards(sortCards(items));
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Failed to load expertise cards.');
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

  function startCreate(track = 'ai') {
    const order =
      cards
        .filter((card) => card.track === track)
        .reduce((largest, card) => Math.max(largest, Number(card.order) || 0), -1) + 1;
    setEditingId(null);
    setForm(emptyCard(track, order));
    setError('');
  }

  function startEdit(card) {
    setEditingId(card.id);
    setForm({ ...emptyCard(card.track, card.order), ...card });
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
      name: form.name.trim(),
      glyph: form.glyph.trim(),
      caption: form.caption.trim(),
      track: form.track,
      order: Number(form.order),
      isActive: form.isActive,
    };

    try {
      const saved = editingId
        ? await updateTechnicalExpertiseCard(editingId, payload)
        : await createTechnicalExpertiseCard(payload);
      setCards((previous) =>
        sortCards([...previous.filter((card) => card.id !== saved.id), saved])
      );
      setEditingId(saved.id);
      setForm({ ...emptyCard(saved.track, saved.order), ...saved });
      showToast(editingId ? 'Card saved.' : 'Card added.');
    } catch (saveError) {
      setError(saveError.message || 'Failed to save expertise card.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(card) {
    if (!card?.id || !window.confirm(`Delete ${card.name} from the carousel?`)) return;
    setError('');
    try {
      await deleteTechnicalExpertiseCard(card.id);
      setCards((previous) => previous.filter((item) => item.id !== card.id));
      if (editingId === card.id) startCreate(card.track);
      showToast('Card deleted.');
    } catch (deleteError) {
      setError(deleteError.message || 'Failed to delete expertise card.');
    }
  }

  const liveCount = cards.filter((card) => card.isActive).length;

  return (
    <AdminShell
      title="Technical expertise"
      email={email}
      contentClassName="dash__content--flush"
    >
      <div className="sm fp expertise-admin">
        {error ? <p className="sm__error" role="alert">{error}</p> : null}
        {toast ? <div className="fp__toast" role="status">{toast}</div> : null}

        {loading ? (
          <p className="sm__empty">Loading expertise cards…</p>
        ) : (
          <div className="expertise-admin__layout">
            <section className="sm__col">
              <div className="sm__col-head sm__col-head--split">
                <h2>Carousel cards</h2>
                <span>{cards.length} total · {liveCount} live</span>
              </div>
              <div className="sm__col-body sm__col-body--scroll">
                {cards.length ? (
                  <div className="expertise-admin__groups">
                    {TRACKS.map((track) => {
                      const trackCards = cards.filter((card) => card.track === track.value);
                      return (
                        <section className="expertise-admin__group" key={track.value}>
                          <div className="expertise-admin__group-head">
                            <h3>{track.value === 'ai' ? 'AI tools · first row' : 'Engineering stack · second row'}</h3>
                            <span>{trackCards.length}</span>
                          </div>
                          {trackCards.length ? (
                            <ul className="sm__list fp__list expertise-admin__list">
                              {trackCards.map((card) => (
                                <li
                                  key={card.id}
                                  className={`${card.isActive ? '' : 'is-hidden'}${
                                    editingId === card.id ? ' is-active' : ''
                                  }`}
                                >
                                  <button
                                    className="fp__list-main"
                                    type="button"
                                    onClick={() => startEdit(card)}
                                  >
                                    <span className="expertise-admin__glyph">
                                      {card.glyph || card.name.slice(0, 3)}
                                    </span>
                                    <span className="sm__list-meta">
                                      <span className="sm__list-title">
                                        <strong>{card.name}</strong>
                                        <span className={`sm__badge${card.isActive ? ' is-live' : ''}`}>
                                          {card.isActive ? 'Live' : 'Hidden'}
                                        </span>
                                      </span>
                                      <span className="fp__list-sub">
                                        {card.caption || 'No caption'} · Order {card.order}
                                      </span>
                                    </span>
                                  </button>
                                  <button
                                    className="sm__icon-btn sm__icon-btn--danger"
                                    type="button"
                                    title="Delete"
                                    aria-label={`Delete ${card.name}`}
                                    onClick={() => handleDelete(card)}
                                  >
                                    ×
                                  </button>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="expertise-admin__empty">No cards in this row yet.</p>
                          )}
                        </section>
                      );
                    })}
                  </div>
                ) : (
                  <div className="sm__empty">
                    <p>No cards yet. Add an AI tool or technology to begin.</p>
                  </div>
                )}
              </div>
              <div className="sm__col-foot expertise-admin__add-actions">
                <button
                  className="sm__btn sm__btn--ghost"
                  type="button"
                  onClick={() => startCreate('ai')}
                >
                  Add AI tool
                </button>
                <button
                  className="sm__btn sm__btn--primary"
                  type="button"
                  onClick={() => startCreate('stack')}
                >
                  Add technology
                </button>
              </div>
            </section>

            <form className="sm__col" onSubmit={handleSave}>
              <div className="sm__col-head sm__col-head--split">
                <h2>{editingId ? 'Edit card' : 'New card'}</h2>
                <span>{form.track === 'ai' ? 'AI tools row' : 'Engineering stack row'}</span>
              </div>
              <div className="sm__col-body sm__col-body--scroll">
                <div className="fp__fields expertise-admin__fields">
                  <Field label="Name">
                    <input
                      required
                      maxLength={80}
                      value={form.name}
                      onChange={(event) => setValue('name', event.target.value)}
                      placeholder={form.track === 'ai' ? 'Claude, Grok, Gamma…' : 'React, AWS…'}
                    />
                  </Field>
                  <Field label="Icon letters" hint="A short mark such as GPT, JS, or AI.">
                    <input
                      maxLength={6}
                      value={form.glyph}
                      onChange={(event) => setValue('glyph', event.target.value)}
                      placeholder="AI"
                    />
                  </Field>
                  <Field label="Caption">
                    <input
                      maxLength={80}
                      value={form.caption}
                      onChange={(event) => setValue('caption', event.target.value)}
                      placeholder={form.track === 'ai' ? 'AI model' : 'Frontend'}
                    />
                  </Field>
                  <Field label="Carousel row">
                    <select
                      value={form.track}
                      onChange={(event) => setValue('track', event.target.value)}
                    >
                      {TRACKS.map((track) => (
                        <option key={track.value} value={track.value}>
                          {track.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Order" hint="Lower numbers appear earlier in the row.">
                    <input
                      required
                      type="number"
                      min="0"
                      step="1"
                      value={form.order}
                      onChange={(event) => setValue('order', event.target.value)}
                    />
                  </Field>
                </div>
              </div>
              <div className="sm__col-foot">
                <button
                  className={`sm__toggle${form.isActive ? ' is-on' : ''}`}
                  type="button"
                  onClick={() => setValue('isActive', !form.isActive)}
                  aria-pressed={form.isActive}
                >
                  <span className="sm__toggle-track" aria-hidden="true">
                    <span className="sm__toggle-knob" />
                  </span>
                  Show on site
                </button>
                <div className="sm__actions">
                  {editingId ? (
                    <button
                      className="sm__btn sm__btn--ghost"
                      type="button"
                      onClick={() => startCreate(form.track)}
                    >
                      Clear
                    </button>
                  ) : null}
                  <button className="sm__btn sm__btn--primary" type="submit" disabled={saving}>
                    {saving ? 'Saving…' : editingId ? 'Update' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default TechnicalExpertiseAdmin;
