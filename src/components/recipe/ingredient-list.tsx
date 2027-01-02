import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { IngredientPicture } from "@/components/pictures";
import type { Ticks } from "@/hooks/use-ticks";
import type { IngredientGroup } from "@/lib/recipe-sheet";

type IngredientListProps = {
  groups: IngredientGroup[];
  ticks: Ticks;
  /** Sits under the first heading. */
  children?: ReactNode;
};

/** A whole list in one row, such as the gear, needs the full width. */
const LIST = 90;
/** Short enough to read in one go. */
const SHORT = 24;
/** Such as "flaky salt, olive oil or butter", where every part matters as much. */
const EQUALS = /^[^,(.]+, [^,(.]+ (?:and|or) [^,(.]+$/;
/** "butter, in lumps" is butter, with a detail under it. "salt (optional)" works the same way. */
const DETAIL = /^([^,(.:]+)(, | \((?=.*\)$))(.+)$/;

function splitName(name: string) {
  const whole = name.length > LIST || name.length <= SHORT || EQUALS.test(name);
  const [, main = name, join = "", detail = ""] = (!whole && DETAIL.exec(name)) || [];
  return [main, join, detail] as const;
}

export function IngredientList({ groups, ticks, children }: IngredientListProps) {
  return groups.map((group, groupIndex) => {
    const before = groups.slice(0, groupIndex).reduce((sum, item) => sum + item.items.length, 0);
    return (
      <section key={group.heading} className="recipe-section">
        <h2>{group.heading}</h2>
        {groupIndex === 0 && children}
        <ul className="ingredients">
          {group.items.map((item, index) => {
            const key = ticks.keys.ingredients[before + index];
            const [main, join, detail] = splitName(item.name);
            return (
              <li key={key} className={item.name.length > LIST ? "ingredient-wide" : undefined}>
                <label className="ingredient">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={ticks.has(key)}
                    onChange={(event) => ticks.set(key, event.target.checked)}
                  />
                  <span className="tick" aria-hidden="true">
                    {ticks.has(key) && <Check />}
                  </span>
                  <span className="ingredient-side day-only">
                    <IngredientPicture name={item.name} />
                  </span>
                  <span className="ingredient-words">
                    <b>{item.amount}</b> <span>{main}</span>
                    {detail && (
                      <>
                        <span className="sr-only">{join}</span>
                        <small>{join === " (" ? detail.replace(/\)$/, "") : detail}</small>
                        {join === " (" && detail.endsWith(")") && (
                          <span className="sr-only">)</span>
                        )}
                      </>
                    )}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    );
  });
}
