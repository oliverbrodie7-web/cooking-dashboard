import snapshot from "@/data/sheet-snapshot.json";
import { parseWorkbook, type Workbook } from "@/lib/recipe-sheet";

/** The saved sheet, read the same way the server reads it. For tests only. */
export const book = parseWorkbook(snapshot.tabs as Workbook);

export function findRecipe(slug: string) {
  const recipe = book.recipes.find((item) => item.slug === slug);
  if (!recipe) throw new Error(`No recipe called ${slug}`);
  return recipe;
}
