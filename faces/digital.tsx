import React, { useRef } from 'react';
import { dayOfYear, isDaylight, stopwatchText, subsolarPoint } from '../logic';
import { Crown, FaceProps, Hand, Key, Layer, Photo, Segments, ampm, angles, clockText, day, hours, pad, partUrl, Wheel, useStopwatch } from './kit';
import { PARTS } from './parts';
import { WORLD } from './world';

// One card of the flip clock. The upper half of the old number falls down and becomes the lower half of the new one.
const Card: React.FC<{ value: string; note?: string; wide?: boolean; mini?: boolean }> = ({ value, note, wide, mini }) => {
  const seen = useRef({ value, before: value });
  if (seen.current.value !== value) seen.current = { value, before: seen.current.value };
  const { before } = seen.current;
  const half = (side: 'upper' | 'lower', text: string, extra = '') => <div className={`half ${side} ${extra}`}><span>{text}</span></div>;
  return (
    <div className={`card ${wide ? 'wide' : ''}`}>
      {half('upper', value)}
      {half('lower', before)}
      {!mini && before !== value && <React.Fragment key={value}>{half('upper', before, 'fall')}{half('lower', value, 'land')}</React.Fragment>}
      {(mini || before === value) && half('lower', value)}
      {note && <em>{note}</em>}
    </div>
  );
};

export const Flip: React.FC<FaceProps> = ({ now, settings: s, dark, mini, wind }) => (
  <>
    <Photo name="flip" {...{ dark, mini }} />
    {wind && <Crown name="flip" part="wheel" label="Turn the wheel to flip the cards" of={[380, 212.8]} x={182} y={0} w={22} h={56} {...{ dark, now, wind }} />}
    <div className="layer flip">
      <Card value={pad(hours(now, s))} note={s.is24Hour ? undefined : ampm(now)} wide={!s.showSeconds} mini={mini} />
      <Card value={pad(now.getMinutes())} note={s.showDate ? day(now, { weekday: 'short', day: 'numeric', month: 'short' }) : undefined} wide={!s.showSeconds} mini={mini} />
      {s.showSeconds && <Card value={pad(now.getSeconds())} mini={mini} />}
    </div>
  </>
);

export const Nixie: React.FC<FaceProps> = ({ now, settings: s, dark, mini, onChange }) => {
  const text = pad(hours(now, s)) + pad(now.getMinutes()) + (s.showSeconds ? pad(now.getSeconds()) : '  ');
  const digit = (c: string, i: number, className: string) => (
    <text key={`${i}${c}`} className={className} textAnchor="middle" transform={`translate(${[-142, -93, -24.5, 24.5, 93, 142][i]} 22.5) scale(1 1.42)`}>{c}</text>
  );
  return (
    <>
      <Photo name="nixie" {...{ dark, mini }} />
      <Layer w={370} h={185} className="nixie">
        <defs>
          <radialGradient id="tube"><stop offset="0" stopColor="#ff7a2a" stopOpacity=".5" /><stop offset=".55" stopColor="#ff4a10" stopOpacity=".16" /><stop offset="1" stopColor="#ff4a10" stopOpacity="0" /></radialGradient>
        </defs>
        {[...text].map((c, i) => c !== ' ' && <ellipse key={i} cx={[-142, -93, -24.5, 24.5, 93, 142][i]} cy="-3" rx="27" ry="48" fill="url(#tube)" />)}
        {[...text].map((_, i) => digit('8', i, 'ghost'))}
        {[...text].map((c, i) => digit(c, i, 'halo'))}
        {[...text].map((c, i) => digit(c, i, 'lit'))}
        {(s.showSeconds ? [-59, 59] : [-59]).flatMap(x => [-16, 16].map(y => <g key={`${x}${y}`}><circle cx={x} cy={y} r="9" fill="url(#tube)" /><circle cx={x} cy={y} r="1.7" fill="#ffc890" /></g>))}
        {s.showDate && <text className="plate" y="74" textAnchor="middle">{day(now, { weekday: 'long', day: 'numeric', month: 'long' })}{s.is24Hour ? '' : `, ${ampm(now)}`}</text>}
      </Layer>
      {onChange && <>
        <Layer w={370} h={185} className="nixie"><text className="plate" x="-139" y="74">24 h</text><text className="plate" x="139" y="74" textAnchor="end">sec</text></Layer>
        <Key of={[370, 185]} x={-156} y={71.5} w={22} round label="24-hour clock" pressed={s.is24Hour} part={{ of: 'nixie', part: 'hours', dark }} onClick={() => onChange({ is24Hour: !s.is24Hour })} />
        <Key of={[370, 185]} x={156} y={71.5} w={22} round label="Show seconds" pressed={s.showSeconds} part={{ of: 'nixie', part: 'seconds', dark }} onClick={() => onChange({ showSeconds: !s.showSeconds })} />
      </>}
    </>
  );
};

