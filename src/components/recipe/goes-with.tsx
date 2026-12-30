import { Link } from "@tanstack/react-router";

import { RecipeArt } from "@/components/recipe-art";
import type { Recipe } from "@/lib/recipe-sheet";

type GoesWithProps = { recipe: Recipe; recipes: Recipe[] };

/** Recipes often cooked with this one. Shows nothing when there are none. */
export function GoesWith({ recipe, recipes }: GoesWithProps) {
  const partners = recipe.goesWith.flatMap(
    (slug) => recipes.find((item) => item.slug === slug) ?? [],
  );
  if (!partners.length) return null;

  return (
    <section className="recipe-section">
      <h2>Goes well with</h2>
      <ul>
        {partners.map((partner) => (
          <li key={partner.slug}>
            <Link
              to="/recipes/$slug"
              params={{ slug: partner.slug }}
              state={{ fromRecipe: recipe.slug }}
              className="partner"
            >
              <span className="partner-art">
                <RecipeArt recipe={partner} />
              </span>
              <span>
                <b>{partner.title}</b>
                <span className="big-red">{partner.shortTime}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
