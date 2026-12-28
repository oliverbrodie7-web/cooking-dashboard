import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { HomeLink } from "@/components/home-link";
import { IngredientList } from "@/components/recipe/ingredient-list";
import { InfoSections } from "@/components/recipe/info-sections";
import { RecipeHeader } from "@/components/recipe/recipe-header";
import { RecipeNotFound } from "@/components/recipe/recipe-not-found";
import { StepList } from "@/components/recipe/step-list";
import { recipeBookQuery } from "@/lib/recipe-book.query";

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
  if (!recipe) return <RecipeNotFound />;

  return (
    <main className="page recipe-page">
      <HomeLink />
      <RecipeHeader recipe={recipe} />
      <div className="recipe-columns">
        <div className="recipe-ingredients">
          <IngredientList groups={recipe.ingredients} />
        </div>
        <div>
          <StepList steps={recipe.steps} />
          <InfoSections sections={recipe.info} />
        </div>
      </div>
    </main>
  );
}
