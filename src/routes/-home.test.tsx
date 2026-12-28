import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { filterRecipes, groupRecipes, NO_FILTERS, recipeTypes, shortDate } from "@/lib/recipe-list";
import { book } from "@/test/book";
import { renderApp } from "@/test/render-app";

const titles = () => screen.queryAllByRole("heading", { level: 3 }).map((item) => item.textContent);
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const type = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });

describe("recipe list", () => {
  it("lists types in sheet order", () => {
    expect(recipeTypes(book.recipes)).toEqual([
      "Slow cook",
      "Dinner",
      "Christmas",
      "Side",
      "Sauce",
      "Dessert",
      "Drink",
    ]);
  });

  it("combines search, type and time", () => {
    const count = (filters: object) =>
      filterRecipes(book.recipes, { ...NO_FILTERS, ...filters }).length;
    expect(count({})).toBe(14);
    expect(count({ q: "honey" })).toBe(3);
    expect(count({ time: "under-30" })).toBe(8);
    expect(count({ time: "30-to-60" })).toBe(4);
    expect(count({ time: "slow" })).toBe(2);
    expect(count({ q: "honey", type: "Sauce", time: "under-30" })).toBe(1);
  });

  it("sorts dinner quickest first, with unknown times last", () => {
    const unknown = book.recipes.map((recipe) =>
      recipe.slug === "pan-seared-steak" ? { ...recipe, minutes: 0 } : recipe,
    );
    const dinner = (recipes: typeof unknown) =>
      groupRecipes(recipes)
        .find((group) => group.type === "Dinner")
        ?.recipes.map((recipe) => recipe.minutes);
    expect(dinner(book.recipes)).toEqual([10, 25, 25, 30, 40, 45]);
    expect(dinner(unknown)).toEqual([25, 25, 30, 40, 45, 0]);
  });

  it("writes dates the Australian way", () => {
    expect(shortDate("2026-12-29")).toBe("29/12/2026");
  });
});

describe("home page", () => {
  it("shows every recipe as a link", async () => {
    await renderApp("/");
    expect(titles()).toHaveLength(14);
    expect(screen.getByRole("link", { name: /Smoked pork ribs/ })).toHaveAttribute(
      "href",
      "/recipes/smoked-pork-ribs",
    );
  });

  it("keeps filters in the address and leaves defaults out", async () => {
    const { router } = await renderApp("/");
    type("honey");
    expect(titles()).toHaveLength(3);
    press("Sauce");
    await waitFor(() => expect(titles()).toEqual(["Sweet and sour glaze"]));
    expect(screen.getByRole("button", { name: "Sauce" })).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(router.state.location.href).toBe("/?q=honey&type=Sauce"));
    type("");
    press("All");
    await waitFor(() => expect(router.state.location.href).toBe("/"));
    expect(router.history.length).toBe(1);
  });

  it("opens with the filters in the address, and ignores ones that make no sense", async () => {
    const { unmount } = await renderApp("/?time=slow");
    expect(titles()).toEqual(["Smoked pork ribs", "Smoked brisket"]);
    unmount();
    await renderApp("/?time=whenever");
    expect(titles()).toHaveLength(14);
  });

  it("offers a way back when nothing matches", async () => {
    await renderApp("/?q=pavlova&time=slow");
    expect(screen.getByText(/Nothing matches that/)).toBeInTheDocument();
    expect(titles()).toHaveLength(0);
    press("Clear search and filters");
    await waitFor(() => expect(titles()).toHaveLength(14));
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("says so only when showing the saved copy", async () => {
    const { unmount } = await renderApp("/", { from: "saved" });
    expect(screen.getByText("Showing the copy saved on 29/12/2026.")).toBeInTheDocument();
    unmount();
    await renderApp("/", { from: "live" });
    expect(screen.queryByText(/Showing the copy/)).not.toBeInTheDocument();
  });
});
