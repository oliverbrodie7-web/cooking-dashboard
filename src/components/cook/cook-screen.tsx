import { ChevronLeft } from "lucide-react";
import { useEffect } from "react";

import { RecipePicture } from "@/components/pictures";
import { StepUses } from "@/components/recipe/step-uses";
import { StepTimer } from "@/components/timers/step-timer";
import { TimerBar } from "@/components/timers/timer-bar";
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
  const step = sized.steps[current];
  const label = labels[current] ?? "";
  const key = ticks.keys.steps[current];
  const last = current === recipe.steps.length - 1;
  const after = sized.steps[current + 1];
  const timerId = `${recipe.slug}|${key}`;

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

  if (!step) return null;
  return (
    <main className="cook">
      <div className="cook-top">
        <button type="button" className="back-link" onClick={onClose}>
          <ChevronLeft aria-hidden="true" />
          <span className="sr-only">Back to </span>
          {recipe.title}
        </button>
        <span>
          {current + 1} of {recipe.steps.length}
        </span>
      </div>
      <nav className="cook-progress" aria-label="Steps">
        {labels.map((name, index) => {
          const done = ticks.has(ticks.keys.steps[index]);
          return (
            <button
              key={ticks.keys.steps[index]}
              type="button"
              data-done={done || undefined}
              aria-current={index === current ? "step" : undefined}
              aria-label={done ? `${name} done` : name}
              onClick={() => onStep(index)}
            />
          );
        })}
      </nav>

      <div className="cook-middle" aria-live="polite">
        {/* The key starts each step at the top, even if the last one was scrolled. */}
        <div key={key} className="cook-step">
          <div className="cook-words">
            <h1>{label}</h1>
            {sized.makes && step.uses.length > 0 && (
              <p className="cook-makes">Making {makesText(sized.makes)}</p>
            )}
            <p className="cook-text">{step.text}</p>
          </div>
          {step.time && (
            <StepTimer id={timerId} step={label} recipe={recipe.title} time={step.time} />
          )}
          {step.uses.length ? (
            <StepUses uses={step.uses} pictures />
          ) : (
            <div className="cook-dish day-only">
              <RecipePicture recipe={recipe} large />
            </div>
          )}
          {after && (
            <p className="cook-then">
              <b>Then{after.name && ` ${after.name.toLowerCase()}`}.</b> {after.text}
            </p>
          )}
        </div>
      </div>

      <TimerBar except={timerId} />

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
