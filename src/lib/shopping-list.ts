import { makesText } from "@/lib/batch-size";
import { rowKeys } from "@/lib/recipe-rows";
import type { Recipe } from "@/lib/recipe-sheet";

type ListRecipe = Pick<Recipe, "title" | "ingredients" | "steps"> & Partial<Pick<Recipe, "makes">>;

/** "Pizza dough (makes 4 pizzas)", or only the title when the size is fixed. */
const heading = ({ title, makes }: ListRecipe) =>
  makes ? `${title} (makes ${makesText(makes)})` : title;

/** The chosen ingredients as lines of text, under their own headings. Empty groups are left out. */
function chosenGroups(recipe: ListRecipe, chosen: ReadonlySet<string>) {
  const keys = rowKeys(recipe).ingredients;
  let row = 0;
  return recipe.ingredients
    .map((group) => ({
      heading: group.heading,
      lines: group.items
        .filter(() => chosen.has(keys[row++] ?? ""))
        .map((item) => [item.amount, item.name].filter(Boolean).join(" ")),
    }))
    .filter((group) => group.lines.length > 0);
}

/** Plain text, ready to paste into Notes or a message. */
export function listAsText(recipe: ListRecipe, chosen: ReadonlySet<string>): string {
  const groups = chosenGroups(recipe, chosen).map((group) =>
    [group.heading, ...group.lines.map((line) => `- ${line}`)].join("\n"),
  );
  return [heading(recipe), ...groups].join("\n\n");
}

const safe = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The same list for an email, large enough to read in the shops. Null when nothing is chosen. */
export function listAsEmail(recipe: ListRecipe, chosen: ReadonlySet<string>) {
  const groups = chosenGroups(recipe, chosen);
  if (!groups.length) return null;
  const html = groups
    .map(
      ({ heading, lines }) =>
        `<h2 style="font-size:18px;margin:24px 0 4px">${safe(heading)}</h2>` +
        lines
          .map(
            (line) =>
              `<p style="margin:0;padding:10px 0;border-bottom:1px solid #ddd">&#9744;&nbsp; ${safe(line)}</p>`,
          )
          .join(""),
    )
    .join("");
  return {
    subject: `Shopping list: ${recipe.title}`,
    text: listAsText(recipe, chosen),
    html:
      `<div style="font-family:Arial,sans-serif;font-size:18px;line-height:1.4;max-width:560px;color:#1c1816">` +
      `<h1 style="font-size:26px;margin:0">${safe(heading(recipe))}</h1>${html}</div>`,
  };
}
