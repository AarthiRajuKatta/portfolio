import { useEffect, useRef, useState } from 'react';
import { SocialIcon } from '../../SocialDock';
import './connect.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';
const DEFAULT_CONTENT = {
  isEnabled: true,
  eyebrow: 'Beyond the Code',
  headline: 'Have an idea?',
  headlineAccent: "Let's build something meaningful.",
  subtitle:
    'Open to exciting opportunities, engineering challenges, collaborations, and conversations.',
  emailLabel: 'Your email',
  sendButtonLabel: 'Send',
};
const FOOTER_NAV = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#projects' },
  { label: 'Case studies', href: '#case-studies' },
  { label: 'Expertise', href: '#technical-expertise' },
  { label: 'Journey', href: '#journey' },
];

function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function ContactIcon({ type }) {
  if (type === 'email') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
        <path d="m4.5 7 7.5 6 7.5-6" />
      </svg>
    );
  }
  return <SocialIcon type={type} />;
}

async function fetchJson(url, message) {
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || message);
  return data;
}

async function sendContactEmail(email) {
  const response = await fetch(`${API_BASE}/api/connect-section/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Unable to send your email.');
}

function ConnectSection() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [contactEmail, setContactEmail] = useState('');
  const [socialLinks, setSocialLinks] = useState([]);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [visitorEmail, setVisitorEmail] = useState('');
  const [contactFeedback, setContactFeedback] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    fetchJson(`${API_BASE}/api/connect-section`, 'Failed to load connect section content.')
      .then((data) => {
        if (!data.section) throw new Error('The connect section response is invalid.');
        if (active) setContent({ ...DEFAULT_CONTENT, ...data.section });
      })
      .catch((error) => {
        if (active) console.error('Failed to load connect section content.', error);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchJson(`${API_BASE}/api/about`, 'Failed to load contact details.')
      .then((data) => {
        if (!active) return;
        const about = data.about || {};
        const email = String(about.contactEmail || '').trim();
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        setContactEmail(isEmail ? email : '');
      })
      .catch((error) => {
        if (active) console.error('Failed to load connect section profile details.', error);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchJson(`${API_BASE}/api/social-media`, 'Failed to load social profiles.')
      .then((data) => {
        if (!active) return;
        const items = Array.isArray(data.items) ? data.items : [];
        setSocialLinks(
          items
            .filter((item) => item.isActive !== false)
            .map((item) => ({ ...item, url: safeHttpUrl(item.url) }))
            .filter((item) => item.url),
        );
      })
      .catch((error) => {
        if (active) console.error('Failed to load connect section social links.', error);
      });
    return () => {
      active = false;
    };
  }, []);

  const footerLinks = [
    ...(contactEmail
      ? [{ id: 'email', name: 'Email', url: `mailto:${contactEmail}`, icon: 'email' }]
      : []),
    ...socialLinks,
  ];

  async function handleContactSubmit(event) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setContactFeedback(null);
    try {
      await sendContactEmail(visitorEmail.trim());
      setVisitorEmail('');
      setContactFeedback({
        type: 'success',
        message: 'Thank you. Your email has been sent.',
      });
    } catch (error) {
      setContactFeedback({
        type: 'error',
        message: error.message || 'Email could not be sent. Please try again.',
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {content.isEnabled ? (
        <section
          className={`connect${isVisible ? ' is-visible' : ''}`}
          id="connect"
          aria-labelledby="connect-title"
          ref={sectionRef}
        >
          <span className="connect__float connect__float--one" aria-hidden="true" />
          <span className="connect__float connect__float--two" aria-hidden="true" />
          <span className="connect__float connect__float--three" aria-hidden="true" />

          <div className="connect__inner">
            <div className="connect__copy">
              <div className="connect__eyebrow">
                <span className="connect__eyebrow-index" aria-hidden="true">06</span>
                {content.eyebrow}
              </div>
              <h2 id="connect-title">
                {content.headline}
                <span>{content.headlineAccent}</span>
              </h2>
              <p className="connect__subtitle">{content.subtitle}</p>
            </div>

            <div className="connect__actions">
              <div className="connect__signal" aria-hidden="true">
                <span />
              </div>
              <form className="connect__form" onSubmit={handleContactSubmit}>
                <div className="connect__email-row">
                  <input
                    id="connect-email"
                    className="connect__email-input"
                    type="email"
                    name="email"
                    placeholder={content.emailLabel}
                    aria-label={content.emailLabel}
                    autoComplete="email"
                    maxLength={254}
                    required
                    disabled={sending}
                    value={visitorEmail}
                    onChange={(event) => setVisitorEmail(event.target.value)}
                    aria-describedby="connect-feedback"
                  />
                  <button className="connect__send" type="submit" disabled={sending}>
                    {sending ? 'Sending…' : content.sendButtonLabel}
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M3 10h13M10 4l6 6-6 6" />
                    </svg>
                  </button>
                </div>
                <p
                  className={`connect__feedback${contactFeedback ? ` is-${contactFeedback.type}` : ''}`}
                  id="connect-feedback"
                  aria-live="polite"
                >
                  {contactFeedback?.message || ''}
                </p>
              </form>
            </div>
          </div>
        </section>
      ) : null}

      <footer className="portfolio-footer">
        <div className="portfolio-footer__inner">
          <a className="portfolio-footer__brand" href="#top">
            <span>Aarthi Raju</span>
            <small>Software Engineer</small>
          </a>
          <nav className="portfolio-footer__nav" aria-label="Footer navigation">
            {FOOTER_NAV.map((item) => (
              <a href={item.href} key={item.href}>{item.label}</a>
            ))}
          </nav>
          <nav className="portfolio-footer__social" aria-label="Footer social links">
            {footerLinks.map((item) => (
              <a
                href={item.url}
                key={item.id}
                target={item.icon === 'email' ? undefined : '_blank'}
                rel={item.icon === 'email' ? undefined : 'noopener noreferrer'}
                aria-label={item.name}
                title={item.name}
              >
                <ContactIcon type={item.icon} />
              </a>
            ))}
          </nav>
          <p className="portfolio-footer__copyright">
            &copy; {new Date().getFullYear()} Aarthi Raju
          </p>
        </div>
      </footer>
    </>
  );
}

export default ConnectSection;
