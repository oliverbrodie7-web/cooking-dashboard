import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readTimeline } from "@/lib/dinner-time";
import type { InfoSection } from "@/lib/recipe-sheet";
import { book } from "@/test/book";
import { renderApp } from "@/test/render-app";

// The three timelines as they were in the sheet on 02/01/2027.
const section = (...rows: [string, string][]): InfoSection => ({
  heading: "For a 6:30 pm dinner",
  rows: rows.map(([label, text]) => ({ label, text, value: "" })),
});
const BRISKET = section(
  ["7:00 am", "Brisket on"],
  ["12:30 pm", "Start checking for the wrap"],
  ["2:00 to 4:00 pm", "Likely done"],
  ["Until 6:30 pm", "Rest in the esky, above 60°C"],
);
const BEEF = section(
  ["12:30 pm", "Ribs on"],
  ["2:30 pm", "Start spritzing"],
  ["4:30 to 5:30 pm", "Likely done"],
  ["Until 6:30 pm", "Rest in foil and a towel, above 60°C"],
);
const LAMB = section(
  ["2:30 pm", "Trim, rub and make the butter"],
  ["3:15 pm", "Ribs on at 120°C"],
  ["4:45 pm", "Cover, turn up to 135°C"],
  ["5:45 pm", "Start testing with a skewer"],
  ["6:15 pm", "Latest time out, then rest"],
);
const time = (hour: number, minute = 0) => hour * 60 + minute;
const moved = (from: InfoSection, dinner: number) => readTimeline(from)?.movedTo(dinner);
const labels = (from: InfoSection, dinner: number) =>
  moved(from, dinner)?.rows.map((row) => row.label);

describe("moving a timeline", () => {
  it("moves the lamb ribs to 7:30 pm", () => {
    expect(labels(LAMB, time(19, 30))).toEqual([
      "3:30 pm",
      "4:15 pm",
      "5:45 pm",
      "6:45 pm",
      "7:15 pm",
    ]);
    expect(moved(LAMB, time(19, 30))?.heading).toBe("For a 7:30 pm dinner");
  });

  it("moves the beef short ribs to 7:00 pm, with a range and words", () => {
    expect(labels(BEEF, time(19))).toEqual([
      "1:00 pm",
      "3:00 pm",
      "5:00 to 6:00 pm",
      "Until 7:00 pm",
    ]);
  });

  it("crosses noon", () => {
    expect(labels(LAMB, time(12, 30))?.[0]).toBe("8:30 am");
    expect(labels(BRISKET, time(16))).toEqual([
      "4:30 am",
      "10:00 am",
      "11:30 am to 1:30 pm",
      "Until 4:00 pm",
    ]);
  });

  it("crosses midnight", () => {
    expect(labels(BRISKET, time(11))?.[0]).toBe("11:30 pm the day before");
    expect(moved(BRISKET, time(11))?.heading).toBe("For an 11:00 am dinner");
    expect(labels(BRISKET, time(3))?.[2]).toBe("10:30 pm the day before to 12:30 am");
  });

  it("keeps a step that was already the day before", () => {
    const overnight = section(["11:00 pm the day before", "Pork on"], ["5:00 pm", "Rest"]);
    expect(labels(overnight, time(19))).toEqual(["11:30 pm the day before", "5:30 pm"]);
    expect(labels(overnight, time(20))).toEqual(["12:30 am", "6:30 pm"]);
    expect(readTimeline(overnight)?.lead).toBe(time(19, 30));
  });

  it("changes only times of day", () => {
    const odd = section(
      ["3:15 pm", "Cook 90 min at 120°C, 2 to 3 hours, until 5:15 pm"],
      ["When it is dark", "Serve"],
      ["25:00 pm", "Nonsense"],
    );
    expect(moved(odd, time(19))?.rows).toEqual([
      { label: "3:45 pm", text: "Cook 90 min at 120°C, 2 to 3 hours, until 5:45 pm", value: "" },
      { label: "When it is dark", text: "Serve", value: "" },
      { label: "25:00 pm", text: "Nonsense", value: "" },
    ]);
  });

  it("gives back the sheet's own section at the usual time", () => {
    expect(moved(BEEF, time(18, 30))).toBe(BEEF);
  });

  it("ignores every other section", () => {
    for (const heading of ["Tips", "For a crowd", "Gluten check", "For a 30 pm dinner"]) {
      expect(readTimeline({ heading, rows: LAMB.rows })).toBeNull();
    }
  });
});

