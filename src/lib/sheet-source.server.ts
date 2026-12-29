import snapshot from "@/data/sheet-snapshot.json";
import { parseWorkbook, slugify, type Workbook } from "@/lib/recipe-sheet";

export type SheetSource = {
  tabs: Workbook;
  /** "live" is the real Google Sheet. "saved" is the copy kept in this repo. */
  from: "live" | "saved";
  /** The date of the saved copy as YYYY-MM-DD, or "" when live. */
  savedOn: string;
};

/** How long one reading of the sheet is reused before asking again. */
const FRESH_FOR = 60_000;
/** After a failure, wait this long before trying again, so pages stay quick. */
const RETRY_AFTER = 30_000;
const GIVE_UP_AFTER = 10_000;

// Finished results only. A shared promise can hang on Workers if its first request is cancelled.
let lastGood: { source: SheetSource; at: number } | null = null;
let lastFailure: number | null = null;

/**
 * The ONLY place that knows where recipes come from.
 *
 * Asks the Google Apps Script inside Ollie's recipe sheet, using two private settings:
 * RECIPE_SHEET_URL and RECIPE_SHEET_KEY. Without them, or if the live read fails, the site
 * shows the last good reading, or the saved copy. It never throws.
 */
export async function readSheet(): Promise<SheetSource> {
  const url = process.env["RECIPE_SHEET_URL"]?.trim();
  const key = process.env["RECIPE_SHEET_KEY"]?.trim();
  if (!url || !key) return savedCopy();

  const now = Date.now();
  if (lastGood && now - lastGood.at < FRESH_FOR) return lastGood.source;
  if (lastFailure === null || now - lastFailure >= RETRY_AFTER) {
    try {
      const source: SheetSource = { tabs: await askScript(url, key), from: "live", savedOn: "" };
      lastGood = { source, at: Date.now() };
      lastFailure = null;
      return source;
    } catch (error) {
      lastFailure = Date.now();
      console.error(`Live recipe sheet: ${reasonFor(error)}. Showing the last good copy instead.`);
    }
  }
  return lastGood?.source ?? savedCopy();
}

/**
 * Saves "Yes" or "Not yet" in the Cooked before column for one recipe. Returns false if it could
 * not. The script finds the recipe by its tab name and can change nothing else.
 */
export async function writeCookedBefore(slug: string, cooked: boolean): Promise<boolean> {
  const url = process.env["RECIPE_SHEET_URL"]?.trim();
  const key = process.env["RECIPE_SHEET_KEY"]?.trim();
  if (!url || !key) return false;
  const { tabs, from } = await readSheet();
  const tab = Object.keys(tabs).find((name) => slugify(name) === slug);
  if (from !== "live" || !tab) return false;
  try {
    const answer = await callScript(url, { key, cookedBefore: { tab, cooked } });
    // An older copy of the script ignores the request and sends the recipes back instead.
    if (answer.saved !== true) throw new SheetProblem("the script is an older version");
    // Read the sheet again next time, so the change is included.
    if (lastGood) lastGood = { ...lastGood, at: 0 };
    return true;
  } catch (error) {
    console.error(`Live recipe sheet: ${reasonFor(error)}. The change was not saved.`);
    return false;
  }
}

export function savedCopy(): SheetSource {
  return { tabs: snapshot.tabs as Workbook, from: "saved", savedOn: snapshot.savedOn };
}

class SheetProblem extends Error {}

/** The reason only. Never log the address or the key. */
const reasonFor = (error: unknown) =>
  error instanceof SheetProblem ? error.message : "no answer from the script";

type ScriptMessage = { key: string; cookedBefore?: { tab: string; cooked: boolean } };
type ScriptAnswer = { ok?: unknown; error?: unknown; tabs?: unknown; saved?: unknown };

async function askScript(url: string, key: string): Promise<Workbook> {
  const { tabs } = await callScript(url, { key });
  if (!isWorkbook(tabs) || parseWorkbook(tabs).recipes.length === 0) {
    throw new SheetProblem("no recipes were found in the answer");
  }
  return tabs;
}

async function callScript(url: string, message: ScriptMessage): Promise<ScriptAnswer> {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) {
    throw new SheetProblem("RECIPE_SHEET_URL is not a script address ending in /exec");
  }
  // The key goes in the body, not the address, so it stays out of logs.
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(GIVE_UP_AFTER),
  });
  if (!response.ok) throw new SheetProblem(`the script answered with error ${response.status}`);

  const text = await response.text();
  let answer: ScriptAnswer;
  try {
    answer = JSON.parse(text);
  } catch {
    // Google sends a sign in page when the script is not open to "Anyone".
    throw new SheetProblem('the script sent a web page. Check "Who has access" is set to Anyone');
  }
  if (answer?.ok !== true) {
    throw new SheetProblem(
      answer?.error === "wrong key" ? "the key does not match" : "the script could not read it",
    );
  }
  return answer;
}

function isWorkbook(value: unknown): value is Workbook {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every(
      (rows) =>
        Array.isArray(rows) &&
        rows.every((row) => Array.isArray(row) && row.every((cell) => typeof cell === "string")),
    )
  );
}
