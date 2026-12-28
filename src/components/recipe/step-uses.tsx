import { ingredientColour } from "@/lib/ingredient-colours";
import type { StepIngredient } from "@/lib/recipe-sheet";

/** The ingredients that go in one step, each with its own colour. */
export function StepUses({ uses }: { uses: StepIngredient[] }) {
  if (uses.length === 0) return null;
  return (
    <ul className="step-uses" aria-label="Goes in this step">
      {uses.map((use, index) => (
        <li key={index}>
          <span
            aria-hidden="true"
            className="use-dot"
            style={{ backgroundColor: ingredientColour(use.name) }}
          />
          {use.amount && <b>{use.amount}</b>}
          <span>{use.name}</span>
        </li>
      ))}
    </ul>
  );
}
