import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTime } from './hooks/useTime';
import { useAlarms } from './hooks/useAlarms';
import { useStored } from './hooks/useStored';
import { useWind, Wind } from './hooks/useWind';
import { formatTime, nextAlarm, shiftText } from './logic';
import { sounds } from './sounds';
import { Face, FACES } from './faces';
import { ClockSettings, QuoteData } from './types';
import { AlarmManager } from './components/AlarmManager';
import { SettingsMenu } from './components/SettingsMenu';
import { Icon } from './components/Icon';
import { getCulturalQuote } from './services/geminiService';

const CATEGORIES = [...new Set(FACES.map(f => f.category))];
const WITH_QUOTE = ['apple', 'microsoft', 'washi', 'japan', 'india', 'jali', 'china'];

const Clock: React.FC<{ face: Face; now: Date; settings: ClockSettings; color: string | null; mini?: boolean; onChange?: (change: Partial<ClockSettings>) => void; wind?: Wind; alarm?: number | null; onAlarm?: () => void }> = ({ face, now, settings, color, mini, ...rest }) => {
  const dark = settings.themeMode === 'dark';
  return (
    <div className={`face ${face.id} ${face.watch ? 'watch' : ''} ${dark ? 'dark' : 'light'}`} style={{ '--ratio': face.ratio, '--accent': color ?? face.accent[dark ? 1 : 0] } as React.CSSProperties}>
      <face.View {...{ now, settings, dark, mini, ...rest }} />
    </div>
  );
};

