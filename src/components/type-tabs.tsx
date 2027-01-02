import { ALL_TYPES, recipeTypes } from "@/lib/recipe-list";
import type { Recipe } from "@/lib/recipe-sheet";

type TypeTabsProps = { recipes: Recipe[]; chosen: string; onChoose: (type: string) => void };

/** Every type in one row, for the Day look. Night has TypePicker instead. */
export function TypeTabs({ recipes, chosen, onChoose }: TypeTabsProps) {
  const count = (type: string) => recipes.filter((recipe) => recipe.type === type).length;
  return (
    <nav className="type-tabs day-only" aria-label="Types of recipe">
      {[ALL_TYPES, ...recipeTypes(recipes)].map((type) => (
        <button
          key={type}
          type="button"
          aria-pressed={type === chosen}
          onClick={() => onChoose(type)}
        >
          {type} <sup>{type === ALL_TYPES ? recipes.length : count(type)}</sup>
        </button>
      ))}
    </nav>
  );
}
