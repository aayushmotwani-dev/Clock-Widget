import React from 'react';
import { ClockSettings } from '../types';
import { Choice, Panel, Toggle } from './Panel';

const COLORS: [string, string | null][] = [
  ['Default', null], ['White', '#ffffff'], ['Red', '#ef4444'], ['Orange', '#f97316'], ['Amber', '#f59e0b'],
  ['Green', '#22c55e'], ['Blue', '#3b82f6'], ['Purple', '#a855f7'], ['Pink', '#ec4899'],
];

const Colors: React.FC<{ label: string; selected: string | null; onSelect: (c: string | null) => void }> = ({ label, selected, onSelect }) => (
  <div className="colors" role="group" aria-label={label}>
    {COLORS.map(([name, value]) => (
      <button key={name} type="button" title={name} aria-label={name} aria-pressed={selected === value} onClick={() => onSelect(value)} className={value ? '' : 'auto'} style={{ '--dot': value ?? 'var(--accent)' } as React.CSSProperties}><i /></button>
    ))}
  </div>
);

const Range: React.FC<{ label: string; value: number; max: number; onChange: (v: number) => void }> = ({ label, value, max, onChange }) => (
  <label className="range">
    <span>{label}</span><b aria-hidden="true">{Math.round(value * 100)}%</b>
    <input type="range" aria-valuetext={`${Math.round(value * 100)}%`} min="0.5" max={max} step="0.05" value={value} style={{ '--fill': `${((value - 0.5) / (max - 0.5)) * 100}%` } as React.CSSProperties} onChange={e => onChange(parseFloat(e.target.value))} />
  </label>
);

const Row: React.FC<{ label: string; checked: boolean; onChange: (v: boolean) => void }> = ({ label, checked, onChange }) => (
  <div className="row"><span>{label}</span><Toggle label={label} checked={checked} onChange={onChange} /></div>
);

export const SettingsMenu: React.FC<{ settings: ClockSettings; onChange: (change: Partial<ClockSettings>) => void; onClose: () => void }> = ({ settings: s, onChange, onClose }) => (
  <Panel title="Settings" onClose={onClose}>
    <section>
      <Row label="24-Hour Clock" checked={s.is24Hour} onChange={is24Hour => onChange({ is24Hour })} />
      <Row label="Show Seconds" checked={s.showSeconds} onChange={showSeconds => onChange({ showSeconds })} />
      <Row label="Show Date" checked={s.showDate} onChange={showDate => onChange({ showDate })} />
      <Row label="Clicks of Keys and Crowns" checked={s.sounds} onChange={sounds => onChange({ sounds })} />
    </section>
    <section>
      <h3>Appearance</h3>
      <Range label="Base Scale" value={s.scale} max={1.5} onChange={scale => onChange({ scale })} />
      <div className="field"><span>Accent Color</span><Colors label="Accent color" selected={s.customColor} onSelect={customColor => onChange({ customColor })} /></div>
    </section>
    <section>
      <h3>Widget Mode</h3>
      <Row label="Own size and color" checked={s.enableWidgetOverrides} onChange={enableWidgetOverrides => onChange({ enableWidgetOverrides })} />
      <p className="note">Automatically switch to these settings when entering frameless Widget Mode.</p>
      {s.enableWidgetOverrides && <>
        <Range label="Widget Scale" value={s.widgetScale} max={2} onChange={widgetScale => onChange({ widgetScale })} />
        <div className="field"><span>Widget Color</span><Colors label="Widget color" selected={s.widgetColor} onSelect={widgetColor => onChange({ widgetColor })} /></div>
      </>}
    </section>
    <section>
      <h3>Alarms</h3>
      <div className="field"><span>Default Snooze (Minutes)</span>
        <Choice label="Default snooze" options={[[5, '5'], [10, '10'], [15, '15']]} value={s.defaultSnoozeMinutes} onChange={defaultSnoozeMinutes => onChange({ defaultSnoozeMinutes })} />
      </div>
    </section>
    <footer>ChronoVerse Build 2.0, Liquid Engine</footer>
  </Panel>
);