export const Cupertino: React.FC<FaceProps> = ({ now, settings: s, dark }) => (
  <Layer w={400} h={225} className="cupertino">
    <defs>
      <linearGradient id="pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".98" /><stop offset="1" stopColor="#fff" stopOpacity={dark ? 0.62 : 0.74} /></linearGradient>
    </defs>
    {s.showDate && <text y="-54" textAnchor="middle" fontSize="15" fontWeight="550" fill="#fff" opacity=".92">{day(now, { weekday: 'long', day: 'numeric', month: 'long' })}</text>}
    <text y="46" textAnchor="middle" fontSize="128" fontWeight="600" letterSpacing="-5" fill="url(#pane)">{hours(now, s)}<tspan dy="-9">:</tspan><tspan dy="9">{pad(now.getMinutes())}</tspan></text>
    {s.showSeconds && (
      <g transform="translate(-75 72)"><rect width="150" height="3" rx="1.5" fill="#fff" opacity=".28" /><rect width={2.5 * now.getSeconds() || 3} height="3" rx="1.5" fill="var(--accent)" /></g>
    )}
    {!s.is24Hour && <text y="96" textAnchor="middle" fontSize="11" fontWeight="550" fill="#fff" opacity=".85">{ampm(now)}</text>}
  </Layer>
);

export const Redmond: React.FC<FaceProps> = ({ now, settings: s, dark, onChange }) => {
  const tile = dark ? '#262a31' : '#ffffff', ink = dark ? '#fff' : '#1a1c20';
  const done = (now.getHours() * 60 + now.getMinutes()) / 1440;
  return (
    <>
    <Layer w={420} h={250} className="redmond">
      <g fill={ink}>
        <rect x="-205" y="-120" width="270" height="160" fill="var(--accent)" />
        <text x="-191" y="-6" fontSize="96" fontWeight="300" letterSpacing="-4" fill="#fff">{hours(now, s)}:{pad(now.getMinutes())}</text>
        <text x="-187" y="26" fontSize="13" fill="#fff">{s.is24Hour ? 'Local time' : ampm(now) === 'AM' ? 'Before noon' : 'After noon'}</text>
        <rect x="71" y="-120" width="134" height="160" fill={tile} />
        {s.showDate ? <>
          <text x="83" y="-97" fontSize="13">{day(now, { weekday: 'long' })}</text>
          <text x="81" y="-17" fontSize="74" fontWeight="300" letterSpacing="-3">{now.getDate()}</text>
          <text x="83" y="26" fontSize="13">{day(now, { month: 'long' })}</text>
        </> : <text x="83" y="26" fontSize="13">Date is off</text>}
        <rect x="-205" y="46" width="132" height="74" fill={tile} />
        {s.showSeconds ? <>
          <text x="-193" y="88" fontSize="34" fontWeight="300">{pad(now.getSeconds())}</text><text x="-148" y="88" fontSize="11">seconds</text>
          <rect x="-193" y="102" width="108" height="3" fill={ink} opacity=".16" /><rect x="-193" y="102" width={(108 * now.getSeconds()) / 59} height="3" fill="var(--accent)" />
        </> : <text x="-193" y="106" fontSize="13">Seconds are off</text>}
        <rect x="-67" y="46" width="272" height="74" fill={tile} />
        <text x="-55" y="88" fontSize="34" fontWeight="300">{Math.floor(done * 100)}%</text><text x="13" y="88" fontSize="11">of the day is over</text>
        <rect x="-55" y="102" width="248" height="3" fill={ink} opacity=".16" /><rect x="-55" y="102" width={248 * done} height="3" fill="var(--accent)" />
      </g>
    </Layer>
    {onChange && <>
      <Key of={[420, 250]} x={-70} y={-40} w={270} h={160} label="24-hour clock" pressed={s.is24Hour} onClick={() => onChange({ is24Hour: !s.is24Hour })} />
      <Key of={[420, 250]} x={138} y={-40} w={134} h={160} label="Show date" pressed={s.showDate} onClick={() => onChange({ showDate: !s.showDate })} />
      <Key of={[420, 250]} x={-139} y={83} w={132} h={74} label="Show seconds" pressed={s.showSeconds} onClick={() => onChange({ showSeconds: !s.showSeconds })} />
    </>}
    </>
  );
};

