import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { IngredientList } from "@/components/recipe/ingredient-list";

const GEAR =
  "BBQ with a lid, long tongs, meat thermometer, ruler, paper towel, sharp knife and a clean board";
const names = [
  ["butter, in lumps (20 g per rack)", "in lumps (20 g per rack)"],
  [
    "asado beef ribs (long strips with small pieces of bone)",
    "long strips with small pieces of bone",
  ],
  // Short enough already, or a list, or words after the brackets
  ["garlic, crushed", ""],
  ["flaky salt, olive oil or butter", ""],
  ["Sebago potatoes (the brushed ones), or Dutch Creams", ""],
  [GEAR, ""],
] as const;

it("puts the detail under the name, and never loses a word", () => {
  const ticks = {
    keys: { ingredients: names.map(([name]) => name), steps: [] },
    has: () => false,
    set: () => {},
    clear: () => {},
    count: 0,
  };
  const items = names.map(([name]) => ({ amount: "1", name }));
  render(
    <IngredientList groups={[{ heading: "Ingredients", items }] as never} ticks={ticks as never} />,
  );
  for (const [index, label] of [...document.querySelectorAll("label")].entries()) {
    const [name, detail] = names[index]!;
    expect(label.textContent).toBe(`1 ${name}`);
    expect(label.querySelector("small")?.textContent ?? "").toBe(detail);
    expect(label.parentElement?.className).toBe(name === GEAR ? "ingredient-wide" : "");
  }
  expect(screen.getAllByRole("checkbox")).toHaveLength(names.length);
});
