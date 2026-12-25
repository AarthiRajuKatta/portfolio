import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROJECTS } from './projectsData';
import { DEFAULT_FEATURED_SETTINGS, fetchPublicProjects } from './projectsApi';
import './projects.css';

function ProjectIcon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.6',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  switch (name) {
    case 'building':
      return (
        <svg {...common}>
          <path d="M4 20h16M6 20V6.5L12 4l6 2.5V20" />
          <path d="M9 9h1.2M13.8 9H15M9 12.5h1.2M13.8 12.5H15M9 16h1.2M13.8 16H15" />
        </svg>
      );
    case 'pulse':
      return (
        <svg {...common}>
          <path d="M3 12h3.2l2-5 3.5 10 2.3-5H21" />
        </svg>
      );
    case 'cart':
      return (
        <svg {...common}>
          <path d="M4 5h2.2l1.4 10.2h10.2L20 8.2H8.1" />
          <circle cx="10.2" cy="18.2" r="1.2" />
          <circle cx="16.4" cy="18.2" r="1.2" />
        </svg>
      );
    case 'map':
      return (
        <svg {...common}>
          <path d="M9 5.5 4.5 7.2v11.3L9 16.8l6 2.2 4.5-1.7V6L15 7.7 9 5.5Z" />
          <path d="M9 5.5v11.3M15 7.7v11.3" />
        </svg>
      );
    case 'ledger':
      return (
        <svg {...common}>
          <path d="M7 4.5h10a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 18V6A1.5 1.5 0 0 1 7 4.5Z" />
          <path d="M9 9h6M9 12.5h6M9 16h3.5" />
        </svg>
      );
    default:
      return null;
  }
}

function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState(PROJECTS);
  const [settings, setSettings] = useState(DEFAULT_FEATURED_SETTINGS);
  const [activeId, setActiveId] = useState(PROJECTS[0]?.id || '');

  useEffect(() => {
    let active = true;
    fetchPublicProjects()
      .then((data) => {
        if (!active) return;
        const next = data.projects || PROJECTS;
        setProjects(next);
        setSettings(data.settings || DEFAULT_FEATURED_SETTINGS);
        setActiveId((prev) =>
          next.some((item) => item.id === prev) ? prev : next[0]?.id || ''
        );
      })
      .catch(() => {
        if (!active) return;
        setProjects(PROJECTS);
        setSettings(DEFAULT_FEATURED_SETTINGS);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!projects.length) return null;

  return (
    <section className="projects" id="projects" aria-labelledby="projects-title">
      <div className="projects__inner">
        <header className="projects__head">
          <div className="projects__meta">
            <span className="projects__index">{settings.sectionIndex}</span>
            <span className="projects__label">{settings.sectionLabel}</span>
          </div>
          <h2 className="projects__title" id="projects-title">
            <span className="projects__title-strike">{settings.titleStrike}</span>{' '}
            {settings.titleRest}
          </h2>
          <p className="projects__lede">{settings.lede}</p>
        </header>

        <div className="projects__accordion" role="tablist" aria-label={settings.sectionLabel}>
          {projects.map((project) => {
            const isActive = project.id === activeId;
            return (
              <article
                key={project.id}
                className={`projects__panel${isActive ? ' is-active' : ''}`}
                role="tab"
                tabIndex={0}
                aria-selected={isActive}
                aria-expanded={isActive}
                onClick={() => setActiveId(project.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(project.id);
                  }
                }}
              >
                <div className="projects__panel-rail">
                  <h3 className="projects__panel-name">{project.name}</h3>
                  <span className="projects__panel-icon">
                    <ProjectIcon name={project.icon} />
                  </span>
                </div>

                <div className="projects__panel-body" aria-hidden={!isActive}>
                  <div className="projects__media">
                    <img
                      src={project.image}
                      alt=""
                      className="projects__image"
                      loading="lazy"
                      draggable="false"
                    />
                  </div>

                  <div className="projects__info">
                    <p className="projects__category">{project.category}</p>
                    <h3 className="projects__name">{project.name}</h3>

                    <p className="projects__tech" aria-label="Technologies">
                      {project.technologies.join(' · ')}
                    </p>

                    <button
                      className="projects__cta"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/projects/${encodeURIComponent(project.slug || project.id)}`);
                      }}
                    >
                      {settings.ctaLabel}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Projects;
