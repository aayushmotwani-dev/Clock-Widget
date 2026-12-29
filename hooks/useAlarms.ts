import { useState, useEffect, useRef } from 'react';
import { Alarm, TimeState, AlarmSoundType } from '../types';
import { dueAlarms, snoozed } from '../logic';
import { useStored } from './useStored';

export const useAlarms = (currentTime: TimeState) => {
  const [alarms, setAlarms] = useStored<Alarm[]>('chrono_alarms', []);
  // Several alarms can be due in the same minute. They ring one after the other.
  const [ringing, setRinging] = useState<Alarm[]>([]);
  const triggeredAlarm = ringing[0] ?? null;
  const audioContextRef = useRef<AudioContext | null>(null);
  const lastCheckRef = useRef(currentTime.rawDate);

  useEffect(() => {
    const due = dueAlarms(alarms, lastCheckRef.current, currentTime.rawDate);
    lastCheckRef.current = currentTime.rawDate;
    if (due.length === 0) return;
    setRinging(prev => [...prev, ...due]);
    // A one-time alarm switches itself off, a snoozed one disappears.
    setAlarms(prev => prev
      .filter(a => !(a.isSnooze && due.includes(a)))
      .map(a => (due.includes(a) && a.repeatDays.length === 0 ? { ...a, isActive: false } : a)));
  }, [currentTime.rawDate, alarms]);

  // Ring until the alarm is dismissed or snoozed
  useEffect(() => {
    if (!triggeredAlarm) return;
    playAlarmSound(triggeredAlarm.sound);
    const ring = setInterval(() => playAlarmSound(triggeredAlarm.sound), 2500);
    return () => clearInterval(ring);
  }, [triggeredAlarm]);

  const addAlarm = (time: string, label: string, sound: AlarmSoundType, repeatDays: number[], snoozeDuration: number) => {
    const newAlarm: Alarm = {
      id: Date.now().toString(),
      time,
      label: label || 'Alarm',
      isActive: true,
      sound,
      repeatDays,
      snoozeDuration
    };
    setAlarms(prev => [...prev, newAlarm]);
  };

  const removeAlarm = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const toggleAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const dismissAlarm = () => setRinging(prev => prev.slice(1));

  const snoozeAlarm = () => {
    if (!triggeredAlarm) return;
    setAlarms(prev => [...prev, snoozed(triggeredAlarm, new Date())]);
    dismissAlarm();
  };

  const playAlarmSound = (type: AlarmSoundType) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const now = ctx.currentTime;

    if (type === 'digital') {
      // High pitch beeps
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(880, now + 0.1);
      osc.frequency.setValueAtTime(0, now + 0.11);
      osc.frequency.setValueAtTime(880, now + 0.2);
      osc.frequency.setValueAtTime(880, now + 0.3);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.4);
      osc.start();
      osc.stop(now + 0.5);

    } else if (type === 'classic') {
      // Ringing bell modulation
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);

      // Tremolo: a slow square wave switches the volume on and off, like the hammer of a bell
      const tremolo = ctx.createGain();
      tremolo.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.type = 'square';
      lfo.frequency.value = 15;
      const depth = ctx.createGain();
      depth.gain.value = 0.5;
      lfo.connect(depth).connect(tremolo.gain);
      osc.disconnect();
      osc.connect(tremolo).connect(gain);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      
      osc.start();
      osc.stop(now + 1.5);
      lfo.start();
      lfo.stop(now + 1.5);

    } else { // gentle
      // Soft sine swell
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(523.25, now + 2);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 1);
      gain.gain.linearRampToValueAtTime(0, now + 2);
      
      osc.start();
      osc.stop(now + 2.1);
    }
  };

  return {
    alarms,
    addAlarm,
    removeAlarm,
    toggleAlarm,
    triggeredAlarm,
    dismissAlarm,
    snoozeAlarm,
    playAlarmSound
  };
};
