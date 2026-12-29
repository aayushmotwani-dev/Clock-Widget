export interface TimeState {
  hours: number;
  minutes: number;
  rawDate: Date;
}

export interface QuoteData {
  text: string;
  author: string;
}

export type AlarmSoundType = 'digital' | 'classic' | 'gentle';

export interface Alarm {
  id: string;
  time: string; // Format "HH:MM"
  label: string;
  isActive: boolean;
  sound: AlarmSoundType;
  repeatDays: number[]; // 0 = Sunday, 1 = Monday, etc. Empty = One-time.
  snoozeDuration: number; // in minutes
  isSnooze?: boolean; // created by the Snooze button, removed after ringing
}

export interface ClockSettings {
  is24Hour: boolean;
  showSeconds: boolean;
  showDate: boolean;

  scale: number;
  customColor: string | null;
  themeMode: 'light' | 'dark';

  // Own values for Widget Mode
  enableWidgetOverrides: boolean;
  widgetScale: number;
  widgetColor: string | null;

  defaultSnoozeMinutes: number;
  sounds: boolean; // clicks of the keys, crowns and wheels
}
