import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProjectById, PROJECTS } from '../landing/sections/projects/projectsData';
import {
  DEFAULT_FEATURED_SETTINGS,
  fetchPublicProject,
} from '../landing/sections/projects/projectsApi';
import './projectShowcase.css';

function buildGallery(project) {
  const base = [project.image, ...(project.gallery || [])].filter(Boolean);
  const pool = base.length ? base : [project.image];
  const images = [...pool];
  while (images.length < 8) {
    images.push(pool[images.length % pool.length]);
  }
  return images;
}

function TechIcon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.5',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  const key = name.toLowerCase();

  if (key.includes('react')) {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="2.2" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
      </svg>
    );
  }
  if (key.includes('node')) {
    return (
      <svg {...common}>
        <path d="M12 3.2 19.2 7.4v9.2L12 20.8 4.8 16.6V7.4L12 3.2Z" />
        <path d="M12 8.2v7.6" />
      </svg>
    );
  }
  if (key.includes('express')) {
    return (
      <svg {...common}>
        <path d="M4 12h16M7.5 8.5 4 12l3.5 3.5M16.5 8.5 20 12l-3.5 3.5" />
      </svg>
    );
  }
  if (key.includes('sql') || key.includes('postgres')) {
    return (
      <svg {...common}>
        <ellipse cx="12" cy="6.5" rx="7" ry="2.8" />
        <path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11" />
        <path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" />
      </svg>
    );
  }
  if (key.includes('aws') || key === 's3' || key.includes('cloud')) {
    return (
      <svg {...common}>
        <path d="M7.5 16.5h10.2a3.3 3.3 0 0 0 .2-6.6 4.8 4.8 0 0 0-9.2-1.5A3.6 3.6 0 0 0 7.5 16.5Z" />
      </svg>
    );
  }
  if (key.includes('flutter')) {
    return (
      <svg {...common}>
        <path d="M14.5 4.5 5.5 13.5h5.2L19.7 4.5H14.5Z" />
        <path d="M10.7 13.5 14.5 17.3 10.7 21h5.2l3.8-3.7-3.8-3.8H10.7Z" />
      </svg>
    );
  }
  if (key.includes('python')) {
    return (
      <svg {...common}>
        <path d="M9.2 4.5h5.6c2 0 3.2 1.2 3.2 3.2v3.1H12.2c-2.2 0-3.5 1.2-3.5 3.2v1.5H6.5V7.7c0-2 1.2-3.2 2.7-3.2Z" />
        <path d="M14.8 19.5H9.2c-2 0-3.2-1.2-3.2-3.2v-3.1h5.8c2.2 0 3.5-1.2 3.5-3.2V8.5h2.2v7.8c0 2-1.2 3.2-2.7 3.2Z" />
      </svg>
    );
  }
  if (key.includes('next')) {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 8.5v7l7.5-7v7" />
      </svg>
    );
  }
  if (key.includes('redis')) {
    return (
      <svg {...common}>
        <path d="M4.5 9.5 12 6.2l7.5 3.3-7.5 3.3L4.5 9.5Z" />
        <path d="M4.5 12.4 12 15.7l7.5-3.3M4.5 15.2 12 18.5l7.5-3.3" />
      </svg>
    );
  }
  if (key.includes('cdn')) {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3.5 12h17M12 3.5c2.8 2.6 2.8 14.4 0 17M12 3.5c-2.8 2.6-2.8 14.4 0 17" />
      </svg>
    );
  }
  if (key.includes('socket') || key === 'ws') {
    return (
      <svg {...common}>
        <path d="M5 9.5c2.5-3 11.5-3 14 0M7.2 12c1.8-2 7.8-2 9.6 0M9.4 14.5c1-1.1 4.2-1.1 5.2 0" />
        <circle cx="12" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="5" y="5" width="14" height="14" rx="2.5" />
      <path d="M9 12h6M12 9v6" />
    </svg>
  );
}

function SectionHead({ title }) {
  return (
    <div className="ps__section-head">
      <h2>{title}</h2>
    </div>
  );
}

