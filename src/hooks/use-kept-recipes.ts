import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { readNote, writeNote } from "@/lib/device-storage";
import { recipeBookQuery, type LoadedBook } from "@/lib/recipe-book.query";

const { queryKey } = recipeBookQuery;

/** Goes up whenever the shape of a recipe changes, so an old copy is never misread. */
const KEPT = "kept-recipes:1";

type Kept = { book: LoadedBook; at: number };

/** The last live recipes this device showed, or null. */
function readKept(): Kept | null {
  try {
    const kept = JSON.parse(readNote(KEPT)) as Kept | null;
    return kept?.book.recipes.length && kept.at ? kept : null;
  } catch {
    return null;
  }
}

/**
 * The recipes for a page. Also keeps the latest live ones on this device. If a page opens with
 * something older, the kept ones are shown instead while the newest are fetched.
 *
 * Every page calls this itself. Called any higher up, it could change the recipes before the
 * browser has matched the page to the server's HTML.
 */
export function useRecipeBook() {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(recipeBookQuery);

  useEffect(() => {
    const shown = queryClient.getQueryState(queryKey);
    const kept = readKept();
    if (kept && (shown?.data?.from !== "live" || kept.at > shown.dataUpdatedAt)) {
      const book = { ...kept.book, upToDate: false };
      queryClient.setQueryData(queryKey, book, { updatedAt: kept.at });
    }

    function keep() {
      const state = queryClient.getQueryState(queryKey);
      if (state?.data?.from !== "live") return;
      writeNote(KEPT, JSON.stringify({ book: state.data, at: state.dataUpdatedAt }));
    }

    keep();
    return queryClient.getQueryCache().subscribe(({ type, query }) => {
      if (type === "updated" && query.queryKey[0] === queryKey[0]) keep();
    });
  }, [queryClient]);

  return data;
}
