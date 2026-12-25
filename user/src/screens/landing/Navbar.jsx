import { useEffect, useState } from 'react';
import './navbar.css';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Philosophy', href: '#philosophy' },
  { label: 'Projects', href: '#projects' },
  { label: 'Case Studies', href: '#case-studies' },
  { label: 'Technical Expertise', href: '#technical-expertise' },
  { label: 'Engineering Journey', href: '#journey' },
  { label: "Let's Connect", href: '#connect' },
];
const SECTION_SELECTOR =
  '#about, #philosophy, #projects, #case-studies, #technical-expertise, #journey, #connect, .portfolio-footer';
const DARK_SECTIONS = new Set(['about', 'projects', 'journey']);

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDarkSection, setIsDarkSection] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  useEffect(() => {
    let frame = 0;
    function updateTheme() {
      frame = 0;
      setIsScrolled((current) => {
        const next = window.scrollY > 8;
        return current === next ? current : next;
      });
      const header = document.querySelector('.site-nav');
      if (!header) return;
      const pointY = Math.min(
        Math.ceil(header.getBoundingClientRect().height) + 16,
        window.innerHeight - 1,
      );
      const activeSection = document
        .elementsFromPoint(window.innerWidth / 2, pointY)
        .map((element) => element.closest(SECTION_SELECTOR))
        .find(Boolean);
      const nextIsDark = Boolean(
        activeSection &&
          (DARK_SECTIONS.has(activeSection.id) ||
            activeSection.classList.contains('portfolio-footer')),
      );
      setIsDarkSection((current) => (current === nextIsDark ? current : nextIsDark));
    }

    function scheduleThemeUpdate() {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateTheme);
    }

    scheduleThemeUpdate();
    window.addEventListener('scroll', scheduleThemeUpdate, { passive: true });
    window.addEventListener('resize', scheduleThemeUpdate);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleThemeUpdate);
      window.removeEventListener('resize', scheduleThemeUpdate);
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header
      className={`site-nav${menuOpen ? ' is-open' : ''}${isDarkSection && !menuOpen ? ' is-dark' : ''}${isScrolled ? ' is-scrolled' : ''}`}
    >
      <div className="site-nav__inner">
        <a className="site-nav__brand" href="#top" onClick={closeMenu}>
          Aarthi Raju
        </a>
        <button
          className="site-nav__toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="site-nav-links"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <nav
          className="site-nav__links"
          id="site-nav-links"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <a href={link.href} key={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
