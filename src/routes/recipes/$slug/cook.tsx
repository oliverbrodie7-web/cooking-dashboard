import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CookScreen } from "@/components/cook/cook-screen";
import { RecipeMissing } from "@/components/recipe/recipe-missing";
import { RecipeNotFound } from "@/components/recipe/recipe-not-found";
import { useGoBack } from "@/hooks/use-go-back";
import { loadRecipe } from "@/lib/load-recipe";
import { recipeBookQuery } from "@/lib/recipe-book.query";

export const Route = createFileRoute("/recipes/$slug/cook")({
  // Steps count from 1 in the address, the way a person would.
  validateSearch: z.object({ step: z.number().int().min(1).default(1).catch(1) }),
  loader: ({ context, params }) => loadRecipe(context.queryClient, params.slug),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `Cooking: ${loaderData.title}` : "Recipe not found" }],
  }),
  component: CookPage,
  notFoundComponent: RecipeNotFound,
});

function CookPage() {
  const { slug } = Route.useParams();
  const { step } = Route.useSearch();
  const navigate = Route.useNavigate();
  const goBack = useGoBack("recipe");
  const { data } = useSuspenseQuery(recipeBookQuery);
  const recipe = data.recipes.find((item) => item.slug === slug);
  if (!recipe) return <RecipeMissing upToDate={data.upToDate} />;

  return (
    <CookScreen
      recipe={recipe}
      current={Math.min(step, recipe.steps.length) - 1}
      // Replacing the address means one press of Back returns to the recipe.
      onStep={(index) =>
        void navigate({
          search: { step: index + 1 },
          state: (state) => state,
          replace: true,
          resetScroll: false,
        })
      }
      onClose={() => {
        if (!goBack()) void navigate({ to: "/recipes/$slug", params: { slug }, replace: true });
      }}
    />
  );
}
