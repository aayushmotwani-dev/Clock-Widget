import React, { useLayoutEffect, useRef, useState } from 'react';
import { TimeState, ThemeModeData, ClockSettings } from '../types';
import { handAngles } from '../logic';

interface ClockFaceProps {
  time: TimeState;
  mode: 'light' | 'dark';
  themeStyles: ThemeModeData;
  settings: ClockSettings;
  overrideScale?: number;
  overrideColor?: string | null;
}

// Helpers
const getDisplayHours = (hours: number, is24Hour: boolean): string => {
  if (is24Hour) return hours.toString().padStart(2, '0');
  const h = hours % 12 || 12;
  return h.toString().padStart(2, '0');
};
const pad = (num: number) => num.toString().padStart(2, '0');

// Hook to resolve color
const useActiveColor = (settings: ClockSettings, overrideColor?: string | null) => {
  const color = overrideColor || settings.customColor;
  return color ? { color } : {};
};

// Scales a face designed for width x height pixels to the space it gets, on every screen and in Widget Mode.
const Fit: React.FC<{ width: number; height: number; children: React.ReactNode }> = ({ width, height, children }) => {
  const box = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => setZoom(Math.min(el.clientWidth / width, el.clientHeight / height) || 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height]);

  return (
    <div ref={box} className="w-full h-full animate-in fade-in zoom-in-95 duration-700 ease-out">
      <div className="w-full h-full flex items-center justify-center" style={{ zoom }}>{children}</div>
    </div>
  );
};

type FaceInfo = { time: TimeState; settings: ClockSettings; className?: string; style?: React.CSSProperties };

const AmPm: React.FC<FaceInfo> = ({ time, settings, className = '', style }) =>
  settings.is24Hour ? null : <span className={className} style={style}>{time.ampm}</span>;

const DateLine: React.FC<FaceInfo> = ({ time, settings, className = '', style }) =>
  settings.showDate ? <div className={className} style={style}>{time.date}</div> : null;

// Seconds and AM/PM as a small line, for the faces that only show hours and minutes in large type
const Details: React.FC<FaceInfo> = ({ time, settings, className = '', style }) => {
  const parts = [settings.showSeconds && pad(time.seconds), !settings.is24Hour && time.ampm].filter(Boolean);
  return parts.length ? <div className={`tabular-nums tracking-widest ${className}`} style={style}>{parts.join(' ')}</div> : null;
};

// Round faces are sized by the shorter side of the stage, so they stay circles in every window.
const RoundWrapper: React.FC<{children: React.ReactNode}> = ({ children }) => (
  <div className="w-full h-full flex items-center justify-center animate-in fade-in zoom-in-95 duration-700 ease-out" style={{ containerType: 'size' }}>
    {children}
  </div>
);
const ROUND_FACE: React.CSSProperties = { width: '90cqmin', height: '90cqmin', maxHeight: 'none' };
// Text on a round face grows with the face
const ROUND_TEXT: React.CSSProperties = { fontSize: 'max(11px, 2.6cqmin)' };

// One hour mark at the edge of the face. The full-size parent turns around the centre of the clock.
const HourMark: React.FC<{ hour: number; className: string; color?: string }> = ({ hour, className, color }) => (
  <div className="absolute inset-0" style={{ transform: `rotate(${hour * 30}deg)` }}>
    <div className={`absolute left-1/2 -translate-x-1/2 ${className}`} style={{ backgroundColor: color }} />
  </div>
);

