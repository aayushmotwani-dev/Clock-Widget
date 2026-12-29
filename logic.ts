import type { Alarm } from './types';

const pad = (n: number) => n.toString().padStart(2, '0');
const MINUTE = 60_000;

// "21:05" or "9:05 PM"
export const formatTime = (hours: number, minutes: number, is24Hour: boolean): string =>
  is24Hour ? `${pad(hours)}:${pad(minutes)}` : `${hours % 12 || 12}:${pad(minutes)} ${hours >= 12 ? 'PM' : 'AM'}`;

// Alarms due after `from`, up to and including `to`. Browsers slow the timers of background tabs down
// and stop them while the computer sleeps, so more than one minute can pass between two calls.
// Alarms missed by more than 10 minutes stay silent.
export const dueAlarms = (alarms: Alarm[], from: Date, to: Date): Alarm[] => {
  const last = Math.floor(to.getTime() / MINUTE);
  const first = Math.max(Math.floor(from.getTime() / MINUTE) + 1, last - 9);
  const due: Alarm[] = [];
  for (let m = first; m <= last; m++) {
    const at = new Date(m * MINUTE);
    const hhmm = `${pad(at.getHours())}:${pad(at.getMinutes())}`;
    for (const a of alarms) {
      const today = a.repeatDays.length === 0 || a.repeatDays.includes(at.getDay());
      if (a.isActive && a.time === hhmm && today && !due.includes(a)) due.push(a);
    }
  }
  return due;
};

// Minutes after midnight of the alarm that rings next, or null
export const nextAlarm = (alarms: Alarm[], now: Date): number | null => {
  const at = now.getDay() * 1440 + now.getHours() * 60 + now.getMinutes();
  let best = Infinity, minutes: number | null = null;
  for (const a of alarms.filter(x => x.isActive)) {
    const [h, m] = a.time.split(':').map(Number);
    for (const day of a.repeatDays.length ? a.repeatDays : [0, 1, 2, 3, 4, 5, 6]) {
      const wait = (day * 1440 + h * 60 + m - at + 10080) % 10080 || (a.repeatDays.length ? 10080 : 1440);
      if (wait < best) { best = wait; minutes = h * 60 + m; }
    }
  }
  return minutes;
};

// How far the dial is away from the real time: "2 h 10 min ahead", "3 days back"
export const shiftText = (ms: number): string => {
  const total = Math.round(Math.abs(ms) / 1000);
  if (!total) return '';
  const days = Math.floor(total / 86400), h = Math.floor(total / 3600) % 24, m = Math.floor(total / 60) % 60;
  const parts = [days && `${days} ${days === 1 ? 'day' : 'days'}`, h && `${h} h`, m && `${m} min`].filter(Boolean).slice(0, 2);
  return `${parts.join(' ') || `${total} s`} ${ms < 0 ? 'back' : 'ahead'}`;
};

export const snoozed = (alarm: Alarm, now: Date): Alarm => {
  const at = new Date(now.getTime() + alarm.snoozeDuration * MINUTE);
  return { ...alarm, id: `${alarm.id}-snooze`, time: `${pad(at.getHours())}:${pad(at.getMinutes())}`, isActive: true, repeatDays: [], isSnooze: true };
};

// Hand angles that keep growing. With angles from 0 to 360 the hands would sweep
// backwards through the whole dial when they pass 12.
const dayStart = new Date();
dayStart.setHours(0, 0, 0, 0);
export const handAngles = (now: Date, start: Date = dayStart) => {
  const zoneShift = (start.getTimezoneOffset() - now.getTimezoneOffset()) * MINUTE;
  const seconds = Math.floor((now.getTime() - start.getTime() + zoneShift) / 1000);
  return { second: seconds * 6, minute: seconds / 10, hour: seconds / 120 };
};

const DAY = 86_400_000;
const rad = Math.PI / 180;

