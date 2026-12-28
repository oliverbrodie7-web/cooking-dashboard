import { createContext, useContext } from "react";

export type Timer = {
  /** One per step of each recipe, so a step can never have two timers. */
  id: string;
  step: string;
  recipe: string;
  /** When it finishes, so it stays right if the iPad sleeps or the page reloads. */
  endsAt: number;
};

export type Timers = {
  timers: Timer[];
  isRunning: (id: string) => boolean;
  start: (timer: Omit<Timer, "endsAt">, seconds: number) => void;
  stop: (id: string) => void;
};

export const TimersContext = createContext<Timers>({
  timers: [],
  isRunning: () => false,
  start: () => undefined,
  stop: () => undefined,
});

/** Kept apart from the timers, so only the timer bar redraws as the clock moves. */
export const ClockContext = createContext(0);

export const useTimers = () => useContext(TimersContext);
export const useClock = () => useContext(ClockContext);
