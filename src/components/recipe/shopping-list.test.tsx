import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { emailShoppingList } from "@/lib/recipe-book.functions";
import { rowKeys } from "@/lib/recipe-rows";
import { listAsEmail, listAsText } from "@/lib/shopping-list";
import { findRecipe } from "@/test/book";
import { renderApp } from "@/test/render-app";

vi.mock("@/lib/recipe-book.functions", () => ({
  getRecipeBook: vi.fn(),
  saveCookedBefore: vi.fn(),
  savePhoto: vi.fn(),
  emailShoppingList: vi.fn(),
}));

const send = vi.mocked(emailShoppingList);
const writeText = vi.fn<(text: string) => Promise<void>>();
const steak = findRecipe("pan-seared-steak");
const keys = rowKeys(steak).ingredients;

async function openList(from: "live" | "saved" = "live") {
  await renderApp("/recipes/pan-seared-steak", { from });
  fireEvent.click(screen.getByRole("button", { name: "Shopping list" }));
  return within(await screen.findByRole("dialog", { name: "Include all ingredients?" }));
}

beforeEach(() => {
  localStorage.clear();
  send.mockReset();
  writeText.mockReset();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});

describe("shopping list", () => {
  it("starts with everything ticked and emails all of it", async () => {
    send.mockResolvedValue(true);
    const list = await openList();
    const boxes = list.getAllByRole("checkbox");
    expect(boxes).toHaveLength(keys.length);
    for (const box of boxes) expect(box).toBeChecked();
    fireEvent.click(list.getByRole("button", { name: "Email it to me" }));
    expect(await list.findByText("Sent. Check your email.")).toBeInTheDocument();
    expect(send).toHaveBeenCalledWith({ data: { slug: "pan-seared-steak", chosen: keys } });
  });

  it("leaves out what is unticked, and never touches the recipe's own ticks", async () => {
    send.mockResolvedValue(true);
    const list = await openList();
    fireEvent.click(list.getByRole("checkbox", { name: /salt/ }));
    fireEvent.click(list.getByRole("button", { name: "Email it to me" }));
    await list.findByText("Sent. Check your email.");
    const chosen = send.mock.calls[0]?.[0]?.data.chosen ?? [];
    expect(chosen).toHaveLength(keys.length - 1);
    expect(chosen.some((key) => key.includes("salt"))).toBe(false);
    expect(Object.keys(localStorage)).toEqual(["kept-recipes:3"]);
  });

  it("copies the list", async () => {
    writeText.mockResolvedValue(undefined);
    const list = await openList();
    fireEvent.click(list.getByRole("checkbox", { name: /salt/ }));
    fireEvent.click(list.getByRole("button", { name: "Copy" }));
    expect(await list.findByText("Copied. Paste it anywhere.")).toBeInTheDocument();
    const text = writeText.mock.calls[0]?.[0] ?? "";
    expect(text).toContain("Pan seared steak");
    expect(text).toContain("- 20 g butter");
    expect(text).not.toContain("salt");
  });

  it("unticks and ticks everything, and cannot send an empty list", async () => {
    const list = await openList();
    fireEvent.click(list.getByRole("button", { name: "Untick all" }));
    expect(list.getByRole("button", { name: "Email it to me" })).toBeDisabled();
    expect(list.getByRole("button", { name: "Copy" })).toBeDisabled();
    fireEvent.click(list.getByRole("button", { name: "Tick all" }));
    expect(list.getByRole("button", { name: "Email it to me" })).toBeEnabled();
  });

  it("says so when it did not send", async () => {
    send.mockResolvedValue(false);
    const list = await openList();
    fireEvent.click(list.getByRole("button", { name: "Email it to me" }));
    expect(await list.findByText(/That didn't send/)).toBeInTheDocument();
    expect(list.getByRole("button", { name: "Email it to me" })).toBeEnabled();
  });

  it("offers only Copy on the saved copy", async () => {
    const list = await openList("saved");
    expect(list.queryByRole("button", { name: "Email it to me" })).not.toBeInTheDocument();
    expect(list.getByRole("button", { name: "Copy" })).toBeEnabled();
  });
});

describe("writing the list", () => {
  const recipe = {
    title: "Fish & chips",
    steps: [],
    ingredients: [
      { heading: "Fish", items: [{ amount: "2", name: "fillets <large>" }] },
      { heading: "Chips", items: [{ amount: "", name: "oil" }] },
    ],
  };
  const all = rowKeys(recipe).ingredients;

  it("keeps headings, and drops a group with nothing chosen", () => {
    expect(listAsText(recipe, new Set(all))).toBe(
      "Fish & chips\n\nFish\n- 2 fillets <large>\n\nChips\n- oil",
    );
    expect(listAsText(recipe, new Set(all.slice(1)))).toBe("Fish & chips\n\nChips\n- oil");
  });

  it("makes a safe email, ignores unknown rows and is null when nothing matches", () => {
    const email = listAsEmail(recipe, new Set([...all, "made up"]));
    expect(email?.subject).toBe("Shopping list: Fish & chips");
    expect(email?.html).toContain("2 fillets &lt;large&gt;");
    expect(email?.html).not.toContain("made up");
    expect(listAsEmail(recipe, new Set(["made up"]))).toBeNull();
  });
});
