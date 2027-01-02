import { dayText, splitTimeline, timeText, type Timeline } from "@/lib/dinner-time";
import type { Recipe } from "@/lib/recipe-sheet";

/** When most of these are for. Anyone can change it. */
const USUAL = 18 * 60 + 30;

const AMOUNT = String.raw`(\d+(?:\.\d+)?)`;
const LENGTH = new RegExp(
  `${AMOUNT}(?:\\s*to\\s*${AMOUNT})?\\s*(min|hour)\\w*(?:\\s+(\\d{1,2})(?!\\d|\\s*(?:min|hour|to)))?`,
  "gi",
);

/** The longest length of time in some words: "5 to 5.5 hours" is 330, "1 hour 45" is 105. */
function longest(text: string): number {
  return Math.max(
    0,
    ...[...text.matchAll(LENGTH)].map(([, from, to, unit, more]) => {
      const each = unit?.toLowerCase() === "hour" ? 60 : 1;
      return Math.round(Number(to ?? from) * each) + Number(more ?? 0);
    }),
  );
}

/**
 * How long to allow, from the sheet's Time. It goes by the longest time and adds anything after
 * "plus", because starting too early is safer than eating late. `extras` are the parts with no
 * length, such as "overnight rub".
 */
export function timeNeeded(time: string): { minutes: number; extras: string[] } {
  const allUp = /[^.,]*\ball up\b/i.exec(time)?.[0];
  if (allUp && longest(allUp)) return { minutes: longest(allUp), extras: [] };
  const [main = "", ...rest] = time.split(/,?\s+plus\s+/i);
  const own = main.split(/, (?:including|or|once)\b|[:.](?!\d)/)[0] ?? "";
  const minutes = longest(own);
  return {
    minutes: minutes && rest.reduce((sum, part) => sum + longest(part), minutes),
    extras: rest.filter((part) => !longest(part)).map((part) => part.split(".")[0] ?? ""),
  };
}

/** The timed steps of a long cook, when they account for nearly all of it. */
function longSteps(recipe: Recipe, lead: number) {
  const timed = recipe.steps
    .filter(
      (step) =>
        step.name && !/^(last|flip|at|to|every)\b/i.test(step.time) && !/^next\b/i.test(step.name),
    )
    .map((step) => ({ name: step.name, time: step.time, minutes: longest(step.time) }))
    .filter((step) => step.minutes > 0);
  const total = timed.reduce((sum, step) => sum + step.minutes, 0);
  return lead >= 120 && total <= lead && total >= lead * 0.85 ? timed : [];
}

/** A plan worked out backwards from dinner, for a recipe whose sheet has no plan of its own. */
function workedOut(recipe: Recipe): Timeline | null {
  const { minutes: lead, extras } = timeNeeded(recipe.time);
  if (!lead) return null;
  const steps = longSteps(recipe, lead);
  const at = (time: number) => timeText(time) + dayText(time);
  return {
    usual: USUAL,
    lead,
    movedTo(dinner) {
      let time = dinner;
      const rows = [...steps].reverse().map((step) => {
        time -= step.minutes;
        return { label: at(Math.floor(time / 5) * 5), text: step.name, value: step.time };
      });
      const first = recipe.steps.find((step) => step.name)?.name ?? "";
      const begin = steps.length || !first ? "Start the prep" : `Start: ${first.toLowerCase()}`;
      return [
        ...extras.map((text) => ({
          label: "Beforehand",
          text: text.charAt(0).toUpperCase() + text.slice(1),
          value: "",
        })),
        { label: at(dinner - lead), text: begin, value: "" },
        ...rows.reverse(),
        { label: at(dinner), text: "Ready to eat", value: "" },
      ];
    },
  };
}

/** The sheet's own plan when it has one, or one worked out from how long the recipe takes. */
export function dinnerPlan(recipe: Recipe) {
  const { timeline, others } = splitTimeline(recipe.info);
  return { timeline: timeline ?? workedOut(recipe), others };
}
