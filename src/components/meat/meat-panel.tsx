import * as Dialog from "@radix-ui/react-dialog";
import { Thermometer } from "lucide-react";
import { useState } from "react";

import { MeatCutTable } from "@/components/meat/meat-cut-table";
import { meatCuts, meatNames } from "@/lib/meat-guide";
import type { MeatGuide } from "@/lib/recipe-sheet";

/** The meat guide, sliding down over the page so the reader never loses their place. */
export function MeatPanel({ guide }: { guide: MeatGuide }) {
  const meats = meatNames(guide.rows);
  const [meat, setMeat] = useState("");
  const [cutKey, setCutKey] = useState("");
  // A choice that is no longer in the sheet falls back to the first one.
  const chosenMeat = meats.includes(meat) ? meat : (meats[0] ?? "");
  const cuts = meatCuts(guide.rows, chosenMeat);
  const chosenCut = cuts.find((cut) => cut.key === cutKey) ?? cuts[0];

  return (
    <Dialog.Root>
      <Dialog.Trigger className="tool">
        <Thermometer aria-hidden="true" />
        Meat temps
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="shopping-shade" />
        <Dialog.Content className="meat-panel" aria-describedby={undefined}>
          <div className="page">
            <div className="panel-head">
              <Dialog.Title>Meat temps</Dialog.Title>
              <Dialog.Close className="panel-close">Close</Dialog.Close>
            </div>
            <div className="meat-tabs" role="group" aria-label="Meat">
              {meats.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={name === chosenMeat}
                  onClick={() => {
                    setMeat(name);
                    setCutKey("");
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="meat-panel-body">
              <div className="meat-cuts" role="group" aria-label="Cut">
                {cuts.map((cut) => (
                  <button
                    key={cut.key}
                    type="button"
                    aria-pressed={cut === chosenCut}
                    onClick={() => setCutKey(cut.key)}
                  >
                    {cut.cut} <small>{cut.details[0]}</small>
                  </button>
                ))}
              </div>
              {chosenCut && <MeatCutTable cut={chosenCut} />}
            </div>
            {guide.safety && (
              <p className="meat-note">
                <b>Safety.</b> {guide.safety}
              </p>
            )}
            {guide.thermometer && (
              <p className="meat-note">
                <b>Thermometer.</b> {guide.thermometer}
              </p>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
