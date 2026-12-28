import { RecipeArt } from "@/components/recipe-art";
import type { Recipe } from "@/lib/recipe-sheet";
import { servesText } from "@/lib/recipe-text";

export function RecipeHeader({ recipe }: { recipe: Recipe }) {
  return (
    <header className="recipe-head">
      <div className="recipe-head-text">
        <h1>{recipe.title}</h1>
        <div className="recipe-facts">
          {recipe.time && <p className="font-bold text-foreground">{recipe.time}</p>}
          {recipe.serves && <p>{servesText(recipe.serves)}</p>}
          {recipe.cookedOn && <p>{recipe.cookedOn}</p>}
        </div>
        <button type="button" className="button-main start-cooking">
          Start cooking
        </button>
      </div>
      <div className="recipe-strip">
        <RecipeArt recipe={recipe} />
      </div>
    </header>
  );
}
