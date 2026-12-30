import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { LARGEST_BATCH, resize, SMALLEST_BATCH } from "@/lib/batch-size";
import { parseWorkbook } from "@/lib/recipe-sheet";
import { readSheet, sendEmail, writeCookedBefore, writePhoto } from "@/lib/sheet-source.server";
import { listAsEmail } from "@/lib/shopping-list";

/** Runs on the server only, so the sheet's address and any keys never reach the browser. */
export const getRecipeBook = createServerFn({ method: "GET" })
  .validator(z.object({ patient: z.boolean() }))
  .handler(async ({ data }) => {
    const { tabs, from, savedOn, upToDate } = await readSheet(data);
    const book = parseWorkbook(tabs);
    for (const problem of book.problems) console.warn(`Recipe sheet: ${problem}`);
    return { ...book, from, savedOn, upToDate };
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

/**
 * Emails Ollie the chosen ingredients of one recipe. The words come from the sheet and not from
 * the browser, so nobody can use this to send him anything else. Says whether it was sent.
 */
export const emailShoppingList = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string().min(1).max(200),
      chosen: z.array(z.string().max(500)).max(200),
      makes: z.number().int().min(SMALLEST_BATCH).max(LARGEST_BATCH).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { tabs } = await readSheet();
    const recipe = parseWorkbook(tabs).recipes.find((item) => item.slug === data.slug);
    const sized = recipe && data.makes ? resize(recipe, data.makes) : recipe;
    const email = sized && listAsEmail(sized, new Set(data.chosen));
    return email ? sendEmail(email) : false;
  });
