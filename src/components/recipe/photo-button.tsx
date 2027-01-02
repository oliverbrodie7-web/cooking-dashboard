import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { useState } from "react";

import { savePhoto } from "@/lib/recipe-book.functions";
import { recipeBookQuery } from "@/lib/recipe-book.query";
import { photoAddress, type Recipe } from "@/lib/recipe-sheet";
import { shrinkPhoto } from "@/lib/shrink-photo";

/** Takes or chooses a photo for the recipe, and keeps it in Google Drive. */
export function PhotoButton({ recipe }: { recipe: Recipe }) {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(recipeBookQuery);
  const [state, setState] = useState<"ready" | "saving" | "failed">("ready");

  // The saved copy of the recipes cannot be changed.
  if (data.from !== "live") return null;

  async function add(file: File) {
    setState("saving");
    const photoId = await shrinkPhoto(file)
      .then((jpeg) => savePhoto({ data: { slug: recipe.slug, jpeg } }))
      .catch(() => "");
    if (photoId) {
      // A reading already on its way would bring back the old photo.
      await queryClient.cancelQueries({ queryKey: recipeBookQuery.queryKey });
      queryClient.setQueryData(recipeBookQuery.queryKey, (book) =>
        book
          ? {
              ...book,
              recipes: book.recipes.map((item) =>
                item.slug === recipe.slug ? { ...item, photoUrl: photoAddress(photoId) } : item,
              ),
            }
          : book,
      );
    }
    setState(photoId ? "ready" : "failed");
  }

  return (
    <div className="photo-button">
      <span role="status">
        {state === "saving" && "Saving photo"}
        {state === "failed" && "That photo didn't save. Try again."}
      </span>
      <label className="tool" aria-disabled={state === "saving"}>
        <Camera aria-hidden="true" />
        {recipe.photoUrl ? "Change photo" : "Add photo"}
        <input
          type="file"
          // Naming these types makes an iPad or iPhone hand over a JPEG.
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={state === "saving"}
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Cleared so the same photo can be chosen again after a failure.
            event.target.value = "";
            if (file) void add(file);
          }}
        />
      </label>
    </div>
  );
}
