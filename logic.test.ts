import test from 'node:test';
import assert from 'node:assert/strict';
import { dayOfYear, devanagari, doubleHour, dueAlarms, formatTime, ghati, handAngles, isDaylight, kanjiNumber, moonPhase, nextAlarm, shiftText, snoozed, stopwatchText, subsolarPoint, timeInWords } from './logic.ts';
import type { Alarm } from './types.ts';

const alarm = (time: string, extra: Partial<Alarm> = {}): Alarm =>
  ({ id: time, time, label: 'Tea', isActive: true, sound: 'gentle', repeatDays: [], snoozeDuration: 5, ...extra });
const at = (hms: string, day = 29) => new Date(`2026-12-${day}T${hms}`); // the 29th is a Tuesday
const ids = (list: Alarm[]) => list.map(a => a.id);

test('an alarm is due once, when its minute starts', () => {
  const a = [alarm('21:48')];
  assert.deepEqual(ids(dueAlarms(a, at('21:47:58'), at('21:47:59'))), []);
  assert.deepEqual(ids(dueAlarms(a, at('21:47:59'), at('21:48:00'))), ['21:48']);
  assert.deepEqual(ids(dueAlarms(a, at('21:48:00'), at('21:48:01'))), []);
});

test('all alarms of the same minute are due', () => {
  assert.equal(dueAlarms([alarm('21:48'), alarm('21:48', { id: 'b' })], at('21:47:59'), at('21:48:00')).length, 2);
});

test('a slow background tab does not skip an alarm, a long sleep does', () => {
  assert.equal(dueAlarms([alarm('21:48')], at('21:47:30'), at('21:50:10')).length, 1);
  assert.equal(dueAlarms([alarm('21:48')], at('21:00:00'), at('23:00:00')).length, 0);
});

test('switched off alarms and other weekdays stay silent', () => {
  assert.equal(dueAlarms([alarm('21:48', { isActive: false })], at('21:47:59'), at('21:48:00')).length, 0);
  assert.equal(dueAlarms([alarm('21:48', { repeatDays: [3] })], at('21:47:59'), at('21:48:00')).length, 0);
  assert.equal(dueAlarms([alarm('21:48', { repeatDays: [2] })], at('21:47:59'), at('21:48:00')).length, 1);
});

test('snooze uses the duration of the alarm and passes midnight', () => {
  assert.equal(snoozed(alarm('21:48', { snoozeDuration: 15 }), at('21:48:20')).time, '22:03');
  assert.equal(snoozed(alarm('23:58'), at('23:58:05')).time, '00:03');
  assert.deepEqual(snoozed(alarm('07:00', { repeatDays: [1, 2] }), at('07:00:00')).repeatDays, []);
});

test('12-hour and 24-hour text', () => {
  assert.equal(formatTime(0, 5, false), '12:05 AM');
  assert.equal(formatTime(12, 0, false), '12:00 PM');
  assert.equal(formatTime(21, 5, false), '9:05 PM');
  assert.equal(formatTime(9, 5, true), '09:05');
});

test('the hands point to the right place and never turn back', () => {
  const start = at('00:00:00');
  const three = handAngles(at('15:00:00'), start);
  assert.deepEqual([three.second % 360, three.minute % 360, three.hour % 360], [0, 0, 90]);
  const before = handAngles(at('23:59:59'), start), after = handAngles(at('00:00:00', 30), start);
  assert.ok(after.second - before.second === 6 && after.minute > before.minute && after.hour > before.hour);
});

test('the moon phase matches known new and full moons', () => {
  const near = (iso: string, phase: number) => {
    const off = Math.abs(moonPhase(new Date(iso)) - phase);
    assert.ok(Math.min(off, 1 - off) < 0.03, `${iso} is ${moonPhase(new Date(iso))}`);
  };
  near('2024-04-08T18:21:00Z', 0); // new moon, a solar eclipse
  near('2025-03-14T06:55:00Z', 0.5); // full moon, a lunar eclipse
});

