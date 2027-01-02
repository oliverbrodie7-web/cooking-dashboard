import { Timer } from "lucide-react";

import { useTimers } from "@/components/timers/timer-context";
import { timerSeconds } from "@/lib/recipe-sheet";

type TimerButtonProps = {
  id: string;
  step: string;
  recipe: string;
  /** The time as the sheet has it. Nothing shows when it is not something to count down. */
  time: string;
};

/** Starts a step's timer from the recipe page. */
export function TimerButton({ id, step, recipe, time }: TimerButtonProps) {
  const { isRunning, start } = useTimers();
  const seconds = timerSeconds(time);
  if (seconds === 0) return null;

  const running = isRunning(id);
  return (
    <button
      type="button"
      className="tool"
      disabled={running}
      onClick={() => start({ id, step, recipe }, seconds)}
    >
      <Timer aria-hidden="true" />
      {running ? "Timer running" : "Start timer"}
      <span className="sr-only"> for {step}</span>
    </button>
  );
}
