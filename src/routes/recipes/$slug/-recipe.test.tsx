import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { splitTimeline } from "@/lib/dinner-time";
import { servesFact } from "@/lib/recipe-text";
import { book, findRecipe } from "@/test/book";
import { renderApp } from "@/test/render-app";

const section = (name: string) => {
  const found = screen.getByRole("heading", { level: 2, name }).closest("section");
  if (!found) throw new Error(`No section called ${name}`);
  return found;
};

describe("recipe page", () => {
  it.each(book.recipes.map((recipe) => [recipe.title, recipe] as const))(
    "shows all of %s",
    async (title, recipe) => {
      await renderApp(`/recipes/${recipe.slug}`);
      expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();

      for (const group of recipe.ingredients) {
        const rows = within(section(group.heading))
          .getAllByRole("listitem")
          .map((row) => row.textContent);
        expect(rows).toEqual(group.items.map((item) => `${item.amount} ${item.name}`));
      }

      const page = screen.getByRole("main").textContent ?? "";
      for (const step of recipe.steps) {
        const uses = step.uses.map((use) => `${use.amount} ${use.name}`).join("");
        expect(page).toContain(step.time + step.text + uses);
        if (step.name)
          expect(screen.getByRole("heading", { level: 3, name: step.name })).toBeVisible();
      }

      // Every section, with the gluten check under the ingredients and nothing left out.
      const headings = screen.getAllByRole("heading", { level: 2 }).map((item) => item.textContent);
      // A dinner plan is in the Eat at menu instead, which has its own tests.
      const { others } = splitTimeline(recipe.info);
      const rest = others.map((info) => info.heading).filter((name) => name !== "Gluten check");
      expect(rest.length ? headings.slice(-rest.length) : []).toEqual(rest);
      expect(headings.indexOf("Gluten check")).toBeGreaterThan(0);
      expect(headings.indexOf("Gluten check")).toBeLessThan(headings.indexOf("Method"));
      for (const info of others) {
        expect(section(info.heading).querySelector("dl")?.textContent).toBe(
          info.rows.map((row) => row.label + row.text + row.value).join(""),
        );
      }
    },
  );

  it("leaves out what the sheet leaves blank", async () => {
    await renderApp("/recipes/smoked-brisket");
    expect(screen.queryByText(/serves/i)).not.toBeInTheDocument();
  });

  it("shows a friendly page for a recipe that is not there", async () => {
    await renderApp("/recipes/pavlova");
    expect(screen.getByText("That recipe isn't in the book")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All recipes" })).toHaveAttribute("href", "/");
  });

  it("says how many it serves in plain words", () => {
    const says = (serves: string) => Object.values(servesFact(serves)).join(" ");
    expect(says(findRecipe("smoked-pork-ribs").serves)).toBe("Serves 4");
    expect(says(findRecipe("sweet-and-sour-sauce").serves)).toBe("Serves 4 (about 400 ml)");
    expect(says(findRecipe("rocky-road").serves)).toBe("Makes 16 pieces");
    expect(says("Makes 27, about 50 g each")).toBe("Makes 27, about 50 g each");
    expect(says("About 200 ml")).toBe("Makes About 200 ml");
    expect(says("4 as a side")).toBe("Serves 4 as a side");
    expect(says("Covers 2 pizzas")).toBe("Covers 2 pizzas");
    expect(servesFact("").text).toBe("");
  });
});
