import { useClock, useTimers } from "@/components/timers/timer-context";
import { timerSeconds } from "@/lib/recipe-sheet";
import { clockText } from "@/lib/time-left";

type StepTimerProps = {
  id: string;
  step: string;
  recipe: string;
  /** The time as the sheet has it, such as "1.5 to 2 hours" or "At 74°C". */
  time: string;
};

/** A step's time on the cooking screen, with a large clock when it can be counted down. */
export function StepTimer({ id, step, recipe, time }: StepTimerProps) {
  const { timers, start, stop } = useTimers();
  const now = useClock();
  const seconds = timerSeconds(time);
  if (seconds === 0) return <p className="cook-when">{time}</p>;

  const timer = timers.find((item) => item.id === id);
  const left = timer && now ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : seconds;
  return (
    <div className="cook-clock">
      <Dial done={1 - left / seconds} />
      {left > 0 ? (
        // A clock read out every second would drown out everything else
        <strong role="timer">{clockText(left)}</strong>
      ) : (
        <strong role="alert">Check it now</strong>
      )}
      <button
        type="button"
        onClick={() => (timer ? stop(id) : start({ id, step, recipe }, seconds))}
      >
        {timer ? (left > 0 ? "Stop timer" : "Done") : "Start timer"}
        <span className="sr-only"> for {step}</span>
      </button>
      <p>{time}</p>
    </div>
  );
}

/** Sixty marks that light up as the time goes by, for the Night look. */
function Dial({ done }: { done: number }) {
  return (
    <svg viewBox="-170 -170 340 340" className="dial night-only" aria-hidden="true">
      {Array.from({ length: 60 }, (_, mark) => (
        <line
          key={mark}
          y1={-160}
          y2={mark % 5 ? -154 : -146}
          transform={`rotate(${mark * 6})`}
          data-on={mark < done * 60 || undefined}
        />
      ))}
    </svg>
  );
}
