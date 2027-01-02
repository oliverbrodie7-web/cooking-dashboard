import { useEffect, useRef } from "react";

import { useClock, useTimers } from "@/components/timers/timer-context";
import { clockText } from "@/lib/time-left";

type TimerBarProps = {
  /** The cooking screen already shows its own step's timer. */
  except?: string | undefined;
};

/**
 * Every running timer. It stays at the bottom of the screen but still takes up its own room
 * in the page, so it never covers the end of it.
 */
export function TimerBar({ except }: TimerBarProps) {
  const { timers: all, stop } = useTimers();
  const timers = all.filter((timer) => timer.id !== except);
  const now = useClock();
  const bar = useRef<HTMLElement>(null);
  const shown = timers.length > 0 && now > 0;

  // Lets the ingredients column stop above the bar, however many timers are running.
  useEffect(() => {
    const element = bar.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const page = document.documentElement.style;
    const observer = new ResizeObserver(() =>
      page.setProperty("--timer-bar-height", `${element.offsetHeight}px`),
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      page.removeProperty("--timer-bar-height");
    };
  }, [shown]);

  if (!shown) return null;
  return (
    <section ref={bar} className="timer-bar" aria-label="Timers">
      {timers.map((timer) => {
        const seconds = Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
        const name = `${timer.step}, ${timer.recipe.charAt(0).toLowerCase()}${timer.recipe.slice(1)}`;
        return (
          <div key={timer.id} className="timer">
            <span>{name}</span>
            {seconds > 0 ? (
              <strong>{clockText(seconds)}</strong>
            ) : (
              <strong role="alert">Check it now</strong>
            )}
            <button type="button" className="text-link" onClick={() => stop(timer.id)}>
              {seconds > 0 ? "Stop" : "Done"}
              <span className="sr-only"> {name}</span>
            </button>
          </div>
        );
      })}
    </section>
  );
}
