import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import { isOutOfDate, loadNewest } from "@/lib/app-version";

const EVERY = 15 * 60_000;
/** Coming back to the app twice in a row only checks once. */
const AT_MOST = 5_000;

/**
 * A button that appears when the site has been updated since it was opened. An app left open on
 * an iPad never starts again by itself, so it would stay on the old version.
 */
export function NewVersion() {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let last = 0;
    async function check() {
      if (document.visibilityState !== "visible" || Date.now() - last < AT_MOST) return;
      last = Date.now();
      if (await isOutOfDate()) setReady(true);
    }
    void check();
    const clock = setInterval(check, EVERY);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(clock);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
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
