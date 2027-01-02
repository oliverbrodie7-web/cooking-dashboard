import { fireEvent, screen, waitFor, within } from "@testing-library/react";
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
    const fresh = book.recipes.filter((recipe) => recipe.cookedBefore === "no").length;
    expect(count({ fresh: true })).toBe(fresh);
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

  it("puts every recipe under its own type, in sheet order", async () => {
    await renderApp("/");
    const groups = groupRecipes(book.recipes);
    const headings = screen.getAllByRole("heading", { level: 2 });
    expect(headings.map((heading) => heading.textContent)).toEqual(
      groups.map((group) => `${group.type} ${group.recipes.length}`),
    );
    headings.forEach((heading, index) => {
      const links = within(heading.closest("section") as HTMLElement).getAllByRole("link");
      expect(links).toHaveLength(groups[index]?.recipes.length ?? 0);
    });
  });

  it("opens one type from the row of types, and goes back to everything", async () => {
    const { router } = await renderApp("/");
    const sides = book.recipes.filter((recipe) => recipe.type === "Side").length;
    press(`Side ${sides}`);
    await waitFor(() => expect(router.state.location.href).toBe("/?type=Side"));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Side");
    expect(titles()).toHaveLength(sides);
    press("Show all recipes");
    await waitFor(() => expect(router.state.location.href).toBe("/"));
    expect(titles()).toHaveLength(14);
    expect(router.history.length).toBe(1);
  });

  it("opens one type from the title in the Night look", async () => {
    await renderApp("/");
    press("All recipes");
    const picker = within(screen.getByRole("dialog", { name: "What are you after?" }));
    expect(picker.getByRole("button", { name: /^All/ })).toHaveAttribute("aria-current", "true");
    fireEvent.click(picker.getByRole("button", { name: "Sauce 2 recipes" }));
    await waitFor(() => expect(titles()).toHaveLength(2));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sauce" })).toBeInTheDocument();
  });

  it("searches every type, even from inside one", async () => {
    const { router } = await renderApp("/?type=Sauce");
    type("honey");
    await waitFor(() => expect(router.state.location.href).toBe("/?q=honey"));
    expect(titles()).toHaveLength(3);
    type("");
    await waitFor(() => expect(router.state.location.href).toBe("/"));
    expect(titles()).toHaveLength(14);
  });

  describe("whose recipe it is", () => {
    const shared = {
      ...book,
      recipes: book.recipes.map((recipe) =>
        ["sweet-and-sour-sauce", "spaghetti-carbonara"].includes(recipe.slug)
          ? { ...recipe, whose: "Monique" }
          : recipe,
      ),
    };

    it("shows one person's recipes, together with a type and a search", async () => {
      const { router } = await renderApp("/", { book: shared });
      expect(titles()).toHaveLength(14);
      press("Monique's");
      await waitFor(() => expect(router.state.location.href).toBe("/?who=Monique"));
      expect(titles()).toEqual(["Spaghetti carbonara", "Sweet and sour sauce"]);
      press("Sauce 1");
      await waitFor(() => expect(titles()).toEqual(["Sweet and sour sauce"]));
      type("glaze");
      await waitFor(() => expect(titles()).toHaveLength(0));
      press("Monique's");
      await waitFor(() => expect(titles()).toEqual(["Smoked pork ribs", "Sweet and sour glaze"]));
      press("Show all recipes");
      await waitFor(() => expect(router.state.location.href).toBe("/"));
      expect(titles()).toHaveLength(14);
    });

    it("names only other people in the list", async () => {
      const names = () => screen.getAllByRole("link").map((link) => link.textContent ?? "");
      await renderApp("/", { book: shared });
      expect(names().filter((name) => name.includes("Monique's"))).toHaveLength(2);
      expect(names().filter((name) => name.includes("Ollie"))).toHaveLength(0);
    });

    it("says so at the top of the recipe", async () => {
      await renderApp("/recipes/spaghetti-carbonara", { book: shared });
      expect(screen.getByText("Monique")).toBeInTheDocument();
    });

    it("has no filter while every recipe is Ollie's", async () => {
      await renderApp("/");
      const filters = within(screen.getByRole("group", { name: "Filters" }));
      expect(filters.queryByRole("button", { name: /'s$/ })).not.toBeInTheDocument();
    });
  });

  it("marks what has not been cooked before", async () => {
    const recipes = book.recipes.map((recipe, index) => ({
      ...recipe,
      cookedBefore: index === 0 ? ("no" as const) : ("yes" as const),
    }));
    await renderApp("/", { book: { ...book, recipes } });
    const marked = screen
      .getAllByRole("link")
      .filter((link) => link.textContent?.includes("Not cooked before"));
    expect(marked.map((link) => link.getAttribute("href"))).toEqual([
      `/recipes/${recipes[0]?.slug}`,
    ]);
  });

  it("turns a filter on and off", async () => {
    const { router } = await renderApp("/");
    press("Over an hour");
    await waitFor(() => expect(router.state.location.href).toBe("/?time=slow"));
    expect(titles()).toEqual(["Smoked pork ribs", "Smoked brisket"]);
    expect(screen.getByRole("button", { name: "Over an hour" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    press("Over an hour");
    await waitFor(() => expect(router.state.location.href).toBe("/"));
    expect(titles()).toHaveLength(14);
  });

  it("shows only what has not been cooked before", async () => {
    const recipes = book.recipes.map((recipe, index) => ({
      ...recipe,
      cookedBefore: index < 2 ? ("no" as const) : ("yes" as const),
    }));
    const { router } = await renderApp("/", { book: { ...book, recipes } });
    press("Not cooked before");
    await waitFor(() => expect(router.state.location.href).toBe("/?fresh=true"));
    expect(titles()).toEqual(["Smoked pork ribs", "Smoked brisket"]);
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
