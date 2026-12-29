import React, { useRef } from 'react';
import { devanagari, ghati, moonPhase, stopwatchText } from '../logic';
import { Facet, FaceProps, GOLD, Glass, Hand, Key, Layer, Part, Photo, STEEL, WatchCrown, Wheel, angles, day, pad, polar, useStopwatch } from './kit';
import { useStored } from '../hooks/useStored';

const LUME = '#dfe5cf';

// The yellow hand points to the next alarm, the yellow button opens the list.
export const Swiss: React.FC<FaceProps> = ({ now, settings: s, dark, mini, alarm, onAlarm }) => {
  const a = angles(now);
  const ink = dark ? '#e9e8e3' : '#161616';
  return (
    <>
      <Photo name="swiss" {...{ dark, mini }} />
      {s.showDate && (
        <Layer w={250}>
          <text y="42" textAnchor="middle" fontSize="8" fill={ink} opacity=".62">{day(now, { weekday: 'short', day: 'numeric' })}</text>
        </Layer>
      )}
      {alarm != null && <Hand w={250} angle={alarm / 2} lift={2}><path d="M-1.1 0L-.9 -54H.9L1.1 0ZM-2.6 -54H2.6L0 -61Z" fill="#e8a800" /></Hand>}
      <Hand w={250} angle={a.hour} lift={3}><rect x="-4" y="-49" width="8" height="58" rx="1" fill={ink} /></Hand>
      <Hand w={250} angle={a.minute} lift={4}><rect x="-2.6" y="-78" width="5.2" height="89" rx="1" fill={ink} /></Hand>
      {s.showSeconds && (
        <Hand w={250} angle={a.second} lift={5.5} tick>
          <path d="M-.7 -84H.7L1 22H-1Z" fill="var(--accent)" />
          <circle r="4.6" fill="var(--accent)" />
        </Hand>
      )}
      {!s.showSeconds && <Layer w={250}><circle r="5" fill={ink} /></Layer>}
      {onAlarm && <Key of={[250, 250]} x={81.5} y={81.5} w={27} round label="Open the alarms" part={{ of: 'swiss', part: 'alarm', dark }} onClick={onAlarm} />}
    </>
  );
};

// The bezel turns in 120 steps like on a real diving watch and stays where you leave it.
export const Diver: React.FC<FaceProps> = ({ now, settings: s, dark, mini, wind }) => {
  const a = angles(now);
  const [bezel, setBezel] = useStored('chrono_bezel', 0);
  const turned = Math.round(bezel / 3) * 3;
  return (
    <>
      <Photo name="diver" {...{ dark, mini }} />
      {!mini && <Part of="diver" part="bezel" dark={dark} style={{ transform: `rotate(${turned}deg)` }} />}
      {wind && <Wheel of={[300, 300]} x={0} y={0} w={210} teeth={3} label="Turn the bezel to mark a time" text={`Mark at minute ${((turned / 6) % 60 + 60) % 60}`} onTurn={deg => setBezel(b => b + deg)} />}
      <WatchCrown name="diver" {...{ dark, now, wind }} />
      {s.showDate && (
        <Layer w={300}><text x="60.2" y="3.1" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#17191c">{now.getDate()}</text></Layer>
      )}
      <Hand w={300} angle={a.hour} lift={2}>
        <Facet angle={a.hour} metal={STEEL} half={[[2.6, -9], [2.6, 14], [5.4, 18], [5.4, 40], [0.1, 47]]} lume={<path d="M-3.6 -19.5H3.6V-39L0 -43.4L-3.6 -39Z" fill={LUME} />} />
      </Hand>
      <Hand w={300} angle={a.minute} lift={3}>
        <Facet angle={a.minute} metal={STEEL} half={[[2.3, -10], [2.3, 18], [3.9, 22], [3.9, 66], [0.1, 71]]} lume={<path d="M-2.3 -23.5H2.3V-65.4L0 -68.2L-2.3 -65.4Z" fill={LUME} />} />
      </Hand>
      {s.showSeconds && (
        <Hand key={now.getMinutes()} w={300} angle={a.second} sweep={60} lift={4}>
          <path d="M-.45 -72H.45L.6 18H-.6Z" fill="var(--accent)" />
          <circle cy="-50" r="3.5" fill={LUME} stroke="var(--accent)" strokeWidth=".9" />
          <circle cy="16" r="2.6" fill="var(--accent)" />
        </Hand>
      )}
      <Layer w={300}><circle r="3.4" fill="#d5d8db" /><circle r="1.1" fill="#7b8086" /></Layer>
      <Glass r={80} w={300} />
    </>
  );
};

