import type { QueryClient } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";

import { recipeBookQuery } from "@/lib/recipe-book.query";

/** Makes sure the book is loaded and the recipe is in it. Returns what the page title needs. */
export async function loadRecipe(queryClient: QueryClient, slug: string) {
  const book = await queryClient.ensureQueryData(recipeBookQuery);
  const recipe = book.recipes.find((item) => item.slug === slug);
  if (!recipe) {
    if (book.upToDate) throw notFound();
    // It may be new. The page waits for the latest recipes before it says otherwise.
    return { title: "Ollie's Recipe Book", description: "" };
  }
  return { title: recipe.title, description: recipe.mainIngredients };
}
