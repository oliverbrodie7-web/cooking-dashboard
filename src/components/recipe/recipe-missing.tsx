import { HomeLink } from "@/components/home-link";
import { RecipeNotFound } from "@/components/recipe/recipe-not-found";

/** For a recipe that is not in the book, or not in it yet. */
export function RecipeMissing({ upToDate }: { upToDate: boolean }) {
  if (upToDate) return <RecipeNotFound />;

  return (
    <main className="page py-16">
      <h1 className="text-5xl">Getting your latest recipes</h1>
      <p role="status" className="mt-4">
        This can take up to half a minute.
      </p>
      <HomeLink />
    </main>
  );
}
