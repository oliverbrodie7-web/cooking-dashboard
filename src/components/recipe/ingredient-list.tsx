import { ingredientColour } from "@/lib/ingredient-colours";
import type { IngredientGroup } from "@/lib/recipe-sheet";

export function IngredientList({ groups }: { groups: IngredientGroup[] }) {
  return groups.map((group) => (
    <section key={group.heading} className="recipe-section">
      <h2>{group.heading}</h2>
      <ul>
        {group.items.map((item, index) => (
          <li key={index} className="ingredient">
            <span
              aria-hidden="true"
              className="ingredient-dot"
              style={{ backgroundColor: ingredientColour(item.name) }}
            />
            <b>{item.amount}</b>
            <span>{item.name}</span>
          </li>
        ))}
      </ul>
    </section>
  ));
}
