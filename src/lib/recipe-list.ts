import { matchesSearch, matchesTime, type Recipe, type TimeFilter } from "@/lib/recipe-sheet";

export const ALL_TYPES = "All";

export type RecipeFilters = { q: string; type: string; time: TimeFilter };

export const NO_FILTERS: RecipeFilters = { q: "", type: ALL_TYPES, time: "any" };

export const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: "any", label: "Any time" },
  { value: "under-30", label: "Under 30 min" },
  { value: "30-to-60", label: "30 to 60 min" },
  { value: "slow", label: "Slow" },
];

/** Every type in the order it first appears in the sheet. */
export function recipeTypes(recipes: Recipe[]): string[] {
  return [...new Set(recipes.map((recipe) => recipe.type))];
}

export function filterRecipes(recipes: Recipe[], { q, type, time }: RecipeFilters): Recipe[] {
  return recipes.filter(
    (recipe) =>
      (type === ALL_TYPES || recipe.type === type) &&
      matchesTime(recipe, time) &&
      matchesSearch(recipe, q),
  );
}

/** Dinner runs quickest first. Recipes with no minutes go last. Other types keep sheet order. */
export function groupRecipes(recipes: Recipe[]): { type: string; recipes: Recipe[] }[] {
  const minutes = (recipe: Recipe) => recipe.minutes || Number.MAX_SAFE_INTEGER;
  return recipeTypes(recipes).map((type) => {
    const group = recipes.filter((recipe) => recipe.type === type);
    if (type.toLowerCase() === "dinner") group.sort((a, b) => minutes(a) - minutes(b));
    return { type, recipes: group };
  });
}

/** "2026-12-29" becomes "29/12/2026". */
export function shortDate(isoDate: string): string {
  return isoDate.split("-").reverse().join("/");
}
