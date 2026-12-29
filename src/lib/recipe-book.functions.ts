import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { parseWorkbook } from "@/lib/recipe-sheet";
import { readSheet, writeCookedBefore } from "@/lib/sheet-source.server";

/** Runs on the server only, so the sheet's address and any keys never reach the browser. */
export const getRecipeBook = createServerFn({ method: "GET" }).handler(async () => {
  const { tabs, from, savedOn } = await readSheet();
  const book = parseWorkbook(tabs);
  for (const problem of book.problems) console.warn(`Recipe sheet: ${problem}`);
  return { ...book, from, savedOn };
});

/** The only thing the site can change in the sheet. Says whether it was saved. */
export const saveCookedBefore = createServerFn({ method: "POST" })
  .validator(z.object({ slug: z.string().min(1).max(200), cooked: z.boolean() }))
  .handler(({ data }) => writeCookedBefore(data.slug, data.cooked));
