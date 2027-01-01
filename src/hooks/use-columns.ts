import { useSyncExternalStore } from "react";

const WIDE = "(min-width: 1000px)";
const MEDIUM = "(min-width: 700px)";

function subscribe(onChange: () => void) {
  const queries = [WIDE, MEDIUM].map((query) => window.matchMedia(query));
  for (const query of queries) query.addEventListener("change", onChange);
  return () => {
    for (const query of queries) query.removeEventListener("change", onChange);
  };
}

function columns() {
  if (window.matchMedia(WIDE).matches) return 3;
  return window.matchMedia(MEDIUM).matches ? 2 : 1;
}

/** How many columns the contents list has. The server guesses an iPad on its side. */
export function useColumns() {
  return useSyncExternalStore(subscribe, columns, () => 3);
}
