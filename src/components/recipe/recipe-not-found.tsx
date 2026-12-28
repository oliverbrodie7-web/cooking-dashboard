import { Link } from "@tanstack/react-router";

export function RecipeNotFound() {
  return (
    <main className="page py-16">
      <h1 className="text-5xl">That recipe isn't in the book</h1>
      <p className="mt-4">It may have been renamed or taken out.</p>
      <Link to="/" className="button-main mt-6">
        All recipes
      </Link>
    </main>
  );
}
