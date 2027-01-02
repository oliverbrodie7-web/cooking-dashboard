import { fireEvent, render, screen } from "@testing-library/react";
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { IngredientPicture, RecipePicture } from "@/components/pictures";
import {
  allPictures,
  dishKind,
  EMPTY_BOWL,
  ingredientKind,
  mainKinds,
  showpiece,
} from "@/lib/pictures";
import { book, findRecipe } from "@/test/book";

const ribs = findRecipe("smoked-pork-ribs");
const PHOTO = "https://example.com/ribs.jpg";
const DRAWING = "/photos/abc";

/** Every picture's address, without the look. */
const shown = (container: HTMLElement) =>
  [...container.querySelectorAll("img")].map((image) => image.getAttribute("src") ?? "");
const isThere = (address: string) => existsSync(`public${address}`);

describe("matching words to drawings", () => {
  it("goes by what comes first in an ingredient's name", () => {
    expect(ingredientKind("butter, for the mushrooms")).toBe("butter");
    expect(ingredientKind("canola or rice bran oil, fresh")).toBe("oil");
    expect(ingredientKind("red wine vinegar, at least 4% acidity")).toBe("dark-vinegar");
    expect(ingredientKind("beef tallow or rice bran oil")).toBe("melted-fat");
    expect(ingredientKind("GF tamari")).toBe("soy-sauce");
    expect(ingredientKind("chicken stock, GF")).toBe("stock");
    expect(ingredientKind("eggplant")).toBe("eggplant");
    expect(ingredientKind("dragon fruit")).toBe(EMPTY_BOWL);
  });

  it("knows a dish from a sauce that is named after it", () => {
    expect(dishKind("Crumbed sweet and sour chicken")).toBe("sweet-and-sour-chicken");
    expect(dishKind("Sweet and sour sauce")).toBe("sweet-and-sour-sauce");
    expect(dishKind("Smoked garlic butter lamb ribs")).toBe("lamb-ribs");
    expect(dishKind("Butter chicken")).toBe("curry");
    expect(dishKind("Something new")).toBe("");
  });

  it("pictures a type with a finished dish when it has one", () => {
    const pizza = [{ title: "Pizza dough" }, { title: "Pizza sauce" }, { title: "Supreme pizza" }];
    expect(showpiece(pizza)?.title).toBe("Supreme pizza");
    expect(showpiece(pizza.slice(0, 2))?.title).toBe("Pizza dough");
    expect(showpiece([])).toBeUndefined();
  });
});

describe("pictures", () => {
  it("has a file for every drawing it can choose", () => {
    const all = allPictures();
    expect(all.length).toBeGreaterThan(400);
    expect(all.filter((address) => !isThere(address))).toEqual([]);
  });

  it("has a file for every recipe and ingredient in the book", () => {
    for (const recipe of book.recipes) {
      const names = recipe.ingredients.flatMap((group) => group.items.map((item) => item.name));
      const { container, unmount } = render(
        <>
          <RecipePicture recipe={recipe} />
          <RecipePicture recipe={recipe} large />
          {names.map((name) => (
            <IngredientPicture key={name} name={name} />
          ))}
        </>,
      );
      // One for Day and one for Night each time
      expect(shown(container), recipe.title).toHaveLength((names.length + 2) * 2);
      expect(shown(container).filter((address) => !isThere(address))).toEqual([]);
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      unmount();
    }
  });

  it("fills a bowl with the ingredient's own colour when it has no drawing", () => {
    const { container } = render(<IngredientPicture name="dragon fruit" />);
    expect(shown(container).every((address) => address.includes(EMPTY_BOWL))).toBe(true);
    expect(container.querySelector("i")).toHaveAttribute("style");
  });

  it("stands the main ingredients in for a dish with no drawing", () => {
    const recipe = { ...ribs, title: "Something new", photoUrl: "" };
    expect(mainKinds(recipe)).toHaveLength(3);
    const { container } = render(<RecipePicture recipe={recipe} />);
    expect(shown(container)).toHaveLength(6);
    expect(shown(container).filter((address) => !isThere(address))).toEqual([]);
  });

  it("shows the photo first, then the recipe's own drawing, then the usual one", () => {
    const recipe = { ...ribs, photoUrl: PHOTO, drawingUrl: DRAWING };
    const { container } = render(<RecipePicture recipe={recipe} />);
    expect(screen.getByRole("img", { name: "Smoked pork ribs" })).toHaveAttribute("src", PHOTO);
    const fail = () => fireEvent.error(container.querySelector("img") as HTMLElement);
    fail();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(shown(container)).toEqual([DRAWING]);
    fail();
    expect(shown(container)).toHaveLength(2);
    expect(shown(container)[0]).toContain("pork-ribs");
  });
});