function CtaLink({ href, children }) {
  if (href) {
    return (
      <a className="ps-cta__btn" href={href} target="_blank" rel="noreferrer">
        {children}
        <span aria-hidden="true"> →</span>
      </a>
    );
  }

  return (
    <span className="ps-cta__btn is-disabled" title="Coming soon">
      {children}
      <span aria-hidden="true"> →</span>
    </span>
  );
}

function ProjectShowcase() {
  const { projectId, slug } = useParams();
  const projectSlug = slug || projectId;
  const [project, setProject] = useState(null);
  const [others, setOthers] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_FEATURED_SETTINGS);
  const [status, setStatus] = useState('loading');
  const [focusIndex, setFocusIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [techFocus, setTechFocus] = useState(0);
  const [openDecision, setOpenDecision] = useState(0);
  const [openStep, setOpenStep] = useState(0);
  const [flowFocus, setFlowFocus] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    setProject(null);

    fetchPublicProject(projectSlug)
      .then((data) => {
        if (!active) return;
        setSettings(data.settings || DEFAULT_FEATURED_SETTINGS);
        setProject(data.project || null);
        setOthers(data.others || []);
        setStatus(data.project ? 'ready' : 'missing');
      })
      .catch(() => {
        if (!active) return;
        const fallback = getProjectById(projectSlug);
        if (fallback) {
          setSettings(DEFAULT_FEATURED_SETTINGS);
          setProject(fallback);
          setOthers(PROJECTS.filter((item) => item.id !== fallback.id).slice(0, 3));
          setStatus('ready');
        } else {
          setProject(null);
          setStatus('missing');
        }
      });

    return () => {
      active = false;
    };
  }, [projectSlug]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setFocusIndex(0);
    setCarouselIndex(0);
    setTechFocus(Math.floor((project?.technologies?.length || 1) / 2));
    setOpenDecision(0);
    setOpenStep(0);
    setFlowFocus(0);
  }, [projectSlug, project?.id, project?.technologies?.length]);

  useEffect(() => {
    if (!project?.name) return undefined;
    const previousTitle = document.title;
    document.title = `${project.name} | Aarthi Raju`;
    return () => {
      document.title = previousTitle;
    };
  }, [project?.name]);

  const gallery = useMemo(() => (project ? buildGallery(project) : []), [project]);

  if (status === 'loading') {
    return (
      <main className="ps">
        <div className="ps__missing">
          <h1>Loading project…</h1>
        </div>
      </main>
    );
  }

  if (status === 'missing' || !project) {
    return (
      <main className="ps">
        <div className="ps__missing">
          <h1>Project not found</h1>
          <Link to="/#projects">Back to projects</Link>
        </div>
      </main>
    );
  }

  const factOrder = [
    { key: 'role', label: settings.factRole },
    { key: 'team', label: settings.factTeam },
    { key: 'duration', label: settings.factDuration },
    { key: 'status', label: settings.factStatus },
  ];

  const thumbImages = gallery.slice(0, 3);
  const moreCount = Math.max(gallery.length - 3, 8);
  const focusedSrc = gallery[focusIndex] || gallery[0];
  const technologies = project.technologies || [];

  const goCarousel = (direction) => {
    setCarouselIndex((prev) => {
      const next = prev + direction;
      if (next < 0) return gallery.length - 1;
      if (next >= gallery.length) return 0;
      return next;
    });
  };

  const scrollToGallery = () => {
    document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="ps">
      <section className="ps__hero">
        <div className="ps__hero-copy">
          <p className="ps__category">{project.category}</p>
          <h1 className="ps__title">{project.name}</h1>
          <p className="ps__summary">{project.summary}</p>
        </div>

        <div className="ps__mosaic" aria-label={`${project.name} gallery`}>
          <div className="ps__mosaic-main">
            <img src={focusedSrc} alt={project.name} />
          </div>
          <div className="ps__mosaic-grid">
            {thumbImages.map((src, index) => (
              <button
                key={`${project.id}-tile-${index}`}
                type="button"
                className={`ps__mosaic-tile${focusIndex === index ? ' is-active' : ''}`}
                onClick={() => setFocusIndex(index)}
                aria-label={`Show image ${index + 1}`}
              >
                <img src={src} alt="" />
              </button>
            ))}
            <button
              type="button"
              className="ps__mosaic-tile ps__mosaic-tile--more"
              onClick={scrollToGallery}
              aria-label="Open full gallery"
            >
              <img src={gallery[4] || gallery[0]} alt="" />
              <span className="ps__mosaic-count">+{moreCount}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="ps__tech-curve" aria-label={settings.technologiesUsed}>
        <p className="ps__tech-curve-label">{settings.technologiesUsed}</p>
        <div className="ps__tech-curve-stage">
          {technologies.map((tech, index) => {
            const offset = index - techFocus;
            return (
              <button
                key={`${project.id}-tech-${tech}`}
                type="button"
                className={`ps__tech-card${offset === 0 ? ' is-active' : ''}`}
                style={{ '--t-offset': offset }}
                onClick={() => setTechFocus(index)}
                aria-label={tech}
                title={tech}
              >
                <span className="ps__tech-card-icon">
                  <TechIcon name={tech} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="ps__section" id="the-story">
        <SectionHead title={settings.theStory} />

        <div className="ps-story">
          <div className="ps-story__split">
            <div className="ps-story__copy">
              <p className="ps-story__name">{project.name}</p>
              <p className="ps-story__tagline">{project.tagline}</p>
              <p className="ps-story__overview">{project.overview}</p>
              <p className="ps-story__role">{project.facts?.role}</p>
              {project.constraints ? (
                <p className="ps-story__constraints">{project.constraints}</p>
              ) : null}
            </div>

            <dl className="ps-story__facts">
              {factOrder.map((item) => (
                <div key={item.key}>
                  <dt>{item.label}</dt>
                  <dd>{project.facts?.[item.key]}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ol className="ps-story__path">
            {(project.path || []).map((item, index) => (
              <li key={item.label}>
                {index > 0 ? (
                  <span className="ps-story__arrow" aria-hidden="true">
                    →
                  </span>
                ) : null}
                <div>
                  <h3>{item.label}</h3>
                  <p>{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ps__section ps-hood" id="under-the-hood">
        <SectionHead title={settings.underTheHood} />

        <div className="ps-hood__map">
          <div className="ps-hood__rail" aria-hidden="true" />
          <ol aria-label="Architecture">
            {(project.flow || []).map((node, index) => (
              <li key={`${node.label}-${node.tech}`}>
                <button
                  type="button"
                  className={flowFocus === index ? 'is-active' : ''}
                  onClick={() => {
                    setFlowFocus(index);
                    if (project.decisions?.[index]) setOpenDecision(index);
                  }}
                >
                  <span className="ps-hood__orb">{node.tech}</span>
                  <em>{node.label}</em>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="ps-hood__pills" role="tablist" aria-label="Engineering decisions">
          {(project.decisions || []).map((item, index) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={openDecision === index}
              className={openDecision === index ? 'is-active' : ''}
              onClick={() => setOpenDecision(index)}
            >
              {item.title}
            </button>
          ))}
        </div>

        {project.decisions?.[openDecision] ? (
          <div className="ps-hood__story">
            <div>
              <span>{settings.whyLabel}</span>
              <p>{project.decisions[openDecision].why}</p>
            </div>
            <div>
              <span>{settings.decisionLabel}</span>
              <p>{project.decisions[openDecision].decision}</p>
            </div>
            <div>
              <span>{settings.tradeoffLabel}</span>
              <p>{project.decisions[openDecision].tradeoff}</p>
            </div>
          </div>
        ) : null}
      </section>

      <section className="ps__section" id="the-hard-parts">
        <SectionHead title={settings.theHardParts} />

        <div className="ps-journey">
          <ol className="ps-journey__steps">
            {(project.journey || []).map((step, index) => (
              <li key={step.title}>
                <button
                  type="button"
                  className={openStep === index ? 'is-active' : ''}
                  onClick={() => setOpenStep(index)}
                  aria-expanded={openStep === index}
                >
                  <span>{step.title}</span>
                </button>
              </li>
            ))}
          </ol>
          {project.journey?.[openStep] ? (
            <p className="ps-journey__body">{project.journey[openStep].body}</p>
          ) : null}
        </div>

        <div className="ps-challenges">
          <h3>{settings.challengesTitle}</h3>
          <ul>
            {(project.challenges || []).map((item) => (
              <li key={item.challenge}>
                <p className="ps-challenges__q">{item.challenge}</p>
                <span aria-hidden="true">↓</span>
                <p className="ps-challenges__a">{item.solution}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ps__section ps__section--band" id="built-to-perform">
        <SectionHead title={settings.builtToPerform} />

        <div className="ps-metrics">
          {(project.metrics || []).map((item) => (
            <article key={item.label}>
              {item.before && item.after ? (
                <p className="ps-metrics__swap">
                  <span className="ps-metrics__before">{item.before}</span>
                  <span className="ps-metrics__arrow" aria-hidden="true">
                    →
                  </span>
                  <strong>{item.after}</strong>
                </p>
              ) : (
                <p className="ps-metrics__value">{item.value}</p>
              )}
              <h3>{item.label}</h3>
            </article>
          ))}
        </div>

        <div className="ps-quality">
          {(project.quality || []).map((group) => (
            <article key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <ul className="ps-impact">
          {(project.impact || []).map((stat) => (
            <li key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="ps__section" id="looking-back">
        <SectionHead title={settings.lookingBack} />

        <div className="ps-back">
          <div className="ps-back__block">
            <h3>{settings.learnedTitle}</h3>
            <ul className="ps-back__learned">
              {(project.learned || []).map((item) => (
                <li key={item}>
                  <p>{item}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="ps-back__block">
            <h3>{settings.nextTitle}</h3>
            <div className="ps-back__path">
              <div className="ps-back__rail" aria-hidden="true" />
              <ol>
                {(project.next || []).map((item, index) => (
                  <li key={item} className={index === 0 ? 'is-now' : undefined}>
                    <span className="ps-back__dot" aria-hidden="true" />
                    <strong>{item}</strong>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="ps-cta">
            <p>{settings.ctaPrompt}</p>
            <div className="ps-cta__row">
              <CtaLink href={project.links?.live}>{settings.liveLabel}</CtaLink>
              <CtaLink href={project.links?.github}>{settings.githubLabel}</CtaLink>
            </div>
          </div>
        </div>
      </section>

      <section className="ps__section ps__gallery" id="gallery">
        <div className="ps__coverflow" aria-roledescription="carousel">
          <button
            type="button"
            className="ps__coverflow-nav ps__coverflow-nav--prev"
            onClick={() => goCarousel(-1)}
            aria-label="Previous image"
          >
            ‹
          </button>

          <div className="ps__coverflow-stage">
            {gallery.map((src, index) => {
              const offset = index - carouselIndex;
              const abs = Math.abs(offset);
              if (abs > 3) return null;
              return (
                <button
                  key={`${project.id}-cover-${index}`}
                  type="button"
                  className={`ps__coverflow-card${offset === 0 ? ' is-active' : ''}`}
                  style={{
                    '--offset': offset,
                    '--abs': abs,
                    zIndex: 20 - abs,
                  }}
                  onClick={() => setCarouselIndex(index)}
                  aria-label={`Gallery image ${index + 1}`}
                  aria-current={offset === 0 ? 'true' : undefined}
                >
                  <img src={src} alt="" />
                  <span className="ps__coverflow-caption">
                    {project.name} · {String(index + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="ps__coverflow-nav ps__coverflow-nav--next"
            onClick={() => goCarousel(1)}
            aria-label="Next image"
          >
            ›
          </button>
        </div>

        <div className="ps__coverflow-dots" role="tablist" aria-label="Gallery slides">
          {gallery.map((_, index) => (
            <button
              key={`${project.id}-dot-${index}`}
              type="button"
              className={`ps__coverflow-dot${index === carouselIndex ? ' is-active' : ''}`}
              onClick={() => setCarouselIndex(index)}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {others.length ? (
        <section className="ps__more">
          <h2>{settings.moreProjects}</h2>
          <div className="ps__more-grid">
            {others.map((item) => (
              <Link
                key={item.id}
                to={`/projects/${encodeURIComponent(item.slug || item.id)}`}
                className="ps__more-card"
              >
                <img src={item.image} alt="" />
                <div>
                  <p>{item.category}</p>
                  <h3>{item.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

export default ProjectShowcase;
