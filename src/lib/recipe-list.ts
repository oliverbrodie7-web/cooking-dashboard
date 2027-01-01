import {
  matchesSearch,
  matchesTime,
  USUAL_OWNER,
  type Recipe,
  type TimeFilter,
} from "@/lib/recipe-sheet";

export const ALL_TYPES = "All";

export const EVERYONE = "Everyone";

export type RecipeFilters = { q: string; type: string; time: TimeFilter; who: string };

export const NO_FILTERS: RecipeFilters = {
  q: "",
  type: ALL_TYPES,
  time: "any",
  who: EVERYONE,
};

export const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: "any", label: "Any time" },
  { value: "under-30", label: "Under 30 min" },
  { value: "30-to-60", label: "30 to 60 min" },
  { value: "slow", label: "Slow" },
];

/** Everyone with a recipe. Ollie is first, then the order they appear in the sheet. */
export function recipeOwners(recipes: Recipe[]): string[] {
  const owners = new Set(recipes.map((recipe) => recipe.whose));
  const usual = owners.delete(USUAL_OWNER) ? [USUAL_OWNER] : [];
  return [...usual, ...owners];
}

export const ownedBy = (recipes: Recipe[], who: string): Recipe[] =>
  who === EVERYONE ? recipes : recipes.filter((recipe) => recipe.whose === who);

/** Every type in the order it first appears in the sheet. */
export function recipeTypes(recipes: Recipe[]): string[] {
  return [...new Set(recipes.map((recipe) => recipe.type))];
}

export function filterRecipes(recipes: Recipe[], { q, type, time, who }: RecipeFilters): Recipe[] {
  return ownedBy(recipes, who).filter(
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

export type RecipeGroup = ReturnType<typeof groupRecipes>[number];

/** Roughly how tall a group is on the page: its heading, then one or two lines for each name. */
function groupHeight({ recipes }: RecipeGroup) {
  return recipes.reduce((height, { title }) => height + (title.length > 23 ? 50 : 44), 74);
}

/** Spreads whole types over the columns, so they end up about the same height. */
export function spreadGroups(groups: RecipeGroup[], count: number): RecipeGroup[][] {
  if (count < 2) return [groups];
  const columns = Array.from({ length: count }, () => ({ height: 0, groups: [] as RecipeGroup[] }));
  for (const group of [...groups].sort((a, b) => groupHeight(b) - groupHeight(a))) {
    const shortest = columns.reduce((best, column) =>
      column.height < best.height ? column : best,
    );
    shortest.groups.push(group);
    shortest.height += groupHeight(group);
  }
  // Sheet order, both down each column and across the page
  const place = (group: RecipeGroup) => groups.indexOf(group);
  return columns
    .map((column) => column.groups.sort((a, b) => place(a) - place(b)))
    .filter((column) => column.length > 0)
    .sort(([a], [b]) => (a && b ? place(a) - place(b) : 0));
}

/** "2026-12-29" becomes "29/12/2026". */
export function shortDate(isoDate: string): string {
  return isoDate.split("-").reverse().join("/");
}
