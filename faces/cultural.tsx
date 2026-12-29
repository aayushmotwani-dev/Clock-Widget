import React from 'react';
import { devanagari, doubleHour, kanjiNumber, timeInWords } from '../logic';
import { FaceProps, Layer, Photo, ampm, day, hours, pad, polar } from './kit';

const nagariTime = (now: Date, s: FaceProps['settings']) => devanagari(`${pad(hours(now, s))}:${pad(now.getMinutes())}${s.showSeconds ? `:${pad(now.getSeconds())}` : ''}`);

// top, middle and bottom of the sky, and the palace in front of it
const sky = (h: number): [string, string, string, string] =>
  h < 5 || h >= 20 ? ['#070b22', '#141a45', '#38305f', '#0a0c1f'] : h < 7 ? ['#2a2f63', '#8a4a6e', '#f3a071', '#2b1c33'] : h < 17 ? ['#1c5f95', '#3785b0', '#b9d9d6', '#a8573a'] : ['#33235a', '#8e3553', '#f08a4b', '#2c1428'];

// A window of a Jaipur palace. The sky behind it follows the time of day.
export const Jaipur: React.FC<FaceProps> = ({ now, settings: s, dark, mini }) => {
  const h = now.getHours() + now.getMinutes() / 60;
  const [top, mid, low, palace] = sky(h);
  const up = h >= 6 && h < 18 ? (h - 6) / 12 : ((h + 6) % 24) / 12; // the way of the sun by day, of the moon by night
  const night = h < 6 || h >= 18;
  const dome = (x: number, y: number, r: number) => `M${x - r} ${y}C${x - r * 1.25} ${y - r * 0.9} ${x - r * 0.3} ${y - r * 1.1} ${x} ${y - r * 1.75}C${x + r * 0.3} ${y - r * 1.1} ${x + r * 1.25} ${y - r * 0.9} ${x + r} ${y}V90H${x - r}Z`;
  return (
    <>
      <svg className="layer" viewBox="-180 -129.6 360 259.2" aria-hidden="true">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset=".55" stopColor={mid} /><stop offset="1" stopColor={low} /></linearGradient></defs>
        <rect x="-125" y="-95" width="250" height="180" fill="url(#sky)" />
        {(h < 5.5 || h >= 19.5) && Array.from({ length: 46 }, (_, i) => <circle key={i} cx={((i * 73) % 200) - 100} cy={((i * 47) % 100) - 82} r={0.35 + (i % 4) * 0.16} fill="#fff" opacity=".8" />)}
        <circle cx={-88 + up * 176} cy={-40 - Math.sin(up * Math.PI) * 26} r="8" fill={night ? '#f4ecd6' : '#ffe6a6'} />
        <path fill={palace} d={[dome(0, 58, 13), dome(-38, 64, 8), dome(38, 64, 8), dome(-72, 62, 10), dome(72, 62, 10), 'M-125 66H125V90H-125Z', ...[-90, -55, -20, 20, 55, 90].map(x => `M${x - 1} 67V54H${x + 1}V67Z`)].join('')} />
      </svg>
      <Photo name="jharokha" {...{ dark, mini }} />
      <Layer w={360} h={259.2}>
        <g textAnchor="middle" className="nagari" fill="#fff6e4">
          <text y={s.showDate ? 3 : 12} fontSize={s.showSeconds ? 45 : 60}>{nagariTime(now, s)}</text>
          {s.showDate && <text y="22" fontSize="10.5">{day(now, { weekday: 'long' }, 'hi-IN')}, {devanagari(now.getDate())} {day(now, { month: 'long' }, 'hi-IN')}</text>}
        </g>
      </Layer>
    </>
  );
};

// The yellow name board of an Indian railway station: Hindi on top, English below, black on yellow so it can be read from the train.
export const Station: React.FC<FaceProps> = ({ now, settings: s, dark, mini }) => (
  <>
    <Photo name="station" {...{ dark, mini }} />
    <Layer w={370} h={229.4}>
      <g textAnchor="middle" fill="#0c0b08">
        <text y={s.showDate ? -29 : -23} className="nagari" fontSize="54">{nagariTime(now, s)}</text>
        <text y={s.showDate ? 26 : 38} fontSize="51" fontWeight="800" letterSpacing="1">{pad(hours(now, s))}:{pad(now.getMinutes())}{s.showSeconds && `:${pad(now.getSeconds())}`}{!s.is24Hour && <tspan fontSize="19" dx="6">{ampm(now)}</tspan>}</text>
        {s.showDate && <>
          <text x="-152" y="51" textAnchor="start" className="nagari" fontSize="12.5">{day(now, { weekday: 'long' }, 'hi-IN')} {devanagari(now.getDate())} {day(now, { month: 'long' }, 'hi-IN')}</text>
          <text x="152" y="51" textAnchor="end" fontSize="12" fontWeight="700">{day(now, { weekday: 'long', day: 'numeric', month: 'long' })}</text>
        </>}
      </g>
    </Layer>
  </>
);

