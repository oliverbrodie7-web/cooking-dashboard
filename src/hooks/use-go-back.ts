import { useCanGoBack, useRouter, useRouterState } from "@tanstack/react-router";

type Opener = "home" | "recipe";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** The page that opened this one, so a link back can return to the same spot. */
    openedFrom?: Opener;
  }
}

/**
 * Returns a function that goes back to the page that opened this one, with its search and
 * scroll position. It answers false, and does nothing, when this page was opened another way.
 */
export function useGoBack(opener: Opener) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const openedFrom = useRouterState({ select: (state) => state.location.state.openedFrom });

  return () => {
    if (openedFrom !== opener || !canGoBack) return false;
    router.history.back();
    return true;
  };
}
