import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminShell from '../adminLogin/AdminShell';
import {
  clearAdminToken,
  fetchAdminMe,
  fetchConnectSectionAdmin,
  updateConnectSectionAdmin,
} from '../adminLogin/adminAuth';
import '../socialMedia/socialMedia.css';
import './connectAdmin.css';

const DEFAULT_FORM = {
  isEnabled: true,
  eyebrow: 'Beyond the Code',
  headline: 'Have an idea?',
  headlineAccent: "Let's build something meaningful.",
  subtitle:
    'Open to exciting opportunities, engineering challenges, collaborations, and conversations.',
  emailLabel: 'Your email',
  sendButtonLabel: 'Send',
};

function Field({ label, hint, children }) {
  return (
    <label className="sm__field">
      <span>{label}</span>
      {hint ? <small className="connect-admin__hint">{hint}</small> : null}
      {children}
    </label>
  );
}

function ConnectAdmin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [form, setForm] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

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
    fetchConnectSectionAdmin()
      .then((section) => {
        if (active) setForm({ ...DEFAULT_FORM, ...section });
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Failed to load the connect section.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function setValue(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    setToast('');
    try {
      const saved = await updateConnectSectionAdmin({
        ...form,
        eyebrow: form.eyebrow.trim(),
        headline: form.headline.trim(),
        headlineAccent: form.headlineAccent.trim(),
        subtitle: form.subtitle.trim(),
        emailLabel: form.emailLabel.trim(),
        sendButtonLabel: form.sendButtonLabel.trim(),
      });
      setForm({ ...DEFAULT_FORM, ...saved });
      setToast('Connect section saved.');
    } catch (saveError) {
      setError(saveError.message || 'Failed to save the connect section.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title="Connect section" email={email} contentClassName="dash__content--flush">
      <div className="sm connect-admin">
        {error ? <p className="sm__error" role="alert">{error}</p> : null}
        {toast ? <div className="connect-admin__toast" role="status">{toast}</div> : null}

        {loading ? (
          <p className="sm__empty">Loading connect section…</p>
        ) : (
          <div className="connect-admin__layout">
            <form className="sm__col" onSubmit={handleSave}>
              <div className="sm__col-head sm__col-head--split">
                <h2>Section content</h2>
                <span>Displayed on the portfolio</span>
              </div>
              <div className="sm__col-body connect-admin__fields">
                <Field label="Section label">
                  <input
                    required
                    maxLength={50}
                    value={form.eyebrow}
                    onChange={(event) => setValue('eyebrow', event.target.value)}
                  />
                </Field>
                <Field label="Headline">
                  <input
                    required
                    maxLength={100}
                    value={form.headline}
                    onChange={(event) => setValue('headline', event.target.value)}
                  />
                </Field>
                <Field label="Headline accent">
                  <input
                    required
                    maxLength={120}
                    value={form.headlineAccent}
                    onChange={(event) => setValue('headlineAccent', event.target.value)}
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    required
                    rows={4}
                    maxLength={300}
                    value={form.subtitle}
                    onChange={(event) => setValue('subtitle', event.target.value)}
                  />
                </Field>
                <div className="connect-admin__form-fields">
                  <Field label="Email placeholder">
                    <input
                      required
                      maxLength={40}
                      value={form.emailLabel}
                      onChange={(event) => setValue('emailLabel', event.target.value)}
                    />
                  </Field>
                  <Field label="Send button label">
                    <input
                      required
                      maxLength={30}
                      value={form.sendButtonLabel}
                      onChange={(event) => setValue('sendButtonLabel', event.target.value)}
                    />
                  </Field>
                </div>
              </div>
              <div className="sm__col-foot connect-admin__footer">
                <button
                  className={`sm__toggle${form.isEnabled ? ' is-on' : ''}`}
                  type="button"
                  onClick={() => setValue('isEnabled', !form.isEnabled)}
                  aria-pressed={form.isEnabled}
                >
                  <span className="sm__toggle-track" aria-hidden="true">
                    <span className="sm__toggle-knob" />
                  </span>
                  Show section on site
                </button>
                <button className="sm__btn sm__btn--primary" type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>

            <section className="connect-admin__preview" aria-label="Section preview">
              <p className="connect-admin__preview-label">Live preview</p>
              <p className="connect-admin__preview-eyebrow">{form.eyebrow}</p>
              <h2>
                {form.headline}
                <span>{form.headlineAccent}</span>
              </h2>
              <p className="connect-admin__preview-copy">{form.subtitle}</p>
              <div className="connect-admin__preview-form">
                <div>
                  <input
                    type="email"
                    aria-label="Email field preview"
                    placeholder={form.emailLabel}
                    disabled
                  />
                  <button type="button">{form.sendButtonLabel}</button>
                </div>
              </div>
              <p className="connect-admin__preview-status">
                {form.isEnabled ? 'Visible on the portfolio' : 'Hidden on the portfolio'}
              </p>
              <p className="connect-admin__links-note">
                Manage contact details in{' '}
                <Link to="/admin/about">About Control</Link> and social profiles in{' '}
                <Link to="/admin/social-media">Social Media</Link>.
              </p>
            </section>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default ConnectAdmin;