import { useEffect, useState } from 'react';

// useState that survives a reload. Objects are merged with the defaults, so settings added later get a value.
export const useStored = <T,>(key: string, initial: T) => {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (saved === null || typeof saved !== typeof initial || Array.isArray(saved) !== Array.isArray(initial)) return initial;
      return typeof initial === 'object' && !Array.isArray(initial) ? { ...initial, ...saved } : saved;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is blocked or full: the app still works, it only forgets on reload.
    }
  }, [key, value]);

  return [value, setValue] as const;
};
