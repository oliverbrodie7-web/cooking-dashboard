/**
 * Turns the raw Google Sheet (every tab as rows of text) into recipes and the meat guide.
 * Pure code: no network, no React, no server only imports.
 */
import { parseMakes } from "@/lib/batch-size";

export type Rows = string[][];
export type Workbook = Record<string, Rows>;

export type StepIngredient = { amount: string; name: string };
export type IngredientGroup = { heading: string; items: { amount: string; name: string }[] };
/** How much a recipe makes, such as 2 "pizzas" "(25 cm)". */
export type Makes = { count: number; thing: string; note: string };

export type Step = {
  group: "Prep" | "Method";
  /** Short name such as "Smoke". Empty for numbered prep steps. */
  name: string;
  text: string;
  /** Time or target exactly as written, such as "20 to 40 min" or "At 74°C". */
  time: string;
  uses: StepIngredient[];
};
export type InfoSection = {
  heading: string;
  rows: { label: string; text: string; value: string }[];
};

/** "" means the sheet does not say. */
export type CookedBefore = "yes" | "no" | "";

export type Recipe = {
  slug: string;
  title: string;
  type: string;
  cookedBefore: CookedBefore;
  /** Whose recipe it is, such as "Ollie". */
  whose: string;
  serves: string;
  /** Null when the sheet has no "Makes" row, so the batch size cannot be changed. */
  makes: Makes | null;
  time: string;
  cookedOn: string;
  shortTime: string;
  minutes: number;
  mainIngredients: string;
  photoUrl: string;
  /** A drawing made for this recipe. Most have none, as the site finds one by the name. */
  drawingUrl: string;
  /** Slugs of the recipes often cooked with this one. Links always work both ways. */
  goesWith: string[];
  ingredients: IngredientGroup[];
  steps: Step[];
  info: InfoSection[];
};

export type MeatRow = {
  meat: string;
  cut: string;
  size: string;
  how: string;
  heat: string;
  doneness: string;
  time: string;
  takeOffAt: string;
  afterResting: string;
  rest: string;
  notes: string;
  source: string;
};
export type MeatGuide = { safety: string; thermometer: string; rows: MeatRow[] };

export type RecipeBook = {
  recipes: Recipe[];
  meatGuide: MeatGuide | null;
  /** Plain English notes about anything in the sheet that could not be read. */
  problems: string[];
};

/** Whose a recipe is when the sheet does not say. */
export const USUAL_OWNER = "Ollie";

const LIST_TAB = "Recipe List";
const MEAT_TAB = "Meat Guide";

const cell = (row: string[] | undefined, index: number): string =>
  index < 0 ? "" : String(row?.[index] ?? "").trim();

/** "Not recorded" and similar are notes to the sheet's owner, so never show them. */
const known = (value: string): string => (/^not recorded$/i.test(value) ? "" : value);

/** Reads the "Whose dish" column. " monique" and "Monique" are the same person. */
function parseWhose(value: string): string {
  const name = value.replace(/\s+/g, " ").toLowerCase();
  return name ? name.replace(/(^|[\s-])\S/g, (letter) => letter.toUpperCase()) : USUAL_OWNER;
}

/** Reads the "Cooked before" column: "Yes" or "Not yet". */
function parseCookedBefore(value: string): CookedBefore {
  if (/^yes$/i.test(value)) return "yes";
  if (/^(no|not yet)$/i.test(value)) return "no";
  return "";
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** "40 g: butter; oil" becomes [{ amount: "40 g", name: "butter" }, { amount: "", name: "oil" }] */
export function parseUses(value: string): StepIngredient[] {
  return value
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const colon = part.indexOf(":");
      return colon < 0
        ? { amount: "", name: part }
        : { amount: part.slice(0, colon).trim(), name: part.slice(colon + 1).trim() };
    });
}

/** Where the site serves a photo that is kept in Google Drive. */
export const photoAddress = (driveId: string): string => `/photos/${driveId}`;

