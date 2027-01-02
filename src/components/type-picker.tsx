import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown } from "lucide-react";

import { RecipePicture } from "@/components/pictures";
import { ALL_TYPES, groupRecipes } from "@/lib/recipe-list";
import { showpiece } from "@/lib/pictures";
import type { Recipe } from "@/lib/recipe-sheet";

type TypePickerProps = { recipes: Recipe[]; chosen: string; onChoose: (type: string) => void };

/** The title in the Night look. Tapping it opens a full screen of every type of recipe. */
export function TypePicker({ recipes, chosen, onChoose }: TypePickerProps) {
  const groups = groupRecipes(recipes);
  // Backwards, so the picture for everything is not the first type's again
  const options = [{ type: ALL_TYPES, recipes: [...recipes].reverse() }, ...groups];

  return (
    <Dialog.Root>
      <Dialog.Trigger className="type-title night-only">
        {chosen === ALL_TYPES ? "All recipes" : chosen}
        <ChevronDown aria-hidden="true" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content className="type-picker" aria-describedby={undefined}>
          <div className="page">
            <div className="panel-head">
              <Dialog.Title>What are you after?</Dialog.Title>
              <Dialog.Close className="panel-close">Close</Dialog.Close>
            </div>
            <div className="type-options">
              {options.map(({ type, recipes }) => (
                <Dialog.Close
                  key={type}
                  className="type-option"
                  aria-current={type === chosen || undefined}
                  onClick={() => onChoose(type)}
                >
                  <span className="type-picture">
                    <TypePicture recipes={recipes} />
                  </span>
                  <span>
                    {type}{" "}
                    <small>{recipes.length === 1 ? "1 recipe" : `${recipes.length} recipes`}</small>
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

function TypePicture({ recipes }: { recipes: Recipe[] }) {
  const recipe = showpiece(recipes);
  return recipe && <RecipePicture recipe={{ ...recipe, photoUrl: "" }} />;
}