// The strip of small live clocks. They only change once a minute.
const Strip = React.memo(({ current, minute, settings, onPick }: { current: string; minute: number; settings: ClockSettings; onPick: (id: string) => void }) => {
  const box = useRef<HTMLElement>(null);
  const now = useMemo(() => new Date(minute * 60000), [minute]);
  const quiet = useMemo(() => ({ ...settings, showSeconds: false, showDate: false }), [settings]);
  const first = useRef(true);

  useEffect(() => {
    box.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: first.current ? 'instant' : 'smooth' });
    first.current = false;
  }, [current]);

  // A mouse wheel scrolls up and down, the strip only goes sideways
  useEffect(() => {
    const el = box.current!;
    const wheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);

  return (
    <nav className="strip" aria-label="Clock faces" ref={box}>
      {CATEGORIES.map(category => (
        <div className="group" key={category}>
          <h3>{category}</h3>
          <div>
            {FACES.filter(f => f.category === category).map(face => (
              <button key={face.id} type="button" aria-pressed={face.id === current} onClick={() => onPick(face.id)}>
                <span className="tile" style={{ background: face.backdrop[settings.themeMode === 'dark' ? 1 : 0] }}><Clock face={face} now={now} settings={quiet} color={null} mini /></span>
                <span className="tile-name">{face.name}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
});

// The big clock. Its crowns, knobs and wheels show another time for a moment.
const Main: React.FC<Omit<React.ComponentProps<typeof Clock>, 'mini' | 'wind'>> = ({ now, ...rest }) => {
  const wind = useWind();
  return <>
    <Clock {...rest} now={wind.shift ? new Date(now.getTime() + wind.shift) : now} wind={wind} />
    <p className="shifted" hidden={!wind.shift}>{shiftText(wind.shift)}</p>
  </>;
};

const App: React.FC = () => {
  const time = useTime();
  const [faceId, setFaceId] = useStored<string>('chrono_theme', 'swiss');
  const [settings, setSettings] = useStored<ClockSettings>('chrono_settings', {
    is24Hour: false,
    showSeconds: true,
    showDate: true,
    scale: 1,
    customColor: null,
    themeMode: 'dark',
    enableWidgetOverrides: false,
    widgetScale: 1.0,
    widgetColor: null,
    defaultSnoozeMinutes: 5,
    sounds: true,
  });
  const change = useCallback((c: Partial<ClockSettings>) => setSettings(s => ({ ...s, ...c })), []);
  sounds.on = settings.sounds;
  const [panel, setPanel] = useState<'alarms' | 'settings' | null>(null);
  const [isWidget, setIsWidget] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [shuffle, setShuffle] = useState<number | null>(null); // seconds, null is off
  const [showShuffle, setShowShuffle] = useState(false);
  const [customShuffle, setCustomShuffle] = useState('');

  const { alarms, addAlarm, removeAlarm, toggleAlarm, triggeredAlarm, dismissAlarm, snoozeAlarm, playAlarmSound } = useAlarms(time);
  const index = Math.max(0, FACES.findIndex(f => f.id === faceId));
  const face = FACES[index];
  const isDark = settings.themeMode === 'dark';
  const backdrop = face.backdrop[isDark ? 1 : 0];
  const own = isWidget && settings.enableWidgetOverrides;

  const step = useCallback((by: number) => setFaceId(FACES[(index + by + FACES.length) % FACES.length].id), [index]);
  const toggleMode = () => change({ themeMode: isDark ? 'light' : 'dark' });
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {});

  // The old backdrop stays below while the new one fades in
  const last = useRef(backdrop);
  const below = last.current;
  useEffect(() => {
    const timer = setTimeout(() => { last.current = backdrop; }, 700);
    return () => clearTimeout(timer);
  }, [backdrop]);

  // The description of the face stands in until a quote arrives, and stays when there is no Gemini key
  useEffect(() => {
    setQuote(null);
    if (!WITH_QUOTE.includes(face.id)) return;
    let current = true;
    getCulturalQuote(face.id).then(data => current && setQuote(data));
    return () => { current = false; };
  }, [face.id]);

  useEffect(() => {
    document.title = triggeredAlarm
      ? `Alarm: ${triggeredAlarm.label}`
      : `${formatTime(time.hours, time.minutes, settings.is24Hour)} · ChronoVerse`;
  }, [time.hours, time.minutes, settings.is24Hour, triggeredAlarm]);

  useEffect(() => {
    if (!shuffle || !isWidget) return;
    const timer = setInterval(() => step(1), shuffle * 1000);
    return () => clearInterval(timer);
  }, [shuffle, step, isWidget]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (triggeredAlarm || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') {
        if (showShuffle) setShowShuffle(false);
        else if (panel) setPanel(null);
        else setIsWidget(false);
        return;
      }
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'f') toggleFull();
      if (e.key === '1') setPanel(null);
      if (e.key === '2' && !isWidget) setPanel('alarms');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggeredAlarm, panel, showShuffle, isWidget, step]);

  // The control bar of Widget Mode shows up on every movement and hides after 3 seconds
  const hideBar = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wake = () => {
    if (!isWidget) return;
    setShowBar(true);
    clearTimeout(hideBar.current);
    hideBar.current = setTimeout(() => setShowBar(false), 3000);
  };
  useEffect(() => {
    wake();
    if (!isWidget) setShowShuffle(false);
    return () => clearTimeout(hideBar.current);
  }, [isWidget]);

  // Swipe over the clock to change it
  const swipe = useRef<[number, number] | null>(null);
  const endSwipe = (e: React.PointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  };

  const pickShuffle = (seconds: number | null) => { setShuffle(seconds); setShowShuffle(false); };
  const iconButton = (name: React.ComponentProps<typeof Icon>['name'], label: string, onClick: () => void, extra: React.ButtonHTMLAttributes<HTMLButtonElement> = {}) => (
    <button type="button" className="round-btn" aria-label={label} title={label} onClick={onClick} {...extra}><Icon name={name} /></button>
  );
  const modeLabel = isDark ? 'Light' : 'Dark';

  return (
    <div className={`app ${isDark || face.deep ? 'ink-light' : 'ink-dark'} ${isDark ? 'dark' : 'light'} ${isWidget ? 'widget' : ''} ${panel ? 'with-panel' : ''} ${isWidget && !showBar && !showShuffle && !panel ? 'idle' : ''}`}
      onPointerMove={wake} onPointerDown={wake} onKeyDown={wake}>
      <div className="backdrop" style={{ background: below }} />
      <div className="backdrop new" key={backdrop} style={{ background: backdrop }} />

      {!isWidget && (
        <header className="top">
          <h1>ChronoVerse</h1>
          <div className="actions">
            <button type="button" className="bar-btn" aria-label="Alarms" aria-expanded={panel === 'alarms'} onClick={() => setPanel(panel === 'alarms' ? null : 'alarms')}><Icon name="alarm" /><span>Alarms</span>{alarms.some(a => a.isActive) && <b aria-hidden="true" />}</button>
            <button type="button" className="bar-btn" aria-label={modeLabel} onClick={toggleMode}><Icon name={isDark ? 'sun' : 'moon'} /><span>{modeLabel}</span></button>
            <button type="button" className="bar-btn" aria-label="Settings" aria-expanded={panel === 'settings'} onClick={() => setPanel(panel === 'settings' ? null : 'settings')}><Icon name="sliders" /><span>Settings</span></button>
            <button type="button" className="bar-btn" aria-label="Widget Mode" onClick={() => { setPanel(null); setIsWidget(true); }}><Icon name="widget" /><span>Widget Mode</span></button>
          </div>
        </header>
      )}

      <main className="stage" role="timer" aria-label={`${face.name}, ${formatTime(time.hours, time.minutes, settings.is24Hour)}`}
        onPointerDown={e => { swipe.current = [e.clientX, e.clientY]; }} onPointerUp={endSwipe} onPointerCancel={() => { swipe.current = null; }}>
        <div className="size" style={{ transform: `scale(${own ? settings.widgetScale : settings.scale})` }}>
          <Main key={face.id} face={face} now={time.rawDate} settings={settings} color={own ? settings.widgetColor : settings.customColor} onChange={change} alarm={nextAlarm(alarms, time.rawDate)} onAlarm={() => setPanel(panel === 'alarms' ? null : 'alarms')} />
        </div>
      </main>

      {!isWidget && <>
        <div className="caption">
          {iconButton('prev', 'Previous clock', () => step(-1))}
          <div key={face.id}>
            <h2>{face.name}</h2>
            <p>{quote ? <>“{quote.text}” {quote.author}</> : face.description}{face.hint && <span> {face.hint}</span>}</p>
          </div>
          {iconButton('next', 'Next clock', () => step(1))}
        </div>
        <Strip current={face.id} minute={Math.floor(time.rawDate.getTime() / 60000)} settings={settings} onPick={setFaceId} />
      </>}

      {isWidget && (
        <div className="widget-bar">
          {iconButton('prev', 'Prev', () => step(-1))}
          <button type="button" className="round-btn" aria-label="Shuffle" title="Shuffle" aria-expanded={showShuffle} onClick={() => setShowShuffle(!showShuffle)}>{shuffle ? <small>{shuffle}s</small> : <Icon name="shuffle" />}</button>
          {iconButton('next', 'Next', () => step(1))}
          {iconButton(isDark ? 'sun' : 'moon', modeLabel, toggleMode)}
          {iconButton('sliders', 'Settings', () => setPanel(panel ? null : 'settings'))}
          {document.fullscreenEnabled && iconButton('full', 'Full screen', toggleFull)}
          <button type="button" className="exit" onClick={() => { setPanel(null); setIsWidget(false); }}>Exit</button>
          {showShuffle && (
            <div className="shuffle" role="group" aria-label="Shuffle Interval">
              <span>Shuffle Interval</span>
              <div className="choice">{[5, 10, 30, 60].map(sec => <button key={sec} type="button" aria-pressed={shuffle === sec} onClick={() => pickShuffle(sec)}>{sec}s</button>)}</div>
              <form onSubmit={e => { e.preventDefault(); pickShuffle(Math.min(999, Math.max(1, parseInt(customShuffle) || 10))); }}>
                <input type="number" min="1" max="999" aria-label="Seconds" placeholder="Custom" value={customShuffle} onChange={e => setCustomShuffle(e.target.value)} />
                <button type="submit" className="main-btn">Set</button>
              </form>
              {shuffle && <button type="button" className="text-btn" onClick={() => pickShuffle(null)}>Stop Shuffle</button>}
            </div>
          )}
        </div>
      )}

      {panel === 'alarms' && <AlarmManager alarms={alarms} onAdd={(t, label, sound, days) => addAlarm(t, label, sound, days, settings.defaultSnoozeMinutes)} onRemove={removeAlarm} onToggle={toggleAlarm} onPreview={playAlarmSound} onClose={() => setPanel(null)} is24Hour={settings.is24Hour} />}
      {panel === 'settings' && <SettingsMenu settings={settings} onChange={change} onClose={() => setPanel(null)} />}

      {triggeredAlarm && (
        <div className="ring" role="alertdialog" aria-modal="true" aria-label={`Alarm: ${triggeredAlarm.label}`}>
          <div>
            <p>{triggeredAlarm.label || 'Time is up'}</p>
            <strong>{formatTime(time.hours, time.minutes, settings.is24Hour)}</strong>
            <button type="button" key={triggeredAlarm.id} autoFocus className="main-btn" onClick={dismissAlarm}>Dismiss</button>
            <button type="button" className="text-btn" onClick={snoozeAlarm}>Snooze</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