// The two pushers work: start and stop on top, reset below.
export const Chronograph: React.FC<FaceProps> = ({ now, settings: s, dark, mini, wind }) => {
  const a = angles(now);
  const watch = useStopwatch();
  const metal: [string, string] = dark ? STEEL : ['#6b7077', '#0c0d0f'];
  const small = dark ? '#121315' : '#f0efeb';
  const Small = ({ at, angle, long = 17, sweep }: { at: [number, number]; angle: number; long?: number; sweep?: number }) => (
    <Hand key={sweep ? now.getMinutes() : 'still'} w={300} at={at} angle={angle} sweep={sweep} lift={1}>
      <path d={`M-.9 5L-.5 ${-long}H.5L.9 5Z`} fill={small} /><circle r="2" fill={small} />
    </Hand>
  );
  return (
    <>
      <Photo name="chrono" {...{ dark, mini }} />
      <WatchCrown name="chrono" {...{ dark, now, wind }} />
      {s.showSeconds && <Small at={[-37.5, 0]} angle={a.second} sweep={60} />}
      <Small at={[37.5, 0]} angle={(watch.ms / 60000) * 12} />
      <Small at={[0, 37.5]} angle={(watch.ms / 3600000) * 30} long={14} />
      <Hand w={300} angle={a.hour} lift={2}>
        <Facet angle={a.hour} metal={metal} half={[[2.4, -9], [2.4, 42], [0.4, 46]]} lume={<rect x="-.8" y="-41" width="1.6" height="25" fill={dark ? '#23252a' : LUME} />} />
      </Hand>
      <Hand w={300} angle={a.minute} lift={3}>
        <Facet angle={a.minute} metal={metal} half={[[2, -10], [2, 66], [0.4, 70]]} lume={<rect x="-.7" y="-65" width="1.4" height="47" fill={dark ? '#23252a' : LUME} />} />
      </Hand>
      <Hand w={300} angle={(watch.ms / 1000) * 6} lift={4}>
        <path d="M-.4 -75H.4L.7 14L2.4 22H-2.4L-.7 14Z" fill="var(--accent)" /><circle r="3.4" fill="var(--accent)" />
      </Hand>
      <Layer w={300}><circle r="1.3" fill={dark ? '#2b2d31' : '#e8e8e6'} /></Layer>
      <Glass r={80} w={300} />
      {!mini && (
        <>
          <Key of={[300, 300]} x={101} y={-54} w={32} under push="translate(-1.15cqw, .6cqw)" part={{ of: 'chrono', part: 'start', dark }} label={watch.running ? 'Stop the stopwatch' : 'Start the stopwatch'} pressed={watch.running} round onClick={watch.toggle} />
          <Key of={[300, 300]} x={101} y={54} w={32} under push="translate(-1.15cqw, -.6cqw)" part={{ of: 'chrono', part: 'reset', dark }} label="Reset the stopwatch" round onClick={watch.reset} />
          {watch.ms > 0 && <div className="readout">{stopwatchText(watch.ms)}</div>}
        </>
      )}
    </>
  );
};

// The lit part of the moon as an outline: one half circle and one half ellipse.
const moonPath = (phase: number, r: number) => {
  const waxing = phase < 0.5;
  const k = Math.cos(phase * 2 * Math.PI); // 1 new, 0 half, -1 full
  return `M0 ${-r}A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r}A${Math.abs(k) * r} ${r} 0 0 ${(k > 0) === waxing ? 0 : 1} 0 ${-r}Z`;
};

