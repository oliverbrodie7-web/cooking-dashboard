import { chooseLook, useLook } from "@/hooks/use-look";

const LOOKS = [
  { value: "day", label: "Day" },
  { value: "night", label: "Night" },
] as const;

/** Changes how the whole site looks on this device. */
export function LookSwitch() {
  const look = useLook();
  return (
    <div className="look-switch" role="group" aria-label="Look">
      {LOOKS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === look}
          onClick={() => chooseLook(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
