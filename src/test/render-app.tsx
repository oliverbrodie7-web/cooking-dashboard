import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import type { ReactNode } from "react";

import { recipeBookQuery } from "@/lib/recipe-book.query";
import type { RecipeBook } from "@/lib/recipe-sheet";
import { routeTree } from "@/routeTree.gen";
import { book as savedBook } from "@/test/book";

// The real shell draws <html> and waits for the stylesheet, which a test page cannot do.
Object.assign(routeTree.options, {
  shellComponent: ({ children }: { children: ReactNode }) => <>{children}</>,
});

type Options = { book?: RecipeBook; from?: "live" | "saved"; upToDate?: boolean };

/** Opens the real site at an address, using the saved sheet in place of the server. */
export async function renderApp(
  address: string,
  { book = savedBook, from = "live", upToDate = true }: Options = {},
) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(recipeBookQuery.queryKey, {
    ...book,
    from,
    savedOn: "2026-12-29",
    upToDate,
  });
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [address] }),
  });
  await router.load();
  return { router, ...render(<RouterProvider router={router} />) };
}
