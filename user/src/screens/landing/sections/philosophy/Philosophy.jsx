import { useEffect, useRef, useState } from 'react';
import './philosophy.css';

const QUESTIONS = [
  {
    q: 'The kind of engineer I am',
    a: 'I build end-to-end—full stack, mobile, and AI systems that I take all the way to production.',
  },
  {
    q: 'Problems I love solving',
    a: 'I dig into messy product problems: scaling platforms, connecting APIs to UX, and turning vague goals into reliable software.',
  },
  {
    q: 'How I approach engineering',
    a: 'I start with clarity, then systems—Problem Solving → Architecture → Automation → Performance → Delivery.',
  },
  {
    q: 'What sets me apart',
    a: 'I own the client conversation, mentor engineers, and ship work that creates measurable business impact.',
  },
];

const STAGES = [
  {
    id: 'solve',
    num: '01',
    name: 'Problem Solving',
    blurb: 'I understand deeply. I solve with clarity.',
    icon: 'search',
  },
  {
    id: 'arch',
    num: '02',
    name: 'Architecture',
    blurb: 'I design simple. I build to scale.',
    icon: 'cubes',
  },
  {
    id: 'auto',
    num: '03',
    name: 'Automation',
    blurb: 'I automate smart. I cut the manual.',
    icon: 'gear',
  },
  {
    id: 'perf',
    num: '04',
    name: 'Performance',
    blurb: 'I optimize relentlessly. I make it efficient.',
    icon: 'gauge',
  },
  {
    id: 'ship',
    num: '05',
    name: 'Delivery',
    blurb: 'I ship quality. I create real impact.',
    icon: 'plane',
  },
];

const STEP_COUNT = STAGES.length;
const WAVE_LENGTH = 1600;

function StageIcon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.7',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  switch (name) {
    case 'search':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16.2 16.2 20 20" />
        </svg>
      );
    case 'cubes':
      return (
        <svg {...common}>
          <path d="M12 3.5 19 7.5v9L12 20.5 5 16.5v-9L12 3.5Z" />
          <path d="M12 12.5 19 8.5M12 12.5 5 8.5M12 12.5V20.5" />
        </svg>
      );
    case 'gear':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.5v2.2M12 18.3v2.2M4.8 6.8l1.6 1.6M17.6 15.6l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.8 17.2l1.6-1.6M17.6 8.4l1.6-1.6" />
        </svg>
      );
    case 'gauge':
      return (
        <svg {...common}>
          <path d="M5.2 16.2a7.8 7.8 0 1 1 13.6 0" />
          <path d="M12 13.2 15.4 8.8" />
          <circle cx="12" cy="13.2" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'plane':
      return (
        <svg {...common}>
          <path d="M21 4 10.5 14.5M21 4l-6.8 17-3.7-6.5L4 10.8 21 4Z" />
        </svg>
      );
    default:
      return null;
  }
}

function Philosophy() {
  const trackRef = useRef(null);
  const stepRef = useRef(0);
  const [step, setStep] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReducedMotion(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setStep(STEP_COUNT);
      stepRef.current = STEP_COUNT;
      return undefined;
    }

    const track = trackRef.current;
    if (!track) return undefined;

    let frame = 0;

    const applyStep = (next) => {
      const clamped = Math.max(0, Math.min(STEP_COUNT, next));
      if (clamped === stepRef.current) return;
      stepRef.current = clamped;
      setStep(clamped);
    };

    const updateFromScroll = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const total = track.offsetHeight - window.innerHeight;
      if (total <= 0) {
        applyStep(0);
        return;
      }

      const raw = -rect.top / total;
      const progress = Math.max(0, Math.min(1, raw));

      // Hold empty at the start, then one reveal per segment
      if (progress < 0.06) {
        applyStep(0);
        return;
      }

      const usable = (progress - 0.06) / 0.94;
      let next = Math.min(STEP_COUNT, Math.floor(usable * STEP_COUNT) + 1);
      if (usable >= 0.98) next = STEP_COUNT;
      applyStep(next);
    };

    const onScrollOrResize = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    document.addEventListener('scroll', onScrollOrResize, { passive: true, capture: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      document.removeEventListener('scroll', onScrollOrResize, { capture: true });
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  const introShown = step >= 1;
  const activeStage = Math.max(0, step - 1);
  const waveProgress = step / STEP_COUNT;
  const waveOffset = WAVE_LENGTH * (1 - waveProgress);

  return (
    <section
      className={`philosophy${step > 0 ? ' is-active' : ''}`}
      id="philosophy"
      aria-labelledby="philosophy-title"
      style={{ '--ph-step': step }}
    >
      <div className="philosophy__track" ref={trackRef}>
        <div className="philosophy__sticky">
          <div className="philosophy__mesh" aria-hidden="true" />
          <p className="philosophy__watermark" aria-hidden="true">
            BUILD
          </p>

          <div className="philosophy__inner">
            <div className={`philosophy__intro${introShown ? ' is-shown' : ''}`}>
              <div className="philosophy__intro-meta">
                <span className="philosophy__index">02</span>
                <span className="philosophy__label">Engineering Philosophy</span>
              </div>
              <h2 className="philosophy__title" id="philosophy-title">
                I engineer solutions that create <em>real impact.</em>
              </h2>
              <p className="philosophy__lede">
                How I think, what I chase, and how I get from the first question to the final ship.
              </p>
            </div>

            <ol className="philosophy__questions">
              {QUESTIONS.map((item, index) => {
                const shown = step >= index + 1;
                return (
                  <li
                    key={item.q}
                    className={`philosophy__question${shown ? ' is-shown' : ''}`}
                    style={{ '--q-i': index }}
                    aria-hidden={!shown}
                  >
                    <span className="philosophy__q-num" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="philosophy__q-copy">
                      <h3>{item.q}</h3>
                      <p>{item.a}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className={`philosophy__trace${step >= 1 ? ' is-shown' : ''}`}>
              <div className="philosophy__stages-wrap">
                <svg
                  className="philosophy__wave"
                  viewBox="0 0 1000 160"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className="philosophy__wave-glow"
                    d="M30 80 C130 20, 170 140, 270 80 S430 20, 510 80 S670 140, 750 80 S890 20, 970 80"
                    style={{
                      strokeDasharray: WAVE_LENGTH,
                      strokeDashoffset: waveOffset,
                    }}
                  />
                  <path
                    className="philosophy__wave-path"
                    d="M30 80 C130 20, 170 140, 270 80 S430 20, 510 80 S670 140, 750 80 S890 20, 970 80"
                    style={{
                      strokeDasharray: WAVE_LENGTH,
                      strokeDashoffset: waveOffset,
                    }}
                  />
                </svg>

                <ol className="philosophy__stages">
                  {STAGES.map((stage, index) => {
                    const shown = step >= index + 1;
                    const isActive = shown && index === activeStage;
                    return (
                      <li
                        key={stage.id}
                        className={`philosophy__stage${shown ? ' is-shown' : ''}${
                          isActive ? ' is-active' : ''
                        }`}
                        style={{ '--s-i': index }}
                        aria-hidden={!shown}
                      >
                        <div className="philosophy__orb" aria-hidden="true">
                          <StageIcon name={stage.icon} />
                          <span className="philosophy__badge">{stage.num}</span>
                        </div>
                        <div className="philosophy__stage-copy">
                          <h3>{stage.name}</h3>
                          <p>{stage.blurb}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="philosophy__tail" aria-hidden="true" />
    </section>
  );
}

export default Philosophy;
