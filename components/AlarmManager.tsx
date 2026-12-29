import React, { useState } from 'react';
import { Alarm, AlarmSoundType } from '../types';
import { formatTime } from '../logic';
import { Icon } from './Icon';
import { Choice, Panel, Toggle } from './Panel';

interface AlarmManagerProps {
  alarms: Alarm[];
  onAdd: (time: string, label: string, sound: AlarmSoundType, repeatDays: number[]) => void;
  onRemove: (id: string) => void;
  onToggle: (id: string) => void;
  onPreview: (sound: AlarmSoundType) => void;
  onClose: () => void;
  is24Hour: boolean;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const repeatText = (days: number[]) =>
  days.length === 0 ? 'Once' : days.length === 7 ? 'Every day' : days.map(d => DAYS[d]).join(' ');

export const AlarmManager: React.FC<AlarmManagerProps> = ({ alarms, onAdd, onRemove, onToggle, onPreview, onClose, is24Hour }) => {
  const [time, setTime] = useState('');
  const [label, setLabel] = useState('');
  const [sound, setSound] = useState<AlarmSoundType>('digital');
  const [days, setDays] = useState<number[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!time) return;
    onAdd(time, label, sound, days);
    setTime('');
    setLabel('');
    setDays([]);
    setIsAdding(false);
  };
  const toggleDay = (day: number) => setDays(d => (d.includes(day) ? d.filter(x => x !== day) : [...d, day].sort()));

  return (
    <Panel title="Alarms" onClose={onClose}>
      {alarms.length === 0 && !isAdding && <p className="empty">No alarms set.<br /><small>Wake up to something new.</small></p>}

      <ul className="alarms">
        {alarms.map(alarm => (
          <li key={alarm.id} className={alarm.isActive ? '' : 'off'}>
            <div>
              <strong>{formatTime(+alarm.time.slice(0, 2), +alarm.time.slice(3), is24Hour)}</strong>
              <span>{alarm.label || 'Alarm'}, {alarm.isSnooze ? 'Snoozed' : repeatText(alarm.repeatDays)}</span>
            </div>
            <Toggle label={`Alarm ${alarm.time} ${alarm.label}`} checked={alarm.isActive} onChange={() => onToggle(alarm.id)} />
            <button type="button" className="round-btn" aria-label={`Delete alarm ${alarm.time} ${alarm.label}`} onClick={() => onRemove(alarm.id)}><Icon name="bin" /></button>
          </li>
        ))}
      </ul>

      {isAdding && (
        <form onSubmit={submit}>
          <input type="time" aria-label="Alarm time" className="time-input" value={time} onChange={e => setTime(e.target.value)} required autoFocus />
          <input type="text" aria-label="Alarm label" placeholder="Label (optional)" maxLength={60} value={label} onChange={e => setLabel(e.target.value)} />
          <div className="field"><span>Repeat</span>
            <div className="days">{DAYS.map((d, i) => <button key={d} type="button" aria-label={d} aria-pressed={days.includes(i)} onClick={() => toggleDay(i)}>{d[0]}</button>)}</div>
          </div>
          <div className="field"><span>Sound</span>
            <Choice label="Sound" options={[['digital', 'Digital'], ['classic', 'Classic'], ['gentle', 'Gentle']]} value={sound} onChange={s => { setSound(s); onPreview(s); }} />
          </div>
          <button type="submit" className="main-btn">Save Alarm</button>
        </form>
      )}
      <button type="button" className={isAdding ? 'text-btn' : 'main-btn'} onClick={() => setIsAdding(!isAdding)}>{isAdding ? 'Cancel' : <><Icon name="plus" /> New Alarm</>}</button>
      <p className="note">Alarms ring while this page is open.</p>
    </Panel>
  );
};
