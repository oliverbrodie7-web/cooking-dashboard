import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readTimeline, splitTimeline } from "@/lib/dinner-time";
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
const labels = (from: InfoSection, dinner: number) => moved(from, dinner)?.map((row) => row.label);

describe("moving a timeline", () => {
  it("moves the lamb ribs to 7:30 pm", () => {
    expect(labels(LAMB, time(19, 30))).toEqual([
      "3:30 pm",
      "4:15 pm",
      "5:45 pm",
      "6:45 pm",
      "7:15 pm",
    ]);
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
    expect(moved(odd, time(19))).toEqual([
      { label: "3:45 pm", text: "Cook 90 min at 120°C, 2 to 3 hours, until 5:45 pm", value: "" },
      { label: "When it is dark", text: "Serve", value: "" },
      { label: "25:00 pm", text: "Nonsense", value: "" },
    ]);
  });

  it("gives back the sheet's own rows at the usual time", () => {
    expect(moved(BEEF, time(18, 30))).toBe(BEEF.rows);
  });

  it("ignores every other section", () => {
    for (const heading of ["Tips", "For a crowd", "Gluten check", "For a 30 pm dinner"]) {
      expect(readTimeline({ heading, rows: LAMB.rows })).toBeNull();
    }
  });
});

describe("the Eat at menu", () => {
  const address = "/recipes/smoked-brisket";
  const withLamb = {
    ...book,
    recipes: book.recipes.map((recipe) =>
      recipe.slug === "smoked-brisket" ? { ...recipe, info: [LAMB, ...recipe.info] } : recipe,
    ),
  };
  const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
  const open = async () => {
    const page = await renderApp(address, { book: withLamb });
    fireEvent.click(menu());
    return page;
  };
  const menu = () => {
    const [button] = screen.getAllByRole("button", { name: /^Eat (?:tomorrow )?at/ });
    return button as HTMLElement;
  };
  const at = (hour: number, minute = 0, day = 2) =>
    vi.setSystemTime(new Date(2027, 0, day, hour, minute));
  const late = () => screen.queryByText(/You would have needed to start/);
  const plan = () => within(screen.getByRole("region", { name: "When do you want to eat?" }));

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    at(9);
  });
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("opens and folds away beside Start cooking", async () => {
    await renderApp(address, { book: withLamb });
    expect(screen.getByRole("link", { name: "Start cooking" }).nextElementSibling).toBe(menu());
    expect(menu()).toHaveAttribute("aria-expanded", "false");
    expect(menu()).toHaveTextContent("Eat at 6:30 pm Start by 2:30 pm");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    fireEvent.click(menu());
    expect(menu()).toHaveAttribute("aria-expanded", "true");
    expect(plan().getByText("2:30 pm")).toBeInTheDocument();
    press("Close");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    fireEvent.click(menu());
    fireEvent.click(menu());
    expect(menu()).toHaveAttribute("aria-expanded", "false");
  });

  it("moves the plan, remembers it, and goes back", async () => {
    const { unmount } = await open();
    expect(screen.queryByRole("button", { name: "Back to 6:30 pm" })).not.toBeInTheDocument();
    press("Later by 1 hour");
    press("Later by 5 minutes");
    expect(menu()).toHaveTextContent("Eat at 7:35 pm");
    expect(plan().getByText("3:35 pm")).toBeInTheDocument();
    expect(late()).not.toBeInTheDocument();
    unmount();

    await open();
    expect(menu()).toHaveTextContent("Eat at 7:35 pm");
    press("Back to 6:30 pm");
    expect(menu()).toHaveTextContent("Eat at 6:30 pm");
    expect(plan().getByText("2:30 pm")).toBeInTheDocument();
    expect(localStorage.getItem("recipe-dinner:smoked-brisket")).toBeNull();
  });

  it("goes back to the usual time the next day", async () => {
    const { unmount } = await open();
    press("Later by 1 hour");
    unmount();
    at(0, 5, 3);
    await open();
    expect(menu()).toHaveTextContent("Eat at 6:30 pm");
  });

  it("says when it is too late, and offers the earliest time", async () => {
    at(15, 38);
    await open();
    press("Later by 5 minutes");
    press("Earlier by 5 minutes");
    expect(late()).toHaveTextContent(
      "You would have needed to start at 2:30 pm. Earliest you can eat is 7:40 pm.",
    );
    press("Eat at 7:40 pm");
    expect(menu()).toHaveTextContent("Eat at 7:40 pm");
    expect(plan().getByText("3:40 pm")).toBeInTheDocument();
    expect(late()).not.toBeInTheDocument();
  });

  it("offers a time after midnight as tomorrow", async () => {
    at(20, 30);
    await open();
    for (let hour = 0; hour < 3; hour += 1) press("Later by 1 hour");
    expect(late()).toHaveTextContent("Earliest you can eat is 12:30 am tomorrow.");
    press("Eat at 12:30 am");
    expect(menu()).toHaveTextContent("Eat tomorrow at 12:30 am Start by 8:30 pm");
    expect(plan().getByText("8:30 pm the day before")).toBeInTheDocument();
  });

  it("takes a time that has gone as tomorrow, and keeps it past midnight", async () => {
    at(20);
    const { unmount } = await open();
    press("Later by 5 minutes");
    expect(late()).not.toBeInTheDocument();
    expect(menu()).toHaveTextContent("Eat tomorrow at 6:35 pm");
    unmount();
    at(8, 0, 3);
    await open();
    expect(menu()).toHaveTextContent("Eat at 6:35 pm");
  });

  it("never shows the note to someone who is already cooking", async () => {
    const { unmount } = await open();
    press("Later by 1 hour");
    unmount();
    at(17);
    await open();
    expect(menu()).toHaveTextContent("Eat at 7:30 pm");
    expect(late()).not.toBeInTheDocument();
  });

  it("leaves ticks alone", async () => {
    await open();
    const [tick] = screen.getAllByRole("checkbox", { checked: false }).slice(-1);
    fireEvent.click(tick as HTMLElement);
    press("Later by 1 hour");
    expect(tick).toBeChecked();
  });

  it("works out a plan for a recipe with none in the sheet", async () => {
    await renderApp("/recipes/pan-seared-steak");
    expect(menu()).toHaveTextContent("Eat at 6:30 pm Start by 6:20 pm");
    fireEvent.click(menu());
    press("Later by 1 hour");
    expect(menu()).toHaveTextContent("Eat at 7:30 pm Start by 7:20 pm");
    expect(plan().getByText("Beforehand").nextElementSibling).toHaveTextContent("Preheat");
  });

  it("is not on a recipe with no set time", async () => {
    const recipes = book.recipes.map((recipe) => ({ ...recipe, time: "Depends on the toppings" }));
    await renderApp("/recipes/pan-seared-steak", { book: { ...book, recipes } });
    expect(screen.queryByRole("button", { name: /^Eat at/ })).not.toBeInTheDocument();
    const { info } = book.recipes.find((recipe) => recipe.slug === "pan-seared-steak")!;
    expect(splitTimeline(info)).toEqual({ timeline: null, others: info });
  });
});
