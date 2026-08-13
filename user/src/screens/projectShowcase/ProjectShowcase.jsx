import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProjectById, PROJECTS } from '../landing/sections/projects/projectsData';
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

function ProjectShowcase() {
  const { projectId } = useParams();
  const project = getProjectById(projectId);
  const [focusIndex, setFocusIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [techFocus, setTechFocus] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    setFocusIndex(0);
    setCarouselIndex(0);
    setTechFocus(Math.floor((project?.technologies?.length || 1) / 2));
  }, [projectId, project?.technologies?.length]);

  const gallery = useMemo(() => (project ? buildGallery(project) : []), [project]);
  const others = project
    ? PROJECTS.filter((item) => item.id !== project.id).slice(0, 3)
    : [];

  if (!project) {
    return (
      <main className="ps">
        <div className="ps__missing">
          <h1>Project not found</h1>
          <Link to="/#projects">Back to projects</Link>
        </div>
      </main>
    );
  }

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

      <section className="ps__tech-curve" aria-label="Technologies used">
        <p className="ps__tech-curve-label">Technologies used</p>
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

      <section className="ps__section" id="details">
        <div className="ps__section-head">
          <span>01</span>
          <h2>Project Details</h2>
        </div>
        <dl className="ps__details">
          <div>
            <dt>Role</dt>
            <dd>{project.details.role}</dd>
          </div>
          <div>
            <dt>Timeline</dt>
            <dd>{project.details.timeline}</dd>
          </div>
          <div>
            <dt>Team</dt>
            <dd>{project.details.team}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{project.details.status}</dd>
          </div>
        </dl>
      </section>

      <section className="ps__section ps__section--split" id="case-study">
        <div className="ps__section-head">
          <span>02</span>
          <h2>Case Study</h2>
        </div>
        <div className="ps__split">
          <p className="ps__prose">{project.caseStudy}</p>
          <img src={project.gallery[0]} alt="" className="ps__shot" />
        </div>
      </section>

      <section className="ps__section ps__section--split ps__section--reverse" id="deep-dive">
        <div className="ps__section-head">
          <span>03</span>
          <h2>Project Deep Dive</h2>
        </div>
        <div className="ps__split">
          <img src={project.gallery[1]} alt="" className="ps__shot" />
          <p className="ps__prose">{project.deepDive}</p>
        </div>
      </section>

      <section className="ps__section" id="inside-build">
        <div className="ps__section-head">
          <span>04</span>
          <h2>Inside the Build</h2>
        </div>
        <ul className="ps__build-list">
          {project.insideTheBuild.map((item, index) => (
            <li key={item}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <p>{item}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="ps__section ps__section--band" id="engineering">
        <div className="ps__section-head">
          <span>05</span>
          <h2>Engineering Case Study</h2>
        </div>
        <div className="ps__eng">
          <p className="ps__prose">{project.engineering}</p>
          <img src={project.gallery[2]} alt="" className="ps__shot" />
        </div>
      </section>

      <section className="ps__section" id="breakdown">
        <div className="ps__section-head">
          <span>06</span>
          <h2>Project Breakdown</h2>
        </div>
        <ol className="ps__breakdown">
          {project.breakdown.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="ps__section" id="architecture-impact">
        <div className="ps__section-head">
          <span>07</span>
          <h2>Architecture & Impact</h2>
        </div>

        <div className="ps__arch">
          <h3>Architecture</h3>
          <ol className="ps__pipeline">
            {project.architecture.map((node, index) => (
              <li key={node}>
                <span>{node}</span>
                {index < project.architecture.length - 1 ? (
                  <span className="ps__pipeline-arrow" aria-hidden="true">
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        <div className="ps__impact">
          <h3>Impact</h3>
          <ul>
            {project.impact.map((stat) => (
              <li key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ps__section ps__gallery" id="gallery">
        <div className="ps__section-head">
          <span>08</span>
          <h2>Gallery</h2>
        </div>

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
          <h2>More projects</h2>
          <div className="ps__more-grid">
            {others.map((item) => (
              <Link key={item.id} to={`/project/${item.id}`} className="ps__more-card">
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
