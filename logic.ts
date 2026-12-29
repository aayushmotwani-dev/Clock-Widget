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
