import { useEffect, useRef } from "react";

/**
 * Tells the stylesheet how tall a column is, as --column-height. A sticky column can then move up
 * with the page until its last line shows, and stay there, so none of it is ever hidden.
 */
export function useWholeColumn<E extends HTMLElement>() {
  const ref = useRef<E>(null);

  useEffect(() => {
    const column = ref.current;
    if (!column || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      column.style.setProperty("--column-height", `${column.offsetHeight}px`),
    );
    observer.observe(column);
    return () => observer.disconnect();
  }, []);

  return ref;
}
