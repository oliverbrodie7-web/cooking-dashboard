import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { isBelow63, meatCuts, meatNames, takeOffText } from "@/lib/meat-guide";
import type { MeatRow } from "@/lib/recipe-sheet";
import { book } from "@/test/book";
import { renderApp } from "@/test/render-app";

const guide = book.meatGuide;
if (!guide) throw new Error("The saved sheet has no meat guide");
const meats = meatNames(guide.rows);
const row = (values: Partial<MeatRow>) => ({ ...(guide.rows[0] as MeatRow), ...values });

describe("meat guide", () => {
  it.each(meats)("shows every %s row exactly as the sheet has it", async (meat) => {
    await renderApp(`/meat?meat=${meat}`);
    const shown = screen
      .getAllByRole("rowheader")
      .map((header) => header.closest("tr") as HTMLElement)
      .map((line) => ({
        cut: line.closest("section")?.querySelector("h2")?.textContent,
        cells: within(line)
          .getAllByRole("cell")
          .map((cell) => cell.textContent),
        section: line.closest("section")?.textContent ?? "",
      }));
    const rows = guide.rows.filter((item) => item.meat === meat);
    expect(shown).toHaveLength(rows.length);
    rows.forEach((item, index) => {
      const line = shown[index];
      expect(line?.cut).toBe(item.cut);
      expect(line?.cells).toEqual([item.time, takeOffText(item), item.afterResting]);
      for (const text of [item.size, item.how, item.heat, item.rest, item.notes, item.source]) {
        expect(line?.section).toContain(text);
      }
      if (/\d/.test(item.takeOffAt)) expect(line?.cells[1]).toBe(item.takeOffAt);
    });
    expect(screen.getByText(guide.safety)).toBeInTheDocument();
    expect(screen.getByText(guide.thermometer)).toBeInTheDocument();
  });

  it("covers all 39 rows", () => {
    expect(meats).toEqual(["Beef", "Lamb", "Pork", "Chicken", "Sausages"]);
    expect(guide.rows).toHaveLength(39);
  });

  it("turns just before into a temperature", () => {
    const before = (afterResting: string) =>
      takeOffText(row({ takeOffAt: "Just before", afterResting }));
    expect(before("58°C")).toBe("Just under 58°C");
    expect(before("65 to 70°C")).toBe("Just under 65°C");
    expect(before("")).toBe("Just before");
    expect(takeOffText(row({ takeOffAt: "42 to 44°C" }))).toBe("42 to 44°C");
  });

  it("marks what ends up below 63°C, except chicken", () => {
    expect(isBelow63(row({ afterResting: "60 to 63°C" }))).toBe(true);
    expect(isBelow63(row({ afterResting: "63°C or more" }))).toBe(false);
    expect(isBelow63(row({ afterResting: "" }))).toBe(false);
    expect(isBelow63(row({ meat: "Chicken", afterResting: "60°C" }))).toBe(false);
  });

  it("opens over the home page, with every cut and the safety note", async () => {
    const { router } = await renderApp("/");
    fireEvent.click(screen.getByRole("button", { name: "Meat temps" }));
    const panel = within(screen.getByRole("dialog", { name: "Meat temps" }));
    const names = (label: string) =>
      within(panel.getByRole("group", { name: label })).getAllByRole("button");
    expect(names("Meat").map((button) => button.textContent)).toEqual(meats);
    for (const meat of meats) {
      fireEvent.click(panel.getByRole("button", { name: meat }));
      const cuts = meatCuts(guide.rows, meat);
      expect(names("Cut")).toHaveLength(cuts.length);
      cuts.forEach((cut, index) => {
        fireEvent.click(names("Cut")[index] as HTMLElement);
        expect(panel.getByRole("heading", { level: 2, name: cut.cut })).toBeInTheDocument();
        expect(panel.getAllByRole("rowheader")).toHaveLength(cut.rows.length);
      });
    }
    expect(panel.getByText(guide.safety)).toBeInTheDocument();
    expect(panel.getByText(guide.thermometer)).toBeInTheDocument();
    fireEvent.click(panel.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(router.state.location.href).toBe("/");
  });

  it("swaps meats, and uses the first one when the address makes no sense", async () => {
    const { router } = await renderApp("/meat?meat=Unicorn");
    expect(screen.getByRole("button", { name: "Beef" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Pork" }));
    await waitFor(() => expect(screen.getByText("Ribs, smoked")).toBeInTheDocument());
    expect(router.state.location.href).toBe("/meat?meat=Pork");
  });

  it("copes when the sheet has no meat guide", async () => {
    const without = { ...book, meatGuide: null };
    const { unmount } = await renderApp("/", { book: without });
    expect(screen.queryByRole("button", { name: "Meat temps" })).not.toBeInTheDocument();
    unmount();
    await renderApp("/meat", { book: without });
    expect(screen.getByText(/no meat guide in the recipe sheet/)).toBeInTheDocument();
  });
});
