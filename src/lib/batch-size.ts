import type { Makes, Recipe } from "@/lib/recipe-sheet";

export const SMALLEST_BATCH = 1;
export const LARGEST_BATCH = 12;

/** Reads the sheet's "Makes" cell. "2 pizzas (25 cm)" can be changed, "a big tray" cannot. */
export function parseMakes(value: string): Makes | null {
  const [, count, thing, note] = /^(\d+) ([a-z][a-z ]*?)(?: (\(.+\)))?$/i.exec(value.trim()) ?? [];
  const number = Number(count);
  return thing && number >= SMALLEST_BATCH && number <= LARGEST_BATCH
    ? { count: number, thing, note: note ?? "" }
    : null;
}

/** "1 pizza" or "4 pizzas", whichever way the sheet writes it. */
export function makesText({ count, thing }: Makes): string {
  const one = thing.replace(/s$/i, "");
  return `${count} ${count === 1 ? one : `${one}s`}`;
}

/** Whole numbers from 20 up, and one decimal place below that, which suits a kitchen scale. */
const tidy = (value: number) =>
  String(value >= 20 ? Math.round(value) : Math.round(value * 10) / 10);

/** Changes every number at the start of an amount. "A little" and "Gear" stay as they are. */
export function scaleAmount(amount: string, by: number): string {
  if (by === 1) return amount;
  return amount.replace(
    /^(\d+(?:\.\d+)?)(?:\/(\d+))?(?:( to )(\d+(?:\.\d+)?))?/,
    (_, first: string, under?: string, to?: string, last?: string) =>
      tidy((Number(first) / Number(under ?? 1)) * by) + (to ? to + tidy(Number(last) * by) : ""),
  );
}

/** The same recipe with its amounts worked out for a different batch size. */
export function resize(recipe: Recipe, count: number): Recipe {
  if (!recipe.makes || count === recipe.makes.count) return recipe;
  const by = count / recipe.makes.count;
  const change = <T extends { amount: string }>(item: T): T => ({
    ...item,
    amount: scaleAmount(item.amount, by),
  });
  return {
    ...recipe,
    makes: { ...recipe.makes, count },
    ingredients: recipe.ingredients.map((group) => ({ ...group, items: group.items.map(change) })),
    steps: recipe.steps.map((step) => ({ ...step, uses: step.uses.map(change) })),
  };
}
