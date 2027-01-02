import { describe, expect, it } from "vitest";

import { dinnerPlan, timeNeeded } from "@/lib/dinner-plan";
import { book } from "@/test/book";

const DINNER = 18 * 60 + 30;
const recipeCalled = (slug: string) => book.recipes.find((recipe) => recipe.slug === slug)!;

describe("how long to allow", () => {
  // Every kind of Time in the sheet on 02/01/2027
  it.each([
    ["40 minutes", 40],
    ["25 to 30 minutes", 30],
    ["45 minutes, or salt overnight", 45],
    ["25 minutes, plus 40 minutes freezing", 65],
    ["25 minutes, plus cooling and 45 minutes setting", 70],
    ["7 to 9 hours, plus 1 to 2 hours rest", 660],
    ["40 minutes: 10 prep, then 30 in the oven", 40],
    ["15 minutes, once the dough is ready", 15],
    ["3.5 to 4 hours, including 30 minutes in the rub", 240],
    ["About 1 hour 45, including 45 minutes in the freezer", 105],
    ["About 2 hours, up to 2 hours 20 if the dough is slow", 140],
    ["About 2 hours 15 all up, including 20 to 25 minutes in the Ninja", 135],
    ["45 minutes to 1 hour 45 all up, depending on thickness", 105],
    ["About 50 minutes. 30 minutes of that is frying, in 3 batches", 50],
    ["Start 8 hours before eating. 4 to 7 hours of that is rising", 480],
    [
      "15 minutes hands on, plus resting. Best started the night before, or about 1 hour 15 all up on the day",
      75,
    ],
    ["Depends on the toppings", 0],
    ["", 0],
  ])("%s", (time, minutes) => {
    expect(timeNeeded(time)).toEqual({ minutes, extras: [] });
  });

  it("keeps the parts with no length", () => {
    expect(timeNeeded("5 to 5.5 hours, plus overnight rub")).toEqual({
      minutes: 330,
      extras: ["overnight rub"],
    });
    expect(timeNeeded("About 10 minutes, plus preheat").extras).toEqual(["preheat"]);
  });
});

describe("the plan", () => {
  const ribs = {
    ...recipeCalled("smoked-pork-ribs"),
    time: "5 to 5.5 hours, plus overnight rub",
    info: [],
    steps: [
      ["", ""],
      ["Smoke", "2 hours"],
      ["Cook wrapped", "1.5 to 2 hours"],
      ["Sauce", "20 to 40 min"],
      ["Rest", "20 min"],
    ].map(([name = "", time = ""]) => ({
      ...recipeCalled("smoked-pork-ribs").steps[0]!,
      name,
      time,
    })),
  };
  const rows = (dinner: number) =>
    dinnerPlan(ribs)
      .timeline?.movedTo(dinner)
      .map(({ label, text }) => `${label} ${text}`);

  it("lists the steps of a long cook, back from dinner", () => {
    expect(rows(DINNER)).toEqual([
      "Beforehand Overnight rub",
      "1:00 pm Start the prep",
      "1:30 pm Smoke",
      "3:30 pm Cook wrapped",
      "5:30 pm Sauce",
      "6:10 pm Rest",
      "6:30 pm Ready to eat",
    ]);
  });

  it("crosses midnight", () => {
    expect(rows(4 * 60)?.[1]).toBe("10:30 pm the day before Start the prep");
  });

  it("only says when to start if the steps do not add up", () => {
    const odd = { ...ribs, time: "9 hours" };
    expect(dinnerPlan(odd).timeline?.movedTo(DINNER)).toEqual([
      { label: "9:30 am", text: "Start: smoke", value: "" },
      { label: "6:30 pm", text: "Ready to eat", value: "" },
    ]);
  });

  it("uses the sheet's own plan when there is one", () => {
    const own = {
      heading: "For a 6:30 pm dinner",
      rows: [{ label: "12:00 pm", text: "Ribs on", value: "" }],
    };
    const tips = { heading: "Tips", rows: [] };
    const { timeline, others } = dinnerPlan({ ...ribs, info: [own, tips] });
    expect(timeline?.movedTo(DINNER)).toBe(own.rows);
    expect(others).toEqual([tips]);
  });
});
