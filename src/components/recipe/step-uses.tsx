import { IngredientPicture } from "@/components/pictures";
import type { StepIngredient } from "@/lib/recipe-sheet";

type StepUsesProps = { uses: StepIngredient[]; pictures?: boolean };

/** The ingredients that go in one step. */
export function StepUses({ uses, pictures = false }: StepUsesProps) {
  if (uses.length === 0) return null;
  return (
    <ul
      className={pictures ? "cook-uses" : "step-uses"}
      data-count={Math.min(uses.length, 7)}
      aria-label="Goes in this step"
    >
      {uses.map((use, index) => (
        <li key={index}>
          {pictures && <IngredientPicture name={use.name} />}
          {use.amount && <b>{use.amount}</b>} <span>{use.name}</span>
        </li>
      ))}
    </ul>
  );
}
