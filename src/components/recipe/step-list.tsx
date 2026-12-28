import { StepUses } from "@/components/recipe/step-uses";
import type { Step } from "@/lib/recipe-sheet";

/** Prep, then Method. A heading with no steps is left out. */
export function StepList({ steps }: { steps: Step[] }) {
  return (["Prep", "Method"] as const).map((group) => {
    const rows = steps.filter((step) => step.group === group);
    if (rows.length === 0) return null;
    return (
      <section key={group} className="recipe-section">
        <h2>{group}</h2>
        <ol>
          {rows.map((step, index) => (
            <StepRow key={index} step={step} />
          ))}
        </ol>
      </section>
    );
  });
}

function StepRow({ step }: { step: Step }) {
  return (
    <li className={step.name ? "step" : "step step-unnamed"}>
      {step.name && <h3>{step.name}</h3>}
      <div className="step-body">
        <p>{step.text}</p>
        <StepUses uses={step.uses} />
      </div>
      {step.time && (
        <div className="step-time">
          <p className="big-red">{step.time}</p>
        </div>
      )}
    </li>
  );
}
