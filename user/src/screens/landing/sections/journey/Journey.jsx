import { useEffect, useRef, useState } from 'react';
import profilePhoto from '../../../../assets/my_photo.png';
import {
  DEFAULT_JOURNEY_MILESTONES,
  fetchPublicJourneyMilestones,
} from './journeyApi';
import './journey.css';

const TRAIL_LENGTH = 1000;
const TRAIL_PATH =
  'M150 655 C190 615 265 610 295 568 C325 526 263 505 300 467 C345 421 460 460 508 408 C554 359 451 342 495 301 C540 260 646 285 657 236 C668 190 582 178 555 130';

function safeExternalLink(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function getMilestoneRouteProgress(milestone, index, activeMilestones) {
  if (activeMilestones.length <= 1) return 0;
  const firstProgress = Number(activeMilestones[0].progress) || 0;
  const lastProgress = Number(activeMilestones[activeMilestones.length - 1].progress) || 0;
  if (lastProgress <= firstProgress) return index / (activeMilestones.length - 1);
  return Math.max(
    0,
    Math.min(1, ((Number(milestone.progress) || 0) - firstProgress) / (lastProgress - firstProgress)),
  );
}

function scrollToCheckpoint(track, progress, reducedMotion) {
  if (!track) return;
  const fraction = progress <= 0 ? 0 : Math.max(0, Math.min(1, progress + 0.005));
  const distance = track.offsetHeight - window.innerHeight;
  const top = window.scrollY + track.getBoundingClientRect().top + distance * fraction;
  window.scrollTo({
    top,
    behavior: reducedMotion ? 'auto' : 'smooth',
  });
}

function Journey() {
  const trackRef = useRef(null);
  const landscapeRef = useRef(null);
  const trailRef = useRef(null);
  const positionRef = useRef(null);
  const farMountainRef = useRef(null);
  const nearMountainRef = useRef(null);
  const [milestones, setMilestones] = useState(DEFAULT_JOURNEY_MILESTONES);
  const [checkpointPoints, setCheckpointPoints] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublicJourneyMilestones().then((items) => {
      if (active) setMilestones(items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReducedMotion(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const trail = trailRef.current;
    if (!trail) return;

    const routeLength = trail.getTotalLength();
    const activeMilestones = milestones.filter((milestone) => milestone.isActive !== false);
    const points = activeMilestones.map((milestone, index) => {
      const position = getMilestoneRouteProgress(milestone, index, activeMilestones);
      const point = trail.getPointAtLength(routeLength * position);
      return { milestone, x: point.x, y: point.y };
    });
    setCheckpointPoints(points);
  }, [milestones]);

  useEffect(() => {
    const track = trackRef.current;
    const landscape = landscapeRef.current;
    const trail = trailRef.current;
    const positionMarker = positionRef.current;
    if (!track || !landscape || !trail || !positionMarker) return undefined;

    const routeLength = trail.getTotalLength();
    const activeMilestones = milestones.filter((milestone) => milestone.isActive !== false);
    let frame = 0;

    const update = () => {
      frame = 0;
      const distance = track.offsetHeight - window.innerHeight;
      const rect = track.getBoundingClientRect();
      const scrollProgress = reducedMotion || distance <= 0
        ? 1
        : Math.max(0, Math.min(1, -rect.top / distance));
      const progress = scrollProgress >= 0.999 ? 1 : scrollProgress;
      trail.style.strokeDasharray = `${TRAIL_LENGTH}`;
      trail.style.strokeDashoffset = `${TRAIL_LENGTH * (1 - progress)}`;

      const point = trail.getPointAtLength(routeLength * progress);
      positionMarker.setAttribute('transform', `translate(${point.x} ${point.y})`);

      if (window.innerWidth <= 760) {
        const scene = landscape.getBoundingClientRect();
        const viewWidth = 700 * (scene.width / scene.height);
        const viewX = Math.max(0, Math.min(1000 - viewWidth, point.x - viewWidth / 2));
        landscape.setAttribute('viewBox', `${viewX} 0 ${viewWidth} 700`);
      } else {
        landscape.setAttribute('viewBox', '0 0 1000 700');
      }

      if (farMountainRef.current) {
        farMountainRef.current.style.transform = `translateY(${progress * 12}px)`;
      }
      if (nearMountainRef.current) {
        nearMountainRef.current.style.transform = `translateY(${progress * -10}px)`;
      }

      const nextIndex = activeMilestones.reduce(
        (lastReached, milestone, index) =>
          (progress >= getMilestoneRouteProgress(milestone, index, activeMilestones)
            ? index
            : lastReached),
        -1,
      );
      setActiveIndex((current) => (current === nextIndex ? current : nextIndex));
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    document.addEventListener('scroll', scheduleUpdate, { passive: true, capture: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      document.removeEventListener('scroll', scheduleUpdate, { capture: true });
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [milestones, reducedMotion]);

  useEffect(() => {
    const track = trackRef.current;
    const activeMilestones = milestones.filter((milestone) => milestone.isActive !== false);
    if (!track || reducedMotion || !activeMilestones.length) return undefined;

    let locked = false;
    let unlockTimeout;
    const handleWheel = (event) => {
      if (!event.deltaY) return;
      const rect = track.getBoundingClientRect();
      if (rect.top >= window.innerHeight || rect.bottom <= 0) return;
      if (locked) {
        event.preventDefault();
        return;
      }

      const distance = track.offsetHeight - window.innerHeight;
      if (distance <= 0) return;
      const scrollProgress = Math.max(0, Math.min(1, -rect.top / distance));
      const progress = scrollProgress >= 0.999 ? 1 : scrollProgress;
      const currentIndex = activeMilestones.reduce(
        (lastReached, milestone, index) =>
          (progress >= getMilestoneRouteProgress(milestone, index, activeMilestones)
            ? index
            : lastReached),
        -1,
      );

      let targetIndex;
      if (event.deltaY > 0) {
        targetIndex = rect.top > 1 ? 0 : currentIndex + 1;
      } else if (
        currentIndex >= 0 &&
        progress -
          getMilestoneRouteProgress(
            activeMilestones[currentIndex],
            currentIndex,
            activeMilestones,
          ) >
          0.006
      ) {
        targetIndex = currentIndex;
      } else {
        targetIndex = currentIndex - 1;
      }

      const target = activeMilestones[targetIndex];
      if (!target) return;

      event.preventDefault();
      locked = true;
      scrollToCheckpoint(
        track,
        getMilestoneRouteProgress(target, targetIndex, activeMilestones),
        reducedMotion,
      );
      unlockTimeout = window.setTimeout(() => {
        locked = false;
      }, 750);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.clearTimeout(unlockTimeout);
    };
  }, [milestones, reducedMotion]);

  const activeMilestones = milestones.filter((milestone) => milestone.isActive !== false);
  const activeMilestone = activeMilestones[activeIndex];
  const activeMilestoneLink = activeMilestone
    ? safeExternalLink(activeMilestone.link)
    : '';
  const summitReached =
    activeMilestones.length > 0 && activeIndex === activeMilestones.length - 1;

  function focusCheckpoint(milestone) {
    const index = activeMilestones.findIndex((item) => item.id === milestone.id);
    scrollToCheckpoint(
      trackRef.current,
      getMilestoneRouteProgress(milestone, index, activeMilestones),
      reducedMotion,
    );
  }

  return (
    <section
      className="journey"
      id="journey"
      aria-labelledby="journey-title"
    >
      <div className="journey__track" ref={trackRef}>
        <div className="journey__scene">
          <svg
            className="journey__landscape"
            ref={landscapeRef}
            viewBox="0 0 1000 700"
            preserveAspectRatio="xMidYMid slice"
            role="group"
            aria-label="Interactive engineering journey map."
          >
            <defs>
              <linearGradient id="journey-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#111b1d" />
                <stop offset="0.58" stopColor="#273638" />
                <stop offset="1" stopColor="#786b50" />
              </linearGradient>
              <linearGradient id="journey-back-mountain" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#82908a" />
                <stop offset="1" stopColor="#344746" />
              </linearGradient>
              <linearGradient id="journey-main-mountain" x1="0.2" y1="0" x2="0.75" y2="1">
                <stop offset="0" stopColor="#c4b891" />
                <stop offset="0.36" stopColor="#7e8068" />
                <stop offset="1" stopColor="#263a34" />
              </linearGradient>
              <linearGradient id="journey-trail" x1="0" y1="1" x2="0.9" y2="0">
                <stop offset="0" stopColor="#e6c96b" />
                <stop offset="1" stopColor="#fff0b2" />
              </linearGradient>
              <radialGradient id="journey-sunlight">
                <stop offset="0" stopColor="#f2d98e" stopOpacity="0.62" />
                <stop offset="1" stopColor="#f2d98e" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="journey-fog" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#d8d7cb" stopOpacity="0" />
                <stop offset="0.42" stopColor="#d8d7cb" stopOpacity="0.23" />
                <stop offset="1" stopColor="#d8d7cb" stopOpacity="0" />
              </linearGradient>
              <filter id="journey-fog-blur" x="-10%" y="-30%" width="120%" height="160%">
                <feGaussianBlur stdDeviation="12" />
              </filter>
              <clipPath id="journey-profile-clip">
                <circle r="13" />
              </clipPath>
            </defs>

            <path fill="url(#journey-sky)" d="M0 0h1000v700H0z" />
            <ellipse cx="570" cy="145" rx="260" ry="190" fill="url(#journey-sunlight)" />

            <g className="journey__clouds" aria-hidden="true">
              <path d="M-40 230c45-25 67-14 108-12 25-39 74-35 101-4 37-8 66 3 84 27H-40Z" />
              <path d="M655 190c34-23 65-19 93-8 29-39 77-33 100-2 35-5 63 7 81 30H655Z" />
              <path d="M120 335c44-23 74-13 105-3 20-25 62-25 84 2 31-6 60 3 76 21H120Z" />
            </g>

            <g ref={farMountainRef} className="journey__parallax journey__mountain--far">
              <path d="M0 414 103 336l68 41 116-126 83 84 101-111 94 103 87-83 134 116 85-49 129 91v298H0Z" />
              <path className="journey__snow" d="m287 251 28 17 55 67-47-27-27 13-34-21Zm184-27 25 11 56 68-46-26-29 13-32-23Zm215 36 22 10 61 53-48-18-25 13-35-25Z" />
            </g>

            <g ref={nearMountainRef} className="journey__parallax journey__mountain--mid">
              <path d="m0 505 120-103 74 44 92-91 103 81 96-116 99 92 89-69 116 91 101-37 110 93v210H0Z" />
            </g>

            <path
              className="journey__mountain--main"
              d="M0 700V572l94-48 70 18 97-86 53-70 50 36 92-155 70-63 65 111 63-44 67 102 87-31 92 81v277Z"
            />
            <path className="journey__ridge" d="m314 422 50 36 92-155 70-63 65 111-40-45-25 19-37-43-36 27-13-18-58 117-28-10Z" />
            <path
              className="journey__fog"
              d="M0 396c157-44 275 37 425 3s339-30 575 9v118H0Z"
              fill="url(#journey-fog)"
              filter="url(#journey-fog-blur)"
              aria-hidden="true"
            />

            <g className="journey__trees" aria-hidden="true">
              <path d="m82 623 15-51 15 51h-9v17h-12v-17Zm65 12 12-42 13 42h-8v15h-10v-15Zm687-88 15-50 15 50h-9v18h-12v-18Zm55 22 13-42 13 42h-8v15h-10v-15Zm-682-5 11-36 12 36h-7v14h-9v-14Z" />
            </g>

            <g className="journey__birds" aria-hidden="true">
              <path d="M200 185q10-10 20 0 10-10 20 0M720 285q8-8 16 0 8-8 16 0M790 250q7-7 14 0 7-7 14 0" />
            </g>

            <g className="journey__particles" aria-hidden="true">
              <circle cx="124" cy="280" r="2" />
              <circle cx="388" cy="160" r="1.5" />
              <circle cx="784" cy="374" r="2" />
              <circle cx="900" cy="306" r="1.5" />
              <circle cx="245" cy="435" r="1.5" />
              <circle cx="615" cy="395" r="2" />
            </g>

            <path d={TRAIL_PATH} className="journey__trail-bed" />
            <path d={TRAIL_PATH} className="journey__trail-base" />
            <path
              d={TRAIL_PATH}
              ref={trailRef}
              pathLength={TRAIL_LENGTH}
              className="journey__trail-lit"
            />

            {checkpointPoints.map(({ milestone, x, y }, index) => {
              const reached = index <= activeIndex;
              const link = safeExternalLink(milestone.link);
              return (
                <a
                key={milestone.id}
                className={`journey__checkpoint-link${link ? ' has-link' : ' needs-link'}`}
                href={link || '#journey'}
                target={link ? '_blank' : undefined}
                rel={link ? 'noopener noreferrer' : undefined}
                role={link ? undefined : 'button'}
                aria-label={
                  link
                    ? `Open ${milestone.company}${milestone.location ? ` in ${milestone.location}` : ''} in a new tab`
                    : `Show ${milestone.company} on the trail. Add a link in admin to open a destination.`
                }
                onClick={
                  link
                    ? undefined
                    : (event) => {
                        event.preventDefault();
                        focusCheckpoint(milestone);
                      }
                }
                >
                <g
                  className={`journey__checkpoint${reached ? ' is-reached' : ''}`}
                  transform={`translate(${x} ${y})`}
                >
                  <title>{`${milestone.company}${milestone.location ? ` — ${milestone.location}` : ''}`}</title>
                  <circle className="journey__checkpoint-hit-area" r="18" />
                  <circle className="journey__checkpoint-pulse" r="19" />
                  <circle className="journey__checkpoint-ring" r="8" />
                  <circle className="journey__checkpoint-core" r="3" />
                </g>
                </a>
              );
            })}

            <g ref={positionRef} className="journey__position-marker" aria-hidden="true">
              <circle className="journey__position-pulse" r="23" />
              <circle className="journey__position-photo-border" r="15" />
              <image
                href={profilePhoto}
                x="-13"
                y="-13"
                width="26"
                height="26"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#journey-profile-clip)"
              />
              <circle className="journey__position-photo-outline" r="14" />
            </g>

            <g className="journey__summit-flag" transform="translate(555 130)" aria-hidden="true">
              <path d="M0 0v-44" />
              <path className="journey__flag" d="M1-43h38l-8 10 8 10H1Z" />
            </g>
          </svg>

          <div className="journey__vignette" aria-hidden="true" />
          <div className="journey__header">
            <span className="journey__eyebrow"><span>05</span> My Engineering Journey</span>
            <h2 id="journey-title">One step at a time.<br /><em>Always upward.</em></h2>
            <p>A career shaped by curiosity, craft, and the people along the way.</p>
          </div>

          <div
            className={`journey__card${activeMilestone ? ' has-milestone' : ''}`}
            key={activeMilestone ? activeMilestone.company : 'beginning'}
            aria-live="polite"
            aria-atomic="true"
          >
            {activeMilestone ? (
              <>
                <span className="journey__card-index">
                  {String(activeIndex + 1).padStart(2, '0')} <span>/ {String(activeMilestones.length).padStart(2, '0')}</span>
                </span>
                <span className="journey__chapter">{activeMilestone.chapter}</span>
                <h3>
                  {activeMilestoneLink ? (
                    <a
                      className="journey__company-name"
                      href={activeMilestoneLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open ${activeMilestone.company} website in a new tab`}
                    >
                      {activeMilestone.company} <span aria-hidden="true">↗</span>
                    </a>
                  ) : activeMilestone.company}
                </h3>
                <p className="journey__role">{activeMilestone.role}</p>
                {activeMilestone.location ? (
                  <p className="journey__location">{activeMilestone.location}</p>
                ) : null}
                <p className="journey__detail">{activeMilestone.detail}</p>
              </>
            ) : (
              <>
                <span className="journey__chapter">The beginning</span>
                <h3>Every summit starts somewhere.</h3>
                <p className="journey__detail">Scroll to follow the trail through the moments that shaped my engineering journey.</p>
              </>
            )}
          </div>

          <p className={`journey__summit${summitReached ? ' is-visible' : ''}`}>
            <span aria-hidden="true">✳</span> The Journey Continues...
          </p>

          <div className="journey__scroll-hint" aria-hidden="true">
            <span />
            Keep exploring
          </div>
          <ol className="journey__accessible-list">
            {milestones.map((milestone) => (
              <li key={milestone.company}>
                {milestone.company} — {milestone.role}
                {milestone.location ? `, ${milestone.location}` : ''}. {milestone.detail}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default Journey;