export const Nebula: React.FC<FaceProps> = ({ now, settings: s, dark, mini, wind }) => {
  const days = useRef(0); // the moon moves by whole days, so the hands stay
  const a = angles(now);
  const metal: [string, string] = dark ? GOLD : ['#4e5a78', '#0d1430'];
  return (
    <>
      <Photo name="nebula" {...{ dark, mini }} />
      <WatchCrown name="nebula" {...{ dark, now, wind }} />
      {wind && <Wheel of={[300, 300]} x={0} y={40} w={48} teeth={12} label="Turn the moon to other days" text={day(now, { day: 'numeric', month: 'long' })} onEnd={wind.end}
        onTurn={deg => { days.current += deg / 12; const whole = Math.trunc(days.current); days.current -= whole; wind.by(whole * 86_400_000); }} />}
      <Layer w={300}>
        <defs>
          <radialGradient id="moon" cx=".35" cy=".3" r=".85"><stop offset="0" stopColor="#fffaf0" /><stop offset=".6" stopColor="#e6d9bd" /><stop offset="1" stopColor="#a89a7c" /></radialGradient>
        </defs>
        <g transform="translate(0 40)">
          <circle r="15.5" fill="#fff" opacity=".07" />
          <g transform="rotate(12)">
            <path d={moonPath(moonPhase(now), 15.5)} fill="url(#moon)" />
          </g>
        </g>
        {s.showDate && <text y="69.6" textAnchor="middle" className="serif" fontSize="6" fill={dark ? '#cfd6ec' : '#1b2440'}>{day(now, { day: 'numeric', month: 'long' })}</text>}
      </Layer>
      <Hand w={300} angle={a.hour} lift={2}><Facet angle={a.hour} metal={metal} half={[[0.3, -13], [3.9, 9], [0.2, 48]]} /></Hand>
      <Hand w={300} angle={a.minute} lift={3}><Facet angle={a.minute} metal={metal} half={[[0.3, -15], [3.1, 11], [0.2, 74]]} /></Hand>
      {s.showSeconds && (
        <Hand key={now.getMinutes()} w={300} angle={a.second} sweep={60} lift={4}>
          <path d="M-.2 -78H.2L.45 20H-.45Z" fill="var(--accent)" /><circle cy="17" r="2.2" fill="none" stroke="var(--accent)" strokeWidth=".8" />
        </Hand>
      )}
      <Layer w={300}><circle r="2.6" fill={dark ? '#eab98a' : '#27304f'} /></Layer>
      <Glass r={91} w={300} />
    </>
  );
};

// A watch with Devanagari numerals, as they were worn all over India
export const Samay: React.FC<FaceProps> = ({ now, settings: s, dark, mini, wind }) => {
  const a = angles(now);
  const metal: [string, string] = dark ? ['#fff0cf', '#8f7443'] : ['#4a5c92', '#0f1a3f'];
  const hand = (long: number, wide: number, angle: number) => (
    <Facet angle={angle} metal={metal} half={[[wide * 0.7, -10], [wide * 0.55, long * 0.35], [wide * 1.25, long * 0.62], [0.2, long]]} />
  );
  return (
    <>
      <Photo name="nagari" {...{ dark, mini }} />
      <WatchCrown name="nagari" {...{ dark, now, wind }} />
      {s.showDate && (
        <Layer w={300}>
          <text y="42" textAnchor="middle" className="nagari" fontSize="8" fill={dark ? '#e6dcc2' : '#3a2822'}>{day(now, { weekday: 'long' }, 'hi-IN')}</text>
        </Layer>
      )}
      <Hand w={300} angle={a.hour} lift={2}>{hand(50, 3.4, a.hour)}</Hand>
      <Hand w={300} angle={a.minute} lift={3}>{hand(79, 2.8, a.minute)}</Hand>
      {s.showSeconds && (
        <Hand key={now.getMinutes()} w={300} angle={a.second} sweep={60} lift={4}>
          <path d="M-.35 -83H.35L.6 20H-.6Z" fill="var(--accent)" /><circle r="3" fill="var(--accent)" />
        </Hand>
      )}
      <Layer w={300}><circle r="1.6" fill={dark ? '#fff0cf' : '#f3ead6'} /></Layer>
      <Glass r={90} w={300} />
    </>
  );
};

