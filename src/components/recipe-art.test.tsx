import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RecipeArt } from "@/components/recipe-art";
import { book, findRecipe } from "@/test/book";

const PHOTO = "https://example.com/ribs.jpg";

describe("RecipeArt", () => {
  it("draws artwork for every recipe, hidden from screen readers", () => {
    for (const recipe of book.recipes) {
      const { container, unmount } = render(<RecipeArt recipe={{ ...recipe, photoUrl: "" }} />);
      const art = container.querySelector("svg");
      expect(art, recipe.title).toHaveAttribute("aria-hidden", "true");
      expect(art?.querySelectorAll("path").length, recipe.title).toBeGreaterThan(1);
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      unmount();
    }
  });

  it("shows the photo when there is one", () => {
    const { container } = render(
      <RecipeArt recipe={{ ...findRecipe("smoked-pork-ribs"), photoUrl: PHOTO }} />,
    );
    expect(screen.getByRole("img", { name: "Smoked pork ribs" })).toHaveAttribute("src", PHOTO);
    expect(container.querySelector("svg")).not.toBeInTheDocument();
  });

  it("goes back to the artwork when the photo fails to load", () => {
    const { container } = render(
      <RecipeArt recipe={{ ...findRecipe("smoked-pork-ribs"), photoUrl: PHOTO }} />,
    );
    fireEvent.error(screen.getByRole("img"));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
