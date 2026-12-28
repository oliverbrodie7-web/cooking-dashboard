import { useSyncExternalStore } from "react";

/**
 * Small notes kept on this device. Private browsing or a full device can block saving,
 * so everything still works from memory until the page closes.
 */
const memory = new Map<string, string>();
const listeners = new Set<() => void>();
let blocked = false;

export function readNote(key: string): string {
  if (!blocked) {
    try {
      return localStorage.getItem(key) ?? "";
    } catch {
      blocked = true;
    }
  }
  return memory.get(key) ?? "";
}

export function writeNote(key: string, value: string) {
  memory.set(key, value);
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    blocked = true;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Empty on the server and on the first draw, so the server and browser HTML match. */
export function useNote(key: string): string {
  return useSyncExternalStore(
    subscribe,
    () => readNote(key),
    () => "",
  );
}

/** Notes can be old or damaged, so anything that is not a list becomes an empty one. */
export function parseList(note: string): unknown[] {
  try {
    const value: unknown = JSON.parse(note || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
