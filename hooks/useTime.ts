import { useState, useEffect } from 'react';
import { TimeState } from '../types';

export const useTime = (): TimeState => {
  const [time, setTime] = useState<Date>(new Date());

  useEffect(() => {
    // Wait for the start of the next second each time. A fixed 1000 ms interval drifts and skips seconds.
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setTime(new Date());
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    return () => clearTimeout(timer);
  }, []);

  return { hours: time.getHours(), minutes: time.getMinutes(), rawDate: time };
};
