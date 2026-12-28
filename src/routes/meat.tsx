import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { HomeLink } from "@/components/home-link";
import { MeatCutTable } from "@/components/meat/meat-cut-table";
import { meatCuts, meatNames } from "@/lib/meat-guide";
import { recipeBookQuery } from "@/lib/recipe-book.query";
import type { MeatGuide } from "@/lib/recipe-sheet";

const TITLE = "Meat temps and times";
const DESCRIPTION = "Internal temperatures and cooking times for each cut of meat.";

export const Route = createFileRoute("/meat")({
  validateSearch: z.object({ meat: z.string().optional().catch(undefined) }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(recipeBookQuery);
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: MeatPage,
});

function MeatPage() {
  const { data } = useSuspenseQuery(recipeBookQuery);
  const guide = data.meatGuide;

  return (
    <main className="page meat-page">
      <HomeLink />
      <h1>{TITLE}</h1>
      {guide?.rows.length ? (
        <Guide guide={guide} />
      ) : (
        <p>There is no meat guide in the recipe sheet at the moment.</p>
      )}
    </main>
  );
}

function Guide({ guide }: { guide: MeatGuide }) {
  const { meat } = Route.useSearch();
  const navigate = Route.useNavigate();
  const meats = meatNames(guide.rows);
  const chosen = meats.find((name) => name === meat) ?? meats[0] ?? "";

  return (
    <>
      <div className="meat-buttons" role="group" aria-label="Meat">
        {meats.map((name) => (
          <button
            key={name}
            type="button"
            className="meat-button"
            aria-pressed={name === chosen}
            onClick={() =>
              void navigate({
                search: { meat: name },
                state: (state) => state,
                replace: true,
                resetScroll: false,
              })
            }
          >
            {name}
          </button>
        ))}
      </div>
      {guide.safety && (
        <p className="meat-note">
          <b className="text-primary">Safety.</b> {guide.safety}
        </p>
      )}
      {guide.thermometer && (
        <p className="meat-note">
          <b>Thermometer.</b> {guide.thermometer}
        </p>
      )}
      {meatCuts(guide.rows, chosen).map((cut) => (
        <MeatCutTable key={cut.key} cut={cut} />
      ))}
    </>
  );
}