// Fixed star positions. Random values inside the component made the stars jump every second.
const STARS = [...Array(20)].map(() => ({ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 2}s` }));

// --- FACES ---

export const SwissClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const angle = handAngles(time.rawDate);
  const activeColorStyle = useActiveColor(settings, overrideColor);
  const activeColorVal = overrideColor || settings.customColor;

  return (
    <RoundWrapper>
      <div style={ROUND_FACE} className={`relative rounded-full ${themeStyles.containerClass}`}>
         <div className="absolute inset-0 rounded-full">
           {[...Array(12)].map((_, i) => (
             <HourMark key={i} hour={i} className={`w-[1.4cqmin] h-[4cqmin] top-[2.6cqmin] ${mode === 'dark' ? 'bg-gray-300' : 'bg-gray-800'}`} color={activeColorVal || undefined} />
           ))}
         </div>
         {settings.showDate && (
           <div className={`absolute right-[20%] top-1/2 -translate-y-1/2 border px-[0.6em] py-[0.1em] rounded font-semibold tracking-wider ${mode === 'dark' ? 'border-gray-700 bg-gray-800 text-gray-200' : 'border-gray-300 bg-gray-100 text-gray-800'}`} style={{ ...activeColorStyle, ...ROUND_TEXT }}>
             {time.rawDate.getDate()}
           </div>
         )}
         <div 
           className={`absolute top-[25%] left-1/2 -ml-[3px] w-[6px] h-[25%] bg-current origin-bottom rounded-full shadow-lg transition-transform duration-500 ease-out ${mode === 'dark' ? 'text-white' : 'text-black'}`}
           style={{ transform: `rotate(${angle.hour}deg)`, ...activeColorStyle }}
         />
         <div 
           className={`absolute top-[10%] left-1/2 -ml-[2px] w-[4px] h-[40%] bg-current origin-bottom rounded-full shadow-lg transition-transform duration-500 ease-out ${mode === 'dark' ? 'text-white' : 'text-black'}`}
           style={{ transform: `rotate(${angle.minute}deg)`, ...activeColorStyle }}
         />
         {settings.showSeconds && (
           <div 
             className={`absolute top-[10%] left-1/2 -ml-[1px] w-[2px] h-[40%] origin-bottom rounded-full shadow-sm transition-transform duration-100 linear ${themeStyles.accentClass}`}
             style={{ transform: `rotate(${angle.second}deg)` }}
           ></div>
         )}
         <div className={`absolute top-1/2 left-1/2 -ml-1.5 -mt-1.5 w-3 h-3 rounded-full ring-2 ring-white ${mode === 'dark' ? 'bg-black' : 'bg-black'}`}></div>
      </div>
    </RoundWrapper>
  );
};

export const GalaxyClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const angle = handAngles(time.rawDate);
  const activeColorStyle = useActiveColor(settings, overrideColor);

  return (
    <RoundWrapper>
      <div style={ROUND_FACE} className={`relative rounded-full overflow-hidden ${themeStyles.containerClass}`}>
         {/* Stars background effect */}
         <div className="absolute inset-0 opacity-50">
             {STARS.map((style, i) => (
                 <div key={i} className="absolute bg-white rounded-full w-0.5 h-0.5 animate-pulse" style={style}></div>
             ))}
         </div>

         {/* Indices */}
         <div className="absolute inset-0 rounded-full">
           {[...Array(12)].map((_, i) => (
             <HourMark key={i} hour={i} className={`w-1 h-1 rounded-full top-6 ${mode === 'dark' ? 'bg-white shadow-[0_0_5px_white]' : 'bg-blue-900'}`} />
           ))}
         </div>

         <div className={`absolute bottom-1/4 left-1/2 -translate-x-1/2 uppercase tracking-[0.3em] opacity-60 ${themeStyles.subTextClass}`} style={ROUND_TEXT}>Nebula</div>
         <DateLine time={time} settings={settings} className={`absolute bottom-[18%] inset-x-0 text-center opacity-80 ${themeStyles.textClass}`} style={{ ...activeColorStyle, ...ROUND_TEXT }} />

         {/* Hands */}
         <div 
           className={`absolute top-[25%] left-1/2 -ml-[1px] w-[2px] h-[25%] bg-current origin-bottom rounded-full transition-transform duration-500 ease-out ${themeStyles.textClass}`}
           style={{ transform: `rotate(${angle.hour}deg)`, ...activeColorStyle }}
         />
         <div 
           className={`absolute top-[15%] left-1/2 -ml-[0.5px] w-[1px] h-[35%] bg-current origin-bottom rounded-full transition-transform duration-500 ease-out ${themeStyles.textClass}`}
           style={{ transform: `rotate(${angle.minute}deg)`, ...activeColorStyle }}
         />
         {settings.showSeconds && (
           <div 
             className={`absolute top-[15%] left-1/2 -ml-[0.5px] w-[1px] h-[35%] origin-bottom rounded-full ${themeStyles.accentClass}`}
             style={{ transform: `rotate(${angle.second}deg)` }}
           >
             <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${themeStyles.accentClass}`}></div>
           </div>
         )}
         <div className={`absolute top-1/2 left-1/2 -ml-1 -mt-1 w-2 h-2 rounded-full bg-white`}></div>
      </div>
    </RoundWrapper>
  );
};

