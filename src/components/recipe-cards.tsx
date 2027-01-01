import { Link } from "@tanstack/react-router";

import { RecipeArt } from "@/components/recipe-art";
import { groupRecipes } from "@/lib/recipe-list";
import type { Recipe } from "@/lib/recipe-sheet";

/** Larger recipes with their picture, for one type or a search. */
export function RecipeCards({ recipes }: { recipes: Recipe[] }) {
  return (
    <div className="recipe-grid">
      {groupRecipes(recipes)
        .flatMap((group) => group.recipes)
        .map((recipe) => (
          <Link
            key={recipe.slug}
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
              <p className="whose-label">{recipe.whose}</p>
            </div>
            <p className="recipe-card-main">{recipe.mainIngredients}</p>
          </Link>
        ))}
    </div>
  );
}