const CELLS = WORLD.flatMap((row, r) => [...[...row].map(h => parseInt(h, 16).toString(2).padStart(4, '0')).join('')]
  .flatMap((bit, c) => (bit === '1' ? [{ r, c, lat: 84 - (r + 0.5) * (140 / 48), lon: -180 + c * 3 + 1.5 }] : [])));

// The map shows where the sun is up right now, calculated from the clock of the computer.
const DayMap = React.memo(({ minute, day: lit, night }: { minute: number; day: string; night: string }) => {
  const sun = subsolarPoint(new Date(minute * 60000));
  const dots = (on: boolean) => CELLS.filter(p => isDaylight(p.lat, p.lon, sun) === on).map(p => `M${p.c * 3.7 - 220.2} ${p.r * 3.7 - 60}h0`).join('');
  return (
    <g strokeWidth="2.5" strokeLinecap="round">
      <path d={dots(false)} stroke={night} /><path d={dots(true)} stroke={lit} />
      <g transform={`translate(${((sun.lon + 180) / 3) * 3.7 - 222} ${((84 - sun.lat) / (140 / 48)) * 3.7 - 61.8})`}><circle r="8" fill="none" stroke="var(--accent)" strokeWidth=".8" /><circle r="2.6" fill="var(--accent)" /></g>
    </g>
  );
});

export const Mission: React.FC<FaceProps> = ({ now, settings: s, dark }) => {
  const ink = dark ? '#eef2f4' : '#14181c', dim = dark ? '#93a0aa' : '#5b666f';
  const sun = subsolarPoint(now);
  const deg = (v: number, plus: string, minus: string) => `${Math.abs(v).toFixed(1)}° ${v < 0 ? minus : plus}`;
  const item = (x: number, y: number, name: string, value: string) => <g transform={`translate(${x} ${y})`}><text fontSize="7.5" fill={dim}>{name}</text><text y="15" fontSize="12.5" fill={ink}>{value}</text></g>;
  return (
    <Layer w={480} h={300} className="mission">
      <text x="-223" y="-84" fontSize="60" fontWeight="600" letterSpacing="-4" fill={ink}>{pad(hours(now, s))}:{pad(now.getMinutes())}{s.showSeconds && <tspan fontSize="30" dx="6" fill="var(--accent)">{pad(now.getSeconds())}</tspan>}{!s.is24Hour && <tspan fontSize="16" dx="12" letterSpacing="0" fill={dim}>{ampm(now)}</tspan>}</text>
      {item(112, -122, 'UTC', now.toISOString().slice(11, s.showSeconds ? 19 : 16))}
      {s.showDate && item(112, -92, 'Day of the year', `${dayOfYear(now)} / ${now.getFullYear()}`)}
      <DayMap minute={Math.floor(now.getTime() / 60000)} day={dark ? '#dfe7ec' : '#1d242a'} night={dark ? '#3a4650' : '#b9bfc2'} />
      {item(-223, 124, 'Sun overhead at', `${deg(sun.lat, 'N', 'S')}  ${deg(sun.lon, 'E', 'W')}`)}
      {s.showDate && item(112, 124, 'Date', day(now, { day: '2-digit', month: 'short', year: 'numeric' }))}
    </Layer>
  );
};

