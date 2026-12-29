import { useState } from "react";

import { useCookedBefore } from "@/hooks/use-cooked-before";
import type { Recipe } from "@/lib/recipe-sheet";

/** Turns the "Not cooked before" label on or off, and saves it in the Google Sheet. */
export function NotCookedSwitch({ recipe }: { recipe: Recipe }) {
  const { canSave, save } = useCookedBefore();
  const [state, setState] = useState<"ready" | "saving" | "failed">("ready");
  const on = recipe.cookedBefore === "no";

  // The saved copy cannot be changed, so it only shows the label.
  if (!canSave) return on ? <p className="new-label">Not cooked before</p> : null;

  async function change() {
    if (state === "saving") return;
    setState("saving");
    setState((await save(recipe.slug, on)) ? "ready" : "failed");
  }

  return (
    <div className="new-switch-row">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-busy={state === "saving"}
        className="new-switch"
        onClick={() => void change()}
      >
        <span className="new-switch-track" aria-hidden="true" />
        Not cooked before
      </button>
      <span role="status" className="new-switch-note">
        {state === "saving" && "Saving"}
        {state === "failed" && "That didn't save. Try again."}
      </span>
    </div>
  );
}
