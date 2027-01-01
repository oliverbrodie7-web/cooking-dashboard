import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown } from "lucide-react";

import { RecipeArt } from "@/components/recipe-art";
import { ALL_TYPES, groupRecipes } from "@/lib/recipe-list";
import type { Recipe } from "@/lib/recipe-sheet";

type TypePickerProps = { recipes: Recipe[]; chosen: string; onChoose: (type: string) => void };

/** The page's title. Tapping it opens a full screen of every type of recipe. */
export function TypePicker({ recipes, chosen, onChoose }: TypePickerProps) {
  const groups = groupRecipes(recipes);
  const options = [
    { type: ALL_TYPES, count: recipes.length, pictures: groups.slice(0, 4) },
    ...groups.map((group) => ({
      type: group.type,
      count: group.recipes.length,
      pictures: [group],
    })),
  ];

  return (
    <Dialog.Root>
      <h1>
        <Dialog.Trigger className="home-title">
          {chosen === ALL_TYPES ? "All recipes" : chosen}
          <ChevronDown aria-hidden="true" />
        </Dialog.Trigger>
      </h1>
      <Dialog.Portal>
        <Dialog.Content className="type-picker" aria-describedby={undefined}>
          <div className="page">
            <div className="panel-head">
              <Dialog.Title>What are you after?</Dialog.Title>
              <Dialog.Close className="panel-close">Close</Dialog.Close>
            </div>
            <div className="type-options">
              {options.map(({ type, count, pictures }) => (
                <Dialog.Close
                  key={type}
                  className="type-option"
                  aria-current={type === chosen || undefined}
                  onClick={() => onChoose(type)}
                >
                  <span className="type-pictures">
                    {pictures.map(
                      ({ recipes: [first], ...group }) =>
                        first && (
                          <span key={group.type}>
                            <RecipeArt recipe={{ ...first, photoUrl: "" }} />
                          </span>
                        ),
                    )}
                  </span>
                  <span>
                    {type} <small>{count === 1 ? "1 recipe" : `${count} recipes`}</small>
                  </span>
                </Dialog.Close>
              ))}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
