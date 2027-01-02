import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getRecipeBook } from "@/lib/recipe-book.functions";
import { book } from "@/test/book";
import { renderApp } from "@/test/render-app";

vi.mock("@/lib/recipe-book.functions", () => ({
  getRecipeBook: vi.fn(),
  saveCookedBefore: vi.fn(),
  savePhoto: vi.fn(),
  emailShoppingList: vi.fn(),
}));

const fetchBook = vi.mocked(getRecipeBook);
const brisket = book.recipes.find((recipe) => recipe.slug === "smoked-brisket");
if (!brisket) throw new Error("The saved copy has no brisket");
const newer = {
  ...book,
  recipes: [...book.recipes, { ...brisket, slug: "new-ribs", title: "New ribs" }],
  from: "live" as const,
  savedOn: "",
  upToDate: true,
};
const older = { ...book, from: "saved" as const, savedOn: "2026-12-29", upToDate: false };
const soon = { timeout: 5_000 };

beforeEach(() => {
  fetchBook.mockReset();
});

describe("swapping in the latest recipes", () => {
  it("shows the saved copy at first, then the live recipes", async () => {
    fetchBook.mockResolvedValue(newer);
    await renderApp("/", { from: "saved", upToDate: false });
    expect(screen.getByText(/Getting your latest recipes/)).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "New ribs" }, soon)).toBeInTheDocument();
    expect(screen.queryByText(/Showing the copy/)).not.toBeInTheDocument();
  }, 10_000);

  it("keeps live recipes on screen when a newer reading fails", async () => {
    fetchBook.mockResolvedValue(older);
    await renderApp("/", { book: newer, upToDate: false });
    await waitFor(() => expect(fetchBook).toHaveBeenCalled(), soon);
    expect(screen.getByRole("heading", { name: "New ribs" })).toBeInTheDocument();
    expect(screen.queryByText(/Showing the copy/)).not.toBeInTheDocument();
  }, 10_000);

  it("waits for a new recipe before saying it isn't in the book", async () => {
    fetchBook.mockResolvedValue(newer);
    await renderApp("/recipes/new-ribs", { from: "saved", upToDate: false });
    expect(screen.getByText("Getting your latest recipes")).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { level: 1, name: "New ribs" }, soon),
    ).toBeInTheDocument();
  }, 10_000);

  it("does say so once the recipes are up to date", async () => {
    fetchBook.mockResolvedValue(newer);
    await renderApp("/recipes/pavlova", { from: "saved", upToDate: false });
    expect(await screen.findByText("That recipe isn't in the book", {}, soon)).toBeInTheDocument();
  }, 10_000);
});

describe("keeping recipes on the device", () => {
  it("shows the kept recipes instead of the saved copy, even with no answer", async () => {
    fetchBook.mockResolvedValue(older);
    const { unmount } = await renderApp("/", { book: newer });
    expect(screen.getByRole("heading", { name: "New ribs" })).toBeInTheDocument();
    unmount();
    await renderApp("/", { from: "saved", upToDate: false });
    expect(await screen.findByRole("heading", { name: "New ribs" })).toBeInTheDocument();
    expect(screen.queryByText(/Showing the copy/)).not.toBeInTheDocument();
  });

  it("never keeps the saved copy", async () => {
    await renderApp("/", { from: "saved" });
    expect(localStorage.getItem("kept-recipes:3")).toBeNull();
  });

  it("ignores a damaged copy", async () => {
    localStorage.setItem("kept-recipes:3", '{"book":');
    await renderApp("/", { from: "saved" });
    expect(screen.getByText(/Showing the copy/)).toBeInTheDocument();
  });
});
