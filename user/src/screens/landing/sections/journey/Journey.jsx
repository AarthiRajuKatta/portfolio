import { useEffect, useState } from 'react';
import {
  DEFAULT_JOURNEY_MILESTONES,
  fetchPublicJourneyMilestones,
} from './journeyApi';
import './journey.css';

function safeExternalLink(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function Journey() {
  const [milestones, setMilestones] = useState(DEFAULT_JOURNEY_MILESTONES);

  useEffect(() => {
    let active = true;
    fetchPublicJourneyMilestones().then((items) => {
      if (active) setMilestones(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeMilestones = milestones.filter((milestone) => milestone.isActive !== false);

  return (
    <section
      className="journey"
      id="journey"
      aria-labelledby="journey-title"
    >
      <div className="journey__scene">
        <svg
          className="journey__landscape"
          viewBox="0 0 1000 700"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          focusable="false"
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
            </defs>

            <path fill="url(#journey-sky)" d="M0 0h1000v700H0z" />
            <ellipse cx="570" cy="145" rx="260" ry="190" fill="url(#journey-sunlight)" />

            <g className="journey__clouds" aria-hidden="true">
              <path d="M-40 230c45-25 67-14 108-12 25-39 74-35 101-4 37-8 66 3 84 27H-40Z" />
              <path d="M655 190c34-23 65-19 93-8 29-39 77-33 100-2 35-5 63 7 81 30H655Z" />
              <path d="M120 335c44-23 74-13 105-3 20-25 62-25 84 2 31-6 60 3 76 21H120Z" />
            </g>

            <g className="journey__mountain--far">
              <path d="M0 414 103 336l68 41 116-126 83 84 101-111 94 103 87-83 134 116 85-49 129 91v298H0Z" />
              <path className="journey__snow" d="m287 251 28 17 55 67-47-27-27 13-34-21Zm184-27 25 11 56 68-46-26-29 13-32-23Zm215 36 22 10 61 53-48-18-25 13-35-25Z" />
            </g>

            <g className="journey__mountain--mid">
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

        </svg>

          <div className="journey__vignette" aria-hidden="true" />
          <div className="journey__header">
            <span className="journey__eyebrow"><span>05</span> My Engineering Journey</span>
            <h2 id="journey-title">One step at a time.<br /><em>Always upward.</em></h2>
            <p>A career shaped by curiosity, craft, and the people along the way.</p>
          </div>

          <ol className="journey__cards" aria-label="Career milestones">
            {activeMilestones.map((milestone, index) => {
              const link = safeExternalLink(milestone.link);
              return (
                <li className="journey__item" key={milestone.id || milestone.company}>
                  <article className="journey__card">
                    <div className="journey__card-top">
                      <span className="journey__chapter">
                        {milestone.chapter || 'Career milestone'}
                      </span>
                      <span className="journey__card-index">
                        {String(index + 1).padStart(2, '0')}
                        <span> / {String(activeMilestones.length).padStart(2, '0')}</span>
                      </span>
                    </div>
                    <h3>
                      {link ? (
                        <a
                          className="journey__company-name"
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Open ${milestone.company} website in a new tab`}
                        >
                          {milestone.company} <span aria-hidden="true">↗</span>
                        </a>
                      ) : milestone.company}
                    </h3>
                    {milestone.role ? <p className="journey__role">{milestone.role}</p> : null}
                    {milestone.detail ? (
                      <p className="journey__detail">{milestone.detail}</p>
                    ) : null}
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
    </section>
  );
}

export default Journey;
