import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  ClockContext,
  TimersContext,
  type Timer,
  type Timers,
} from "@/components/timers/timer-context";
import { playBeeps, unlockSound } from "@/lib/beep";
import { parseList, readNote, useNote, writeNote } from "@/lib/device-storage";

const NOTE_KEY = "recipe-timers";

function isTimer(value: unknown): value is Timer {
  const timer = value as Partial<Timer> | null;
  return (
    typeof timer?.id === "string" &&
    typeof timer.step === "string" &&
    typeof timer.recipe === "string" &&
    Number.isFinite(timer.endsAt)
  );
}

const readTimers = (note: string) => parseList(note).filter(isTimer);
const saveTimers = (timers: Timer[]) =>
  writeNote(NOTE_KEY, timers.length ? JSON.stringify(timers) : "");

/** Runs the kitchen timers for the whole site, so they carry on from page to page. */
export function TimerProvider({ children }: { children: ReactNode }) {
  const note = useNote(NOTE_KEY);
  const timers = useMemo(() => readTimers(note), [note]);
  const [now, setNow] = useState(0);
  const active = timers.length > 0;

  useEffect(() => {
    if (!active) return;
    const update = () => setNow(Date.now());
    update();
    const clock = setInterval(update, 250);
    // After a reload the sound is locked again, so unlock it on the next tap anywhere.
    window.addEventListener("click", unlockSound, { capture: true, once: true });
    return () => {
      clearInterval(clock);
      window.removeEventListener("click", unlockSound, { capture: true });
    };
  }, [active]);

  const finished = timers
    .filter((timer) => now > 0 && timer.endsAt <= now)
    .map((timer) => timer.id)
    .join("\n");
  const rung = useRef<string[]>([]);
  useEffect(() => {
    const ids = finished ? finished.split("\n") : [];
    if (ids.some((id) => !rung.current.includes(id))) playBeeps();
    rung.current = ids;
  }, [finished]);

  const value = useMemo<Timers>(() => {
    const done = finished.split("\n");
    return {
      timers,
      isRunning: (id) => timers.some((timer) => timer.id === id) && !done.includes(id),
      start: (timer, seconds) => {
        unlockSound();
        const current = readTimers(readNote(NOTE_KEY));
        const time = Date.now();
        if (current.some((item) => item.id === timer.id && item.endsAt > time)) return;
        setNow(time);
        saveTimers([
          ...current.filter((item) => item.id !== timer.id),
          { ...timer, endsAt: time + seconds * 1000 },
        ]);
      },
      stop: (id) => saveTimers(readTimers(readNote(NOTE_KEY)).filter((item) => item.id !== id)),
    };
  }, [timers, finished]);

  return (
    <TimersContext value={value}>
      <ClockContext value={now}>{children}</ClockContext>
    </TimersContext>
  );
}
