const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function greetingForHour(hour) {
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
}

export function dayProgress(now = new Date()) {
  const start = startOfDay(now).getTime();
  const end = endOfDay(now).getTime();
  return Math.min(100, Math.max(0, ((now.getTime() - start) / (end - start)) * 100));
}

export function weekProgress(now = new Date()) {
  const day = (now.getDay() + 6) % 7; // Mon=0
  const start = startOfDay(now);
  start.setDate(start.getDate() - day);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
}

export function monthProgress(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
}

export function yearProgress(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 1);
  const end = new Date(now.getFullYear() + 1, 0, 1);
  return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
}

export function daysRemainingInYear(now = new Date()) {
  const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
  return Math.max(0, Math.ceil((end - now) / 86400000));
}

export function daysUntilNextMonth(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return Math.max(0, Math.ceil((next - startOfDay(now)) / 86400000));
}

export function daysUntil(target, now = new Date()) {
  if (!target) return null;
  const t = startOfDay(new Date(target));
  return Math.ceil((t - startOfDay(now)) / 86400000);
}

export function weekNumber(now = new Date()) {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

export function currentQuarter(now = new Date()) {
  return Math.floor(now.getMonth() / 3) + 1;
}

export function currentSeason(now = new Date(), hemisphere = 'north') {
  const m = now.getMonth();
  const seasons =
    hemisphere === 'south'
      ? ['Summer', 'Autumn', 'Winter', 'Spring']
      : ['Winter', 'Spring', 'Summer', 'Autumn'];
  if (m < 2 || m === 11) return seasons[0];
  if (m < 5) return seasons[1];
  if (m < 8) return seasons[2];
  return seasons[3];
}

export function formatDateLong(now = new Date()) {
  return `${WEEKDAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
}

export function formatTime(now = new Date()) {
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function getMonthMatrix(year, month) {
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startPad; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function timeInZone(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).formatToParts(now);

  const map = Object.fromEntries(parts.filter((p) => p.type !== 'literal').map((p) => [p.type, p.value]));
  const hour = Number(map.hour);
  const isDay = hour >= 6 && hour < 18;
  return {
    time: `${map.hour}:${map.minute}:${map.second}`,
    date: `${map.weekday} ${map.day} ${map.month}`,
    hour,
    isDay,
  };
}

export function hourDiffFromLocal(timeZone, now = new Date()) {
  const local = now.getTime();
  const here = new Date(now.toLocaleString('en-US', { timeZone }));
  const localDate = new Date(now.toLocaleString('en-US'));
  return Math.round((here - localDate) / 3600000);
}

export { WEEKDAYS, MONTHS };
