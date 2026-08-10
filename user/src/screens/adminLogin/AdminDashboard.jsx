import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAdminToken, fetchAdminMe, fetchEvents, createEvent, deleteEvent } from './adminAuth';
import AdminShell from './AdminShell';
import './adminLogin.css';
import './adminDashboard.css';
import {
  WEEKDAYS,
  MONTHS,
  greetingForHour,
  dayProgress,
  weekProgress,
  monthProgress,
  yearProgress,
  daysRemainingInYear,
  daysUntilNextMonth,
  daysUntil,
  weekNumber,
  currentQuarter,
  currentSeason,
  formatDateLong,
  formatTime,
  getMonthMatrix,
  timeInZone,
} from './dashboardUtils';

const NAV_ITEMS = [
  { id: 'today', label: 'Today', icon: 'today' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'weather', label: 'Weather', icon: 'weather' },
  { id: 'world-clock', label: 'World Clock', icon: 'clock' },
  { id: 'utilities', label: 'Utilities', icon: 'utils' },
  { id: 'currency', label: 'Currency', icon: 'currency' },
  { id: 'calculator', label: 'Calculator', icon: 'calc' },
];

function NavSectionIcon({ type }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.7',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (type) {
    case 'today':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 1.5" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3.5" y="5" width="17" height="15" rx="1" />
          <path d="M8 3.5V7M16 3.5V7M3.5 10h17" />
        </svg>
      );
    case 'weather':
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="3.2" />
          <path d="M16.5 14.5a3.2 3.2 0 1 0-.4-6.4 5 5 0 0 0-9.4 1.6A3.5 3.5 0 0 0 8 20h8.2a3 3 0 0 0 .3-5.5z" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l3 2" />
          <path d="M4 12h1.5M18.5 12H20M12 4v1.5M12 18.5V20" />
        </svg>
      );
    case 'utils':
      return (
        <svg {...common}>
          <path d="M14.5 4.5 19 9l-8.5 8.5H6v-4.5L14.5 4.5z" />
          <path d="M12.5 6.5 17 11" />
        </svg>
      );
    case 'currency':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7v10M9.5 9.5c.6-1 1.5-1.5 2.5-1.5 1.4 0 2.5.8 2.5 2s-1.1 2-2.5 2h-1c-1.4 0-2.5.8-2.5 2s1.1 2 2.5 2c1 0 1.9-.5 2.5-1.5" />
        </svg>
      );
    case 'calc':
    default:
      return (
        <svg {...common}>
          <rect x="5" y="3.5" width="14" height="17" rx="1" />
          <path d="M8 8h8M8 12h2M12 12h2M16 12h1M8 16h2M12 16h2M16 16h1" />
        </svg>
      );
  }
}

function WeatherMetaIcon({ type }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.7',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (type) {
    case 'humidity':
      return (
        <svg {...common}>
          <path d="M12 3.5c0 0 5.5 6.2 5.5 10a5.5 5.5 0 1 1-11 0c0-3.8 5.5-10 5.5-10z" />
        </svg>
      );
    case 'wind':
      return (
        <svg {...common}>
          <path d="M4 10h11a2.5 2.5 0 1 0-2.5-2.5" />
          <path d="M4 14h13a2.5 2.5 0 1 1-2.5 2.5" />
          <path d="M4 18h7" />
        </svg>
      );
    case 'range':
      return (
        <svg {...common}>
          <path d="M8 18V8M8 8l-2.5 2.5M8 8l2.5 2.5" />
          <path d="M16 6v10M16 16l-2.5-2.5M16 16l2.5-2.5" />
        </svg>
      );
    case 'sun':
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" />
        </svg>
      );
  }
}

const ALL_CLOCKS = [
  { id: 'in', label: 'India', flag: '🇮🇳', zone: 'Asia/Kolkata' },
  { id: 'ca', label: 'Canada', flag: '🇨🇦', zone: 'America/Toronto' },
  { id: 'au', label: 'Australia', flag: '🇦🇺', zone: 'Australia/Sydney' },
  { id: 'us', label: 'USA', flag: '🇺🇸', zone: 'America/New_York' },
  { id: 'sg', label: 'Singapore', flag: '🇸🇬', zone: 'Asia/Singapore' },
  { id: 'uk', label: 'UK', flag: '🇬🇧', zone: 'Europe/London' },
  { id: 'jp', label: 'Japan', flag: '🇯🇵', zone: 'Asia/Tokyo' },
];

