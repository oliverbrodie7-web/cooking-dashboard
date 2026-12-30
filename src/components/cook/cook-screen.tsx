import { useEffect, useRef } from "react";

import { StepUses } from "@/components/recipe/step-uses";
import { TimerBar } from "@/components/timers/timer-bar";
import { TimerButton } from "@/components/timers/timer-button";
import { useBatch } from "@/hooks/use-batch";
import { useTicks } from "@/hooks/use-ticks";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { makesText } from "@/lib/batch-size";
import { stepLabels } from "@/lib/recipe-rows";
import type { Recipe } from "@/lib/recipe-sheet";

type CookScreenProps = {
  recipe: Recipe;
  /** Counts from 0. */
  current: number;
  onStep: (index: number) => void;
  onClose: () => void;
};

/** One large step at a time, for reading across the kitchen. */
export function CookScreen({ recipe, current, onStep, onClose }: CookScreenProps) {
  // Ticks and timers go by the sheet's own words, so a new batch size keeps them.
  const ticks = useTicks(recipe);
  const { sized } = useBatch(recipe);
  const labels = stepLabels(recipe.steps);
  const names = useRef<HTMLDivElement>(null);
  const step = sized.steps[current];
  const label = labels[current] ?? "";
  const key = ticks.keys.steps[current];
  const last = current === recipe.steps.length - 1;

  useWakeLock();

  function back() {
    if (current > 0) onStep(current - 1);
  }

  function next() {
    ticks.set(key, true);
    if (last) onClose();
    else onStep(current + 1);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") back();
      // Only the Finished button leaves the last step, so holding the key down is safe.
      if (event.key === "ArrowRight" && !last) next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  // Keeps the current step's name in view when there are too many to fit.
  useEffect(() => {
    const row = names.current;
    const name = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && name) row.scrollLeft = name.offsetLeft - 90;
  }, [current]);

  if (!step) return null;
  return (
    <main className="cook">
      <nav className="cook-nav" aria-label="Steps">
        <div ref={names} className="cook-names">
          {labels.map((name, index) => {
            const done = ticks.has(ticks.keys.steps[index]);
            return (
              <button
                key={ticks.keys.steps[index]}
                type="button"
                className={done ? "line-through" : undefined}
                aria-current={index === current ? "step" : undefined}
                onClick={() => onStep(index)}
              >
                {name}
                {done && <span className="sr-only"> done</span>}
              </button>
            );
          })}
        </div>
        <button type="button" className="cook-close" onClick={onClose}>
          Close
        </button>
      </nav>

      <div className="cook-middle" aria-live="polite">
        {/* The key starts each step at the top, even if the last one was scrolled. */}
        <div key={key} className={step.uses.length ? "cook-step cook-step-uses" : "cook-step"}>
          <div className="cook-words">
            <h1>{label}</h1>
            {sized.makes && step.uses.length > 0 && (
              <p className="cook-makes">Making {makesText(sized.makes)}</p>
            )}
            <p className="cook-text">{step.text}</p>
            {step.time && (
              <div className="cook-time">
                <p className="big-red">{step.time}</p>
                <TimerButton
                  id={`${recipe.slug}|${key}`}
                  step={label}
                  recipe={recipe.title}
                  time={step.time}
                  className="button-main"
                />
              </div>
            )}
          </div>
          <StepUses uses={step.uses} />
        </div>
      </div>

      <TimerBar />

      <div className="cook-buttons">
        <button type="button" className="cook-back" disabled={current === 0} onClick={back}>
          Back
        </button>
        <button type="button" className="cook-next" onClick={next}>
          {last ? "Finished" : `Next: ${labels[current + 1]}`}
        </button>
      </div>
    </main>
  );
}
