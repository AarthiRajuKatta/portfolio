import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { clearAdminToken } from './adminAuth';
import './adminDashboard.css';

function IconHome() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6.5 9.8V20h11V9.8" />
    </svg>
  );
}

function IconShare() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="18" cy="5" r="2.4" />
      <circle cx="6" cy="12" r="2.4" />
      <circle cx="18" cy="19" r="2.4" />
      <path d="M8.2 13.1 15.8 17M15.8 7 8.2 10.9" />
    </svg>
  );
}

function IconLogout() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 4H6v16h4" />
      <path d="M14 12H3" />
      <path d="M17 8l4 4-4 4" />
    </svg>
  );
}

function IconMenu() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.2c1.7-3 4-4.5 6.5-4.5s4.8 1.5 6.5 4.5" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4.5 4.8 8.2 12 11.9l7.2-3.7L12 4.5Z" />
      <path d="M4.8 12.4 12 16.1l7.2-3.7" />
      <path d="M4.8 16.6 12 20.3l7.2-3.7" />
    </svg>
  );
}

function IconCards() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="6.5" width="11.5" height="13" rx="1.8" />
      <path d="M8.5 4.5h10.2A1.8 1.8 0 0 1 20.5 6.3v11" />
    </svg>
  );
}

function IconMap() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 6 5-2 7 2 5-2v14l-5 2-7-2-5 2V6Z" />
      <path d="M8.5 4v14M15.5 6v14" />
      <circle cx="12" cy="10" r="1.5" />
    </svg>
  );
}

function IconExpertise() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" />
      <path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7Z" />
    </svg>
  );
}

function IconConnect() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h4l2.2-5 3.6 10 2.2-5H20" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

const MENU = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: IconHome, end: true },
  { to: '/admin/social-media', label: 'Social media', icon: IconShare },
  { to: '/admin/about', label: 'About control', icon: IconUser },
  { to: '/admin/projects', label: 'Featured projects', icon: IconLayers },
  { to: '/admin/case-studies', label: 'Case studies', icon: IconCards },
  { to: '/admin/technical-expertise', label: 'Technical expertise', icon: IconExpertise },
  { to: '/admin/engineering-journey', label: 'Engineering journey', icon: IconMap },
  { to: '/admin/connect-section', label: 'Connect section', icon: IconConnect },
];

function AdminShell({ title, email, children, topExtra = null, contentClassName = '' }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1025px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1025px)');
    function sync(e) {
      setMenuOpen(e.matches);
    }
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  function handleLogout() {
    clearAdminToken();
    navigate('/admin', { replace: true });
  }

  function closeMenuOnMobile() {
    if (window.matchMedia('(max-width: 1024px)').matches) {
      setMenuOpen(false);
    }
  }

  return (
    <div className={`dash${menuOpen ? ' is-menu-open' : ' is-menu-closed'}`}>
      {menuOpen ? (
        <button
          type="button"
          className="dash__menu-backdrop"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <aside id="admin-side-menu" className="dash__sidebar" aria-label="Navigation" hidden={!menuOpen}>
        <div className="dash__brand">
          <span className="dash__brand-mark">A</span>
          <div>
            <p className="dash__brand-name">Aarthi</p>
            <p className="dash__brand-sub">Admin</p>
          </div>
        </div>

        <nav className="dash__side-menu" aria-label="Admin menu">
          {MENU.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={Boolean(item.end)}
                title={item.label}
                aria-label={item.label}
                onClick={closeMenuOnMobile}
                className={({ isActive }) =>
                  `dash__side-link${isActive ? ' is-active' : ''}`
                }
              >
                <span className="dash__side-ico" aria-hidden="true">
                  <Icon />
                </span>
                <span className="dash__side-text">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="dash__main">
        <header className="dash__top">
          <div className="dash__top-bar">
            <button
              type="button"
              className="dash__menu-toggle"
              onClick={() => setMenuOpen((v) => !v)}
              title={menuOpen ? 'Hide menu' : 'Show menu'}
              aria-label={menuOpen ? 'Hide menu' : 'Show menu'}
              aria-expanded={menuOpen}
              aria-controls="admin-side-menu"
            >
              {menuOpen ? <IconClose /> : <IconMenu />}
            </button>

            <h1 className="dash__title">{title}</h1>

            <div className="dash__top-right">
              <div className="dash__profile" title={email || 'Admin'}>
                <div className="dash__avatar" aria-hidden="true">
                  {(email || 'A').charAt(0).toUpperCase()}
                </div>
                <span className="dash__profile-name">Admin</span>
              </div>
              <button
                className="dash-btn dash-btn--danger dash-btn--logout"
                type="button"
                onClick={handleLogout}
                title="Logout"
                aria-label="Logout"
              >
                <IconLogout />
                <span className="dash-btn__label">Logout</span>
              </button>
            </div>
          </div>

          {topExtra ? <div className="dash__top-tools">{topExtra}</div> : null}
        </header>
        <div className={`dash__content${contentClassName ? ` ${contentClassName}` : ''}`}>{children}</div>
      </div>
    </div>
  );
}

export default AdminShell;
