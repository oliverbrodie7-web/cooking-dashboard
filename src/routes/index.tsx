import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { LookSwitch } from "@/components/look-switch";
import { MeatPanel } from "@/components/meat/meat-panel";
import { RecipeMenu } from "@/components/recipe-menu";
import { TypePicker } from "@/components/type-picker";
import { TypeTabs } from "@/components/type-tabs";
import { useRecipeBook } from "@/hooks/use-kept-recipes";
import { recipeBookQuery } from "@/lib/recipe-book.query";
import {
  ALL_TYPES,
  EVERYONE,
  filterRecipes,
  NO_FILTERS,
  otherOwners,
  ownedBy,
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
  fresh: z.boolean().default(NO_FILTERS.fresh).catch(NO_FILTERS.fresh),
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
  const { type, time, who, fresh } = filters;
  const narrowed = Boolean(q.trim()) || type !== ALL_TYPES || time !== "any" || who !== EVERYONE;

  // Replacing the address keeps one press of Back leaving the page, however much was typed.
  function change(next: Partial<RecipeFilters>, resetScroll = false) {
    if (next.q !== undefined) setQ(next.q);
    void navigate({ search: { ...filters, ...next }, replace: true, resetScroll });
  }

  const chooseType = (chosen: string) => change({ type: chosen, q: "" }, true);

  return (
    <>
      <header className="home-bar">
        <h1>
          <span className="day-only">Recipes</span>
          <TypePicker recipes={ownedBy(data.recipes, who)} chosen={type} onChoose={chooseType} />
        </h1>
        <label className="search-box">
          <Search aria-hidden="true" />
          <input
            type="search"
            placeholder="Search"
            aria-label="Search a recipe or ingredient"
            autoComplete="off"
            value={q}
            // A search always looks through every type.
            onChange={(event) => change({ q: event.target.value, type: ALL_TYPES })}
          />
        </label>
        {data.meatGuide?.rows.length ? <MeatPanel guide={data.meatGuide} /> : null}
        <LookSwitch />
        <TypeTabs
          recipes={ownedBy(data.recipes, who)}
          chosen={q.trim() ? "" : type}
          onChoose={chooseType}
        />
      </header>
      <main className="home-list">
        <div className="filters" role="group" aria-label="Filters">
          {(narrowed || fresh) && (
            <button type="button" className="text-link" onClick={() => change(NO_FILTERS, true)}>
              Show all recipes
            </button>
          )}
          {TIME_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className="filter"
              aria-pressed={time === value}
              onClick={() => change({ time: time === value ? "any" : value })}
            >
              {label}
            </button>
          ))}
          {data.recipes.some((recipe) => recipe.cookedBefore === "no") && (
            <button
              type="button"
              className="filter"
              aria-pressed={fresh}
              onClick={() => change({ fresh: !fresh })}
            >
              <span className="new-dot" aria-hidden="true" />
              Not cooked before
            </button>
          )}
          {otherOwners(data.recipes).map((name) => (
            <button
              key={name}
              type="button"
              className="filter"
              aria-pressed={who === name}
              onClick={() => change({ who: who === name ? EVERYONE : name })}
            >
              {name}'s
            </button>
          ))}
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
        {recipes.length ? (
          <RecipeMenu recipes={recipes} oneType={type !== ALL_TYPES} />
        ) : (
          <div className="no-match">
            <p>Nothing matches that. Try another word, type or time.</p>
            <button type="button" className="button-main mt-6" onClick={() => change(NO_FILTERS)}>
              Clear search and filters
            </button>
          </div>
        )}
      </main>
    </>
  );
}
