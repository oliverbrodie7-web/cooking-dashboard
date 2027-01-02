import { ClientOnly, createFileRoute } from "@tanstack/react-router";

import { HomeLink } from "@/components/home-link";
import { BackToRecipe } from "@/components/recipe/back-to-recipe";
import { BatchSize } from "@/components/recipe/batch-size";
import { GoesWith } from "@/components/recipe/goes-with";
import { IngredientList } from "@/components/recipe/ingredient-list";
import { InfoSections } from "@/components/recipe/info-sections";
import { NotCookedSwitch } from "@/components/recipe/not-cooked-switch";
import { PhotoButton } from "@/components/recipe/photo-button";
import { RecipeHeader } from "@/components/recipe/recipe-header";
import { RecipeMissing } from "@/components/recipe/recipe-missing";
import { RecipeNotFound } from "@/components/recipe/recipe-not-found";
import { ShoppingList } from "@/components/recipe/shopping-list";
import { StepList } from "@/components/recipe/step-list";
import { useBatch } from "@/hooks/use-batch";
import { useRecipeBook } from "@/hooks/use-kept-recipes";
import { useTicks } from "@/hooks/use-ticks";
import { useWholeColumn } from "@/hooks/use-whole-column";
import { dinnerPlan } from "@/lib/dinner-plan";
import { loadRecipe } from "@/lib/load-recipe";
import type { InfoSection, Recipe } from "@/lib/recipe-sheet";

export const Route = createFileRoute("/recipes/$slug/")({
  loader: ({ context, params }) => loadRecipe(context.queryClient, params.slug),
  head: ({ loaderData }) => {
    const title = loaderData?.title ?? "Recipe not found";
    const description = loaderData?.description ?? "";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: RecipePage,
  notFoundComponent: RecipeNotFound,
});

/** The gluten check sits with the ingredients. */
const isGluten = (section: InfoSection) => /gluten/i.test(section.heading);

function RecipePage() {
  const { slug } = Route.useParams();
  const data = useRecipeBook();
  const recipe = data.recipes.find((item) => item.slug === slug);
  // The sheet can change while the page is open.
  // The key starts each recipe fresh, so a message about one never shows on the next.
  return recipe ? (
    <RecipeView key={slug} recipe={recipe} recipes={data.recipes} />
  ) : (
    <RecipeMissing upToDate={data.upToDate} />
  );
}

function RecipeView({ recipe, recipes }: { recipe: Recipe; recipes: Recipe[] }) {
  // Ticks and timers go by the sheet's own words, so a new batch size keeps them.
  const ticks = useTicks(recipe);
  const { sized, usual, set } = useBatch(recipe);
  const { timeline, others } = dinnerPlan(recipe);
  const column = useWholeColumn<HTMLDivElement>();
  const nextStep = ticks.keys.steps.findIndex((key) => !ticks.has(key));

  return (
    <main className="recipe-page">
      <nav className="recipe-nav">
        <HomeLink />
        {/* Only the browser knows which page came before */}
        <ClientOnly>
          <BackToRecipe recipes={recipes} />
        </ClientOnly>
      </nav>
      <RecipeHeader recipe={sized} timeline={timeline} startAt={Math.max(0, nextStep) + 1} />
      <div className="recipe-tools">
        <NotCookedSwitch recipe={recipe} />
        <ShoppingList recipe={sized} />
        <PhotoButton recipe={recipe} />
      </div>
      <div ref={column} className="recipe-ingredients">
        <IngredientList groups={sized.ingredients} ticks={ticks}>
          {sized.makes && <BatchSize makes={sized.makes} usual={usual} onChange={set} />}
        </IngredientList>
        <InfoSections sections={others.filter(isGluten)} />
        <GoesWith recipe={recipe} recipes={recipes} />
      </div>
      <div className="recipe-method">
        {ticks.count > 0 && (
          <button type="button" className="text-link clear-ticks" onClick={ticks.clear}>
            Clear ticks
          </button>
        )}
        <StepList recipe={sized} ticks={ticks} />
        <InfoSections sections={others.filter((section) => !isGluten(section))} />
      </div>
    </main>
  );
}
