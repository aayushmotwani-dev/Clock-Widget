import React, { useEffect, useRef } from 'react';
import { Icon } from './Icon';

// A sheet at the side, or at the bottom on a phone. The clock stays visible, so every change can be seen at once.
export const Panel: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    return () => before?.focus();
  }, []);
  return (
    <aside className="panel" role="dialog" aria-label={title} tabIndex={-1} ref={box}>
      <header><h2>{title}</h2><button type="button" className="round-btn" aria-label={`Close ${title.toLowerCase()}`} onClick={onClose}><Icon name="close" /></button></header>
      <div className="panel-body">{children}</div>
    </aside>
  );
};

export const Toggle: React.FC<{ label: string; checked: boolean; onChange: (v: boolean) => void }> = ({ label, checked, onChange }) => (
  <button type="button" role="switch" className="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}><i /></button>
);

export const Choice = <T extends string | number>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) => (
  <div className="choice" role="group" aria-label={label}>
    {options.map(([v, text]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}
  </div>
);
