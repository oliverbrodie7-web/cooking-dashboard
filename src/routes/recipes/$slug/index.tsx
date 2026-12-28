import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { HomeLink } from "@/components/home-link";
import { IngredientList } from "@/components/recipe/ingredient-list";
import { InfoSections } from "@/components/recipe/info-sections";
import { RecipeHeader } from "@/components/recipe/recipe-header";
import { RecipeNotFound } from "@/components/recipe/recipe-not-found";
import { StepList } from "@/components/recipe/step-list";
import { useTicks } from "@/hooks/use-ticks";
import { recipeBookQuery } from "@/lib/recipe-book.query";
import type { Recipe } from "@/lib/recipe-sheet";

export const Route = createFileRoute("/recipes/$slug/")({
  loader: async ({ context, params }) => {
    const book = await context.queryClient.ensureQueryData(recipeBookQuery);
    const recipe = book.recipes.find((item) => item.slug === params.slug);
    if (!recipe) throw notFound();
    return { title: recipe.title, description: recipe.mainIngredients };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.title ?? "Recipe not found";
    const description = loaderData?.description ?? "";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: RecipePage,
  notFoundComponent: RecipeNotFound,
});

function RecipePage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(recipeBookQuery);
  const recipe = data.recipes.find((item) => item.slug === slug);
  // The sheet can change while the page is open.
  return recipe ? <RecipeView recipe={recipe} /> : <RecipeNotFound />;
}

function RecipeView({ recipe }: { recipe: Recipe }) {
  const ticks = useTicks(recipe);

  return (
    <main className="page recipe-page">
      <nav className="recipe-nav">
        <HomeLink />
        {ticks.count > 0 && (
          <button type="button" className="text-link" onClick={ticks.clear}>
            Clear ticks
          </button>
        )}
      </nav>
      <RecipeHeader recipe={recipe} />
      <div className="recipe-columns">
        <div className="recipe-ingredients">
          <IngredientList groups={recipe.ingredients} ticks={ticks} />
        </div>
        <div>
          <StepList recipe={recipe} ticks={ticks} />
          <InfoSections sections={recipe.info} />
        </div>
      </div>
    </main>
  );
}
