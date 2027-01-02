import type { ReactNode } from "react";

import { IngredientPicture } from "@/components/pictures";
import type { Ticks } from "@/hooks/use-ticks";
import type { IngredientGroup } from "@/lib/recipe-sheet";

/** Too many words to sit under a small picture, such as a list of gear. */
const LONG = 48;

type IngredientListProps = {
  groups: IngredientGroup[];
  ticks: Ticks;
  /** Sits under the first heading. */
  children?: ReactNode;
};

export function IngredientList({ groups, ticks, children }: IngredientListProps) {
  return groups.map((group, groupIndex) => {
    const before = groups.slice(0, groupIndex).reduce((sum, item) => sum + item.items.length, 0);
    return (
      <section key={group.heading} className="recipe-section">
        <h2>{group.heading}</h2>
        {groupIndex === 0 && children}
        <ul>
          {group.items.map((item, index) => {
            const key = ticks.keys.ingredients[before + index];
            return (
              <li key={key} className={item.name.length > LONG ? "ingredient-long" : undefined}>
                <label className="ingredient">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={ticks.has(key)}
                    onChange={(event) => ticks.set(key, event.target.checked)}
                  />
                  <span className="day-only">
                    <IngredientPicture name={item.name} />
                  </span>
                  <b>{item.amount}</b> <span>{item.name}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    );
  });
}
