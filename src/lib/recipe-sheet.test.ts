import { describe, expect, it } from "vitest";

import snapshot from "@/data/sheet-snapshot.json";
import { ingredientColour } from "@/lib/ingredient-colours";
import {
  matchesSearch,
  matchesTime,
  parseUses,
  parseWorkbook,
  timerSeconds,
  type Workbook,
} from "@/lib/recipe-sheet";

const book = parseWorkbook(snapshot.tabs as Workbook);
const find = (slug: string) => {
  const recipe = book.recipes.find((item) => item.slug === slug);
  if (!recipe) throw new Error(`No recipe called ${slug}`);
  return recipe;
};

describe("recipe sheet", () => {
  it("reads every recipe with no problems", () => {
    expect(book.problems).toEqual([]);
    expect(book.recipes).toHaveLength(14);
    for (const recipe of book.recipes) {
      expect(recipe.minutes, recipe.title).toBeGreaterThan(0);
      expect(recipe.shortTime, recipe.title).not.toBe("");
      expect(recipe.mainIngredients, recipe.title).not.toBe("");
      expect(recipe.info.map((section) => section.heading)).toContain("Gluten check");
    }
  });

  it("reads the ribs exactly", () => {
    const ribs = find("smoked-pork-ribs");
    expect(ribs.serves).toBe("4");
    expect(ribs.ingredients.map((group) => group.heading)).toEqual(["Ingredients", "Dry rub"]);
    expect(ribs.steps).toHaveLength(8);
    const wrap = ribs.steps.find((step) => step.name === "Wrap");
    expect(wrap?.time).toBe("2 hours");
    expect(wrap?.uses).toEqual([
      { amount: "40 g", name: "butter" },
      { amount: "60 to 100 g", name: "BBQ sauce or apple juice" },
    ]);
  });

  it("never shows the words not recorded", () => {
    expect(JSON.stringify(book)).not.toMatch(/not recorded/i);
  });

  it("reads the meat guide", () => {
    expect(book.meatGuide?.rows).toHaveLength(39);
    expect(book.meatGuide?.safety).toContain("63°C");
    const steak = book.meatGuide?.rows.find(
      (row) => row.cut === "Steak" && row.size === "2 cm" && row.doneness === "Medium rare",
    );
    expect(steak?.takeOffAt).toBe("53°C");
    expect(steak?.time).toBe("3 min a side");
  });

  it("reports a missing tab and still reads the rest", () => {
    const tabs = { ...(snapshot.tabs as Workbook) };
    delete tabs["Rocky Road"];
    const partial = parseWorkbook(tabs);
    expect(partial.recipes).toHaveLength(13);
    expect(partial.problems).toHaveLength(1);
  });

  it("splits step ingredients", () => {
    expect(parseUses("40 g: butter; oil")).toEqual([
      { amount: "40 g", name: "butter" },
      { amount: "", name: "oil" },
    ]);
    expect(parseUses("")).toEqual([]);
  });

  it("filters by time and by ingredient", () => {
    expect(book.recipes.filter((item) => matchesTime(item, "under-30"))).toHaveLength(8);
    expect(book.recipes.filter((item) => matchesTime(item, "30-to-60"))).toHaveLength(4);
    expect(book.recipes.filter((item) => matchesTime(item, "slow"))).toHaveLength(2);
    expect(book.recipes.filter((item) => matchesSearch(item, "honey"))).toHaveLength(3);
  });

  it("knows which times are countdowns", () => {
    expect(timerSeconds("2 hours")).toBe(7200);
    expect(timerSeconds("5.5 to 6 min")).toBe(330);
    expect(timerSeconds("60 to 90 sec")).toBe(60);
    expect(timerSeconds("Every 15 min")).toBe(900);
    for (const time of [
      "Last 20 min",
      "At 74°C",
      "To 45°C",
      "Now",
      "93 to 96°C",
      "See times",
      "",
    ]) {
      expect(timerSeconds(time), time).toBe(0);
    }
  });

  it("gives an ingredient the same colour in the list and in the step", () => {
    expect(ingredientColour("butter, in lumps (20 g per rack)")).toBe(ingredientColour("butter"));
    for (const recipe of book.recipes) {
      const items = recipe.ingredients.flatMap((group) => group.items.map((item) => item.name));
      const listed = new Set(items.map(ingredientColour));
      for (const use of recipe.steps.flatMap((step) => step.uses)) {
        // "oil, salt and pepper" is one line in the list, but three things in the steps.
        const shared = items.some(
          (item) => item.includes(",") && item.includes(use.name.split(" ").at(-1) ?? ""),
        );
        const same = listed.has(ingredientColour(use.name));
        expect(same || shared, `${recipe.title}: ${use.name}`).toBe(true);
      }
    }
  });

  it("reads a drawing from its own column, and shows none without one", () => {
    const tabs = structuredClone(snapshot.tabs) as Workbook;
    const rows = tabs["Recipe List"] ?? [];
    const top = rows.findIndex((row) => row[0] === "Recipe");
    const column = rows[top]?.length ?? 0;
    rows[top]?.push("Drawing");
    const row = rows[top + 1] ?? [];
    while (row.length < column) row.push("");
    row.push("https://drive.google.com/file/d/abc_123-XY/view?usp=drivesdk");
    const { recipes } = parseWorkbook(tabs);
    expect(recipes[0]?.drawingUrl).toBe("/photos/abc_123-XY");
    expect(recipes[0]?.photoUrl).toBe(book.recipes[0]?.photoUrl);
    expect(recipes.slice(1).every((recipe) => recipe.drawingUrl === "")).toBe(true);
    expect(book.recipes.every((recipe) => recipe.drawingUrl === "")).toBe(true);
  });
});

describe("whose recipe it is", () => {
  const tabs = snapshot.tabs as Workbook;
  const list = tabs["Recipe List"] ?? [];
  const at = list.findIndex((row) => row[0] === "Recipe");

  /** The saved sheet with a "Whose dish" column far to the right, as it is in the real one. */
  function withNames(...names: string[]) {
    const rows = list.map((row, index) => {
      const wide = Array.from({ length: 15 }, (_, column) => row[column] ?? "");
      if (index === at) wide[14] = " Whose Dish ";
      if (index > at) wide[14] = names[index - at - 1] ?? "";
      return wide;
    });
    return parseWorkbook({ ...tabs, "Recipe List": rows }).recipes.map((recipe) => recipe.whose);
  }

  it("is Ollie's when the sheet does not say", () => {
    expect(new Set(parseWorkbook(tabs).recipes.map((recipe) => recipe.whose))).toEqual(
      new Set(["Ollie"]),
    );
  });

  it("finds the column by its heading, and tidies names", () => {
    const [first, second, third, fourth, fifth] = withNames(
      "Monique",
      " monique ",
      "",
      "ollie",
      "mary  ann",
    );
    expect([first, second, third, fourth, fifth]).toEqual([
      "Monique",
      "Monique",
      "Ollie",
      "Ollie",
      "Mary Ann",
    ]);
  });
});
