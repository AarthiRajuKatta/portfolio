import { useEffect, useRef, useState } from 'react';
import portraitMain from '../../../../assets/full_pose_1.png';
import cartoonLaptop from '../../../../assets/about-cartoon-laptop.png';
import cartoonIdea from '../../../../assets/about-cartoon-idea.png';
import './aboutMe.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

function AboutMe() {
  const trackRef = useRef(null);
  const [about, setAbout] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const activeIndexRef = useRef(0);
  const rolesCountRef = useRef(0);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/about`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) throw new Error(data.message || 'Failed to load about');
        const next = data.about || null;
        setAbout(next);
        rolesCountRef.current = next?.roles?.length || 0;
        setActiveIndex(0);
        activeIndexRef.current = 0;
      })
      .catch(() => {
        if (active) setAbout(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !about?.roles?.length) return undefined;

    let frame = 0;
    rolesCountRef.current = about.roles.length;

    const applyIndex = (nextIndex) => {
      const max = Math.max(rolesCountRef.current - 1, 0);
      const clamped = Math.max(0, Math.min(max, nextIndex));
      if (clamped === activeIndexRef.current) return;
      setDirection(clamped > activeIndexRef.current ? 1 : -1);
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);
    };

    const updateFromScroll = () => {
      frame = 0;
      const count = rolesCountRef.current;
      if (count <= 1) {
        applyIndex(0);
        return;
      }

      const rect = track.getBoundingClientRect();
      const total = track.offsetHeight - window.innerHeight;
      if (total <= 0) return;

      const raw = -rect.top / total;
      const progress = Math.max(0, Math.min(1, (raw - 0.18) / 0.82));
      const segment = 1 / count;
      let nextIndex = Math.min(count - 1, Math.floor(progress / segment));
      if (progress >= 0.98) nextIndex = count - 1;
      applyIndex(nextIndex);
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
  }, [about]);

  if (!about || !about.roles?.length) {
    return null;
  }

  const roles = about.roles;
  const active = roles[Math.min(activeIndex, roles.length - 1)];
  const dirClass = direction >= 0 ? 'is-down' : 'is-up';
  const resumeHref = about.resumeUrl
    ? /^https?:\/\//i.test(about.resumeUrl)
      ? about.resumeUrl
      : `${API_BASE}${about.resumeUrl}`
    : '';
  const stats = (active.stats || []).filter((stat) => stat.value || stat.label);

  return (
    <section className="aboutme" id="about" aria-labelledby="aboutme-title">
      <svg
        className="aboutme__edge"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M0,28 C360,28 360,132 720,132 C1080,132 1080,28 1440,28 L1440,160 L0,160 Z"
        />
      </svg>

      <div
        className="aboutme__track"
        ref={trackRef}
        style={{ '--about-track-height': `${roles.length * 100}vh` }}
      >
        <div className="aboutme__sticky">
          <div className="aboutme__inner">
            <div className="aboutme__glow" aria-hidden="true" />
            <div className="aboutme__dots" aria-hidden="true" />

            <div className="aboutme__grid">
              <div className={`aboutme__visual ${dirClass}`} data-role={active.id}>
                <div className="aboutme__blob" aria-hidden="true" key={`blob-${active.id}`} />

                <div className="aboutme__portrait">
                  <img
                    src={portraitMain}
                    alt="Aarthi Raju"
                    className="aboutme__portrait-img"
                    draggable="false"
                  />
                </div>

                <div className="aboutme__cartoon aboutme__cartoon--left" aria-hidden="true">
                  <img src={cartoonLaptop} alt="" draggable="false" />
                </div>

                <div className="aboutme__cartoon aboutme__cartoon--right" aria-hidden="true">
                  <img src={cartoonIdea} alt="" draggable="false" />
                </div>

                {stats.map((stat, i) => (
                  <div
                    key={`${active.id}-${stat.place || i}`}
                    className={`aboutme__stat aboutme__stat--${stat.place || ['top', 'mid', 'bottom'][i]}`}
                    style={{ '--stat-delay': `${0.08 + i * 0.1}s` }}
                  >
                    <span className="aboutme__stat-value">{stat.value}</span>
                    <span className="aboutme__stat-label">{stat.label}</span>
                  </div>
                ))}
              </div>

              <div className="aboutme__content">
                <p className="aboutme__prefix">{about.introPrefix}</p>

                <div className={`aboutme__role-stage ${dirClass}`} key={active.id}>
                  <span className="aboutme__role-shine" aria-hidden="true" />
                  <h2
                    className="aboutme__title aboutme__reveal"
                    id="aboutme-title"
                    style={{ '--reveal-delay': '0.05s' }}
                  >
                    {active.role}
                  </h2>
                  <p className="aboutme__tagline aboutme__reveal" style={{ '--reveal-delay': '0.16s' }}>
                    {active.tagline}
                  </p>
                  <p className="aboutme__body aboutme__reveal" style={{ '--reveal-delay': '0.28s' }}>
                    {active.body}
                  </p>
                </div>

                {roles.length > 1 ? (
                  <div className="aboutme__progress" role="tablist" aria-label="Roles">
                    {roles.map((role, index) => (
                      <button
                        key={role.id}
                        type="button"
                        role="tab"
                        aria-selected={index === activeIndex}
                        aria-label={role.role}
                        className={`aboutme__progress-dot${index === activeIndex ? ' is-active' : ''}`}
                        onClick={() => {
                          const track = trackRef.current;
                          if (!track) return;
                          const total = track.offsetHeight - window.innerHeight;
                          const start =
                            track.getBoundingClientRect().top + window.scrollY;
                          const target =
                            start +
                            ((index + 0.35) / Math.max(roles.length, 1)) * Math.max(total, 0);
                          window.scrollTo({ top: target, behavior: 'smooth' });
                        }}
                      />
                    ))}
                  </div>
                ) : null}

                <div className="aboutme__contact">
                  <h3 className="aboutme__contact-title">{about.contactTitle}</h3>
                  <p className="aboutme__contact-copy">{about.contactCopy}</p>
                </div>

                <div className="aboutme__actions">
                  <button className="aboutme__btn aboutme__btn--primary" type="button">
                    {about.hireMeLabel}
                  </button>
                  {resumeHref ? (
                    <a className="aboutme__btn aboutme__btn--ghost" href={resumeHref} download>
                      {about.downloadCvLabel}
                    </a>
                  ) : (
                    <button className="aboutme__btn aboutme__btn--ghost" type="button" disabled>
                      {about.downloadCvLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutMe;