// 5 x 7 dots per sign, one number per row
const DOTS: Record<string, number[]> = {
  0: [14, 17, 17, 17, 17, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 6, 8, 16, 31], 3: [14, 17, 1, 6, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 4, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 14], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], Y: [17, 17, 10, 4, 4, 4, 4],
};
const dotText = (text: string, x: number, y: number, size = 1): string => {
  let out = '';
  for (const c of text) {
    if (c === ':') { for (const r of [2, 4]) for (let i = 0; i < size * size; i++) out += `M${x + (i % size)} ${y + r * size + Math.floor(i / size)}h0`; x += 2 * size; continue; }
    DOTS[c]?.forEach((bits, r) => { for (let b = 0; b < 5; b++) if (bits & (16 >> b)) for (let i = 0; i < size * size; i++) out += `M${x + b * size + (i % size)} ${y + r * size + Math.floor(i / size)}h0`; });
    x += (c === ' ' ? 3 : 6) * size;
  }
  return out;
};

// AM or PM in 3 x 5 dots, one letter below the other
const SMALL: Record<string, number[]> = { A: [2, 5, 7, 5, 5], P: [6, 5, 6, 4, 4], M: [5, 7, 7, 5, 5] };
const smallDots = (text: string, x: number, y: number) =>
  [...text].flatMap((c, i) => SMALL[c].flatMap((bits, r) => [0, 1, 2].map(b => (bits & (4 >> b) ? `M${x + b} ${y + i * 6 + r}h0` : '')))).join('');

export const Dots: React.FC<FaceProps> = ({ now, settings: s, dark }) => {
  const ink = dark ? '#f4f4f2' : '#0d0d0d';
  const time = `${pad(hours(now, s))}:${pad(now.getMinutes())}`;
  const sec = now.getSeconds();
  return (
    <svg className="layer" viewBox="-2 -2 64 35" aria-hidden="true" strokeLinecap="round">
      <defs><pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse" x="-.5" y="-.5"><circle cx=".5" cy=".5" r=".2" fill={ink} opacity={dark ? 0.17 : 0.15} /></pattern></defs>
      <rect x="-.5" y="-.5" width="61" height="31" fill="url(#grid)" />
      <g stroke={ink} strokeWidth=".78">
        <path d={dotText(time, 5, 10, 2)} />
        <path d={[s.showDate ? dotText(day(now, { weekday: 'short' }).toUpperCase(), 4, 0) + dotText(pad(now.getDate()), 25, 0) + dotText(day(now, { month: 'short' }).toUpperCase().slice(0, 3), 40, 0) : '', s.is24Hour ? '' : smallDots(ampm(now), 57, 10)].join('')} />
        {s.showSeconds && <path d={Array.from({ length: sec }, (_, i) => `M${i} 30h0`).join('')} opacity=".85" />}
      </g>
      {s.showSeconds && <path d={`M${sec} 30h0`} stroke="var(--accent)" strokeWidth=".95" />}
    </svg>
  );
};

