import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { renderApp } from "@/test/render-app";

const RIBS = "/recipes/smoked-pork-ribs";
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const key = (name: string) => fireEvent.keyDown(window, { key: name });
const showing = (name: string) =>
  waitFor(() => expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(name));
const box = (name: string) => screen.getByRole("checkbox", { name });

beforeEach(() => localStorage.clear());

describe("cooking screen", () => {
  it("goes from start to finish with the large button, then shows the ticks", async () => {
    const { router } = await renderApp(RIBS);
    fireEvent.click(screen.getByRole("link", { name: "Start cooking" }));
    await showing("Prep 1");
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    for (const name of ["Prep 2", "Prep 3", "Prep 4", "Smoke", "Wrap", "Sauce", "Rest"]) {
      press(`Next: ${name}`);
      await showing(name);
    }
    expect(router.history.length).toBe(2);
    press("Finished");
    await showing("Smoked pork ribs");
    expect(router.state.location.href).toBe(RIBS);
    expect(box("Done: Prep 1")).toBeChecked();
    expect(box("Done: Rest")).toBeChecked();
  });

  it("starts at the first step that is not ticked", async () => {
    await renderApp(RIBS);
    fireEvent.click(box("Done: Prep 1"));
    fireEvent.click(box("Done: Prep 3"));
    fireEvent.click(screen.getByRole("link", { name: "Start cooking" }));
    await showing("Prep 2");
  });

  it("goes back without ticking, and jumps to any step", async () => {
    const { router } = await renderApp(`${RIBS}/cook?step=5`);
    await showing("Smoke");
    press("Back");
    await showing("Prep 4");
    press("Rest");
    await showing("Rest");
    expect(router.state.location.href).toBe(`${RIBS}/cook?step=8`);
    expect(screen.queryByRole("button", { name: /done$/ })).not.toBeInTheDocument();
    press("Close");
    await showing("Smoked pork ribs");
  });

  it("works with the arrow keys and Escape", async () => {
    await renderApp(`${RIBS}/cook?step=7`);
    await showing("Sauce");
    key("ArrowRight");
    await showing("Rest");
    expect(screen.getByRole("button", { name: "Sauce done" })).toBeInTheDocument();
    key("ArrowRight");
    await showing("Rest");
    key("ArrowLeft");
    await showing("Sauce");
    key("Escape");
    await showing("Smoked pork ribs");
  });

  it("shows the step's own ingredients and one timer bar", async () => {
    await renderApp(`${RIBS}/cook?step=6`);
    const uses = within(screen.getByRole("list", { name: "Goes in this step" }));
    expect(uses.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "40 gbutter",
      "60 to 100 gBBQ sauce or apple juice",
    ]);
    press("Start timer for Wrap");
    expect(await screen.findAllByRole("region", { name: "Timers" })).toHaveLength(1);
  });

  it("copes with a step number that makes no sense", async () => {
    const { unmount } = await renderApp(`${RIBS}/cook?step=99`);
    await showing("Rest");
    unmount();
    await renderApp(`${RIBS}/cook?step=soup`);
    await showing("Prep 1");
  });
});