export const NasaClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  return (
    <Fit width={520} height={300}>
      <div className={`relative w-full h-full flex flex-col items-center justify-center p-4 font-mono ${themeStyles.textClass}`}>
        <div className={`absolute inset-4 border-2 border-dashed opacity-20 rounded-lg ${mode === 'dark' ? 'border-green-500' : 'border-black'}`}></div>
        <div className="absolute top-6 left-6 text-xs flex flex-col gap-1 opacity-70">
           <span>STS-135</span>
           <span>T-MINUS</span>
        </div>
        <div className="absolute top-6 right-6 text-xs flex flex-col items-end gap-1 opacity-70">
           <span>ORBIT: 213</span>
           <span>APOGEE: OK</span>
        </div>
        
        {/* Orbital ring */}
        <div className={`absolute w-64 h-64 rounded-full border border-current opacity-20 animate-spin-slow`}>
           <div className="absolute -top-1 left-1/2 w-2 h-2 bg-current rounded-full"></div>
        </div>

        <div className={`z-10 flex flex-col items-center p-8 rounded-lg ${themeStyles.containerClass}`} style={{ borderColor: overrideColor ? `${overrideColor}40` : undefined }}>
           <div className="text-6xl font-bold tracking-tighter" style={activeColorStyle}>
             {getDisplayHours(time.hours, settings.is24Hour)}{pad(time.minutes)}
           </div>
           <Details time={time} settings={settings} className="text-xl mt-2 w-full text-right" style={activeColorStyle} />
        </div>
        
        {settings.showDate && <div className="absolute bottom-8 font-bold tracking-widest text-xs opacity-60">MISSION TIME: {time.date.toUpperCase()}</div>}
      </div>
    </Fit>
  );
};

export const WashiClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const angle = handAngles(time.rawDate);
  const activeColorStyle = useActiveColor(settings, overrideColor);

  return (
    <RoundWrapper>
      <div style={ROUND_FACE} className={`relative rounded-full ${themeStyles.containerClass}`}>
         {/* Washi Texture Overlay */}
         <div className="absolute inset-0 rounded-full opacity-30 bg-[url('https://www.transparenttextures.com/patterns/rice-paper.png')]"></div>
         
         {/* Gold flakes */}
         <div className="absolute inset-0 rounded-full overflow-hidden">
             <div className="absolute top-10 left-20 w-8 h-8 bg-yellow-400 opacity-20 blur-xl rounded-full"></div>
             <div className="absolute bottom-20 right-10 w-12 h-12 bg-yellow-500 opacity-10 blur-xl rounded-full"></div>
         </div>

         <DateLine time={time} settings={settings} className={`absolute bottom-[24%] inset-x-0 text-center tracking-wider font-japan opacity-90 ${themeStyles.textClass}`} style={{ ...activeColorStyle, ...ROUND_TEXT }} />

         {/* Minimal indices */}
         <div className="absolute inset-0 rounded-full">
           {[0, 3, 6, 9].map((i) => (
             <HourMark key={i} hour={i} className={`w-1 h-3 top-4 ${mode === 'dark' ? 'bg-[#d4af37]' : 'bg-red-800'}`} />
           ))}
         </div>

         {/* Hands */}
         <div 
           className={`absolute top-[25%] left-1/2 -ml-[2px] w-[4px] h-[25%] bg-current origin-bottom rounded-sm shadow-sm transition-transform duration-500 ease-out ${themeStyles.textClass}`}
           style={{ transform: `rotate(${angle.hour}deg)`, ...activeColorStyle }}
         />
         <div 
           className={`absolute top-[10%] left-1/2 -ml-[1px] w-[2px] h-[40%] bg-current origin-bottom rounded-sm shadow-sm transition-transform duration-500 ease-out ${themeStyles.textClass}`}
           style={{ transform: `rotate(${angle.minute}deg)`, ...activeColorStyle }}
         />
         {settings.showSeconds && (
           <div 
             className={`absolute top-[10%] left-1/2 -ml-[0.5px] w-[1px] h-[40%] origin-bottom rounded-full ${themeStyles.accentClass}`}
             style={{ transform: `rotate(${angle.second}deg)` }}
           ></div>
         )}
         <div className={`absolute top-1/2 left-1/2 -ml-1 -mt-1 w-2 h-2 rounded-full ${mode === 'dark' ? 'bg-[#d4af37]' : 'bg-red-800'}`}></div>
      </div>
    </RoundWrapper>
  );
};

