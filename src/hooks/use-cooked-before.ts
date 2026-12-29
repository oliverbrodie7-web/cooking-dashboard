import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { saveCookedBefore } from "@/lib/recipe-book.functions";
import { recipeBookQuery } from "@/lib/recipe-book.query";

/** Shows the change straight away, then puts it back if the sheet did not take it. */
export function useCookedBefore() {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(recipeBookQuery);

  function show(slug: string, cooked: boolean) {
    queryClient.setQueryData(recipeBookQuery.queryKey, (book) =>
      book
        ? {
            ...book,
            recipes: book.recipes.map((recipe) =>
              recipe.slug === slug
                ? { ...recipe, cookedBefore: cooked ? ("yes" as const) : ("no" as const) }
                : recipe,
            ),
          }
        : book,
    );
  }

  async function save(slug: string, cooked: boolean): Promise<boolean> {
    // A reading already on its way would bring back the old answer.
    await queryClient.cancelQueries({ queryKey: recipeBookQuery.queryKey });
    show(slug, cooked);
    const saved = await saveCookedBefore({ data: { slug, cooked } }).catch(() => false);
    // Showing it again also restarts the minute before the sheet is next read.
    show(slug, saved ? cooked : !cooked);
    return saved;
  }

  return { canSave: data.from === "live", save };
}
