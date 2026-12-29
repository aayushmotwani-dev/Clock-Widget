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

  const hours = time.getHours();
  return {
    hours,
    minutes: time.getMinutes(),
    seconds: time.getSeconds(),
    ampm: hours >= 12 ? 'PM' : 'AM',
    date: time.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    rawDate: time
  };
};
