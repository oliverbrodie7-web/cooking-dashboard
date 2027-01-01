import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";

import { InfoRows } from "@/components/recipe/info-rows";
import { useDinnerTime } from "@/hooks/use-dinner-time";
import { checkDinner, DAY, timeText, type readTimeline } from "@/lib/dinner-time";

type TimelineProps = { slug: string; timeline: NonNullable<ReturnType<typeof readTimeline>> };

/** A section such as "For a 6:30 pm dinner", with a button that moves every time in it. */
export function Timeline({ slug, timeline }: TimelineProps) {
  const { dinner, changed, later, set, reset } = useDinnerTime(slug, timeline.usual);
  // Only ever set by choosing a time, so it never shows to someone who is already cooking.
  const [late, setLate] = useState<ReturnType<typeof checkDinner>["late"]>(null);
  const section = timeline.movedTo(dinner);

  function choose(next: number) {
    const check = checkDinner(next, timeline.lead, new Date());
    set(next, check.daysLater);
    setLate(check.late);
  }

  return (
    <section className="recipe-section">
      <h2>{section.heading}</h2>
      <div className="eat-at">
        <DinnerPicker dinner={dinner} later={later} onChoose={choose} />
        {changed && (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              reset();
              setLate(null);
            }}
          >
            Reset
          </button>
        )}
        <div role="status">
          {late && (
            <div className="eat-late">
              <p>
                You would have needed to start at {late.start}. Earliest you can eat is{" "}
                {timeText(late.earliest)}
                {late.earliestDaysLater > 0 && " tomorrow"}.
              </p>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  set(late.earliest, late.earliestDaysLater);
                  setLate(null);
                }}
              >
                Eat at {timeText(late.earliest)}
              </button>
            </div>
          )}
        </div>
      </div>
      <InfoRows rows={section.rows} />
    </section>
  );
}

type DinnerPickerProps = { dinner: number; later: boolean; onChoose: (dinner: number) => void };

function DinnerPicker({ dinner, later, onChoose }: DinnerPickerProps) {
  const [time, setTime] = useState(dinner);
  const move = (by: number) => setTime((time + by + DAY) % DAY);
  const [clock, half] = timeText(time).split(" ");

  return (
    <Dialog.Root onOpenChange={(open) => open && setTime(dinner)}>
      <Dialog.Trigger className="eat-open">
        Eat at {timeText(dinner)}
        {later && " tomorrow"}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="shopping-shade" />
        <Dialog.Content className="eat-picker" aria-describedby={undefined}>
          <div className="panel-head">
            <Dialog.Title>When do you want to eat?</Dialog.Title>
            <Dialog.Close className="text-link">Close</Dialog.Close>
          </div>
          <p className="big-red" role="status">
            {clock} {half}
          </p>
          {[
            { name: "Hour", label: "hour", by: 60 },
            { name: "Minutes", label: "5 minutes", by: 5 },
          ].map(({ name, label, by }) => (
            <div key={name} className="eat-row" role="group" aria-label={name}>
              <button type="button" aria-label={`Earlier by ${label}`} onClick={() => move(-by)}>
                <span aria-hidden="true">−</span>
              </button>
              <span>{name}</span>
              <button type="button" aria-label={`Later by ${label}`} onClick={() => move(by)}>
                <span aria-hidden="true">+</span>
              </button>
            </div>
          ))}
          <div className="eat-half" role="group" aria-label="Morning or evening">
            {["am", "pm"].map((each) => (
              <button
                key={each}
                type="button"
                aria-pressed={each === half}
                onClick={() => each !== half && move(DAY / 2)}
              >
                {each}
              </button>
            ))}
          </div>
          <Dialog.Close className="button-main" onClick={() => onChoose(time)}>
            Eat at {timeText(time)}
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
