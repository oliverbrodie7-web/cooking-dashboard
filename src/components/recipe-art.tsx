import { useState } from "react";

import { artColours, artLayers } from "@/lib/ingredient-colours";
import type { Recipe } from "@/lib/recipe-sheet";

type RecipeArtProps = { recipe: Pick<Recipe, "title" | "photoUrl" | "ingredients"> };

/** The recipe's photo, or soft layers in the colours of its ingredients. Fills its parent. */
export function RecipeArt({ recipe }: RecipeArtProps) {
  const [failedUrl, setFailedUrl] = useState("");
  const { title, photoUrl } = recipe;

  if (photoUrl && photoUrl !== failedUrl) {
    return (
      <img
        // A photo can fail before the page is ready to hear about it, so check on arrival too.
        ref={(image) => {
          if (image?.complete && !image.naturalWidth) setFailedUrl(photoUrl);
        }}
        src={photoUrl}
        alt={title}
        // Google can refuse a picture when it is told which site is asking.
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(photoUrl)}
        className="block size-full object-cover"
      />
    );
  }

  const colours = artColours(
    recipe.ingredients.flatMap((group) => group.items.map((item) => item.name)),
  );
  return (
    <svg
      viewBox="0 0 600 300"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block size-full"
    >
      <rect width="600" height="300" fill={colours[0]} />
      {artLayers(title, colours).map((layer) => (
        <path key={layer.colour} d={layer.path} fill={layer.colour} />
      ))}
    </svg>
  );
}