/** Only https links are used as photos, so a stray note in that column can never break a page. */
function safePhoto(value: string): string {
  if (!/^https:\/\/\S+$/i.test(value)) return "";
  // A photo in Google Drive is private, so the site fetches it through the script.
  const drive = /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*\bid=)([\w-]+)/i.exec(
    value,
  );
  return drive ? photoAddress(drive[1] ?? "") : value;
}

function parseTab(rows: Rows): Pick<Recipe, "ingredients" | "steps" | "info"> & {
  title: string;
  serves: string;
  makes: Makes | null;
  time: string;
  cookedOn: string;
} {
  const ingredients: IngredientGroup[] = [];
  const steps: Step[] = [];
  const info: InfoSection[] = [];
  const meta: Record<string, string> = {};
  let heading = "";
  let seenSteps = false;

  rows.slice(1).forEach((row) => {
    const [a, b, c, d] = [cell(row, 0), cell(row, 1), cell(row, 2), cell(row, 3)];
    if (!a && !b && !c) return;

    // A section heading is a row with something in column A and nothing in B or C.
    if (a && !b && !c) {
      heading = a;
      if (/^(prep|method)$/i.test(a)) seenSteps = true;
      else if (!seenSteps) ingredients.push({ heading: a, items: [] });
      else info.push({ heading: a, rows: [] });
      return;
    }
    if (!heading) {
      meta[a.toLowerCase()] = b;
      return;
    }
    if (/^(prep|method)$/i.test(heading)) {
      steps.push({
        group: /^prep$/i.test(heading) ? "Prep" : "Method",
        name: /^\d+$/.test(a) ? "" : a,
        text: b,
        time: c,
        uses: parseUses(d),
      });
    } else if (!seenSteps) {
      ingredients.at(-1)?.items.push({ amount: a, name: b });
    } else {
      info.at(-1)?.rows.push({ label: a, text: b, value: c });
    }
  });

  return {
    title: cell(rows[0], 0),
    serves: known(meta["serves"] ?? ""),
    makes: parseMakes(meta["makes"] ?? ""),
    time: known(meta["time"] ?? ""),
    cookedOn: known(meta["cooked on"] ?? ""),
    ingredients,
    steps,
    info,
  };
}

function headerIndex(rows: Rows, firstColumn: string) {
  const at = rows.findIndex((row) => cell(row, 0).toLowerCase() === firstColumn);
  const names = (rows[at] ?? []).map((name) => name.trim().toLowerCase());
  return { at, col: (name: string) => names.indexOf(name) };
}

function parseMeatGuide(rows: Rows): MeatGuide | null {
  const { at, col } = headerIndex(rows, "meat");
  if (at < 0) return null;
  const note = (label: string) =>
    cell(
      rows.slice(0, at).find((row) => cell(row, 0).toLowerCase() === label),
      1,
    );
  return {
    safety: note("safety"),
    thermometer: note("thermometer"),
    rows: rows
      .slice(at + 1)
      .filter((row) => cell(row, 0) && cell(row, 1))
      .map((row) => ({
        meat: cell(row, 0),
        cut: cell(row, col("cut")),
        size: cell(row, col("size")),
        how: cell(row, col("how")),
        heat: cell(row, col("heat")),
        doneness: cell(row, col("doneness")),
        time: cell(row, col("time")),
        takeOffAt: cell(row, col("take off at")),
        afterResting: cell(row, col("after resting")),
        rest: cell(row, col("rest")),
        notes: cell(row, col("notes")),
        source: cell(row, col("source")),
      })),
  };
}

/** "Roast Carrots; Lamb Cutlets" becomes ["Roast Carrots", "Lamb Cutlets"] */
const namesIn = (value: string): string[] =>
  value
    .split(";")
    .map((name) => name.trim())
    .filter(Boolean);

