import { Link } from "@tanstack/react-router";

import { RecipeArt } from "@/components/recipe-art";
import { groupRecipes } from "@/lib/recipe-list";
import type { Recipe } from "@/lib/recipe-sheet";

/** Recipes under their type. Types with a single recipe sit side by side at the end. */
export function RecipeGroups({ recipes }: { recipes: Recipe[] }) {
  const groups = groupRecipes(recipes);
  const singles = groups.filter((group) => group.recipes.length === 1);

  return (
    <>
      {groups
        .filter((group) => group.recipes.length > 1)
        .map((group) => (
          <RecipeGroup key={group.type} {...group} />
        ))}
      {singles.length > 0 && (
        <div className="single-groups">
          {singles.map((group) => (
            <RecipeGroup key={group.type} {...group} />
          ))}
        </div>
      )}
    </>
  );
}

function RecipeGroup({ type, recipes }: { type: string; recipes: Recipe[] }) {
  return (
    <section className="recipe-group">
      <h2>{type}</h2>
      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.slug} recipe={recipe} />
        ))}
      </div>
    </section>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Link
      to="/recipes/$slug"
      params={{ slug: recipe.slug }}
      state={{ openedFrom: "home" }}
      className="recipe-card"
    >
      <span className="recipe-card-art">
        <RecipeArt recipe={recipe} />
      </span>
      <h3>{recipe.title}</h3>
      <div className="recipe-card-time">
        <p className="big-red">{recipe.shortTime}</p>
        {recipe.cookedBefore === "no" && <p className="new-label">Not cooked before</p>}
      </div>
      <p className="recipe-card-main">{recipe.mainIngredients}</p>
    </Link>
  );
}