describe("the Eat at button", () => {
  const address = "/recipes/smoked-brisket";
  const withLamb = {
    ...book,
    recipes: book.recipes.map((recipe) =>
      recipe.slug === "smoked-brisket" ? { ...recipe, info: [LAMB] } : recipe,
    ),
  };
  const open = () => renderApp(address, { book: withLamb });
  const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
  const at = (hour: number, minute = 0, day = 2) =>
    vi.setSystemTime(new Date(2027, 0, day, hour, minute));
  const heading = () => screen.getByRole("heading", { name: /^For an? .* dinner$/ }).textContent;
  const late = () => screen.queryByText(/You would have needed to start/);

  /** Opens the picker and presses its buttons, then the red one. */
  function choose(...names: string[]) {
    press(/^Eat at/);
    const picker = within(screen.getByRole("dialog"));
    for (const name of names) fireEvent.click(picker.getByRole("button", { name }));
    fireEvent.click(picker.getByRole("button", { name: /^Eat at/ }));
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    at(9);
  });
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("moves the section, remembers it, and resets", async () => {
    const { unmount } = await open();
    expect(heading()).toBe("For a 6:30 pm dinner");
    expect(screen.queryByRole("button", { name: "Reset" })).not.toBeInTheDocument();
    choose("Later by hour", "Later by 5 minutes");
    expect(heading()).toBe("For a 7:35 pm dinner");
    expect(screen.getByText("3:35 pm")).toBeInTheDocument();
    expect(late()).not.toBeInTheDocument();
    unmount();

    const again = await open();
    expect(heading()).toBe("For a 7:35 pm dinner");
    press("Reset");
    expect(heading()).toBe("For a 6:30 pm dinner");
    expect(screen.getByText("2:30 pm")).toBeInTheDocument();
    expect(localStorage.getItem("recipe-dinner:smoked-brisket")).toBeNull();
    again.unmount();
  });

  it("goes back to the usual time the next day", async () => {
    const { unmount } = await open();
    choose("Later by hour");
    unmount();
    at(0, 5, 3);
    await open();
    expect(heading()).toBe("For a 6:30 pm dinner");
  });

  it("says when it is too late, and offers the earliest time", async () => {
    at(15, 38);
    await open();
    choose("Later by 5 minutes", "Earlier by 5 minutes");
    expect(late()).toHaveTextContent(
      "You would have needed to start at 2:30 pm. Earliest you can eat is 7:40 pm.",
    );
    press("Eat at 7:40 pm");
    expect(heading()).toBe("For a 7:40 pm dinner");
    expect(screen.getByText("3:40 pm")).toBeInTheDocument();
    expect(late()).not.toBeInTheDocument();
  });

  it("offers a time after midnight as tomorrow, and keeps it past midnight", async () => {
    at(20, 30);
    await open();
    choose("Later by hour", "Later by hour", "Later by hour");
    expect(late()).toHaveTextContent("Earliest you can eat is 12:30 am tomorrow.");
    press("Eat at 12:30 am");
    expect(screen.getByRole("button", { name: "Eat at 12:30 am tomorrow" })).toBeInTheDocument();
    expect(screen.getByText("8:30 pm the day before")).toBeInTheDocument();
  });

  it("takes a time that has gone as tomorrow", async () => {
    at(20);
    const { unmount } = await open();
    choose("am", "pm");
    expect(late()).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eat at 6:30 pm tomorrow" })).toBeInTheDocument();
    unmount();
    at(8, 0, 3);
    await open();
    expect(screen.getByRole("button", { name: "Eat at 6:30 pm" })).toBeInTheDocument();
  });

  it("never shows the note to someone who is already cooking", async () => {
    at(9);
    const { unmount } = await open();
    choose("Later by hour");
    unmount();
    at(17);
    await open();
    expect(heading()).toBe("For a 7:30 pm dinner");
    expect(late()).not.toBeInTheDocument();
  });

  it("leaves ticks alone", async () => {
    await open();
    const [tick] = screen.getAllByRole("checkbox", { checked: false }).slice(-1);
    fireEvent.click(tick as HTMLElement);
    choose("Later by hour");
    expect(tick).toBeChecked();
  });

  it("is not on a recipe without a timeline", async () => {
    await renderApp("/recipes/pan-seared-steak");
    expect(screen.queryByRole("button", { name: /^Eat at/ })).not.toBeInTheDocument();
  });
});