export const JaliClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);

  return (
    <RoundWrapper>
      <div style={ROUND_FACE} className={`relative rounded-full ${themeStyles.containerClass} overflow-hidden`}>
         {/* Shadow play from "lattice" */}
         <div className="absolute inset-0 rounded-full opacity-10 bg-[radial-gradient(circle_at_center,_transparent_40%,_black_100%)]"></div>
         
         <Fit width={330} height={330}>
         <div className={`z-10 flex flex-col items-center justify-center font-india ${themeStyles.textClass}`} style={activeColorStyle}>
            <span className="text-xs tracking-widest mb-2 opacity-60">JALI</span>
            <div className="flex items-baseline">
               <span className="text-6xl font-bold drop-shadow-md">{getDisplayHours(time.hours, settings.is24Hour)}</span>
               <span className="text-4xl px-1 opacity-50">:</span>
               <span className="text-6xl font-light drop-shadow-md">{pad(time.minutes)}</span>
            </div>
            <Details time={time} settings={settings} className="text-base mt-1 opacity-80" />
            {settings.showDate && <div className="mt-4 text-sm border-t border-current pt-1 opacity-80">{time.date}</div>}
         </div>
         </Fit>
      </div>
    </RoundWrapper>
  );
};

// Outside of FlipClock: a component defined inside would be rebuilt every second
const FlipCard: React.FC<{ value: string; label: string; style: React.CSSProperties }> = ({ value, label, style }) => (
  <div className="flex flex-col items-center">
    <div className="relative bg-[#222] rounded-lg p-8 shadow-2xl border-b-2 border-black [perspective:600px]">
      <div className="absolute inset-x-0 top-1/2 h-[2px] bg-black/40 z-20"></div>
      <span key={value} className="block font-flip text-9xl text-neutral-100 tracking-wider leading-none relative z-10 animate-flip" style={style}>{value}</span>
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-lg"></div>
    </div>
    <span className="text-sm uppercase mt-3 px-3 py-0.5 rounded-full font-bold text-white bg-black/60" style={style}>{label}</span>
  </div>
);

export const FlipClock: React.FC<ClockFaceProps> = ({ time, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  
  return (
    <Fit width={760} height={360}>
      <div className="flex flex-col items-center justify-center gap-6">
        <div className="flex items-center gap-8">
          <FlipCard value={getDisplayHours(time.hours, settings.is24Hour)} label={settings.is24Hour ? 'Hours' : `Hours ${time.ampm}`} style={activeColorStyle} />
          <FlipCard value={pad(time.minutes)} label="Minutes" style={activeColorStyle} />
          {settings.showSeconds && <FlipCard value={pad(time.seconds)} label="Seconds" style={activeColorStyle} />}
        </div>
        <DateLine time={time} settings={settings} className="text-xl px-4 py-1 rounded-full font-semibold text-white bg-black/60" style={activeColorStyle} />
      </div>
    </Fit>
  );
};

const NixieDigit: React.FC<{ value: string; className: string; style: React.CSSProperties }> = ({ value, className, style }) => (
  <div className="relative w-24 h-40 bg-black/40 rounded-full border border-white/5 flex items-center justify-center shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] overflow-hidden">
    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30 mix-blend-overlay"></div>
    <span className={`font-mono text-8xl z-10 ${className} animate-flicker`} style={style}>{value}</span>
  </div>
);

export const NixieClock: React.FC<ClockFaceProps> = ({ time, themeStyles, settings, overrideColor }) => {
  const activeColor = overrideColor || settings.customColor;
  const colorStyle = activeColor ? { color: activeColor, textShadow: `0 0 10px ${activeColor}, 0 0 20px ${activeColor}` } : {};

  return (
    <Fit width={800} height={320}>
      <div className="flex flex-col items-center justify-center gap-4 p-6 bg-black/80 rounded-xl border-4 border-gray-800 shadow-[0_0_50px_rgba(0,0,0,1)]">
        <div className="flex items-end gap-4">
          <div className="flex gap-2">{getDisplayHours(time.hours, settings.is24Hour).split('').map((d, i) => <NixieDigit key={`h-${i}`} value={d} className={themeStyles.textClass} style={colorStyle} />)}</div>
          <div className="flex flex-col gap-4 mb-12 animate-pulse">
             <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_10px_orange]" style={activeColor ? {backgroundColor: activeColor, boxShadow: `0 0 10px ${activeColor}`} : {}}></div>
             <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_10px_orange]" style={activeColor ? {backgroundColor: activeColor, boxShadow: `0 0 10px ${activeColor}`} : {}}></div>
          </div>
          <div className="flex gap-2">{pad(time.minutes).split('').map((d, i) => <NixieDigit key={`m-${i}`} value={d} className={themeStyles.textClass} style={colorStyle} />)}</div>
          {settings.showSeconds && (
            <div className="flex gap-2 scale-75 origin-bottom ml-2">
               {pad(time.seconds).split('').map((d, i) => <NixieDigit key={`s-${i}`} value={d} className={themeStyles.textClass} style={colorStyle} />)}
            </div>
          )}
        </div>
        <div className={`flex gap-6 text-lg font-mono tracking-widest ${themeStyles.textClass}`} style={colorStyle}>
          <AmPm time={time} settings={settings} />
          <DateLine time={time} settings={settings} />
        </div>
      </div>
    </Fit>
  );
};