// The four keys change real settings, the knobs point to seconds, minutes and hours.
export const FieldUnit: React.FC<FaceProps> = ({ now, settings: s, dark, mini, onChange, wind }) => {
  const a = angles(now);
  const label = dark ? '#d9d8d3' : '#24241f', off = '#1c1d1e', on = '#f4f3ee';
  const weekday = (now.getDay() + 6) % 7;
  const keys: [string, string, boolean, Partial<typeof s>][] = [
    ['24 h', '24-hour clock', s.is24Hour, { is24Hour: !s.is24Hour }], ['sec', 'Show seconds', s.showSeconds, { showSeconds: !s.showSeconds }],
    ['date', 'Show date', s.showDate, { showDate: !s.showDate }], ['light', 'Light or dark', !dark, { themeMode: dark ? 'light' : 'dark' }],
  ];
  return (
    <>
      <Photo name="unit" {...{ dark, mini }} />
      <Layer w={360} h={244.8} className="unit">
        <g fill={label}>
          <text x="-149" y="-77" fontSize="17" letterSpacing="-.3">field unit</text>
          <text x="-149" y="-64" fontSize="7" fill="var(--accent)">समय</text>
          <text x="-149" y="-49" fontSize="6.6">60 step time keeper</text>
          <text x="44" y="-49" fontSize="6.6" textAnchor="end">cv-24</text>
          {['seconds', 'minutes', 'hours'].map((t, i) => <text key={t} x={-136.65 + i * 45.55} y="35.5" fontSize="6" textAnchor="middle" fill={dark && i > 2 ? label : dark ? '#c9c8c3' : label}>{t}</text>)}
          {keys.map(([t], i) => <text key={t} x={i * 45.55} y="35.5" fontSize="6" textAnchor="middle">{t}</text>)}
          {keys.map(([t, , active], i) => <circle key={t} cx={i * 45.55} cy="43.5" r="1.7" fill={active ? '#ff5a1f' : dark ? '#4a4a4a' : '#8d8b85'} />)}
        </g>
        <Segments text={`${pad(hours(now, s))}:${pad(now.getMinutes())}`} x={-147} y={-31} size={42} on={on} off={off} />
        {s.showSeconds && <Segments text={pad(now.getSeconds())} x={-4} y={-31} size={20} on="var(--accent)" off={off} />}
        {!s.is24Hour && <text x="-5" y="10" fontSize="9" fill={on}>{ampm(now).toLowerCase()}</text>}
        <g transform="translate(48 -28)">
          {[...'mtwtfss'].map((d, i) => <g key={i} transform={`translate(${i * 14.6} 0)`}><rect width="12" height="12" rx="1.5" fill={i === weekday && s.showDate ? 'var(--accent)' : off} /><text x="6" y="9" fontSize="8.5" textAnchor="middle" fill={i === weekday && s.showDate ? '#fff' : '#8b8b88'}>{d}</text></g>)}
          {s.showDate && <text y="28" fontSize="10" fill={on}>{day(now, { day: 'numeric', month: 'long' }).toLowerCase()}</text>}
          {Array.from({ length: 30 }, (_, i) => <rect key={i} x={i * 3.39} y="35" width="2.3" height="6" fill={s.showSeconds && i <= now.getSeconds() / 2 ? (i > 24 ? 'var(--accent)' : on) : off} />)}
        </g>
      </Layer>
      {[a.second, a.minute, a.hour].map((angle, i) => (
        <Hand key={i} w={360} h={244.8} at={[-136.65 + i * 45.55, 60]} angle={i || s.showSeconds ? angle : 0} lift={0} tick>
          <rect x="-1" y="-14" width="2" height="9" rx="1" fill={(i === 1 ? dark : i === 2 ? !dark : false) ? '#222' : '#fff'} />
        </Hand>
      ))}
      {wind && ['seconds', 'minutes', 'hours'].map((t, i) => (
        <Wheel key={t} of={[360, 244.8]} x={-136.65 + i * 45.55} y={60} w={38} teeth={6} label={`Turn the ${t}`} text={clockText(now)} onTurn={deg => wind.by((deg / 360) * [60, 3600, 43200][i] * 1000)} onEnd={wind.end} />
      ))}
      {!mini && onChange && keys.map(([t, name, active, change], i) => <Key key={t} of={[360, 244.8]} x={i * 45.55} y={66} w={32} label={name} pressed={active} part={{ of: 'unit', part: `key${i + 1}`, dark }} onClick={() => onChange(change)} />)}
    </>
  );
};

