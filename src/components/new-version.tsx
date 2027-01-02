import { RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useTimers } from "@/components/timers/timer-context";
import { isOutOfDate, loadNewest } from "@/lib/app-version";

const EVERY = 15 * 60_000;
/** Coming back to the app twice in a row only checks once. */
const AT_MOST = 5_000;

/**
 * A button that appears when the site has been updated since it was opened. An app left open on
 * an iPad never starts again by itself, so it would stay on the old version.
 *
 * Coming back to the list of recipes loads the new version straight away. Anywhere else it waits
 * for a tap, and so does a running timer, because its sound stays off after a reload until the
 * next tap.
 */
export function NewVersion() {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);

  const { timers } = useTimers();
  const timing = useRef(false);
  useEffect(() => {
    timing.current = timers.length > 0;
  }, [timers]);

  useEffect(() => {
    let last = 0;
    async function check(cameBack = false) {
      if (document.visibilityState !== "visible" || Date.now() - last < AT_MOST) return;
      last = Date.now();
      if (!(await isOutOfDate())) return;
      if (cameBack && window.location.pathname === "/" && !timing.current) void loadNewest();
      else setReady(true);
    }
    const comeBack = () => void check(true);
    void check();
    const clock = setInterval(check, EVERY);
    document.addEventListener("visibilitychange", comeBack);
    window.addEventListener("focus", comeBack);
    return () => {
      clearInterval(clock);
      document.removeEventListener("visibilitychange", comeBack);
      window.removeEventListener("focus", comeBack);
    };
  }, []);

  return (
    <div role="status">
      {ready && (
        <button
          type="button"
          className="button-main new-version"
          disabled={loading}
          onClick={() => {
            setLoading(true);
            void loadNewest();
          }}
        >
          <RefreshCw aria-hidden="true" />
          {loading ? "Updating" : "New version, tap to update"}
        </button>
      )}
    </div>
  );
}
