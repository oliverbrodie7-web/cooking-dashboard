import { useTimers } from "@/components/timers/timer-context";
import { timerSeconds } from "@/lib/recipe-sheet";

type TimerButtonProps = {
  id: string;
  step: string;
  recipe: string;
  /** The time as the sheet has it. Nothing shows when it is not something to count down. */
  time: string;
  className: string;
};

export function TimerButton({ id, step, recipe, time, className }: TimerButtonProps) {
  const { isRunning, start } = useTimers();
  const seconds = timerSeconds(time);
  if (seconds === 0) return null;

  const running = isRunning(id);
  return (
    <button
      type="button"
      className={className}
      disabled={running}
      onClick={() => start({ id, step, recipe }, seconds)}
    >
      {running ? "Timer running" : "Start timer"}
      <span className="sr-only"> for {step}</span>
    </button>
  );
}
