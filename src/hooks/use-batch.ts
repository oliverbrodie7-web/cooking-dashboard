import { useMemo } from "react";

import { LARGEST_BATCH, resize, SMALLEST_BATCH } from "@/lib/batch-size";
import { useNote, writeNote } from "@/lib/device-storage";
import type { Recipe } from "@/lib/recipe-sheet";

/** The recipe at the batch size chosen on this device, or at the sheet's own size. */
export function useBatch(recipe: Recipe) {
  const noteKey = `recipe-batch:${recipe.slug}`;
  const note = useNote(noteKey);

  return useMemo(() => {
    const usual = recipe.makes?.count ?? 0;
    const saved = /^\d+$/.test(note) ? Number(note) : usual;
    const count = saved >= SMALLEST_BATCH && saved <= LARGEST_BATCH ? saved : usual;
    return {
      sized: resize(recipe, count),
      usual,
      set: (next: number) => writeNote(noteKey, next === usual ? "" : String(next)),
    };
  }, [recipe, noteKey, note]);
}
