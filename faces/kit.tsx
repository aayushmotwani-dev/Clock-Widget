import React, { useEffect, useRef, useState } from 'react';
import type { ClockSettings } from '../types';
import { handAngles } from '../logic';

// Every face gets the same props. `mini` is set for the small previews in the strip.
export interface FaceProps {
  now: Date;
  settings: ClockSettings;
  dark: boolean;
  mini?: boolean;
  onChange?: (change: Partial<ClockSettings>) => void;
}

export const pad = (n: number) => String(n).padStart(2, '0');
export const hours = (now: Date, s: ClockSettings) => (s.is24Hour ? now.getHours() : now.getHours() % 12 || 12);
export const ampm = (now: Date) => (now.getHours() < 12 ? 'AM' : 'PM');
export const day = (now: Date, style: Intl.DateTimeFormatOptions, locale = 'en-GB') => now.toLocaleDateString(locale, style);
export const polar = (r: number, deg: number): [number, number] => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];

// The rendered object. The preview strip loads a small copy.
export const Photo: React.FC<{ name: string; dark: boolean; mini?: boolean; className?: string }> = ({ name, dark, mini, className = '' }) => (
  <img className={`layer photo ${className}`} alt="" draggable={false} src={`${import.meta.env.BASE_URL}faces/${name}-${dark ? 'dark' : 'light'}${mini ? '-s' : ''}.webp`} />
);

// A drawing on top of the photo. 0,0 is the centre.
export const Layer: React.FC<{ w: number; h?: number; className?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ w, h = w, className = '', style, children }) => (
  <svg className={`layer ${className}`} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={style} aria-hidden="true">{children}</svg>
);

type HandProps = {
  w: number; // width of the drawing, same units as the shape
  h?: number;
  angle: number;
  at?: [number, number]; // the axis
  lift?: number; // distance to the dial, moves the shadow
  tick?: boolean; // jump from second to second like a station clock
  sweep?: number; // turn on its own, once in this many seconds
  children: React.ReactNode; // the shape, pointing up from the axis
};

// Each hand is its own layer, so the browser can turn it without drawing anything again.
// The shadow is a blurred copy that turns with it but always falls to the lower right.
export const Hand: React.FC<HandProps> = ({ w, h = w, angle, at = [0, 0], lift = 2, tick, sweep, children }) => {
  const start = useRef(Date.now()).current;
  const origin = `${50 + (at[0] / w) * 100}% ${50 + (at[1] / h) * 100}%`;
  const style: React.CSSProperties = { transformOrigin: origin, transform: `rotate(${angle}deg)` };
  if (sweep) style.animation = `turn ${sweep}s steps(${sweep * 8}) ${-((start / 1000) % sweep)}s infinite`;
  const box = `${-w / 2} ${-h / 2} ${w} ${h}`;
  const shape = <g transform={`translate(${at[0]} ${at[1]})`}>{children}</g>;
  const kind = `layer hand ${tick ? 'tick' : ''}`;
  return (
    <>
      <div className="layer shadow" style={{ transform: `translate(${(lift / w) * 55}%, ${(lift / h) * 100}%)` }}>
        <svg className={kind} viewBox={box} style={style} aria-hidden="true">{shape}</svg>
      </div>
      <svg className={kind} viewBox={box} style={style} aria-hidden="true">{shape}</svg>
    </>
  );
};

// A metal hand has two slopes. Each one is brighter or darker depending on where it faces the light, top left.
export const slopes = (angle: number, [light, dark]: [string, string]) => {
  const mix = (turn: number) => {
    const k = 50 + 50 * Math.cos(((angle + turn - 315) * Math.PI) / 180);
    return `color-mix(in oklab, ${light} ${k.toFixed(0)}%, ${dark})`;
  };
  return { left: mix(-90), right: mix(90) };
};

export const STEEL: [string, string] = ['#ffffff', '#6d7278'];
export const GOLD: [string, string] = ['#ffe2bd', '#94592f'];

// Outline points for the right half of a hand, mirrored to the left. `base` is the end below the axis.
export const Facet: React.FC<{ half: [number, number][]; angle: number; metal: [string, string]; lume?: React.ReactNode }> = ({ half, angle, metal, lume }) => {
  const c = slopes(angle, metal);
  const path = (sign: number) => `M0 ${-half[0][1]} ${half.map(([x, y]) => `L${sign * x} ${-y}`).join(' ')} L0 ${-half[half.length - 1][1]}Z`;
  return (
    <>
      <path d={path(-1)} fill={c.left} stroke={c.left} strokeWidth=".15" />
      <path d={path(1)} fill={c.right} stroke={c.right} strokeWidth=".15" />
      {lume}
    </>
  );
};

export const angles = handAngles;

export const Glass: React.FC<{ r: number; w: number }> = ({ r, w }) => (
  <div className="layer glass" style={{ inset: `${50 - (r / w) * 100}%` }} />
);

export const useStopwatch = () => {
  const [state, setState] = useState({ from: 0, kept: 0 }); // from: time of the last start, 0 while stopped
  const [, draw] = useState(0);
  const running = state.from > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => draw(n => n + 1), 100);
    return () => clearInterval(timer);
  }, [running]);
  return {
    running,
    ms: state.kept + (running ? Date.now() - state.from : 0),
    toggle: () => setState(s => (s.from ? { from: 0, kept: s.kept + Date.now() - s.from } : { ...s, from: Date.now() })),
    reset: () => setState({ from: 0, kept: 0 }),
  };
};

// An invisible button over a key or pusher in the photo. x, y, w and h are in units of the drawing.
export const Key: React.FC<{ of: [number, number]; x: number; y: number; w: number; h?: number; label: string; pressed?: boolean; round?: boolean; onClick: () => void }> =
  ({ of: [W, H], x, y, w, h = w, label, pressed, round, onClick }) => (
    <button type="button" className={`key ${round ? 'round' : ''}`} aria-label={label} aria-pressed={pressed} title={label} onClick={onClick}
      style={{ left: `${50 + ((x - w / 2) / W) * 100}%`, top: `${50 + ((y - h / 2) / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` }} />
  );

// Seven segment digits
const SEGMENTS = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
const BARS = ['M3 0H17L14 3.4H6Z', 'M0 1.5L3.4 5V15.6L1.4 17.4L0 16Z', 'M20 1.5L16.6 5V15.6L18.6 17.4L20 16Z', 'M2.4 18L4.4 16.3H15.6L17.6 18L15.6 19.7H4.4Z', 'M0 20L1.4 18.6L3.4 20.4V31L0 34.5Z', 'M20 20L18.6 18.6L16.6 20.4V31L20 34.5Z', 'M3 36H17L14 32.6H6Z'];
export const Segments: React.FC<{ text: string; x: number; y: number; size: number; on: string; off: string }> = ({ text, x, y, size, on, off }) => {
  let at = 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 36}) skewX(-4)`}>
      {[...text].map((c, i) => {
        const left = at;
        at += c === ':' || c === '.' ? 9 : 26;
        if (c === ':') return <path key={i} fill={on} d={`M${left - 1} 9h4v4h-4zM${left - 1} 23h4v4h-4z`} />;
        if (c === '.') return <path key={i} fill={on} d={`M${left - 1} 32h4v4h-4z`} />;
        return <g key={i} transform={`translate(${left} 0)`}>{BARS.map((d, b) => <path key={b} d={d} fill={SEGMENTS[+c]?.[b] === '1' ? on : off} />)}</g>;
      })}
    </g>
  );
};
