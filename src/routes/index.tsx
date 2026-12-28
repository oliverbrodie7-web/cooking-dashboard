import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { RecipeArt } from "@/components/recipe-art";
import { recipeBookQuery } from "@/lib/recipe-book.query";

const TITLE = "Ollie's Recipe Book";
const DESCRIPTION = "Gluten free recipes, cooking times and a meat temperature guide.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(recipeBookQuery);
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(recipeBookQuery);

  return (
    <main className="page py-8">
      <h1 className="text-5xl">{TITLE}</h1>
      <ul className="mt-6 grid gap-3">
        {data.recipes.map((recipe) => (
          <li key={recipe.slug} className="flex items-center gap-4">
            <span className="size-12 flex-none overflow-hidden rounded-sm">
              <RecipeArt recipe={recipe} />
            </span>
            <span>{recipe.title}</span>
            <span className="big-red text-2xl">{recipe.shortTime}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
