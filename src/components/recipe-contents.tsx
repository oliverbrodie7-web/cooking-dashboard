import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { RecipeArt } from "@/components/recipe-art";
import { useColumns } from "@/hooks/use-columns";
import { groupRecipes, spreadGroups, type RecipeGroup } from "@/lib/recipe-list";
import { USUAL_OWNER, type Recipe } from "@/lib/recipe-sheet";

type RecipeContentsProps = { recipes: Recipe[]; onChooseType: (type: string) => void };

/** Every recipe on one short line under its type, like the contents page of a cookbook. */
export function RecipeContents({ recipes, onChooseType }: RecipeContentsProps) {
  const columns = spreadGroups(groupRecipes(recipes), useColumns());

  return (
    <div className="contents-columns">
      {columns.map((groups) => (
        <div key={groups[0]?.type}>
          {groups.map((group) => (
            <ContentsGroup key={group.type} {...group} onChoose={() => onChooseType(group.type)} />
          ))}
        </div>
      ))}
    </div>
  );
}

function ContentsGroup({ type, recipes, onChoose }: RecipeGroup & { onChoose: () => void }) {
  return (
    <section className="contents-group">
      <h2>
        <button type="button" onClick={onChoose}>
          {type}
          <ChevronRight aria-hidden="true" />
        </button>
      </h2>
      {recipes.map((recipe) => (
        <Link
          key={recipe.slug}
          to="/recipes/$slug"
          params={{ slug: recipe.slug }}
          state={{ openedFrom: "home" }}
          className="contents-row"
        >
          <span className="contents-art">
            <RecipeArt recipe={recipe} />
          </span>
          <div>
            <h3>{recipe.title}</h3>
            {/* Nearly all are Ollie's, so only other names are worth the space here */}
            {recipe.whose !== USUAL_OWNER && <p className="contents-whose">{recipe.whose}</p>}
          </div>
          {recipe.cookedBefore === "no" ? (
            <span className="new-dot">
              <span className="sr-only">Not cooked before</span>
            </span>
          ) : (
            <span />
          )}
          {/* "25 min + freeze" is too long here, so it becomes "25 min +" */}
          <span className="big-red">{recipe.shortTime.replace(/\+.*/, "+")}</span>
        </Link>
      ))}
    </section>
  );
}