export const AppleClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  return (
    <Fit width={660} height={340}>
      <div className={`relative flex flex-col items-center justify-center w-full h-full p-8 ${themeStyles.textClass}`} style={activeColorStyle}>
        <div className={`absolute top-10 left-10 w-32 h-32 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow ${mode === 'dark' ? 'bg-blue-600' : 'bg-blue-400'}`}></div>
        <div className={`absolute bottom-10 right-10 w-32 h-32 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow ${mode === 'dark' ? 'bg-purple-600' : 'bg-purple-400'}`}></div>
        <div className="z-10 flex flex-col items-center">
          <div className="text-8xl font-thin tracking-tighter flex items-baseline space-x-2">
            <span className="font-bold">{getDisplayHours(time.hours, settings.is24Hour)}</span>
            <span className="animate-pulse">:</span>
            <span className="font-light">{pad(time.minutes)}</span>
            {settings.showSeconds && <span className="text-4xl font-light opacity-70 ml-2">{pad(time.seconds)}</span>}
            <AmPm time={time} settings={settings} className="text-2xl font-medium tracking-normal opacity-80" />
          </div>
          {settings.showDate && <div className={`text-xl font-medium mt-2 uppercase tracking-widest opacity-80 ${themeStyles.subTextClass}`} style={activeColorStyle}>{time.date}</div>}
        </div>
      </div>
    </Fit>
  );
};

export const MicrosoftClock: React.FC<ClockFaceProps> = ({ time, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  return (
    <Fit width={600} height={330}>
      <div className={`relative w-full h-full flex flex-col p-6 justify-between ${themeStyles.textClass}`} style={activeColorStyle}>
         <div className="z-10 flex flex-col">
            <span className="text-8xl font-light tracking-tight leading-none mb-1">
              {getDisplayHours(time.hours, settings.is24Hour)}<span className="opacity-50">:</span>{pad(time.minutes)}<AmPm time={time} settings={settings} className="text-3xl tracking-normal ml-3 opacity-80" />
            </span>
             {settings.showSeconds && <span className="text-4xl font-light opacity-60">{pad(time.seconds)}</span>}
            {settings.showDate && <span className={`text-2xl font-light mt-4 ${themeStyles.subTextClass}`} style={activeColorStyle}>{time.date}</span>}
         </div>
      </div>
    </Fit>
  );
};

export const JapanClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  return (
    <Fit width={520} height={280}>
      <div className={`relative w-full h-full flex items-center justify-center overflow-hidden ${themeStyles.textClass}`} style={activeColorStyle}>
        <div className="absolute top-0 right-10 text-pink-300 text-4xl opacity-50 animate-bounce delay-75">❀</div>
        <div className={`absolute w-64 h-64 rounded-full opacity-5 blur-2xl ${mode === 'dark' ? 'bg-red-600' : 'bg-red-500'}`}></div>
        <div className={`z-10 flex flex-row-reverse items-start gap-8 border-r-2 pr-8 ${mode === 'dark' ? 'border-red-500/20' : 'border-red-900/20'}`} style={{ borderColor: overrideColor ? `${overrideColor}40` : undefined }}>
          {settings.showDate && <div className={`writing-vertical-rl font-japan tracking-widest text-lg h-40 flex items-center justify-center border-l pl-2 ${themeStyles.subTextClass}`} style={{ ...activeColorStyle, borderColor: overrideColor ? `${overrideColor}40` : undefined }}>{time.date}</div>}
          <div className="flex flex-col items-center font-japan">
            <span className="text-8xl font-black leading-none">{getDisplayHours(time.hours, settings.is24Hour)}</span>
            <span className="text-xl -my-2 opacity-50">time</span>
            <span className="text-8xl font-light leading-none">{pad(time.minutes)}</span>
            <Details time={time} settings={settings} className="text-lg mt-2 opacity-70" />
          </div>
        </div>
        <style>{`.writing-vertical-rl { writing-mode: vertical-rl; text-orientation: upright; }`}</style>
      </div>
    </Fit>
  );
};