test('the sun stands where it should', () => {
  assert.ok(Math.abs(subsolarPoint(new Date('2026-06-21T12:00:00Z')).lat - 23.44) < 0.1);
  assert.ok(Math.abs(subsolarPoint(new Date('2026-12-21T12:00:00Z')).lat + 23.44) < 0.1);
  const noon = subsolarPoint(new Date('2026-04-15T12:00:00Z')); // clock and sun agree in the middle of April
  assert.ok(Math.abs(noon.lon) < 0.5, `longitude ${noon.lon}`);
  assert.equal(isDaylight(28.6, 77.2, noon), true); // Delhi, half past five in the afternoon
  assert.equal(isDaylight(-33.9, 151.2, noon), false); // Sydney, ten at night
});

test('ghati and pal count from six in the morning', () => {
  assert.deepEqual({ ...ghati(at('06:00:00')) }, { ghati: 0, pal: 0, total: 0 });
  assert.equal(ghati(at('12:00:00')).ghati, 15);
  const last = ghati(at('05:59:59'));
  assert.deepEqual([last.ghati, last.pal], [59, 59]);
});

test('the first double hour is around midnight', () => {
  assert.deepEqual(['23:00:00', '00:59:00', '01:00:00', '12:00:00', '22:59:00'].map(t => doubleHour(at(t))), [0, 0, 1, 6, 11]);
});

test('the time in words', () => {
  const say = (h: number, m: number) => timeInWords(h, m).join(' ').trim();
  assert.equal(say(15, 38), 'It is twenty-two minutes to four in the afternoon.');
  assert.equal(say(9, 15), 'It is a quarter past nine in the morning.');
  assert.equal(say(20, 30), 'It is half past eight in the evening.');
  assert.equal(say(4, 59), 'It is one minute to five in the morning.');
  assert.equal(say(0, 0), 'It is midnight exactly.');
  assert.equal(say(23, 45), 'It is a quarter to midnight.');
  assert.equal(say(12, 5), 'It is five past noon.');
  assert.equal(say(7, 0), 'It is seven o’clock in the morning.');
});

test('numbers in other scripts and the stopwatch', () => {
  assert.deepEqual([0, 10, 12, 40, 59].map(kanjiNumber), ['〇', '十', '十二', '四十', '五十九']);
  assert.equal(devanagari('15:42'), '१५:४२');
  assert.equal(stopwatchText(83_456), '01:23.4');
  assert.equal(dayOfYear(at('23:59:59', 31)), 365);
});

test('the alarm hand points to the alarm that rings next', () => {
  assert.equal(nextAlarm([], at('12:00:00')), null);
  assert.equal(nextAlarm([alarm('07:30', { isActive: false })], at('12:00:00')), null);
  assert.equal(nextAlarm([alarm('07:30'), alarm('18:00')], at('12:00:00')), 18 * 60);
  assert.equal(nextAlarm([alarm('07:30'), alarm('18:00')], at('19:00:00')), 7 * 60 + 30);
  assert.equal(nextAlarm([alarm('13:00', { repeatDays: [1] }), alarm('11:00')], at('12:00:00')), 11 * 60); // Monday is six days away
  assert.equal(nextAlarm([alarm('12:00'), alarm('12:01')], at('12:00:30')), 12 * 60 + 1);
});

test('the distance to the real time is written out', () => {
  const MIN = 60_000;
  assert.equal(shiftText(0), '');
  assert.equal(shiftText(130 * MIN), '2 h 10 min ahead');
  assert.equal(shiftText(-90 * MIN), '1 h 30 min back');
  assert.equal(shiftText(15_000), '15 s ahead');
  assert.equal(shiftText(-24 * 60 * MIN), '1 day back');
  assert.equal(shiftText(49 * 60 * MIN), '2 days 1 h ahead');
});
