import { useMemo } from "react";

import { parseList, readNote, useNote, writeNote } from "@/lib/device-storage";
import { rowKeys } from "@/lib/recipe-rows";
import type { Recipe } from "@/lib/recipe-sheet";

export type Ticks = ReturnType<typeof useTicks>;

/** What has been ticked off in one recipe, remembered on this device. */
export function useTicks(recipe: Recipe) {
  const noteKey = `recipe-ticks:${recipe.slug}`;
  const note = useNote(noteKey);

  return useMemo(() => {
    const keys = rowKeys(recipe);
    const known = new Set([...keys.ingredients, ...keys.steps]);
    const read = (text: string) =>
      new Set(parseList(text).filter((key) => typeof key === "string" && known.has(key)));
    const ticked = read(note);

    return {
      keys,
      count: ticked.size,
      has: (key: string | undefined) => ticked.has(key),
      set: (key: string | undefined, on: boolean) => {
        if (!key) return;
        const next = read(readNote(noteKey));
        if (on) next.add(key);
        else next.delete(key);
        writeNote(noteKey, next.size ? JSON.stringify([...next]) : "");
      },
      clear: () => writeNote(noteKey, ""),
    };
  }, [recipe, noteKey, note]);
}
