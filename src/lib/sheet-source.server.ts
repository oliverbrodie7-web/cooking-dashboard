import snapshot from "@/data/sheet-snapshot.json";
import { parseWorkbook, type Workbook } from "@/lib/recipe-sheet";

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
      // The reason only. Never log the address or the key.
      const reason = error instanceof SheetProblem ? error.message : "no answer from the script";
      console.error(`Live recipe sheet: ${reason}. Showing the last good copy instead.`);
    }
  }
  return lastGood?.source ?? savedCopy();
}

export function savedCopy(): SheetSource {
  return { tabs: snapshot.tabs as Workbook, from: "saved", savedOn: snapshot.savedOn };
}

class SheetProblem extends Error {}

async function askScript(url: string, key: string): Promise<Workbook> {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) {
    throw new SheetProblem("RECIPE_SHEET_URL is not a script address ending in /exec");
  }
  // The key goes in the body, not the address, so it stays out of logs.
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key }),
    signal: AbortSignal.timeout(GIVE_UP_AFTER),
  });
  if (!response.ok) throw new SheetProblem(`the script answered with error ${response.status}`);

  const text = await response.text();
  let answer: { ok?: unknown; error?: unknown; tabs?: unknown };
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
  if (!isWorkbook(answer.tabs) || parseWorkbook(answer.tabs).recipes.length === 0) {
    throw new SheetProblem("no recipes were found in the answer");
  }
  return answer.tabs;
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
