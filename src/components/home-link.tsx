import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { useGoBack } from "@/hooks/use-go-back";

/** Goes back to the same list, search and scroll position when the reader came from there. */
export function HomeLink() {
  const goBack = useGoBack("home");

  return (
    <Link
      to="/"
      className="back-link"
      onClick={(event) => {
        const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
        if (!newTab && goBack()) event.preventDefault();
      }}
    >
      <ChevronLeft aria-hidden="true" />
      All recipes
    </Link>
  );
}
