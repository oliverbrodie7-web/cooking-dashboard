import { StepUses } from "@/components/recipe/step-uses";
import { TimerButton } from "@/components/timers/timer-button";
import type { Ticks } from "@/hooks/use-ticks";
import { stepLabels } from "@/lib/recipe-rows";
import type { Recipe } from "@/lib/recipe-sheet";

type StepListProps = { recipe: Recipe; ticks: Ticks };

/** Prep, then Method. A heading with no steps is left out. */
export function StepList({ recipe, ticks }: StepListProps) {
  const labels = stepLabels(recipe.steps);
  const steps = recipe.steps.map((step, index) => ({
    ...step,
    label: labels[index] ?? "",
    key: ticks.keys.steps[index] ?? "",
  }));

  return (["Prep", "Method"] as const).map((group) => {
    const rows = steps.filter((step) => step.group === group);
    if (rows.length === 0) return null;
    return (
      <section key={group} className="recipe-section">
        <h2>{group}</h2>
        <ol>
          {rows.map((step) => (
            <li key={step.key} className={step.name ? "step" : "step step-unnamed"}>
              {/* This label stretches over the whole row, so a tap anywhere ticks it off. */}
              <label className="step-tick">
                <input
                  type="checkbox"
                  className="tick"
                  checked={ticks.has(step.key)}
                  onChange={(event) => ticks.set(step.key, event.target.checked)}
                />
                <span className="sr-only">Done: {step.label}</span>
              </label>
              {step.name && <h3>{step.name}</h3>}
              <div className="step-body">
                <p>{step.text}</p>
                <StepUses uses={step.uses} />
              </div>
              {step.time && (
                <div className="step-time">
                  <p className="big-red">{step.time}</p>
                  <TimerButton
                    id={`${recipe.slug}|${step.key}`}
                    step={step.label}
                    recipe={recipe.title}
                    time={step.time}
                    className="text-link"
                  />
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>
    );
  });
}