// Age of the moon as a fraction: 0 is new moon, 0.5 is full moon. Uses the average length of a lunar month,
// so it can be off by about half a day.
export const moonPhase = (now: Date): number => {
  const age = (now.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / DAY / 29.530588853;
  return age - Math.floor(age);
};

export const dayOfYear = (now: Date): number =>
  Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / DAY);

// The place on Earth where the sun is straight overhead, in degrees. Accurate to about half a degree.
export const subsolarPoint = (now: Date) => {
  const d = now.getTime() / DAY - 10957.5; // days since 1 January 2000, 12:00 UTC
  const anomaly = (357.529 + 0.98560028 * d) * rad;
  const mean = 280.459 + 0.98564736 * d;
  const ecliptic = (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * rad;
  const tilt = 23.439 * rad;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic)) / rad;
  const sidereal = 280.46062 + 360.98564737 * d;
  const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
  return { lat: Math.asin(Math.sin(tilt) * Math.sin(ecliptic)) / rad, lon: wrap(ascension - sidereal) };
};

export const isDaylight = (lat: number, lon: number, sun: { lat: number; lon: number }): boolean =>
  Math.sin(lat * rad) * Math.sin(sun.lat * rad) + Math.cos(lat * rad) * Math.cos(sun.lat * rad) * Math.cos((lon - sun.lon) * rad) > 0;

// Old Indian units: a day has 60 ghati of 24 minutes, a ghati has 60 pal of 24 seconds.
// The day began at sunrise. The app does not know where you are, so it counts from 6:00.
export const ghati = (now: Date) => {
  const pal = Math.floor((((now.getHours() + 18) % 24) * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 24);
  return { ghati: Math.floor(pal / 60), pal: pal % 60, total: pal / 60 };
};

// The twelve double hours of old China. The first one is around midnight, from 23:00 to 1:00.
export const doubleHour = (now: Date): number => Math.floor(((now.getHours() + 1) % 24) / 2);

const WORDS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'quarter', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const minuteWords = (m: number) => (m < 20 ? WORDS[m] : m === 20 ? 'twenty' : `twenty-${WORDS[m - 20]}`);

// The time as a sentence in three parts: 'It is', 'half past three', 'in the afternoon.'
export const timeInWords = (hours: number, minutes: number): [string, string, string] => {
  const next = minutes > 30 ? 1 : 0;
  const h = (hours + next) % 24;
  const part = h < 5 || h >= 21 ? 'at night.' : h < 12 ? 'in the morning.' : h < 17 ? 'in the afternoon.' : 'in the evening.';
  if (minutes === 0) return h === 0 ? ['It is', 'midnight', 'exactly.'] : h === 12 ? ['It is', 'noon', 'exactly.'] : ['It is', `${WORDS[h % 12]} o’clock`, part];
  const hour = h === 0 ? 'midnight.' : h === 12 ? 'noon.' : WORDS[h % 12];
  const m = next ? 60 - minutes : minutes;
  const amount = m === 30 ? 'half' : m === 15 ? 'a quarter' : m % 5 === 0 ? minuteWords(m) : `${minuteWords(m)} minute${m === 1 ? '' : 's'}`;
  return ['It is', `${amount} ${next ? 'to' : 'past'} ${hour}`, h === 0 || h === 12 ? '' : part];
};

const KANJI = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
// 42 becomes 四十二
export const kanjiNumber = (n: number): string =>
  n < 10 ? KANJI[n] : `${n < 20 ? '' : KANJI[Math.floor(n / 10)]}十${n % 10 ? KANJI[n % 10] : ''}`;

export const devanagari = (text: string | number): string => String(text).replace(/\d/g, d => String.fromCharCode(0x966 + +d));

// 83.4 seconds becomes "01:23.4"
export const stopwatchText = (ms: number): string =>
  `${pad(Math.floor(ms / MINUTE))}:${pad(Math.floor(ms / 1000) % 60)}.${Math.floor(ms / 100) % 10}`;
