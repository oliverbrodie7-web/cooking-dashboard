import type { Recipe, Step } from "@/lib/recipe-sheet";

/** Adds a number to any repeat, so two rows with the same words can be ticked separately. */
function withoutRepeats(keys: string[]): string[] {
  const seen = new Map<string, number>();
  return keys.map((key) => {
    const count = (seen.get(key) ?? 0) + 1;
    seen.set(key, count);
    return count === 1 ? key : `${key} (${count})`;
  });
}

/**
 * Names every row by its own words. If the sheet changes a row, its old tick no longer
 * matches anything and is ignored.
 */
export function rowKeys(recipe: Pick<Recipe, "ingredients" | "steps">) {
  const keys = withoutRepeats([
    ...recipe.ingredients.flatMap((group) =>
      group.items.map((item) => ["ingredient", group.heading, item.amount, item.name].join("|")),
    ),
    ...recipe.steps.map((step) => ["step", step.group, step.name, step.text, step.time].join("|")),
  ]);
  const firstStep = keys.length - recipe.steps.length;
  return { ingredients: keys.slice(0, firstStep), steps: keys.slice(firstStep) };
}

/** The name of each step, using "Prep 1" and so on for steps with no name of their own. */
export function stepLabels(steps: Step[]): string[] {
  const count = { Prep: 0, Method: 0 };
  return steps.map((step) => {
    count[step.group] += 1;
    return step.name || `${step.group === "Prep" ? "Prep" : "Step"} ${count[step.group]}`;
  });
}
