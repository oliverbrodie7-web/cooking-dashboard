import * as Dialog from "@radix-ui/react-dialog";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";

import { emailShoppingList } from "@/lib/recipe-book.functions";
import { recipeBookQuery } from "@/lib/recipe-book.query";
import { rowKeys } from "@/lib/recipe-rows";
import type { Recipe } from "@/lib/recipe-sheet";
import { listAsText } from "@/lib/shopping-list";

type State = "ready" | "sending" | "sent" | "failed" | "copied" | "not-copied";

const MESSAGES: Record<State, string> = {
  ready: "",
  sending: "Sending",
  sent: "Sent. Check your email.",
  failed: "That didn't send. Try again, or copy the list.",
  copied: "Copied. Paste it anywhere.",
  "not-copied": "That didn't copy. Try again.",
};

/** Emails or copies the ingredients. Everything is included until it is unticked. */
export function ShoppingList({ recipe }: { recipe: Recipe }) {
  const { data } = useSuspenseQuery(recipeBookQuery);
  const keys = rowKeys(recipe).ingredients;
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set());
  const [state, setState] = useState<State>("ready");
  const chosen = new Set(keys.filter((key) => !left.has(key)));

  function leaveOut(next: Iterable<string>) {
    setLeft(new Set(next));
    setState("ready");
  }

  async function email() {
    setState("sending");
    const sent = await emailShoppingList({
      data: { slug: recipe.slug, chosen: [...chosen], makes: recipe.makes?.count },
    }).catch(() => false);
    setState(sent ? "sent" : "failed");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(listAsText(recipe, chosen));
      setState("copied");
    } catch {
      setState("not-copied");
    }
  }

  let row = 0;
  return (
    <Dialog.Root onOpenChange={(open) => open && leaveOut([])}>
      <Dialog.Trigger className="tool">
        <ShoppingCart aria-hidden="true" />
        Shopping list
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="shopping-shade" />
        <Dialog.Content className="shopping">
          <div className="shopping-head">
            <Dialog.Title>Include all ingredients?</Dialog.Title>
            <Dialog.Close className="text-link">Close</Dialog.Close>
            <Dialog.Description>Untick anything you don't need.</Dialog.Description>
            <button
              type="button"
              className="text-link"
              onClick={() => leaveOut(chosen.size ? keys : [])}
            >
              {chosen.size ? "Untick all" : "Tick all"}
            </button>
          </div>
          <div className="shopping-items">
            {recipe.ingredients.map((group) => (
              <section key={group.heading}>
                <h3>{group.heading}</h3>
                {group.items.map((item) => {
                  const key = keys[row++] ?? "";
                  return (
                    <label key={key} className="shopping-item">
                      <input
                        type="checkbox"
                        className="tick"
                        checked={chosen.has(key)}
                        onChange={(event) =>
                          leaveOut(
                            event.target.checked
                              ? [...left].filter((item) => item !== key)
                              : [...left, key],
                          )
                        }
                      />
                      <span>
                        <b>{item.amount}</b> {item.name}
                      </span>
                    </label>
                  );
                })}
              </section>
            ))}
          </div>
          <div className="shopping-foot">
            <p role="status">{MESSAGES[state]}</p>
            {/* Email goes through the live sheet's script */}
            {data.from === "live" && (
              <button
                type="button"
                className="button-main"
                disabled={!chosen.size || state === "sending" || state === "sent"}
                onClick={() => void email()}
              >
                Email it to me
              </button>
            )}
            <button
              type="button"
              className="shopping-copy"
              disabled={!chosen.size}
              onClick={() => void copy()}
            >
              Copy
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
