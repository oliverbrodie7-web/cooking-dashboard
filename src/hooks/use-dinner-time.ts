import { useSyncExternalStore } from "react";

import { useNote, writeNote } from "@/lib/device-storage";
import { DAY, dateText } from "@/lib/dinner-time";

function everyMinute(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * The dinner time chosen for one recipe on this device. It lasts until the end of the day of
 * that dinner, then the recipe goes back to its usual time.
 */
export function useDinnerTime(slug: string, usual: number) {
  const noteKey = `recipe-dinner:${slug}`;
  const [date = "", saved = ""] = useNote(noteKey).split("|");
  const today = useSyncExternalStore(
    everyMinute,
    () => dateText(new Date()),
    () => "",
  );
  const valid = /^\d+$/.test(saved) && Number(saved) < DAY && today !== "" && date >= today;

  return {
    dinner: valid ? Number(saved) : usual,
    changed: valid,
    /** True when the dinner is on a later day than today. */
    later: valid && date > today,
    set: (dinner: number, daysLater: number) =>
      writeNote(noteKey, `${dateText(new Date(), daysLater)}|${dinner}`),
    reset: () => writeNote(noteKey, ""),
  };
}
