import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";

import { FilterRow } from "@/components/filter-row";
import { MeatPanel } from "@/components/meat/meat-panel";
import { RecipeCards } from "@/components/recipe-cards";
import { RecipeContents } from "@/components/recipe-contents";
import { TypePicker } from "@/components/type-picker";
import { useRecipeBook } from "@/hooks/use-kept-recipes";
import { recipeBookQuery } from "@/lib/recipe-book.query";
import {
  ALL_TYPES,
  EVERYONE,
  filterRecipes,
  NO_FILTERS,
  ownedBy,
  recipeOwners,
  shortDate,
  TIME_FILTERS,
  type RecipeFilters,
} from "@/lib/recipe-list";

const TITLE = "Recipe Book";
const DESCRIPTION = "Gluten free recipes, cooking times and a meat temperature guide.";

const searchSchema = z.object({
  q: z.string().default(NO_FILTERS.q).catch(NO_FILTERS.q),
  type: z.string().default(NO_FILTERS.type).catch(NO_FILTERS.type),
  time: z
    .enum(["any", "under-30", "30-to-60", "slow"])
    .default(NO_FILTERS.time)
    .catch(NO_FILTERS.time),
  who: z.string().default(NO_FILTERS.who).catch(NO_FILTERS.who),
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
  const data = useRecipeBook();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  // The page address updates a moment after each letter, so the box keeps its own copy.
  const [q, setQ] = useState(search.q);

  const filters: RecipeFilters = { ...search, q };
  const recipes = filterRecipes(data.recipes, filters);
  const owners = recipeOwners(data.recipes);
  const everything = filters.type === ALL_TYPES && !q.trim();

  // Replacing the address keeps one press of Back leaving the page, however much was typed.
  function change(next: Partial<RecipeFilters>, resetScroll = false) {
    if (next.q !== undefined) setQ(next.q);
    void navigate({ search: { ...filters, ...next }, replace: true, resetScroll });
  }

  const chooseType = (type: string) => change({ type, q: "" }, true);

  return (
    <>
      <header className="home-bar">
        <div className="page">
          <TypePicker
            recipes={ownedBy(data.recipes, filters.who)}
            chosen={filters.type}
            onChoose={chooseType}
          />
          <input
            type="search"
            className="search-box"
            placeholder="Search a recipe or ingredient"
            aria-label="Search a recipe or ingredient"
            autoComplete="off"
            value={q}
            // A search always looks through every type.
            onChange={(event) => change({ q: event.target.value, type: ALL_TYPES })}
          />
          {data.meatGuide?.rows.length ? <MeatPanel guide={data.meatGuide} /> : null}
        </div>
      </header>
      <main className="page home-list">
        <div className="home-under">
          <div className="home-filters">
            <FilterRow
              label="Cooking time"
              options={TIME_FILTERS}
              chosen={filters.time}
              onChoose={(time) => change({ time })}
            />
            {owners.length > 1 && (
              <FilterRow
                label="Whose recipe"
                options={[EVERYONE, ...owners].map((name) => ({ value: name, label: name }))}
                chosen={filters.who}
                onChoose={(who) => change({ who })}
              />
            )}
          </div>
          {everything ? (
            <p className="new-key" aria-hidden="true">
              <span className="new-dot" /> Not cooked before
            </p>
          ) : (
            <button type="button" className="text-link" onClick={() => change(NO_FILTERS, true)}>
              Show all recipes
            </button>
          )}
        </div>
        <p role="status" className="sr-only">
          {recipes.length === 1 ? "1 recipe" : `${recipes.length} recipes`}
        </p>
        {data.from === "saved" && (
          <p className="saved-note">
            Showing the copy saved on {shortDate(data.savedOn)}.
            {!data.upToDate && " Getting your latest recipes."}
          </p>
        )}
        {recipes.length === 0 ? (
          <div className="no-match">
            <p>Nothing matches that. Try another word, type or time.</p>
            <button type="button" className="button-main mt-6" onClick={() => change(NO_FILTERS)}>
              Clear search and filters
            </button>
          </div>
        ) : everything ? (
          <RecipeContents recipes={recipes} onChooseType={chooseType} />
        ) : (
          <RecipeCards recipes={recipes} />
        )}
      </main>
    </>
  );
}