/** Links each recipe to the ones named in its "Goes with" column, and links those back to it. */
function linkPartners(recipes: Recipe[], partners: Map<string, string[]>, problems: string[]) {
  const bySlug = new Map(recipes.map((recipe) => [recipe.slug, recipe]));
  const link = (from: Recipe, to: Recipe) => {
    if (from !== to && !from.goesWith.includes(to.slug)) from.goesWith.push(to.slug);
  };
  const pairs = recipes.flatMap((recipe) =>
    (partners.get(recipe.slug) ?? []).flatMap((name) => {
      const partner = bySlug.get(slugify(name));
      if (partner) return [{ recipe, partner }];
      problems.push(`"${recipe.title}" goes with "${name}", but no recipe has that tab name.`);
      return [];
    }),
  );
  // A recipe's own choices come first, then the recipes that chose it.
  for (const { recipe, partner } of pairs) link(recipe, partner);
  for (const { recipe, partner } of pairs) link(partner, recipe);
}

export function parseWorkbook(tabs: Workbook): RecipeBook {
  const problems: string[] = [];
  const recipes: Recipe[] = [];
  const list = tabs[LIST_TAB] ?? [];
  const { at, col } = headerIndex(list, "recipe");
  if (at < 0) problems.push(`The "${LIST_TAB}" tab has no "Recipe" heading row.`);

  const seen = new Set<string>();
  const partners = new Map<string, string[]>();
  (at < 0 ? [] : list.slice(at + 1)).forEach((row) => {
    const name = cell(row, 0);
    if (!name) return;
    const tabName = cell(row, col("tab name")) || name;
    const tab = tabs[tabName];
    if (!tab) {
      problems.push(`"${name}" is listed, but there is no tab called "${tabName}".`);
      return;
    }
    const parsed = parseTab(tab);
    if (!parsed.steps.length || !parsed.ingredients.some((group) => group.items.length)) {
      problems.push(`The "${tabName}" tab is missing its ingredients or method.`);
      return;
    }
    const slug = slugify(tabName);
    if (seen.has(slug)) {
      problems.push(`"${tabName}" is listed more than once.`);
      return;
    }
    seen.add(slug);
    partners.set(slug, namesIn(cell(row, col("goes with"))));
    const time = parsed.time || cell(row, col("time"));
    recipes.push({
      ...parsed,
      slug,
      title: parsed.title || name,
      type: cell(row, col("type")) || "Other",
      cookedBefore: parseCookedBefore(cell(row, col("cooked before"))),
      whose: parseWhose(cell(row, col("whose dish"))),
      time,
      shortTime: cell(row, col("short time")) || time,
      minutes: Number.parseFloat(cell(row, col("minutes"))) || 0,
      mainIngredients: cell(row, col("main ingredients")),
      photoUrl: safePhoto(cell(row, col("photo link"))),
      drawingUrl: safePhoto(cell(row, col("drawing"))),
      goesWith: [],
    });
  });

  linkPartners(recipes, partners, problems);
  return { recipes, meatGuide: parseMeatGuide(tabs[MEAT_TAB] ?? []), problems };
}

export type TimeFilter = "any" | "under-30" | "30-to-60" | "slow";

/** A recipe with no minutes in the sheet only shows under "any". */
export function matchesTime(recipe: Recipe, filter: TimeFilter): boolean {
  const { minutes } = recipe;
  if (filter === "any") return true;
  if (!minutes) return false;
  if (filter === "under-30") return minutes < 30;
  if (filter === "30-to-60") return minutes >= 30 && minutes <= 60;
  return minutes > 60;
}

export function matchesSearch(recipe: Recipe, search: string): boolean {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const text = [
    recipe.title,
    recipe.type,
    recipe.mainIngredients,
    ...recipe.ingredients.flatMap((group) => group.items.map((item) => item.name)),
  ]
    .join(" ")
    .toLowerCase();
  return words.every((word) => text.includes(word));
}

/**
 * Seconds for a countdown, or 0 when the time is not something to count down.
 * A range starts at its lower number, because that is when to check the food.
 */
export function timerSeconds(time: string): number {
  if (/^(last|flip|at|to)\b/i.test(time.trim())) return 0;
  const match = /([\d.]+)(?: to [\d.]+)?\s*(sec|min|hour)/i.exec(time);
  if (!match) return 0;
  const unit = { sec: 1, min: 60, hour: 3600 }[(match[2] ?? "").toLowerCase()] ?? 0;
  return Math.round(Number.parseFloat(match[1] ?? "0") * unit);
}
