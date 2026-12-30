import { queryOptions } from "@tanstack/react-query";

import { getRecipeBook } from "@/lib/recipe-book.functions";
import type { RecipeBook } from "@/lib/recipe-sheet";

export type LoadedBook = RecipeBook & {
  from: "live" | "saved";
  savedOn: string;
  upToDate: boolean;
};

const queryKey = ["recipe-book"];

/**
 * One shared query, so moving between pages never reads the sheet twice in a minute.
 *
 * The server draws the page with whatever is ready. If that may be old, the browser asks again
 * straight away and swaps the new recipes in, without holding anyone up.
 */
export const recipeBookQuery = queryOptions<LoadedBook>({
  queryKey,
  queryFn: async ({ client }) => {
    const book = await getRecipeBook({ data: { patient: !import.meta.env.SSR } });
    const shown = client.getQueryData<LoadedBook>(queryKey);
    // Never swap live recipes for an older copy because one reading failed.
    return !book.upToDate && shown?.from === "live" ? { ...shown, upToDate: false } : book;
  },
  staleTime: 60_000,
  // Almost at once, then after 1.5 seconds, 9, 54 and every minute, until the recipes are up to date.
  refetchInterval: ({ state }) =>
    state.data?.upToDate === false && Math.min(250 * 6 ** (state.dataUpdateCount - 1), 60_000),
});
