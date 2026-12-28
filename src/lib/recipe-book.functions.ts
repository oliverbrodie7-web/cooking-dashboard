import { createServerFn } from "@tanstack/react-start";

import { parseWorkbook } from "@/lib/recipe-sheet";
import { readSheet } from "@/lib/sheet-source.server";

/** Runs on the server only, so the sheet's address and any keys never reach the browser. */
export const getRecipeBook = createServerFn({ method: "GET" }).handler(async () => {
  const { tabs, from, savedOn } = await readSheet();
  const book = parseWorkbook(tabs);
  for (const problem of book.problems) console.warn(`Recipe sheet: ${problem}`);
  return { ...book, from, savedOn };
});
