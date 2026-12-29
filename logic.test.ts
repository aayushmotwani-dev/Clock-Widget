import test from 'node:test';
import assert from 'node:assert/strict';
import { dueAlarms, formatTime, handAngles, snoozed } from './logic.ts';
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
