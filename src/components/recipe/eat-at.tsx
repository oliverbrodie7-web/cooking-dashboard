import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { useDinnerTime } from "@/hooks/use-dinner-time";
import { checkDinner, DAY, timeText, type Timeline } from "@/lib/dinner-time";

const STEPS = [
  { name: "Hour", label: "1 hour", by: 60 },
  { name: "5 min", label: "5 minutes", by: 5 },
];

type EatAtProps = { slug: string; timeline: Timeline };

/** Sits beside Start cooking, and opens the panel below. */
export function EatAtButton({
  slug,
  timeline,
  open,
  onToggle,
}: EatAtProps & { open: boolean; onToggle: () => void }) {
  const { dinner, later } = useDinnerTime(slug, timeline.usual);
  const start = dinner - timeline.lead;
  return (
    <button type="button" className="eat-open" aria-expanded={open} onClick={onToggle}>
      <span>
        <small>{later ? "Eat tomorrow at" : "Eat at"}</small> <b>{timeText(dinner)}</b>
      </span>{" "}
      <span>
        <small>{start < 0 && !later ? "Start the day before" : "Start by"}</small>{" "}
        <b>{timeText(start)}</b>
      </span>
      <ChevronDown aria-hidden="true" />
    </button>
  );
}

/** Chooses the dinner time. Every step of the plan moves to suit. */
export function EatAtPanel({ slug, timeline, onClose }: EatAtProps & { onClose: () => void }) {
  const { dinner, changed, later, set, reset } = useDinnerTime(slug, timeline.usual);
  // Only ever set by choosing a time, so it never shows to someone who is already cooking.
  const [late, setLate] = useState<ReturnType<typeof checkDinner>["late"]>(null);

  function move(by: number) {
    const next = (dinner + by + DAY) % DAY;
    const check = checkDinner(next, timeline.lead, new Date());
    set(next, check.daysLater);
    setLate(check.late);
  }

  return (
    <section className="eat-panel" aria-label="When do you want to eat?">
      <div>
        <h2>When do you want to eat?</h2>
        <p className="figure" role="status">
          {timeText(dinner)}
          {later && <small> tomorrow</small>}
        </p>
        <div className="eat-steps">
          {STEPS.map(({ name, label, by }) => (
            <div key={name} className="eat-step" role="group" aria-label={name}>
              <button type="button" aria-label={`Earlier by ${label}`} onClick={() => move(-by)}>
                <span aria-hidden="true">−</span>
              </button>
              <span>{name}</span>
              <button type="button" aria-label={`Later by ${label}`} onClick={() => move(by)}>
                <span aria-hidden="true">+</span>
              </button>
            </div>
          ))}
        </div>
        {changed && (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              reset();
              setLate(null);
            }}
          >
            Back to {timeText(timeline.usual)}
          </button>
        )}
      </div>
      <div>
        <h3>Your plan</h3>
        <dl>
          {timeline.movedTo(dinner).map((row, index) => (
            <div key={index} className="plan-row">
              <dt>{row.label}</dt>
              <dd>
                {row.text}
                {row.value && <b> {row.value}</b>}
              </dd>
            </div>
          ))}
        </dl>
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
      <button type="button" className="text-link eat-close" onClick={onClose}>
        Close
      </button>
    </section>
  );
}
