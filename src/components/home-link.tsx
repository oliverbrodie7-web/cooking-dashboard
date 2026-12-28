import { Link, useCanGoBack, useRouter, useRouterState } from "@tanstack/react-router";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** Set when a page was opened from the home page, so "All recipes" can go back to it. */
    fromHome?: boolean;
  }
}

/** Goes back to the same list, search and scroll position when the reader came from there. */
export function HomeLink() {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const fromHome = useRouterState({ select: (state) => state.location.state.fromHome });

  return (
    <Link
      to="/"
      className="text-link"
      onClick={(event) => {
        const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
        if (newTab || !fromHome || !canGoBack) return;
        event.preventDefault();
        router.history.back();
      }}
    >
      All recipes
    </Link>
  );
}
