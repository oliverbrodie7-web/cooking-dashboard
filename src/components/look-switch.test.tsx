import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { lookScript } from "@/hooks/use-look";
import { renderApp } from "@/test/render-app";

const page = document.documentElement;
const button = (name: string) => screen.getByRole("button", { name });

beforeEach(() => localStorage.clear());
afterEach(() => {
  localStorage.clear();
  delete page.dataset["look"];
});

describe("Kitchen and Bistro", () => {
  it("is Kitchen until someone chooses, then remembers Bistro on this device", async () => {
    const { unmount } = await renderApp("/");
    expect(page.dataset["look"]).toBe("day");
    expect(button("Kitchen")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button("Bistro"));
    expect(page.dataset["look"]).toBe("night");
    expect(button("Bistro")).toHaveAttribute("aria-pressed", "true");
    unmount();

    await renderApp("/recipes/smoked-pork-ribs");
    expect(page.dataset["look"]).toBe("night");
  });

  it("goes back to Kitchen, and leaves no note behind", async () => {
    localStorage.setItem("recipe-look", "night");
    await renderApp("/");
    fireEvent.click(button("Kitchen"));
    expect(page.dataset["look"]).toBe("day");
    expect(localStorage.getItem("recipe-look")).toBeNull();
  });

  it("is Bistro before the page is drawn, and copes with saving being blocked", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#ffffff">';
    const run = () => new Function(lookScript)();
    run();
    expect(page.dataset["look"]).toBeUndefined();
    localStorage.setItem("recipe-look", "night");
    run();
    expect(page.dataset["look"]).toBe("night");
    expect(document.querySelector("meta")).toHaveAttribute("content", "#101714");
    expect(lookScript).toMatch(/^try\{.*\}catch\{\}$/);
  });
});