export const IndiaClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  return (
    <Fit width={520} height={290}>
      <div className={`relative w-full h-full flex flex-col items-center justify-center ${themeStyles.textClass}`} style={activeColorStyle}>
        <div className={`z-10 flex flex-col items-center border-y-2 py-6 px-12 backdrop-blur-sm shadow-xl rounded-full ${mode === 'dark' ? 'bg-orange-950/50 border-orange-500/30' : 'bg-orange-50/80 border-orange-900/30'}`} style={{ borderColor: overrideColor ? `${overrideColor}40` : undefined }}>
           <span className="font-india text-7xl tracking-wide drop-shadow-sm">
             {getDisplayHours(time.hours, settings.is24Hour)}<span className="text-4xl align-top opacity-60 px-1">:</span>{pad(time.minutes)}
           </span>
           <Details time={time} settings={settings} className="font-india text-lg opacity-80" />
           {settings.showDate && <span className="font-india text-lg mt-2 border-t pt-1 w-full text-center opacity-80" style={{ ...activeColorStyle, borderColor: overrideColor ? `${overrideColor}40` : undefined }}>{time.date}</span>}
        </div>
      </div>
    </Fit>
  );
};

export const ChinaClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  return (
    <Fit width={520} height={290}>
      <div className="relative w-full h-full flex items-center justify-center p-4">
        <div className={`z-10 flex flex-col items-center p-8 rounded-xl shadow-2xl border ${themeStyles.textClass} ${mode === 'dark' ? 'bg-red-950 border-yellow-600/20' : 'bg-red-50 border-red-200'}`} style={{ borderColor: overrideColor ? `${overrideColor}40` : undefined, ...activeColorStyle }}>
          <div className="flex items-center space-x-4 font-china">
             <div className="flex flex-col items-center">
                <span className="text-7xl font-bold">{getDisplayHours(time.hours, settings.is24Hour)}</span>
             </div>
             <span className="text-4xl animate-pulse text-yellow-600" style={activeColorStyle}>✦</span>
             <div className="flex flex-col items-center">
                <span className="text-7xl font-bold">{pad(time.minutes)}</span>
             </div>
          </div>
          <Details time={time} settings={settings} className="mt-1 font-china text-lg" />
          {settings.showDate && <div className={`mt-2 font-china text-lg tracking-wider ${themeStyles.subTextClass}`} style={activeColorStyle}>{time.date}</div>}
        </div>
      </div>
    </Fit>
  );
};

