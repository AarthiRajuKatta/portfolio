import { useEffect, useRef, useState } from 'react';
import { fetchPublicExpertise } from './expertiseApi';
import { DEFAULT_EXPERTISE_CARDS } from './expertiseData';
import './expertise.css';

const ROWS = [
  { track: 'ai', label: 'AI tools' },
  { track: 'stack', label: 'Engineering stack' },
];
const ACCENT_PALETTE = [
  '#5586b9',
  '#b38b34',
  '#648b78',
  '#8874a2',
  '#bd704c',
  '#648253',
  '#4e91a6',
  '#777b9d',
];

function TechnicalExpertise() {
  const sectionRef = useRef(null);
  const [cards, setCards] = useState(DEFAULT_EXPERTISE_CARDS);
  const [isVisible, setIsVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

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
      { threshold: 0.12 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublicExpertise()
      .then((items) => {
        if (active) setCards(items);
      })
      .catch((error) => {
        if (active) console.error('Failed to load technical expertise cards.', error);
      });
    return () => {
      active = false;
    };
  }, []);

  const rows = ROWS.map((row) => ({
    ...row,
    cards: cards
      .filter((card) => card.track === row.track && card.isActive !== false)
      .sort((a, b) => a.order - b.order),
  })).filter((row) => row.cards.length > 0);

  return (
    <section
      className={`expertise${isVisible ? ' is-visible' : ''}`}
      id="technical-expertise"
      aria-labelledby="expertise-title"
      ref={sectionRef}
    >
      <div className="expertise__inner">
        <header className="expertise__header">
          <div className="expertise__eyebrow">
            <span>04</span>
            <span>Technical Expertise</span>
          </div>
          <h2 id="expertise-title">The tools behind the work.</h2>
          <p>AI tools up top, with the rest of my engineering stack right below.</p>
        </header>

        <div className="expertise__carousels">
          {rows.map((row, rowIndex) => {
            const cards = reduceMotion ? row.cards : [...row.cards, ...row.cards];
            const duration = Math.max(42, row.cards.length * 4.2) + rowIndex * 9;

            return (
              <div
                className={`expertise__carousel${paused ? ' is-paused' : ''}`}
                key={row.track}
                role="region"
                aria-label={`${row.label} carousel`}
                tabIndex={0}
                onPointerEnter={() => setPaused(true)}
                onPointerLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                style={{ '--expertise-duration': `${duration}s` }}
              >
                <ul className={`expertise__track${rowIndex === 1 ? ' is-reversed' : ''}`}>
                  {cards.map((card, index) => {
                    const isDuplicate = index >= row.cards.length;
                    const accentIndex =
                      (Number.isFinite(Number(card.order)) ? Number(card.order) : index) %
                      ACCENT_PALETTE.length;
                    return (
                      <li
                        className="expertise__card"
                        key={`${card.id || `${card.track}-${card.name}`}-${index}`}
                        aria-hidden={isDuplicate || undefined}
                        style={{
                          '--tech-accent':
                            card.accent || ACCENT_PALETTE[(accentIndex + rowIndex * 3) % ACCENT_PALETTE.length],
                        }}
                      >
                        <span className="expertise__glyph" aria-hidden="true">
                          {card.glyph || card.name.slice(0, 3)}
                        </span>
                        <span className="expertise__card-copy">
                          <span className="expertise__card-name">{card.name}</span>
                          <span className="expertise__card-domain">{card.caption}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="expertise__hint">Hover to pause</p>
      </div>
    </section>
  );
}

export default TechnicalExpertise;
