import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { allPictures } from "@/lib/pictures";

/** True for the app on the home screen, false in a browser tab. */
const isHomeScreenApp = () => window.matchMedia("(display-mode: standalone)").matches;

/** Lets the app on the home screen open at once, and work without internet. */
export function useHomeScreenApp() {
  const router = useRouter();

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !isHomeScreenApp()) return;

    async function start() {
      await navigator.serviceWorker.register("/offline-app.js");
      await navigator.serviceWorker.ready;
      // Fetch every page's files now, so each page opens later without internet.
      const { routesById } = router;
      await Promise.all(Object.values(routesById).map((route) => router.loadRouteChunk(route)));
      const files = performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .filter((name) => /\/assets\/|\/\/fonts\./.test(name));
      // Every drawing too, as any recipe can be opened
      const kept = new Set([...files, ...allPictures()]);
      await Promise.all([...kept].map((file) => fetch(file)));
    }

    start().catch((error: unknown) => console.warn("The app will need internet to open.", error));
  }, [router]);
}
