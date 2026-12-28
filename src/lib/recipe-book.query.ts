import { queryOptions } from "@tanstack/react-query";

import { getRecipeBook } from "@/lib/recipe-book.functions";

/** One shared query, so moving between pages never reads the sheet twice in a minute. */
export const recipeBookQuery = queryOptions({
  queryKey: ["recipe-book"],
  queryFn: () => getRecipeBook(),
  staleTime: 60_000,
});
