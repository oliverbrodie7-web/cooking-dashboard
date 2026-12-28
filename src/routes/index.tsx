import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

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
    <main>
      <h1>{TITLE}</h1>
      <ul>
        {data.recipes.map((recipe) => (
          <li key={recipe.slug}>
            {recipe.title}, {recipe.shortTime}
          </li>
        ))}
      </ul>
    </main>
  );
}
