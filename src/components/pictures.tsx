import { useState } from "react";

import { ingredientColour } from "@/lib/ingredient-colours";
import {
  dishKind,
  EMPTY_BOWL,
  ingredientKind,
  mainKinds,
  pictureAddress,
  sideKinds,
} from "@/lib/pictures";
import type { Recipe } from "@/lib/recipe-sheet";

/**
 * A drawing in dark stoneware for Day and pale stoneware for Night. The one that is not showing
 * never downloads, because it is hidden and lazy.
 */
function Drawing({ set, kind }: { set: "dish" | "ingredient"; kind: string }) {
  return (["day", "night"] as const).map((look) => (
    <img
      key={look}
      // Safari only waits if it reads this before the address
      loading="lazy"
      decoding="async"
      className={`drawing ${look}-only`}
      src={pictureAddress(set, kind, look)}
      alt=""
    />
  ));
}

/** One ingredient, going by its name. One with no drawing is a bowl of its own colour. */
export function IngredientPicture({ name }: { name: string }) {
  const kind = ingredientKind(name);
  return (
    <span className="ingredient-picture">
      <Drawing set="ingredient" kind={kind} />
      {kind === EMPTY_BOWL && <i style={{ backgroundColor: ingredientColour(name) }} />}
    </span>
  );
}

/** Small ingredients lying around a dish. Only the Day look has the room. */
export function SidePictures({ recipe }: { recipe: Recipe }) {
  return sideKinds(recipe).map((kind) => (
    <span key={kind} className="side-picture day-only">
      <Drawing set="ingredient" kind={kind} />
    </span>
  ));
}

type RecipePictureProps = {
  recipe: Pick<Recipe, "title" | "photoUrl" | "drawingUrl" | "ingredients">;
  /** The small drawing suits anything up to about 280 pixels wide. */
  large?: boolean;
};

/** The recipe's photo, or its drawing from the sheet, or the drawing that suits its name. */
export function RecipePicture({ recipe, large = false }: RecipePictureProps) {
  const [failed, setFailed] = useState<string[]>([]);
  const { title, photoUrl, drawingUrl } = recipe;
  const own = [photoUrl, drawingUrl].find((url) => url && !failed.includes(url));

  if (own) {
    const fail = () => setFailed([...failed, own]);
    return (
      <img
        key={own}
        // It can fail before the page is ready to hear about it, so check on arrival too.
        ref={(image) => {
          if (image?.complete && !image.naturalWidth) fail();
        }}
        src={own}
        alt={own === photoUrl ? title : ""}
        onError={fail}
        className={own === photoUrl ? "photo" : "drawing"}
      />
    );
  }

  const dish = dishKind(title);
  if (dish) return <Drawing set="dish" kind={large ? dish : `${dish}-small`} />;
  return (
    <span className="picture-mix">
      {mainKinds(recipe).map((kind) => (
        <span key={kind}>
          <Drawing set="ingredient" kind={kind} />
        </span>
      ))}
    </span>
  );
}
