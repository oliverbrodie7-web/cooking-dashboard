import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { NewVersion } from "@/components/new-version";
import { TimersContext } from "@/components/timers/timer-context";
import { versionIn } from "@/lib/app-version";

const page = (file: string) =>
  `<script src="https://example.com/badge.js"></script><script type="module" async="" src="/assets/${file}"></script>`;
const answer = vi.fn<() => Promise<Response>>();
const button = () => screen.queryByRole("button", { name: "New version, tap to update" });
const settle = () => act(() => vi.advanceTimersByTimeAsync(0));
const comeBack = async (after: number) => {
  await act(() => vi.advanceTimersByTimeAsync(after));
  document.dispatchEvent(new Event("visibilitychange"));
  await settle();
};

const updated = () => {
  answer.mockImplementation(async () => new Response(page("index-new.js")));
};
/** Pretends to be on a page, and watches for it loading again. */
const openAt = (pathname: string) => {
  const reload = vi.fn();
  vi.stubGlobal("location", { ...window.location, pathname, reload });
  return reload;
};

beforeEach(() => {
  vi.useFakeTimers();
  answer.mockReset();
  vi.stubGlobal("fetch", answer);
  answer.mockImplementation(async () => new Response(page("index-old.js")));
  const script = document.createElement("script");
  script.setAttribute("src", "/assets/index-old.js");
  script.type = "module";
  document.head.append(script);
});
afterEach(() => {
  cleanup();
  document.head.replaceChildren();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("finds the site's own main file and nothing else", () => {
  expect(versionIn(page("index-a_B-1.js"))).toBe("/assets/index-a_B-1.js");
  expect(versionIn('<script src="/other.js"></script>')).toBe("");
});

it("appears when someone comes back to a recipe after an update", async () => {
  const reload = openAt("/recipes/smoked-pork-ribs");
  render(<NewVersion />);
  await settle();
  expect(button()).toBeNull();
  updated();
  await comeBack(30_000);
  expect(button()).toBeInTheDocument();
  expect(reload).not.toHaveBeenCalled();
});

it("loads by itself when someone comes back to the list of recipes", async () => {
  const reload = openAt("/");
  render(<NewVersion />);
  await settle();
  await comeBack(30_000);
  expect(reload).not.toHaveBeenCalled();
  updated();
  await comeBack(30_000);
  expect(reload).toHaveBeenCalledOnce();
});

it("waits for a tap while a timer is running", async () => {
  const reload = openAt("/");
  const timer = { id: "ribs", step: "Smoke", recipe: "Smoked pork ribs", endsAt: 1 };
  const timers = { timers: [timer], isRunning: () => true, start: vi.fn(), stop: vi.fn() };
  render(
    <TimersContext.Provider value={timers}>
      <NewVersion />
    </TimersContext.Provider>,
  );
  await settle();
  updated();
  await comeBack(30_000);
  expect(reload).not.toHaveBeenCalled();
  expect(button()).toBeInTheDocument();
});

it("appears on a page that is never left", async () => {
  render(<NewVersion />);
  await settle();
  updated();
  await act(() => vi.advanceTimersByTimeAsync(15 * 60_000));
  expect(button()).toBeInTheDocument();
});

it("checks once when two things say the app is back", async () => {
  render(<NewVersion />);
  await settle();
  await comeBack(30_000);
  window.dispatchEvent(new Event("focus"));
  await settle();
  expect(answer).toHaveBeenCalledTimes(2);
});

it("stays away without internet, or when the answer makes no sense", async () => {
  answer.mockRejectedValueOnce(new Error("offline"));
  render(<NewVersion />);
  await settle();
  answer.mockResolvedValueOnce(new Response("Sorry", { status: 500 }));
  await comeBack(30_000);
  answer.mockResolvedValueOnce(new Response("<p>Sign in to the cafe wifi</p>"));
  await comeBack(30_000);
  expect(answer).toHaveBeenCalledTimes(3);
  expect(button()).toBeNull();
});

it("swaps the kept page before it loads the new version", async () => {
  const reload = openAt("/");
  const postMessage = vi.fn<(message: string, ports: MessagePort[]) => void>();
  vi.stubGlobal("navigator", { ...navigator, serviceWorker: { controller: { postMessage } } });
  updated();
  render(<NewVersion />);
  await settle();
  fireEvent.click(button()!);
  expect(screen.getByRole("button", { name: "Updating" })).toBeDisabled();
  expect(postMessage.mock.calls[0]?.[0]).toBe("keep-newest");
  expect(reload).not.toHaveBeenCalled();
  await act(() => vi.advanceTimersByTimeAsync(8000));
  expect(reload).toHaveBeenCalledOnce();
});
