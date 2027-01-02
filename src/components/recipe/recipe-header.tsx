import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { RecipePicture, SidePictures } from "@/components/pictures";
import { EatAtButton, EatAtPanel } from "@/components/recipe/eat-at";
import { makesText } from "@/lib/batch-size";
import type { Timeline } from "@/lib/dinner-time";
import type { Recipe } from "@/lib/recipe-sheet";
import { servesFact } from "@/lib/recipe-text";

type RecipeHeaderProps = {
  recipe: Recipe;
  /** Null when there is no telling how long the recipe takes. */
  timeline: Timeline | null;
  /** The first step that is not ticked, counting from 1. */
  startAt: number;
};

/** The title, the picture and the dinner plan. The page's own grid places each one. */
export function RecipeHeader({ recipe, timeline, startAt }: RecipeHeaderProps) {
  const [planOpen, setPlanOpen] = useState(false);
  const { slug, title, makes } = recipe;
  const facts = [
    { label: "Takes", text: recipe.time },
    makes
      ? { label: "Makes", text: `${makesText(makes)} ${makes.note}`.trim() }
      : servesFact(recipe.serves),
    { label: "Cook on", text: recipe.cookedOn },
    { label: "Recipe by", text: recipe.whose },
  ].filter(({ text }) => text);

  return (
    <>
      <header className="recipe-head">
        {/* A long name gets smaller letters, so it never takes over the page */}
        <h1 data-long={title.length > 26 || undefined}>{title}</h1>
        <dl className="recipe-facts">
          {facts.map(({ label, text }) => (
            <div key={label} data-wide={/^(Takes|Cook on)$/.test(label) || undefined}>
              <dt>{label}</dt> <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <div className="recipe-actions">
          <Link
            to="/recipes/$slug/cook"
            params={{ slug }}
            search={{ step: startAt }}
            state={{ openedFrom: "recipe" }}
            className="button-main"
          >
            Start cooking
          </Link>
          {timeline && (
            <EatAtButton
              slug={slug}
              timeline={timeline}
              open={planOpen}
              onToggle={() => setPlanOpen(!planOpen)}
            />
          )}
        </div>
      </header>
      <div className="recipe-pictures">
        <SidePictures recipe={recipe} />
        <RecipePicture recipe={recipe} large />
      </div>
      {timeline && planOpen && (
        <EatAtPanel slug={slug} timeline={timeline} onClose={() => setPlanOpen(false)} />
      )}
    </>
  );
}
