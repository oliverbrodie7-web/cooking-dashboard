import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { clockText } from "@/lib/time-left";
import { renderApp } from "@/test/render-app";

const RIBS = "/recipes/smoked-pork-ribs";
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const bar = () => screen.queryByRole("region", { name: "Timers" });
const inBar = () => within(bar() as HTMLElement);
const wait = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
});
afterEach(() => vi.useRealTimers());

describe("kitchen timers", () => {
  it("starts, counts down and stops, without ticking the step", async () => {
    await renderApp(RIBS);
    expect(bar()).not.toBeInTheDocument();
    press("Start timer for Smoke");
    expect(inBar().getByText("2:00:00")).toBeInTheDocument();
    expect(bar()).toHaveTextContent("Smoke, smoked pork ribs");
    expect(screen.getByRole("checkbox", { name: "Done: Smoke" })).not.toBeChecked();
    wait(61);
    expect(inBar().getByText("1:58:59")).toBeInTheDocument();
    press("Stop Smoke, smoked pork ribs");
    expect(bar()).not.toBeInTheDocument();
  });

  it("runs several at once, but only one for each step", async () => {
    await renderApp(RIBS);
    press("Start timer for Smoke");
    press("Start timer for Rest");
    wait(60);
    const again = screen.getByRole("button", { name: "Timer running for Smoke" });
    expect(again).toBeDisabled();
    fireEvent.click(again);
    expect(inBar().getAllByRole("button")).toHaveLength(2);
    expect(inBar().getByText("1:59:00")).toBeInTheDocument();
    expect(inBar().getByText("19:00")).toBeInTheDocument();
  });

  it("says when to check the food, then can be started again", async () => {
    await renderApp(RIBS);
    press("Start timer for Rest");
    wait(20 * 60 - 1);
    expect(inBar().getByText("00:01")).toBeInTheDocument();
    wait(1);
    expect(inBar().getByRole("alert")).toHaveTextContent("Check it now");
    press("Start timer for Rest");
    expect(inBar().getAllByRole("button")).toHaveLength(1);
    expect(inBar().getByText("20:00")).toBeInTheDocument();
    wait(20 * 60);
    press("Done Rest, smoked pork ribs");
    expect(bar()).not.toBeInTheDocument();
  });

  it("is still right after a reload, on any page", async () => {
    const { unmount } = await renderApp(RIBS);
    press("Start timer for Smoke");
    press("Start timer for Rest");
    unmount();
    vi.advanceTimersByTime(30 * 60 * 1000);
    await renderApp("/");
    expect(inBar().getByText("1:30:00")).toBeInTheDocument();
    expect(inBar().getByText("Check it now")).toBeInTheDocument();
  });

  it("offers no timer for a time that is not a countdown", async () => {
    await renderApp("/recipes/pan-seared-steak");
    expect(screen.queryByRole("button", { name: /timer for Sear/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start timer for Baste" })).toBeInTheDocument();
  });

  it("writes the time left as a clock", () => {
    expect([0, 65, 3600, 7325].map(clockText)).toEqual(["00:00", "01:05", "1:00:00", "2:02:05"]);
  });
});
