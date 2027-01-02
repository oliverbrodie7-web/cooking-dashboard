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

describe("Day and Night", () => {
  it("is Day until someone chooses, then remembers Night on this device", async () => {
    const { unmount } = await renderApp("/");
    expect(page.dataset["look"]).toBe("day");
    expect(button("Day")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button("Night"));
    expect(page.dataset["look"]).toBe("night");
    expect(button("Night")).toHaveAttribute("aria-pressed", "true");
    unmount();

    await renderApp("/recipes/smoked-pork-ribs");
    expect(page.dataset["look"]).toBe("night");
  });

  it("goes back to Day, and leaves no note behind", async () => {
    localStorage.setItem("recipe-look", "night");
    await renderApp("/");
    fireEvent.click(button("Day"));
    expect(page.dataset["look"]).toBe("day");
    expect(localStorage.getItem("recipe-look")).toBeNull();
  });

  it("is Night before the page is drawn, and copes with saving being blocked", () => {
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
