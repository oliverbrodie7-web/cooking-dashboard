import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makesText, parseMakes, resize, scaleAmount } from "@/lib/batch-size";
import { emailShoppingList } from "@/lib/recipe-book.functions";
import { rowKeys } from "@/lib/recipe-rows";
import { parseWorkbook } from "@/lib/recipe-sheet";
import { listAsText } from "@/lib/shopping-list";
import { renderApp } from "@/test/render-app";

vi.mock("@/lib/recipe-book.functions", () => ({
  getRecipeBook: vi.fn(),
  saveCookedBefore: vi.fn(),
  savePhoto: vi.fn(),
  emailShoppingList: vi.fn(),
}));

const book = parseWorkbook({
  "Recipe List": [
    ["Recipe", "Type", "Tab name"],
    ["Pizza dough", "Pizza", "Pizza Dough"],
    ["Stew", "Dinner", "Stew"],
  ],
  "Pizza Dough": [
    ["Pizza dough"],
    ["Serves", "2"],
    ["Makes", "2 pizzas (25 cm)"],
    [""],
    ["Ingredients"],
    ["210 g", "flour"],
    ["6.7 g", "salt"],
    ["A little", "flour, for dusting"],
    [""],
    ["Method"],
    ["Mix", "Mix it.", "", "210 g: flour; 6.7 g: salt"],
    ["Rise", "Leave it.", "60 to 90 min"],
  ],
  Stew: [
    ["Stew"],
    ["Serves", "4"],
    [""],
    ["Ingredients"],
    ["1 kg", "beef"],
    ["Method"],
    ["Cook", "Cook it."],
  ],
});
const dough = book.recipes[0]!;
const size = () => within(screen.getByRole("group", { name: "How much to make" }));

beforeEach(() => {
  localStorage.clear();
  vi.mocked(emailShoppingList).mockReset();
});

describe("batch size sums", () => {
  it("reads the Makes row, and ignores one it cannot count", () => {
    expect(parseMakes("2 pizzas (25 cm)")).toEqual({ count: 2, thing: "pizzas", note: "(25 cm)" });
    for (const value of ["", "A big tray", "2", "0 pizzas", "500 pizzas"]) {
      expect(parseMakes(value)).toBeNull();
    }
  });

  it("says pizza or pizzas", () => {
    expect(makesText({ count: 1, thing: "pizzas", note: "" })).toBe("1 pizza");
    expect(makesText({ count: 3, thing: "pizza", note: "" })).toBe("3 pizzas");
  });

  it("changes numbers only", () => {
    expect(scaleAmount("210 g", 0.5)).toBe("105 g");
    expect(scaleAmount("6.7 g", 2)).toBe("13.4 g");
    expect(scaleAmount("60 to 100 g", 2)).toBe("120 to 200 g");
    expect(scaleAmount("1/2 tsp", 3)).toBe("1.5 tsp");
    expect(scaleAmount("A little", 3)).toBe("A little");
  });

  it("leaves words and times alone, and puts the size on the shopping list", () => {
    const four = resize(dough, 4);
    expect(four.steps[1]).toEqual(dough.steps[1]);
    const text = listAsText(four, new Set(rowKeys(four).ingredients));
    expect(text).toContain("Pizza dough (makes 4 pizzas)");
    expect(text).toContain("- 420 g flour");
  });
});

/** One line under the title, such as "Makes 2 pizzas". */
const fact = (label: string) =>
  screen.queryByText(label, { selector: "dt" })?.parentElement?.textContent;

describe("batch size on the page", () => {
  it("changes every amount, keeps ticks and remembers the size", async () => {
    const { unmount } = await renderApp("/recipes/pizza-dough", { book });
    expect(fact("Makes")).toBe("Makes 2 pizzas (25 cm)");
    expect(fact("Serves")).toBeUndefined();
    fireEvent.click(screen.getByRole("checkbox", { name: "210 g flour" }));
    fireEvent.click(size().getByRole("button", { name: "Make more" }));
    fireEvent.click(size().getByRole("button", { name: "Make more" }));
    expect(fact("Makes")).toBe("Makes 4 pizzas (25 cm)");
    expect(screen.getByRole("checkbox", { name: "420 g flour" })).toBeChecked();
    expect(screen.getAllByText("13.4 g")).toHaveLength(2);
    unmount();

    await renderApp("/recipes/pizza-dough/cook?step=1", { book });
    expect(screen.getByText("Making 4 pizzas")).toBeInTheDocument();
    expect(screen.getByText("420 g")).toBeInTheDocument();
  });

  it("stops at 1 and goes back to the usual size", async () => {
    await renderApp("/recipes/pizza-dough", { book });
    fireEvent.click(size().getByRole("button", { name: "Make fewer" }));
    expect(size().getByText("1 pizza")).toBeInTheDocument();
    expect(size().getByRole("button", { name: "Make fewer" })).toBeDisabled();
    fireEvent.click(size().getByRole("button", { name: "Back to 2" }));
    expect(size().getByText("2 pizzas")).toBeInTheDocument();
    expect(Object.keys(localStorage)).toEqual(["kept-recipes:3"]);
  });

  it("emails the size on the screen", async () => {
    vi.mocked(emailShoppingList).mockResolvedValue(true);
    await renderApp("/recipes/pizza-dough", { book });
    fireEvent.click(size().getByRole("button", { name: "Make more" }));
    fireEvent.click(screen.getByRole("button", { name: "Shopping list" }));
    fireEvent.click(await screen.findByRole("button", { name: "Email it to me" }));
    await screen.findByText("Sent. Check your email.");
    expect(vi.mocked(emailShoppingList).mock.calls[0]?.[0]?.data).toEqual({
      slug: "pizza-dough",
      chosen: rowKeys(resize(dough, 3)).ingredients,
      makes: 3,
    });
  });

  it("ignores a damaged saved size", async () => {
    localStorage.setItem("recipe-batch:pizza-dough", "999");
    await renderApp("/recipes/pizza-dough", { book });
    expect(size().getByText("2 pizzas")).toBeInTheDocument();
  });

  it("shows no control when the sheet has no Makes row", async () => {
    await renderApp("/recipes/stew", { book });
    expect(fact("Serves")).toBe("Serves 4");
    expect(screen.queryByRole("group", { name: "How much to make" })).not.toBeInTheDocument();
  });
});
