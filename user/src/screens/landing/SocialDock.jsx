import { useEffect, useState } from 'react';
import './socialDock.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

export function SocialIcon({ type }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  switch (type) {
    case 'github':
      return (
        <svg {...common}>
          <path d="M9 19c-4.3 1.4-4.3-2.1-6-2.5M15 22v-3.9a3.4 3.4 0 0 0-1-2.6c3.2-.3 6.5-1.6 6.5-7A5.4 5.4 0 0 0 19 4.7 5 5 0 0 0 18.9 1S17.7.7 15 2.6a12.3 12.3 0 0 0-6 0C6.3.7 5.1 1 5.1 1A5 5 0 0 0 5 4.7a5.4 5.4 0 0 0-1.5 3.8c0 5.4 3.3 6.7 6.5 7a3.4 3.4 0 0 0-1 2.6V22" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg {...common}>
          <path d="M6.5 9v9M6.5 6.5v.1M10.5 18v-9h3a3 3 0 0 1 3 3v6M10.5 13a3 3 0 0 1 6 0" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'youtube':
      return (
        <svg {...common}>
          <path d="M22.5 8s-.2-1.6-.9-2.3c-.8-.9-1.8-.9-2.2-1C16.2 4.4 12 4.4 12 4.4h0s-4.2 0-7.4.3c-.5.1-1.4.1-2.2 1C1.7 6.4 1.5 8 1.5 8S1.2 9.9 1.2 11.7v1.6c0 1.9.3 3.7.3 3.7s.2 1.6.9 2.3c.9.9 2 .9 2.5 1 1.8.2 7.1.3 7.1.3s4.2 0 7.4-.3c.5-.1 1.4-.1 2.2-1 .7-.7.9-2.3.9-2.3s.3-1.9.3-3.7v-1.6C22.8 9.9 22.5 8 22.5 8z" />
          <path d="M10 15.2 15.5 12 10 8.8v6.4z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg {...common}>
          <path d="M20.5 11.5a8.5 8.5 0 0 1-12.7 7.3L4 20l1.3-3.7A8.5 8.5 0 1 1 20.5 11.5z" />
          <path d="M9.2 8.8c.2-.5.4-.5.7-.5h.6c.2 0 .4 0 .5.4l.7 1.8c.1.2 0 .4-.1.6l-.4.5c-.1.1-.2.3 0 .5.3.5.9 1.2 1.6 1.7.4.3.7.3.9.1l.7-.4c.2-.1.4-.1.6 0l1.7.9c.2.1.4.3.3.6-.2.7-1.1 1.2-1.7 1.2h-.1A6.2 6.2 0 0 1 9 11.3c0-.4.1-.8.2-1.1z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg {...common}>
          <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v8h4v-8h3.2l.8-4H13V9a1 1 0 0 1 1-1z" />
        </svg>
      );
    case 'browser':
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
  }
}

function SocialDock() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/social-media`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Social profile request failed (${response.status}).`);
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data.items)) {
          throw new Error('Social profile response did not contain an items list.');
        }
        if (active) setItems(data.items.filter((item) => item.isActive !== false));
      })
      .catch((error) => {
        if (active) console.error('Failed to load social media links.', error);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!items.length) return null;

  return (
    <nav className="social-dock" aria-label="Social media">
      {items.map((item) => (
        <a
          key={item.id}
          className="social-dock__btn"
          href={item.url}
          target="_blank"
          rel="noreferrer"
          title={item.name}
          aria-label={item.name}
        >
          <SocialIcon type={item.icon} />
        </a>
      ))}
    </nav>
  );
}

export default SocialDock;
