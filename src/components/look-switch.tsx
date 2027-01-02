import { AlignCenter, LayoutGrid } from "lucide-react";

import { chooseLook, useLook } from "@/hooks/use-look";

const LOOKS = [
  { value: "day", label: "Kitchen", Icon: LayoutGrid },
  { value: "night", label: "Bistro", Icon: AlignCenter },
] as const;

/** Changes how the whole site looks on this device. The pictures show that it changes the view. */
export function LookSwitch() {
  const look = useLook();
  return (
    <div className="look-switch" role="group" aria-label="View">
      {LOOKS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === look}
          onClick={() => chooseLook(value)}
        >
          <Icon aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