// The day in 60 ghati, the old Indian unit of 24 minutes. The brass gnomon throws the shadow that shows the time.
export const Yantra: React.FC<FaceProps> = ({ now, settings: s, dark, mini }) => {
  const g = ghati(now);
  const angle = g.total * 6 - 90;
  const ink = dark ? '#d9b978' : '#2a221b';
  return (
    <>
      <Photo name="yantra" {...{ dark, mini }} />
      <svg className="layer blend" viewBox="-125 -125 250 250" aria-hidden="true">
        <defs><linearGradient id="fall" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={dark ? '#02040c' : '#3a2418'} stopOpacity=".75" /><stop offset="1" stopColor={dark ? '#02040c' : '#3a2418'} stopOpacity=".28" /></linearGradient></defs>
        <g transform={`rotate(${angle})`}><path d="M-4.6 0L-.5 -97H.5L4.6 0Z" fill="url(#fall)" /></g>
      </svg>
      <Layer w={250}>
        <g textAnchor="middle" fill={ink} transform={`translate(0 ${Math.cos((angle * Math.PI) / 180) > 0 ? 26 : -40})`}>
          <text className="nagari" fontSize="15">{devanagari(g.ghati)}<tspan fontSize="8.5" dx="2.5">घटी</tspan>{s.showSeconds && <><tspan dx="4">{devanagari(pad(g.pal))}</tspan><tspan fontSize="8.5" dx="2.5">पल</tspan></>}</text>
          <text y="12" fontSize="7.6">{s.showSeconds ? `${g.ghati} ghati, ${g.pal} pal` : `${g.ghati} ghati`}</text>
          <text y="21" fontSize="6" opacity=".78">since 6 in the morning</text>
          {s.showDate && <text y="29" fontSize="5.4" opacity=".78">{day(now, { day: 'numeric', month: 'long' })}</text>}
        </g>
      </Layer>
      <Hand w={250} angle={angle} lift={2.5}>
        <path d="M-1.5 9L-.35 -90H.35L1.5 9Z" fill="var(--accent)" /><circle r="4.4" fill="var(--accent)" />
      </Hand>
      <Layer w={250}><circle r="2.3" cx="-.7" cy="-.8" fill="#fff" opacity=".35" /></Layer>
    </>
  );
};

export const Washi: React.FC<FaceProps> = ({ now, settings: s, dark, mini }) => {
  const a = angles(now);
  const metal: [string, string] = dark ? ['#ffe9b8', '#a8742a'] : ['#5a4a3c', '#17110c'];
  return (
    <>
      <Photo name="washi" {...{ dark, mini }} />
      {s.showDate && (
        <Layer w={240}><text y="-46" textAnchor="middle" className="serif" fontSize="7.4" fill={dark ? '#e3b765' : '#5b4120'}>{day(now, { day: 'numeric', month: 'long' })}</text></Layer>
      )}
      <Hand w={240} angle={a.hour} lift={2.4}><Facet angle={a.hour} metal={metal} half={[[1.6, -12], [2.3, 10], [0.5, 53]]} /></Hand>
      <Hand w={240} angle={a.minute} lift={3.4}><Facet angle={a.minute} metal={metal} half={[[1.4, -14], [1.9, 12], [0.4, 80]]} /></Hand>
      {s.showSeconds && (
        <Hand key={now.getMinutes()} w={240} angle={a.second} sweep={60} lift={4.4}>
          <path d="M-.2 -84H.2L.4 24H-.4Z" fill="var(--accent)" /><circle cy="24" r="1.7" fill="var(--accent)" />
        </Hand>
      )}
      <Layer w={240}><circle r="2.6" fill={dark ? '#f0c97c' : '#2a2018'} /></Layer>
    </>
  );
};

export const Jali: React.FC<FaceProps> = ({ now, settings: s, dark, mini }) => {
  const a = angles(now);
  const metal: [string, string] = dark ? ['#ffe3ad', '#8a5c22'] : ['#c99a52', '#5e3c12'];
  const [x, y] = polar(30, a.hour); // the light behind the stone follows the hour hand
  return (
    <>
      <div className="layer behind" style={{ background: `radial-gradient(circle at ${50 + x}% ${50 + y}%, ${dark ? '#ffe2a6, #f0893a 24%, #4a130c 58%, #1c0605' : '#fff3d2, #d8a55c 40%, #7a4a28 85%'})` }} />
      <Photo name="jali" {...{ dark, mini }} />
      {s.showDate && (
        <Layer w={240}><text y="24" textAnchor="middle" className="serif" fontSize="8" fill={dark ? '#2e0d06' : '#4a3a2c'}>{day(now, { day: 'numeric', month: 'short' })}</text></Layer>
      )}
      <Hand w={240} angle={a.hour} lift={3}><Facet angle={a.hour} metal={metal} half={[[2.2, -12], [2.2, 20], [5.2, 38], [0.3, 60]]} /></Hand>
      <Hand w={240} angle={a.minute} lift={4}><Facet angle={a.minute} metal={metal} half={[[1.9, -14], [1.9, 48], [4.4, 66], [0.3, 88]]} /></Hand>
      {s.showSeconds && (
        <Hand key={now.getMinutes()} w={240} angle={a.second} sweep={60} lift={5}>
          <path d="M-.35 -94H.35L.6 22H-.6Z" fill="var(--accent)" /><circle r="3" fill="var(--accent)" />
        </Hand>
      )}
      <Layer w={240}><circle r="1.6" fill="#fff0cf" /></Layer>
    </>
  );
};
