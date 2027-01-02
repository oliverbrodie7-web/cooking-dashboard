import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import snapshot from "@/data/sheet-snapshot.json";
import { saveCookedBefore } from "@/lib/recipe-book.functions";
import { parseWorkbook, type CookedBefore, type Workbook } from "@/lib/recipe-sheet";
import { book } from "@/test/book";
import { renderApp } from "@/test/render-app";

vi.mock("@/lib/recipe-book.functions", () => ({
  getRecipeBook: vi.fn(),
  saveCookedBefore: vi.fn(),
}));
const save = vi.mocked(saveCookedBefore);

const bookWith = (cookedBefore: CookedBefore) => ({
  ...book,
  recipes: book.recipes.map((recipe) => ({ ...recipe, cookedBefore })),
});
const theSwitch = () => screen.getByRole("switch", { name: "Not cooked before" });

beforeEach(() => {
  save.mockReset();
});

describe("not cooked before", () => {
  it.each([
    ["Yes", "yes"],
    ["Not yet", "no"],
    ["", ""],
    ["maybe", ""],
  ])("reads %j in the sheet as %j", (word, expected) => {
    const tabs = structuredClone(snapshot.tabs) as Workbook;
    const rows = tabs["Recipe List"] ?? [];
    const at = rows.findIndex((row) => row[0] === "Recipe");
    rows.forEach((row, index) => row.splice(1, 0, index === at ? "Cooked before" : word));
    const { recipes, problems } = parseWorkbook(tabs);
    expect(problems).toEqual([]);
    expect(new Set(recipes.map((recipe) => recipe.cookedBefore))).toEqual(new Set([expected]));
  });

  it("labels only the recipes that have not been cooked in the list for one type", async () => {
    const mixed = bookWith("yes");
    mixed.recipes[0] = { ...mixed.recipes[0]!, cookedBefore: "no" };
    await renderApp("/?type=Slow%20cook", { book: mixed });
    const marked = screen.getAllByRole("link", { name: /Not cooked before/ });
    expect(marked.map((link) => link.getAttribute("href"))).toEqual(["/recipes/smoked-pork-ribs"]);
  });

  it("turns off when tapped, and saves it", async () => {
    save.mockResolvedValue(true);
    await renderApp("/recipes/smoked-brisket", { book: bookWith("no") });
    expect(theSwitch()).toBeChecked();
    fireEvent.click(theSwitch());
    await waitFor(() => expect(theSwitch()).not.toBeChecked());
    await waitFor(() => expect(theSwitch()).toHaveAttribute("aria-busy", "false"));
    expect(save).toHaveBeenCalledWith({ data: { slug: "smoked-brisket", cooked: true } });
    expect(theSwitch()).not.toBeChecked();
  });

  it.each([
    ["says no", () => save.mockResolvedValue(false)],
    ["cannot be reached", () => save.mockRejectedValue(new Error("offline"))],
  ])("goes back and says so when the sheet %s", async (_, answer) => {
    answer();
    await renderApp("/recipes/smoked-brisket", { book: bookWith("yes") });
    fireEvent.click(theSwitch());
    expect(await screen.findByText("That didn't save. Try again.")).toBeInTheDocument();
    expect(theSwitch()).not.toBeChecked();
  });

  it("shows no switch on the saved copy", async () => {
    await renderApp("/recipes/smoked-brisket", { book: bookWith("no"), from: "saved" });
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    expect(screen.getByText("Not cooked before")).toBeInTheDocument();
  });
});
