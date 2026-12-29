import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { parseWorkbook } from "@/lib/recipe-sheet";
import { readSheet, writeCookedBefore, writePhoto } from "@/lib/sheet-source.server";

/** Runs on the server only, so the sheet's address and any keys never reach the browser. */
export const getRecipeBook = createServerFn({ method: "GET" }).handler(async () => {
  const { tabs, from, savedOn } = await readSheet();
  const book = parseWorkbook(tabs);
  for (const problem of book.problems) console.warn(`Recipe sheet: ${problem}`);
  return { ...book, from, savedOn };
});

/** Saves the "Not cooked before" switch. Says whether it was saved. */
export const saveCookedBefore = createServerFn({ method: "POST" })
  .validator(z.object({ slug: z.string().min(1).max(200), cooked: z.boolean() }))
  .handler(({ data }) => writeCookedBefore(data.slug, data.cooked));

/** Saves a recipe's photo, already shrunk to a JPEG by the browser. Returns its ID, or "". */
export const savePhoto = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string().min(1).max(200),
      // Every JPEG starts with these letters. The limit is about 3 MB.
      jpeg: z
        .string()
        .max(4_000_000)
        .regex(/^\/9j\/[A-Za-z0-9+/]+={0,2}$/),
    }),
  )
  .handler(({ data }) => writePhoto(data.slug, data.jpeg));