// A recorder that turns once a minute. The orange button runs the stopwatch: start, stop, back to the time.
const HUB = (PARTS.reel.hub[2] / 100) * 290;
export const Reel: React.FC<FaceProps> = ({ now, settings: s, dark, mini, wind }) => {
  const held = !!wind?.shift; // turned by hand
  const angle = held ? angles(now).second + now.getMilliseconds() * 0.006 : angles(now).second;
  const watch = useStopwatch();
  const showWatch = watch.running || watch.ms > 0;
  const press = () => (watch.running || watch.ms === 0 ? watch.toggle() : watch.reset());
  const mark = dark ? '#e6e5e0' : '#1c1c1a';
  return (
    <>
      <Photo name="reel" {...{ dark, mini }} />
      <Hand key={held ? 'held' : now.getMinutes()} w={290} at={[0, -22]} angle={s.showSeconds || held ? angle : 0} sweep={s.showSeconds && !held ? 60 : undefined} lift={0}>
        {!mini && <image href={partUrl({ of: 'reel', part: 'hub', dark })} x={-HUB / 2} y={-HUB / 2} width={HUB} height={HUB} />}
        <circle cy="-82" r="4.4" fill="var(--accent)" />
        <path d="M0 -36V-72" stroke={mark} strokeWidth=".7" opacity=".7" />
        <g fill={mark} textAnchor="middle" className="reel"><text y="40" fontSize="6">one turn</text><text y="48" fontSize="6">a minute</text></g>
      </Hand>
      <Layer w={290} className="reel">
        {showWatch
          ? <Segments text={stopwatchText(watch.ms)} x={-88} y={92.5} size={19} on="#ff6a2a" off="#1b1b1c" />
          : <Segments text={`${pad(hours(now, s))}:${pad(now.getMinutes())}${s.showSeconds ? `:${pad(now.getSeconds())}` : ''}`} x={-88} y={92.5} size={19} on="#f4f3ee" off="#1b1b1c" />}
        <text x="35" y="105" fontSize="6" textAnchor="end" fill="#a9a8a3">{showWatch ? (watch.running ? 'rec' : 'stop') : s.is24Hour ? '' : ampm(now).toLowerCase()}</text>
        {s.showDate && <text x="0" y="79.5" fontSize="6" textAnchor="middle" fill={mark}>{day(now, { weekday: 'long', day: 'numeric', month: 'long' }).toLowerCase()}</text>}
      </Layer>
      {wind && <Wheel of={[290, 290]} x={0} y={-22} w={190} teeth={6} label="Turn the disc" text={clockText(now)} onTurn={deg => wind.by((deg / 360) * 60_000)} onEnd={wind.end} />}
      {!mini && <Key of={[290, 290]} x={70} y={102} w={30} round part={{ of: 'reel', part: 'button', dark }} label={watch.running ? 'Stop the stopwatch' : showWatch ? 'Back to the time' : 'Start the stopwatch'} pressed={watch.running} onClick={press} />}
    </>
  );
};

export const Binary: React.FC<FaceProps> = ({ now, settings: s, dark, mini, onChange }) => {
  const digits = [...pad(hours(now, s)), ...pad(now.getMinutes()), ...(s.showSeconds ? pad(now.getSeconds()) : '  ')];
  const xs = [-122, -74, -24, 24, 74, 122];
  const ink = dark ? '#b9b8b3' : '#2a2a27';
  return (
    <>
      <Photo name="binary" {...{ dark, mini }} />
      <Layer w={360} h={216} className="unit">
        <defs><radialGradient id="led" cx=".42" cy=".38"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".45" stopColor="#fff" stopOpacity=".25" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
        {digits.map((d, i) => [8, 4, 2, 1].map((bit, r) => (+d & bit) > 0 && (
          <g key={`${i}${bit}`} transform={`translate(${xs[i]} ${-57 + r * 37})`}><circle r="22" fill="var(--accent)" opacity=".16" /><circle r="17" fill="var(--accent)" opacity=".2" /><circle r="12.6" fill="var(--accent)" /><circle r="12.6" fill="url(#led)" /></g>
        )))}
        <g fill={ink} fontSize="7.5" textAnchor="middle">
          {[8, 4, 2, 1].map((bit, r) => <text key={bit} x="-152" y={-54.4 + r * 37}>{bit}</text>)}
          {digits.map((d, i) => <text key={i} x={xs[i]} y="83" fontSize="11">{d}</text>)}
          {!s.is24Hour && <text x="152" y="83">{ampm(now)}</text>}
          <text x="151.5" y="-41" fontSize="6">24 h</text><text x="151.5" y="-4" fontSize="6">sec</text>
          {s.showDate && <text y="-80" fontSize="7">{day(now, { weekday: 'long', day: 'numeric', month: 'long' })}</text>}
        </g>
      </Layer>
      {onChange && <>
        <Key of={[360, 216]} x={151.5} y={-57} w={22} label="24-hour clock" pressed={s.is24Hour} part={{ of: 'binary', part: 'hours', dark }} onClick={() => onChange({ is24Hour: !s.is24Hour })} />
        <Key of={[360, 216]} x={151.5} y={-20} w={22} label="Show seconds" pressed={s.showSeconds} part={{ of: 'binary', part: 'seconds', dark }} onClick={() => onChange({ showSeconds: !s.showSeconds })} />
      </>}
    </>
  );
};
