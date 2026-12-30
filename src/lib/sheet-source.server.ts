import snapshot from "@/data/sheet-snapshot.json";
import { parseWorkbook, slugify, type Workbook } from "@/lib/recipe-sheet";

export type SheetSource = {
  tabs: Workbook;
  /** "live" is the real Google Sheet. "saved" is the copy kept in this repo. */
  from: "live" | "saved";
  /** The date of the saved copy as YYYY-MM-DD, or "" when live. */
  savedOn: string;
  /** False when a newer reading may be ready soon, so the browser should ask again. */
  upToDate: boolean;
};

/** How long one reading of the sheet is reused before asking again. */
const FRESH_FOR = 60_000;
/** After a failure, wait this long before trying again, so pages stay quick. */
const RETRY_AFTER = 30_000;
/** A page never waits longer than this. The browser then asks again in the background. */
const PAGE_WAITS = 4_000;
/** The script can be slow when the sheet has just changed, or has not been read for a while. */
const GIVE_UP_AFTER = 28_000;
/** A photo takes longer to send and to file away. */
const GIVE_UP_ON_PHOTO_AFTER = 25_000;
const GIVE_UP_ON_EMAIL_AFTER = 20_000;

// Finished results only. A shared promise can hang on Workers if its first request is cancelled.
let lastGood: { source: SheetSource; at: number } | null = null;
let lastFailure: number | null = null;

/**
 * The ONLY place that knows where recipes come from.
 *
 * Asks the Google Apps Script inside Ollie's recipe sheet, using two private settings:
 * RECIPE_SHEET_URL and RECIPE_SHEET_KEY. Without them, or if the live read fails, the site
 * shows the last good reading, or the saved copy. It never throws.
 *
 * A page is not patient: it takes what is ready, even if it is a little old. The browser then
 * asks again patiently, while the person is already reading.
 */
export async function readSheet({ patient = true } = {}): Promise<SheetSource> {
  const { url, key } = settings();
  // With no settings there is no live sheet to wait for.
  if (!url || !key) return { ...savedCopy(), upToDate: true };

  const now = Date.now();
  if (lastGood && now - lastGood.at < FRESH_FOR) return lastGood.source;
  if (lastGood && !patient) return { ...lastGood.source, upToDate: false };
  if (patient || lastFailure === null || now - lastFailure >= RETRY_AFTER) {
    try {
      const tabs = await askScript(patient ? GIVE_UP_AFTER : PAGE_WAITS);
      const source: SheetSource = { tabs, from: "live", savedOn: "", upToDate: true };
      lastGood = { source, at: Date.now() };
      lastFailure = null;
      return source;
    } catch (error) {
      lastFailure = Date.now();
      console.error(`Live recipe sheet: ${reasonFor(error)}. Showing the last good copy instead.`);
    }
  }
  return lastGood ? { ...lastGood.source, upToDate: false } : savedCopy();
}

/**
 * Saves "Yes" or "Not yet" in the Cooked before column for one recipe. Returns false if it could
 * not. The script finds the recipe by its tab name and can change nothing else.
 */
export async function writeCookedBefore(slug: string, cooked: boolean): Promise<boolean> {
  const tab = await liveTab(slug);
  if (!tab) return false;
  try {
    const answer = await callScript({ cookedBefore: { tab, cooked } });
    // An older copy of the script ignores the request and sends the recipes back instead.
    if (answer.saved !== true) throw new SheetProblem("the script is an older version");
    readAgainNextTime();
    return true;
  } catch (error) {
    console.error(`Live recipe sheet: ${reasonFor(error)}. The change was not saved.`);
    return false;
  }
}

