import { createFileRoute } from "@tanstack/react-router";

import { readPhoto } from "@/lib/sheet-source.server";

/** Serves a recipe photo, so the Google Drive folder can stay private. */
export const Route = createFileRoute("/photos/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const photo = /^[\w-]{10,100}$/.test(params.id) ? await readPhoto(params.id) : null;
        if (!photo) return new Response("Photo not found", { status: 404 });
        return new Response(photo.bytes, {
          headers: {
            "content-type": photo.type,
            // A changed photo gets a new address, so a device only ever fetches each one once.
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
