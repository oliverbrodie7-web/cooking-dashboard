import { useEffect } from "react";

/** Keeps the screen on while a page is open. Devices that cannot do this carry on as normal. */
export function useWakeLock() {
  useEffect(() => {
    if (!("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let closed = false;

    // The device lets go of the screen when the page is hidden, so ask again on return.
    async function keepOn() {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (closed) await next.release();
        else lock = next;
      } catch {
        // Not allowed right now, such as on low battery.
      }
    }

    void keepOn();
    document.addEventListener("visibilitychange", keepOn);
    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", keepOn);
      void lock?.release().catch(() => undefined);
    };
  }, []);
}
