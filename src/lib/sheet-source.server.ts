import snapshot from "@/data/sheet-snapshot.json";
import type { Workbook } from "@/lib/recipe-sheet";

export type SheetSource = {
  tabs: Workbook;
  /** "live" is the real Google Sheet. "saved" is the copy kept in this repo. */
  from: "live" | "saved";
  /** The date of the saved copy as YYYY-MM-DD, or "" when live. */
  savedOn: string;
};

/**
 * The ONLY place that knows where recipes come from.
 *
 * Lovable replaces the body of this function with a call to its Google Sheets connector.
 * Until then it returns the saved copy, so everything else can be built and tested.
 * If a live read ever fails, log the error and return savedCopy().
 */
export async function readSheet(): Promise<SheetSource> {
  return savedCopy();
}

export function savedCopy(): SheetSource {
  return { tabs: snapshot.tabs as Workbook, from: "saved", savedOn: snapshot.savedOn };
}