export const Kyoto: React.FC<FaceProps> = ({ now, settings: s, dark }) => {
  const ink = dark ? '#f1ebdf' : '#1c1a17';
  const column = (text: string, x: number, y: number, size: number, opacity = 1) => [...text].map((c, i) => <text key={i} x={x} y={y + i * size * 1.14} fontSize={size} textAnchor="middle" opacity={opacity} fill={ink}>{c}</text>);
  const time = `${s.is24Hour ? '' : now.getHours() < 12 ? '午前' : '午後'}${kanjiNumber(hours(now, s))}時${kanjiNumber(now.getMinutes())}分`;
  const size = Math.min(34, 250 / (time.length * 1.14));
  return (
    <Layer w={380} h={300} className="kyoto">
      <circle cx="26" cy="-14" r="92" fill="var(--accent)" />
      {column(time, 26, -(time.length * size * 1.14) / 2 + size * 0.88, size)}
      {s.showDate && column(`${kanjiNumber(now.getMonth() + 1)}月${kanjiNumber(now.getDate())}日${'日月火水木金土'[now.getDay()]}曜日`, -98, -118, 13, 0.85)}
      <text x="-112" y="124" className="serif" fontSize="22" fill={ink}>{hours(now, s)}:{pad(now.getMinutes())}{s.showSeconds && <tspan opacity=".6" dx="4">{pad(now.getSeconds())}</tspan>}</text>
    </Layer>
  );
};

const HOURS: [string, string, string][] = [['子', 'zǐ', 'rat'], ['丑', 'chǒu', 'ox'], ['寅', 'yín', 'tiger'], ['卯', 'mǎo', 'rabbit'], ['辰', 'chén', 'dragon'], ['巳', 'sì', 'snake'], ['午', 'wǔ', 'horse'], ['未', 'wèi', 'goat'], ['申', 'shēn', 'monkey'], ['酉', 'yǒu', 'rooster'], ['戌', 'xū', 'dog'], ['亥', 'hài', 'pig']];

// The ring of the twelve double hours turns once a day. The current one is on top, in gold.
export const Beijing: React.FC<FaceProps> = ({ now, settings: s, dark }) => {
  const at = doubleHour(now);
  const turn = -(((now.getHours() * 60 + now.getMinutes()) / 1440) * 360);
  const [plate, ring, ink, gold] = dark ? ['#8d1313', '#6d0c0e', '#ffe9c2', '#e0ad58'] : ['#fbf3e2', '#c3221d', '#2c0d08', '#b8863a'];
  const from = (at * 2 + 23) % 24;
  const range = [from, (from + 2) % 24].map(h => (s.is24Hour ? `${pad(h)}:00` : `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`)).join(' to ');
  return (
    <Layer w={300} className="beijing">
      <defs>
        <radialGradient id="lac" cx=".34" cy=".22" r=".95"><stop offset="0" stopColor="#fff" stopOpacity=".2" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" /></radialGradient>
        <linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe5ab" /><stop offset=".5" stopColor={gold} /><stop offset="1" stopColor="#80551c" /></linearGradient>
      </defs>
      <ellipse cy="10" rx="138" ry="137" fill="#000" opacity=".22" className="soft" />
      <circle r="138" fill="url(#au)" /><circle r="135.4" fill={ring} /><circle r="135.4" fill="url(#lac)" />
      <g transform={`rotate(${turn})`}>
        {HOURS.map(([c], i) => {
          const [x, y] = polar(112, i * 30);
          const [tx, ty] = polar(131, i * 30 + 15), [ux, uy] = polar(125, i * 30 + 15);
          return (
            <g key={c}>
              <path d={`M${tx} ${ty}L${ux} ${uy}`} stroke={gold} strokeWidth="1" />
              <g transform={`translate(${x} ${y}) rotate(${-turn})`}>
                {i === at && <circle r="17.5" fill="url(#au)" />}
                <text y="8.4" textAnchor="middle" fontSize="23" fill={i === at ? '#3a0906' : '#ffe2ae'}>{c}</text>
              </g>
            </g>
          );
        })}
      </g>
      <circle r="90" fill="url(#au)" /><circle r="88.4" fill={plate} /><circle r="88.4" fill="url(#lac)" opacity={dark ? 1 : 0.5} />
      <g textAnchor="middle" fill={ink}>
        <text y="-34" fontSize="25" fill={dark ? '#f2c67a' : '#b01c18'}>{HOURS[at][0]}时</text>
        <text y="19" fontSize="49" className="serif num">{hours(now, s)}:{pad(now.getMinutes())}{s.showSeconds && <tspan fontSize="19" dx="3" opacity=".75">{pad(now.getSeconds())}</tspan>}</text>
        <text y="39" fontSize="9.4" className="sans">Hour of the {HOURS[at][2]}, {HOURS[at][1]}</text>
        <text y="52" fontSize="8" className="sans" opacity=".78">{range}</text>
        {s.showDate && <text y="68" fontSize="8" className="sans" opacity=".78">{day(now, { day: 'numeric', month: 'long' })}</text>}
      </g>
    </Layer>
  );
};

export const Words: React.FC<FaceProps> = ({ now, settings: s }) => {
  const [a, b, c] = timeInWords(now.getHours(), now.getMinutes());
  return (
    <div className="layer words">
      <p>{a} <em>{b}</em> {c}</p>
      <small>{[s.showDate && day(now, { weekday: 'long', day: 'numeric', month: 'long' }), s.showSeconds && `${now.getSeconds()} seconds in`].filter(Boolean).join(', ')}</small>
    </div>
  );
};