const DEFAULT_ACTIVE_CLOCK_IDS = ['in', 'ca', 'au', 'us'];

const CURRENCY_PAIRS = [
  { from: 'INR', to: 'USD', label: 'INR ↔ USD' },
  { from: 'INR', to: 'SGD', label: 'INR ↔ SGD' },
  { from: 'INR', to: 'GBP', label: 'INR ↔ GBP' },
];

function ProgressRing({ value, label }) {
  const clamped = Math.min(100, Math.max(0, value));
  const r = 14;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  return (
    <div className="dash-ring">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle className="dash-ring__track" cx="18" cy="18" r={r} />
        <circle
          className="dash-ring__value"
          cx="18"
          cy="18"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="dash-ring__meta">
        <strong>{Math.round(clamped)}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function StatCard({ tone = 'light', label, value, hint }) {
  return (
    <article className={`dash-stat dash-stat--${tone}`}>
      <p className="dash-stat__label">{label}</p>
      <p className="dash-stat__value">{value}</p>
      {hint ? <p className="dash-stat__hint">{hint}</p> : null}
    </article>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [events, setEvents] = useState([]);
  const [eventsError, setEventsError] = useState('');
  const [eventSaving, setEventSaving] = useState(false);
  const [activeNav, setActiveNav] = useState('today');
  const [eventDraft, setEventDraft] = useState({ title: '', type: 'Reminder', date: '', time: '' });
  const [showEventForm, setShowEventForm] = useState(false);
  const [timezone, setTimezone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
  );
  const [locationLabel, setLocationLabel] = useState('Detecting…');
  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState('');
  const [activeClockIds, setActiveClockIds] = useState(DEFAULT_ACTIVE_CLOCK_IDS);
  const [newZone, setNewZone] = useState('Asia/Singapore');
  const [targetDate, setTargetDate] = useState('');
  const [countdownDate, setCountdownDate] = useState('');
  const [rates, setRates] = useState({});
  const [ratesError, setRatesError] = useState('');
  const [convertAmount, setConvertAmount] = useState('1000');
  const [convertPair, setConvertPair] = useState(CURRENCY_PAIRS[0]);
  const [convertDir, setConvertDir] = useState('from');
  const [convertResult, setConvertResult] = useState(null);
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcExpr, setCalcExpr] = useState('');
  const [calcPrev, setCalcPrev] = useState(null);
  const [calcOp, setCalcOp] = useState(null);
  const [calcFresh, setCalcFresh] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminMe()
      .then((data) => {
        if (active) setEmail(data.email || '');
      })
      .catch(() => {
        clearAdminToken();
        navigate('/admin', { replace: true });
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    let active = true;
    fetchEvents()
      .then((list) => {
        if (active) {
          setEvents(list);
          setEventsError('');
        }
      })
      .catch((err) => {
        if (active) {
          setEvents([]);
          setEventsError(err.message || 'Could not load events');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadWeather() {
      try {
        const pos = await new Promise((resolve, reject) => {
          if (!navigator.geolocation) {
            reject(new Error('Geolocation unavailable'));
            return;
          }
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000 });
        });
        const { latitude, longitude } = pos.coords;
        if (active) {
          setLocationLabel(`${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`);
        }
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
          '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
          '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=7';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Weather request failed');
        const data = await res.json();
        if (active) {
          setWeather(data);
          if (data.timezone) setTimezone(data.timezone);
          setWeatherError('');
        }
      } catch {
        // Fallback: Chennai
        try {
          const url =
            'https://api.open-meteo.com/v1/forecast?latitude=13.08&longitude=80.27' +
            '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
            '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=7';
          const res = await fetch(url);
          const data = await res.json();
          if (active) {
            setWeather(data);
            setLocationLabel('Chennai, IN (fallback)');
            setTimezone(data.timezone || 'Asia/Kolkata');
            setWeatherError('Using Chennai weather — enable location for local data.');
          }
        } catch {
          if (active) setWeatherError('Could not load weather.');
        }
      }
    }
    loadWeather();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadRates() {
      try {
        const res = await fetch('https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,SGD,GBP');
        const data = await res.json();
        if (!active) return;
        if (data?.rates) {
          setRates(data.rates);
          setRatesError('');
          return;
        }
        throw new Error('No rates');
      } catch {
        if (!active) return;
        // fallback approximate rates so converter still works offline
        setRates({ USD: 0.012, SGD: 0.015, GBP: 0.009 });
        setRatesError('Live rates unavailable — showing fallback rates.');
      }
    }
    loadRates();
    return () => {
      active = false;
    };
  }, []);

  const clocks = useMemo(
    () => ALL_CLOCKS.filter((c) => activeClockIds.includes(c.id)),
    [activeClockIds]
  );
  const availableClocks = useMemo(
    () => ALL_CLOCKS.filter((c) => !activeClockIds.includes(c.id)),
    [activeClockIds]
  );

  useEffect(() => {
    if (availableClocks.length && !availableClocks.some((c) => c.zone === newZone)) {
      setNewZone(availableClocks[0].zone);
    }
    if (!availableClocks.length) setNewZone('');
  }, [availableClocks, newZone]);

  useEffect(() => {
    const amount = Number(convertAmount);
    if (!Number.isFinite(amount) || !rates[convertPair.to]) {
      setConvertResult(null);
      return;
    }
    const rate = rates[convertPair.to];
    const value = convertDir === 'from' ? amount * rate : amount / rate;
    setConvertResult({
      value: value.toLocaleString(undefined, { maximumFractionDigits: 4 }),
      unit: convertDir === 'from' ? convertPair.to : 'INR',
      label:
        convertDir === 'from'
          ? `${amount} INR = ${value.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${convertPair.to}`
          : `${amount} ${convertPair.to} = ${value.toLocaleString(undefined, { maximumFractionDigits: 4 })} INR`,
    });
  }, [convertAmount, convertPair, convertDir, rates]);

  const monthCells = useMemo(() => getMonthMatrix(calYear, calMonth), [calYear, calMonth]);

  const greeting = greetingForHour(now.getHours());
  const progresses = {
    day: dayProgress(now),
    week: weekProgress(now),
    month: monthProgress(now),
    year: yearProgress(now),
  };

  const upcoming = useMemo(
    () =>
      [...events]
        .sort((a, b) => a.date.localeCompare(b.date))
        .filter((e) => e.date >= now.toISOString().slice(0, 10))
        .slice(0, 6),
    [events, now]
  );

  function shiftMonth(delta) {
    const d = new Date(calYear, calMonth + delta, 1);
    setCalMonth(d.getMonth());
    setCalYear(d.getFullYear());
  }

  async function addEvent(e) {
    e.preventDefault();
    if (!eventDraft.title || !eventDraft.date || eventSaving) return;
    setEventSaving(true);
    setEventsError('');
    try {
      const saved = await createEvent({
        title: eventDraft.title,
        type: eventDraft.type,
        date: eventDraft.date,
        time: eventDraft.time || 'All day',
      });
      setEvents((prev) => [...prev, saved].sort((a, b) => a.date.localeCompare(b.date)));
      setEventDraft({ title: '', type: 'Reminder', date: '', time: '' });
      setShowEventForm(false);
    } catch (err) {
      setEventsError(err.message || 'Failed to save event');
    } finally {
      setEventSaving(false);
    }
  }

  async function removeEvent(id) {
    try {
      await deleteEvent(id);
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
    } catch (err) {
      setEventsError(err.message || 'Failed to delete event');
    }
  }

  function scrollToSection(id) {
    setActiveNav(id);
    const el = document.getElementById(`dash-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function removeClock(id) {
    setActiveClockIds((prev) => prev.filter((clockId) => clockId !== id));
  }

  function addClock() {
    const pick = availableClocks.find((c) => c.zone === newZone);
    if (!pick) return;
    setActiveClockIds((prev) => (prev.includes(pick.id) ? prev : [...prev, pick.id]));
  }

  function weatherLabel(code) {
    if (code == null) return '—';
    if (code === 0) return 'Clear';
    if (code <= 3) return 'Partly cloudy';
    if (code <= 48) return 'Foggy';
    if (code <= 67) return 'Rain';
    if (code <= 77) return 'Snow';
    if (code <= 82) return 'Showers';
    return 'Stormy';
  }

  function calcInput(key) {
    if (key === 'C') {
      setCalcDisplay('0');
      setCalcExpr('');
      setCalcPrev(null);
      setCalcOp(null);
      setCalcFresh(true);
      return;
    }
    if (key === '⌫') {
      setCalcDisplay((d) => {
        if (calcFresh || d.length <= 1) {
          setCalcFresh(true);
          return '0';
        }
        return d.slice(0, -1);
      });
      return;
    }
    if (key === '%') {
      const n = Number(calcDisplay) / 100;
      setCalcDisplay(String(n));
      setCalcExpr(`${calcDisplay}% = ${n}`);
      setCalcFresh(true);
      return;
    }
    if (key === 'GST') {
      const n = Number(calcDisplay) * 1.18;
      setCalcDisplay(String(Number(n.toFixed(4))));
      setCalcExpr(`${calcDisplay} + GST 18% = ${Number(n.toFixed(4))}`);
      setCalcFresh(true);
      return;
    }
    if (['+', '-', '×', '÷'].includes(key)) {
      setCalcPrev(Number(calcDisplay));
      setCalcOp(key);
      setCalcExpr(`${calcDisplay} ${key}`);
      setCalcFresh(true);
      return;
    }
    if (key === '=') {
      if (calcPrev == null || !calcOp) return;
      const a = calcPrev;
      const b = Number(calcDisplay);
      let result = b;
      if (calcOp === '+') result = a + b;
      if (calcOp === '-') result = a - b;
      if (calcOp === '×') result = a * b;
      if (calcOp === '÷') result = b === 0 ? 'Error' : a / b;
      const shown = typeof result === 'number' ? Number(result.toFixed(8)).toString() : result;
      setCalcExpr(`${a} ${calcOp} ${b} =`);
      setCalcDisplay(String(shown));
      setCalcPrev(null);
      setCalcOp(null);
      setCalcFresh(true);
      return;
    }
    if (key === '.') {
      if (calcFresh) {
        setCalcDisplay('0.');
        setCalcFresh(false);
        if (calcOp) setCalcExpr(`${calcPrev} ${calcOp} 0.`);
        return;
      }
      if (!calcDisplay.includes('.')) {
        const next = `${calcDisplay}.`;
        setCalcDisplay(next);
        if (calcOp) setCalcExpr(`${calcPrev} ${calcOp} ${next}`);
      }
      return;
    }
    let next;
    if (calcFresh || calcDisplay === '0') {
      next = key;
      setCalcFresh(false);
    } else {
      next = `${calcDisplay}${key}`;
    }
    setCalcDisplay(next);
    if (calcOp != null && calcPrev != null) {
      setCalcExpr(`${calcPrev} ${calcOp} ${next}`);
    } else {
      setCalcExpr(next);
    }
  }

  const todayIso = now.toISOString().slice(0, 10);
  const selectedDays = daysUntil(targetDate, now);
  const countdownDays = daysUntil(countdownDate, now);

  const filteredHint = search.trim().toLowerCase();

  const topExtra = (
    <>
      <nav className="dash__nav" aria-label="Dashboard sections">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`dash__nav-btn ${activeNav === item.id ? 'is-active' : ''}`}
            onClick={() => scrollToSection(item.id)}
            title={item.label}
            aria-label={item.label}
          >
            <span className="dash__nav-ico" aria-hidden="true">
              <NavSectionIcon type={item.icon} />
            </span>
            <span className="dash__nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
      <label className="dash__search">
        <span className="dash-sr">Search</span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search…"
          title="Search dashboard"
        />
      </label>
    </>
  );

  return (
    <AdminShell title="Dashboard" email={email} topExtra={topExtra}>
          {/* TODAY */}
          {(!filteredHint || 'today time date greeting progress'.includes(filteredHint) || filteredHint.includes('today')) && (
            <section id="dash-today" className="dash-section">
              <div className="dash-section__head">
                <h2>Today</h2>
                <p>Live time, date & progress</p>
              </div>
              <div className="dash-stat-row">
                <StatCard tone="accent" label="Live time" value={formatTime(now)} hint={timezone} />
                <StatCard label="Today's date" value={now.toLocaleDateString()} hint={formatDateLong(now)} />
                <StatCard label="Day of week" value={WEEKDAYS[now.getDay()]} hint={greeting} />
                <StatCard label="Location / TZ" value={timezone.split('/').pop()?.replace(/_/g, ' ')} hint={locationLabel} />
              </div>
              <div className="dash-card dash-greeting-bar">
                <div className="dash-greeting-bar__text">
                  <span className="dash-eyebrow">Greeting</span>
                  <strong>{greeting}</strong>
                  <span className="dash-muted">{formatDateLong(now)}</span>
                </div>
                <div className="dash-rings dash-rings--slim">
                  <ProgressRing value={progresses.day} label="Day" />
                  <ProgressRing value={progresses.week} label="Week" />
                  <ProgressRing value={progresses.month} label="Month" />
                  <ProgressRing value={progresses.year} label="Year" />
                </div>
              </div>
            </section>
          )}

          <div className="dash-grid">
            {/* CALENDAR */}
            {(!filteredHint || filteredHint.includes('cal') || filteredHint.includes('event')) && (
              <section id="dash-calendar" className="dash-card dash-card--span2">
                <div className="dash-card__head">
                  <div>
                    <h2>Calendar</h2>
                    <p className="dash-muted">Month view & upcoming</p>
                  </div>
                  <button
                    className="dash-btn dash-btn--primary"
                    type="button"
                    onClick={() => setShowEventForm((v) => !v)}
                  >
                    + Add Event
                  </button>
                </div>

                {eventsError ? <p className="dash-note">{eventsError}</p> : null}

                <div className="dash-cal-layout">
                  <div className="dash-cal">
                    <div className="dash-cal__nav">
                      <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                        ‹
                      </button>
                      <strong>
                        {MONTHS[calMonth]} {calYear}
                      </strong>
                      <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month">
                        ›
                      </button>
                    </div>
                    <div className="dash-cal__weekdays">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => (
                        <span key={d}>{d}</span>
                      ))}
                    </div>
                    <div className="dash-cal__grid">
                      {monthCells.map((day, idx) => {
                        const isToday =
                          day &&
                          day === now.getDate() &&
                          calMonth === now.getMonth() &&
                          calYear === now.getFullYear();
                        const iso =
                          day != null
                            ? `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                            : null;
                        const hasEvent = iso && events.some((ev) => ev.date === iso);
                        return (
                          <span
                            key={idx}
                            className={[
                              'dash-cal__day',
                              day ? '' : 'is-empty',
                              isToday ? 'is-today' : '',
                              hasEvent ? 'has-event' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            {day || ''}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="dash-events">
                    <p className="dash-eyebrow">Upcoming</p>
                    <ul className="dash-event-list">
                      {upcoming.length === 0 ? (
                        <li className="dash-muted">No upcoming events</li>
                      ) : (
                        upcoming.map((ev) => (
                          <li key={ev.id}>
                            <span className={`dash-pill dash-pill--${ev.type.toLowerCase()}`}>{ev.type}</span>
                            <div>
                              <strong>{ev.title}</strong>
                              <p>
                                {ev.date} · {ev.time}
                              </p>
                            </div>
                            <button
                              type="button"
                              className="dash-icon-btn"
                              aria-label={`Delete ${ev.title}`}
                              onClick={() => removeEvent(ev.id)}
                            >
                              ×
                            </button>
                          </li>
                        ))
                      )}
                    </ul>

                    {showEventForm ? (
                      <form className="dash-event-form" onSubmit={addEvent}>
                        <input
                          placeholder="Title"
                          value={eventDraft.title}
                          onChange={(e) => setEventDraft((d) => ({ ...d, title: e.target.value }))}
                          required
                        />
                        <select
                          value={eventDraft.type}
                          onChange={(e) => setEventDraft((d) => ({ ...d, type: e.target.value }))}
                        >
                          {['Meeting', 'Birthday', 'Holiday', 'Deadline', 'Reminder'].map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <input
                          type="date"
                          value={eventDraft.date}
                          onChange={(e) => setEventDraft((d) => ({ ...d, date: e.target.value }))}
                          required
                        />
                        <input
                          type="time"
                          value={eventDraft.time}
                          onChange={(e) => setEventDraft((d) => ({ ...d, time: e.target.value }))}
                        />
                        <button className="dash-btn dash-btn--primary" type="submit" disabled={eventSaving}>
                          {eventSaving ? 'Saving…' : 'Save event'}
                        </button>
                      </form>
                    ) : null}
                  </div>
                </div>
              </section>
            )}

            {/* WEATHER */}
            {(!filteredHint || filteredHint.includes('weather') || filteredHint.includes('temp')) && (
              <section id="dash-weather" className="dash-card">
                <div className="dash-card__head">
                  <div>
                    <h2>Weather</h2>
                    <p className="dash-muted">{locationLabel}</p>
                  </div>
                </div>
                {weatherError ? <p className="dash-note">{weatherError}</p> : null}
                {weather?.current ? (
                  <>
                    <div className="dash-weather-now">
                      <p className="dash-weather-temp">
                        {Math.round(weather.current.temperature_2m)}°
                        <span>{weather.current_units?.temperature_2m || 'C'}</span>
                      </p>
                      <div>
                        <strong>{weatherLabel(weather.current.weather_code)}</strong>
                        <p className="dash-muted">
                          Feels like {Math.round(weather.current.apparent_temperature)}°
                        </p>
                      </div>
                    </div>
                    <div className="dash-weather-meta">
                      <div title="Humidity">
                        <span className="dash-weather-meta__label">
                          <WeatherMetaIcon type="humidity" />
                          <em>Humidity</em>
                        </span>
                        <strong>{weather.current.relative_humidity_2m}%</strong>
                      </div>
                      <div title="Wind">
                        <span className="dash-weather-meta__label">
                          <WeatherMetaIcon type="wind" />
                          <em>Wind</em>
                        </span>
                        <strong>
                          {Math.round(weather.current.wind_speed_10m)}{' '}
                          {weather.current_units?.wind_speed_10m || 'km/h'}
                        </strong>
                      </div>
                      <div title="High / Low">
                        <span className="dash-weather-meta__label">
                          <WeatherMetaIcon type="range" />
                          <em>High / Low</em>
                        </span>
                        <strong>
                          {Math.round(weather.daily.temperature_2m_max[0])}° /{' '}
                          {Math.round(weather.daily.temperature_2m_min[0])}°
                        </strong>
                      </div>
                      <div title="Sunrise / Sunset">
                        <span className="dash-weather-meta__label">
                          <WeatherMetaIcon type="sun" />
                          <em>Sunrise / Sunset</em>
                        </span>
                        <strong>
                          {weather.daily.sunrise[0].slice(11, 16)} / {weather.daily.sunset[0].slice(11, 16)}
                        </strong>
                      </div>
                    </div>
                    <div className="dash-forecast">
                      {weather.daily.time.map((day, i) => (
                        <div
                          key={day}
                          className="dash-forecast__day"
                          title={weatherLabel(weather.daily.weather_code[i])}
                        >
                          <span>
                            {i === 0
                              ? 'Today'
                              : new Date(day).toLocaleDateString(undefined, { weekday: 'short' })}
                          </span>
                          <strong>{Math.round(weather.daily.temperature_2m_max[i])}°</strong>
                          <em>{Math.round(weather.daily.temperature_2m_min[i])}°</em>
                          <small>{weatherLabel(weather.daily.weather_code[i])}</small>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="dash-muted">Loading weather…</p>
                )}
              </section>
            )}

            {/* WORLD CLOCK */}
            {(!filteredHint || filteredHint.includes('world') || filteredHint.includes('clock')) && (
              <section id="dash-world-clock" className="dash-card">
                <div className="dash-card__head">
                  <div>
                    <h2>World Clock</h2>
                    <p className="dash-muted">International clients & teams</p>
                  </div>
                </div>
                <ul className="dash-clocks">
                  {clocks.map((c) => {
                    const t = timeInZone(c.zone, now);
                    return (
                      <li key={c.id}>
                        <div className="dash-clocks__label">
                          <span title={c.label}>{c.flag}</span>
                          <div>
                            <strong>{c.label}</strong>
                            <p className="dash-muted dash-clocks__zone">{c.zone}</p>
                          </div>
                        </div>
                        <div className="dash-clocks__time">
                          <strong>{t.time}</strong>
                          <p>
                            <span className={`dash-daynight ${t.isDay ? 'is-day' : 'is-night'}`}>
                              {t.isDay ? 'Day' : 'Night'}
                            </span>
                            {' · '}
                            {t.date}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          aria-label={`Remove ${c.label}`}
                          onClick={() => removeClock(c.id)}
                        >
                          ×
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="dash-clock-add">
                  <select
                    value={newZone}
                    onChange={(e) => setNewZone(e.target.value)}
                    disabled={!availableClocks.length}
                  >
                    {availableClocks.length === 0 ? (
                      <option value="">All locations added</option>
                    ) : (
                      availableClocks.map((c) => (
                        <option key={c.id} value={c.zone}>
                          {c.label}
                        </option>
                      ))
                    )}
                  </select>
                  <button
                    className="dash-btn dash-btn--ghost"
                    type="button"
                    onClick={addClock}
                    disabled={!availableClocks.length}
                  >
                    Add location
                  </button>
                </div>
              </section>
            )}

            {/* DATE UTILITIES */}
            {(!filteredHint || filteredHint.includes('date') || filteredHint.includes('util')) && (
              <section id="dash-utilities" className="dash-card">
                <div className="dash-card__head">
                  <div>
                    <h2>Date & Time Utilities</h2>
                    <p className="dash-muted">Quick date math</p>
                  </div>
                </div>
                <div className="dash-util-grid">
                  <div>
                    <span>Days left this year</span>
                    <strong>{daysRemainingInYear(now)}</strong>
                  </div>
                  <div>
                    <span>Days until next month</span>
                    <strong>{daysUntilNextMonth(now)}</strong>
                  </div>
                  <div>
                    <span>Week number</span>
                    <strong>{weekNumber(now)}</strong>
                  </div>
                  <div>
                    <span>Current quarter</span>
                    <strong>Q{currentQuarter(now)}</strong>
                  </div>
                  <div>
                    <span>Season</span>
                    <strong>{currentSeason(now)}</strong>
                  </div>
                  <div>
                    <span>Today ISO</span>
                    <strong>{todayIso}</strong>
                  </div>
                </div>
                <div className="dash-util-tools">
                  <label>
                    Days until selected date
                    <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
                    <strong>{selectedDays == null ? '—' : `${selectedDays} day(s)`}</strong>
                  </label>
                  <label>
                    Countdown to important date
                    <input
                      type="date"
                      value={countdownDate}
                      onChange={(e) => setCountdownDate(e.target.value)}
                    />
                    <strong>
                      {countdownDays == null
                        ? '—'
                        : countdownDays >= 0
                          ? `${countdownDays} day(s) left`
                          : `${Math.abs(countdownDays)} day(s) ago`}
                    </strong>
                  </label>
                </div>
              </section>
            )}

            {/* CURRENCY */}
            {(!filteredHint || filteredHint.includes('curr') || filteredHint.includes('inr')) && (
              <section id="dash-currency" className="dash-card">
                <div className="dash-card__head">
                  <div>
                    <h2>Currency</h2>
                    <p className="dash-muted">Live rates · freelance handy</p>
                  </div>
                </div>
                {ratesError ? <p className="dash-note">{ratesError}</p> : null}
                <div className="dash-rates">
                  {CURRENCY_PAIRS.map((pair) => (
                    <button
                      key={pair.label}
                      type="button"
                      className={`dash-rate ${convertPair.to === pair.to ? 'is-active' : ''}`}
                      onClick={() => setConvertPair(pair)}
                    >
                      <span>{pair.label}</span>
                      <strong>{rates[pair.to] ? rates[pair.to].toFixed(4) : '…'}</strong>
                    </button>
                  ))}
                </div>
                <div className="dash-converter">
                  <label>
                    Amount ({convertDir === 'from' ? 'INR' : convertPair.to})
                    <input
                      value={convertAmount}
                      onChange={(e) => setConvertAmount(e.target.value)}
                      inputMode="decimal"
                    />
                  </label>
                  <div className="dash-converter__actions">
                    <button
                      type="button"
                      className="dash-btn dash-btn--ghost"
                      onClick={() => setConvertDir((d) => (d === 'from' ? 'to' : 'from'))}
                    >
                      Swap {convertDir === 'from' ? `INR → ${convertPair.to}` : `${convertPair.to} → INR`}
                    </button>
                  </div>
                  <div className="dash-converter__out">
                    <span>Result</span>
                    <strong>
                      {convertResult
                        ? `${convertResult.value} ${convertResult.unit}`
                        : 'Enter an amount'}
                    </strong>
                    {convertResult ? <p className="dash-converter__label">{convertResult.label}</p> : null}
                  </div>
                </div>
              </section>
            )}

            {/* CALCULATOR */}
            {(!filteredHint || filteredHint.includes('calc') || filteredHint.includes('gst')) && (
              <section id="dash-calculator" className="dash-card dash-calc">
                <div className="dash-card__head">
                  <div>
                    <h2>Quick Calculator</h2>
                    <p className="dash-muted">Percentage · GST · arithmetic</p>
                  </div>
                </div>
                <div className="dash-calc__screen" aria-live="polite">
                  <div className="dash-calc__expr">{calcExpr || 'Ready'}</div>
                  <div className="dash-calc__display">{calcDisplay}</div>
                </div>
                <div className="dash-calc__pad">
                  <div className="dash-calc__row">
                    <button type="button" className="dash-calc__key is-clear" onClick={() => calcInput('C')}>C</button>
                    <button type="button" className="dash-calc__key is-util" onClick={() => calcInput('⌫')}>⌫</button>
                    <button type="button" className="dash-calc__key is-util" onClick={() => calcInput('%')}>%</button>
                    <button type="button" className="dash-calc__key is-op" onClick={() => calcInput('÷')}>÷</button>
                  </div>
                  <div className="dash-calc__row">
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('7')}>7</button>
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('8')}>8</button>
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('9')}>9</button>
                    <button type="button" className="dash-calc__key is-op" onClick={() => calcInput('×')}>×</button>
                  </div>
                  <div className="dash-calc__row">
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('4')}>4</button>
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('5')}>5</button>
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('6')}>6</button>
                    <button type="button" className="dash-calc__key is-op" onClick={() => calcInput('-')}>−</button>
                  </div>
                  <div className="dash-calc__row">
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('1')}>1</button>
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('2')}>2</button>
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('3')}>3</button>
                    <button type="button" className="dash-calc__key is-op" onClick={() => calcInput('+')}>+</button>
                  </div>
                  <div className="dash-calc__row">
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('0')}>0</button>
                    <button type="button" className="dash-calc__key" onClick={() => calcInput('.')}>.</button>
                    <button type="button" className="dash-calc__key is-util" onClick={() => calcInput('GST')}>GST</button>
                    <button type="button" className="dash-calc__key is-eq" onClick={() => calcInput('=')}>=</button>
                  </div>
                </div>
              </section>
            )}
          </div>
    </AdminShell>
  );
}

export default AdminDashboard;
