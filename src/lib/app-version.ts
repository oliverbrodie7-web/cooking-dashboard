/**
 * Every build gives the site's main file a new name when anything in it changes, so that name says
 * which version is running. /version is a tiny page that always has the newest one in it.
 */
const MAIN_FILE = /<script[^>]*\ssrc="(\/assets\/[^"]+\.js)"/;

/** Empty when there is none, such as while developing. */
export const versionIn = (html: string) => MAIN_FILE.exec(html)?.[1] ?? "";

const runningVersion = () =>
  document.querySelector('script[src^="/assets/"]')?.getAttribute("src") ?? "";

/** True when the site has been updated since this page was opened. False without internet. */
export async function isOutOfDate(): Promise<boolean> {
  const running = runningVersion();
  if (!running) return false;
  try {
    const response = await fetch("/version", { cache: "no-store" });
    const newest = response.ok ? versionIn(await response.text()) : "";
    return newest !== "" && newest !== running;
  } catch {
    return false;
  }
}

const LONGEST_WAIT = 8000;

/** Loads the newest version and stays on the same page. Ticks and timers are kept on the device. */
export async function loadNewest() {
  // The app on the home screen opens from a kept page, so that has to be swapped first.
  const worker = navigator.serviceWorker?.controller;
  if (worker) {
    await new Promise((done) => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = done;
      setTimeout(done, LONGEST_WAIT);
      worker.postMessage("keep-newest", [port2]);
    });
  }
  window.location.reload();
}
