import { useEffect, useState } from 'react';
import {
  DEFAULT_CASE_CARDS,
  DEFAULT_CASE_SETTINGS,
  fetchPublicCaseStudies,
} from './caseStudiesData';
import './caseStudies.css';

function CaseStudies() {
  const [cards, setCards] = useState(DEFAULT_CASE_CARDS);
  const [settings, setSettings] = useState(DEFAULT_CASE_SETTINGS);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublicCaseStudies()
      .then((data) => {
        if (!active) return;
        setSettings(data.settings || DEFAULT_CASE_SETTINGS);
        setCards(data.cards?.length ? data.cards : DEFAULT_CASE_CARDS);
      })
      .catch(() => {
        if (!active) return;
        setCards(DEFAULT_CASE_CARDS);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = (cards || []).filter(
    (card) => card.body || (card.results || []).length
  );
  if (!visible.length) return null;

  const loop = reduceMotion ? visible : [...visible, ...visible];
  const duration = Math.max(48, visible.length * 4.8);

  return (
    <section className="casestudies" id="case-studies" aria-labelledby="casestudies-title">
      <div className="casestudies__inner">
        <header className="casestudies__head">
          <div className="casestudies__meta">
            <span className="casestudies__label">
              {settings.sectionLabel || DEFAULT_CASE_SETTINGS.sectionLabel}
            </span>
          </div>
          <h2 className="casestudies__title" id="casestudies-title">
            {settings.titleStrike ? (
              <span className="casestudies__title-strike">{settings.titleStrike}</span>
            ) : null}{' '}
            {settings.titleRest || DEFAULT_CASE_SETTINGS.titleRest}
          </h2>
          <p className="casestudies__lede">
            {settings.lede || DEFAULT_CASE_SETTINGS.lede}
          </p>
        </header>
      </div>

      <div
        className={`casestudies__viewport${paused || reduceMotion ? ' is-paused' : ''}`}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div className="casestudies__track" style={{ '--cs-duration': `${duration}s` }}>
          {loop.map((card, index) => {
            const duplicate = index >= visible.length;
            const results = card.results || [];
            return (
              <article
                className={`casestudies__card${results.length ? ' is-results' : ''}`}
                key={`${card.id || card.beat}-${index}`}
                aria-hidden={duplicate || undefined}
              >
                <span className="casestudies__index" aria-hidden="true">
                  {card.num}
                </span>
                <p className="casestudies__kind">{card.label}</p>
                <h3 className="casestudies__prompt">{card.prompt}</h3>
                <span className="casestudies__rule" aria-hidden="true" />
                {results.length ? (
                  <ul className="casestudies__results">
                    {results.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="casestudies__body">{card.body}</p>
                )}
              </article>
            );
          })}
        </div>
      </div>

      <p className="casestudies__hint">Hover to pause</p>
    </section>
  );
}

export default CaseStudies;
