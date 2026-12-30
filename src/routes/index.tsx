import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";

import { FilterRow } from "@/components/filter-row";
import { MeatLinks } from "@/components/meat/meat-links";
import { RecipeGroups } from "@/components/recipe-groups";
import { meatNames } from "@/lib/meat-guide";
import { recipeBookQuery } from "@/lib/recipe-book.query";
import {
  ALL_TYPES,
  filterRecipes,
  NO_FILTERS,
  recipeTypes,
  shortDate,
  TIME_FILTERS,
  type RecipeFilters,
} from "@/lib/recipe-list";

const TITLE = "Ollie's Recipe Book";
const DESCRIPTION = "Gluten free recipes, cooking times and a meat temperature guide.";

const searchSchema = z.object({
  q: z.string().default(NO_FILTERS.q).catch(NO_FILTERS.q),
  type: z.string().default(NO_FILTERS.type).catch(NO_FILTERS.type),
  time: z
    .enum(["any", "under-30", "30-to-60", "slow"])
    .default(NO_FILTERS.time)
    .catch(NO_FILTERS.time),
});

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  search: { middlewares: [stripSearchParams(NO_FILTERS)] },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(recipeBookQuery);
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(recipeBookQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  // The page address updates a moment after each letter, so the box keeps its own copy.
  const [q, setQ] = useState(search.q);

  const filters: RecipeFilters = { ...search, q };
  const recipes = filterRecipes(data.recipes, filters);
  const meats = meatNames(data.meatGuide?.rows ?? []);
  const types = [ALL_TYPES, ...recipeTypes(data.recipes)];

  // Replacing the address keeps one press of Back leaving the page, however much was typed.
  function change(next: Partial<RecipeFilters>) {
    if (next.q !== undefined) setQ(next.q);
    void navigate({ search: { ...filters, ...next }, replace: true, resetScroll: false });
  }

  return (
    <>
      <header className="page home-head">
        <h1>{TITLE}</h1>
        <input
          type="search"
          className="search-box"
          placeholder="Search a recipe or ingredient"
          aria-label="Search a recipe or ingredient"
          autoComplete="off"
          value={q}
          onChange={(event) => change({ q: event.target.value })}
        />
        <div className="filters">
          <FilterRow
            label="Type of recipe"
            options={types.map((type) => ({ value: type, label: type }))}
            chosen={filters.type}
            onChoose={(type) => change({ type })}
          />
          <FilterRow
            label="Cooking time"
            options={TIME_FILTERS}
            chosen={filters.time}
            onChoose={(time) => change({ time })}
          />
        </div>
      </header>
      {meats.length > 0 && <MeatLinks meats={meats} />}
      <main className="page home-list">
        <p role="status" className="sr-only">
          {recipes.length === 1 ? "1 recipe" : `${recipes.length} recipes`}
        </p>
        {data.from === "saved" && (
          <p className="saved-note">
            Showing the copy saved on {shortDate(data.savedOn)}.
            {!data.upToDate && " Getting your latest recipes."}
          </p>
        )}
        {recipes.length > 0 ? (
          <RecipeGroups recipes={recipes} />
        ) : (
          <div className="no-match">
            <p>
              Nothing matches that. Try another word, or set the filters back to All and Any time.
            </p>
            <button type="button" className="button-main mt-6" onClick={() => change(NO_FILTERS)}>
              Clear search and filters
            </button>
          </div>
        )}
      </main>
    </>
  );
}
