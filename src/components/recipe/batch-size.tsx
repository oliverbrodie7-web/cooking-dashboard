import { LARGEST_BATCH, makesText, SMALLEST_BATCH } from "@/lib/batch-size";
import type { Makes } from "@/lib/recipe-sheet";

type BatchSizeProps = { makes: Makes; usual: number; onChange: (count: number) => void };

/** Changes how much a recipe makes. Every amount on the page follows. */
export function BatchSize({ makes, usual, onChange }: BatchSizeProps) {
  const { count } = makes;
  return (
    <div className="batch" role="group" aria-label="How much to make">
      <span className="batch-word">Makes</span>
      <button
        type="button"
        aria-label="Make fewer"
        disabled={count <= SMALLEST_BATCH}
        onClick={() => onChange(count - 1)}
      >
        <span aria-hidden="true">−</span>
      </button>
      <b role="status">{makesText(makes)}</b>
      <button
        type="button"
        aria-label="Make more"
        disabled={count >= LARGEST_BATCH}
        onClick={() => onChange(count + 1)}
      >
        <span aria-hidden="true">+</span>
      </button>
      {count !== usual && (
        <button type="button" className="text-link batch-reset" onClick={() => onChange(usual)}>
          Back to {usual}
        </button>
      )}
    </div>
  );
}
