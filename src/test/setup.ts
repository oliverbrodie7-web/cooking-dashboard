import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

// The recipes one test keeps on the device must not turn up in the next.
afterEach(() => localStorage.removeItem("kept-recipes:2"));

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
