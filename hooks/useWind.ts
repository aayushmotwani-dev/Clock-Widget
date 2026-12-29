import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface Wind {
  shift: number; // milliseconds between the real time and the time on the dial
  by: (ms: number) => void;
  end: () => void; // let go: after a moment the clock runs back to the real time
}

export const useWind = (): Wind => {
  const [shift, setShift] = useState(0);
  const value = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef(0);

  const stop = useCallback(() => { clearTimeout(timer.current); cancelAnimationFrame(frame.current); }, []);
  const set = useCallback((ms: number) => { value.current = ms; setShift(ms); }, []);
  const by = useCallback((ms: number) => { stop(); set(value.current + ms); }, [stop, set]);
  const end = useCallback(() => {
    stop();
    timer.current = setTimeout(() => {
      const from = value.current, start = performance.now();
      const run = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1500;
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / run);
        set(t === 1 ? 0 : from * (0.5 + 0.5 * Math.cos(t * Math.PI)));
        if (t < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    }, 1800);
  }, [stop, set]);

  useEffect(() => stop, [stop]);
  return useMemo(() => ({ shift, by, end }), [shift, by, end]);
};
