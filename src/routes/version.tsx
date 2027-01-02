import { createFileRoute } from "@tanstack/react-router";

/** An empty page that never waits for the sheet. See src/lib/app-version.ts. */
export const Route = createFileRoute("/version")({ component: () => null });
