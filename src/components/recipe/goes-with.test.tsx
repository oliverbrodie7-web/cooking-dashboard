import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import snapshot from "@/data/sheet-snapshot.json";
import { parseWorkbook, type Workbook } from "@/lib/recipe-sheet";
import { renderApp } from "@/test/render-app";

const HEADING = "Goes with";

/** The saved sheet with a "Goes with" column, filled in for the tab names given. */
function bookWith(goesWith: Record<string, string>) {
  const tabs = structuredClone(snapshot.tabs) as Workbook;
  const rows = tabs["Recipe List"] ?? [];
  const top = rows.findIndex((row) => row[0] === "Recipe");
  const heading = rows[top] ?? [];
  const tabColumn = heading.indexOf("Tab name");
  const old = heading.indexOf(HEADING);
  const column = old < 0 ? heading.length : old;
  rows.slice(top).forEach((row, index) => {
    while (row.length < column) row.push("");
    row[column] = index ? (goesWith[row[tabColumn] ?? ""] ?? "") : HEADING;
  });
  return parseWorkbook(tabs);
}

const linksOf = (book: ReturnType<typeof parseWorkbook>, slug: string) =>
  book.recipes.find((recipe) => recipe.slug === slug)?.goesWith;

const title = (name: string) => screen.findByRole("heading", { level: 1, name });
const partners = () => screen.queryByRole("heading", { level: 2, name: "Goes well with" });
const partnerLink = (name: RegExp) => {
  const section = partners()?.closest("section");
  if (!section) throw new Error("No Goes well with section");
  return within(section).getByRole("link", { name });
};

beforeEach(() => localStorage.clear());

describe("reading Goes with", () => {
  it("links both ways when only one recipe names the other", () => {
    const book = bookWith({ "Pan Seared Steak": "Carrots and Broccolini" });
    expect(linksOf(book, "pan-seared-steak")).toEqual(["carrots-and-broccolini"]);
    expect(linksOf(book, "carrots-and-broccolini")).toEqual(["pan-seared-steak"]);
    expect(book.problems).toEqual([]);
  });

  it("takes several names, and never repeats one or links a recipe to itself", () => {
    const book = bookWith({
      "Pan Seared Steak":
        "Carrots and Broccolini; espresso martini;Carrots and Broccolini; Pan Seared Steak;",
      "Carrots and Broccolini": "Pan Seared Steak",
    });
    expect(linksOf(book, "pan-seared-steak")).toEqual([
      "carrots-and-broccolini",
      "espresso-martini",
    ]);
    expect(linksOf(book, "carrots-and-broccolini")).toEqual(["pan-seared-steak"]);
    expect(book.problems).toEqual([]);
  });

  it("skips a wrong name, notes it and keeps the right ones", () => {
    const book = bookWith({ "Pan Seared Steak": "Roast Unicorn; Carrots and Broccolini" });
    expect(linksOf(book, "pan-seared-steak")).toEqual(["carrots-and-broccolini"]);
    expect(book.problems).toEqual([
      '"Pan seared steak" goes with "Roast Unicorn", but no recipe has that tab name.',
    ]);
  });

  it("works when the sheet has no Goes with column", () => {
    const tabs = structuredClone(snapshot.tabs) as Workbook;
    const rows = tabs["Recipe List"] ?? [];
    const heading = rows.find((row) => row[0] === "Recipe") ?? [];
    const column = heading.indexOf(HEADING);
    if (column >= 0) rows.forEach((row) => row.splice(column, 1));
    const book = parseWorkbook(tabs);
    expect(book.recipes.length).toBeGreaterThan(0);
    expect(book.recipes.every((recipe) => recipe.goesWith.length === 0)).toBe(true);
    expect(book.problems).toEqual([]);
  });
});

describe("Goes well with on the recipe page", () => {
  const book = bookWith({ "Pan Seared Steak": "Carrots and Broccolini" });

  it("shows nothing when a recipe has no match", async () => {
    await renderApp("/recipes/smoked-brisket", { book });
    expect(partners()).not.toBeInTheDocument();
  });

  it("opens the other recipe and comes back, with the ticks still there", async () => {
    const { router } = await renderApp("/recipes/pan-seared-steak", { book });
    const firstBox = () => screen.getAllByRole("checkbox")[0] as HTMLElement;
    fireEvent.click(firstBox());
    expect(firstBox()).toBeChecked();

    fireEvent.click(partnerLink(/Honey carrots.*25 to 30 min/));
    await title("Honey carrots and steamed broccolini");
    expect(firstBox()).not.toBeChecked();
    expect(partnerLink(/Pan seared steak/)).toBeInTheDocument();
    fireEvent.click(firstBox());

    fireEvent.click(screen.getByRole("button", { name: "Back to Pan seared steak" }));
    await title("Pan seared steak");
    expect(firstBox()).toBeChecked();
    expect(screen.queryByRole("button", { name: /^Back to/ })).not.toBeInTheDocument();

    // The browser's own buttons move between the same two pages.
    act(() => router.history.forward());
    await title("Honey carrots and steamed broccolini");
    expect(firstBox()).toBeChecked();
  });

  it("keeps a running timer when switching recipes", async () => {
    await renderApp("/recipes/carrots-and-broccolini", { book });
    fireEvent.click(screen.getAllByRole("button", { name: /Start timer/ })[0] as HTMLElement);
    const running = await screen.findByRole("button", { name: /Timer running/ });
    expect(running).toBeInTheDocument();
    const saved = JSON.stringify({ ...localStorage });
    fireEvent.click(partnerLink(/Pan seared steak/));
    await title("Pan seared steak");
    await waitFor(() => expect(document.querySelector(".timer-bar")).toBeInTheDocument());
    expect(JSON.stringify({ ...localStorage })).toBe(saved);
  });
});
