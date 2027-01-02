import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { book } from "@/test/book";
import { renderApp } from "@/test/render-app";

const RIBS = "/recipes/smoked-pork-ribs";
const box = (name: string | RegExp) => screen.getByRole("checkbox", { name });
const clear = () => screen.queryByRole("button", { name: "Clear ticks" });

beforeEach(() => localStorage.clear());

describe("tick offs", () => {
  it("ticks, unticks and clears", async () => {
    await renderApp(RIBS);
    expect(clear()).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("yellow mustard"));
    fireEvent.click(box("Done: Smoke"));
    expect(box("1 tbsp yellow mustard")).toBeChecked();
    expect(box("Done: Smoke")).toBeChecked();
    fireEvent.click(box("Done: Smoke"));
    expect(box("Done: Smoke")).not.toBeChecked();
    fireEvent.click(clear() as HTMLElement);
    expect(box("1 tbsp yellow mustard")).not.toBeChecked();
    expect(clear()).not.toBeInTheDocument();
  });

  it("shows a circle beside every ingredient and step, and fills it in", async () => {
    await renderApp(RIBS);
    const boxes = screen.getAllByRole("checkbox");
    const circles = document.querySelectorAll(".tick");
    expect(circles).toHaveLength(boxes.length);
    const rest = box("Done: Rest").parentElement?.querySelector(".tick");
    expect(rest).toHaveTextContent(/^\d+$/);
    fireEvent.click(box("Done: Rest"));
    expect(rest?.querySelector("svg")).toBeInTheDocument();
    expect(document.querySelectorAll(".tick svg")).toHaveLength(1);
  });

  it("remembers ticks for each recipe on its own", async () => {
    const first = await renderApp(RIBS);
    fireEvent.click(box("Done: Rest"));
    first.unmount();
    const second = await renderApp(RIBS);
    expect(box("Done: Rest")).toBeChecked();
    second.unmount();
    await renderApp("/recipes/smoked-brisket");
    expect(box("Done: Rest")).not.toBeChecked();
  });

  it("ignores a tick when the sheet has changed that row", async () => {
    const first = await renderApp(RIBS);
    fireEvent.click(box("Done: Wrap"));
    fireEvent.click(box("Done: Rest"));
    first.unmount();
    const changed = book.recipes.map((recipe) => ({
      ...recipe,
      steps: recipe.steps
        .filter((step) => step.name !== "Smoke")
        .map((step) => (step.name === "Wrap" ? { ...step, time: "3 hours" } : step)),
    }));
    await renderApp(RIBS, { book: { ...book, recipes: changed } });
    expect(box("Done: Wrap")).not.toBeChecked();
    expect(box("Done: Rest")).toBeChecked();
  });

  it("copes with a damaged note and with saving being blocked", async () => {
    localStorage.setItem("recipe-ticks:smoked-pork-ribs", "{not a list");
    const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    await renderApp(RIBS);
    fireEvent.click(box("Done: Smoke"));
    expect(box("Done: Smoke")).toBeChecked();
    blocked.mockRestore();
  });
});
