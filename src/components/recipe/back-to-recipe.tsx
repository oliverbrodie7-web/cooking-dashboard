import { useCanGoBack, useRouter, useRouterState } from "@tanstack/react-router";

import type { Recipe } from "@/lib/recipe-sheet";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** The recipe whose "Goes well with" link opened this page. */
    fromRecipe?: string;
  }
}

/** Returns to the recipe that led here. An iPad home screen app has no back button of its own. */
export function BackToRecipe({ recipes }: { recipes: Recipe[] }) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const slug = useRouterState({ select: (state) => state.location.state.fromRecipe });
  const from = recipes.find((item) => item.slug === slug);
  if (!from || !canGoBack) return null;

  return (
    <button
      type="button"
      className="text-link back-to-recipe"
      onClick={() => router.history.back()}
    >
      Back to {from.title}
    </button>
  );
}
