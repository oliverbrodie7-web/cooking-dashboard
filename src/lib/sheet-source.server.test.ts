import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import snapshot from "@/data/sheet-snapshot.json";

const URL_OK = "https://script.google.com/macros/s/TEST_only-123/exec";
const KEY = "test-key";
const fetchMock = vi.fn<typeof fetch>();
const live = () => new Response(JSON.stringify({ ok: true, tabs: snapshot.tabs }));

/** A fresh copy each time, so one test's remembered reading never reaches the next. */
async function load() {
  vi.resetModules();
  return import("@/lib/sheet-source.server");
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("RECIPE_SHEET_URL", URL_OK);
  vi.stubEnv("RECIPE_SHEET_KEY", KEY);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("reading the live sheet", () => {
  it("uses the saved copy, and asks nobody, when the settings are missing", async () => {
    vi.stubEnv("RECIPE_SHEET_KEY", "");
    const { readSheet } = await load();
    expect((await readSheet()).from).toBe("saved");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reads live, with the key in the body and not the address", async () => {
    fetchMock.mockImplementation(async () => live());
    const { readSheet } = await load();
    expect(await readSheet()).toEqual({ tabs: snapshot.tabs, from: "live", savedOn: "" });
    const [address, options] = fetchMock.mock.calls[0] ?? [];
    expect(address).toBe(URL_OK);
    expect(options?.body).toBe(JSON.stringify({ key: KEY }));
  });

  it("asks once a minute at most", async () => {
    fetchMock.mockImplementation(async () => live());
    const { readSheet } = await load();
    await readSheet();
    await readSheet();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 61_000);
    await readSheet();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["a wrong key", () => new Response('{"ok":false,"error":"wrong key"}')],
    ["a sign in page", () => new Response("<html>Sign in</html>")],
    ["an error", () => new Response("", { status: 500 })],
    ["an empty sheet", () => new Response('{"ok":true,"tabs":{}}')],
    ["a strange shape", () => new Response('{"ok":true,"tabs":{"Recipe List":[[1]]}}')],
  ])("falls back to the saved copy after %s, then waits before retrying", async (_, answer) => {
    fetchMock.mockImplementation(async () => answer());
    const { readSheet } = await load();
    expect((await readSheet()).from).toBe("saved");
    await readSheet();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 31_000);
    fetchMock.mockImplementation(async () => live());
    expect((await readSheet()).from).toBe("live");
  });

  it("keeps the last live reading when a later one fails, and never logs the secrets", async () => {
    fetchMock.mockImplementation(async () => live());
    const { readSheet } = await load();
    await readSheet();
    vi.setSystemTime(Date.now() + 61_000);
    fetchMock.mockRejectedValue(new Error(`failed ${URL_OK} ${KEY}`));
    expect((await readSheet()).from).toBe("live");
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged).not.toContain(URL_OK);
    expect(logged).not.toContain(KEY);
  });

  it("refuses an address that is not a published script", async () => {
    vi.stubEnv("RECIPE_SHEET_URL", "https://example.com/exec");
    const { readSheet } = await load();
    expect((await readSheet()).from).toBe("saved");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("saving Cooked before", () => {
  it("sends the recipe's tab name and the answer, then reads the sheet again", async () => {
    fetchMock.mockImplementation(async (_, options) =>
      String(options?.body).includes("cookedBefore")
        ? new Response('{"ok":true,"saved":true}')
        : live(),
    );
    const { readSheet, writeCookedBefore } = await load();
    expect(await writeCookedBefore("smoked-brisket", true)).toBe(true);
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).toEqual({
      key: KEY,
      cookedBefore: { tab: "Smoked Brisket", cooked: true },
    });
    await readSheet();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("says it was not saved when the script is older, fails or has no such recipe", async () => {
    fetchMock.mockImplementation(async () => live());
    const { writeCookedBefore } = await load();
    expect(await writeCookedBefore("smoked-brisket", true)).toBe(false);
    expect(await writeCookedBefore("pavlova", true)).toBe(false);
    fetchMock.mockRejectedValue(new Error("offline"));
    expect(await writeCookedBefore("smoked-brisket", true)).toBe(false);
  });

  it("does nothing without the settings", async () => {
    vi.stubEnv("RECIPE_SHEET_URL", "");
    const { writeCookedBefore } = await load();
    expect(await writeCookedBefore("smoked-brisket", true)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
