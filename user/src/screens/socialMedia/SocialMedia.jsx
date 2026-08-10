import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminShell from '../adminLogin/AdminShell';
import {
  clearAdminToken,
  fetchAdminMe,
  fetchSocialMediaAdmin,
  createSocialMedia,
  updateSocialMedia,
  deleteSocialMedia,
} from '../adminLogin/adminAuth';
import { SocialIcon } from '../landing/SocialDock';
import './socialMedia.css';

const DEFAULT_ICONS = ['github', 'instagram', 'youtube', 'whatsapp', 'facebook', 'browser'];

const EMPTY_FORM = {
  name: '',
  url: '',
  icon: 'instagram',
  isActive: true,
};

function SocialMedia() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [items, setItems] = useState([]);
  const [icons, setIcons] = useState(DEFAULT_ICONS);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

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
    fetchSocialMediaAdmin()
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setIcons(data.icons?.length ? data.icons : DEFAULT_ICONS);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load social media');
      });
    return () => {
      active = false;
    };
  }, []);

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      url: item.url,
      icon: item.icon || 'browser',
      isActive: item.isActive !== false,
    });
    setError('');
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.url.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        const updated = await updateSocialMedia(editingId, form);
        setItems((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
      } else {
        const created = await createSocialMedia(form);
        setItems((prev) => [...prev, created]);
      }
      resetForm();
    } catch (err) {
      setError(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteSocialMedia(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err.message || 'Failed to delete');
    }
  }

  const visibleCount = items.filter((item) => item.isActive).length;
  const previewItems = [
    ...(form.isActive && (form.name.trim() || form.url.trim() || editingId)
      ? [
          {
            id: editingId || 'draft',
            name: form.name.trim() || 'New link',
            icon: form.icon,
            isDraft: true,
          },
        ]
      : []),
    ...items
      .filter((item) => item.isActive && item.id !== editingId)
      .map((item) => ({ ...item, isDraft: false })),
  ];

  return (
    <AdminShell title="Social media" email={email} contentClassName="dash__content--flush">
      <div className="sm">
        {error ? <p className="sm__error">{error}</p> : null}

        <div className="sm__layout">
          <form className="sm__col sm__form" onSubmit={handleSubmit}>
            <div className="sm__col-head">
              <h2>{editingId ? 'Edit link' : 'Add social link'}</h2>
            </div>

            <div className="sm__col-body">
              <label className="sm__field">
                <span>Media name</span>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Instagram"
                  required
                />
              </label>

              <label className="sm__field">
                <span>Link</span>
                <input
                  value={form.url}
                  onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                  placeholder="https://"
                  required
                />
              </label>

              <div className="sm__icons-block">
                <div className="sm__icons-head">
                  <span>Icon</span>
                  <em>{form.icon}</em>
                </div>
                <div className="sm__icon-grid" role="listbox" aria-label="Choose icon">
                  {icons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      role="option"
                      aria-selected={form.icon === icon}
                      className={`sm__icon-chip${form.icon === icon ? ' is-active' : ''}`}
                      onClick={() => setForm((f) => ({ ...f, icon }))}
                    >
                      <SocialIcon type={icon} />
                      <span>{icon}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="sm__col-foot">
              <button
                type="button"
                className={`sm__toggle${form.isActive ? ' is-on' : ''}`}
                onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
                aria-pressed={form.isActive}
              >
                <span className="sm__toggle-track" aria-hidden="true">
                  <span className="sm__toggle-knob" />
                </span>
                Show on website
              </button>

              <div className="sm__actions">
                {editingId ? (
                  <button className="sm__btn sm__btn--ghost" type="button" onClick={resetForm}>
                    Cancel
                  </button>
                ) : null}
                <button className="sm__btn sm__btn--primary" type="submit" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Update' : 'Save'}
                </button>
              </div>
            </div>
          </form>

          <section className="sm__col sm__list-col">
            <div className="sm__col-head sm__col-head--split">
              <h2>Saved links</h2>
              <span>
                {items.length} · {visibleCount} live
              </span>
            </div>

            <div className="sm__col-body sm__col-body--scroll">
              {items.length === 0 ? (
                <div className="sm__empty">
                  <p>No saved links</p>
                </div>
              ) : (
                <ul className="sm__list">
                  {items.map((item) => (
                    <li key={item.id} className={!item.isActive ? 'is-hidden' : ''}>
                      <span className="sm__list-icon" aria-hidden="true">
                        <SocialIcon type={item.icon} />
                      </span>
                      <div className="sm__list-meta">
                        <div className="sm__list-title">
                          <strong>{item.name}</strong>
                          <span className={`sm__badge${item.isActive ? ' is-live' : ''}`}>
                            {item.isActive ? 'Live' : 'Hidden'}
                          </span>
                        </div>
                        <a href={item.url} target="_blank" rel="noreferrer">
                          {item.url}
                        </a>
                      </div>
                      <div className="sm__list-actions">
                        <button
                          type="button"
                          className="sm__icon-btn"
                          title="Edit"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => startEdit(item)}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="sm__icon-btn sm__icon-btn--danger"
                          title="Delete"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => handleDelete(item.id)}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6M14 11v6" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="sm__col sm__preview-col" aria-label="Hero preview">
            <div className="sm__col-head sm__col-head--split">
              <h2>Preview</h2>
              <span>Bottom left · fixed</span>
            </div>
            <div className="sm__preview-stage">
              <div className="sm__preview-frame" aria-hidden="true">
                <div className="sm__preview-chrome">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="sm__preview-page">
                  <div className="sm__preview-hero">
                    <div className="sm__preview-copy">
                      <em>AARTHI</em>
                      <strong>Portfolio</strong>
                    </div>
                    <div className="sm__preview-dock">
                      {previewItems.length === 0 ? (
                        <span className="sm__preview-hint">Icons appear here</span>
                      ) : (
                        previewItems.map((item) => (
                          <span
                            key={item.id}
                            className={`sm__preview-btn${item.isDraft ? ' is-draft' : ''}`}
                            title={item.name}
                          >
                            <SocialIcon type={item.icon} />
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}

export default SocialMedia;
