import { Link } from "@tanstack/react-router";

import { EatAt } from "@/components/recipe/eat-at";
import { NotCookedSwitch } from "@/components/recipe/not-cooked-switch";
import { RecipeArt } from "@/components/recipe-art";
import { makesText } from "@/lib/batch-size";
import type { Timeline } from "@/lib/dinner-time";
import type { Recipe } from "@/lib/recipe-sheet";
import { servesText } from "@/lib/recipe-text";

type RecipeHeaderProps = {
  recipe: Recipe;
  /** Null when the recipe has no dinner plan. */
  timeline: Timeline | null;
  /** The first step that is not ticked, counting from 1. */
  startAt: number;
};

export function RecipeHeader({ recipe, timeline, startAt }: RecipeHeaderProps) {
  return (
    <header className="recipe-head">
      <div className="recipe-head-text">
        <h1>{recipe.title}</h1>
        <div className="recipe-facts">
          {recipe.time && <p className="font-bold text-foreground">{recipe.time}</p>}
          {recipe.makes ? (
            <p>{`Makes ${makesText(recipe.makes)} ${recipe.makes.note}`.trim()}</p>
          ) : (
            recipe.serves && <p>{servesText(recipe.serves)}</p>
          )}
          {recipe.cookedOn && <p>{recipe.cookedOn}</p>}
          <p className="whose-label">{recipe.whose}</p>
          <NotCookedSwitch recipe={recipe} />
        </div>
        <Link
          to="/recipes/$slug/cook"
          params={{ slug: recipe.slug }}
          search={{ step: startAt }}
          state={{ openedFrom: "recipe" }}
          className="button-main start-cooking"
        >
          Start cooking
        </Link>
        {timeline && <EatAt slug={recipe.slug} timeline={timeline} />}
      </div>
      <div className="recipe-strip">
        <RecipeArt recipe={recipe} />
      </div>
    </header>
  );
}
