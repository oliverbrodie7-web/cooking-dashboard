import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { HomeLink } from "@/components/home-link";
import { recipeBookQuery } from "@/lib/recipe-book.query";

export const Route = createFileRoute("/recipes/$slug/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(recipeBookQuery);
  },
  component: RecipePage,
});

function RecipePage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(recipeBookQuery);
  const recipe = data.recipes.find((item) => item.slug === slug);

  return (
    <main className="page">
      <HomeLink />
      <h1 className="text-5xl">{recipe?.title}</h1>
    </main>
  );
}
