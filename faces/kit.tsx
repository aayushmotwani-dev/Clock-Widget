import React, { useEffect, useRef, useState } from 'react';
import type { ClockSettings } from '../types';
import { handAngles } from '../logic';
import { sounds } from '../sounds';
import type { Wind } from '../hooks/useWind';
import { PARTS } from './parts';

// Every face gets the same props. `mini` is set for the small previews in the strip.
export interface FaceProps {
  now: Date;
  settings: ClockSettings;
  dark: boolean;
  mini?: boolean;
  onChange?: (change: Partial<ClockSettings>) => void;
  wind?: Wind; // only on the big clock
  alarm?: number | null; // minutes after midnight of the next alarm
  onAlarm?: () => void;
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

type Rect = [x: number, y: number, w: number, h: number];
export interface Area { of: [number, number]; x: number; y: number; w: number; h?: number } // in units of the drawing, x and y are the centre
const percent = ({ of: [W, H], x, y, w, h = w }: Area): Rect => [50 + ((x - w / 2) / W) * 100, 50 + ((y - h / 2) / H) * 100, (w / W) * 100, (h / H) * 100];
const place = ([x, y, w, h]: Rect): React.CSSProperties => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });

// A moving part of the object, rendered on its own. Inside a button it is placed relative to that button.
export interface PartName { of: string; part: string; dark: boolean }
export const partUrl = ({ of, part, dark }: PartName) => `${import.meta.env.BASE_URL}faces/${of}-${dark ? 'dark' : 'light'}.${part}.webp`;
export const Part: React.FC<PartName & { inside?: Rect; className?: string; style?: React.CSSProperties }> = ({ inside: [x, y, w, h] = [0, 0, 100, 100], className = '', style, ...name }) => {
  const [px, py, pw, ph] = PARTS[name.of][name.part];
  return <img className={`part ${className}`} alt="" draggable={false} src={partUrl(name)} style={{ ...place([((px - x) / w) * 100, ((py - y) / h) * 100, (pw / w) * 100, (ph / h) * 100]), ...style }} />;
};

// A key or pusher you can press. `under` puts it behind the case, so it slides in when pressed.
export const Key: React.FC<Area & { label: string; pressed?: boolean; round?: boolean; under?: boolean; push?: string; part?: PartName; onClick: () => void }> =
  ({ label, pressed, round, under, push, part, onClick, ...area }) => (
    <button type="button" className={`key ${round ? 'round' : ''} ${under ? 'under' : ''} ${part ? 'real' : ''}`} aria-label={label} aria-pressed={pressed} title={label}
      onPointerDown={sounds.press} onPointerUp={sounds.release} onClick={onClick} style={{ ...place(percent(area)), '--push': push } as React.CSSProperties}>
      {part && <Part {...part} inside={percent(area)} />}
    </button>
  );

// Something that turns. A round one follows the pointer around its centre and reports degrees,
// a wheel seen from the side reports pixels, up is positive. The mouse wheel and the arrow keys work too.
export const Wheel: React.FC<Area & { label: string; text: string; side?: boolean; under?: boolean; teeth?: number; onTurn: (by: number) => void; onEnd?: () => void; children?: (inside: Rect) => React.ReactNode }> =
  ({ label, text, side, under, teeth = 6, onTurn, onEnd, children, ...area }) => {
    const box = useRef<HTMLDivElement>(null);
    const from = useRef<number | null>(null);
    const way = useRef(0);
    const turn = (by: number) => {
      const before = Math.floor(way.current / teeth);
      way.current += by;
      if (Math.floor(way.current / teeth) !== before) sounds.tooth();
      onTurn(by);
    };
    const latest = useRef(turn), ended = useRef(onEnd);
    latest.current = turn; ended.current = onEnd;
    const read = (e: React.PointerEvent) => {
      if (side) return -e.clientY;
      const r = box.current!.getBoundingClientRect();
      return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
    };
    useEffect(() => {
      const el = box.current!;
      const wheel = (e: WheelEvent) => { e.preventDefault(); latest.current(-Math.sign(e.deltaY) * teeth * 2); ended.current?.(); };
      el.addEventListener('wheel', wheel, { passive: false });
      return () => el.removeEventListener('wheel', wheel);
    }, [teeth]);
    const stop = () => { if (from.current !== null) { from.current = null; onEnd?.(); } };
    return (
      <div ref={box} role="slider" tabIndex={0} className={`key wheel ${side ? 'side' : 'round'} ${under ? 'under' : ''}`} aria-label={label} aria-valuenow={0} aria-valuetext={text} title={label} style={place(percent(area))}
        onPointerDown={e => { e.stopPropagation(); if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = read(e); }}
        onPointerMove={e => {
          if (from.current === null) return;
          const at = read(e);
          const by = side ? at - from.current : ((at - from.current + 540) % 360) - 180; // the short way across 180 degrees
          from.current = at;
          if (by) turn(by);
        }}
        onPointerUp={stop} onPointerCancel={stop}
        onKeyDown={e => {
          const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
          if (!by) return;
          e.preventDefault(); e.stopPropagation(); // the arrow keys change the clock everywhere else
          turn(by * teeth * 2); onEnd?.();
        }}>
        {children?.(percent(area))}
      </div>
    );
  };

const MINUTE = 60_000;
export const clockText = (now: Date) => `${pad(now.getHours())}:${pad(now.getMinutes())}`;

// The crown winds the hands. Three pictures with the teeth a third further each time make it turn.
export const Crown: React.FC<Area & { name: string; part?: string; label?: string; dark: boolean; now: Date; wind: Wind }> = ({ name, part = 'crown', label = 'Turn the crown to wind the hands', dark, now, wind, ...area }) => {
  const phase = ((Math.floor(-wind.shift / (5 * MINUTE)) % 3) + 3) % 3;
  return (
    <Wheel {...area} side under label={label} text={clockText(now)} onTurn={px => wind.by(px * 2 * MINUTE)} onEnd={wind.end}>
      {inside => [0, 1, 2].map(k => <Part key={k} of={name} part={k ? `${part}_${k}` : part} dark={dark} inside={inside} style={{ visibility: k === phase ? 'visible' : 'hidden' }} />)}
    </Wheel>
  );
};
export const WatchCrown: React.FC<{ name: string } & Pick<FaceProps, 'dark' | 'now' | 'wind'>> = ({ wind, ...rest }) => (wind ? <Crown of={[300, 300]} x={113} y={0} w={32} h={44} wind={wind} {...rest} /> : null);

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
