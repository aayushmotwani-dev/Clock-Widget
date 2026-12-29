import React from 'react';

const PATHS = {
  alarm: 'M12 8v5l3 2M5 4 2.5 6.5M19 4l2.5 2.5M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  widget: 'M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15',
  prev: 'm14.5 5-7 7 7 7',
  next: 'm9.5 5 7 7-7 7',
  shuffle: 'M3 7h3.5c2 0 3.3 1 4.3 2.6l2.4 4c1 1.6 2.3 2.4 4.3 2.4H21M3 17h3.5c1.6 0 2.7-.6 3.6-1.6M14 8.6c.9-1 2-1.6 3.5-1.6H21M18.5 4.5 21 7l-2.5 2.5M18.5 13.5 21 16l-2.5 2.5',
  close: 'M6 6l12 12M18 6 6 18',
  bin: 'M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5',
  plus: 'M12 5v14M5 12h14',
  full: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
};

export const Icon: React.FC<{ name: keyof typeof PATHS }> = ({ name }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
