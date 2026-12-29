import React from 'react';
import { devanagari, kanjiNumber } from '../logic';
import { FaceProps, Hand, Key, Layer, Photo, Wheel, ampm, angles, clockText, day, hours, pad } from './kit';

// A worn archive reader. Behind the lens the seconds go round, on the film every frame is one hour of the day.
export const Reader: React.FC<FaceProps> = ({ now, settings: s, dark, mini, onChange, wind }) => {
  const a = angles(now);
  const switches: [string, string, boolean, Partial<typeof s>][] = [
    ['sec', 'Show seconds', s.showSeconds, { showSeconds: !s.showSeconds }], ['date', 'Show date', s.showDate, { showDate: !s.showDate }], ['light', 'Light or dark', !dark, { themeMode: dark ? 'light' : 'dark' }],
  ];
  const h = now.getHours();
  const time = `${pad(hours(now, s))}:${pad(now.getMinutes())}`;
  return (
    <>
      <Photo name="reader" {...{ dark, mini }} />
      <Layer w={370} h={229.4} className="reader">
        <defs>
          <radialGradient id="lamp" cx=".5" cy=".46" r=".75"><stop offset="0" stopColor="#ff8a2b" stopOpacity=".42" /><stop offset=".6" stopColor="#c2440b" stopOpacity=".17" /><stop offset="1" stopColor="#3a0f02" stopOpacity="0" /></radialGradient>
          <pattern id="lines" width="4" height="1.5" patternUnits="userSpaceOnUse"><rect width="4" height=".55" fill="#000" opacity=".34" /></pattern>
          <clipPath id="film"><rect x="-24" y="-68" width="180" height="102" rx="7" /></clipPath>
        </defs>
        <g clipPath="url(#film)">
          <rect x="-24" y="-68" width="180" height="102" fill="url(#lamp)" />
          <g key={`${h}${now.getMinutes()}`} className={mini ? '' : 'focus'}>
            {Array.from({ length: 24 }, (_, i) => {
              const x = -17 + i * 7.05, past = i < h;
              return (
                <g key={i} transform={`translate(${x} 13)`}>
                  <rect width="5.4" height="11" fill={i === h ? '#ffd9a0' : '#ff8a2b'} opacity={i === h ? 1 : past ? 0.5 : 0.16} />
                  {i % 6 === 0 && <text x="0" y="17" fontSize="4.6" fill="#ff9a45" opacity=".8">{pad(i)}</text>}
                </g>
              );
            })}
            <text x="-17" y="-52" fontSize="6.4" fill="#ff9a45">{s.showDate ? day(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'time archive'}</text>
            <text x="66" y="-4" textAnchor="middle" fontSize="50" className="ghosted">{time}</text>
            <text x="65" y="-5" textAnchor="middle" fontSize="50" fill="#ffcb8c">{time}</text>
            <text x="149" y="-52" textAnchor="end" fontSize="6.4" fill="#ff9a45">{s.is24Hour ? '24 h' : ampm(now)}</text>
          </g>
          <rect x="-24" y="-68" width="180" height="102" fill="url(#lines)" />
        </g>
        <circle cx="-106" cy="-17" r="42" fill="url(#lamp)" />
        <g transform="translate(-106 -17)">
          {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M0 -38V-${i % 5 ? 35.4 : 32.5}`} transform={`rotate(${i * 6})`} stroke="#ff9a45" strokeWidth=".8" opacity={s.showSeconds && i <= now.getSeconds() ? 1 : 0.28} />)}
          <g textAnchor="middle" fill="#ffcb8c">
            <text y="6.5" fontSize="21">{s.showSeconds ? pad(now.getSeconds()) : kanjiNumber(h)}</text>
            <text y="17" fontSize="5.6" fill="#ff9a45" className="scripts">{devanagari(pad(now.getMinutes()))} · {kanjiNumber(now.getMinutes())}</text>
          </g>
        </g>
        <g fontSize="6" textAnchor="middle" fill={dark ? '#d8b48c' : '#2a2925'}><text x="-17" y="68" opacity={s.is24Hour ? 0.5 : 1}>12 hours</text><text x="-17" y="77.5" opacity={s.is24Hour ? 1 : 0.5}>24 hours</text>{switches.map(([t], i) => <text key={t} x={-140 + i * 30} y="92" fontSize="5.8">{t}</text>)}</g>
      </Layer>
      {s.showSeconds && <Hand w={370} h={229.4} at={[-106, -17]} angle={a.second} lift={0} tick><path d="M0 -40L-2 -45.5H2Z" fill="var(--accent)" /></Hand>}
      <svg className="layer" viewBox="-185 -114.7 370 229.4" aria-hidden="true">
        <defs><linearGradient id="coat" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stopColor="#bfe0e6" stopOpacity=".26" /><stop offset=".42" stopColor="#bfe0e6" stopOpacity="0" /><stop offset="1" stopColor="#6e5cc0" stopOpacity=".16" /></linearGradient></defs>
        <circle cx="-106" cy="-17" r="42" fill="url(#coat)" /><path d="M-24 -61a7 7 0 0 1 7 -7H52L18 34H-17a7 7 0 0 1 -7 -7Z" fill="#cfe6ea" opacity=".035" />
      </svg>
      {wind && <Wheel of={[370, 229.4]} x={-106} y={-17} w={122} teeth={4} label="Turn the lens to wind through the day" text={clockText(now)} onTurn={deg => wind.by(deg * 60_000)} onEnd={wind.end} />}
      {!mini && onChange && switches.map(([t, name, on, change], i) => <Key key={t} of={[370, 229.4]} x={-140 + i * 30} y={70} w={26} h={38} label={name} pressed={on} push="none" part={{ of: 'reader', part: `switch${i + 1}${on ? '' : '_1'}`, dark }} onClick={() => onChange(change)} />)}
      {!mini && onChange && <Key of={[370, 229.4]} x={30} y={70} w={30} h={24} part={{ of: 'reader', part: 'button', dark }} label="24-hour clock" pressed={s.is24Hour} onClick={() => onChange({ is24Hour: !s.is24Hour })} />}
    </>
  );
};
