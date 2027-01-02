import { useEffect } from "react";

import { readNote, useNote, writeNote } from "@/lib/device-storage";
import type { Look } from "@/lib/pictures";

const NOTE = "recipe-look";
const COLOURS: Record<Look, string> = { day: "#ffffff", night: "#101714" };

const lookIn = (note: string): Look => (note === "night" ? "night" : "day");

/**
 * Runs in the page's head, so a device set to Night never flashes white first. Everything else
 * about a look is in src/styles.css, which goes by data-look on the <html> element.
 */
export const lookScript = `try{if(localStorage.getItem("${NOTE}")==="night"){document.documentElement.dataset.look="night";document.querySelector('meta[name="theme-color"]').content="${COLOURS.night}"}}catch{}`;

/** Day or Night, remembered on this device. Day until someone chooses. */
export const useLook = (): Look => lookIn(useNote(NOTE));

export const chooseLook = (look: Look) => writeNote(NOTE, look === "day" ? "" : look);

/** Keeps the page in the chosen look. Used once, for the whole site. */
export function useLookOnPage() {
  const look = useLook();

  useEffect(() => {
    // Read again, because the first draw always says Day to match the server's page.
    const chosen = lookIn(readNote(NOTE));
    document.documentElement.dataset["look"] = chosen;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLOURS[chosen]);
  }, [look]);
}
