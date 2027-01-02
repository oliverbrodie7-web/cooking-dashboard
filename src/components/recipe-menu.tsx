import { Link } from "@tanstack/react-router";

import { RecipePicture, SidePictures } from "@/components/pictures";
import { showpiece } from "@/lib/pictures";
import { groupRecipes, type RecipeGroup } from "@/lib/recipe-list";
import { USUAL_OWNER, type Recipe } from "@/lib/recipe-sheet";

/** How many pictures go across a wide screen in the Day look. */
function across(count: number) {
  if (count < 3 || count === 4) return 2;
  return count < 7 ? 3 : 4;
}

/**
 * Every recipe, for both looks. Day is a grid of pictures. Night is a menu, with one picture for
 * each type and the names under it.
 */
export function RecipeMenu({ recipes, oneType }: { recipes: Recipe[]; oneType: boolean }) {
  const groups = groupRecipes(recipes);
  return (
    <div
      className="menu"
      data-across={across(recipes.length)}
      data-columns={Math.min(groups.length, 3)}
    >
      {groups.map((group) => (
        <MenuGroup key={group.type} {...group} named={!oneType} />
      ))}
    </div>
  );
}

/** With one type chosen, the page's title already says its name. */
function MenuGroup({ type, recipes, named }: RecipeGroup & { named: boolean }) {
  const shown = showpiece(recipes);
  return (
    <section className="menu-group">
      {shown && (
        <span className="menu-group-picture night-only">
          <RecipePicture recipe={{ ...shown, photoUrl: "" }} large />
        </span>
      )}
      <h2 className={named ? undefined : "sr-only"}>{type}</h2>
      {recipes.map((recipe) => (
        <Link
          key={recipe.slug}
          to="/recipes/$slug"
          params={{ slug: recipe.slug }}
          state={{ openedFrom: "home" }}
          className="menu-item"
        >
          <span className="menu-picture day-only">
            <SidePictures recipe={recipe} />
            <RecipePicture recipe={recipe} large={across(recipes.length) < 4} />
          </span>
          <h3>{recipe.title}</h3>
          <p className="menu-time">
            {recipe.shortTime}
            {recipe.cookedBefore === "no" && (
              <span className="new-dot">
                <span className="sr-only">Not cooked before</span>
              </span>
            )}
            {/* Nearly all are Ollie's, so only other names are worth the space here */}
            {recipe.whose !== USUAL_OWNER && <span>{recipe.whose}'s</span>}
          </p>
        </Link>
      ))}
    </section>
  );
}