/** Keeps a photo in Google Drive and puts its link in the sheet. Returns its ID, or "". */
export async function writePhoto(slug: string, jpeg: string): Promise<string> {
  const tab = await liveTab(slug);
  if (!tab) return "";
  try {
    const { photoId } = await callScript({ newPhoto: { tab, jpeg } }, GIVE_UP_ON_PHOTO_AFTER);
    if (typeof photoId !== "string") throw new SheetProblem("the script is an older version");
    readAgainNextTime();
    return photoId;
  } catch (error) {
    console.error(`Live recipe sheet: ${reasonFor(error)}. The photo was not saved.`);
    return "";
  }
}

/** One photo from Google Drive, or null. The script only hands over photos in its own folder. */
export async function readPhoto(
  photoId: string,
): Promise<{ type: string; bytes: Uint8Array<ArrayBuffer> } | null> {
  try {
    const { photo } = await callScript({ photoId }, GIVE_UP_ON_PHOTO_AFTER);
    const { type, data } = (photo ?? {}) as { type?: unknown; data?: unknown };
    if (typeof type !== "string" || !PHOTO_TYPES.test(type) || typeof data !== "string") {
      throw new SheetProblem("no photo was found in the answer");
    }
    return { type, bytes: Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0)) };
  } catch (error) {
    console.error(`Live recipe sheet: ${reasonFor(error)}. The photo was not shown.`);
    return null;
  }
}

const PHOTO_TYPES = /^image\/(jpeg|png|webp|gif)$/;

/** The recipe's tab name, or undefined when it is not in the live sheet. */
async function liveTab(slug: string): Promise<string | undefined> {
  const { tabs, from } = await readSheet();
  return from === "live" ? Object.keys(tabs).find((name) => slugify(name) === slug) : undefined;
}

/** Emails a list to Ollie. The script decides the address, so it can go nowhere else. */
export async function sendEmail(email: Email): Promise<boolean> {
  try {
    const { sent } = await callScript({ email }, GIVE_UP_ON_EMAIL_AFTER);
    if (sent !== true) throw new SheetProblem("the script is an older version");
    return true;
  } catch (error) {
    console.error(`Live recipe sheet: ${reasonFor(error)}. The email was not sent.`);
    return false;
  }
}

/** So the next page includes the change that was just made. */
function readAgainNextTime() {
  if (lastGood) lastGood = { ...lastGood, at: 0 };
}

export function savedCopy(): SheetSource {
  return {
    tabs: snapshot.tabs as Workbook,
    from: "saved",
    savedOn: snapshot.savedOn,
    upToDate: false,
  };
}

const settings = () => ({
  url: process.env["RECIPE_SHEET_URL"]?.trim(),
  key: process.env["RECIPE_SHEET_KEY"]?.trim(),
});

class SheetProblem extends Error {}

/** The reason only. Never log the address or the key. */
const reasonFor = (error: unknown) =>
  error instanceof SheetProblem ? error.message : "no answer from the script";

type ScriptMessage = {
  cookedBefore?: { tab: string; cooked: boolean };
  newPhoto?: { tab: string; jpeg: string };
  photoId?: string;
  email?: Email;
};
type Email = { subject: string; text: string; html: string };
type ScriptAnswer = {
  ok?: unknown;
  error?: unknown;
  tabs?: unknown;
  saved?: unknown;
  photoId?: unknown;
  photo?: unknown;
  sent?: unknown;
};

async function askScript(giveUpAfter: number): Promise<Workbook> {
  const { tabs } = await callScript({}, giveUpAfter);
  if (!isWorkbook(tabs) || parseWorkbook(tabs).recipes.length === 0) {
    throw new SheetProblem("no recipes were found in the answer");
  }
  return tabs;
}

async function callScript(
  message: ScriptMessage,
  giveUpAfter = GIVE_UP_AFTER,
): Promise<ScriptAnswer> {
  const { url, key } = settings();
  if (!url || !key) throw new SheetProblem("the private settings are missing");
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) {
    throw new SheetProblem("RECIPE_SHEET_URL is not a script address ending in /exec");
  }
  // The key goes in the body, not the address, so it stays out of logs.
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key, ...message }),
    signal: AbortSignal.timeout(giveUpAfter),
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