export const WordClock: React.FC<ClockFaceProps> = ({ time, mode, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  const activeColor = overrideColor || settings.customColor;
  
  const m = time.minutes;
  const h = time.hours % 12 || 12;
  const nextH = (time.hours + 1) % 12 || 12;
  const isHalf = m >= 30 && m < 35;
  const isTenPast = m >= 10 && m < 15;
  const isTenTo = m >= 50 && m < 55;
  const isQuarterPast = m >= 15 && m < 20;
  const isQuarterTo = m >= 45 && m < 50;
  const isOClock = m < 5;
  const isPast = m >= 5 && m < 35;
  const isTo = m >= 35;
  const activeHour = isTo ? nextH : h;

  const word = (text: string, active: boolean) => (
    <span
      className={`transition-all duration-500 ${active ? themeStyles.accentClass : 'opacity-40'}`}
      style={active ? { ...activeColorStyle, textShadow: activeColor ? `0 0 15px ${activeColor}` : undefined } : undefined}
    >
      {text}
    </span>
  );

  return (
    <Fit width={780} height={480}>
      <div className={`grid grid-cols-6 gap-x-4 gap-y-2 text-4xl font-mono leading-relaxed text-center ${themeStyles.textClass}`}>
         <div className="col-span-6 flex justify-between px-8">{word("IT", true)}{word("IS", true)}{word("HALF", isHalf)}{word("TEN", isTenPast || isTenTo)}</div>
         <div className="col-span-6 flex justify-between px-4">{word("QUARTER", isQuarterPast || isQuarterTo)}{word("TWENTY", (m >= 20 && m < 30) || (m >= 35 && m < 45))}</div>
         <div className="col-span-6 flex justify-between px-8">{word("FIVE", (m >= 5 && m < 10) || (m >= 25 && m < 30) || (m >= 35 && m < 40) || (m >= 55))}{word("MINUTES", !isOClock && !isHalf && !isQuarterPast && !isQuarterTo)}</div>
         <div className="col-span-6 flex justify-center gap-8">{word("PAST", isPast && !isOClock)}{word("TO", isTo && !isOClock)}</div>
         <div className="col-span-6 flex justify-center gap-4 mt-2 font-bold">{word("ONE", activeHour === 1)}{word("TWO", activeHour === 2)}{word("THREE", activeHour === 3)}{word("FOUR", activeHour === 4)}{word("FIVE", activeHour === 5)}{word("SIX", activeHour === 6)}</div>
         <div className="col-span-6 flex justify-center gap-4 font-bold">{word("SEVEN", activeHour === 7)}{word("EIGHT", activeHour === 8)}{word("NINE", activeHour === 9)}{word("TEN", activeHour === 10)}{word("ELEVEN", activeHour === 11)}{word("TWELVE", activeHour === 12)}</div>
         <div className="col-span-6 flex justify-center mt-2">{word("O'CLOCK", isOClock)}</div>
         <DateLine time={time} settings={settings} className={`col-span-6 text-lg mt-2 ${mode === 'dark' ? 'text-stone-300' : 'text-stone-600'}`} />
      </div>
    </Fit>
  );
};

export const BinaryClock: React.FC<ClockFaceProps> = ({ time, themeStyles, settings, overrideColor }) => {
  const activeColorStyle = useActiveColor(settings, overrideColor);
  const activeColor = overrideColor || settings.customColor;
  
  const hStr = getDisplayHours(time.hours, settings.is24Hour);
  const mStr = pad(time.minutes);
  const sStr = pad(time.seconds);
  const digits = [parseInt(hStr[0]), parseInt(hStr[1]), parseInt(mStr[0]), parseInt(mStr[1]), parseInt(sStr[0]), parseInt(sStr[1])];
  const rows = [8, 4, 2, 1];

  return (
    <Fit width={700} height={400}>
      <div className={`flex flex-col items-center gap-6 ${themeStyles.subTextClass}`}>
      <div className="flex gap-8">
        {digits.slice(0, settings.showSeconds ? 6 : 4).map((digit, colIndex) => (
          <div key={colIndex} className={`flex flex-col gap-3 ${colIndex === 1 || (colIndex === 3 && settings.showSeconds) ? 'mr-8' : ''}`}>
             {rows.map((val) => {
               const isOn = (digit & val) === val;
               return (
                 <div 
                   key={val} 
                   className={`w-12 h-12 rounded-full transition-all duration-300 transform ${isOn ? `scale-110 ${themeStyles.accentClass}` : `scale-90 ${themeStyles.textClass}`}`}
                   style={isOn ? { ...activeColorStyle, backgroundColor: activeColor || undefined, boxShadow: activeColor ? `0 0 10px ${activeColor}` : undefined } : undefined}
                 ></div>
               );
             })}
          </div>
        ))}
      </div>
      <div className="flex gap-6 text-xl" style={activeColorStyle}>
        <AmPm time={time} settings={settings} />
        <DateLine time={time} settings={settings} />
      </div>
      </div>
    </Fit>
  );
};
